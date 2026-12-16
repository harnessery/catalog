<script lang="ts">
  import type { PortalFacing, SymbolDevice } from '@harnessery/sdk';

  let {
    portalPin,
    side: facing,
    glued,
  }: {
    device: SymbolDevice;
    portalPin?: string;
    // The peer pin's intrinsic direction (which way its wire leaves the pin),
    // used only when this cap is glued onto that pin. A fixed glyph: a free
    // cap keeps the canonical flare-down pose instead of chasing the wire.
    // Absent (headless renders) → default pose: flare down.
    side?: PortalFacing;
    // Whether the cap is glued onto the visible peer pin (no wire waypoints).
    glued?: boolean;
  } = $props();

  const SIDE_ANGLE = { right: 0, down: 90, left: 180, up: 270 } as const;

  const pinId = $derived(portalPin ?? '1');

  // The flare's rotation: rotate(0) = flare down (the canonical pose, used
  // whenever the cap is free), 180 = up, -90 = right, 90 = left — the stem +
  // triangle point along the glued peer pin's intrinsic direction, away from
  // the wire leaving it. No side (headless render) → the canonical
  // pose.
  const angle = $derived.by(() => {
    if (!glued) {
      return 0;
    }
    const side = SIDE_ANGLE[facing ?? 'down'];
    return side === 0 ? -90 : side === 90 ? 0 : side === 180 ? 90 : 180;
  });
</script>

<!-- Backshell flare (wire stem + downward-pointing triangle with "S") in its
     canonical down pose; a glued cap rotates it so the flare points along the
     peer pin's intrinsic direction, away from the wire. The pin stays at the
     origin. The "S" is counter-rotated about the flare centre so it reads
     upright in every pose. -->
<g transform="rotate({angle})">
  <!-- Footprint for selections -->
  <rect x={-5.5} y={-0.5} width={11} height={12} class="area" />

  <!-- Wire stem from the pin at the origin down to the triangle's top edge -->
  <path d="M0,0 V2" class="selection wire-thickness tag-color" data-connected-pin-id={pinId} />
  <!-- Downward-pointing triangle (flat base on top, apex at bottom) with "S" -->
  <path d="M-5,2 L5,2 L0,10 Z" class="opaque selection" />
  <text
    class="caption"
    x={0}
    y={5}
    text-anchor="middle"
    dominant-baseline="central"
    transform="rotate({-angle}, 0, 5)"
  >
    S
  </text>
</g>
<circle cx="0" cy="0" r="1" class="transparent" data-pin-id={pinId} />
