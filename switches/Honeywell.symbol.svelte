<script lang="ts">
  import { SwitchPole, UprightText } from '@harnessery/sdk';
  import type { SymbolDevice } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // The variant's pins arrive in `device.pins`; the part number (the
  // definition's, which wins over the instance's) says whether the poles have
  // a center position or are tied. Kept in step with the generator's table.
  const CENTER_PARTS = ['2TL1-1'];
  const TIED_PARTS = ['2TL1-10'];

  const part = $derived(device.part ?? '');
  const pins = $derived(
    Object.fromEntries(Object.keys(device.pins).map((pin) => [pin, true])) as Record<
      string,
      boolean
    >,
  );
  const dualPole = $derived(pins[5]);
  const center = $derived(CENTER_PARTS.includes(part));
  const tied = $derived(TIED_PARTS.includes(part));
  const y0 = $derived(dualPole ? 22.5 : 12.5);
</script>

<rect
  x={-16}
  y={dualPole ? -20 : -10}
  width={32}
  height={dualPole ? 40 : 20}
  class="opaque selection"
/>

<!-- Footprint (hit target + geometry box): the body rect padded a unit past
     the pin row, so a wire clearing the footprint is clear of the pins too. -->
<rect x={-17} y={dualPole ? -21 : -11} width={34} height={dualPole ? 42 : 22} class="area" />

{#if dualPole}
  <g transform="translate(0, -10)">
    <SwitchPole
      arrow={center ? 'center' : 'up'}
      polePin={2}
      topPin={pins[1] ? 1 : undefined}
      bottomPin={pins[3] ? 3 : undefined}
      tie={tied ? 'top' : undefined}
    />
  </g>
  <g transform="translate(0, 10)">
    <SwitchPole
      arrow={center ? 'center' : 'up'}
      polePin={5}
      topPin={pins[4] ? 4 : undefined}
      bottomPin={pins[6] ? 6 : undefined}
      tie={tied ? 'bottom' : undefined}
    />
  </g>
{:else}
  <SwitchPole
    arrow={center ? 'center' : 'up'}
    polePin={2}
    topPin={pins[1] ? 1 : undefined}
    bottomPin={pins[3] ? 3 : undefined}
  />
{/if}

{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-y0} y180={y0} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}
{#if part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    {y0}
    y180={-y0}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {part}
  </UprightText>
{/if}
