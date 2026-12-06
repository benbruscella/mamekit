import { lowerVideoExecution } from '../mame/video-execution.ts';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { KGNode, KnowledgeGraph } from '../kg/types.ts';
import { lowerNetlistFinders, lowerNetlistLogicInputs, lowerNetlistParamInputs, lowerNetlistSound } from './lower-netlist.ts';
import { evalExpr } from '../kg/parse.ts';
import type {
  BoardIr,
  BoardSourceRef,
  GeneratedAddressMap,
  GeneratedAudioRoute,
  GeneratedCallback,
  GeneratedDevice,
  GeneratedExecutionPlan,
  GeneratedExpression,
  GeneratedGenericTimer,
  GeneratedHandler,
  GeneratedHandlerOperation,
  GeneratedStateMember,
  GeneratedTableValue,
  GeneratedVideoPlan,
} from '../ir/board.ts';
import { generatedBoardHandlersSource } from './emit-handler-codegen.ts';
import { sourceMemoryRegions, sourceRegionBindings, type PaletteCallback } from '../mame/video-compiler.ts';
import { lowerRamAllocation, ramPowerOn, sharePowerOn } from '../mame/ram-compiler.ts';

/**
 * A processor's clock as MAME holds it. `device_t::m_clock` is a u32, so the
 * quotient a machine config writes -- the PAL C64's XTAL(17'734'472)/18 is
 * 985248.44 -- is 985248 before anything runs. Kept fractional, the 6510 ran
 * 0.44 cycles a second ahead of the VIC-II it shares a bus with, which is
 * every generated device's u32 clock: nine cycles of drift after a minute,
 * and raster effects a line out against MAME.
 */
export function generatedCpuClock(clock: number): number {
  return Math.trunc(clock);
}

import type {
  GeneratedSampleWindow,
} from '../ir/audio-protocol.ts';
import { BoardIrError } from '../ir/decode.ts';
import { classConstantsForGame, resolveClassConstants } from './class-constants.ts';
import { hostedDeviceTag } from './lower-topology.ts';
import { lowerConnections } from '../ir/lower-connections.ts';
import { validateBoardIr } from '../ir/validate.ts';
import { BOARD_IR_SCHEMA_VERSION } from '../ir/version.ts';
import { speakerChannelWeight } from '../ir/audio-protocol.ts';
import type { BoardConfig } from '../ir/host-config.ts';
import { compileMameHandler } from '../mame/handler-ir.ts';
import { normalizeMameExecutionSource } from '../mame/execution-source.ts';
import { analogValue } from '../mame/audio-compiler.ts';
import { mameExecuteFacts, mameStreamsUpdateFrequency } from '../mame/device-compiler.ts';
import { indexMameHardware } from '../mame/hardware.ts';
import { deviceTables, sourceFileAggregates } from '../mame/static-aggregate.ts';
import { walkExpressions } from '../ir/walk.ts';
import { MameAstIndex, parseMameAst } from '../mame/ast.ts';
import { DEVICE_MAME_TYPES } from '../hardware/device/definition.ts';
import { STREAM_SOUND_TYPES, streamRouteGains, streamRoutedDevices } from '../hardware/speaker/definition.ts';
import { mixerChildren } from '../mame/mixer-children.ts';

