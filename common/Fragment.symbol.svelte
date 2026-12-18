<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  // A device drawn in full elsewhere, standing in for the pins wired on this
  // diagram: a dashed box, the name once, the pins given on one edge in order.
  let {
    device,
    mirror = false,
    pinOrder,
    pinPads,
    pinReferences,
  }: {
    device: SymbolDevice;
    mirror?: boolean;
    pinOrder?: string[];
    // Empty slots (a pitch each) before a pin, by pin id.
    pinPads?: Record<string, number>;
    // Where each pin is drawn elsewhere ("9·B3"). Shared by every pin: one
    // chip after the name; otherwise a chip beside each pin that has one.
    pinReferences?: Record<string, string>;
  } = $props();

  const pitch = 10;
  const minWidth = 20;
  const numberInset = 2.5;
  const numberFontSize = 5; // `pin`
  // Text centers sit this far past the box: half a 6px line and a gap.
  const textGap = 5;
  // The part goes past the label when the label is beside the box.
  const partGap = 12;
  // A reference chip is sized as a portal pill's reference segment.
  const referenceFontSize = 4.5; // `reference`, bold monospace
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  const chipHeight = 6;
  // Between a chip and the text before it; between a pin's chip and the far edge.
  const chipGap = 2;
  const chipInset = 2.5;
  const labelFontSize = 6; // `label`

  // The listed pins first, then the rest as given.
  const orderedPins = $derived.by(() => {
    const listed = (pinOrder ?? []).filter((pinId) => Object.hasOwn(device.pins, pinId));
    const rest = Object.keys(device.pins).filter((pinId) => !listed.includes(pinId));
    return [...listed, ...rest];
  });

  // Each pin's slot (pins and the pads before them, a pitch each), and the count.
  const slots = $derived.by(() => {
    const at: number[] = [];
    let slot = 0;
    for (const pinId of orderedPins) {
      slot += pinPads?.[pinId] ?? 0;
      at.push(slot);
      slot += 1;
    }
    return { at, count: slot };
  });

  // The reference every pin shares; undefined when they differ.
  const sharedReference = $derived.by(() => {
    const first = pinReferences?.[orderedPins[0]];
    return first !== undefined && orderedPins.every((pinId) => pinReferences?.[pinId] === first)
      ? first
      : undefined;
  });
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
  const height = $derived(Math.max(1, slots.count) * pitch);
  const halfW = $derived(width / 2);
  const halfH = $derived(height / 2);

  // Pins on the right edge, or the left when mirrored.
  const side = $derived(mirror ? -1 : 1);
  const pinDirection = $derived(mirror ? 'left' : 'right');
  const numberAnchor = $derived<'start' | 'end'>(mirror ? 'start' : 'end');
  const pinChipX = $derived((halfW - numberInset - numberWidth - chipGap - chipColumn / 2) * side);

  function pinY(index: number): number {
    return -halfH + pitch / 2 + slots.at[index] * pitch;
  }

  // The name's line (name, then the shared chip), centered where the name alone
  // would be and level in every rotation: per rotation its center and direction.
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
  // End-anchored against the chip, so a misjudged width never overlaps it. At
  // 180 the anchor keeps its symbol-coordinate place: the line's left end on screen.
  const name0 = $derived(along(0, nameEnd));
  const name90 = $derived(along(90, nameEnd));
  const name180 = $derived(along(180, -lineWidth / 2));
  const name270 = $derived(along(270, nameEnd));
</script>

{#snippet chipBody(length: number, reference: string, pinId?: string)}
  <rect
    x={-length / 2}
    y={-chipHeight / 2}
    width={length}
    height={chipHeight}
    rx={1.5}
    class="tint borderless"
    data-connected-pin-id={pinId}
  />
  <text class="reference" x={0} y={0} text-anchor="middle" dominant-baseline="central">
    {reference}
  </text>
{/snippet}

<!-- Dashed: the convention for a device drawn in full elsewhere. -->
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

<!-- A pin's chip turns with the box; its text reads level, or bottom to top on
     end. `data-portal-reference` marks what a press follows in View. -->
{#each pinChips as chip (chip.pinId)}
  {@const length = chipLength(chip.reference)}
  {#each [{ classes: 'rot0 rot270', turn: '' }, { classes: 'rot90 rot180', turn: ' rotate(180)' }] as copy (copy.classes)}
    <g
      class={copy.classes}
      transform="translate({pinChipX}, {pinY(chip.index)}){copy.turn}"
      data-portal-reference={chip.reference}
    >
      {@render chipBody(length, chip.reference, chip.pinId)}
    </g>
  {/each}
{/each}

<!-- The name: above the box, or on end beside it away from the pins. -->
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
      {@render chipBody(sharedChip, sharedReference)}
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
