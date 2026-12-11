import assert from 'node:assert/strict';
import {
  armedOnlyNow,
  generatedBoardSource,
  generatedCpuClock,
  generatedScanlineTriggers,
  inferredMemberIndexRank,
  lowerAudioRoutes,
  lowerGeneratedMachine,
  monoRoutes,
  resolveInputPortTag,
  speakerChannelSides,
} from './emit-machine.ts';
import { compileMameHandler } from '../mame/handler-ir.ts';

const sparseScanlines = generatedScanlineTriggers(compileMameHandler(`
  int scanline = param;
  if ((scanline == 64 || scanline == 192) && m_enabled) m_cpu->set_input_line(0, ASSERT_LINE);
  if (scanline == 240 && m_mask) m_subcpu->set_input_line(0, ASSERT_LINE);
`).operations);
if (JSON.stringify(sparseScanlines) !== JSON.stringify([64, 192, 240])) {
  throw new Error(`literal scanline gates must lower sparsely: ${JSON.stringify(sparseScanlines)}`);
}
if (generatedScanlineTriggers(compileMameHandler(`
  if (scanline & 1) m_cpu->set_input_line(0, ASSERT_LINE);
`).operations) !== undefined) {
  throw new Error('non-literal scanline callbacks must retain their full cadence');
}

// The 6800 and 6809 families run as their MAME classes, whose clock
// conversion is their own execute_clocks_to_cycles (execute-facts.spec).
import type { KnowledgeGraph } from '../kg/types.ts';
import type { BoardConfig } from '../runtime/types.ts';

// device_t::m_clock is a u32: the PAL C64's XTAL(17'734'472)/18 runs at
// 985248. A dividing core's own execute_clocks_to_cycles (the TMS34010's
// `(clocks + 8 - 1) / 8`) is read from its source (execute-facts.spec), and
// its address spaces are its compiled class's (generated-board processorSpace).
if (generatedCpuClock(17_734_472 / 18) !== 985_248) {
  throw new Error('a CPU clock must be truncated to MAME\'s u32');
}

