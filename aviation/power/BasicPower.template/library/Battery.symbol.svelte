<!-- harnessery-symbol: source=github:harnessery/catalog commit=a2f6ae3f499a711d15d218af3c5d807d45f617f6 name=Battery hash=70560642 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // Two cells, positive at the top: each a long plate (+) over a short one (−).
  const plates = [
    { y: -9, half: 12 },
    { y: -3, half: 6 },
    { y: 3, half: 12 },
    { y: 9, half: 6 },
  ];
  const pinY = 20;
</script>

<!-- Footprint (hit target + geometry box): the plates, both leads and the
     polarity marks. -->
<rect x={-13} y={-pinY - 1} width={30} height={2 * pinY + 2} class="area" />

{#each plates as plate (plate.y)}
  <line x1={-plate.half} y1={plate.y} x2={plate.half} y2={plate.y} class="thick selection" />
{/each}

<!-- Each terminal lead is a short black lead at the wire's gauge; the pin is
     at its end, where the wire's own color starts. -->
<line
  x1="0"
  y1={-pinY}
  x2="0"
  y2="-9"
  class="selection wire-thickness"
  data-connected-pin-id="POS"
/>
<circle cx="0" cy={-pinY} r="1" class="transparent" data-pin-id="POS" data-pin-dir="up" />
<line x1="0" y1="9" x2="0" y2={pinY} class="selection wire-thickness" data-connected-pin-id="NEG" />
<circle cx="0" cy={pinY} r="1" class="transparent" data-pin-id="NEG" data-pin-dir="down" />

<!-- Polarity marks: drawn, not text. The minus stays level: a copy across
     for an upright battery, one along for a lying one. -->
<path d="M11,-14 h5 M13.5,-16.5 v5" />
<path d="M11,14 h5" class="rot0 rot180" />
<path d="M13.5,11.5 v5" class="rot90 rot270" />

<!-- The label beside the plates, level at every rotation: on the left, or on
     the right when the battery is upside down; when it lies, above-left or
     below-left, clear of the polarity marks. -->
{#if device.label}
  <UprightText
    class="label"
    x0={-15}
    y0={-1}
    x90={-17}
    y90={14}
    x180={-15}
    y180={1}
    x270={-21}
    y270={-14}
    text-anchor="end"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={-15}
    y0={1}
    x90={-15}
    y90={14}
    x180={-15}
    y180={-1}
    x270={-23}
    y270={-14}
    text-anchor="end"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
