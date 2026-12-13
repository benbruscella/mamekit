import assert from 'node:assert/strict';
import { createStreamMixer, proportionalSides } from './runtime.ts';
import { STREAM_AUDIO_RATE } from './definition.ts';
import type { SoundRuntimeContext } from '../sound-runtime.ts';

// The stream mixer asks each device for the samples elapsed time is worth,
// through MAME's own `sound_stream` surface, and emits their routed sum.
type Surface = {
  samples(): number; sample_rate(): number; put(channel: number, index: number, value: number): number;
  fill(channel: number, value: number): void;
};
const mixer = (
  rates: Record<string, number>,
  render: (tag: string, surface: Surface) => void,
  deviceTime?: (tag: string) => number | undefined,
) => {
  let seconds = 0;
  const emitted: number[] = [];
  const calls: Record<string, (...args: number[]) => unknown> = {};
  const hooks = createStreamMixer({
    board: { execution: { cpus: [{ tag: 'cpu' }] } },
    calls,
    deviceTime,
    time: () => seconds,
    fraction: () => 0,
    bindDeviceCall: () => undefined,
    deviceStreamRate: (tag: string) => rates[tag],
    callDevice: (tag: string, _method: string, surface: Surface) => { render(tag, surface); return 0; },
  } as unknown as SoundRuntimeContext, Object.keys(rates).map(tag => ({ tag, gain: 0.5 })), sample => emitted.push(sample));
  return {
    emitted,
    calls,
    // A CPU slice that ends the frame, which mixes whatever it brought.
    advance(by: number) {
      seconds += by;
      hooks.tickCpu!('cpu', 1);
      hooks.endFrame!();
    },
    // A slice within a frame, which mixes once a batch is due.
    slice(by: number) {
      seconds += by;
      hooks.tickCpu!('cpu', 1);
    },
  };
};

// Within a frame the mix waits for a batch; the frame's end takes the rest.
// A device updating itself renders either way, so the samples are the same.
{
  const speaker = mixer({ speaker: STREAM_AUDIO_RATE }, (_tag, surface) => {
    for (let index = 0; index < surface.samples(); index++) surface.put(0, index, 1);
  });
  speaker.slice(10 / STREAM_AUDIO_RATE);
  assert.deepEqual(speaker.emitted, [], 'ten samples are not a batch');
  speaker.slice(300 / STREAM_AUDIO_RATE);
  assert.equal(speaker.emitted.length, 310, 'a batch mixes everything due');
  speaker.advance(5 / STREAM_AUDIO_RATE);
  assert.equal(speaker.emitted.length, 315, 'the frame end mixes the rest');
}

// A device at the speaker's rate renders one sample per output sample.
{
  const calls: number[] = [];
  const speaker = mixer({ speaker: STREAM_AUDIO_RATE }, (_tag, surface) => {
    calls.push(surface.samples());
    for (let index = 0; index < surface.samples(); index++) surface.put(0, index, 1);
  });
  speaker.advance(10 / STREAM_AUDIO_RATE);
  assert.deepEqual(calls, [10]);
  assert.deepEqual(speaker.emitted, Array(10).fill(0.5), 'each sample at its route gain');
}

// A chip that allocated its stream at its own clock steps once a native
// sample -- an NES cartridge's VRC6 runs at 1.79 MHz -- so it renders at that
// rate, and reaches the speaker through MAME's own resampler
// (audio_resampler_lofi): blocks of 1 + fs/ft native samples averaged, cubic
// interpolation between them, two source samples behind.
{
  const rendered: { count: number; rate: number }[] = [];
  const chip = mixer({ chip: STREAM_AUDIO_RATE * 4 }, (_tag, surface) => {
    rendered.push({ count: surface.samples(), rate: surface.sample_rate() });
    for (let index = 0; index < surface.samples(); index++) surface.put(0, index, 1);
  });
  chip.advance(3 / STREAM_AUDIO_RATE);
  assert.deepEqual(rendered, [{ count: 12, rate: STREAM_AUDIO_RATE * 4 }], 'four native samples per output sample');
  chip.advance(61 / STREAM_AUDIO_RATE);
  assert.deepEqual(chip.emitted.slice(0, 2), [0, 0], 'the resampler starts two source samples behind');
  for (const sample of chip.emitted.slice(8)) assert.ok(Math.abs(sample - 0.5) < 1e-6, `a held level settles at the route gain (MAME's tables are float32) (${sample})`);
}

