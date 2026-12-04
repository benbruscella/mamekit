/**
 * A machine configuration's calls on its devices, and the ones nothing takes
 * (#311).
 *
 * The runtime applies a device's configuration calls before device_start
 * (generated-board.ts `configure`): a method the generated device carries is
 * invoked, `configureHost` takes the few the host answers, and anything else
 * used to be skipped without a word. That is how the Spectrum's
 * `set_default_state(CASSETTE_STOPPED | ...)` was lost until #291. Here every
 * call is sorted at generation time:
 *
 *   carried    the generated device has the method, and the runtime invokes it
 *   consumed   composition took it before runtime: declared below once per
 *              method, with where, and where it can be, checked against the
 *              board (`holds`) so the declaration can't drift from the truth
 *   dropped    nothing takes it
 *
 * A dropped call is printed when the hardware closure is generated, and
 * `audit:generated` fails on one not listed for that machine in
 * KNOWN_DROPPED_CONFIGURATION. That list only shrinks: generate what MAME
 * does, or teach composition the call and declare it, then delete the entry.
 * Only devices with a generated definition are sorted: a screen, a palette or
 * a netlist's I/O is configured by its own compiler and never reaches
 * `configure`.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface ConfiguredDevice {
  tag: string;
  type: string;
  clock?: number;
  configuration?: { method: string; args: unknown[] }[];
}

interface Consumer {
  /** Where composition takes it. */
  by: string;
  /** Checked against the board where it can be: false means the call is not consumed as declared. */
  holds?(call: { method: string; args: unknown[] }, device: ConfiguredDevice, board: readonly ConfiguredDevice[], index: number): boolean;
}

/**
 * The board's first device of a type, which the call names, or the only one
 * when it names none: what a device's own finder binds when left to itself.
 */
const firstNamed = (type: string): Consumer['holds'] => (call, _device, board) => {
  const matches = board.filter(candidate => candidate.type === type);
  const named = call.args.find(arg => typeof arg === 'string') as string | undefined;
  return named === undefined ? matches.length === 1 : matches[0]?.tag === named.replace(/^\^+|^:/, '');
};

/** Configuration methods composition consumes, each with where. */
export const CONFIGURATION_CONSUMERS: Readonly<Record<string, Consumer>> = {
  add_route: { by: 'the sound mix: emit-machine composes each route into BoardIR sound.routes' },
  reset_routes: {
    by: 'configuration replay: only the routes added after it reach the device',
    holds: (_call, device, _board, index) => !(device.configuration ?? []).slice(0, index).some(earlier => earlier.method === 'add_route'),
  },
  set_clock: {
    by: "the graph's device clock",
    holds: (call, device) => typeof call.args[0] !== 'number' || device.clock === call.args[0],
  },
  set_screen: {
    by: "device_video_interface: a device's screen() is the board's first screen, as divideo.cpp binds it",
    holds: firstNamed('SCREEN'),
  },
  set_palette: { by: "device_palette_interface: a device's palette() is the board's first palette", holds: firstNamed('PALETTE') },
  remove_irq_acknowledge_callback: { by: "composition: kg/build.ts shadows the base config's set_irq_acknowledge_callback with it" },
  set_perfect_quantum: { by: 'the execution plan: emit-machine sets BoardIR execution perfect quantum' },
  set_inputline: { by: 'line wiring: emit-machine composes it into BoardIR connections' },
  set_formats: { by: 'media lowering: gen/lower-media.ts and the software shelves' },
  set_default_size: { by: 'the RAM device: mame/ram-compiler.ts' },
  set_default_value: { by: 'the RAM device: mame/ram-compiler.ts' },
  set_user_loadable: { by: 'the host: generated-device configureHost' },
};

/**
 * Calls nothing takes, by `TYPE.method`, and the machines whose boards make
 * them. The harness of a machine not listed fails audit:generated.
 */
export const KNOWN_DROPPED_CONFIGURATION: ReadonlyMap<string, string> = new Map([
  // The software list interface a slot accepts; the shelves come from MAME's softlists.
  ['CASSETTE.set_interface', 'spec128 spectrum'],
  ['FLOPPY_CONNECTOR.set_default_option', 'c64 c64p'],
  ['FLOPPY_CONNECTOR.set_fixed', 'c64 c64p'],
  ['GB_CART_SLOT.set_space', 'gameboy'],
  ['NES_CART_SLOT.set_must_be_loaded', 'nes'],
  ['RAM.set_extra_options', 'spec128 spectrum'],
  ['SNS_CART_SLOT.set_must_be_loaded', 'snes'],
  ['VCS_CART_SLOT.set_must_be_loaded', 'a2600'],
]);

