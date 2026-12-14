<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // The machine: a circle with "ALT" and a sine wave. B+ is a stud on the
  // right edge; the field and the case ground leave downward on short leads,
  // their pins on the 10-unit grid below the circle.
  const radius = 20;
  const leadX = 10;
  const leadTop = Math.sqrt(radius * radius - leadX * leadX);
  const pinY = 30;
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
     stud (r=4 at x=20) and down to the two lead pins. -->
<rect
  x={-radius - 1}
  y={-radius - 1}
  width={2 * radius + 6}
  height={radius + pinY + 2}
  class="area"
/>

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

<!-- Field (right lead) and case ground (left lead): short black leads at the
     wire's gauge, the pin at the end where the wire's own color starts. -->
<line
  x1={leadX}
  y1={leadTop}
  x2={leadX}
  y2={pinY}
  class="selection wire-thickness"
  data-connected-pin-id="FLD"
/>
<circle cx={leadX} cy={pinY} r="1" class="transparent" data-pin-id="FLD" data-pin-dir="down" />
<UprightText
  class="pin"
  x0={leadX + 2}
  x180={leadX + 2}
  y0={pinY - 4}
  y180={pinY - 4}
  text-anchor="start"
  dominant-baseline="central"
>
  FLD
</UprightText>
<line
  x1={-leadX}
  y1={leadTop}
  x2={-leadX}
  y2={pinY}
  class="selection wire-thickness"
  data-connected-pin-id="GND"
/>
<circle cx={-leadX} cy={pinY} r="1" class="transparent" data-pin-id="GND" data-pin-dir="down" />
<UprightText
  class="pin"
  x0={-leadX - 2}
  x180={-leadX - 2}
  y0={pinY - 4}
  y180={pinY - 4}
  text-anchor="end"
  dominant-baseline="central"
>
  GND
</UprightText>

<!-- The label on the side away from the leads, level at every rotation:
     above the circle, below it when upside down (the leads then point up),
     and above it when it lies on either side. -->
{#if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={-radius - 3}
    x90={-radius - 3}
    y90={0}
    x180={0}
    y180={-radius - 7}
    x270={-radius - 7}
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
    y0={-radius - 10}
    x90={-radius - 10}
    y90={0}
    x180={0}
    y180={-radius - 14}
    x270={-radius - 14}
    y270={0}
    text-anchor="middle"
  >
    {device.part}
  </UprightText>
{/if}
