<script lang="ts">
  import type { PortalFacing, SymbolDevice } from '@harnessery/sdk';

  let {
    portalPin,
    side: facing,
    glued,
  }: {
    device: SymbolDevice;
    portalPin?: string;
    // The peer pin's intrinsic direction, used only when glued: a free cap
    // keeps the flare down rather than chase its wire. Absent → down.
    side?: PortalFacing;
    // Whether the cap is glued onto the visible peer pin (no wire waypoints).
    glued?: boolean;
  } = $props();

  const SIDE_ANGLE = { right: 0, down: 90, left: 180, up: 270 } as const;

  const pinId = $derived(portalPin ?? '1');

  // The flare's rotation: 0 = down, 180 = up, -90 = right, 90 = left; a glued
  // cap's flare points away from the wire leaving the peer pin.
  const angle = $derived.by(() => {
    if (!glued) {
      return 0;
    }
    const side = SIDE_ANGLE[facing ?? 'down'];
    return side === 0 ? -90 : side === 90 ? 0 : side === 180 ? 90 : 180;
  });
</script>

<!-- The flare (a stem in the wire's color, a triangle with "S"), drawn down and
     rotated into its pose; the "S" is counter-rotated to stay upright. -->
<g transform="rotate({angle})">
  <rect x={-5.5} y={-0.5} width={11} height={12} class="area" />
  <path d="M0,0 V2" class="selection wire-thickness tag-color" data-connected-pin-id={pinId} />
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
