<!-- harnessery-symbol: source=github:harnessery/catalog commit=a2f6ae3f499a711d15d218af3c5d807d45f617f6 name=CircuitBreaker hash=9f61f533 -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // A push-to-reset breaker: two contacts bridged by an arc with the reset
  // button on top. The arc keeps to the top of the drawing, or to its right
  // when the breaker stands on end.
  const pinX = 20;
  const contactX = 8;
  const label = $derived(device.label ?? '');
  const rating = $derived(String(device.attributes.rating ?? ''));
  // Standing on end, the text sits left of the wire, centered on its width.
  const gap = 6;
  const labelHalf = $derived(textWidth(label, 6) / 2);
  const ratingHalf = $derived(textWidth(rating, 6) / 2);
</script>

{#snippet arc(side: number, rotations: string)}
  <g class={rotations}>
    <path
      d="M{-contactX},{side * 1.5} A9,9 0,0,{side < 0 ? 1 : 0} {contactX},{side * 1.5}"
      class="selection"
    />
    <path d="M0,{side * 6.4} V{side * 10} M-2.5,{side * 10} h5" class="selection" />
  </g>
{/snippet}

<!-- Footprint (hit target + geometry box): both leads, the contacts and the
     arc on either side. -->
<rect x={-pinX - 1} y={-11} width={2 * pinX + 2} height={22} class="area" />

<!-- Each lead is a short black lead at the wire's gauge; the pin is at its
     end, where the wire's own color starts. -->
<path d="M{-pinX},0 H{-contactX}" class="wire-thickness" data-connected-pin-id="LINE" />
<path d="M{contactX},0 H{pinX}" class="wire-thickness" data-connected-pin-id="LOAD" />
<circle cx={-contactX} cy="0" r="1.5" class="opaque" />
<circle cx={contactX} cy="0" r="1.5" class="opaque" />
<circle cx={-pinX} cy="0" r="1" class="transparent" data-pin-id="LINE" data-pin-dir="left" />
<circle cx={pinX} cy="0" r="1" class="transparent" data-pin-id="LOAD" data-pin-dir="right" />

<!-- The arc above the contacts, upright or upside down, and to the right
     when the breaker stands on end. -->
{@render arc(-1, 'rot0 rot90')}
{@render arc(1, 'rot180 rot270')}

<!-- The label above and the rating below; standing on end, both left of the
     wire. -->
{#if label}
  <UprightText
    class="label"
    x0={0}
    y0={-13}
    x90={-3}
    y90={gap + labelHalf}
    x180={0}
    y180={13}
    x270={3}
    y270={-gap - labelHalf}
    text-anchor="middle"
  >
    {label}
  </UprightText>
{/if}
{#if rating}
  <UprightText
    class="caption"
    x0={0}
    y0={4}
    x90={3}
    y90={gap + ratingHalf}
    x180={0}
    y180={-4}
    x270={-3}
    y270={-gap - ratingHalf}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {rating}
  </UprightText>
{/if}
