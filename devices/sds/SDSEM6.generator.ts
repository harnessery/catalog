import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type {
  AttributeDefinition,
  DeviceTypePinInfo,
  GenerateDeviceTypeResult,
} from '@harnessery/sdk';

export type Role = 'single' | 'primary' | 'backup';
export type Cylinders = 4 | 6;

export type TemplateParameters = {
  role: Role;
  cylinders: Cylinders;
};

export const templateParameterAttributes: AttributeDefinition[] = [
  {
    key: 'role',
    type: 'string',
    label: 'Role',
    description:
      'Single ECU, or the primary or backup board of a dual ECU. In a dual system the injectors connect to the SDS injector relay, not to the ECU.',
    options: [
      { label: 'Single', value: 'single' },
      { label: 'Primary', value: 'primary' },
      { label: 'Backup', value: 'backup' },
    ],
  },
  {
    key: 'cylinders',
    type: 'number',
    label: 'Cylinders',
    description: 'Engine cylinders: 4 or 6.',
    options: [
      { label: '4', value: 4 },
      { label: '6', value: 6 },
    ],
  },
];

export const datasheets = ['http://www.sdsefi.com/em6acman14.9.pdf'];

type Pin = { signal: string | string[]; hideGroup: string };

const STARTER_GROUND_ACTIVE = 'STARTER INPUT (GROUND ACTIVE)';

/** DB25 main harness pins: EM-6 manual, ECU pinouts. */
function db25Pins({ role, cylinders }: TemplateParameters): Record<string, Pin> {
  const pins: Record<string, Pin> = {
    '1': { signal: 'SWITCHED 12V POWER', hideGroup: 'power' },
    '2': { signal: 'TPS +5V', hideGroup: 'tps' },
    '3': { signal: 'KNOB +5V', hideGroup: 'knob' },
    '4': { signal: 'MAP +5V', hideGroup: 'map' },
    '5': { signal: 'FUTURE USE', hideGroup: 'future use' },
    '6': { signal: 'MAP SIGNAL', hideGroup: 'map' },
    '7': { signal: 'AIR TEMP +', hideGroup: 'air temp' },
    '9': { signal: 'COIL TRIGGER A', hideGroup: 'coil triggers' },
    '11': {
      signal: cylinders === 4 ? 'COIL TRIGGER B' : 'COIL TRIGGER C',
      hideGroup: 'coil triggers',
    },
    '12': { signal: '5V TACH OUTPUT', hideGroup: 'tach' },
    '13': { signal: ['STARTER INPUT', 'LOP SWITCH INPUT'], hideGroup: 'inputs' },
    '14': { signal: 'KNOB GROUND', hideGroup: 'knob' },
    '15': { signal: 'MAP GROUND', hideGroup: 'map' },
    '16': { signal: 'AIR TEMP GROUND', hideGroup: 'air temp' },
    '17': { signal: 'ENGINE TEMP GROUND', hideGroup: 'engine temp' },
    '18': { signal: 'ECU GROUND', hideGroup: 'power' },
    '19': { signal: 'KNOB SIGNAL', hideGroup: 'knob' },
    '20': { signal: 'ENGINE TEMP +', hideGroup: 'engine temp' },
    '21': { signal: 'TPS SIGNAL', hideGroup: 'tps' },
    '22': { signal: '12V TACH OUTPUT', hideGroup: 'tach' },
    '23': { signal: 'FUTURE USE', hideGroup: 'future use' },
    '24': { signal: 'O2 SENSOR INPUT', hideGroup: 'o2' },
    '25': { signal: 'TPS GROUND', hideGroup: 'tps' },
  };
  if (cylinders === 6) {
    pins['10'] = { signal: 'COIL TRIGGER B', hideGroup: 'coil triggers' };
  }
  if (role === 'backup') {
    // The backup shares the primary's TPS: a 6-cylinder backup takes only its
    // signal, a 4-cylinder one none. A 4-cylinder backup also has no knob,
    // air temperature or engine temperature sensor.
    delete pins['2'];
    delete pins['25'];
    if (cylinders === 4) {
      for (const pin of ['3', '7', '14', '16', '17', '19', '20', '21']) {
        delete pins[pin];
      }
    }
  }
  return pins;
}

