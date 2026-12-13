/**
 * The first bus access at which a generated machine leaves MAME, per
 * processor, found without being told where to look.
 *
 *   mamekit diverge <target> [<title>] [options]
 *
 *   --frames a-b         tap these frames instead of finding them from RAM
 *   --until N            how far the RAM search runs (default 1800 frames)
 *   --input none|start|contract, --scenario <id>
 *                        the run's input, as `mamekit against` takes them
 *   --io cpu:a-b[:rw]    tap these ranges instead of the board's own (repeatable, hex)
 *   --show               print the ranges it would tap, and stop
 *   --context N          agreed accesses printed before each difference (default 6)
 *   --list all|<cpu>     print every tapped access of the window, MAME's and ours
 *                        paired in order with both times and the cycles between
 *                        them, for every processor or the one named
 *   --around N           with --list, only the accesses within N of one that
 *                        differs, or that is more than two cycles apart in time
 *   --watch cpu[,cpu]    log each named processor's PC with every tapped access,
 *                        on both sides (a hosted MCU by its device path, mcu:mcu):
 *                        where it stood when another processor touched the bus,
 *                        which tells MAME's rounds apart. MAME runs again for it
 *                        (oracle-watch.lua; the cached plain runs are kept)
 *   --rounds             run MAME's side on the instrumented build (`mamekit
 *                        trace <target>` makes it) and print what MAME's core
 *                        did around the first difference: each scheduler
 *                        round with its base and target, the cycles every
 *                        device ran in it, the timers that fired and were
 *                        armed, synchronizes, input lines, interrupt
 *                        acknowledges and the screen's VBLANK. The whole
 *                        window's trace is kept as mame-trace.txt
 *   --rounds-before US, --rounds-after US
 *                        how much of it to print, in microseconds of machine
 *                        time (default: back to the last access both sides
 *                        agree on, at most 200; and 5 after)
 *   --events             also on the instrumented build: what MAME's core
 *                        did against what ours did, event by event -- each
 *                        timer's firings, each input line reaching a
 *                        processor, each interrupt acknowledged, each VBLANK
 *                        edge -- and the first that differs, with its time on
 *                        both sides. Use it for "why did this happen an
 *                        instruction late"
 *   --draws              also on the instrumented build: every gfx element
 *                        and tilemap drawn in each frame of the window,
 *                        MAME's against ours in drawing order, and the first
 *                        that differs (its code, colour, flip, position, zoom
 *                        or scroll). Use it where pictures differ and RAM
 *                        does not
 *   --state              also on the instrumented build: every member of the
 *                        machine, MAME's beside ours by device tag and member
 *                        name, at each frame of the window. Prints the
 *                        members that come to differ and the frame they do,
 *                        which names the chip a difference is in. What
 *                        already differs at the window's first frame is
 *                        counted, not listed (--state-all lists it)
 *   --trace-what list    what the trace records: round,timer,arm,line,screen,
 *                        suspend,port (default: all but port)
 *
 * Both sides' access logs are kept in .cache/compare/diverge/<target>/
 * (mame-io.txt, ours-io.txt: `frame kind tap address data seconds [tag=pc ...]`).
 *
 * Which ranges: read from the generated board's address maps
 * (diverge-plan.ts). On a board of several processors, every device more than
 * one of them reaches (latches, sound chips, shared RAM devices), every share
 * more than one maps, and every control register (bank, latch, reset, IRQ,
 * NMI, acknowledge, sound command); on a board of one, every device handler
 * and control register. Mirrors are tapped too.
 *
 * Which frames: one `mamekit against --ram` run gives the first frame whose
 * RAM differs from MAME's (MAME's side from the cache when it has run
 * before). The frames up to it are tapped on both sides; when the first
 * differing access is in the window's first frame, the cause may be earlier,
 * so the window is widened back, doubling, up to three times.
 *
 * What it prints: per processor, the first access that differs in kind,
 * address or value, or in time by more than two of its cycles, with the
 * accesses before it that both sides agree on; then which processor left
 * MAME first.
 */

import { spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { gameOutputDir } from '../../src/gen/output-layout.ts';
import type { ShellConfig } from '../../src/runtime/shell.ts';
import { readAccesses, type IoAccess } from './compare.ts';
import { compareByCpu, divergeRanges, earliest, pairAccesses, TIME_TOLERANCE_CYCLES, type CpuDivergence, type DivergeTap } from './diverge-plan.ts';
import { projectRoot } from './mame-side.ts';
import { parseIoTap } from './plan.ts';
import { cliEntry, reportRoot } from './paths.ts';
import { loadGenerationGameContracts } from '../../src/games/contracts.ts';
import { mameSourceDir } from '../../src/paths.ts';
import { describeTraceEvent, parseTrace, sourceVersion, traceAround, traceBinary } from './mame-trace.ts';
import { compareDraws, parseDraws } from './draw-diff.ts';
import { compareEvents, coreEvents } from './event-diff.ts';
import { compareState, newDifferences, parseMameState, parseOurState, type StateComparison } from './state-diff.ts';
import type { RunReport } from './report.ts';

const argv = process.argv.slice(2);
const valued = new Set(['--frames', '--until', '--input', '--scenario', '--io', '--watch', '--context', '--list', '--around', '--dist', '--rounds-before', '--rounds-after', '--trace-what']);
const positional: string[] = [];
const options = new Map<string, string[]>();
for (let index = 0; index < argv.length; index++) {
  const arg = argv[index]!;
  if (!arg.startsWith('--')) { positional.push(arg); continue; }
  options.set(arg, [...options.get(arg) ?? [], valued.has(arg) ? argv[++index]! : '']);
}
const option = (name: string) => options.get(name)?.at(-1);
const [target, title] = positional;
if (!target) {
  console.error('usage: mamekit diverge <target> [<title>] [--frames a-b] [--until N] [--input none|start|contract] [--show]');
  process.exit(2);
}

const dist = resolve(projectRoot, option('--dist') ?? 'dist');
function loadConfig(): ShellConfig {
  for (const category of ['arcade', 'consoles', 'computers']) {
    const path = join(gameOutputDir(dist, category as never, target!), 'config.json');
    if (existsSync(path)) return JSON.parse(readFileSync(path, 'utf8')) as ShellConfig;
  }
  throw new Error(`${target} is not generated in ${relative(projectRoot, dist) || '.'}`);
}
const config = loadConfig();

const taps: DivergeTap[] = options.has('--io')
  ? options.get('--io')!.map(spec => {
    const { tag, space, lo, hi } = parseIoTap(spec);
    return { tag, ...(space ? { space } : {}), lo, hi, why: ['named'] };
  })
  : divergeRanges(config);
const hex = (value: number) => value.toString(16);
console.log(`${target}: tapping ${taps.length} ranges on ${new Set(taps.map(tap => tap.tag)).size} processors`);
const where = (tap: DivergeTap) => `${tap.tag}${tap.space ? `:${tap.space}` : ''}`;
for (const tap of taps) console.log(`  ${where(tap).padEnd(12)} ${hex(tap.lo)}-${hex(tap.hi)}  ${tap.why.join(', ')}`);
if (options.has('--show')) process.exit(0);
if (!taps.length) {
  console.error(`${target}'s maps name no device or control register to tap; name ranges with --io <cpu>:<start>-<end>`);
  process.exit(2);
}

// --- running `mamekit against` --------------------------------------------

const scratch = join(reportRoot, 'diverge', target);
mkdirSync(scratch, { recursive: true });
const shared = [
  ...(title ? [title] : []),
  ...(option('--input') ? ['--input', option('--input')!] : []),
  ...(option('--scenario') ? ['--scenario', option('--scenario')!] : []),
  ...(option('--dist') ? ['--dist', option('--dist')!] : []),
];

// The instrumented MAME, for --rounds: built by `mamekit trace`, never the
// oracle a baseline is recorded with, and never cached as one.
const tracePath = join(scratch, 'mame-trace.txt');
let traceMame: string | undefined;
if (options.has('--rounds') || options.has('--draws') || options.has('--events') || options.has('--state') || options.has('--state-all')) {
  const contract = (await loadGenerationGameContracts()).find(candidate => candidate.game === target);
  const driver = (contract as { driver?: string } | undefined)?.driver;
  if (!driver) throw new Error(`${target} has no acceptance contract naming its driver`);
  traceMame = traceBinary(sourceVersion(mameSourceDir(projectRoot)), driver);
  if (!existsSync(traceMame)) {
    console.error(`--rounds, --events, --draws and --state need the instrumented MAME for ${driver}; build it with: mamekit trace ${target}`);
    process.exit(2);
  }
}

function against(args: string[], name: string, environment: Record<string, string> = {}): Promise<RunReport> {
  const out = join(scratch, `${name}.json`);
  rmSync(out, { force: true });
  return new Promise((done, fail) => {
    const child = spawn(process.execPath, [cliEntry, 'against', target!, ...shared, ...args, '--out', out],
      { cwd: projectRoot, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ...environment } });
    let output = '';
    child.stdout.on('data', chunk => { output += chunk; });
    child.stderr.on('data', chunk => { output += chunk; });
    child.on('close', status => {
      if (!existsSync(out)) {
        fail(new Error(`mamekit against exited ${status}: ${output.trim().split('\n').slice(-3).join(' | ')}`));
        return;
      }
      const runs = Object.values(JSON.parse(readFileSync(out, 'utf8')) as Record<string, RunReport>);
      done(runs[0]!);
    });
  });
}

