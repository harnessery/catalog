<script lang="ts">
  import type { SymbolDevice } from '@harnessery/sdk';
  import { Stud, UprightText, textWidth } from '@harnessery/sdk';

  let {
    device,
    mirror = false,
    pinOrder,
  }: {
    device: SymbolDevice;
    mirror?: boolean;
    // Effective display order of the element's pins (hidden pins included);
    // undefined → the definition's key order.
    pinOrder?: string[];
  } = $props();

  // A connector's shell (backshell) pin suffix.
  const SHELL_PIN = 'SHELL';

  const part = $derived(device.part);

  // ── Layout from the pins given ─────────────────────────────────────────
  /** Pins to lay out, in order: only the pins present in `device.pins`. */
  const orderedPins = $derived(
    pinOrder === undefined
      ? Object.keys(device.pins)
      : pinOrder.filter((pinId) => Object.hasOwn(device.pins, pinId)),
  );

  const { pins, connectors, hasShell } = $derived.by(() => {
    const connectors: Record<string, string[]> = {};
    const hasShell: Record<string, boolean> = {};

    const pins: string[] = [];
    for (const pinId of orderedPins) {
      const [connName, name] = pinId.split('.', 2);
      if (name && Object.hasOwn(device.connectors, connName)) {
        // A connector's shell pin (conventionally `SHELL` with signal `BACKSHELL`)
        // is drawn separately (an L-shaped lead hanging from the connector's bottom
        // edge), so it is not part of the pin column.
        if (name === SHELL_PIN) {
          hasShell[connName] = true;
          continue;
        }
        connectors[connName] = connectors[connName] ?? [];
        connectors[connName].push(name);
      } else {
        pins.push(connName);
      }
    }
    // A connector whose shell pin is visible but which has no other visible
    // pins must still render its band — otherwise the shell lead (and its
    // `data-pin-id` discovery dot) would vanish when every non-shell pin of
    // the connector is hidden, silently dropping the backshell's connections.
    for (const connName of Object.keys(hasShell)) {
      connectors[connName] ??= [];
    }
    return { pins, connectors, hasShell };
  });

  const pitch = 10;
  const bodyPad = 10;
  const gap = 10;
  const connectorWidth = 6;
  // A connector's shell pin drops this far below the connector rect before
  // turning sideways; the extra space is reserved inside the connector band.
  const shellDrop = 8;
  const shellPad = 4;
  // A stud terminal is centered on the body edge, without a lead. Its wire (and
  // the wire's label) starts right there, so the pin number goes inside the body,
  // between the stud and the signal text.
  const studSize = 4;
  const studNumberInset = studSize + 1;
  const signalInset = 3;

  /** A pin whose portal is a stud is drawn as a stud on the device, too. */
  function isStud(pinId: string): boolean {
    return device.pins[pinId]?.portal === 'Stud';
  }

  // ── Body width ──────────────────────────────────────────────────────────
  // Signal text renders inside the body, anchored `signalInset` from the pin
  // edge and extending toward the center, so the body must be wide enough to
  // hold the longest signal of the pins given.
  const minBodyWidth = 40;
  // Signals and pin numbers are drawn `pin`: 5px, regular.
  const pinFontSize = 5;
  // Room the body keeps past its longest signal: the edge inset, and a gap
  // on the far side.
  const signalRoom = 12;

  const longestSignal = $derived(
    Math.max(
      0,
      ...Object.values(device.pins).map((pin) =>
        pin.signal ? textWidth(pin.signal, pinFontSize) : 0,
      ),
    ),
  );

  // Where signal text of a stud pin starts: past the stud and its pin number.
  const studSignalInset = $derived.by(() => {
    const longestNumber = Math.max(
      0,
      ...pins.filter(isStud).map((pinId) => textWidth(pinId, pinFontSize)),
    );
    return longestNumber > 0 ? studNumberInset + Math.ceil(longestNumber) + 2 : signalInset;
  });

  // The longest signal and its room (and the stud's share), rounded up to an
  // even width so the pins, at half the width past the center, stay on whole
  // coordinates.
  const bodyWidth = $derived(
    Math.max(
      minBodyWidth,
      2 * Math.ceil((longestSignal + signalRoom + studSignalInset - signalInset) / 2),
    ),
  );

  // regular pin section height
  const regularHeight = $derived(pins.length > 0 ? (pins.length - 1) * pitch + bodyPad * 2 : 0);

  // per-connector band heights (connectors with a shell pin reserve room for
  // the shell lead). A connector whose only visible pin is its shell
  // (backshell) pin still counts as one pin slot so the connector rect — and
  // the shell lead that hangs from its bottom edge — stay visible when every
  // non-shell pin is hidden.
  const connectorHeights = $derived.by(() =>
    Object.entries(connectors).map(
      ([name, pins]) =>
        Math.max(pins.length, hasShell[name] ? 1 : 0) * pitch +
        (hasShell[name] ? shellDrop + shellPad : 0),
    ),
  );

  // connector section height
  const connectorsHeight = $derived.by(() => {
    let height = 0;
    for (const h of connectorHeights) {
      height += h;
    }
    const count = Object.keys(connectors).length;
    if (count > 1) {
      height += count * gap;
    }
    return height;
  });

  // total body height
  const totalHeight = $derived.by(() => {
    let h = regularHeight;
    h += connectorsHeight;
    // minimum body height
    if (h < 20) {
      h = 20;
    }
    return h;
  });

  const halfH = $derived(totalHeight / 2);
  const halfW = $derived(bodyWidth / 2);

  // The body ends half a pitch past a regular pin at its top or bottom (a
  // connector band keeps its own room). Only the drawn body is trimmed: the
  // pins keep their offsets from the origin, so they stay on the grid.
  const regularTrim = pitch / 2;
  const bodyTop = $derived(-halfH + (pins.length > 0 ? regularTrim : 0));
  const bodyBottom = $derived(
    halfH - (pins.length > 0 && Object.keys(connectors).length === 0 ? regularTrim : 0),
  );
  const bodyHeight = $derived(bodyBottom - bodyTop);

  // Regular pin positions
  const regularStartY = $derived(-totalHeight / 2 + bodyPad);

  // Connector start positions
  const connectorYOffsets = $derived.by(() => {
    let y = -totalHeight / 2 + regularHeight;
    const offsets: number[] = [];
    for (const height of connectorHeights) {
      offsets.push(y);
      y += height + gap;
    }
    return offsets;
  });

  // ── Mirroring ──────────────────────────────────────────────────────────
  const scaleX = $derived(mirror ? -1 : 1);
  const pinAnchor = $derived<'start' | 'end'>(mirror ? 'end' : 'start');
  const signalAnchor = $derived<'start' | 'end'>(mirror ? 'start' : 'end');
  const connectorRectX = $derived(mirror ? -halfW - connectorWidth : halfW);
