import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type {
  AttributeDefinition,
  DeviceType,
  DeviceTypePinInfo,
  DeviceTypeTransferLink,
  GenerateDeviceTypeResult,
} from '@harnessery/sdk';
import {
  DOWN_MOMENTARY,
  DOWN_OFF,
  HAS_CENTER,
  ILLUMINATION,
  POLE_TIED,
  REGEXP,
  SINGLE_POLE,
  UP_MOMENTARY,
} from './ConturaInternal';

export type TemplateParameters = {
  part: string;
};

/**
 * Template parameters expressed as attribute definitions so the import modal
 * reuses the metadata-driven `AttributeFields` renderer.
 */
export const templateParameterAttributes: AttributeDefinition[] = [
  {
    key: 'part',
    type: 'string',
    label: 'Part number',
    description: 'Contura part number, e.g. V1D1-GKKB',
  },
];

function load(pins: [string, string]): DeviceTypeTransferLink {
  return { from: pins[0], to: pins[1], rule: { type: 'load' } };
}

export const datasheets = [
  'https://www.carlingtech.com/sites/default/files/documents/V-Series_datasheet.pdf',
];

function description(part: string) {
  const circuit = part[1];
  const up = UP_MOMENTARY.includes(circuit) ? '(ON)' : 'ON';
  const middle = HAS_CENTER.includes(circuit) ? (POLE_TIED.includes(circuit) ? '-ON' : '-OFF') : '';
  const downRaw = DOWN_OFF.includes(circuit) ? 'OFF' : 'ON';
  const down = DOWN_MOMENTARY.includes(circuit) ? `-(${downRaw})` : `-${downRaw}`;
  const pole = SINGLE_POLE.includes(circuit) ? 'Single Pole' : 'Double Pole';
  return `Contura V-series ${up}${middle}${down} ${pole} Rocker Switch${ILLUMINATION[part[4]]?.text ?? ''}`;
}

export function generateDeviceType({ part }: TemplateParameters): GenerateDeviceTypeResult {
  if (!REGEXP.test(part)) {
    throw new Error(`Invalid Contura part number: ${part}`);
  }
  const circuit = part[1];
  const illumination = ILLUMINATION[part[4]];

  const isDualPole = !SINGLE_POLE.includes(circuit);
  const downOff = DOWN_OFF.includes(circuit);

  const transfers: DeviceType['transfers'] = [];
  const pins: string[] = [];
  pins.push('2', '3');
  transfers.push({ from: '2', to: '3', rule: { type: 'switched' } });
  if (isDualPole) {
    pins.push('5');
    if (circuit !== 'H') {
      pins.push('6');
      transfers.push({ from: '5', to: '6', rule: { type: 'switched' } });
    }
  }

  if (!downOff) {
    if (circuit !== 'H') {
      pins.push('1');
      transfers.push({ from: '2', to: '1', rule: { type: 'switched' } });
    }
    if (isDualPole && circuit !== 'S' && circuit !== 'R') {
      transfers.push({ from: '5', to: '4', rule: { type: 'switched' } });
      pins.push('4');
    }
  }

  if (illumination?.top) {
    pins.push(...illumination.top);
    transfers.push(load(illumination.top));
  }
  if (illumination?.bottom) {
    pins.push(...illumination.bottom);
    transfers.push(load(illumination.bottom));
  }

  const pinDefs: Record<string, DeviceTypePinInfo> = {};
  for (const p of pins) {
    pinDefs[p] = { termination: '0.250" faston tab' };
  }

  if (pins.includes('7') && pins.includes('8')) {
    pinDefs['7'] ??= { termination: '0.250" faston tab' };
    pinDefs['8'] ??= { termination: '0.250" faston tab' };
    pinDefs['7'].hideGroup = 'illumination';
    pinDefs['8'].hideGroup = 'illumination';
  } else if (pins.includes('7')) {
    pinDefs['7'] ??= { termination: '0.250" faston tab' };
    pinDefs['7'].hideGroup = 'illumination';
  }
  if (pins.includes('9') && pins.includes('10')) {
    pinDefs['9'] ??= { termination: '0.250" faston tab' };
    pinDefs['10'] ??= { termination: '0.250" faston tab' };
    pinDefs['9'].hideGroup = 'illumination';
    pinDefs['10'].hideGroup = 'illumination';
  }
  // The symbol draws the switch's poles and throws whatever it is given: only
  // the illumination hides.
  for (const pinDef of Object.values(pinDefs)) {
    if (pinDef.hideGroup === undefined) {
      pinDef.hideable = false;
    }
  }

  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      symbol: 'Contura',
      description: description(part),
      datasheets,
      part,
      pins: pinDefs,
      ...(transfers.length > 0 ? { transfers } : {}),
    },
  };
}