/** 16-position Molex injector drive pins (2 rows of 8: 1–8 and 9–16). */
function molexPins({ role, cylinders }: TemplateParameters): Record<string, Pin> {
  const pins: Record<string, Pin> = {
    '1': {
      signal: ['FUEL PUMP RELAY TRIGGER', 'WIDEBAND RELAY TRIGGER'],
      hideGroup: 'relay output',
    },
    '2': { signal: 'FUEL FLOW OUTPUT', hideGroup: 'fuel flow' },
    '3': { signal: 'RPM SWITCH OUTPUT', hideGroup: 'rpm switch' },
    '8': { signal: 'GROUND', hideGroup: 'power' },
    '9': { signal: ['CLOSED LOOP ENABLE', STARTER_GROUND_ACTIVE], hideGroup: 'closed loop' },
    '10': { signal: ['OCTANE RETARD', STARTER_GROUND_ACTIVE], hideGroup: 'octane' },
    '11': { signal: 'FAULT LED', hideGroup: 'fault led' },
    '16': { signal: 'GROUND', hideGroup: 'power' },
  };
  if (role === 'backup' && cylinders === 4) {
    // Closed loop runs on the primary only; pin 9 stays a starter input.
    pins['9'] = { signal: STARTER_GROUND_ACTIVE, hideGroup: 'closed loop' };
  }
  if (role === 'single') {
    // Read from the single-ECU injector wiring drawings. A dual ECU's
    // injector pins go to the injector relay through SDS's own harness.
    const injectors: Record<string, string> =
      cylinders === 4
        ? { '7': 'INJECTOR 1', '6': 'INJECTOR 2', '5': 'INJECTOR 3', '4': 'INJECTOR 4' }
        : {
            '7': 'INJECTORS 1/2',
            '15': 'INJECTORS 1/2',
            '5': 'INJECTORS 3/4',
            '13': 'INJECTORS 3/4',
            '4': 'INJECTORS 5/6',
            '12': 'INJECTORS 5/6',
          };
    for (const [pin, signal] of Object.entries(injectors)) {
      pins[pin] = { signal, hideGroup: 'injectors' };
    }
  }
  return pins;
}

const HALL_PINS: Record<string, Pin> = {
  '3': { signal: 'GROUND', hideGroup: 'hall sensor' },
  '4': { signal: 'TRIGGER', hideGroup: 'hall sensor' },
  '5': { signal: '+5V', hideGroup: 'hall sensor' },
  '8': { signal: 'SYNC', hideGroup: 'hall sensor' },
};

const ROLE_TEXT: Record<Role, string> = {
  single: 'single ECU',
  primary: 'primary board of a dual ECU',
  backup: 'backup board of a dual ECU',
};

export function generateDeviceType({
  role,
  cylinders,
}: TemplateParameters): GenerateDeviceTypeResult {
  const parameters = { role, cylinders };
  const pins: Record<string, DeviceTypePinInfo> = {};
  const add = (connector: string, termination: string, connectorPins: Record<string, Pin>) => {
    for (const pin of Object.keys(connectorPins).sort((a, b) => Number(a) - Number(b))) {
      pins[`${connector}.${pin}`] = { ...connectorPins[pin], termination };
    }
  };
  add('DB25', 'crimp contact (D-sub #20)', db25Pins(parameters));
  add('Molex', 'crimp contact (Molex)', molexPins(parameters));
  add('DB9', 'crimp contact (D-sub #20)', HALL_PINS);

  const injectorsNote =
    role === 'single'
      ? 'injectors, grounds and optional switch inputs and outputs'
      : 'grounds and optional switch inputs and outputs; its injector outputs reach the SDS injector relay through a factory harness that is not modeled';

  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      description: `SDS EM-6 EFII engine control unit, ${cylinders}-cylinder, ${ROLE_TEXT[role]}: DB25 main harness, 16-position Molex (${injectorsNote}), and the DB9 Hall sensor connector`,
      datasheets,
      attributes: [
        {
          key: 'role',
          type: 'string',
          label: 'Role',
          readOnly: true,
          default: role,
        },
        {
          key: 'cylinders',
          type: 'number',
          label: 'Cylinders',
          readOnly: true,
          default: cylinders,
        },
      ],
      pins,
      connectors: {
        DB25: { description: '25-pin D-Sub main harness connector' },
        Molex: { description: '16-position Molex injector drive connector' },
        DB9: { description: '9-pin D-Sub Hall sensor connector (middle DB9 port)' },
      },
      symbol: 'Device',
      pinOrderable: true,
    },
  };
}
