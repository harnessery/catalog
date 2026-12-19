<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // Label above and part below the body; when the diode stands, label left and
  // part right of it, centred on the body (both are middle-anchored). The
  // outline is symmetric, so mirroring moves no text.
  const labelOffset = $derived(6 + textWidth(device.label ?? '', 6) / 2);
  const partOffset = $derived(6 + textWidth(device.part ?? '', 6) / 2);
</script>

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <!-- Black leads at the wire's gauge; the wire's own color starts at the pin. -->
  <path d="M-10,0 L-3,0" class="selection wire-thickness" data-connected-pin-id="1" />
  <circle cx="-10" cy="0" r="1" class="transparent" data-pin-id="1" data-pin-dir="left" />
  <circle cx="10" cy="0" r="1" class="transparent" data-pin-id="2" data-pin-dir="right" />
  <path d="M3,0 L10,0" class="selection wire-thickness" data-connected-pin-id="2" />
  <path d="M3,-3 L3,3 M-3,-3 -3,3 L3,0 Z" class="thick opaque selection" />
  <!-- Footprint: leads and triangle, padded past the pins (±10). -->
  <rect x={-11} y={-3} width={22} height={6} class="area" />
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
    y0={8}
    x90={-2}
    y90={-partOffset}
    x180={0}
    y180={-8}
    x270={2}
    y270={partOffset}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
