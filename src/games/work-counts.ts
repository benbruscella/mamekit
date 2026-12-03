/**
 * The deterministic speed gate (#314): a contract's work counts at each
 * checkpoint, recorded beside its goldens, and the policy that compares a
 * run's against them.
 *
 * Wall-clock fps depends on the runner, so it only warns. The work a machine
 * does to reach a frame doesn't depend on the runner: the counters in
 * src/ir/work-count.ts give the same numbers on any host and any run. So a
 * rise isn't noise. The tolerance is policy. A change that makes a contract
 * do more than 5% more work, and more than a small absolute amount, has to
 * be accepted by re-recording, with a reason, as a golden is.
 *
 * Only totals are gated: each CPU's cycles, rounds, timer callbacks, handler
 * calls, interpreted calls, and each stream's updates and samples. The
 * interpreted calls by name are recorded and reported, so a failing total
 * names the methods that grew.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { WorkCounts } from '../ir/work-count.ts';

export type { WorkCounts };

/** The line a contract below its fps threshold prints, which the matrix reads. */
export const FPS_WARNING = 'please check fps:';
/** The line a contract whose work fell prints, which the matrix reads. */
export const WORK_FELL = 'work fell:';

/** A contract's recorded counts: `src/games/work/<contract>.json`. */
export interface ContractWork {
  contract: string;
  /** Cumulative counts at each checkpoint frame, from power-on. */
  checkpoints: Record<string, WorkCounts>;
}

/** A rise fails only past this fraction of the recorded count... */
export const WORK_RISE_FRACTION = 0.05;
/** ...and by more than this many, so a counter going 3 -> 4 can't fail. */
export const WORK_RISE_FLOOR = 1_000;

export interface WorkChange {
  checkpoint: string;
  /** `rounds`, `cycles.maincpu`, `streams.ym.samples` ... */
  counter: string;
  before: number;
  after: number;
}

export interface WorkComparison {
  /** Rises past the tolerance: these fail the contract. */
  rises: WorkChange[];
  /** Falls past it: reported as improvements worth re-recording. */
  falls: WorkChange[];
  /** Checkpoints one side has and the other doesn't. */
  unmatched: string[];
}

/** The file a contract's counts are recorded in. */
export function workPath(root: string, key: string): string {
  return join(root, 'src/games/work', `${key.replace(/[^\w.-]+/g, '_')}.json`);
}

export function readContractWork(root: string, key: string): ContractWork | undefined {
  const path = workPath(root, key);
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) as ContractWork : undefined;
}

/** One counter to a line, so a re-record's diff says what moved. */
export function renderContractWork(work: ContractWork): string {
  return `${JSON.stringify(work, null, 2)}\n`;
}

export function writeContractWork(root: string, work: ContractWork): void {
  const path = workPath(root, work.contract);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, renderContractWork(work));
}

/** The gated totals of one checkpoint's counts, by counter name. */
export function gatedTotals(counts: WorkCounts): Map<string, number> {
  const totals = new Map<string, number>();
  for (const [tag, cycles] of Object.entries(counts.cycles)) totals.set(`cycles.${tag}`, cycles);
  totals.set('rounds', counts.rounds);
  totals.set('timers', counts.timers);
  totals.set('handlerCalls', counts.handlerCalls);
  totals.set('interpreted', counts.interpreted);
  for (const [tag, stream] of Object.entries(counts.streams)) {
    totals.set(`streams.${tag}.updates`, stream.updates);
    totals.set(`streams.${tag}.samples`, stream.samples);
  }
  return totals;
}

/** Whether `after` is past the tolerance from `before`, in either direction. */
export function pastTolerance(before: number, after: number): boolean {
  const moved = Math.abs(after - before);
  return moved > WORK_RISE_FLOOR && moved > before * WORK_RISE_FRACTION;
}

/** A run's counts against the recorded ones, checkpoint by checkpoint. */
export function compareWork(recorded: ContractWork, measured: ContractWork): WorkComparison {
  const rises: WorkChange[] = [];
  const falls: WorkChange[] = [];
  const unmatched: string[] = [];
  const checkpoints = [...new Set([...Object.keys(recorded.checkpoints), ...Object.keys(measured.checkpoints)])]
    .sort((left, right) => Number(left) - Number(right));
  for (const checkpoint of checkpoints) {
    const was = recorded.checkpoints[checkpoint];
    const now = measured.checkpoints[checkpoint];
    if (!was || !now) {
      unmatched.push(checkpoint);
      continue;
    }
    const before = gatedTotals(was);
    const after = gatedTotals(now);
    // A counter one side lacks (a stream that never updated) counted nothing there.
    for (const counter of new Set([...before.keys(), ...after.keys()])) {
      const change = { checkpoint, counter, before: before.get(counter) ?? 0, after: after.get(counter) ?? 0 };
      if (!pastTolerance(change.before, change.after)) continue;
      (change.after > change.before ? rises : falls).push(change);
    }
  }
  return { rises, falls, unmatched };
}

/** `1,234 -> 1,400 (+13.5%)` */
export function describeChange(change: WorkChange): string {
  const percent = change.before ? ((change.after - change.before) / change.before) * 100 : Infinity;
  const sign = percent > 0 ? '+' : '';
  return `${change.counter} at frame ${change.checkpoint}: ${change.before.toLocaleString('en-US')} -> ` +
    `${change.after.toLocaleString('en-US')} (${Number.isFinite(percent) ? `${sign}${percent.toFixed(1)}%` : 'new'})`;
}

/**
 * The interpreted methods that grew most between the two counts at a
 * checkpoint, for a failing `interpreted` total.
 */
export function interpretedGrowth(recorded: WorkCounts, measured: WorkCounts, limit = 5): string[] {
  const names = new Set([...Object.keys(recorded.interpretedByName), ...Object.keys(measured.interpretedByName)]);
  return [...names]
    .map(name => ({
      name,
      before: recorded.interpretedByName[name] ?? 0,
      after: measured.interpretedByName[name] ?? 0,
    }))
    .filter(entry => entry.after > entry.before)
    .sort((left, right) => (right.after - right.before) - (left.after - left.before))
    .slice(0, limit)
    .map(entry => `${entry.name} ${entry.before.toLocaleString('en-US')} -> ${entry.after.toLocaleString('en-US')}`);
}

/**
 * Why a contract fails the gate, or undefined when it passes: every rise,
 * with the interpreted methods that grew under a rising `interpreted` total.
 */
export function workFailure(key: string, recorded: ContractWork, measured: ContractWork): string | undefined {
  const { rises, unmatched } = compareWork(recorded, measured);
  if (!rises.length && !unmatched.length) return undefined;
  const lines = [`${key}: the contract does more work than was recorded (src/games/work/, #314):`];
  for (const rise of rises) {
    lines.push(`  ${describeChange(rise)}`);
    if (rise.counter === 'interpreted') {
      for (const grew of interpretedGrowth(recorded.checkpoints[rise.checkpoint]!, measured.checkpoints[rise.checkpoint]!)) {
        lines.push(`    ${grew}`);
      }
    }
  }
  if (unmatched.length) lines.push(`  checkpoints recorded or run on one side only: ${unmatched.join(', ')}`);
  lines.push(
    `A rise past ${WORK_RISE_FRACTION * 100}% (and ${WORK_RISE_FLOOR.toLocaleString('en-US')}) is a slowdown whatever the ` +
      'runner. Find what grew, or accept it with a reason: node src/games/record-goldens.ts ' + key,
  );
  return lines.join('\n');
}