const graph: KnowledgeGraph = {
  meta: {
    tool: 'mamekit',
    version: 'test',
    mameSrc: '',
    driverFile: 'src/mame/test.cpp',
    generatedAt: '',
  },
  nodes: [{
    id: 'game:test',
    label: 'Game',
    props: {},
  }, {
    id: 'callback:config-screen',
    label: 'Callback',
    props: {
      ownerTag: 'screen',
      signal: 'set_screen_update',
      operation: 'set_screen_update',
      targetClass: 'test_state',
      targetMethod: 'screen_update',
    },
  }, {
    id: 'machine:test',
    label: 'MachineConfig',
    props: {},
  }, {
    id: 'machine:composite-inner',
    label: 'MachineConfig',
    props: {},
  }, {
    id: 'handler:screen_update',
    label: 'Handler',
    props: {
      ownerClass: 'test_state',
      method: 'screen_update',
      sourceBody: 'return 0;',
    },
  }, {
    id: 'device:maincpu',
    label: 'Device',
    props: { type: 'Z80', tag: 'maincpu', clock: 1_000_000, config: [] },
  }, {
    id: 'device:sub',
    label: 'Device',
    props: { type: 'Z80', tag: 'sub', clock: 1_000_000, config: [] },
  }, {
    id: 'device:latch',
    label: 'Device',
    props: { type: 'LS259', tag: 'latch', clock: 0, config: [] },
  }, {
    id: 'device:screen',
    label: 'Device',
    props: { type: 'SCREEN', tag: 'screen', clock: 0, config: [] },
  }, {
    id: 'device:soundbd',
    label: 'Device',
    props: { type: 'COMPOSITE_FIXTURE', tag: 'soundbd', clock: 0, config: [] },
  }, {
    id: 'device:inner-pia',
    label: 'Device',
    props: { type: 'PIA6821', tag: 'pia', clock: 0, config: [] },
  }, {
    id: 'callback:inner-pia',
    label: 'Callback',
    props: {
      ownerTag: 'pia',
      signal: 'writepa_handler',
      operation: 'set_nop',
      raw: 'm_pia->writepa_handler().set_nop()',
    },
  }, {
    id: 'callback:test',
    label: 'Callback',
    props: {
      ownerTag: 'latch',
      signal: 'q_out_cb',
      slot: '3',
      operation: 'set',
      targetTag: 'sub',
      inputLine: 'INPUT_LINE_RESET',
      transforms: ['invert'],
      sourceFile: 'src/mame/test.cpp',
      sourceLine: 42,
    },
  }, {
    id: 'device:dma',
    label: 'Device',
    props: {
      type: 'I8257',
      tag: 'dma',
      config: [
        'I8257(config, m_dma, 1000000)',
        'm_dma->out_hrq_cb().set_inputline(m_maincpu, Z80_INPUT_LINE_BUSREQ)',
        'm_dma->set_reverse_rw_mode(true)',
      ],
    },
  }, {
    id: 'device:ay0',
    label: 'Device',
    props: {
      type: 'AY8910',
      tag: 'ay.0',
      config: ['AY8910(config, m_ay[0], 1000000)'],
    },
  }, {
    id: 'callback:vector',
    label: 'Callback',
    props: {
      ownerTag: 'maincpu',
      signal: 'set_irq_acknowledge_callback',
      operation: 'set_irq_acknowledge_callback',
      targetClass: 'test_state',
      targetMethod: 'vector_r',
    },
  }, {
    id: 'callback:periodic',
    label: 'Callback',
    props: {
      ownerTag: 'maincpu',
      signal: 'set_periodic_int',
      operation: 'set_periodic_int',
      targetMethod: 'irq0_line_hold',
      periodHz: 36.62109375,
      periodAttoseconds: '27306666666666666',
    },
  }, {
    id: 'callback:vblank-hold',
    label: 'Callback',
    props: {
      ownerTag: 'screen',
      signal: 'screen_vblank',
      operation: 'set_inputline',
      targetTag: 'maincpu',
      inputLine: 'INPUT_LINE_IRQ0',
      raw: 'm_screen->screen_vblank().set_inputline(m_maincpu, INPUT_LINE_IRQ0, HOLD_LINE)',
    },
  }, {
    id: 'callback:vblank-level',
    label: 'Callback',
    props: {
      ownerTag: 'screen',
      signal: 'screen_vblank',
      operation: 'set_inputline',
      targetTag: 'sub',
      inputLine: 'INPUT_LINE_IRQ0',
      raw: 'm_screen->screen_vblank().set_inputline(m_sub, INPUT_LINE_IRQ0)',
    },
  }, {
    id: 'handler:vector_r',
    label: 'Handler',
    props: {
      ownerClass: 'test_state',
      method: 'vector_r',
      sourceBody: 'return m_vector;',
    },
  }, {
    id: 'handler:vector_w',
    label: 'Handler',
    props: {
      ownerClass: 'test_state',
      method: 'vector_w',
      sourceBody: 'm_vector = data;',
    },
  }],
  edges: [
    { from: 'game:test', to: 'machine:test', rel: 'USES_MACHINE' },
    { from: 'machine:test', to: 'device:maincpu', rel: 'HAS_DEVICE' },
    { from: 'machine:test', to: 'device:sub', rel: 'HAS_DEVICE' },
    { from: 'machine:test', to: 'device:latch', rel: 'HAS_DEVICE' },
    { from: 'machine:test', to: 'device:screen', rel: 'HAS_DEVICE' },
    { from: 'machine:test', to: 'device:soundbd', rel: 'HAS_DEVICE' },
    { from: 'device:soundbd', to: 'machine:composite-inner', rel: 'CALLS' },
    { from: 'machine:composite-inner', to: 'device:inner-pia', rel: 'HAS_DEVICE' },
    { from: 'machine:composite-inner', to: 'callback:inner-pia', rel: 'HAS_CALLBACK' },
    { from: 'machine:test', to: 'device:dma', rel: 'HAS_DEVICE' },
    { from: 'machine:test', to: 'device:ay0', rel: 'HAS_DEVICE' },
    { from: 'machine:test', to: 'callback:config-screen', rel: 'HAS_CALLBACK' },
    { from: 'device:latch', to: 'callback:test', rel: 'HAS_CALLBACK' },
    { from: 'device:maincpu', to: 'callback:vector', rel: 'HAS_CALLBACK' },
    { from: 'device:maincpu', to: 'callback:periodic', rel: 'HAS_CALLBACK' },
    { from: 'device:screen', to: 'callback:vblank-hold', rel: 'HAS_CALLBACK' },
    { from: 'device:screen', to: 'callback:vblank-level', rel: 'HAS_CALLBACK' },
    { from: 'callback:test', to: 'device:sub', rel: 'TARGETS_DEVICE' },
    { from: 'callback:vblank-hold', to: 'device:maincpu', rel: 'TARGETS_DEVICE' },
    { from: 'callback:vblank-level', to: 'device:sub', rel: 'TARGETS_DEVICE' },
  ],
};

