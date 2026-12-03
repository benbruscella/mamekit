/** Complete, non-fail-fast real-ROM acceptance runner. */

import { spawn } from 'node:child_process';
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCandidateGameContracts, loadGameContracts } from './contracts.ts';
import { snapshotDist } from '../gen/dist-snapshot.ts';
import { shardContracts, type ContractDurations } from './acceptance-shards.ts';
import { FPS_WARNING, WORK_FELL } from './work-counts.ts';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

interface AcceptanceResult {
  target: string;
  status: 'passed' | 'failed';
  durationMs: number;
  attempts: number;
  signal?: string;
  /** The contract stopped answering and was killed; see TARGET_TIMEOUT_MS. */
  timedOut?: boolean;
  detail?: string;
  /** Emulated frames per wall-clock second, and the threshold it is checked against: a warning, never a failure (#314). */
  fps?: number;
  minimumFps?: number;
  /** The contract's own lines: below its fps threshold, a work count that fell. */
  notices?: string[];
}

/**
 * The longest any one contract may take before it is treated as stuck.
 *
 * The slowest accepted contract, the PAL C64 loading a disk through its 1541
 * (`c64p:disk`, 2,600 frames in lockstep with the drive's processor), takes
 * about a minute and a half locally and a few on a hosted runner. Without a cap a
 * child that never exits takes the whole run down with it: the job sits
 * silent for the rest of its hour, GitHub kills it for time, and nothing in
 * the log says which contract stopped. Eight minutes is well over the
 * slowest -- the T-Unit boards, whose TMS34010s compiled whole run near 300 s
 * on a hosted runner (#249) -- and still leaves the run its budget.
 * `--timeout <minutes>` raises it
 * for a run that needs longer: the candidates' tape loads are 12,000 and
 * 16,500 frames.
 */
const TARGET_TIMEOUT_MS = Number(option('--timeout') ?? 8) * 60_000;

/** Grace between asking a stuck child to stop and insisting. */
const KILL_GRACE_MS = 5_000;

interface AcceptanceReport {
  schemaVersion: 1;
  commit: string;
  generatedAt: string;
  passed: number;
  failed: number;
  results: AcceptanceResult[];
}

function contractKey(contract: { game: string; scenarioId?: string }): string {
  return contract.scenarioId ? `${contract.game}:${contract.scenarioId}` : contract.game;
}

function git(args: string[]): string {
  return execFileSync('git', args, { cwd: projectRoot, encoding: 'utf8' }).trim();
}

