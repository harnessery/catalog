<script lang="ts">
  import type { PortalFacing, SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  // The name and pin text: 5px sans-serif (`caption small`, `pin`).
  const fontSize = 5;
  // The reference chip, sized as a pill's reference segment: 4.5px bold
  // monospace (`reference`), 2.5px padding each side, 10px minimum length;
  // 6px high, rounded.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  const chipHeight = 6;
  // The space between the name and the chip.
  const chipGap = 1.5;
  // The glyph's length from the pin to the last bar, and its half width.
  const glyphLength = 7.5;
  const glyphHalfWidth = 3;
  // The name line's distance past the last bar, to its center (or near end,
  // beside a sideways glyph).
  const nameOffset = 5.5;

  let {
    device,
    portalPin,
    side: facing,
    glued,
    portalReference,
  }: {
    device: SymbolDevice;
    portalPin?: string;
    // The peer pin's intrinsic direction (which way its wire leaves the pin),
    // used only when this cap is glued onto that pin. A fixed glyph: when the
    // cap is free (the wire has its own stub) the flare stays down in the
    // canonical pose, so it never flips upside down chasing a wire that
    // approaches from below. Absent (headless renders) → default pose.
    side?: PortalFacing;
    // Whether the cap is glued onto the visible peer pin (no wire waypoints).
    glued?: boolean;
    // Where the ground point is drawn ("2·D1"): a tinted chip after its name.
    // Absent → the name alone.
    portalReference?: string;
  } = $props();

  const SIDE_ANGLE = { right: 0, down: 90, left: 180, up: 270 } as const;

  const pinId = $derived(portalPin ?? '1');
  // What the ground leads to: the ground point (the represented device).
  const name = $derived(device.label ?? '?');

  // The way the bars point: down (the canonical pose, used whenever the cap
  // is free), or along the glued peer pin's intrinsic direction, away from
  // the wire leaving it. No side (headless render) → the canonical pose.
  const barsSide = $derived(glued ? (facing ?? 'down') : 'down');

  // The glyph's rotation: rotate(0) = flare down, 180 = up, -90 = right,
  // 90 = left.
  const angle = $derived.by(() => {
    const side = SIDE_ANGLE[barsSide];
    return side === 0 ? -90 : side === 90 ? 0 : side === 180 ? 90 : 180;
  });

  const nameWidth = $derived(textWidth(name, fontSize));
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
  const pinWidth = $derived(textWidth(pinId, fontSize));

  // The text, upright whatever the pose: the name line (name, then the chip)
  // past the bars, on the side they point to; the pin beside the wire. A free
  // cap's wire comes in from above, so the pin sits left of it, above the
  // origin; a glued cap's peer device lies behind the pin, so the pin sits
  // beside the bars instead.
  const layout = $derived.by(() => {
    const far = glyphLength + nameOffset;
    // The name line's left end and center.
    const line =
      barsSide === 'down'
        ? { left: -lineWidth / 2, y: far }
        : barsSide === 'up'
          ? { left: -lineWidth / 2, y: -far }
          : barsSide === 'right'
            ? { left: glyphLength + chipGap + 1, y: 0 }
            : { left: -glyphLength - chipGap - 1 - lineWidth, y: 0 };
    const pinCenterY = glyphLength - glyphHalfWidth;
    const pin = !glued
      ? { x: -glyphHalfWidth, y: -4, anchor: 'end' as const }
      : barsSide === 'down'
        ? { x: -glyphHalfWidth - 1.5, y: pinCenterY, anchor: 'end' as const }
        : barsSide === 'up'
          ? { x: -glyphHalfWidth - 1.5, y: -pinCenterY, anchor: 'end' as const }
          : barsSide === 'right'
            ? { x: pinCenterY, y: -glyphHalfWidth - 3, anchor: 'middle' as const }
            : { x: -pinCenterY, y: -glyphHalfWidth - 3, anchor: 'middle' as const };
    const pinLeft =
      pin.anchor === 'end' ? pin.x - pinWidth : pin.anchor === 'middle' ? pin.x - pinWidth / 2 : 0;
    const chipX = line.left + lineWidth - chipWidth;
    // The name is anchored at its end by the glyph (beside a sideways glyph)
    // or by the chip, so a misestimated width never runs into either.
    const nameText =
      barsSide === 'right'
        ? { x: line.left, anchor: 'start' as const }
        : portalReference
          ? { x: chipX - chipGap, anchor: 'end' as const }
          : barsSide === 'left'
            ? { x: line.left + lineWidth, anchor: 'end' as const }
            : { x: 0, anchor: 'middle' as const };
    return { line, pin, pinLeft, chipX, nameText };
  });

  // Footprint for selections: the glyph in its pose, the name line and the pin.
  const footprint = $derived.by(() => {
    const vertical = barsSide === 'down' || barsSide === 'up';
    const sign = barsSide === 'down' || barsSide === 'right' ? 1 : -1;
    const glyphFar = sign * glyphLength;
    const glyph = vertical
      ? {
          minX: -glyphHalfWidth,
          maxX: glyphHalfWidth,
          minY: Math.min(0, glyphFar),
          maxY: Math.max(0, glyphFar),
        }
      : {
          minX: Math.min(0, glyphFar),
          maxX: Math.max(0, glyphFar),
          minY: -glyphHalfWidth,
          maxY: glyphHalfWidth,
        };
    const { line, pin, pinLeft } = layout;
    const minX = Math.min(glyph.minX, line.left, pinLeft) - 1;
    const maxX = Math.max(glyph.maxX, line.left + lineWidth, pinLeft + pinWidth) + 1;
    const minY = Math.min(glyph.minY, line.y - chipHeight / 2, pin.y - 2.5) - 1;
    const maxY = Math.max(glyph.maxY, line.y + chipHeight / 2, pin.y + 2.5) + 1;
    return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  });
</script>

<rect
  x={footprint.x}
  y={footprint.y}
  width={footprint.width}
  height={footprint.height}
  class="area"
/>

<!-- Traditional ground symbol: pin at the origin, vertical stem down to three
     horizontal thick bars. The stem's pin half continues the wire (its color
     and thickness); the other half belongs to the glyph. The flare stays down
     whenever the cap is free; a
     glued cap rotates the glyph so the flare points along the peer pin's
     intrinsic direction, away from the wire. The pin stays at the origin. -->
