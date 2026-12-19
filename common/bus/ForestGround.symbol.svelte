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
  const studX = $derived(-totalW / 2 - 12);
  const leftPad = $derived(stud ? pad + 16 : pad);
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
  const middleX = $derived((side * (pad - leftPad)) / 2);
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
    {@render studTerminal({ x: studX, y: 0, size: 6, pinId: w * h + 1, dir: 'left' })}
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

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={labelY}
    x90={middleX + labelScreenY}
    y90={edge + 3 + labelWidth / 2}
    x180={0}
    y180={labelY180}
    x270={middleX - labelScreenY}
    y270={edge + 3 + labelWidth / 2}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    y0={partY}
    x90={middleX + partScreenY}
    y90={edge + 3 + partWidth / 2}
    x180={0}
    y180={partY180}
    x270={middleX - partScreenY}
    y270={edge + 3 + partWidth / 2}
    dominant-baseline="hanging"
    text-anchor="middle"
  >
    {device.part}
  </UprightText>
{/if}
