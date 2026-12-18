<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // P-lead on the left, toward the key switch; the case grounds through the
  // engine and has no terminal.
  const radius = 20;
</script>

<!-- Footprint: the circle and its terminal. -->
<rect x={-radius - 1} y={-radius - 1} width={2 * radius + 2} height={2 * radius + 2} class="area" />

<circle cx="0" cy="0" r={radius} class="opaque selection" />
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

<circle cx={-radius} cy="0" r="1" class="opaque" data-pin-id="P" data-pin-dir="left" />
<UprightText class="pin" x0={-22} x180={-22} y0={-4} y180={-4} text-anchor="end">P</UprightText>

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={-radius - 3}
    x180={0}
    y180={-radius - 7}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    y0={-radius - 10}
    x180={0}
    y180={-radius - 14}
    text-anchor="middle"
  >
    {device.part}
  </UprightText>
{/if}
