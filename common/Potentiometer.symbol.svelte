<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  const resistance = $derived(String(device.attributes.resistance ?? ''));
</script>

<!-- Potentiometer: ANSI zigzag track, lug 3 (clockwise end) on top, lug 1
     (counter-clockwise end) at the bottom, the wiper (lug 2) an arrow on the
     right. -->
<path d="M0,-12 L5,-8 L-5,-4 L5,0 L-5,4 L5,8 L0,12" class="selection" />

<!-- Black leads at the wire's gauge; the wire's own color starts at the pin. -->
<path d="M0,-12 V-20" class="selection wire-thickness" data-connected-pin-id="3" />
<path d="M0,12 V20" class="selection wire-thickness" data-connected-pin-id="1" />
<path d="M6.5,0 H20" class="selection wire-thickness" data-connected-pin-id="2" />
<path d="M9,-1.5 l-2.5,1.5 l2.5,1.5" class="selection" />

<circle cx="0" cy="-20" r="1" class="transparent" data-pin-id="3" data-pin-dir="up" />
<circle cx="20" cy="0" r="1" class="transparent" data-pin-id="2" data-pin-dir="right" />
<circle cx="0" cy="20" r="1" class="transparent" data-pin-id="1" data-pin-dir="down" />

<!-- Lug numbers beside each lead. -->
<UprightText
  class="pin"
  x0={2}
  x180={2}
  y0={-16}
  y180={-16}
  text-anchor="start"
  dominant-baseline="central"
>
  3
</UprightText>
<UprightText class="pin" x0={16} x180={16} y0={-2} y180={2} text-anchor="middle">2</UprightText>
<UprightText
  class="pin"
  x0={2}
  x180={2}
  y0={16}
  y180={16}
  text-anchor="start"
  dominant-baseline="central"
>
  1
</UprightText>

<!-- Footprint (hit target + geometry box): the track, its leads and the wiper
     lead, padded past the pins. -->
<rect x={-6} y={-21} width={27} height={42} class="area" />

<!-- Label, resistance and part on the left, away from the wiper. -->
{#if device.label}
  <UprightText
    class="label"
    x0={-8}
    x180={-8}
    y0={-4}
    y180={4}
    text-anchor="end"
    dominant-baseline="central"
  >
    {device.label}
  </UprightText>
{/if}
{#if resistance}
  <UprightText
    class="caption"
    x0={-8}
    x180={-8}
    y0={3}
    y180={-3}
    text-anchor="end"
    dominant-baseline="central"
  >
    {resistance}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={-8}
    x180={-8}
    y0={10}
    y180={-10}
    text-anchor="end"
    dominant-baseline="central"
  >
    {device.part}
  </UprightText>
{/if}
