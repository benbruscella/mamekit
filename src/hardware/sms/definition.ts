import type { PortDeclaration } from '../ports.ts';

export const SMS_ID = 'sms';

/**
 * Board-visible Master System devices.
 *
 * The cartridge PCBs are compiled as source-declared children of the slot by
 * extract.ts, as the NES, Game Boy and ColecoVision packages do for their own
 * cards, and the joypad as the child of each controller port. The VDP (with
 * its SEGAPSG) is an ordinary MAME device the driver reaches through its own
 * I/O map, so it lowers through the generic device compiler.
 */
export const SMS_MAME_TYPES = [
  'SMS_CART_SLOT',
  'SMS_CONTROL_PORT',
] as const;

export const SMS_PORTS: readonly PortDeclaration[] = [
  { name: 'slot', kind: 'bus', note: 'source-selected generated cartridge board, mounted by its own call_load' },
  { name: 'registers', kind: 'registers', note: 'read_cart/write_cart/write_mapper through the driver read_bus/write_cart' },
  { name: 'controllers', kind: 'input', note: 'the controller each port holds, its in_r and TH line' },
];

export function smsDeviceIrArtifact(type: string): string {
  return `devices/${type.toLowerCase()}.device.ir.json`;
}

export function smsDeviceModuleArtifact(type: string): string {
  return `devices/${type.toLowerCase()}.ts`;
}
