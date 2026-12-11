<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device }: { device: SymbolDevice } = $props();

  /** Per-pin fuse values (the `fuse` attrGroup on the OUTPUT stud pins). */
  interface FusePinAttributes {
    rating?: string;
    label?: string;
    short?: string;
  }
  // Each half is drawn when its output stud is given (the `switched` /
  // `unswitched` hide groups leave them out). The second output goes through
  // the relay when the relay's signal pins are given: a Power Fuse Module
  // (37701) has none, and its second output is a plain fused one.
  const switched = $derived(Object.hasOwn(device.pins, '3'));
  const relay = $derived(Object.hasOwn(device.pins, 'J1.1') || Object.hasOwn(device.pins, 'J1.2'));
  const unswitched = $derived(Object.hasOwn(device.pins, '2'));
  const fuseSwitched = $derived((device.pins['3']?.attributes ?? {}) as FusePinAttributes);
  const fuseUnswitched = $derived((device.pins['2']?.attributes ?? {}) as FusePinAttributes);
  const part = $derived(device.part);
</script>

{#snippet studTerminal({
  x = 0,
  y = 0,
  size = 6,
  pinId,
  dir,
}: {
  x?: number;
  y?: number;
  size?: number;
  pinId?: string | number;
  dir?: 'right' | 'left' | 'up' | 'down';
})}
  {@const sx = Number(x)}
  {@const sy = Number(y)}
  {@const hr = size * (Math.sqrt(3) / 2)}
  {@const vr = size * 0.5}
  <circle
    cx={sx}
    cy={sy}
    r={size}
    class="opaque selection"
    data-pin-id={pinId}
    data-pin-dir={dir}
  />
  <polygon
    points={`${sx},${sy - size} ${sx + hr},${sy - vr} ${sx + hr},${sy + vr} ${sx},${sy + size} ${sx - hr},${sy + vr} ${sx - hr},${sy - vr}`}
  />
  <circle cx={sx} cy={sy} r={size * 0.5} class="solid" />
{/snippet}

{#snippet relayGroup()}
  <path d="M-22,-8 h13.5 l14.4,-4.5 M8.5,-8 h13.5" />
  <circle cx="-8.5" cy="-8" r="1" class="opaque" />
  <circle cx="8.5" cy="-8" r="1" class="opaque" />
  <path d="M0,0 v-10.25" stroke-dasharray="2 1" />
  <rect x="-8" y="0" width="16" height="12" class="opaque" />
  <path d="M-22,6 h14 M22,6 h-14" class="opaque" />
{/snippet}

<!-- Body -->
{#if unswitched && switched}
  <rect x="-40" y="-17.5" width="80" height="50" class="opaque selection" />
  <!-- Footprint (hit target + geometry box): the body rect extended past the
       stud terminals (r=4 at x=±40) and the label-side bottom. -->
  <rect x="-44" y="-17.5" width="88" height="50" class="area" />
{:else if unswitched}
  <rect x="-25" y="-10" width="50" height="20" class="opaque selection" />
  <rect x="-29" y="-10" width="58" height="20" class="area" />
{:else if switched}
  <rect x="-40" y="-10" width="80" height="35" class="opaque selection" />
  <rect x="-44" y="-10" width="88" height="35" class="area" />
{/if}

<!-- SW group -->
{#if switched}
  {@const y = unswitched ? 7.5 : 0}
  <g transform="translate(-15,{y})">
    <title>{fuseSwitched.label}</title>
    <path d="M-10,0 c10,-8 10,8 20,0 h{relay ? 1 : 45}" />
    <path d="M-25,{-y} l10,{y} h5" />
    {#if relay}
      <g transform="translate(33, 8)">
        {@render relayGroup()}
      </g>
      <path d="M-25,14 h36" />
    {/if}
    <circle cx="-10" cy="0" r="1" class="opaque" />
    <circle cx="10" cy="0" r="1" class="opaque" />

    {#if relay}
      <circle cx="-25" cy="14" r="1" class="opaque" data-pin-id="J1.1" data-pin-dir="left" />
      <circle cx="55" cy="14" r="1" class="opaque" data-pin-id="J1.2" data-pin-dir="right" />
    {/if}

    {@render studTerminal({ x: 55, y: 0, size: 4, pinId: '3', dir: 'right' })}

    {#if fuseSwitched.short}
      <UprightText class="caption" x0={57} x180={57} y0={-5} y180={5} text-anchor="start">
        {fuseSwitched.short}
      </UprightText>
    {/if}
    {#if fuseSwitched.rating}
      <UprightText class="caption" x0={-5} x180={-5} y0={-3} y180={3} text-anchor="middle">
        {fuseSwitched.rating}
      </UprightText>
    {/if}
  </g>
{/if}

<!-- NS group -->
{#if unswitched}
  {@const y = switched ? -7.5 : 0}
  <g transform="translate({switched ? -15 : 0}, {y})">
    <title>{fuseUnswitched.label}</title>

    <path d="M-10,0 c10,-8 10,8 20,0 h{switched ? 45 : 15}" />
    <path d="M-25,{-y} l10,{y} h5" />
    <circle cx="-10" cy="0" r="1" class="opaque" />
    <circle cx="10" cy="0" r="1" class="opaque" />
    {@render studTerminal({ x: switched ? 55 : 25, y: 0, size: 4, pinId: '2', dir: 'right' })}

    {#if fuseUnswitched.short}
      <UprightText
        class="caption"
        x0={switched ? 57 : 27}
        x180={switched ? 57 : 27}
        y0={-5}
        y180={5}
        text-anchor="start"
      >
        {fuseUnswitched.short}
      </UprightText>
    {/if}
    {#if fuseUnswitched.rating}
      <UprightText class="caption" x0={-5} x180={-5} y0={-3} y180={3} text-anchor="middle">
        {fuseUnswitched.rating}
      </UprightText>
    {/if}
  </g>
{/if}

{@render studTerminal({ x: switched ? -40 : -25, y: 0, size: 4, pinId: '1', dir: 'left' })}

<!-- Label -->
{#if device.label}
  {#if unswitched && switched}
    <UprightText class="label" x0={0} x180={0} y0={-20.5} y180={20.5} text-anchor="middle">
      {device.label}
    </UprightText>
  {:else}
    <UprightText class="label" x0={0} x180={0} y0={-13} y180={23} text-anchor="middle">
      {device.label}
    </UprightText>
  {/if}
{/if}
{#if part}
  {@const vy = unswitched && switched ? 35.5 : unswitched ? 13 : 28}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={vy}
    y180={-vy}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {part}
  </UprightText>
{/if}
