<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let {
    device,
    portalPin,
  }: {
    device: SymbolDevice;
    portalPin?: string;
  } = $props();

  const pinId = $derived(portalPin ?? '1');
  // Ground device symbol: shows only the device label, never its single pin.
  const label = $derived(device.label ?? '?');
  const part = $derived(device.part);
</script>

<!-- Footprint for selections -->
<rect x={-5.2} y={-3.25} width={10.4} height={11.5} class="area" />

<!-- Traditional ground symbol: a black stem with three horizontal thick bars. -->
<path d="M0,-2.25 V2.25" class="selection" />
<line x1={-3} y1={2.25} x2={3} y2={2.25} class="selection" />
<line x1={-2} y1={3.75} x2={2} y2={3.75} class="selection" />
<line x1={-1} y1={5.25} x2={1} y2={5.25} class="selection" />
<!-- The pin sits on the stem's top end, where the wire's own color starts; its
     wire leaves upward, away from the ground bars. -->
<circle cx="0" cy="-2.25" r="1" class="transparent" data-pin-id={pinId} data-pin-dir="up" />
<UprightText
  class="label"
  x0={8}
  x180={8}
  y0={-2}
  y180={2}
  text-anchor="start"
  dominant-baseline="auto"
>
  {label}
</UprightText>
{#if part}
  <UprightText
    class="part"
    x0={8}
    x180={8}
    y0={12.25}
    y180={-12.25}
    text-anchor="start"
    dominant-baseline="hanging"
  >
    {part}
  </UprightText>
{/if}
