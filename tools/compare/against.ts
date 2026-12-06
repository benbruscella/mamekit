/**
 * Compare a generated machine with MAME itself: the same machine, the same
 * title and the same input on both sides, its pictures, RAM and bus traffic
 * set side by side and the result reported as a number.
 *
 *   mamekit against <target> [<title>] [options]
 *
 *   <title>              a console cartridge by software-list name (smb1), or
 *                        any list's title as <list>:<name> (c64_cart:pacman)
 *   --titles a,b,c       several titles of one machine, one run each
 *   --survey             one title per cartridge board (a console's slot types)
 *   --shelf boards|all|checked|<names>
 *                        check software titles and record which run, in
 *                        src/games/shelf/<target>.json: the evidence a
 *                        machine's shelf is built from (#330). `boards` is one
 *                        title per cartridge board plus every contract's own
 *                        title, `all` every set with a local dump, and names
 *                        are families (`smb,zelda`, or `c64_cass:nebulus` for
 *                        a computer's list). Titles already checked against
 *                        this MAME release are skipped (--retry re-runs the
 *                        ones that did not pass, --fresh every one).
 *                        `checked` is every set already on record: with
 *                        --retry, the failures to run again after a fix.
 *   --versions           with --shelf <names>: every clone of each family too
 *   --frames 600,1500    our frames whose pictures are compared (default 600)
 *   --search N           try MAME offsets -N..N (default 2); the run is read at 0 unless
 *                        another offset has more frames exact
 *   --offset K           compare against MAME frame + K only
 *   --settled-offset K   read the pictures at MAME frame + K, an offset already settled (the
 *                        scenario's no-input run's); every offset is still captured, so
 *                        MAME's side is the run --search gives
 *   --input none|start|contract
 *                        no input (the default, bar a console title), Start held
 *                        6 frames every 300 from frame 300 (a console title's
 *                        default), or the contract scenario's own actions
 *   --scenario <id>      the contract scenario to boot and, with --input contract, replay
 *   --ram [cpu:a-b,...]  dump RAM every frame on both sides; with no ranges, every
 *                        RAM range the generated board maps (repeatable, hex), and where
 *                        its main processor maps none, the members both sides hold under
 *                        one name (MAME's save items: m_videoram, a RAM device's bytes)
 *   --ram-frames a-b[/n] which frames to dump (default 1 to the last compared frame)
 *   --io cpu:a-b[:r|w|rw]  tap bus accesses in a range on both sides (repeatable, hex)
 *   --io-frames a-b      the frames to tap (required with --io)
 *   --events-frames a-b  write what our core did in these frames (timers, input
 *                        lines, interrupt acknowledges, VBLANK) as the
 *                        instrumented MAME writes its own, for `diverge --events`
 *   --draws-frames a-b   write every gfx element and tilemap draw of these
 *                        frames, for `diverge --draws`
 *   --state-frames a-b   write every member of the machine at these frames, on
 *                        both sides, for `mamekit diverge --state`. MAME's side
 *                        needs the instrumented build (--mame, docs/MAME.md);
 *                        its frames are these plus --io-offset
 *   --io-watch cpu[,cpu] log each named processor's PC with every tapped access (repeatable)
 *   --io-offset K        tap MAME's frames a+K..b+K (a board that boots out of step)
 *   --audio              record MAME's sound too (-wavwrite) and compare it with
 *                        ours over the run, as tools/compare-audio.mjs does
 *   --refresh-mame       run MAME and replace what the cache kept (tools/compare/mame-cache.ts)
 *   --verify-mame        run MAME and check it against the cache; a machine whose two
 *                        runs differ is listed as uncacheable and always runs
 *   --no-mame-cache      neither read nor write the MAME cache
 *   --mame-cache-only    never start MAME: a run the cache does not hold is reported as not taken
 *   --jobs N             titles at once in a survey (default 1)
 *   --limit N            survey at most N boards
 *   --fresh              re-run survey titles already graded on this commit
 *   --background         run on the efficiency cores (macOS): slower, never in the way
 *   --watch              give MAME a window to watch the run in
 *   --keep               keep the raw captures
 *   --out file           also write this invocation's runs, by title, to a file
 *                        of their own (the report's runs are keyed by title
 *                        alone, so a later run with other input replaces one)
 *   --levels N           each sound chip's RMS per N frames, written as ours-levels.json in
 *                        the work directory (keep it with --keep): what `mamekit levels` reads
 *   --runtime <commit>   run that commit's runtime against this tree's dist, built into a
 *                        scratch overlay (tools/compare/overlay.ts); nothing in the tree moves
 *   --dist dir, --mame bin, --mame-src dir, --timeout seconds
 *
 * MAME_BIN must be the same release as the MAME source checkout; anything else
 * is refused. Every process runs at low priority (nice 10), MAME windowed and
 * without video, and a survey runs one title at a time unless told otherwise.
 *
 * The report goes to .cache/compare/<target>.json, with a side-by-side PNG per
 * compared frame (MAME | ours | differences in red) beside it. Frames are
 * counted as both sides run them: an input given at frame N is read during
 * frame N + 1, and our frame N is compared with MAME's N + offset, the offset
 * searched because a machine can present a frame earlier or later than MAME
 * from boot (the NES is one behind).
 */

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { primaryDisplay, scaledScreen } from '../../src/gen/fact-audit.ts';
import { cachedListXmlMachine } from '../../src/gen/listxml.ts';
import { gameOutputDir } from '../../src/gen/output-layout.ts';
import { oracleReportPath, refreshOracleResult, type OracleReportFile } from '../../src/gen/oracle-result.ts';
import { mameSourceDir, romsDir } from '../../src/paths.ts';
import { cartridgeShelfDir } from '../../src/runtime/rom-source.ts';
import { reportRoot } from './paths.ts';
import { describeOverlay, runtimeOverlay } from './overlay.ts';
import type { ShellConfig } from '../../src/runtime/shell.ts';
import { compareInputs, compareIo, comparePictures, compareRam, sideBySide, writePng } from './compare.ts';
import { itemsScriptPath, luaScriptPath, mameArguments, oracleScriptPath, watchScriptPath, mameFrames, mamekitIdentity, politeCommand, projectRoot, resolveMame, romPaths, runMame, samplesDir, writeLuaPlan, type Politeness } from './mame-side.ts';
import { differingCapture, mameCacheKey, markUncacheable, restoreMame, setFiles, storeMame, uncacheable } from './mame-cache.ts';
import { boardRam, boardRamByName, boardWriteOnly, parseIoTap, parseRanges, ramFrames, type InputMode, type OraclePlan, type OracleTitle, type OursBoot, type RamPlan } from './plan.ts';
import { compareStereo, readPcm16WavChannels, type StereoComparison } from './stereo-plan.ts';
import { readMameWavForListener } from './mame-wav.ts';
import { PASSING, readShelfEvidence, shelfEvidencePath, shelfVerdict, writeShelfEvidence, type ShelfTitleCheck } from '../../src/games/shelf-evidence.ts';
import { gradeRun, pickSurveyTitles, surveyGroups, type AudioComparison, type RunReport, type SurveyEntry } from './report.ts';

