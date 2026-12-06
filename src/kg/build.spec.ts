import assert from 'node:assert/strict';
import {
  attotimeFrequency,
  attotimePeriodAttoseconds,
  derivedDeviceClock,
  evaluateTimerSchedule,
  evaluateTimerScanlines,
  fromHzExpression,
  gameSubgraph,
  parseIoportMembers,
  driverConstructorCalls,
  driverResetNotifiers,
  resolveMachineLifecycle,
  classStaticConstants,
  constructorConfigCalls,
  initMachineStatements,
  initMemberAssignments,
} from './build.ts';
import type { KnowledgeGraph, KGNode } from './types.ts';
import { MameAstIndex, parseMameAst } from '../mame/ast.ts';

const timerAst = new MameAstIndex(parseMameAst([{
  file: 'timer.cpp',
  source: `
    static const uint8_t trigger_lines[2] = { 128, 256 };
    void test_state::start_irq_timer() {
      m_irq_timer->adjust(m_screen->time_until_pos(trigger_lines[0]));
    }
    void test_state::machine_reset() { start_irq_timer(); }
    TIMER_CALLBACK_MEMBER(test_state::irq_callback) {
      int next = (param + 1) % 2;
      m_irq_timer->adjust(m_screen->time_until_pos(trigger_lines[next]), next);
    }
  `,
}]));
assert.deepEqual(
  evaluateTimerScanlines(
    timerAst,
    timerAst.findFunction('test_state', 'irq_callback')!,
    timerAst.findFunction('test_state', 'machine_reset')!,
    'm_irq_timer',
    {},
  ),
  [128, 256],
  'driver timers retain their scheduled param when a reset helper starts the chain',
);

const scanlineTimerAst = new MameAstIndex(parseMameAst([{
  file: 'scanline-timer.cpp',
  source: `
    void raster_state::machine_reset() {
      m_scanline_timer->adjust(m_screen->time_until_pos(0));
    }
    TIMER_CALLBACK_MEMBER(raster_state::scanline_interrupt) {
      int scanline = param;
      if (scanline == m_raster_irq_position)
        m_pic->ir2_w(1);
      else
        m_pic->ir2_w(0);
      if (++scanline >= m_screen->height())
        scanline = 0;
      m_scanline_timer->adjust(m_screen->time_until_pos(scanline), scanline);
    }
  `,
}]));
assert.deepEqual(
  evaluateTimerSchedule(
    scanlineTimerAst,
    scanlineTimerAst.findFunction('raster_state', 'scanline_interrupt')!,
    scanlineTimerAst.findFunction('raster_state', 'machine_reset')!,
    'm_scanline_timer',
    {},
  ),
  { scanlineStart: 0, scanlineIncrement: 1 },
  'screen-height timer loops must lower to a full scanline cadence',
);

const callback = (
  id: string,
  ownerTag: string,
  signal: string,
  operation: string,
  slot?: number,
): KGNode => ({
  id,
  label: 'Callback',
  props: {
    ownerTag,
    signal,
    operation,
    ...(slot === undefined ? {} : { slot }),
  },
});

