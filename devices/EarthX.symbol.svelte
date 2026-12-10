<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  const hasFault = $derived(Object.hasOwn(device.pins, 'FAULT'));
</script>

<!-- Footprint (hit target + geometry box): the battery body and both leads,
     plus the fault lead when it is drawn. -->
<rect x="-15" y="-23.5" width={hasFault ? 43.5 : 30} height="47" class="area" />

<line x1="-15" y1="-9" x2="15" y2="-9" class="thick selection" />
<line x1="-7.5" y1="-3" x2="7.5" y2="-3" class="thick selection" />
<line x1="-15" y1="3" x2="15" y2="3" class="thick selection" />
<line x1="-7.5" y1="9" x2="7.5" y2="9" class="thick selection" />

<!-- Each terminal lead: the half at the body is a short black lead at the
     wire's gauge (untagged); the half at the pin continues the wire (its
     color and thickness). -->
<line
  x1="0"
  y1="-15.75"
  x2="0"
  y2="-9"
  class="thick selection wire-thickness"
  data-connected-pin-id="+12V"
/>
<line
  x1="0"
  y1="-22.5"
  x2="0"
  y2="-15.75"
  class="thick selection wire-thickness tag-color"
  data-connected-pin-id="+12V"
/>
<circle cx="0" cy="-22.5" r="1" class="transparent" data-pin-id="+12V" data-pin-dir="up" />
<line
  x1="0"
  y1="9"
  x2="0"
  y2="15.75"
  class="thick selection wire-thickness"
  data-connected-pin-id="GND"
/>
<line
  x1="0"
  y1="15.75"
  x2="0"
  y2="22.5"
  class="thick selection wire-thickness tag-color"
  data-connected-pin-id="GND"
/>
<circle cx="0" cy="22.5" r="1" class="transparent" data-pin-id="GND" data-pin-dir="down" />
<text x="6" y="-15" class="biglabel">+</text>
<text x="6" y="22.5" class="biglabel">&minus;</text>

{#if hasFault}
  <!-- Fault indicator (right side) -->
  <line
    x1="15"
    y1="-3"
    x2="27"
    y2="-3"
    class="thick wire-thickness tag-color"
    data-connected-pin-id="FAULT"
  />
  <circle cx="27" cy="-3" r="1" class="transparent" data-pin-id="FAULT" data-pin-dir="right" />
  <circle cx="15" cy="-3" r="1" class="solid" />
  <UprightText x0={21} x180={21} y0={-6} y180={0} class="biglabel">!</UprightText>
{/if}

{#if device.label}
  <UprightText class="label" x0={-6} y0={-18} x180={-6} y180={-18} text-anchor="end">
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={-6}
    y0={22}
    x180={-6}
    y180={-22}
    text-anchor="end"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
