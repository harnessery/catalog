<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { Stud, UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();
</script>

<!-- The shunt renders as a body rectangle with the current-path studs mounted
     on the left/right body edges (like Contactor / BCAlternator / MZ30) and
     the sense terminals as pin circles at the top boundary (like Contactor's
     X1/X2 or MZ30's molex pins). No leads: a wire attaches directly at a stud
     or a sense pin circle. -->

<!-- Footprint for selections: covers the whole symbol (body, studs, sense pins,
     label, part) with a margin so clicks land on the device even on the thin
     pin strokes. -->
<rect x="-18" y="-15" width="36" height="31" class="area" />

<!-- Body: the shunt bar -->
<rect x="-12" y="-5" width="24" height="10" class="opaque selection" />

<!-- Studs: current path in/out, mounted on the left/right body edges -->
<Stud x={-12} y={0} size={4} pinId="STUD1" dir="left" />
<Stud x={12} y={0} size={4} pinId="STUD2" dir="right" />

<!-- Sense terminals: pin circles at the top boundary -->
<circle cx={-6} cy={-5} r="1" class="opaque" data-pin-id="SHUNT1" data-pin-dir="up" />
<circle cx={6} cy={-5} r="1" class="opaque" data-pin-id="SHUNT2" data-pin-dir="up" />

{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-8} y180={8} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={8}
    y180={-8}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
