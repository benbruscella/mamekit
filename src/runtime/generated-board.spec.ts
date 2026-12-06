import assert from 'node:assert/strict';
import type { BoardIr } from '../ir/board.ts';
import { BOARD_IR_SCHEMA_VERSION } from '../ir/version.ts';
import { compileMameHandler } from '../mame/handler-ir.ts';
import { hzToAttoseconds } from './attotime.ts';
import {
  applyGeneratedCpuInputLine,
  pulseGeneratedCpuInputLine,
  bindGeneratedDriverState,
  bindGeneratedInputState,
  bindGeneratedRegionState,
  bindGeneratedShareState,
  createGeneratedBoard as createBoard,
  generatedCompositeCallbackBindings,
  generatedDeviceCallbackArguments,
  generatedCpuMemberBindings,
  generatedPromGateOpen,
  generatedSignalHandlerArguments,
  generatedStateSetters,
  presentationHold,
  timerArmedInRound,
  withEmptySlots,
} from './generated-board.ts';
import type { BoundEffect } from './generated-effects.ts';
import type { Cpu, CpuBus } from './generated-cpu.ts';
import {
  registerGeneratedDevice,
  createDevice,
  withGeneratedTimerExpiry,
  type Device,
} from './generated-device.ts';

// Processor stand-ins that drive the scheduler's bus hooks directly
// (BoardProcessorFixture): every real CPU is a compiled device.
const fixtureCpus = new Map<string, { create(bus: CpuBus): Cpu; suspendsMidInstruction?: boolean }>();
const registerGeneratedCpu = (fixture: { type: string; summary?: unknown; suspendsMidInstruction?: boolean; create(bus: CpuBus): Cpu }) => {
  fixtureCpus.set(fixture.type, fixture);
};
type BoardArgs = Parameters<typeof createBoard>;
const processors = {
  processor: (type: string, bus: CpuBus) => {
    const fixture = fixtureCpus.get(type);
    if (!fixture) return undefined;
    const cpu = fixture.create(bus);
    return fixture.suspendsMidInstruction ? Object.assign(cpu, { suspendsMidInstruction: () => true }) : cpu;
  },
};
const createGeneratedBoard = (machine: BoardArgs[0], config: BoardArgs[1], regions: BoardArgs[2], inputs: BoardArgs[3], sinks: BoardArgs[4]) =>
  createBoard(machine, config, regions, inputs, sinks, processors);

const state: Record<string, unknown> = {};
const first = new Uint8Array(0x100);
const second = new Uint8Array(0x100);

bindGeneratedShareState(state, 'spriteram[0]', first);
bindGeneratedShareState(state, 'spriteram[1]', second);
bindGeneratedShareState(state, 'spyhunt_alpha', first, ['m_spyhunt_alpharam']);

assert.equal(state['m_spriteram[0]'], first);
assert.equal(state['m_spriteram[1]'], second);
assert.deepEqual(state.m_spriteram, [first, second]);
assert.equal((first as Uint8Array & { bytes(): number }).bytes(), 0x100);
assert.equal(state.m_spyhunt_alpharam, first);

const wordState: Record<string, unknown> = {};
const wordBytes = Uint8Array.of(0x34, 0x12, 0xcd, 0xab);
bindGeneratedShareState(wordState, 'videoram[1]', wordBytes, ['m_videoram'], 16);
assert.deepEqual(
  [...(wordState.m_videoram as Uint16Array[])[1]!],
  [0x1234, 0xabcd],
  'indexed 16-bit share finders must expose words rather than their backing bytes',
);

const declaredArrayState: Record<string, unknown> = {};
generatedStateSetters(declaredArrayState, [{
  name: 'm_scrollx', bits: 32, signed: true, arrayLength: 2,
}, { name: 'm_raster_irq_position', bits: 32, signed: true }]);
assert.deepEqual(
  [...(declaredArrayState.m_scrollx as Int32Array)],
  [0, 0],
  'fixed driver arrays must exist zero-initialized before their first write',
);
assert.equal(declaredArrayState.m_raster_irq_position, 0);

const inputState: Record<string, unknown> = {};
bindGeneratedInputState(inputState, [{
  member: 'm_ports',
  tags: ['ssio:IP0', 'ssio:IP1'],
}], {
  read: tag => tag === 'ssio:IP0' ? 0xfe : 0xfb,
});
const inputFinders = inputState.m_ports as {
  read(): number;
  read_safe(fallback?: number): number;
}[];
assert.equal(inputFinders[0]!.read_safe(), 0xfe);
assert.equal(inputFinders[1]!.read(), 0xfb);

// read_safe on a port the machine doesn't declare answers its fallback, as
// MAME's optional_ioport does, not the input layer's idle 0xff.
const optionalState: Record<string, unknown> = {};
bindGeneratedInputState(optionalState, [{ member: 'm_debug_port', tags: ['DEBUG'] }], {
  has: tag => tag !== 'DEBUG',
  read: () => 0xff,
});
const optionalPort = optionalState.m_debug_port as { read_safe(fallback?: number): number };
assert.equal(optionalPort.read_safe(0), 0);
assert.equal(optionalPort.read_safe(0x5a), 0x5a);

let scopedCpuLine = '';
const scopedBindings = generatedCpuMemberBindings({
  calls: {
    'm_maincpu.set_input_line': () => { scopedCpuLine = 'maincpu'; },
    'm_ssio:cpu.set_input_line': () => { scopedCpuLine = 'ssio:cpu'; },
  },
}, 'ssio:cpu');
scopedBindings.calls?.['m_cpu.set_input_line']?.(0, 1);
assert.equal(scopedCpuLine, 'ssio:cpu');

const regionState: Record<string, unknown> = {};
const irqProm = Uint8Array.of(2, 6, 1, 5);
bindGeneratedRegionState(regionState, 'irqprom', irqProm);
assert.equal(regionState.m_irqprom, irqProm);
const heightProm = Uint8Array.of(0, 1, 2);
bindGeneratedRegionState(
  regionState,
  'spr_height_prom',
  heightProm,
  { m_sprite_height_prom: 'spr_height_prom' },
);
assert.equal(regionState.m_spr_height_prom, heightProm);
assert.equal(regionState.m_sprite_height_prom, heightProm);

let resets = 0;
let nmis = 0;
let irqs = 0;
let held = false;
const lines: string[] = [];
const lineCpu = {
  reset() { resets++; },
  step() { return 1; },
  run(cycles: number) { return cycles; },
  setIrqLine() { irqs++; },
  setInputLine(line: number, state: number) { lines.push(`${line}=${state}`); },
  nmi() { nmis++; },
  get() { return 0; },
  stateInt() { return 0; },
  set() {},
  invoke() { return 0; },
  hasMethod() { return false; },
};
applyGeneratedCpuInputLine(lineCpu, -2, 1, state => { held = state; });
assert.equal(resets, 0, 'asserting INPUT_LINE_RESET suspends; the core keeps its state while held');
assert.equal(nmis, 0, 'INPUT_LINE_RESET is not an NMI');
assert.equal(held, true);
applyGeneratedCpuInputLine(lineCpu, -2, 0, state => { held = state; }, 0xff, true);
assert.equal(resets, 1, 'releasing a held RESET resets the device, as MAME does');
assert.equal(held, false);
applyGeneratedCpuInputLine(lineCpu, -2, 0, state => { held = state; }, 0xff, false);
assert.equal(resets, 1, 'clearing a RESET that held nothing resets nothing');
applyGeneratedCpuInputLine(lineCpu, -3, 1, state => { held = state; });
assert.equal(held, true, 'INPUT_LINE_HALT must suspend the CPU');
applyGeneratedCpuInputLine(lineCpu, -3, 0, state => { held = state; });
assert.equal(held, false, 'clearing INPUT_LINE_HALT must resume the CPU');
// NMI is a level the core takes on its rising edge, as MAME's is: asserting
// it twice is one NMI, and only a clear lets the next assert through.
applyGeneratedCpuInputLine(lineCpu, -1, 1, state => { held = state; });
applyGeneratedCpuInputLine(lineCpu, -1, 1, state => { held = state; });
applyGeneratedCpuInputLine(lineCpu, -1, 0, state => { held = state; });
assert.deepEqual(lines, ['-1=1', '-1=1', '-1=0']);
assert.equal(nmis, 0);
applyGeneratedCpuInputLine(lineCpu, -1, 2, state => { held = state; });
assert.equal(nmis, 1, 'a HOLD_LINE NMI stays a pulse');
applyGeneratedCpuInputLine(lineCpu, 0, 2, state => { held = state; });
assert.equal(irqs, 1);
pulseGeneratedCpuInputLine(lineCpu, -1);
assert.equal(nmis, 2, 'device.execute().pulse_input_line must deliver an NMI pulse');

