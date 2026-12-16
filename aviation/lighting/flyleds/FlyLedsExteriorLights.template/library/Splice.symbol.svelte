<!-- harnessery-symbol: source=github:harnessery/catalog commit=09c72f2e01794454f7c6e4d2e949164e2301dca9 name=Splice hash=22c349b4 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();
</script>

<!-- Wire runs through the splice body: enters at pin 1, exits at pin 2 -->
<!-- The whole symbol is a 50% smaller variant of the inline passthrough splice
     (pins at +/-10, barrel 9x4) so it reads as a compact junction on the wire. -->
<path d="M-10,0 h9" class="wire-thickness tag-color" data-connected-pin-id="1" />
<path d="M1,0 h9" class="wire-thickness tag-color" data-connected-pin-id="2" />
<!-- Barrel: splice body (tube the wire passes through, e.g. butt crimp / solder sleeve) -->
<rect x="-4.5" y="-2" width="9" height="4" class="opaque selection" />
<!-- Crimp waist: the barrel is pinched closed around the wire joint -->
<path d="M-2,-2 L0,-0.75 L2,-2 M-2,2 L0,0.75 L2,2" class="thin" />
<!-- Splice junction: the point where the two wires become one -->
<circle cx="0" cy="0" r="0.5" class="solid" />

<!-- Footprint (hit target + geometry box): the barrel rect padded past the
     pin row (pins at ±10). -->
<rect x={-11} y={-2.5} width={22} height={5} class="area" />

<circle cx="-10" cy="0" r="1" class="transparent" data-pin-id="1" data-pin-dir="left" />
<circle cx="10" cy="0" r="1" class="transparent" data-pin-id="2" data-pin-dir="right" />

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
