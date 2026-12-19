<script lang="ts">
  import { UprightText, textWidth } from '@harnessery/sdk';
  import type { SymbolDevice } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  const poles = $derived(Number(device.attributes.poles ?? 1));
  const dualPole = $derived(poles === 2);
  const throwType = $derived(String(device.attributes.throw ?? 'single'));
  const doubleThrow = $derived(throwType === 'double');
  const momentary = $derived(device.attributes.momentary === true);
  // Center OFF (double throw only): the lever rests between the throws, and
  // when momentary both throws spring back to it.
  const center = $derived(doubleThrow && device.attributes.center === true);
  const arrow = $derived<'up' | 'center'>(center ? 'center' : 'up');

  const stackHeight = $derived(dualPole ? 40 : 20);
  const y0 = $derived(dualPole ? 22.5 : 12.5);

  // Mirrored, the drawing flips left to right; text is placed at the flipped
  // x with the opposite anchor, never flipped itself.
  const side = $derived(mirror ? -1 : 1);

  // Pin numbers: above the wire past the pin; beside the wire past the pin
  // when the switch lies (90° and 270°). `dir` is the way the wire leaves on
  // screen at 0°: +1 right, -1 left.
  const pinNumbers = $derived(
    (dualPole ? [-10, 10] : [0]).flatMap((poleY, index) => {
      const offset = index * 3;
      return [
        { pin: 2 + offset, x: -16, y: poleY },
        ...(doubleThrow ? [{ pin: 1 + offset, x: 16, y: poleY - 5 }] : []),
        { pin: 3 + offset, x: 16, y: poleY + 5 },
      ].map(({ pin, x, y }) => {
        const pinX = side * x;
        const dir = Math.sign(pinX);
        // 90°: the pin at (-y, pinX) on screen, its wire leaving down for dir +1.
        const x90 = -y + 1.5 * dir;
        const y90 = dir > 0 ? pinX + 5.5 : pinX - 1.5;
        // 270°: the pin at (y, -pinX), its wire leaving up for dir +1.
        const x270 = y + 1.5 * dir;
        const y270 = dir > 0 ? -pinX - 1.5 : -pinX + 5.5;
        return {
          pin,
          anchor: dir > 0 ? 'start' : 'end',
          x0: pinX + 2 * dir,
          y0: y - 1,
          x90: y90,
          y90: -x90,
          x180: pinX + 2 * dir,
          y180: y + 1,
          x270: -y270,
          y270: x270,
        };
      });
    }),
  );

  // Lying down, label over part to the right of the body on screen, clear of
  // the wires leaving above and below.
  const labelWidth = $derived(device.label ? textWidth(device.label, 6) : 0);
  const partWidth = $derived(device.part ? textWidth(device.part, 6) : 0);
  const labelScreenY = $derived(device.part ? -1.5 : 2);
  const partScreenY = $derived(device.label ? 1.5 : -2);
</script>

<!-- A throw's contact at y, with its pin when given. -->
{#snippet contact(pin: number | undefined, y: number, momentary: boolean | undefined)}
  {#if pin}
    <path d="M8,{y} h8" />
    <circle cx="16" cy={y} r="1" class="opaque" data-pin-id={pin} data-pin-dir="right" />
  {/if}
  <circle cx="8" cy={y} r="1" class="opaque" />
  {#if momentary}
    <path d="M8,{y - 1} l-0.87,1.5 h1.74 Z" class="solid thin" />
  {/if}
{/snippet}

{#snippet switchPole({
  polePin,
  topPin,
  topMomentary,
  tie,
  bottomPin,
  bottomMomentary,
  arrow,
}: {
  polePin: number;
  topPin?: number | undefined;
  topMomentary?: boolean | undefined;
  bottomPin?: number | undefined;
  bottomMomentary?: boolean | undefined;
  tie?: 'top' | 'bottom' | undefined;
  arrow: 'up' | 'center' | 'down';
})}
  {#if tie === 'top'}
    <path d="M8.8,0 A16.8,16.8 0,0,0 8,-5" />
  {/if}
  {#if tie === 'bottom'}
    <path d="M8.8,0 A16.8,16.8 0,0,1 8,5" />
  {/if}
  {#if tie || arrow === 'center'}
    <circle cx="8.8" cy="0" r="1" class="opaque" />
  {/if}

  {@render contact(topPin, -5, topMomentary)}
  {@render contact(bottomPin, 5, bottomMomentary)}

  <path d="M-16,0 h8" />
  <circle cx="-8" cy="0" r="0.5" class="solid" />
  <circle cx="-16" cy="0" r="1" class="opaque" data-pin-id={polePin} data-pin-dir="left" />

  {#if arrow === 'center'}
    <line x1="-8" y1="0" x2="7.08" y2="0" />
    <path d="M7.08,0 l-3.24,0.87" />
    <path d="M7.08,0 l-3.24,-0.87" />
  {:else if arrow === 'up'}
    <line x1="-8" y1="0" x2="6.4" y2="-4.5" />
    <path d="M6.4,-4.5 l-2.83214,1.79415" />
    <path d="M6.4,-4.5 l-3.34978,-0.1377" />
  {:else}
    <line x1="-8" y1="0" x2="6.4" y2="4.5" />
    <path d="M6.4,4.5 l-2.83214,-1.79415" />
    <path d="M6.4,4.5 l-3.34978,0.1377" />
  {/if}
{/snippet}

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <rect x={-16} y={-stackHeight / 2} width={32} height={stackHeight} class="opaque selection" />

  <!-- Footprint: the body padded a unit past the pins, so a wire clearing it clears them. -->
  <rect x={-17} y={-stackHeight / 2 - 1} width={34} height={stackHeight + 2} class="area" />

  {#if dualPole}
    <g transform="translate(0, -10)">
      {@render switchPole({
        arrow,
        polePin: 2,
        topPin: doubleThrow ? 1 : undefined,
        topMomentary: center && momentary,
        bottomPin: 3,
        bottomMomentary: momentary,
      })}
    </g>
    <g transform="translate(0, 10)">
      {@render switchPole({
        arrow,
        polePin: 5,
        topPin: doubleThrow ? 4 : undefined,
        topMomentary: center && momentary,
        bottomPin: 6,
        bottomMomentary: momentary,
      })}
    </g>
  {:else}
    {@render switchPole({
      arrow,
      polePin: 2,
      topPin: doubleThrow ? 1 : undefined,
      topMomentary: center && momentary,
      bottomPin: 3,
      bottomMomentary: momentary,
    })}
  {/if}
</g>

{#each pinNumbers as number (number.pin)}
  <UprightText
    class="pin"
    x0={number.x0}
    y0={number.y0}
    x90={number.x90}
    y90={number.y90}
    x180={number.x180}
    y180={number.y180}
    x270={number.x270}
    y270={number.y270}
    text-anchor={number.anchor}
  >
    {number.pin}
  </UprightText>
{/each}

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={-y0}
    x90={labelScreenY}
    y90={-(stackHeight / 2 + 4 + labelWidth / 2)}
    x180={0}
    y180={y0}
    x270={-labelScreenY}
    y270={stackHeight / 2 + 4 + labelWidth / 2}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}

{#if device.part}
  <UprightText
    class="part"
    x0={0}
    {y0}
    x90={partScreenY}
    y90={-(stackHeight / 2 + 4 + partWidth / 2)}
    x180={0}
    y180={-y0}
    x270={-partScreenY}
    y270={stackHeight / 2 + 4 + partWidth / 2}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
