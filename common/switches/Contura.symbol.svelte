<script lang="ts">
  // Contura's "up" is our switch pole's "down": off is drawn with the arrow up,
  // but the real switch is down.

  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  // Part-number letters, kept in step with the generator's tables (ConturaInternal.ts).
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

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // Mirrored, the drawing flips left to right; text is placed at the flipped
  // x with the opposite anchor, never flipped itself.
  const side = $derived(mirror ? -1 : 1);

  // The definition's part (it wins over the instance's): the generated variant.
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
    // Every lamp variant has cathode 7 in the `illumination` hide group.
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

  // The pins as drawn below (x, y unmirrored), for their numbers.
  const pinSpots = $derived.by(() => {
    const { topLamp, topLampY, bottomLamp, bottomLampY, illumination, dualPole, offset } = visuals;
    const spots: { pin: string; x: number; y: number }[] = [];
    if (topLamp) {
      if (illumination?.top?.[0] === '8') {
        spots.push({ pin: '8', x: -16, y: topLampY });
      }
      if (illumination?.top?.[1] === '7') {
        spots.push({ pin: '7', x: 16, y: topLampY });
      }
    }
    if (bottomLamp) {
      const anode = illumination?.bottom?.[0];
      const cathode = illumination?.bottom?.[1];
      if (anode === '10' || (anode === '8' && illumination?.top?.[0] !== '8')) {
        spots.push({ pin: anode, x: -16, y: bottomLampY });
      }
      if (cathode === '9' || (cathode === '7' && illumination?.top?.[1] !== '7')) {
        spots.push({ pin: cathode, x: 16, y: bottomLampY });
      }
    }
    const downOff = DOWN_OFF.includes(circuit);
    const firstY = dualPole ? offset - 10 : offset;
    spots.push({ pin: '2', x: -16, y: firstY });
    if (!downOff && circuit !== 'H') {
      spots.push({ pin: '1', x: 16, y: firstY - 5 });
    }
    spots.push({ pin: '3', x: 16, y: firstY + 5 });
    if (dualPole) {
      const secondY = offset + 10;
      spots.push({ pin: '5', x: -16, y: secondY });
      if (!downOff && circuit !== 'S' && circuit !== 'R') {
        spots.push({ pin: '4', x: 16, y: secondY - 5 });
      }
      if (circuit !== 'H') {
        spots.push({ pin: '6', x: 16, y: secondY + 5 });
      }
    }
    return spots;
  });

  // Pin numbers: above the wire past the pin; beside the wire past the pin
  // when the switch lies (90° and 270°).
  const pinNumbers = $derived(
    pinSpots.map(({ pin, x, y }) => {
      const pinX = side * x;
      // The way the wire leaves on screen at 0°: +1 right, -1 left.
      const dir = Math.sign(pinX);
      // 90°: the pin at (-y, pinX) on screen, its wire leaving down for dir +1.
      const x90 = -y + 1.5 * dir;
      const y90 = dir > 0 ? pinX + 5.5 : pinX - 1.5;
      // 270°: the pin at (y, -pinX), its wire leaving up for dir +1.
      const x270 = y + 1.5 * dir;
      const y270 = dir > 0 ? -pinX - 1.5 : -pinX + 5.5;
      return {
        pin,
        anchor: dir > 0 ? 'start' : 'end',
        x0: pinX + 2 * dir,
        y0: y - 1,
        x90: y90,
        y90: -x90,
        x180: pinX + 2 * dir,
        y180: y + 1,
        x270: -y270,
        y270: x270,
      };
    }),
  );

  // Lying down, label over part to the right of the body on screen, clear of
  // the wires leaving above and below.
  const labelWidth = $derived(device.label ? textWidth(device.label, 6) : 0);
  const partWidth = $derived(part ? textWidth(part, 6) : 0);
  const labelScreenY = $derived(part ? -1.5 : 2);
  const partScreenY = $derived(device.label ? 1.5 : -2);
  const textScreenX = $derived(visuals.stackHeight / 2 + 4);
</script>

