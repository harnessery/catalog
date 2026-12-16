<!-- harnessery-symbol: source=github:harnessery/catalog commit=49767fb82994a2c3c6f418bdd4cb8139213d2154 name=FuseBlock hash=17a389e5 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  const positions = $derived(Number(device.attributes.positions ?? 0));
  // Dual input: a second input stud (STUD2).
  const hasStud2 = $derived(device.attributes.dual === true);
  // A split bus draws two bars; single input and common bus draw one.
  // Dual input only: 0 = common bus, N > 0 = split after position N.
  const split = $derived(hasStud2 ? Number(device.attributes.split ?? 0) : 0);

  type Section = {
    first: number;
    count: number;
    visible: boolean;
    top: number;
    length: number;
    rows: number;
  };

  /**
   * Stacked fuse sections, top to bottom. A split bus has one per side, each
   * collapsing on its own; otherwise a single section. A section is collapsed
   * when its fuse pins are not given (hide groups `fuses1` / `fuses2` /
   * `fuses`), and then draws skeleton rows.
   */
  const sections = $derived.by(() => {
    const groups =
      split > 0
        ? [
            { first: 1, count: split },
            { first: split + 1, count: positions - split },
          ]
        : [{ first: 1, count: positions }];
    const collapsedRows = split > 0 ? 1 : 2;
    let top = 0;
    const placed = groups.map(({ first, count }): Section => {
      const visible = Object.hasOwn(device.pins, String(first));
      const rows = visible ? Math.ceil(count / 2) : collapsedRows;
      const section = { first, count, visible, top, length: rows * 20, rows };
      top += section.length;
      return section;
    });
    return placed.map((section) => ({ ...section, top: section.top - top / 2 }));
  });
  const length = $derived(sections.reduce((sum, section) => sum + section.length, 0));

  // The label and part sit beside the ends, never beyond them on the bus's
  // axis: a wire reaches a stud on that axis, or by a 45 degree diagonal of
  // up to 14 units from either side and then straight on or square to the
  // bus, and none of these touches the text. The label is at the upper left
  // of the end that is on top as drawn (STUD1's end, or STUD2's when the bus
  // is upside down), the part at the lower left of the other end: its near
  // edge `textInset` left of the axis, its near side `textGap` past the
  // stud's centre.
  const textInset = 18;
  const textGap = 16;
  const labelWidth = $derived(device.label ? textWidth(device.label, 6) : 0);
  const partWidth = $derived(device.part ? textWidth(device.part, 6) : 0);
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

{#snippet fuse(position: number, y: number, side: 'left' | 'right')}
  {@const sign = side === 'left' ? -1 : 1}
  {@const anchor = side === 'left' ? 'end' : 'start'}
  {@const pin = device.pins[position]}
  {@const signal = pin?.signal}
  {@const rating = pin?.attributes.rating}
  {#if rating}
    <g>
      <title>{signal}</title>

      <g class="fuse">
        <path d={`M${side === 'left' ? -25 : 5},${y} c10,-8 10,8 20,0`} />
        <circle cx={sign * 5} cy={y} class="opaque" r="1" />
        <circle
          cx={sign * 25}
          cy={y}
          class="opaque"
          r="1"
          data-pin-id={position}
          data-pin-dir={side}
        />
        <UprightText
          class="caption"
          x0={sign * 10}
          x180={sign * 10}
          y0={y - 3}
          y180={y + 3}
          text-anchor={anchor}
        >
          {rating}
        </UprightText>
        {#if signal}
          <UprightText
            class="caption"
            x0={sign * 10}
            x180={sign * 10}
            y0={y - 10}
            y180={y + 10}
            text-anchor={anchor}
          >
            {signal}
          </UprightText>
        {/if}
      </g>
      <UprightText
        class="pin"
        x0={sign * 27}
        x180={sign * 27}
        y0={y - 3}
        y180={y + 3}
        text-anchor={anchor}
        dominant-baseline="central"
      >
        {position}
      </UprightText>
    </g>
  {/if}
{/snippet}

{#snippet skeleton(y: number)}
  <g class="fuse">
    <path d={`M-25,${y} c10,-8 10,8 20,0`} />
    <circle cx={-5} cy={y} class="opaque" r="1" />
    <circle cx={-25} cy={y} class="opaque" r="1" />
  </g>
  <g class="fuse">
    <path d={`M5,${y} c10,-8 10,8 20,0`} />
    <circle cx={25} cy={y} class="opaque" r="1" />
    <circle cx={5} cy={y} class="opaque" r="1" />
  </g>
{/snippet}

<!-- Footprint for selections -->
<rect x={-25} y={-length / 2 - 10} width={50} height={length + 20} class="area" />

<!-- Bus bars -->
{#if split > 0}
  {@const upper = sections[0]}
  {@const lower = sections[1]}
  <path
    d={`M-4,${upper.top} v${upper.length - 2.5} h8 v${-upper.length + 2.5} a4,4 0,0,0 -8,0`}
    class="opaque hatch selection"
  />
  <path
    d={`M-4,${length / 2} v${-lower.length + 2.5} h8 v${lower.length - 2.5} a4,4 0,0,1 -8,0`}
    class="opaque hatch selection"
  />
{:else if sections[0].visible}
  <path
    d={`M-4,${-length / 2} v${length} a4,4 0,0,0 8,0 v${-length} a4,4 0,0,0 -8,0`}
    class="opaque hatch selection"
  />
{:else}
  <path
    d="M-4,{-length / 2} v{length / 2 - 2} c4,2 4,-2 8,0 v{-length / 2 + 2} a4,4 0,0,0 -8,0"
    class="opaque hatch selection"
  />
  <path
    d="M-4,{length / 2} a4,4 0,0,0 8,0 v{-length / 2 + 2} c-4,-2 -4,2 -8,0 v{length / 2 - 2}"
    class="opaque hatch selection"
  />
{/if}
{@render studTerminal({ x: 0, y: -length / 2, size: 6, pinId: 'STUD1', dir: 'up' })}
{#if hasStud2}
  {@render studTerminal({ x: 0, y: length / 2, size: 6, pinId: 'STUD2', dir: 'down' })}
{/if}

<!-- Fuses, two per row; each section starts a new row -->
{#each sections as section (section.first)}
  {#each { length: section.rows }, row (row)}
    {@const y = section.top + 10 + row * 20}
    {#if section.visible}
      {@const left = section.first + row * 2}
      {@render fuse(left, y, 'left')}
      {#if left + 1 < section.first + section.count}
        {@render fuse(left + 1, y, 'right')}
      {/if}
    {:else}
      {@render skeleton(y)}
    {/if}
  {/each}
{/each}

<!-- Label: upper left of the top end; upside down, the same place on the
     screen (the 180 copy is start-anchored, so it starts its width further
     left). Standing on end, it runs along the bus past the stud, off the
     axis. -->
{#if device.label}
  <UprightText
    class="label"
    x0={-textInset}
    y0={-length / 2 - textGap}
    x180={textInset + labelWidth}
    y180={length / 2 + textGap}
    text-anchor="end"
  >
    {device.label}
  </UprightText>
{/if}
<!-- Part: lower left of the bottom end, likewise. -->
{#if device.part}
  <UprightText
    class="part"
    x0={-textInset}
    y0={length / 2 + textGap}
    x180={textInset + partWidth}
    y180={-length / 2 - textGap}
    text-anchor="end"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
