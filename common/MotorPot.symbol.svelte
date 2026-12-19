<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // Mirrored, the wires leave on the left; text is placed, not flipped.
  const side = $derived(mirror ? -1 : 1);

  // The pot's pins by signal (track ends POS_HI / POS_LO, wiper POS); the first
  // two other pins are the motor.
  const POT_SIGNALS = ['POS_HI', 'POS', 'POS_LO'];

  const pinBySignal = (signal: string): string | undefined =>
    Object.keys(device.pins).find((pinId) => device.pins[pinId]?.signal === signal);

  const potHigh = $derived(pinBySignal('POS_HI'));
  const potWiper = $derived(pinBySignal('POS'));
  const potLow = $derived(pinBySignal('POS_LO'));
  const motorPins = $derived(
    Object.keys(device.pins)
      .filter((pinId) => !POT_SIGNALS.includes(device.pins[pinId]?.signal ?? ''))
      .slice(0, 2),
  );

  const MOTOR_RADIUS = 6;
  const MOTOR_X = -6;
  const MOTOR_Y = -15;
  const POT_TOP = 3;
  const WIPER_Y = 10;

  // The pin column clears the longest pin name over the leads, on a 5-unit grid.
  const pinX = $derived(
    Math.max(
      20,
      Math.ceil(
        (6 + Math.max(0, ...Object.keys(device.pins).map((pinId) => textWidth(pinId, 5))) + 2) / 5,
      ) * 5,
    ),
  );

  interface Lead {
    pinId: string;
    y: number;
    fromX: number;
  }

  // At y = -20 and -10 the motor circle's right edge is at x = -6 + sqrt(36 - 25).
  const motorEdgeX = MOTOR_X + Math.sqrt(MOTOR_RADIUS ** 2 - 5 ** 2);

  const leads = $derived(
    [
      motorPins[0] === undefined ? undefined : { pinId: motorPins[0], y: -20, fromX: motorEdgeX },
      motorPins[1] === undefined ? undefined : { pinId: motorPins[1], y: -10, fromX: motorEdgeX },
      potHigh === undefined ? undefined : { pinId: potHigh, y: 0, fromX: 0 },
      potWiper === undefined ? undefined : { pinId: potWiper, y: WIPER_Y, fromX: 3.5 },
      potLow === undefined ? undefined : { pinId: potLow, y: 20, fromX: 0 },
    ].filter((lead): lead is Lead => lead !== undefined),
  );

  // Lying, label and part go on the side the wires do not leave: above at
  // 90°, below at 270° (the other way, mirrored), centred across the leads,
  // past the motor (the drawing's far edge from the pin column).
  const back = MOTOR_RADIUS - MOTOR_X;
  const above = { label: -back - 10, part: -back - 8 };
  const below = { label: back + 8, part: back + 10 };
  const at90 = $derived(mirror ? below : above);
  const at270 = $derived(mirror ? above : below);
</script>

<!-- An actuator (trim servo, flap motor) whose motor drives the pot's wiper. -->
<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <!-- Potentiometer track, ends bent toward the pin column -->
  <path d="M0,0 V{POT_TOP} l3,1 l-6,2 l6,2 l-6,2 l6,2 l-6,2 l6,2 l-3,1 V20" class="selection" />

  <path d="M6,{WIPER_Y - 1.5} l-2.5,1.5 l2.5,1.5" class="selection" />

  <circle cx={MOTOR_X} cy={MOTOR_Y} r={MOTOR_RADIUS} class="opaque selection" />

  <!-- The mechanical link to the wiper -->
  <path
    d="M{MOTOR_X},{MOTOR_Y + MOTOR_RADIUS} V{WIPER_Y} H-3.5"
    stroke-dasharray="1.5 1"
    class="selection"
  />

  {#each leads as lead (lead.pinId)}
    <path
      d="M{lead.fromX},{lead.y} H{pinX}"
      class="selection wire-thickness tag-color"
      data-connected-pin-id={lead.pinId}
    />
    <circle
      cx={pinX}
      cy={lead.y}
      r="1"
      class="transparent"
      data-pin-id={lead.pinId}
      data-pin-dir="right"
    />
  {/each}

  <!-- Footprint: padded past the pin column. -->
  <rect
    x={MOTOR_X - MOTOR_RADIUS - 1}
    y={MOTOR_Y - MOTOR_RADIUS - 1}
    width={pinX + 1 - (MOTOR_X - MOTOR_RADIUS - 1)}
    height={21 - (MOTOR_Y - MOTOR_RADIUS - 1)}
    class="area"
  />
</g>

<UprightText
  class="caption"
  x0={side * MOTOR_X}
  y0={MOTOR_Y}
  x90={side * MOTOR_X}
  y90={MOTOR_Y}
  x180={side * MOTOR_X}
  y180={MOTOR_Y}
  x270={side * MOTOR_X}
  y270={MOTOR_Y}
  text-anchor="middle"
  dominant-baseline="central"
>
  M
</UprightText>

{#each leads as lead (lead.pinId)}
  <UprightText
    class="pin"
    x0={side * (pinX - 1)}
    x180={side * (pinX - 1)}
    y0={lead.y - 1}
    y180={lead.y + 1}
    text-anchor={mirror ? 'start' : 'end'}
  >
    {lead.pinId}
  </UprightText>
{/each}

{#if device.label}
  <UprightText
    class="label"
    x0={(side * pinX) / 2}
    y0={-28}
    x90={at90.label}
    y90={0}
    x180={(side * pinX) / 2}
    y180={28}
    x270={-at270.label}
    y270={0}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={(side * pinX) / 2}
    y0={25}
    x90={at90.part}
    y90={0}
    x180={(side * pinX) / 2}
    y180={-25}
    x270={-at270.part}
    y270={0}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
