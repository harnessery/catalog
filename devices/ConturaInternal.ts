// Note: illumination JKLMNP is not supported -- it requires some special rendering which we cannot do.
export const REGEXP =
  /^V[1-8ABCDFJKLHGSMRE][1BCDEF][1AJ3C5E2BK4D6F][SABCDEFGHU][0-9A-Z]{2}[B|C](-.+)?$/;
export const SINGLE_POLE = '12345678';

// Variants where the first pole center position is tied with 3 and the second pole center position with 4
export const POLE_TIED = 'HGSMRE';
export const UP_MOMENTARY = '28BLMR';
export const DOWN_MOMENTARY = '3578CFKL';

// Has center stop
export const HAS_CENTER = '678JKLHGSMRE';

// If down position is "off", we don't have pins 1 and 4
export const DOWN_OFF = '123ABCGM';

export interface Illumination {
  text: string;
  top?: ['8', '7'] | ['3', '7'] | ['1', '7'];
  bottom?: ['8', '7'] | ['10', '9'] | ['1', '7'] | ['3', '6'] | ['3', '7'];
}

export const ILLUMINATION: Record<string, Illumination> = {
  S: { text: '' },
  A: {
    text: ', Top Independent Lamp',
    top: ['8', '7'],
  },
  B: {
    text: ', Top Lamp (Illuminated Down)',
    top: ['3', '7'],
  },
  C: {
    text: ', Bottom Lamp (Illuminated Up)',
    bottom: ['3', '7'],
  },
  D: {
    text: ', Top Lamp (Illuminated Down), Bottom Lamp (Illuminated Down)',
    top: ['3', '7'],
    bottom: ['1', '7'],
  },
  E: {
    text: ', Top Lamp (Illuminated Up), Bottom Lamp (Illuminated Up)',
    top: ['1', '7'],
    bottom: ['3', '7'],
  },
  F: {
    text: ', Top Independent Lamp, Bottom Lamp (Illuminated Up)',
    top: ['8', '7'],
    bottom: ['3', '6'],
  },
  G: {
    text: ', Top Independent Lamp, Bottom Lamp (Illuminated Up)',
    top: ['8', '7'],
    bottom: ['3', '7'],
  },
  H: {
    text: ', Bottom Independent Lamp',
    bottom: ['8', '7'],
  },
  U: {
    text: ', Top Independent Lamp, Bottom Independent Lamp',
    top: ['8', '7'],
    bottom: ['10', '9'],
  },
};
