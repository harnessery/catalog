<script lang="ts">
  // Note: some important confusion. "up" in Contura sense is "down" in our switch pole sense.
  // Off on the symbol is typically with arrow pointing "up". But the real switch is "down".

  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  // Contura part-number letters, kept in step with the generator's tables
  // (ConturaInternal.ts): the symbol must be self-contained to run as a
  // project symbol.
  const SINGLE_POLE = '12345678';
  // The first pole's center position is tied with 3, the second pole's with 4.
  const POLE_TIED = 'HGSMRE';
  const UP_MOMENTARY = '28BLMR';
  const DOWN_MOMENTARY = '3578CFKL';
  // Has a center stop.
  const HAS_CENTER = '678JKLHGSMRE';
  // The down position is "off": there are no pins 1 and 4.
  const DOWN_OFF = '123ABCGM';

  interface Illumination {
    top?: [string, string];
    bottom?: [string, string];
  }
  // Lamp anode and cathode pins by the illumination letter.
  const ILLUMINATION: Record<string, Illumination> = {
    S: {},
    A: { top: ['8', '7'] },
    B: { top: ['3', '7'] },
    C: { bottom: ['3', '7'] },
    D: { top: ['3', '7'], bottom: ['1', '7'] },
    E: { top: ['1', '7'], bottom: ['3', '7'] },
    F: { top: ['8', '7'], bottom: ['3', '6'] },
    G: { top: ['8', '7'], bottom: ['3', '7'] },
    H: { bottom: ['8', '7'] },
    U: { top: ['8', '7'], bottom: ['10', '9'] },
  };

  let { device }: { device: SymbolDevice } = $props();

  // The part number determines the pins, transfers and geometry below. A
  // definition's part wins over the instance's in the symbol input, so this is
  // the generated variant.
  const part = $derived(device.part ?? '');

  interface Visuals {
    topLamp: boolean;
    topLampY: number;
    bottomLamp: boolean;
    bottomLampY: number;
    illumination: Illumination;
    stackHeight: number;
    dualPole: boolean;
    arrow: 'up' | 'center' | 'down';
    offset: number;
  }
  const circuit = $derived(part[1]);
  const visuals = $derived.by(() => {
    const dualPole = !SINGLE_POLE.includes(circuit);
    const illumination = ILLUMINATION[part[4]];
    // Every lamp variant has cathode pin 7 in the `illumination` hide group, so
    // its absence means the lamps are hidden.
    const lampHidden = !Object.hasOwn(device.pins, '7');
    const topLamp = illumination?.top ? !lampHidden : false;
    const bottomLamp = illumination?.bottom ? !lampHidden : false;
    const stackHeight = (topLamp ? 12.5 : 0) + (bottomLamp ? 12.5 : 0) + 20 + (dualPole ? 20 : 0);
    const topLampY = -stackHeight / 2 + 7.5;
    const bottomLampY = stackHeight / 2 - 7.5;
    const arrow = HAS_CENTER.includes(circuit)
      ? 'center'
      : DOWN_MOMENTARY.includes(circuit)
        ? 'down'
        : 'up';
    const offset = (topLamp ? 6.25 : 0) + (bottomLamp ? -6.25 : 0);
    return {
      topLamp,
      topLampY,
      bottomLamp,
      bottomLampY,
      illumination,
      stackHeight,
      dualPole,
      arrow,
      offset,
    } satisfies Visuals;
  });
</script>

