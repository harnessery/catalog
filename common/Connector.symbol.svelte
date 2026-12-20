<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let {
    device,
    pinOrder,
    mirror = false,
  }: {
    device: SymbolDevice;
    pinOrder?: string[];
    // Flips left to right (pins right, sockets left); text is placed, not flipped.
    mirror?: boolean;
  } = $props();

  const side = $derived(mirror ? -1 : 1);
  const pinDirection = $derived(mirror ? 'right' : 'left');
  const socketDirection = $derived(mirror ? 'left' : 'right');
  const pinAnchor = $derived<'start' | 'end'>(mirror ? 'start' : 'end');
  const socketAnchor = $derived<'start' | 'end'>(mirror ? 'end' : 'start');

  const pinCount = $derived(Number(device.attributes.pinCount ?? 0));

  // Row order as suffixes: socket.N pairs with pin.N, so the pins' order, then
  // any socket whose pin it lacks (a removed pin side); 1..N without `pinOrder`.
  const positionOrder = $derived.by(() => {
    if (!pinOrder) {
      return Array.from({ length: pinCount }, (_, idx) => idx + 1);
    }
    const suffixes: number[] = [];
    for (const side of ['pin', 'socket']) {
      for (const pinId of pinOrder) {
        const match = /^(pin|socket)\.(\d+)$/.exec(pinId);
        if (match?.[1] === side && !suffixes.includes(Number(match[2]))) {
          suffixes.push(Number(match[2]));
        }
      }
    }
    return suffixes;
  });

  // One row per position with a pin given, closing up over the rest.
  const rows = $derived(
    positionOrder
      .map((suffix) => ({
        suffix,
        pin: Object.hasOwn(device.pins, `pin.${suffix}`),
        socket: Object.hasOwn(device.pins, `socket.${suffix}`),
      }))
      .filter((row) => row.pin || row.socket),
  );

  // Rows 10 apart from the origin's row, so they stay on the grid with the
  // origin whatever their count; an even count sits 5 below centre.
  const top = $derived(-10 * Math.floor(Math.max(rows.length - 1, 0) / 2));
  const bottom = $derived(top + 10 * Math.max(rows.length - 1, 0));
  const middle = $derived((top + bottom) / 2);
  const halfHeight = $derived(rows.length * 5);

  // A side's half of the footprint is there when a pin of that side is drawn
  // (both halves when none is, so the footprint keeps a width).
  const pinDrawn = $derived(rows.some((row) => row.pin));
  const socketDrawn = $derived(rows.some((row) => row.socket));
  const pinArea = $derived(pinDrawn || !socketDrawn);
  const socketArea = $derived(socketDrawn || !pinDrawn);
  // The pin is at x=-10, the socket at x=10 (mirrored, the other way round),
  // both on the grid, with the band between them centred on the origin. The
  // pin's arrowhead reaches x=1, so a pin side alone ends at x=2.
  const areaLeft = $derived(pinArea ? -12 : 0);
  const areaWidth = $derived((socketArea ? 12 : 2) - areaLeft);
  const areaX = $derived(mirror ? -(areaLeft + areaWidth) : areaLeft);

  // Text is centred on the halves drawn: the origin with both, else the
  // middle of the one side (x = -5 for the pins, 5 for the sockets).
  const textX = $derived(pinArea && socketArea ? 0 : (pinArea ? -5 : 5) * side);

  // Lying (90° and 270°), the rows run across the screen: the label left of
  // them and the part right, centred (both are middle-anchored) on textX. The
  // shifts put the label's text-bottom and the part's hanging baseline level
  // with that middle.
  const labelReach = $derived(halfHeight + 4 + textWidth(device.label ?? '', 6) / 2);
  const partReach = $derived(halfHeight + 4 + textWidth(device.part ?? '', 6) / 2);
  const LABEL_SHIFT = 2.5;
  const PART_SHIFT = -2.5;
</script>

{#snippet number(x: number, y: number, anchor: 'start' | 'end', suffix: number)}
  <UprightText
    class="pin"
    x0={x}
    x180={x}
    y0={y - 3}
    y180={y + 3}
    text-anchor={anchor}
    dominant-baseline="central"
  >
    {suffix}
  </UprightText>
{/snippet}

<rect x={areaX} y={top - 15} width={areaWidth} height={bottom - top + 30} class="area" />

{#each rows as { suffix, pin, socket }, idx (suffix)}
  {@const y = top + 10 * idx}
  <!-- A pin without a signal name carries its number (the generator's default). -->
  {@const signal = device.pins[`pin.${suffix}`]?.signal ?? device.pins[`socket.${suffix}`]?.signal}
  {@const named = signal !== undefined && signal !== '' && signal !== String(suffix)}

  {#if pin}
    <circle
      cx={-10 * side}
      cy={y}
      r={1}
      class="transparent"
      data-pin-id={`pin.${suffix}`}
      data-pin-dir={pinDirection}
    />
    <!-- An arrowhead toward the socket side; the pin at the line's end. -->
    <path
      d="M{-10 * side},{y} H{side} M{-2 * side},{y - 2} l{3 * side},2 l{-3 * side},2"
      class="selection"
    />
    {@render number(-12 * side, y, pinAnchor, suffix)}
  {/if}

  {#if socket}
    <!-- An opening (>--), shorter than the pin's line: outward fins make a line
         look longer (Müller-Lyer). -->
    <path
      d="M{3 * side},{y} H{10 * side} M0,{y - 2} l{3 * side},2 l{-3 * side},2"
      class="selection"
    />
    <circle
      cx={10 * side}
      cy={y}
      r={1}
      class="transparent"
      data-pin-id={`socket.${suffix}`}
      data-pin-dir={socketDirection}
    />
    {@render number(12 * side, y, socketAnchor, suffix)}
  {/if}

  {#if named}
    <UprightText
      class="pin small"
      x0={textX}
      x180={textX}
      y0={y - 3}
      y180={y + 3}
      text-anchor="middle"
    >
      {signal}
    </UprightText>
  {/if}
{/each}

{#if device.label}
  <UprightText
    class="label"
    x0={textX}
    y0={top - 10}
    x90={textX + LABEL_SHIFT}
    y90={middle + labelReach}
    x180={textX}
    y180={bottom + 10}
    x270={textX - LABEL_SHIFT}
    y270={middle - labelReach}
    text-anchor="middle"
    dominant-baseline="text-bottom"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={textX}
    y0={bottom + 5}
    x90={textX + PART_SHIFT}
    y90={middle - partReach}
    x180={textX}
    y180={top - 5}
    x270={textX - PART_SHIFT}
    y270={middle + partReach}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
