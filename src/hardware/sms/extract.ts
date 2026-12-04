import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  compileMameDevice,
  type GeneratedDeviceDefinition,
} from '../../mame/device-compiler.ts';
import { generatedDeviceExecutableSource } from '../../mame/device-codegen.ts';
import { cartSlotFacts } from '../../mame/cart-slot.ts';
import {
  indexMameHardware,
  type MameHardwareDefinition,
} from '../../mame/hardware.ts';
import type {
  CapabilityArtifact,
  CapabilityEntry,
  CapabilityExtraction,
  CapabilityInput,
  LoweredMethod,
} from '../contract.ts';
import {
  SMS_MAME_TYPES,
  smsDeviceIrArtifact,
  smsDeviceModuleArtifact,
} from './definition.ts';

/** MAME's own file for the Sega 8-bit cartridge slots and their option lists. */
const SLOT_FILE = 'src/devices/bus/sega8/sega8_slot.cpp';

/**
 * The slot-interface function each cartridge slot is handed in sms.cpp: the
 * Master System's `sms_cart`, and the Mark III's `sg1000mk3_cart`, which adds
 * the SG-1000 boards. Checked against the driver's own statement for every
 * machine that uses the slot, so a driver handing it another table fails
 * generation rather than mounting the wrong boards.
 */
const CARTRIDGE_OPTIONS: Readonly<Record<string, string>> = {
  SMS_CART_SLOT: 'sms_cart',
  SG1000MK3_CART_SLOT: 'sg1000mk3_cart',
  // The Sega Card slot of the Master System (sms1) and the Mark III, handed
  // the cartridge table: `SMS_CARD_SLOT(config, "mycard", sms_cart, nullptr)`.
  SMS_CARD_SLOT: 'sms_cart',
};

/**
 * Slots fitted empty that this package builds without cards: the Mark III's
 * SG-1000 expansion port (`sg1000_expansion_devices`, its default nullptr)
 * holds a keyboard or the FM unit only when one is plugged, and nothing on
 * the shelf plugs one. Empty, its own methods answer that no card is there
 * (`is_readable`, `is_writeable`), as MAME's do.
 */
const EMPTY_SLOTS: ReadonlySet<string> = new Set(['SG1000_EXPANSION_SLOT']);

/** MAME's own file for the 9-pin controller options and their names. */
const CONTROLLERS_FILE = 'src/devices/bus/sms_ctrl/controllers.cpp';

/** The slot-interface function the sms driver hands SMS_CONTROL_PORT. */
const CONTROLLER_OPTIONS_FUNCTION = 'sms_control_port_devices';

/**
 * Compile the Master System's cartridge slots with the PCBs each declares,
 * and its controller ports with the controller each holds.
 *
 * A slot is an image device and mounts its own cartridges, as the NES's, the
 * SNES's and the Game Boy's do: get_default_card_software picks the board
 * from the software part's `slot` feature or from the ROM itself
 * (get_cart_type), and call_load allocates the ROM region and cartridge RAM
 * the board then banks. Slot children stay inside the device definition, so
 * the browser registers exactly the devices the machine composes.
 */