function runOne(target: string, attempt: number): Promise<AcceptanceResult> {
  const started = Date.now();
  return new Promise(resolveRun => {
    const child = spawn(process.execPath, ['src/games/acceptance.ts', target], {
      cwd: projectRoot,
      env: process.env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    let timedOut = false;
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', chunk => { output += chunk; });
    child.stderr.on('data', chunk => { output += chunk; });
    child.once('error', error => { output += `${error.stack ?? error.message}\n`; });
    // A contract that stops answering is killed and reported by name, rather
    // than left to run the whole job out of time in silence.
    const insist = setTimeout(() => { child.kill('SIGKILL'); }, TARGET_TIMEOUT_MS + KILL_GRACE_MS);
    const stop = setTimeout(() => {
      timedOut = true;
      output += `no result after ${TARGET_TIMEOUT_MS / 1000}s; stopping it\n`;
      child.kill('SIGTERM');
    }, TARGET_TIMEOUT_MS);
    child.once('close', (code, signal) => {
      clearTimeout(stop);
      clearTimeout(insist);
      const status = code === 0 && !timedOut ? 'passed' as const : 'failed' as const;
      const fps = /: ([\d.]+) emulated fps \(minimum ([\d.]+)\)/.exec(output);
      const notices = output.split('\n')
        .filter(line => line.startsWith(FPS_WARNING) || line.startsWith(WORK_FELL));
      resolveRun({
        target,
        status,
        ...(fps ? { fps: Number(fps[1]), minimumFps: Number(fps[2]) } : {}),
        ...(notices.length ? { notices } : {}),
        durationMs: Date.now() - started,
        attempts: attempt,
        ...(signal && !timedOut ? { signal } : {}),
        ...(timedOut ? { timedOut: true } : {}),
        ...(status === 'failed'
          ? { detail: `${signal && !timedOut ? `signal ${signal}\n` : ''}${output.trimEnd()}` }
          : {}),
      });
    });
  });
}

async function runTarget(target: string): Promise<AcceptanceResult> {
  let result = await runOne(target, 1);
  // macOS can occasionally terminate a large generated Node module during
  // rapid process churn, and a machine that stops answering is the same kind
  // of accident. Retry both; deterministic assertion failures remain
  // single-shot and visible.
  //
  // fps fails nothing any more (#314): a contract below its threshold warns,
  // and the work count is the gate, which no runner can move.
  if (result.status === 'failed' && (result.signal || result.timedOut)) {
    console.warn(`RETRY ${target} after ${result.signal ?? 'no result in time'}`);
    await new Promise(resolveWait => setTimeout(resolveWait, 10_000));
    result = await runOne(target, 2);
  }
  return result;
}

function option(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

/**
 * `--shard 2/8` runs one runner's share of the contracts, so the gate can be
 * split across runners instead of one runner spending half an hour on it;
 * `--durations <file>` balances the shares by each contract's measured
 * duration (src/games/acceptance-shards.ts).
 *
 * Sharding is across machines, never within one: every contract measures its
 * emulated fps against wall clock, and two contracts sharing a runner's cores
 * would drag each other under their thresholds. fps only warns (#314), but a
 * warning should be about the build, not the load.
 */
function shardOf(targets: string[], spec: string | undefined): string[] {
  if (!spec) return targets;
  const durationsFile = option('--durations');
  const durations = durationsFile && existsSync(durationsFile)
    ? JSON.parse(readFileSync(durationsFile, 'utf8')) as ContractDurations
    : undefined;
  if (durationsFile && !durations) console.log(`no ${durationsFile} yet: shards interleave`);
  return shardContracts(targets, spec, durations);
}

// `--candidates` runs the candidate contracts instead, which no gate requires:
// it is how a candidate that stops working is seen (issue #208).
// Every contract runs from one frozen clone of dist (src/gen/dist-snapshot.ts):
// the run is an hour, and a rebuild in the middle of it would otherwise give
// its later contracts another runtime. MAMEKIT_OUT_ROOT names a tree to run
// instead; `--live-dist` runs dist itself.
if (!process.env.MAMEKIT_OUT_ROOT && !process.argv.includes('--live-dist')) {
  process.env.MAMEKIT_OUT_ROOT = snapshotDist(projectRoot, 'acceptance');
}
const candidates = process.argv.includes('--candidates');
// `--checks`: only the checks that can't be faked, not goldens or work counts
// (acceptance-harness `checksOnly`): what CI runs for the candidates a PR reaches.
if (process.argv.includes('--checks')) process.env.MAMEKIT_CHECKS_ONLY = '1';
const kind = candidates ? 'candidate' : 'accepted';
const allTargets = (await (candidates ? loadCandidateGameContracts() : loadGameContracts())).map(contractKey);
const requested = (process.env.MAMEKIT_ACCEPTANCE_GAMES ?? '')
  .split(',').map(value => value.trim()).filter(Boolean);
const selected = requested.length ? requested : allTargets;
const unknown = selected.filter(target => !allTargets.includes(target));
if (unknown.length) throw new Error(`unknown ${kind} contract(s): ${unknown.join(', ')}`);
const shard = option('--shard');
const targets = shardOf(selected, shard);
if (shard) console.log(`shard ${shard}: ${targets.length} of ${selected.length} contracts`);

const commit = git(['rev-parse', 'HEAD']);

const report = (result: AcceptanceResult, target: string): void => {
  const seconds = (result.durationMs / 1000).toFixed(1);
  console.log(`${result.status === 'passed' ? 'PASS' : 'FAIL'} ${target} (${seconds}s` +
    `${result.timedOut ? ', stopped for taking too long' : ''})`);
  if (result.detail) console.error(result.detail);
};

/**
 * `--jobs N` runs N contracts at once, for a developer's machine with cores
 * to spare: the run is an hour one at a time. Whatever fails beside others
 * (a native signal under load) is run again by itself afterwards, and that
 * run decides. Neither the hashes nor the work counts a contract asserts
 * depend on load; its fps does, so fps warnings from such a run are marked.
 */
const jobs = Math.max(1, Number(option('--jobs') ?? 1) || 1);
const results: AcceptanceResult[] = [];
if (jobs === 1) {
  for (const [index, target] of targets.entries()) {
    const result = await runTarget(target);
    results.push(result);
    report(result, target);
    if (index < targets.length - 1 && !process.argv.includes('--no-gap')) {
      await new Promise(resolveWait => setTimeout(resolveWait, 5_000));
    }
  }
} else {
  const beside = new Map<string, AcceptanceResult>();
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, targets.length) }, async () => {
    while (next < targets.length) {
      const target = targets[next++]!;
      const result = await runOne(target, 1);
      beside.set(target, result);
      if (result.status === 'passed') report(result, target);
      else console.warn(`AGAIN ${target}: failed beside ${jobs - 1} others, to run alone`);
    }
  }));
  for (const target of targets) {
    let result = beside.get(target)!;
    if (result.status === 'failed') {
      result = await runTarget(target);
      report(result, target);
    }
    results.push(result);
  }
}

