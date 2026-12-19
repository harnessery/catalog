<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // One antenna per pin, fed at its foot, from the origin rightward (leftward
  // mirrored). Each is named by its connector ("GPS" for "GPS.ANT"), else by
  // its pin.
  const side = $derived(mirror ? -1 : 1);

  const FEED_TOP = -4;
  const FORK_Y = -8;
  const PRONG_Y = -16;
  const PRONG_HALF = 5;
  const NAME_Y = -20.5;
  const PART_Y = -28;
  const LABEL_Y = -35;

  const nameOf = (pinId: string): string => {
    const dot = pinId.indexOf('.');
    return dot > 0 ? pinId.slice(0, dot) : pinId;
  };

  const pinIds = $derived(Object.keys(device.pins));
  const names = $derived(pinIds.map(nameOf));
  const widestName = $derived(Math.max(0, ...names.map((name) => textWidth(name, 5))));
  // Neighboring antennas sit far enough apart for their names, on a 10-unit grid.
  const pitch = $derived(Math.max(20, Math.ceil((widestName + 4) / 10) * 10));
  const halfWidth = $derived(Math.max(PRONG_HALF, widestName / 2) + 1);
  const lastX = $derived(Math.max(0, pinIds.length - 1) * pitch);
  const middleX = $derived((side * lastX) / 2);

  // Lying (90° and 270°), the antennas point sideways: each name past its
  // prongs' tips, centred on it, and the label and part over the topmost one,
  // centred over the antenna and its name.
  const NAME_GAP = 2;
  const nameReach = (name: string) => -PRONG_Y + NAME_GAP + textWidth(name, 5) / 2;
  const lyingX = $derived((-PRONG_Y + NAME_GAP + widestName) / 2);
  // The topmost antenna's offset along the column at 90° and at 270°.
  const top90 = $derived(Math.min(0, side * lastX));
  const top270 = $derived(Math.min(0, -side * lastX));
  // A line `above` this far over the topmost antenna's axis when lying.
  const lying = (above: number) => ({
    x90: top90 - PRONG_HALF - above,
    y90: -lyingX,
    x270: -top270 + PRONG_HALF + above,
    y270: -lyingX,
  });
</script>

{#snippet antenna(pinId: string, x: number)}
  <path
    d="M{x},0 V{FEED_TOP}"
    class="selection wire-thickness tag-color"
    data-connected-pin-id={pinId}
  />
  <path
    d="M{x},{FEED_TOP} V{PRONG_Y} M{x},{FORK_Y} L{x - PRONG_HALF},{PRONG_Y} M{x},{FORK_Y} L{x +
      PRONG_HALF},{PRONG_Y}"
    class="selection"
  />
  <circle cx={x} cy="0" r="1" class="transparent" data-pin-id={pinId} data-pin-dir="down" />
{/snippet}

<!-- Footprint: every antenna and its name. -->
<rect
  x={Math.min(0, side * lastX) - halfWidth}
  y={NAME_Y - 3.5}
  width={lastX + 2 * halfWidth}
  height={-NAME_Y + 4.5}
  class="area"
/>

{#each pinIds as pinId, index (pinId)}
  {@render antenna(pinId, side * index * pitch)}
  <UprightText
    class="pin"
    x0={side * index * pitch}
    y0={NAME_Y}
    x90={side * index * pitch}
    y90={-nameReach(names[index])}
    x180={side * index * pitch}
    y180={NAME_Y}
    x270={side * index * pitch}
    y270={-nameReach(names[index])}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {names[index]}
  </UprightText>
{/each}

{#if device.part}
  <UprightText
    class="part"
    x0={middleX}
    y0={PART_Y}
    x180={middleX}
    y180={PART_Y}
    {...lying(5.5)}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {device.part}
  </UprightText>
{/if}
{#if device.label}
  <UprightText
    class="label"
    x0={middleX}
    y0={device.part ? LABEL_Y : PART_Y}
    x180={middleX}
    y180={device.part ? LABEL_Y : PART_Y}
    {...lying(device.part ? 12.5 : 5.5)}
    text-anchor="middle"
    dominant-baseline="central"
  >
    {device.label}
  </UprightText>
{/if}
