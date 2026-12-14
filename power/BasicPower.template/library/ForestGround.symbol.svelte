<!-- harnessery-symbol: source=github:harnessery/catalog commit=a2f6ae3f499a711d15d218af3c5d807d45f617f6 name=ForestGround hash=661a3af8 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let {
    device,
  }: {
    device: SymbolDevice;
  } = $props();

  const w = $derived(Number(device.attributes.columns ?? 1));
  const h = $derived(Number(device.attributes.rows ?? 1));
  const stud = $derived(device.attributes.stud === true);
  const pitch = 10;
  const totalW = $derived((w - 1) * pitch);
  const totalH = $derived((h - 1) * pitch);
  const pad = 4;
  const studX = $derived(-totalW / 2 - 12);
  const leftPad = $derived(stud ? pad + 16 : pad);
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

<rect
  x={-totalW / 2 - leftPad}
  y={-totalH / 2 - 4}
  width={totalW + leftPad + pad}
  height={totalH + 4 * 2}
  class="opaque selection"
/>

<!-- Footprint (hit target + geometry box): same box as the body — it already
     bounds the pin grid and the optional stud terminal. -->
<rect
  x={-totalW / 2 - leftPad}
  y={-totalH / 2 - 4}
  width={totalW + leftPad + pad}
  height={totalH + 4 * 2}
  class="area"
/>

{#if stud}
  {@render studTerminal({ x: studX, y: 0, size: 6, pinId: w * h + 1, dir: 'left' })}
{/if}

{#each { length: h }, row (row)}
  {#each { length: w }, col (col)}
    <!-- Pins number down each column first (column-major): pin = col * rows + row + 1. -->
    {@const pin = col * h + row + 1}
    <circle cx={-totalW / 2 + col * pitch} cy={totalH / 2 - row * pitch} r="1" data-pin-id={pin} />
  {/each}
{/each}

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    x180={0}
    y0={-totalH / 2 - pad - 3}
    y180={totalH / 2 + pad + 3}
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
    y0={totalH / 2 + pad + 3}
    y180={-totalH / 2 - pad - 3}
    dominant-baseline="hanging"
    text-anchor="middle"
  >
    {device.part}
  </UprightText>
{/if}