// MAME's `stream.fill`, which a POKEY's sound_stream_update uses, and the
// device's set_output_gain over its route gain (Gauntlet's mixer_w).
{
  const pokey = mixer({ pokey: STREAM_AUDIO_RATE }, (_tag, surface) => surface.fill(0, 1));
  pokey.advance(2 / STREAM_AUDIO_RATE);
  pokey.calls['m_pokey.set_output_gain']!(-1, 0.5);
  pokey.advance(2 / STREAM_AUDIO_RATE);
  assert.deepEqual(pokey.emitted, [0.5, 0.5, 0.25, 0.25]);
}

// sound_stream::set_output_gain updates the stream only when the gain
// changes. A board that sets every chip's gain on each bank switch (Taito SJ)
// does it from the processor that runs first in the round: rendered up to its
// time each call, a chip the sound CPU has yet to write for that stretch was
// already past its writes.
{
  const rendered: number[] = [];
  const chip = mixer({ chip: STREAM_AUDIO_RATE }, (_tag, surface) => {
    rendered.push(surface.samples());
    surface.fill(0, 1);
  });
  chip.slice(10 / STREAM_AUDIO_RATE);
  chip.calls['m_chip.set_output_gain']!(0, 1);
  assert.deepEqual(rendered, [], 'the gain it already has renders nothing');
  chip.calls['m_chip.set_output_gain']!(0, 0.5);
  assert.deepEqual(rendered, [10], 'a new gain renders what the old one covered');
  chip.slice(10 / STREAM_AUDIO_RATE);
  chip.calls['m_chip.set_output_gain']!(0, 0.5);
  assert.deepEqual(rendered, [10], 'and set again, nothing more');
}

// A device the round runs after the CPUs is mixed only as far as it has run:
// what it has not reached yet may still change.
{
  let reached = 0;
  const pokey = mixer({ pokey: STREAM_AUDIO_RATE }, (_tag, surface) => surface.fill(0, 1), () => reached);
  pokey.advance(4 / STREAM_AUDIO_RATE);
  assert.deepEqual(pokey.emitted, [], 'nothing past where the device stands');
  reached = 3 / STREAM_AUDIO_RATE;
  pokey.advance(0);
  assert.equal(pokey.emitted.length, 3);
}

// A device's sides are its mono samples scaled whenever every output pans
// alike, so they are not resampled a second time; outputs panned apart keep
// sides of their own.
assert.deepEqual(proportionalSides({ tag: 'ay', gain: 0.25, stereo: [0.5, 0] }), [2, 0], 'wholly left');
assert.deepEqual(proportionalSides({ tag: 'ay', gain: 0.25, stereo: [0.25, 0.25] }), [1, 1], 'centred');
assert.deepEqual(proportionalSides({ tag: 'd', gain: 1, outputGains: [0.5, 0.5], stereo: [[1, 1], [0, 0]] }), [2, 0], 'every output panned alike');
assert.equal(proportionalSides({ tag: 'd', gain: 1, outputGains: [0.5, 0.5], stereo: [[1, 0], [0, 1]] }), undefined, 'outputs panned apart');
assert.equal(proportionalSides({ tag: 'd', gain: 1, outputGains: [0.5], stereo: [0.5, 0.5] }), undefined, 'a side gain for an output the mono mix routes nowhere');
assert.equal(proportionalSides({ tag: 'mono', gain: 1 }), undefined, 'a mono board has no sides');

console.log('speaker/runtime.spec: speaker-rate and native-rate streams mix at their route gains');

