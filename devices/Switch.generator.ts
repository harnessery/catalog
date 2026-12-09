import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type {
  AttributeDefinition,
  DeviceType,
  DeviceTypePinInfo,
  GenerateDeviceTypeResult,
} from '@harnessery/sdk';

export type Poles = 1 | 2;
export type Throw = 'single' | 'double';

export type TemplateParameters = {
  poles: Poles;
  throw: Throw;
  momentary: boolean;
};

/**
 * Template parameters expressed as attribute definitions so the import modal
 * reuses the metadata-driven `AttributeFields` renderer.
 */
export const templateParameterAttributes: AttributeDefinition[] = [
  {
    key: 'poles',
    type: 'number',
    label: 'Poles',
    description: 'Number of poles: 1 (single) or 2 (double).',
    options: [
      { label: '1', value: 1 },
      { label: '2', value: 2 },
    ],
  },
  {
    key: 'throw',
    type: 'string',
    label: 'Throw',
    description: 'Throw type: single or double.',
    options: [
      { label: 'Single', value: 'single' },
      { label: 'Double', value: 'double' },
    ],
  },
  {
    key: 'momentary',
    type: 'boolean',
    label: 'Momentary',
    description: 'If true, the ON position is momentary (spring-return to OFF).',
  },
];

function switchDescription(params: TemplateParameters): string {
  const pole = params.poles === 1 ? 'Single Pole' : 'Double Pole';
  const thr = params.throw === 'single' ? 'Single Throw' : 'Double Throw';
  const mom = params.momentary ? ' (ON)-OFF Momentary' : ' ON-OFF';
  return `Switch ${pole} ${thr}${mom}`;
}

export function generateDeviceType(params: TemplateParameters): GenerateDeviceTypeResult {
  const { poles: poleCount, throw: throwType, momentary } = params;

  const transfers: DeviceType['transfers'] = [];
  const pinSet = new Set<string>();

  // Pole 1: pin 2 (pole), pin 3 (always present as bottom contact)
  pinSet.add('2');
  pinSet.add('3');
  transfers.push({ from: '2', to: '3', rule: { type: 'switched' } });

  // Double throw adds top contact pin 1
  if (throwType === 'double') {
    pinSet.add('1');
    transfers.push({ from: '2', to: '1', rule: { type: 'switched' } });
  }

  // Double pole: pins 5 (pole), 6 (bottom contact)
  if (poleCount === 2) {
    pinSet.add('5');
    pinSet.add('6');
    transfers.push({ from: '5', to: '6', rule: { type: 'switched' } });

    if (throwType === 'double') {
      pinSet.add('4');
      transfers.push({ from: '5', to: '4', rule: { type: 'switched' } });
    }
  }

  const pinDefs: Record<string, DeviceTypePinInfo> = {};
  for (const p of pinSet) {
    pinDefs[p] = {};
  }

  // Template parameters become readOnly device attributes with defaults — fixed
  // by the device type, seeded onto instances by the materialize effect.
  const attributes: AttributeDefinition[] = [
    {
      key: 'poles',
      type: 'number',
      label: 'Poles',
      readOnly: true,
      default: poleCount,
      options: [
        { label: '1', value: 1 },
        { label: '2', value: 2 },
      ],
    },
    {
      key: 'throw',
      type: 'string',
      label: 'Throw',
      readOnly: true,
      default: throwType,
      options: [
        { label: 'Single', value: 'single' },
        { label: 'Double', value: 'double' },
      ],
    },
    {
      key: 'momentary',
      type: 'boolean',
      label: 'Momentary',
      readOnly: true,
      default: momentary,
    },
  ];

  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      symbol: 'Switch',
      description: switchDescription(params),
      attributes,
      pins: pinDefs,
      ...(transfers.length > 0 ? { transfers } : {}),
    },
  };
}