assert.deepEqual(
  generatedSignalHandlerArguments(
    'offs_t offset, uint8_t data, uint8_t mem_mask',
    4,
  ),
  { state: 4, data: 4, offset: 0, mem_mask: 0xff },
  'device write callbacks must receive MAME default offset and active mem_mask arguments',
);
assert.equal(
  generatedPromGateOpen(
    { member: 'm_irqprom', mask: 0x03 },
    5,
    { m_irqprom: Uint8Array.of(0, 4, 0, 0) },
  ),
  true,
);
assert.equal(
  generatedPromGateOpen(
    { member: 'm_irqprom', mask: 0x03 },
    6,
    { m_irqprom: Uint8Array.of(0, 4, 0, 0) },
  ),
  false,
);
assert.deepEqual(
  generatedSignalHandlerArguments(
    'offs_t offset, uint8_t data, uint8_t mem_mask',
    0x7f,
    undefined,
    [0x6900, 0x7f, 0xff],
  ),
  { state: 0x7f, data: 0x7f, offset: 0x6900, mem_mask: 0xff },
  'parallel callbacks must preserve offset while binding data to the emitted value',
);
assert.equal(
  generatedSignalHandlerArguments('uint8_t data', 0x7f, undefined, [0x6900, 0x7f]).data,
  0x7f,
  'single-data handlers must not reinterpret a parallel callback offset as data',
);
const callbackDevice = {};
assert.equal(
  generatedSignalHandlerArguments('device_t &device', 1, callbackDevice).device,
  callbackDevice,
);
assert.deepEqual(
  generatedDeviceCallbackArguments(['offs_t offset', 'uint8_t data'], 0x7f),
  [0, 0x7f],
  'device callbacks must supply offset zero before latch write data',
);
assert.deepEqual(
  generatedDeviceCallbackArguments(['offs_t offset'], 0x7f),
  [0],
  'device read callbacks must not reinterpret their signal value as an offset',
);
assert.deepEqual(
  generatedDeviceCallbackArguments(['uint8_t data'], 0x7f),
  [0x7f],
);
assert.deepEqual(
  generatedDeviceCallbackArguments(
    ['offs_t offset', 'uint8_t data', 'uint8_t mem_mask'],
    0x7f,
  ),
  [0, 0x7f, 0xff],
  'parallel callback adapters must retain an all-bits mask for AOT device methods',
);
// devcb_write8::operator()(offset, data, mem_mask) hands its offset and mask
// on: the MB88's port O writes a nibble with mask 0x0f or 0xf0, and the Namco
// 54xx's O_w chooses its discrete channel by it.
assert.deepEqual(
  generatedDeviceCallbackArguments(
    ['offs_t offset', 'uint8_t data', 'uint8_t mem_mask'],
    0x0d,
    [0, 0x0d, 0x0f],
  ),
  [0, 0x0d, 0x0f],
  'a devcb write passes its own mem_mask to a target that declares one',
);
assert.deepEqual(
  generatedDeviceCallbackArguments(['offs_t offset', 'uint8_t data'], 0x12, [3, 0x12, 0xff]),
  [3, 0x12],
  'and its offset',
);
assert.deepEqual(
  generatedDeviceCallbackArguments(['offs_t offset', 'uint8_t data', 'uint8_t mem_mask'], 0x0d, [0x0d]),
  [0, 0x0d, 0xff],
  'a one-value emission still gets an all-bits mask',
);

const driverState: Record<string, unknown> = {};
const driverCalls: Record<string, (...args: number[]) => number | void> = {};
bindGeneratedDriverState(driverState, driverCalls);
assert.equal(driverCalls.flip_screen!(), 0);

let compositeCallbackValue = -1;
const compositeMachine = {
  schemaVersion: BOARD_IR_SCHEMA_VERSION,
  game: 'composite-callback-fixture',
  family: 'fixture',
  driverFile: 'fixture.cpp',
  callbacks: [{
    id: 'callback:into-composite',
    ownerTag: 'pia',
    signal: 'writepa_handler',
    operation: 'set',
    targetTag: 'soundbd',
    targetClass: 'venture_sound_device',
    targetMethod: 'pb_w',
  }, {
    id: 'callback:out-of-composite',
    ownerTag: 'soundbd',
    signal: 'pa_callback',
    operation: 'set',
    targetTag: 'pia',
    targetClass: 'pia6821_device',
    targetMethod: 'portb_w',
  }, {
    id: 'callback:child-read',
    ownerTag: 'mcu:mcu',
    signal: 'portb_r',
    operation: 'set',
    targetClass: 'arkanoid_68705p5_device',
    targetMethod: 'mcu_pb_r',
  }, {
    id: 'callback:parent-read',
    ownerTag: 'mcu',
    signal: 'portb_r_cb',
    operation: 'set',
    targetClass: 'fixture_state',
    targetMethod: 'input_mux_r',
  }],
  devices: [{ id: 'device:parent', tag: 'mcu', type: 'MCU_INTERFACE' }, {
    id: 'device:child', tag: 'mcu:mcu', hostTag: 'mcu', type: 'M68705P5',
  }],
  connections: [],
  execution: {
    cpus: [],
    screen: { width: 1, height: 1, refresh: 60, vtotal: 1, vbstart: 1, rotate: 0 },
    frameEvents: [],
  },
} as BoardIr;
const compositeEffects = new Map<string, BoundEffect>([[
  'callback:out-of-composite',
  {
    run: value => { compositeCallbackValue = value; },
    transforms: [],
    reads: false,
  },
], [
  'callback:parent-read',
  {
    run: () => 0xa5,
    transforms: [],
    reads: false,
  },
]]);
const compositeBindings = generatedCompositeCallbackBindings(
  compositeMachine,
  'venture_sound_device',
  () => false,
  () => compositeEffects,
  {},
);
compositeBindings.calls?.m_pa_callback?.(0x5a);
assert.equal(
  compositeCallbackValue,
  0x5a,
  'source-compiled composite devcb members must emit their board callbacks',
);
const compositeReadBindings = generatedCompositeCallbackBindings(
  compositeMachine,
  'arkanoid_68705p5_device',
  tag => tag === 'mcu:mcu',
  () => compositeEffects,
  {},
);
assert.equal(
  compositeReadBindings.calls?.m_portb_r_cb?.(),
  0xa5,
  'nested composite read devcbs must return the parent board callback value',
);
driverCalls.flip_screen_set!(1);
assert.equal(driverCalls.flip_screen!(), 1);
assert.equal(driverCalls.flip_screen_x!(), 1);
assert.equal(driverCalls.flip_screen_y!(), 1);
driverCalls.flip_screen_x_set!(0);
assert.equal(driverCalls.flip_screen!(), 1);
driverCalls.flip_screen_y_set!(0);
assert.equal(driverCalls.flip_screen!(), 0);

let programRead = -1;
let opcodeRead = -1;
registerGeneratedCpu({
  type: 'OPCODE_BUS_FIXTURE',
  summary: { diagnostics: 0 },
  create(bus) {
    return {
      reset() {},
      step() { return 1; },
      run(cycles) {
        programRead = bus.read(0);
        opcodeRead = bus.readOpcode?.(0) ?? -1;
        return cycles;
      },
      setIrqLine() {},
      setInputLine() {},
      nmi() {},
      get() { return 0; },
      stateInt() { return 0; },
      set() {},
      invoke() { return 0; },
      hasMethod() { return false; },
    };
  },
});
const opcodeMachine: BoardIr = {
  schemaVersion: BOARD_IR_SCHEMA_VERSION,
  game: 'opcode-bus-fixture',
  family: 'fixture',
  driverFile: 'fixture.cpp',
  callbacks: [],
  connections: [],
  execution: {
    cpus: [{
      tag: 'maincpu',
      type: 'OPCODE_BUS_FIXTURE',
      clock: 60,
      region: 'maincpu',
      ranges: [{ start: 0, end: 0, kind: 'rom' }],
      opcode: {
        region: 'decrypted_opcodes',
        ranges: [{ start: 0, end: 0, kind: 'rom', share: 'decrypted_opcodes' }],
      },
    }],
    screen: {
      width: 1,
      height: 1,
      refresh: 60,
      vtotal: 1,
      vbstart: 1,
      rotate: 0,
    },
    frameEvents: [],
  },
  maps: [{
    id: 'map:base',
    className: 'fixture_state',
    name: 'overridden_base_map',
    ranges: [{
      id: 'range:base',
      start: 0,
      end: 0,
      raw: 'map(0, 0).w("removed", FUNC(device::write))',
      write: 'removed.write',
      props: {},
    }],
  }],
};
const opcodeBoard = createGeneratedBoard(
  opcodeMachine,
  {
    game: opcodeMachine.game,
    family: 'fixture',
    cpus: [],
    ranges: [],
    screen: { width: 1, height: 1, refresh: 60, vtotal: 1, vbstart: 1, rotate: 0 },
    clocks: { namco06: 0, wsg: 0 },
  },
  {
    maincpu: Uint8Array.of(0x11),
    decrypted_opcodes: Uint8Array.of(0x22),
  },
  { read: () => 0xff },
  { soundWrite: () => {} },
);
opcodeBoard.frame(new Uint32Array(1));
assert.equal(programRead, 0x11);
assert.equal(opcodeRead, 0x22, 'the generated board must preserve the AS_OPCODES bus');
assert.ok(opcodeBoard, 'handlers in archival maps overridden by the CPU plan must not block startup');

