<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=Contactor hash=18704011 -->
<script lang="ts">
  import { UprightText, textWidth } from '@harnessery/sdk';
  import type { SymbolDevice } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // Mirrored, the drawing flips left to right; text is placed at the flipped
  // x with the opposite anchor, never flipped itself.
  const side = $derived(mirror ? -1 : 1);
  const swapped = (anchor: 'start' | 'end') =>
    mirror ? (anchor === 'start' ? 'end' : 'start') : anchor;

  // Standing on end, the terminals face up and down: the label sits left of
  // the body and the part right of it, centred on it.
  const across = 23;
  const labelHalf = $derived(textWidth(device.label ?? '', 6) / 2);
  const partHalf = $derived(textWidth(device.part ?? '', 6) / 2);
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

{#snippet relayGroup()}
  <path d="M-20,-10 h11.5 l14.4,-4.5 M8.5,-10 h11.5" />
  <circle cx="-8.5" cy="-10" r="1" class="opaque" />
  <circle cx="8.5" cy="-10" r="1" class="opaque" />
  <path d="M0,4 v-16.25" stroke-dasharray="2 1" />
  <rect x="-8" y="4" width="16" height="12" class="opaque" />
  <path d="M-20,10 h12 M20,10 h-12" class="opaque" />
{/snippet}

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <rect x="-20" y="-20" width="40" height="40" class="opaque selection" />
  <!-- Footprint: the body, extended past the studs (r=4 at x=±20). -->
  <rect x={-24} y={-20} width={48} height={40} class="area" />
  {@render relayGroup()}

  {@render studTerminal({ x: -20, y: -10, size: 4, pinId: '1', dir: 'left' })}
  {@render studTerminal({ x: 20, y: -10, size: 4, pinId: '2', dir: 'right' })}
  <circle cx="-20" cy="10" r="1" class="opaque" data-pin-id="3" data-pin-dir="left" />
  <circle cx="20" cy="10" r="1" class="opaque" data-pin-id="4" data-pin-dir="right" />
</g>

<UprightText
  x0={side * -22}
  x180={side * -22}
  y0={-16}
  y180={-2}
  class="pin"
  text-anchor={swapped('end')}
>
  +A1
</UprightText>
<UprightText
  x0={side * 22}
  x180={side * 22}
  y0={-16}
  y180={-2}
  class="pin"
  text-anchor={swapped('start')}
>
  A2&minus;
</UprightText>
<UprightText
  x0={side * -22}
  x180={side * -22}
  y0={8}
  y180={14}
  text-anchor={swapped('end')}
  class="pin"
>
  X1
</UprightText>
<UprightText
  x0={side * 22}
  x180={side * 22}
  y0={8}
  y180={14}
  text-anchor={swapped('start')}
  class="pin"
>
  X2
</UprightText>

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    x180={0}
    y0={-22.5}
    y180={22.5}
    x90={2}
    y90={across + labelHalf}
    x270={-2}
    y270={-across - labelHalf}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={22.5}
    y180={-22.5}
    x90={-2}
    y90={-across - partHalf}
    x270={2}
    y270={across + partHalf}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
