// Direct JavaScript for expensive driver handlers.
//
// `src/mame/device-codegen.ts` already emits static JavaScript for device
// methods whose IR shape shows nested hot loops, because walking one closure
// per operation is not affordable at pixel scale. A driver's own renderer has
// exactly that shape and none of that treatment: MAME's 1942 draws sprites per
// scanline, so its board evaluates ~5,400 sprite entries a frame through the
// generic interpreter.
//
// This derives the same emitter's neutral scope from BoardIr, so board handlers
// and device methods share one definition of what a lowered operation means as
// JavaScript. Selection stays a property of the IR — nested loop depth, plus
// how the board wires a handler (a CPU-range dispatch runs per bus access, a
// tile-info callback per tile) — and never of a game or driver name.

import {
  assignsIdentifier,
  calledIdentifiers,
  codegenWrappedParameters,
  generatedDeviceMethodsSource,
  type CodegenScope,
} from './device-codegen.ts';
import type {
  BoardIr,
  GeneratedHandler,
  GeneratedHandlerOperation,
} from '../ir/board.ts';
import { compiledLambdaKey, DEFAULT_CONSTANTS, programLambdas } from '../ir/execute.ts';

/**
 * The names a board binds into handler state.
 *
 * This mirrors what `generated-board.ts` actually materialises, because an
 * identifier the emitter cannot resolve must fall back to the interpreter
 * rather than compile to a reference to nothing. A share becomes `m_<tag>`
 * plus any declared aliases; a device finder keeps its source member spelling.
 */
/**
 * Each `host.child` finder pair the device tree gives, as the interpreter
 * builds them (execute.ts deviceChildFinders): `m_audio.m_audio_SINH`.
 */
function boardChildFinders(machine: BoardIr): string[] {
  const devices = machine.devices ?? [];
  const hosts = new Map(devices.flatMap(device => device.member ? [[device.tag, device.member] as const] : []));
  return devices.flatMap(device => {
    const host = device.hostTag === undefined ? undefined : hosts.get(device.hostTag);
    return host && device.member ? [`${host}.${device.member}`] : [];
  });
}

