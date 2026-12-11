import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type {
  AttributeDefinition,
  DeviceTypePinInfo,
  GenerateDeviceTypeResult,
} from '@harnessery/sdk';

export type TemplateParameters = {
  pins: number;
  description?: string;
};

export interface Parameters {
  pins?: Record<string, { signal?: string }>;
  description?: string;
}

/**
 * Template parameters expressed as attribute definitions so the import modal
 * reuses the metadata-driven `AttributeFields` renderer.
 */
export const templateParameterAttributes: AttributeDefinition[] = [
  {
    key: 'pins',
    type: 'number',
    label: 'Number of pins',
    description: 'Number of pins in the connector.',
  },
  {
    key: 'description',
    type: 'string',
    label: 'Description',
    description: 'Optional description override.',
  },
];

export function generateDeviceType({
  pins: pinCount,
  description,
}: TemplateParameters): GenerateDeviceTypeResult {
  const allPins: Record<string, DeviceTypePinInfo> = {};
  const transfers: { from: string; to: string; rule: { type: 'passthrough' } }[] = [];

  // Every pin hides on its own (the symbol closes up over the rows left
  // out). A side is the shortcut group the editor derives for each connector;
  // `pin N` is the shortcut for a position, both its male and female pins.
  for (let i = 1; i <= pinCount; i++) {
    allPins[`male.${i}`] = {
      signal: String(i),
      groups: [`pin ${i}`],
      termination: 'crimp contact',
    };
    allPins[`female.${i}`] = {
      signal: String(i),
      groups: [`pin ${i}`],
      termination: 'crimp contact',
    };
    transfers.push({ from: `male.${i}`, to: `female.${i}`, rule: { type: 'passthrough' } });
  }

  // Template parameters become readOnly device attributes with defaults — fixed
  // by the device type, seeded onto instances by the materialize effect.
  // The attribute key is `pinCount` (not `pins`): the instance already carries
  // a `pins` map (per-pin overrides), so a device attribute named `pins` would
  // collide with it.
  const attributes: AttributeDefinition[] = [
    {
      key: 'pinCount',
      type: 'number',
      label: 'Number of pins',
      readOnly: true,
      default: pinCount,
    },
    ...(description !== undefined
      ? [
          {
            key: 'description',
            type: 'string' as const,
            label: 'Description',
            readOnly: true,
            default: description,
          },
        ]
      : []),
  ];

  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      description: description ?? `${pinCount}-pin Deutsch connector`,
      symbol: 'Connector',
      pinsHideable: true,
      pinOrderable: true,
      attributes,
      pins: allPins,
      connectors: {
        male: {
          description: 'Male side',
        },
        female: {
          description: 'Female side',
        },
      },
      transfers,
    },
  };
}
