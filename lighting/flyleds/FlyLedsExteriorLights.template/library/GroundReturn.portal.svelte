<!-- harnessery-symbol: source=github:harnessery/catalog commit=09c72f2e01794454f7c6e4d2e949164e2301dca9 name=GroundReturn hash=26f6ebe4 -->
<script lang="ts">
  import type { PortalFacing, SymbolDevice } from '@harnessery/sdk';
  import { textWidth } from '@harnessery/sdk';

  // The label: 5px (`caption small`), as a pill's label, never hidden with
  // the device's label.
  const labelFontSize = 5;
  // The reference chip, sized as a pill's reference segment: 4.5px bold
  // monospace (`reference`), 2.5px padding each side, 10px minimum length;
  // 6px high, rounded.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  const chipHeight = 6;
  // Along the portal, from the pin away from the wire: a short lead, then the
  // dashed box (the glyph, then the "?"), then the label and the chip. The
  // box is 8 thick, so portals on neighboring pins (10 apart) stay apart.
  const leadLength = 2;
  const boxLength = 14;
  const halfThickness = 4;
  const questionAlong = leadLength + 11;
  const gap = 2;

  let {
    device,
    portalPin,
    side: facing,
    portalReference,
  }: {
    device: SymbolDevice;
    portalPin?: string;
    // The way the portal extends from the pin, rounded by the editor: the
    // wire's approach for a free cap, or the peer pin's intrinsic direction
    // for a glued one. Like a label pill, it lies along it in both modes, so
    // the label never covers the wire. Absent (headless renders) → default
    // pose: to the left of the pin.
    side?: PortalFacing;
    // Where the wire continues ("2·A3"): a tinted chip after the label in
    // reading order. Absent → the label alone.
    portalReference?: string;
  } = $props();

  // A placeholder portal: the GroundReturn device's dashed box with the ground
  // symbol and a "?", then the device's label (the ground it stands for).
  const pinId = $derived(portalPin ?? '1');
  const label = $derived(device.label ?? '?');

  const pose = $derived(facing ?? 'left');
  const vertical = $derived(pose === 'up' || pose === 'down');
  // The glyph is drawn extending right; this turns it into the pose.
  const angle = $derived(pose === 'right' ? 0 : pose === 'down' ? 90 : pose === 'left' ? 180 : 270);
  // Text reads left to right, or bottom to top beside a vertical portal.
  // +1 when the portal extends the way it reads (right, up).
  const reading = $derived(pose === 'right' || pose === 'up' ? 1 : -1);

  const labelWidth = $derived(textWidth(label, labelFontSize));
  const chipWidth = $derived(
    portalReference
      ? Math.max(
          minReferenceLength,
          Math.ceil(textWidth(portalReference, referenceFontSize, { weight: 'bold', mono: true })) +
            referencePadding * 2,
        )
      : 0,
  );

  // Along the portal: the label and the chip after the box, the chip last in
  // reading order (at the far end, or next to the box when the portal
  // extends against the reading direction).
  const layout = $derived.by(() => {
    const start = leadLength + boxLength + gap;
    const chipFirst = portalReference !== undefined && reading < 0;
    const labelStart = chipFirst ? start + chipWidth + gap : start;
    const chipStart = chipFirst ? start : start + labelWidth + gap;
    const end = portalReference
      ? Math.max(labelStart + labelWidth, chipStart + chipWidth)
      : labelStart + labelWidth;
    return {
      labelCenter: labelStart + labelWidth / 2,
      chipCenter: chipStart + chipWidth / 2,
      end,
    };
  });

  // A distance along the portal, to drawing coordinates.
  function point(along: number): { x: number; y: number } {
    return pose === 'right'
      ? { x: along, y: 0 }
      : pose === 'left'
        ? { x: -along, y: 0 }
        : pose === 'down'
          ? { x: 0, y: along }
          : { x: 0, y: -along };
  }
  const question = $derived(point(questionAlong));
  const labelAt = $derived(point(layout.labelCenter));
  const chipAt = $derived(point(layout.chipCenter));
  // Text beside a vertical portal turns to read bottom to top.
  const textRotation = $derived(vertical ? -90 : 0);

  // Footprint for selections: the pin, the box, the label and the chip.
  const footprint = $derived.by(() => {
    const across = halfThickness + 1;
    const far = point(layout.end + 1);
    const near = point(-1);
    const minX = Math.min(near.x, far.x);
    const maxX = Math.max(near.x, far.x);
    const minY = Math.min(near.y, far.y);
    const maxY = Math.max(near.y, far.y);
    return vertical
      ? { x: -across, y: minY, width: across * 2, height: maxY - minY }
      : { x: minX, y: -across, width: maxX - minX, height: across * 2 };
  });
</script>

<rect
  x={footprint.x}
  y={footprint.y}
  width={footprint.width}
  height={footprint.height}
  class="area"
/>

<g transform="rotate({angle})">
  <!-- The lead from the pin to the box, where the wire's own color starts. -->
  <path
    d="M0,0 H{leadLength}"
    class="selection wire-thickness tag-color"
    data-connected-pin-id={pinId}
  />
  <!-- The dashed box: unfinished, to be replaced with a real pin. -->
  <rect
    x={leadLength}
    y={-halfThickness}
    width={boxLength}
    height={halfThickness * 2}
    rx={1.5}
    class="opaque selection"
    stroke-dasharray="2 1"
  />
  <!-- The ground symbol: a stem from the box edge to three bars. -->
  <path d="M2,0 H6 M6,-3 V3 M7.5,-2 V2 M9,-1 V1" class="selection" />
</g>
<circle cx="0" cy="0" r="1" class="transparent" data-pin-id={pinId} />

<!-- Portals always render unrotated: the "?" stays upright. -->
<text
  class="caption strong"
  x={question.x}
  y={question.y}
  text-anchor="middle"
  dominant-baseline="central"
>
  ?
</text>
<text
  class="caption small"
  x={labelAt.x}
  y={labelAt.y}
  transform="rotate({textRotation}, {labelAt.x}, {labelAt.y})"
  text-anchor="middle"
  dominant-baseline="central"
>
  {label}
</text>
{#if portalReference}
  <!-- The reference chip: `data-portal-reference` tells the editor this
       symbol draws the reference (and makes it followable in View). The tint
       follows the wire's color (`data-connected-pin-id`). -->
  <g
    data-portal-reference={portalReference}
    transform="rotate({textRotation}, {chipAt.x}, {chipAt.y})"
  >
    <rect
      x={chipAt.x - chipWidth / 2}
      y={chipAt.y - chipHeight / 2}
      width={chipWidth}
      height={chipHeight}
      rx={1.5}
      class="tint borderless"
      data-connected-pin-id={pinId}
    />
    <text
      class="reference"
      x={chipAt.x}
      y={chipAt.y}
      text-anchor="middle"
      dominant-baseline="central"
    >
      {portalReference}
    </text>
  </g>
{/if}
