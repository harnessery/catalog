<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();
</script>

<!-- Resistive fuel sender: ANSI vertical variable resistor (rheostat). The
     float drives the wiper (arrow on the right) along the track. The top end of
     the track is unconnected, the bottom end is ground; the wiper is the signal
     output. -->
<path d="M0,-12 L5,-8 L-5,-4 L5,0 L-5,4 L5,8 L0,12" class="selection" />

<!-- Unconnected end of the track (top) -->
<path d="M0,-12 V-17" class="selection" />

<!-- Ground lead (bottom): the low lead is immediately grounded, so it flows
     into an integrated ground symbol (vertical stem + three horizontal bars,
     matching the Ground device). -->
<path d="M0,12 V20" class="selection wire-thickness tag-color" data-connected-pin-id="GND" />
<path d="M0,20 V24.5" class="selection" />
<line x1={-3} y1={24.5} x2={3} y2={24.5} class="selection" />
<line x1={-2} y1={26} x2={2} y2={26} class="selection" />
<line x1={-1} y1={27.5} x2={1} y2={27.5} class="selection" />

<!-- Signal lead (right): resistance output to the gauge via the wiper -->
<path d="M6.5,0 H20" class="selection wire-thickness tag-color" data-connected-pin-id="SIGNAL" />
<path d="M9,-1.5 l-2.5,1.5 l2.5,1.5" class="selection" />

<circle cx="0" cy="20" r="0.5" class="solid" data-pin-id="GND" data-pin-dir="down" />
<circle cx="20" cy="0" r="1" class="transparent" data-pin-id="SIGNAL" data-pin-dir="right" />

<!-- Footprint (hit target + geometry box): the conservative AABB of the
     rheostat body, its ground stem (to the bottom bar) and the signal lead
     (to the right pin) — the box wires must avoid. -->
<rect x={-5.5} y={-17.5} width={26} height={45.5} class="area" />

{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-20} y180={20} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={31}
    y180={-31}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
