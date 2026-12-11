<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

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

<!-- Label -->
{#if device.label}
  <UprightText
    class="label"
    x0={0}
    x180={0}
    y0={-length / 2 - 10}
    y180={length / 2 + 10}
    text-anchor="middle"
    dominant-baseline="text-bottom"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={length / 2 + 10}
    y180={-length / 2 - 10}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
