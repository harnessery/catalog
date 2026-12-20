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
  // The socket is at the origin, the pin at x=-10 (mirrored, x=10), both on
  // the grid; the band between them is centred at x=-5.
  const areaWidth = $derived((pinArea ? 7 : 0) + (socketArea ? 7 : 0));
  const areaLeft = $derived(pinArea ? -12 : -5);
  const areaX = $derived(mirror ? -(areaLeft + areaWidth) : areaLeft);

  // Lying (90° and 270°), the rows run across the screen: the label left of
  // them and the part right, centred (both are middle-anchored) on the band
  // between pin and socket (x = -5, mirrored 5). The shifts put the label's
  // text-bottom and the part's hanging baseline level with that middle.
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
      d="M{-10 * side},{y} H{-5 * side} M{-8 * side},{y - 2} l{3 * side},2 l{-3 * side},2"
      class="selection"
    />
    {@render number(-12 * side, y, pinAnchor, suffix)}
  {/if}

  {#if socket}
    <!-- An opening (>--), shorter than the pin's line: outward fins make a line
         look longer (Müller-Lyer). -->
    <path
      d="M{-3 * side},{y} H0 M{-6 * side},{y - 2} l{3 * side},2 l{-3 * side},2"
      class="selection"
    />
    <circle
      cx={0}
      cy={y}
      r={1}
      class="transparent"
      data-pin-id={`socket.${suffix}`}
      data-pin-dir={socketDirection}
    />
    {@render number(2 * side, y, socketAnchor, suffix)}
  {/if}

  {#if named}
    <UprightText
      class="pin small"
      x0={-5 * side}
      x180={-5 * side}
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
    x0={-5 * side}
    y0={top - 10}
    x90={-5 * side + LABEL_SHIFT}
    y90={middle + labelReach}
    x180={-5 * side}
    y180={bottom + 10}
    x270={-5 * side - LABEL_SHIFT}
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
    x0={-5 * side}
    y0={bottom + 5}
    x90={-5 * side + PART_SHIFT}
    y90={middle - partReach}
    x180={-5 * side}
    y180={top - 5}
    x270={-5 * side - PART_SHIFT}
    y270={middle + partReach}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
