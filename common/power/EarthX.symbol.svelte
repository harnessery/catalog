<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  const hasFault = $derived(Object.hasOwn(device.pins, 'FAULT'));

  // Mirrored, the drawing flips left to right; text is placed at the flipped
  // x with the opposite anchor, never flipped itself.
  const side = $derived(mirror ? -1 : 1);
  const anchor = $derived(mirror ? 'start' : 'end');

  // Lying, the terminals point left and right and the fault lead down (up,
  // mirrored, or at 270°): label and part go on the other side, centred.
  const labelHalf = $derived(textWidth(device.label ?? '', 6) / 2);
  const partHalf = $derived(textWidth(device.part ?? '', 6) / 2);
  // Above the battery the part is nearest it and the label a line over it;
  // below, the label is nearest. Label first, then part, either way.
  const labelAbove = $derived(device.part ? 25 : 18);
</script>

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <!-- Footprint: body and leads, plus the fault lead when drawn. -->
  <rect x="-15" y="-16.75" width={hasFault ? 43.5 : 30} height="33.5" class="area" />

  <line x1="-15" y1="-9" x2="15" y2="-9" class="thick selection" />
  <line x1="-7.5" y1="-3" x2="7.5" y2="-3" class="thick selection" />
  <line x1="-15" y1="3" x2="15" y2="3" class="thick selection" />
  <line x1="-7.5" y1="9" x2="7.5" y2="9" class="thick selection" />

  <!-- Black leads at the wire's gauge; the wire's own color starts at the pin. -->
  <line
    x1="0"
    y1="-15.75"
    x2="0"
    y2="-9"
    class="thick selection wire-thickness"
    data-connected-pin-id="+12V"
  />
  <circle cx="0" cy="-15.75" r="1" class="transparent" data-pin-id="+12V" data-pin-dir="up" />
  <line
    x1="0"
    y1="9"
    x2="0"
    y2="15.75"
    class="thick selection wire-thickness"
    data-connected-pin-id="GND"
  />
  <circle cx="0" cy="15.75" r="1" class="transparent" data-pin-id="GND" data-pin-dir="down" />

  {#if hasFault}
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
  {/if}
</g>

<!-- Polarity marks beside their terminals' leads, "!" over the fault lead:
     centred on one spot in every pose, so they stay by their leads. -->
{#each [{ mark: '+', y: -14 }, { mark: '−', y: 14 }] as polarity (polarity.mark)}
  <UprightText
    class="biglabel"
    x0={side * 10}
    y0={polarity.y}
    x90={side * 10}
    y90={polarity.y}
    x180={side * 10}
    y180={polarity.y}
    x270={side * 10}
    y270={polarity.y}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {polarity.mark}
  </UprightText>
{/each}
{#if hasFault}
  <UprightText
    class="biglabel"
    x0={side * 22.5}
    y0={-10}
    x90={side * 22.5}
    y90={-10}
    x180={side * 22.5}
    y180={-10}
    x270={side * 22.5}
    y270={-10}
    text-anchor="middle"
    dominant-baseline="central"
  >
    !
  </UprightText>
{/if}

{#if device.label}
  <UprightText
    class="label"
    x0={side * -6}
    y0={-18}
    x90={mirror ? 22.5 : -labelAbove}
    y90={-side * labelHalf}
    x180={side * -6}
    y180={-18}
    x270={mirror ? labelAbove : -22.5}
    y270={side * labelHalf}
    text-anchor={anchor}
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={side * -6}
    y0={22}
    x90={mirror ? 25 : -22.4}
    y90={-side * partHalf}
    x180={side * -6}
    y180={-22}
    x270={mirror ? 22.4 : -25}
    y270={side * partHalf}
    text-anchor={anchor}
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
