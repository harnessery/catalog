<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();
</script>

<!-- Each lead is a short black lead at the wire's gauge; the pin is at its
     end, where the wire's own color starts. -->
<path d="M-10,0 L-3,0" class="selection wire-thickness" data-connected-pin-id="1" />
<circle cx="-10" cy="0" r="1" class="transparent" data-pin-id="1" data-pin-dir="left" />
<circle cx="10" cy="0" r="1" class="transparent" data-pin-id="2" data-pin-dir="right" />
<path d="M3,0 L10,0" class="selection wire-thickness" data-connected-pin-id="2" />
<path d="M3,-3 L3,3 M-3,-3 -3,3 L3,0 Z" class="thick opaque selection" />
<!-- Footprint (hit target + geometry box): the conservative AABB of the
     leads + triangle, padded past the pin row (pins at ±10). -->
<rect x={-11} y={-3} width={22} height={6} class="area" />
{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-6} y180={6} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={8}
    y180={-8}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
