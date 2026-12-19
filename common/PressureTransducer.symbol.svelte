<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // A three-wire pressure transducer: the type's pins top to bottom in its
  // order (the GPT's connector cavities A, B, C), 10 apart on the left, each
  // pin id above its lead; the pressure port on the right. Name and part right
  // of the port, so transducers stack in a column. Mirrored, the drawing flips
  // left to right; text is placed at the flipped x with the opposite anchor.
  const pinIds = $derived(Object.keys(device.pins).slice(0, 3));
  const pinY = (index: number) => (index - 1) * 10;

  const PIN = 20;
  const LEFT = -10;
  const RIGHT = 14;
  const HEIGHT = 12;
  const PORT = 20;

  const side = $derived(mirror ? -1 : 1);
  const anchor = $derived(mirror ? 'end' : 'start');

  // A line's poses, `offset` its y in the block: beside the port at 0° and
  // 180°; centred below it at 90° and above it at 270° (the other way round,
  // mirrored), away from the leads.
  const poses = (offset: number, text: string) => {
    const halfWidth = textWidth(text, 6) / 2;
    const across = PORT + (device.part ? 8 : 5);
    return {
      x0: side * (PORT + 4),
      y0: offset,
      x90: side * across + offset,
      y90: side * halfWidth,
      x180: side * (PORT + 4),
      y180: -offset,
      x270: side * across - offset,
      y270: -side * halfWidth,
    };
  };
</script>

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  {#each pinIds as pinId, index (pinId)}
    <path
      d="M{-PIN},{pinY(index)} H{LEFT}"
      class="selection wire-thickness tag-color"
      data-connected-pin-id={pinId}
    />
    <circle
      cx={-PIN}
      cy={pinY(index)}
      r="1"
      class="transparent"
      data-pin-id={pinId}
      data-pin-dir="left"
    />
  {/each}

  <rect x={LEFT} y={-HEIGHT} width={RIGHT - LEFT} height={2 * HEIGHT} class="opaque selection" />

  <!-- Pressure port: a stub with its fitting. -->
  <path d="M{RIGHT},0 H{PORT} M{PORT},-4 V4" class="selection" />

  <!-- Footprint: leads, body and port. -->
  <rect x={-PIN - 1} y={-HEIGHT - 1} width={PIN + PORT + 2} height={2 * HEIGHT + 2} class="area" />
</g>

<!-- Each pin id above its lead; beside it, on the same side, when the
     transducer lies (1.8 is half the id's height, baseline to middle). -->
{#each pinIds as pinId, index (pinId)}
  <UprightText
    class="pin"
    x0={(side * (LEFT - PIN)) / 2}
    y0={pinY(index) - 1.5}
    x90={(side * (LEFT - PIN)) / 2 + 1.8}
    y90={pinY(index) - 3.3}
    x180={(side * (LEFT - PIN)) / 2}
    y180={pinY(index) + 1.5}
    x270={(side * (LEFT - PIN)) / 2 - 1.8}
    y270={pinY(index) - 3.3}
    text-anchor="middle"
  >
    {pinId}
  </UprightText>
{/each}

<UprightText
  class="biglabel"
  x0={(side * (LEFT + RIGHT)) / 2}
  y0={0}
  x90={(side * (LEFT + RIGHT)) / 2}
  y90={0}
  x180={(side * (LEFT + RIGHT)) / 2}
  y180={0}
  x270={(side * (LEFT + RIGHT)) / 2}
  y270={0}
  text-anchor="middle"
  dominant-baseline="central"
>
  P
</UprightText>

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
