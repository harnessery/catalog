<!-- harnessery-symbol: source=github:harnessery/catalog commit=a2f6ae3f499a711d15d218af3c5d807d45f617f6 name=OverVoltageProtection hash=d8627e42 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // A crowbar module: a box marked "OV" holding a thyristor from the supply
  // (top) to ground (bottom), its gate fired by the module's sensing.
  const halfWidth = 15;
  const halfHeight = 20;
</script>

<rect
  x={-halfWidth}
  y={-halfHeight}
  width={2 * halfWidth}
  height={2 * halfHeight}
  class="opaque selection"
/>
<!-- Footprint (hit target + geometry box): the box, a unit past the pins on
     its edges. -->
<rect
  x={-halfWidth - 1}
  y={-halfHeight - 1}
  width={2 * halfWidth + 2}
  height={2 * halfHeight + 2}
  class="area"
/>

<!-- The thyristor: anode up to IN, cathode down to GND, the gate off the
     cathode. -->
<path d="M0,{-halfHeight} V-5 M0,3 V{halfHeight}" />
<path d="M-5,-5 h10 l-5,8 Z" class="solid" />
<path d="M-5,3 h10 M2,3 l5,5" />

<UprightText
  class="caption"
  x0={-8}
  y0={-12}
  x90={-12}
  y90={8}
  x180={8}
  y180={12}
  x270={12}
  y270={-8}
  text-anchor="middle"
  dominant-baseline="central"
>
  OV
</UprightText>

<circle cx="0" cy={-halfHeight} r="1" class="opaque" data-pin-id="IN" data-pin-dir="up" />
<circle cx="0" cy={halfHeight} r="1" class="opaque" data-pin-id="GND" data-pin-dir="down" />

<!-- The label beside the box, clear of the wires at the top and bottom:
     right of it, left of it when upside down, above it when it lies. -->
{#if device.label}
  <UprightText
    class="label"
    x0={halfWidth + 3}
    y0={-1}
    x90={-halfWidth - 3}
    y90={halfWidth - 1}
    x180={halfWidth + 3}
    y180={1}
    x270={halfWidth + 3}
    y270={-halfWidth + 1}
    text-anchor="start"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={halfWidth + 3}
    y0={1}
    x90={halfWidth + 3}
    y90={halfWidth - 1}
    x180={halfWidth + 3}
    y180={-1}
    x270={-halfWidth - 3}
    y270={-halfWidth + 1}
    text-anchor="start"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