const summary: AcceptanceReport = {
  schemaVersion: 1,
  commit,
  generatedAt: new Date().toISOString(),
  passed: results.filter(result => result.status === 'passed').length,
  failed: results.filter(result => result.status === 'failed').length,
  results,
};
const reportPath = resolve(option('--report') ??
  (candidates ? '.cache/candidate-report.json' : '.cache/acceptance-report.json'));
mkdirSync(dirname(reportPath), { recursive: true });
writeFileSync(reportPath, `${JSON.stringify(summary, null, 2)}\n`);
console.log(`\n${summary.passed}/${results.length} ${kind} contracts passed`);
console.log(`report: ${reportPath}`);
reportNotices(results, jobs);

if (summary.failed) process.exitCode = 1;

/**
 * What passed but wants a look (#314): contracts below their fps threshold,
 * which never fails a build because it depends on the runner, and work
 * counts that fell, worth re-recording. On GitHub Actions each is a warning
 * annotation and a line of the job summary; the build stays green.
 */
function reportNotices(results: readonly AcceptanceResult[], jobs: number): void {
  const fpsLines = results.flatMap(result => result.fps !== undefined && result.minimumFps !== undefined &&
    result.fps < result.minimumFps ? [`${result.target} ${result.fps.toFixed(1)}, threshold ${result.minimumFps}`] : []);
  const fell = results.flatMap(result => (result.notices ?? []).filter(line => line.startsWith(WORK_FELL)));
  if (!fpsLines.length && !fell.length) return;
  const beside = jobs > 1 ? ` (measured ${jobs} at a time, so load counts too)` : '';
  if (fpsLines.length) {
    console.warn(`\nplease check fps${beside}:`);
    for (const line of fpsLines) console.warn(`  ${line}`);
  }
  if (fell.length) {
    console.log('\nwork fell (a speed-up worth re-recording):');
    for (const line of fell) console.log(`  ${line.slice(WORK_FELL.length).trim()}`);
  }
  if (process.env.GITHUB_ACTIONS !== 'true') return;
  for (const line of fpsLines) console.log(`::warning title=please check fps::${line}`);
  for (const line of fell) console.log(`::notice title=work fell::${line.slice(WORK_FELL.length).trim()}`);
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;
  const markdown: string[] = [];
  if (fpsLines.length) {
    markdown.push(`### Please check fps${beside}`, '',
      'Below the contract\'s threshold on this runner. A warning, not a failure: fps depends on the runner (#314).', '',
      ...fpsLines.map(line => `- ${line}`), '');
  }
  if (fell.length) {
    markdown.push('### Work fell', '', 'A speed-up worth re-recording (`node src/games/record-goldens.ts <contract>`).', '',
      ...fell.map(line => `- ${line.slice(WORK_FELL.length).trim()}`), '');
  }
  appendFileSync(summaryPath, `${markdown.join('\n')}\n`);
}
