<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // A box marked "VR": the field supply in at the top, ground at the
  // bottom, and the two outputs on the right: the warning lamp above the
  // field (toward an alternator beside it).
  const halfWidth = 30;
  const halfHeight = 20;
  const hasLamp = $derived(Object.hasOwn(device.pins, 'LAMP'));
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

<!-- "VR" toward the side with no terminal labels: left of centre lying down,
     and away from the two outputs when standing on end. -->
<UprightText
  class="biglabel"
  x0={-8}
  y0={0}
  x90={-10}
  y90={0}
  x180={8}
  y180={0}
  x270={-10}
  y270={0}
  text-anchor="middle"
  dominant-baseline="central"
>
  VR
</UprightText>

<circle cx="0" cy={-halfHeight} r="1" class="opaque" data-pin-id="IN" data-pin-dir="up" />
<UprightText
  class="pin"
  x0={0}
  y0={-halfHeight + 5}
  x180={0}
  y180={-halfHeight + 5}
  text-anchor="middle"
  dominant-baseline="central"
>
  IN
</UprightText>

<circle cx={halfWidth} cy="10" r="1" class="opaque" data-pin-id="FLD" data-pin-dir="right" />
<UprightText
  class="pin"
  x0={halfWidth - 3}
  y0={10}
  x180={halfWidth - 3}
  y180={10}
  text-anchor="end"
  dominant-baseline="central"
>
  FLD
</UprightText>

<circle cx="0" cy={halfHeight} r="1" class="opaque" data-pin-id="GND" data-pin-dir="down" />
<UprightText
  class="pin"
  x0={0}
  y0={halfHeight - 5}
  x180={0}
  y180={halfHeight - 5}
  text-anchor="middle"
  dominant-baseline="central"
>
  GND
</UprightText>

{#if hasLamp}
  <circle cx={halfWidth} cy="-10" r="1" class="opaque" data-pin-id="LAMP" data-pin-dir="right" />
  <UprightText
    class="pin"
    x0={halfWidth - 3}
    y0={-10}
    x180={halfWidth - 3}
    y180={-10}
    text-anchor="end"
    dominant-baseline="central"
  >
    LAMP
  </UprightText>
{/if}

<!-- The label off the upper-left corner, clear of the wires, level at every
     rotation. -->
{#if device.label}
  <UprightText
    class="label"
    x0={-halfWidth}
    y0={-halfHeight - 3}
    x90={-halfWidth - 2}
    y90={halfHeight + 2}
    x180={-halfWidth}
    y180={halfHeight + 3}
    x270={halfWidth + 2}
    y270={-halfHeight - 2}
    text-anchor="end"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={-halfWidth - 2}
    y0={-halfHeight + 4}
    x90={-halfWidth}
    y90={halfHeight + 2}
    x180={-halfWidth - 2}
    y180={halfHeight - 4}
    x270={halfWidth}
    y270={-halfHeight - 2}
    text-anchor="end"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
