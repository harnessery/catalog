<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  const positions = $derived(Number(device.attributes.positions ?? 0));
  const hasStud2 = $derived(device.attributes.dual === true);
  // Dual input only: 0 = common bus, N > 0 = two bars, split after position N.
  const split = $derived(hasStud2 ? Number(device.attributes.split ?? 0) : 0);

  type Section = {
    first: number;
    count: number;
    visible: boolean;
    top: number;
    length: number;
    rows: number;
  };

  // Fuse sections top to bottom, one per side of a split. Each fuse is a pin
  // hidden on its own; a section with none of its fuse pins given draws skeleton rows.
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
      const visible = Array.from({ length: count }, (_, index) => String(first + index)).some(
        (position) => Object.hasOwn(device.pins, position),
      );
      const rows = visible ? Math.ceil(count / 2) : collapsedRows;
      const section = { first, count, visible, top, length: rows * 20, rows };
      top += section.length;
      return section;
    });
    return placed.map((section) => ({ ...section, top: section.top - top / 2 }));
  });
  const shownPin = (pinId: string) => (Object.hasOwn(device.pins, pinId) ? pinId : undefined);
  const length = $derived(sections.reduce((sum, section) => sum + section.length, 0));

  // Label and part sit beside the ends, never on the bus's axis, so no wire
  // reaching a stud (on the axis, or by a 45 degree diagonal of up to 6 units)
  // touches them: label upper left of the top end, part lower left of the other,
  // near edge `textInset` off the axis, `textGap` past the stud's center.
  const textInset = 18;
  const textGap = 8;
  const labelWidth = $derived(device.label ? textWidth(device.label, 6) : 0);
  const partWidth = $derived(device.part ? textWidth(device.part, 6) : 0);

  // Mirrored, the drawing flips left to right; text is placed at the flipped
  // x with the opposite anchor, never flipped itself.
  const side = $derived(mirror ? -1 : 1);
  const labelAnchor = $derived(mirror ? 'start' : 'end');

  // Each drawn fuse, its pin at (x * 25, y) once mirrored (x: -1 left, +1 right).
  const fuses = $derived(
    sections.flatMap((section) =>
      section.visible
        ? Array.from({ length: section.count }, (_, index) => ({
            position: section.first + index,
            y: section.top + 10 + Math.floor(index / 2) * 20,
            x: side * (index % 2 === 0 ? -1 : 1),
          })).filter(({ position }) => Object.hasOwn(device.pins, String(position)))
        : [],
    ),
  );

  // Lying down (90° and 270°) the fuses stand in columns 20 apart, wires
  // leaving above and below: rating and signal to the right of each fuse, the
  // rating nearer the bus, and the number left of the wire past the pin. Each
  // pose is worked out on screen (X, Y) and turned back to the symbol's axes.
  // When rating or signal is too wide for the room before the next fuse on its
  // side, both are drawn at that rotation as pin text along the fuse's wire
  // instead, on the side toward that room (`along90`, `along270`).
  type Pose = { x: number; y: number };
  const toLocal = (rotation: 90 | 270, screenX: number, screenY: number): Pose =>
    rotation === 90 ? { x: screenY, y: -screenX } : { x: -screenY, y: screenX };
  // The pin on screen lying down: its column across, `out` the way its wire leaves.
  const lyingColumn = (rotation: 90 | 270, y: number) => (rotation === 90 ? -y : y);
  const lyingOut = (rotation: 90 | 270, x: number) => ((rotation === 90 ? x : -x) > 0 ? 1 : -1);
  const fuseTexts = $derived(
    fuses.map(({ position, y, x }) => {
      const pin = device.pins[position];
      const rating = String(pin?.attributes.rating ?? '');
      const signal = pin?.signal ?? '';
      const anchor = x < 0 ? 'end' : 'start';
      const ratingWidth = textWidth(rating, 6);
      const signalWidth = textWidth(signal, 6);
      const numberWidth = textWidth(String(position), 5);
      const lying = (rotation: 90 | 270) => {
        const column = lyingColumn(rotation, y);
        const out = lyingOut(rotation, x);
        // The next fuse to the right whose wire leaves the same way.
        const next = Math.min(
          ...fuses
            .filter((other) => lyingOut(rotation, other.x) === out)
            .map((other) => lyingColumn(rotation, other.y))
            .filter((otherColumn) => otherColumn > column),
        );
        const fits = (width: number) => column + 3.5 + width <= next - 2.6;
        return {
          ratingFits: fits(ratingWidth),
          signalFits: fits(signalWidth),
          rating: toLocal(
            rotation,
            column + 3.5 + (anchor === 'end' ? ratingWidth : 0),
            out > 0 ? 15.5 : -11,
          ),
          signal: toLocal(
            rotation,
            column + 3.5 + (anchor === 'end' ? signalWidth : 0),
            out > 0 ? 23.5 : -19,
          ),
          number: toLocal(
            rotation,
            column - 1.5 - (anchor === 'start' ? numberWidth : 0),
            out * 28,
          ),
        };
      };
      const at90 = lying(90);
      const at270 = lying(270);
      const upright90 = at90.ratingFits && at90.signalFits;
      const upright270 = at270.ratingFits && at270.signalFits;
      return {
        position,
        y,
        x,
        anchor,
        rating,
        signal,
        at90,
        at270,
        // The rotations the upright captions show at, as the editor's rotation classes.
        uprightShown:
          upright90 && upright270
            ? undefined
            : ['rot0', upright90 ? 'rot90' : '', 'rot180', upright270 ? 'rot270' : '']
                .filter(Boolean)
                .join(' '),
        along90: !upright90,
        along270: !upright270,
      };
    }),
  );

  // Lying down, label and part sit left of the bus's end on screen, above and
  // below its axis, clear of the stud and of the first fuses' wires.
  const lyingRight = $derived(-length / 2 + 5);
  const labelLying = $derived(lyingRight - (labelAnchor === 'start' ? labelWidth : 0));
  const partLying = $derived(lyingRight - (labelAnchor === 'start' ? partWidth : 0));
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
    data-pin-dir={pinId === undefined ? undefined : dir}
  />
  <polygon
    points={`${sx},${sy - size} ${sx + hr},${sy - vr} ${sx + hr},${sy + vr} ${sx},${sy + size} ${sx - hr},${sy + vr} ${sx - hr},${sy - vr}`}
  />
  <circle cx={sx} cy={sy} r={size * 0.5} class="solid" />
{/snippet}