export function lowerGeneratedMachine(
  graph: KnowledgeGraph,
  game: string,
  family: string,
  board: BoardConfig,
  compiledVideo?: { plan: GeneratedVideoPlan; handlers: GeneratedHandler[]; paletteCallbacks?: PaletteCallback[] },
  extraHandlers: GeneratedHandler[] = [],
): BoardIr {
  const byId = new Map(graph.nodes.map(node => [node.id, node]));
  // A full source graph can contain sibling machine configurations that the
  // selected game never calls. Walk only the selected config closure, carrying
  // the host device tag through nested device_add_mconfig calls so internal
  // tags retain MAME's `host:child` namespace.
  const rootMachineId = graph.edges.find(edge =>
    edge.from === `game:${game}` && edge.rel === 'USES_MACHINE')?.to;
  if (!rootMachineId) throw new Error(`${game}: selected machine config is missing`);
  const rootMachineClass = String(byId.get(rootMachineId)?.props.cls ?? 'source_helper');
  // Clocks and raster parameters a shared machine config leaves as source
  // expressions, resolved with this game's own constructor constants.
  const classConstants = classConstantsForGame(graph, game);
  const reachableDevices: Array<{ node: KGNode; tag: string; hostTag?: string }> = [];
  const emittedTags = new Map<string, string>();
  const queue: Array<{ id: string; hostTag?: string }> = [{ id: rootMachineId }];
  const visitedConfigs = new Set<string>();
  const visitedDevices = new Set<string>();
  // Replay each configuration's statements in MAME's own order: a CALLS edge
  // records how many of the config's own devices were declared before it, so
  // a base called first contributes its devices first and a helper called last
  // (Qix's qix_video) contributes its own last.
  const visitConfig = (id: string, hostTag?: string): void => {
    const visitKey = `${id}\0${hostTag ?? ''}`;
    if (visitedConfigs.has(visitKey)) return;
    visitedConfigs.add(visitKey);
    const own = graph.edges.filter(candidate =>
      candidate.from === id && candidate.rel === 'HAS_DEVICE');
    const addDevice = (edge: typeof own[number]): void => {
      const node = byId.get(edge.to);
      if (!node) return;
      const rawTag = String(node.props.tag);
      const tag = hostedDeviceTag(hostTag, rawTag);
      const deviceKey = `${node.id}\0${tag}`;
      if (!visitedDevices.has(deviceKey)) {
        visitedDevices.add(deviceKey);
        reachableDevices.push({
          node: resolveClassConstants(node, classConstants),
          tag,
          ...(hostTag ? { hostTag } : {}),
        });
        emittedTags.set(node.id, tag);
      }
      for (const call of graph.edges.filter(candidate =>
        candidate.from === node.id && candidate.rel === 'CALLS')) {
        queue.push({ id: call.to, hostTag: tag });
      }
    };
    const calls = graph.edges
      .filter(candidate => candidate.from === id && candidate.rel === 'CALLS')
      .map(edge => ({ edge, order: Number(edge.props?.order ?? own.length) }))
      .sort((left, right) => left.order - right.order);
    let next = 0;
    for (const { edge, order } of calls) {
      for (; next < Math.min(order, own.length); next++) addDevice(own[next]!);
      visitConfig(edge.to, hostTag);
    }
    for (; next < own.length; next++) addDevice(own[next]!);
  };
  while (queue.length) {
    const current = queue.shift()!;
    visitConfig(current.id, current.hostTag);
  }
  const emittedDeviceTag = (deviceId: string, rawTag: string): string =>
    emittedTags.get(deviceId) ?? rawTag;
  const reachableConfigIds = new Set(
    [...visitedConfigs].map(key => key.slice(0, key.indexOf('\0'))),
  );
  const reachableConfigHosts = new Map<string, Set<string>>();
  for (const key of visitedConfigs) {
    const separator = key.indexOf('\0');
    const id = key.slice(0, separator);
    const host = key.slice(separator + 1);
    if (host) (reachableConfigHosts.get(id) ??
      reachableConfigHosts.set(id, new Set()).get(id)!).add(host);
  }
  const resolveReachableTag = (rawTag: string): string => {
    const tags = [...new Set(emittedTags.values())];
    if (tags.includes(rawTag)) return rawTag;
    const matches = tags.filter(tag => tag.endsWith(`:${rawTag}`));
    return matches.length === 1 ? matches[0]! : rawTag;
  };
  const reachableHandlerKey = (
    edge: KnowledgeGraph['edges'][number],
    handler: KnowledgeGraph['nodes'][number] | undefined,
  ): string => {
    const key = handlerKey(edge, handler);
    if (!edge.props?.deviceTag || !handler) return key;
    return `${resolveReachableTag(String(edge.props.deviceTag))}.${String(handler.props.method)}`;
  };
  // The ports a device declares itself (`device_input_ports()`), by their
  // full tag: a callback configured inside that device names them by its own
  // tag (Gottlieb's RIOT reads `set_ioport("SB1")`, the board's r1sound:SB1).
  const devicePorts = new Set<string>();
  for (const edge of graph.edges.filter(candidate => candidate.rel === 'USES_INPUTS' && candidate.props?.device)) {
    const owner = graph.nodes.find(node => node.id === edge.from)?.props.tag;
    if (owner === undefined) continue;
    const seen = new Set<string>();
    const collect = (id: string): void => {
      if (seen.has(id)) return;
      seen.add(id);
      for (const out of graph.edges.filter(candidate => candidate.from === id)) {
        if (out.rel === 'INCLUDES_PORTS') collect(out.to);
        if (out.rel === 'HAS_PORT') {
          const port = graph.nodes.find(node => node.id === out.to)?.props.tag;
          if (port !== undefined) devicePorts.add(`${String(owner)}:${String(port)}`);
        }
      }
    };
    collect(edge.to);
  }
  const scopedPort = (ownerTag: string, port: string): string => {
    for (let parts = ownerTag.split(':').slice(0, -1); parts.length; parts = parts.slice(0, -1)) {
      const scoped = `${parts.join(':')}:${port}`;
      if (devicePorts.has(scoped)) return scoped;
    }
    return port;
  };
  const callbacks: GeneratedCallback[] = graph.nodes
    .filter(node => node.label === 'Callback')
    .filter(node => graph.edges.some(edge =>
      edge.rel === 'HAS_CALLBACK' &&
      edge.to === node.id &&
      // A driver init's own delegate wiring hangs off its Game node.
      (emittedTags.has(edge.from) || reachableConfigIds.has(edge.from) || edge.from === `game:${game}`)))
    .map(node => {
      const props = node.props;
      const ownerDevice = graph.edges.find(edge =>
        edge.rel === 'HAS_CALLBACK' && edge.to === node.id);
      const rawOwnerTag = String(props.ownerTag);
      const configHosts = ownerDevice
        ? [...(reachableConfigHosts.get(ownerDevice.from) ?? [])]
        : [];
      const configScopedOwner = configHosts.length === 1 && !rawOwnerTag.includes(':')
        ? `${configHosts[0]}:${rawOwnerTag}`
        : undefined;
      const callback: GeneratedCallback = {
        id: node.id,
        ownerTag: ownerDevice && emittedTags.has(ownerDevice.from)
          ? emittedDeviceTag(ownerDevice.from, rawOwnerTag)
          : configScopedOwner && [...emittedTags.values()].includes(configScopedOwner)
            ? configScopedOwner
            : resolveReachableTag(rawOwnerTag),
        signal: String(props.signal),
        operation: String(props.operation),
      };
      if (props.member) callback.member = String(props.member);
      if (props.delegate) callback.delegate = true;
      if (props.slots !== undefined) callback.slots = Number(props.slots);
      if (props.memberValues !== undefined) {
        callback.memberValues = JSON.parse(String(props.memberValues)) as NonNullable<GeneratedCallback['memberValues']>;
      }
      if (props.slot !== undefined && Number.isFinite(Number(props.slot))) {
        callback.slot = Number(props.slot);
      }
      if (props.targetTag) {
        const targetDevice = graph.edges.find(edge =>
          edge.from === node.id && edge.rel === 'TARGETS_DEVICE' && emittedTags.has(edge.to));
        callback.targetTag = targetDevice
          ? emittedTags.get(targetDevice.to)!
          : resolveReachableTag(String(props.targetTag));
      }
      if (props.targetClass) callback.targetClass = String(props.targetClass);
      if (props.targetMethod) callback.targetMethod = String(props.targetMethod);
      if (props.targetPort) callback.targetPort = scopedPort(callback.ownerTag, String(props.targetPort));
      if (props.constant !== undefined) callback.constant = Number(props.constant);
      if (props.deviceTag) callback.deviceTag = String(props.deviceTag);
      if (props.inputLine) callback.inputLine = String(props.inputLine);
      const lineDelivery = /\b(HOLD|ASSERT|PULSE|CLEAR)_LINE\b/.exec(String(props.raw ?? ''))?.[1];
      if (lineDelivery) callback.delivery = lineDelivery.toLowerCase() as 'hold' | 'assert' | 'pulse' | 'clear';
      if (props.quantumSeconds !== undefined) {
        callback.quantumSeconds = Number(props.quantumSeconds);
      }
      if (props.entries !== undefined) callback.entries = Number(props.entries);
      if (props.indirectEntries !== undefined) callback.indirectEntries = Number(props.indirectEntries);
      if (props.indexed !== undefined) callback.indexed = Boolean(props.indexed);
      if (props.periodHz !== undefined) callback.periodHz = Number(props.periodHz);
      if (props.periodExpr) callback.periodExpr = String(props.periodExpr);
      if (props.periodAttoseconds) callback.periodAttoseconds = String(props.periodAttoseconds);
      if (props.startDelayAttoseconds !== undefined) callback.startDelayAttoseconds = String(props.startDelayAttoseconds);
      if (Array.isArray(props.scanlines)) callback.scanlines = props.scanlines.map(Number);
      if (props.scanlineStart !== undefined) callback.scanlineStart = Number(props.scanlineStart);
      if (props.scanlineIncrement !== undefined) {
        callback.scanlineIncrement = Number(props.scanlineIncrement);
      }
      if (callback.signal === 'configure_scanline') {
        const handlerEdge = graph.edges.find(edge =>
          edge.from === node.id && edge.rel === 'CALLS_HANDLER');
        const handler = handlerEdge && graph.nodes.find(candidate => candidate.id === handlerEdge.to);
        const body = String(handler?.props.sourceBody ?? '');
        const gate = /\b(?:const\s+)?(?:u?int8_t|u8)\s+(\w+)\s*=\s*(m_\w+)\s*\[\s*\w+\s*&\s*(0x[\da-f]+|\d+)\s*\]/i.exec(body);
        if (gate) {
          const guarded = [...body.matchAll(new RegExp(
            `\\bif\\s*\\(\\s*${gate[1]}\\s*&`,
            'g',
          ))].length;
          const lineWrites = [...body.matchAll(/\bset_input_line(?:_and_vector)?\s*\(/g)].length;
          if (guarded > 0 && guarded === lineWrites) {
            callback.promGate = { member: gate[2]!, mask: Number(gate[3]) };
          }
        }
      }
      if (Array.isArray(props.transforms)) callback.transforms = props.transforms.map(String);
      if (props.sourceFile && props.sourceLine) {
        callback.source = {
          file: String(props.sourceFile),
          line: Number(props.sourceLine),
          ...(props.sourceColumn ? { column: Number(props.sourceColumn) } : {}),
        };
      }
      return callback;
    });
  // Inline device-delegate setters are ordinary composition edges even when
  // the graph callback extractor does not know the particular setter name.
  // The generated device IR carries setter -> delegate-member metadata, so
  // preserving the FUNC target here is enough for the runtime to bind it.
  for (const { node, tag } of reachableDevices) {
    const member = deviceMember(node.props);
    if (!member) continue;
    const lines = deviceConfigLines(node.props);
    for (const [index, line] of lines.entries()) {
      const escaped = member.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const match = new RegExp(
        `^${escaped}->(set_\\w+)\\(\\s*FUNC\\(\\s*([\\w:]+)::(\\w+)\\s*\\)\\s*\\)`,
      ).exec(line.trim());
      if (!match || callbacks.some(callback =>
        callback.ownerTag === tag && callback.signal === match[1])) continue;
      // A derived config's `remove_irq_acknowledge_callback()` takes the
      // binding away again (pengo on pacman's base): the base's setter is
      // still among the device's lines, ahead of the removal.
      const removal = new RegExp(`^${escaped}->remove_${match[1]!.slice('set_'.length)}\\(\\s*\\)`);
      if (lines.slice(index + 1).some(later => removal.test(later.trim()))) continue;
      callbacks.push({
        id: `${node.id}/callback:${tag}:${match[1]}`,
        ownerTag: tag,
        signal: match[1]!,
        operation: 'set',
        targetClass: match[2]!,
        targetMethod: match[3]!,
        ...(node.props.sourceFile && node.props.sourceLine ? {
          source: {
            file: String(node.props.sourceFile),
            line: Number(node.props.sourceLine),
            ...(node.props.sourceColumn
              ? { column: Number(node.props.sourceColumn) }
              : {}),
          },
        } : {}),
      });
    }
  }
  const sourceRef = (props: Record<string, unknown>): BoardSourceRef | undefined =>
    props.sourceFile && props.sourceLine
      ? {
          file: String(props.sourceFile),
          line: Number(props.sourceLine),
          ...(props.sourceColumn ? { column: Number(props.sourceColumn) } : {}),
        }
      : undefined;
  const streamed = streamRoutedDevices(graph);
  // The inputs each device has other sound routed into.
  const soundInputs = new Map<string, number>();
  for (const route of graph.nodes.filter(node => node.label === 'AudioRoute')) {
    const target = String(route.props.target);
    soundInputs.set(target, (soundInputs.get(target) ?? 0) | (1 << (Number(route.props.input) || 0)));
  }
  const devices: GeneratedDevice[] = reachableDevices
    .map(({ node, tag, hostTag }) => ({
      id: node.id,
      tag,
      type: String(node.props.type),
      ...(streamed.has(node.id) ? { stream: true as const } : {}),
      // A type that always renders as a stream (a DAC among them) reads its
      // requested inputs just as one this machine's routes made a stream.
      ...((streamed.has(node.id) || STREAM_SOUND_TYPES.includes(String(node.props.type))) && soundInputs.get(String(node.props.tag))
        ? { soundInputs: soundInputs.get(String(node.props.tag)) }
        : {}),
      ...(node.props.cls ? { className: String(node.props.cls) } : {}),
      ...(Array.isArray(node.props.clsHierarchy) && node.props.clsHierarchy.length
        ? { classHierarchy: node.props.clsHierarchy.map(String) }
        : {}),
      ...(node.props.imageInterface === true ? { imageInterface: true as const } : {}),
      ...(hostTag ? { hostTag } : {}),
      ...deviceRomMap(graph, node),
      ...(node.props.startHandler
        ? { startHandler: String(node.props.startHandler) }
        : {}),
      ...(node.props.resetHandler
        ? { resetHandler: String(node.props.resetHandler) }
        : {}),
      ...(Array.isArray(node.props.interfaceHandlers) && node.props.interfaceHandlers.length
        ? { interfaceHandlers: node.props.interfaceHandlers.map(String) }
        : {}),
      ...(Array.isArray(node.props.cardMembers) && node.props.cardMembers.length
        ? { cardMembers: node.props.cardMembers.map(String) }
        : {}),
      ...(deviceMember(node.props) ? { member: deviceMember(node.props) } : {}),
      ...(typeof node.props.clock === 'number' ? { clock: node.props.clock } : {}),
      ...(deviceConfiguration(node.props, String(graph.meta.mameSrc ?? '')).length
        ? { configuration: deviceConfiguration(node.props, String(graph.meta.mameSrc ?? '')) }
        : {}),
      ...(deviceDelegates(graph, node.props).length
        ? { delegates: deviceDelegates(graph, node.props) }
        : {}),
      ...deviceConstructorShares(node.props),
      ...deviceConstructorRegions(node.props),
      ...lowerRamAllocation(node.props, String(graph.meta.mameSrc ?? '')),
      ...(typeof node.props.slotOptions === 'string'
        ? { slotOptions: node.props.slotOptions }
        : {}),
      ...(typeof node.props.slotDefault === 'string'
        ? { slotDefault: node.props.slotDefault }
        : {}),
      ...(sourceRef(node.props) ? { source: sourceRef(node.props) } : {}),
    }));
  // A RAM device the driver's own machine_start fills: its power-on bytes
  // are what that function leaves there (ram-compiler `ramPowerOn`).
  const rootRam = devices.filter(device =>
    device.type === 'RAM' && !device.hostTag && device.member && device.memoryAllocations);
  if (rootRam.length && graph.meta.mameSrc && graph.meta.driverFile) {
    const sourceFiles = [
      String(graph.meta.driverFile),
      ...graph.nodes.filter(node => node.label === 'SourceFile').map(node => String(node.props.path ?? '')),
    ].filter(Boolean);
    const ast = new MameAstIndex(parseMameAst([...new Set(sourceFiles)].flatMap(file => {
      const path = join(String(graph.meta.mameSrc), file);
      return existsSync(path) ? [{ file, source: readFileSync(path, 'utf8') }] : [];
    })));
    const start = ast.findFunctionInHierarchy(rootMachineClass, 'machine_start');
    for (const device of start ? rootRam : []) {
      for (const allocation of Object.values(device.memoryAllocations!)) {
        const runs = ramPowerOn(start!.body, device.member!, allocation.bytes, allocation.fill);
        if (runs) allocation.runs = runs;
      }
    }
  }
  const finderAliases = new Map<string, Set<string>>();
  for (const edge of graph.edges) {
    if (edge.rel !== 'CALLS_HANDLER' || !edge.props?.finder) continue;
    if (!finderAliases.has(edge.to)) finderAliases.set(edge.to, new Set());
    finderAliases.get(edge.to)!.add(String(edge.props.finder));
  }
  const handlers: GeneratedHandler[] = graph.nodes
    .filter(node => node.label === 'Handler')
    .map(node => {
      const hasSourceBody = typeof node.props.sourceBody === 'string';
      // Free helper templates in MAME headers have no C++ owner class. They
      // execute in the selected driver's handler environment, so give them
      // that concrete owner rather than emitting an invalid empty key.
      const ownerClass = String(node.props.ownerClass || rootMachineClass);
      const constants = Object.fromEntries(
        (Array.isArray(node.props.sourceConstants) ? node.props.sourceConstants : [])
          .map(entry => /^([^=]+)=(-?(?:\d+(?:\.\d+)?|Infinity))$/.exec(String(entry)))
          .filter((match): match is RegExpExecArray => Boolean(match))
          .map(match => [match[1], Number(match[2])]),
      );
      return {
        id: node.id,
        ownerClass,
        method: String(node.props.method),
        ...(node.props.sourceParameters ? { parameters: String(node.props.sourceParameters) } : {}),
        ...(hasSourceBody ? { body: String(node.props.sourceBody) } : {}),
        ...(Object.keys(constants).length ? { constants } : {}),
        ...(hasSourceBody ? {
          program: compileMameHandler(normalizeMameExecutionSource(String(node.props.sourceBody)), {
            ...(typeof node.props.sourceReturnType === 'string' ? { returnType: node.props.sourceReturnType } : {}),
          }),
        } : {}),
        ...(sourceRef(node.props) ? { source: sourceRef(node.props) } : {}),
        ...(finderAliases.has(node.id) ? { finderAliases: [...finderAliases.get(node.id)!].sort() } : {}),
      };
    });
  // A driver constant spelled in a device header's macro-made enum
  // (`QIX_DAC_DATA = NODE_01`) is known only after the preprocessor the
  // device's table was lowered through; a handler that names one writes
  // that node.
  const tableConstants: Record<string, number> = {};
  if (graph.meta.mameSrc) {
    const index = indexMameHardware(String(graph.meta.mameSrc));
    for (const { node } of reachableDevices) {
      const deviceSource = index.get(String(node.props.type))?.sourceFile;
      if (!deviceSource || (!node.props.constructorAggregate && !Array.isArray(node.props.config))) continue;
      for (const table of deviceTables(String(graph.meta.mameSrc), node.props, deviceSource)) {
        if (table.value !== undefined) Object.assign(tableConstants, table.constants);
      }
    }
  }
  if (Object.keys(tableConstants).length) {
    // A latch wired to `FUNC(discrete_device::write_line<ASTEROID_SAUCER_SND_EN>)`
    // reaches the instance the device compiled for that constant's value.
    for (const callback of callbacks) {
      const named = callback.targetMethod && /^(\w+?)_([A-Z_][A-Z0-9_]*)$/.exec(callback.targetMethod);
      if (named && tableConstants[named[2]!] !== undefined) callback.targetMethod = `${named[1]}_${tableConstants[named[2]!]}`;
    }
    for (const handler of handlers) {
      if (!handler.program) continue;
      const named = new Set<string>();
      walkExpressions(handler.program.operations, expression => {
        if (expression.kind === 'identifier' && /^[A-Z_][A-Z0-9_]*$/.test(expression.name)) named.add(expression.name);
      });
      const found = [...named].filter(name => handler.constants?.[name] === undefined && tableConstants[name] !== undefined);
      if (found.length) handler.constants = { ...handler.constants, ...Object.fromEntries(found.map(name => [name, tableConstants[name]!])) };
    }
  }
  const delegateTargets = callbacks.filter(callback =>
    callback.operation === 'set' && callback.targetClass && callback.targetMethod &&
    !handlers.some(handler => handler.ownerClass === callback.targetClass &&
      handler.method === callback.targetMethod));
  if (delegateTargets.length) {
    const sourceFiles = [
      String(graph.meta.driverFile ?? ''),
      ...graph.nodes.filter(node => node.label === 'SourceFile')
        .map(node => String(node.props.path ?? '')),
    ].filter(Boolean);
    const astSources = [...new Set(sourceFiles)].flatMap(file => {
      const path = join(String(graph.meta.mameSrc ?? ''), file);
      return existsSync(path) ? [{ file, source: readFileSync(path, 'utf8') }] : [];
    });
    const ast = new MameAstIndex(parseMameAst(astSources));
    for (const callback of delegateTargets) {
      const fn = ast.findFunctionInHierarchy(callback.targetClass!, callback.targetMethod!);
      if (!fn) continue;
      const body = normalizeMameExecutionSource(fn.body);
      handlers.push({
        id: `handler:${fn.className}.${fn.name}`,
        ownerClass: fn.className,
        method: fn.name,
        parameters: fn.parameters,
        body: fn.body,
        program: compileMameHandler(body, fn.returnType ? { returnType: fn.returnType } : {}),
        source: sourceRef({
          sourceFile: fn.span.file,
          sourceLine: fn.span.line,
        }),
      });
    }
  }
  for (const handler of compiledVideo?.handlers ?? []) {
    const existing = handlers.find(candidate =>
      candidate.ownerClass === handler.ownerClass && candidate.method === handler.method);
    if (existing) Object.assign(existing, handler);
    else handlers.push(handler);
  }
  for (const handler of extraHandlers) {
    const existing = handlers.find(candidate =>
      candidate.ownerClass === handler.ownerClass && candidate.method === handler.method);
    if (existing) Object.assign(existing, handler);
    else handlers.push(handler);
  }
  const maps: GeneratedAddressMap[] = graph.nodes
    .filter(node => node.label === 'AddressMap')
    .map(node => ({
      id: node.id,
      className: String(node.props.cls),
      name: String(node.props.name),
      ranges: graph.edges
        .filter(edge => edge.from === node.id && edge.rel === 'HAS_RANGE')
        .map(edge => byId.get(edge.to))
        .filter(range => range?.label === 'AddressRange')
        .map(range => {
          const read = graph.edges.find(edge => edge.from === range!.id && edge.rel === 'READS');
          const write = graph.edges.find(edge => edge.from === range!.id && edge.rel === 'WRITES');
          return {
            id: range!.id,
            start: Number(range!.props.start),
            end: Number(range!.props.end),
            raw: String(range!.props.raw),
            ...(read ? { read: reachableHandlerKey(read, byId.get(read.to)) } : {}),
            ...(write ? { write: reachableHandlerKey(write, byId.get(write.to)) } : {}),
            props: range!.props,
            ...(sourceRef(range!.props) ? { source: sourceRef(range!.props) } : {}),
          };
        }),
      ...(sourceRef(node.props) ? { source: sourceRef(node.props) } : {}),
    }));
  // A space named the way MAME's devices name them; the processors' own
  // program, I/O and opcode spaces are the execution CPUs' maps already.
  const SPACE_INDEX: Record<string, number> = { AS_PROGRAM: 0, AS_DATA: 1, AS_IO: 2, AS_OPCODES: 3 };
  const spaceIndex = (device: { tag: string }, space: unknown): number | undefined => {
    const text = String(space ?? '');
    if (/^\d+$/.test(text)) return Number(text);
    // By name, only a data space: a device's AS_PROGRAM (an
    // address_map_bank_device's, Missile Command's mainmap) is its own
    // machinery's, and a processor's program and I/O are its CPU maps.
    void device;
    return SPACE_INDEX[text] === SPACE_INDEX.AS_DATA ? SPACE_INDEX.AS_DATA : undefined;
  };
  // A RAM range, shared by name: the SNES's spc_map is `ram().share("aram")`
  // on both the S-SMP's data space and the S-DSP's space 0, one 64 KB RAM.
  const sharedRam = (range: { props?: Record<string, unknown> }) =>
    Boolean(range.props?.ram) && typeof range.props?.share === 'string';
  for (const device of devices) {
    const configured = graph.edges.filter(edge => edge.from === device.id &&
      edge.rel === 'HAS_MAP' && spaceIndex(device, edge.props?.space) !== undefined &&
      // ROM-only device spaces are bound by their image/region resources.
      // These overrides route live driver handlers back through the board.
      maps.find(map => map.id === edge.to)?.ranges.some(range => range.read || range.write || sharedRam(range)));
    if (!configured.length) continue;
    device.addressMaps = configured.map(edge => {
      const map = maps.find(candidate => candidate.id === edge.to);
      if (!map) throw new Error(`${device.tag}: configured map ${edge.to} is missing`);
      return { index: spaceIndex(device, edge.props!.space)!, ranges: map.ranges.map(range => {
        if (sharedRam(range)) {
          return { start: range.start, end: range.end, kind: 'ram' as const, share: String(range.props!.share),
            ...(range.props?.mirror ? { mirror: Number(range.props.mirror) } : {}) };
        }
        if (!range.read && !range.write) {
          throw new Error(`${device.tag}: configured device range requires executable handlers`);
        }
        return { start: range.start, end: range.end, kind: 'handler' as const,
          ...(range.read ? { read: range.read } : {}),
          ...(range.write ? { write: range.write } : {}),
          ...(range.props?.mirror ? { mirror: Number(range.props.mirror) } : {}) };
      }) };
    });
  }
  const deviceByTag = new Map(devices.map(device => [device.tag, device]));
  const videoOutputDevice = devices.find(device => device.type === 'SCREEN')
    ?? devices.find(device => device.type === 'VECTOR');
  const screenCallback = callbacks.find(callback => callback.signal === 'set_screen_update');
  // `m_screen->set_screen_update("tia_video", FUNC(tia_video_device::screen_update))`
  // names the device that draws in its first argument. A device that binds its
  // own screen (`screen().set_screen_update(*this, ...)`) already carries
  // `deviceTag`; this is the other spelling, where only the target tag says
  // that the update belongs to a device rather than to the driver's state.
  const screenUpdateDeviceTag = screenCallback?.deviceTag ??
    (screenCallback?.targetTag &&
      devices.some(device => device.tag === screenCallback.targetTag)
      ? screenCallback.targetTag
      : undefined);
  const screenHandler = screenCallback?.targetClass && screenCallback.targetMethod
    ? handlers.find(handler =>
        handler.ownerClass === screenCallback.targetClass &&
        handler.method === screenCallback.targetMethod)
    : undefined;
  const paletteCallback = callbacks.find(callback => callback.signal === 'palette_init');
  const paletteHandler = paletteCallback?.targetClass && paletteCallback.targetMethod
    ? handlers.find(handler =>
        handler.ownerClass === paletteCallback.targetClass &&
        handler.method === paletteCallback.targetMethod)
    : undefined;
  const otherPalette = compiledVideo?.plan.palette || compiledVideo?.plan.ramPalette;
  if (paletteHandler && !otherPalette && paletteHandler.program?.diagnostics.length) {
    throw new Error(`${game}: palette callback ${paletteHandler.ownerClass}::${paletteHandler.method} ` +
      `does not compile: ${paletteHandler.program.diagnostics.join('; ')}`);
  }
  // Each palette_device's init callback, run by the board at that palette's
  // device_start: the ones the video compiler chose, or, with no video plan,
  // the machine's one palette callback.
  const handlerSource = (key: string) => handlers.find(handler => `${handler.ownerClass}.${handler.method}` === key)?.source;
  const paletteInits: NonNullable<GeneratedExecutionPlan['paletteInits']> = compiledVideo?.paletteCallbacks?.length
    ? compiledVideo.paletteCallbacks.map(callback => {
        const source = callback.handler ? handlerSource(callback.handler) : undefined;
        return { ...callback, ...(source ? { source } : {}) };
      })
    : paletteHandler && !otherPalette ? [{
        member: 'm_palette',
        handler: `${paletteCallback!.targetClass}.${paletteCallback!.targetMethod}`,
        ...(paletteCallback!.entries !== undefined ? { entries: paletteCallback!.entries } : {}),
        ...(paletteCallback!.indirectEntries !== undefined ? { indirectEntries: paletteCallback!.indirectEntries } : {}),
        ...(paletteHandler.source ? { source: paletteHandler.source } : {}),
      }]
    : [];
  const paletteDevice = devices
    .filter(device => device.type === 'PALETTE')
    .flatMap(device => {
      const entries = Number(byId.get(device.id)?.props.paletteEntries ?? 0);
      return entries > 0
        ? [{ tag: device.tag, entries, ...(device.source ? { source: device.source } : {}) }]
        : [];
    })[0];
  const inputMembers = new Map<string, string[]>();
  for (const node of graph.nodes.filter(candidate => candidate.label === 'Handler')) {
    for (const encoded of Array.isArray(node.props.inputMembers)
      ? node.props.inputMembers.map(String)
      : []) {
      const separator = encoded.indexOf('=');
      if (separator < 1) continue;
      inputMembers.set(
        encoded.slice(0, separator),
        encoded.slice(separator + 1).split(',').filter(Boolean)
          .map(tag => resolveInputPortTag(graph, tag)),
      );
    }
  }
  const selectedMachineId = graph.edges.find(edge =>
    edge.from === `game:${game}` && edge.rel === 'USES_MACHINE')?.to;
  const selectedMachine = selectedMachineId
    ? byId.get(selectedMachineId)
    : undefined;
  const resetHandlers = Array.isArray(selectedMachine?.props.resetHandlers)
    ? selectedMachine.props.resetHandlers.map(String)
    : [];
  const startHandlers = Array.isArray(selectedMachine?.props.startHandlers)
    ? selectedMachine.props.startHandlers.map(String)
    : [];
  // A driver's banks, filtered against the planned ones once those are lowered
  // (build.ts driverMemoryBanks).
  const driverBanks = ((selectedMachine?.props.memoryBanks as string[] | undefined) ?? [])
    .map(value => JSON.parse(value) as { member: string; tag: string });
  // What the selected game's init leaves in driver state runs first, as MAME
  // runs the init before machine_start (build.ts).
  const initDelegates: { member: string; handler: string }[] = [];
  for (const node of graph.nodes) {
    if (node.label === 'Game' && node.props.name === game) {
      startHandlers.unshift(...((node.props.initHandlers as string[] | undefined) ?? []));
      // The init's reset notifiers run after machine_reset (build.ts).
      resetHandlers.push(...((node.props.resetNotifiers as string[] | undefined) ?? []));
      initDelegates.push(...((node.props.initDelegates as string[] | undefined) ?? [])
        .map(value => JSON.parse(value) as { member: string; handler: string }));
    }
  }
  // `TIMER(config, m_x).configure_generic(FUNC(cls::cb))`: a one-shot the
  // driver arms itself. Atari System 1's scanline-interrupt chain is three of
  // them, and with no model for `->adjust()` the board took its vblank
  // interrupts and never drew a thing.
  const genericTimers: GeneratedGenericTimer[] = devices.flatMap(device => {
    if (device.type !== 'TIMER' || !device.member) return [];
    const declaration = (byId.get(device.id)?.props.config as string[] | undefined ?? [])
      .find(line => line.includes('configure_generic'));
    const handler = declaration
      ? /configure_generic\s*\(\s*FUNC\(\s*([\w:]+)\s*\)/.exec(declaration)?.[1]
      : undefined;
    if (!handler || !handler.includes('::')) return [];
    return [{
      tag: device.tag,
      member: device.member,
      handler: handler.replace('::', '.'),
      ...(device.source ? { source: device.source } : {}),
    }];
  });
  // A driver's own emu_timers (`timer_alloc` in the machine-start closure),
  // armed through the same `->adjust()` the board already models for a
  // configure_generic TIMER.
  //
  // Only the ones built from an empty `timer_expired_delegate()` are lowered.
  // Such a timer has no callback at all: the driver never expects it to *do*
  // anything, it only asks whether it is still running, so modelling it adds a
  // clock nothing else drives (Simpsons' NMI block is the whole motivation).
  //
  // A driver timer with a real FUNC() callback is a different animal. That
  // interrupt already reaches the machine through whatever the board lowered
  // it as -- a frame event, a scanline callback, a device line -- so lowering
  // it a second time here drives it twice. It measurably shifted galaga,
  // digdug and invaders audio, and it stopped berzerk dead: its irq/nmi
  // timers double-fired and the screen never progressed past its first frame.
  const driverTimers = graph.nodes
    .filter(node => node.label === 'MachineConfig')
    .flatMap(node => (node.props.driverTimers as string[] | undefined) ?? [])
    .map(entry => {
      const [member, handler] = entry.split('=');
      return { tag: member!.replace(/^m_/, ''), member: member!, handler: handler ?? '' };
    })
    .filter(timer => timer.handler === '')
    .filter((timer, index, all) =>
      all.findIndex(candidate => candidate.member === timer.member) === index &&
      !genericTimers.some(existing => existing.member === timer.member));
  genericTimers.push(...driverTimers);
  // A driver timer with a real callback that nothing else reaches: no frame
  // event, scanline timer or device line targets the handler it fires, so
  // the board runs it as the one-shot MAME has, armed by the machine-start
  // function that arms it in source (build.ts `armedTimers`), which runs
  // as part of the machine's own start.
  const reachedHandlers = new Set(callbacks.flatMap(callback =>
    callback.targetClass && callback.targetMethod
      ? [`${callback.targetClass}.${callback.targetMethod}`]
      : []));
  for (const entry of (selectedMachine?.props.armedTimers as string[] | undefined) ?? []) {
    const match = /^([^=]+)=([^@]+)@(.+)$/.exec(entry);
    if (!match) continue;
    const [, member, handler] = match as unknown as [string, string, string];
    if (reachedHandlers.has(handler) || genericTimers.some(timer => timer.member === member)) continue;
    if (!handlers.some(candidate => `${candidate.ownerClass}.${candidate.method}` === handler)) continue;
    // Armed by a handler this machine has. Bubble Bobble allocates the
    // irq_ack timer only its 68705 bootleg arms; a timer nothing arms ends no
    // timeslice in MAME, and a driver timer puts the board on a per-line
    // schedule.
    if (!handlers.some(candidate => candidate.body?.includes(`${member}->adjust`))) continue;
    const precise = ((selectedMachine?.props.preciseTimers as string[] | undefined) ?? []).includes(member);
    genericTimers.push({
      tag: member.replace(/^m_/, ''), member, handler, driver: true,
      ...(precise ? { precise: true as const } : {}),
      ...(armedOnlyNow(member, handlers) ? { beamFree: true as const } : {}),
    });
  }
  // Timers a composed device allocates in its device_start (build.ts). A
  // generated device runs its own timers.
  const generatedDeviceTypes = new Set<string>(DEVICE_MAME_TYPES);
  for (const node of graph.nodes) {
    if (node.label !== 'Device' || generatedDeviceTypes.has(String(node.props.type))) continue;
    for (const entry of (node.props.deviceTimers as string[] | undefined) ?? []) {
      const [member, handler] = entry.split('=');
      if (!member || !handler || genericTimers.some(existing => existing.member === member)) continue;
      if (!handlers.some(candidate => `${candidate.ownerClass}.${candidate.method}` === handler)) continue;
      genericTimers.push({ tag: member.replace(/^m_/, ''), member, handler });
    }
  }
  const shareBindings = lowerShareBindings(graph);

  // Any config in the selected machine's chain may declare it; MAME applies
  // the request to the whole machine however deep it is set.
  const perfectQuantumBoard = graph.nodes.some(node =>
    node.label === 'MachineConfig' && node.props.perfectQuantum === true);
  // `set_perfect_quantum(m_maincpu)` names a finder, `("u7")` a tag.
  const perfectQuantumDevice = graph.nodes.find(node =>
    node.label === 'MachineConfig' && typeof node.props.perfectQuantumDevice === 'string')?.props.perfectQuantumDevice as string | undefined;
  const perfectQuantumTag = perfectQuantumDevice === undefined ? undefined
    : /^"([^"]+)"$/.exec(perfectQuantumDevice)?.[1]
      ?? devices.find(device => device.member === perfectQuantumDevice)?.tag;
  // The shortest asked for anywhere in the chain bounds every slice.
  const maximumQuantum = Math.min(...graph.nodes
    .filter(node => node.label === 'MachineConfig' && typeof node.props.maximumQuantum === 'number')
    .map(node => node.props.maximumQuantum as number));
  const streamsUpdateFrequency = graph.meta.mameSrc ? mameStreamsUpdateFrequency(String(graph.meta.mameSrc)) : undefined;
  const executeDevices = graph.meta.mameSrc ? devices.flatMap(device => {
    const facts = mameExecuteFacts(String(graph.meta.mameSrc), device.type);
    return facts?.executes
      ? [{ tag: device.tag, ...(facts.minCycles !== undefined ? { minCycles: facts.minCycles } : {}) }]
      : [];
  }) : [];
  const cpuTags = new Set(devices.map(device => device.tag));
  const spaceAccessors = [...new Map(graph.nodes
    .filter(node => node.label === 'MachineConfig' && Array.isArray(node.props.spaceAccessors))
    .flatMap(node => (node.props.spaceAccessors as string[]).map(text => {
      const [member, target] = text.split('=') as [string, string];
      const [cpu, space] = target.split(':') as [string, 'program' | 'io' | 'opcodes'];
      return { member, cpu, space };
    }))
    .filter(accessor => cpuTags.has(accessor.cpu))
    .map(accessor => [accessor.member, accessor])).values()];
  // Widths for the driver state class's own integer members, so the board can
  // give them storage that wraps the way MAME's C++ declaration does.
  //
  // The selected config's node only: its list already walks that state class's
  // whole base chain, while a device's own device_add_mconfig is a
  // MachineConfig node too and its members belong to that device's state, not
  // the board's.
  // The state class's optional_shared_ptr finders no address map of this
  // machine gives a share: found() is false for them.
  const mappedShares = new Set(graph.nodes
    .filter(node => node.label === 'AddressRange' && typeof node.props.share === 'string')
    .map(node => String(node.props.share)));
  const unmappedShareFinders = ((byId.get(rootMachineId)?.props.optionalShares as string[] | undefined) ?? [])
    .map(entry => entry.split('='))
    .filter(([member, tag]) => member && tag && !mappedShares.has(tag) &&
      !shareBindings.some(binding => binding.member === member))
    .map(([member]) => member!);
  const createdShares = ((byId.get(rootMachineId)?.props.createdShares as string[] | undefined) ?? [])
    .map(entry => entry.split('='))
    .map(([member, share, bytes, bits]) => ({
      share: share!, member: member!, bytes: Number(bytes), bits: Number(bits) as 8 | 16 | 32,
    }));
  // The member is the share: bound as any share finder is.
  for (const created of createdShares) {
    if (!shareBindings.some(binding => binding.member === created.member)) {
      shareBindings.push({ share: created.share, member: created.member, ...(created.bits === 16 ? { bits: 16 as const } : {}) });
    }
  }
  const rootStateMembers = byId.get(rootMachineId)?.props.stateMembers;
  const stateMembers: GeneratedStateMember[] = (
    Array.isArray(rootStateMembers) ? rootStateMembers : []
  ).map(raw => JSON.parse(String(raw)) as GeneratedStateMember);
  // Members the machine config sets to constants (`m_is_mark_iii = true;`):
  // MAME runs the config at construction, so each is the member's value
  // before machine_start. Composed base first along the config's calls, so
  // the derived config's own assignment stands, as in MAME's statement order.
  {
    const order: string[] = [];
    const pending = [rootMachineId];
    while (pending.length) {
      const id = pending.shift()!;
      if (order.includes(id)) continue;
      order.push(id);
      pending.push(...graph.edges.filter(edge => edge.from === id && edge.rel === 'CALLS').map(edge => edge.to));
    }
    for (const id of order.reverse()) {
      for (const raw of (byId.get(id)?.props.memberAssignments as string[] | undefined) ?? []) {
        const separator = raw.indexOf('=');
        const name = raw.slice(0, separator);
        const member = stateMembers.find(candidate => candidate.name === name);
        if (member && member.arrayLength === undefined) member.initial = Number(raw.slice(separator + 1));
      }
    }
  }
  // Members the selected game's init points at a static table (build.ts).
  for (const node of graph.nodes) {
    if (node.label !== 'Game' || node.props.name !== game) continue;
    // And the constants it leaves in members: System 16B's `m_romboard`.
    for (const raw of (node.props.initAssignments as string[] | undefined) ?? []) {
      const separator = raw.indexOf('=');
      const member = stateMembers.find(candidate => candidate.name === raw.slice(0, separator));
      if (member && member.arrayLength === undefined && member.bits !== undefined) member.initial = Number(raw.slice(separator + 1));
    }
    for (const raw of (node.props.initTables as string[] | undefined) ?? []) {
      const table = JSON.parse(raw) as GeneratedStateMember;
      const index = stateMembers.findIndex(member => member.name === table.name);
      if (index >= 0) stateMembers[index] = table;
      else stateMembers.push(table);
    }
  }
  const memoryBanks = lowerMemoryBanks(graph, sourceRef);
  const unplannedBanks = driverBanks.filter(bank =>
    !memoryBanks.some(planned => planned.member === bank.member || planned.tag === bank.tag));
  // The driver's own region_ptr finders, read straight from its source. These
  // reach the runtime whether or not the board compiles a video plan.
  const driverPath = join(String(graph.meta.mameSrc ?? ''), String(graph.meta.driverFile ?? ''));
  const driverRegionBindings: Record<string, string> = {};
  // The host publishes assembled regions under their leaf-name member. Make
  // that existing binding visible to AOT handler compilation as well.
  for (const region of graph.nodes.filter(node => node.label === 'RomRegion')) {
    const tag = String(region.props.tag);
    driverRegionBindings[`m_${tag.split(':').at(-1)}`] ??= tag;
  }
  Object.assign(driverRegionBindings, graph.meta.mameSrc && graph.meta.driverFile &&
      existsSync(driverPath)
    ? sourceRegionBindings(readFileSync(driverPath, 'utf8'))
    : {});
  // The driver's memory_region finders, declared in its header as often as in
  // the driver itself.
  const driverSources = [driverPath, driverPath.replace(/\.cpp$/, '.h')]
    .filter(path => graph.meta.mameSrc && graph.meta.driverFile && existsSync(path))
    .map(path => readFileSync(path, 'utf8')).join('\n');
  const regionObjects = sourceMemoryRegions(driverSources);
  // A CPU compiled whole as its MAME class: device_execute_interface's
  // clocks_to_cycles, from its own execute_clocks_to_cycles run on its clock.
  const deviceCycleClock = (type: string | undefined, clock: number): number | undefined => {
    if (!type || !generatedDeviceTypes.has(type) || !graph.meta.mameSrc) return undefined;
    const facts = mameExecuteFacts(String(graph.meta.mameSrc), type);
    return facts?.executes && facts.clocksToCycles ? facts.clocksToCycles(generatedCpuClock(clock)) : undefined;
  };
  const executionCpus = board.cpus.map(cpu => {
    const interruptMixer = deviceByTag.get(cpu.tag)?.configuration?.find(
      configuration => configuration.method === 'set_interrupt_mixer',
    )?.args[0];
    // daisy_init finds each named device below the CPU first, then beside it.
    const daisyNames = deviceByTag.get(cpu.tag)?.configuration?.find(
      configuration => configuration.method === 'set_daisy_config',
    )?.args[0];
    const siblingPrefix = cpu.tag.includes(':') ? cpu.tag.slice(0, cpu.tag.lastIndexOf(':') + 1) : '';
    const daisyChain = Array.isArray(daisyNames)
      ? daisyNames.map(name => [`${cpu.tag}:${name}`, `${siblingPrefix}${name}`]
        .find(tag => deviceByTag.has(tag)))
      : undefined;
    if (daisyChain?.some(tag => tag === undefined)) {
      throw new Error(`${cpu.tag}: daisy chain names a device the machine does not have (${String(daisyNames)})`);
    }
    const cpuDeviceId = deviceByTag.get(cpu.tag)?.id;
    const cpuSpaceMapId = graph.edges.find(edge =>
      edge.from === cpuDeviceId &&
      edge.rel === 'HAS_MAP' &&
      String(edge.props?.space ?? '').includes('AS_CPU_SPACE'),
    )?.to;
    const interruptAcknowledge = maps.find(map => map.id === cpuSpaceMapId)
      ?.ranges.find(range => range.read)?.read;
    // The CPU's address-space widths, byte order and mask are its compiled
    // class's own address_space_config, which the board reads from the device
    // (generated-board.ts processorSpace); nothing is typed in here.
    return {
      ...cpu,
      clock: generatedCpuClock(cpu.clock),
      cycleClock: deviceCycleClock(deviceByTag.get(cpu.tag)?.type, cpu.clock) ?? generatedCpuClock(cpu.clock),
      ...(interruptMixer !== undefined ? { interruptMixer: Boolean(interruptMixer) } : {}),
      ...(interruptAcknowledge ? { interruptAcknowledge } : {}),
      ...(daisyChain?.length ? { daisyChain: daisyChain as string[] } : {}),
      ...(deviceByTag.get(cpu.tag)?.source ? { source: deviceByTag.get(cpu.tag)!.source } : {}),
    };
  });
  const sourceCpuTags = new Set(devices.filter(device => graph.edges.some(edge =>
    edge.from === device.id && edge.rel === 'HAS_MAP' &&
    String(edge.props?.space ?? '').includes('AS_PROGRAM'),
  ) || /(?:^|:)maincpu$|(?:^|:)\w*cpu$/i.test(device.tag)).map(device => device.tag));
  for (const cpu of executionCpus) sourceCpuTags.add(cpu.tag);
  const executionParticipants = devices.flatMap(device => {
    if (!sourceCpuTags.has(device.tag) || !(device.clock && device.clock > 0)) return [];
    const runtimeCpu = executionCpus.find(cpu => cpu.tag === device.tag);
    return [{
      tag: device.tag,
      kind: 'cpu' as const,
      clock: generatedCpuClock(device.clock),
      cycleClock: runtimeCpu?.cycleClock ?? deviceCycleClock(device.type, device.clock) ??
        generatedCpuClock(device.clock),
    }];
  });
  // What the driver's machine_start leaves in a RAM share at power-on.
  const sharePowerOnBytes = machineStartShares(graph, rootMachineClass, executionCpus, shareBindings);
  // The state class's optional_device finders this configuration builds no
  // device for: null, as MAME's finder resolves them. Unknown to the board,
  // one absent slot kept the Master System II's read_bus -- every opcode
  // fetch -- interpreted.
  const absentDeviceFinders = ((byId.get(rootMachineId)?.props.optionalDevices as string[] | undefined) ?? [])
    .map(entry => entry.split('='))
    .filter(([member, tag]) => member && tag && /^[\w:]+$/.test(tag) &&
      !devices.some(device => device.member === member ||
        device.tag === tag.replace(/^:/, '') || device.tag.endsWith(`:${tag}`)))
    .map(([member]) => member!);
  const execution: GeneratedExecutionPlan = {
    ...(Object.keys(regionObjects).length ? { regionObjects } : {}),
    ...(Object.keys(driverRegionBindings).length
      ? { regionBindings: driverRegionBindings }
      : {}),
    cpus: executionCpus,
    ...(board.bankDevices?.length ? { bankDevices: board.bankDevices } : {}),
    participants: executionParticipants,
    ...(genericTimers.length ? { genericTimers } : {}),
    ...(board.initialShares?.length || sharePowerOnBytes.length
      ? {
          initialShares: [
            ...(board.initialShares ?? []),
            ...sharePowerOnBytes.filter(entry => !board.initialShares?.some(existing => existing.share === entry.share)),
          ],
        }
      : {}),
    ...(shareBindings.length ? { shareBindings } : {}),
    ...(unmappedShareFinders.length ? { unmappedShareFinders } : {}),
    ...(absentDeviceFinders.length ? { absentDeviceFinders } : {}),
    ...(createdShares.length ? { createdShares } : {}),
    ...(startHandlers.length ? { startHandlers } : {}),
    ...(initDelegates.length ? { initDelegates } : {}),
    ...(unplannedBanks.length ? { memoryBanks: unplannedBanks } : {}),
    ...(resetHandlers.length ? { resetHandlers } : {}),
    ...(perfectQuantumBoard ? { perfectQuantum: true } : {}),
    ...(perfectQuantumBoard && perfectQuantumTag ? { perfectQuantumTag } : {}),
    ...(Number.isFinite(maximumQuantum) ? { maximumQuantum } : {}),
    ...(streamsUpdateFrequency !== undefined ? { streamsUpdateFrequency } : {}),
    ...(executeDevices.length ? { executeDevices } : {}),
    ...(spaceAccessors.length ? { spaceAccessors } : {}),
    ...(memoryBanks.length ? { banks: memoryBanks } : {}),
    screen: {
      ...board.screen,
      ownerTag: screenUpdateDeviceTag ?? videoOutputDevice?.tag ?? 'screen',
      ownerKind: screenUpdateDeviceTag
        ? (executionCpus.some(cpu => cpu.tag === screenUpdateDeviceTag) ? 'cpu' as const : 'device' as const)
        : 'screen' as const,
      ...(videoOutputDevice?.clock ? { pixelClock: videoOutputDevice.clock } : {}),

      ...(callbacks.find(callback => /scanline/i.test(callback.signal))?.targetMethod
        ? { scanlineCallback: callbacks.find(callback => /scanline/i.test(callback.signal))!.targetMethod }
        : {}),
      ...(callbacks.some(callback => /shiftreg/i.test(callback.signal)) ? {
        shiftRegisterCallbacks: {
          ...(callbacks.find(callback => /shiftreg_in/i.test(callback.signal))?.targetMethod
            ? { read: callbacks.find(callback => /shiftreg_in/i.test(callback.signal))!.targetMethod }
            : {}),
          ...(callbacks.find(callback => /shiftreg_out/i.test(callback.signal))?.targetMethod
            ? { write: callbacks.find(callback => /shiftreg_out/i.test(callback.signal))!.targetMethod }
            : {}),
        },
      } : {}),
      // The device that carries the picture: SCREEN for a raster or LCD
      // panel, VECTOR for a beam display.
      ...(videoOutputDevice?.source ? { source: videoOutputDevice.source } : {}),
    },
    ...(board.customs?.length ? { customs: board.customs } : {}),
    ...(inputMembers.size ? {
      inputMembers: [...inputMembers].map(([member, tags]) => {
        const outputs = graph.nodes
          .filter(node => node.label === 'PortField' && tags.some(tag =>
            node.id.startsWith(`inputs:${game}/${tag}/`)))
          .flatMap(node => (Array.isArray(node.props.modifiers) ? node.props.modifiers : [])
            .map(String)
            .flatMap(modifier => {
              const match = /PORT_WRITE_LINE_DEVICE_MEMBER\(\s*"([^"]+)"\s*,\s*FUNC\(\s*[\w:]+::(\w+)\s*\)\s*\)/
                .exec(modifier);
              return match ? [{
                mask: Number(node.props.mask),
                activeLow: Boolean(node.props.activeLow),
                deviceTag: match[1]!,
                method: match[2]!,
              }] : [];
            }));
        return { member, tags, ...(outputs.length ? { outputs } : {}) };
      }),
    } : {}),
    ...(board.inputLatches?.length ? { inputLatches: board.inputLatches } : {}),
    frameEvents: lowerFrameEvents(
      callbacks,
      devices,
      handlers,
      board.screen.vtotal,
      board.screen.vbstart,
      board.screen.vbend ?? 0,
    ),
    ...(screenCallback?.targetClass && screenCallback.targetMethod ? {
      screenUpdate: {
        handler: `${screenCallback.targetClass}.${screenCallback.targetMethod}`,
        // Set when the update belongs to a generated device rather than the
        // driver's own state class.
        ...(screenUpdateDeviceTag ? { deviceTag: screenUpdateDeviceTag } : {}),
        // MAME's `bitmap_ind16 &` says the update writes palette indices. A
        // driver handler carries its own parameters; a device's update is
        // declared in the device's source, so the graph records the answer.
        ...(screenCallback.indexed ||
          /\bbitmap_ind16\b/.test(screenHandler?.parameters ?? '')
          ? { indexed: true }
          : {}),
        ...((screenHandler?.source ?? screenCallback.source)
          ? { source: screenHandler?.source ?? screenCallback.source }
          : {}),
      },
    } : {}),
    // No video plan and no init routine: the palette is whatever the driver
    // writes into it, so the host needs only its size.
    ...(!paletteHandler && !compiledVideo && paletteDevice ? { paletteDevice } : {}),
    // The palette_device's init callback, run by the board at the palette's
    // device_start, whenever no other plan colours the palette: a palette RAM,
    // a palette_device built-in init, or a palette the driver banks at run time.
    ...(paletteInits.length ? { paletteInits } : {}),
  };
  // A chip a device builds in its own device_add_mconfig and mixes, as a
  // device_mixer_interface does (`m_apu->add_route(ALL_OUTPUTS, *this, 1.0)`),
  // reaches the speaker through its device's own route (the driver's
  // `maincpu.add_route(ALL_OUTPUTS, "mono", 0.90)`), at its gain into the
  // device. The device builds it below its own tag (`maincpu:nesapu`), so it
  // is a sound source and never a device of the board's.
  // A child the graph already holds as a device of the board (the SSIO's two
  // AYs) has its own route into the owner, which lowerAudioRoutes follows on
  // through the owner's input N to its output N: taking it again here played
  // each AY twice, once at its gain squared and once on every SSIO output.
  const mixerSources = devices.flatMap(device => graph.meta.mameSrc
    ? mixerChildren(String(graph.meta.mameSrc), device.type)
      .filter(child => STREAM_SOUND_TYPES.includes(child.type))
      .filter(child => !devices.some(other => other.tag === `${device.tag}:${child.tag}`))
      .map(child => ({ device: { id: device.id, tag: `${device.tag}:${child.tag}`, type: child.type, stream: true as const }, gain: child.gain }))
    : []);
  const mixerGain = new Map(mixerSources.map(source => [source.device.tag, source.gain]));
  const soundSources: GeneratedDevice[] = [...devices, ...mixerSources.map(source => source.device)];
  const routesOf = (sources: readonly GeneratedDevice[]) => lowerAudioRoutes(graph, [...sources])
    .map(route => ({ ...route, gain: route.gain * (mixerGain.get(sources[route.chip]?.tag ?? '') ?? 1) }));
  // A speaker the board drives or a POKEY, with whatever else renders a
  // routed stream beside it. A cassette alone is only heard beside one.
  // The NETLIST_SOUND is the mixer's own netlist node (boardNetlist), never a
  // stream beside the chips that feed it.
  const rendersStream = (device: GeneratedDevice) => device.type !== 'NETLIST_SOUND' &&
    (device.stream || STREAM_SOUND_TYPES.includes(device.type));
  const streamDevices = soundSources.some(device =>
    rendersStream(device) && device.type !== 'CASSETTE')
    ? soundSources.filter(device => rendersStream(device) &&
      lowerAudioRoutes(graph, [device]).length > 0)
    : [];
  // A route names a tag in its own machine config: a child of a sound board
  // (Irem's `filtermix`) is the board's `irem_audio:filtermix`.
  // A device that routes itself in its own config (`this->add_route(...,
  // "mono", ...)`) names a tag beneath it: venture's `soundbd:mono`.
  const scopedRoutes = (sources: readonly GeneratedDevice[], routes: GeneratedAudioRoute[]) => routes.map(route => {
    const host = sources[route.chip]?.hostTag;
    const scoped = host ? `${host}:${route.target}` : undefined;
    if (scoped && devices.some(device => device.tag === scoped)) return { ...route, target: scoped };
    const own = sources[route.chip] ? `${sources[route.chip]!.tag}:${route.target}` : undefined;
    return own && !devices.some(device => device.tag === route.target) && devices.some(device => device.tag === own)
      ? { ...route, target: own }
      : route;
  });
  const deviceRoutes = (device: GeneratedDevice) => scopedRoutes([device], lowerAudioRoutes(graph, [device]));
  const mappedWriteKeys = maps.flatMap(map => map.ranges)
    .map(range => range.write)
    .filter((key): key is string => Boolean(key));
  // A board whose chips render as streams is mixed as streams.
  const netlistLogicInputs = lowerNetlistLogicInputs(
    graph,
    reachableDevices.map(({ node }) => node),
    String(graph.meta.mameSrc),
  );
  const netlistParamInputs = lowerNetlistParamInputs(
    graph,
    reachableDevices.map(({ node }) => node),
    String(graph.meta.mameSrc),
  );
  // The NETLIST_SOUND the streams feed, compiled from its netlist, with the
  // lines its driver writes and the finders its handlers test. One that does
  // not compile is left out (silent) rather than approximated.
  const boardNetlist = () => {
    const nodes = reachableDevices.map(({ node }) => node);
    const netlistNode = nodes.find(node => node.props.type === 'NETLIST_SOUND');
    if (!netlistNode) return {};
    // Its tag as the routes into it name it: under a sound board, the board's
    // (kungfum's `irem_audio:snd_nl`).
    const netlistTag = reachableDevices.find(({ node }) => node === netlistNode)?.tag ?? String(netlistNode.props.tag);
    const routeGain = lowerAudioRoutes(graph, [{ id: netlistNode.id, tag: String(netlistNode.props.tag) }])[0]?.gain ?? 1;
    const netlist = lowerNetlistSound(graph, nodes, String(graph.meta.mameSrc), routeGain);
    if (netlist.error) console.warn(`${String(graph.meta.driverFile)}: netlist left out, silent: ${netlist.error}`);
    return {
      ...(netlist.plan ? { netlist: netlist.plan, netlistTag } : {}),
      ...(netlist.plan && Number(netlistNode.props.clock) > 0 ? { netlistRate: Number(netlistNode.props.clock) } : {}),
      ...(netlistLogicInputs.length ? { netlistLogicInputs } : {}),
      ...(netlistParamInputs.length ? { netlistParamInputs } : {}),
      ...(netlistLogicInputs.length || netlist.plan ? { netlistFinders: lowerNetlistFinders(graph, nodes, String(graph.meta.mameSrc)) } : {}),
    };
  };
  // A board whose whole sound is a netlist its driver writes (Mario's TTL
  // and VCOs, its DAC into an R-2R ladder) is mixed as a stream too, with no
  // chip beside the netlist node.
  const netlistOnly = () => {
    if (streamDevices.length) return undefined;
    const netlist = boardNetlist();
    if (!netlist.netlist) return undefined;
    return {
      kind: 'stream',
      deviceTag: netlist.netlistTag!,
      deviceTags: [] as string[],
      deviceType: 'NETLIST_SOUND',
      writeMethods: [],
      enableMethods: [],
      controlOffset: -1,
      routes: [],
      ...netlist,
    };
  };
  const sound = streamDevices.length
          ? {
              // Devices rendering their own stream beside the processor (the
              // Spectrum's beeper and its cassette, a POKEY), mixed by routed
              // gain.
              kind: 'stream',
              deviceTag: streamDevices[0]!.tag,
              deviceTags: streamDevices.map(device => device.tag),
              deviceType: streamDevices[0]!.type,
              writeMethods: [],
              enableMethods: [],
              controlOffset: -1,
              routes: monoRoutes(graph, scopedRoutes(streamDevices, routesOf(streamDevices))),
              ...boardNetlist(),
            }
        : netlistOnly();
  // A speaker, cassette or POKEY routed beside a chip that owns the worklet.
  const auxiliaryStreams = sound && sound.kind !== 'stream'
    ? devices.filter(rendersStream).flatMap(device => {
        // A route into another stream device is its input, not the speaker's.
        const routes = monoRoutes(graph, deviceRoutes(device));
        const fed = (route: GeneratedAudioRoute) => devices.some(other => other.tag === route.target && rendersStream(other));
        const speaker = routes.filter(route => !fed(route));
        const inputs = devices.filter(rendersStream).flatMap(feeder => deviceRoutes(feeder)
          .filter(route => route.target === device.tag)
          .map(route => ({ tag: feeder.tag, output: route.channel, input: route.targetInput ?? 0, gain: route.gain })));
        if (!routes.length) return [];
        return [{
          deviceTag: device.tag,
          ...(speaker.length ? streamRouteGains(speaker) : { gain: 0 }),
          ...(inputs.length ? { inputs } : {}),
        }];
      })
    : [];
  if (sound && auxiliaryStreams.length) Object.assign(sound, { streamDevices: auxiliaryStreams });
  // set_screen_update selects the renderer entry point; it is consumed by
  // GeneratedVideoRenderer and is not a devcb signal dispatched at runtime.
  // A device_delegate setter is configuration too: the owning device invokes
  // the delegate itself, so there is no board connection to dispatch.
  // A palette init is the same kind of thing: MAME runs it once when the
  // palette device starts, so the renderer runs it once too. It is not a
  // signal anything raises.
  const effectCallbacks = callbacks.filter(callback =>
    callback.signal !== 'set_screen_update' &&
    callback.signal !== 'palette_init' &&
    !callback.delegate);
  const lowered = lowerConnections(effectCallbacks, {
    cpuTags: new Set((execution.participants ?? [])
      .filter(participant => participant.kind === 'cpu')
      .map(participant => participant.tag)),
    deviceTags: new Set(devices.map(device => device.tag)),
    handlerKeys: new Set(handlers.map(handler => `${handler.ownerClass}.${handler.method}`)),
    ...(sound
      ? {
          soundTag: sound.deviceTag,
          soundWriteMethods: new Set(sound.writeMethods),
          soundEnableMethods: new Set(sound.enableMethods),
          soundControlOffset: sound.controlOffset,
        }
      : {}),
  });
  if (lowered.unresolved.length) {
    throw new BoardIrError(game, lowered.unresolved.map(({ callback, reason }) => ({
      path: `callbacks[${callbacks.indexOf(callback)}]`,
      message:
        `${callback.ownerTag}.${callback.signal} cannot be lowered to a board effect: ${reason}. ` +
        'A recognised connection that reaches nothing must fail generation.',
      ...(callback.source ? { source: callback.source } : {}),
    })));
  }
  // The file-scope constant tables a handler names, from its own source file.
  // A class's static member is defined in one unit and read from any of its
  // methods: popeye.h's inline bak_mb7051_net_info() returns a table
  // popeye_v.cpp defines.
  const staticTables: Record<string, GeneratedTableValue> = {};
  if (graph.meta.mameSrc) {
    const mameSrc = String(graph.meta.mameSrc);
    const driverFiles = [...new Set(handlers.flatMap(handler =>
      handler.source?.file.startsWith('src/mame/') ? [handler.source.file] : []))];
    for (const handler of handlers) {
      if (!handler.body || !handler.source?.file || !handler.program || handler.program.diagnostics.length) continue;
      const own = sourceFileAggregates(mameSrc, handler.source.file);
      for (const name of new Set(handler.body.match(/\b[A-Za-z_]\w*\b/g) ?? [])) {
        if (name in staticTables) continue;
        const tables = own.has(name)
          ? own
          : driverFiles.map(file => sourceFileAggregates(mameSrc, file)).find(other => other.isMember(name));
        if (!tables) continue;
        // A name the handler declares is its own local (`u8 t[3] = {0,0,0}`);
        // `return name;` is not a declaration.
        const declared = [...handler.body.matchAll(new RegExp(`([\\w:>*&]+)\\s+${name}\\s*(?:\\[[^\\]]*\\])?\\s*[=;{(,]`, 'g'))]
          .some(match => !/^(?:return|case|else|goto|throw|delete|new|sizeof)$/.test(match[1]!));
        if (declared) continue;
        const value = tables.lower(name);
        if (value !== undefined) staticTables[name] = value as GeneratedTableValue;
      }
    }
  }
  const result: BoardIr = {
    schemaVersion: BOARD_IR_SCHEMA_VERSION,
    game,
    family,
    driverFile: graph.meta.driverFile,
    callbacks,
    connections: lowered.connections,
    execution,
    devices,
    handlers,
    ...(Object.keys(staticTables).length ? { staticTables } : {}),
    maps,
    ...(stateMembers.length ? { stateMembers } : {}),
    ...(compiledVideo ? { video: compiledVideo.plan } : {}),
    ...(sound ? { sound } : {}),
  };
  result.videoExecution = lowerVideoExecution(result);
  return result;
}

