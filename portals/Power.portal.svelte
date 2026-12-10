<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  // The rating: 6px bold (`caption strong`).
  const ratingFontSize = 6;
  // The reference chip, sized as a pill's reference segment: 4.5px bold
  // monospace (`reference`), 2.5px padding each side, 10px minimum length;
  // 6px high, rounded.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  const chipHeight = 6;
  // The chip's center, six units above the arrow tip (y=-9).
  const chipY = -15;
  // The rating's center, beside the arrowhead (y=-9 to -5), three units
  // right of the stem.
  const stemTextY = -6;
  const stemTextX = 3;

  let {
    device,
    portalPin,
    portalReference,
  }: {
    device: SymbolDevice;
    portalPin?: string;
    // Where the bus is drawn ("2·A3"): a tinted chip above the arrow. Absent →
    // no chip.
    portalReference?: string;
  } = $props();

  const pinId = $derived(portalPin ?? '?');
  // Compact: no name and no pin, only the rating and the chip; the chip leads
  // to where the bus or fuse block is drawn.

  // The fuse rating of the fuse-block position this portal represents — the
  // represented device's per-pin override (e.g. a FuseBlock output
  // position). Shown bold beside the arrowhead when the pin carries one.
  const rating = $derived.by(() => {
    const rating = device.pins[portalPin ?? '']?.attributes.rating;
    return typeof rating === 'string' ? rating : undefined;
  });

  // The chip, centered on the arrow.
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

  // Footprint for selections: the arrow (tip at y=-9, pin at the origin), the
  // chip above it and the rating right of the stem.
  const minX = $derived(Math.min(-4.5, chipX - 1));
  const maxX = $derived(
    Math.max(
      4.5,
      -chipX + 1,
      rating ? stemTextX + textWidth(rating, ratingFontSize, { weight: 'bold' }) + 1 : 0,
    ),
  );
  const top = $derived(portalReference ? chipY - chipHeight / 2 - 1 : -10);
</script>

<rect x={minX} y={top} width={maxX - minX} height={-top} class="area" />

<!-- Power symbol in its canonical pose: an arrow pointing up with a stem back
     to the pin at the origin. The portal's direction is passed to symbols as
     data, but the Power symbol ignores it — the pose is fixed, so the arrow
     never "chases the wire" (no stuck-in-bucket / boundary flicker). The
     stem's pin half continues the wire (its color and thickness); the other
     half belongs to the arrow. -->
<path d="M0,0 V-4.5" class="selection wire-thickness tag-color" data-connected-pin-id={pinId} />
<path d="M-2.5,-5 L0,-9 L2.5,-5 M0,-9 V-4.5" class="opaque selection" />
<circle cx="0" cy="0" r="1" class="transparent" data-pin-id={portalPin} />

<!-- Portals always render unrotated, so both poses of the upright text share
     their coordinates. -->
{#if portalReference}
  <!-- The reference chip: `data-portal-reference` tells the editor this
       symbol draws the reference (and makes it followable in View). The tint
       follows the wire's color (`data-connected-pin-id`). -->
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

<!-- The rating (of the fuse position) beside the arrowhead. -->
{#if rating}
  <UprightText
    class="caption strong"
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
