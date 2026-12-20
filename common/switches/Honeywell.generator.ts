import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type {
  AttributeDefinition,
  DeviceTypePinInfo,
  GenerateDeviceTypeResult,
} from '@harnessery/sdk';

export type HoneywellType = '1TL1-2' | '1TL1-3' | '2TL1-1' | '2TL1-2' | '2TL1-3' | '2TL1-10';

interface HoneywellConfig {
  description: string;
  pins: number[];
  center?: boolean;
  tied?: boolean;
}

export type { HoneywellConfig };

const VARIANTS: Record<HoneywellType, HoneywellConfig> = {
  '1TL1-2': {
    description: 'Honeywell TL SPST switch, 15A',
    pins: [2, 3],
  },
  '1TL1-3': {
    description: 'Honeywell TL SPDT switch, 15A',
    pins: [1, 2, 3],
  },
  '2TL1-1': {
    description: 'Honeywell TL DPDT switch, 15A',
    pins: [1, 2, 3, 4, 5, 6],
    center: true,
  },
  '2TL1-2': {
    description: 'Honeywell TL DPST switch, 15A',
    pins: [2, 3, 5, 6],
  },
  '2TL1-3': {
    description: 'Honeywell TL DPST switch, 15A',
    pins: [1, 2, 3, 4, 5, 6],
  },
  '2TL1-10': {
    description: 'Honeywell TL series double pole toggle switch, ON-OFF-ON, 15A',
    pins: [1, 2, 3, 4, 5, 6],
    tied: true,
  },
};

const TRANSFERS_ALL: { from: string; to: string; rule: { type: 'switched' } }[] = [
  { from: '2', to: '1', rule: { type: 'switched' } },
  { from: '2', to: '3', rule: { type: 'switched' } },
  { from: '5', to: '4', rule: { type: 'switched' } },
  { from: '5', to: '6', rule: { type: 'switched' } },
];

export type TemplateParameters = {
  part: HoneywellType;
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
    description: 'Honeywell part number, e.g. 1TL1-2',
    options: Object.keys(VARIANTS).map((value) => ({ label: value, value })),
  },
];

export const datasheets = [
  'https://automation.honeywell.com/us/en/products/sensing-solutions/switches-and-controls/toggle-and-rocker-switches/tl-series',
];

export function resolveHoneywell(part: HoneywellType) {
  const variant = VARIANTS[part];
  if (!variant) {
    throw new Error(`Unsupported Honeywell variant: ${part}`);
  }
  const pins: Record<number, DeviceTypePinInfo> = {};
  // The symbol draws each pole (2, and 5 on a two-pole switch) whatever it is
  // given, and lays out a second pole by pin 5: poles are never hidden. A throw
  // is drawn only when given.
  for (const pin of variant.pins) {
    pins[pin] = {
      termination: '0.250" faston tab',
      ...(pin === 2 || pin === 5 ? { hideable: false } : {}),
    };
  }
  return { variant, pins };
}

export function generateDeviceType({ part }: TemplateParameters): GenerateDeviceTypeResult {
  const { variant, pins } = resolveHoneywell(part);

  const pinSet = new Set(variant.pins);
  const transfers = TRANSFERS_ALL.filter(
    ({ from, to }) => pinSet.has(Number(from)) && pinSet.has(Number(to)),
  );

  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      description: variant.description,
      datasheets,
      symbol: 'Honeywell',
      part,
      pins,
      transfers: transfers.length > 0 ? transfers : undefined,
    },
  };
}
