<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  const PIN = 20;
  const LEAD = 8;
  const SPREAD = 5;
  const JUNCTION = 6;
  // The junction's y: the pins at 0 and 10, the top one at the origin.
  const MIDDLE = 5;

  // Mirrored, the leads are on the right and the text on the left: placed at
  // the flipped x with the opposite anchor, not flipped itself.
  const side = $derived(mirror ? -1 : 1);
  const anchor = $derived(mirror ? 'end' : 'start');

  // A line's poses, `offset` its y in the block: beside the junction at 0° and
  // 180°; centred below it at 90° and above it at 270° (the other way round,
  // mirrored), away from the leads.
  const poses = (offset: number, text: string) => {
    const halfWidth = textWidth(text, 6) / 2;
    const across = JUNCTION + 1.5 + (device.part ? 8 : 5);
    return {
      x0: side * (JUNCTION + 4),
      y0: MIDDLE + offset,
      x90: side * across + offset,
      y90: MIDDLE + side * halfWidth,
      x180: side * (JUNCTION + 4),
      y180: MIDDLE - offset,
      x270: side * across - offset,
      y270: MIDDLE - side * halfWidth,
    };
  };
</script>

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <!-- Two dissimilar conductors meeting at the measuring junction: the + leg thin,
     the - leg heavy. -->
  <path
    d="M{-PIN},{MIDDLE - SPREAD} H{-LEAD}"
    class="selection wire-thickness tag-color"
    data-connected-pin-id="HI"
  />
  <path
    d="M{-PIN},{MIDDLE + SPREAD} H{-LEAD}"
    class="selection wire-thickness tag-color"
    data-connected-pin-id="LO"
  />
  <path d="M{-LEAD},{MIDDLE - SPREAD} L{JUNCTION},{MIDDLE}" class="selection" />
  <path d="M{-LEAD},{MIDDLE + SPREAD} L{JUNCTION},{MIDDLE}" class="selection thick" />
  <circle cx={JUNCTION} cy={MIDDLE} r="1.5" class="solid selection" />

  <circle
    cx={-PIN}
    cy={MIDDLE - SPREAD}
    r="1"
    class="transparent"
    data-pin-id="HI"
    data-pin-dir="left"
  />
  <circle
    cx={-PIN}
    cy={MIDDLE + SPREAD}
    r="1"
    class="transparent"
    data-pin-id="LO"
    data-pin-dir="left"
  />

  <!-- Footprint: leads from the pins to the junction dot. -->
  <rect
    x={-PIN - 1}
    y={MIDDLE - SPREAD - 2}
    width={PIN + JUNCTION + 3}
    height={2 * SPREAD + 4}
    class="area"
  />
</g>

<!-- The + leg's mark above its lead; beside it, outward, when the probe lies. -->
<UprightText
  class="pin"
  x0={side * (-LEAD - 2)}
  y0={MIDDLE - SPREAD - 1.5}
  x90={side * (-LEAD - 2) + 1.8}
  y90={MIDDLE - SPREAD - 3.3}
  x180={side * (-LEAD - 2)}
  y180={MIDDLE + SPREAD + 1.5}
  x270={side * (-LEAD - 2) - 1.8}
  y270={MIDDLE - SPREAD - 3.3}
  text-anchor="middle"
>
  +
</UprightText>

<!-- Name (and part) right of the junction (left, mirrored), so probes stack 20 apart in a column. -->
{#if device.label}
  <UprightText
    class="label"
    {...poses(device.part ? -1 : 0, device.label)}
    text-anchor={anchor}
    dominant-baseline={device.part ? undefined : 'central'}
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    {...poses(1, device.part)}
    text-anchor={anchor}
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