assert.equal(
  fromHzExpression('attotime::from_hz(12_MHz_XTAL / (2*4*16*16*10*16))'),
  '12_MHz_XTAL / (2*4*16*16*10*16)',
  'periodic IRQ frequency extraction must retain nested denominator parentheses',
);
assert.equal(
  derivedDeviceClock('DERIVED_CLOCK(1, 2*4)', 16_000_000),
  2_000_000,
  'derived device clocks must accept arithmetic in their divider',
);
assert.equal(
  attotimeFrequency('attotime::from_hz(clock() / (2*16*10))', {}, 2_000_000),
  6_250,
  'periodic callbacks may derive their frequency from the configured device clock',
);
assert.equal(
  attotimeFrequency(
    'attotime::from_ticks(384 * 262 / 4, 12_MHz_XTAL / 2)',
    { '12_MHz_XTAL': 12_000_000 },
  ),
  6_000_000 / 25_152,
  'from_ticks periodic interrupts must lower to their source frequency',
);
// A periodic timer's period is the attoseconds attotime.h makes of it, since
// every expiry adds it again: integral rates divide in integers, a rate that
// came out of an XTAL in doubles, and from_ticks is whole ticks of the clock's
// truncated period (Gun.Smoke's is exactly a quarter of its frame).
assert.equal(
  attotimePeriodAttoseconds('attotime::from_hz(4 * 60)'),
  4_166_666_666_666_666n,
  'from_hz of an integral rate truncates 1e18 / hz',
);
assert.equal(
  attotimePeriodAttoseconds('attotime::from_hz(CLOCK_3KHZ / 12)', { CLOCK_3KHZ: 12_096_000 / 4096 }),
  BigInt(Math.trunc(1e18 / (12_096_000 / 4096 / 12))),
  'from_hz of a fractional rate divides in doubles, as HZ_TO_ATTOSECONDS(XTAL) does',
);
assert.equal(
  attotimePeriodAttoseconds(
    'attotime::from_ticks(384 * 262 / 4, 12_MHz_XTAL / 2)',
    { '12_MHz_XTAL': 12_000_000 },
  ),
  25_152n * 166_666_666_666n,
  'from_ticks is its ticks at the truncated period of one',
);
assert.equal(
  attotimePeriodAttoseconds('attotime::from_hz(clock() / (2*16*10))', {}, 16_000_000),
  20_000_000_000_000n,
  'and the configured device clock stands in for clock()',
);
assert.equal(attotimePeriodAttoseconds('m_period'), undefined, 'a period that is no constructor has no attoseconds');
// A periodic TIMER's period may come out of rescap.h: PERIOD_OF_555_ASTABLE is
// `attotime::from_nsec(attoseconds_t(693000000 * (r1 + 2.0 * r2) * c))`, a
// double truncated to whole nanoseconds. Tutankham's star blink is 831.6 ms.
assert.equal(
  attotimePeriodAttoseconds('attotime::from_nsec(attoseconds_t( 693000000 * (100000 + 2.0 * 10000) * 0.00001))'),
  831_600_000n * 1_000_000_000n,
  'from_nsec truncates its count to whole nanoseconds',
);
assert.equal(attotimePeriodAttoseconds('attotime::from_usec(100)'), 100_000_000_000_000n, 'from_usec is whole microseconds');
assert.equal(attotimePeriodAttoseconds('attotime::zero'), 0n, 'attotime::zero is no time at all');
assert.deepEqual(
  parseIoportMembers(`
    required_ioport_array<4> m_io_in;
    optional_ioport_array<3> m_dsw;
    required_ioport_array<2> m_pedals;
    test_state::test_state()
      : m_io_in(*this, "IN%u", 0U)
      , m_dsw(*this, "DSW%c", 'A')
      , m_pedals(*this, {"BRAKE", "ACCEL"})
    { }
  `, {}),
  {
    m_io_in: ['IN0', 'IN1', 'IN2', 'IN3'],
    m_dsw: ['DSWA', 'DSWB', 'DSWC'],
    m_pedals: ['BRAKE', 'ACCEL'],
  },
  'ioport finder arrays must expand patterns and explicit tag lists',
);