export interface DroppedCall {
  game: string;
  tag: string;
  type: string;
  method: string;
  /** A declared consumer whose check failed: the declaration does not hold on this board. */
  consumerFailed?: string;
}

/** A device type as its generated definition names it: `5A22` and `_5A22` are one. */
const typeKey = (type: string): string => type.replace(/^_/, '').toUpperCase();

/** Each generated device definition's methods, by type. */
export function deviceMethods(outRoot: string): Map<string, Set<string>> {
  const dir = join(outRoot, 'runtime/generated/devices');
  const methods = new Map<string, Set<string>>();
  if (!existsSync(dir)) return methods;
  for (const file of readdirSync(dir).filter(name => name.endsWith('.device.ir.json'))) {
    const definition = JSON.parse(readFileSync(join(dir, file), 'utf8')) as { type?: string; methods?: { name: string }[] };
    const names = new Set((definition.methods ?? []).map(method => method.name));
    for (const key of [definition.type, file.slice(0, -'.device.ir.json'.length)]) {
      if (key) methods.set(typeKey(key), names);
    }
  }
  return methods;
}

/** One board's calls that nothing takes. */
export function droppedConfiguration(game: string, devices: readonly ConfiguredDevice[], methods: ReadonlyMap<string, Set<string>>): DroppedCall[] {
  const dropped: DroppedCall[] = [];
  for (const device of devices) {
    const carried = methods.get(typeKey(device.type));
    if (!carried) continue;
    (device.configuration ?? []).forEach((call, index) => {
      if (carried.has(call.method)) return;
      const consumer = CONFIGURATION_CONSUMERS[call.method];
      if (consumer && (!consumer.holds || consumer.holds(call, device, devices, index))) return;
      dropped.push({
        game, tag: device.tag, type: device.type, method: call.method,
        ...(consumer ? { consumerFailed: consumer.by } : {}),
      });
    });
  }
  return dropped;
}

/** Every generated board's dropped calls. */
export function droppedConfigurationIn(outRoot: string): DroppedCall[] {
  const methods = deviceMethods(outRoot);
  const games = join(outRoot, 'games');
  if (!existsSync(games)) return [];
  const dropped: DroppedCall[] = [];
  for (const category of readdirSync(games)) {
    for (const game of readdirSync(join(games, category))) {
      const path = join(games, category, game, 'generated/board.json');
      if (!existsSync(path)) continue;
      const board = JSON.parse(readFileSync(path, 'utf8')) as { devices?: ConfiguredDevice[] };
      dropped.push(...droppedConfiguration(game, board.devices ?? [], methods));
    }
  }
  return dropped;
}

const callKey = (call: Pick<DroppedCall, 'type' | 'method'>) => `${call.type}.${call.method}`;

/**
 * What audit:generated fails on: a dropped call not listed for its machine,
 * and a listed machine, among those generated, that no longer drops it.
 */
export function configurationFailures(
  dropped: readonly DroppedCall[],
  generated: readonly string[],
  known: ReadonlyMap<string, string> = KNOWN_DROPPED_CONFIGURATION,
): string[] {
  const failures: string[] = [];
  for (const call of dropped) {
    if (known.get(callKey(call))?.split(' ').includes(call.game)) continue;
    failures.push(`${call.game}: the configuration call ${call.tag}->${call.method}() on ${call.type} reaches nothing` +
      (call.consumerFailed ? ` (declared consumed by ${call.consumerFailed}, which does not hold on this board)` : '') +
      '. Generate it, teach composition to take it and declare it in src/gen/configuration-calls.ts, or list it there');
  }
  const present = new Set(generated);
  for (const [key, machines] of known) {
    for (const game of machines.split(' ').filter(name => present.has(name))) {
      if (!dropped.some(call => call.game === game && callKey(call) === key)) {
        failures.push(`${game}: ${key} is listed as dropped in src/gen/configuration-calls.ts but no longer is: delete it there`);
      }
    }
  }
  return failures;
}