{#snippet switchPole({
  polePin,
  topPin,
  topMomentary,
  tie,
  bottomPin,
  bottomMomentary,
  arrow,
}: {
  polePin: number;
  topPin?: number | undefined;
  topMomentary?: boolean | undefined;
  bottomPin?: number | undefined;
  bottomMomentary?: boolean | undefined;
  tie?: 'top' | 'bottom' | undefined;
  arrow: 'up' | 'center' | 'down';
})}
  {#if tie === 'top'}
    <path d="M8.8,0 A16.8,16.8 0,0,0 8,-5" />
  {/if}
  {#if tie === 'bottom'}
    <path d="M8.8,0 A16.8,16.8 0,0,1 8,5" />
  {/if}
  {#if tie || arrow === 'center'}
    <circle cx="8.8" cy="0" r="1" class="opaque" />
  {/if}

  {#if topPin}
    <path d="M8,-5 h8" />
    <circle cx="16" cy="-5" r="1" class="opaque" data-pin-id={topPin} data-pin-dir="right" />
    <UprightText class="pin" x0={18} x180={18} y0={-6} y180={-4} text-anchor="start">
      {topPin}
    </UprightText>
  {/if}
  <circle cx="8" cy="-5" r="1" class="opaque" />
  {#if topMomentary}
    <path d="M8,-6 l-0.87,1.5 h1.74 Z" class="solid thin" />
  {/if}

  {#if bottomPin}
    <path d="M8,5 h8" />
    <circle cx="16" cy="5" r="1" class="opaque" data-pin-id={bottomPin} data-pin-dir="right" />
    <UprightText class="pin" x0={18} x180={18} y0={4} y180={6} text-anchor="start">
      {bottomPin}
    </UprightText>
  {/if}
  <circle cx="8" cy="5" r="1" class="opaque" />
  {#if bottomMomentary}
    <path d="M8,4 l-0.87,1.5 h1.74 Z" class="solid thin" />
  {/if}

  <path d="M-16,0 h8" />
  <circle cx="-8" cy="0" r="0.5" class="solid" />
  <circle cx="-16" cy="0" r="1" class="opaque" data-pin-id={polePin} data-pin-dir="left" />
  <UprightText class="pin" x0={-18} x180={-18} y0={-1} y180={1} text-anchor="end">
    {polePin}
  </UprightText>

  {#if arrow === 'center'}
    <line x1="-8" y1="0" x2="7.08" y2="0" />
    <path d="M7.08,0 l-3.24,0.87" />
    <path d="M7.08,0 l-3.24,-0.87" />
  {:else if arrow === 'up'}
    <line x1="-8" y1="0" x2="6.4" y2="-4.5" />
    <path d="M6.4,-4.5 l-2.83214,1.79415" />
    <path d="M6.4,-4.5 l-3.34978,-0.1377" />
  {:else}
    <line x1="-8" y1="0" x2="6.4" y2="4.5" />
    <path d="M6.4,4.5 l-2.83214,-1.79415" />
    <path d="M6.4,4.5 l-3.34978,0.1377" />
  {/if}
{/snippet}

<rect
  x={-16}
  y={-visuals.stackHeight / 2}
  width={32}
  height={visuals.stackHeight}
  class="opaque selection"
/>

<!-- Footprint (hit target + geometry box): the body rect padded a unit past
     the pin row, so a wire clearing the footprint is clear of the pins too. -->
<rect
  x={-17}
  y={-visuals.stackHeight / 2 - 1}
  width={34}
  height={visuals.stackHeight + 2}
  class="area"
/>

<!-- top led -->
{#if visuals.topLamp}
  {@const anode = visuals.illumination?.top?.[0]}
  {@const cathode = visuals.illumination?.top?.[1]}
  <g transform="translate(0, {visuals.topLampY})">
    <circle cx="0" cy="0" r="4" />
    <path d="M2,0 v2v-4v2 l-3.5,-2 v4 Z" />

    <!-- Lamp anode/cathode connections -->
    {#if anode === '8'}
      <path d="M-16,0 h14.5" class="thin" />
      <circle class="opaque" cx="-16" cy="0" r="1" data-pin-id="8" data-pin-dir="left" />
      <UprightText class="pin" x0={-18} x180={-18} y0={-1} y180={1} text-anchor="end">
        8
      </UprightText>
    {:else if anode === '1'}
      <path d="M-1.5,0 h-10 v7.5 h19.5 v2.5" class="thin" />
    {:else if anode === '3'}
      <path d="M-1.5,0 h-10 v22.5 h19.5 v-2.5" class="thin" />
    {:else}
      <circle x="-5" y="0" r="5" class="solid" />
    {/if}

    {#if cathode === '7'}
      <path d="M2,0 h14" class="thin" />
      <circle class="opaque" cx="16" cy="0" r="1" data-pin-id="7" data-pin-dir="right" />
      <UprightText class="pin" x0={18} x180={18} y0={-1} y180={1} text-anchor="start">
        7
      </UprightText>
    {:else}
      <circle x="5" y="0" r="5" class="solid" />
    {/if}
  </g>
{/if}

<!-- bottom led -->
{#if visuals.bottomLamp}
  {@const anode = visuals.illumination?.bottom?.[0]}
  {@const cathode = visuals.illumination?.bottom?.[1]}
  <g transform="translate(0, {visuals.bottomLampY})">
    <circle cx="0" cy="0" r="4" />
    <path d="M2,{0} v2v-4v2 l-3.5,-2 v4 Z" />

    <!-- Lamp anode/cathode connections -->
    {#if anode === '10'}
      <path d="M-16,0 h14.5" class="thin" />
      <circle class="opaque" cx="-16" cy="0" r="1" data-pin-id="10" data-pin-dir="left" />
      <UprightText class="pin" x0={-18} x180={-18} y0={-1} y180={1} text-anchor="end">
        10
      </UprightText>
    {:else if anode === '8' && visuals.illumination?.top?.[0] !== '8'}
      <!-- top led doesn't have 8 pin, now we own it -->
      <path d="M-16,0 h14.5" class="thin" />
      <circle class="opaque" cx="-16" cy="0" r="1" data-pin-id="8" data-pin-dir="left" />
      <UprightText class="pin" x0={-18} x180={-18} y0={-1} y180={1} text-anchor="end">
        8
      </UprightText>
    {:else if anode === '1'}
      <path d="M-1.5,0 h-12 v{visuals.dualPole ? -42.5 : -22.5} h21.5 v2.5" class="thin" />
    {:else if anode === '3'}
      <path d="M-1.5,0 h-10 v{visuals.dualPole ? -27.5 : -7.5} h19.5 v-2.5" class="thin" />
    {:else}
      <circle x="-5" y="0" r="5" class="solid" />
    {/if}

    {#if cathode === '9'}
      <path d="M2,0 h14" class="thin" />
      <circle class="opaque" cx="16" cy="0" r="1" data-pin-id="9" data-pin-dir="right" />
      <UprightText class="pin" x0={18} x180={18} y0={-1} y180={1} text-anchor="start">
        9
      </UprightText>
    {:else if cathode === '7' && visuals.illumination?.top?.[1] !== '7'}
      <!-- top led doesn't have 7 pin, now we own it -->
      <path d="M2,0 h14" class="thin" />
      <circle class="opaque" cx="16" cy="0" r="1" data-pin-id="7" data-pin-dir="right" />
      <UprightText class="pin" x0={18} x180={18} y0={-1} y180={1} text-anchor="start">
        7
      </UprightText>
    {:else if cathode === '7'}
      <path d="M2,0 h10 v{visuals.dualPole ? -50 : -30}" class="thin" />
      <circle cx="12" cy={visuals.dualPole ? -50 : -30} r="0.5" class="solid" />
    {:else if cathode === '6'}
      <path d="M2,0 h6 v-10" class="thin" />
    {:else}
      <circle x="5" y="0" r="5" class="solid" />
    {/if}
  </g>
{/if}

<!-- Double pole vs single pole -->
<!-- FIXME: probably, want flexibility around where middle points connects to -->
<g transform="translate(0, {visuals.dualPole ? visuals.offset - 10 : visuals.offset})">
  {@render switchPole({
    polePin: 2,
    topPin: DOWN_OFF.includes(circuit) || circuit === 'H' ? undefined : 1,
    tie: POLE_TIED.includes(circuit) ? 'bottom' : undefined,
    bottomPin: 3,
    arrow: visuals.arrow,
    topMomentary: DOWN_MOMENTARY.includes(circuit),
    bottomMomentary: UP_MOMENTARY.includes(circuit),
  })}
</g>

{#if visuals.dualPole}
  <g transform="translate(0, {visuals.offset + 10})">
    {@render switchPole({
      polePin: 5,
      topPin: DOWN_OFF.includes(circuit) || circuit === 'S' || circuit === 'R' ? undefined : 4,
      bottomPin: circuit !== 'H' ? 6 : undefined,
      tie: POLE_TIED.includes(circuit) ? 'top' : undefined,
      arrow: visuals.arrow,
      topMomentary: DOWN_MOMENTARY.includes(circuit),
      bottomMomentary: UP_MOMENTARY.includes(circuit),
    })}
  </g>
  <!-- Pole tie -->
  {#if visuals.arrow === 'center'}
    <path d="M0,{visuals.offset - 10} v20" stroke-dasharray="2 1" />
  {:else if visuals.arrow === 'up'}
    <path d="M0,{visuals.offset - 12.5} v20" stroke-dasharray="2 1" />
  {:else}
    <path d="M0,{visuals.offset - 7.5} v20" stroke-dasharray="2 1" />
  {/if}
{/if}

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    x180={0}
    y0={-visuals.stackHeight / 2 - 2.5}
    y180={visuals.stackHeight / 2 + 2.5}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={visuals.stackHeight / 2 + 2.5}
    y180={-visuals.stackHeight / 2 - 2.5}
    dominant-baseline="hanging"
    text-anchor="middle"
  >
    {part}
  </UprightText>
{/if}