<g transform="rotate({angle})">
  <path d="M0,0 V2.25" class="selection wire-thickness tag-color" data-connected-pin-id={pinId} />
  <path d="M0,2.25 V4.5" class="selection" />
  <line x1={-3} y1={4.5} x2={3} y2={4.5} class="selection" />
  <line x1={-2} y1={6} x2={2} y2={6} class="selection" />
  <line x1={-1} y1={7.5} x2={1} y2={7.5} class="selection" />
</g>
<circle cx="0" cy="0" r="1" class="transparent" data-pin-id={pinId} />

<!-- Portals always render unrotated, so both poses of the upright text share
     their coordinates. -->
<UprightText
  class="caption small"
  x0={layout.nameText.x}
  x180={layout.nameText.x}
  y0={layout.line.y}
  y180={layout.line.y}
  text-anchor={layout.nameText.anchor}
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
      x={layout.chipX}
      y={layout.line.y - chipHeight / 2}
      width={chipWidth}
      height={chipHeight}
      rx={1.5}
      class="tint borderless"
      data-connected-pin-id={pinId}
    />
    <text
      class="reference"
      x={layout.chipX + chipWidth / 2}
      y={layout.line.y}
      text-anchor="middle"
      dominant-baseline="central"
    >
      {portalReference}
    </text>
  </g>
{/if}

<!-- The pin (the tab number) -->
<UprightText
  class="pin"
  x0={layout.pin.x}
  x180={layout.pin.x}
  y0={layout.pin.y}
  y180={layout.pin.y}
  text-anchor={layout.pin.anchor}
  dominant-baseline="central"
>
  {pinId}
</UprightText>
