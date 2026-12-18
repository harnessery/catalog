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

<!-- Current studs on the body's sides, sense pins on its top edge; no leads. -->

<!-- Footprint: the whole symbol and its labels, with a margin. -->
<rect x="-18" y="-15" width="36" height="31" class="area" />

<rect x="-12" y="-5" width="24" height="10" class="opaque selection" />

{@render studTerminal({ x: -12, y: 0, size: 4, pinId: 'STUD1', dir: 'left' })}
{@render studTerminal({ x: 12, y: 0, size: 4, pinId: 'STUD2', dir: 'right' })}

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
