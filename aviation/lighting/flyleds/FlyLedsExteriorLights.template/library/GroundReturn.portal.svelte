<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=GroundReturn hash=28b61b2d -->
<script lang="ts">
  import type { PortalFacing, SymbolDevice } from '@harnessery/sdk';
  import { textWidth } from '@harnessery/sdk';

  // The label: 5px (`caption small`) as a pill's, so it shows even when the
  // device's label is hidden.
  const labelFontSize = 5;
  // The reference chip, as a pill's reference segment: 4.5px bold monospace,
  // 2.5px padding each side, 10px minimum length; 6px high.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  const chipHeight = 6;
  // From the pin away from the wire: a lead, the dashed box (glyph, "?"), the
  // label and the chip. The box is 8 thick, so portals on pins 10 apart don't touch.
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
    // The wire's approach (free cap) or the peer pin's direction (glued),
    // rounded by the editor. Like a label pill the portal lies along it either
    // way, so the label never covers the wire. Absent → left of the pin.
    side?: PortalFacing;
    // Where the wire continues ("2·A3"): a tinted chip after the label in
    // reading order.
    portalReference?: string;
  } = $props();

  // A placeholder: the GroundReturn device's box, then its label (the ground
  // it stands for).
  const pinId = $derived(portalPin ?? '1');
  const label = $derived(device.label ?? '?');

  const pose = $derived(facing ?? 'left');
  const vertical = $derived(pose === 'up' || pose === 'down');
  // The glyph is drawn extending right.
  const angle = $derived(pose === 'right' ? 0 : pose === 'down' ? 90 : pose === 'left' ? 180 : 270);
  // +1 when the portal extends the way text reads (right, up).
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

  // After the box, the chip comes last in reading order: at the far end, or
  // next to the box when the portal extends against the reading direction.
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
  // Beside a vertical portal, text reads bottom to top.
  const textRotation = $derived(vertical ? -90 : 0);

  // Footprint: the pin, the box, the label and the chip.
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
  <!-- The lead, in the wire's color. -->
  <path
    d="M0,0 H{leadLength}"
    class="selection wire-thickness tag-color"
    data-connected-pin-id={pinId}
  />
  <!-- Dashed: unfinished, to be replaced with a real pin. -->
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

<!-- Portals render unrotated: the "?" stays upright. -->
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
  <!-- `data-portal-reference`: this symbol draws the reference (followable in
       View). The tint follows the wire's color (`data-connected-pin-id`). -->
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
