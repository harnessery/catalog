<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=Battery hash=8bd1eb3b -->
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

<!-- Footprint: plates, leads and polarity marks. -->
<rect x={-13} y={-pinY - 1} width={30} height={2 * pinY + 2} class="area" />

{#each plates as plate (plate.y)}
  <line x1={-plate.half} y1={plate.y} x2={plate.half} y2={plate.y} class="thick selection" />
{/each}

<!-- Black leads at the wire's gauge; the wire's own color starts at the pin. -->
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

<!-- Polarity marks, drawn: the minus runs across upright, along when lying. -->
<path d="M11,-14 h5 M13.5,-16.5 v5" />
<path d="M11,14 h5" class="rot0 rot180" />
<path d="M13.5,11.5 v5" class="rot90 rot270" />

<!-- Labels beside the plates, clear of the polarity marks when lying. -->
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