function failure(run: RunReport): string | undefined {
  return run.ours?.error ? `ours: ${run.ours.error}` : run.mameError ? `MAME: ${run.mameError}` : undefined;
}

// --- which frames ------------------------------------------------------------

let window: { from: number; to: number; offset: number };
if (option('--frames')) {
  const [from, to] = option('--frames')!.split('-').map(Number);
  window = { from: from!, to: to ?? from!, offset: 0 };
} else {
  const until = Number(option('--until') ?? 1800);
  console.log(`\nfinding the first frame whose RAM differs (to frame ${until})...`);
  const ram = await against(['--ram', '--ram-frames', `1-${until}`, '--frames', String(until)], 'ram');
  if (failure(ram)) throw new Error(failure(ram));
  const first = ram.ram?.firstDivergence;
  if (!first) {
    console.log(`RAM is MAME's at every frame to ${until}${ram.mameCached ? " (MAME's side from the cache)" : ''}. ` +
      'Name a window to tap anyway: --frames a-b, or search further: --until N');
    process.exit(0);
  }
  console.log(`RAM first differs at our frame ${first.frame} (MAME ${first.mame}), ${first.bytes} bytes: ` +
    first.addresses.slice(0, 6).map(entry => `${entry.cpu}:${entry.address}`).join(' '));
  window = { from: Math.max(1, first.frame - 2), to: first.frame, offset: first.mame - first.frame };
}

// --- tapping -----------------------------------------------------------------

const clocks = Object.fromEntries(config.board.cpus.map(cpu => [cpu.tag, Number((cpu as { clock?: number }).clock ?? 0)]));
const ioArgs = [
  ...taps.flatMap(tap => ['--io', `${where(tap)}:${hex(tap.lo)}-${hex(tap.hi)}:rw`]),
  ...(options.get('--watch') ?? []).flatMap(watch => ['--io-watch', watch]),
];

const wantsState = options.has('--state') || options.has('--state-all');
let stateFrames: { frame: number; comparison: StateComparison }[] = [];