const thisFile = fileURLToPath(import.meta.url);

// --- our side, in a child process ------------------------------------------
// A native crash in one board (see the acceptance-run-flake history) costs
// that title a retry, not the survey.
const childAt = process.argv.indexOf('--child');
if (childAt >= 0) {
  const plan = JSON.parse(readFileSync(process.argv[childAt + 1]!, 'utf8')) as OraclePlan;
  try {
    const { runOurs } = await import('./ours.ts');
    await runOurs(plan);
    process.exit(0);
  } catch (error) {
    writeFileSync(join(plan.dir, 'ours-error.txt'), `${String((error as Error)?.stack ?? error)}\n`);
    process.exit(1);
  }
}

// --- options ---------------------------------------------------------------
const argv = process.argv.slice(2);
const valued = new Set(['--shelf', '--titles', '--frames', '--search', '--offset', '--settled-offset', '--input', '--scenario', '--ram-frames',
  '--io', '--io-frames', '--io-offset', '--io-watch', '--state-frames', '--events-frames', '--draws-frames', '--jobs', '--limit', '--dist', '--runtime', '--levels', '--mame', '--mame-src', '--timeout', '--out']);
const positional: string[] = [];
const options = new Map<string, string[]>();
for (let index = 0; index < argv.length; index++) {
  const arg = argv[index]!;
  if (!arg.startsWith('--')) { positional.push(arg); continue; }
  const next = argv[index + 1];
  // --ram takes ranges when the next word is one (cpu:a-b), and none otherwise.
  const takes = valued.has(arg) || (arg === '--ram' && next !== undefined && /^[\w:.-]+:[0-9a-f]/i.test(next));
  options.set(arg, [...options.get(arg) ?? [], takes ? argv[++index]! : '']);
}
const option = (name: string): string | undefined => options.get(name)?.at(-1);
const flag = (name: string): boolean => options.has(name);
const [target, titleArg] = positional;
if (!target) {
  console.error('usage: mamekit against <target> [<title>] [--frames a,b] [--input none|start|contract] [--ram] [--io cpu:a-b] [--survey]');
  process.exit(2);
}

// Each chip's stream reaches the harness only when it is observed.
if (option('--levels')) process.env.MAMEKIT_OBSERVE_STREAMS = '1';
// Another commit's runtime runs from an overlay of this tree's dist; MAME's
// side is the same either way, so its cache serves both.
const overlay = option('--runtime') && !process.argv.includes('--child')
  ? runtimeOverlay(option('--runtime')!, resolve(projectRoot, option('--dist') ?? 'dist'))
  : undefined;
if (overlay) console.log(`runtime: ${describeOverlay(overlay)}`);
const dist = overlay?.dist ?? resolve(projectRoot, option('--dist') ?? 'dist');
const mameSrc = option('--mame-src') ? resolve(option('--mame-src')!) : mameSourceDir(projectRoot);
const politeness: Politeness = { background: flag('--background'), watch: flag('--watch') };
const timeoutMs = Number(option('--timeout') ?? 900) * 1000;
const search = Number(option('--search') ?? 2);
const offsets = option('--offset') !== undefined
  ? [Number(option('--offset'))]
  : Array.from({ length: search * 2 + 1 }, (_, index) => index - search);
const settledOffset = option('--settled-offset') !== undefined && offsets.includes(Number(option('--settled-offset')))
  ? Number(option('--settled-offset')) : undefined;
const comparedFrames = (option('--frames') ?? '600').split(',').map(Number).filter(frame => frame > 0).sort((a, b) => a - b);

const mame = resolveMame(mameSrc, option('--mame'));
const outputDir = locateTarget(target);
const config = JSON.parse(readFileSync(join(outputDir.dir, 'config.json'), 'utf8')) as ShellConfig;
// MAME draws some screens an integer times wider than the board's own pixels
// (the Galaxian family and Tutankham, 3x, for their stars): pictures are
// compared at MAME's resolution, the factor read from MAME's own facts.
const listed = cachedListXmlMachine(mame, config.game);
const pictureScale = (listed && scaledScreen(config.board.screen, primaryDisplay(listed))) ?? 1;
// A vector screen has no pixels of its own: MAME's snapshot takes a size from
// its render target (Asteroids 1045x789, Battlezone 581x401), and ours draws
// the board's. MAME is told to snapshot at ours, so the two can be counted.
const vectorScreen = (listed && primaryDisplay(listed))?.type === 'vector';

function locateTarget(game: string): { dir: string; category: string } {
  for (const category of ['arcade', 'consoles', 'computers']) {
    const dir = gameOutputDir(dist, category as never, game);
    if (existsSync(join(dir, 'config.json'))) return { dir, category };
  }
  throw new Error(`${game} is not in ${relative(projectRoot, dist) || '.'}; generate it first (npm run gen -- ${game})`);
}

