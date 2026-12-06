/**
 * Which software titles run, as recorded evidence (#330).
 *
 * Every title of a software list is on its machine's shelf; what the shelf
 * says runs was checked: run on the generated machine beside MAME, by
 * `mamekit against <target> --shelf`, and the outcome kept here in
 * `src/games/shelf/<target>.json`. Nothing in these files is written by hand,
 * and no list of supported titles exists anywhere else: the generator reads
 * this (src/gen/shelf-index.ts).
 *
 * A check passes when the title drew a picture that kept changing and that
 * picture is the title's own. The second half is the Master System's lesson
 * (#172): its BIOS boots a built-in game for any cartridge it does not
 * accept, in MAME as on the generated machine, so a title can match MAME to
 * the pixel without ever running. A picture two titles of different families
 * end on is the machine's, not either title's (`machinePictures`).
 *
 * Whether the picture is MAME's to the pixel (`exact`) or runs and differs
 * (`runs`) is recorded and shown, and both pass.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** How one check came out. The first two pass. */
export type ShelfVerdict =
  | 'exact' | 'runs'
  /** drew, never moved, and the still picture is not MAME's */
  | 'static'
  /** drew nothing */
  | 'blank'
  /** the generated machine threw, or ran out of time */
  | 'error' | 'timeout'
  /** MAME itself did not run the title */
  | 'mame-error'
  /** no picture to compare, or one of another size than MAME's */
  | 'no-picture' | 'size';

export interface ShelfTitleCheck {
  verdict: ShelfVerdict;
  /** the frame of ours the picture was read at, and the input both sides got */
  frame: number;
  input: 'none' | 'start' | 'contract';
  /** the MAME release it was checked against, and the mamekit commit checked */
  mame: string;
  mamekit: string;
  /** the day of the check */
  checked: string;
  /** our picture at `frame`, hashed: what `machinePictures` compares */
  picture?: string;
  /** pixels differing from MAME's picture, when both drew one */
  pixels?: number;
  /** an error's message */
  detail?: string;
}

/**
 * A run's verdict, from how the comparison graded it (tools/compare/report.ts)
 * and how many pixels of its last picture differ from MAME's.
 *
 * A picture that never moves is a failure only when it is not MAME's: a title
 * waiting on a still screen (a player-select, a "press a key") does exactly
 * what it does in MAME, and that is recorded as exact. One that froze on
 * something else is not.
 */
export function shelfVerdict(cause: string, pixels: number | undefined): ShelfVerdict {
  if (cause === 'diverges') return 'runs';
  if (cause === 'static' && pixels === 0) return 'exact';
  return cause as ShelfVerdict;
}

/** src/games/shelf/<target>.json */
export interface ShelfEvidence {
  target: string;
  /** `<list>:<name>` -> its latest check */
  titles: Record<string, ShelfTitleCheck>;
}

export const PASSING: readonly ShelfVerdict[] = ['exact', 'runs'];

export function shelfEvidencePath(projectRoot: string, target: string): string {
  return join(projectRoot, 'src/games/shelf', `${target}.json`);
}

export function readShelfEvidence(projectRoot: string, target: string): ShelfEvidence {
  const path = shelfEvidencePath(projectRoot, target);
  if (!existsSync(path)) return { target, titles: {} };
  return JSON.parse(readFileSync(path, 'utf8')) as ShelfEvidence;
}

/** Written with its titles in name order, so a re-check moves only its own line. */
export function writeShelfEvidence(projectRoot: string, evidence: ShelfEvidence): void {
  const path = shelfEvidencePath(projectRoot, evidence.target);
  mkdirSync(dirname(path), { recursive: true });
  const titles = Object.fromEntries(Object.entries(evidence.titles).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
  const lines = Object.entries(titles).map(([key, check]) => `    ${JSON.stringify(key)}: ${JSON.stringify(check)}`);
  writeFileSync(path, `{\n  "target": ${JSON.stringify(evidence.target)},\n  "titles": {\n${lines.join(',\n')}\n  }\n}\n`);
}

/**
 * The pictures that are the machine's own: ones that passing titles of two
 * different families ended on, at the same frame with the same input.
 * `familyOf` gives a title's family (its parent's short name) from its key.
 */
export function machinePictures(evidence: ShelfEvidence, familyOf: (key: string) => string): Set<string> {
  const families = new Map<string, Set<string>>();
  for (const [key, check] of Object.entries(evidence.titles)) {
    if (!check.picture || !PASSING.includes(check.verdict)) continue;
    const scene = `${check.frame}/${check.input}/${check.picture}`;
    let seen = families.get(scene);
    if (!seen) families.set(scene, seen = new Set());
    seen.add(familyOf(key));
  }
  return new Set([...families].filter(([, seen]) => seen.size > 1).map(([scene]) => scene));
}

/** Why a title's check did not pass, or undefined when it did. */
export function shelfRefusal(
  check: ShelfTitleCheck | undefined,
  machine: ReadonlySet<string>,
): string | undefined {
  if (!check) return 'not checked';
  if (!PASSING.includes(check.verdict)) return check.verdict;
  if (check.picture && machine.has(`${check.frame}/${check.input}/${check.picture}`)) {
    return "the machine's own picture, not the title's";
  }
  return undefined;
}
