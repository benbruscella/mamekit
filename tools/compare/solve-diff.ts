// A netlist's solves, MAME's against ours, solver by solver (`mamekit levels
// --solves`). Both logs are the instrumented MAME's MAMEKIT_NETLIST form:
//   N <solver> <k> <net> [<terminal> ...]   a solver's k-th net, before its first solve
//   S <ticks|-> <solver> <why> <next> <v0> <v1> ...
// with times in 100 ps ticks, `-` for a solve skipped as up to date. MAME
// names a net and lists its terminals; ours (netlist-solver.ts) names a group
// `g<n>` and each net after one of its terminals. So a net of ours is MAME's
// net whose terminals hold that name, and a group of ours is the solver its
// nets are in.

export interface SolveLogNet { name: string; terminals: string[] }
export interface Solve { at?: number; next: number; v: number[] }
export interface SolveLog {
  nets: Map<string, SolveLogNet[]>;
  solves: Map<string, Solve[]>;
}

export function parseSolveLog(text: string): SolveLog {
  const nets = new Map<string, SolveLogNet[]>();
  const solves = new Map<string, Solve[]>();
  for (const line of text.split('\n')) {
    const parts = line.trim().split(/\s+/);
    if (parts[0] === 'N' && parts.length >= 4) {
      const list = nets.get(parts[1]!) ?? [];
      list[Number(parts[2])] = { name: parts[3]!, terminals: parts.slice(4) };
      nets.set(parts[1]!, list);
    } else if (parts[0] === 'S' && parts.length >= 5) {
      const list = solves.get(parts[2]!) ?? [];
      list.push({
        ...(parts[1] === '-' ? {} : { at: Number(parts[1]) }),
        next: Number(parts[4]),
        v: parts.slice(5).map(Number),
      });
      solves.set(parts[2]!, list);
    }
  }
  return { nets, solves };
}

/** Whether a name of ours is this MAME name: the same, or the same terminal under a device prefix. */
const sameName = (ours: string, mame: string): boolean =>
  ours === mame || mame.endsWith(`.${ours}`) || ours.endsWith(`.${mame}`);

export interface GroupMatch {
  /** Our group, MAME's solver, and for each of our nets MAME's net index (undefined: no match). */
  ours: string;
  mame?: string;
  netMap: (number | undefined)[];
}

/** Each group of ours, the MAME solver most of its nets are in, net by net. */
export function matchGroups(ours: SolveLog, mame: SolveLog): GroupMatch[] {
  const matches: GroupMatch[] = [];
  for (const [group, nets] of ours.nets) {
    const found = nets.map(net => {
      for (const [solver, list] of mame.nets) {
        const k = list.findIndex(candidate => candidate &&
          (sameName(net.name, candidate.name) || candidate.terminals.some(terminal => sameName(net.name, terminal))));
        if (k >= 0) return { solver, k };
      }
      return undefined;
    });
    const votes = new Map<string, number>();
    for (const hit of found) if (hit) votes.set(hit.solver, (votes.get(hit.solver) ?? 0) + 1);
    const solver = [...votes].sort((a, b) => b[1] - a[1])[0]?.[0];
    matches.push({
      ours: group,
      ...(solver ? { mame: solver } : {}),
      netMap: found.map(hit => hit && hit.solver === solver ? hit.k : undefined),
    });
  }
  return matches;
}

export interface SolveDifference {
  /** The solve's place in each side's list (both count from 0). */
  index: number;
  what: 'time' | 'next' | 'voltage' | 'count';
  mame?: Solve;
  ours?: Solve;
  /** For a voltage: our net's name, and the two values. */
  net?: string;
  values?: [number, number];
}

/** The first solve of a matched group whose time, next step or a voltage differs. */
export function firstSolveDifference(
  match: GroupMatch, ours: SolveLog, mame: SolveLog,
): { compared: number; difference?: SolveDifference } {
  // A solve skipped as up to date (`-`) steps nothing: MAME logs each one, at
  // time zero dozens of change_state calls, ours only some. Only the solves
  // that step are set side by side.
  const stepped = (list: Solve[] | undefined) => (list ?? []).filter(solve => solve.at !== undefined);
  const mine = stepped(ours.solves.get(match.ours));
  const theirs = match.mame ? stepped(mame.solves.get(match.mame)) : [];
  const names = ours.nets.get(match.ours) ?? [];
  const compared = Math.min(mine.length, theirs.length);
  for (let index = 0; index < compared; index++) {
    const a = theirs[index]!;
    const b = mine[index]!;
    if (a.at !== b.at) return { compared, difference: { index, what: 'time', mame: a, ours: b } };
    if (a.next !== b.next) return { compared, difference: { index, what: 'next', mame: a, ours: b } };
    for (let k = 0; k < match.netMap.length; k++) {
      const at = match.netMap[k];
      if (at === undefined) continue;
      if (a.v[at] !== b.v[k]) {
        return { compared, difference: { index, what: 'voltage', mame: a, ours: b, net: names[k]?.name ?? String(k), values: [a.v[at]!, b.v[k]!] } };
      }
    }
  }
  if (mine.length !== theirs.length) return { compared, difference: { index: compared, what: 'count', ...(theirs[compared] ? { mame: theirs[compared] } : {}), ...(mine[compared] ? { ours: mine[compared] } : {}) } };
  return { compared };
}

const ticks = (solve?: Solve) => solve ? `${(solve.at! * 1e-10).toFixed(9)} s` : 'none';

/** The report `levels --solves` prints: a line a group of ours. */
export function solveReport(oursText: string, mameText: string): string[] {
  const ours = parseSolveLog(oursText);
  const mame = parseSolveLog(mameText);
  if (!ours.nets.size) return ['  ours logged no solves in that time'];
  if (!mame.nets.size) return ['  MAME logged no solves in that time'];
  const lines: string[] = [];
  const matches = matchGroups(ours, mame);
  for (const match of matches) {
    const nets = match.netMap.length;
    const matched = match.netMap.filter(k => k !== undefined).length;
    const head = `  ${match.ours.padEnd(5)} ${(match.mame ?? '(no solver)').padEnd(28)} ${matched}/${nets} nets`;
    if (!match.mame) {
      const names = (ours.nets.get(match.ours) ?? []).map(net => net.name).slice(0, 4).join(', ');
      lines.push(`${head}  no MAME net holds ${names}${nets > 4 ? ', ...' : ''}`);
      continue;
    }
    const { compared, difference } = firstSolveDifference(match, ours, mame);
    if (!difference) { lines.push(`${head}  ${compared} solves, the same`); continue; }
    const where = `solve ${difference.index} (MAME ${ticks(difference.mame)}, ours ${ticks(difference.ours)})`;
    const detail = difference.what === 'voltage'
      ? `${difference.net}: MAME ${difference.values![0]}, ours ${difference.values![1]}`
      : difference.what === 'next'
        ? `next step MAME ${difference.mame!.next}, ours ${difference.ours!.next} ticks`
        : difference.what === 'count'
          ? `one side's solves end here (MAME ${ticks(difference.mame)}, ours ${ticks(difference.ours)})`
          : 'a different time';
    lines.push(`${head}  ${compared} solves; first differs at ${where}: ${detail}`);
  }
  const unmatched = [...mame.nets.keys()].filter(solver => !matches.some(match => match.mame === solver));
  if (unmatched.length) lines.push(`  MAME solvers with no group of ours: ${unmatched.join(', ')}`);
  return lines;
}
