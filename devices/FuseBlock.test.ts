import { expect, test } from 'bun:test';
import { generateDeviceType } from './FuseBlock.generator.ts';
import type { TemplateParameters } from './FuseBlock.generator.ts';

/** Transfers as `STUDn~position`, sorted for stable comparison. */
const transfers = (params: TemplateParameters) =>
  (generateDeviceType(params).device.transfers ?? [])
    .map((transfer) => `${transfer.from}~${transfer.to}`)
    .sort();

const studs = (params: TemplateParameters) =>
  Object.keys(generateDeviceType(params).device.pins ?? {}).filter((pin) => pin.startsWith('STUD'));

const attributeDefaults = (params: TemplateParameters) =>
  Object.fromEntries(
    (generateDeviceType(params).device.attributes ?? []).map((attribute) => [
      attribute.key,
      attribute.default,
    ]),
  );

test('single input feeds every position from STUD1', () => {
  expect(studs({ positions: 4 })).toEqual(['STUD1']);
  expect(transfers({ positions: 4 })).toEqual(['STUD1~1', 'STUD1~2', 'STUD1~3', 'STUD1~4']);
  expect(attributeDefaults({ positions: 4 })).toEqual({ positions: 4, dual: false, split: 0 });
});

test('split is ignored without a dual input', () => {
  expect(transfers({ positions: 2, split: 1 })).toEqual(['STUD1~1', 'STUD1~2']);
  expect(attributeDefaults({ positions: 2, split: 1 })).toEqual({
    positions: 2,
    dual: false,
    split: 0,
  });
});

test('split bus feeds 1..N from STUD1 and the rest from STUD2', () => {
  const params = { positions: 4, dual: true, split: 2 };
  expect(studs(params)).toEqual(['STUD1', 'STUD2']);
  expect(transfers(params)).toEqual(['STUD1~1', 'STUD1~2', 'STUD2~3', 'STUD2~4']);
  expect(attributeDefaults(params)).toEqual({ positions: 4, dual: true, split: 2 });
});

test('dual input without a split is a common bus fed by both studs', () => {
  const params = { positions: 2, dual: true };
  expect(studs(params)).toEqual(['STUD1', 'STUD2']);
  expect(transfers(params)).toEqual(['STUD1~1', 'STUD1~2', 'STUD2~1', 'STUD2~2']);
  expect(attributeDefaults(params)).toEqual({ positions: 2, dual: true, split: 0 });
});

const hideGroups = (params: TemplateParameters) =>
  Object.fromEntries(
    Object.entries(generateDeviceType(params).device.pins ?? {})
      .filter(([, pin]) => pin.hideGroup !== undefined)
      .map(([pinId, pin]) => [pinId, pin.hideGroup]),
  );

test('split bus hides each side as its own group', () => {
  expect(hideGroups({ positions: 4, dual: true, split: 1 })).toEqual({
    1: 'fuses1',
    2: 'fuses2',
    3: 'fuses2',
    4: 'fuses2',
  });
});

test('single input and common bus hide every position as one group', () => {
  for (const params of [{ positions: 2 }, { positions: 2, dual: true }]) {
    expect(hideGroups(params)).toEqual({ 1: 'fuses', 2: 'fuses' });
  }
});