export function extractSms(input: CapabilityInput): CapabilityExtraction | undefined {
  const present = input.entries.filter(entry =>
    SMS_MAME_TYPES.includes(entry.type as (typeof SMS_MAME_TYPES)[number]));
  if (!present.length) return undefined;

  const definitions = indexMameHardware(input.mameSource);
  const compiled = new Map<string, GeneratedDeviceDefinition>();
  for (const entry of present) {
    const definition = entry.definition as MameHardwareDefinition | undefined;
    if (!definition) continue;
    const device = compileMameDevice(input.mameSource, definition, entry.type);
    const table = CARTRIDGE_OPTIONS[entry.type];
    if (table) {
      checkHandedTable(entry, table);
      dropUncompiledMethods(device, entry.type);
      const cards = cartridgeOptions(input.mameSource, definitions, entry.type);
      device.slot = {
        member: slotCardMember(input.mameSource, definition, 'm_cart'),
        default: plainCartridgeOption(input.mameSource, entry.type),
        options: cards.options,
        ...(Object.keys(cards.unsupported).length ? { unsupported: cards.unsupported } : {}),
      };
      device.role = 'cartridge';
    } else if (EMPTY_SLOTS.has(entry.type)) {
      checkEmptyFitting(entry);
      dropUncompiledMethods(device, entry.type);
      device.slot = { member: slotCardMember(input.mameSource, definition, 'm_device'), options: {} };
    } else if (entry.type === 'SMS_CONTROL_PORT') {
      dropUncompiledMethods(device, 'SMS_CONTROL_PORT');
      const controllers = controllerOptions(input.mameSource, definitions, entry);
      device.slot = {
        member: slotCardMember(input.mameSource, definition, 'm_controller'),
        default: controllers.default,
        options: controllers.options,
      };
    }
    if (device.summary.diagnostics) continue;
    compiled.set(entry.type, device);
  }
  if (!compiled.size) return undefined;

  const artifacts: CapabilityArtifact[] = [];
  const executable: CapabilityExtraction['executable'] = {};
  const entryMethods: Record<string, readonly LoweredMethod[]> = {};
  const entrySourceFiles: Record<string, readonly string[]> = {};
  for (const [type, device] of compiled) {
    const ir = smsDeviceIrArtifact(type);
    artifacts.push(
      { path: ir, contents: JSON.stringify(device, null, 2) },
      {
        path: smsDeviceModuleArtifact(type),
        contents: generatedDeviceExecutableSource(device, ir.replace('devices/', '')),
      },
    );
    executable[type] = { kind: 'device', artifact: ir };
    entrySourceFiles[type] = device.sourceFiles;
    entryMethods[type] = device.methods.map(method => ({
      name: method.name,
      parameters: method.parameters,
      sourceFile: method.source.file,
      sourceLine: method.source.line,
      body: '',
      program: method.program,
    }));
  }
  return {
    executableTypes: [...compiled.keys()],
    executable,
    artifacts,
    entryMethods,
    entrySourceFiles,
  };
}

/**
 * Leave out the methods that do not lower, and say which: an image device's
 * host plumbing (header logging, battery files) can fail without the bus it
 * serves failing with it, but a dropped method is never silent.
 */
function dropUncompiledMethods(device: GeneratedDeviceDefinition, label: string): void {
  const dropped = device.methods.filter(method => method.program.diagnostics.length);
  if (dropped.length) console.warn(`  ! ${label}: ${dropped.map(method => method.name).join(', ')} did not lower`);
  device.methods = device.methods.filter(method => !method.program.diagnostics.length);
  device.summary.methods = device.methods.length;
  device.summary.compiledMethods = device.methods.length;
  device.summary.diagnostics = 0;
}

/**
 * The member the slot keeps its card in: the `m_x = get_card_device()` of the
 * slot's own device_start, read rather than assumed.
 */
function slotCardMember(
  mameSource: string,
  definition: MameHardwareDefinition,
  fallback: string,
): string {
  const source = readFileSync(join(mameSource, definition.sourceFile), 'utf8');
  return /\b(m_\w+)\s*=\s*get_card_device\s*\(\s*\)/.exec(source)?.[1] ?? fallback;
}

