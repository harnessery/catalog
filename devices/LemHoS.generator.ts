import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type {
  AttributeDefinition,
  DeviceTypePinInfo,
  GenerateDeviceTypeResult,
} from '@harnessery/sdk';

/**
 * LEM HO-S series open-loop Hall-effect current transducers (panel mount,
 * 15 × 8 mm aperture). Every member shares the same 5-pin connector (JST
 * B5B-PH header, mates PHR-5 housing + SPH-00xT contacts). Pinout and ratings
 * per LEM datasheet "HO-S series", version 7 (29 March 2022), electrical data
 * pages and the connection drawing on page 16.
 */
export type LemHoSPart =
  | 'HO 50-S-0100'
  | 'HO 100-S-0100'
  | 'HO 150-S-0100'
  | 'HO 200-S-0100'
  | 'HO 240-S-0100'
  | 'HO 250-S-0100'
  | 'HO 50-S/SP33-1106'
  | 'HO 100-S/SP33-1106'
  | 'HO 150-S/SP33-1106'
  | 'HO 200-S/SP33-1106'
  | 'HO 250-S/SP33-1106';

interface LemHoSVariant {
  /** Primary nominal RMS current, A. */
  nominalCurrent: number;
  /** Supply rail signal name. */
  supply: '+5V' | '+3.3V';
}

const VARIANTS: Record<LemHoSPart, LemHoSVariant> = {
  'HO 50-S-0100': { nominalCurrent: 50, supply: '+5V' },
  'HO 100-S-0100': { nominalCurrent: 100, supply: '+5V' },
  'HO 150-S-0100': { nominalCurrent: 150, supply: '+5V' },
  'HO 200-S-0100': { nominalCurrent: 200, supply: '+5V' },
  'HO 240-S-0100': { nominalCurrent: 240, supply: '+5V' },
  'HO 250-S-0100': { nominalCurrent: 250, supply: '+5V' },
  'HO 50-S/SP33-1106': { nominalCurrent: 50, supply: '+3.3V' },
  'HO 100-S/SP33-1106': { nominalCurrent: 100, supply: '+3.3V' },
  'HO 150-S/SP33-1106': { nominalCurrent: 150, supply: '+3.3V' },
  'HO 200-S/SP33-1106': { nominalCurrent: 200, supply: '+3.3V' },
  'HO 250-S/SP33-1106': { nominalCurrent: 250, supply: '+3.3V' },
};

export type TemplateParameters = {
  part: LemHoSPart;
};

export const templateParameterAttributes: AttributeDefinition[] = [
  {
    key: 'part',
    type: 'string',
    label: 'Part number',
    description: 'LEM HO-S part number, e.g. HO 150-S-0100',
    options: Object.keys(VARIANTS).map((value) => ({ label: value, value })),
  },
];

const TERMINATION = 'crimp contact (JST SPH-00xT, PHR-5 housing)';

function describeVariant(variant: LemHoSVariant): string {
  const { nominalCurrent, supply } = variant;
  const output =
    supply === '+5V'
      ? `±${nominalCurrent * 2.5}A measuring range, 800 mV @ IPN around 2.5 V Uref`
      : 'voltage output around Uref';
  return (
    `LEM HO-S open-loop Hall effect current sensor, IPN ${nominalCurrent}A, ` +
    `${supply.slice(1)} supply, ${output}, OCD output, 15 × 8 mm aperture, ` +
    '5-pin JST PH connector'
  );
}

export const datasheets = [
  'https://www.lem.com/sites/default/files/products_datasheets/ho-50__250-s_v7.pdf',
];

export function generateDeviceType({ part }: TemplateParameters): GenerateDeviceTypeResult {
  const variant = VARIANTS[part];
  if (!variant) {
    throw new Error(`Unsupported LEM HO-S variant: ${part}`);
  }
  const pins: Record<string, DeviceTypePinInfo> = {
    1: { signal: variant.supply, termination: TERMINATION },
    2: { signal: 'GND', termination: TERMINATION },
    3: { signal: 'VOUT', termination: TERMINATION },
    // Uref is bidirectional: internal reference output, or an external
    // reference input that overrides it. Often left unconnected.
    4: { signal: 'VREF', hideGroup: 'ref', termination: TERMINATION },
    // Open-drain over-current detect (active low). Often left unconnected.
    5: { signal: 'OCD', hideGroup: 'ocd', termination: TERMINATION },
  };
  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      description: describeVariant(variant),
      datasheets,
      symbol: 'Device',
      part,
      pins,
      pinOrderable: true,
    },
  };
}
