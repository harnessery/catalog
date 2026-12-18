<script lang="ts">
  import { UprightText } from '@harnessery/sdk';
  import type { SymbolDevice } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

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
</script>

<!-- A throw's contact at y, with its pin when given. -->
{#snippet contact(pin: number | undefined, y: number, momentary: boolean | undefined)}
  {#if pin}
    <path d="M8,{y} h8" />
    <circle cx="16" cy={y} r="1" class="opaque" data-pin-id={pin} data-pin-dir="right" />
    <UprightText class="pin" x0={18} x180={18} y0={y - 1} y180={y + 1} text-anchor="start">
      {pin}
    </UprightText>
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
  <UprightText class="pin" x0={-18} x180={-18} y0={-1} y180={1} text-anchor="end">
    {polePin}
  </UprightText>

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

{#if device.label}
  <UprightText class="label" x0={0} x180={0} y0={-y0} y180={y0} text-anchor="middle">
    {device.label}
  </UprightText>
{/if}

{#if device.part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    {y0}
    y180={-y0}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