if (resolveInputPortTag({
  ...graph,
  nodes: [...graph.nodes, {
    id: 'port:ssio:IP0',
    label: 'Port',
    props: { tag: 'ssio:IP0' },
  }],
}, 'IP0') !== 'ssio:IP0') {
  throw new Error('composite input member tags must resolve to their hosted port');
}

const board: BoardConfig = {
  family: 'test',
  cpus: [{
    tag: 'maincpu',
    clock: 1_000_000,
    region: 'maincpu',
    io: {
      ranges: [{
        start: 0,
        end: 0,
        kind: 'handler',
        write: 'test_state.vector_w',
      }],
    },
  }, {
    // The fixture callback drives this CPU's reset line; a board that wires a
    // line to an undeclared CPU is exactly what connection lowering rejects.
    tag: 'sub',
    clock: 1_000_000,
    region: 'sub',
  }],
  ranges: [],
  screen: { width: 256, height: 224, refresh: 60, vtotal: 256, vbstart: 240, rotate: 0 },
  clocks: { namco06: 48_000, wsg: 96_000 },
};
const machine = lowerGeneratedMachine(graph, 'test', 'test', board);
if (
  !machine.callbacks.some(callback => callback.id === 'callback:config-screen') ||
  machine.execution.screenUpdate?.handler !== 'test_state.screen_update'
) {
  throw new Error('callbacks patched onto a reachable machine config must be executable');
}
const testCallback = machine.callbacks.find(callback => callback.id === 'callback:test');
if (testCallback?.slot !== 3) throw new Error('slot should lower to a number');
const innerPiaCallback = machine.callbacks.find(callback => callback.id === 'callback:inner-pia');
if (innerPiaCallback?.ownerTag !== 'soundbd:pia') {
  throw new Error('callbacks declared by a hosted machine config must retain the host tag');
}
if (machine.devices?.find(device => device.id === 'device:inner-pia')?.tag !== 'soundbd:pia') {
  throw new Error('devices declared by a hosted machine config must retain the host tag');
}
if (testCallback.source?.line !== 42) throw new Error('source provenance missing');
const reset = machine.connections.find(connection => connection.callbackId === 'callback:test');
if (machine.connections.some(connection => connection.callbackId === 'callback:config-screen')) {
  throw new Error('screen-update selection must not be lowered as a dispatched board effect');
}
if (reset?.effect.kind !== 'cpu-line' || reset.effect.line !== 'reset' || reset.effect.tag !== 'sub') {
  throw new Error('INPUT_LINE_RESET should lower to a typed cpu-line effect');
}
if (reset.callbackId !== testCallback.id) {
  throw new Error('connection lost its callback provenance');
}
if (machine.execution.cpus[0]?.clock !== 1_000_000) throw new Error('execution plan missing CPU clock');
// A periodic interrupt is one event carrying its rate and its period, never a
// list of lines: MAME's timer counts periods from reset wherever the beam is.
const periodicEvents = machine.execution.frameEvents.filter(event => event.callbackId === 'callback:periodic');
if (
  periodicEvents.length !== 1 ||
  periodicEvents[0]?.frequency !== 36.62109375 ||
  periodicEvents[0]?.periodAttoseconds !== '27306666666666666'
) {
  throw new Error('a periodic interrupt must lower to one event with its frequency and exact period');
}
const heldVblankEvents = machine.execution.frameEvents.filter(
  event => event.callbackId === 'callback:vblank-hold',
);
if (
  heldVblankEvents.length !== 1 ||
  heldVblankEvents[0]?.line !== 240 ||
  heldVblankEvents[0]?.state !== 1
) {
  throw new Error('HOLD_LINE vblank callbacks must fire once rather than remain asserted');
}
const levelVblankEvents = machine.execution.frameEvents.filter(
  event => event.callbackId === 'callback:vblank-level',
);
if (
  levelVblankEvents.length !== 2 ||
  levelVblankEvents[0]?.state !== 0 ||
  levelVblankEvents[1]?.state !== 1
) {
  throw new Error('level-sensitive vblank callbacks must retain both edges');
}
const heldVblankConnection = machine.connections.find(
  connection => connection.callbackId === 'callback:vblank-hold',
);
if (
  heldVblankConnection?.effect.kind !== 'cpu-line' ||
  heldVblankConnection.effect.delivery !== 'hold'
) {
  throw new Error('HOLD_LINE must lower to held CPU-line delivery');
}
// MAME's vector write only stores the vector (pacman_interrupt_vector_w): the
// IRQ line is the driver's to clear, and the writer must not clear it too.
if ('interruptVectorWriters' in (machine.execution.cpus[0] ?? {})) {
  throw new Error('an interrupt-vector write must not be lowered as an IRQ acknowledge');
}
if (machine.devices?.find(device => device.tag === 'ay.0')?.member !== 'm_ay[0]') {
  throw new Error('device-array members must retain their finder index');
}
const dma = machine.devices?.find(device => device.tag === 'dma');
if (
  dma?.member !== 'm_dma' ||
  dma.configuration?.length !== 1 ||
  dma.configuration[0]?.method !== 'set_reverse_rw_mode' ||
  dma.configuration[0]?.args[0] !== 1
) {
  throw new Error('direct device configuration calls must retain boolean arguments');
}
const source = generatedBoardSource(machine);
if (!source.includes('decodeBoardIr(')) {
  throw new Error('generated module asserts its IR instead of decoding it');
}
if (!source.includes('src/mame/test.cpp')) throw new Error('generated module lost source provenance');
if (!source.includes("from './board.json' with { type: 'json' }")) {
  throw new Error('generated board does not import board JSON');
}
if (source.includes('JSON.parse')) throw new Error('generated board embeds machine JSON');

