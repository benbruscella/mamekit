/**
 * Each sound chip's level over time: our run, another commit's beside it, and
 * MAME's whole mix under both.
 *
 *   mamekit levels <target> [<title>] [options]
 *
 *   --window N           frames per window (default 300)
 *   --frames N           how long to run (default 1800)
 *   --input none|start|contract, --scenario <id>
 *                        the run's input, as `mamekit against` takes them
 *   --against <commit>   the run set beside ours (default: the newest baseline's commit)
 *   --alone              ours and MAME only
 *   --dist dir           the generated tree to run (default dist): a clone to test a
 *                        change in while a long run reads dist's snapshot
 *   --chips              MAME's chips one by one as well: run MAME's side on
 *                        the instrumented build (`mamekit trace <target>`,
 *                        docs/MAME.md), which writes every sound stream's own
 *                        output before it is mixed or resampled. Each is a
 *                        row under ours, by device tag; their files are kept
 *                        in the run's folder as mame-streams/. Our side
 *                        writes the same (ours-streams/), and each stream is
 *                        set beside MAME's sample by sample: the gain between
 *                        them, what is left of MAME's once ours is taken
 *                        away, and the first sample that differs. A stream
 *                        that is the same samples is the same chip, so the
 *                        first that is not is where a sound difference starts
 *   --solves [[from-]to] the netlist solve by solve (needs the instrumented
 *                        build, as --chips): each MAME solver's solves over
 *                        that machine time, in seconds (default 0-0.05), set beside the group of
 *                        ours its nets are, by net name, and the first solve
 *                        whose time, next step or voltages differ. The two
 *                        logs are kept as mame-solves.txt and ours-solves.txt
 *
 * Ours: every chip's stream as it reaches the speaker
 * (MAMEKIT_OBSERVE_STREAMS), its RMS per window, from `mamekit against
 * --levels`. The other commit's runtime runs from an overlay of dist
 * (tools/compare/overlay.ts), so the two differ only in the runtime. MAME
 * cannot say what each chip played, but its -wavwrite mix per window says
 * when ours departs from it; MAME's side comes from the cache after its first
 * run. A window more than 3 dB from ours is marked `*` on the other rows: TMNT's
 * title sample stopping early showed as one chip's windows going to -80.
 */

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { gameOutputDir } from '../../src/gen/output-layout.ts';
import type { ShellConfig } from '../../src/runtime/shell.ts';
import { levelsTable, readPcm16Wav, windowRms, type LevelSeries } from './levels-plan.ts';
import { readMameWavForListener } from './mame-wav.ts';
import { projectRoot } from './mame-side.ts';
import { loadGenerationGameContracts } from '../../src/games/contracts.ts';
import { mameSourceDir } from '../../src/paths.ts';
import { sourceVersion, traceBinary } from './mame-trace.ts';
import { compareStreams, ourStreamKeys, parseMameStreamFile, parseOurStreamFile } from './stream-diff.ts';
import { solveReport } from './solve-diff.ts';
import { baselineRoot, cliEntry, reportRoot } from './paths.ts';
import type { RunReport } from './report.ts';

const argv = process.argv.slice(2);
const valued = new Set(['--window', '--frames', '--input', '--scenario', '--against', '--dist']);
/** Options whose value may be left out. */
const optionallyValued = new Set(['--solves']);
const positional: string[] = [];
const options = new Map<string, string>();
for (let index = 0; index < argv.length; index++) {
  const arg = argv[index]!;
  if (!arg.startsWith('--')) positional.push(arg);
  else if (optionallyValued.has(arg)) options.set(arg, /^[\d.]+(?:-[\d.]+)?$/.test(argv[index + 1] ?? '') ? argv[++index]! : '');
  else options.set(arg, valued.has(arg) ? argv[++index]! : '');
}
const [target, title] = positional;
if (!target) {
  console.error('usage: mamekit levels <target> [<title>] [--window N] [--frames N] [--against <commit> | --alone]');
  process.exit(2);
}
const window = Number(options.get('--window') ?? 300);
const frames = Number(options.get('--frames') ?? 1800);

function loadConfig(): ShellConfig {
  for (const category of ['arcade', 'consoles', 'computers']) {
    const path = join(gameOutputDir(resolve(projectRoot, options.get('--dist') ?? 'dist'), category as never, target!), 'config.json');
    if (existsSync(path)) return JSON.parse(readFileSync(path, 'utf8')) as ShellConfig;
  }
  throw new Error(`${target} is not generated in dist`);
}
const refresh = loadConfig().board.screen.refresh;

/** The newest recorded baseline's commit: what "the baseline's" run is. */
function newestBaseline(): string | undefined {
  if (!existsSync(baselineRoot)) return undefined;
  return readdirSync(baselineRoot)
    .filter(name => existsSync(join(baselineRoot, name, 'baseline.json')))
    .map(name => JSON.parse(readFileSync(join(baselineRoot, name, 'baseline.json'), 'utf8')) as { commit: string; startedAt: string })
    .sort((left, right) => right.startedAt.localeCompare(left.startedAt))[0]?.commit;
}
const other = options.has('--alone') ? undefined : options.get('--against') ?? newestBaseline();

