import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type {
  AttributeDefinition,
  DeviceTypePinInfo,
  GenerateDeviceTypeResult,
} from '@harnessery/sdk';

export type Cylinders = 4 | 6;
export type PowerBus = 'single' | 'dual';

export type TemplateParameters = {
  cylinders: Cylinders;
  /** 6-cylinder only; ignored for 4 cylinders. */
  powerBus?: PowerBus;
};

export const templateParameterAttributes: AttributeDefinition[] = [
  {
    key: 'cylinders',
    type: 'number',
    label: 'Cylinders',
    description: 'Engine cylinders: 4 (two relay boxes) or 6 (one relay box).',
    options: [
      { label: '4', value: 4 },
      { label: '6', value: 6 },
    ],
  },
  {
    key: 'powerBus',
    type: 'string',
    label: 'Power bus',
    description:
      '6-cylinder only: a dual power bus feeds the injector selector switch from both buses.',
    options: [
      { label: 'Single', value: 'single' },
      { label: 'Dual', value: 'dual' },
    ],
  },
];

export const datasheets = ['http://www.sdsefi.com/em6acman14.9.pdf'];

const WIRE = 'wire';
const INJECTOR_TERMINATION = 'crimp contact (Weatherpack)';

export function generateDeviceType({
  cylinders,
  powerBus,
}: TemplateParameters): GenerateDeviceTypeResult {
  const dualBus = cylinders === 6 && powerBus === 'dual';
  const pins: Record<string, DeviceTypePinInfo> = {};

  if (cylinders === 4) {
    // Two identical boxes; their red +12V wires are joined at the factory.
    pins['PWR'] = { signal: '+12V (RED)', hideGroup: 'power', termination: WIRE };
    pins['GND1'] = { signal: 'GROUND BOX 1 (BLACK)', hideGroup: 'power', termination: WIRE };
    pins['GND2'] = { signal: 'GROUND BOX 2 (BLACK)', hideGroup: 'power', termination: WIRE };
  } else if (dualBus) {
    // The PRI/NORMAL/BAK switch takes both buses; its middle terminal feeds
    // the relay box and, crimped in with it, the knob relay's yellow wire.
    pins['BUSA'] = { signal: '+12V BUS A (RED)', hideGroup: 'power', termination: WIRE };
    pins['BUSB'] = { signal: '+12V BUS B (PURPLE)', hideGroup: 'power', termination: WIRE };
    pins['SW'] = { signal: 'SWITCHED +12V', hideGroup: 'power', termination: '0.250" faston' };
    pins['GND'] = { signal: 'GROUND', hideGroup: 'power', termination: WIRE };
  } else {
    pins['PWR'] = { signal: '+12V', hideGroup: 'power', termination: WIRE };
    pins['GND'] = { signal: 'GROUND', hideGroup: 'power', termination: WIRE };
  }

  // Factory wire colors of the injector outputs, cylinder 1 first.
  const colors =
    cylinders === 4
      ? ['BLACK', 'RED', 'GREEN', 'WHITE']
      : ['ORANGE', 'YELLOW', 'GREEN', 'GRAY', 'WHITE', 'PURPLE'];
  for (const [index, color] of colors.entries()) {
    const injector = index + 1;
    pins[`INJ${injector}`] = {
      signal: `INJECTOR ${injector} (${color})`,
      hideGroup: 'injectors',
      termination: INJECTOR_TERMINATION,
    };
  }

  if (cylinders === 6) {
    // Blue and brown from the knob relay, inserted into the box's right connector.
    pins['KNOB1'] = {
      signal: 'KNOB RELAY (BLUE)',
      hideGroup: 'knob relay',
      termination: 'crimp contact',
    };
    pins['KNOB2'] = {
      signal: 'KNOB RELAY (BROWN)',
      hideGroup: 'knob relay',
      termination: 'crimp contact',
    };
  }

  const what =
    cylinders === 4
      ? 'two relay boxes and the SPST Fuel ECU switch, which move all 4 injectors from the primary to the backup ECU'
      : 'one relay box and the PRI/NORMAL/BAK switch: in NORMAL each ECU drives 3 injectors, in PRI or BAK one ECU drives all 6';

  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      description: `SDS injector relay for a dual EM-6 ECU, ${cylinders}-cylinder${cylinders === 6 ? `, ${dualBus ? 'dual' : 'single'} power bus` : ''}: ${what}. The harnesses from both ECUs' Molex connectors and the switch come pre-wired and are not modeled`,
      datasheets,
      attributes: [
        {
          key: 'cylinders',
          type: 'number',
          label: 'Cylinders',
          readOnly: true,
          default: cylinders,
        },
        ...(cylinders === 6
          ? [
              {
                key: 'powerBus',
                type: 'string' as const,
                label: 'Power bus',
                readOnly: true,
                default: dualBus ? 'dual' : 'single',
              },
            ]
          : []),
      ],
      pins,
      symbol: 'Device',
      pinOrderable: true,
    },
  };
}
