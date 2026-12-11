<script lang="ts">
  import { SwitchPole, UprightText } from '@harnessery/sdk';
  import type { SymbolDevice } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  const poles = $derived(Number(device.attributes.poles ?? 1));
  const dualPole = $derived(poles === 2);
  const throwType = $derived(String(device.attributes.throw ?? 'single'));
  const doubleThrow = $derived(throwType === 'double');
  const momentary = $derived(device.attributes.momentary === true);

  const stackHeight = $derived(dualPole ? 40 : 20);
  const y0 = $derived(dualPole ? 22.5 : 12.5);
</script>

<rect x={-16} y={-stackHeight / 2} width={32} height={stackHeight} class="opaque selection" />

<!-- Footprint (hit target + geometry box): the body rect padded a unit past
     the pin row, so a wire clearing the footprint is clear of the pins too. -->
<rect x={-17} y={-stackHeight / 2 - 1} width={34} height={stackHeight + 2} class="area" />

{#if dualPole}
  <g transform="translate(0, -10)">
    <SwitchPole
      arrow="up"
      polePin={2}
      topPin={doubleThrow ? 1 : undefined}
      bottomPin={3}
      bottomMomentary={momentary}
    />
  </g>
  <g transform="translate(0, 10)">
    <SwitchPole
      arrow="up"
      polePin={5}
      topPin={doubleThrow ? 4 : undefined}
      bottomPin={6}
      bottomMomentary={momentary}
    />
  </g>
{:else}
  <SwitchPole
    arrow="up"
    polePin={2}
    topPin={doubleThrow ? 1 : undefined}
    bottomPin={3}
    bottomMomentary={momentary}
  />
{/if}

{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-y0} y180={y0} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}

{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    {y0}
    y180={-y0}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