const allYmOutputsGraph: KnowledgeGraph = {
  meta: graph.meta,
  nodes: [{
    id: 'device:ym1',
    label: 'Device',
    props: { type: 'YM2203', tag: 'ym1', config: [] },
  }, {
    id: 'route:ym1/all',
    label: 'AudioRoute',
    props: { output: 'ALL_OUTPUTS', target: 'mono', gain: 0.15 },
  }],
  edges: [{ from: 'device:ym1', to: 'route:ym1/all', rel: 'HAS_AUDIO_ROUTE' }],
};
const allYmOutputs = lowerAudioRoutes(
  allYmOutputsGraph,
  [{ id: 'device:ym1', tag: 'ym1' }],
);
// A stream device sums every output its ALL_OUTPUTS route names, as MAME's
// speaker does: one route over all of them, at the route's gain.
if (allYmOutputs.length !== 1 || allYmOutputs[0]!.channel !== -1 || allYmOutputs[0]!.gain !== 0.15) {
  throw new Error('YM2203 ALL_OUTPUTS did not lower to one route over every stream output');
}

// A board routed into its owner (`add_route(ALL_OUTPUTS, *this, 1.0)`)
// leaves through every route of the owner that carries that input: Rampage's
// Sounds Good board goes to both inputs of its two-channel speaker at 0.75.
const ownerRoutesGraph: KnowledgeGraph = {
  meta: graph.meta,
  nodes: [
    { id: 'device:board_state.config/sg', label: 'Device', props: { type: 'MIDWAY_SOUNDS_GOOD', cls: 'sg_device', tag: 'sg', config: [] } },
    { id: 'device:sg_device.device_add_mconfig/filter', label: 'Device', props: { type: 'FILTER_BIQUAD', tag: 'sg:filter', config: [] } },
    { id: 'route:filter', label: 'AudioRoute', props: { output: 'ALL_OUTPUTS', target: '^', gain: 1 } },
    { id: 'route:sg/0', label: 'AudioRoute', props: { output: 'ALL_OUTPUTS', target: 'speaker', gain: 0.75, input: 0 } },
    { id: 'route:sg/1', label: 'AudioRoute', props: { output: 'ALL_OUTPUTS', target: 'speaker', gain: 0.75, input: 1 } },
  ],
  edges: [
    { from: 'device:sg_device.device_add_mconfig/filter', to: 'route:filter', rel: 'HAS_AUDIO_ROUTE' },
    { from: 'device:board_state.config/sg', to: 'route:sg/0', rel: 'HAS_AUDIO_ROUTE' },
    { from: 'device:board_state.config/sg', to: 'route:sg/1', rel: 'HAS_AUDIO_ROUTE' },
  ],
};
const ownerRoutes = lowerAudioRoutes(ownerRoutesGraph, [{ id: 'device:sg_device.device_add_mconfig/filter', tag: 'sg:filter' }]);
if (JSON.stringify(ownerRoutes.map(route => [route.target, route.gain, route.targetInput])) !== JSON.stringify([['speaker', 0.75, 0], ['speaker', 0.75, 1]])) {
  throw new Error(`a route into the owner must leave by each of the owner's routes: ${JSON.stringify(ownerRoutes)}`);
}