// A save that does not fit leaves the running machine as it was. The mismatch
// here, a region this machine lacks, is only found after the rest of the save
// has been written in, which once left the board half replaced by a save it
// had refused.
const earlierSave = opcodeBoard.save();
opcodeBoard.frame(new Uint32Array(1));
const runningSave = opcodeBoard.save();
assert.notEqual(runningSave.frame, earlierSave.frame);
assert.throws(
  () => opcodeBoard.load({ ...earlierSave, regions: { ...earlierSave.regions, missing: new Uint8Array(1) } }),
  /region missing: saved, but this machine has none/,
);
assert.deepEqual(opcodeBoard.save(), runningSave, 'a refused save must not change the running machine');
opcodeBoard.load(earlierSave);
assert.equal(opcodeBoard.save().frame, earlierSave.frame, 'a save that fits still loads');

registerGeneratedDevice({
  type: 'SCREEN_HOST_FIXTURE',
  constants: {},
  members: [
    { name: 'm_height', valueType: 'int', bits: 32, initial: 0 },
    { name: 'm_frame', valueType: 'int', bits: 32, initial: 0 },
    { name: 'm_seconds', valueType: 'double', initial: 0 },
  ],
  callbacks: [],
  methods: [{
    name: 'capture_screen',
    parameters: '',
    program: compileMameHandler(
      'm_height = screen().height(); m_frame = screen().frame_number(); m_seconds = machine().time().as_double();',
    ),
  }],
  start: 'capture_screen',
  summary: { diagnostics: 0 },
});
const screenHostMachine: BoardIr = {
  ...opcodeMachine,
  game: 'screen-host-fixture',
  devices: [{
    id: 'device:screen-host-fixture',
    tag: 'timing',
    type: 'SCREEN_HOST_FIXTURE',
    member: 'm_timing',
  }],
  execution: {
    ...opcodeMachine.execution,
    cpus: [{
      tag: 'maincpu',
      type: 'OPCODE_BUS_FIXTURE',
      clock: 60,
      region: 'maincpu',
      ranges: [{ start: 0, end: 0, kind: 'rom' }],
    }],
    screen: {
      ...opcodeMachine.execution.screen,
      height: 224,
      vtotal: 264,
    },
  },
};
const screenHostBoard = createGeneratedBoard(
  screenHostMachine,
  {
    game: screenHostMachine.game,
    family: 'fixture',
    cpus: [],
    ranges: [],
    screen: { width: 1, height: 224, refresh: 60, vtotal: 264, vbstart: 240, rotate: 0 },
    clocks: { namco06: 0, wsg: 0 },
  },
  { maincpu: Uint8Array.of(0) },
  { read: () => 0xff },
  { soundWrite: () => {} },
);
const timingDevice = (screenHostBoard as unknown as {
  devices: Map<string, Device>;
}).devices.get('timing')!;
assert.equal(timingDevice.get('m_height'), 264, 'screen().height() must expose total scanlines');
assert.equal(timingDevice.get('m_frame'), 0);
screenHostBoard.frame(new Uint32Array(screenHostBoard.fbWidth * screenHostBoard.fbHeight));
timingDevice.invoke('capture_screen');
assert.equal(timingDevice.get('m_frame'), 1, 'screen().frame_number() must follow board frames');
const finder = (screenHostBoard as unknown as { state: Record<string, { capture_screen(): void }> }).state.m_timing;
assert.equal(typeof finder.capture_screen, 'function', 'source device finders must survive copying into a local pointer');
finder.capture_screen();
assert.equal(timingDevice.get('m_frame'), 1);
screenHostBoard.frame(new Uint32Array(screenHostBoard.fbWidth * screenHostBoard.fbHeight));
finder.capture_screen();
assert.ok(timingDevice.get('m_seconds') > 0, 'source as_double() must observe advancing machine time');
const clockHost = screenHostBoard as unknown as {
  cpuCycles: Map<string, number>;
};
const bankedCycles = clockHost.cpuCycles.get('maincpu') ?? 0;
clockHost.cpuCycles.set('maincpu', bankedCycles + 10);
finder.capture_screen();
const busWriteTime = timingDevice.get('m_seconds');
clockHost.cpuCycles.set('maincpu', bankedCycles + 8);
finder.capture_screen();
// A plain device reads the scheduler, which stands at a timer's own expiry
// even when the lump that carried the clock past it already exposed a later
// bus-write time: scanline interrupts re-arm from that expiry (Space
// Invaders drifted a cycle when every device was clamped instead). Only an
// image transport -- a device carrying a cassette -- is given a reading that
// never rewinds, because it differences two readings to move its tape.
assert.ok(timingDevice.get('m_seconds') < busWriteTime,
  'a plain device observes the scheduler at the expiry, not a clamped later reading');
clockHost.cpuCycles.set('maincpu', bankedCycles + 11);
finder.capture_screen();
assert.ok(timingDevice.get('m_seconds') > busWriteTime);
const beforeReset = timingDevice.get('m_seconds');
screenHostBoard.reset();
finder.capture_screen();
// MAME's soft reset resets the devices and keeps emulated time: a device
// timer that re-arms itself from its own expiry (the MC6845's line timer)
// still measures the same clock as the beam afterwards.
assert.equal(timingDevice.get('m_seconds'), beforeReset, 'reset keeps the scheduler clock');

let clockedPeripheral: Device | undefined;
const instructionObservations: number[][] = [];
registerGeneratedCpu({
  type: 'CLOCK_OBSERVER_FIXTURE', summary: { diagnostics: 0 },
  create(bus) {
    return {
      reset() {}, step() { return 1; },
      run(cycles) {
        const samples: number[] = [];
        for (let elapsed = 0; elapsed < cycles; elapsed++) {
          bus.timing?.(elapsed, cycles);
          samples.push(clockedPeripheral?.get('m_counter') ?? 0);
        }
        bus.timing?.(cycles, cycles);
        instructionObservations.push(samples);
        return cycles;
      },
      setIrqLine() {}, setInputLine() {}, nmi() {}, get() { return 0; },
      stateInt() { return 0; }, set() {}, invoke() { return 0; }, hasMethod() { return false; },
    };
  },
});
registerGeneratedDevice({
  type: 'CLOCKED_COUNTER_FIXTURE', constants: {}, callbacks: [],
  members: ['m_counter', 'm_icount'].map(name => ({ name, valueType: 'int', bits: 32, initial: 0 })),
  methods: [{ name: 'execute_run', parameters: '',
    program: compileMameHandler('m_counter += m_icount; m_icount = 0;') }],
  summary: { diagnostics: 0 },
});
// Under a perfect quantum MAME's round is one cycle, so an executing
// peripheral with no host advances between the CPU's instructions (the C64's
// VIC-II and CIAs).
const clockedMachine: BoardIr = {
  ...screenHostMachine, game: 'clocked-counter-fixture',
  devices: [{ id: 'clocked-counter', tag: 'counter', type: 'CLOCKED_COUNTER_FIXTURE', clock: 6000 }],
  execution: { ...screenHostMachine.execution,
    perfectQuantum: true,
    cpus: [{ ...screenHostMachine.execution.cpus[0]!, type: 'CLOCK_OBSERVER_FIXTURE', clock: 6000 }],
    screen: { ...screenHostMachine.execution.screen, vtotal: 1, height: 1 } },
};
const clockedBoard = createGeneratedBoard(clockedMachine,
  { game: clockedMachine.game, family: 'fixture', cpus: [], ranges: [],
    screen: { width: 1, height: 1, refresh: 60, vtotal: 1, vbstart: 1, rotate: 0 }, clocks: { namco06: 0, wsg: 0 } },
  { maincpu: Uint8Array.of(0) }, { read: () => 0xff }, { soundWrite() {} });
clockedPeripheral = (clockedBoard as unknown as { devices: Map<string, Device> }).devices.get('counter');
clockedBoard.frame(new Uint32Array(1));
clockedBoard.frame(new Uint32Array(1));
assert.ok(instructionObservations.some(samples => new Set(samples).size > 1),
  'clocked peripheral counters must advance between CPU instructions within one scanline');

// At the CPU's own clock it stays level with it: MAME counts both in the same
// whole attoseconds a cycle. Counted at the untruncated rate, the C64's VIC-II
// slipped a cycle against the 6510 after four million.
{
  const clock = 96_000_013;
  // A line of 1,000 cycles, short by a little, as the C64's 63 are.
  const refresh = clock * (1 + 4.5e-7) / 4000;
  const levelMachine: BoardIr = {
    ...clockedMachine, game: 'level-counter-fixture',
    devices: [{ id: 'level-counter', tag: 'counter', type: 'CLOCKED_COUNTER_FIXTURE', clock }],
    execution: { ...clockedMachine.execution,
      executeDevices: [{ tag: 'counter' }],
      cpus: [{ ...clockedMachine.execution.cpus[0]!, clock }],
      screen: { ...clockedMachine.execution.screen, refresh, vtotal: 4, height: 4, vbstart: 4 } },
  };
  const levelBoard = createGeneratedBoard(levelMachine,
    { game: levelMachine.game, family: 'fixture', cpus: [], ranges: [],
      screen: { width: 1, height: 4, refresh, vtotal: 4, vbstart: 4, rotate: 0 }, clocks: { namco06: 0, wsg: 0 } },
    { maincpu: Uint8Array.of(0) }, { read: () => 0xff }, { soundWrite() {} });
  const levelInternals = levelBoard as unknown as { devices: Map<string, Device>; cpuCycles: Map<string, number>; frameRunner: { onRound?: () => void } };
  const levelCounter = levelInternals.devices.get('counter')!;
  const behind = new Set<number>();
  const tag = levelMachine.execution.cpus[0]!.tag;
  const round = levelInternals.frameRunner.onRound;
  levelInternals.frameRunner.onRound = () => {
    behind.add(levelInternals.cpuCycles.get(tag)! - levelCounter.get('m_counter'));
    round?.call(levelInternals.frameRunner);
  };
  for (let frame = 0; frame < 60; frame++) {
    levelBoard.frame(new Uint32Array(4));
  }
  assert.deepEqual([...behind], [0], 'an executing device of the CPU clock keeps its count');
  clockedPeripheral = (clockedBoard as unknown as { devices: Map<string, Device> }).devices.get('counter');
}

