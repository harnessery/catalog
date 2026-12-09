import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type {
  AttributeDefinition,
  DeviceType,
  DeviceTypePinInfo,
  GenerateDeviceTypeResult,
} from '@harnessery/sdk';

export type Ecu = 'single' | 'dual';
export type Cylinders = 4 | 6;
export type PowerBus = 'single' | 'dual';

export type TemplateParameters = {
  ecu: Ecu;
  cylinders: Cylinders;
  /** Dual 6-cylinder only; ignored otherwise. */
  powerBus?: PowerBus;
};

export const templateParameterAttributes: AttributeDefinition[] = [
  {
    key: 'ecu',
    type: 'string',
    label: 'ECU',
    description:
      'Single ECU, or dual ECU: the primary and backup boards with the injector relay (and, for 6 cylinders, the mixture knob relay) as one device.',
    options: [
      { label: 'Single', value: 'single' },
      { label: 'Dual', value: 'dual' },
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
  {
    key: 'powerBus',
    type: 'string',
    label: 'Power bus',
    description:
      'Dual 6-cylinder only: with a dual power bus, the injector selector switch is fed from both buses.',
    options: [
      { label: 'Single', value: 'single' },
      { label: 'Dual', value: 'dual' },
    ],
  },
];

export const datasheets = ['http://www.sdsefi.com/em6acman14.9.pdf'];

/** One ECU board: a single ECU, or the primary or backup board of a dual ECU. */
type Board = 'single' | 'primary' | 'backup';

type Pin = { signal: string | string[]; hideGroup: string };

const STARTER_GROUND_ACTIVE = 'STARTER INPUT (GROUND ACTIVE)';
const KNOB_PINS = ['3', '14', '19'];

/** DB25 main harness pins: EM-6 manual, ECU pinouts. */
function db25Pins(board: Board, cylinders: Cylinders): Record<string, Pin> {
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
  const remove = (...remove: string[]) => remove.forEach((pin) => delete pins[pin]);
  if (board !== 'single' && cylinders === 6) {
    // Both boards' knob cables plug into the knob relay box, part of the device.
    remove(...KNOB_PINS);
  }
  if (board === 'backup') {
    // The backup shares the primary's TPS: a 6-cylinder backup takes only its
    // signal, a 4-cylinder one none. A 4-cylinder backup also has no knob,
    // air temperature or engine temperature sensor.
    remove('2', '25');
    if (cylinders === 4) {
      remove(...KNOB_PINS, '7', '16', '17', '20', '21');
    }
  }
  return pins;
}

/** 16-position Molex injector drive pins (2 rows of 8: 1–8 and 9–16). */
function molexPins(board: Board, cylinders: Cylinders): Record<string, Pin> {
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
  if (board === 'backup' && cylinders === 4) {
    // Closed loop runs on the primary only; pin 9 stays a starter input.
    pins['9'] = { signal: STARTER_GROUND_ACTIVE, hideGroup: 'closed loop' };
  }
  if (board === 'single') {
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

/**
 * The injector relay's wire leads (and, for 6 cylinders, the knob relay's):
 * their factory wire colors are in the signal names.
 */
function relayPins(cylinders: Cylinders, dualBus: boolean): Record<string, Pin> {
  const pins: Record<string, Pin> = {};
  if (cylinders === 4) {
    // Two identical boxes; their red +12V wires are joined at the factory.
    pins['PWR'] = { signal: '+12V (RED)', hideGroup: 'relay power' };
    pins['GND1'] = { signal: 'GROUND BOX 1 (BLACK)', hideGroup: 'relay power' };
    pins['GND2'] = { signal: 'GROUND BOX 2 (BLACK)', hideGroup: 'relay power' };
  } else if (dualBus) {
    // The PRI/NORMAL/BAK switch takes both buses; its middle terminal feeds
    // the injector relay and the knob relay.
    pins['BUSA'] = { signal: '+12V BUS A (RED)', hideGroup: 'relay power' };
    pins['BUSB'] = { signal: '+12V BUS B (PURPLE)', hideGroup: 'relay power' };
    pins['GND'] = { signal: 'GROUND (BLACK)', hideGroup: 'relay power' };
  } else {
    pins['PWR'] = { signal: '+12V (RED)', hideGroup: 'relay power' };
    pins['KNOBPWR'] = { signal: '+12V KNOB RELAY (YELLOW)', hideGroup: 'relay power' };
    pins['GND'] = { signal: 'GROUND (BLACK)', hideGroup: 'relay power' };
  }
  const colors =
    cylinders === 4
      ? ['BLACK', 'RED', 'GREEN', 'WHITE']
      : ['ORANGE', 'YELLOW', 'GREEN', 'GRAY', 'WHITE', 'PURPLE'];
  for (const [index, color] of colors.entries()) {
    pins[`INJ${index + 1}`] = {
      signal: `INJECTOR ${index + 1} (${color})`,
      hideGroup: 'injectors',
    };
  }
  return pins;
}

/** The knob relay's Mate-n-Lok to the mixture knob (dual 6-cylinder). */
const KNOB_RELAY_PINS: Record<string, Pin> = {
  '1': { signal: 'KNOB +5V', hideGroup: 'knob' },
  '2': { signal: 'KNOB SIGNAL', hideGroup: 'knob' },
  '3': { signal: 'KNOB GROUND', hideGroup: 'knob' },
};

const D_SUB = 'crimp contact (D-sub #20)';
const MOLEX = 'crimp contact (Molex)';

export function generateDeviceType({
  ecu,
  cylinders,
  powerBus,
}: TemplateParameters): GenerateDeviceTypeResult {
  const dual = ecu === 'dual';
  const dualBus = dual && cylinders === 6 && powerBus === 'dual';
  const pins: Record<string, DeviceTypePinInfo> = {};
  const connectors: NonNullable<DeviceType['connectors']> = {};

  const add = (
    connector: string,
    description: string,
    termination: string,
    connectorPins: Record<string, Pin>,
    groupPrefix = '',
  ) => {
    connectors[connector] = { description };
    const order = (pin: string) => (/^\d+$/.test(pin) ? Number(pin) : Number.MAX_SAFE_INTEGER);
    for (const pin of Object.keys(connectorPins).sort((a, b) => order(a) - order(b))) {
      const { signal, hideGroup } = connectorPins[pin]!;
      pins[`${connector}.${pin}`] = { signal, hideGroup: groupPrefix + hideGroup, termination };
    }
  };

  const boards: [Board, string, string][] = dual
    ? [
        ['primary', 'Pri', 'primary '],
        ['backup', 'Bak', 'backup '],
      ]
    : [['single', '', '']];
  for (const [board, prefix, groupPrefix] of boards) {
    const whose = dual ? `${board} ECU ` : '';
    add(
      `${prefix}DB25`,
      `25-pin D-Sub ${whose}main harness connector`,
      D_SUB,
      db25Pins(board, cylinders),
      groupPrefix,
    );
    add(
      `${prefix}Molex`,
      `16-position Molex ${whose}injector drive connector`,
      MOLEX,
      molexPins(board, cylinders),
      groupPrefix,
    );
    add(
      `${prefix}Hall`,
      `9-pin D-Sub ${whose}Hall sensor connector (middle DB9 port)`,
      D_SUB,
      HALL_PINS,
      groupPrefix,
    );
  }
  if (dual) {
    add('Relay', 'Injector relay wire leads', 'wire', relayPins(cylinders, dualBus));
    if (cylinders === 6) {
      add(
        'Knob',
        '3-pin Mate-n-Lok from the knob relay to the mixture knob',
        'crimp contact (Mate-n-Lok)',
        KNOB_RELAY_PINS,
      );
    }
  }

  const attributes: AttributeDefinition[] = [
    { key: 'ecu', type: 'string', label: 'ECU', readOnly: true, default: ecu },
    { key: 'cylinders', type: 'number', label: 'Cylinders', readOnly: true, default: cylinders },
  ];
  if (dual && cylinders === 6) {
    attributes.push({
      key: 'powerBus',
      type: 'string',
      label: 'Power bus',
      readOnly: true,
      default: dualBus ? 'dual' : 'single',
    });
  }

  const description = dual
    ? `SDS EM-6 EFII dual ECU, ${cylinders}-cylinder${cylinders === 6 ? `, ${dualBus ? 'dual' : 'single'} power bus` : ''}: primary and backup boards (DB25, 16-position Molex and Hall sensor DB9 each) with the injector relay${cylinders === 6 ? ' and mixture knob relay' : ''}. The factory harnesses between them and the pre-wired ECU selector switch are not modeled`
    : `SDS EM-6 EFII single ECU, ${cylinders}-cylinder: DB25 main harness, 16-position Molex injector drive connector and the DB9 Hall sensor connector`;

  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      description,
      datasheets,
      attributes,
      pins,
      connectors,
      symbol: 'Device',
      pinOrderable: true,
    },
  };
}