const graph: KnowledgeGraph = {
  meta: {
    tool: 'mamekit',
    version: 'test',
    mameSrc: '',
    driverFile: '',
    generatedAt: '',
  },
  nodes: [
    { id: 'game:test', label: 'Game', props: {} },
    {
      id: 'machine:derived',
      label: 'MachineConfig',
      props: {
        removedDevices: ['ppi'],
        devicePatches: [
          JSON.stringify({
            tag: 'screen',
            config: ['screen.screen_vblank().set_inputline(...)'],
          }),
        ],
      },
    },
    {
      id: 'machine:base',
      label: 'MachineConfig',
      props: {
        devicePatches: [
          JSON.stringify({
            tag: 'screen',
            config: ['screen.set_raw(...)'],
            screenRaw: {
              pixclock: 6_000_000,
              htotal: 384,
              hbend: 0,
              hbstart: 256,
              vtotal: 264,
              vbend: 16,
              vbstart: 240,
            },
          }),
        ],
      },
    },
    {
      id: 'screen',
      label: 'Device',
      props: { type: 'SCREEN', tag: 'screen', config: [] },
    },
    {
      id: 'base-pio',
      label: 'Device',
      props: { type: 'I8255A', tag: 'ppi', config: [] },
    },
    callback('derived-slot-0', 'latch', 'q_out_cb', 'set', 0),
    callback('derived-slot-1', 'latch', 'q_out_cb', 'set', 1),
    callback('derived-append-2', 'latch', 'q_out_cb', 'append', 2),
    callback('base-slot-0', 'latch', 'q_out_cb', 'set', 0),
    callback('base-slot-2', 'latch', 'q_out_cb', 'set', 2),
  ],
  edges: [
    { from: 'game:test', to: 'machine:derived', rel: 'USES_MACHINE' },
    { from: 'machine:derived', to: 'machine:base', rel: 'CALLS' },
    { from: 'machine:base', to: 'screen', rel: 'HAS_DEVICE' },
    { from: 'machine:base', to: 'base-pio', rel: 'HAS_DEVICE' },
    { from: 'machine:derived', to: 'derived-slot-0', rel: 'HAS_CALLBACK' },
    { from: 'machine:derived', to: 'derived-slot-1', rel: 'HAS_CALLBACK' },
    { from: 'machine:derived', to: 'derived-append-2', rel: 'HAS_CALLBACK' },
    { from: 'machine:base', to: 'base-slot-0', rel: 'HAS_CALLBACK' },
    { from: 'machine:base', to: 'base-slot-2', rel: 'HAS_CALLBACK' },
  ],
};

const composed = gameSubgraph(graph, 'test');
const callbacks = composed.nodes
  .filter(node => node.label === 'Callback')
  .map(node => node.id)
  .sort();

assert.deepEqual(callbacks, [
  'base-slot-2',
  'derived-append-2',
  'derived-slot-0',
  'derived-slot-1',
]);

const screen = composed.nodes.find(node => node.id === 'screen');
assert.deepEqual(
  screen?.props.screenRaw,
  [6_000_000, 384, 0, 256, 264, 16, 240],
  'a callback-only derived patch must not mask base screen timing',
);
assert.ok(
  !composed.nodes.some(node => node.id === 'base-pio'),
  'a derived device_remove must remove the inherited device',
);

// The Mark III removes the Master System's slot and adds its own under the
// same tag: the inherited slot goes, the derived config's own stays.
{
  const slots = gameSubgraph({
    ...graph,
    nodes: [
      { id: 'game:mk3', label: 'Game', props: {} },
      { id: 'machine:mk3', label: 'MachineConfig', props: { removedDevices: ['slot'] } },
      { id: 'machine:sms', label: 'MachineConfig', props: {} },
      { id: 'sms-slot', label: 'Device', props: { type: 'SMS_CART_SLOT', tag: 'slot', config: [] } },
      { id: 'mk3-slot', label: 'Device', props: { type: 'SG1000MK3_CART_SLOT', tag: 'slot', config: [] } },
    ],
    edges: [
      { from: 'game:mk3', to: 'machine:mk3', rel: 'USES_MACHINE' },
      { from: 'machine:mk3', to: 'machine:sms', rel: 'CALLS' },
      { from: 'machine:sms', to: 'sms-slot', rel: 'HAS_DEVICE' },
      { from: 'machine:mk3', to: 'mk3-slot', rel: 'HAS_DEVICE' },
    ],
  }, 'mk3').nodes.filter(node => node.label === 'Device').map(node => node.props.type);
  assert.deepEqual(slots, ['SG1000MK3_CART_SLOT'], 'a device re-added after device_remove must stay');
}

