import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type { AttributeDefinition, GenerateDeviceTypeResult } from '@harnessery/sdk';
import { connectorPins, pinCountAttribute } from './connectorPins.ts';

export type Series = 'DT' | 'DTM' | 'DTP';

export type TemplateParameters = {
  series: Series;
  pins: number;
};

/** The pin counts each series is made in. */
const PIN_COUNTS: Record<Series, number[]> = {
  DT: [2, 3, 4, 6, 8, 12],
  DTM: [2, 3, 4, 6, 8, 12],
  DTP: [2, 4],
};

export const templateParameterAttributes: AttributeDefinition[] = [
  {
    key: 'series',
    type: 'string',
    label: 'Series',
    description: 'DTM: size 20 contacts, 7.5 A. DT: size 16, 13 A. DTP: size 12, 25 A.',
    options: [
      { label: 'DTM', value: 'DTM' },
      { label: 'DT', value: 'DT' },
      { label: 'DTP', value: 'DTP' },
    ],
  },
  {
    key: 'pins',
    type: 'number',
    label: 'Number of pins',
    description: 'DT and DTM: 2, 3, 4, 6, 8 or 12. DTP: 2 or 4.',
  },
];

/**
 * A Deutsch DT-family connector pair. Deutsch names the halves by housing, the
 * reverse of their contacts: the receptacle (`04`, `P`) holds the pins and has
 * the shroud the plug slides into; the plug (`06`, `S`) holds the sockets.
 */
export function generateDeviceType({
  series,
  pins: pinCount,
}: TemplateParameters): GenerateDeviceTypeResult {
  if (!PIN_COUNTS[series]?.includes(pinCount)) {
    throw new Error(`Deutsch ${series} is not made with ${pinCount} pins`);
  }
  const { pins, transfers } = connectorPins(pinCount);
  const receptacle = `${series}04-${pinCount}P`;
  const plug = `${series}06-${pinCount}S`;

  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      description: `Deutsch ${series} ${pinCount}-pin connector: ${receptacle} receptacle (pins), ${plug} plug (sockets)`,
      symbol: 'Connector',
      pinsHideable: true,
      pinOrderable: true,
      attributes: [pinCountAttribute(pinCount)],
      pins,
      connectors: {
        pin: {
          description: `Pins (male contacts) in the ${receptacle} receptacle, the half made in flange-mount versions`,
        },
        socket: {
          description: `Sockets (female contacts) in the ${plug} plug, always in-line`,
        },
      },
      transfers,
    },
  };
}
