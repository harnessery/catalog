<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();
</script>

<!-- Each lead: the half at the body is a short black lead at the wire's
     gauge (untagged); the half at the pin continues the wire (its color and
     thickness). -->
<path d="M-9.5,0 L-3,0" class="selection wire-thickness" data-connected-pin-id="1" />
<path d="M-16,0 L-9.5,0" class="selection wire-thickness tag-color" data-connected-pin-id="1" />
<circle cx="-16" cy="0" r="1" class="transparent" data-pin-id="1" data-pin-dir="left" />
<circle cx="16" cy="0" r="1" class="transparent" data-pin-id="2" data-pin-dir="right" />
<path d="M3,0 L9.5,0" class="selection wire-thickness" data-connected-pin-id="2" />
<path d="M9.5,0 L16,0" class="selection wire-thickness tag-color" data-connected-pin-id="2" />
<path d="M3,-3 L3,3 M-3,-3 -3,3 L3,0 Z" class="thick opaque selection" />
<!-- Footprint (hit target + geometry box): the conservative AABB of the
     leads + triangle, padded past the pin row (pins at ±16). -->
<rect x={-17} y={-3} width={34} height={6} class="area" />
{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-6} y180={6} text-anchor="middle">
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