/** Resolve a composite device's local port tag against the generated machine. */
export function resolveInputPortTag(graph: KnowledgeGraph, rawTag: string): string {
  const tags = graph.nodes
    .filter(node => node.label === 'Port')
    .map(node => String(node.props.tag ?? node.props.name ?? ''))
    .filter(Boolean);
  if (tags.includes(rawTag)) return rawTag;
  const matches = [...new Set(tags.filter(tag => tag.endsWith(`:${rawTag}`)))];
  return matches.length === 1 ? matches[0]! : rawTag;
}

/**
 * Recover non-conventional required_shared_ptr names from the source handler
 * attached to a shared address range. Most shares use m_<tag>; boards such as
 * Spy Hunter deliberately bind m_spyhunt_alpharam to "spyhunt_alpha".
 */
/**
 * The power-on bytes of each RAM share the driver's machine_start writes
 * (ram-compiler `sharePowerOn`), by MAME's own member for it: the binding a
 * handler gave it, else `m_<share>`.
 */
function machineStartShares(
  graph: KnowledgeGraph,
  rootMachineClass: string,
  cpus: readonly { ranges?: readonly { share?: string; kind?: string; start: number; end: number }[] }[],
  shareBindings: NonNullable<GeneratedExecutionPlan['shareBindings']>,
): { share: string; bytes: number[] }[] {
  if (!graph.meta.mameSrc || !graph.meta.driverFile) return [];
  const shares = new Map<string, number>();
  for (const range of cpus.flatMap(cpu => cpu.ranges ?? [])) {
    if (range.kind !== 'ram' || !range.share || shares.has(range.share)) continue;
    shares.set(range.share, range.end - range.start + 1);
  }
  if (!shares.size) return [];
  const driverFile = String(graph.meta.driverFile);
  const path = join(String(graph.meta.mameSrc), driverFile);
  if (!existsSync(path)) return [];
  const ast = new MameAstIndex(parseMameAst([{ file: driverFile, source: readFileSync(path, 'utf8') }]));
  const start = ast.findFunctionInHierarchy(rootMachineClass, 'machine_start');
  if (!start) return [];
  return [...shares].flatMap(([share, bytes]) => {
    const member = shareBindings.find(binding => binding.share === share)?.member ?? `m_${share}`;
    const contents = sharePowerOn(start.body, member, bytes);
    return contents ? [{ share, bytes: contents }] : [];
  });
}

