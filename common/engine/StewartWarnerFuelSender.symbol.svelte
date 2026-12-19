<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // Label and part centred on the track: at 0° and 180° at its ends, clear of
  // the stub and the ground; lying, both on the side the wiper's wire does
  // not leave (above at 90°, below at 270°; the other way, mirrored).
  const above = { label: -13, part: -11 };
  const below = { label: 11, part: 13 };
  const at90 = $derived(mirror ? below : above);
  const at270 = $derived(mirror ? above : below);
</script>

<!-- ANSI rheostat: the float drives the wiper (arrow, right; left, mirrored)
     along the track. Track top unconnected, bottom grounded; the wiper is the
     signal. -->
<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <path d="M0,-12 L5,-8 L-5,-4 L5,0 L-5,4 L5,8 L0,12" class="selection" />

  <path d="M0,-12 V-17" class="selection" />

  <!-- Grounded right away: the lead runs into a ground symbol, as the Ground device's. -->
  <path d="M0,12 V20" class="selection wire-thickness" data-connected-pin-id="GND" />
  <path d="M0,20 V24.5" class="selection" />
  <line x1={-3} y1={24.5} x2={3} y2={24.5} class="selection" />
  <line x1={-2} y1={26} x2={2} y2={26} class="selection" />
  <line x1={-1} y1={27.5} x2={1} y2={27.5} class="selection" />

  <path d="M6.5,0 H20" class="selection wire-thickness tag-color" data-connected-pin-id="SIGNAL" />
  <path d="M9,-1.5 l-2.5,1.5 l2.5,1.5" class="selection" />

  <circle cx="0" cy="20" r="0.5" class="solid" data-pin-id="GND" data-pin-dir="down" />
  <circle cx="20" cy="0" r="1" class="transparent" data-pin-id="SIGNAL" data-pin-dir="right" />

  <!-- Footprint: rheostat, ground stem to the bottom bar, signal lead. -->
  <rect x={-5.5} y={-17.5} width={26} height={45.5} class="area" />
</g>

{#if device.label}
  <UprightText
    class="label"
    x0={0}
    y0={-20}
    x90={at90.label}
    y90={0}
    x180={0}
    y180={31}
    x270={-at270.label}
    y270={0}
    text-anchor="middle"
  >
    {device.label}
  </UprightText>
{/if}
{#if device.part}
  <UprightText
    class="part"
    x0={0}
    y0={31}
    x90={at90.part}
    y90={0}
    x180={0}
    y180={-20}
    x270={-at270.part}
    y270={0}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {device.part}
  </UprightText>
{/if}
