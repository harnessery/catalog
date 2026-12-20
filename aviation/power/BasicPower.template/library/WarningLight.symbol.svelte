<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=WarningLight hash=a4d524c7 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // An indicator lamp; its lens color is written beside it.
  const radius = 8;
  const pinY = 20;
  const cross = radius * Math.SQRT1_2;
  const color = $derived(String(device.attributes.color ?? '').toUpperCase());
</script>

<!-- Footprint: the lamp and both leads. -->
<rect x={-radius - 1} y={-pinY - 1} width={2 * radius + 2} height={2 * pinY + 2} class="area" />

<circle cx="0" cy="0" r={radius} class="opaque selection" />
<path d="M{-cross},{-cross} L{cross},{cross} M{cross},{-cross} L{-cross},{cross}" />

<!-- Black leads at the wire's gauge; the wire's own color starts at the pin. -->
<line
  x1="0"
  y1={-pinY}
  x2="0"
  y2={-radius}
  class="selection wire-thickness"
  data-connected-pin-id="PWR"
/>
<circle cx="0" cy={-pinY} r="1" class="transparent" data-pin-id="PWR" data-pin-dir="up" />
<line
  x1="0"
  y1={radius}
  x2="0"
  y2={pinY}
  class="selection wire-thickness"
  data-connected-pin-id="GND"
/>
<circle cx="0" cy={pinY} r="1" class="transparent" data-pin-id="GND" data-pin-dir="down" />

<!-- Label and color on opposite sides; above and below the lamp when it lies. -->
{#if device.label}
  <UprightText
    class="label"
    x0={-radius - 3}
    y0={0}
    x90={-radius - 3}
    y90={radius + 1}
    x180={-radius - 3}
    y180={0}
    x270={radius + 3}
    y270={-radius - 1}
    text-anchor="end"
    dominant-baseline="central"
  >
    {device.label}
  </UprightText>
{/if}
{#if color}
  <UprightText
    class="caption"
    x0={radius + 3}
    y0={0}
    x90={radius + 3}
    y90={-radius - 1}
    x180={radius + 3}
    y180={0}
    x270={-radius - 3}
    y270={radius + 1}
    text-anchor="start"
    dominant-baseline="central"
  >
    {color}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={-radius - 3}
    y0={7}
    x90={-radius - 10}
    y90={radius + 1}
    x180={-radius - 3}
    y180={-7}
    x270={radius + 10}
    y270={-radius - 1}
    text-anchor="end"
    dominant-baseline="central"
  >
    {device.part}
  </UprightText>
{/if}
