import { existsSync, readFileSync } from 'node:fs';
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

/** The slot-interface function the sms driver hands SMS_CART_SLOT. */
const CARTRIDGE_OPTIONS_FUNCTION = 'sms_cart';

/** MAME's own file for the 9-pin controller options and their names. */
const CONTROLLERS_FILE = 'src/devices/bus/sms_ctrl/controllers.cpp';

/** The slot-interface function the sms driver hands SMS_CONTROL_PORT. */
const CONTROLLER_OPTIONS_FUNCTION = 'sms_control_port_devices';

/** The console's own software list, which says which boards its carts use. */
const SOFTWARE_LIST_FILE = 'hash/sms.xml';

/**
 * Compile the Master System's cartridge slot with the PCBs it declares, and
 * its controller ports with the controller each holds.
 *
 * The slot is an image device and mounts its own cartridges, as the NES's,
 * the SNES's and the Game Boy's do: get_default_card_software picks the board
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
    if (entry.type === 'SMS_CART_SLOT') {
      dropUncompiledMethods(device, 'SMS_CART_SLOT');
      const cards = cartridgeOptions(input.mameSource, definitions);
      device.slot = {
        member: slotCardMember(input.mameSource, definition, 'm_cart'),
        default: plainCartridgeOption(input.mameSource),
        options: cards.options,
        ...(Object.keys(cards.unsupported).length ? { unsupported: cards.unsupported } : {}),
      };
      device.role = 'cartridge';
    } else if (entry.type === 'SMS_CONTROL_PORT') {
      dropUncompiledMethods(device, 'SMS_CONTROL_PORT');
      const controllers = controllerOptions(input.mameSource, definitions);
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
 * The plain ROM board: what `get_default_card_software` falls through to for a
 * software-list cartridge naming no board (`software_get_default_slot("rom")`).
 */
function plainCartridgeOption(mameSource: string): string {
  const option = cartSlotFacts(mameSource, 'SMS_CART_SLOT', 'slot')?.defaultOption;
  if (!option) throw new Error('MAME no longer names a plain-ROM Master System cartridge board');
  return option;
}

/**
 * The boards this console's own software list names, and the plain board.
 * `sms_cart` is what the slot accepts; the list is what can reach it.
 */
function softwareListBoards(mameSource: string, fallback: string): Set<string> {
  const path = join(mameSource, SOFTWARE_LIST_FILE);
  if (!existsSync(path)) {
    throw new Error(`${SOFTWARE_LIST_FILE} is missing from the MAME checkout`);
  }
  const boards = new Set<string>([fallback]);
  for (const match of readFileSync(path, 'utf8').matchAll(/<feature\s+name="slot"\s+value="([^"]+)"\s*\/?>/g)) {
    boards.add(match[1]!);
  }
  return boards;
}

/**
 * The cartridge PCBs `sms_cart` declares, keyed by the option name the
 * software list uses, as (option, device type) pairs: what the slot can be
 * handed when it mounts its own card.
 */
export function smsCartOptions(mameSource: string): [string, string][] {
  const source = readFileSync(join(mameSource, SLOT_FILE), 'utf8');
  const names = optionNameConstants(source);
  return optionTable(source, CARTRIDGE_OPTIONS_FUNCTION)
    .map(([spelling, type]) => [optionName(spelling, names), type] as [string | undefined, string])
    .filter((pair): pair is [string, string] => pair[0] !== undefined);
}

/**
 * Compile every PCB `sms_cart` declares. A board is registered only if the
 * bus it runs is whole: one with a method that did not lower is named as
 * unsupported, with the methods, and the room says so. A board the software
 * list names that the slot does not declare (`seojin`, which MAME offers only
 * to the SG-1000 slots) is unsupported for that reason.
 */
function cartridgeOptions(
  mameSource: string,
  definitions: Map<string, MameHardwareDefinition>,
): { options: Record<string, GeneratedDeviceDefinition>; unsupported: Record<string, string> } {
  const options: Record<string, GeneratedDeviceDefinition> = {};
  const unsupported: Record<string, string> = {};
  const declared = smsCartOptions(mameSource);
  for (const [option, type] of declared) {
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
  const plain = plainCartridgeOption(mameSource);
  for (const board of softwareListBoards(mameSource, plain)) {
    if (!options[board] && !unsupported[board]) {
      unsupported[board] = `the Master System cartridge slot (${CARTRIDGE_OPTIONS_FUNCTION}) does not declare ${board}`;
    }
  }
  if (!options[plain]) {
    throw new Error(`the Master System's ${plain} board must lower (${JSON.stringify(unsupported)})`);
  }
  return { options, unsupported };
}

/**
 * The controllers the console's ports can hold that something asks for: the
 * ports' default card, named by the driver (`SMS_CTRL_OPTION_JOYPAD`, which
 * controllers.cpp spells "mspad"), and every option the software list names
 * in a title's `peripheral` feature. A controller that does not compile is
 * left out.
 */
function controllerOptions(
  mameSource: string,
  definitions: Map<string, MameHardwareDefinition>,
): { default: string; options: Record<string, GeneratedDeviceDefinition> } {
  const source = readFileSync(join(mameSource, CONTROLLERS_FILE), 'utf8');
  const names = optionNameConstants(source);
  const driver = readFileSync(join(mameSource, 'src/mame/sega/sms.cpp'), 'utf8');
  const fitted = /SMS_CONTROL_PORT\s*\(\s*config\s*,\s*\w+\s*,\s*sms_control_port_devices\s*,\s*(\w+)\s*\)/.exec(driver)?.[1];
  const defaultOption = fitted ? optionName(fitted, names) : undefined;
  if (!defaultOption) throw new Error('MAME no longer fits a default Master System controller');
  const wanted = new Set([defaultOption]);
  const list = readFileSync(join(mameSource, SOFTWARE_LIST_FILE), 'utf8');
  for (const match of list.matchAll(/<feature\s+name="peripheral"\s+value="([^"]+)"\s*\/?>/g)) {
    for (const name of match[1]!.split(',')) wanted.add(name.trim());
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
