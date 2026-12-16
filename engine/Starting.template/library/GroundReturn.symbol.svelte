<!-- harnessery-symbol: source=github:harnessery/catalog commit=fdb2ced267920d658abb2bbe0cd19332278f40f2 name=GroundReturn hash=e9e1697f -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let {
    device,
    portalPin,
  }: {
    device: SymbolDevice;
    portalPin?: string;
  } = $props();

  // A placeholder: a dashed box, to be replaced, with the ground symbol and a
  // "?" in it. The pin is above the box, its wire leaving upward.
  const pinId = $derived(portalPin ?? '1');
  const label = $derived(device.label ?? '?');

  // The box, below the pin: the glyph on the pin's line, the "?" beside it.
  const box = { x: -6, y: -3, width: 20, height: 12 };
  const pinY = -6;
  const questionX = 8;
  const middleY = box.y + box.height / 2;
  // The label: right of the box, or below it (rotated 90) or above it
  // (rotated 270), starting at the box's left edge.
  const labelGap = 2;
</script>

<!-- Footprint for selections: the box and the pin above it -->
<rect
  x={box.x - 1}
  y={pinY - 1}
  width={box.width + 2}
  height={box.y + box.height - pinY + 2}
  class="area"
/>

<!-- The lead from the pin to the box, where the wire's own color starts. -->
<path
  d="M0,{pinY} V{box.y}"
  class="selection wire-thickness tag-color"
  data-connected-pin-id={pinId}
/>
<!-- The dashed box: unfinished, to be replaced with a real pin. -->
<rect
  x={box.x}
  y={box.y}
  width={box.width}
  height={box.height}
  rx={1.5}
  class="opaque selection"
  stroke-dasharray="2 1"
/>
<!-- The ground symbol: a stem from the box edge down to three bars. -->
<path d="M0,-3 V2 M-3,2 H3 M-2,3.5 H2 M-1,5 H1" class="selection" />
<UprightText
  class="biglabel"
  x0={questionX}
  y0={middleY}
  x90={questionX}
  y90={middleY}
  x180={questionX}
  y180={middleY}
  x270={questionX}
  y270={middleY}
  text-anchor="middle"
  dominant-baseline="central"
>
  ?
</UprightText>
<circle cx="0" cy={pinY} r="1" class="transparent" data-pin-id={pinId} data-pin-dir="up" />

<UprightText
  class="label"
  x0={box.x + box.width + labelGap}
  y0={middleY}
  x90={box.x + box.width + labelGap + 3}
  y90={box.y + box.height}
  x180={box.x + box.width + labelGap}
  y180={middleY}
  x270={box.x + box.width + labelGap + 3}
  y270={box.y}
  text-anchor="start"
  dominant-baseline="central"
>
  {label}
</UprightText>
