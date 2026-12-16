<!-- harnessery-symbol: source=github:harnessery/catalog commit=09c72f2e01794454f7c6e4d2e949164e2301dca9 name=Fragment hash=c49a98a9 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  // A device fragment: a device drawn in full elsewhere, standing in here for
  // the pins that have a wire on this diagram. A dashed box with the device's
  // name once and one pin per pin given, on one edge, in order. It draws for
  // any device type: the pins it is given change with the diagram's wires.
  let {
    device,
    mirror = false,
    pinOrder,
    pinReferences,
  }: {
    device: SymbolDevice;
    mirror?: boolean;
    // The fragment's pin order; pins not given are not drawn.
    pinOrder?: string[];
    // Where each pin is drawn ("9·B3"), by pin; a pin without one is drawn
    // nowhere else. The same for every pin: one chip after the name;
    // otherwise a chip beside each pin that has one.
    pinReferences?: Record<string, string>;
  } = $props();

  const pitch = 10;
  const minWidth = 20;
  // Pin numbers sit this far inside the edge their pins are on.
  const numberInset = 2.5;
  // The pin numbers' font size (`pin`).
  const numberFontSize = 5;
  // Text centers sit this far past the box: half a 6px line and a gap.
  const textGap = 5;
  // The part goes past the label when the label is beside the box.
  const partGap = 12;
  // A reference chip, sized as a portal pill's reference segment: 4.5px bold
  // monospace (`reference`), 2.5px padding each side, 10px minimum length;
  // 6px high, rounded.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  const chipHeight = 6;
  // Between a chip and the text before it; between a pin's chip and the far edge.
  const chipGap = 2;
  const chipInset = 2.5;
  // The label's font size (`label`).
  const labelFontSize = 6;

  /** The pins given, in order: the listed ones first, then the rest as given. */
  const orderedPins = $derived.by(() => {
    const listed = (pinOrder ?? []).filter((pinId) => Object.hasOwn(device.pins, pinId));
    const rest = Object.keys(device.pins).filter((pinId) => !listed.includes(pinId));
    return [...listed, ...rest];
  });

  /** The reference every pin shares, drawn once after the name; undefined when they differ. */
  const sharedReference = $derived.by(() => {
    const first = pinReferences?.[orderedPins[0]];
    return first !== undefined && orderedPins.every((pinId) => pinReferences?.[pinId] === first)
      ? first
      : undefined;
  });
  /** Each pin's own chip, when the pins do not share one. */
  const pinChips = $derived(
    sharedReference === undefined
      ? orderedPins.flatMap((pinId, index) => {
          const reference = pinReferences?.[pinId];
          return reference ? [{ pinId, index, reference }] : [];
        })
      : [],
  );

  const chipLength = (reference: string) =>
    Math.max(
      minReferenceLength,
      Math.ceil(textWidth(reference, referenceFontSize, { weight: 'bold', mono: true })) +
        referencePadding * 2,
    );

  const numberWidth = $derived(
    Math.max(0, ...orderedPins.map((pinId) => textWidth(pinId, numberFontSize))),
  );
  // The pins' chips share one column, as wide as the longest.
  const chipColumn = $derived(Math.max(0, ...pinChips.map((chip) => chipLength(chip.reference))));
  // An even width keeps the pins on whole coordinates.
  const width = $derived(
    Math.max(
      minWidth,
      2 *
        Math.ceil(
          (pinChips.length > 0
            ? numberInset + numberWidth + chipGap + chipColumn + chipInset
            : numberWidth + 2 * numberInset + 6) / 2,
        ),
    ),
  );
  const height = $derived(Math.max(1, orderedPins.length) * pitch);
  const halfW = $derived(width / 2);
  const halfH = $derived(height / 2);

  // Pins are on the right edge, or the left one when mirrored; wires leave
  // that way.
  const side = $derived(mirror ? -1 : 1);
  const pinDirection = $derived(mirror ? 'left' : 'right');
  const numberAnchor = $derived<'start' | 'end'>(mirror ? 'start' : 'end');
  // A pin's chip: centered in the column, inside the pin number.
  const pinChipX = $derived((halfW - numberInset - numberWidth - chipGap - chipColumn / 2) * side);

  function pinY(index: number): number {
    return -halfH + pitch / 2 + index * pitch;
  }

  // The name's line: the name, then the shared chip, centered where the name
  // alone would be and read level in every rotation. Per rotation: the line's
  // center in the symbol's coordinates, and the way the line reads there.
  const lines = $derived([
    { rotation: 0, x: 0, y: -halfH - textGap, dx: 1, dy: 0 },
    { rotation: 90, x: -(halfW + textGap) * side, y: 0, dx: 0, dy: -1 },
    { rotation: 180, x: 0, y: halfH + textGap, dx: -1, dy: 0 },
    { rotation: 270, x: -(halfW + textGap) * side, y: 0, dx: 0, dy: 1 },
  ]);
  const sharedChip = $derived(sharedReference ? chipLength(sharedReference) : 0);
  const nameWidth = $derived(device.label ? textWidth(device.label, labelFontSize) : 0);
  const lineWidth = $derived(device.label ? nameWidth + chipGap + sharedChip : sharedChip);
  // Along the line, from its center: where the name ends and the chip's center.
  const nameEnd = $derived(lineWidth / 2 - sharedChip - chipGap);
  const chipCenter = $derived(lineWidth / 2 - sharedChip / 2);
  function along(rotation: number, offset: number): { x: number; y: number } {
    const line = lines.find((candidate) => candidate.rotation === rotation)!;
    return { x: line.x + line.dx * offset, y: line.y + line.dy * offset };
  }
  // The name is end-anchored against the chip, so a misjudged width only
  // shifts it, never over the chip. The half-turned copy keeps the anchor's
  // place in the symbol's coordinates, which is the line's left end on screen.
  const name0 = $derived(along(0, nameEnd));
  const name90 = $derived(along(90, nameEnd));
  const name180 = $derived(along(180, -lineWidth / 2));
  const name270 = $derived(along(270, nameEnd));
