<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=Splice hash=0ad8d4c1 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // The part sits below the barrel, or right of it, centred, when the splice
  // stands on end. The drawing is symmetric, so mirroring moves no text.
  const across = $derived(5 + textWidth(device.part ?? '', 6) / 2);
</script>

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <!-- A half-size inline splice (pins ±10, barrel 9×4), compact on the wire. -->
  <path d="M-10,0 h9" class="wire-thickness tag-color" data-connected-pin-id="1" />
  <path d="M1,0 h9" class="wire-thickness tag-color" data-connected-pin-id="2" />
  <!-- Barrel (butt crimp or solder sleeve), pinched at the waist; the dot is the joint. -->
  <rect x="-4.5" y="-2" width="9" height="4" class="opaque selection" />
  <path d="M-2,-2 L0,-0.75 L2,-2 M-2,2 L0,0.75 L2,2" class="thin" />
  <circle cx="0" cy="0" r="0.5" class="solid" />

  <!-- Footprint: the barrel, padded past the pins (±10). -->
  <rect x={-11} y={-2.5} width={22} height={5} class="area" />

  <circle cx="-10" cy="0" r="1" class="transparent" data-pin-id="1" data-pin-dir="left" />
  <circle cx="10" cy="0" r="1" class="transparent" data-pin-id="2" data-pin-dir="right" />
</g>

{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={8}
    y180={-8}
    x90={-2.2}
    y90={-across}
    x270={2.2}
    y270={across}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
