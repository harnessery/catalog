import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type { AttributeDefinition, GenerateDeviceTypeResult } from '@harnessery/sdk';
import { connectorPins, pinCountAttribute } from './connectorPins.ts';

export type Series = 'DT' | 'DTM' | 'DTP';

/** The key of an 8- or 12-pin housing (A, B, C or D), so neighbouring connectors cannot be swapped. */
export type Key = 'A' | 'B' | 'C' | 'D';

export type TemplateParameters = {
  series: Series;
  pins: number;
  /** 8- and 12-pin housings only; A when not given. */
  key?: Key;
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
  {
    key: 'key',
    type: 'string',
    label: 'Key',
    description:
      '8- and 12-pin housings only: the keying letter of the part number (A when not given).',
    options: ['A', 'B', 'C', 'D'].map((letter) => ({
      label: letter,
      value: letter,
    })),
  },
];

/**
 * The part number's arrangement: the pin count, then the contact type; 8- and
 * 12-pin housings write the count in two digits and end with their key
 * (`DTM06-08SA`, `DT04-12PB`).
 */
function arrangement(pinCount: number, contact: 'P' | 'S', key: Key): string {
  return pinCount >= 8
    ? `${String(pinCount).padStart(2, '0')}${contact}${key}`
    : `${pinCount}${contact}`;
}

/**
 * A Deutsch DT-family connector pair. Deutsch names the halves by housing, the
 * reverse of their contacts: the receptacle (`04`, `P`) holds the pins and has
 * the shroud the plug slides into; the plug (`06`, `S`) holds the sockets.
 */
export function generateDeviceType({
  series,
  pins: pinCount,
  key = 'A',
}: TemplateParameters): GenerateDeviceTypeResult {
  if (!PIN_COUNTS[series]?.includes(pinCount)) {
    throw new Error(`Deutsch ${series} is not made with ${pinCount} pins`);
  }
  if (!['A', 'B', 'C', 'D'].includes(key)) {
    throw new Error(`Deutsch key ${key} is not A, B, C or D`);
  }
  const { pins, transfers } = connectorPins(pinCount);
  const receptacle = `${series}04-${arrangement(pinCount, 'P', key)}`;
  const plug = `${series}06-${arrangement(pinCount, 'S', key)}`;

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
          description: `Sockets (female contacts) in the ${plug} plug, the in-line half`,
        },
      },
      transfers,
    },
  };
}
