// The instrumented MAME: a build of the release in MAME_SRC with
// tools/mame-patches applied, for diagnosis only. Nothing a baseline or a
// comparison is judged by ever runs it; `mamekit trace` builds it and
// `mamekit diverge --rounds` reads what it wrote. docs/MAME.md has the whole
// procedure, the release bump included.
//
// The patch is applied in a git worktree of the MAME clone, checked out at
// the release's commit under .mamekit/mame-diag/<version>/src: MAME_SRC
// itself is never edited. The worktree is disposable -- the release and the
// patch make it again -- and kept between builds for its object files.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parseSourceVersion } from '../../src/gen/listxml.ts';
import { projectRoot } from './mame-side.ts';
import { localRoot } from './paths.ts';

export const patchDir = join(projectRoot, 'tools/mame-patches');
export const diagRoot = join(localRoot, 'mame-diag');

/** `0.289`, the release MAME_SRC is checked out at. */
export function sourceVersion(mameSrc: string): string {
  const version = parseSourceVersion(readFileSync(join(mameSrc, 'makefile'), 'utf8'));
  if (!version) throw new Error(`no BARE_BUILD_VERSION in ${join(mameSrc, 'makefile')}`);
  return version;
}

/** The make SUBTARGET a driver file is built as: `mkc64` for `src/mame/commodore/c64.cpp`. */
export function traceSubtarget(driver: string): string {
  return `mk${basename(driver).replace(/\.cpp$/, '').replace(/[^a-z0-9]/gi, '')}`.toLowerCase();
}

export const traceWorktree = (version: string): string => join(diagRoot, version, 'src');

/** The SUBTARGET of the one build that holds every contract's driver (`mamekit trace --all`). */
export const TRACE_ALL = 'mkall';

/**
 * Where the instrumented binary for a driver is, built or not: the build of
 * every driver when there is one, else the driver's own.
 */
export function traceBinary(version: string, driver: string): string {
  const all = join(traceWorktree(version), TRACE_ALL);
  const one = join(traceWorktree(version), traceSubtarget(driver));
  // The newer of the two: a driver's build made after the patches changed
  // has what the older all-drivers build lacks (MAMEKIT_NETLIST was silent
  // in an mkall from the day before).
  if (!existsSync(all)) return one;
  return existsSync(one) && statSync(one).mtimeMs > statSync(all).mtimeMs ? one : all;
}

export const patchFiles = (): string[] => existsSync(patchDir)
  ? readdirSync(patchDir).filter(name => name.endsWith('.patch')).sort().map(name => join(patchDir, name))
  : [];

function git(cwd: string, args: string[]): { status: number; output: string } {
  const ran = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return { status: ran.status ?? 1, output: `${ran.stdout}${ran.stderr}`.trim() };
}

/**
 * The worktree at MAME_SRC's commit with every patch applied, made if it is
 * not there. A patch that no longer applies stops here, by name: that is the
 * release bump's one manual step (docs/MAME.md).
 */
export function prepareTraceWorktree(mameSrc: string, log: (line: string) => void): string {
  const version = sourceVersion(mameSrc);
  const worktree = traceWorktree(version);
  const dirty = git(mameSrc, ['status', '--porcelain', '--untracked-files=no']);
  if (dirty.output) throw new Error(`MAME_SRC has local changes; it must be a clean checkout of the release:\n${dirty.output}`);
  if (!existsSync(join(worktree, 'makefile'))) {
    mkdirSync(join(diagRoot, version), { recursive: true });
    git(mameSrc, ['worktree', 'prune']);
    const made = git(mameSrc, ['worktree', 'add', '--detach', worktree, 'HEAD']);
    if (made.status !== 0) throw new Error(`git worktree add failed: ${made.output}`);
    log(`worktree of MAME ${version} at ${worktree}`);
  }
  // Already as the patches leave it: nothing is touched, so make rebuilds nothing.
  const patches = patchFiles();
  if (patches.length && patches.every(patch => git(worktree, ['apply', '--reverse', '--check', '--whitespace=nowarn', patch]).status === 0)) {
    return worktree;
  }
  // Back to the release, then every patch: the worktree is the patches' and
  // nothing else's, so one that changed is simply applied again.
  git(worktree, ['checkout', '--', '.']);
  git(worktree, ['clean', '-fdq', '--', 'src', 'scripts']);
  for (const patch of patches) {
    const applied = git(worktree, ['apply', '--3way', '--whitespace=nowarn', patch]);
    if (applied.status !== 0) {
      throw new Error(`${basename(patch)} does not apply to MAME ${version}:\n${applied.output}\n` +
        `Fix it in ${worktree}, then write it back with \`mamekit trace --export\` (docs/MAME.md).`);
    }
    // --3way stages what it applied; the worktree's index is of no interest.
    git(worktree, ['reset', '-q']);
    log(`applied ${basename(patch)}`);
  }
  return worktree;
}

/** Write the worktree's changes back as the patch: after fixing one by hand. */
export function exportTracePatch(mameSrc: string, name = 'core-trace.patch'): string {
  const worktree = traceWorktree(sourceVersion(mameSrc));
  git(worktree, ['add', '-N', '--', 'src']);
  const diff = spawnSync('git', ['diff', '--', 'src'], { cwd: worktree, encoding: 'utf8', maxBuffer: 64 << 20 });
  git(worktree, ['reset', '-q']);
  if (diff.status !== 0 || !diff.stdout.trim()) throw new Error(`no changes in ${worktree} to export`);
  mkdirSync(patchDir, { recursive: true });
  const path = join(patchDir, name);
  writeFileSyncAtomic(path, diff.stdout);
  return path;
}