function boardMemberNames(machine: BoardIr): Map<string, string> {
  const names = new Map<string, string>();
  // Share-bound members are byte-addressed memory, and MAME drivers do pointer
  // arithmetic on them (`m_digdug_objram + 0x380`). The emitter decides
  // between an address and a sum from the declared type, so leaving it blank
  // turned every such sprite base into NaN and drew nothing at all.
  const memory = 'uint8_t *';
  for (const cpu of machine.execution.cpus) {
    for (const range of [...(cpu.ranges ?? []), ...(cpu.io?.ranges ?? [])]) {
      if (range.share) names.set(`m_${range.share}`, memory);
      // An indexed share (`share(m_videoram[0])`) is one element of a
      // shared_ptr_array, whose finder member the board binds as the array
      // of those buffers (bindGeneratedShareState). Unknown here, Taito SJ's
      // draw_layers -- three tilemaps a frame -- stayed interpreted.
      const indexed = range.share ? /^(.+)\[\d+\]$/.exec(range.share) : null;
      if (indexed) names.set(`m_${indexed[1]}`, '');
    }
  }
  // A driver-init delegate member is state the video runtime binds, which a
  // handler asks `isnull()` of: Galaxian's screen update tests
  // m_draw_bullet_ptr before drawing bullets, and unknown it declined.
  for (const member of Object.keys(machine.video?.delegates ?? {})) names.set(member, '');
  for (const binding of machine.execution.shareBindings ?? []) {
    names.set(binding.member, memory);
    names.set(`m_${binding.share}`, memory);
  }
  for (const device of machine.devices ?? []) {
    if (!device.member) continue;
    names.set(device.member, '');
    // An element of a finder array (`m_ay8910[0]`) is reached through the
    // array, which the board fills with those devices (placeFinderElement).
    // Unknown here, Frogger's and Scramble's AY-8910 port handlers, about
    // five hundred writes a frame, stayed interpreted.
    const indexed = /^(m_\w+)\[\d+\]/.exec(device.member);
    if (indexed && !names.has(indexed[1]!)) names.set(indexed[1]!, '');
  }
  for (const bank of machine.execution.banks ?? []) {
    if (bank.member) names.set(bank.member, '');
  }
  // An optional share finder with nothing mapped is still a member the
  // handlers name: Juno First runs Tutankham's screen update, which asks
  // `m_scroll.found()` (false there) before it reads the share.
  for (const member of machine.execution.unmappedShareFinders ?? []) {
    names.set(member, memory);
  }
  // So is an optional device finder this machine builds nothing for: null,
  // which the source tests before using it. The Master System II has no card
  // or expansion slot, and unknown here, the read_bus every opcode fetch goes
  // through stayed interpreted.
  for (const member of machine.execution.absentDeviceFinders ?? []) {
    if (!names.has(member)) names.set(member, '');
  }
  for (const input of machine.execution.inputMembers ?? []) {
    names.set(input.member, '');
  }
  // A region_ptr finder is a byte array the board binds from the ROM set, and
  // MAME indexes it directly (`return m_region_boot[offset];`).
  for (const member of Object.keys(machine.execution.regionBindings ?? {})) {
    names.set(member, memory);
  }
  // An optional_memory_region is its region object, or null where the ROM
  // set has none (execution.regionObjects): CPS1's stars, which only some
  // sets carry, kept its screen update interpreted on Street Fighter II.
  for (const member of Object.keys(machine.execution.regionObjects ?? {})) {
    names.set(member, '');
  }
  // And the ones the video plan binds into the same state before any handler
  // runs: System 1's `m_spriterom` and `m_lookup_prom` kept its whole
  // renderer interpreted at 5 fps.
  for (const member of Object.keys(machine.video?.regionBindings ?? {})) {
    names.set(member, memory);
  }
  // A memory_view the board composes. `m_boot_view.disable()` resolves through
  // the board's own call table, which emitted code consults first.
  for (const cpu of machine.execution.cpus) {
    for (const range of cpu.ranges ?? []) {
      if (range.viewTag) names.set(range.viewTag, '');
    }
  }
  // A bitmap the driver allocates or registers is a host object the board
  // materialises before video_start (videoExecution.bitmapMembers). Unknown
  // here, every renderer that composes through one -- Exidy's background and
  // motion-object bitmaps -- stayed interpreted at a quarter of full speed.
  for (const bitmap of machine.videoExecution?.bitmapMembers ?? []) {
    names.set(bitmap.member, '');
  }
  // A file-scope constant table the handlers name (BoardIr.staticTables) is
  // installed into the same state under its own name: vicdual's
  // pens_from_color_prom, read per pixel by its colour screen update.
  for (const name of Object.keys(machine.staticTables ?? {})) {
    names.set(name, '');
  }
  // Video-plan initial state (CPS-B configuration, scroll registers, size
  // constants) is written into the board's members before any handler runs,
  // so emitted code may read it exactly as the interpreter does.
  for (const member of Object.keys(machine.video?.initialState ?? {})) {
    names.set(member, '');
  }
  return names;
}

/**
 * Driver state that is neither a share nor a device: plain C++ members the
 * board materialises the first time a handler writes one. They are only
 * discoverable from the handlers themselves, which is also exactly how the
 * interpreter treats them.
 */
function assignedMemberNames(handlers: readonly GeneratedHandler[]): Set<string> {
  const names = new Set<string>();
  const claimRoot = (expression: { kind: string } | undefined): void => {
    let target = expression as
      | { kind: string; name?: string; object?: { kind: string } }
      | undefined;
    while (target && (target.kind === 'index' || target.kind === 'member')) {
      target = target.object as typeof target;
    }
    if (target?.kind === 'identifier' && target.name?.startsWith('m_')) {
      names.add(target.name);
    }
  };
  const visitOperations = (operations: readonly GeneratedHandlerOperation[]): void => {
    for (const operation of operations) {
      if (operation.op === 'assign') {
        claimRoot(operation.target);
      }
      // A memset/memcpy target is written just as surely as an assignment
      // target: MAME lifecycle methods initialise member arrays this way
      // (`memset(m_empty_tile, 0x0f, ...)`), and the interpreter materialises
      // the member when that runs.
      if (operation.op === 'call' &&
        operation.expression.callee.kind === 'identifier' &&
        (operation.expression.callee.name === 'memset' ||
          operation.expression.callee.name === 'memcpy')) {
        claimRoot(operation.expression.args[0]);
      }
      for (const value of Object.values(operation)) {
        if (Array.isArray(value) && value.length && typeof value[0] === 'object') {
          const entries = value as { op?: string; body?: GeneratedHandlerOperation[] }[];
          if (entries[0]?.op) visitOperations(entries as GeneratedHandlerOperation[]);
          else for (const entry of entries) if (entry.body) visitOperations(entry.body);
        }
      }
    }
  };
  for (const handler of handlers) visitOperations(handler.program?.operations ?? []);
  return names;
}

