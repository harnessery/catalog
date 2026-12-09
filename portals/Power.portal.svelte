<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  // The name and pin text: 5px (`caption small`, `pin`); the rating: 6px bold
  // (`caption strong`).
  const smallFontSize = 5;
  const ratingFontSize = 6;
  // The reference chip, sized as a pill's reference segment: 4.5px bold
  // monospace (`reference`), 2.5px padding each side, 10px minimum length;
  // 6px high, rounded.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  const chipHeight = 6;
  // The space between the name and the chip.
  const chipGap = 1.5;
  // The name line's center, six units above the arrow tip (y=-9).
  const nameY = -15;
  // The pin and rating line's center, beside the stem below the arrowhead,
  // three units either side of it.
  const stemTextY = -2.5;
  const stemTextX = 3;

  let {
    device,
    portalPin,
    portalReference,
  }: {
    device: SymbolDevice;
    portalPin?: string;
    // Where the bus is drawn ("2·A3"): a tinted chip after its name. Absent →
    // the name alone.
    portalReference?: string;
  } = $props();

  const pinId = $derived(portalPin ?? '?');
  // What the arrow leads to: the represented device (the bus or fuse block).
  const name = $derived(device.label ?? '?');

  // The fuse rating of the fuse-block position this portal represents — the
  // represented device's per-pin override (e.g. a FuseBlock output
  // position). Shown bold right of the stem when the pin carries one.
  const rating = $derived.by(() => {
    const rating = device.pins[portalPin ?? '']?.attributes.rating;
    return typeof rating === 'string' ? rating : undefined;
  });

  // The name line (name, then the chip), centered on the arrow. The name is
  // end-anchored against the chip, so a name in a fallback font only shifts
  // the line, never overlaps the chip.
  const nameWidth = $derived(textWidth(name, smallFontSize));
  const chipWidth = $derived(
    portalReference
      ? Math.max(
          minReferenceLength,
          Math.ceil(textWidth(portalReference, referenceFontSize, { weight: 'bold', mono: true })) +
            referencePadding * 2,
        )
      : 0,
  );
  const lineWidth = $derived(nameWidth + (portalReference ? chipGap + chipWidth : 0));
  const chipX = $derived(lineWidth / 2 - chipWidth);
  const nameX = $derived(portalReference ? chipX - chipGap : 0);

  // Footprint for selections: the arrow (tip at y=-9, pin at the origin), the
  // name line above it, the pin left of the stem and the rating right of it.
  const minX = $derived(
    Math.min(-4.5, -lineWidth / 2 - 1, -stemTextX - textWidth(pinId, smallFontSize) - 1),
  );
  const maxX = $derived(
    Math.max(
      4.5,
      lineWidth / 2 + 1,
      rating ? stemTextX + textWidth(rating, ratingFontSize, { weight: 'bold' }) + 1 : 0,
    ),
  );
  const top = nameY - chipHeight / 2 - 1;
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
<UprightText
  class="caption small"
  x0={nameX}
  x180={nameX}
  y0={nameY}
  y180={nameY}
  text-anchor={portalReference ? 'end' : 'middle'}
  dominant-baseline="central"
>
  {name}
</UprightText>
{#if portalReference}
  <!-- The reference chip: `data-portal-reference` tells the editor this
       symbol draws the reference (and makes it followable in View). The tint
       follows the wire's color (`data-connected-pin-id`). -->
  <g data-portal-reference={portalReference}>
    <rect
      x={chipX}
      y={nameY - chipHeight / 2}
      width={chipWidth}
      height={chipHeight}
      rx={1.5}
      class="tint borderless"
      data-connected-pin-id={pinId}
    />
    <text
      class="reference"
      x={chipX + chipWidth / 2}
      y={nameY}
      text-anchor="middle"
      dominant-baseline="central"
    >
      {portalReference}
    </text>
  </g>
{/if}

<!-- The pin (the fuse position) left of the stem, the rating right of it. -->
<UprightText
  class="pin"
  x0={-stemTextX}
  x180={-stemTextX}
  y0={stemTextY}
  y180={stemTextY}
  text-anchor="end"
  dominant-baseline="central"
>
  {pinId}
</UprightText>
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