function parseTitle(text: string): OracleTitle {
  const at = text.indexOf(':');
  return at < 0 ? { cartridge: text } : { software: { list: text.slice(0, at), name: text.slice(at + 1) } };
}

function titleKey(title: OracleTitle | undefined): string {
  if (!title) return option('--scenario') ? `scenario:${option('--scenario')}` : 'machine';
  return 'cartridge' in title ? title.cartridge : `${title.software.list}:${title.software.name}`;
}

const identity = mamekitIdentity();

// --- one run ---------------------------------------------------------------

interface RunRequest {
  title?: OracleTitle;
  frames: number[];
  input: InputMode;
  scenario?: string;
  ram?: RamPlan;
  io?: OraclePlan['io'];
  state?: OraclePlan['state'];
  events?: OraclePlan['events'];
  draws?: OraclePlan['draws'];
  grade?: boolean;
  audio?: boolean;
}

function readText(path: string): string | undefined {
  return existsSync(path) ? readFileSync(path, 'utf8').trim() : undefined;
}

/** The first line of an error worth reading: its message, not the stack under it. */
function headline(text: string | undefined): string | undefined {
  return text?.split('\n').find(line => line.trim())?.replace(/^(Assertion)?Error( \[[A-Z_]+\])?: /, '').slice(0, 300);
}

