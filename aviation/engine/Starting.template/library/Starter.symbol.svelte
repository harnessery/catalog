<!-- harnessery-symbol: source=github:harnessery/catalog commit=fdb2ced267920d658abb2bbe0cd19332278f40f2 name=Starter hash=da1a1a98 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // The motor: a circle with "M". Its stud is on the left edge, toward the
  // starter contactor; the case ground, a hide group, is at the bottom.
  const radius = 20;
  const hasGround = $derived(Object.hasOwn(device.pins, 'GND'));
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

<!-- Footprint (hit target + geometry box): the circle, padded past the stud
     (r=4 at x=-20). -->
<rect x={-radius - 5} y={-radius - 1} width={2 * radius + 6} height={2 * radius + 2} class="area" />

<circle cx="0" cy="0" r={radius} class="opaque selection" />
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

{@render studTerminal({ x: -radius, y: 0, size: 4, pinId: 'STUD', dir: 'left' })}

{#if hasGround}
  <circle cx="0" cy={radius} r="1" class="opaque" data-pin-id="GND" data-pin-dir="down" />
  <UprightText
    class="pin"
    x0={3}
    x180={3}
    y0={radius + 5}
    y180={radius + 5}
    text-anchor="start"
    dominant-baseline="central"
  >
    GND
  </UprightText>
{/if}

<!-- The label on the side with no terminal: above the circle, below it when
     upside down; beside it, along the circle, when it lies. -->
{#if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={-radius - 3}
    x180={0}
    y180={-radius - 7}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    y0={-radius - 10}
    x180={0}
    y180={-radius - 14}
    text-anchor="middle"
  >
    {device.part}
  </UprightText>
{/if}