const filterHandlers = [
  {
    id: 'flat',
    ownerClass: 'flat_state',
    method: 'filter_w',
    program: compileMameHandler('m_filter[i]->filter_rc_set_RC(0, 1, 2, 3, 4);'),
  },
  {
    id: 'matrix',
    ownerClass: 'matrix_state',
    method: 'filter_w',
    program: compileMameHandler('m_filter[bank][channel]->filter_rc_set_RC(0, 1, 2, 3, 4);'),
  },
];
if (inferredMemberIndexRank([filterHandlers[0]!], 'm_filter') !== 1) {
  throw new Error('flat MAME device arrays must retain one-dimensional filter layout');
}
if (inferredMemberIndexRank([filterHandlers[1]!], 'm_filter') !== 2) {
  throw new Error('matrix MAME device arrays must retain two-dimensional filter layout');
}

console.log('emit-machine.spec: callbacks, provenance, IR and filter rank passed');

// A speaker's channel positions give each route its left and right
// (speaker.h): `.front()` is left then right, `.rear()` the same behind, and a
// route that names no channel is on channel 0, as add_route defaults it. MAME's
// host mapping plays a side channel on its own side at full volume and a
// centred one on both, so the pair's mean, the mono gain, is half a side
// route and all of a centred one.
{
  const speakerGraph = (...configs: [string, string][]) => ({
    nodes: configs.map(([tag, config], index) => ({ id: `s${index}`, label: 'Device', props: { type: 'SPEAKER', tag, config: [config] } })),
    edges: [],
  }) as unknown as KnowledgeGraph;
  const front = speakerGraph(['speaker', 'SPEAKER(config, "speaker", 2).front();']);
  assert.deepEqual([...speakerChannelSides(front).entries()], [['speaker', [-1, 1]]]);
  assert.deepEqual(monoRoutes(front, [
    { chip: 0, channel: 0, gain: 0.5, target: 'speaker', targetInput: 0 },
    { chip: 0, channel: 1, gain: 0.5, target: 'speaker', targetInput: 1 },
    { chip: 1, channel: -1, gain: 1, target: 'filter' },
  ]), [
    { chip: 0, channel: 0, gain: 0.25, target: 'speaker', targetInput: 0, stereo: [0.5, 0] },
    { chip: 0, channel: 1, gain: 0.25, target: 'speaker', targetInput: 1, stereo: [0, 0.5] },
    { chip: 1, channel: -1, gain: 1, target: 'filter' },
  ], 'a front pair is left and right, at the route gain; a route into a device has no side');
  const four = speakerGraph(['speaker', 'SPEAKER(config, "speaker", 2).front();'], ['rspeaker', 'SPEAKER(config, "rspeaker", 2).rear();']);
  assert.deepEqual(monoRoutes(four, [{ chip: 0, channel: 2, gain: 0.2, target: 'rspeaker', targetInput: 0 }]),
    [{ chip: 0, channel: 2, gain: 0.1, target: 'rspeaker', targetInput: 0, stereo: [0.2, 0] }],
    'four channels fold to two: a rear left is left, at the route gain');
  assert.deepEqual(monoRoutes(front, [{ chip: 0, channel: -1, gain: 1, target: 'speaker' }]),
    [{ chip: 0, channel: -1, gain: 0.5, target: 'speaker', stereo: [1, 0] }],
    'a route naming no channel is on channel 0');
  const mono = speakerGraph(['mono', 'SPEAKER(config, "mono").front_center();']);
  assert.deepEqual(monoRoutes(mono, [{ chip: 0, channel: 0, gain: 1, target: 'mono' }]),
    [{ chip: 0, channel: 0, gain: 1, target: 'mono' }], 'a centred speaker has no sides');
  const placed = speakerGraph(['left', 'SPEAKER(config, "left", -0.2, 0.0, 1.0);'], ['right', 'SPEAKER(config, "right").front_right();']);
  assert.deepEqual([...speakerChannelSides(placed).entries()], [['left', [-1]], ['right', [1]]]);
  // Two channels nothing places are both centred: each plays whole on both sides.
  const unplaced = speakerGraph(['speaker', 'SPEAKER(config, "speaker", 2);'], ['addon', 'SPEAKER(config, "addon").front_center();']);
  assert.deepEqual(monoRoutes(unplaced, [
    { chip: 0, channel: 0, gain: 0.5, target: 'speaker', targetInput: 1 },
    { chip: 1, channel: 0, gain: 1, target: 'addon' },
  ]), [
    { chip: 0, channel: 0, gain: 0.5, target: 'speaker', targetInput: 1 },
    { chip: 1, channel: 0, gain: 1, target: 'addon' },
  ], 'a centred channel is heard whole, however many channels the board has');
}

