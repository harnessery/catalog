<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();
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

<!-- Stator frame -->
<circle cx="0" cy="0" r="22" class="opaque selection" />

<!-- Footprint (hit target + geometry box): the stator circle's AABB, padded
     past the B+ stud on the right (r=4 at x=22) and the FLD pin on the left. -->
<rect x={-24} y={-24} width={50} height={48} class="area" />

<!-- ALT indicator (orientation-aware) -->
<UprightText
  x0={0}
  y0={0}
  x180={0}
  y180={0}
  class="biglabel"
  text-anchor="middle"
  dominant-baseline="central"
>
  ALT
</UprightText>

<!-- Pin 1: B+ output stud (right side) -->
{@render studTerminal({ x: 22, y: 0, size: 4, pinId: '1', dir: 'right' })}
<UprightText x0={24} x180={24} y0={-6} y180={6} class="pin" text-anchor="start">B+</UprightText>

<!-- Pin 2: FLD field terminal (left side) -->
<circle cx="-22" cy="0" r="1" class="opaque" data-pin-id="2" data-pin-dir="left" />
<UprightText x0={-24} x180={-24} y0={-6} y180={6} class="pin" text-anchor="end">FLD</UprightText>

<!-- Label -->
{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-24.5} y180={24.5} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={24.5}
    y180={-24.5}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
