<!-- harnessery-symbol: source=github:harnessery/catalog commit=c3c85c89f3e120724cee82aa5f9b12f7c151a0ee name=Shunt hash=e1d5f759 -->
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

<!-- The shunt renders as a body rectangle with the current-path studs mounted
     on the left/right body edges (like Contactor / Alternator) and the sense
     terminals as pin circles at the top boundary (like Contactor's X1/X2). No
     leads: a wire attaches directly at a stud or a sense pin circle. -->

<!-- Footprint for selections: covers the whole symbol (body, studs, sense pins,
     label, part) with a margin so clicks land on the device even on the thin
     pin strokes. -->
<rect x="-18" y="-15" width="36" height="31" class="area" />

<!-- Body: the shunt bar -->
<rect x="-12" y="-5" width="24" height="10" class="opaque selection" />

<!-- Studs: current path in/out, mounted on the left/right body edges -->
{@render studTerminal({ x: -12, y: 0, size: 4, pinId: 'STUD1', dir: 'left' })}
{@render studTerminal({ x: 12, y: 0, size: 4, pinId: 'STUD2', dir: 'right' })}

<!-- Sense terminals: pin circles at the top boundary -->
<circle cx={-6} cy={-5} r="1" class="opaque" data-pin-id="SHUNT1" data-pin-dir="up" />
<circle cx={6} cy={-5} r="1" class="opaque" data-pin-id="SHUNT2" data-pin-dir="up" />

{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-8} y180={8} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={8}
    y180={-8}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