</script>

<!-- Body -->
<rect x={-halfW} y={bodyTop} width={bodyWidth} height={bodyHeight} class="opaque selection" />

<!-- Footprint (hit target + geometry box): the body rect extended past the
     pin stubs — regular pins end at halfW+6, connector pins at halfW+12 (the
     shell lead included), studs at halfW+4 — so a wire clearing the footprint
     is clear of the leads too. -->
<rect x={-halfW - 12} y={bodyTop} width={bodyWidth + 24} height={bodyHeight} class="area" />

<!-- Regular pins -->
{#each pins as pinId, idx (pinId)}
  {@const y = regularStartY + idx * pitch}
  {@const stud = isStud(pinId)}
  {@const numberX = (stud ? halfW - studNumberInset : halfW + 2) * scaleX}
  {@const signalX = (halfW - (stud ? studSignalInset : signalInset)) * scaleX}
  {@const signal = device.pins[pinId]?.signal}

  <!-- The pin's terminal carries its intrinsic direction (the way its wire
       leaves): the column side, so `right` normally and `left` when the symbol
       is mirrored (mirror flips the column to the other side). -->
  {#if stud}
    <Stud x={halfW * scaleX} {y} size={studSize} {pinId} dir={mirror ? 'left' : 'right'} />
  {:else}
    <!-- pin stub line -->
    <line x1={halfW * scaleX} y1={y} x2={(halfW + 6) * scaleX} y2={y} />
    <!-- pin discovery dot -->
    <circle
      cx={(halfW + 6) * scaleX}
      cy={y}
      r={1}
      class="transparent"
      data-pin-id={pinId}
      data-pin-dir={mirror ? 'left' : 'right'}
    />
  {/if}
  <!-- pin number -->
  <UprightText
    class="pin"
    x0={numberX}
    x180={numberX}
    y0={stud ? y : y - 3}
    y180={stud ? y : y + 3}
    text-anchor={stud ? signalAnchor : pinAnchor}
    dominant-baseline="central"
  >
    {pinId}
  </UprightText>
  <!-- signal text -->
  {#if signal}
    <UprightText
      class="pin"
      x0={signalX}
      x180={signalX}
      y0={y}
      y180={y}
      dominant-baseline="central"
      text-anchor={signalAnchor}
    >
      {signal}
    </UprightText>
  {/if}
{/each}

<!-- Connectors -->
{#each Object.entries(connectors) as [name, pins], connIdx (name)}
  {@const connY = connectorYOffsets[connIdx]}
  {@const connH = Math.max(pins.length, hasShell[name] ? 1 : 0) * pitch}
  {@const connName = name}

  <!-- Connector body (small rectangle); a shell-only connector still renders a single pin slot.
       Tagged `data-connector-id` — this is the symbol-level opt-in for connector
       selection (the editor hit-tests it, and the properties panel switches to
       a connector-only pin view). Selection is highlighted via an editor-injected
       CSS rule, never by re-rendering the symbol. -->
  <rect
    x={connectorRectX}
    y={connY + 2}
    width={6}
    height={Math.max(connH - 4, 0)}
    class="opaque selection"
    data-connector-id={name}
  />

  <!-- Connector name label -->
  <UprightText
    class="pin"
    x0={(halfW + 3) * scaleX}
    x180={(halfW + 3) * scaleX}
    y0={connY - 2}
    y180={connY + connH + 2}
    text-anchor={pinAnchor}
    dominant-baseline="text-bottom"
  >
    {connName}
  </UprightText>

  <!-- Connector pins -->
  {#each pins as suffix, pinIdx (suffix)}
    {@const pinY = connY + pinIdx * pitch + pitch / 2}
    {@const pinId = `${connName}.${suffix}`}
    {@const signal = device.pins[pinId]?.signal}

    <!-- pin stub line from connector edge -->
    <line
      x1={(halfW + connectorWidth) * scaleX}
      y1={pinY}
      x2={(halfW + connectorWidth + 6) * scaleX}
      y2={pinY}
    />
    <!-- pin discovery dot -->
    <circle
      cx={(halfW + connectorWidth + 6) * scaleX}
      cy={pinY}
      r={1}
      class="transparent"
      data-pin-id={pinId}
      data-pin-dir={mirror ? 'left' : 'right'}
    />
    <!-- connector pin number -->
    <UprightText
      class="pin"
      x0={(halfW + connectorWidth + 2) * scaleX}
      x180={(halfW + connectorWidth + 2) * scaleX}
      y0={pinY - 3}
      y180={pinY + 3}
      text-anchor={pinAnchor}
      dominant-baseline="central"
    >
      {suffix}
    </UprightText>

    <!-- signal text -->
    {#if signal}
      <UprightText
        class="pin"
        x0={(halfW - 3) * scaleX}
        x180={(halfW - 3) * scaleX}
        y0={pinY}
        y180={pinY}
        dominant-baseline="central"
        text-anchor={signalAnchor}
      >
        {signal}
      </UprightText>
    {/if}
  {/each}

  <!-- Connector shell pin: L-shaped lead from the connector's bottom edge -->
  {#if hasShell[name]}
    {@const shellPinId = `${connName}.${SHELL_PIN}`}
    {@const shellX0 = connectorRectX + connectorWidth / 2}
    {@const shellY0 = connY + connH - 2}
    {@const shellY = shellY0 + shellDrop}
    {@const shellX1 = (halfW + connectorWidth + 6) * scaleX}
    {@const shellSignal = device.pins[shellPinId]?.signal}

    <circle cx={shellX0} cy={shellY0} r={1} class="solid" />
    <path d="M{shellX0},{shellY0} v{shellDrop} h{(connectorWidth / 2 + 6) * scaleX}" />
    <!-- The shell lead's horizontal run ends pointing the same way as the
         column (right, or left when mirrored): its wire leaves that way. -->
    <circle
      cx={shellX1}
      cy={shellY}
      r={1}
      class="transparent"
      data-pin-id={shellPinId}
      data-pin-dir={mirror ? 'left' : 'right'}
    />
    {#if shellSignal}
      <UprightText
        class="pin"
        x0={(halfW - 3) * scaleX}
        x180={(halfW - 3) * scaleX}
        y0={shellY}
        y180={shellY}
        dominant-baseline="central"
        text-anchor={signalAnchor}
      >
        {shellSignal}
      </UprightText>
    {/if}
  {/if}
{/each}

<!-- Device label -->
{#if device.label}
  <UprightText
    class="label"
    x0={0}
    x180={0}
    y0={bodyTop - 3}
    y180={bodyBottom + 3}
    text-anchor="middle"
    dominant-baseline="text-bottom"
  >
    {device.label}
  </UprightText>
{/if}
{#if part}
  <UprightText
    class="part"
    x0={0}
    x180={0}
    y0={bodyBottom + 3}
    y180={bodyTop - 3}
    text-anchor="middle"
    dominant-baseline="hanging"
  >
    {part}
  </UprightText>
{/if}