/**
 * The emitter's scope for one driver class.
 *
 * Handlers are keyed by method name because that is how the source calls them
 * and how the interpreter resolves them; the declaring class disambiguates only
 * when two classes share a method, in which case the same-class handler wins.
 */
/**
 * Members a handler writes through an index without the board having bound
 * them to memory.
 *
 * The interpreter materialises such an array the first time a handler indexes
 * into it — `uint8_t m_draw_order[32][4]` exists only because taitosj writes
 * to it. Emitted code has no such moment: it writes straight into `undefined`.
 * A handler that needs that materialisation stays interpreted.
 */
function writesUnboundMemory(
  handler: GeneratedHandler,
  bound: ReadonlySet<string>,
): boolean {
  let found = false;
  const visitOperations = (operations: readonly GeneratedHandlerOperation[]): void => {
    for (const operation of operations) {
      // A store *through* an unbound pointer member (`*m_scanline_latch = ...`).
      // Emitted code writes it as `member.source[member.offset] = ...`, which a
      // member the board never materialised cannot satisfy -- qix's
      // display_enable_changed threw on the CRTC's first line.
      //
      // An indexed store into an unbound member is NOT this case any more:
      // `runtime.writableMember` allocates it by name on first write, exactly
      // as the interpreter does.
      if (operation.op === 'assign' && operation.target.kind === 'unary' &&
          operation.target.operator === '*') {
        let base = operation.target.operand;
        while (base.kind === 'index' || base.kind === 'member') base = base.object;
        if (base.kind === 'identifier' && base.name.startsWith('m_') && !bound.has(base.name)) {
          found = true;
        }
      }
      for (const value of Object.values(operation)) {
        if (Array.isArray(value) && value.length && typeof value[0] === 'object') {
          const entries = value as { op?: string; body?: GeneratedHandlerOperation[] }[];
          if (entries[0]?.op) visitOperations(entries as GeneratedHandlerOperation[]);
          else for (const entry of entries) if (entry.body) visitOperations(entry.body);
        }
      }
    }
  };
  visitOperations(handler.program?.operations ?? []);
  return found;
}


/**
 * Every driver member a handler names, so selection can require that the board
 * actually binds them.
 *
 * Scalar driver state (`m_star_rng_origin`, `m_stars_enabled`) has no binding:
 * the board materialises it as handlers touch it, and its lifecycle lives in
 * the interpreter. Share memory and device finders, by contrast, are bound
 * before any handler runs and mean the same thing to emitted code.
 */
function referencedMembers(handler: GeneratedHandler): Set<string> {
  const names = new Set<string>();
  const visit = (node: unknown): void => {
    if (!node || typeof node !== 'object') return;
    const expression = node as { kind?: string; name?: string };
    if (expression.kind === 'identifier' && expression.name?.startsWith('m_')) {
      names.add(expression.name);
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(visit);
      else visit(value);
    }
  };
  visit(handler.program?.operations ?? []);
  return names;
}

/**
 * Handlers that are hot by wiring rather than by shape: a method a CPU address
 * range dispatches runs on every bus access to that range, a tilemap's
 * tile-info or scan callback runs per tile, and the screen-update method runs
 * every frame. Their bodies are often small and loop-free, so shape selection
 * never picks them, yet their call counts dominate interpreter time.
 */
