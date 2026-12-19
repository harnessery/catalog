<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // One seat's headset jacks: the phone jack on top, the mic jack below, each
  // drawn as a phone jack. Wires enter on the left; the plug enters on the
  // right, through the sleeve's bushing. Tip and ring are spring contacts, the
  // tip's deepest in the jack.
  const PIN = 20;
  const BODY = 10;
  const BUSHING = 10;
  const BUSHING_WIDTH = 3;

  const jacks = [
    { connector: 'PHONE', caption: 'PHONE', y: -20 },
    { connector: 'MIC', caption: 'MIC', y: 20 },
  ];

  // Tip, ring and sleeve, 10 apart, the tip on top; `reach` is where the
  // contact's V sits.
  const contacts = [
    { suffix: 'T', offset: -10, reach: -4 },
    { suffix: 'R', offset: 0, reach: 2 },
    { suffix: 'S', offset: 10, reach: 0 },
  ];

  const TOP = 34;
  const BOTTOM = 31;
  const GAP = 6;

  // Mirrored, the drawing flips left to right; text is placed at the flipped
  // x with the opposite anchor, never flipped itself.
  const side = $derived(mirror ? -1 : 1);
  const anchor = $derived(mirror ? 'end' : 'start');
  const has = (pin: string) => Object.hasOwn(device.pins, pin);
  const labelHalfWidth = $derived(device.label ? textWidth(device.label, 6) / 2 : 0);

  // A jack's caption, beside its bushing at 0° and 180°; centred under the
  // bushing when the device stands on end (over it at 270°), away from the
  // wires.
  const captionPoses = (caption: string, y: number) => {
    const halfWidth = textWidth(caption, 6) / 2;
    const beside = BUSHING + BUSHING_WIDTH + 3;
    const across = BUSHING + BUSHING_WIDTH + 5;
    return {
      x0: side * beside,
      y0: y,
      x90: side * across,
      y90: y + side * halfWidth,
      x180: side * beside,
      y180: y,
      x270: side * across,
      y270: y - side * halfWidth,
    };
  };
</script>

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  {#each jacks as jack (jack.connector)}
    {#each contacts as contact (contact.suffix)}
      {@const pin = `${jack.connector}.${contact.suffix}`}
      {@const y = jack.y + contact.offset}
      {#if has(pin)}
        <path
          d="M{-PIN},{y} H{-BODY}"
          class="selection wire-thickness tag-color"
          data-connected-pin-id={pin}
        />
        <circle cx={-PIN} cy={y} r="1" class="transparent" data-pin-id={pin} data-pin-dir="left" />
        {#if contact.suffix === 'S'}
          <!-- The sleeve, into the bushing. -->
          <path d="M{-BODY},{y} H{BUSHING}" class="selection" />
        {:else}
          <!-- A spring contact: its V presses on the plug. -->
          <path d="M{-BODY},{y} H{contact.reach} l2,4 l2,-4" class="selection" />
        {/if}
      {/if}
    {/each}
    <!-- The bushing the plug enters through. -->
    <rect
      x={BUSHING}
      y={jack.y - 13}
      width={BUSHING_WIDTH}
      height={24}
      class="solid selection"
      data-connector-id={jack.connector}
    />
  {/each}

  <!-- Footprint: pins, contacts and bushings. -->
  <rect
    x={-PIN - 1}
    y={-TOP}
    width={PIN + BUSHING + BUSHING_WIDTH + 2}
    height={TOP + BOTTOM}
    class="area"
  />
</g>

<!-- T, R and S beside their leads, centred: over them on screen at 0° and
     180°, beside them when the device stands on end. -->
{#each jacks as jack (jack.connector)}
  {#each contacts as contact (contact.suffix)}
    {@const pin = `${jack.connector}.${contact.suffix}`}
    {@const x = side * -15}
    {@const lead = jack.y + contact.offset}
    {@const y = lead - 2.5}
    {#if has(pin)}
      <UprightText
        class="pin"
        x0={x}
        y0={y}
        x90={x}
        y90={y}
        x180={x}
        y180={lead + 2.5}
        x270={x}
        y270={y}
        text-anchor="middle"
        dominant-baseline="central"
      >
        {contact.suffix}
      </UprightText>
    {/if}
  {/each}
  <UprightText
    class="caption"
    {...captionPoses(jack.caption, jack.y)}
    text-anchor={anchor}
    dominant-baseline="central"
  >
    {jack.caption}
  </UprightText>
{/each}

{#if device.label}
  <!-- Over the jacks; beside them, away from the wires, when the device
       stands on end; over them on screen at 180°, clear of the S. -->
  <UprightText
    class="label"
    x0={0}
    y0={-(TOP + GAP)}
    x90={0}
    y90={-(TOP + GAP + labelHalfWidth)}
    x180={0}
    y180={BOTTOM + GAP + 3}
    x270={0}
    y270={-(TOP + GAP + labelHalfWidth)}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {device.label}
  </UprightText>
{/if}