</script>

<!-- The outline: dashed, the convention for a device drawn in full elsewhere. -->
<rect
  x={-halfW}
  y={-halfH}
  {width}
  {height}
  rx={2}
  class="opaque selection"
  stroke-dasharray="3 2"
/>

<!-- Footprint (hit target + geometry box): the outline and the pin dots on it. -->
<rect x={-halfW - 2} y={-halfH - 2} width={width + 4} height={height + 4} class="area" />

{#each orderedPins as pinId, index (pinId)}
  {@const y = pinY(index)}
  <circle
    cx={halfW * side}
    cy={y}
    r={1}
    class="opaque"
    data-pin-id={pinId}
    data-pin-dir={pinDirection}
  />
  <UprightText
    class="pin"
    x0={(halfW - numberInset) * side}
    x180={(halfW - numberInset) * side}
    y0={y}
    y180={y}
    text-anchor={numberAnchor}
    dominant-baseline="central"
  >
    {pinId}
  </UprightText>
{/each}

<!-- Each pin's reference in a tinted chip inside its number, when the pins
     differ. The chip turns with the box; its text reads level, or bottom to
     top when the box stands on end. `data-portal-reference` marks what a
     press follows in View. -->
{#each pinChips as chip (chip.pinId)}
  {@const length = chipLength(chip.reference)}
  {#each [{ classes: 'rot0 rot270', turn: '' }, { classes: 'rot90 rot180', turn: ' rotate(180)' }] as copy (copy.classes)}
    <g
      class={copy.classes}
      transform="translate({pinChipX}, {pinY(chip.index)}){copy.turn}"
      data-portal-reference={chip.reference}
    >
      <rect
        x={-length / 2}
        y={-chipHeight / 2}
        width={length}
        height={chipHeight}
        rx={1.5}
        class="tint borderless"
        data-connected-pin-id={chip.pinId}
      />
      <text class="reference" x={0} y={0} text-anchor="middle" dominant-baseline="central">
        {chip.reference}
      </text>
    </g>
  {/each}
{/each}

<!-- The device's name, once: above the box, or beside it on the side away
     from the pins when the box stands on end, so it always reads level. -->
{#if device.label && sharedReference}
  <UprightText
    class="label"
    x0={name0.x}
    y0={name0.y}
    x90={name90.x}
    y90={name90.y}
    x180={name180.x}
    y180={name180.y}
    x270={name270.x}
    y270={name270.y}
    text-anchor="end"
    dominant-baseline="central"
  >
    {device.label}
  </UprightText>
{:else if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={-halfH - textGap}
    x90={-(halfW + textGap) * side}
    y90={0}
    x180={0}
    y180={halfH + textGap}
    x270={-(halfW + textGap) * side}
    y270={0}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {device.label}
  </UprightText>
{/if}
<!-- The reference every pin shares: one chip after the name, level, like the
     name outside the footprint. -->
{#if sharedReference}
  {#each lines as line (line.rotation)}
    {@const center = along(line.rotation, chipCenter)}
    <g
      class="rot{line.rotation}"
      transform="translate({center.x}, {center.y}){line.rotation
        ? ` rotate(${360 - line.rotation})`
        : ''}"
      data-portal-reference={sharedReference}
    >
      <rect
        x={-sharedChip / 2}
        y={-chipHeight / 2}
        width={sharedChip}
        height={chipHeight}
        rx={1.5}
        class="tint borderless"
      />
      <text class="reference" x={0} y={0} text-anchor="middle" dominant-baseline="central">
        {sharedReference}
      </text>
    </g>
  {/each}
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    y0={halfH + textGap}
    x90={-(halfW + partGap) * side}
    y90={0}
    x180={0}
    y180={-halfH - textGap}
    x270={-(halfW + partGap) * side}
    y270={0}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {device.part}
  </UprightText>
{/if}