export function lowerShareBindings(
  graph: KnowledgeGraph,
): NonNullable<GeneratedExecutionPlan['shareBindings']> {
  const byId = new Map(graph.nodes.map(node => [node.id, node]));
  const bindings = new Map<string, string>();
  const wordShares = new Set<string>();
  for (const range of graph.nodes.filter(node =>
    node.label === 'AddressRange' && typeof node.props.share === 'string')) {
    const share = String(range.props.share);
    for (const edge of graph.edges.filter(candidate =>
      candidate.from === range.id && ['READS', 'WRITES'].includes(candidate.rel))) {
      const handler = byId.get(edge.to);
      const body = String(handler?.props.sourceBody ?? '');
      if (
        body.includes('COMBINE_DATA') ||
        /\b(?:u16|uint16_t)\s+(?:data|mem_mask)\b/.test(
          String(handler?.props.sourceParameters ?? ''),
        )
      ) {
        wordShares.add(share);
      }
      const combinedMembers = [
        ...body.matchAll(/\bCOMBINE_DATA\s*\(\s*&\s*(m_\w+)\s*[[)]/g),
      ].map(match => match[1]!);
      // A share of a single element is a pointer, not an array: MAME writes
      // `*m_xscroll = newscroll`, never `m_xscroll[0] = newscroll`. Matching
      // only the subscripted form left Atari System 1's scroll registers
      // bound to nothing, and the board stopped on a dereference of 0.
      const writtenMembers = new Set(combinedMembers.length
        ? combinedMembers
        : [
            ...[...body.matchAll(/\b(m_\w+)\s*\[[^\]]+\]\s*(?:[|&^+\-]?=)/g)]
              .map(match => match[1]!),
            ...[...body.matchAll(/\*\s*(m_\w+)\s*(?:[|&^+\-]?=)(?!=)/g)]
              .map(match => match[1]!),
          ]);
      if (!writtenMembers.size) {
        const referenced = [...new Set(
          [...body.matchAll(/\b(m_\w+)\s*\[/g)].map(match => match[1]!),
        )];
        if (referenced.length === 1) writtenMembers.add(referenced[0]!);
      }
      for (const member of writtenMembers) {
        bindings.set(`${share}\0${member}`, share);
      }
    }
  }
  return [...bindings].map(([key, share]) => ({
    share,
    member: key.slice(key.indexOf('\0') + 1),
    ...(wordShares.has(share) ? { bits: 16 as const } : {}),
  }));
}

export function inferredMemberIndexRank(
  handlers: GeneratedHandler[],
  member: string,
): number {
  let maximum = 0;
  const visit = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    const node = value as Record<string, unknown>;
    if (node.kind === 'index') {
      let rank = 0;
      let object: unknown = node;
      while (
        object &&
        typeof object === 'object' &&
        (object as Record<string, unknown>).kind === 'index'
      ) {
        rank++;
        object = (object as Record<string, unknown>).object;
      }
      if (
        object &&
        typeof object === 'object' &&
        (object as Record<string, unknown>).kind === 'identifier' &&
        (object as Record<string, unknown>).name === member
      ) {
        maximum = Math.max(maximum, rank);
      }
    }
    for (const child of Object.values(node)) visit(child);
  };
  for (const handler of handlers) visit(handler.program);
  return maximum;
}

