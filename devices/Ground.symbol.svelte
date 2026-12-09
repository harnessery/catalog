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
  // Ground device symbol: shows only the device label. The pin number is
  // rendered only when this symbol is reused as a portal (portalPin set).
  // The Ground portal symbol is a 50% smaller variant of this symbol.
  const label = $derived(portalPin ? `${device.label ?? '?'}:${pinId}` : (device.label ?? '?'));
  const part = $derived(device.part);
</script>

<!-- Footprint for selections -->
<rect x={-5.2} y={-9} width={10.4} height={15} class="area" />

<!-- Traditional ground symbol: vertical stem with three horizontal thick bars.
     The stem's pin half continues the wire (its color and thickness); the
     other half belongs to the glyph. -->
<path d="M0,-4.5 V-2.25" class="selection wire-thickness tag-color" data-connected-pin-id={pinId} />
<path d="M0,-2.25 V0" class="selection" />
<line x1={-3} y1={0} x2={3} y2={0} class="selection" />
<line x1={-2} y1={1.5} x2={2} y2={1.5} class="selection" />
<line x1={-1} y1={3} x2={1} y2={3} class="selection" />
<!-- The pin sits on the stem's top end; its wire leaves upward, away from
     the ground bars. -->
<circle cx="0" cy="-4.5" r="1" class="transparent" data-pin-id={pinId} data-pin-dir="up" />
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
    y0={10}
    y180={-10}
    text-anchor="start"
    dominant-baseline="hanging"
  >
    {part}
  </UprightText>
{/if}
