import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type { AttributeDefinition, GenerateDeviceTypeResult } from '@harnessery/sdk';
import { connectorPins, pinCountAttribute } from './connectorPins.ts';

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
  const { pins, transfers } = connectorPins(pinCount);

  // Template parameters become readOnly device attributes with defaults — fixed
  // by the device type, seeded onto instances by the materialize effect.
  const attributes: AttributeDefinition[] = [
    pinCountAttribute(pinCount),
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
      description: description ?? `${pinCount}-pin connector`,
      symbol: 'Connector',
      pinsHideable: true,
      pinOrderable: true,
      attributes,
      pins,
      connectors: {
        pin: { description: 'Pins (male contacts)' },
        socket: { description: 'Sockets (female contacts)' },
      },
      transfers,
    },
  };
}