// A chip below the speaker's rate that only feeds another stream device --
// Berzerk's S14001A at 20-35 kHz into its FILTER_VOLUME -- is read by that
// device, resampled, at the speaker's rate. Never kept for its reader, the
// filter heard silence.
{
  let seconds = 0;
  const emitted: number[] = [];
  const chipSurface = { rate: 24000, outputs: 1, inputs: 0, samples: () => 0, put: (..._: number[]) => 0, add: (..._: number[]) => 0 };
  const hooks = createStreamMixer({
    board: { execution: { cpus: [{ tag: 'cpu' }] } },
    calls: {},
    time: () => seconds,
    fraction: () => 0,
    bindDeviceCall: () => undefined,
    deviceStreamRate: (tag: string) => (tag === 'chip' ? 24000 : STREAM_AUDIO_RATE),
    deviceStreams: (tag: string) => (tag === 'chip' ? [chipSurface] : []),
    callDevice: (tag: string, _method: string, surface: Surface & { get(input: number, index: number): number }) => {
      for (let index = 0; index < surface.samples(); index++) surface.put(0, index, tag === 'chip' ? 1 : surface.get(0, index));
      return 0;
    },
  } as unknown as SoundRuntimeContext, [
    { tag: 'chip', gain: 0 },
    { tag: 'filter', gain: 0.5, inputs: [{ tag: 'chip', output: -1, input: 0, gain: 1 }] },
  ], sample => emitted.push(sample));
  // The chip's stream starts with the first frame, as a board's does.
  seconds = 1 / STREAM_AUDIO_RATE;
  hooks.tickCpu!('cpu', 1);
  hooks.endFrame!();
  seconds = 0.05;
  hooks.tickCpu!('cpu', 1);
  hooks.endFrame!();
  assert.ok(emitted.length >= 2000, 'the frame mixed');
  assert.ok(Math.abs(emitted.at(-1)! - 0.5) < 1e-6, `the filter passes its slow feeder (${emitted.at(-1)})`);
}

// A processor later in the round has not run the stretch the first one just
// finished: the mix reaches only as far as every processor has (settledTime),
// so the writes it still has to make land on streams not yet rendered (#255).
{
  let seconds = 0;
  let settled = 0;
  const emitted: number[] = [];
  const hooks = createStreamMixer({
    board: { execution: { cpus: [{ tag: 'maincpu' }, { tag: 'soundcpu' }] } },
    calls: {},
    time: () => seconds,
    settledTime: () => settled,
    fraction: () => 0,
    bindDeviceCall: () => undefined,
    deviceStreamRate: () => STREAM_AUDIO_RATE,
    callDevice: (_tag: string, _method: string, surface: Surface) => {
      for (let index = 0; index < surface.samples(); index++) surface.put(0, index, 1);
      return 0;
    },
  } as unknown as SoundRuntimeContext, [{ tag: 'dac', gain: 1 }], sample => emitted.push(sample));
  seconds = 600 / STREAM_AUDIO_RATE;
  hooks.tickCpu!('maincpu', 1);
  assert.equal(emitted.length, 0, 'the first processor\'s slice mixes nothing the second has not reached');
  settled = 600 / STREAM_AUDIO_RATE;
  hooks.tickCpu!('soundcpu', 1);
  assert.equal(emitted.length, 600, 'the last processor\'s slice mixes the round');
}

// A stereo board mixes each device's outputs into a left and a right at its
// side gains, beside the mono mix, which keeps its own gains.
{
  let seconds = 0;
  const emitted: [number, number | undefined, number | undefined][] = [];
  const hooks = createStreamMixer({
    board: { execution: { cpus: [{ tag: 'cpu' }] } },
    calls: {},
    time: () => seconds,
    fraction: () => 0,
    bindDeviceCall: () => undefined,
    deviceStreamRate: () => STREAM_AUDIO_RATE,
    callDevice: (_tag: string, _method: string, surface: Surface) => {
      for (let index = 0; index < surface.samples(); index++) {
        surface.put(0, index, 0.5);
        surface.put(1, index, -0.25);
      }
      return 0;
    },
  } as unknown as SoundRuntimeContext, [{ tag: 'dsp', gain: 1, outputGains: [0.5, 0.5], stereo: [[1, 0], [0, 1]] }],
  (sample, _frac, left, right) => emitted.push([sample, left, right]));
  seconds = 4 / STREAM_AUDIO_RATE;
  hooks.tickCpu!('cpu', 1);
  hooks.endFrame!();
  assert.deepEqual(emitted, Array(4).fill([0.125, 0.5, -0.25]), 'output 0 is the left, output 1 the right, the mono their mean');
}

