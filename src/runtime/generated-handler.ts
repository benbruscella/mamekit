// Board wiring for generated handler IR: bus handlers and device signals.
// The interpreter itself is neutral and lives in src/ir/execute.ts.

import type { HandlerRegistry, ReadHandler, WriteHandler } from './bus.ts';
import type { BoardIr, GeneratedHandler } from '../ir/board.ts';
import {
  executeGeneratedMachineHandler,
  prepareGeneratedMachineHandler,
  prepareGeneratedMachineRead,
  prepareGeneratedMachineWrite,
  prepareGeneratedMachineSpaceRead,
  prepareGeneratedMachineSpaceWrite,
  type GeneratedHandlerBindings,
} from '../ir/execute.ts';
import { wireDeviceCallbacks, type CallbackDevice } from './generated-machine.ts';
import { applyBoardTransforms, type BoundEffect } from './generated-effects.ts';

export type {
  GeneratedCallArgument,
  GeneratedHandlerBindings,
  GeneratedLValue,
} from '../ir/execute.ts';
export {
  applyCombineData,
  applyGeneratedAndAssign,
  applyGeneratedAnd,
  applyGeneratedDivision,
  applyGeneratedShiftRight,
  applyGeneratedMacro,
  generatedMacroCall,
  compileGeneratedMachineHandler,
  dereferenceGeneratedValue,
  dereferenceGeneratedFast,
  executeGeneratedCallbackHandler,
  executeGeneratedHandler,
  executeGeneratedMachineDelegate,
  executeGeneratedMachineHandler,
  executeGeneratedMachineProgram,
  executeGeneratedProgram,
  generatedContainerAccessor,
  generatedVectorMethod,
  generatedStringCall,
  generatedByteView,
  generatedPackedView,
  isBigEndianWords,
  generatedAdd,
  generatedPointerStore,
  generatedWideBinary,
  generatedLow32,
  generatedReferent,
  GENERATED_FIELD_WIDTHS,
  generatedFieldWidth,
  generatedElement,
  GENERATED_STRUCT,
  generatedVector,
  resizeGeneratedVector,
  resizeGeneratedContainer,
  copyGeneratedStruct,
  attotimeSecondsMethod,
  cppDefaultArgument,
  generatedSubtract,
  prepareGeneratedMachineHandler,
  generatedValuesEqual,
} from '../ir/execute.ts';

/**
 * Build executable bus handlers for source methods that compiled without
 * diagnostics. Runtime device-tag handlers are intentionally not synthesized;
 * they belong to reusable device implementations.
 */