/**
 * Collapse a bank's configure calls into one entry-indexed window list. MAME
 * banks may be configured by more than one call, so the entry table is the
 * faithful shape rather than a single base/stride pair.
 */
function lowerMemoryBanks(
  graph: KnowledgeGraph,
  sourceRef: (props: Record<string, unknown>) => BoardSourceRef | undefined,
): NonNullable<BoardIr['execution']['banks']> {
  const windows = graph.nodes.filter(node => node.label === 'MemoryBank');
  const byTag = new Map<string, typeof windows>();
  for (const node of windows) {
    const tag = String(node.props.tag);
    byTag.set(tag, [...(byTag.get(tag) ?? []), node]);
  }
  // Some drivers use a one-base bank rather than configure_entries().  The
  // bank still exists in the address map and machine_reset publishes its ROM
  // pointer with `set_base(...)`; represent that initial source-derived base
  // as entry zero so validation and the executable bus see the same window.
  const referencedTags = new Set(graph.nodes
    .filter(node => node.label === 'AddressRange')
    .flatMap(node => [node.props.bankRead, node.props.bankWrite])
    .filter((value): value is string => typeof value === 'string'));
  for (const tag of referencedTags) {
    if (byTag.has(tag)) continue;
    const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(
      `membank\\(\\s*["']${escaped}["']\\s*\\)->set_base\\(` +
      `\\s*memregion\\(\\s*["']([^"']+)["']\\s*\\)->base\\(\\)` +
      `\\s*\\+\\s*(0x[\\da-f]+|\\d+)\\s*\\)`,
      'i',
    );
    const owner = graph.nodes.find(node =>
      node.label === 'Handler' && pattern.test(String(node.props.sourceBody ?? '')));
    const match = pattern.exec(String(owner?.props.sourceBody ?? ''));
    if (!owner || !match) continue;
    byTag.set(tag, [{
      id: `bank:${tag}:set-base`,
      label: 'MemoryBank',
      props: {
        tag,
        member: `m_${tag}`,
        region: match[1]!,
        startEntry: 0,
        entries: 1,
        offset: Number(match[2]),
        stride: 1,
        initialEntry: 0,
        ...(owner.props.sourceFile ? { sourceFile: owner.props.sourceFile } : {}),
        ...(owner.props.sourceLine ? { sourceLine: owner.props.sourceLine } : {}),
        ...(owner.props.sourceColumn ? { sourceColumn: owner.props.sourceColumn } : {}),
      },
    }]);
  }
  return [...byTag].map(([tag, nodes]) => {
    const entryOffsets: (number | null)[] = [];
    const entryMembers: (string | null)[] = [];
    const entryRegions: (string | null)[] = [];
    for (const node of nodes) {
      const startEntry = Number(node.props.startEntry);
      const entries = Number(node.props.entries);
      const offset = Number(node.props.offset);
      const stride = Number(node.props.stride);
      for (let index = 0; index < entries; index++) {
        entryOffsets[startEntry + index] = offset + index * stride;
        entryRegions[startEntry + index] = node.props.region
          ? String(node.props.region)
          : null;
        if (node.props.entryMember) {
          entryMembers[startEntry + index] = String(node.props.entryMember);
        }
      }
    }
    for (let index = 0; index < entryOffsets.length; index++) {
      entryOffsets[index] ??= null;
      entryMembers[index] ??= null;
      entryRegions[index] ??= null;
    }
    const first = nodes[0]!;
    const selected = nodes.find(node => node.props.initialEntry !== undefined);
    return {
      tag,
      member: String(first.props.member),
      ...(first.props.region ? { region: String(first.props.region) } : {}),
      ...(first.props.device ? { device: String(first.props.device) } : {}),
      ...(new Set(entryRegions.filter(Boolean)).size > 1
        ? { entryRegions }
        : {}),
      ...(entryMembers.some(Boolean) ? { entryMembers } : {}),
      entryOffsets,
      ...(first.props.dynamicShift !== undefined
        ? { dynamicShift: Number(first.props.dynamicShift) }
        : {}),
      ...(selected ? { initialEntry: Number(selected.props.initialEntry) } : {}),
      ...(sourceRef(first.props) ? { source: sourceRef(first.props)! } : {}),
    };
  });
}

