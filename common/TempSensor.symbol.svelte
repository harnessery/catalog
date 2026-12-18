<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // A two-lead temperature sensor (thermistor or RTD), no polarity: both leads
  // on the left, 10 apart, the type's two pins in its order, top then bottom.
  const pinIds = $derived(Object.keys(device.pins));

  const PIN = 20;
  const BODY = 10;
  const SPREAD = 5;
  const HEIGHT = 8;
</script>

{#each pinIds.slice(0, 2) as pinId, index (pinId)}
  {@const y = index === 0 ? -SPREAD : SPREAD}
  <path
    d="M{-PIN},{y} H{-BODY}"
    class="selection wire-thickness tag-color"
    data-connected-pin-id={pinId}
  />
  <circle cx={-PIN} cy={y} r="1" class="transparent" data-pin-id={pinId} data-pin-dir="left" />
{/each}

<!-- The sensing element, crossed by the temperature slash, its foot level. -->
<rect x={-BODY} y={-HEIGHT} width={2 * BODY} height={2 * HEIGHT} class="opaque selection" />
<path d="M{-BODY - 4},{HEIGHT + 3} h3 L{BODY + 2},{-HEIGHT - 3}" class="selection" />

<!-- Footprint: leads, body and slash. -->
<rect
  x={-PIN - 1}
  y={-HEIGHT - 3.5}
  width={PIN + BODY + 3.5}
  height={2 * HEIGHT + 7}
  class="area"
/>

<!-- Name (and part) right of the body, so sensors stack in a column. -->
{#if device.label}
  <UprightText
    class="label"
    x0={BODY + 6}
    x180={BODY + 6}
    y0={device.part ? -1 : 0}
    y180={device.part ? 1 : 0}
    text-anchor="start"
    dominant-baseline={device.part ? undefined : 'central'}
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={BODY + 6}
    x180={BODY + 6}
    y0={1}
    y180={-1}
    text-anchor="start"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
