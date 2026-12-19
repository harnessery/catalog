<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // Mirrored, the drawing flips left to right: the wiper on the left, the text
  // on the right. Text is placed at the flipped x, not flipped itself.
  const side = $derived(mirror ? -1 : 1);
  const anchor = $derived(mirror ? 'start' : 'end');

  const LINE = 7;

  // Label, resistance and part, top to bottom, on the side away from the wiper.
  const lines = $derived(
    [
      { text: device.label, kind: 'label' },
      { text: String(device.attributes.resistance ?? ''), kind: 'caption' },
      { text: device.part, kind: 'part' },
    ].filter((line): line is { text: string; kind: string } => Boolean(line.text)),
  );

  // Upright, centred on the screen, whichever way the track lies:
  // at 0° and 180° a column beside it; at 90° and 270° a stack across it, its
  // x centred with the text's width (the anchor is the column's).
  const placed = $derived(
    lines.map((line, index) => {
      const halfWidth = textWidth(line.text, 6) / 2;
      const across = (lines.length - index) * LINE;
      const below = (index + 1) * LINE;
      const y0 = (index - (lines.length - 1) / 2) * LINE;
      return {
        ...line,
        x0: side * -6,
        y0,
        x180: side * -6,
        y180: -y0,
        // 90°: the wiper below the track (above, mirrored), the text opposite.
        x90: mirror ? below : -across,
        y90: -side * halfWidth,
        // 270°: the wiper above the track (below, mirrored), the text opposite.
        x270: mirror ? across : -below,
        y270: side * halfWidth,
      };
    }),
  );
</script>

<!-- Potentiometer: ANSI zigzag track, lug 3 (clockwise end) on top, lug 1
     (counter-clockwise end) at the bottom, the wiper (lug 2) an arrow on the
     right (the left, mirrored). -->
<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <path d="M0,-7.5 L4,-6 L-4,-3 L4,0 L-4,3 L4,6 L0,7.5" class="selection" />

  <!-- Black leads at the wire's gauge; the wire's own color starts at the pin. -->
  <path d="M0,-7.5 V-10" class="selection wire-thickness" data-connected-pin-id="3" />
  <path d="M0,7.5 V10" class="selection wire-thickness" data-connected-pin-id="1" />
  <path d="M5.5,0 H10" class="selection wire-thickness" data-connected-pin-id="2" />
  <path d="M8,-1.5 l-2.5,1.5 l2.5,1.5" class="selection" />

  <circle cx="0" cy="-10" r="1" class="transparent" data-pin-id="3" data-pin-dir="up" />
  <circle cx="10" cy="0" r="1" class="transparent" data-pin-id="2" data-pin-dir="right" />
  <circle cx="0" cy="10" r="1" class="transparent" data-pin-id="1" data-pin-dir="down" />

  <!-- Footprint (hit target + geometry box): the track, its leads and the wiper
       lead, padded past the pins. -->
  <rect x={-5} y={-11} width={16} height={22} class="area" />
</g>

<!-- Lug numbers on the wiper side: 1 and 3 beside their pins, 2 beside the
     wiper lead. -->
{#each [{ pin: '3', y: -10 }, { pin: '1', y: 10 }] as lug (lug.pin)}
  <UprightText
    class="pin"
    x0={side * 4.5}
    y0={lug.y}
    x90={side * 4.5}
    y90={lug.y}
    x180={side * 4.5}
    y180={lug.y}
    x270={side * 4.5}
    y270={lug.y}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {lug.pin}
  </UprightText>
{/each}
<UprightText
  class="pin"
  x0={side * 8}
  y0={-2.5}
  x90={side * 8.5}
  y90={-3}
  x180={side * 8}
  y180={2.5}
  x270={side * 8.5}
  y270={3}
  text-anchor="middle"
  dominant-baseline="central"
>
  2
</UprightText>

{#each placed as line (line.kind)}
  <UprightText
    class={line.kind}
    x0={line.x0}
    y0={line.y0}
    x90={line.x90}
    y90={line.y90}
    x180={line.x180}
    y180={line.y180}
    x270={line.x270}
    y270={line.y270}
    text-anchor={anchor}
    dominant-baseline="central"
  >
    {line.text}
  </UprightText>
{/each}