const scratch = join(reportRoot, 'levels', target);
mkdirSync(scratch, { recursive: true });
const shared = [
  ...(title ? [title] : []),
  ...(options.get('--input') ? ['--input', options.get('--input')!] : []),
  ...(options.get('--scenario') ? ['--scenario', options.get('--scenario')!] : []),
  ...(options.get('--dist') ? ['--dist', options.get('--dist')!] : []),
  '--audio', '--levels', String(window), '--frames', String(frames), '--keep',
];

// MAME's own chips (--chips): the instrumented build writes each stream to a folder.
const streamsDir = join(scratch, 'mame-streams');
const ourStreamsDir = join(scratch, 'ours-streams');
const mameSolves = join(scratch, 'mame-solves.txt');
const ourSolves = join(scratch, 'ours-solves.txt');
const [solvesFrom, solvesUntil] = (options.get('--solves') || '0.05').includes('-')
  ? options.get('--solves')!.split('-') as [string, string]
  : ['0', options.get('--solves') || '0.05'];
let chipsMame: string | undefined;
if (options.has('--chips') || options.has('--solves')) {
  const contract = (await loadGenerationGameContracts()).find(candidate => candidate.game === target);
  const driver = (contract as { driver?: string } | undefined)?.driver;
  if (!driver) throw new Error(`${target} has no acceptance contract naming its driver`);
  chipsMame = traceBinary(sourceVersion(mameSourceDir(projectRoot)), driver);
  if (!existsSync(chipsMame)) {
    console.error(`--chips needs the instrumented MAME for ${driver}; build it with: mamekit trace ${target}`);
    process.exit(2);
  }
  for (const dir of [streamsDir, ourStreamsDir]) {
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
  }
}

function against(extra: string[], name: string): Promise<RunReport> {
  const out = join(scratch, `${name}.json`);
  rmSync(out, { force: true });
  const instrumented = chipsMame && name === 'ours';
  return new Promise((done, fail) => {
    const child = spawn(process.execPath, [cliEntry, 'against', target!, ...shared, ...extra,
      ...(instrumented ? ['--mame', chipsMame!, '--no-mame-cache'] : []), '--out', out],
      { cwd: projectRoot, stdio: ['ignore', 'pipe', 'pipe'],
        env: !instrumented ? process.env : {
          ...process.env, MAMEKIT_STREAMS: streamsDir, MAMEKIT_STREAM_SAMPLES: ourStreamsDir,
          ...(options.has('--solves') ? {
            MAMEKIT_NETLIST: mameSolves, MAMEKIT_NETLIST_SOLVES: ourSolves,
            MAMEKIT_NETLIST_FROM: solvesFrom, MAMEKIT_NETLIST_TO: solvesUntil,
          } : {}),
        } });
    let output = '';
    child.stdout.on('data', chunk => { output += chunk; });
    child.stderr.on('data', chunk => { output += chunk; });
    child.on('close', status => {
      const run = existsSync(out) ? Object.values(JSON.parse(readFileSync(out, 'utf8')) as Record<string, RunReport>)[0] : undefined;
      if (!run?.workDir) {
        fail(new Error(`mamekit against exited ${status}: ${output.trim().split('\n').slice(-3).join(' | ')}`));
        return;
      }
      if (run.ours?.error) { fail(new Error(`ours: ${run.ours.error}`)); return; }
      done(run);
    });
  });
}

interface Side {
  chips: Record<string, number[]>;
  mix?: number[];
  mame?: number[];
}

function readSide(run: RunReport): Side {
  const dir = run.workDir!;
  const levels = JSON.parse(readFileSync(join(dir, 'ours-levels.json'), 'utf8')) as { chips: Record<string, number[]> };
  const seconds = window / refresh;
  // The recordings run a little past the last frame; a sliver of a window
  // after it would read as a level change, so only the run's own windows count.
  const windows = Math.ceil(frames / window);
  const wav = (name: string) => {
    if (!existsSync(join(dir, name))) return undefined;
    const { rate, samples } = readPcm16Wav(join(dir, name));
    return windowRms(samples, rate, seconds).slice(0, windows);
  };
  const mix = wav('ours.pcm');
  // MAME's as a listener hears it: by speaker position, the speaker effect applied.
  const mame = existsSync(join(dir, 'mame.wav'))
    ? (() => {
        const heard = readMameWavForListener(join(dir, 'mame.wav'), loadConfig().sound);
        return windowRms(heard.mono, heard.rate, seconds).slice(0, windows);
      })()
    : undefined;
  const side: Side = { chips: levels.chips, ...(mix ? { mix } : {}), ...(mame ? { mame } : {}) };
  rmSync(dir, { recursive: true, force: true });
  return side;
}

