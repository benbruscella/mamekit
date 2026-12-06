// Mounting a cartridge on a console board.
//
// The console room works out which dump a visitor holds and the shell boots
// it. Between the two sits one step every console shares: read the dump the
// way the console's own software list says to, then turn it into the regions
// its PCB loads and the board's `cart` selection. It lives here, outside the
// room's DOM, so the acceptance harness boots a contract's cartridge through
// exactly the code a visitor's cartridge goes through.

import { cartImageFromSoftlistSet, programSize, resolveFlatCart } from './cart-identify.ts';
import {
  identify,
  inesFromSoftlistSet,
  inesSoftwarePart,
  mountedINesPrg,
  parseINes,
  type ResolvedCart,
  type SoftCatalog,
} from './nes-ines.ts';
import { generatedDeviceDefinition, slotCardForImage } from './generated-device.ts';
import type { BoardImage } from '../ir/host-config.ts';
import type { ShellConfig } from './shell.ts';
import { peripheralCards } from './input.ts';
import { softwarePart } from './title-start.ts';
import type { Regions } from './types.ts';

/** The generated device registry a slot device is looked up in. */
export interface SlotDeviceRegistry {
  generatedDeviceDefinition: typeof generatedDeviceDefinition;
  slotCardForImage: typeof slotCardForImage;
}

/** What this console can play, and how its cartridges are read. */
export interface CartSupport {
  slots: string[];
  games: string[];
  /** The NES is the one console whose dumps carry a header and two areas. */
  ines: boolean;
  defaultSlot?: string;
  /** Boards the slot declares that this build cannot run, and why. */
  unsupported?: Record<string, string>;
  /** The board the slot's own code picks for an uncatalogued image. */
  slotForImage?: (name: string, bytes: Uint8Array) => string | undefined;
}

/**
 * The console's cartridge support, from its generated config.
 *
 * Which reader applies is the console's own property, taken from the software
 * list's cartridge interface. Sniffing the bytes instead lets parseINes accept
 * a ColecoVision dump whose first bytes happen to pass, and the NES matcher
 * then grades it against a catalog that is not the NES's.
 *
 * A slot that mounts its own cartridges (`slotDevice`) is asked directly:
 * the boards it plays are the cards it was generated with, and which board an
 * uncatalogued dump needs is what its own get_default_card_software answers.
 */
export function cartSupport(
  cfg: ShellConfig,
  /**
   * Where the generated slot device is registered: this module's own runtime
   * in the browser; the acceptance harness hands in the copy it loaded from
   * dist, which is the one its registry filled.
   */
  devices: SlotDeviceRegistry = { generatedDeviceDefinition, slotCardForImage },
): CartSupport {
  const device = cfg.cart?.slotDevice;
  const slot = device ? devices.generatedDeviceDefinition(device.type)?.slot : undefined;
  return {
    slots: cfg.cart?.slots ?? Object.keys(slot?.cards ?? slot?.options ?? {}),
    // Filled by the room from the shelf index: the versions checked against MAME.
    games: [],
    ines: (cfg.cart?.interface ?? 'nes_cart') === 'nes_cart',
    // A list entry naming no board takes the slot's own fallback, as
    // software_get_default_slot answers it: the Game Boy's plain ROM board.
    ...(cfg.cart?.defaultSlot ?? slot?.default ? { defaultSlot: (cfg.cart?.defaultSlot ?? slot?.default)! } : {}),
    ...(slot?.unsupported ? { unsupported: slot.unsupported } : {}),
    ...(device && slot
      ? { slotForImage: (name: string, bytes: Uint8Array) => devices.slotCardForImage(device.type, { name, bytes }) }
      : {}),
  };
}

/** Parse and identify one cartridge image against the console's catalog. */
export function resolveCartImage(
  bytes: Uint8Array,
  catalog: SoftCatalog | null,
  support: CartSupport,
  /** the set the image was filed as, taken of two sets with the same chips */
  prefer?: string,
): ResolvedCart | null {
  if (!support.ines) return resolveFlatCart(bytes, catalog, support, prefer);
  const ines = parseINes(bytes);
  return ines ? identify(ines, catalog, support, prefer) : null;
}

/**
 * The cartridge image inside a zip, in the order the room's own drop handling
 * tries: a whole image, else a MAME software-list set of the cart's chips,
 * rebuilt by CRC because chip file names do not sort into load order.
 */
