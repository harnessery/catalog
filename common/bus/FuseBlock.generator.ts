import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type {
  AttributeDefinition,
  GenerateDeviceTypeResult,
  DeviceTypePinInfo,
} from '@harnessery/sdk';

export type TemplateParameters = {
  positions: number;
  /** Dual input: a second input stud (STUD2) besides STUD1. */
  dual?: boolean;
  /**
   * Dual input only: positions 1..N fed by STUD1, N+1.. by STUD2 (two
   * independent sides). 0 or absent = common bus, both studs feed every
   * position (a dual-fed bus).
   */
  split?: number;
};

export interface Parameters extends TemplateParameters {
  pins?: Record<number, { signal?: string; rating?: string; label?: string }>;
  description?: string;
}

/**
 * Template parameters expressed as attribute definitions so the import modal
 * reuses the metadata-driven `AttributeFields` renderer.
 */
export const templateParameterAttributes: AttributeDefinition[] = [
  {
    key: 'positions',
    type: 'number',
    label: 'Positions',
    description: 'Number of fuse positions.',
  },
  {
    key: 'dual',
    type: 'boolean',
    label: 'Dual input',
    description: 'Two input studs (STUD1, STUD2). Off = single input: STUD1 feeds every position.',
    default: false,
  },
  {
    key: 'split',
    type: 'number',
    label: 'Split',
    description:
      'Dual input only. 0 = common bus: both studs feed every position. N > 0 = split bus: positions 1..N fed by STUD1, N+1.. by STUD2.',
    default: 0,
  },
];

export function generateDeviceType({
  positions,
  dual,
  split,
}: TemplateParameters): GenerateDeviceTypeResult {
  const isDual = dual === true;
  const splitAt = isDual ? (split ?? 0) : 0;

  // Each fuse is hidden on its own. A shortcut group shows or hides a side at
  // once: `fuses1` (STUD1 side) and `fuses2` on a split bus, `fuses` otherwise.
  const groupOf = (position: number) =>
    splitAt === 0 ? 'fuses' : position <= splitAt ? 'fuses1' : 'fuses2';

  const pins: Record<string, DeviceTypePinInfo> = {};
  // A fuse has no signal until the device names what it feeds.
  for (let i = 1; i <= positions; i++) {
    pins[i] = {
      groups: [groupOf(i)],
      portal: 'Power',
      attrGroup: 'fuse',
    };
  }
  // The symbol draws its studs whatever it is given: they are never hidden.
  pins.STUD1 = { signal: 'INPUT 1', portal: 'Stud', hideable: false };
  if (isDual) {
    pins.STUD2 = { signal: 'INPUT 2', portal: 'Stud', hideable: false };
  }

  const fused: { from: string; to: string }[] = [];
  if (isDual && splitAt === 0) {
    for (let i = 1; i <= positions; i++) {
      fused.push({ from: 'STUD1', to: String(i) });
      fused.push({ from: 'STUD2', to: String(i) });
    }
  } else if (isDual) {
    for (let i = 1; i <= splitAt; i++) {
      fused.push({ from: 'STUD1', to: String(i) });
    }
    for (let i = splitAt + 1; i <= positions; i++) {
      fused.push({ from: 'STUD2', to: String(i) });
    }
  } else {
    for (let i = 1; i <= positions; i++) {
      fused.push({ from: 'STUD1', to: String(i) });
    }
  }

  // Template parameters become readOnly device attributes with defaults — fixed
  // by the device type, seeded onto instances by the materialize effect.
  const attributes: AttributeDefinition[] = [
    {
      key: 'positions',
      type: 'number',
      label: 'Positions',
      readOnly: true,
      default: positions,
    },
    {
      key: 'dual',
      type: 'boolean',
      label: 'Dual input',
      readOnly: true,
      default: isDual,
    },
    {
      key: 'split',
      type: 'number',
      label: 'Split',
      readOnly: true,
      default: splitAt,
    },
  ];

  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      description: 'Fuse block',
      symbol: 'FuseBlock',
      attributes,
      attributeGroups: {
        fuse: {
          title: 'Fuse',
          attributes: [
            { key: 'rating', type: 'string', label: 'Rating' },
            { key: 'label', type: 'string', label: 'Label' },
          ],
        },
      },
      pins,
      transfers: fused.map(({ from, to }) => ({ from, to, rule: { type: 'fuse' } })),
    },
  };
}
