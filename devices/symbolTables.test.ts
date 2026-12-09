import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import * as ConturaTables from './ConturaInternal.ts';
import { resolveHoneywell, type HoneywellType } from './Honeywell.generator.ts';

// Contura and Honeywell symbols keep their own copies of the generator's
// tables (a project symbol must be self-contained): keep them in step.
describe('symbol tables match their generators', () => {
  function stringConstant(source: string, name: string): string | undefined {
    return new RegExp(`const ${name} = '([^']*)';`).exec(source)?.[1];
  }

  test('Contura', () => {
    const source = readFileSync(new URL('./Contura.symbol.svelte', import.meta.url), 'utf-8');
    for (const name of [
      'SINGLE_POLE',
      'POLE_TIED',
      'UP_MOMENTARY',
      'DOWN_MOMENTARY',
      'HAS_CENTER',
      'DOWN_OFF',
    ] as const) {
      expect(stringConstant(source, name), name).toBe(ConturaTables[name]);
    }
    for (const [letter, { top, bottom }] of Object.entries(ConturaTables.ILLUMINATION)) {
      const parts = [
        top ? `top: ['${top[0]}', '${top[1]}']` : undefined,
        bottom ? `bottom: ['${bottom[0]}', '${bottom[1]}']` : undefined,
      ].filter((part) => part !== undefined);
      const entry = parts.length > 0 ? `{ ${parts.join(', ')} }` : '{}';
      expect(source, `illumination ${letter}`).toContain(`${letter}: ${entry},`);
    }
  });

  test('Honeywell', () => {
    const source = readFileSync(new URL('./Honeywell.symbol.svelte', import.meta.url), 'utf-8');
    const parts: HoneywellType[] = ['1TL1-2', '1TL1-3', '2TL1-1', '2TL1-2', '2TL1-3', '2TL1-10'];
    const listed = (name: string) =>
      JSON.parse(
        (new RegExp(`const ${name} = (\\[[^\\]]*\\]);`).exec(source)?.[1] ?? '[]').replaceAll(
          "'",
          '"',
        ),
      );
    expect(listed('CENTER_PARTS')).toEqual(
      parts.filter((part) => resolveHoneywell(part).variant.center),
    );
    expect(listed('TIED_PARTS')).toEqual(
      parts.filter((part) => resolveHoneywell(part).variant.tied),
    );
  });
});
