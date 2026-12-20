<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=Power hash=dfd7c0c6 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  // The rating: 6px regular (`caption`), as fuse blocks print theirs.
  const ratingFontSize = 6;
  // The reference chip, as a pill's reference segment: 4.5px bold monospace,
  // 2.5px padding each side, 10px minimum length; 6px high.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  const chipHeight = 6;
  // The chip's center, six units above the arrow tip (y=-9).
  const chipY = -15;
  // The rating's center, beside the arrowhead (y=-9 to -5), right of the stem.
  const stemTextY = -6;
  const stemTextX = 3;

  let {
    device,
    portalPin,
    portalReference,
  }: {
    device: SymbolDevice;
    portalPin?: string;
    // Where the bus is drawn ("2·A3"): a tinted chip above the arrow.
    portalReference?: string;
  } = $props();

  const pinId = $derived(portalPin ?? '?');
  // No name or pin: only the rating and the chip. The rating is the pin's
  // own (e.g. a FuseBlock output position's fuse).
  const rating = $derived.by(() => {
    const rating = device.pins[portalPin ?? '']?.attributes.rating;
    return typeof rating === 'string' ? rating : undefined;
  });

  const chipWidth = $derived(
    portalReference
      ? Math.max(
          minReferenceLength,
          Math.ceil(textWidth(portalReference, referenceFontSize, { weight: 'bold', mono: true })) +
            referencePadding * 2,
        )
      : 0,
  );
  const chipX = $derived(-chipWidth / 2);

  // Footprint: the arrow (pin to tip at y=-9), the chip and the rating.
  const minX = $derived(Math.min(-4.5, chipX - 1));
  const maxX = $derived(
    Math.max(4.5, -chipX + 1, rating ? stemTextX + textWidth(rating, ratingFontSize) + 1 : 0),
  );
  const top = $derived(portalReference ? chipY - chipHeight / 2 - 1 : -10);
</script>

<rect x={minX} y={top} width={maxX - minX} height={-top} class="area" />

<!-- An arrow up on a black lead; the wire's own color starts at the pin. The
     pose is fixed (`side` is ignored), so the arrow never flickers chasing
     the wire. -->
<path d="M-2.5,-5 L0,-9 L2.5,-5 M0,-9 V0" class="opaque selection" />
<circle cx="0" cy="0" r="1" class="transparent" data-pin-id={portalPin} />

<!-- Portals render unrotated, so both upright-text poses share coordinates. -->
{#if portalReference}
  <!-- `data-portal-reference`: this symbol draws the reference (followable in
       View). The tint follows the wire's color (`data-connected-pin-id`). -->
  <g data-portal-reference={portalReference}>
    <rect
      x={chipX}
      y={chipY - chipHeight / 2}
      width={chipWidth}
      height={chipHeight}
      rx={1.5}
      class="tint borderless"
      data-connected-pin-id={pinId}
    />
    <text
      class="reference"
      x={chipX + chipWidth / 2}
      y={chipY}
      text-anchor="middle"
      dominant-baseline="central"
    >
      {portalReference}
    </text>
  </g>
{/if}

{#if rating}
  <UprightText
    class="caption"
    x0={stemTextX}
    x180={stemTextX}
    y0={stemTextY}
    y180={stemTextY}
    text-anchor="start"
    dominant-baseline="central"
  >
    {rating}
  </UprightText>
{/if}
