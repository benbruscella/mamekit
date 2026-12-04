/**
 * How much work a machine did, counted where the work happens (#314).
 *
 * Emulation is deterministic: the same build and the same inputs give the
 * same RAM and the same pictures, which is what the goldens rely on. The work
 * done to reach each frame is just as deterministic, so it can be counted and
 * compared on any host. Wall-clock fps can't: it depends on the runner. The
 * acceptance harness reads these counts at each checkpoint and fails a
 * contract whose work rises past its tolerance (src/games/work-counts.ts).
 *
 * The counters are plain increments at sites that already do far more work
 * than the increment: a scheduler round, a timer callback, a stream update,
 * an interpreted method, a bus handler call. None sits in an emitted hot loop.
 * They are always on, in the browser as in a contract, so a contract measures
 * the code a player runs. Only a reader resets them.
 *
 * It lives in src/ir because both sides of the IR count: the interpreter in
 * execute.ts and the runtime's scheduler, devices and bus. It imports nothing.
 */

/** The totals a contract is gated on, plus the interpreted calls by name. */
export interface WorkCounts {
  /** Emulated cycles, by CPU tag (from the board's snapshot, not counted here). */
  cycles: Record<string, number>;
  /** Scheduler rounds: timeslices, and each step of a lockstep. */
  rounds: number;
  /** Timer callbacks fired: device timers, the screen's line events, the scheduler's periodic timers. */
  timers: number;
  /** Calls into a device or driver handler through a bus: a read or a write. */
  handlerCalls: number;
  /** Methods and handlers run by the IR interpreter rather than as emitted code. */
  interpreted: number;
  /** Each sound stream's `sound_stream_update` calls and the samples they made. */
  streams: Record<string, { updates: number; samples: number }>;
  /** `interpreted` by method (`class.method`): reported, never gated. */
  interpretedByName: Record<string, number>;
}

/**
 * The live totals. Exported as one object so a site increments a property
 * rather than calling a function: `work.rounds++`.
 */
export const work = {
  rounds: 0,
  timers: 0,
  handlerCalls: 0,
  interpreted: 0,
};

/** By the method or program object that ran: its name is built once, on its first call. */
const interpretedBy = new Map<object, { name: string; calls: number }>();
const streams = new Map<string, { updates: number; samples: number }>();

/**
 * One interpreted run of `method` (the IR object that ran: a method, a
 * handler), named `owner.name`. Keyed by the object, so a call builds no string.
 */
export function countInterpreted(method: object, owner: string, name: string): void {
  work.interpreted++;
  const entry = interpretedBy.get(method);
  if (entry) entry.calls++;
  else interpretedBy.set(method, { name: `${owner}.${name}`, calls: 1 });
}

/** One `sound_stream_update` of the stream `tag`, asked for `samples` samples. */
export function countStreamUpdate(tag: string, samples: number): void {
  const entry = streams.get(tag);
  if (entry) {
    entry.updates++;
    entry.samples += samples;
  } else {
    streams.set(tag, { updates: 1, samples });
  }
}

/**
 * The counts so far, with each CPU's cycles as the caller read them. Names
 * are sorted, so the same run always serializes to the same text.
 */
export function workSnapshot(cycles: Readonly<Record<string, number>> = {}): WorkCounts {
  const byName = new Map<string, number>();
  for (const { name, calls } of interpretedBy.values()) byName.set(name, (byName.get(name) ?? 0) + calls);
  return {
    cycles: sorted(Object.entries(cycles)),
    rounds: work.rounds,
    timers: work.timers,
    handlerCalls: work.handlerCalls,
    interpreted: work.interpreted,
    streams: sorted([...streams].map(([tag, entry]) => [tag, { ...entry }])),
    interpretedByName: sorted([...byName]),
  };
}

/**
 * Runs `inspect` without counting it: an observer reading a board's memory
 * through its buses (the MAME gate's RAM chain, #311) calls handlers the
 * machine did not, and those must not show up as the machine's work.
 */
export function uncounted<T>(inspect: () => T): T {
  const totals = { ...work };
  const byMethod = new Map([...interpretedBy].map(([method, entry]) => [method, entry.calls]));
  const byStream = new Map([...streams].map(([tag, entry]) => [tag, { ...entry }]));
  try {
    return inspect();
  } finally {
    Object.assign(work, totals);
    for (const [method, entry] of interpretedBy) {
      const calls = byMethod.get(method);
      if (calls === undefined) interpretedBy.delete(method);
      else entry.calls = calls;
    }
    streams.clear();
    for (const [tag, entry] of byStream) streams.set(tag, entry);
  }
}

/** Back to zero, before a contract's board is built. */
export function resetWork(): void {
  work.rounds = 0;
  work.timers = 0;
  work.handlerCalls = 0;
  work.interpreted = 0;
  interpretedBy.clear();
  streams.clear();
}

function sorted<T>(entries: [string, T][]): Record<string, T> {
  return Object.fromEntries(entries.sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0)));
}
