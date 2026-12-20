<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=Fuse hash=95735ef7 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // Label above and part below the body; when the fuse stands, label left and
  // part right of it, centred on the body (both are middle-anchored). The
  // drawing is symmetric, so mirroring moves no text.
  const labelOffset = $derived(6 + textWidth(device.label ?? '', 6) / 2);
  const partOffset = $derived(6 + textWidth(device.part ?? '', 6) / 2);
</script>

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <rect x="-6" y="-3" width="12" height="6" class="opaque selection" />
  <!-- Footprint: the body, extended past the pins (±10). -->
  <rect x={-11} y={-3} width={22} height={6} class="area" />
  <!-- Black leads at the wire's gauge; the wire's own color starts at the pin. -->
  <path d="M-10,0 h4" class="wire-thickness" data-connected-pin-id="1" />
  <path d="M-6,0 c6,-4.8 6,4.8 12,0" />
  <path d="M6,0 h4" class="wire-thickness" data-connected-pin-id="2" />
  <circle cx="-10" cy="0" r="1" class="transparent" data-pin-id="1" data-pin-dir="left" />
  <circle cx="10" cy="0" r="1" class="transparent" data-pin-id="2" data-pin-dir="right" />
</g>

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={-6}
    x90={2}
    y90={labelOffset}
    x180={0}
    y180={6}
    x270={-2}
    y270={-labelOffset}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}

{#if device.part}
  <UprightText
    class="part"
    x0={0}
    y0={6}
    x90={-2}
    y90={-partOffset}
    x180={0}
    y180={-6}
    x270={2}
    y270={partOffset}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