async function spawnOurs(planPath: string): Promise<{ status: number | null; output: string }> {
  const [command, args] = politeCommand(process.execPath, [thisFile, '--child', planPath], politeness);
  return new Promise(done => {
    const child = spawn(command, args, { cwd: projectRoot, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    const keep = (chunk: Buffer) => { output = (output + chunk.toString()).slice(-4000); };
    child.stdout.on('data', keep);
    child.stderr.on('data', keep);
    const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs);
    child.on('close', (status, signal) => { clearTimeout(timer); done({ status: signal ? null : status, output }); });
  });
}

async function runOne(request: RunRequest, quiet = false): Promise<RunReport> {
  const key = titleKey(request.title);
  const safeKey = key.replace(/[^\w.-]+/g, '_');
  const dir = join(reportRoot, 'work', `${target}-${safeKey}-${process.pid}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const last = Math.max(...request.frames, request.ram?.to ?? 0, request.io?.to ?? 0, request.state?.to ?? 0, request.events?.to ?? 0, request.draws?.to ?? 0);
  const plan: OraclePlan = {
    target: target!,
    ...(request.title ? { title: request.title } : {}),
    ...(request.scenario ? { scenario: request.scenario } : {}),
    frames: request.frames,
    offsets,
    input: request.input,
    ...(request.ram ? { ram: request.ram } : {}),
    ...(request.io ? { io: request.io } : {}),
    ...(request.state ? { state: request.state } : {}),
    ...(request.events ? { events: request.events } : {}),
    ...(request.draws ? { draws: request.draws } : {}),
    ...(request.grade ? { grade: true } : {}),
    ...(option('--levels') ? { levels: Number(option('--levels')) } : {}),
    last,
    dir,
    dist,
  };
  const planPath = join(dir, 'plan.json');
  writeFileSync(planPath, `${JSON.stringify(plan, null, 2)}\n`);
  const report: RunReport = {
    ...(request.title ? { title: key } : {}),
    ...(request.scenario ? { scenario: request.scenario } : {}),
    input: request.input,
    checkedAt: new Date().toISOString(),
    mame: mame.version,
    mamekit: identity,
    mameCommand: '',
    ...(overlay ? { runtime: overlay.short } : {}),
  };

  // Ours first: it says which cards and empty slots MAME must be given. A
  // failure is run once more: one or two boards in a sweep fail on a given
  // run and pass the next (a stack overflow, a native crash), and a real
  // fault fails the same way twice.
  const attempt = async (): Promise<string | undefined> => {
    for (const name of ['ours-error.txt', 'ours-done.json', 'ours-boot.json']) rmSync(join(dir, name), { force: true });
    const ours = await spawnOurs(planPath);
    return readText(join(dir, 'ours-error.txt')) ?? (ours.status === 0 ? undefined
      : ours.status === null ? `timed out or crashed (limit ${timeoutMs / 1000} s)` : headline(ours.output) ?? `exited ${ours.status}`);
  };
  const firstError = await attempt();
  const oursError = firstError === undefined ? undefined : await attempt();
  const done = readText(join(dir, 'ours-done.json'));
  const bootText = readText(join(dir, 'ours-boot.json'));
  report.ours = {
    frames: done ? (JSON.parse(done) as { frames: number }).frames : 0,
    ...(oursError ? { error: headline(oursError)! } : {}),
    ...(firstError && !oursError ? { retried: headline(firstError)! } : {}),
  };
  if (done) {
    const grade = (JSON.parse(done) as { grade?: RunReport['grade'] }).grade;
    if (grade) report.grade = grade;
  }
  if (!bootText) {
    if (!flag('--keep')) rmSync(dir, { recursive: true, force: true });
    // Ours never reached its first frame: say why, where a run is printed.
    if (!quiet) printRun(key, report);
    return report;
  }
  const boot = JSON.parse(bootText) as OursBoot;
  // MAME dumps, and the comparison reads, only what our side dumped.
  if (request.ram && (boot.ramCpus || boot.ramItems)) {
    request.ram = { ...request.ram, ...(boot.ramCpus ? { cpus: boot.ramCpus } : {}), ...(boot.ramItems ? { items: boot.ramItems } : {}) };
    plan.ram = request.ram;
  }

  const ramOurs = request.ram ? ramFrames(request.ram) : [];
  const frames = mameFrames(plan, ramOurs);
  // A reset sets our board's frame counter back, and the harness then runs its
  // full length again: MAME runs as many frames as ours did.
  writeLuaPlan(join(dir, 'mame-plan.lua'), dir, boot.timeline, frames, { ...plan, last: Math.max(plan.last, report.ours.frames) });
  const args = mameArguments(config, outputDir.category, boot, boot.software, mameSrc, dir, politeness, oracleScriptPath(plan));
  if (vectorScreen) {
    const turned = boot.rotate === 90 || boot.rotate === 270;
    args.push('-snapsize', turned ? `${boot.height}x${boot.width}` : `${boot.width}x${boot.height}`);
  }
  if (request.audio) args.push('-wavwrite', join(dir, 'mame.wav'));
  // What to type to see the same run by hand, less this run's private directories.
  const shown: string[] = [];
  for (let index = 0; index < args.length; index++) {
    if (/^-(nvram|cfg|snapshot)_directory$|^-autoboot_script$|^-wavwrite$/.test(args[index]!)) { index++; continue; }
    shown.push(args[index] === '' ? '""' : /[\s;]/.test(args[index]!) ? `'${args[index]}'` : args[index]!);
  }
  report.mameCommand = `$MAME_BIN ${shown.join(' ')}`;
  // The instrumented build writes its state files where it is told (docs/MAME.md).
  if (request.state) {
    process.env.MAMEKIT_STATE = dir;
    process.env.MAMEKIT_STATE_FRAMES = `${request.state.from + (request.state.offset ?? 0)}-${request.state.to + (request.state.offset ?? 0)}`;
  }
  const ran = await mameSide(args, dir, boot);
  if (ran.cached) report.mameCached = ran.cached;
  const mameError = readText(join(dir, 'mame-error.txt')) ??
    (existsSync(join(dir, 'mame-done.txt')) ? undefined : `MAME exited ${ran.status}: ${ran.output.trim().split('\n').slice(-2).join(' | ')}`);
  if (mameError) report.mameError = mameError.slice(0, 400);

  const imageDir = join(reportRoot, target!, safeKey);
  const pictures = comparePictures(dir, request.frames, offsets, { ...boot, scale: pictureScale }, settledOffset);
  if (pictures.results.some(result => result.pixels !== undefined || result.size)) {
    mkdirSync(imageDir, { recursive: true });
    const images: string[] = [];
    for (const frame of request.frames) {
      const { mame: left, ours: right } = pictures.pictures.get(frame) ?? {};
      if (!left || !right) continue;
      const path = join(imageDir, `frame-${frame}.png`);
      writePng(path, sideBySide(left, right));
      images.push(relative(projectRoot, path));
    }
    const exact = pictures.results.filter(result => result.pixels === 0).map(result => result.frame);
    const diverged = pictures.results.find(result => result.pixels !== 0);
    report.pixels = {
      offset: pictures.offset,
      ...(pictureScale !== 1 ? { scale: pictureScale } : {}),
      tied: pictures.tied,
      ...(settledOffset !== undefined ? { settled: true as const } : {}),
      ...(pictures.fewest ? { fewest: pictures.fewest } : {}),
      byOffset: pictures.byOffset,
      frames: pictures.results,
      exact,
      ...(diverged ? { firstDivergence: diverged.frame } : {}),
      images,
    };
  }
  if (request.ram) report.ram = compareRam(dir, request.ram, ramOurs, frames.ram, offsets, request.frames, boardWriteOnly(config));
  if (request.io) report.io = compareIo(dir);
  const inputs = compareInputs(dir, boot.timeline.inputs, report.ours.frames);
  if (inputs) report.inputs = inputs;
  if (request.audio) {
    const audio = compareAudio(dir, imageDir);
    if ('error' in audio) report.audioError = audio.error;
    else report.audio = audio;
    const stereo = compareStereoCapture(dir);
    if (stereo) report.stereo = stereo;
  }
  if (!quiet) printRun(key, report);
  if (flag('--keep')) {
    report.workDir = dir;
    if (!quiet) console.log(`  captures kept in ${relative(projectRoot, dir)}`);
  } else {
    rmSync(dir, { recursive: true, force: true });
  }
  return report;
}

/**
 * MAME's side of the run: restored from the cache when MAME was given exactly
 * this before (tools/compare/mame-cache.ts), run and recorded otherwise.
 * `--refresh-mame` runs it and replaces what was kept; `--verify-mame` runs it
 * and checks it against what was kept, listing the machine as uncacheable
 * when the two differ; `--no-mame-cache` neither reads nor writes the cache.
 */
/** The script text a run is keyed by: oracle.lua, and the watch wrapper when the run names it. */
function scriptText(args: string[]): string {
  const oracle = readFileSync(luaScriptPath, 'utf8');
  // The items wrapper runs the watch wrapper when the plan watches, so a run's text is every script it can reach.
  const wrappers = args.includes(itemsScriptPath) ? [itemsScriptPath, watchScriptPath] : args.includes(watchScriptPath) ? [watchScriptPath] : [];
  return [oracle, ...wrappers.map(path => readFileSync(path, 'utf8'))].join('\n');
}

async function mameSide(args: string[], dir: string, boot: OursBoot): Promise<{ status: number | null; output: string; cached?: string }> {
  const planText = readFileSync(join(dir, 'mame-plan.lua'), 'utf8');
  const parents = [listed?.cloneof, listed?.romof, listed?.romof ? cachedListXmlMachine(mame, listed.romof)?.romof : undefined];
  const names = [config.game, ...parents, ...(listed?.deviceSets ?? []), listed?.sampleof, ...Object.values(boot.slotCards)]
    .filter((name): name is string => Boolean(name));
  const searchPaths = [...romPaths(config, outputDir.category), samplesDir];
  const key = mameCacheKey({
    version: mame.version, target: target!, args, plan: planText, dir,
    script: scriptText(args), sets: setFiles(searchPaths, names, boot.software),
  });
  const skipped = uncacheable(mame.version)[target!];
  const useCache = !flag('--no-mame-cache') && !skipped;
  if (useCache && !flag('--refresh-mame') && !flag('--verify-mame')) {
    const kept = await restoreMame(mame.version, target!, key, dir);
    if (kept) return { ...kept, cached: kept.recordedAt };
  }
  if (flag('--mame-cache-only')) {
    writeFileSync(join(dir, 'mame-error.txt'), 'not in the MAME cache, and --mame-cache-only starts no MAME\n');
    return { status: null, output: '' };
  }
  const ran = await runMame(mame.binary, args, dir, politeness, timeoutMs);
  mameRuns++;
  const finished = existsSync(join(dir, 'mame-done.txt')) && !existsSync(join(dir, 'mame-error.txt'));
  if (finished && flag('--verify-mame')) {
    const differs = differingCapture(mame.version, target!, key, dir);
    if (differs) {
      markUncacheable(mame.version, target!, `${differs} between two runs of one plan (${new Date().toISOString().slice(0, 10)})`);
      console.log(`  MAME's run of ${target} is not repeatable (${differs}): listed as uncacheable`);
      return ran;
    }
  }
  if (finished && useCache) await storeMame(mame.version, target!, key, dir, ran);
  return ran;
}