function wiredHotMethods(machine: BoardIr, ownerClass: string): string[] {
  const names = new Set<string>();
  const claim = (key: string | undefined): void => {
    if (!key) return;
    const dot = key.indexOf('.');
    if (dot < 0 || key.slice(0, dot) !== ownerClass) return;
    names.add(key.slice(dot + 1));
  };
  for (const cpu of machine.execution.cpus) {
    for (const range of [
      ...(cpu.ranges ?? []),
      ...(cpu.opcode?.ranges ?? []),
      ...(cpu.io?.ranges ?? []),
    ]) {
      claim(range.read);
      claim(range.write);
    }
  }
  for (const map of machine.maps ?? []) {
    for (const range of map.ranges) {
      claim(range.read);
      claim(range.write);
    }
  }
  for (const tilemap of machine.video?.tilemaps ?? []) {
    claim(tilemap.tileInfo);
    claim(tilemap.mapper);
  }
  claim(machine.execution.screenUpdate?.handler);
  // A handler the board wires to a hardware callback is an entry point just
  // like a map range, and often a far hotter one: the Game Boy's divider
  // timer reaches `gb_timer_callback` once per machine cycle, 17,556 times a
  // frame, and without this it was never even a candidate for codegen.
  for (const connection of machine.connections ?? []) {
    if (connection.effect.kind === 'handler') claim(connection.effect.handler);
  }
  // A driver timer's callback is an entry point too: Donkey Kong's
  // scanline_callback fires on every line, 264 times a frame.
  for (const timer of machine.execution.genericTimers ?? []) claim(timer.handler);
  // So is a port's PORT_CUSTOM_MEMBER, read with its port: the Neo Geo's
  // get_audio_result on every AUDIO_COIN read the 68000 makes.
  for (const custom of machine.execution.customs ?? []) claim(custom.handler);
  // And a driver-init delegate's fixed target (video.delegates), for the
  // callers left interpreted: they reach it through the member.
  for (const target of Object.values(machine.video?.delegates ?? {})) claim(target ?? undefined);
  for (const callback of machine.callbacks ?? []) {
    if (callback.targetClass && callback.targetMethod) {
      claim(`${callback.targetClass}.${callback.targetMethod}`);
    }
  }
  // A handler the driver installs at run time is an entry point as well:
  // `install_readwrite_handler(0x000000, 0x7dffff, read8m_delegate(*this,
  // FUNC(snes_console_state::snes20_lo_r)), ...)` in the SNES machine_start
  // is every cartridge access the 65C816 makes, and left out it ran on the
  // interpreter -- a third of a frame.
  for (const handler of machine.handlers ?? []) {
    for (const name of delegatedMethods(handler.program?.operations)) {
      const separator = name.lastIndexOf('::');
      if (separator > 0) claim(`${name.slice(0, separator)}.${name.slice(separator + 2)}`);
    }
  }
  // A method whose address the driver keeps in a member, called through it:
  // `m_map_color = &cosmic_state::panic_map_color` lowers to the method's
  // name, and `(this->*m_map_color)(x, y)` in Panic's screen update is every
  // pixel, ten million calls a run on the interpreter.
  const owners = new Map<string, string[]>();
  for (const handler of machine.handlers ?? []) {
    (owners.get(handler.method) ?? owners.set(handler.method, []).get(handler.method)!).push(handler.ownerClass);
  }
  for (const handler of machine.handlers ?? []) {
    for (const name of memberPointerTargets(handler.program?.operations)) {
      for (const owner of owners.get(name) ?? []) claim(`${owner}.${name}`);
    }
  }
  return [...names];
}

/** The method names a program stores into a member: `m_x = &cls::method`, which the board lowers to `m_x = "method"`. */
function memberPointerTargets(operations: unknown): string[] {
  const names: string[] = [];
  const visit = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) {
      for (const item of value) visit(item);
      return;
    }
    const node = value as {
      op?: string;
      target?: { kind?: string; name?: string };
      value?: { kind?: string; value?: unknown; operator?: string; operand?: { kind?: string; name?: string } };
    };
    if (node.op === 'assign' && node.target?.kind === 'identifier' && node.target.name?.startsWith('m_')) {
      if (node.value?.kind === 'string' && typeof node.value.value === 'string') names.push(node.value.value);
      // Or still spelled as the address: `&cosmic_state::panic_map_color`.
      const operand = node.value?.kind === 'unary' && node.value.operator === '&' ? node.value.operand : undefined;
      if (operand?.kind === 'identifier' && operand.name?.includes('::')) names.push(operand.name.slice(operand.name.lastIndexOf('::') + 2));
    }
    for (const child of Object.values(value)) visit(child);
  };
  visit(operations);
  return names;
}

/**
 * The `cls::method` names a program installs into an address space,
 * `install_read_handler(..., read8m_delegate(*this, FUNC(cls::method)))`.
 * Only those: a FUNC handed elsewhere (a machine configuration's
 * `PALETTE(config, ..., FUNC(spectrum_state::spectrum_palette))`) is an init
 * callback run once, and emitting the Spectrum's that way lost the
 * file-scope pen table the interpreter resolves.
 */
