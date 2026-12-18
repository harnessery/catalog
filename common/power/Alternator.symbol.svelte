<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // B+ stud right, field left (toward a regulator beside it), case ground at
  // the bottom: a hide group, hidden when grounded through case and mount.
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

<!-- Footprint: the circle, padded past the B+ stud (r=4 at x=20). -->
<rect x={-radius - 1} y={-radius - 1} width={2 * radius + 6} height={2 * radius + 2} class="area" />

<circle cx="0" cy="0" r={radius} class="opaque selection" />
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

{@render studTerminal({ x: radius, y: 0, size: 4, pinId: 'B+', dir: 'right' })}
<UprightText class="pin" x0={26} x180={26} y0={-6} y180={-6} text-anchor="start">B+</UprightText>

<circle cx={-radius} cy="0" r="1" class="opaque" data-pin-id="FLD" data-pin-dir="left" />
<UprightText class="pin" x0={-22} x180={-22} y0={-4} y180={-4} text-anchor="end">FLD</UprightText>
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

<!-- Label on the side with no terminal. -->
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
