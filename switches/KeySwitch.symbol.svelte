<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // A five-position magneto and start key switch drawn as its contact table:
  // a column per position, a row per contact, a dot where the contact is
  // closed. Power comes in on the left (BAT, and GND for the P-leads); the
  // outputs leave on the right (START, and the L and R P-leads).
  const halfWidth = 50;
  const top = -32;
  const bottom = 38;
  const inner = 34;
  const positions = [
    { name: 'OFF', x: -28 },
    { name: 'R', x: -14 },
    { name: 'L', x: 0 },
    { name: 'BOTH', x: 14 },
    { name: 'START', x: 28 },
  ];
  // Each row: its y, its left and right pins, and the positions it is closed in.
  const rows = [
    { y: -10, closed: ['START'] },
    { y: 10, closed: ['OFF', 'R'] },
    { y: 30, closed: ['OFF', 'L', 'START'] },
  ];
  const headerY = -22;
</script>

<rect x={-halfWidth} y={top} width={2 * halfWidth} height={bottom - top} class="opaque selection" />
<!-- Footprint (hit target + geometry box): the box, a unit past the pins on
     its edges. -->
<rect
  x={-halfWidth - 1}
  y={top - 1}
  width={2 * halfWidth + 2}
  height={bottom - top + 2}
  class="area"
/>

<!-- The positions, as column heads. -->
{#each positions as position (position.name)}
  <UprightText
    class="pin small"
    x0={position.x}
    y0={headerY}
    x180={position.x}
    y180={headerY}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {position.name}
  </UprightText>
{/each}

<!-- The contacts: a dotted row each, a dot where it is closed. -->
{#each rows as row (row.y)}
  <path d="M{-inner},{row.y} H{inner}" class="thin" stroke-dasharray="1 2" />
  {#each positions as position (position.name)}
    {#if row.closed.includes(position.name)}
      <circle cx={position.x} cy={row.y} r="1.8" class="solid" />
    {/if}
  {/each}
{/each}

<!-- Pin names sit just above their leads, on the screen, at every rotation:
     upside down, the copy is placed below the lead as drawn. -->

<!-- BAT to the START row (left), START out (right). -->
<path d="M{-halfWidth},-10 H{-inner}" />
<circle cx={-halfWidth} cy="-10" r="1" class="opaque" data-pin-id="BAT" data-pin-dir="left" />
<UprightText class="pin" x0={-47} x180={-47} y0={-13} y180={-7} text-anchor="start">
  BAT
</UprightText>
<path d="M{inner},-10 H{halfWidth}" />
<circle cx={halfWidth} cy="-10" r="1" class="opaque" data-pin-id="START" data-pin-dir="right" />
<UprightText class="pin" x0={47} x180={47} y0={-13} y180={-7} text-anchor="end">START</UprightText>

<!-- GND (left) to both P-lead rows. -->
<path d="M{-halfWidth},20 H{-inner} M{-inner},10 V30" />
<circle cx={-halfWidth} cy="20" r="1" class="opaque" data-pin-id="GND" data-pin-dir="left" />
<UprightText class="pin" x0={-47} x180={-47} y0={17} y180={23} text-anchor="start">GND</UprightText>

<!-- The P-leads out (right). -->
<path d="M{inner},10 H{halfWidth} M{inner},30 H{halfWidth}" />
<circle cx={halfWidth} cy="10" r="1" class="opaque" data-pin-id="L" data-pin-dir="right" />
<UprightText class="pin" x0={47} x180={47} y0={7} y180={13} text-anchor="end">L</UprightText>
<circle cx={halfWidth} cy="30" r="1" class="opaque" data-pin-id="R" data-pin-dir="right" />
<UprightText class="pin" x0={47} x180={47} y0={27} y180={33} text-anchor="end">R</UprightText>

<!-- The label above the box (below it, as drawn, when upside down, which is
     above on the screen); the part below. -->
{#if device.label}
  <UprightText class="label" x0={0} y0={top - 3} x180={0} y180={bottom + 4} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    y0={bottom + 3}
    x180={0}
    y180={top - 3}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