{#snippet fuse(position: number, y: number, side: 'left' | 'right')}
  {@const sign = side === 'left' ? -1 : 1}
  {@const pin = device.pins[position]}
  {#if pin}
    <g class="fuse">
      <title>{pin.signal}</title>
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

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <rect x={-25} y={-length / 2 - 10} width={50} height={length + 20} class="area" />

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
  <!-- A hidden stud is still drawn, without its pin: its wires end in portals. -->
  {@render studTerminal({ x: 0, y: -length / 2, size: 6, pinId: shownPin('STUD1'), dir: 'up' })}
  {#if hasStud2}
    {@render studTerminal({ x: 0, y: length / 2, size: 6, pinId: shownPin('STUD2'), dir: 'down' })}
  {/if}

  <!-- Two fuses per row; each section starts a new row. -->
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
</g>

{#each fuseTexts as fuse (fuse.position)}
  <g class={fuse.uprightShown}>
    <UprightText
      class="caption"
      x0={fuse.x * 10}
      y0={fuse.y - 3}
      x90={fuse.at90.rating.x}
      y90={fuse.at90.rating.y}
      x180={fuse.x * 10}
      y180={fuse.y + 3}
      x270={fuse.at270.rating.x}
      y270={fuse.at270.rating.y}
      text-anchor={fuse.anchor}
    >
      {fuse.rating}
    </UprightText>
    {#if fuse.signal}
      <UprightText
        class="caption"
        x0={fuse.x * 10}
        y0={fuse.y - 10}
        x90={fuse.at90.signal.x}
        y90={fuse.at90.signal.y}
        x180={fuse.x * 10}
        y180={fuse.y + 10}
        x270={fuse.at270.signal.x}
        y270={fuse.at270.signal.y}
        text-anchor={fuse.anchor}
      >
        {fuse.signal}
      </UprightText>
    {/if}
  </g>
  <!-- Along the wire, turning with the block: above the fuse (as drawn) at
       90°, below it at 270°, so it lies right of the fuse on screen. -->
  {#each [{ rotation: 'rot90', shown: fuse.along90, offset: -1 }, { rotation: 'rot270', shown: fuse.along270, offset: 1 }] as along (along.rotation)}
    {#if along.shown}
      <g class={along.rotation}>
        {#each [{ text: fuse.rating, distance: 3 }, { text: fuse.signal, distance: 10 }] as line (line.distance)}
          {#if line.text}
            <UprightText
              class="pin"
              x0={fuse.x * 10}
              y0={fuse.y + along.offset * line.distance + (along.offset > 0 ? 3.6 : 0)}
              x180={fuse.x * 10}
              y180={fuse.y + along.offset * line.distance + (along.offset > 0 ? 3.6 : 0)}
              text-anchor={fuse.anchor}
            >
              {line.text}
            </UprightText>
          {/if}
        {/each}
      </g>
    {/if}
  {/each}
  <UprightText
    class="pin"
    x0={fuse.x * 27}
    y0={fuse.y - 3}
    x90={fuse.at90.number.x}
    y90={fuse.at90.number.y}
    x180={fuse.x * 27}
    y180={fuse.y + 3}
    x270={fuse.at270.number.x}
    y270={fuse.at270.number.y}
    text-anchor={fuse.anchor}
    dominant-baseline="central"
  >
    {fuse.position}
  </UprightText>
{/each}

<!-- Upside down, the same place on screen: the 180 copy starts its width further left. -->
{#if device.label}
  <UprightText
    class="label"
    x0={side * -textInset}
    y0={-length / 2 - textGap}
    x90={-9}
    y90={-labelLying}
    x180={side * (textInset + labelWidth)}
    y180={length / 2 + textGap}
    x270={9}
    y270={labelLying}
    text-anchor={labelAnchor}
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={side * -textInset}
    y0={length / 2 + textGap}
    x90={9}
    y90={-partLying}
    x180={side * (textInset + partWidth)}
    y180={-length / 2 - textGap}
    x270={-9}
    y270={partLying}
    text-anchor={labelAnchor}
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
