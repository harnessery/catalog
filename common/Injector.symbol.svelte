<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // A fuel injector: its solenoid between the drive lead (left) and the
  // supply lead (right), the spray nozzle below.
  const PIN = 16;
  const BODY = 7;
  const HEIGHT = 4;
</script>

<path
  d="M{-PIN},0 H{-BODY}"
  class="selection wire-thickness tag-color"
  data-connected-pin-id="INJ"
/>
<path d="M{BODY},0 H{PIN}" class="selection wire-thickness tag-color" data-connected-pin-id="PWR" />
<rect x={-BODY} y={-HEIGHT} width={2 * BODY} height={2 * HEIGHT} class="opaque selection" />
<path d="M-4,-4 V4 M-1,-4 V4 M2,-4 V4 M5,-4 V4" class="selection" />
<path d="M-2,{HEIGHT} L-3,{HEIGHT + 4} H3 L2,{HEIGHT} Z" class="solid" />

<circle cx={-PIN} cy="0" r="1" class="transparent" data-pin-id="INJ" data-pin-dir="left" />
<circle cx={PIN} cy="0" r="1" class="transparent" data-pin-id="PWR" data-pin-dir="right" />

<!-- Footprint: leads, solenoid and nozzle. -->
<rect x={-PIN - 1} y={-HEIGHT - 1} width={2 * PIN + 2} height={2 * HEIGHT + 6} class="area" />

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    x180={0}
    y0={-HEIGHT - 3}
    y180={HEIGHT + 3}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
