<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();
</script>

<!-- Keyhole sensor housing -->
<rect x="-20" y="-18" width="36" height="36" class="opaque selection" />

<!-- Wire pass-through aperture (0.82" keyhole window) -->
<circle cx="-6" cy="0" r="6" class="opaque" />

<!-- Selection area -->
<rect x="-20" y="-18" width="36" height="36" class="area" />

<!-- Connector pins: 1 = +5V supply, 2 = GND, 3 = current output -->
<circle cx="16" cy="-10" r="1" class="opaque" data-pin-id="1" data-pin-dir="right" />
<UprightText x0={18} x180={18} y0={-12} y180={-8} text-anchor="start" class="pin">+5V</UprightText>

<circle cx="16" cy="0" r="1" class="opaque" data-pin-id="2" data-pin-dir="right" />
<UprightText x0={18} x180={18} y0={-2} y180={2} text-anchor="start" class="pin">GND</UprightText>

<circle cx="16" cy="10" r="1" class="opaque" data-pin-id="3" data-pin-dir="right" />
<UprightText x0={18} x180={18} y0={8} y180={12} text-anchor="start" class="pin">
  CURRENT
</UprightText>

{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-21} y180={21} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={21}
    y180={-21}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
