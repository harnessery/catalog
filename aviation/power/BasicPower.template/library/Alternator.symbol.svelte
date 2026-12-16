<!-- harnessery-symbol: source=github:harnessery/catalog commit=c3c85c89f3e120724cee82aa5f9b12f7c151a0ee name=Alternator hash=ab2efe83 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // The machine: a circle with "ALT" and a sine wave. B+ is a stud on the
  // right edge, the field terminal on the left edge (toward a regulator
  // beside it) and the case ground at the bottom. The ground is a hide
  // group: hidden, the alternator grounds through its case and mount, and
  // its terminal is not drawn.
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

<!-- Footprint (hit target + geometry box): the circle, padded past the B+
     stud (r=4 at x=20). -->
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
<!-- The sine wave under "ALT", kept level with it: one copy per rotation,
     each turned back. -->
{#each [0, 90, 180, 270] as rotation (rotation)}
  <path
    d="M-7,8 c2.5,-4 4.5,-4 7,0 s4.5,4 7,0"
    class="rot{rotation}"
    transform="rotate({(360 - rotation) % 360})"
  />
{/each}

<!-- B+ output stud (right) -->
{@render studTerminal({ x: radius, y: 0, size: 4, pinId: 'B+', dir: 'right' })}
<UprightText class="pin" x0={26} x180={26} y0={-6} y180={-6} text-anchor="start">B+</UprightText>

<!-- Field terminal (left) and case ground (bottom, when given), on the
     circle's edge. -->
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

<!-- The label on the side that has no terminal: above the circle, below it
     when upside down; beside it, along the circle, when it lies. -->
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