/**
 * Where each channel of each speaker sits, left to right, from the speaker's
 * own configuration (speaker.h): -1 left of centre, 1 right, 0 centred. A
 * channel nothing places is MAME's default position, the centre.
 */
export function speakerChannelSides(graph: KnowledgeGraph): Map<string, number[]> {
  const sides = new Map<string, number[]>();
  for (const node of graph.nodes) {
    if (node.label !== 'Device' || node.props.type !== 'SPEAKER') continue;
    const config = Array.isArray(node.props.config) ? node.props.config.join('\n') : '';
    // SPEAKER(config, tag, n) is n channels; SPEAKER(config, tag, x, y, z) one at x.
    const args = (/SPEAKER\s*\(([^)]*)\)/.exec(config)?.[1] ?? '').split(',').slice(2).map(arg => arg.trim());
    const xyz = args.length === 3;
    const count = xyz ? 1 : Math.max(1, Number(args[0] ?? 1) || 1);
    const channel = Array.from({ length: count }, () => 0);
    const side = (x: number) => (x < 0 ? -1 : x > 0 ? 1 : 0);
    if (xyz) channel[0] = side(Number(args[0]));
    const place = (index: number, x: number) => { if (index < count) channel[index] = side(x); };
    for (const call of config.matchAll(/\.\s*(\w+)\s*\(([^)]*)\)/g)) {
      const name = call[1]!;
      const args = call[2]!.split(',').map(arg => arg.trim()).filter(Boolean);
      const at = Number(args[0] ?? 0) || 0;
      // osd::channel_position: FL/RL/HL at x -0.2, FR/RR at 0.2. headrest_right
      // is RC in MAME's own header, so it sits in the centre.
      if (name === 'front' || name === 'rear') { place(0, -1); place(1, 1); }
      else if (name === 'corners') { place(0, -1); place(1, 1); place(2, -1); place(3, 1); }
      else if (/^(front|rear|headrest)_left$/.test(name)) place(at, -1);
      else if (/^(front|rear)_right$/.test(name)) place(at, 1);
      else if (name === 'set_position' && args.length >= 2) place(at, Number(args[1]));
    }
    sides.set(String(node.props.tag), channel);
  }
  return sides;
}

/**
 * Routes as the browser hears them: one channel, what a listener hears of
 * MAME's host mapping (sound.cpp `find_channel_mapping`). A centred speaker
 * channel plays on both host channels at full volume, a channel off centre on
 * its own side, and the host sums every speaker, so a route counts whole into
 * a centred channel and half into a side one. Qix's DISCRETE puts its left and
 * right volumes on a front pair's two inputs: MAME's mono is their mean.
 *
 * On a board with a speaker channel off centre each route into a speaker
 * also carries its left and right gains (`stereo`), for a host that plays
 * two channels; their mean is the mono `gain`.
 */
export function monoRoutes(graph: KnowledgeGraph, routes: GeneratedAudioRoute[]): GeneratedAudioRoute[] {
  const sides = speakerChannelSides(graph);
  const stereo = [...sides.values()].some(channel => channel.some(side => side !== 0));
  return routes.map(route => {
    const speaker = sides.get(route.target);
    if (!speaker) return route;
    // add_route's channel defaults to 0 (disound.h): MAME puts a route that
    // names none on the speaker's first channel.
    const side = speaker[route.targetInput ?? 0] ?? 0;
    const mono = { ...route, gain: route.gain * speakerChannelWeight(side) };
    if (!stereo) return mono;
    const heard = (own: number) => (side === 0 || side === own ? route.gain : 0);
    return { ...mono, stereo: [heard(-1), heard(1)] };
  });
}