function delegatedMethods(operations: unknown): string[] {
  const names: string[] = [];
  const collect = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) {
      for (const item of value) collect(item);
      return;
    }
    const node = value as { kind?: string; callee?: { kind?: string; name?: string }; args?: { kind?: string; name?: string }[] };
    if (node.kind === 'call' && node.callee?.kind === 'identifier' && node.callee.name === 'FUNC' &&
      node.args?.[0]?.kind === 'identifier' && node.args[0].name) {
      names.push(node.args[0].name);
    }
    for (const child of Object.values(value)) collect(child);
  };
  const visit = (value: unknown): void => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) {
      for (const item of value) visit(item);
      return;
    }
    const node = value as { kind?: string; callee?: { kind?: string; name?: string; property?: string }; args?: unknown[] };
    const callee = node.kind === 'call'
      ? node.callee?.kind === 'member' ? node.callee.property : node.callee?.kind === 'identifier' ? node.callee.name : undefined
      : undefined;
    if (callee && /^install_\w+$/.test(callee)) {
      collect(node.args);
      return;
    }
    for (const child of Object.values(value)) visit(child);
  };
  visit(operations);
  return names;
}

/**
 * A method that stores through a pointer parameter (`*counter = ...` — the
 * MAME out-parameter idiom) only works compiled when its caller hands it a
 * real generated pointer. The board dispatch unwraps interpreted callers'
 * l-values to plain numbers, so such a method must stay on the interpreter,
 * whose l-value semantics make the write land. In-closure emitted callers are
 * unaffected: their address-of arguments are real pointers.
 */
function writesThroughPointerParameter(handler: GeneratedHandler): boolean {
  const pointerNames = new Set(
    (handler.parameters ?? '')
      .split(',')
      .filter(parameter => parameter.includes('*'))
      .map(parameter => /(\w+)\s*$/.exec(parameter.trim())?.[1])
      .filter((name): name is string => Boolean(name)),
  );
  if (!pointerNames.size) return false;
  let found = false;
  const targetsPointer = (target: { kind: string } | undefined): boolean => {
    let node = target as
      | { kind: string; name?: string; operator?: string;
          object?: { kind: string }; operand?: { kind: string } }
      | undefined;
    if (node?.kind === 'unary' && node.operator === '*') node = node.operand as typeof node;
    while (node && (node.kind === 'index' || node.kind === 'member')) {
      node = node.object as typeof node;
    }
    return node?.kind === 'identifier' && pointerNames.has(node.name ?? '');
  };
  const visitOperations = (operations: readonly GeneratedHandlerOperation[]): void => {
    for (const operation of operations) {
      if (operation.op === 'assign' && targetsPointer(operation.target)) found = true;
      for (const value of Object.values(operation)) {
        if (Array.isArray(value) && value.length && typeof value[0] === 'object') {
          const entries = value as { op?: string; body?: GeneratedHandlerOperation[] }[];
          if (entries[0]?.op) visitOperations(entries as GeneratedHandlerOperation[]);
          else for (const entry of entries) if (entry.body) visitOperations(entry.body);
        }
      }
    }
  };
  visitOperations(handler.program?.operations ?? []);
  return found;
}

/**
 * A 64-bit literal promotes its expression past what a JavaScript number holds.
 * The interpreter evaluates those exactly; emitted arithmetic is plain
 * `number`, so a handler carrying one stays interpreted.
 */
function containsWideLiteral(handler: GeneratedHandler): boolean {
  return JSON.stringify(handler.program?.operations ?? []).includes('"wide":');
}

/**
 * A call through a driver-init delegate whose target the game fixes
 * (`video.delegates`) is a call to that target. Galaxian's common_init sets
 * `m_extend_tile_info_ptr` to frogger_extend_tile_info, which writes its tile
 * code back through `uint16_t *code`: called through the delegate member it
 * reached the interpreter on every tile, while called by name from an emitted
 * caller it compiles in the same closure and takes real pointers.
 */
function callingDelegateTargets(
  program: NonNullable<GeneratedHandler['program']>,
  machine: BoardIr,
  ownerClass: string,
): NonNullable<GeneratedHandler['program']> {
  const targets = new Map<string, string>();
  for (const [member, target] of Object.entries(machine.video?.delegates ?? {})) {
    if (!target) continue;
    const dot = target.lastIndexOf('.');
    if (target.slice(0, dot) === ownerClass) targets.set(member, target.slice(dot + 1));
  }
  if (!targets.size) return program;
  let changed = false;
  const rewrite = (value: unknown): unknown => {
    if (!value || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(rewrite);
    const node = value as { kind?: string; callee?: { kind?: string; name?: string } };
    const copy: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) copy[key] = rewrite(child);
    if (node.kind === 'call' && node.callee?.kind === 'identifier' && targets.has(node.callee.name ?? '')) {
      changed = true;
      copy.callee = { ...node.callee, name: targets.get(node.callee.name!) };
    }
    return copy;
  };
  const operations = rewrite(program.operations) as typeof program.operations;
  return changed ? { ...program, operations } : program;
}

