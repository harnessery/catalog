<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=PowerFeed hash=989ca8a7 -->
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

  // A placeholder: a dashed box, to be replaced, with the power arrow and a
  // "?" in it. The pin is above the box, its wire leaving upward.
  const pinId = $derived(portalPin ?? '1');
  const label = $derived(device.label ?? '?');

  // The glyph on the pin's line, the "?" beside it.
  const box = { x: -6, y: -3, width: 20, height: 12 };
  const pinY = -10;
  const questionX = 8;
  const middleY = box.y + box.height / 2;
  // The label right of the box; below it at rotation 90, above it at 270.
  const labelGap = 2;
</script>

<!-- Footprint: the box and the pin above it. -->
<rect
  x={box.x - 1}
  y={pinY - 1}
  width={box.width + 2}
  height={box.y + box.height - pinY + 2}
  class="area"
/>

<path
  d="M0,{pinY} V{box.y}"
  class="selection wire-thickness tag-color"
  data-connected-pin-id={pinId}
/>
<rect
  x={box.x}
  y={box.y}
  width={box.width}
  height={box.height}
  rx={1.5}
  class="opaque selection"
  stroke-dasharray="2 1"
/>
<!-- The arrow points up the wire, to the bus that will feed it. -->
<path d="M-2.5,1 L0,-3 L2.5,1 M0,-3 V7" class="selection" />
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