export function lowerAudioRoutes(
  graph: KnowledgeGraph,
  devices: { id: string; tag: string }[],
): GeneratedAudioRoute[] {
  const byId = new Map(graph.nodes.map(node => [node.id, node]));
  const routes: GeneratedAudioRoute[] = [];
  devices.forEach((device, chip) => {
    const sourceDevice = byId.get(device.id);
    const config = Array.isArray(sourceDevice?.props.config)
      ? sourceDevice.props.config.map(String).join('\n')
      : '';
    const singleOutput = config.includes('AY8910_SINGLE_OUTPUT');
    for (const edge of graph.edges.filter(candidate =>
      candidate.from === device.id && candidate.rel === 'HAS_AUDIO_ROUTE')) {
      const own = byId.get(edge.to);
      if (!own) continue;
      // Which of the chip's outputs this route carries is the chip's own
      // route's to say, wherever the signal goes on from there.
      const chipOutput = String(own.props.output);
      // A chip routed into its owner (a slot card's AY, the SSIO's two AYs)
      // reaches the speaker through the owner's own routes, at the product of
      // the gains: the owner's input N comes out of its output N, on every
      // route that carries it.
      let hops = [{ node: own, gain: Number(own.props.gain) }];
      if (own.props.target === '^' || own.props.target === '^^') {
        const owner = routeOwner(graph, device.id, own.props.target === '^^');
        const onward = owner ? resolvedAudioRoutes(graph, byId, owner.id, Number(own.props.input)) : [];
        if (!onward.length && own.props.target === '^^') continue;
        if (onward.length) hops = onward.map(next => ({ node: next.route, gain: Number(own.props.gain) * next.gain }));
      }
      for (const { node, gain } of hops) {
      const target = String(node.props.target);
      const targetInput = Number(node.props.input);
      const rawOutput = chipOutput;
      const outputChannels = rawOutput === 'ALL_OUTPUTS'
        // A stream device sums however many outputs it has.
        ? singleOutput || STREAM_SOUND_TYPES.includes(String(sourceDevice?.props.type))
          ? [-1]
          : [0, 1, 2]
        : [singleOutput && Number(rawOutput) === 0 ? -1 : Number(rawOutput)];
      if (!Number.isFinite(gain)) continue;
      for (const channel of outputChannels) {
        if (!Number.isInteger(channel) || channel < -1) continue;
        routes.push({
          chip,
          channel,
          gain,
          target,
          ...(Number.isInteger(targetInput) ? { targetInput } : {}),
        });
      }
      }
    }
  });
  return routes;
}


/**
 * Lower routed secondary sound devices independently of the game using them.
 * The method surface belongs to the generated hardware compiler capability;
 * tags, clocks, modes and routes remain facts from the machine graph.
 */
/**
 * A device's audio routes to the speakers, following routes into an owning
 * device (`add_route(ALL_OUTPUTS, *this, 0.10)` inside the Williams ADPCM
 * board, which the driver routes to "speaker" at 1.0) and multiplying the
 * gains on the way. Input N of a device comes out of its output N, on every
 * route that carries that output or all of them: Rampage's Sounds Good board
 * goes to both inputs of a two-channel speaker at 0.75, and followed to the
 * first alone its mono mix was 0.375, 6 dB down.
 */
function resolvedAudioRoutes(
  graph: KnowledgeGraph,
  byId: ReadonlyMap<string, KGNode>,
  deviceId: string,
  firstOutput?: number,
  depth = 0,
): { route: KGNode; gain: number }[] {
  if (depth >= 8) return [];
  const edges = graph.edges.filter(candidate =>
    candidate.from === deviceId && candidate.rel === 'HAS_AUDIO_ROUTE');
  // A route that names no input reaches input 0 (`u32 channel = 0`).
  const input = Number.isInteger(firstOutput) ? firstOutput : 0;
  const carrying = edges.filter(candidate => {
    const output = String(byId.get(candidate.to)?.props.output);
    return output === 'ALL_OUTPUTS' || Number(output) === input;
  });
  const found: { route: KGNode; gain: number }[] = [];
  for (const edge of carrying.length ? carrying : edges.slice(0, 1)) {
    const route = byId.get(edge.to);
    if (!route) continue;
    const gain = Number(route.props.gain);
    if (route.props.target !== '^' && route.props.target !== '^^') {
      found.push({ route, gain });
      continue;
    }
    const owner = routeOwner(graph, deviceId, route.props.target === '^^');
    if (!owner) continue;
    for (const next of resolvedAudioRoutes(graph, byId, owner.id, Number(route.props.input), depth + 1)) {
      found.push({ route: next.route, gain: gain * next.gain });
    }
  }
  return found;
}


/**
 * A sound chip's own address space 0 over its ROM region, which its
 * `device_rom_interface` reads through: the Williams ADPCM board's OKI sees a
 * banked low half and a fixed upper half. Nothing when it reads its region
 * directly.
 */
function deviceRomMap(graph: KnowledgeGraph, node: KGNode): { romMap?: GeneratedSampleWindow[] } {
  if (!STREAM_SOUND_TYPES.includes(String(node.props.type))) return {};
  const region = graph.nodes.find(candidate => candidate.label === 'RomRegion' && candidate.props.tag === node.props.tag);
  const romMap = region ? lowerSampleMap(graph, node.id, String(region.props.tag)) : undefined;
  return romMap?.length ? { romMap } : {};
}

/**
 * The device a `*this` ('^') or DEVICE_SELF_OWNER ('^^') route lands on. A
 * sub-device is declared in its owner's device_add_mconfig, which the node id
 * names (`device:<owner class>.device_add_mconfig/<tag>`); the owner is the
 * device of that class, and its own owner the device one tag up
 * (`ay_slot:ay_ay8912` is the AY slot's card).
 */
function routeOwner(graph: KnowledgeGraph, deviceId: string, ownersOwner: boolean): KGNode | undefined {
  const ownerClass = /^device:([\w:]+)\.device_add_mconfig\//.exec(deviceId)?.[1];
  const owner = ownerClass
    ? graph.nodes.find(node => node.label === 'Device' && node.props.cls === ownerClass)
    : undefined;
  if (!owner || !ownersOwner) return owner;
  const tag = String(owner.props.tag);
  const parent = tag.includes(':') ? tag.slice(0, tag.lastIndexOf(':')) : undefined;
  return parent ? graph.nodes.find(node => node.label === 'Device' && node.props.tag === parent) : undefined;
}

/**
 * A sample-reading device's own address space 0 over its ROM region (the
 * Williams ADPCM board's OKI sees a banked low half and a fixed upper half).
 * Undefined when the device reads its region directly.
 */
function lowerSampleMap(
  graph: KnowledgeGraph,
  deviceId: string,
  sampleRegion: string,
): GeneratedSampleWindow[] | undefined {
  const mapId = graph.edges.find(edge =>
    edge.from === deviceId && edge.rel === 'HAS_MAP' && String(edge.props?.space ?? '0') === '0')?.to;
  if (!mapId) return undefined;
  const rangeIds = new Set(graph.edges
    .filter(edge => edge.from === mapId && edge.rel === 'HAS_RANGE')
    .map(edge => edge.to));
  const ranges = graph.nodes.filter(node => rangeIds.has(node.id));
  if (!ranges.length) return undefined;
  const banks = lowerMemoryBanks(graph, () => undefined);
  // A region the map names is relative to the device that owns the map.
  const owner = sampleRegion.includes(':') ? sampleRegion.slice(0, sampleRegion.lastIndexOf(':') + 1) : '';
  const windows: GeneratedSampleWindow[] = [];
  for (const range of ranges) {
    const start = Number(range.props.start);
    const end = Number(range.props.end);
    const bankTag = range.props.bankRead ? String(range.props.bankRead) : undefined;
    if (bankTag) {
      const bank = banks.find(candidate => candidate.tag === bankTag && candidate.region === sampleRegion);
      if (!bank) throw new Error(`${deviceId}: sample bank "${bankTag}" has no entries in "${sampleRegion}"`);
      windows.push({
        start, end,
        bank: {
          tag: bank.tag,
          entryOffsets: bank.entryOffsets,
          initialEntry: Math.max(0, bank.initialEntry ?? bank.entryOffsets.findIndex(value => value !== null)),
        },
      });
    } else if (range.props.region !== undefined) {
      const region = `${owner}${String(range.props.region)}`;
      if (region !== sampleRegion) {
        throw new Error(`${deviceId}: sample window reads region "${region}", not "${sampleRegion}"`);
      }
      windows.push({ start, end, regionOffset: Number(range.props.regionOffset ?? 0) });
    } else if (range.props.rom) {
      // `rom()` with no region: the device's own region, at the same address.
      windows.push({ start, end, regionOffset: start });
    } else {
      throw new Error(`${deviceId}: unsupported sample window ${String(range.props.raw ?? range.id)}`);
    }
  }
  // A map that only restates the region adds nothing to reading it directly.
  const identity = windows.every(window => !window.bank && window.regionOffset === window.start);
  return identity ? undefined : windows.sort((a, b) => a.start - b.start);
}

/** The verbatim machine-config statements that instantiated a device. */
function deviceConfigLines(props?: Record<string, unknown>): string[] {
  return Array.isArray(props?.config) ? props.config.map(String) : [];
}