// #308 (14.4): under a perfect quantum an executing device is timed off the
// machine's time, not the processor's cycles. One of another clock counts
// MAME's cycles of its own: whole attosecond periods, truncated, of the time
// the processor's whole cycles came to. The C64's 1541 runs its 6502 so.
{
  const cpuClock = 96_000_013;
  const deviceClock = 32_000_011;
  const refresh = cpuClock * (1 + 4.5e-7) / 4000;
  const offMachine: BoardIr = {
    ...clockedMachine, game: 'machine-time-counter-fixture',
    devices: [{ id: 'machine-time-counter', tag: 'counter', type: 'CLOCKED_COUNTER_FIXTURE', clock: deviceClock }],
    execution: { ...clockedMachine.execution,
      executeDevices: [{ tag: 'counter' }],
      cpus: [{ ...clockedMachine.execution.cpus[0]!, clock: cpuClock }],
      screen: { ...clockedMachine.execution.screen, refresh, vtotal: 4, height: 4, vbstart: 4 } },
  };
  const board = createGeneratedBoard(offMachine,
    { game: offMachine.game, family: 'fixture', cpus: [], ranges: [],
      screen: { width: 1, height: 4, refresh, vtotal: 4, vbstart: 4, rotate: 0 }, clocks: { namco06: 0, wsg: 0 } },
    { maincpu: Uint8Array.of(0) }, { read: () => 0xff }, { soundWrite() {} });
  const internals = board as unknown as { devices: Map<string, Device>; cpuCycles: Map<string, number>; frameRunner: { onRound?: () => void } };
  const counter = internals.devices.get('counter')!;
  const cpuPeriod = BigInt(hzToAttoseconds(cpuClock));
  const devicePeriod = BigInt(hzToAttoseconds(deviceClock));
  const tag = offMachine.execution.cpus[0]!.tag;
  const off = new Set<number>();
  const round = internals.frameRunner.onRound;
  internals.frameRunner.onRound = () => {
    const expected = BigInt(internals.cpuCycles.get(tag)!) * cpuPeriod / devicePeriod;
    off.add(Number(BigInt(counter.get('m_counter')) - expected));
    round?.call(internals.frameRunner);
  };
  for (let frame = 0; frame < 60; frame++) board.frame(new Uint32Array(4));
  assert.deepEqual([...off], [0], 'an executing device of another clock counts its own cycles of the machine\'s time');
  clockedPeripheral = (clockedBoard as unknown as { devices: Map<string, Device> }).devices.get('counter');
}

// hpos() counts MAME's screen pixels, which a picture drawn back down by a
// renderScale has several of in each of its columns.
{
  const columns = (scale: number): { hpos: number; column: number } => {
    const scaledMachine: BoardIr = {
      ...clockedMachine, game: `hpos-scale-${scale}-fixture`,
      video: { ...clockedMachine.video, renderScale: { x: scale, y: 1 } } as BoardIr['video'],
      execution: { ...clockedMachine.execution,
        screen: { ...clockedMachine.execution.screen, htotal: 384, vtotal: 4, height: 4, vbstart: 4 } },
    };
    const board = createGeneratedBoard(scaledMachine,
      { game: scaledMachine.game, family: 'fixture', cpus: [], ranges: [],
        screen: { width: 1, height: 4, refresh: 60, vtotal: 4, vbstart: 4, rotate: 0 }, clocks: { namco06: 0, wsg: 0 } },
      { maincpu: Uint8Array.of(0) }, { read: () => 0xff }, { soundWrite() {} }) as unknown as {
        currentLine: number; currentLineFraction: number; beamHpos(): number; beamColumn(): number;
      };
    board.currentLine = 1;
    board.currentLineFraction = 0.5;
    return { hpos: board.beamHpos(), column: board.beamColumn() };
  };
  assert.deepEqual(columns(1), { hpos: 192, column: 192 });
  assert.deepEqual(columns(3), { hpos: 576, column: 192 });
  // The fixture's device is the one the specs below ask about.
  clockedPeripheral = (clockedBoard as unknown as { devices: Map<string, Device> }).devices.get('counter');
}

// Otherwise it runs in MAME's round, after the CPU: inside the CPU's slice it
// stands where the last round left it, and the round brings it level.
{
  instructionObservations.length = 0;
  const roundMachine: BoardIr = {
    ...clockedMachine, game: 'round-counter-fixture',
    execution: { ...clockedMachine.execution, perfectQuantum: undefined },
  };
  const roundBoard = createGeneratedBoard(roundMachine,
    { game: roundMachine.game, family: 'fixture', cpus: [], ranges: [],
      screen: { width: 1, height: 1, refresh: 60, vtotal: 1, vbstart: 1, rotate: 0 }, clocks: { namco06: 0, wsg: 0 } },
    { maincpu: Uint8Array.of(0) }, { read: () => 0xff }, { soundWrite() {} });
  clockedPeripheral = (roundBoard as unknown as { devices: Map<string, Device> }).devices.get('counter');
  roundBoard.frame(new Uint32Array(1));
  roundBoard.frame(new Uint32Array(1));
  assert.ok(instructionObservations.length > 1 &&
    instructionObservations.every(samples => new Set(samples).size === 1),
  'a peripheral the round runs stands still inside the CPU slice');
  assert.equal(clockedPeripheral?.get('m_counter'), 200, 'and the rounds give it every cycle of two frames');
  clockedPeripheral = (clockedBoard as unknown as { devices: Map<string, Device> }).devices.get('counter');
}

// scheduler().synchronize() outside a slice (a device timer's callback) runs
// what is due by its own time, not work a processor ahead in the round posted
// for later: that is a timer still to come. Wonder Boy's SN76489 READY timer
// synchronized through its input merger and ran the main Z80's PIO NMI,
// posted 143 us further on, before the sound Z80 had caught up to it.
{
  const internals = screenHostBoard as unknown as {
    scheduledWork: { at: number; run: () => void }[];
    synchronize(run: () => void): void;
  };
  screenHostBoard.frame(new Uint32Array(320 * 264));
  const ran: string[] = [];
  internals.scheduledWork.push({ at: 10, run: () => ran.push('later') });
  withGeneratedTimerExpiry(1, () => internals.synchronize(() => ran.push('now')));
  assert.deepEqual(ran, ['now'], 'work posted for later waits for its time');
  assert.equal(internals.scheduledWork.length, 1);
  internals.scheduledWork.length = 0;
}

// devcb's set_inputline is set_input_line, which synchronizes (#292, #311
// 11.1): written from inside a processor's slice, the line changes once the
// round has run up to the write, not in place. Ghosts'n Goblins' 6809 releases
// its sound Z80's RESET through an LS259 output; applied in place, the Z80,
// run after it in the round, started from the round's base, 18 us early.
{
  const internals = screenHostBoard as unknown as {
    runningCpu?: string;
    schedulerRunning: boolean;
    synchronize(run: () => void): void;
    effectBindings(sinks: unknown, registry: unknown): {
      cpuLine(tag: string, line: string, delivery: string, input?: string): ((state: number) => void) | undefined;
    };
    registry: unknown;
  };
  const synchronized: (() => void)[] = [];
  const ownSynchronize = internals.synchronize;
  internals.synchronize = run => { synchronized.push(run); };
  const bindings = internals.effectBindings({ soundWrite() {} }, internals.registry);
  const level = bindings.cpuLine('maincpu', 'irq', 'level')!;
  const valuedClear = bindings.cpuLine('maincpu', 'irq', 'clear')!;
  try {
    internals.runningCpu = 'maincpu';
    internals.schedulerRunning = true;
    level(1);
    assert.equal(synchronized.length, 1, 'inside a slice the line waits for the round to reach the write');
    // Valued data that comes to nothing leaves the line alone and synchronizes
    // nothing (Pole Position's LS259 Q0, set_inputline(maincpu, 0, CLEAR_LINE).invert()).
    valuedClear(0);
    assert.equal(synchronized.length, 1, 'a valued set_inputline whose data is zero does nothing');
    valuedClear(1);
    assert.equal(synchronized.length, 2);
    // A device timer's callback is not the running processor: MAME runs it
    // between slices, where the line takes effect at once.
    withGeneratedTimerExpiry(1, () => level(0));
    assert.equal(synchronized.length, 2, 'from a timer callback the line changes in place');
    // Outside the scheduler (a reset, a save-state load) there is no round to wait for.
    internals.runningCpu = undefined;
    level(0);
    assert.equal(synchronized.length, 2, 'outside a slice the line changes in place');
  } finally {
    internals.runningCpu = undefined;
    internals.synchronize = ownSynchronize;
  }
}

