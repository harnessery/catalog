<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // A two-lead temperature sensor (thermistor or RTD), no polarity: the
  // type's two pins, in its order, left and right.
  const pinIds = $derived(Object.keys(device.pins));

  const PIN = 14;
  const BODY = 7;
  const HEIGHT = 3;
</script>

<!-- Resistor body crossed by the temperature slash, its foot level. -->
{#if pinIds[0] !== undefined}
  <path
    d="M{-PIN},0 H{-BODY}"
    class="selection wire-thickness tag-color"
    data-connected-pin-id={pinIds[0]}
  />
  <circle cx={-PIN} cy="0" r="1" class="transparent" data-pin-id={pinIds[0]} data-pin-dir="left" />
{/if}
{#if pinIds[1] !== undefined}
  <path
    d="M{BODY},0 H{PIN}"
    class="selection wire-thickness tag-color"
    data-connected-pin-id={pinIds[1]}
  />
  <circle cx={PIN} cy="0" r="1" class="transparent" data-pin-id={pinIds[1]} data-pin-dir="right" />
{/if}
<rect x={-BODY} y={-HEIGHT} width={2 * BODY} height={2 * HEIGHT} class="opaque selection" />
<path d="M{-BODY - 3},{HEIGHT + 3} h2 L{BODY + 1},{-HEIGHT - 3}" class="selection" />

<!-- Footprint: the body and slash, extended past the pins. -->
<rect x={-PIN - 1} y={-HEIGHT - 3.5} width={2 * PIN + 2} height={2 * HEIGHT + 7} class="area" />

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    x180={0}
    y0={-HEIGHT - 5}
    y180={HEIGHT + 5}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={HEIGHT + 6.5}
    y180={-HEIGHT - 6.5}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