function deviceMember(props: Record<string, unknown>): string | undefined {
  if (typeof props.member === 'string') return props.member;
  const config = Array.isArray(props.config) ? props.config.map(String).join('\n') : '';
  // An element of a finder array, or of an array of them: timeplt_a.h's
  // `required_device_array<filter_rc_device, 3> m_filter[2]` is `m_filter[1][2]`.
  return /\(\s*config\s*,\s*(m_\w+(?:\[\d+\]){0,2})/.exec(config)?.[1];
}

/**
 * `m_cpu->set_x_callback(m_video, FUNC(cls::method))` on a device: the device
 * the finder names, and the method. A tag may also be written as a string.
 */
function deviceDelegates(
  graph: KnowledgeGraph,
  props: Record<string, unknown>,
): { setter: string; tag: string; method: string }[] {
  const member = deviceMember(props);
  if (!member || !Array.isArray(props.config)) return [];
  const escaped = member.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return props.config.map(String).flatMap(line => {
    const match = new RegExp(
      `^${escaped}->(set_\\w+)\\(\\s*(m_\\w+|"[^"]+")\\s*,\\s*FUNC\\(\\s*[\\w:]+::(\\w+)\\s*\\)\\s*\\)$`,
    ).exec(line.trim());
    if (!match) return [];
    const [, setter, target, method] = match;
    const tag = target!.startsWith('"')
      ? target!.slice(1, -1)
      : String(graph.nodes.find(node =>
          node.label === 'Device' && deviceMember(node.props) === target)?.props.tag ?? '');
    return tag ? [{ setter: setter!, tag, method: method! }] : [];
  });
}

function deviceConfiguration(
  props: Record<string, unknown>,
  mameSrc = '',
): NonNullable<GeneratedDevice['configuration']> {
  const encoded = Array.isArray(props.configCalls)
    ? props.configCalls.map(String)
    : [];
  // `set_samples_names(table)`: the table as MAME declares it, `*set` first and
  // null-terminated, which the graph read out of the array's declaration.
  if (Array.isArray(props.sampleNames)) {
    encoded.push(`set_samples_names(${JSON.stringify([
      ...(props.sampleSet ? [`*${String(props.sampleSet)}`] : []), ...props.sampleNames, 0,
    ])})`);
  }
  const member = deviceMember(props);
  if (Array.isArray(props.config)) {
    const lines = props.config.map(String);
    // Or a local reference the configuration bound to it, as a replacement is
    // spelled: `segacrpt_z80_device &z80(SEGA_315_5098(config.replace(),
    // m_maincpu, ...)); z80.set_decrypted_tag(":decrypted_opcodes");`.
    const locals = lines.flatMap(line => {
      const declared = /&\s*(\w+)\s*\(\s*[A-Z][A-Z0-9_]*\s*\(/.exec(line);
      return declared ? [declared[1]!] : [];
    });
    const receivers = [
      ...(member ? [`${member.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}->`] : []),
      ...locals.map(local => `${local}\\.`),
    ];
    for (const line of receivers.length ? lines : []) {
      const match = new RegExp(`^(?:${receivers.join('|')})(\\w+)\\((.*)\\);?$`).exec(line.trim());
      if (match) encoded.push(`${match[1]}(${match[2]})`);
    }
  }
  const tables = constructorTableConfiguration(props, mameSrc);
  return [...tables, ...encoded.flatMap(value => {
    const match = /^(\w+)\((.*)\)$/.exec(value);
    if (!match) return [];
    const rawArgs = match[2]!.trim();
    // A string argument may hold commas of its own (`set_extensions("p00,prg,t64")`).
    const args = rawArgs ? (rawArgs.match(/\{[^}]*\}|"[^"]*"|\[[^\]]*\]|[^,]+/g) ?? []).map((argument): number | string | (number | string)[] | { rectangle: number[] } => {
      const raw = argument.trim();
      if (raw === 'true') return 1;
      if (raw === 'false') return 0;
      if (/^"[^"]*"$/.test(raw)) return raw.slice(1, -1);
      // A whole table (set_levels' volumes, set_daisy_config's tags), encoded by the graph as JSON.
      if (raw.startsWith('[')) return JSON.parse(raw) as (number | string)[];
      // A rectangle (the ULA's screen area), encoded the same way.
      if (raw.startsWith('{')) return JSON.parse(raw) as { rectangle: number[] };
      return Number(raw);
    }) : [];
    return args.every(argument => typeof argument === 'string' || typeof argument === 'object' || Number.isFinite(argument))
      ? [{ method: match[1]!, args }]
      : [];
  }).filter((entry, index, all) => all.findIndex(candidate =>
    candidate.method === entry.method &&
    candidate.args.length === entry.args.length &&
    candidate.args.every((value, arg) => value === entry.args[arg])) === index)];
}

/**
 * A table the device's constructor hands a setter, lowered from the driver as
 * data (`DISCRETE(config, m_discrete, qix_discrete)` is `set_intf` of the
 * node table).
 */
function constructorTableConfiguration(
  props: Record<string, unknown>,
  mameSrc: string,
): NonNullable<GeneratedDevice['configuration']> {
  if (!mameSrc || !props.sourceFile || (!props.constructorAggregate && !Array.isArray(props.config))) return [];
  const deviceSource = indexMameHardware(mameSrc).get(String(props.type))?.sourceFile;
  if (!deviceSource) return [];
  // One that does not lower is left to the device: DISCRETE stops on
  // `fatalerror` with no table, where a graphics table some constructor takes
  // (TECMO_SPRITE's gfx_tecmo_spr) reaches it another way.
  return deviceTables(mameSrc, props, deviceSource).flatMap(table =>
    table.value === undefined ? [] : [{ method: table.setter, args: [table.value] }]);
}

/**
 * The memory shares a typed device-add constructor binds: the graph's
 * `constructorShares`, a finder member of the device and the share it names
 * (`WILLIAMS_BLITTER_SC1(config, m_blitter, 0xc000, m_maincpu, m_videoram)`
 * forwards `m_videoram` to the blitter's `m_vram`).
 */
function deviceConstructorShares(
  props: Record<string, unknown>,
): Pick<GeneratedDevice, 'memoryShares'> {
  const entries = (Array.isArray(props.constructorShares) ? props.constructorShares : [])
    .map(entry => String(entry).split('='))
    .filter((entry): entry is [string, string] => entry.length === 2 && Boolean(entry[0] && entry[1]));
  return entries.length ? { memoryShares: Object.fromEntries(entries) } : {};
}

/**
 * Whether every arming of a driver timer is `adjust(attotime::zero)`: work
 * queued for the next timeslice, measured from no beam position. System 16's
 * `m_i8751_sync_timer->adjust(attotime::zero)` in machine_reset is one.
 */
export function armedOnlyNow(member: string, handlers: readonly GeneratedHandler[]): boolean {
  const arms = handlers.flatMap(handler => [...(handler.body ?? '').matchAll(
    new RegExp(`\\b${member}\\s*->\\s*adjust\\s*\\(([^;]*)\\)\\s*;`, 'g'))].map(match => match[1]!.trim()));
  return arms.length > 0 && arms.every(argument => /^attotime::zero(?:\s*,\s*[^,]+)?$/.test(argument));
}

/**
 * The memory regions a typed device-add constructor points the device's region
 * finders at: the graph's `constructorRegions` (the 315-5195 mapper maps ROM
 * from `m_cpuregion`, the region of the processor it is constructed with).
 */
function deviceConstructorRegions(
  props: Record<string, unknown>,
): Pick<GeneratedDevice, 'memoryRegions'> {
  const entries = (Array.isArray(props.constructorRegions) ? props.constructorRegions : [])
    .map(entry => String(entry).split('='))
    .filter((entry): entry is [string, string] => entry.length === 2 && Boolean(entry[0] && entry[1]));
  return entries.length ? { memoryRegions: Object.fromEntries(entries) } : {};
}

function lowerFrameEvents(
  callbacks: GeneratedCallback[],
  devices: GeneratedDevice[],
  handlers: GeneratedHandler[],
  vtotal: number,
  vbstart: number,
  vbend: number,
): GeneratedExecutionPlan['frameEvents'] {
  const events: GeneratedExecutionPlan['frameEvents'] = [];
  for (const callback of callbacks) {
    if (
      callback.signal === 'configure_scanline' &&
      callback.scanlineStart !== undefined &&
      callback.scanlineIncrement !== undefined &&
      callback.scanlineIncrement > 0
    ) {
      const target = callback.targetClass && callback.targetMethod
        ? handlers.find(handler =>
            handler.ownerClass === callback.targetClass &&
            handler.method === callback.targetMethod)
        : undefined;
      const sparseLines = callback.scanlines ??
        (target?.program ? generatedScanlineTriggers(target.program.operations) : undefined);
      for (
        let line = callback.scanlineStart;
        line < vtotal;
        line += callback.scanlineIncrement
      ) {
        if (sparseLines && !sparseLines.includes(line)) continue;
        events.push({
          callbackId: callback.id,
          ownerTag: callback.ownerTag,
          signal: callback.signal,
          line,
          // TIMER_DEVICE_CALLBACK_MEMBER receives the configured scanline as
          // its param. Callback effects carry one numeric value, so state is
          // the source parameter rather than a boolean for this signal.
          state: line,
          ...(callback.source ? { source: callback.source } : {}),
        });
      }
      continue;
    }
    if (callback.signal === 'screen_vblank' || callback.signal === 'set_vblank_int') {
      events.push({
        callbackId: callback.id,
        ownerTag: callback.ownerTag,
        signal: callback.signal,
        // VBLANK begins at vbstart; a screen whose visible area runs to the
        // last line (the Spectrum's, 312 of 312) begins it at line 0.
        line: vbstart % Math.max(1, vtotal),
        state: 1,
        ...(callback.source ? { source: callback.source } : {}),
      });
      // MAME screen_vblank delegates see both edges; the falling edge lands
      // at vblank end (handlers like galaga's starfield config run on !state).
      if (
        callback.signal === 'screen_vblank' &&
        !(callback.operation === 'set_inputline' && callback.delivery)
      ) {
        events.push({
          callbackId: callback.id,
          ownerTag: callback.ownerTag,
          signal: callback.signal,
          line: vbend,
          state: 0,
          ...(callback.source ? { source: callback.source } : {}),
        });
      }
      continue;
    }
    if (callback.signal === 'configure_periodic' && !(callback.periodHz && callback.periodAttoseconds)) {
      throw new Error(`${callback.source?.file ?? 'unknown'}: periodic TIMER "${callback.ownerTag}" has a period that did not evaluate: ${callback.periodExpr ?? ''}`);
    }
    if (callback.signal === 'configure_periodic' && callback.periodHz && callback.periodAttoseconds) {
      // timer_device, TIMER_TYPE_PERIODIC: `adjust(start delay, param, period)`
      // at reset. Its callback takes the timer's param, which is zero.
      events.push({
        callbackId: callback.id,
        ownerTag: callback.ownerTag,
        signal: callback.signal,
        line: 0,
        state: 0,
        frequency: callback.periodHz,
        periodAttoseconds: callback.periodAttoseconds,
        firstAttoseconds: callback.startDelayAttoseconds ?? '0',
        ...(callback.source ? { source: callback.source } : {}),
      });
      continue;
    }
    if (callback.signal !== 'set_periodic_int' || !callback.periodHz) continue;
    // device_execute_interface's m_timedint_timer: armed at reset for one
    // period and every period after, from the machine's own time. It keeps no
    // line of the raster, whatever its rate: Ghosts'n Goblins' 240 Hz against
    // a 59.637 Hz screen slips 0.6% of a frame every frame, and each expiry
    // ends MAME's round (the frame runner's periodic timers).
    events.push({
      callbackId: callback.id,
      ownerTag: callback.ownerTag,
      signal: callback.signal,
      line: 0,
      state: 1,
      frequency: callback.periodHz,
      ...(callback.periodAttoseconds ? { periodAttoseconds: callback.periodAttoseconds } : {}),
      ...(callback.source ? { source: callback.source } : {}),
    });
  }
  for (const callback of callbacks.filter(candidate =>
    candidate.signal === 'timer' && (
      candidate.scanlines?.length ||
      (candidate.scanlineStart !== undefined &&
        candidate.scanlineIncrement !== undefined &&
        candidate.scanlineIncrement > 0)
    ))) {
    const lines = callback.scanlines ?? (() => {
      const result: number[] = [];
      for (
        let line = callback.scanlineStart!;
        line < vtotal;
        line += callback.scanlineIncrement!
      ) result.push(line);
      return result;
    })();
    for (const line of lines) {
      events.push({
        callbackId: callback.id,
        ownerTag: callback.ownerTag,
        signal: callback.signal,
        line,
        // TIMER_CALLBACK_MEMBER receives the scheduled timer parameter. For
        // source scanline timers that parameter is the line just emitted.
        state: line,
        ...(callback.source ? { source: callback.source } : {}),
      });
    }
  }
  return events.sort((a, b) => a.line - b.line || a.callbackId.localeCompare(b.callbackId));
}

/**
 * Prove that a scanline callback has no work outside a finite set of literal
 * lines. Every non-declaration top-level operation must be an if whose
 * condition constrains the scanline alias on all OR branches. If the proof is
 * incomplete we return undefined and retain the source timer's full cadence.
 */
export function generatedScanlineTriggers(
  operations: GeneratedHandlerOperation[],
): number[] | undefined {
  const alias = operations.find(operation =>
    operation.op === 'declare' &&
    operation.value?.kind === 'identifier' &&
    ['param', 'scanline'].includes(operation.value.name));
  const name = alias?.op === 'declare' ? alias.name : 'scanline';
  const triggers = new Set<number>();
  for (const operation of operations) {
    if (operation.op === 'declare') continue;
    if (operation.op !== 'if') return undefined;
    const values = scanlineConditionValues(operation.condition, name);
    if (!values?.size) return undefined;
    values.forEach(value => triggers.add(value));
  }
  return triggers.size ? [...triggers].sort((left, right) => left - right) : undefined;
}

function scanlineConditionValues(
  expression: GeneratedExpression,
  name: string,
): Set<number> | undefined {
  if (expression.kind !== 'binary') return undefined;
  if (expression.operator === '==') {
    if (expression.left.kind === 'identifier' && expression.left.name === name &&
        expression.right.kind === 'number') return new Set([expression.right.value]);
    if (expression.right.kind === 'identifier' && expression.right.name === name &&
        expression.left.kind === 'number') return new Set([expression.left.value]);
    return undefined;
  }
  const left = scanlineConditionValues(expression.left, name);
  const right = scanlineConditionValues(expression.right, name);
  if (expression.operator === '&&') {
    if (!left) return right;
    if (!right) return left;
    const intersection = new Set([...left].filter(value => right.has(value)));
    return intersection.size ? intersection : undefined;
  }
  if (expression.operator === '||' && left && right) {
    return new Set([...left, ...right]);
  }
  return undefined;
}

export function generatedBoardSource(machine: BoardIr): string {
  const runtimeImport = '../../../../runtime/core';
  const irImport = '../../../../runtime/ir';
  const compiled = generatedBoardHandlersSource(machine, true);
  // Behaviour, so it is emitted as source here rather than into board.json,
  // and attached after decoding rather than being part of the decoded shape.
  const attachment = compiled.handlers.length
    ? `
// Direct JavaScript for handlers whose IR shape shows nested hot loops. The
// interpreter remains the semantic reference; these are checked against it by
// src/gen/emit-handler-codegen.spec.ts.
defined.compiledHandlers = ${compiled.source} as Record<string, GeneratedCompiledHandler>;
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ${JSON.stringify(compiled.links)};
`
    : '';
  const compiledImport = compiled.handlers.length
    ? `import type { GeneratedCompiledHandler } from '${irImport}/board.js';\n`
    : '';
  return `// GENERATED executable machine composition from ${machine.driverFile}; do not edit.
import { decodeBoardIr } from '${irImport}/decode.js';
import type { BoardConfig, BoardSinks, InputPorts, Regions } from '${runtimeImport}/types.js';
${compiledImport}import { createGeneratedBoard } from '${runtimeImport}/generated-board.js';
import boardData from './board.json' with { type: 'json' };

// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, '${machine.game}');
${attachment}export default {
  machine: defined,
  createBoard: (
    config: BoardConfig,
    regions: Regions,
    inputs: InputPorts,
    sinks: BoardSinks,
  ) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
`;
}

function handlerKey(
  edge: KnowledgeGraph['edges'][number],
  handler: KnowledgeGraph['nodes'][number] | undefined,
): string {
  if (!handler) return edge.to.replace(/^handler:/, '');
  const owner = edge.props?.deviceTag ?? handler.props.ownerClass;
  return `${owner}.${handler.props.method}`;
}

export function emitGeneratedMachine(
  graph: KnowledgeGraph,
  game: string,
  family: string,
  outDir: string,
  board: BoardConfig,
  compiledVideo?: { plan: GeneratedVideoPlan; handlers: GeneratedHandler[] },
  extraHandlers: GeneratedHandler[] = [],
): BoardIr {
  const machine = lowerGeneratedMachine(
    graph,
    game,
    family,
    board,
    compiledVideo,
    extraHandlers,
  );
  const generatedDir = join(outDir, 'generated');
  rmSync(generatedDir, { recursive: true, force: true });
  mkdirSync(generatedDir, { recursive: true });
  // Validate before emitting: a board that cannot be wired must fail while the
  // compiler still knows which MAME line to blame.
  const diagnostics = validateBoardIr(machine);
  if (diagnostics.length) throw new BoardIrError(game, diagnostics);
  writeFileSync(join(generatedDir, 'board.ts'), generatedBoardSource(machine));
  writeFileSync(join(generatedDir, 'board.json'), JSON.stringify(machine, null, 2));
  writeFileSync(
    join(generatedDir, 'provenance.json'),
    JSON.stringify(collectProvenance(machine), null, 2),
  );
  return machine;
}

function collectProvenance(machine: BoardIr): {
  generatedFrom: string;
  entries: { path: string; file: string; line: number; column?: number }[];
} {
  const entries: { path: string; file: string; line: number; column?: number }[] = [];
  const visit = (value: unknown, path: string): void => {
    if (!value || typeof value !== 'object') return;
    if (
      'file' in value &&
      'line' in value &&
      typeof value.file === 'string' &&
      typeof value.line === 'number'
    ) {
      entries.push({
        path,
        file: value.file,
        line: value.line,
        ...(('column' in value && typeof value.column === 'number')
          ? { column: value.column }
          : {}),
      });
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item, index) => visit(item, `${path}/${index}`));
      return;
    }
    for (const [key, item] of Object.entries(value)) visit(item, `${path}/${key}`);
  };
  visit(machine, '');
  return { generatedFrom: machine.driverFile, entries };
}
