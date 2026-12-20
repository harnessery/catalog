<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=ForestGround hash=5d573a62 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let {
    device,
    mirror = false,
  }: {
    device: SymbolDevice;
    mirror?: boolean;
  } = $props();

  const w = $derived(Number(device.attributes.columns ?? 1));
  const h = $derived(Number(device.attributes.rows ?? 1));
  const stud = $derived(device.attributes.stud === true);
  const pitch = 10;
  const totalW = $derived((w - 1) * pitch);
  const totalH = $derived((h - 1) * pitch);
  const pad = 4;
  // The block shifts 5 right for an even column count and 5 down for an even
  // row count, so every tab sits on the grid.
  const shiftX = $derived(w % 2 === 0 ? 5 : 0);
  const shiftY = $derived(h % 2 === 0 ? 5 : 0);
  // The stud on the grid line nearest 12 left of the first column, on the
  // middle row (the upper middle one of an even count), the body reaching at
  // least 8 past its centre.
  const studX = $derived(Math.round((-totalW / 2 + shiftX - 12) / 10) * 10 - shiftX);
  const leftPad = $derived(stud ? Math.max(pad + 16, -totalW / 2 - studX + 8) : pad);
  // Tabs face across a thin block, so wires leave square to the row: up for
  // one row (wires drop in from above), right for one column (the stud takes
  // the left). A larger block has no good side: no direction.
  const tabDir = $derived<'up' | 'right' | undefined>(
    h === 1 ? 'up' : w === 1 ? 'right' : undefined,
  );

  // Mirrored, the drawing flips left to right; text is placed at the flipped
  // x, never flipped itself.
  const side = $derived(mirror ? -1 : 1);

  // Label over part, a line apart: above and below the block, or both below it
  // for one row, whose wires drop in from above (both above it upside down).
  const edge = $derived(totalH / 2 + pad);
  const labelY = $derived(h === 1 ? edge + 7.5 : -edge - 3);
  const partY = $derived(edge + 3 + (h === 1 && device.label ? 6.5 : 0));
  const labelY180 = $derived(h === 1 ? edge + 3 + (device.part ? 6.5 : 0) : edge + 3);
  const partY180 = $derived(h === 1 ? edge + 7.5 : -edge - 3);

  // Lying down, beside the block where no wire leaves: left of it at 90°,
  // right of it at 270°, centred on the block's middle (`middleX`, local x).
  const middleX = $derived(side * ((pad - leftPad) / 2 + shiftX));
  const textX = $derived(side * shiftX);
  const labelWidth = $derived(device.label ? textWidth(device.label, 6) : 0);
  const partWidth = $derived(device.part ? textWidth(device.part, 6) : 0);
  const labelScreenY = $derived(device.part ? -1.5 : 2);
  const partScreenY = $derived(device.label ? 1.5 : -2);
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
  <g transform="translate({shiftX}, {shiftY})">
    <rect
      x={-totalW / 2 - leftPad}
      y={-totalH / 2 - 4}
      width={totalW + leftPad + pad}
      height={totalH + 4 * 2}
      class="opaque selection"
    />

    <!-- Footprint: the body's box, which bounds the pins and the stud. -->
    <rect
      x={-totalW / 2 - leftPad}
      y={-totalH / 2 - 4}
      width={totalW + leftPad + pad}
      height={totalH + 4 * 2}
      class="area"
    />

    {#if stud}
      {@render studTerminal({ x: studX, y: -shiftY, size: 6, pinId: w * h + 1, dir: 'left' })}
    {/if}

    {#each { length: h }, row (row)}
      {#each { length: w }, col (col)}
        {@const pin = col * h + row + 1}
        <circle
          cx={-totalW / 2 + col * pitch}
          cy={totalH / 2 - row * pitch}
          r="1"
          data-pin-id={pin}
          data-pin-dir={tabDir}
        />
      {/each}
    {/each}
  </g>
</g>

{#if device.label}
  <UprightText
    class="label"
    x0={textX}
    y0={labelY + shiftY}
    x90={middleX + labelScreenY}
    y90={shiftY + edge + 3 + labelWidth / 2}
    x180={textX}
    y180={labelY180 + shiftY}
    x270={middleX - labelScreenY}
    y270={shiftY + edge + 3 + labelWidth / 2}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={textX}
    y0={partY + shiftY}
    x90={middleX + partScreenY}
    y90={shiftY + edge + 3 + partWidth / 2}
    x180={textX}
    y180={partY180 + shiftY}
    x270={middleX - partScreenY}
    y270={shiftY + edge + 3 + partWidth / 2}
    dominant-baseline="hanging"
    text-anchor="middle"
  >
    {device.part}
  </UprightText>
{/if}
