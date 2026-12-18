import type { AttributeDefinition, DeviceTypePinInfo } from '@harnessery/sdk';

/**
 * The pins of a mated connector pair with `pinCount` positions: `pin.N` (the
 * male contacts) and `socket.N` (the female contacts), named for the contacts,
 * not the housings, since housing names differ between connector families.
 * Every pin hides on its own (the symbol closes up over the rows left out);
 * `pin N` is the shortcut group for a position, both its pin and its socket.
 */
export function connectorPins(pinCount: number) {
  const pins: Record<string, DeviceTypePinInfo> = {};
  const transfers: {
    from: string;
    to: string;
    rule: { type: 'passthrough' };
  }[] = [];
  for (let i = 1; i <= pinCount; i++) {
    pins[`pin.${i}`] = {
      signal: String(i),
      groups: [`pin ${i}`],
      termination: 'crimp contact',
    };
    pins[`socket.${i}`] = {
      signal: String(i),
      groups: [`pin ${i}`],
      termination: 'crimp contact',
    };
    transfers.push({
      from: `pin.${i}`,
      to: `socket.${i}`,
      rule: { type: 'passthrough' },
    });
  }
  return { pins, transfers };
}

/**
 * The pin count as a readOnly device attribute, which the symbol draws from.
 * Its key is `pinCount`, not `pins`: a device already has a `pins` map.
 */
export function pinCountAttribute(pinCount: number): AttributeDefinition {
  return {
    key: 'pinCount',
    type: 'number',
    label: 'Number of pins',
    readOnly: true,
    default: pinCount,
  };
}