export function cartImageFromZip(
  files: Map<string, Uint8Array>,
  catalog: SoftCatalog | null,
  support: CartSupport,
  prefer?: string,
): Uint8Array | null {
  if (support.ines) {
    for (const bytes of files.values()) if (parseINes(bytes)) return bytes;
    return inesFromSoftlistSet(files, catalog, prefer)?.bytes ?? null;
  }
  const set = cartImageFromSoftlistSet(files, catalog, prefer);
  if (set) return set.bytes;
  const parts = [...files.values()].filter(bytes => bytes.length > 0);
  return parts.length === 1 ? parts[0]! : null;
}

/**
 * What a resolved cartridge mounts as: the regions its PCB loads, and the
 * board's `cart` selection; or, for a slot that mounts its own cartridges,
 * the image handed to it.
 *
 * A catalogued NES cartridge goes in as its software-list part, which is what
 * `mame nes <name>` mounts: call_load_pcb reads the board's features from it
 * (a VRC4's address-line wiring, an MMC1's revision, a Namco 163's volume).
 * Anything else goes in as the file it is, for call_load_ines to read.
 */
export function mountCart(
  cfg: ShellConfig,
  resolved: ResolvedCart,
): {
  regions: Regions;
  cart: NonNullable<ShellConfig['board']['cart']>;
  images?: Record<string, BoardImage>;
  /** Controllers the title needs, by slot (its list's `peripheral` feature). */
  slotCards?: Record<string, string>;
  /**
   * The machine's ROM regions for this cartridge: the console's own, and the
   * device firmware its board carries (a VRC7's ds1001.zip), not another's.
   */
  roms: ShellConfig['roms'];
} | null {
  const regions: Regions = {};
  // The board identify() settled on -- the software part's `slot` feature, or
  // what the slot's own code picks for the file -- decides which board
  // firmware the machine needs.
  const card = resolved.slot;
  const roms = (cfg.roms ?? []).filter(spec => !spec.cards || (card !== null && spec.cards.includes(card)));
  const device = cfg.cart?.slotDevice;
  if (resolved.ines && device) {
    const entry = resolved.meta;
    const image: BoardImage = entry && !resolved.approx
      ? { name: entry.name, software: inesSoftwarePart(resolved.ines, entry) }
      : { name: 'cartridge.nes', bytes: resolved.ines.file };
    // Duck Hunt asks for the Zapper, Arkanoid for the Vaus: the room fits
    // the controller as MAME's `-ctrl2 zapper` would.
    const peripherals = entry?.features?.peripheral?.split(',').map(name => name.trim()).filter(Boolean) ?? [];
    const slotCards = peripheralCards(cfg.bindings ?? [], peripherals);
    return {
      regions, cart: {}, images: { [device.tag]: image },
      ...(Object.keys(slotCards).length ? { slotCards } : {}),
      roms,
    };
  }
  if (resolved.ines) {
    regions.prg = mountedINesPrg(resolved.ines);
    if (resolved.ines.chr) regions.chr = resolved.ines.chr; // omitted => CHR-RAM cart
    return {
      regions,
      cart: {
        mapper: resolved.mapper,
        mirroring: resolved.ines.mirroring,
        battery: resolved.ines.battery,
      },
      roms,
    };
  }
  // Any other slot that mounts its own cartridges (the SNES's) is handed a
  // catalogued cartridge as its software-list part, which its own
  // get_default_card_software and call_load read; anything else as the file.
  if (device && resolved.image) {
    const entry = resolved.meta;
    const bytes = resolved.image.bytes;
    const chips = entry && !resolved.approx
      ? new Map(entry.prg.roms.map((rom, index) => [String(index), bytes.subarray(rom.offset, rom.offset + rom.size)]))
      : undefined;
    // A side area's chips ride after the program area (cartImageFromSoftlistSet).
    let end = entry ? programSize(entry) : 0;
    for (const [index, rom] of (entry?.extra ?? []).entries()) {
      if (chips && end + rom.size <= bytes.length) chips.set(`extra${index}`, bytes.subarray(end, end + rom.size));
      end += rom.size;
    }
    const software = entry && chips ? softwarePart(chips, entry) : undefined;
    const image: BoardImage = entry && software
      ? { name: entry.name, software: { ...software, features: { ...software.features, ...(entry.pcb ? { pcb: entry.pcb } : {}) } } }
      : { name: `cartridge${cfg.cart?.extensions?.[0] ?? ''}`, bytes };
    return { regions, cart: {}, images: { [device.tag]: image }, roms };
  }
  const region = cfg.cart?.romRegion;
  if (!region || !resolved.image) return null;
  regions[region] = resolved.image.bytes;
  return { regions, cart: { ...(resolved.slot ? { slot: resolved.slot } : {}) }, roms };
}