/** MAME processes this invocation started; a cached run starts none. */
let mameRuns = 0;

/**
 * Ours against MAME's -wavwrite with tools/compare-audio.mjs, the measure the
 * audio comparison prints; its spectrogram lands beside the frame PNGs. Ours
 * is the harness's capture of what reaches the browser's output.
 */
function compareAudio(dir: string, outDir: string): AudioComparison | { error: string } {
  const ours = join(dir, 'ours.pcm');
  const mameWav = join(dir, 'mame.wav');
  if (!existsSync(ours) || !existsSync(mameWav)) return { error: `no ${existsSync(ours) ? 'MAME' : 'our'} recording` };
  mkdirSync(outDir, { recursive: true });
  rmSync(join(outDir, 'compare.json'), { force: true });
  const compared = spawnSync(process.execPath, [join(projectRoot, 'tools/compare-audio.mjs'), ours, mameWav, outDir,
    '--layout', join(outputDir.dir, 'config.json')],
    { cwd: projectRoot, encoding: 'utf8' });
  const result = join(outDir, 'compare.json');
  if (compared.status !== 0 || !existsSync(result)) {
    return { error: `compare-audio failed: ${(compared.stderr || compared.stdout).trim().split('\n').at(-1) ?? compared.status}` };
  }
  return JSON.parse(readFileSync(result, 'utf8')) as AudioComparison;
}

/**
 * A stereo board's two channels against MAME's, when ours played two
 * (`ours.pcm.stereo.wav`): MAME's -wavwrite heard by the board's speaker
 * positions, its channels per speaker input folded to a left and a right.
 */
function compareStereoCapture(dir: string): StereoComparison | undefined {
  // The harness's stereoCapturePath of `ours.pcm`.
  const ours = join(dir, 'ours.pcm.stereo.wav');
  const mameWav = join(dir, 'mame.wav');
  if (!existsSync(ours) || !existsSync(mameWav)) return undefined;
  const heard = readMameWavForListener(mameWav, config.sound);
  return compareStereo(readPcm16WavChannels(ours), { rate: heard.rate, channels: [heard.left, heard.right] });
}

function printRun(key: string, report: RunReport): void {
  console.log(`${target} ${key} (input ${report.input})`);
  if (report.ours?.error) console.log(`  ours: ${report.ours.error} (after ${report.ours.frames} frames)`);
  if (report.ours?.retried) console.log(`  ours failed once and passed on a retry: ${report.ours.retried}`);
  if (report.mameError) console.log(`  MAME: ${report.mameError}`);
  if (report.mameCached) console.log(`  MAME's side from the cache (recorded ${report.mameCached.slice(0, 16).replace('T', ' ')})`);
  if (report.pixels) {
    const frames = report.pixels.frames.map(result =>
      `${result.frame}: ${result.size ? `size ${result.size}` : result.pixels === undefined ? '-' : result.pixels}`).join('  ');
    const tied = report.pixels.tied.length > 1 ? `, as good at ${report.pixels.tied.map(signed).join(' ')}` : '';
    const scale = report.pixels.scale ? `, at MAME's ${report.pixels.scale}x width` : '';
    const settled = report.pixels.settled ? ', settled by the no-input run' : '';
    // Said, never taken: fewer pixels with no more frames exact is what a still picture gives.
    const fewest = report.pixels.fewest && Number.isFinite(report.pixels.fewest.pixels)
      ? `; ${signed(report.pixels.fewest.offset)} would leave ${report.pixels.fewest.pixels} over the run` : '';
    console.log(`  pixels (MAME frame = ours ${signed(report.pixels.offset)}${settled}${tied}${scale}${fewest}): ${frames}`);
    for (const image of report.pixels.images) console.log(`    ${image}`);
  }
  if (report.ram) {
    const first = report.ram.firstDivergence;
    console.log(`  RAM (${report.ram.bytesPerFrame} bytes, MAME frame = ours ${signed(report.ram.offset)}): ` +
      (first ? `first differs at frame ${first.frame} (MAME ${first.mame}), ${first.bytes} bytes: ` +
        first.addresses.slice(0, 12).map(entry => `${entry.cpu}:${entry.address} ${hex(entry.mame)}/${hex(entry.ours)}`).join(' ')
        : report.ram.compared === 0 ? 'nothing compared (a side wrote no RAM)'
        : `identical at all ${report.ram.compared} frames compared`));
    if (report.ram.byName?.length) console.log(`    by member name: ${report.ram.byName.join(', ')}`);
    if (report.ram.unmatched?.length) console.log(`    not compared, MAME has no save item of that name and size: ${report.ram.unmatched.join(', ')}`);
    const late = comparedFrames.filter(frame => report.ram!.differing[frame] !== undefined)
      .map(frame => `@${frame}: ${report.ram!.differing[frame]}`).join('  ');
    if (late) console.log(`    differing bytes ${late}`);
    const nearest = comparedFrames.filter(frame => report.ram!.nearest[frame])
      .map(frame => `@${frame}: ${report.ram!.nearest[frame]!.bytes} (${signed(report.ram!.nearest[frame]!.offset)})`).join('  ');
    if (nearest) console.log(`    nearest per frame ${nearest}`);
  }
  if (report.inputs) {
    const first = report.inputs.firstDivergence;
    console.log(`  inputs (${report.inputs.inputs}, ${report.inputs.frames} frames): ` + (first
      ? `MAME read differently on ${report.inputs.differing} frames, first at ${first.frame}: ` +
        `${first.port} 0x${first.mask.toString(16)} MAME ${hex(first.mame)} / ours ${hex(first.ours)}`
      : 'MAME read what ours read on every frame'));
  }
  if (report.audio) {
    const { rms, bands, onsets } = report.audio;
    console.log(`  audio (${report.audio.seconds.toFixed(1)} s): ours/MAME ${rms.ratioDb.toFixed(1)} dB, ` +
      `bands ${bands.map(band => `${band.diffDb >= 0 ? '+' : ''}${band.diffDb.toFixed(1)}`).join(' ')} dB, ` +
      `onsets ${onsets.ours.toFixed(2)}/${onsets.ref.toFixed(2)} a second`);
  }
  if (report.audioError) console.log(`  audio: ${report.audioError}`);
  if (report.stereo) {
    const { leftDb, rightDb, width, envelope } = report.stereo;
    const db = (value: number) => `${value >= 0 ? '+' : ''}${value.toFixed(1)}`;
    console.log(`  stereo: ours/MAME left ${db(leftDb)} dB, right ${db(rightDb)} dB; ` +
      `width ${width.ours.toFixed(1)}/${width.mame.toFixed(1)} dB; ` +
      `loudness follows MAME's same side ${envelope.same.toFixed(2)}, other side ${envelope.crossed.toFixed(2)}` +
      (envelope.crossed > envelope.same ? ' (SWAPPED?)' : ''));
  }
  if (report.io) {
    const first = report.io.firstDivergence;
    console.log(`  I/O: ${report.io.mame} MAME / ${report.io.ours} ours accesses; ` + (first
      ? `first differs at #${first.index}: MAME ${access(first.mame)} vs ours ${access(first.ours)}`
      : 'identical'));
  }
}