export function generatedHandlerRegistry(
  machine: BoardIr,
  bindings: GeneratedHandlerBindings = {},
  /**
   * Bindings for one handler, when the caller layers something on top of the
   * board's own. A device whose methods are compiled board handlers still has
   * devcb members to raise, and those are resolved per owning class -- the
   * same overlay the callback path applies. Without it a method reached
   * through an address map could not raise a line the same method raises
   * when a callback calls it: wardner's DSP released the host CPU from
   * dsp_int_w and could not from dsp_bio_w, which is an I/O write.
   */
  bindingsFor: (handler: GeneratedHandler) => GeneratedHandlerBindings =
    () => bindings,
): HandlerRegistry {
  const registry: HandlerRegistry = { read: {}, write: {} };
  const handlers = new Map(
    (machine.handlers ?? [])
      .filter(handler => handler.program && handler.program.diagnostics.length === 0)
      .map(handler => [`${handler.ownerClass}.${handler.method}`, handler]),
  );
  // Which MAME classes each device tag's methods may come from. A map entry
  // names a device tag, not a class, so `watchdog.reset_w` and the Arkanoid
  // MCU interface's `reset_w` are the same bare method name on two unrelated
  // devices. Resolving by name alone sent every watchdog kick into the MCU's
  // reset line, holding the 68705 in reset for the whole boot handshake.
  const deviceClasses = new Map(
    (machine.devices ?? [])
      .filter(device => device.classHierarchy?.length)
      .map(device => [device.tag, device.classHierarchy!]),
  );
  const ownedClasses = new Set([...deviceClasses.values()].flat());
  const resolve = (key: string): GeneratedHandler | undefined => {
    const exact = handlers.get(key);
    if (exact) return exact;
    const separator = key.indexOf('.');
    const tag = key.slice(0, separator);
    const method = key.slice(separator + 1);
    const hierarchy = deviceClasses.get(tag);
    for (const className of hierarchy ?? []) {
      const owned = handlers.get(`${className}.${method}`);
      if (owned) return owned;
    }
    // The device's own classes have no such compiled method. A same-named
    // method that belongs to *another* device is never a substitute — that is
    // what routed every `watchdog.reset_w` kick into the Arkanoid MCU's reset
    // line — while one declared by the driver itself still is.
    const matches = [...handlers.values()].filter(handler =>
      handler.method === method &&
      (hierarchy?.includes(handler.ownerClass) || !ownedClasses.has(handler.ownerClass)));
    return matches.length === 1 ? matches[0] : undefined;
  };

  const executableRanges = machine.execution.cpus.flatMap(cpu => [
    ...(cpu.ranges ?? []),
    ...(cpu.opcode?.ranges ?? []),
    ...(cpu.io?.ranges ?? []),
    ...(cpu.data?.ranges ?? []),
  ]);
  // The CPU whose map names a handler is the one whose address_space MAME
  // hands it, so resolve that before the handler is built rather than falling
  // back to the first CPU on a two-CPU board.
  const cpuTagFor = (key: string): string | undefined =>
    machine.execution.cpus.find(cpu =>
      [...(cpu.ranges ?? []), ...(cpu.io?.ranges ?? []), ...(cpu.data?.ranges ?? []), ...(cpu.opcode?.ranges ?? [])]
        .some(range => range.read === key || range.write === key))?.tag;
  for (const ranges of [
    ...(machine.maps ?? []).map(map => map.ranges),
    executableRanges,
  ]) {
    for (const range of ranges) {
      if (range.read) {
        const handler = resolve(range.read);
        if (handler?.program && !registry.read[range.read]) {
          registry.read[range.read] =
            makeReadHandler(machine, handler, bindingsFor(handler), cpuTagFor(range.read));
        }
      }
      if (range.write) {
        const handler = resolve(range.write);
        if (handler?.program && !registry.write[range.write]) {
          registry.write[range.write] =
            makeWriteHandler(machine, handler, bindingsFor(handler), cpuTagFor(range.write));
        }
      }
    }
  }
  return registry;
}

/**
 * A registry entry for a driver handler the machine installs at run time,
 * `install_read_handler(..., read8m_delegate(*this, FUNC(cls::method)))`,
 * built exactly as a map range's is -- so an emitted handler runs emitted. The
 * SNES installs every cartridge window this way in machine_start, and wrapping
 * the interpreter's delegate instead ran each cartridge read interpreted.
 */
export function installedHandlerEntry(
  machine: BoardIr,
  registry: HandlerRegistry,
  direction: 'read' | 'write',
  key: string,
  bindings: GeneratedHandlerBindings,
  cpuTag: string | undefined,
): boolean {
  if (registry[direction][key]) return true;
  const handler = machine.handlers?.find(candidate =>
    `${candidate.ownerClass}.${candidate.method}` === key &&
    candidate.program && candidate.program.diagnostics.length === 0);
  if (!handler) return false;
  if (direction === 'read') registry.read[key] = makeReadHandler(machine, handler, bindings, cpuTag);
  else registry.write[key] = makeWriteHandler(machine, handler, bindings, cpuTag);
  return true;
}

/**
 * MAME's `address_space &space` handler parameter, when the source declares
 * one. Congo Bongo's sprite DMA reads its source list straight out of the
 * program space through it.
 */
