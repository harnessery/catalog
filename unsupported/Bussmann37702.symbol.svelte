<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  // The `fuse` attrGroup on the output stud pins.
  interface FusePinAttributes {
    rating?: string;
    label?: string;
    short?: string;
  }
  // Each half is drawn when its output stud is given (hide groups `switched` /
  // `unswitched`). The switched output goes through the relay when its signal
  // pins are given; a Power Fuse Module (37701) has none.
  const switched = $derived(Object.hasOwn(device.pins, '3'));
  const relay = $derived(Object.hasOwn(device.pins, 'J1.1') || Object.hasOwn(device.pins, 'J1.2'));
  const unswitched = $derived(Object.hasOwn(device.pins, '2'));
  const fuseSwitched = $derived((device.pins['3']?.attributes ?? {}) as FusePinAttributes);
  const fuseUnswitched = $derived((device.pins['2']?.attributes ?? {}) as FusePinAttributes);
  const part = $derived(device.part);
  const both = $derived(unswitched && switched);

  // Mirrored, the drawing flips left to right; text is placed at the flipped
  // x, never flipped itself.
  const side = $derived(mirror ? -1 : 1);

  // The body's top and bottom edges; it is centred on x = 0.
  const top = $derived(both ? -20 : -10);
  const bottom = $derived(both ? 30 : switched ? 20 : 10);

  // Each half's fuse: where its group sits, its stud's x in the group, and
  // where its rating goes when the module stands on end (across the fuse, so
  // below it: between the fuses, above the relay's coil line, or out of a
  // body too narrow for it). The stud's short name sits above its wire;
  // standing on end, centred between the two wires when there are two.
  interface Half {
    key: string;
    fuse: FusePinAttributes;
    x: number;
    y: number;
    studX: number;
    ratingAcross: number;
    shortAcross: number;
  }
  const halves = $derived(
    [
      switched
        ? {
            key: 'switched',
            fuse: fuseSwitched,
            x: -15,
            y: unswitched ? 10 : 0,
            studX: 55,
            ratingAcross: relay ? 5 : 2.5 + textWidth(fuseSwitched.rating ?? '', 6) / 2,
            shortAcross: unswitched ? -10 : -2.5 - textWidth(fuseSwitched.short ?? '', 6) / 2,
          }
        : undefined,
      unswitched
        ? {
            key: 'unswitched',
            fuse: fuseUnswitched,
            x: switched ? -15 : 0,
            y: switched ? -10 : 0,
            studX: switched ? 55 : 20,
            ratingAcross: switched ? 6.35 : 13 + textWidth(fuseUnswitched.rating ?? '', 6) / 2,
            shortAcross: -2.5 - textWidth(fuseUnswitched.short ?? '', 6) / 2,
          }
        : undefined,
    ].filter((half): half is Half => half !== undefined),
  );

  // Label above the body and part below it; standing on end, both beside its
  // top edge, centred on it, label over part.
  const LINE = 7;
  const lines = $derived.by(() => {
    const present = [
      { text: device.label, kind: 'label', baseline: 'auto', y0: top - 3, y180: bottom + 3 },
      { text: part, kind: 'part', baseline: 'hanging', y0: bottom + 3, y180: top - 3 },
    ].filter((line): line is typeof line & { text: string } => Boolean(line.text));
    return present.map((line, index) => {
      const middle = (index - (present.length - 1) / 2) * LINE;
      const level = line.baseline === 'hanging' ? middle - 2.2 : middle + 2.2;
      const across = top - 3 - textWidth(line.text, 6) / 2;
      return { ...line, x90: level, y90: across, x270: -level, y270: across };
    });
  });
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
  <path d="M0,-4 v-6.25" stroke-dasharray="2 1" />
  <rect x="-8" y="-4" width="16" height="12" class="opaque" />
  <path d="M-22,2 h14 M22,2 h-14" class="opaque" />
{/snippet}

