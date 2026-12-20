<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=Switch hash=9f8f9578 -->
<script lang="ts">
  import { UprightText, textWidth } from '@harnessery/sdk';
  import type { SymbolDevice } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  const poles = $derived(Number(device.attributes.poles ?? 1));
  const dualPole = $derived(poles === 2);
  const throwType = $derived(String(device.attributes.throw ?? 'single'));
  const doubleThrow = $derived(throwType === 'double');
  const momentary = $derived(device.attributes.momentary === true);
  // Center OFF (double throw only): the lever rests between the throws, and
  // when momentary both throws spring back to it.
  const center = $derived(doubleThrow && device.attributes.center === true);
  const arrow = $derived<'up' | 'center'>(center ? 'center' : 'up');

  // Poles 20 apart, each with its top throw 10 above it and its bottom throw
  // level with it; pole pins at x=-10, throws at x=20: every pin on the grid.
  const poleRows = $derived(dualPole ? [-10, 10] : [0]);
  const bodyTop = $derived(poleRows[0] - 15);
  const bodyBottom = $derived(poleRows[poleRows.length - 1] + 5);

  // Mirrored, the drawing flips left to right; text is placed at the flipped
  // x with the opposite anchor, never flipped itself.
  const side = $derived(mirror ? -1 : 1);

  // Pin numbers: above the wire past the pin; beside the wire past the pin
  // when the switch lies (90° and 270°). `dir` is the way the wire leaves on
  // screen at 0°: +1 right, -1 left.
  const pinNumbers = $derived(
    poleRows.flatMap((poleY, index) => {
      const offset = index * 3;
      return [
        { pin: 2 + offset, x: -10, y: poleY },
        ...(doubleThrow ? [{ pin: 1 + offset, x: 20, y: poleY - 10 }] : []),
        { pin: 3 + offset, x: 20, y: poleY },
      ].map(({ pin, x, y }) => {
        const pinX = side * x;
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
      });
    }),
  );

  // Lying down, label over part to the right of the body on screen, clear of
  // the wires leaving above and below.
  const labelWidth = $derived(device.label ? textWidth(device.label, 6) : 0);
  const partWidth = $derived(device.part ? textWidth(device.part, 6) : 0);
  const labelScreenY = $derived(device.part ? -1.5 : 2);
  const partScreenY = $derived(device.label ? 1.5 : -2);
  // A pole's lever, from its pivot (-3, 0) toward the top throw's contact
  // (13, -10) ('up'), the bottom throw's (13, 0) ('down') or between them
  // ('center'), stopping short of it; and its arrowhead's two wings.
  function lever(arrow: 'up' | 'center' | 'down') {
    const x = 11.4;
    const y = arrow === 'up' ? -9 : arrow === 'center' ? -4.5 : 0;
    const back = Math.atan2(y, x + 3) + Math.PI;
    const wing = (turn: number) =>
      `M${x},${y} l${(3.35 * Math.cos(back + turn)).toFixed(3)},${(3.35 * Math.sin(back + turn)).toFixed(3)}`;
    return { x, y, wings: `${wing(0.26)} ${wing(-0.26)}` };
  }
</script>

<!-- A throw's contact at y, with its pin when given. -->
{#snippet contact(pin: number | undefined, y: number, momentary: boolean | undefined)}
  {#if pin}
    <path d="M13,{y} h7" />
    <circle cx="20" cy={y} r="1" class="opaque" data-pin-id={pin} data-pin-dir="right" />
  {/if}
  <circle cx="13" cy={y} r="1" class="opaque" />
  {#if momentary}
    <path d="M13,{y - 1} l-0.87,1.5 h1.74 Z" class="solid thin" />
  {/if}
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
  {@const tip = lever(arrow)}
  {#if tie === 'top'}
    <path d="M13.8,-5 A16.8,16.8 0,0,0 13,-10" />
  {/if}
  {#if tie === 'bottom'}
    <path d="M13.8,-5 A16.8,16.8 0,0,1 13,0" />
  {/if}
  {#if tie || arrow === 'center'}
    <circle cx="13.8" cy="-5" r="1" class="opaque" />
  {/if}

  {@render contact(topPin, -10, topMomentary)}
  {@render contact(bottomPin, 0, bottomMomentary)}

  <path d="M-10,0 h7" />
  <circle cx="-3" cy="0" r="0.5" class="solid" />
  <circle cx="-10" cy="0" r="1" class="opaque" data-pin-id={polePin} data-pin-dir="left" />

  <line x1="-3" y1="0" x2={tip.x} y2={tip.y} />
  <path d={tip.wings} />
{/snippet}

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <rect x={-10} y={bodyTop} width={30} height={bodyBottom - bodyTop} class="opaque selection" />

  <!-- Footprint: the body padded a unit past the pins, so a wire clearing it clears them. -->
  <rect x={-11} y={bodyTop - 1} width={32} height={bodyBottom - bodyTop + 2} class="area" />

  {#if dualPole}
    <g transform="translate(0, -10)">
      {@render switchPole({
        arrow,
        polePin: 2,
        topPin: doubleThrow ? 1 : undefined,
        topMomentary: center && momentary,
        bottomPin: 3,
        bottomMomentary: momentary,
      })}
    </g>
    <g transform="translate(0, 10)">
      {@render switchPole({
        arrow,
        polePin: 5,
        topPin: doubleThrow ? 4 : undefined,
        topMomentary: center && momentary,
        bottomPin: 6,
        bottomMomentary: momentary,
      })}
    </g>
  {:else}
    {@render switchPole({
      arrow,
      polePin: 2,
      topPin: doubleThrow ? 1 : undefined,
      topMomentary: center && momentary,
      bottomPin: 3,
      bottomMomentary: momentary,
    })}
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
    x0={5 * side}
    y0={bodyTop - 2.5}
    x90={5 * side + labelScreenY}
    y90={bodyTop - 4 - labelWidth / 2}
    x180={5 * side}
    y180={bodyBottom + 2.5}
    x270={5 * side - labelScreenY}
    y270={bodyBottom + 4 + labelWidth / 2}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}

{#if device.part}
  <UprightText
    class="part"
    x0={5 * side}
    y0={bodyBottom + 2.5}
    x90={5 * side + partScreenY}
    y90={bodyTop - 4 - partWidth / 2}
    x180={5 * side}
    y180={bodyTop - 2.5}
    x270={5 * side - partScreenY}
    y270={bodyBottom + 4 + partWidth / 2}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
