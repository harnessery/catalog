<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // A three-wire pressure transducer: the type's pins top to bottom in its
  // order (the GPT's connector cavities A, B, C), 10 apart on the left, each
  // pin id above its lead; the pressure port on the right. Name and part right
  // of the port, so transducers stack in a column.
  const pinIds = $derived(Object.keys(device.pins).slice(0, 3));
  const pinY = (index: number) => (index - 1) * 10;

  const PIN = 20;
  const LEFT = -10;
  const RIGHT = 14;
  const HEIGHT = 12;
  const PORT = 20;
</script>

{#each pinIds as pinId, index (pinId)}
  <path
    d="M{-PIN},{pinY(index)} H{LEFT}"
    class="selection wire-thickness tag-color"
    data-connected-pin-id={pinId}
  />
  <circle
    cx={-PIN}
    cy={pinY(index)}
    r="1"
    class="transparent"
    data-pin-id={pinId}
    data-pin-dir="left"
  />
{/each}

<rect x={LEFT} y={-HEIGHT} width={RIGHT - LEFT} height={2 * HEIGHT} class="opaque selection" />
{#each pinIds as pinId, index (pinId)}
  <UprightText
    class="pin"
    x0={(LEFT - PIN) / 2}
    x180={(LEFT - PIN) / 2}
    y0={pinY(index) - 1.5}
    y180={pinY(index) + 1.5}
    text-anchor="middle"
  >
    {pinId}
  </UprightText>
{/each}

<UprightText
  class="biglabel"
  x0={(LEFT + RIGHT) / 2}
  x180={(LEFT + RIGHT) / 2}
  y0={0}
  y180={0}
  text-anchor="middle"
  dominant-baseline="central"
>
  P
</UprightText>

<!-- Pressure port: a stub with its fitting. -->
<path d="M{RIGHT},0 H{PORT} M{PORT},-4 V4" class="selection" />

<!-- Footprint: leads, body and port. -->
<rect x={-PIN - 1} y={-HEIGHT - 1} width={PIN + PORT + 2} height={2 * HEIGHT + 2} class="area" />

{#if device.label}
  <UprightText
    class="label"
    x0={PORT + 4}
    x180={PORT + 4}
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
    x0={PORT + 4}
    x180={PORT + 4}
    y0={1}
    y180={-1}
    text-anchor="start"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
