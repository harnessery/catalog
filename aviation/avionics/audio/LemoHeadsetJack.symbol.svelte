<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // The 6-pin panel-power headset jack: its wires 1 to 6 down the left, and on
  // the right its round receptacle face, six contacts in a ring and the key
  // at the top. The body is centred 5 below the origin, its rows on the grid.
  const PIN = 20;
  const BODY = 15;
  const MIDDLE = 5;
  const HALF_HEIGHT = 30;
  const FACE_X = 4;
  const FACE_RADIUS = 9;
  const CONTACT_RADIUS = 5.5;
  const GAP = 6;

  const pinIds = ['1', '2', '3', '4', '5', '6'];
  const pinY = (index: number) => (index - 2) * 10;

  // The face's contacts clockwise from the key, 60° apart.
  const contactAt = (index: number) => {
    const angle = ((index * 60 - 60) * Math.PI) / 180;
    return {
      x: FACE_X + CONTACT_RADIUS * Math.sin(angle),
      y: MIDDLE - CONTACT_RADIUS * Math.cos(angle),
    };
  };

  // Mirrored, the drawing flips left to right; text is placed at the flipped
  // x, never flipped itself.
  const side = $derived(mirror ? -1 : 1);
  const has = (pin: string) => Object.hasOwn(device.pins, pin);
  const labelHalfWidth = $derived(device.label ? textWidth(device.label, 6) / 2 : 0);
</script>

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  {#each pinIds as pinId, index (pinId)}
    {#if has(pinId)}
      <path
        d="M{-PIN},{pinY(index)} H{-BODY}"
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
    {/if}
  {/each}

  <rect
    x={-BODY}
    y={MIDDLE - HALF_HEIGHT}
    width={2 * BODY}
    height={2 * HALF_HEIGHT}
    rx="3"
    class="opaque selection"
  />

  <!-- The receptacle face: the shell, its key and the contacts. -->
  <circle cx={FACE_X} cy={MIDDLE} r={FACE_RADIUS} class="selection" />
  <rect
    x={FACE_X - 1.5}
    y={MIDDLE - FACE_RADIUS - 1.5}
    width="3"
    height="3"
    class="opaque selection"
  />
  {#each pinIds as pinId, index (pinId)}
    {@const contact = contactAt(index)}
    <circle cx={contact.x} cy={contact.y} r="1.2" class="solid borderless" />
  {/each}

  <!-- Footprint: pins and body. -->
  <rect
    x={-PIN - 1}
    y={MIDDLE - HALF_HEIGHT - 1}
    width={PIN + BODY + 2}
    height={2 * HALF_HEIGHT + 2}
    class="area"
  />
</g>

<!-- Pin numbers inside the body by their wires, centred, so they read the
     same at every rotation. -->
{#each pinIds as pinId, index (pinId)}
  {#if has(pinId)}
    <UprightText
      class="pin"
      x0={side * -11}
      y0={pinY(index)}
      x90={side * -11}
      y90={pinY(index)}
      x180={side * -11}
      y180={pinY(index)}
      x270={side * -11}
      y270={pinY(index)}
      text-anchor="middle"
      dominant-baseline="central"
    >
      {pinId}
    </UprightText>
  {/if}
{/each}

{#if device.label}
  <!-- Over the body; beside it, away from the wires, when the device stands
       on end; over it on screen at 180°. -->
  <UprightText
    class="label"
    x0={0}
    y0={MIDDLE - (HALF_HEIGHT + GAP)}
    x90={0}
    y90={MIDDLE - (HALF_HEIGHT + GAP + labelHalfWidth)}
    x180={0}
    y180={MIDDLE + HALF_HEIGHT + GAP}
    x270={0}
    y270={MIDDLE - (HALF_HEIGHT + GAP + labelHalfWidth)}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {device.label}
  </UprightText>
{/if}
