<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();
</script>

<rect x="-6" y="-3" width="12" height="6" class="opaque selection" />
<!-- Footprint (hit target + geometry box): the body rect extended past the
     pin row (pins at ±20). -->
<rect x={-21} y={-3} width={42} height={6} class="area" />
<!-- Each lead: the half at the body is a short black lead at the wire's
     gauge (untagged); the half at the pin continues the wire (its color and
     thickness). -->
<path d="M-13,0 h7" class="wire-thickness" data-connected-pin-id="1" />
<path d="M-20,0 h7" class="wire-thickness tag-color" data-connected-pin-id="1" />
<path d="M-6,0 c6,-4.8 6,4.8 12,0" />
<path d="M6,0 h7" class="wire-thickness" data-connected-pin-id="2" />
<path d="M13,0 h7" class="wire-thickness tag-color" data-connected-pin-id="2" />
<circle cx="-20" cy="0" r="1" class="transparent" data-pin-id="1" data-pin-dir="left" />
<circle cx="20" cy="0" r="1" class="transparent" data-pin-id="2" data-pin-dir="right" />

{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-6} y180={6} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}

{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={6}
    y180={-6}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
