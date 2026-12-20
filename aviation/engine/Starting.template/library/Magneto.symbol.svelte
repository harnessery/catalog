<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=Magneto hash=0dccef73 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // P-lead on the left (the right, mirrored), toward the key switch; the case
  // grounds through the engine and has no terminal. Text is placed at the
  // flipped x, not flipped itself.
  const side = $derived(mirror ? -1 : 1);
  const radius = 20;

  // Label and part above the circle, or below it when the P-lead leaves up.
  const above = { label: -radius - 3, part: -radius - 10 };
  const below = { label: radius + 7, part: radius + 14 };
  // At 90° the P-lead leaves up (down, mirrored); at 270° the other way.
  const at90 = $derived(mirror ? above : below);
  const at270 = $derived(mirror ? below : above);
</script>

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <!-- Footprint: the circle and its terminal. -->
  <rect
    x={-radius - 1}
    y={-radius - 1}
    width={2 * radius + 2}
    height={2 * radius + 2}
    class="area"
  />

  <circle cx="0" cy="0" r={radius} class="opaque selection" />

  <circle cx={-radius} cy="0" r="1" class="opaque" data-pin-id="P" data-pin-dir="left" />
</g>

<UprightText
  class="biglabel"
  x0={0}
  y0={-3}
  x90={-3}
  y90={0}
  x180={0}
  y180={3}
  x270={3}
  y270={0}
  text-anchor="middle"
  dominant-baseline="central"
>
  MAG
</UprightText>
<!-- Spark gap under "MAG": one copy per rotation, to stay level with it. -->
{#each [0, 90, 180, 270] as rotation (rotation)}
  <g class="rot{rotation}" transform="rotate({(360 - rotation) % 360})">
    <path d="M-8,9 h4 M4,9 h4" />
    <path d="M-3,9 l2,-2.5 l2,5 l2,-2.5" />
  </g>
{/each}

<!-- "P" above the lead, beside it when the lead leaves up or down. -->
<UprightText
  class="pin"
  x0={side * -22}
  y0={-4}
  x90={mirror ? radius + 5 : -radius - 2}
  y90={side * 2}
  x180={side * -22}
  y180={-4}
  x270={mirror ? radius + 2 : -radius - 5}
  y270={-side * 2}
  text-anchor={mirror ? 'start' : 'end'}
>
  P
</UprightText>

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={above.label}
    x90={at90.label}
    y90={0}
    x180={0}
    y180={-radius - 7}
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
    x0={0}
    y0={above.part}
    x90={at90.part}
    y90={0}
    x180={0}
    y180={-radius - 14}
    x270={-at270.part}
    y270={0}
    text-anchor="middle"
  >
    {device.part}
  </UprightText>
{/if}
