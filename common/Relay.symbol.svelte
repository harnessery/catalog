<script lang="ts">
  import { UprightText, textWidth } from '@harnessery/sdk';
  import type { SymbolDevice } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // Terminals numbered as on the part: contacts above, coil below.
  const form = $derived(String(device.attributes.form ?? 'make'));
  const suppression = $derived(String(device.attributes.suppression ?? 'none'));
  const rating = $derived(String(device.attributes.rating ?? '').trim());
  const polarized = $derived(suppression === 'diode');

  // Every terminal on the 10-unit grid; the common faces 87 in every form.
  const half = 20;
  const coilY = 10;
  const makeY = -10;
  const extraY = -20;
  const top = $derived(form === 'make' ? -20 : -28);
  // Suppression is drawn below the coil.
  const bottom = $derived(suppression === 'none' ? 20 : 24);
  // The rating is written in the coil when it fits there; upright when the
  // relay lies, too, when it fits across the coil.
  const ratingWidth = $derived(textWidth(rating, 5));
  const ratingFits = $derived(rating !== '' && ratingWidth <= 14);
  const ratingUpright = $derived(ratingWidth <= 10);

  // Mirrored, the drawing flips left to right; text is placed at the flipped
  // x with the opposite anchor, never flipped itself.
  const side = $derived(mirror ? -1 : 1);

  const terminals = $derived(
    [
      { x: -half, y: makeY, pinId: '30', text: '30' },
      { x: half, y: makeY, pinId: '87', text: '87' },
      ...['87a', '87b']
        .filter((pinId) => Object.hasOwn(device.pins, pinId))
        .map((pinId) => ({ x: half, y: extraY, pinId, text: pinId })),
      { x: -half, y: coilY, pinId: '86', text: polarized ? '86+' : '86' },
      { x: half, y: coilY, pinId: '85', text: polarized ? '85−' : '85' },
    ].map((terminal) => ({
      ...terminal,
      textX: side * (terminal.x < 0 ? terminal.x - 2 : terminal.x + 2),
    })),
  );

  // Lying down, label over part to the right of the body on screen, clear of
  // the wires leaving above and below.
  const labelWidth = $derived(device.label ? textWidth(device.label, 6) : 0);
  const partWidth = $derived(device.part ? textWidth(device.part, 6) : 0);
  const labelScreenY = $derived(device.part ? -1.5 : 2);
  const partScreenY = $derived(device.label ? 1.5 : -2);
</script>

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <rect x={-half} y={top} width={2 * half} height={bottom - top} class="opaque selection" />
  <!-- Footprint: the body extended past the pins. -->
  <rect x={-half - 2} y={top} width={2 * half + 4} height={bottom - top} class="area" />

  <!-- Contacts, drawn at rest (coil not energized). -->
  <path d="M{-half},{makeY} H-8.5" />
  <path d="M{half},{makeY} H8.5" />
  <circle cx="8.5" cy={makeY} r="1" class="opaque" />
  {#if form === 'changeover'}
    <path d="M{half},{extraY} H8.5" />
    <path d="M-8.5,{makeY} L8.5,{extraY + 1}" />
    <circle cx="8.5" cy={extraY} r="1" class="opaque" />
  {:else}
    <path d="M-8.5,{makeY} l14.4,-4.5" />
  {/if}
  {#if form === 'dual'}
    <path d="M15,{makeY} V{extraY} H{half}" />
    <circle cx="15" cy={makeY} r="1" class="solid" />
  {/if}
  <circle cx="-8.5" cy={makeY} r="1" class="opaque" />

  <!-- Coil, with the link to the moving contact. -->
  <path
    d="M0,{coilY - 6} V{form === 'changeover' ? (makeY + extraY + 1) / 2 : makeY - 2.25}"
    stroke-dasharray="2 1"
  />
  <path d="M{-half},{coilY} H-8 M{half},{coilY} H8" />
  <rect x="-8" y={coilY - 6} width="16" height="12" class="opaque" />

  <!-- Suppression across the coil: a resistor, or a diode with its cathode to 86. -->
  {#if suppression !== 'none'}
    <path d="M-14,{coilY} V{coilY + 10} H14 V{coilY}" />
    <circle cx="-14" cy={coilY} r="0.75" class="solid" />
    <circle cx="14" cy={coilY} r="0.75" class="solid" />
    {#if polarized}
      <path d="M2.5,{coilY + 7.5} V{coilY + 12.5} L-2,{coilY + 10} Z" class="solid" />
      <path d="M-2,{coilY + 7.5} V{coilY + 12.5}" />
    {:else}
      <rect x="-4" y={coilY + 8.25} width="8" height="3.5" class="opaque" />
    {/if}
  {/if}

  {#each terminals as terminal (terminal.pinId)}
    <circle
      cx={terminal.x}
      cy={terminal.y}
      r="1"
      class="opaque"
      data-pin-id={terminal.pinId}
      data-pin-dir={terminal.x < 0 ? 'left' : 'right'}
    />
  {/each}
</g>

{#if ratingFits}
  <UprightText
    class="pin"
    x0={0}
    y0={coilY}
    x90={ratingUpright ? 0 : undefined}
    y90={ratingUpright ? coilY : undefined}
    x180={0}
    y180={coilY}
    x270={ratingUpright ? 0 : undefined}
    y270={ratingUpright ? coilY : undefined}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {rating}
  </UprightText>
{/if}

<!-- Terminal numbers above their wires; along them when the relay lies, as
     the terminals are too close for upright numbers. -->
{#each terminals as terminal (terminal.pinId)}
  <UprightText
    class="pin"
    x0={terminal.textX}
    y0={terminal.y - 2}
    x180={terminal.textX}
    y180={terminal.y + 4}
    text-anchor={terminal.textX < 0 ? 'end' : 'start'}
  >
    {terminal.text}
  </UprightText>
{/each}

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={top - 2.5}
    x90={labelScreenY}
    y90={-(-top + 4 + labelWidth / 2)}
    x180={0}
    y180={bottom + 2.5}
    x270={-labelScreenY}
    y270={bottom + 4 + labelWidth / 2}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    y0={bottom + 2.5}
    x90={partScreenY}
    y90={-(-top + 4 + partWidth / 2)}
    x180={0}
    y180={top - 2.5}
    x270={-partScreenY}
    y270={bottom + 4 + partWidth / 2}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
