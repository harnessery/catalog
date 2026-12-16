<script lang="ts">
  import { UprightText, textWidth } from '@harnessery/sdk';
  import type { SymbolDevice } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  // An automotive relay with its terminals numbered as on the part: the
  // contacts above (30 on the left; 87, and 87a or 87b, on the right), the
  // coil below (86 left, 85 right).
  const form = $derived(String(device.attributes.form ?? 'make'));
  const suppression = $derived(String(device.attributes.suppression ?? 'none'));
  const rating = $derived(String(device.attributes.rating ?? '').trim());
  const polarized = $derived(suppression === 'diode');

  const half = 22;
  const coilY = 6;
  const makeY = -8;
  const extraY = -16;
  // The common terminal faces the middle of the two contacts it moves between.
  const commonY = $derived(form === 'changeover' ? (makeY + extraY) / 2 : makeY);
  const top = $derived(form === 'make' ? -20 : -24);
  const bottom = 20;
  // The rating is written in the coil when it fits there.
  const ratingFits = $derived(rating !== '' && textWidth(rating, 5) <= 14);
</script>

{#snippet terminal({ x, y, pinId, text }: { x: number; y: number; pinId: string; text: string })}
  <circle
    cx={x}
    cy={y}
    r="1"
    class="opaque"
    data-pin-id={pinId}
    data-pin-dir={x < 0 ? 'left' : 'right'}
  />
  <UprightText
    class="pin"
    x0={x < 0 ? x - 2 : x + 2}
    x180={x < 0 ? x - 2 : x + 2}
    y0={y - 2}
    y180={y + 4}
    text-anchor={x < 0 ? 'end' : 'start'}
  >
    {text}
  </UprightText>
{/snippet}

<rect x={-half} y={top} width={2 * half} height={bottom - top} class="opaque selection" />
<!-- Footprint (hit target + geometry box): the body rect extended past the pins. -->
<rect x={-half - 2} y={top} width={2 * half + 4} height={bottom - top} class="area" />

<!-- Contacts, drawn at rest (coil not energized). -->
<path d="M{-half},{commonY} H-8.5" />
<path d="M{half},{makeY} H8.5" />
<circle cx="8.5" cy={makeY} r="1" class="opaque" />
{#if form === 'changeover'}
  <path d="M{half},{extraY} H8.5" />
  <path d="M-8.5,{commonY} L8.5,{extraY + 1}" />
  <circle cx="8.5" cy={extraY} r="1" class="opaque" />
{:else}
  <path d="M-8.5,{commonY} l14.4,-4.5" />
{/if}
{#if form === 'dual'}
  <path d="M15,{makeY} V{extraY} H{half}" />
  <circle cx="15" cy={makeY} r="1" class="solid" />
{/if}
<circle cx="-8.5" cy={commonY} r="1" class="opaque" />

<!-- Coil, with the link to the moving contact. -->
<path d="M0,0 V{form === 'changeover' ? commonY - 1.5 : -10.25}" stroke-dasharray="2 1" />
<path d="M{-half},{coilY} H-8 M{half},{coilY} H8" />
<rect x="-8" y="0" width="16" height="12" class="opaque" />
{#if ratingFits}
  <UprightText
    class="pin"
    x0={0}
    x180={0}
    y0={coilY}
    y180={coilY}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {rating}
  </UprightText>
{/if}

<!-- Suppression across the coil: a resistor, or a diode with its cathode to 86. -->
{#if suppression !== 'none'}
  <path d="M-14,{coilY} V16 H14 V{coilY}" />
  <circle cx="-14" cy={coilY} r="0.75" class="solid" />
  <circle cx="14" cy={coilY} r="0.75" class="solid" />
  {#if polarized}
    <path d="M2.5,13.5 V18.5 L-2,16 Z" class="solid" />
    <path d="M-2,13.5 V18.5" />
  {:else}
    <rect x="-4" y="14.25" width="8" height="3.5" class="opaque" />
  {/if}
{/if}

{@render terminal({ x: -half, y: commonY, pinId: '30', text: '30' })}
{@render terminal({ x: half, y: makeY, pinId: '87', text: '87' })}
{#if Object.hasOwn(device.pins, '87a')}
  {@render terminal({ x: half, y: extraY, pinId: '87a', text: '87a' })}
{/if}
{#if Object.hasOwn(device.pins, '87b')}
  {@render terminal({ x: half, y: extraY, pinId: '87b', text: '87b' })}
{/if}
{@render terminal({ x: -half, y: coilY, pinId: '86', text: polarized ? '86+' : '86' })}
{@render terminal({ x: half, y: coilY, pinId: '85', text: polarized ? '85−' : '85' })}

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    x180={0}
    y0={top - 2.5}
    y180={bottom + 2.5}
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
    y0={bottom + 2.5}
    y180={top - 2.5}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