/** The option lines of one `void name(device_slot_interface &device)` table. */
function optionTable(source: string, name: string): [string, string][] {
  const body = new RegExp(`void\\s+${name}\\s*\\([^)]*\\)\\s*\\{([\\s\\S]*?)\\n\\}`).exec(source)?.[1];
  if (!body) throw new Error(`MAME no longer declares ${name}`);
  return [...body.matchAll(/option_add(?:_internal)?\s*\(\s*("[^"]+"|\w+)\s*,\s*(\w+)\s*\)/g)]
    .map(match => [match[1]!, match[2]!]);
}

/** `char const *const SMS_CTRL_OPTION_JOYPAD = "mspad";`, as a constant-to-option map. */
function optionNameConstants(source: string): Record<string, string> {
  const names: Record<string, string> = {};
  for (const match of source.matchAll(/\bchar\s+const\s*\*\s*const\s+(\w+)\s*=\s*"([^"]+)"\s*;/g)) {
    names[match[1]!] = match[2]!;
  }
  return names;
}

const optionName = (spelling: string, names: Record<string, string>): string | undefined =>
  spelling.startsWith('"') ? spelling.slice(1, -1) : names[spelling];

/**
 * The positional arguments of a device macro statement, such as
 * `SMS_CONTROL_PORT(config, m_port_ctrl1, sms_control_port_devices, SMS_CTRL_OPTION_JOYPAD)`.
 */
export function macroArguments(statement: string, type: string): string[] | undefined {
  const text = statement.trim();
  const open = new RegExp(`^${type}\\s*\\(`).exec(text);
  if (!open) return undefined;
  return text.slice(open[0].length).replace(/\)\s*;?\s*$/, '').split(',').map(part => part.trim());
}

/** Each machine that uses the slot hands it the table this package compiles. */
function checkHandedTable(entry: CapabilityEntry, table: string): void {
  for (const use of entry.uses ?? []) {
    for (const statement of use.configuration ?? []) {
      const handed = macroArguments(statement, entry.type)?.[2];
      if (handed && handed !== table) {
        throw new Error(`${use.game} hands ${entry.type} ${handed}; the sms package compiles ${table}`);
      }
    }
  }
}

/** Each machine fits the empty slot with no default card (`..., nullptr, ...)`). */
function checkEmptyFitting(entry: CapabilityEntry): void {
  for (const use of entry.uses ?? []) {
    for (const statement of use.configuration ?? []) {
      const fitted = macroArguments(statement, entry.type)?.[3];
      if (fitted && fitted !== 'nullptr') {
        throw new Error(`${use.game} fits ${entry.type} with ${fitted}; the sms package builds it empty`);
      }
    }
  }
}

/**
 * The plain ROM board: what `get_default_card_software` falls through to for a
 * software-list cartridge naming no board (`software_get_default_slot("rom")`).
 */
function plainCartridgeOption(mameSource: string, type: string): string {
  const option = cartSlotFacts(mameSource, type, 'slot')?.defaultOption;
  if (!option) throw new Error(`MAME no longer names a plain-ROM board for ${type}`);
  return option;
}

const listsByInterface = new Map<string, string[]>();

/**
 * The software lists whose parts a slot accepts: every list in MAME's software
 * list directory with a part on one of the slot's own `image_interface()`
 * names. The Mark III's is `"sms_cart,sg1000_cart"`, so it reads the SG-1000
 * lists as well as the Master System's.
 */
function softwareListsFor(mameSource: string, type: string): string[] {
  const interfaces = cartSlotFacts(mameSource, type, 'slot')?.interface
    .split(',').map(name => name.trim()).filter(Boolean) ?? [];
  if (!interfaces.length) return [];
  const key = `${mameSource}\n${interfaces.join(',')}`;
  const cached = listsByInterface.get(key);
  if (cached) return cached;
  const dir = join(mameSource, 'hash');
  if (!existsSync(dir)) throw new Error(`the MAME checkout has no software lists (${dir})`);
  const parts = new RegExp(`<part\\s[^>]*interface="(?:${interfaces.join('|')})"`);
  const lists = readdirSync(dir).filter(file => file.endsWith('.xml'))
    .map(file => readFileSync(join(dir, file), 'utf8'))
    .filter(list => parts.test(list));
  listsByInterface.set(key, lists);
  return lists;
}

/** The boards the slot's software lists name, and the plain board. */
function softwareListBoards(lists: readonly string[], fallback: string): Set<string> {
  const boards = new Set<string>([fallback]);
  for (const list of lists) {
    for (const match of list.matchAll(/<feature\s+name="slot"\s+value="([^"]+)"\s*\/?>/g)) boards.add(match[1]!);
  }
  return boards;
}

/**
 * The cartridge PCBs one slot-interface table declares, keyed by the option
 * name the software list uses, as (option, device type) pairs: what the slot
 * can be handed when it mounts its own card.
 */
function cartOptionsOf(mameSource: string, table: string): [string, string][] {
  const source = readFileSync(join(mameSource, SLOT_FILE), 'utf8');
  const names = optionNameConstants(source);
  return optionTable(source, table)
    .map(([spelling, type]) => [optionName(spelling, names), type] as [string | undefined, string])
    .filter((pair): pair is [string, string] => pair[0] !== undefined);
}

/** The Master System slot's (option, device type) pairs, for SELF_MOUNTING_SLOTS. */
export const smsCartOptions = (mameSource: string): [string, string][] =>
  cartOptionsOf(mameSource, CARTRIDGE_OPTIONS.SMS_CART_SLOT!);

/** The Mark III slot's (option, device type) pairs, for SELF_MOUNTING_SLOTS. */
export const markIIICartOptions = (mameSource: string): [string, string][] =>
  cartOptionsOf(mameSource, CARTRIDGE_OPTIONS.SG1000MK3_CART_SLOT!);

/**
 * Compile every PCB the slot's table declares. A board is registered only if
 * the bus it runs is whole: one with a method that did not lower is named as
 * unsupported, with the methods, and the room says so. A board the slot's
 * software lists name that its table does not declare (`seojin`, which the
 * Master System's `sms_cart` leaves to the SG-1000 slots) is unsupported for
 * that reason, as MAME refuses it ("Unknown slot option").
 */
function cartridgeOptions(
  mameSource: string,
  definitions: Map<string, MameHardwareDefinition>,
  slotType: string,
): { options: Record<string, GeneratedDeviceDefinition>; unsupported: Record<string, string> } {
  const table = CARTRIDGE_OPTIONS[slotType]!;
  const options: Record<string, GeneratedDeviceDefinition> = {};
  const unsupported: Record<string, string> = {};
  for (const [option, type] of cartOptionsOf(mameSource, table)) {
    const definition = definitions.get(type);
    if (!definition) {
      unsupported[option] = `MAME declares no device class for ${type}`;
      continue;
    }
    const card = compileMameDevice(mameSource, definition, type);
    if (card.summary.diagnostics) {
      const failing = [...new Set(card.methods.filter(method => method.program.diagnostics.length)
        .map(method => method.name.split('::').at(-1)!))];
      unsupported[option] = `${type}: ${failing.slice(0, 6).join(', ')}${failing.length > 6 ? ', ...' : ''} did not lower`;
      continue;
    }
    options[option] = card;
  }
  const plain = plainCartridgeOption(mameSource, slotType);
  for (const board of softwareListBoards(softwareListsFor(mameSource, slotType), plain)) {
    if (!options[board] && !unsupported[board]) {
      unsupported[board] = `the cartridge slot's table (${table}) does not declare ${board}`;
    }
  }
  if (!options[plain]) {
    throw new Error(`${slotType}'s ${plain} board must lower (${JSON.stringify(unsupported)})`);
  }
  return { options, unsupported };
}

/**
 * The controllers the console's ports can hold that something asks for: the
 * ports' default card, named by the driver's own statement
 * (`SMS_CTRL_OPTION_JOYPAD`, which controllers.cpp spells "mspad"), and every
 * option a title's `peripheral` feature names in the cartridge slots' lists.
 * A controller that does not compile is left out.
 */
function controllerOptions(
  mameSource: string,
  definitions: Map<string, MameHardwareDefinition>,
  entry: CapabilityEntry,
): { default: string; options: Record<string, GeneratedDeviceDefinition> } {
  const source = readFileSync(join(mameSource, CONTROLLERS_FILE), 'utf8');
  const names = optionNameConstants(source);
  const fitted = new Set((entry.uses ?? []).flatMap(use => use.configuration ?? [])
    .map(statement => macroArguments(statement, 'SMS_CONTROL_PORT'))
    .filter((args): args is string[] => args?.[2] === CONTROLLER_OPTIONS_FUNCTION && args.length > 3)
    .map(args => optionName(args[3]!, names)));
  const defaultOption = fitted.size === 1 ? [...fitted][0] : undefined;
  if (!defaultOption) {
    throw new Error(`the Master System's controller ports fit ${[...fitted].join(', ') || 'no named default'}; one is expected`);
  }
  const wanted = new Set([defaultOption]);
  for (const slotType of Object.keys(CARTRIDGE_OPTIONS)) {
    for (const list of softwareListsFor(mameSource, slotType)) {
      for (const match of list.matchAll(/<feature\s+name="peripheral"\s+value="([^"]+)"\s*\/?>/g)) {
        for (const name of match[1]!.split(',')) wanted.add(name.trim());
      }
    }
  }
  const options: Record<string, GeneratedDeviceDefinition> = {};
  for (const [spelling, type] of optionTable(source, CONTROLLER_OPTIONS_FUNCTION)) {
    const option = optionName(spelling, names);
    if (!option || !wanted.has(option)) continue;
    const definition = definitions.get(type);
    if (!definition) continue;
    const controller = compileMameDevice(mameSource, definition, type);
    if (!controller.summary.diagnostics) options[option] = controller;
  }
  if (!options[defaultOption]) {
    throw new Error(`MAME's Master System controller ports no longer offer ${defaultOption}`);
  }
  return { default: defaultOption, options };
}