console.log(`${target}${title ? ` ${title}` : ''}: levels per ${window} frames over ${frames}` +
  (other ? `, beside ${other}'s runtime` : ''));
const ours = readSide(await against([], 'ours'));
const theirs = other ? readSide(await against(['--runtime', other], 'other')) : undefined;
const short = other?.slice(0, 8);

const series: LevelSeries[] = [];
const chips = [...new Set([...Object.keys(ours.chips), ...Object.keys(theirs?.chips ?? {})])].sort();
if (!chips.length) console.log('no chip streams were observed: the board has no stream devices');
for (const chip of chips) {
  const mine = ours.chips[chip] ?? [];
  series.push({ label: chip, rms: mine });
  if (theirs) series.push({ label: `  ${short}`, rms: theirs.chips[chip] ?? [], against: mine });
}
if (ours.mix) {
  series.push({ label: 'mix', rms: ours.mix });
  if (theirs?.mix) series.push({ label: `  ${short}`, rms: theirs.mix, against: ours.mix });
  if (ours.mame) series.push({ label: '  MAME', rms: ours.mame, against: ours.mix });
}
if (chipsMame) {
  // One row a stream channel, named as MAME names the device. A stream's own
  // scale is the device's, not the mix's, so these say when a chip plays and
  // how its level moves, not how loud it is in the mix.
  const windows = Math.ceil(frames / window);
  for (const file of readdirSync(streamsDir).filter(name => name.endsWith('.f32')).sort()) {
    const stem = file.replace(/\.\d+\.f32$/, '');
    const rate = Number(readFileSync(join(streamsDir, `${stem}.rate`), 'utf8'));
    const bytes = readFileSync(join(streamsDir, file));
    const samples = new Float32Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 4));
    if (!(rate > 0) || !samples.length) continue;
    const label = `MAME ${file.replace(/^_/, '').replace(/\.f32$/, '').replace(/_/g, ':')}`;
    series.push({ label, rms: windowRms(samples, rate, window / refresh).slice(0, windows) });
  }
}
console.log(`\n${levelsTable(series, window, refresh)}`);
if (chipsMame) {
  const floats = (path: string) => {
    const bytes = readFileSync(path);
    return new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + Math.floor(bytes.byteLength / 4) * 4));
  };
  const mine = new Map<string, string>();
  for (const file of readdirSync(ourStreamsDir)) {
    const parsed = parseOurStreamFile(file);
    if (parsed) mine.set(`${parsed.device}.${parsed.output}`, file);
  }
  console.log('\neach stream, MAME\'s against ours, sample by sample (its own rate, before any mixing):');
  let unmatched = 0;
  const mameFiles = readdirSync(streamsDir).filter(name => name.endsWith('.f32')).sort();
  const keys = ourStreamKeys(mameFiles);
  for (const file of mameFiles) {
    const parsed = parseMameStreamFile(file);
    if (!parsed) continue;
    const ours = mine.get(keys.get(file)!);
    const name = `${parsed.device} output ${parsed.output}`;
    if (!ours) { unmatched++; console.log(`  ${name.padEnd(40)} ours writes no such stream`); continue; }
    const rate = Number(readFileSync(join(streamsDir, file.replace(/\.\d+\.f32$/, '.rate')), 'utf8'));
    const ourRate = Number(readFileSync(join(ourStreamsDir, ours.replace(/\.\d+\.f32$/, '.rate')), 'utf8'));
    if (rate !== ourRate) { console.log(`  ${name.padEnd(40)} rate ${rate} Hz in MAME, ${ourRate} Hz in ours`); continue; }
    const result = compareStreams(floats(join(streamsDir, file)), floats(join(ourStreamsDir, ours)), rate);
    const verdict = !result.first ? 'the same samples'
      : `first differs at ${result.first.seconds.toFixed(4)} s (sample ${result.first.index}: MAME ${result.first.mame.toFixed(5)}, ours ${result.first.ours.toFixed(5)}); ` +
        `what is left is ${result.residualDb === Infinity ? 'all of it' : `${result.residualDb.toFixed(1)} dB below MAME's`}`;
    console.log(`  ${name.padEnd(40)} ${String(rate).padStart(6)} Hz  ${String(result.compared).padStart(9)} samples  gain ${result.gain.toFixed(4)}  ${verdict}`);
  }
  if (unmatched) console.log(`  ${unmatched} of MAME's streams have no stream of ours by that name`);
}
if (options.has('--solves')) {
  console.log(`\nthe netlist, solve by solve from ${solvesFrom} to ${solvesUntil} s (our group, MAME's solver, nets matched):`);
  if (!existsSync(ourSolves) || !existsSync(mameSolves)) console.log('  no solve log: the board has no netlist, or a side wrote none');
  else for (const line of solveReport(readFileSync(ourSolves, 'utf8'), readFileSync(mameSolves, 'utf8'))) console.log(line);
}
console.log(`\nruns in ${relative(projectRoot, scratch)}`);
