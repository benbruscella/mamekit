/**
 * Build the instrumented MAME a machine's driver needs: the release in
 * MAME_SRC with tools/mame-patches applied, which writes what MAME's core did
 * and when (scheduler rounds, timers, input lines, the screen, the ports).
 * `mamekit diverge --rounds` runs it and reads the trace.
 *
 *   mamekit trace <target>      build it for the target's driver (about ten
 *                               minutes the first time, a minute after that)
 *   mamekit trace --all         build one binary holding every contract's driver,
 *                               once per MAME release (the best part of an hour);
 *                               `diverge --rounds` then needs no build per machine
 *   mamekit trace --export      write the worktree's changes back to
 *                               tools/mame-patches (after fixing a patch by hand)
 *   mamekit trace --clean       remove this release's worktree and binaries
 *   mamekit trace --clean-all   remove every release's
 *
 *   --jobs N                    make's -j (default: the cores, less two)
 *
 * MAME_SRC is never edited: the patch is applied in a git worktree of it
 * under .mamekit/mame-diag/<release>/src, which is disposable and kept for
 * its object files. The stock MAME_BIN remains what every baseline and
 * comparison runs. docs/MAME.md covers moving to a new MAME release.
 */

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cpus } from 'node:os';
import { join, relative } from 'node:path';
import { loadGenerationGameContracts } from '../../src/games/contracts.ts';
import { mameSourceDir } from '../../src/paths.ts';
import { projectRoot } from './mame-side.ts';
import { cleanTrace, exportTracePatch, prepareTraceWorktree, sourceVersion, TRACE_ALL, traceSubtarget } from './mame-trace.ts';

const argv = process.argv.slice(2);
const flag = (name: string) => argv.includes(name);
const valueOf = (name: string) => { const at = argv.indexOf(name); return at >= 0 ? argv[at + 1] : undefined; };
const target = argv.find((arg, index) => !arg.startsWith('--') && argv[index - 1] !== '--jobs');
const mameSrc = mameSourceDir(projectRoot);

if (flag('--clean') || flag('--clean-all')) {
  const removed = cleanTrace(mameSrc, flag('--clean-all'));
  console.log(`removed the instrumented MAME for ${removed.join(', ') || 'nothing'}`);
  process.exit(0);
}
if (flag('--export')) {
  console.log(`wrote ${relative(projectRoot, exportTracePatch(mameSrc))}`);
  process.exit(0);
}
const everything = flag('--all');
if (!target && !everything) {
  console.error('usage: mamekit trace <target> | --all | --export | --clean | --clean-all');
  process.exit(2);
}

const contracts = await loadGenerationGameContracts() as { game: string; driver?: string }[];
const drivers = everything
  ? [...new Set(contracts.flatMap(contract => contract.driver ? [contract.driver] : []))].sort()
  : contracts.filter(candidate => candidate.game === target).flatMap(contract => contract.driver ? [contract.driver] : []).slice(0, 1);
if (!drivers.length) throw new Error(`${target} has no acceptance contract naming its driver`);
const driver = drivers.join(',');

const version = sourceVersion(mameSrc);
const worktree = prepareTraceWorktree(mameSrc, line => console.log(line));
const subtarget = everything ? TRACE_ALL : traceSubtarget(drivers[0]!);
const jobs = valueOf('--jobs') ?? String(Math.max(1, cpus().length - 2));
console.log(`building MAME ${version} for ${everything ? `${drivers.length} drivers` : driver} as ${subtarget} (make -j${jobs}); the log follows`);
const made = spawnSync('make', [`SUBTARGET=${subtarget}`, `SOURCES=${driver}`, 'NOWERROR=1', 'REGENIE=1', `-j${jobs}`],
  { cwd: worktree, stdio: 'inherit' });
const binary = join(worktree, subtarget);
if (made.status !== 0 || !existsSync(binary)) {
  console.error(`the build failed (make exited ${made.status})`);
  process.exit(1);
}
console.log(`\ninstrumented MAME ${version} for ${everything ? 'every contract' : target}: ${relative(projectRoot, binary)}`);
console.log(`use it with: mamekit diverge ${target ?? '<target>'} ... --rounds`);
