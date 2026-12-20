<!-- harnessery-symbol: source=github:harnessery/catalog commit=586eaafdb26340d6e0b88c22e02a9e88c519654e name=Shunt hash=fab10eaf -->
<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { UprightText, textWidth } from '@harnessery/sdk';

  let { device, mirror = false }: { device: SymbolDevice; mirror?: boolean } = $props();

  const LINE = 7;

  // Label, then part, on the side with no wire: below the body at 0°, above
  // it at 180° (the sense wires leave the top edge), left of it at 90° and
  // right at 270°, centred on it. The drawing is symmetric, so mirroring moves
  // no text.
  const lines = $derived.by(() => {
    const present = [
      { text: device.label, kind: 'label' },
      { text: device.part, kind: 'part' },
    ].filter((line): line is { text: string; kind: string } => Boolean(line.text));
    return present.map((line, index) => {
      const across = 8 + textWidth(line.text, 6) / 2;
      const top = -2.2 + (index - (present.length - 1) / 2) * LINE;
      return {
        ...line,
        y0: 8 + index * LINE,
        y180: 12.4 + index * LINE,
        x90: top,
        y90: across,
        x270: -top,
        y270: across,
      };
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

<!-- Current studs on the body's sides, sense pins on short leads up from its
     top corners. -->
<g transform={mirror ? 'scale(-1, 1)' : undefined}>
  <!-- Footprint: the whole symbol and its labels, with a margin. -->
  <rect x="-16" y="-15" width="32" height="31" class="area" />

  <rect x="-10" y="-5" width="20" height="10" class="opaque selection" />
  <path d="M-10,-5 V-10 M10,-5 V-10" />

  {@render studTerminal({ x: -10, y: 0, size: 4, pinId: 'STUD1', dir: 'left' })}
  {@render studTerminal({ x: 10, y: 0, size: 4, pinId: 'STUD2', dir: 'right' })}

  <circle cx={-10} cy={-10} r="1" class="opaque" data-pin-id="SHUNT1" data-pin-dir="up" />
  <circle cx={10} cy={-10} r="1" class="opaque" data-pin-id="SHUNT2" data-pin-dir="up" />
</g>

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
    dominant-baseline="hanging"
  >
    {line.text}
  </UprightText>
{/each}
