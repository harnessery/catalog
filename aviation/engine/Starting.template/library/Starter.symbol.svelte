<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=Starter hash=fbf62eb8 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // Stud on the left (the right, mirrored), toward the starter contactor; the
  // case ground (a hide group) at the bottom. Text is placed at the flipped x,
  // not flipped itself.
  const side = $derived(mirror ? -1 : 1);
  const radius = 20;
  const hasGround = $derived(Object.hasOwn(device.pins, 'GND'));
  const groundWidth = textWidth('GND', 5);

  // Label and part above the circle, or below it when the stud's wire leaves up.
  const above = { label: -radius - 3, part: -radius - 10 };
  const below = { label: radius + 7, part: radius + 14 };
  // At 90° the stud's wire leaves up (down, mirrored); at 270° the other way.
  const at90 = $derived(mirror ? above : below);
  const at270 = $derived(mirror ? below : above);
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
  <!-- Footprint: the circle, padded past the stud (r=4 at x=-20). -->
  <rect
    x={-radius - 5}
    y={-radius - 1}
    width={2 * radius + 6}
    height={2 * radius + 2}
    class="area"
  />

  <circle cx="0" cy="0" r={radius} class="opaque selection" />

  {@render studTerminal({ x: -radius, y: 0, size: 4, pinId: 'STUD', dir: 'left' })}

  {#if hasGround}
    <circle cx="0" cy={radius} r="1" class="opaque" data-pin-id="GND" data-pin-dir="down" />
  {/if}
</g>

<UprightText
  class="biglabel"
  x0={0}
  y0={0}
  x90={0}
  y90={0}
  x180={0}
  y180={0}
  x270={0}
  y270={0}
  text-anchor="middle"
  dominant-baseline="central"
>
  M
</UprightText>

<!-- "GND" beside its wire; above it when the wire leaves sideways. -->
{#if hasGround}
  <UprightText
    class="pin"
    x0={side * 3}
    y0={radius + 5}
    x90={-3.5}
    y90={radius + 2 + (mirror ? 0 : groundWidth)}
    x180={side * 3}
    y180={radius + 5}
    x270={3.5}
    y270={radius + 2 + (mirror ? groundWidth : 0)}
    text-anchor={mirror ? 'end' : 'start'}
    dominant-baseline="central"
  >
    GND
  </UprightText>
{/if}

<!-- Label on the side with no terminal. -->
{#if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={above.label}
    x90={at90.label}
    y90={0}
    x180={0}
    y180={-radius - 7}
    x270={-at270.label}
    y270={0}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    y0={above.part}
    x90={at90.part}
    y90={0}
    x180={0}
    y180={-radius - 14}
    x270={-at270.part}
    y270={0}
    text-anchor="middle"
  >
    {device.part}
  </UprightText>
{/if}
