<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=Alternator hash=4c83cf9b -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // B+ stud right, field left (toward a regulator beside it), case ground at
  // the bottom: a hide group, hidden when grounded through case and mount.
  const radius = 20;
  const hasGround = $derived(Object.hasOwn(device.pins, 'GND'));

  // Mirrored, the drawing flips left to right; text is placed at the flipped
  // x with the opposite anchor, never flipped itself.
  const side = $derived(mirror ? -1 : 1);
  const swapped = (anchor: 'start' | 'end') =>
    mirror ? (anchor === 'start' ? 'end' : 'start') : anchor;

  const LINE = 7;

  // Label, then part, outward on the side with no terminal: above the body at
  // 0°, below at 180°, right of it at 90° and left at 270° (mirrored too).
  // Lying, the two lines stack centred on the body, baselines a line apart.
  const lines = $derived.by(() => {
    const present = [
      { text: device.label, kind: 'label' },
      { text: device.part, kind: 'part' },
    ].filter((line): line is { text: string; kind: string } => Boolean(line.text));
    return present.map((line, index) => {
      const halfWidth = textWidth(line.text, 6) / 2;
      const baseline = 2 + (index - (present.length - 1) / 2) * LINE;
      const across = radius + 3 + halfWidth;
      return {
        ...line,
        y0: -radius - 3 - index * LINE,
        y180: -radius - 7 - index * LINE,
        x90: baseline,
        y90: -across,
        x270: -baseline,
        y270: -across,
      };
    });
  });
</script>

{#snippet studTerminal({
  x = 0,
  y = 0,
  size = 6,
  pinId,
  dir,
}: {
  x?: number;
  y?: number;
  size?: number;
  pinId?: string | number;
  dir?: 'right' | 'left' | 'up' | 'down';
})}
  {@const sx = Number(x)}
  {@const sy = Number(y)}
  {@const hr = size * (Math.sqrt(3) / 2)}
  {@const vr = size * 0.5}
  <circle
    cx={sx}
    cy={sy}
    r={size}
    class="opaque selection"
    data-pin-id={pinId}
    data-pin-dir={dir}
  />
  <polygon
    points={`${sx},${sy - size} ${sx + hr},${sy - vr} ${sx + hr},${sy + vr} ${sx},${sy + size} ${sx - hr},${sy + vr} ${sx - hr},${sy - vr}`}
  />
  <circle cx={sx} cy={sy} r={size * 0.5} class="solid" />
{/snippet}

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <!-- Footprint: the circle, padded past the B+ stud (r=4 at x=20). -->
  <rect
    x={-radius - 1}
    y={-radius - 1}
    width={2 * radius + 6}
    height={2 * radius + 2}
    class="area"
  />

  <circle cx="0" cy="0" r={radius} class="opaque selection" />

  {@render studTerminal({ x: radius, y: 0, size: 4, pinId: 'B+', dir: 'right' })}
  <circle cx={-radius} cy="0" r="1" class="opaque" data-pin-id="FLD" data-pin-dir="left" />
  {#if hasGround}
    <circle cx="0" cy={radius} r="1" class="opaque" data-pin-id="GND" data-pin-dir="down" />
  {/if}
</g>

<UprightText
  class="biglabel"
  x0={0}
  y0={-3}
  x90={-3}
  y90={0}
  x180={0}
  y180={3}
  x270={3}
  y270={0}
  text-anchor="middle"
  dominant-baseline="central"
>
  ALT
</UprightText>
<!-- Sine wave under "ALT": one copy per rotation, to stay level with it. -->
{#each [0, 90, 180, 270] as rotation (rotation)}
  <path
    d="M-7,8 c2.5,-4 4.5,-4 7,0 s4.5,4 7,0"
    class="rot{rotation}"
    transform="rotate({(360 - rotation) % 360})"
  />
{/each}

<UprightText
  class="pin"
  x0={side * 26}
  x180={side * 26}
  y0={-6}
  y180={-6}
  text-anchor={swapped('start')}
>
  B+
</UprightText>
<UprightText
  class="pin"
  x0={side * -22}
  x180={side * -22}
  y0={-4}
  y180={-4}
  text-anchor={swapped('end')}
>
  FLD
</UprightText>
{#if hasGround}
  <UprightText
    class="pin"
    x0={side * 3}
    x180={side * 3}
    y0={radius + 5}
    y180={radius + 5}
    text-anchor={swapped('start')}
    dominant-baseline="central"
  >
    GND
  </UprightText>
{/if}

{#each lines as line (line.kind)}
  <UprightText
    class={line.kind}
    x0={0}
    y0={line.y0}
    x90={line.x90}
    y90={line.y90}
    x180={0}
    y180={line.y180}
    x270={line.x270}
    y270={line.y270}
    text-anchor="middle"
  >
    {line.text}
  </UprightText>
{/each}