<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  {#if unswitched && switched}
    <rect x="-40" y="-20" width="80" height="50" class="opaque selection" />
    <!-- Footprint: the body extended past the stud terminals (r=4 at x=±40). -->
    <rect x="-44" y="-20" width="88" height="50" class="area" />
  {:else if unswitched}
    <rect x="-20" y="-10" width="40" height="20" class="opaque selection" />
    <rect x="-24" y="-10" width="48" height="20" class="area" />
  {:else if switched}
    <rect x="-40" y="-10" width="80" height="30" class="opaque selection" />
    <rect x="-44" y="-10" width="88" height="30" class="area" />
  {/if}

  <!-- Switched -->
  {#if switched}
    {@const y = unswitched ? 10 : 0}
    <g transform="translate(-15,{y})">
      <title>{fuseSwitched.label}</title>
      <path d="M-10,0 c10,-8 10,8 20,0 h{relay ? 1 : 45}" />
      <path d="M-25,{-y} l10,{y} h5" />
      {#if relay}
        <g transform="translate(33, 8)">
          {@render relayGroup()}
        </g>
        <path d="M-25,10 h36" />
      {/if}
      <circle cx="-10" cy="0" r="1" class="opaque" />
      <circle cx="10" cy="0" r="1" class="opaque" />

      {#if relay}
        <circle cx="-25" cy="10" r="1" class="opaque" data-pin-id="J1.1" data-pin-dir="left" />
        <circle cx="55" cy="10" r="1" class="opaque" data-pin-id="J1.2" data-pin-dir="right" />
      {/if}

      {@render studTerminal({ x: 55, y: 0, size: 4, pinId: '3', dir: 'right' })}
    </g>
  {/if}

  <!-- Unswitched -->
  {#if unswitched}
    {@const y = switched ? -10 : 0}
    <g transform="translate({switched ? -15 : 0}, {y})">
      <title>{fuseUnswitched.label}</title>

      <path d="M-10,0 c10,-8 10,8 20,0 h{switched ? 45 : 10}" />
      <path d="M{switched ? -25 : -20},{-y} l{switched ? 10 : 5},{y} h5" />
      <circle cx="-10" cy="0" r="1" class="opaque" />
      <circle cx="10" cy="0" r="1" class="opaque" />
      {@render studTerminal({ x: switched ? 55 : 20, y: 0, size: 4, pinId: '2', dir: 'right' })}
    </g>
  {/if}

  {@render studTerminal({ x: switched ? -40 : -20, y: 0, size: 4, pinId: '1', dir: 'left' })}
</g>

<!-- A fuse's short name by its stud, its rating over the fuse (beside it,
     standing on end); each centred on one spot per pose. -->
{#each halves as half (half.key)}
  {#if half.fuse.short}
    {@const shortX = half.x + half.studX + 2 + textWidth(half.fuse.short, 6) / 2}
    {@const studAcrossX = half.x + half.studX + 6.5}
    <UprightText
      class="caption"
      x0={side * shortX}
      y0={half.y - 7.2}
      x90={side * studAcrossX}
      y90={half.y + half.shortAcross}
      x180={side * shortX}
      y180={half.y + 7.2}
      x270={side * studAcrossX}
      y270={half.y + half.shortAcross}
      text-anchor="middle"
      dominant-baseline="central"
    >
      {half.fuse.short}
    </UprightText>
  {/if}
  {#if half.fuse.rating}
    <UprightText
      class="caption"
      x0={side * (half.x - 5)}
      y0={half.y - 5.2}
      x90={side * (half.x - 5)}
      y90={half.y + half.ratingAcross}
      x180={side * (half.x - 5)}
      y180={half.y + 5.2}
      x270={side * (half.x - 5)}
      y270={half.y + half.ratingAcross}
      text-anchor="middle"
      dominant-baseline="central"
    >
      {half.fuse.rating}
    </UprightText>
  {/if}
{/each}

{#each lines as line (line.kind)}
  <UprightText
    class={line.kind}
    x0={0}
    y0={line.y0}
    x90={line.x90}
    y90={line.y90}
    x180={0}
    y180={line.y180}
    x270={line.x270}
    y270={line.y270}
    text-anchor="middle"
    dominant-baseline={line.baseline}
  >
    {line.text}
  </UprightText>
{/each}
