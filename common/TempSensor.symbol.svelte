<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // A two-lead temperature sensor (thermistor or RTD), no polarity: both leads
  // on the left, 10 apart, the type's two pins in its order, top (at the
  // origin) then bottom.
  const pinIds = $derived(Object.keys(device.pins));

  const PIN = 20;
  const BODY = 10;
  const SPREAD = 5;
  const HEIGHT = 8;
  // The body's centre line: the pins at 0 and 10.
  const MIDDLE = 5;

  // Mirrored, the leads are on the right and the text on the left: placed at
  // the flipped x with the opposite anchor, not flipped itself.
  const side = $derived(mirror ? -1 : 1);
  const anchor = $derived(mirror ? 'end' : 'start');

  // A line's poses, `offset` its y in the block: beside the body at 0° and
  // 180°; centred below the body at 90° and above it at 270° (the other way
  // round, mirrored), away from the leads.
  const poses = (offset: number, text: string) => {
    const halfWidth = textWidth(text, 6) / 2;
    const across = BODY + 2 + (device.part ? 8 : 5);
    return {
      x0: side * (BODY + 6),
      y0: MIDDLE + offset,
      x90: side * across + offset,
      y90: MIDDLE + side * halfWidth,
      x180: side * (BODY + 6),
      y180: MIDDLE - offset,
      x270: side * across - offset,
      y270: MIDDLE - side * halfWidth,
    };
  };
</script>

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  {#each pinIds.slice(0, 2) as pinId, index (pinId)}
    {@const y = MIDDLE + (index === 0 ? -SPREAD : SPREAD)}
    <path
      d="M{-PIN},{y} H{-BODY}"
      class="selection wire-thickness tag-color"
      data-connected-pin-id={pinId}
    />
    <circle cx={-PIN} cy={y} r="1" class="transparent" data-pin-id={pinId} data-pin-dir="left" />
  {/each}

  <!-- The sensing element, crossed by the temperature slash, its foot level. -->
  <rect
    x={-BODY}
    y={MIDDLE - HEIGHT}
    width={2 * BODY}
    height={2 * HEIGHT}
    class="opaque selection"
  />
  <path
    d="M{-BODY - 4},{MIDDLE + HEIGHT + 3} h3 L{BODY + 2},{MIDDLE - HEIGHT - 3}"
    class="selection"
  />

  <!-- Footprint: leads, body and slash. -->
  <rect
    x={-PIN - 1}
    y={MIDDLE - HEIGHT - 3.5}
    width={PIN + BODY + 3.5}
    height={2 * HEIGHT + 7}
    class="area"
  />
</g>

<!-- Name (and part) right of the body (left, mirrored), so sensors stack in a
     column. -->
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