// #297 (12.2): a timer armed inside a round aborts the running slice only as
// the new head of the timer list. Gauntlet's 68010 writes its sound latch,
// which synchronizes; its 6502, running up to there, strobes the TMS5220,
// whose READY timer is armed 25 us on: behind the latch's work, so MAME's
// 6502 runs on and reads the latch flag clear once more.
{
  const base = 1;
  const latch = [{ at: base + 10e-6 }];
  // Behind pending work: the bound is lowered, the slice runs on.
  assert.deepEqual(timerArmedInRound(25e-6, 25e-6, Infinity, 1 / 60, latch, base), { budget: 25e-6 - 1e-9, aborts: false });
  // Ahead of it, or with nothing pending, it is the head: the slice ends.
  assert.deepEqual(timerArmedInRound(5e-6, 5e-6, Infinity, 1 / 60, latch, base), { budget: 5e-6 - 1e-9, aborts: true });
  assert.equal(timerArmedInRound(25e-6, 25e-6, Infinity, 1 / 60, [], base)?.aborts, true);
  // Work measured from the round's base, the timer from where the devices stand.
  assert.equal(timerArmedInRound(5e-6, 12e-6, Infinity, 1 / 60, latch, base)?.aborts, false);
  // Past the round's bound, or past the frame, it changes nothing.
  assert.equal(timerArmedInRound(25e-6, 25e-6, 20e-6, 1 / 60, [], base), undefined);
  assert.equal(timerArmedInRound(0.02, 0.02, Infinity, 1 / 60, [], base), undefined);
}

// #297 (12.2): timers due at the round's base fire through the presentation
// hold. Device time otherwise stops short of the frame's snapshot and the rest
// waits for it; held like that, a TMS5220 READY timer due 25 us on fired 0.9 ms
// late, and the sound 6502 saw the chip busy where MAME's is ready.
// (Binary fractions of a second, so the arithmetic is exact.)
assert.deepEqual(presentationHold(2 ** -15 * 3, 2 ** -15, false), { seconds: 2 ** -15, held: 2 ** -14 });
assert.deepEqual(presentationHold(2 ** -15 * 3, 2 ** -15, true), { seconds: 2 ** -15 * 3, held: 0 }, 'a due timer fires through the hold');
assert.deepEqual(presentationHold(2 ** -16, 2 ** -15, false), { seconds: 2 ** -16, held: 0 }, 'short of the snapshot nothing is held');
assert.deepEqual(presentationHold(2 ** -16, -(2 ** -20), false), { seconds: 0, held: 2 ** -16 }, 'past the snapshot all of it waits');

// A processor's hold is MAME's suspend mask: RESET and HALT are separate
// reasons, so clearing one leaves the other. Double Dragon's bankswitch_w
// clears the sub CPU's HALT while its RESET is still asserted; as one flag,
// that let the HD63701 run, and its shared RAM stopped answering the main CPU.
{
  const internals = screenHostBoard as unknown as {
    cpuHeld: Map<string, number>;
    holdCpu(tag: string, reason: number, held: boolean): void;
    cpuInReset(tag: string): boolean;
  };
  const RESET = 0x2;
  const HALT = 0x1;
  internals.holdCpu('maincpu', RESET, true);
  internals.holdCpu('maincpu', HALT, true);
  internals.holdCpu('maincpu', HALT, false);
  assert.equal(internals.cpuInReset('maincpu'), true, 'a HALT clear leaves RESET held');
  assert.equal(internals.cpuHeld.get('maincpu'), RESET);
  internals.holdCpu('maincpu', RESET, false);
  assert.equal(internals.cpuHeld.get('maincpu'), 0, 'and with both clear it runs');
}

// A clocked peripheral's fractional cycles are part of a save state. They are
// delivered after every instruction, so they run in a plain array, written into
// the saved record (`hostedCarry`) when a save is taken and read back from it
// when one is restored: a save loaded and saved again is the same save.
{
  const carryMachine: BoardIr = {
    ...clockedMachine, game: 'clocked-carry-fixture',
    devices: [{ ...clockedMachine.devices![0]!, clock: 4000 }],
  };
  const carryBoard = createGeneratedBoard(carryMachine,
    { game: carryMachine.game, family: 'fixture', cpus: [], ranges: [],
      screen: { width: 1, height: 1, refresh: 60, vtotal: 1, vbstart: 1, rotate: 0 }, clocks: { namco06: 0, wsg: 0 } },
    { maincpu: Uint8Array.of(0) }, { read: () => 0xff }, { soundWrite() {} });
  const fb = new Uint32Array(1);
  carryBoard.frame(fb);
  const saved = carryBoard.save();
  const carry = (state: typeof saved) =>
    [...((state.roots as { hostState: { hostedCarry: Map<string, number> } }).hostState.hostedCarry)];
  assert.ok(carry(saved).every(([, value]) => value > 0 && value < 1), 'the fixture leaves a fractional carry');
  carryBoard.frame(fb);
  carryBoard.frame(fb);
  assert.notDeepEqual(carry(carryBoard.save()), carry(saved), 'the carry moved on');
  carryBoard.load(saved);
  assert.deepEqual(carry(carryBoard.save()), carry(saved));
}

// A hosted processor's program and data spaces are its own address maps, as
// the MB88's are: device_start binds `m_cache`/`m_data` to them, the program
// map's internal `rom()` is the device's own region, and the data map is RAM.
registerGeneratedDevice({
  type: 'HOSTED_MEMORY_FIXTURE', constants: { AS_PROGRAM: 0, AS_DATA: 1 }, callbacks: [],
  members: ['m_cache', 'm_data'].map(name => ({ name, valueType: 'memory_access<1, 0, 0, ENDIANNESS_BIG>::specific' })),
  spaces: [
    { index: 0, name: 'program', addressBits: 1, dataBits: 8, map: 'program_map' },
    { index: 1, name: 'data', addressBits: 2, dataBits: 8, ram: true },
  ],
  methods: [
    { name: 'program_map', parameters: 'address_map &map', program: compileMameHandler('map(0x0, 0x1).rom();') },
    { name: 'device_start', parameters: '', program: compileMameHandler(
      'm_cache = space(AS_PROGRAM); m_data = space(AS_DATA);') },
    { name: 'probe', parameters: '', program: compileMameHandler(
      'm_data.write_byte(3, 29); return m_cache.read_byte(1) * 16 + m_data.read_byte(3);') },
  ],
  start: 'device_start',
  summary: { diagnostics: 0 },
});
const hostedMemory = createDevice('HOSTED_MEMORY_FIXTURE', {
  tag: 'firmware-fixture', regions: { 'firmware-fixture': Uint8Array.of(2, 3) },
});
// The MB88 masks a nibble in its own RDMEM macro, not in the space: 3 * 16 + 29.
assert.equal(hostedMemory.call('probe'), 77, "the device's own spaces serve its firmware and RAM");

let cpuSignalRead = -1;
let cpuHandlerSignalRead = -1;
registerGeneratedCpu({
  type: 'CPU_SIGNAL_FIXTURE',
  summary: { diagnostics: 0 },
  create(bus) {
    return {
      reset() {},
      step() { return 1; },
      run(cycles) {
        cpuSignalRead = bus.signal?.('in_p1_cb', 0) ?? -1;
        cpuHandlerSignalRead = bus.signal?.('in_p3_cb', 0) ?? -1;
        return cycles;
      },
      setIrqLine() {},
      setInputLine() {},
      nmi() {},
      get() { return 0; },
      stateInt() { return 0; },
      set() {},
      invoke() { return 0; },
      hasMethod() { return false; },
    };
  },
});
const signalMachine: BoardIr = {
  ...opcodeMachine,
  game: 'cpu-signal-fixture',
  callbacks: [{
    id: 'cpu-input',
    ownerTag: 'mcu',
    signal: 'in_p1_cb',
    operation: 'set_ioport',
    targetTag: 'IN0',
    targetPort: 'IN0',
  }, {
    id: 'cpu-handler-input',
    ownerTag: 'mcu',
    signal: 'in_p3_cb',
    operation: 'set',
    targetClass: 'fixture_state',
    targetMethod: 'port3_r',
  }],
  connections: [{
    callbackId: 'cpu-input',
    effect: { kind: 'port-read', port: 'IN0' },
    transforms: [],
  }, {
    callbackId: 'cpu-handler-input',
    effect: { kind: 'handler', handler: 'fixture_state.port3_r' },
    transforms: [],
  }],
  handlers: [{
    id: 'handler:fixture_state.port3_r',
    ownerClass: 'fixture_state',
    method: 'port3_r',
    program: {
      operations: [{
        op: 'return',
        value: { kind: 'number', value: 0x5a },
      }],
      diagnostics: [],
    },
  }, {
    id: 'handler:fixture_state.custom_r',
    ownerClass: 'fixture_state',
    method: 'custom_r',
    program: {
      operations: [{
        op: 'return',
        value: { kind: 'number', value: 1 },
      }],
      diagnostics: [],
    },
  }],
  execution: {
    ...opcodeMachine.execution,
    cpus: [{
      tag: 'mcu',
      type: 'CPU_SIGNAL_FIXTURE',
      clock: 60,
      region: 'mcu',
      ranges: [{ start: 0, end: 0, kind: 'rom' }],
    }],
  },
};
const signalBoard = createGeneratedBoard(
  signalMachine,
  {
    game: signalMachine.game,
    family: 'fixture',
    cpus: [],
    ranges: [],
    customs: [{
      port: 'IN0', mask: 0x80, member: 'custom_r', handler: 'fixture_state.custom_r',
      activeLow: true,
    }],
    screen: { width: 1, height: 1, refresh: 60, vtotal: 1, vbstart: 1, rotate: 0 },
    clocks: { namco06: 0, wsg: 0 },
  },
  { mcu: Uint8Array.of(0) },
  { read: port => port === 'IN0' ? 0x25 : 0xff },
  { soundWrite: () => {} },
);
signalBoard.frame(new Uint32Array(1));
assert.equal(
  cpuSignalRead,
  0x25,
  'active-low custom input callbacks must be inverted like MAME digital fields',
);
assert.equal(
  cpuHandlerSignalRead,
  0x5a,
  'CPU input callbacks must return the generated handler value',
);