export function boardCodegenScope(machine: BoardIr, ownerClass: string): CodegenScope {
  const handlers = (machine.handlers ?? []).filter(handler =>
    handler.program && handler.program.diagnostics.length === 0 &&
    !containsWideLiteral(handler));
  const byMethod = new Map<string, GeneratedHandler>();
  for (const handler of handlers) {
    if (handler.ownerClass === ownerClass || !byMethod.has(handler.method)) {
      byMethod.set(handler.method, handler);
    }
  }
  const bound = boardMemberNames(machine);
  // A composed card's handlers run in the card's own scope, where the bus it
  // plugs into has set members no handler of its own assigns (the IEC bus
  // writes `m_bus` into a 1541). They resolve at run time exactly as the
  // interpreter resolves them, like a finder.
  const cardMembers = (machine.devices ?? [])
    .filter(device => device.classHierarchy?.includes(ownerClass))
    .flatMap(device => device.cardMembers ?? [])
    .filter(name => !bound.has(name));
  // A memory bank the board installs (`m_bank_ram[Bank]->base()`) and a space
  // accessor (`m_program.read_byte(...)`) are host objects the board's calls
  // answer, as a finder is. Unknown here, the 128K's RAM and opcode-fetch
  // handlers -- every memory access it makes -- stayed interpreted.
  const hostMembers = [
    ...(machine.execution.banks ?? []).map(bank => bank.member.replace(/\[\d+\]$/, '')),
    ...(machine.execution.spaceAccessors ?? []).map(accessor => accessor.member),
  ].filter(name => !bound.has(name) && !cardMembers.includes(name));
  // A member the driver class declares is in the board's state from the
  // start (stateMembers), whether or not a lowered handler ever writes it.
  // Donkey Kong Jr.'s `m_hardware_type` is set in a machine_start no handler
  // carries, and leaving it out kept its per-line screen update and scanline
  // timer interpreted.
  const declaredMembers = (machine.stateMembers ?? [])
    .filter(member => !member.delegate)
    .map(member => member.name)
    .filter(name => !bound.has(name));
  const members = [
    ...bound,
    ...[...new Set([...assignedMemberNames(handlers), ...declaredMembers, ...cardMembers, ...hostMembers])]
      .map(name => [name, ''] as const),
  ];
  const lambdas = handlerLambdaMethods([...byMethod.values()].filter(handler => handler.ownerClass === ownerClass));
  return {
    hotMethods: [...wiredHotMethods(machine, ownerClass), ...lambdas.map(lambda => lambda.name)],
    // Only the interpreter's shared line/IRQ constants live at scope level.
    // A handler's own constants stay on its method entry: template expansions
    // (`videoram_w<Which>` as videoram_w_0/videoram_w_1) give the same name a
    // different value per method, and merging them here handed every handler
    // the last one's value.
    constants: { ...DEFAULT_CONSTANTS },
    // Widths come from the driver state class's own declaration, so an
    // emitted store narrows exactly where the C++ one does -- `m_divcount`
    // wraps at sixteen bits inline, with no runtime trap on the state object
    // to intercept it. A member the board binds to memory keeps no width: the
    // board decides that member's shape.
    members: members.map(([name, valueType]) => {
      const declared = valueType
        ? undefined
        : machine.stateMembers?.find(candidate => candidate.name === name);
      return {
        name,
        valueType,
        ...(declared && !declared.arrayLength
          ? { bits: declared.bits, ...(declared.signed ? { signed: true } : {}) }
          : {}),
      };
    }),
    callbacks: [],
    timers: [],
    boardScope: true,
    concreteDeviceMembers: (machine.devices ?? []).flatMap(device => device.member ? [device.member] : []),
    childFinders: boardChildFinders(machine),
    methods: [...[...byMethod.values()].map((handler): CodegenScope['methods'][number] => {
      // The interpreter derives Which from the expanded method name's _N
      // suffix, overriding whatever the handler's constant table says; the
      // emitted method must resolve the same value.
      const suffix = /_(\d+)$/.exec(handler.method);
      return {
        name: handler.method,
        parameters: handler.parameters ?? '',
        program: callingDelegateTargets(handler.program!, machine, ownerClass),
        source: handler.source ?? { file: machine.driverFile, line: 0 },
        constants: {
          ...handler.constants,
          ...(suffix ? { Which: Number(suffix[1]) } : {}),
        },
      };
    }), ...lambdas],
  };
}