function handlerSpace(
  handler: GeneratedHandler,
  bindings: GeneratedHandlerBindings,
  cpuTag: string | undefined,
): Record<string, unknown> {
  return /\baddress_space\b/.test(handler.parameters ?? '') && bindings.addressSpace
    ? { space: bindings.addressSpace(cpuTag) }
    : {};
}

/** Wire a generated device signal to the effects bound for its callbacks. */

/** Wire a generated device signal to the effects bound for its callbacks. */
export function wireGeneratedDevice(
  device: CallbackDevice,
  machine: BoardIr,
  ownerTag: string,
  signal: string,
  effects: Map<string, BoundEffect>,
): string[] {
  return wireDeviceCallbacks(device, machine, ownerTag, signal, effects);
}


export function dispatchGeneratedCallbacks(
  machine: BoardIr,
  ownerTag: string,
  signal: string,
  state: number,
  effects: Map<string, BoundEffect>,
): string[] {
  const bound: string[] = [];
  for (const callback of machine.callbacks) {
    if (callback.ownerTag !== ownerTag || callback.signal !== signal) continue;
    bound.push(...dispatchGeneratedCallback(machine, callback.id, state, effects));
  }
  return bound;
}


export function dispatchGeneratedCallback(
  machine: BoardIr,
  callbackId: string,
  state: number,
  effects: Map<string, BoundEffect>,
): string[] {
  const effect = effects.get(callbackId);
  if (!effect) {
    throw new Error(
      `${machine.game}: callback "${callbackId}" has no bound effect — ` +
      'every connection is resolved at generation time, so this is a composition bug',
    );
  }
  effect.run(applyBoardTransforms(state, effect.transforms));
  return [callbackId];
}


const SPACE_OFFSET = /^address_space\s*&\s*space\s*,\s*(?:offs_t|u?int(?:8|16|32)_t|[us](?:8|16|32))\s+offset$/;
const SPACE_OFFSET_DATA = /^address_space\s*&\s*space\s*,\s*(?:offs_t|u?int(?:8|16|32)_t|[us](?:8|16|32))\s+offset\s*,\s*(?:u?int(?:8|16|32)_t|[us](?:8|16|32))\s+data$/;

function makeReadHandler(
  machine: BoardIr,
  handler: GeneratedHandler,
  bindings: GeneratedHandlerBindings,
  cpuTag?: string,
): ReadHandler {
  if (/^(?:offs_t|u?int(?:8|16|32)_t|[us](?:8|16|32))\s+offset$/.test((handler.parameters ?? '').trim()) &&
      machine.compiledHandlers?.[`${handler.ownerClass}.${handler.method}`]) {
    const read = prepareGeneratedMachineRead(machine, handler, bindings);
    return (_address, offset) => Number(read(offset) ?? 0xff);
  }
  const space = handlerSpace(handler, bindings, cpuTag);
  // `(address_space &space, offs_t offset)`: the space is resolved once.
  const spaceRead = SPACE_OFFSET.test((handler.parameters ?? '').trim()) && 'space' in space
    ? prepareGeneratedMachineSpaceRead(machine, handler, bindings, space.space)
    : undefined;
  if (spaceRead) return (_address, offset) => Number(spaceRead(offset) ?? 0xff);
  const execute = prepareGeneratedMachineHandler(machine, handler, bindings);
  return (addr, offset, memMask) => execute(
    {
      addr,
      offset,
      ...space,
      ...(memMask !== undefined ? { mem_mask: memMask } : {}),
    },
  ) ?? 0xff;
}


