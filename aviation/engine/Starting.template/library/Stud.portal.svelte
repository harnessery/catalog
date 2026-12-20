<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=Stud hash=762ec883 -->
<script lang="ts">
  import type { PortalFacing, SymbolDevice } from '@harnessery/sdk';
  import { textWidth } from '@harnessery/sdk';

  // A netlist-label pill, as the built-in default portal's: 5px label, 4px
  // padding each side, 22px minimum length, 7px thick, rounded on both ends.
  const labelFontSize = 5;
  const pillPadding = 4;
  const minPillLength = 22;
  const pillThickness = 7;
  // The reference segment, as the default portal's: 4.5px bold monospace,
  // 2.5px padding each side, 10px minimum length.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  // The stud's radius. The pill's near end-cap is centered on the stud at the
  // origin, so the stud sits inside the label's rounded end.
  const studSize = 3.5;
  const studHalfWidth = studSize * (Math.sqrt(3) / 2);
  const studHalfSide = studSize * 0.5;

  let {
    device,
    portalPin = '?',
    side: facing,
    portalReference,
  }: {
    device: SymbolDevice;
    portalPin?: string;
    // The wire's approach (free cap) or the peer pin's direction (glued),
    // rounded by the editor. The pill lies along it either way, or it would
    // cover the wire end, so `glued` is ignored. Absent → pill left of the stud.
    side?: PortalFacing;
    // Where the wire continues ("7·C2"): the pill's last segment in reading
    // order, tinted with the wire's color. Absent → none.
    portalReference?: string;
  } = $props();

  const SIDE_ANGLE = { right: 0, down: 90, left: 180, up: 270 } as const;

  const pinId = $derived(portalPin ?? '?');
  const label = $derived(`${device.label ?? '?'}:${portalPin ?? '?'}`);

  // The pill extends from the stud (the pin) away from the wire. It is longer
  // than the text fit by the stud's diameter, and the caption starts one
  // padding past the stud, so the text clears the terminal. A reference
  // segment trails the label in reading order (left to right, bottom to top):
  // at the far end of a pill extending right or up, else between stud and label.
  const geometry = $derived.by(() => {
    const rx = pillThickness / 2;

    const side = SIDE_ANGLE[facing ?? 'left'];
    const vertical = side === 90 || side === 270;
    const sideX = side === 0 ? 1 : side === 180 ? -1 : 0;
    const sideY = side === 90 ? 1 : side === 270 ? -1 : 0;
    // +1 when the pill extends the way it reads (right, up).
    const direction = vertical ? sideY : sideX;
    const segmentAtFar = vertical ? sideY < 0 : sideX > 0;

    const labelWidth = textWidth(label, labelFontSize);
    const labelLength = Math.max(minPillLength, Math.ceil(labelWidth) + pillPadding * 2);
    const studShare = studSize * 2;
    const segmentLength = portalReference
      ? Math.max(
          minReferenceLength,
          Math.ceil(textWidth(portalReference, referenceFontSize, { weight: 'bold', mono: true })) +
            referencePadding * 2,
        )
      : 0;
    const pillLength = labelLength + studShare + segmentLength;
    const halfLength = pillLength / 2;
    const halfThickness = pillThickness / 2;
    const rectX = vertical ? -halfThickness : sideX * (halfLength - rx) - halfLength;
    const rectY = vertical ? sideY * (halfLength - rx) - halfLength : -halfThickness;
    const pillWidth = vertical ? pillThickness : pillLength;
    const pillHeight = vertical ? pillLength : pillThickness;

    // From along the pill (from the pin, away from the wire) and across it, to
    // drawing coordinates.
    const point = (along: number, across: number) =>
      vertical ? { x: across, y: direction * along } : { x: direction * along, y: across };
    // Next to the stud the caption starts one padding past it; after a
    // segment it is centered in its part.
    const captionAlong =
      segmentAtFar || !portalReference
        ? studSize + pillPadding + labelWidth / 2
        : -rx + studShare + segmentLength + labelLength / 2;
    const caption = point(captionAlong, 0);

    // The segment spans the far end, or the stud's end-cap plus its own length
    // (the stud is drawn over it).
    const segmentStart = segmentAtFar ? pillLength - rx - segmentLength : -rx;
    const segmentEnd = segmentAtFar ? pillLength - rx : studShare + segmentLength - rx;
    const segmentCenter = point(
      segmentAtFar ? segmentStart + segmentLength / 2 : segmentEnd - segmentLength / 2,
      0,
    );
    // Flat at the divider, rounded like the pill at its end.
    const flat = segmentAtFar ? segmentStart : segmentEnd;
    const round = segmentAtFar ? segmentEnd - rx : segmentStart + rx;
    const towardEnd = segmentAtFar ? 1 : -1;
    const mirrored = (vertical ? -direction : direction) < 0;
    const sweep = towardEnd > 0 !== mirrored ? 1 : 0;
    const corners = [
      point(flat, -halfThickness),
      point(round, -halfThickness),
      point(round, halfThickness),
      point(flat, halfThickness),
    ];
    const segmentPath =
      `M ${corners[0].x} ${corners[0].y} L ${corners[1].x} ${corners[1].y} ` +
      `A ${rx} ${rx} 0 0 ${sweep} ${corners[2].x} ${corners[2].y} ` +
      `L ${corners[3].x} ${corners[3].y} Z`;
    const divider = { from: corners[0], to: corners[3] };

    return {
      vertical,
      rx,
      rectX,
      rectY,
      pillWidth,
      pillHeight,
      captionX: caption.x,
      captionY: caption.y,
      segmentCenter,
      segmentPath,
      divider,
    };
  });

  // A vertical pill's text reads bottom to top. Portals render unrotated, so
  // the text carries its own rotation.
  const upright = (x: number, y: number) =>
    geometry.vertical ? `rotate(270, ${x}, ${y})` : undefined;

  // Footprint bbox: the pill rect ∪ the stud circle at the origin.
  const minX = $derived(Math.min(geometry.rectX, -studSize));
  const maxX = $derived(Math.max(geometry.rectX + geometry.pillWidth, studSize));
  const minY = $derived(Math.min(geometry.rectY, -studSize));
  const maxY = $derived(Math.max(geometry.rectY + geometry.pillHeight, studSize));