const signed = (value: number) => `${value >= 0 ? '+' : ''}${value}`;
const hex = (value: number) => value.toString(16).padStart(2, '0');
const access = (entry: { frame: number; kind: string; address: string; data: string; time?: number } | undefined) =>
  entry ? `${entry.kind} ${entry.address}=${entry.data} (frame ${entry.frame}`
    + `${entry.time === undefined ? '' : `, ${(entry.time * 1e6).toFixed(3)} us`})` : 'nothing';

// --- the report file -------------------------------------------------------

interface OracleReport extends OracleReportFile {
  runs: Record<string, RunReport>;
  survey?: { frame: number; input: InputMode; checkedAt: string; mame: string; titles: Record<string, SurveyEntry> };
}

const reportPath = oracleReportPath(projectRoot, target);

function loadReport(): OracleReport {
  try {
    return JSON.parse(readFileSync(reportPath, 'utf8')) as OracleReport;
  } catch {
    return { target: target!, runs: {} };
  }
}

/** Written whole through a rename, so a stopped survey never leaves half a file. */
function saveReport(report: OracleReport): void {
  // Another commit's runtime is an experiment, not this tree's result: the
  // report and the exhibit it feeds keep this tree's own runs.
  if (overlay) return;
  mkdirSync(reportRoot, { recursive: true });
  writeFileSync(`${reportPath}.tmp`, `${JSON.stringify(report, null, 2)}\n`);
  renameSync(`${reportPath}.tmp`, reportPath);
  // The exhibit's own copy, so the served page shows this run without a
  // regeneration (generation writes the same file: src/gen/oracle-result.ts).
  refreshOracleResult(outputDir.dir, reportPath, mame.version);
}

// --- requests from the options ---------------------------------------------

function ramRequest(): RamPlan | undefined {
  if (!flag('--ram')) return undefined;
  const given = (options.get('--ram') ?? []).filter(Boolean).map(parseRanges);
  const cpus = given.length ? given : boardRam(config);
  // RAM behind a handler is read by member name instead (plan.ts boardRamByName).
  const members = !given.length && boardRamByName(config);
  if (!cpus.length && !members) throw new Error(`${target}'s generated board maps no RAM ranges; name them: --ram <cpu>:<start>-<end>`);
  const [range, every] = (option('--ram-frames') ?? `1-${comparedFrames.at(-1)}`).split('/');
  const [from, to] = range!.split('-').map(Number);
  return {
    cpus, ...(members ? { members: true as const } : {}),
    from: from!, to: to ?? from!, every: Number(every ?? 1), ...(given.length ? {} : { fromBoard: true as const }),
  };
}

function framesOf(name: string): { from: number; to: number } {
  const [from, to] = option(name)!.split('-').map(Number);
  return { from: from!, to: to ?? from! };
}

function eventsRequest(): NonNullable<OraclePlan['events']> {
  const [from, to] = option('--events-frames')!.split('-').map(Number);
  return { from: from!, to: to ?? from! };
}

function stateRequest(): NonNullable<OraclePlan['state']> {
  const [from, to] = option('--state-frames')!.split('-').map(Number);
  const offset = Number(option('--io-offset') ?? 0);
  return { from: from!, to: to ?? from!, ...(offset ? { offset } : {}) };
}

function ioRequest(): OraclePlan['io'] {
  const specs = options.get('--io');
  if (!specs) return undefined;
  const window = option('--io-frames');
  if (!window) throw new Error('--io needs --io-frames <from>-<to>: a tap logs every access, so keep the window short');
  const [from, to] = window.split('-').map(Number);
  const taps = specs.map(parseIoTap);
  const offset = Number(option('--io-offset') ?? 0);
  const watch = options.get('--io-watch')?.flatMap(value => value.split(',')).filter(Boolean);
  return { taps, from: from!, to: to ?? from!, ...(offset ? { offset } : {}), ...(watch?.length ? { watch } : {}) };
}

// --- survey ----------------------------------------------------------------

