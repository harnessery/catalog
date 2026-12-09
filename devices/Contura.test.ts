import { expect, test } from 'bun:test';
import { generateDeviceType } from './Contura.generator.ts';

const D = (part: string) => generateDeviceType({ part }).device.description;
const P = (part: string) =>
  Object.keys(generateDeviceType({ part }).device.pins!)
    .map(Number)
    .sort((a, b) => a - b);
const RULE = {
  passthrough: '-',
  diode: '>',
  switched: '→',
  fuse: '~',
  load: '=',
  power: '+',
};
const T = (part: string) =>
  (generateDeviceType({ part }).device.transfers ?? [])
    .sort((a, b) => Number(a.from) - Number(b.from) || Number(a.to) - Number(b.to))
    .map((t) => `${t.from}${RULE[t.rule.type]}${t.to}`);
const H = (part: string) => {
  const pins = generateDeviceType({ part }).device.pins ?? {};
  const groups = new Set<string>();
  for (const p of Object.values(pins)) {
    if (p.hideGroup) {
      groups.add(p.hideGroup);
    }
  }
  return [...groups].sort();
};

test('Contura descriptions', () => {
  // Single pole
  expect(D('V1D1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF Single Pole Rocker Switch"`,
  );
  expect(D('V2D1S00B')).toMatchInlineSnapshot(
    `"Contura V-series (ON)-OFF Single Pole Rocker Switch"`,
  );
  expect(D('V3D1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-(OFF) Single Pole Rocker Switch"`,
  );
  expect(D('V4D1S00B')).toMatchInlineSnapshot(`"Contura V-series ON-ON Single Pole Rocker Switch"`);
  expect(D('V5D1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-(ON) Single Pole Rocker Switch"`,
  );
  expect(D('V6D1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Single Pole Rocker Switch"`,
  );
  expect(D('V7D1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-(ON) Single Pole Rocker Switch"`,
  );
  expect(D('V8D1S00B')).toMatchInlineSnapshot(
    `"Contura V-series (ON)-OFF-(ON) Single Pole Rocker Switch"`,
  );

  // Double pole
  expect(D('VAD1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF Double Pole Rocker Switch"`,
  );
  expect(D('VBD1S00B')).toMatchInlineSnapshot(
    `"Contura V-series (ON)-OFF Double Pole Rocker Switch"`,
  );
  expect(D('VCD1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-(OFF) Double Pole Rocker Switch"`,
  );
  expect(D('VDD1S00B')).toMatchInlineSnapshot(`"Contura V-series ON-ON Double Pole Rocker Switch"`);
  expect(D('VFD1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-(ON) Double Pole Rocker Switch"`,
  );
  expect(D('VJD1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Double Pole Rocker Switch"`,
  );
  expect(D('VKD1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-(ON) Double Pole Rocker Switch"`,
  );
  expect(D('VLDJS00B')).toMatchInlineSnapshot(
    `"Contura V-series (ON)-OFF-(ON) Double Pole Rocker Switch"`,
  );

  // J circuit illuminated variants (ON-OFF-ON, double pole)
  expect(D('VJD1AKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Double Pole Rocker Switch, Top Independent Lamp"`,
  );
  expect(D('VJD1BKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Double Pole Rocker Switch, Top Lamp (Illuminated Down)"`,
  );
  expect(D('VJD1CKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Double Pole Rocker Switch, Bottom Lamp (Illuminated Up)"`,
  );
  expect(D('VJD1HKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Double Pole Rocker Switch, Bottom Independent Lamp"`,
  );
  expect(D('VJD2DKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Double Pole Rocker Switch, Top Lamp (Illuminated Down), Bottom Lamp (Illuminated Down)"`,
  );
  expect(D('VJD2EKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Double Pole Rocker Switch, Top Lamp (Illuminated Up), Bottom Lamp (Illuminated Up)"`,
  );
  expect(D('VJD2FKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Double Pole Rocker Switch, Top Independent Lamp, Bottom Lamp (Illuminated Up)"`,
  );
  expect(D('VJD2GKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Double Pole Rocker Switch, Top Independent Lamp, Bottom Lamp (Illuminated Up)"`,
  );
  expect(D('VJD2UKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Double Pole Rocker Switch, Top Independent Lamp, Bottom Independent Lamp"`,
  );

  // 6 circuit illuminated variants (ON-OFF-ON, single pole)
  expect(D('V6D1AKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Single Pole Rocker Switch, Top Independent Lamp"`,
  );
  expect(D('V6D1BKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Single Pole Rocker Switch, Top Lamp (Illuminated Down)"`,
  );
  expect(D('V6D1CKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Single Pole Rocker Switch, Bottom Lamp (Illuminated Up)"`,
  );
  expect(D('V6D1HKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Single Pole Rocker Switch, Bottom Independent Lamp"`,
  );
  expect(D('V6D2DKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Single Pole Rocker Switch, Top Lamp (Illuminated Down), Bottom Lamp (Illuminated Down)"`,
  );
  expect(D('V6D2EKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Single Pole Rocker Switch, Top Lamp (Illuminated Up), Bottom Lamp (Illuminated Up)"`,
  );
  expect(D('V6D2GKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Single Pole Rocker Switch, Top Independent Lamp, Bottom Lamp (Illuminated Up)"`,
  );
  expect(D('V6D2UKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Single Pole Rocker Switch, Top Independent Lamp, Bottom Independent Lamp"`,
  );

  // Special variants
  expect(D('VHD1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-ON-ON Double Pole Rocker Switch"`,
  );
  expect(D('VGD1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-ON-OFF Double Pole Rocker Switch"`,
  );
  expect(D('VSD1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-ON-ON Double Pole Rocker Switch"`,
  );
  expect(D('VMD1S00B')).toMatchInlineSnapshot(
    `"Contura V-series (ON)-ON-OFF Double Pole Rocker Switch"`,
  );
  expect(D('VRD1S00B')).toMatchInlineSnapshot(
    `"Contura V-series (ON)-ON-ON Double Pole Rocker Switch"`,
  );
  expect(D('VED1S00B')).toMatchInlineSnapshot(
    `"Contura V-series ON-ON-ON Double Pole Rocker Switch"`,
  );
});

test('Contura pins', () => {
  // Single pole
  expect(P('V1D1S00B')).toEqual([2, 3]);
  expect(P('V2D1S00B')).toEqual([2, 3]);
  expect(P('V3D1S00B')).toEqual([2, 3]);
  expect(P('V4D1S00B')).toEqual([1, 2, 3]);
  expect(P('V5D1S00B')).toEqual([1, 2, 3]);
  expect(P('V6D1S00B')).toEqual([1, 2, 3]);
  expect(P('V7D1S00B')).toEqual([1, 2, 3]);
  expect(P('V8D1S00B')).toEqual([1, 2, 3]);

  // 6 illuminated (ON-OFF-ON single pole)
  expect(P('V6D1AKKB')).toEqual([1, 2, 3, 7, 8]);
  expect(P('V6D1BKKB')).toEqual([1, 2, 3, 7]);
  expect(P('V6D1CKKB')).toEqual([1, 2, 3, 7]);
  expect(P('V6D2DKKB')).toEqual([1, 2, 3, 7]);
  expect(P('V6D2EKKB')).toEqual([1, 2, 3, 7]);
  expect(P('V6D2GKKB')).toEqual([1, 2, 3, 7, 8]);
  expect(P('V6D1HKKB')).toEqual([1, 2, 3, 7, 8]);
  expect(P('V6D2UKKB')).toEqual([1, 2, 3, 7, 8, 9, 10]);

  // Double pole
  expect(P('VAD1S00B')).toEqual([2, 3, 5, 6]);
  expect(P('VBD1S00B')).toEqual([2, 3, 5, 6]);
  expect(P('VCD1S00B')).toEqual([2, 3, 5, 6]);
  expect(P('VDD1S00B')).toEqual([1, 2, 3, 4, 5, 6]);
  expect(P('VFD1S00B')).toEqual([1, 2, 3, 4, 5, 6]);
  expect(P('VJD1S00B')).toEqual([1, 2, 3, 4, 5, 6]);
  expect(P('VKD1S00B')).toEqual([1, 2, 3, 4, 5, 6]);
  expect(P('VLDJS00B')).toEqual([1, 2, 3, 4, 5, 6]);

  // J illuminated (ON-OFF-ON double pole)
  expect(P('VJD1AKKB')).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  expect(P('VJD1BKKB')).toEqual([1, 2, 3, 4, 5, 6, 7]);
  expect(P('VJD1CKKB')).toEqual([1, 2, 3, 4, 5, 6, 7]);
  expect(P('VJD1HKKB')).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  expect(P('VJD2DKKB')).toEqual([1, 2, 3, 4, 5, 6, 7]);
  expect(P('VJD2EKKB')).toEqual([1, 2, 3, 4, 5, 6, 7]);
  expect(P('VJD2FKKB')).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  expect(P('VJD2GKKB')).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  expect(P('VJD2UKKB')).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

  // Special variants
  expect(P('VHD1S00B')).toEqual([2, 3, 4, 5]);
  expect(P('VGD1S00B')).toEqual([2, 3, 5, 6]);
  expect(P('VSD1S00B')).toEqual([1, 2, 3, 5, 6]);
  expect(P('VMD1S00B')).toEqual([2, 3, 5, 6]);
  expect(P('VRD1S00B')).toEqual([1, 2, 3, 5, 6]);
  expect(P('VED1S00B')).toEqual([1, 2, 3, 4, 5, 6]);
});

test('Contura transfers', () => {
  // Single pole
  expect(T('V1D1S00B')).toEqual(['2→3']);
  expect(T('V2D1S00B')).toEqual(['2→3']);
  expect(T('V3D1S00B')).toEqual(['2→3']);
  expect(T('V4D1S00B')).toEqual(['2→1', '2→3']);
  expect(T('V5D1S00B')).toEqual(['2→1', '2→3']);
  expect(T('V6D1S00B')).toEqual(['2→1', '2→3']);
  expect(T('V7D1S00B')).toEqual(['2→1', '2→3']);
  expect(T('V8D1S00B')).toEqual(['2→1', '2→3']);

  // 6 illuminated (ON-OFF-ON single pole)
  expect(T('V6D1AKKB')).toEqual(['2→1', '2→3', '8=7']);
  expect(T('V6D1BKKB')).toEqual(['2→1', '2→3', '3=7']);
  expect(T('V6D1CKKB')).toEqual(['2→1', '2→3', '3=7']);
  expect(T('V6D1HKKB')).toEqual(['2→1', '2→3', '8=7']);
  expect(T('V6D2DKKB')).toEqual(['1=7', '2→1', '2→3', '3=7']);
  expect(T('V6D2EKKB')).toEqual(['1=7', '2→1', '2→3', '3=7']);
  expect(T('V6D2GKKB')).toEqual(['2→1', '2→3', '3=7', '8=7']);
  expect(T('V6D2UKKB')).toEqual(['2→1', '2→3', '8=7', '10=9']);

  // Double pole
  expect(T('VAD1S00B')).toEqual(['2→3', '5→6']);
  expect(T('VBD1S00B')).toEqual(['2→3', '5→6']);
  expect(T('VCD1S00B')).toEqual(['2→3', '5→6']);
  expect(T('VDD1S00B')).toEqual(['2→1', '2→3', '5→4', '5→6']);
  expect(T('VFD1S00B')).toEqual(['2→1', '2→3', '5→4', '5→6']);
  expect(T('VJD1S00B')).toEqual(['2→1', '2→3', '5→4', '5→6']);
  expect(T('VKD1S00B')).toEqual(['2→1', '2→3', '5→4', '5→6']);
  expect(T('VLDJS00B')).toEqual(['2→1', '2→3', '5→4', '5→6']);

  // J illuminated (ON-OFF-ON double pole)
  expect(T('VJD1AKKB')).toEqual(['2→1', '2→3', '5→4', '5→6', '8=7']);
  expect(T('VJD1BKKB')).toEqual(['2→1', '2→3', '3=7', '5→4', '5→6']);
  expect(T('VJD1CKKB')).toEqual(['2→1', '2→3', '3=7', '5→4', '5→6']);
  expect(T('VJD1HKKB')).toEqual(['2→1', '2→3', '5→4', '5→6', '8=7']);
  expect(T('VJD2DKKB')).toEqual(['1=7', '2→1', '2→3', '3=7', '5→4', '5→6']);
  expect(T('VJD2EKKB')).toEqual(['1=7', '2→1', '2→3', '3=7', '5→4', '5→6']);
  expect(T('VJD2FKKB')).toEqual(['2→1', '2→3', '3=6', '5→4', '5→6', '8=7']);
  expect(T('VJD2GKKB')).toEqual(['2→1', '2→3', '3=7', '5→4', '5→6', '8=7']);
  expect(T('VJD2UKKB')).toEqual(['2→1', '2→3', '5→4', '5→6', '8=7', '10=9']);

  // Special variants
  expect(T('VHD1S00B')).toEqual(['2→3', '5→4']);
  expect(T('VGD1S00B')).toEqual(['2→3', '5→6']);
  expect(T('VSD1S00B')).toEqual(['2→1', '2→3', '5→6']);
  expect(T('VMD1S00B')).toEqual(['2→3', '5→6']);
  expect(T('VRD1S00B')).toEqual(['2→1', '2→3', '5→6']);
  expect(T('VED1S00B')).toEqual(['2→1', '2→3', '5→4', '5→6']);
});

test('Contura hideGroup', () => {
  // Single pole
  expect(H('V1D1S00B')).toEqual([]);
  expect(H('V2D1S00B')).toEqual([]);
  expect(H('V3D1S00B')).toEqual([]);
  expect(H('V4D1S00B')).toEqual([]);
  expect(H('V5D1S00B')).toEqual([]);
  expect(H('V6D1S00B')).toEqual([]);
  expect(H('V7D1S00B')).toEqual([]);
  expect(H('V8D1S00B')).toEqual([]);

  // 6 illuminated (ON-OFF-ON single pole)
  expect(H('V6D1AKKB')).toEqual(['illumination']);
  expect(H('V6D1BKKB')).toEqual(['illumination']);
  expect(H('V6D1CKKB')).toEqual(['illumination']);
  expect(H('V6D1HKKB')).toEqual(['illumination']);
  expect(H('V6D2DKKB')).toEqual(['illumination']);
  expect(H('V6D2EKKB')).toEqual(['illumination']);
  expect(H('V6D2GKKB')).toEqual(['illumination']);
  expect(H('V6D2UKKB')).toEqual(['illumination']);

  // Double pole
  expect(H('VAD1S00B')).toEqual([]);
  expect(H('VBD1S00B')).toEqual([]);
  expect(H('VCD1S00B')).toEqual([]);
  expect(H('VDD1S00B')).toEqual([]);
  expect(H('VFD1S00B')).toEqual([]);
  expect(H('VJD1S00B')).toEqual([]);
  expect(H('VKD1S00B')).toEqual([]);
  expect(H('VLDJS00B')).toEqual([]);

  // J illuminated (ON-OFF-ON double pole)
  expect(H('VJD1AKKB')).toEqual(['illumination']);
  expect(H('VJD1BKKB')).toEqual(['illumination']);
  expect(H('VJD1CKKB')).toEqual(['illumination']);
  expect(H('VJD1HKKB')).toEqual(['illumination']);
  expect(H('VJD2DKKB')).toEqual(['illumination']);
  expect(H('VJD2EKKB')).toEqual(['illumination']);
  expect(H('VJD2FKKB')).toEqual(['illumination']);
  expect(H('VJD2GKKB')).toEqual(['illumination']);
  expect(H('VJD2UKKB')).toEqual(['illumination']);

  // Special variants
  expect(H('VHD1S00B')).toEqual([]);
  expect(H('VGD1S00B')).toEqual([]);
  expect(H('VSD1S00B')).toEqual([]);
  expect(H('VMD1S00B')).toEqual([]);
  expect(H('VRD1S00B')).toEqual([]);
  expect(H('VED1S00B')).toEqual([]);
});

// Some custom variants

test('Contura V1D1GKKB', () => {
  expect(D('V1D1GKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF Single Pole Rocker Switch, Top Independent Lamp, Bottom Lamp (Illuminated Up)"`,
  );
  expect(P('V1D1GKKB')).toEqual([2, 3, 7, 8]);
  expect(T('V1D1GKKB')).toEqual(['2→3', '3=7', '8=7']);
  expect(H('V1D1GKKB')).toEqual(['illumination']);
});

test('Contura V2D1AK0B', () => {
  expect(D('V2D1AK0B')).toMatchInlineSnapshot(
    `"Contura V-series (ON)-OFF Single Pole Rocker Switch, Top Independent Lamp"`,
  );
  expect(P('V2D1AK0B')).toEqual([2, 3, 7, 8]);
  expect(T('V2D1AK0B')).toEqual(['2→3', '8=7']);
  expect(H('V2D1AK0B')).toEqual(['illumination']);
});

test('Contura VLD1AK0B', () => {
  expect(D('VLD1AK0B')).toMatchInlineSnapshot(
    `"Contura V-series (ON)-OFF-(ON) Double Pole Rocker Switch, Top Independent Lamp"`,
  );
  expect(P('VLD1AK0B')).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  expect(T('VLD1AK0B')).toEqual(['2→1', '2→3', '5→4', '5→6', '8=7']);
  expect(H('VLD1AK0B')).toEqual(['illumination']);
});

test('Contura V4D1AK0B', () => {
  expect(D('V4D1AK0B')).toMatchInlineSnapshot(
    `"Contura V-series ON-ON Single Pole Rocker Switch, Top Independent Lamp"`,
  );
  expect(P('V4D1AK0B')).toEqual([1, 2, 3, 7, 8]);
  expect(T('V4D1AK0B')).toEqual(['2→1', '2→3', '8=7']);
  expect(H('V4D1AK0B')).toEqual(['illumination']);
});

test('Contura VAD1GKKB', () => {
  expect(D('VAD1GKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF Double Pole Rocker Switch, Top Independent Lamp, Bottom Lamp (Illuminated Up)"`,
  );
  expect(P('VAD1GKKB')).toEqual([2, 3, 5, 6, 7, 8]);
  expect(T('VAD1GKKB')).toEqual(['2→3', '3=7', '5→6', '8=7']);
  expect(H('VAD1GKKB')).toEqual(['illumination']);
});

test('Contura VMDJGKKB', () => {
  expect(D('VMDJGKKB')).toMatchInlineSnapshot(
    `"Contura V-series (ON)-ON-OFF Double Pole Rocker Switch, Top Independent Lamp, Bottom Lamp (Illuminated Up)"`,
  );
  expect(P('VMDJGKKB')).toEqual([2, 3, 5, 6, 7, 8]);
  expect(T('VMDJGKKB')).toEqual(['2→3', '3=7', '5→6', '8=7']);
  expect(H('VMDJGKKB')).toEqual(['illumination']);
});

test('Contura VED2UKKB', () => {
  expect(D('VED2UKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-ON-ON Double Pole Rocker Switch, Top Independent Lamp, Bottom Independent Lamp"`,
  );
  expect(P('VED2UKKB')).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  expect(T('VED2UKKB')).toEqual(['2→1', '2→3', '5→4', '5→6', '8=7', '10=9']);
  expect(H('VED2UKKB')).toEqual(['illumination']);
});

test('Contura VJD2UKKB', () => {
  expect(D('VJD2UKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Double Pole Rocker Switch, Top Independent Lamp, Bottom Independent Lamp"`,
  );
  expect(P('VJD2UKKB')).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  expect(T('VJD2UKKB')).toEqual(['2→1', '2→3', '5→4', '5→6', '8=7', '10=9']);
  expect(H('VJD2UKKB')).toEqual(['illumination']);
});

test('Contura VLD2UKKB', () => {
  expect(D('VLD2UKKB')).toMatchInlineSnapshot(
    `"Contura V-series (ON)-OFF-(ON) Double Pole Rocker Switch, Top Independent Lamp, Bottom Independent Lamp"`,
  );
  expect(P('VLD2UKKB')).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  expect(T('VLD2UKKB')).toEqual(['2→1', '2→3', '5→4', '5→6', '8=7', '10=9']);
  expect(H('VLD2UKKB')).toEqual(['illumination']);
});

test('Contura V4D2UKKB', () => {
  expect(D('V4D2UKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-ON Single Pole Rocker Switch, Top Independent Lamp, Bottom Independent Lamp"`,
  );
  expect(P('V4D2UKKB')).toEqual([1, 2, 3, 7, 8, 9, 10]);
  expect(T('V4D2UKKB')).toEqual(['2→1', '2→3', '8=7', '10=9']);
  expect(H('V4D2UKKB')).toEqual(['illumination']);
});

test('Contura VJD2DKKB', () => {
  expect(D('VJD2DKKB')).toMatchInlineSnapshot(
    `"Contura V-series ON-OFF-ON Double Pole Rocker Switch, Top Lamp (Illuminated Down), Bottom Lamp (Illuminated Down)"`,
  );
  expect(P('VJD2DKKB')).toEqual([1, 2, 3, 4, 5, 6, 7]);
  expect(T('VJD2DKKB')).toEqual(['1=7', '2→1', '2→3', '3=7', '5→4', '5→6']);
  expect(H('VJD2DKKB')).toEqual(['illumination']);
});
