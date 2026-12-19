<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // Mirrored, the leads swap sides; the text, above and below the pump (either
  // side of it when it stands), does not move.
  const RADIUS = 9;
  const PIN = 20;
  const labelHalf = $derived(device.label ? textWidth(device.label, 6) / 2 : 0);
  const partHalf = $derived(device.part ? textWidth(device.part, 6) / 2 : 0);
</script>

<!-- Pump circle, its outlet triangle pointing the way fuel flows, and "M" for
     the motor. -->
<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <path
    d="M{-PIN},0 H{-RADIUS}"
    class="selection wire-thickness tag-color"
    data-connected-pin-id="PWR"
  />
  <path
    d="M{RADIUS},0 H{PIN}"
    class="selection wire-thickness tag-color"
    data-connected-pin-id="GND"
  />

  <circle cx="0" cy="0" r={RADIUS} class="opaque selection" />
  <path d="M0,{-RADIUS} l-3.5,5 h7 Z" class="solid" />
  <path d="M-3.5,4 V-1 L0,2.5 L3.5,-1 V4" class="selection" />

  <circle cx={-PIN} cy="0" r="1" class="transparent" data-pin-id="PWR" data-pin-dir="left" />
  <circle cx={PIN} cy="0" r="1" class="transparent" data-pin-id="GND" data-pin-dir="right" />

  <!-- Footprint: body and leads, padded past the pins. -->
  <rect x={-PIN - 1} y={-RADIUS - 1} width={2 * PIN + 2} height={2 * RADIUS + 2} class="area" />
</g>

<!-- Standing, the label goes left of the pump and the part right of it. -->
{#if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={-RADIUS - 3}
    x90={2}
    y90={RADIUS + 3 + labelHalf}
    x180={0}
    y180={RADIUS + 3}
    x270={-2}
    y270={-RADIUS - 3 - labelHalf}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    y0={RADIUS + 3}
    x90={-2}
    y90={-RADIUS - 3 - partHalf}
    x180={0}
    y180={-RADIUS - 3}
    x270={2}
    y270={RADIUS + 3 + partHalf}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