const lifecycleAst = new MameAstIndex(parseMameAst([{
  file: 'machine.cpp',
  source: `
MACHINE_RESET_MEMBER(test_state, common)
{
  common_reset();
}
MACHINE_RESET_MEMBER(test_state, test)
{
  MACHINE_RESET_CALL_MEMBER(common);
  machine_latch_w(0);
}
`,
}]));
assert.deepEqual(
  resolveMachineLifecycle(lifecycleAst, 'test_state', 'test', 'reset')
    .map(fn => fn.name),
  ['machine_reset_common', 'machine_reset_test'],
  'machine reset call members must execute base-first',
);

const modernLifecycleAst = new MameAstIndex(parseMameAst([{
  file: 'modern.cpp',
  source: `
void modern_state::machine_reset()
{
  m_mcu->set_input_line(INPUT_LINE_HALT, ASSERT_LINE);
}
`,
}]));
assert.deepEqual(
  resolveMachineLifecycle(modernLifecycleAst, 'modern_state', 'modern', 'reset')
    .map(fn => fn.name),
  ['machine_reset'],
  'modern virtual machine_reset overrides must apply to every selected machine config',
);

const inheritedLifecycleAst = new MameAstIndex(parseMameAst([{
  file: 'inherited.cpp',
  source: `
class base_state { };
class derived_state : public base_state { };
void base_state::machine_start()
{
  m_interrupt_timer = timer_alloc(FUNC(base_state::interrupt_callback), this);
}
void derived_state::machine_start()
{
  base_state::machine_start();
  initialise_derived_hardware();
}
`,
}]));
assert.deepEqual(
  resolveMachineLifecycle(inheritedLifecycleAst, 'derived_state', 'derived', 'start')
    .map(fn => `${fn.className}.${fn.name}`),
  ['base_state.machine_start', 'derived_state.machine_start'],
  'qualified base lifecycle calls must retain inherited setup in base-first order',
);

// A driver init's reset notifier, registered in a helper it calls, as Taito
// SJ's init_common does through reset_common: MAME calls it on every reset.
const notifierAst = new MameAstIndex(parseMameAst([{
  file: 'src/mame/test/notifier.cpp',
  source: `
class sj_state : public driver_device { };
void sj_state::reset_common() { m_soundlatch = 0xff; }
void sj_state::init_common()
{
  save_item(NAME(m_soundlatch));
  machine().add_notifier(MACHINE_NOTIFY_RESET, machine_notify_delegate(&sj_state::reset_common, this));
}
void sj_state::init_game()
{
  init_common();
}
`,
}]));
assert.deepEqual(
  driverResetNotifiers(notifierAst, 'sj_state', 'init_common();').map(fn => `${fn.className}.${fn.name}`),
  ['sj_state.reset_common'],
  'a reset notifier the init registers through a helper is lowered',
);

// MAME constructs the driver before starting it: a constructor body's own
// calls (sega_16bit_common_base's palette_init) run first, base class first.
const constructorAst = new MameAstIndex(parseMameAst([{
  file: 'src/mame/test/ctor.cpp',
  source: `
class base_state : public driver_device { };
class derived_state : public base_state { };
base_state::base_state(const machine_config &mconfig, device_type type, const char *tag)
  : driver_device(mconfig, type, tag)
{
  palette_init();
}
void base_state::palette_init() { m_ready = 1; }
derived_state::derived_state(const machine_config &mconfig, device_type type, const char *tag)
  : base_state(mconfig, type, tag)
{
}
`,
}]));
assert.deepEqual(
  driverConstructorCalls(constructorAst, 'derived_state').map(fn => `${fn.className}.${fn.name}`),
  ['base_state.palette_init'],
  'a base constructor body call must run as part of constructing the driver',
);

