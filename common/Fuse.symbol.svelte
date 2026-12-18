<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();
</script>

<rect x="-6" y="-3" width="12" height="6" class="opaque selection" />
<!-- Footprint: the body, extended past the pins (±13). -->
<rect x={-14} y={-3} width={28} height={6} class="area" />
<!-- Black leads at the wire's gauge; the wire's own color starts at the pin. -->
<path d="M-13,0 h7" class="wire-thickness" data-connected-pin-id="1" />
<path d="M-6,0 c6,-4.8 6,4.8 12,0" />
<path d="M6,0 h7" class="wire-thickness" data-connected-pin-id="2" />
<circle cx="-13" cy="0" r="1" class="transparent" data-pin-id="1" data-pin-dir="left" />
<circle cx="13" cy="0" r="1" class="transparent" data-pin-id="2" data-pin-dir="right" />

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
