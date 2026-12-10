<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let {
    device,
    pinOrder,
  }: {
    device: SymbolDevice;
    // Effective display order of the device element's pins (undefined → the
    // natural 1..N sequence). The male side is the connector's canonical
    // pinout; the female side mirrors it (male.N pairs with female.N).
    pinOrder?: string[];
  } = $props();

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
  // The male pin is at x=-12, the female pin at x=10 (see the lines below).
  const areaX = $derived(maleArea ? -14 : 0);
  const areaWidth = $derived((maleArea ? 14 : 0) + (femaleArea ? 12 : 0));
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
      cx={-12}
      cy={y}
      r={1}
      class="transparent"
      data-pin-id={`male.${suffix}`}
      data-pin-dir="left"
    />
    <!-- Male line with a right-pointing arrowhead. The line's pin part
         continues the wire (its color and thickness); the rest belongs to the
         arrow. -->
    <line
      x1={-12}
      y1={y}
      x2={-7}
      y2={y}
      class="selection wire-thickness tag-color"
      data-connected-pin-id={`male.${suffix}`}
    />
    <path d="M-7,{y} H-1 M-4,{y - 2} l3,2 l-3,2" />
    <!-- Pin number -->
    <UprightText
      class="pin"
      x0={-14}
      x180={-14}
      y0={y - 3}
      y180={y + 3}
      text-anchor="end"
      dominant-baseline="central"
    >
      {suffix}
    </UprightText>
  {/if}

  {#if female}
    <!-- Female line with arrow opening (>--), split as the male line. Its
         black part is shorter than the male's: the opening's outward fins make
         a line look longer (Müller-Lyer), the arrowhead's inward fins shorter. -->
    <line
      x1={5}
      y1={y}
      x2={10}
      y2={y}
      class="selection wire-thickness tag-color"
      data-connected-pin-id={`female.${suffix}`}
    />
    <path d="M1,{y} H5 M-2,{y - 2} l3,2 l-3,2" />
    <!-- Female pin dot -->
    <circle
      cx={10}
      cy={y}
      r={1}
      class="transparent"
      data-pin-id={`female.${suffix}`}
      data-pin-dir="right"
    />
    <!-- Pin number -->
    <UprightText
      class="pin"
      x0={12}
      x180={12}
      y0={y - 3}
      y180={y + 3}
      text-anchor="start"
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