let slotBackedRan = false;
registerGeneratedCpu({
  type: 'SLOT_BACKED_FIXTURE',
  summary: { diagnostics: 0 },
  create() {
    return {
      reset() {},
      step() { return 1; },
      run(cycles) { slotBackedRan = true; return cycles; },
      setIrqLine() {},
      setInputLine() {},
      nmi() {},
      get() { return 0; },
      stateInt() { return 0; },
      set() {},
      invoke() { return 0; },
      hasMethod() { return false; },
    };
  },
});
const slotBackedMachine: BoardIr = {
  ...opcodeMachine,
  game: 'slot-backed-fixture',
  execution: {
    ...opcodeMachine.execution,
    cpus: [{
      tag: 'maincpu',
      type: 'SLOT_BACKED_FIXTURE',
      clock: 60,
      region: 'maincpu',
      ranges: [{ start: 0, end: 0xff, kind: 'ram' }],
    }],
  },
};
const slotBackedBoard = createGeneratedBoard(
  slotBackedMachine,
  {
    game: slotBackedMachine.game,
    family: 'fixture',
    cpus: [],
    ranges: [],
    screen: { width: 1, height: 1, refresh: 60, vtotal: 1, vbstart: 1, rotate: 0 },
    clocks: { namco06: 0, wsg: 0 },
  },
  {},
  { read: () => 0xff },
  { soundWrite: () => {} },
);
slotBackedBoard.frame(new Uint32Array(1));
assert.equal(slotBackedRan, true, 'slot-backed CPUs must not require a fake fixed ROM region');

// #155: a device that re-arms its own timer for "the next line" against the
// beam, as the NES 2C02 does, on a board whose rounds span several lines (no
// declared cadence: 3 lines at 60 Hz x 262). The device clock once ran a round
// ahead of the processors, a re-arm from a line boundary found its next line
// already behind the beam, and the device lost a whole frame each round: about
// three ticks a frame, and the PPU never reached VBLANK.
registerGeneratedCpu({
  type: 'BEAM_TIMER_CPU_FIXTURE', summary: { diagnostics: 0 },
  create(bus) {
    return {
      reset() {}, step() { return 1; },
      run(cycles) {
        for (let elapsed = 0; elapsed < cycles; elapsed++) bus.timing?.(elapsed, cycles);
        bus.timing?.(cycles, cycles);
        return cycles;
      },
      setIrqLine() {}, setInputLine() {}, nmi() {}, get() { return 0; },
      stateInt() { return 0; }, set() {}, invoke() { return 0; }, hasMethod() { return false; },
    };
  },
});
registerGeneratedDevice({
  type: 'BEAM_TIMER_FIXTURE', constants: {}, callbacks: [],
  members: [
    { name: 'm_scanline', valueType: 'int', bits: 32, initial: 0 },
    { name: 'm_ticks', valueType: 'int', bits: 32, initial: 0 },
    { name: 'm_scanline_timer', valueType: 'emu_timer *', initial: 0 },
  ],
  timers: [{ member: 'm_scanline_timer', callback: 'scanline_tick' }],
  methods: [
    { name: 'device_start', parameters: '', program: compileMameHandler(
      'm_scanline_timer->adjust(screen().time_until_pos(1));') },
    { name: 'scanline_tick', parameters: '', program: compileMameHandler(
      'm_ticks++; m_scanline++; if (m_scanline >= 262) m_scanline = 0; ' +
      'm_scanline_timer->adjust(screen().time_until_pos(m_scanline + 1));') },
  ],
  start: 'device_start',
  summary: { diagnostics: 0 },
});
const beamTimerMachine: BoardIr = {
  ...screenHostMachine,
  game: 'beam-timer-fixture',
  devices: [{ id: 'device:beam-timer', tag: 'ppu', type: 'BEAM_TIMER_FIXTURE', member: 'm_ppu' }],
  execution: {
    ...screenHostMachine.execution,
    // Ten cycles a line.
    cpus: [{ ...screenHostMachine.execution.cpus[0]!, type: 'BEAM_TIMER_CPU_FIXTURE', clock: 60 * 262 * 10 }],
    screen: { ...screenHostMachine.execution.screen, height: 240, vtotal: 262, vbstart: 241 },
  },
};
const beamTimerBoard = createGeneratedBoard(beamTimerMachine,
  { game: beamTimerMachine.game, family: 'fixture', cpus: [], ranges: [],
    screen: { width: 1, height: 240, refresh: 60, vtotal: 262, vbstart: 241, rotate: 0 },
    clocks: { namco06: 0, wsg: 0 } },
  { maincpu: Uint8Array.of(0) }, { read: () => 0xff }, { soundWrite() {} });
const beamTimer = (beamTimerBoard as unknown as { devices: Map<string, Device> }).devices.get('ppu')!;
const beamFrame = new Uint32Array(beamTimerBoard.fbWidth * beamTimerBoard.fbHeight);
for (let frame = 0; frame < 3; frame++) beamTimerBoard.frame(beamFrame);
const ticksBefore = beamTimer.get('m_ticks');
for (let frame = 0; frame < 3; frame++) beamTimerBoard.frame(beamFrame);
assert.equal(beamTimer.get('m_ticks') - ticksBefore, 3 * 262,
  'a timer re-armed against the beam every line must fire once a line under multi-line rounds');

// The same device beside a processor whose slice sometimes runs past its
// target, as the NES 6502 does when an OAM DMA steals 513 cycles inside one
// instruction. Instruction deltas stop at the target, so the device clock has
// to be settled to where the processor actually stands: settled only to the
// round's unrun lines it fell four lines behind a CPU-side beam, and the
// device lost a frame every few (Super Mario Bros. ran at 75% speed).
let overrunSlices = 0;
registerGeneratedCpu({
  type: 'BEAM_TIMER_DMA_CPU_FIXTURE', summary: { diagnostics: 0 },
  create(bus) {
    return {
      reset() {}, step() { return 1; },
      run(cycles) {
        for (let elapsed = 0; elapsed < cycles; elapsed++) bus.timing?.(elapsed, cycles);
        bus.timing?.(cycles, cycles);
        // Every seventh slice ends four and a half lines past its target.
        return ++overrunSlices % 7 === 0 ? cycles + 45 : cycles;
      },
      setIrqLine() {}, setInputLine() {}, nmi() {}, get() { return 0; },
      stateInt() { return 0; }, set() {}, invoke() { return 0; }, hasMethod() { return false; },
    };
  },
});
const overrunMachine: BoardIr = {
  ...beamTimerMachine,
  game: 'beam-timer-overrun-fixture',
  execution: {
    ...beamTimerMachine.execution,
    cpus: [{ ...beamTimerMachine.execution.cpus[0]!, type: 'BEAM_TIMER_DMA_CPU_FIXTURE' }],
  },
};
const overrunBoard = createGeneratedBoard(overrunMachine,
  { game: overrunMachine.game, family: 'fixture', cpus: [], ranges: [],
    screen: { width: 1, height: 240, refresh: 60, vtotal: 262, vbstart: 241, rotate: 0 },
    clocks: { namco06: 0, wsg: 0 } },
  { maincpu: Uint8Array.of(0) }, { read: () => 0xff }, { soundWrite() {} });
const overrunTimer = (overrunBoard as unknown as { devices: Map<string, Device> }).devices.get('ppu')!;
for (let frame = 0; frame < 3; frame++) overrunBoard.frame(beamFrame);
const overrunBefore = overrunTimer.get('m_ticks');
for (let frame = 0; frame < 30; frame++) overrunBoard.frame(beamFrame);
// The overruns are real CPU time, so over thirty frames the device runs that
// much further than thirty frames' worth of lines -- but never a frame short.
const overrunTicks = overrunTimer.get('m_ticks') - overrunBefore;
assert.ok(overrunTicks >= 30 * 262 && overrunTicks < 31 * 262,
  `a slice overrun must not cost a beam-armed timer its frame (${overrunTicks} ticks in 30 frames)`);