/**
 * Each self-contained lambda a driver handler writes, as a method of its own
 * (compiledLambdaKey names it): no init-captures, and no write to its own
 * parameters, which a `u8 &data` tap would make through a reference the
 * emitted ABI cannot carry. A lambda that reads the enclosing handler's
 * locals fails supportsMethod on the unknown name and stays interpreted.
 */
function handlerLambdaMethods(handlers: readonly GeneratedHandler[]): CodegenScope['methods'] {
  return handlers.flatMap(handler => programLambdas(handler.program?.operations ?? []).flatMap((lambda, index) => {
    if (lambda.captures?.length) return [];
    const names = lambda.parameters.map((name, position) => name || `__unnamed${position}`);
    if (names.some(name => assignsIdentifier(lambda.body, name))) return [];
    const key = compiledLambdaKey(handler.ownerClass, handler.method, index);
    return [{
      name: key.slice(key.indexOf('.') + 1),
      parameters: names.map(name => `auto ${name}`).join(', '),
      program: { operations: lambda.body as GeneratedHandlerOperation[], diagnostics: [] },
      source: handler.source ?? { file: '', line: 0 },
      constants: { ...handler.constants },
    }];
  }));
}

/**
 * Emitted compiled handlers for a board, keyed by "OwnerClass.method".
 *
 * Returns an empty map when no handler qualifies, which leaves every handler on
 * the interpreter exactly as before.
 */
