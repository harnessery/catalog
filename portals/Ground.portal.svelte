<script lang="ts">
  import type { PortalFacing, SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  // The pin text: 5px sans-serif (`pin`).
  const fontSize = 5;
  // The reference chip, sized as a pill's reference segment: 4.5px bold
  // monospace (`reference`), 2.5px padding each side, 10px minimum length;
  // 6px high, rounded.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  const chipHeight = 6;
  // The chip's distance from the glyph, beside a sideways glyph.
  const chipGap = 1.5;
  // The glyph's length from the pin to the last bar, and its half width.
  const glyphLength = 7.5;
  const glyphHalfWidth = 3;
  // The chip's distance past the last bar, to its center (or near end,
  // beside a sideways glyph).
  const chipOffset = 5.5;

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
    // Where the ground point is drawn ("2·D1"): a tinted chip past the bars.
    // Absent → no chip.
    portalReference?: string;
  } = $props();

  const SIDE_ANGLE = { right: 0, down: 90, left: 180, up: 270 } as const;

  const pinId = $derived(portalPin ?? '1');
  // No name: the glyph says ground. The pin number tells the tabs of a ground
  // block apart; a single-pin ground has nothing to tell apart.
  const showPin = $derived(Object.keys(device.pins).length > 1);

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

  const chipWidth = $derived(
    portalReference
      ? Math.max(
          minReferenceLength,
          Math.ceil(textWidth(portalReference, referenceFontSize, { weight: 'bold', mono: true })) +
            referencePadding * 2,
        )
      : 0,
  );
  const pinWidth = $derived(showPin ? textWidth(pinId, fontSize) : 0);

  // The text, upright whatever the pose: the chip past the bars, on the side
  // they point to; the pin beside the wire. A free
  // cap's wire comes in from above, so the pin sits left of it, above the
  // origin; a glued cap's peer device lies behind the pin, so the pin sits
  // beside the bars instead.
  const layout = $derived.by(() => {
    const far = glyphLength + chipOffset;
    // The chip's left end and center.
    const chip =
      barsSide === 'down'
        ? { left: -chipWidth / 2, y: far }
        : barsSide === 'up'
          ? { left: -chipWidth / 2, y: -far }
          : barsSide === 'right'
            ? { left: glyphLength + chipGap + 1, y: 0 }
            : { left: -glyphLength - chipGap - 1 - chipWidth, y: 0 };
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
    return { chip, pin, pinLeft };
  });

  // Footprint for selections: the glyph in its pose, the chip and the pin.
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
    let minX = glyph.minX;
    let maxX = glyph.maxX;
    let minY = glyph.minY;
    let maxY = glyph.maxY;
    if (portalReference) {
      const { chip } = layout;
      minX = Math.min(minX, chip.left);
      maxX = Math.max(maxX, chip.left + chipWidth);
      minY = Math.min(minY, chip.y - chipHeight / 2);
      maxY = Math.max(maxY, chip.y + chipHeight / 2);
    }
    if (showPin) {
      const { pin, pinLeft } = layout;
      minX = Math.min(minX, pinLeft);
      maxX = Math.max(maxX, pinLeft + pinWidth);
      minY = Math.min(minY, pin.y - 2.5);
      maxY = Math.max(maxY, pin.y + 2.5);
    }
    minX -= 1;
    maxX += 1;
    minY -= 1;
    maxY += 1;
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
{#if portalReference}
  <!-- The reference chip: `data-portal-reference` tells the editor this
       symbol draws the reference (and makes it followable in View). The tint
       follows the wire's color (`data-connected-pin-id`). -->
  <g data-portal-reference={portalReference}>
    <rect
      x={layout.chip.left}
      y={layout.chip.y - chipHeight / 2}
      width={chipWidth}
      height={chipHeight}
      rx={1.5}
      class="tint borderless"
      data-connected-pin-id={pinId}
    />
    <text
      class="reference"
      x={layout.chip.left + chipWidth / 2}
      y={layout.chip.y}
      text-anchor="middle"
      dominant-baseline="central"
    >
      {portalReference}
    </text>
  </g>
{/if}

{#if showPin}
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
{/if}
