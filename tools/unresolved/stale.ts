/**
 * Which allowlist entries, or machines of an entry, are no longer reached?
 *
 * `KNOWN_UNRESOLVED_CALLS` only shrinks, and it is kept per machine (#311): an
 * entry no contract of a machine reaches on a complete census has been fixed
 * there, and that machine must go from it; an entry left with no machine goes
 * whole. A run that ended early, with no result at all or by throwing part way
 * (an assertion, a crash), reported only the calls it made before it stopped,
 * so a live entry can look unreached. Any such run makes the stale list
 * unsafe: none is reported, and the runs that ended early are named so they
 * can be run again alone.
 */

export interface CensusRun {
  /** `game` or `game:scenario`. */
  contract: string;
  calls: Record<string, number>;
  error?: string;
}

export interface StaleEntry {
  call: string;
  /** Machines listed for it that no contract of theirs reaches it on any more. */
  machines: string[];
  /** Every listed machine is stale: delete the whole entry. */
  whole: boolean;
}

export type StaleVerdict =
  | { kind: 'partial'; reason: 'filtered' }
  | { kind: 'partial'; reason: 'ended-early'; ended: { contract: string; error: string }[] }
  | { kind: 'complete'; stale: StaleEntry[] };

const machineOf = (contract: string): string => contract.split(':')[0]!;

/**
 * `known`: each call and the machines listed for it, space separated.
 * `complete` is a census over every contract at full length (no game filter,
 * no `--frames`); anything else cannot show that an entry is unreached.
 */
export function staleEntries(
  runs: readonly CensusRun[],
  known: ReadonlyMap<string, string>,
  complete: boolean,
): StaleVerdict {
  if (!complete) return { kind: 'partial', reason: 'filtered' };
  const ended = runs.flatMap(run => run.error ? [{ contract: run.contract, error: run.error }] : []);
  if (ended.length) return { kind: 'partial', reason: 'ended-early', ended };
  const reached = new Map<string, Set<string>>();
  for (const run of runs) {
    for (const call of Object.keys(run.calls)) {
      const machines = reached.get(call) ?? new Set<string>();
      machines.add(machineOf(run.contract));
      reached.set(call, machines);
    }
  }
  const stale: StaleEntry[] = [];
  for (const [call, listed] of known) {
    const machines = listed.split(' ').filter(Boolean);
    const gone = machines.filter(machine => !reached.get(call)?.has(machine));
    if (gone.length) stale.push({ call, machines: gone, whole: gone.length === machines.length });
  }
  return { kind: 'complete', stale };
}

/** The calls a run made that its machine has no entry for: what the harness fails on. */
export function unlistedCalls(runs: readonly CensusRun[], known: ReadonlyMap<string, string>): { call: string; machines: string[] }[] {
  const found = new Map<string, Set<string>>();
  for (const run of runs) {
    const machine = machineOf(run.contract);
    for (const call of Object.keys(run.calls)) {
      if (known.get(call)?.split(' ').includes(machine)) continue;
      const machines = found.get(call) ?? new Set<string>();
      machines.add(machine);
      found.set(call, machines);
    }
  }
  return [...found].map(([call, machines]) => ({ call, machines: [...machines].sort() }));
}
