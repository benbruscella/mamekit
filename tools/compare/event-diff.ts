// What MAME's core did against what ours did, event by event: the timers that
// fired, the input lines that reached a processor, the interrupts it
// acknowledged and the screen's VBLANK edges, each with its time.
//
// MAME's side is the instrumented build's trace (docs/MAME.md); ours is the
// same lines from `GeneratedBoard.traceCore`. The two schedulers are built
// differently, so their rounds are not comparable line for line -- but these
// events are what the machine does, and they must happen in the same order
// at the same times. Each kind of event is a stream (this timer; this line of
// this processor); the n-th of a stream on one side is set beside the n-th
// on the other, and the earliest that differs across all streams is where
// ours left MAME.

import type { TraceEvent } from './mame-trace.ts';

export interface CoreEvent {
  /** `T name`, `L tag line`, `K tag line`, `V edge`: the stream it belongs to. */
  stream: string;
  /** What else must agree: a line's state, a VBLANK's frame number. */
  detail: string;
  time: number;
}

const tag = (text: string): string => text.replace(/^:/, '');
/** A callback as both sides name it: the method, without MAME's class or our device tag. */
const method = (text: string): string => text.slice(Math.max(text.lastIndexOf('::') + 2, text.lastIndexOf('/') + 1));

/** A line as MAME numbers it: its NMI is INPUT_LINE_NMI (64, diexec.h), which our runtime carries as -1. */
const line = (text: string): string => text === '-1' ? '64' : text;

/** The events of a trace that both sides write, as streams. */
export function coreEvents(events: readonly TraceEvent[]): CoreEvent[] {
  const found: CoreEvent[] = [];
  for (const event of events) {
    const f = event.fields;
    if (event.kind === 'T') found.push({ stream: `timer ${method(f[1]!)}`, detail: '', time: event.time });
    else if (event.kind === 'L') found.push({ stream: `line ${tag(f[1]!)} ${line(f[2]!)}`, detail: `= ${f[3]}`, time: event.time });
    else if (event.kind === 'K') found.push({ stream: `irq ack ${tag(f[1]!)} ${f[2]}`, detail: '', time: event.time });
    else if (event.kind === 'V') found.push({ stream: `vblank ${f[2]}`, detail: `frame_number ${f[3]}`, time: event.time });
  }
  return found;
}

export interface EventDifference {
  stream: string;
  /** Which occurrence in the window, from 0. */
  index: number;
  mame?: CoreEvent;
  ours?: CoreEvent;
  /** `time`: the same event at another time; `detail`: another state; `missing`: one side has no such event. */
  reason: 'time' | 'detail' | 'missing';
  /** The occurrences before it, which agree. */
  before: CoreEvent[];
}

export interface EventComparison {
  /** Streams both sides have, and their events. */
  streams: number;
  compared: number;
  /** Each stream's first difference, earliest first. */
  differences: EventDifference[];
  /** Streams only one side wrote: a timer of MAME's we do not model as one, say. */
  onlyMame: string[];
  onlyOurs: string[];
}

/**
 * `tolerance` is in seconds. Our times are doubles summed over a run and
 * MAME's are attoseconds; a card's timers are kept on its own processor's
 * clock and come out a few nanoseconds either side. Twenty is far under the
 * shortest cycle of any processor here, which is what a real difference is
 * measured in.
 */
export function compareEvents(mame: readonly CoreEvent[], ours: readonly CoreEvent[], tolerance = 2e-8, context = 3): EventComparison {
  const group = (events: readonly CoreEvent[]) => {
    const streams = new Map<string, CoreEvent[]>();
    for (const event of events) streams.set(event.stream, [...streams.get(event.stream) ?? [], event]);
    return streams;
  };
  const theirs = group(mame);
  const mine = group(ours);
  const differences: EventDifference[] = [];
  let compared = 0;
  let streams = 0;
  for (const [stream, left] of theirs) {
    const right = mine.get(stream);
    if (!right) continue;
    streams++;
    const length = Math.max(left.length, right.length);
    for (let index = 0; index < length; index++) {
      const a = left[index];
      const b = right[index];
      const reason = !a || !b ? 'missing' as const
        : Math.abs(a.time - b.time) > tolerance ? 'time' as const
          : a.detail !== b.detail ? 'detail' as const : undefined;
      if (!reason) { compared++; continue; }
      // The window's edges cut a stream at different events when the two are
      // a hair apart there: a missing last event is not a difference.
      if (reason === 'missing' && index === length - 1 && Math.abs(left.length - right.length) === 1) break;
      differences.push({ stream, index, ...(a ? { mame: a } : {}), ...(b ? { ours: b } : {}), reason, before: left.slice(Math.max(0, index - context), index) });
      break;
    }
  }
  const when = (difference: EventDifference) => Math.min(difference.mame?.time ?? Infinity, difference.ours?.time ?? Infinity);
  differences.sort((left, right) => when(left) - when(right));
  return {
    streams, compared, differences,
    onlyMame: [...theirs.keys()].filter(stream => !mine.has(stream)).sort(),
    onlyOurs: [...mine.keys()].filter(stream => !theirs.has(stream)).sort(),
  };
}