// A netlist's stream inputs, as MAME's netlist sound device takes them: a
// stub solver records each input sample it is handed, on which channel and at
// what netlist time.
const netlistRun = (frames: number, rendered: Record<string, number> = {}, ymRate = 62500) => {
  let seconds = 0;
  const handed: { channel: number; value: number; tick: number }[] = [];
  const rates: Record<string, number> = { ym: ymRate, upd: 160000 };
  const solver = {
    outputGain: 1,
    set: (channel: number, value: number, at: number) => handed.push({ channel, value, tick: Math.round(at * 1e10) }),
    read: () => 0,
  };
  const hooks = createStreamMixer({
    board: { execution: { cpus: [{ tag: 'cpu' }] } },
    calls: {},
    time: () => seconds,
    fraction: () => 0,
    bindDeviceCall: () => undefined,
    deviceStreamRate: (tag: string) => rates[tag],
    // The YM's samples are numbered from one, so a lost or repeated one shows.
    callDevice: (tag: string, _method: string, surface: Surface) => {
      const first = rendered[tag] ?? 0;
      rendered[tag] = first + surface.samples();
      for (let index = 0; index < surface.samples(); index++) {
        for (let output = 0; output < (tag === 'ym' ? 2 : 1); output++) surface.put(output, index, tag === 'ym' ? first + index + 1 : 0.5);
      }
      return 0;
    },
  } as unknown as SoundRuntimeContext, [{ tag: 'ym', gain: 1 }, { tag: 'upd', gain: 1 }], () => undefined, {
    solver: solver as never,
    feeds: [
      { tag: 'ym', output: 0, input: 0, gain: 1 },
      { tag: 'ym', output: 1, input: 1, gain: 1 },
      { tag: 'upd', output: 0, input: 2, gain: 1 },
    ],
  });
  // Frames of 1/60 s end the mix inside the netlist's 50 Hz blocks.
  for (let frame = 0; frame < frames; frame++) {
    seconds += 1 / 60;
    hooks.tickCpu!('cpu', 1);
    hooks.endFrame!();
  }
  // A driver write into the netlist at `at` (NETLIST_LOGIC_INPUT's sync).
  write = (at: number) => { seconds = at; hooks.renderTo!(at); };
  return handed;
};
let write = (_at: number): void => undefined;

// Every input tick in a block is handed a sample: MAME runs a netlist block
// whole, its inputs rendered through the block's end. Run to wherever each
// frame's mix stood, the ticks past the samples rendered so far set nothing,
// and Altered Beast's YM2151 lost one at every frame and register write.
{
  const handed = netlistRun(30).filter(entry => entry.channel === 0);
  const ticks = handed.map(entry => entry.tick);
  const expected = Array.from({ length: ticks.length }, (_unused, index) => 208333 + index * 160000);
  assert.ok(ticks.length >= 29000, `the blocks done in half a second handed over (${ticks.length})`);
  assert.deepEqual(ticks, expected, 'one sample handed at each YM tick, none lost at a frame end');
}