// A constructor overload whose body is one setter of several of its own
// parameters: adc0804.h's `adc0804_device(…, double r, double c) { set_rc(r, c); }`,
// with rescap.h's component values. Taken one parameter at a time it was
// dropped, Spy Hunter's ADC ran at a clock of 0 and never converted the pedal.
{
  const adc0804 = `class adc0804_device : public device_t
{
public:
	adc0804_device(const machine_config &mconfig, const char *tag, device_t *owner, u32 clock = 0);
	adc0804_device(const machine_config &mconfig, const char *tag, device_t *owner, double r, double c)
		: adc0804_device(mconfig, tag, owner, 0U)
	{
		set_rc(r, c);
	}
	void set_rc(double res, double cap) { m_res = res; m_cap = cap; }
};`;
  const rescap = 'constexpr double RES_K(double res) { return res * 1e3; }\nconstexpr double CAP_P(double cap) { return cap * 1e-12; }';
  const constructed = constructorConfigCalls('ADC0804(config, m_adc, RES_K(10), CAP_P(150));', 'adc0804_device', [adc0804, rescap], {});
  assert.deepEqual(constructed.calls, ['set_rc(10000,1.5e-10)'], 'a multi-parameter constructor setter is configuration');
  assert.equal(constructed.clockConsumed, true, 'the third argument is a setter value, not the clock');
}

{
  // The 315-5195 mapper re-points two finders at the processor it is handed.
  const mapper = `class sega_315_5195_mapper_device : public device_t
{
public:
	template <typename T>
	sega_315_5195_mapper_device(const machine_config &mconfig, const char *tag, device_t *owner, u32 clock, T &&cpu_tag)
		: sega_315_5195_mapper_device(mconfig, tag, owner, clock)
	{
		m_cpu.set_tag(std::forward<T>(cpu_tag));
		m_cpuregion.set_tag(std::forward<T>(cpu_tag));
	}
	sega_315_5195_mapper_device(const machine_config &mconfig, const char *tag, device_t *owner, u32 clock);
};`;
  const constructed = constructorConfigCalls('SEGA_315_5195_MEM_MAPPER(config, m_mapper, MASTER_CLOCK_10MHz, m_maincpu);',
    'sega_315_5195_mapper_device', [mapper], {});
  assert.deepEqual(constructed.finders, [
    { member: 'm_cpu', argument: 'm_maincpu' },
    { member: 'm_cpuregion', argument: 'm_maincpu' },
  ], 'a constructor forwarding its argument to finders names each');
}

{
  // System 16B's init_generic sets the ROM board unconditionally; a value
  // under an if is not the member's value from the start.
  assert.deepEqual(initMemberAssignments(`{
    m_romboard = ROM_BOARD_171_5521;
    if (flag) m_other = 3;
    m_tilemap_type = 2;
  }`, { ROM_BOARD_171_5521: 3 }), ['m_romboard=3', 'm_tilemap_type=2']);
}

assert.deepEqual(classStaticConstants([['segaic16_video_device', `
  static constexpr unsigned TILEMAP_HANGON = 0;
  static constexpr unsigned TILEMAP_16B = 2;
  static constexpr int MASK = 0x10'00 - 1;
  static constexpr char const *NAME = "x";`]]), {
  'segaic16_video_device::TILEMAP_HANGON': 0,
  'segaic16_video_device::TILEMAP_16B': 2,
  'segaic16_video_device::MASK': 0xfff,
}, 'a class\'s static constexpr integers by qualified name');

console.log('build.spec: derived callback shadowing and device patch composition passed');

// A driver init's constant machine work runs as its start handler: Paperboy's
// ties the TMS5220's /RS high and zeroes a member. ROM work, loops, conditions
// and delegate setters are not part of it.
assert.deepEqual(initMachineStatements(`
  uint8_t *cpu1 = memregion("maincpu")->base();
  for (int i = 0x10000; i < 0x90000; i += 0x20000)
  {
    memcpy(&cpu1[i + 0x08000], &cpu1[i], 0x8000);
    m_ignored = 1;
  }
  if (m_flag) m_alsoignored = 2;
  m_pedal_count = 0;
  m_tms5220->rsq_w(1);
  m_ssio->set_custom_input(1, 0x60, *this, FUNC(state::ip1_r));
  m_dynamic = m_other;
  { m_inlined = NMI; }
`, { NMI: -1 }), ['m_pedal_count = 0;', 'm_tms5220->rsq_w(1);', 'm_inlined = NMI;']);
console.log('build.spec: init machine statements passed');
