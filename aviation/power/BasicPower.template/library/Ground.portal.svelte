<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=Ground hash=785ba786 -->
<script lang="ts">
  import type { PortalFacing, SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  const fontSize = 5;
  // The reference chip, as a pill's reference segment: 4.5px bold monospace,
  // 2.5px padding each side, 10px minimum length; 6px high.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  const chipHeight = 6;
  // The chip's distance from a sideways glyph.
  const chipGap = 1.5;
  // The glyph's length from the pin to the last bar, and its half width.
  const glyphLength = 7.5;
  const glyphHalfWidth = 3;
  // From the last bar to the chip's center (below or above the glyph).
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
    // The peer pin's intrinsic direction, used only when glued: a free cap
    // keeps the flare down rather than flip chasing its wire. Absent → down.
    side?: PortalFacing;
    // Whether the cap is glued onto the visible peer pin (no wire waypoints).
    glued?: boolean;
    // Where the ground point is drawn ("2·D1"): a tinted chip past the bars.
    portalReference?: string;
  } = $props();

  const SIDE_ANGLE = { right: 0, down: 90, left: 180, up: 270 } as const;

  const pinId = $derived(portalPin ?? '1');
  // No name: the glyph says ground. The pin number tells a ground block's
  // tabs apart; a single-pin ground needs none.
  const showPin = $derived(Object.keys(device.pins).length > 1);

  // The way the bars point: away from the wire leaving a glued peer pin.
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

  // The chip past the bars; the pin beside them, clear of the wire (a free
  // cap's wire comes in from above and may turn just above it).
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
    const pin =
      barsSide === 'down'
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

  // Footprint: the glyph in its pose, the chip and the pin.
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

<!-- Ground symbol: a black stem from the pin to three bars; the wire's own
     color starts at the pin. -->
<g transform="rotate({angle})">
  <path d="M0,0 V4.5" class="selection" />
  <line x1={-3} y1={4.5} x2={3} y2={4.5} class="selection" />
  <line x1={-2} y1={6} x2={2} y2={6} class="selection" />
  <line x1={-1} y1={7.5} x2={1} y2={7.5} class="selection" />
</g>
<circle cx="0" cy="0" r="1" class="transparent" data-pin-id={pinId} />

<!-- Portals render unrotated, so both upright-text poses share coordinates. -->
{#if portalReference}
  <!-- `data-portal-reference`: this symbol draws the reference (followable in
       View). The tint follows the wire's color (`data-connected-pin-id`). -->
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
