<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=GroundStud hash=2188ca12 -->
<script lang="ts">
  import type { PortalFacing, SymbolDevice } from '@harnessery/sdk';
  import { textWidth } from '@harnessery/sdk';

  // The label: 6px (`label`), its glyphs centered about 2.2 above the baseline.
  const labelFontSize = 6;
  const labelCenterAboveBaseline = 2.2;
  // The reference chip, as a pill's reference segment: 4.5px bold monospace,
  // 2.5px padding each side, 10px minimum length; 6px high.
  const referenceFontSize = 4.5;
  const referencePadding = 2.5;
  const minReferenceLength = 10;
  const chipHeight = 6;
  const chipGap = 1.5;
  const studSize = 4;
  const studHalfWidth = studSize * (Math.sqrt(3) / 2);
  const studHalfSide = studSize * 0.5;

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
    // keeps the flare down rather than chase its wire. Absent → down.
    side?: PortalFacing;
    // Whether the cap is glued onto the visible peer pin (no wire waypoints).
    glued?: boolean;
    // Where the ground point is drawn ("2·D1"): a tinted chip after the label.
    portalReference?: string;
  } = $props();

  const SIDE_ANGLE = { right: 0, down: 90, left: 180, up: 270 } as const;

  const pinId = $derived(portalPin ?? '1');
  const label = $derived(`${device.label ?? '?'}:${portalPin ?? '?'}`);

  // The flare's rotation: 0 = down, 180 = up, -90 = right, 90 = left; a glued
  // cap's bars point away from the wire leaving the peer pin.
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

  // With a reference, the line (label, then chip) is centered over the stud.
  // The label is end-anchored against the chip, so a fallback font only
  // shifts the line, never overlaps the chip.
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

  // The footprint with a reference: the stud and flare in their pose (the
  // flare reaches 14 from the stud, 6 either side) and the label line.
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

{#if portalReference}
  <rect
    x={referenceFootprint.x}
    y={referenceFootprint.y}
    width={referenceFootprint.width}
    height={referenceFootprint.height}
    class="area"
  />
{/if}

<!-- The ground flare, drawn down and rotated into its pose. -->
<g transform="rotate({angle})">
  {#if !portalReference}
    <rect x={-5.2} y={-4} width={10.4} height={18} class="area" />
  {/if}
  <path d="M0,4 V8" class="thick selection" />
  <line x1={-6} y1={8} x2={6} y2={8} class="thick selection" />
  <line x1={-4} y1={11} x2={4} y2={11} class="thick selection" />
  <line x1={-2} y1={14} x2={2} y2={14} class="thick selection" />
</g>

<!-- The stud bolt: the pin, where the wire attaches. -->
<circle cx={0} cy={0} r={studSize} class="opaque selection" data-pin-id={pinId} />
<polygon
  points={`0,${-studSize} ${studHalfWidth},${-studHalfSide} ${studHalfWidth},${studHalfSide} 0,${studSize} ${-studHalfWidth},${studHalfSide} ${-studHalfWidth},${-studHalfSide}`}
/>
<circle cx={0} cy={0} r={studSize * 0.5} class="solid" />

<!-- The label, then the chip: `data-portal-reference` marks the reference
     this symbol draws (followable in View); the tint follows the wire's
     color (`data-connected-pin-id`). -->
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
