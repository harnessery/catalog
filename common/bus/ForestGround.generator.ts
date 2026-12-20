import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type {
  AttributeDefinition,
  GenerateDeviceTypeResult,
  DeviceTypePinInfo,
} from '@harnessery/sdk';

export type TemplateParameters = {
  columns: number;
  rows: number;
  stud?: boolean;
};

export interface Parameters extends TemplateParameters {
  pins?: Record<number, { signal?: string }>;
  description?: string;
}

/**
 * Template parameters expressed as attribute definitions so the import modal
 * reuses the metadata-driven `AttributeFields` renderer.
 */
export const templateParameterAttributes: AttributeDefinition[] = [
  {
    key: 'columns',
    type: 'number',
    label: 'Columns',
    description: 'Number of tabs per row.',
  },
  {
    key: 'rows',
    type: 'number',
    label: 'Rows',
    description: 'Number of rows.',
  },
  {
    key: 'stud',
    type: 'boolean',
    label: 'Stud',
    description: 'Add a stud connection to the left of the ground block.',
  },
];

export function generateDeviceType({
  columns,
  rows,
  stud,
}: TemplateParameters): GenerateDeviceTypeResult {
  const total = columns * rows;

  const pins: Record<number, DeviceTypePinInfo> = {};
  // The symbol draws every tab and the stud whatever it is given: never hidden.
  for (let i = 1; i <= total; i++) {
    pins[i] = {
      portal: 'Ground',
      termination: '0.250" faston tab',
      attrGroup: 'tabs',
      hideable: false,
    };
  }
  if (stud) {
    pins[total + 1] = {
      signal: 'GND STUD',
      portal: 'GroundStud',
      termination: 'M6 stud',
      hideable: false,
    };
  }

  // Template parameters become readOnly device attributes with defaults — fixed
  // by the device type, seeded onto instances by the materialize effect.
  const attributes: AttributeDefinition[] = [
    {
      key: 'columns',
      type: 'number',
      label: 'Columns',
      readOnly: true,
      default: columns,
    },
    {
      key: 'rows',
      type: 'number',
      label: 'Rows',
      readOnly: true,
      default: rows,
    },
    ...(stud
      ? [
          {
            key: 'stud',
            type: 'boolean' as const,
            label: 'Stud',
            readOnly: true,
            default: true,
          },
        ]
      : []),
  ];

  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      description: `Forest of tabs ground block, ${columns}×${rows}`,
      symbol: 'ForestGround',
      attributes,
      attributeGroups: {
        tabs: {
          title: 'Tabs',
          attributes: [{ key: 'signal', type: 'string', label: 'Signal' }],
        },
      },
      pins,
    },
  };
}
