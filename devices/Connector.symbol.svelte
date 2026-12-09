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
  // A side is drawn when its pins are given (hidden or removed sides are not).
  const maleVisible = $derived(Object.hasOwn(device.pins, 'male.1'));
  const femaleVisible = $derived(Object.hasOwn(device.pins, 'female.1'));
  const bothVisible = $derived(maleVisible && femaleVisible);
  const totalHeight = $derived(pinCount * 10);
  const halfHeight = $derived(totalHeight / 2);

  const areaX = $derived(maleVisible ? -22 : 0);
  const areaWidth = $derived(bothVisible ? 44 : maleVisible || femaleVisible ? 22 : 0);

  /**
   * Row order as male pin suffixes. The male side is the connector's canonical
   * pinout; the female side mirrors it, so the rows are derived from the male
   * pins' position in the effective order. Without an explicit `pinOrder` the
   * natural 1..N sequence is used.
   */
  const maleOrder = $derived.by(() => {
    if (!pinOrder) {
      return Array.from({ length: pinCount }, (_, idx) => idx + 1);
    }
    const suffixes: number[] = [];
    for (const pinId of pinOrder) {
      const match = /^male\.(\d+)$/.exec(pinId);
      if (match) {
        suffixes.push(Number(match[1]));
      }
    }
    return suffixes;
  });
</script>

<!-- Footprint for selections -->
<rect x={areaX} y={-halfHeight - 10} width={areaWidth} height={totalHeight + 20} class="area" />

<!-- Pins and connections -->
{#each maleOrder as suffix, idx (suffix)}
  {@const y = (2 * idx - maleOrder.length + 1) * 5}
  {@const signal =
    device.pins[`male.${suffix}`]?.signal ??
    device.pins[`female.${suffix}`]?.signal ??
    String(suffix)}

  {#if maleVisible}
    <!-- Male pin dot -->
    <circle
      cx={-20}
      cy={y}
      r={1}
      class="transparent"
      data-pin-id={`male.${suffix}`}
      data-pin-dir="left"
    />
    <!-- Male line with a right-pointing arrowhead (-->). The line's pin half
         continues the wire (its color and thickness); the other half belongs
         to the arrow. -->
    <line
      x1={-20}
      y1={y}
      x2={-10}
      y2={y}
      class="selection wire-thickness tag-color"
      data-connected-pin-id={`male.${suffix}`}
    />
    <path d="M-10,{y} H-1 M-4,{y - 2} l3,2 l-3,2" />
    <!-- Pin number -->
    <UprightText
      class="pin"
      x0={-22}
      x180={-22}
      y0={y - 3}
      y180={y + 3}
      text-anchor="end"
      dominant-baseline="central"
    >
      {suffix}
    </UprightText>
  {/if}

  {#if femaleVisible}
    <!-- Female line with arrow opening (>--), split as the male line. -->
    <line
      x1={10}
      y1={y}
      x2={20}
      y2={y}
      class="selection wire-thickness tag-color"
      data-connected-pin-id={`female.${suffix}`}
    />
    <path d="M1,{y} H10 M-2,{y - 2} l3,2 l-3,2" />
    <!-- Female pin dot -->
    <circle
      cx={20}
      cy={y}
      r={1}
      class="transparent"
      data-pin-id={`female.${suffix}`}
      data-pin-dir="right"
    />
    <!-- Pin number -->
    <UprightText
      class="pin"
      x0={22}
      x180={22}
      y0={y - 3}
      y180={y + 3}
      text-anchor="start"
      dominant-baseline="central"
    >
      {suffix}
    </UprightText>
  {/if}

  <!-- Signal text -->
  <UprightText class="pin small" x0={0} x180={0} y0={y - 3} y180={y + 3} text-anchor="middle">
    {signal}
  </UprightText>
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