async function tapWindow(from: number, to: number, offset: number): Promise<{ result: CpuDivergence[]; mame: IoAccess[]; ours: IoAccess[] }> {
  // The trace covers the tapped frames and one either side, in machine time.
  const refresh = config.board.screen.refresh;
  rmSync(tracePath, { force: true });
  const traced: Record<string, string> = traceMame ? {
    MAMEKIT_TRACE: tracePath,
    MAMEKIT_TRACE_FROM: String(Math.max(0, (from + offset - 2) / refresh)),
    MAMEKIT_TRACE_TO: String((to + offset + 1) / refresh),
    ...(option('--trace-what') ? { MAMEKIT_TRACE_WHAT: option('--trace-what')! }
      : options.has('--draws') ? { MAMEKIT_TRACE_WHAT: 'round,timer,arm,line,screen,suspend,draw' } : {}),
  } : {};
  const run = await against([...ioArgs, '--io-frames', `${from}-${to}`, ...(offset ? ['--io-offset', String(offset)] : []),
    '--frames', String(to), '--keep', ...(traceMame ? ['--mame', traceMame, '--no-mame-cache'] : []),
    ...(wantsState ? ['--state-frames', `${from}-${to}`] : []),
    ...(options.has('--events') ? ['--events-frames', `${from}-${to}`] : []),
    ...(options.has('--draws') ? ['--draws-frames', `${from}-${to}`] : [])], `io-${from}-${to}`, traced);
  if (failure(run)) throw new Error(failure(run));
  if (!run.workDir) throw new Error('mamekit against kept no captures');
  const mame = readAccesses(join(run.workDir, 'mame-io.txt'));
  const ours = readAccesses(join(run.workDir, 'ours-io.txt'));
  for (const name of ['mame-io.txt', 'ours-io.txt']) {
    if (existsSync(join(run.workDir, name))) copyFileSync(join(run.workDir, name), join(scratch, name));
  }
  for (const name of ['ours-events.txt', 'ours-draws.txt']) {
    if (existsSync(join(run.workDir, name))) copyFileSync(join(run.workDir, name), join(scratch, name));
  }
  stateFrames = [];
  if (wantsState) {
    for (let frame = from; frame <= to; frame++) {
      const theirs = join(run.workDir, `state-${frame + offset}.txt`);
      const mine = join(run.workDir, `ours-state-${frame}.txt`);
      if (!existsSync(theirs) || !existsSync(mine)) continue;
      copyFileSync(theirs, join(scratch, `mame-state-${frame}.txt`));
      copyFileSync(mine, join(scratch, `ours-state-${frame}.txt`));
      stateFrames.push({ frame, comparison: compareState(parseMameState(readFileSync(theirs, 'utf8')), parseOurState(readFileSync(mine, 'utf8'))) });
    }
  }
  rmSync(run.workDir, { recursive: true, force: true });
  return { result: compareByCpu(mame, ours, taps, clocks, Number(option('--context') ?? 6)), mame, ours };
}

let tapped = await tapWindow(window.from, window.to, window.offset);
for (let widen = 0; widen < 3 && !option('--frames'); widen++) {
  const first = earliest(tapped.result)?.first;
  const frame = first?.ours?.frame ?? first?.mame?.frame;
  if (window.from <= 1 || frame === undefined || frame > window.from) break;
  const length = window.to - window.from + 1;
  window = { ...window, from: Math.max(1, window.from - length * 2) };
  console.log(`the first difference is in the window's first frame; widening back to frame ${window.from}...`);
  tapped = await tapWindow(window.from, window.to, window.offset);
}

// --- the result ---------------------------------------------------------------

const signedCycles = (cycles: number) => `${cycles > 0 ? '+' : ''}${cycles}`;

const pcs = (entry: IoAccess) => entry.watch
  ? Object.entries(entry.watch).map(([tag, pc]) => ` ${tag}@${pc}`).join('')
  : '';
const access = (entry: IoAccess | undefined) => entry
  ? `${entry.kind} ${entry.address}=${entry.data} (frame ${entry.frame}${entry.time === undefined ? '' : `, ${(entry.time * 1e6).toFixed(3)} us`})${pcs(entry)}`
  : 'nothing';
console.log(`\nframes ${window.from}-${window.to} (MAME's ${window.from + window.offset}-${window.to + window.offset}): ` +
  `${tapped.mame.length} MAME / ${tapped.ours.length} ours accesses`);