function surveyTitles(): { board: string; title: string }[] {
  const catalogUrl = config.cart?.catalogUrl ?? 'softlist.json';
  const catalogPath = join(outputDir.dir, catalogUrl);
  if (!existsSync(catalogPath)) throw new Error(`${target} has no cartridge catalogue to survey`);
  const catalog = JSON.parse(readFileSync(catalogPath, 'utf8')) as { entries: { name: string; slot?: string }[] };
  const dumps = join(romsDir(projectRoot), cartridgeShelfDir(outputDir.category, target!, config.cart?.list));
  return pickSurveyTitles(catalog.entries, name => existsSync(join(dumps, `${name}.zip`)));
}

async function survey(): Promise<void> {
  const frame = comparedFrames.at(-1) === 600 && !option('--frames') ? 1500 : comparedFrames.at(-1)!;
  const input = (option('--input') ?? 'start') as InputMode;
  let titles = surveyTitles();
  if (option('--limit')) titles = titles.slice(0, Number(option('--limit')));
  const report = loadReport();
  const fresh = flag('--fresh') || report.survey?.frame !== frame || report.survey.input !== input;
  report.survey = {
    frame, input, checkedAt: new Date().toISOString(), mame: mame.version,
    titles: fresh ? {} : report.survey!.titles,
  };
  const pending = titles.filter(({ board }) => report.survey!.titles[board]?.mamekit !== identity.commit);
  console.log(`${target}: ${titles.length} boards with a local dump, ${pending.length} to run ` +
    `(frame ${frame}, input ${input}, ${Number(option('--jobs') ?? 1)} at a time)`);
  let next = 0;
  const worker = async () => {
    while (next < pending.length) {
      const { board, title } = pending[next++]!;
      const run = await runOne({ title: { cartridge: title }, frames: [frame], input, grade: true }, true);
      const verdict = gradeRun(run);
      const entry: SurveyEntry = {
        board, title, ...verdict, mamekit: identity.commit,
        ...(run.pixels?.frames[0]?.pixels !== undefined ? { pixels: run.pixels.frames[0].pixels, offset: run.pixels.offset } : {}),
        ...(run.pixels?.images[0] ? { image: run.pixels.images[0] } : {}),
      };
      report.survey!.titles[board] = entry;
      saveReport(report);
      console.log(`  ${board.padEnd(14)} ${title.padEnd(12)} ${verdict.cause}` +
        (entry.pixels !== undefined ? ` ${entry.pixels} px` : '') + (verdict.detail ? `  ${verdict.detail.slice(0, 120)}` : ''));
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Number(option('--jobs') ?? 1)) }, worker));
  printSurvey(report.survey);
}

function printSurvey(result: NonNullable<OracleReport['survey']>): void {
  const entries = Object.values(result.titles);
  console.log(`\n${target} survey at frame ${result.frame}, ${entries.length} boards:`);
  for (const [key, list] of surveyGroups(entries)) {
    console.log(`  ${String(list.length).padStart(4)}  ${key.slice(0, 160)}`);
    if (key !== 'exact') console.log(`        ${list.slice(0, 12).map(entry => `${entry.board}/${entry.title}`).join(' ')}${list.length > 12 ? ' …' : ''}`);
  }
  console.log(`report: ${relative(projectRoot, reportPath)}`);
}

// --- shelf evidence ----------------------------------------------------------

interface ShelfListSource {
  list: string;
  cartridge: boolean;
  entries: { name: string; cloneof?: string; slot?: string; supported?: 'no' | 'partial' }[];
  dumped: (name: string) => boolean;
}

/** The machine's software lists as generated, each with which of its sets the library holds. */
function shelfLists(): ShelfListSource[] {
  const read = (url: string) => JSON.parse(readFileSync(join(outputDir.dir, url), 'utf8')) as { list: string; entries: ShelfListSource['entries'] };
  if (config.cart) {
    const catalog = read(config.cart.catalogUrl ?? 'softlist.json');
    const dumps = join(romsDir(projectRoot), cartridgeShelfDir(outputDir.category, target!, config.cart.list));
    return [{ list: catalog.list, cartridge: true, entries: catalog.entries, dumped: name => existsSync(join(dumps, `${name}.zip`)) }];
  }
  return (config.software?.shelves ?? []).filter(shelf => shelf.mountable).map(shelf => {
    const dumps = join(romsDir(projectRoot), config.software!.dumpsKey, shelf.list);
    return { list: shelf.list, cartridge: false, entries: read(shelf.catalogUrl).entries, dumped: name => existsSync(join(dumps, `${name}.zip`)) };
  });
}

/** The titles `--shelf` names, as `<list>:<name>` keys with a local dump. */
async function shelfSelection(lists: ShelfListSource[], what: string): Promise<string[]> {
  const keys = new Set<string>();
  const add = (source: ShelfListSource, name: string) => {
    const entry = source.entries.find(candidate => candidate.name === name);
    if (entry && entry.supported !== 'no' && source.dumped(name)) keys.add(`${source.list}:${name}`);
  };
  if (what === 'all') {
    for (const source of lists) for (const entry of source.entries) add(source, entry.name);
  } else if (what === 'checked') {
    // The sets already on record: with --retry, the ones to run again after a fix.
    for (const key of Object.keys(readShelfEvidence(projectRoot, target!).titles)) {
      const source = lists.find(candidate => key.startsWith(`${candidate.list}:`));
      if (source) add(source, key.slice(source.list.length + 1));
    }
  } else if (what === 'boards') {
    for (const source of lists.filter(candidate => candidate.cartridge)) {
      for (const { title } of pickSurveyTitles(source.entries.filter(entry => entry.supported !== 'no'), source.dumped)) add(source, title);
    }
    const { loadGenerationGameContracts } = await import('../../src/games/contracts.ts');
    for (const contract of (await loadGenerationGameContracts()).filter(candidate => candidate.game === target)) {
      if (contract.cartridge && lists[0]) add(lists[0], contract.cartridge);
      const source = contract.software && lists.find(candidate => candidate.list === contract.software!.list);
      if (source) add(source, contract.software!.name);
    }
  } else {
    for (const word of what.split(',').map(text => text.trim()).filter(Boolean)) {
      const at = word.indexOf(':');
      const source = at < 0 ? lists[0] : lists.find(candidate => candidate.list === word.slice(0, at));
      const name = at < 0 ? word : word.slice(at + 1);
      if (!source) throw new Error(`${target} has no software list for ${word}`);
      const named = source.entries.find(entry => entry.name === name);
      if (!named) throw new Error(`${source.list} lists no set named ${name}`);
      const family = named.cloneof ?? named.name;
      const members = flag('--versions')
        ? source.entries.filter(entry => (entry.cloneof ?? entry.name) === family).map(entry => entry.name)
        : [name];
      const before = keys.size;
      for (const member of members) add(source, member);
      if (keys.size === before && !members.some(member => keys.has(`${source.list}:${member}`))) {
        console.log(`  ${source.list}:${name}: no local dump, or MAME lists it as not working`);
      }
    }
  }
  return [...keys];
}

