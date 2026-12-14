<!-- harnessery-symbol: source=github:harnessery/catalog commit=a2f6ae3f499a711d15d218af3c5d807d45f617f6 name=Contactor hash=f03b6d72 -->
<script lang="ts">
  import { UprightText } from '@harnessery/sdk';
  import type { SymbolDevice } from '@harnessery/sdk';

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

{#snippet relayGroup()}
  <path d="M-22,-8 h13.5 l14.4,-4.5 M8.5,-8 h13.5" />
  <circle cx="-8.5" cy="-8" r="1" class="opaque" />
  <circle cx="8.5" cy="-8" r="1" class="opaque" />
  <path d="M0,0 v-10.25" stroke-dasharray="2 1" />
  <rect x="-8" y="0" width="16" height="12" class="opaque" />
  <path d="M-22,6 h14 M22,6 h-14" class="opaque" />
{/snippet}

<rect x="-22" y="-20" width="44" height="40" class="opaque selection" />
<!-- Footprint (hit target + geometry box): the body rect extended past the
     stud terminals (r=4 at x=±22). -->
<rect x={-26} y={-20} width={52} height={40} class="area" />
{@render relayGroup()}

{@render studTerminal({ x: -22, y: -8, size: 4, pinId: '1', dir: 'left' })}
<UprightText x0={-24} x180={-24} y0={-14} y180={0} class="pin" text-anchor="end">+A1</UprightText>

{@render studTerminal({ x: 22, y: -8, size: 4, pinId: '2', dir: 'right' })}
<UprightText x0={24} x180={24} y0={-14} y180={0} class="pin" text-anchor="start">
  A2&minus;
</UprightText>

<circle cx="-22" cy="6" r="1" class="opaque" data-pin-id="3" data-pin-dir="left" />
<UprightText x0={-24} x180={-24} y0={4} y180={10} text-anchor="end" class="pin">X1</UprightText>

<circle cx="22" cy="6" r="1" class="opaque" data-pin-id="4" data-pin-dir="right" />
<UprightText x0={24} x180={24} y0={4} y180={10} text-anchor="start" class="pin">X2</UprightText>

<!-- Label -->
{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-22.5} y180={22.5} text-anchor="middle">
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
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