for (const cpu of tapped.result) {
  // A word on one side against the other's two bytes is the same access (8.4).
  const widths = cpu.widths ? `; ${cpu.widths} word access(es) one side made as two bytes, taken as one` : '';
  if (!cpu.first) {
    console.log(`  ${cpu.tag}: identical, ${cpu.mame} accesses${widths}`);
    continue;
  }
  const { first } = cpu;
  const why = first.reason === 'time' ? `${first.cycles} cycles late` : first.reason === 'missing' ? 'one side stops' : 'differs';
  console.log(`  ${cpu.tag}: access #${first.index} ${why}` + (first.cycles !== undefined && first.reason !== 'time' ? ` (${first.cycles} cycles apart)` : '') + widths);
  console.log(`    MAME ${access(first.mame)}`);
  console.log(`    ours ${access(first.ours)}`);
  if (first.before.length) {
    console.log('    before, agreed:');
    for (const entry of first.before) console.log(`      ${access(entry)}`);
  }
}
const listing = option('--list');
if (listing) {
  const tags = listing === 'all' ? tapped.result.map(cpu => cpu.tag) : [listing];
  for (const tag of tags) {
    if (!taps.some(tap => tap.tag === tag)) throw new Error(`--list ${tag}: no range on ${tag} is tapped`);
    const rows = pairAccesses(tapped.mame, tapped.ours, taps, clocks, tag);
    console.log(`\n${tag}: every access, MAME | ours | cycles ours is later`);
    const side = (entry: IoAccess | undefined) => entry
      ? `${entry.kind} ${entry.address}=${entry.data} f${entry.frame}${entry.time === undefined ? '' : ` ${(entry.time * 1e6).toFixed(3)}`}${pcs(entry)}`
      : '-';
    const around = option('--around') === undefined ? Infinity : Number(option('--around'));
    const marked = rows.flatMap(row => row.differs || Math.abs(row.cycles ?? 0) > TIME_TOLERANCE_CYCLES ? [row.index] : []);
    const near = (index: number) => around === Infinity || marked.some(at => Math.abs(at - index) <= around);
    let skipped = false;
    for (const row of rows) {
      if (!near(row.index)) { skipped = true; continue; }
      if (skipped) console.log('     ...');
      skipped = false;
      const width = options.has('--watch') ? 52 : 36;
      console.log(`  ${row.differs ? '*' : ' '}${String(row.index).padStart(5)}  ${side(row.mame).padEnd(width)} ${side(row.ours).padEnd(width)} ` +
        (row.cycles === undefined ? '' : signedCycles(row.cycles)));
    }
  }
}
console.log(`\naccess logs: ${relative(projectRoot, scratch)}/mame-io.txt, ours-io.txt`);
const lead = earliest(tapped.result);
if (wantsState) {
  if (!stateFrames.length) {
    console.log('\nno state was written: is the instrumented MAME built from the current tools/mame-patches?');
  } else {
    const { standing, news } = newDifferences(stateFrames);
    const first = stateFrames[0]!;
    const show = (difference: StateComparison['differences'][number]) =>
      `    ${difference.tag || '(driver)'} ${difference.name}${difference.count > 1 || difference.index ? `[${difference.index}]` : ''}: ` +
      `MAME ${difference.mame}  ours ${difference.ours}${difference.count > 1 ? `  (${difference.count} values differ)` : ''}`;
    console.log(`\nstate, member by member: ${first.comparison.compared} members compared at each of ${stateFrames.length} frames ` +
      `(${first.comparison.unmatched} of MAME's have no counterpart of ours)`);
    console.log(`  frame ${first.frame}: ${standing.length} already differ${options.has('--state-all') || !standing.length ? '' : ' (--state-all lists them)'}`);
    if (options.has('--state-all')) for (const difference of standing) console.log(show(difference));
    if (!news.length) console.log('  no member comes to differ in the window');
    for (const entry of news) {
      console.log(`  frame ${entry.frame}: ${entry.differences.length} come to differ`);
      for (const difference of entry.differences.slice(0, 40)) console.log(show(difference));
      if (entry.differences.length > 40) console.log(`    ... and ${entry.differences.length - 40} more`);
    }
    console.log(`  both sides' files: ${relative(projectRoot, scratch)}/mame-state-<frame>.txt, ours-state-<frame>.txt`);
  }
}
if (options.has('--draws')) {
  const oursPath = join(scratch, 'ours-draws.txt');
  if (!existsSync(tracePath) || !existsSync(oursPath)) {
    console.log('\nno draws to compare: MAME or our side wrote none');
  } else {
    // A frame's draws are numbered by the frames finished before it.
    const result = compareDraws(parseDraws(readFileSync(tracePath, 'utf8')), parseDraws(readFileSync(oursPath, 'utf8')), window.offset);
    console.log(`\ndraw calls, MAME's against ours: ${result.identical} of ${result.frames} frames draw the same things in the same order`);
    for (const difference of result.differences.slice(0, 6)) {
      console.log(`  frame ${difference.frame + 1}: draw ${difference.index + 1} differs (MAME made ${difference.counts[0]} draws, ours ${difference.counts[1]})`);
      console.log(`    MAME ${difference.mame ?? '(no more draws)'}`);
      console.log(`    ours ${difference.ours ?? '(no more draws)'}`);
    }
    if (!result.frames) console.log('  no frame of the window has draws on both sides (a screen drawn pixel by pixel makes none)');
    console.log(`  both sides: ${relative(projectRoot, tracePath)}, ${relative(projectRoot, oursPath)}`);
  }
}
if (options.has('--events')) {
  const oursPath = join(scratch, 'ours-events.txt');
  if (!existsSync(tracePath) || !existsSync(oursPath)) {
    console.log('\nno events to compare: MAME or our side wrote none');
  } else {
    // MAME's trace covers a frame either side of the window; ours is the window.
    const mine = coreEvents(parseTrace(readFileSync(oursPath, 'utf8')));
    // A loop, not a spread: a window of tens of thousands of events
    // overflows the stack as arguments.
    let from = Infinity;
    let to = -Infinity;
    for (const event of mine) {
      if (event.time < from) from = event.time;
      if (event.time > to) to = event.time;
    }
    const theirs = coreEvents(parseTrace(readFileSync(tracePath, 'utf8'))).filter(event => event.time >= from - 1e-9 && event.time <= to + 1e-9);
    const result = compareEvents(theirs, mine);
    const micros = (seconds: number) => `${(seconds * 1e6).toFixed(3)} us`;
    console.log(`\ncore events, MAME's against ours: ${result.compared} agree in ${result.streams} streams` +
      (result.differences.length ? `; ${result.differences.length} streams differ, earliest first` : '; none differs'));
    for (const difference of result.differences.slice(0, 8)) {
      const { mame: a, ours: b } = difference;
      const what = difference.reason === 'missing' ? (a ? 'ours has no such event' : 'MAME has no such event')
        : difference.reason === 'time' ? `ours is ${((b!.time - a!.time) * 1e6).toFixed(3)} us ${b!.time > a!.time ? 'late' : 'early'}`
          : `MAME ${a!.detail}, ours ${b!.detail}`;
      console.log(`  ${difference.stream}, occurrence ${difference.index + 1}: ${what}`);
      if (a) console.log(`    MAME ${micros(a.time)} ${a.detail}`);
      if (b) console.log(`    ours ${micros(b.time)} ${b.detail}`);
      for (const before of difference.before) console.log(`      agreed before: ${micros(before.time)} ${before.detail}`);
    }
    if (result.onlyMame.length) console.log(`  only MAME writes: ${result.onlyMame.join(', ')}`);
    if (result.onlyOurs.length) console.log(`  only ours writes: ${result.onlyOurs.join(', ')}`);
    console.log(`  both sides: ${relative(projectRoot, tracePath)}, ${relative(projectRoot, oursPath)}`);
  }
}
if (traceMame && options.has('--rounds')) {
  if (!existsSync(tracePath)) {
    console.log('\nMAME wrote no trace: is the binary built from the current tools/mame-patches?');
  } else {
    const events = parseTrace(readFileSync(tracePath, 'utf8'));
    const at = lead?.first?.mame?.time ?? lead?.first?.ours?.time;
    console.log(`\nMAME's trace of the window: ${relative(projectRoot, tracePath)} (${events.length} events)`);
    if (at !== undefined) {
      const agreed = lead!.first!.before.at(-1)?.time;
      const before = option('--rounds-before') !== undefined ? Number(option('--rounds-before')) * 1e-6
        : Math.min(200e-6, Math.max(20e-6, agreed === undefined ? 0 : at - agreed + 2e-6));
      const after = Number(option('--rounds-after') ?? 5) * 1e-6;
      console.log(`what MAME did around the first difference (${(at * 1e6).toFixed(3)} us):`);
      for (const event of traceAround(events, at, before, after)) console.log(`  ${describeTraceEvent(event)}`);
    }
  }
}
console.log(lead
  ? `\n${lead.tag} leaves MAME first: ${access(lead.first!.mame ?? lead.first!.ours)}`
  : '\nno processor\'s tapped traffic differs from MAME\'s in this window');
