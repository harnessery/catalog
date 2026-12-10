<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();
</script>

<rect x="-10" y="-5" width="20" height="10" class="opaque selection" />
<!-- Footprint (hit target + geometry box): the body rect extended past the
     pin row (pins at ±20). -->
<rect x={-21} y={-5} width={42} height={10} class="area" />
<!-- Each lead: the half at the body is a short black lead at the wire's
     gauge (untagged); the half at the pin continues the wire (its color and
     thickness). -->
<path d="M-15,0 h5" class="wire-thickness" data-connected-pin-id="1" />
<path d="M-20,0 h5" class="wire-thickness tag-color" data-connected-pin-id="1" />
<path d="M-10,0 c10,-8 10,8 20,0" />
<path d="M10,0 h5" class="wire-thickness" data-connected-pin-id="2" />
<path d="M15,0 h5" class="wire-thickness tag-color" data-connected-pin-id="2" />
<circle cx="-20" cy="0" r="1" class="transparent" data-pin-id="1" data-pin-dir="left" />
<circle cx="20" cy="0" r="1" class="transparent" data-pin-id="2" data-pin-dir="right" />

{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-8} y180={8} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}

{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={8}
    y180={-8}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
