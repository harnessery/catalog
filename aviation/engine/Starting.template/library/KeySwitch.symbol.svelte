<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=KeySwitch hash=75bd796e -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // A magneto and start key switch's face: positions clockwise, START springs
  // back; inputs left, outputs (START, L and R P-leads) right. Which contacts
  // close in each position is in the type's description. Mirrored, the
  // terminals swap sides but the face does not flip: its positions still turn
  // clockwise, as on the switch. Text is placed at the flipped x.
  const side = $derived(mirror ? -1 : 1);
  const bezel = 22;
  const pinX = 50;
  const positions = [
    { name: 'OFF', angle: -60 },
    { name: 'R', angle: -30 },
    { name: 'L', angle: 0 },
    { name: 'BOTH', angle: 30 },
    { name: 'START', angle: 60 },
  ];
  const nameRadius = 32;
  const tickInner = bezel;
  const tickOuter = bezel + 4;
  const point = (angle: number, radius: number) => {
    const radians = (angle * Math.PI) / 180;
    return { x: Math.sin(radians) * radius, y: -Math.cos(radians) * radius };
  };
  const arc = (from: number, to: number, radius: number) => {
    const start = point(from, radius);
    const end = point(to, radius);
    const sweep = to > from ? 1 : 0;
    return `M${start.x},${start.y} A${radius},${radius} 0 0,${sweep} ${end.x},${end.y}`;
  };
  // Each lead runs level from the bezel's edge.
  const terminals = [
    { pin: 'BAT', side: -1, y: 0 },
    { pin: 'GND', side: -1, y: 10 },
    { pin: 'START', side: 1, y: 0 },
    { pin: 'L', side: 1, y: 10 },
    { pin: 'R', side: 1, y: 20 },
  ];
  const edgeX = (y: number) => Math.sqrt(Math.max(0, bezel * bezel - y * y));
  // START springs back toward BOTH: an arrowed arc inside the bezel.
  const springRadius = 15;
  const springEnd = point(38, springRadius);
  const top = -nameRadius - 4;
  // At 90° and 270° the position names face the screen's right and left, so
  // the label goes on the other side; end-anchored (start, mirrored), the
  // text that grows toward the face starts a label width out.
  const labelWidth = $derived(device.label ? textWidth(device.label, 6) : 0);
</script>

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <circle cx="0" cy="0" r={bezel} class="opaque selection" />
  <!-- Footprint: the bezel, the position names and the terminals. -->
  <rect x={-pinX - 1} y={top - 1} width={2 * pinX + 2} height={bezel - top + 2} class="area" />

  <!-- The keyhole -->
  <circle cx="0" cy="0" r="3" />
  <path d="M-1,1 V7 H1 V1" class="solid" />

  {#each terminals as terminal (terminal.pin)}
    {@const x = terminal.side * pinX}
    <path d="M{terminal.side * edgeX(terminal.y)},{terminal.y} H{x}" />
    <circle
      cx={x}
      cy={terminal.y}
      r="1"
      class="opaque"
      data-pin-id={terminal.pin}
      data-pin-dir={terminal.side < 0 ? 'left' : 'right'}
    />
  {/each}
</g>

<!-- The face's ticks, names and spring, unmirrored. -->
{#each positions as position (position.name)}
  {@const inner = point(position.angle, tickInner)}
  {@const outer = point(position.angle, tickOuter)}
  {@const label = point(position.angle, nameRadius)}
  <path d="M{inner.x},{inner.y} L{outer.x},{outer.y}" />
  <UprightText
    class="pin small"
    x0={label.x}
    y0={label.y}
    x90={label.x}
    y90={label.y}
    x180={label.x}
    y180={label.y}
    x270={label.x}
    y270={label.y}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {position.name}
  </UprightText>
{/each}
<path d={arc(56, 38, springRadius)} class="thin" />
<path
  d="M{springEnd.x},{springEnd.y} l1.6,-1.4 M{springEnd.x},{springEnd.y} l2.1,1.0"
  class="thin"
/>

{#each terminals as terminal (terminal.pin)}
  {@const x = side * terminal.side * pinX}
  {@const inward = side * terminal.side < 0 ? 'start' : 'end'}
  <UprightText
    class="pin"
    x0={x - side * terminal.side * 2}
    y0={terminal.y - 3}
    x180={x - side * terminal.side * 2}
    y180={terminal.y + 3}
    text-anchor={inward}
  >
    {terminal.pin}
  </UprightText>
{/each}

<!-- The label clear of the position names and the leads at every rotation. -->
{#if device.label}
  <UprightText
    class="label"
    x0={side * (-bezel - 2)}
    y0={top - 2}
    x90={4}
    y90={bezel + 6 + (mirror ? labelWidth : 0)}
    x180={side * (bezel + 2)}
    y180={-top + 2 - 6}
    x270={-4}
    y270={bezel + 4 + (mirror ? 0 : labelWidth)}
    text-anchor={mirror ? 'start' : 'end'}
  >
    {device.label}
  </UprightText>
{/if}