</script>

<rect x={minX - 2} y={minY - 3} width={maxX - minX + 4} height={maxY - minY + 6} class="area" />

{#if portalReference}
  <!-- Background, tinted segment, then the outline over both. -->
  <rect
    x={geometry.rectX}
    y={geometry.rectY}
    width={geometry.pillWidth}
    height={geometry.pillHeight}
    rx={geometry.rx}
    class="opaque borderless"
  />
  <!-- `data-portal-reference`: this symbol draws the reference (followable in
       View). The tint follows the wire's color (`data-connected-pin-id`). -->
  <g data-portal-reference={portalReference}>
    <path d={geometry.segmentPath} class="tint borderless" data-connected-pin-id={pinId} />
    <text
      class="reference"
      x={geometry.segmentCenter.x}
      y={geometry.segmentCenter.y}
      text-anchor="middle"
      dominant-baseline="central"
      transform={upright(geometry.segmentCenter.x, geometry.segmentCenter.y)}
    >
      {portalReference}
    </text>
  </g>
  <rect
    x={geometry.rectX}
    y={geometry.rectY}
    width={geometry.pillWidth}
    height={geometry.pillHeight}
    rx={geometry.rx}
    class="selection tag-color"
    data-connected-pin-id={pinId}
  />
  <line
    x1={geometry.divider.from.x}
    y1={geometry.divider.from.y}
    x2={geometry.divider.to.x}
    y2={geometry.divider.to.y}
    class="selection tag-color"
    data-connected-pin-id={pinId}
  />
{:else}
  <!-- `tag-color` without `wire-thickness`: the outline follows the wire's
       color but keeps the thin stroke on a heavy-gauge wire. -->
  <rect
    x={geometry.rectX}
    y={geometry.rectY}
    width={geometry.pillWidth}
    height={geometry.pillHeight}
    rx={geometry.rx}
    class="opaque selection tag-color"
    data-connected-pin-id={pinId}
  />
{/if}

<!-- The stud terminal: the pin, where the wire attaches. -->
<circle cx={0} cy={0} r={studSize} class="opaque selection" data-pin-id={pinId} />
<polygon
  points={`0,${-studSize} ${studHalfWidth},${-studHalfSide} ${studHalfWidth},${studHalfSide} 0,${studSize} ${-studHalfWidth},${studHalfSide} ${-studHalfWidth},${-studHalfSide}`}
/>
<circle cx={0} cy={0} r={studSize * 0.5} class="solid" />

<text
  class="caption small"
  x={geometry.captionX}
  y={geometry.captionY}
  text-anchor="middle"
  dominant-baseline="central"
  transform={upright(geometry.captionX, geometry.captionY)}
>
  {label}
</text>