async function shelf(): Promise<void> {
  const frame = option('--frames') ? comparedFrames.at(-1)! : 1500;
  const lists = shelfLists();
  if (!lists.length) throw new Error(`${target} has no software list this build mounts`);
  let keys = await shelfSelection(lists, option('--shelf')!);
  const evidence = readShelfEvidence(projectRoot, target!);
  // A title already checked against this MAME release is not run again;
  // --retry runs the ones that did not pass, --fresh every one.
  const pending = keys.filter(key => {
    const known = evidence.titles[key];
    if (flag('--fresh') || known?.mame !== mame.version) return true;
    return flag('--retry') && !PASSING.includes(known.verdict);
  });
  if (option('--limit')) pending.splice(Number(option('--limit')));
  keys = pending;
  console.log(`${target}: ${keys.length} titles to check (frame ${frame}, ${Number(option('--jobs') ?? 1)} at a time)`);
  let next = 0;
  const worker = async () => {
    while (next < keys.length) {
      const key = keys[next++]!;
      const source = lists.find(candidate => key.startsWith(`${candidate.list}:`))!;
      const name = key.slice(source.list.length + 1);
      const input = (option('--input') ?? (source.cartridge ? 'start' : 'none')) as InputMode;
      const title: OracleTitle = source.cartridge ? { cartridge: name } : { software: { list: source.list, name } };
      const run = await runOne({ title, frames: [frame], input, grade: true }, true);
      const graded = gradeRun(run);
      const pixels = run.pixels?.frames[0]?.pixels;
      const verdict = shelfVerdict(graded.cause, pixels);
      const check: ShelfTitleCheck = {
        verdict, frame, input, mame: mame.version, mamekit: identity.commit, checked: new Date().toISOString().slice(0, 10),
        ...(run.grade?.picture ? { picture: run.grade.picture } : {}),
        ...(pixels !== undefined ? { pixels } : {}),
        ...(graded.detail ? { detail: graded.detail.slice(0, 160) } : {}),
      };
      // Read again before writing: another check of this target may be running.
      const latest = readShelfEvidence(projectRoot, target!);
      latest.titles[key] = check;
      if (!overlay) writeShelfEvidence(projectRoot, latest);
      console.log(`  ${key.padEnd(28)} ${verdict}${pixels ? ` ${pixels} px` : ''}${graded.detail ? `  ${graded.detail.slice(0, 100)}` : ''}`);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Number(option('--jobs') ?? 1)) }, worker));
  const result = readShelfEvidence(projectRoot, target!);
  const counts: Record<string, number> = {};
  for (const check of Object.values(result.titles)) counts[check.verdict] = (counts[check.verdict] ?? 0) + 1;
  console.log(`\n${target} shelf evidence: ${Object.entries(counts).map(([verdict, count]) => `${count} ${verdict}`).join(', ')}`);
  console.log(`evidence: ${relative(projectRoot, shelfEvidencePath(projectRoot, target!))} (${mameRuns} MAME runs); regenerate ${target} to rebuild its shelf`);
}

// --- main ------------------------------------------------------------------

if (flag('--shelf')) {
  await shelf();
} else if (flag('--survey')) {
  await survey();
} else {
  const titles: (OracleTitle | undefined)[] = option('--titles')
    ? option('--titles')!.split(',').map(parseTitle)
    : [titleArg ? parseTitle(titleArg) : undefined];
  const report = loadReport();
  const runs: Record<string, RunReport> = {};
  for (const title of titles) {
    // A console title gets Start presses; a computer title starts the way
    // its shelf does (typed command, PLAY) and a machine runs untouched.
    const input = (option('--input') ?? (title && outputDir.category === 'consoles' ? 'start' : 'none')) as InputMode;
    const run = await runOne({
      ...(title ? { title } : {}),
      frames: comparedFrames,
      input,
      ...(option('--scenario') ? { scenario: option('--scenario')! } : {}),
      ...(flag('--ram') ? { ram: ramRequest()! } : {}),
      ...(options.has('--io') ? { io: ioRequest()! } : {}),
      ...(option('--state-frames') ? { state: stateRequest() } : {}),
      ...(option('--events-frames') ? { events: eventsRequest() } : {}),
      ...(option('--draws-frames') ? { draws: framesOf('--draws-frames') } : {}),
      ...(flag('--audio') ? { audio: true } : {}),
    });
    report.runs[titleKey(title)] = run;
    runs[titleKey(title)] = run;
    saveReport(report);
  }
  if (option('--out')) writeFileSync(resolve(option('--out')!), `${JSON.stringify(runs, null, 2)}\n`);
  const mameNote = mameRuns ? `${mameRuns} MAME run${mameRuns > 1 ? 's' : ''}` : "MAME's side from the cache";
  console.log(overlay
    ? `not saved to ${relative(projectRoot, reportPath)}: ${overlay.short}'s runtime is an experiment (${mameNote})`
    : `report: ${relative(projectRoot, reportPath)} (${mameNote})`);
}