// Ticks due at the same netlist time run as MAME's queue runs them
// (timed_queue_linear::push): the one queued last first. The UPD7759's
// 160 kHz and the YM2151's 62.5 kHz tick together every 200 us; the UPD's
// tick was queued later each time, and at the first, the inputs queued at
// reset in channel order put channel 2 last in, so first out.
{
  const handed = netlistRun(6);
  const byTick = new Map<number, number[]>();
  for (const entry of handed) (byTick.get(entry.tick) ?? byTick.set(entry.tick, []).get(entry.tick)!).push(entry.channel);
  const ties = [...byTick].filter(([, channels]) => channels.includes(0) && channels.includes(2));
  assert.ok(ties.length > 100, `the two clocks meet (${ties.length} times)`);
  for (const [tick, channels] of ties) {
    assert.ok(channels.indexOf(2) < channels.indexOf(0), `at ${tick} the UPD7759's tick runs before the YM2151's`);
  }
}
// Before the first block ends (20 ms) the netlist runs nothing, and nothing
// renders its inputs: a frame in, Scramble's AYs had been rendered to block
// 0's end, ahead of every write the sound CPU had still to make.
{
  const rendered: Record<string, number> = {};
  assert.deepEqual(netlistRun(1, rendered), [], 'no input handed over a frame in');
  assert.deepEqual(rendered, {}, 'no feeder rendered before the first block ends');
}
// A write into the netlist just past a block's end cuts the next block
// there: its inputs are rendered through the write, not to that block's end.
{
  const rendered: Record<string, number> = {};
  netlistRun(2, rendered);
  const before = rendered.ym ?? 0;
  write(0.0405);
  const through = Math.floor(0.0405 * 62500) + 1;
  assert.ok((rendered.ym ?? 0) <= through, `the YM rendered through the write (${rendered.ym} of ${through}), from ${before}`);
}
// A block's first input tick is handed the block's first sample: the sample
// after the one its update fell in. The clock's truncated period drifts round
// the blocks, and where a block's last tick ran past its samples (it sets
// nothing), that tick had used up the next block's first: at an AY's 223,721
// Hz every few blocks, and kungfum's AY went in a period late at 20.18 s.
{
  const rate = 223721;
  const step = Math.floor(1e10 / rate);
  const handed = netlistRun(60, {}, rate).filter(entry => entry.channel === 0);
  const byTick = new Map(handed.map(entry => [entry.tick, entry.value]));
  const late: string[] = [];
  for (let block = 1; block < 49; block++) {
    const tick = 208333 + Math.ceil((block * 2e8 - 208333) / step) * step;
    // Samples are numbered from one: the block's first is its update's sample, plus one.
    const first = Math.floor(block * rate / 50) + 2;
    if (byTick.get(tick) !== first) late.push(`block ${block}: ${byTick.get(tick)} for ${first}`);
  }
  assert.deepEqual(late, [], 'each block\'s first tick takes its first sample');
}
// Consecutive driver writes inside the same 50 Hz block each close their cut
// block immediately (netlist_mame_stream_output_device::buffer_reset) instead
// of letting the next write overwrite `cut` before `since` resets (#348).
{
  const readTimes: number[] = [];
  const context = {
    calls: {} as Record<string, (...args: number[]) => number>,
    state: {} as Record<string, unknown>,
    board: { execution: { cpus: [] } },
    soundWrite: () => {},
    bindDeviceCall: () => {},
    time: () => 0,
    fraction: () => 0,
  };
  const solver = {
    outputGain: 1,
    set: () => {},
    read: (at: number) => { readTimes.push(Math.round(at * 1e10)); return 0; },
    writeLogic: () => {},
    writeParam: () => {},
    writeUnchanged: () => false,
  } as never;
  const mixer = createStreamMixer(context as never, [], () => {}, {
    solver,
    rate: 48000,
    feeds: [],
  });
  // First 50 Hz block ends at sample 960 (0.02 s). Two writes inside the next
  // block (at 570 samples and 574 samples in): after the first write at sample
  // 1530 closes its block, sample 1532 must measure from sample 1530's exact
  // tick (not from sample 960, which would have lost 572/3 = 190 ticks).
  mixer.renderTo!(1530.25 / 48000);
  readTimes.length = 0;
  mixer.renderTo!(1534.25 / 48000);
  const sample1530Tick = Math.floor((1530 * 1e10) / 48000);
  // Sample 1532 is 2 samples after sample 1530: limit = sample1530Tick + 2 * 208333, read at limit - 1.5.
  assert.equal(readTimes[1], sample1530Tick + 2 * 208333 - 1, 'second cut block measures sample limits from first cut\'s end');
}
console.log('speaker/runtime.spec: netlist input ticks: whole blocks, queue order, nothing before the first block, a cut, a block\'s first input, consecutive cuts');
