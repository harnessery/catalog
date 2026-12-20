<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let {
    device,
    portalPin,
  }: {
    device: SymbolDevice;
    portalPin?: string;
  } = $props();

  const pinId = $derived(portalPin ?? '1');
  // Shows only the device label, never its single pin's name.
  const label = $derived(device.label ?? '?');
  const part = $derived(device.part);
  // Lying down (90° and 270°), label over part beside the glyph, away from the
  // wire: on the left at 90°, its end 11.25 units past the pin; on the right at 270°.
  // The pin is the origin, so a wire to it stays level with other pins on the grid.
  const labelWidth = $derived(textWidth(label, 6));
  const partWidth = $derived(part ? textWidth(part, 6) : 0);
</script>

<!-- Footprint -->
<rect x={-5.2} y={-1} width={10.4} height={11.5} class="area" />

<path d="M0,0 V4.5" class="selection" />
<line x1={-3} y1={4.5} x2={3} y2={4.5} class="selection" />
<line x1={-2} y1={6} x2={2} y2={6} class="selection" />
<line x1={-1} y1={7.5} x2={1} y2={7.5} class="selection" />
<!-- The pin on the stem's top, where the wire's own color starts. -->
<circle cx="0" cy="0" r="1" class="transparent" data-pin-id={pinId} data-pin-dir="up" />
<UprightText
  class="label"
  x0={8}
  y0={0.25}
  x90={-1}
  y90={11.25 + labelWidth}
  x180={8}
  y180={4.25}
  x270={1}
  y270={11.25}
  text-anchor="start"
  dominant-baseline="auto"
>
  {label}
</UprightText>
{#if part}
  <UprightText
    class="part"
    x0={8}
    y0={14.5}
    x90={1}
    y90={11.25 + partWidth}
    x180={8}
    y180={-10}
    x270={-1}
    y270={11.25}
    text-anchor="start"
    dominant-baseline="hanging"
  >
    {part}
  </UprightText>
{/if}
