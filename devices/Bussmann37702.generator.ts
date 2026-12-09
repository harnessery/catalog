import { DEVICE_TYPE_SCHEMA_V1 } from '@harnessery/sdk';
import type { AttributeDefinition, GenerateDeviceTypeResult } from '@harnessery/sdk';

export type FuseInfo = {
  label: string;
  short?: string;
  rating: `${number}A`;
};

export type Parameters = {
  fuseUnswitched?: FuseInfo;
  fuseSwitched?: FuseInfo;
};

/**
 * Template parameters expressed as attribute definitions so the import modal
 * reuses the metadata-driven `AttributeFields` renderer. This generator is
 * fixed — it takes no template parameters.
 */
export const templateParameterAttributes: AttributeDefinition[] = [];

// Series 37700 spec sheet; eaton.com product pages refuse automated link checks.
export const datasheets = ['https://www.mouser.com/catalog/specsheets/eaton-bussmann-37700.pdf'];

export function generateDeviceType(): GenerateDeviceTypeResult {
  return {
    device: {
      $schema: DEVICE_TYPE_SCHEMA_V1,
      description:
        '70A 12V Power Relay Module with stud outputs and Delphi sealed signal connectors',
      part: '37702-1AN0025',
      datasheets,
      symbol: 'Bussmann37702',
      // Per-instance fuse info (rating / label / short) lives on the OUTPUT
      // stud pins via the `fuse` attrGroup — device attributes are primitives
      // only, so object-shaped data belongs on pin overrides.
      attributeGroups: {
        fuse: {
          title: 'Fuse',
          attributes: [
            { key: 'rating', type: 'string', label: 'Rating' },
            { key: 'label', type: 'string', label: 'Label' },
            { key: 'short', type: 'string', label: 'Short' },
          ],
        },
      },
      pins: {
        1: { signal: 'INPUT', portal: 'Stud', termination: 'stud' },
        2: {
          signal: 'OUTPUT NS',
          hideGroup: 'unswitched',
          portal: 'Stud',
          termination: 'stud',
          attrGroup: 'fuse',
        },
        3: {
          signal: 'OUTPUT SW',
          hideGroup: 'switched',
          portal: 'Stud',
          termination: 'stud',
          attrGroup: 'fuse',
        },
        'J1.1': {
          signal: 'COIL+',
          hideGroup: 'switched',
          termination: 'crimp contact (Delphi Metri-Pack 150)',
        },
        'J1.2': {
          signal: 'COIL-',
          hideGroup: 'switched',
          termination: 'crimp contact (Delphi Metri-Pack 150)',
        },
      },
      connectors: {
        J1: {
          description: 'Relay coil signal connector, Delphi Metri-Pack 150 series 2-way sealed',
        },
      },
      transfers: [
        { from: '1', to: '2', rule: { type: 'fuse' } },
        { from: '1', to: '3', rule: { type: 'fuse' } },
      ],
    },
  };
}
