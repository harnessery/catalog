import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type {
  AttributeDefinition,
  DeviceType,
  DeviceTypePinInfo,
  GenerateDeviceTypeResult,
} from '@harnessery/sdk';

/**
 * The contact arrangement, which decides the terminals (numbered as DIN 72552
 * does, the numbers printed on the relay):
 * - `make`: 30 to 87 when energized (4 terminals);
 * - `changeover`: 30 rests on 87a and moves to 87 when energized (5 terminals);
 * - `dual`: 30 to both 87 and 87b when energized (5 terminals).
 */
export type Form = 'make' | 'changeover' | 'dual';
/** What is wired across the coil inside the relay. A diode makes the coil polarized: 86 is positive. */
export type Suppression = 'none' | 'resistor' | 'diode';

export type TemplateParameters = {
  form: Form;
  suppression: Suppression;
  /** The contact rating as written on the relay, e.g. `40A`. Shown, never checked. */
  rating?: string;
};

const FORM_OPTIONS = [
  { label: 'Make (30, 87)', value: 'make' },
  { label: 'Changeover (30, 87, 87a)', value: 'changeover' },
  { label: 'Dual output (30, 87, 87b)', value: 'dual' },
];

const SUPPRESSION_OPTIONS = [
  { label: 'None', value: 'none' },
  { label: 'Resistor', value: 'resistor' },
  { label: 'Diode', value: 'diode' },
];

export const templateParameterAttributes: AttributeDefinition[] = [
  {
    key: 'form',
    type: 'string',
    label: 'Contacts',
    description:
      'Make: 30 to 87 when energized. Changeover: 30 rests on 87a and moves to 87. Dual output: 30 to both 87 and 87b.',
    options: FORM_OPTIONS,
  },
  {
    key: 'suppression',
    type: 'string',
    label: 'Coil suppression',
    description:
      'What is wired across the coil inside the relay. With a diode the coil is polarized: 86 is positive.',
    options: SUPPRESSION_OPTIONS,
  },
  {
    key: 'rating',
    type: 'string',
    label: 'Rating',
    description: 'The contact rating as written on the relay, e.g. 40A. Shown, never checked.',
  },
];

const FORM_NAMES: Record<Form, string> = {
  make: 'SPST-NO',
  changeover: 'SPDT',
  dual: 'SPST-NO dual output',
};

const SUPPRESSION_NAMES: Record<Suppression, string> = {
  none: '',
  resistor: ', coil resistor',
  diode: ', coil diode (86 positive)',
};

function relayDescription(form: Form, suppression: Suppression, rating: string): string {
  const ratingText = rating === '' ? '' : ` ${rating}`;
  return `Relay ${FORM_NAMES[form]}${ratingText}${SUPPRESSION_NAMES[suppression]}`;
}

export function generateDeviceType(params: TemplateParameters): GenerateDeviceTypeResult {
  const { form, suppression } = params;
  const rating = (params.rating ?? '').trim();
  const polarized = suppression === 'diode';

  // The symbol draws the common, the NO contact and the coil whatever it is
  // given: they are never hidden. A changeover's NC (87a) or a dual's second
  // NO (87b) is drawn only when given.
  const pins: Record<string, DeviceTypePinInfo> = {
    '30': { signal: 'COMMON', hideable: false },
    '87': { signal: 'NO', hideable: false },
  };
  const transfers: NonNullable<DeviceType['transfers']> = [
    { from: '30', to: '87', rule: { type: 'switched' } },
  ];
  if (form === 'changeover') {
    pins['87a'] = { signal: 'NC' };
    transfers.push({ from: '30', to: '87a', rule: { type: 'switched' } });
  }
  if (form === 'dual') {
    pins['87b'] = { signal: 'NO 2' };
    transfers.push({ from: '30', to: '87b', rule: { type: 'switched' } });
  }
  pins['86'] = { signal: polarized ? 'COIL+' : 'COIL', hideable: false };
  pins['85'] = { signal: polarized ? 'COIL-' : 'COIL', hideable: false };
  transfers.push({ from: '86', to: '85', rule: { type: 'load' } });

  // Template parameters become readOnly device attributes with defaults — fixed
  // by the device type, seeded onto instances by the materialize effect.
  const attributes: AttributeDefinition[] = [
    {
      key: 'form',
      type: 'string',
      label: 'Contacts',
      readOnly: true,
      default: form,
      options: FORM_OPTIONS,
    },
    {
      key: 'suppression',
      type: 'string',
      label: 'Coil suppression',
      readOnly: true,
      default: suppression,
      options: SUPPRESSION_OPTIONS,
    },
    {
      key: 'rating',
      type: 'string',
      label: 'Rating',
      readOnly: true,
      default: rating,
    },
  ];

  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      symbol: 'Relay',
      description: relayDescription(form, suppression, rating),
      attributes,
      pins,
      transfers,
    },
  };
}
