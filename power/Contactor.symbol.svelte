<script lang="ts">
  import { Stud, UprightText, RelayGroup } from '@harnessery/sdk';
  import type { SymbolDevice } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();
</script>

<rect x="-22" y="-20" width="44" height="40" class="opaque selection" />
<!-- Footprint (hit target + geometry box): the body rect extended past the
     stud terminals (r=4 at x=±22). -->
<rect x={-26} y={-20} width={52} height={40} class="area" />
<RelayGroup />

<Stud x={-22} y={-8} size={4} pinId="1" dir="left" />
<UprightText x0={-24} x180={-24} y0={-14} y180={0} class="pin" text-anchor="end">+A1</UprightText>

<Stud x={22} y={-8} size={4} pinId="2" dir="right" />
<UprightText x0={24} x180={24} y0={-14} y180={0} class="pin" text-anchor="start">
  A2&minus;
</UprightText>

<circle cx="-22" cy="6" r="1" class="opaque" data-pin-id="3" data-pin-dir="left" />
<UprightText x0={-24} x180={-24} y0={4} y180={10} text-anchor="end" class="pin">X1</UprightText>

<circle cx="22" cy="6" r="1" class="opaque" data-pin-id="4" data-pin-dir="right" />
<UprightText x0={24} x180={24} y0={4} y180={10} text-anchor="start" class="pin">X2</UprightText>

<!-- Label -->
{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-22.5} y180={22.5} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={22.5}
    y180={-22.5}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
