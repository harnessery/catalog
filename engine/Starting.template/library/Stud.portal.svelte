<!-- harnessery-symbol: source=github:harnessery/catalog commit=fdb2ced267920d658abb2bbe0cd19332278f40f2 name=Stud hash=30c887aa -->
<script lang="ts">
  import type { PortalFacing, SymbolDevice } from '@harnessery/sdk';
  import { textWidth } from '@harnessery/sdk';

  // Netlist-label pill metrics — the same model as the built-in default portal's
  // label: the 5px label, 4px padding each side, 22px minimum length, 7px
  // thickness — a capsule rounded on both ends.
  const labelFontSize = 5;
  const pillPadding = 4;
  const minPillLength = 22;
  const pillThickness = 7;
  // The reference segment, as the built-in default portal's: 4.5px bold monospace,
  // 2.5px padding each side, 10px minimum length.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  // The stud terminal's radius. The stud circle at the origin is the
  // label's virtual circle at its beginning: the pill's near end-cap circle
  // (radius = rx = pillThickness / 2) is centered on it, so the stud sits
  // inside the label's rounded end.
  const studSize = 3.5;

  let {
    device,
    portalPin = '?',
    side: facing,
    portalReference,
  }: {
    device: SymbolDevice;
    portalPin?: string;
    // The side the cap faces, rounded by the editor: the wire's approach for a
    // free cap, or the peer pin's intrinsic direction for a glued one. The pill lies along
    // it in both modes (unlike the fixed glyphs, a label must rotate away from
    // the wire or it covers the wire end), so this symbol ignores `glued`.
    // Absent (headless renders) → default pose: pill to the left of the stud.
    side?: PortalFacing;
    // Where the wire continues ("7·C2"): drawn as the pill's last segment in
    // reading order, filled with a tint of the wire's color. Absent → none.
    portalReference?: string;
  } = $props();

  const SIDE_ANGLE = { right: 0, down: 90, left: 180, up: 270 } as const;

  const pinId = $derived(portalPin ?? '?');
  const label = $derived(`${device.label ?? '?'}:${portalPin ?? '?'}`);

  // Netlist-label geometry: a pill sized to fit the label text, rounded on
  // both ends (a capsule). The stud at the origin is the pin — its center
  // carries the data-pin-id, so a wire attaches exactly at the element
  // position. The stud circle (radius = studSize) is the label's virtual
  // circle at its beginning: the pill's near end-cap circle (radius = rx) is
  // centered on it, so the stud stays inside the label's rounded end — no
  // lead, the label starts right at the terminal. The pill lies along the
  // wire's approach direction (quantized to a cardinal) — horizontal for a
  // left/right wire, vertical for an up/down one — always extending away
  // from the wire end, with the stud at the end-cap nearest the wire. The
  // pill is longer than the plain text fit by the stud's share, and the
  // caption is offset past the stud (it starts one pill-padding after the
  // stud circle's edge), so the text never overlaps the terminal.
  //
  // With a reference the pill grows by a segment that trails the label in
  // reading order (left to right, or bottom to top for a vertical pill): at the
  // far end of a pill extending right or up; for one extending left or down,
  // between the stud and the label, the stud staying at the pin end.
  const geometry = $derived.by(() => {
    const rx = pillThickness / 2;

    // The cardinal the approach vector points at (0 = right, 90 = down, 180 =
    // left, 270 = up). No side (headless render) → default pose: the
    // wire approaches from the right, the pill lies to the left.
    const side = SIDE_ANGLE[facing ?? 'left'];
    const vertical = side === 90 || side === 270;
    const sideX = side === 0 ? 1 : side === 180 ? -1 : 0;
    const sideY = side === 90 ? 1 : side === 270 ? -1 : 0;
    // +1 when the pill extends the way it reads (right, up), so the trailing
    // segment is at the far end.
    const direction = vertical ? sideY : sideX;
    const segmentAtFar = vertical ? sideY < 0 : sideX > 0;

    const labelWidth = textWidth(label, labelFontSize);
    // The label part is longer than the text fit by the stud's share (2 ×
    // studSize) — the stud occupies the pill's near end-cap.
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
    // The pill's near end-cap circle is centered on the stud at the origin —
    // the stud is the label's virtual circle at its beginning, inside the
    // rounded end. A vertical pill swaps its axes: the long axis runs along Y
    // (width = thickness).
    const rectX = vertical ? -halfThickness : sideX * (halfLength - rx) - halfLength;
    const rectY = vertical ? sideY * (halfLength - rx) - halfLength : -halfThickness;
    const pillWidth = vertical ? pillThickness : pillLength;
    const pillHeight = vertical ? pillLength : pillThickness;

    // Along the pill, measured from the pin away from the wire (`along`), and
    // across it (`across`), to drawing coordinates.
    const point = (along: number, across: number) =>
      vertical ? { x: across, y: direction * along } : { x: direction * along, y: across };
    // Next to the stud, the caption is offset past it rather than centered:
    // its near edge starts one pill-padding after the stud circle's edge, so
    // the text clears the terminal. After a segment it is centered in its part.
    const captionAlong =
      segmentAtFar || !portalReference
        ? studSize + pillPadding + labelWidth / 2
        : -rx + studShare + segmentLength + labelLength / 2;
    const caption = point(captionAlong, 0);

    // The segment spans the far end, or the stud's end-cap plus its own length
    // next to the stud (the stud is drawn over it).
    const segmentStart = segmentAtFar ? pillLength - rx - segmentLength : -rx;
    const segmentEnd = segmentAtFar ? pillLength - rx : studShare + segmentLength - rx;
    const segmentCenter = point(
      segmentAtFar ? segmentStart + segmentLength / 2 : segmentEnd - segmentLength / 2,
      0,
    );
    // The segment: flat at the divider, rounded like the pill at its end.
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

  // Footprint bbox: the pill rect ∪ the stud circle at the origin.
  const minX = $derived(Math.min(geometry.rectX, -studSize));
  const maxX = $derived(Math.max(geometry.rectX + geometry.pillWidth, studSize));
  const minY = $derived(Math.min(geometry.rectY, -studSize));
  const maxY = $derived(Math.max(geometry.rectY + geometry.pillHeight, studSize));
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
    data-pin-dir={dir}
  />
  <polygon
    points={`${sx},${sy - size} ${sx + hr},${sy - vr} ${sx + hr},${sy + vr} ${sx},${sy + size} ${sx - hr},${sy + vr} ${sx - hr},${sy - vr}`}
  />
  <circle cx={sx} cy={sy} r={size * 0.5} class="solid" />
{/snippet}

<!-- Footprint for selections: pill + stud -->
<rect x={minX - 2} y={minY - 3} width={maxX - minX + 4} height={maxY - minY + 6} class="area" />

{#if portalReference}
  <!-- With a reference: the background, then the tinted segment, then the
       outline over both, so the segment's fill never covers the outline. -->
  <rect
    x={geometry.rectX}
    y={geometry.rectY}
    width={geometry.pillWidth}
    height={geometry.pillHeight}
    rx={geometry.rx}
    class="opaque borderless"
  />
  <!-- The reference segment: `data-portal-reference` tells the editor this
       symbol draws the reference (and makes it followable in View). The tint
       follows the wire's color like the outline (`data-connected-pin-id`). -->
  <g data-portal-reference={portalReference}>
    <path d={geometry.segmentPath} class="tint borderless" data-connected-pin-id={pinId} />
    {#if geometry.vertical}
      <text
        class="reference"
        x={geometry.segmentCenter.x}
        y={geometry.segmentCenter.y}
        text-anchor="middle"
        dominant-baseline="central"
        transform="rotate(270, {geometry.segmentCenter.x}, {geometry.segmentCenter.y})"
      >
        {portalReference}
      </text>
    {:else}
      <text
        class="reference"
        x={geometry.segmentCenter.x}
        y={geometry.segmentCenter.y}
        text-anchor="middle"
        dominant-baseline="central"
      >
        {portalReference}
      </text>
    {/if}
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
  <!-- Pill body (netlist label). Opts into the connection color (`tag-color`)
       but not the gauge thickness (`wire-thickness`): the pill outline follows
       the wire's color/status but keeps its thin symbol stroke, so a fat gauge
       wire does not blow the label outline up to wire thickness. -->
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

<!-- Stud terminal at the origin — the pin, the wire attachment point. The
     stud circle (r = studSize) is the label's virtual circle at its
     beginning; the pill's near end-cap is centered on it, so the stud sits
     inside the label's rounded end. -->
{@render studTerminal({ x: 0, y: 0, size: studSize, pinId })}

<!-- Label, offset past the stud inside the pill. A vertical pill reads
     bottom-to-top (the same reading direction as every other label), rotated
     around the caption anchor — the plain text carries its own transform
     because the outer <g> renders portals unrotated. -->
{#if geometry.vertical}
  <text
    class="caption small"
    x={geometry.captionX}
    y={geometry.captionY}
    text-anchor="middle"
    dominant-baseline="central"
    transform="rotate(270, {geometry.captionX}, {geometry.captionY})"
  >
    {label}
  </text>
{:else}
  <text
    class="caption small"
    x={geometry.captionX}
    y={geometry.captionY}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {label}
  </text>
{/if}