{
  // System 16's i8751_sync timer is only ever armed for now: work for the next
  // timeslice, measured from no beam position, so it cuts no per-line rounds.
  const handler = (body: string) => ({ body }) as never;
  assert.equal(armedOnlyNow('m_sync', [handler('m_sync->adjust(attotime::zero);'), handler('m_other->adjust(m_screen->time_until_pos(8));')]), true);
  assert.equal(armedOnlyNow('m_sync', [handler('m_sync->adjust(attotime::zero);'), handler('m_sync->adjust(m_screen->time_until_pos(8));')]), false,
    'one beam-measured arming keeps it on the line schedule');
  assert.equal(armedOnlyNow('m_sync', [handler('m_other->adjust(attotime::zero);')]), false);
}

// A sound chip declared inside a hosted sound board (`soundbd:oki`) has its ROM
// region under the composite tag, not its bare leaf tag (`oki`). Lowering its
// space-0 sample map must resolve that composite region tag so banked speech
// windows are emitted instead of silently dropped.
{
  const subOkiGraph: KnowledgeGraph = {
    ...graph,
    nodes: [
      ...graph.nodes,
      { id: 'device:inner-oki', label: 'Device', props: { tag: 'oki', type: 'OKIM6295', clock: 1_000_000 } },
      { id: 'region:soundbd:oki', label: 'RomRegion', props: { tag: 'soundbd:oki', size: 0x100000 } },
      { id: 'map:soundbd_oki_map', label: 'AddressMap', props: { name: 'soundbd_oki_map' } },
      { id: 'range:oki:bank', label: 'AddressRange', props: { start: 0, end: 0x1ffff, bankRead: 'okibank' } },
      { id: 'range:oki:fixed', label: 'AddressRange', props: { start: 0x20000, end: 0x3ffff, rom: true, region: 'oki', regionOffset: 0x60000 } },
      { id: 'bank:okibank/0', label: 'MemoryBank', props: { tag: 'okibank', member: 'm_okibank', region: 'soundbd:oki', startEntry: 0, entries: 1, offset: 0x40000, stride: 0 } },
      { id: 'bank:okibank/1', label: 'MemoryBank', props: { tag: 'okibank', member: 'm_okibank', region: 'soundbd:oki', startEntry: 1, entries: 1, offset: 0x80000, stride: 0 } },
    ],
    edges: [
      ...graph.edges,
      { from: 'machine:composite-inner', to: 'device:inner-oki', rel: 'HAS_DEVICE' },
      { from: 'device:inner-oki', to: 'map:soundbd_oki_map', rel: 'HAS_MAP', props: { space: 0 } },
      { from: 'map:soundbd_oki_map', to: 'range:oki:bank', rel: 'HAS_RANGE' },
      { from: 'map:soundbd_oki_map', to: 'range:oki:fixed', rel: 'HAS_RANGE' },
    ],
  };
  const lowered = lowerGeneratedMachine(subOkiGraph, 'test', 'test', board);
  const oki = lowered.devices?.find(device => device.id === 'device:inner-oki');
  assert.equal(oki?.tag, 'soundbd:oki');
  assert.deepEqual(oki?.romMap, [
    {
      start: 0,
      end: 0x1ffff,
      bank: { tag: 'okibank', entryOffsets: [0x40000, 0x80000], initialEntry: 0 },
    },
    {
      start: 0x20000,
      end: 0x3ffff,
      regionOffset: 0x60000,
    },
  ], 'subdevice OKIM6295 must lower its space-0 banked and fixed ROM windows');
}