// MAME's 6502 stops between an instruction's cycles, so a timer due partway
// through one fires before that instruction's later accesses: machine().time()
// never runs backwards. The C64 datassette stopped itself whenever its 44.1 kHz
// read timer fell due inside the instruction that started the motor. Here a
// 1/997 s timer lands inside 10-cycle instructions whose seventh cycle writes
// the same device; both read the time. A core that finishes its instruction
// first -- MAME's Z80 as much as ours -- sees the timer late.
for (const suspends of [true, false]) {
  registerGeneratedCpu({
    type: `ORDER_CPU_FIXTURE_${suspends}`, summary: { diagnostics: 0 },
    ...(suspends ? { suspendsMidInstruction: true } : {}),
    create(bus) {
      let cycles = 0;
      return {
        reset() {}, step() { return 10; },
        run(target) {
          let total = 0;
          while (total < target) {
            cycles = 0;
            bus.timing?.(total, target);
            cycles = 7;
            bus.write(0x10, 0);
            total += 10;
          }
          cycles = 0;
          bus.timing?.(Math.min(total, target), Math.min(total, target));
          return total;
        },
        elapsedCycles: () => cycles,
        setIrqLine() {}, setInputLine() {}, nmi() {}, get() { return 0; },
        stateInt() { return 0; }, set() {}, invoke() { return 0; }, hasMethod() { return false; },
      };
    },
  });
}
registerGeneratedDevice({
  type: 'ORDER_FIXTURE', constants: {}, callbacks: [],
  members: [
    { name: 'm_last', valueType: 'double', initial: 0 },
    { name: 'm_backwards', valueType: 'int', bits: 32, initial: 0 },
    { name: 'm_fired', valueType: 'int', bits: 32, initial: 0 },
    { name: 'm_timer', valueType: 'emu_timer *', initial: 0 },
  ],
  timers: [{ member: 'm_timer', callback: 'tick' }],
  methods: [
    { name: 'device_start', parameters: '', program: compileMameHandler(
      'm_timer->adjust(attotime::from_hz(997), 0, attotime::from_hz(997));') },
    { name: 'observe', parameters: '', program: compileMameHandler(
      'double now = machine().time().as_double(); if (now < m_last) m_backwards++; m_last = now;') },
    { name: 'tick', parameters: '', program: compileMameHandler('m_fired++; observe();') },
    { name: 'write', parameters: 'offs_t offset, u8 data', program: compileMameHandler('observe();') },
  ],
  start: 'device_start',
  summary: { diagnostics: 0 },
});
for (const suspends of [true, false]) {
  const orderMachine: BoardIr = {
    ...beamTimerMachine,
    game: `order-fixture-${suspends}`,
    devices: [{ id: 'device:order', tag: 'probe', type: 'ORDER_FIXTURE', member: 'm_probe' }],
    execution: {
      ...beamTimerMachine.execution,
      // Scheduled line by line, as the C64's set_perfect_quantum has it. In
      // rounds spanning lines the device clock runs ahead of the processor
      // by design, which is a different order from the one tested here.
      perfectQuantum: true,
      cpus: [{
        ...beamTimerMachine.execution.cpus[0]!,
        type: `ORDER_CPU_FIXTURE_${suspends}`,
        // Forty whole cycles a line, as the PAL C64 has 63: a fractional line
        // leaves the beam a part-cycle past the processor at each settle.
        clock: 60 * 262 * 40,
        ranges: [{ start: 0x10, end: 0x10, kind: 'handler', write: 'probe.write' }],
      }],
    },
  };
  const orderBoard = createGeneratedBoard(orderMachine,
    { game: orderMachine.game, family: 'fixture', cpus: [], ranges: [],
      screen: { width: 1, height: 240, refresh: 60, vtotal: 262, vbstart: 241, rotate: 0 },
      clocks: { namco06: 0, wsg: 0 } },
    { maincpu: Uint8Array.of(0) }, { read: () => 0xff }, { soundWrite() {} });
  for (let frame = 0; frame < 10; frame++) orderBoard.frame(beamFrame);
  const probe = (orderBoard as unknown as { devices: Map<string, Device> }).devices.get('probe')!;
  assert.ok(probe.get('m_fired') > 150, `the order fixture's timer must run (${probe.get('m_fired')} firings)`);
  if (suspends) {
    assert.equal(probe.get('m_backwards'), 0, 'a timer due inside an instruction fires before its later accesses');
  } else {
    assert.ok(probe.get('m_backwards') > 0, 'a whole-instruction core services its timers after the instruction');
  }
}

// A timer a device_start arms stands on an exact expiry where the board's
// rounds end at timers (time is zero exactly at power-on, before the board has
// worked out whether they do), and on none where they do not: kept there, the
// C64's datassette and its card's timers ran on an expiry nothing anchors.
for (const lockstep of [false, true]) {
  const powerOnMachine: BoardIr = {
    ...beamTimerMachine,
    game: `power-on-timer-${lockstep}`,
    devices: [{ id: 'device:order', tag: 'probe', type: 'ORDER_FIXTURE', member: 'm_probe' }],
    execution: { ...beamTimerMachine.execution, ...(lockstep ? { perfectQuantum: true } : {}) },
  };
  const powerOnBoard = createGeneratedBoard(powerOnMachine,
    { game: powerOnMachine.game, family: 'fixture', cpus: [], ranges: [],
      screen: { width: 1, height: 240, refresh: 60, vtotal: 262, vbstart: 241, rotate: 0 },
      clocks: { namco06: 0, wsg: 0 } },
    { maincpu: Uint8Array.of(0) }, { read: () => 0xff }, { soundWrite() {} });
  const probe = (powerOnBoard as unknown as { devices: Map<string, Device> }).devices.get('probe')!;
  probe.untilNextTimer!();
  assert.equal(probe.soonestTimer!()?.exactDueAttos(), lockstep ? undefined : 10n ** 18n / 997n,
    `a power-on timer's exact expiry, ${lockstep ? 'lockstep' : 'timer-ended rounds'}`);
}

// A driver's or a device's access through a program space is masked to it, as
// the processor's own is: f5b3 on a 6507's 13 lines is 15b3 (Combat).
{
  const maskedMachine: BoardIr = {
    ...beamTimerMachine,
    game: 'space-mask',
    execution: { ...beamTimerMachine.execution, cpus: [{ ...beamTimerMachine.execution.cpus[0]!, mask: 0x1fff }] },
  };
  const maskedBoard = createGeneratedBoard(maskedMachine,
    { game: maskedMachine.game, family: 'fixture', cpus: [], ranges: [],
      screen: { width: 1, height: 240, refresh: 60, vtotal: 262, vbstart: 241, rotate: 0 },
      clocks: { namco06: 0, wsg: 0 } },
    { maincpu: Uint8Array.of(0) }, { read: () => 0xff }, { soundWrite() {} });
  const programAddress = (maskedBoard as unknown as { programAddress(tag: string, address: number): number })
    .programAddress.bind(maskedBoard);
  assert.equal(programAddress(beamTimerMachine.execution.cpus[0]!.tag, 0xf5b3), 0x15b3);
  assert.equal(programAddress('absent', 0xf5b3), 0xf5b3);
}

// MAME's `-iec8 ""`: the slot stays and selects nothing, and its card goes
// with everything it composed. A slot that is not a slot device is ignored.
const cardCpu = { tag: 'iec8:c1541:ucd5', type: 'm6502', clock: 1e6, region: 'ucd5', ranges: [] };
const cardCallback = { id: 'cb:via', ownerTag: 'iec8:c1541:uab1', signal: 'irq_handler', operation: 'set', targetClass: 'c1541_device_base', targetMethod: 'via0_irq_w' };
const hostCallback = { id: 'cb:tape', ownerTag: 'tape', signal: 'read_handler', operation: 'set', targetClass: 'c64_state', targetMethod: 'cass_rd_w' };
const slotted = {
  ...opcodeMachine,
  devices: [
    { id: 'd:tape', tag: 'tape', type: 'PET_DATASSETTE_PORT', slotDefault: 'c1530' },
    { id: 'd:iec8', tag: 'iec8', type: 'CBM_IEC_SLOT', slotDefault: 'c1541' },
    { id: 'd:card', tag: 'iec8:c1541', type: 'C1541' },
    { id: 'd:via', tag: 'iec8:c1541:uab1', type: 'MOS6522' },
    { id: 'd:iec80', tag: 'iec80', type: 'NOT_UNDER_IEC8' },
  ],
  callbacks: [cardCallback, hostCallback],
  connections: [
    { callbackId: 'cb:via', effect: { kind: 'handler', handler: 'c1541_device_base.via0_irq_w', deviceTag: 'iec8:c1541:uab1' }, transforms: [] },
    { callbackId: 'cb:tape', effect: { kind: 'handler', handler: 'c64_state.cass_rd_w' }, transforms: [] },
  ],
  execution: {
    ...opcodeMachine.execution,
    cpus: [...opcodeMachine.execution.cpus, cardCpu],
    participants: [{ tag: 'iec8:c1541:ucd5', kind: 'cpu', clock: 1e6 }],
  },
} as unknown as BoardIr;
assert.equal(withEmptySlots(slotted, undefined), slotted);
assert.equal(withEmptySlots(slotted, ['nothing']), slotted, 'a tag that is no slot changes nothing');
const noDrive = withEmptySlots(slotted, ['iec8']);
assert.deepEqual(noDrive.devices!.map(device => [device.tag, device.slotDefault]),
  [['tape', 'c1530'], ['iec8', ''], ['iec80', undefined]], 'the slot stays empty; its card goes, a lookalike tag stays');