export function generatedBoardHandlersSource(
  machine: BoardIr,
  typescript = false,
): { source: string; handlers: string[]; links: string[] } {
  // Driver classes only. A board's handler list also carries device methods
  // (`starfield_05xx_device.get_next_lfsr_state`), and those already reach the
  // emitter through their own device package, whose scope knows their members,
  // links and timers. Compiling them again against a board's scope would emit
  // the same method against the wrong environment.
  //
  // A device the board composes itself is the exception: a sound board such as
  // Midway's SSIO or Cheap Squeak has no package, the board hosts its children
  // and runs its handlers (its class hierarchy is on the board's device entry),
  // so this is the only place they compile. Left out, Spy Hunter's sound
  // boards ran four thousand interpreted handler calls a frame.
  const composed = new Set((machine.devices ?? []).flatMap(device => device.classHierarchy ?? []));
  const ownerClasses = [...new Set(
    (machine.handlers ?? [])
      .filter(handler =>
        handler.program &&
        handler.program.diagnostics.length === 0 &&
        !containsWideLiteral(handler) &&
        (!handler.ownerClass.endsWith('_device') || composed.has(handler.ownerClass)))
      .map(handler => handler.ownerClass),
  )];
  // A delegate member whose target writes back through a reference parameter
  // (`u32 &seg, u32 &addr`): the interpreter passes those arguments as lvalues
  // from the target's parameter list (execute.ts, machine.callbacks), and an
  // emitted call would pass values and drop the writes. Wardner's DSP finds
  // host RAM this way through toaplan_dsp_device::dsp_addrsel_w.
  const referenceDelegates = new Set((machine.callbacks ?? []).flatMap(callback => {
    if (!callback.delegate || !callback.member || !callback.targetMethod) return [];
    const target = (machine.handlers ?? []).find(candidate =>
      candidate.ownerClass === callback.targetClass && candidate.method === callback.targetMethod);
    const writesBack = (target?.parameters ?? '').split(',')
      .some(parameter => /&/.test(parameter) && !/&&/.test(parameter) && !/\bconst\b/.test(parameter));
    return writesBack ? [callback.member] : [];
  }));
  const parts: string[] = [];
  const emitted: string[] = [];
  const links = new Set<string>();
  for (const ownerClass of ownerClasses) {
    const scope = boardCodegenScope(machine, ownerClass);
    const own = new Set([
      ...(machine.handlers ?? [])
        .filter(handler => handler.ownerClass === ownerClass)
        .map(handler => handler.method),
      ...scope.methods.filter(method => /__lambda\d+$/.test(method.name)).map(method => method.name),
    ]);
    const source = generatedDeviceMethodsSource(scope, typescript);
    // Only this class's own handlers are exported. A dependency pulled in from
    // another class is compiled into the same closure, but its board key
    // belongs to its declaring class.
    const bound = new Set(boardMemberNames(machine).keys());
    const byMethod = new Map(
      (machine.handlers ?? []).map(candidate => [candidate.method, candidate]),
    );
    // A method the board must not dispatch compiled — it reads a palette this
    // scope cannot supply — taints every emitted method that reaches it
    // through a direct in-closure call, because those calls bypass the
    // interpreter fallback.
    //
    // Writing a driver *array* the board has not bound is no longer one of
    // those: `runtime.writableMember` materialises it by name on first write,
    // exactly as the interpreter does. While it was, the Game Boy's divider
    // timer stayed interpreted — and it runs once per machine cycle, 35,000
    // interpreted handler executions a frame between two methods. Storing
    // through an unbound pointer member is still excluded.
    const closureMethods = new Set(source.methods);
    const tainted = new Set(source.methods.filter(method => {
      const candidate = byMethod.get(method);
      return (candidate !== undefined && writesUnboundMemory(candidate, bound)) ||
        (candidate?.program !== undefined &&
          [...calledIdentifiers(candidate.program.operations)].some(name => referenceDelegates.has(name))) ||
        usesDevicePalette(scope, method);
    }));
    let spread = true;
    while (spread) {
      spread = false;
      for (const method of source.methods) {
        if (tainted.has(method)) continue;
        const target = scope.methods.find(candidate => candidate.name === method);
        if (!target) continue;
        for (const name of calledIdentifiers(target.program.operations)) {
          if (closureMethods.has(name) && tainted.has(name)) {
            tainted.add(method);
            spread = true;
            break;
          }
        }
      }
    }
    const exported = source.methods.filter(method =>
      own.has(method) &&
      !tainted.has(method) &&
      !usesWrappedParameters(scope, method) &&
      !(byMethod.get(method) && writesThroughPointerParameter(byMethod.get(method)!)));
    if (!exported.length) continue;
    parts.push(`  ...(() => {
    const methods = ${source.source};
    return {
${exported.map(method =>
      `      ${JSON.stringify(`${ownerClass}.${method}`)}: methods[${JSON.stringify(method)}]`)
      .join(',\n')},
    };
  })(),`);
    emitted.push(...exported.map(method => `${ownerClass}.${method}`));
    for (const name of source.links) links.add(name);
  }
  if (!parts.length) return { source: '{}', handlers: [], links: [] };
  return { source: `{\n${parts.join('\n')}\n}`, handlers: emitted, links: [...links].sort() };
}

/**
 * A bare `pen_color`/`set_pen_color` call is a device-side idiom: the emitter
 * turns it into an index of `runtime.palette`, which a board's palette is not.
 * A driver reaches its palette through `m_palette->...` instead, so a handler
 * spelling it the device way stays on the interpreter rather than reading a
 * table this scope cannot supply.
 */
function usesDevicePalette(scope: CodegenScope, method: string): boolean {
  const target = scope.methods.find(candidate => candidate.name === method);
  if (!target) return false;
  let found = false;
  const visitExpression = (expression: unknown): void => {
    if (!expression || typeof expression !== 'object') return;
    const node = expression as { kind?: string; callee?: { kind?: string; name?: string } };
    if (
      node.kind === 'call' &&
      node.callee?.kind === 'identifier' &&
      (node.callee.name === 'pen_color' || node.callee.name === 'set_pen_color')
    ) found = true;
    for (const value of Object.values(expression)) {
      if (Array.isArray(value)) value.forEach(visitExpression);
      else visitExpression(value);
    }
  };
  visitExpression(target.program.operations);
  return found;
}

/**
 * A source method that assigns through a C++ reference parameter is emitted
 * against a get/set wrapper ABI. The board calls its handlers with plain
 * values, so such a handler stays on the interpreter rather than being handed
 * arguments in a shape it does not expect.
 *
 * `bitmap_ind16 &bitmap` is not one of these: a renderer mutates what the
 * reference points at without ever reassigning the reference itself.
 */
function usesWrappedParameters(scope: CodegenScope, method: string): boolean {
  const target = scope.methods.find(candidate => candidate.name === method);
  return target ? codegenWrappedParameters(target).length > 0 : false;
}
