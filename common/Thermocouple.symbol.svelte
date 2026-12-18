<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  const PIN = 16;
  const LEAD = 8;
  const SPREAD = 5;
  const JUNCTION = 6;
</script>

<!-- Two dissimilar conductors meeting at the measuring junction: the + leg thin,
     the - leg heavy. -->
<path
  d="M{-PIN},{-SPREAD} H{-LEAD}"
  class="selection wire-thickness tag-color"
  data-connected-pin-id="HI"
/>
<path
  d="M{-PIN},{SPREAD} H{-LEAD}"
  class="selection wire-thickness tag-color"
  data-connected-pin-id="LO"
/>
<path d="M{-LEAD},{-SPREAD} L{JUNCTION},0" class="selection" />
<path d="M{-LEAD},{SPREAD} L{JUNCTION},0" class="selection thick" />
<circle cx={JUNCTION} cy="0" r="1.5" class="solid selection" />

<circle cx={-PIN} cy={-SPREAD} r="1" class="transparent" data-pin-id="HI" data-pin-dir="left" />
<circle cx={-PIN} cy={SPREAD} r="1" class="transparent" data-pin-id="LO" data-pin-dir="left" />

<UprightText
  class="pin"
  x0={-LEAD - 2}
  x180={-LEAD - 2}
  y0={-SPREAD - 1.5}
  y180={SPREAD + 1.5}
  text-anchor="middle"
>
  +
</UprightText>

<!-- Footprint: leads from the pins to the junction dot. -->
<rect
  x={-PIN - 1}
  y={-SPREAD - 2}
  width={PIN + JUNCTION + 3}
  height={2 * SPREAD + 4}
  class="area"
/>

<!-- Name (and part) right of the junction, so probes stack 20 apart in a column. -->
{#if device.label}
  <UprightText
    class="label"
    x0={JUNCTION + 4}
    x180={JUNCTION + 4}
    y0={device.part ? -1 : 0}
    y180={device.part ? 1 : 0}
    text-anchor="start"
    dominant-baseline={device.part ? undefined : 'central'}
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={JUNCTION + 4}
    x180={JUNCTION + 4}
    y0={1}
    y180={-1}
    text-anchor="start"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
