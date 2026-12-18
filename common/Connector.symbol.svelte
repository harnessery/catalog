<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let {
    device,
    pinOrder,
    mirror = false,
  }: {
    device: SymbolDevice;
    // Effective display order of the device element's pins (undefined → the
    // natural 1..N sequence). The male side is the connector's canonical
    // pinout; the female side mirrors it (male.N pairs with female.N).
    pinOrder?: string[];
    // Mirrored, the drawing flips left to right: the male side on the right,
    // the female on the left, the rows in the same order top to bottom. Text is
    // placed at the flipped x, not flipped.
    mirror?: boolean;
  } = $props();

  const side = $derived(mirror ? -1 : 1);
  const maleDirection = $derived(mirror ? 'right' : 'left');
  const femaleDirection = $derived(mirror ? 'left' : 'right');
  const maleAnchor = $derived<'start' | 'end'>(mirror ? 'start' : 'end');
  const femaleAnchor = $derived<'start' | 'end'>(mirror ? 'end' : 'start');

  const pinCount = $derived(Number(device.attributes.pinCount ?? 0));

  /**
   * Position order as pin suffixes. The male side is the connector's canonical
   * pinout; the female side mirrors it (male.N pairs with female.N), so the
   * positions follow the male pins' place in the effective order, then any
   * female pin whose male pin the order lacks (a removed male side). Without
   * an explicit `pinOrder` the natural 1..N sequence is used.
   */
  const positionOrder = $derived.by(() => {
    if (!pinOrder) {
      return Array.from({ length: pinCount }, (_, idx) => idx + 1);
    }
    const suffixes: number[] = [];
    for (const side of ['male', 'female']) {
      for (const pinId of pinOrder) {
        const match = /^(male|female)\.(\d+)$/.exec(pinId);
        if (match?.[1] === side && !suffixes.includes(Number(match[2]))) {
          suffixes.push(Number(match[2]));
        }
      }
    }
    return suffixes;
  });

  /**
   * The rows drawn: one per position with a pin given (hidden and removed pins
   * are not), the rows closing up over the positions left out. Each row draws
   * the half of each side whose pin is given.
   */
  const rows = $derived(
    positionOrder
      .map((suffix) => ({
        suffix,
        male: Object.hasOwn(device.pins, `male.${suffix}`),
        female: Object.hasOwn(device.pins, `female.${suffix}`),
      }))
      .filter((row) => row.male || row.female),
  );

  const totalHeight = $derived(rows.length * 10);
  const halfHeight = $derived(totalHeight / 2);

  // A side's half of the footprint is there when a pin of that side is drawn
  // (both halves when none is, so the footprint keeps a width).
  const maleDrawn = $derived(rows.some((row) => row.male));
  const femaleDrawn = $derived(rows.some((row) => row.female));
  const maleArea = $derived(maleDrawn || !femaleDrawn);
  const femaleArea = $derived(femaleDrawn || !maleDrawn);
  // The male pin is at x=-7, the female pin at x=5 (see the lines below), the
  // other way round when mirrored.
  const areaWidth = $derived((maleArea ? 9 : 0) + (femaleArea ? 7 : 0));
  const areaLeft = $derived(maleArea ? -9 : 0);
  const areaX = $derived(mirror ? -(areaLeft + areaWidth) : areaLeft);
</script>

<!-- Footprint for selections -->
<rect x={areaX} y={-halfHeight - 10} width={areaWidth} height={totalHeight + 20} class="area" />

<!-- Pins and connections -->
{#each rows as { suffix, male, female }, idx (suffix)}
  {@const y = (2 * idx - rows.length + 1) * 5}
  <!-- The signal name; a pin without one carries its number (the generator's
       default), which the pin numbers already show. -->
  {@const signal = device.pins[`male.${suffix}`]?.signal ?? device.pins[`female.${suffix}`]?.signal}
  {@const named = signal !== undefined && signal !== '' && signal !== String(suffix)}

  {#if male}
    <!-- Male pin dot -->
    <circle
      cx={-7 * side}
      cy={y}
      r={1}
      class="transparent"
      data-pin-id={`male.${suffix}`}
      data-pin-dir={maleDirection}
    />
    <!-- Male line with an arrowhead pointing to the female side; the pin is at
         the line's end, where the wire's own color starts. -->
    <path
      d="M{-7 * side},{y} H{-1 * side} M{-4 * side},{y - 2} l{3 * side},2 l{-3 * side},2"
      class="selection"
    />
    <!-- Pin number -->
    <UprightText
      class="pin"
      x0={-9 * side}
      x180={-9 * side}
      y0={y - 3}
      y180={y + 3}
      text-anchor={maleAnchor}
      dominant-baseline="central"
    >
      {suffix}
    </UprightText>
  {/if}

  {#if female}
    <!-- Female line with arrow opening (>--), the pin at the line's end. It is
         shorter than the male's: the opening's outward fins make a line look
         longer (Müller-Lyer), the arrowhead's inward fins shorter. -->
    <path
      d="M{side},{y} H{5 * side} M{-2 * side},{y - 2} l{3 * side},2 l{-3 * side},2"
      class="selection"
    />
    <!-- Female pin dot -->
    <circle
      cx={5 * side}
      cy={y}
      r={1}
      class="transparent"
      data-pin-id={`female.${suffix}`}
      data-pin-dir={femaleDirection}
    />
    <!-- Pin number -->
    <UprightText
      class="pin"
      x0={7 * side}
      x180={7 * side}
      y0={y - 3}
      y180={y + 3}
      text-anchor={femaleAnchor}
      dominant-baseline="central"
    >
      {suffix}
    </UprightText>
  {/if}

  {#if named}
    <!-- Signal text -->
    <UprightText class="pin small" x0={0} x180={0} y0={y - 3} y180={y + 3} text-anchor="middle">
      {signal}
    </UprightText>
  {/if}
{/each}

<!-- Label -->
{#if device.label}
  <UprightText
    class="label"
    x0={0}
    x180={0}
    y0={-halfHeight - 5}
    y180={halfHeight + 5}
    text-anchor="middle"
    dominant-baseline="text-bottom"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={halfHeight}
    y180={-halfHeight}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