assert.deepEqual(noDrive.callbacks.map(callback => callback.id), ['cb:tape']);
assert.deepEqual(noDrive.connections.map(connection => connection.callbackId), ['cb:tape']);
assert.deepEqual(noDrive.execution.cpus.map(cpu => cpu.tag), opcodeMachine.execution.cpus.map(cpu => cpu.tag),
  'the card processor leaves the schedule');
assert.deepEqual(noDrive.execution.participants, []);
assert.equal(slotted.devices!.length, 5, 'the shared IR is not edited in place');
const noTape = withEmptySlots(slotted, ['tape']);
assert.equal(noTape.devices!.find(device => device.tag === 'tape')!.slotDefault, '');
assert.equal(noTape.execution.cpus.length, slotted.execution.cpus.length);

// AS_DATA is its own bus: the i8751's MOVX space (System 16B's mapper
// registers) is reached through dataRead/dataWrite, never the program space.
{
  let dataRead = -1;
  let programSeen = -1;
  registerGeneratedCpu({
    type: 'DATA_BUS_FIXTURE',
    summary: { diagnostics: 0 },
    create(bus) {
      return {
        reset() {}, step() { return 1; },
        run(cycles) {
          bus.dataWrite?.(0x12, 0x5a);
          dataRead = bus.dataRead?.(0x12) ?? -1;
          programSeen = bus.read(0x12);
          return cycles;
        },
        setIrqLine() {}, setInputLine() {}, nmi() {}, get() { return 0; }, stateInt() { return 0; },
        set() {}, invoke() { return 0; }, hasMethod() { return false; },
      };
    },
  });
  const dataMachine: BoardIr = {
    ...opcodeMachine,
    game: 'data-bus-fixture',
    maps: [],
    execution: {
      ...opcodeMachine.execution,
      cpus: [{
        tag: 'maincpu', type: 'DATA_BUS_FIXTURE', clock: 60, region: 'maincpu',
        ranges: [{ start: 0, end: 0xff, kind: 'rom' }],
        data: { ranges: [{ start: 0, end: 0xff, kind: 'ram' }] },
      }],
    },
  };
  const dataBoard = createGeneratedBoard(dataMachine, {
    game: dataMachine.game, family: 'fixture', cpus: [], ranges: [],
    screen: { width: 1, height: 1, refresh: 60, vtotal: 1, vbstart: 1, rotate: 0 }, clocks: { namco06: 0, wsg: 0 },
  }, { maincpu: new Uint8Array(0x100) }, { read: () => 0xff }, { soundWrite: () => {} });
  dataBoard.frame(new Uint32Array(1));
  assert.equal(dataRead, 0x5a, 'AS_DATA RAM keeps what was written to it');
  assert.equal(programSeen, 0, 'the program space does not see the data space');

  // A device holding the processor (`m_space = &m_cpu->space(AS_PROGRAM)`, the
  // 315-5195 mapper) writes words through it as well as reading them: one
  // big-endian word, and with a mem_mask only the bytes it selects.
  const ramMachine: BoardIr = {
    ...dataMachine,
    game: 'program-word-fixture',
    execution: {
      ...dataMachine.execution,
      cpus: [{ ...dataMachine.execution.cpus[0]!, ranges: [{ start: 0, end: 0xff, kind: 'ram' }] }],
    },
  };
  const ramBoard = createGeneratedBoard(ramMachine, {
    game: ramMachine.game, family: 'fixture', cpus: [], ranges: [],
    screen: { width: 1, height: 1, refresh: 60, vtotal: 1, vbstart: 1, rotate: 0 }, clocks: { namco06: 0, wsg: 0 },
  }, { maincpu: new Uint8Array(0x100) }, { read: () => 0xff }, { soundWrite: () => {} });
  const program = (ramBoard as unknown as { programSpaces: Map<string, Record<string, (...args: number[]) => number>> })
    .programSpaces.get('maincpu')!;
  program.write_word!(0x40, 0xff00);
  assert.equal(program.read_word!(0x40), 0xff00, 'a word written through the space reads back');
  assert.equal(program.read_byte!(0x40), 0xff, 'big-endian: the high byte at the even address');
  program.write_word!(0x40, 0x1234, 0x00ff);
  assert.equal(program.read_word!(0x40), 0xff34, 'a mem_mask of 00ff writes the low byte alone');

  // spin_until_time on a board whose rounds end at timers: MAME's
  // suspend_until_trigger and a timer at the caller's time that resumes it.
  // Suspended, the processor eats its slice up to the timer and runs the rest.
  let ran = 0;
  registerGeneratedCpu({
    type: 'SPIN_FIXTURE',
    summary: { diagnostics: 0 },
    create() {
      return {
        reset() {}, step() { return 1; },
        run(cycles) { ran += cycles; return cycles; },
        setIrqLine() {}, setInputLine() {}, nmi() {}, get() { return 0; }, stateInt() { return 0; },
        set() {}, invoke() { return 0; }, hasMethod() { return false; },
      };
    },
  });
  const spinMachine: BoardIr = {
    ...ramMachine,
    game: 'spin-fixture',
    execution: { ...ramMachine.execution, cpus: [{ ...ramMachine.execution.cpus[0]!, type: 'SPIN_FIXTURE', clock: 6000 }] },
  };
  const spinBoard = createGeneratedBoard(spinMachine, {
    game: spinMachine.game, family: 'fixture', cpus: [], ranges: [],
    screen: { width: 1, height: 1, refresh: 60, vtotal: 1, vbstart: 1, rotate: 0 }, clocks: { namco06: 0, wsg: 0 },
  }, { maincpu: new Uint8Array(0x100) }, { read: () => 0xff }, { soundWrite: () => {} });
  spinBoard.frame(new Uint32Array(1));
  const spinInternals = spinBoard as unknown as {
    bindings: { calls: Record<string, (...args: number[]) => number> };
    cpuHeld: Map<string, number>;
    pendingTimers: Map<string, { at: number }>;
  };
  ran = 0;
  spinInternals.bindings.calls['m_maincpu.spin_until_time']!(30 / 6000);
  assert.equal(spinInternals.cpuHeld.get('maincpu')! & 8, 8, 'held for its trigger (SUSPEND_REASON_TRIGGER)');
  assert.ok(Math.abs(spinInternals.pendingTimers.get('$spin_until_time:maincpu')!.at - 130 / 6000) < 1e-9,
    'the timer is due 30 cycles after the caller\'s time');
  spinBoard.frame(new Uint32Array(1));
  assert.equal(spinInternals.cpuHeld.get('maincpu')! & 8, 0, 'the timer resumes it');
  assert.equal(ran, 70, 'it runs only the cycles after the timer');

  // RESET's release resets the device, which resumes it from every suspend
  // reason (interface_pre_reset): a spin's hold goes with it.
  const lineInternals = spinBoard as unknown as {
    cpus: Map<string, unknown>;
    cpuInputLine(tag: string, cpu: unknown, line: number, state: number): void;
  };
  spinInternals.bindings.calls['m_maincpu.spin_until_time']!(30 / 6000);
  const spinCpu = lineInternals.cpus.get('maincpu');
  lineInternals.cpuInputLine('maincpu', spinCpu, -2, 1);
  assert.equal(spinInternals.cpuHeld.get('maincpu'), 8 | 2, 'held for the spin and for RESET');
  lineInternals.cpuInputLine('maincpu', spinCpu, -2, 0);
  assert.equal(spinInternals.cpuHeld.get('maincpu'), 0, 'the release resumes it from the spin as well');
}

// spin_until_time arms a fresh trigger each call: a second spin before the
// first is served replaces it, where adjust_icount's charges add up.
{
  const internals = screenHostBoard as unknown as {
    runningCpu?: string;
    cpuStalls: Map<string, number>;
    adjustGeneratedIcount(tag: string, delta: number, spin?: boolean): number;
  };
  internals.runningCpu = undefined;
  internals.cpuStalls.delete('maincpu');
  internals.adjustGeneratedIcount('maincpu', -20, true);
  internals.adjustGeneratedIcount('maincpu', -20, true);
  assert.equal(internals.cpuStalls.get('maincpu'), 20, 'a repeated spin is one spin');
  internals.adjustGeneratedIcount('maincpu', -5);
  assert.equal(internals.cpuStalls.get('maincpu'), 20, 'adjust_icount between slices is lost, as in MAME');
  internals.cpuStalls.delete('maincpu');
}

console.log('generated-board.spec: shares, CPU lines, flip-screen state and CPU buses passed');