function writeFileSyncAtomic(path: string, text: string): void {
  // One patch file, written whole: a half-written one would fail the next build confusingly.
  writeFileSync(`${path}.tmp`, text);
  renameSync(`${path}.tmp`, path);
}

/** Remove the worktree (and its entry in the MAME clone) for this release, or every release. */
export function cleanTrace(mameSrc: string, all: boolean): string[] {
  const removed: string[] = [];
  const versions = all && existsSync(diagRoot) ? readdirSync(diagRoot) : [sourceVersion(mameSrc)];
  for (const version of versions) {
    const worktree = traceWorktree(version);
    if (existsSync(worktree)) git(mameSrc, ['worktree', 'remove', '--force', worktree]);
    rmSync(join(diagRoot, version), { recursive: true, force: true });
    removed.push(version);
  }
  git(mameSrc, ['worktree', 'prune']);
  return removed;
}

// --- reading a trace ---------------------------------------------------------

/** One line of the trace: its kind, the machine time it is about, and the rest as written. */
export interface TraceEvent {
  kind: string;
  /** Seconds, for ordering against an access log; `exact` holds every digit. */
  time: number;
  exact: string;
  fields: string[];
  /** Position in the file: the order MAME did things in. */
  index: number;
}

/** Which field of each kind is the time the event happened at (mktrace.h). */
const TIME_FIELD: Record<string, number> = {
  R: 0, X: 2, M: 0, E: 1, T: 0, A: 0, Y: 0, N: 0, B: 0, Q: 0, L: 0, K: 0, H: 0, V: 0, U: 0, O: 0, F: 0, P: 0,
};

export function parseTrace(text: string): TraceEvent[] {
  const events: TraceEvent[] = [];
  let index = 0;
  for (const line of text.split('\n')) {
    if (!line) continue;
    const [kind, ...fields] = line.split(' ');
    const at = TIME_FIELD[kind!];
    if (at === undefined || fields[at] === undefined) continue;
    events.push({ kind: kind!, time: Number(fields[at]), exact: fields[at]!, fields, index: index++ });
  }
  return events;
}

const us = (exact: string): string => {
  if (exact === 'never') return exact;
  const [seconds, attos = ''] = exact.split('.');
  // Microseconds with twelve decimals: every attosecond digit, read as a time.
  const digits = `${seconds}${attos.padEnd(18, '0')}`.replace(/^0+(?=\d{13})/, '');
  return `${digits.slice(0, -12) || '0'}.${digits.slice(-12)} us`;
};

/** One event as a person reads it. */
export function describeTraceEvent(event: TraceEvent): string {
  const f = event.fields;
  switch (event.kind) {
    case 'R': return `round      base ${us(f[0]!)}  target ${us(f[1]!)}  (${f[2] === 'timer' ? 'ends at a timer' : 'a quantum'})`;
    case 'X': return `  ran      ${f[0]} ${f[1]} cycles, now at ${us(f[2]!)}${f[4] ? ' (suspended: eaten)' : ''}`;
    case 'M': return `  target   moved to ${us(f[0]!)}: that device stopped short`;
    case 'E': return `  ran      ${f[0]} (no clock) to ${us(f[1]!)}`;
    case 'T': return `timer      ${f[1]} fires, due ${us(f[0]!)}${f[2] !== '0' ? `  param ${f[2]}` : ''}`;
    case 'A': return `  armed    ${f[3]} at ${us(f[0]!)} for ${us(f[1]!)}${f[2] !== 'never' ? `  every ${us(f[2]!)}` : ''}`;
    case 'Y': return `  posted   ${f[2]} at ${us(f[0]!)}${f[1] !== f[0] ? ` for ${us(f[1]!)}` : ' (synchronize)'}`;
    case 'N': return `  timer    ${f[1]} ${f[2] === '1' ? 'enabled' : 'disabled'} at ${us(f[0]!)}`;
    case 'B': return `  aborted  ${f[1]}'s slice at ${us(f[0]!)}, ${f[2]} cycles given back`;
    case 'Q': return `  line     ${f[1]} line ${f[2]} -> ${f[3]} asked at ${us(f[0]!)}`;
    case 'L': return `line       ${f[1]} line ${f[2]} = ${f[3]} at ${us(f[0]!)}${f[4] !== '0' ? `  vector ${f[4]}` : ''}`;
    case 'K': return `  irq ack  ${f[1]} line ${f[2]} at ${us(f[0]!)}  pc ${f[4]}`;
    case 'H': return `  ${f[2]!.padEnd(8)} ${f[1]} reason ${f[3]} at ${us(f[0]!)}`;
    case 'V': return `screen     ${f[1]} VBLANK ${f[2]}s at ${us(f[0]!)}  frame_number ${f[3]}`;
    case 'U': return `  screen   ${f[1]} update_partial(${f[2]}) at ${us(f[0]!)}`;
    case 'O': return `  screen   ${f[1]} reset_origin(${f[2]}, ${f[3]}) at ${us(f[0]!)}`;
    case 'F': return `ports      frame update at ${us(f[0]!)}`;
    case 'P': return `  port     ${f[1]} read ${f[2]} at ${us(f[0]!)}`;
    default: return `${event.kind} ${f.join(' ')}`;
  }
}

/**
 * The events around a machine time, whole rounds: from the round that began
 * `before` seconds ahead of it to the end of the round `after` seconds on.
 */
export function traceAround(events: readonly TraceEvent[], seconds: number, before: number, after: number): TraceEvent[] {
  let first = events.findIndex(event => event.time >= seconds - before);
  if (first < 0) return [];
  while (first > 0 && events[first]!.kind !== 'R') first--;
  let last = first;
  while (last < events.length && events[last]!.time <= seconds + after) last++;
  while (last < events.length && events[last]!.kind !== 'R') last++;
  return events.slice(first, last);
}
