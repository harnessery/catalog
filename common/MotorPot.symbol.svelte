<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // Mirrored, the drawing flips left to right: the wires leave on the left, in
  // the same order top to bottom. Text is placed at the flipped x, not flipped.
  const side = $derived(mirror ? -1 : 1);

  // The position potentiometer's pins are found by signal: POS_HI and POS_LO
  // are the track ends, POS the wiper. The first two other pins are the motor.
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

  // Leads run out to a pin column far enough out for the longest wire name
  // written over them, on a 5-unit grid.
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
</script>

<!-- Motor with a position potentiometer: an actuator (trim servo, flap motor)
     whose motor drives the pot's wiper (the dashed link). Every wire leaves on
     the right (the left, mirrored), named with its pin (usually the wire
     color). -->
<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <!-- Potentiometer track, ends bent toward the pin column -->
  <path d="M0,0 V{POT_TOP} l3,1 l-6,2 l6,2 l-6,2 l6,2 l-6,2 l6,2 l-3,1 V20" class="selection" />

  <!-- Wiper arrow -->
  <path d="M6,{WIPER_Y - 1.5} l-2.5,1.5 l2.5,1.5" class="selection" />

  <!-- Motor -->
  <circle cx={MOTOR_X} cy={MOTOR_Y} r={MOTOR_RADIUS} class="opaque selection" />

  <!-- Mechanical link: the motor moves the wiper -->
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

  <!-- Footprint (hit target + geometry box): the motor, the pot and the leads,
     padded past the pin column. -->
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
  x180={side * MOTOR_X}
  y0={MOTOR_Y}
  y180={MOTOR_Y}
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
    x180={(side * pinX) / 2}
    y0={-28}
    y180={28}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={(side * pinX) / 2}
    x180={(side * pinX) / 2}
    y0={25}
    y180={-25}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
