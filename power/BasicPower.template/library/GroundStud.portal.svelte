<!-- harnessery-symbol: source=github:harnessery/catalog commit=a2f6ae3f499a711d15d218af3c5d807d45f617f6 name=GroundStud hash=41653a10 -->
<script lang="ts">
  import type { PortalFacing, SymbolDevice } from '@harnessery/sdk';
  import { textWidth } from '@harnessery/sdk';

  // The label: 6px (`label`), its glyphs centered about 2.2 units above the
  // baseline.
  const labelFontSize = 6;
  const labelCenterAboveBaseline = 2.2;
  // The reference chip, sized as a pill's reference segment: 4.5px bold
  // monospace (`reference`), 2.5px padding each side, 10px minimum length;
  // 6px high, rounded.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  const chipHeight = 6;
  // The space between the label and the chip.
  const chipGap = 1.5;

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
    // used only when this cap is glued onto that pin. A fixed glyph: a free
    // cap keeps the canonical flare-down pose instead of chasing the wire.
    // The label stays above the stud (above the flare when it points up).
    // Absent (headless renders) → default pose: flare down.
    side?: PortalFacing;
    // Whether the cap is glued onto the visible peer pin (no wire waypoints).
    glued?: boolean;
    // Where the ground point is drawn ("2·D1"): a tinted chip after the
    // label. Absent → the label alone.
    portalReference?: string;
  } = $props();

  const SIDE_ANGLE = { right: 0, down: 90, left: 180, up: 270 } as const;

  const pinId = $derived(portalPin ?? '1');
  // GroundStud portal: a stud bolt over the traditional ground symbol
  // (vertical stem with three horizontal thick bars), following the Ground
  // device and Ground portal symbols. Shows "<label>:<pin>".
  const label = $derived(`${device.label ?? '?'}:${portalPin ?? '?'}`);

  // The flare's rotation: rotate(0) = flare down (the canonical pose, used
  // whenever the cap is free), 180 = up, -90 = right, 90 = left — the bars
  // point along the glued peer pin's intrinsic direction, away from the wire
  // leaving it. No side (headless render) → the canonical pose.
  const angle = $derived.by(() => {
    if (!glued) {
      return 0;
    }
    const side = SIDE_ANGLE[facing ?? 'down'];
    return side === 0 ? -90 : side === 90 ? 0 : side === 180 ? 90 : 180;
  });

  // The label's baseline: above the stud, or above the flare when a glued
  // cap points it up, so the bars never cross the label.
  const labelY = $derived(angle === 180 ? -17 : -8);
  const labelCenterY = $derived(labelY - labelCenterAboveBaseline);

  // With a reference, the label line (label, then the chip) is centered over
  // the stud. The label is end-anchored against the chip, so a label in a
  // fallback font only shifts the line, never overlaps the chip.
  const chipWidth = $derived(
    portalReference
      ? Math.max(
          minReferenceLength,
          Math.ceil(textWidth(portalReference, referenceFontSize, { weight: 'bold', mono: true })) +
            referencePadding * 2,
        )
      : 0,
  );
  const lineWidth = $derived(textWidth(label, labelFontSize) + chipGap + chipWidth);
  const chipX = $derived(lineWidth / 2 - chipWidth);

  // The footprint with a reference, in drawing coordinates: the stud and
  // flare in their pose (the flare reaches 14 units from the stud, 6 either
  // side of it) and the label line.
  const referenceFootprint = $derived.by(() => {
    const flare =
      angle === 0
        ? { minX: -6, maxX: 6, minY: -4, maxY: 14 }
        : angle === 180
          ? { minX: -6, maxX: 6, minY: -14, maxY: 4 }
          : angle === -90
            ? { minX: -4, maxX: 14, minY: -6, maxY: 6 }
            : { minX: -14, maxX: 4, minY: -6, maxY: 6 };
    const minX = Math.min(flare.minX, -lineWidth / 2) - 1;
    const maxX = Math.max(flare.maxX, lineWidth / 2) + 1;
    const minY = Math.min(flare.minY, labelCenterY - chipHeight / 2) - 1;
    const maxY = flare.maxY + 1;
    return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
  });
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

{#if portalReference}
  <!-- Footprint for selections: stud, flare and the label line -->
  <rect
    x={referenceFootprint.x}
    y={referenceFootprint.y}
    width={referenceFootprint.width}
    height={referenceFootprint.height}
    class="area"
  />
{/if}

<!-- The ground flare (stem + three thick bars) in its canonical down pose,
     rotated so the bars point away from the wire. The stud at the origin is
     the pin; the label stays above it. -->
<g transform="rotate({angle})">
  {#if !portalReference}
    <!-- Footprint for selections: stud + flare -->
    <rect x={-5.2} y={-4} width={10.4} height={18} class="area" />
  {/if}
  <path d="M0,4 V8" class="thick selection" />
  <line x1={-6} y1={8} x2={6} y2={8} class="thick selection" />
  <line x1={-4} y1={11} x2={4} y2={11} class="thick selection" />
  <line x1={-2} y1={14} x2={2} y2={14} class="thick selection" />
</g>

<!-- Stud bolt at the origin — the pin, the wire attachment point -->
{@render studTerminal({ x: 0, y: 0, size: 4, pinId })}

<!-- Label above the stud, then the reference chip: `data-portal-reference`
     tells the editor this symbol draws the reference (and makes it followable
     in View). The tint follows the wire's color (`data-connected-pin-id`). -->
{#if portalReference}
  <text class="label" x={chipX - chipGap} y={labelY} text-anchor="end" dominant-baseline="auto">
    {label}
  </text>
  <g data-portal-reference={portalReference}>
    <rect
      x={chipX}
      y={labelCenterY - chipHeight / 2}
      width={chipWidth}
      height={chipHeight}
      rx={1.5}
      class="tint borderless"
      data-connected-pin-id={pinId}
    />
    <text
      class="reference"
      x={chipX + chipWidth / 2}
      y={labelCenterY}
      text-anchor="middle"
      dominant-baseline="central"
    >
      {portalReference}
    </text>
  </g>
{:else}
  <text class="label" x={0} y={labelY} text-anchor="middle" dominant-baseline="auto">
    {label}
  </text>
{/if}