function makeWriteHandler(
  machine: BoardIr,
  handler: GeneratedHandler,
  bindings: GeneratedHandlerBindings,
  cpuTag?: string,
): WriteHandler {
  const directVideoRamWrite = makeDirectVideoRamWrite(handler, bindings);
  if (directVideoRamWrite) return directVideoRamWrite;
  // An emitted `(offset, data)` handler is handed both directly, as a read is.
  const write = /^(?:offs_t|u?int(?:8|16|32)_t|[us](?:8|16|32))\s+offset\s*,\s*(?:u?int(?:8|16|32)_t|[us](?:8|16|32))\s+data$/
    .test((handler.parameters ?? '').trim())
    ? prepareGeneratedMachineWrite(machine, handler, bindings)
    : undefined;
  if (write) return (_addr, offset, data) => write(offset, data);
  const space = handlerSpace(handler, bindings, cpuTag);
  const spaceWrite = SPACE_OFFSET_DATA.test((handler.parameters ?? '').trim()) && 'space' in space
    ? prepareGeneratedMachineSpaceWrite(machine, handler, bindings, space.space)
    : undefined;
  if (spaceWrite) return (_addr, offset, data) => spaceWrite(offset, data);
  return (addr, offset, data, memMask) => {
    executeGeneratedMachineHandler(
      machine,
      handler,
      bindings,
      {
        addr,
        offset,
        data,
        state: data,
        ...space,
        ...(memMask !== undefined ? { mem_mask: memMask } : {}),
      },
    );
  };
}

/**
 * Compile MAME's common hot video-RAM handler shape to direct calls:
 *
 *   screen->update_partial(screen->vpos());
 *   ram[offset] = data;
 *   tilemap->mark_tile_dirty(offset);
 *
 * Clearing a tilemap can issue hundreds of these writes per frame. Running
 * the three already-lowered operations through the general IR interpreter
 * made Zig Zag fall from 61 fps to the mid-30s after inserting a coin.
 * Matching the operation structure keeps this source-derived and reusable.
 */
function makeDirectVideoRamWrite(
  handler: GeneratedHandler,
  bindings: GeneratedHandlerBindings,
): WriteHandler | undefined {
  const operations = handler.program?.operations;
  if (!operations || operations.length !== 3) return undefined;
  const [update, store, dirty] = operations;
  if (
    update?.op !== 'call' ||
    store?.op !== 'assign' ||
    dirty?.op !== 'call' ||
    store.operator !== '='
  ) return undefined;

  const updateCallee = update.expression.callee;
  const updateArg = update.expression.args[0];
  const dirtyCallee = dirty.expression.callee;
  const dirtyArg = dirty.expression.args[0];
  if (
    updateCallee.kind !== 'member' ||
    updateCallee.object.kind !== 'identifier' ||
    updateCallee.property !== 'update_partial' ||
    update.expression.args.length !== 1 ||
    updateArg?.kind !== 'call' ||
    updateArg.callee.kind !== 'member' ||
    updateArg.callee.object.kind !== 'identifier' ||
    updateArg.callee.object.name !== updateCallee.object.name ||
    updateArg.callee.property !== 'vpos' ||
    updateArg.args.length !== 0 ||
    store.target.kind !== 'index' ||
    store.target.object.kind !== 'identifier' ||
    store.target.index.kind !== 'identifier' ||
    store.target.index.name !== 'offset' ||
    store.value.kind !== 'identifier' ||
    store.value.name !== 'data' ||
    dirtyCallee.kind !== 'member' ||
    dirtyCallee.object.kind !== 'identifier' ||
    dirty.expression.args.length !== 1 ||
    dirtyArg?.kind !== 'identifier' ||
    dirtyArg.name !== 'offset'
  ) return undefined;

  const screenMember = updateCallee.object.name;
  const ramMember = store.target.object.name;
  const tilemapMember = dirtyCallee.object.name;
  const dirtyMethod = dirtyCallee.property;
  return (_address, offset, data) => {
    const members = bindings.members ?? {};
    const screen = members[screenMember] as {
      vpos(): number;
      update_partial(line: number): void;
    };
    const ram = members[ramMember] as { [index: number]: number };
    const tilemap = members[tilemapMember] as Record<string, (index: number) => void>;
    screen.update_partial(screen.vpos());
    ram[offset] = data;
    tilemap[dirtyMethod]!(offset);
  };
}