<!-- A throw's contact at y, with its pin when given. -->
{#snippet contact(pin: number | undefined, y: number, momentary: boolean | undefined)}
  {#if pin}
    <path d="M8,{y} h8" />
    <circle cx="16" cy={y} r="1" class="opaque" data-pin-id={pin} data-pin-dir="right" />
  {/if}
  <circle cx="8" cy={y} r="1" class="opaque" />
  {#if momentary}
    <path d="M8,{y - 1} l-0.87,1.5 h1.74 Z" class="solid thin" />
  {/if}
{/snippet}

{#snippet lampAnode(pin: string)}
  <path d="M-16,0 h14.5" class="thin" />
  <circle class="opaque" cx="-16" cy="0" r="1" data-pin-id={pin} data-pin-dir="left" />
{/snippet}

{#snippet lampCathode(pin: string)}
  <path d="M2,0 h14" class="thin" />
  <circle class="opaque" cx="16" cy="0" r="1" data-pin-id={pin} data-pin-dir="right" />
{/snippet}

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

  {@render contact(topPin, -5, topMomentary)}
  {@render contact(bottomPin, 5, bottomMomentary)}

  <path d="M-16,0 h8" />
  <circle cx="-8" cy="0" r="0.5" class="solid" />
  <circle cx="-16" cy="0" r="1" class="opaque" data-pin-id={polePin} data-pin-dir="left" />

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

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <rect
    x={-16}
    y={-visuals.stackHeight / 2}
    width={32}
    height={visuals.stackHeight}
    class="opaque selection"
  />

  <!-- Footprint: the body padded a unit past the pins, so a wire clearing it clears them. -->
  <rect
    x={-17}
    y={-visuals.stackHeight / 2 - 1}
    width={34}
    height={visuals.stackHeight + 2}
    class="area"
  />

  <!-- Lamps: anode left, cathode right; one shared with a contact or the other lamp jumpers to it. -->
  {#if visuals.topLamp}
    {@const anode = visuals.illumination?.top?.[0]}
    {@const cathode = visuals.illumination?.top?.[1]}
    <g transform="translate(0, {visuals.topLampY})">
      <circle cx="0" cy="0" r="4" />
      <path d="M2,0 v2v-4v2 l-3.5,-2 v4 Z" />

      {#if anode === '8'}
        {@render lampAnode('8')}
      {:else if anode === '1'}
        <path d="M-1.5,0 h-10 v7.5 h19.5 v2.5" class="thin" />
      {:else if anode === '3'}
        <path d="M-1.5,0 h-10 v22.5 h19.5 v-2.5" class="thin" />
      {:else}
        <circle x="-5" y="0" r="5" class="solid" />
      {/if}

      {#if cathode === '7'}
        {@render lampCathode('7')}
      {:else}
        <circle x="5" y="0" r="5" class="solid" />
      {/if}
    </g>
  {/if}

  {#if visuals.bottomLamp}
    {@const anode = visuals.illumination?.bottom?.[0]}
    {@const cathode = visuals.illumination?.bottom?.[1]}
    <g transform="translate(0, {visuals.bottomLampY})">
      <circle cx="0" cy="0" r="4" />
      <path d="M2,0 v2v-4v2 l-3.5,-2 v4 Z" />

      {#if anode === '10'}
        {@render lampAnode('10')}
      {:else if anode === '8' && visuals.illumination?.top?.[0] !== '8'}
        <!-- The top lamp has no 8: this one owns it. -->
        {@render lampAnode('8')}
      {:else if anode === '1'}
        <path d="M-1.5,0 h-12 v{visuals.dualPole ? -42.5 : -22.5} h21.5 v2.5" class="thin" />
      {:else if anode === '3'}
        <path d="M-1.5,0 h-10 v{visuals.dualPole ? -27.5 : -7.5} h19.5 v-2.5" class="thin" />
      {:else}
        <circle x="-5" y="0" r="5" class="solid" />
      {/if}

      {#if cathode === '9'}
        {@render lampCathode('9')}
      {:else if cathode === '7' && visuals.illumination?.top?.[1] !== '7'}
        <!-- The top lamp has no 7: this one owns it. -->
        {@render lampCathode('7')}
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

  <!-- FIXME: probably want flexibility in where the center points connect. -->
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
</g>

{#each pinNumbers as number (number.pin)}
  <UprightText
    class="pin"
    x0={number.x0}
    y0={number.y0}
    x90={number.x90}
    y90={number.y90}
    x180={number.x180}
    y180={number.y180}
    x270={number.x270}
    y270={number.y270}
    text-anchor={number.anchor}
  >
    {number.pin}
  </UprightText>
{/each}

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={-visuals.stackHeight / 2 - 2.5}
    x90={labelScreenY}
    y90={-(textScreenX + labelWidth / 2)}
    x180={0}
    y180={visuals.stackHeight / 2 + 2.5}
    x270={-labelScreenY}
    y270={textScreenX + labelWidth / 2}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if part}
  <UprightText
    class="part"
    x0={0}
    y0={visuals.stackHeight / 2 + 2.5}
    x90={partScreenY}
    y90={-(textScreenX + partWidth / 2)}
    x180={0}
    y180={-visuals.stackHeight / 2 - 2.5}
    x270={-partScreenY}
    y270={textScreenX + partWidth / 2}
    dominant-baseline="hanging"
    text-anchor="middle"
  >
    {part}
  </UprightText>
{/if}
