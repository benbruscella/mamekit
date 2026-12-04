/**
 * What one oracle run does on both sides, and the input timeline they share.
 *
 * Both sides count frames the same way: frame N is the Nth frame the machine
 * has run, an input given "at N" is set once frame N has finished and is read
 * during frame N + 1 (the harness's `atFrame`, MAME's frame notifier). The
 * pictures are then compared at our frame N against MAME's N + offset, the
 * offset searched because a machine can boot a frame or two out of step (the
 * NES presents its first picture a frame after MAME's, #155).
 */

import type { FieldBinding } from '../../src/runtime/input.ts';
import type { ShellConfig } from '../../src/runtime/shell.ts';
import type { GameInputAction } from '../../src/games/types.ts';

export type InputMode = 'none' | 'start' | 'contract';

/** A software title on a console or computer, as MAME names it. */
export type OracleTitle =
  | { cartridge: string }
  | { software: { list: string; name: string } };

export interface RamPlan {
  /** Each processor and its RAM ranges, inclusive, in the order dumped. */
  cpus: { tag: string; ranges: [number, number][] }[];
  /**
   * RAM read by member name where no address range reaches it (#309): asked
   * for with `members`, and listed as `items` once our side has booted and
   * said which it holds. A frame's dump is every processor's ranges, then
   * every item.
   */
  members?: true;
  items?: RamItem[];
  from: number;
  to: number;
  every: number;
  /**
   * The ranges came from the generated board, not the command line: a
   * processor this boot does not have (the 1541's, with no disk drive fitted
   * for a tape) is left out rather than refused.
   */
  fromBoard?: true;
}

/**
 * A byte array both sides hold under one name: a driver member, a RAM
 * device's `m_pointer`, or a memory share by its tag. `device` is the owning device's tag, empty for the
 * driver itself. `parts` is how many arrays the member is (two video RAM
 * pages), which MAME may register as one save item or as one each.
 */
export interface RamItem {
  device: string;
  name: string;
  /** A memory share, `name` its tag: MAME's `memory.shares`, not a save item. */
  share?: true;
  bytes: number;
  parts?: number;
}

export interface IoPlan {
  /** `space` is the processor's I/O space (`--io maincpu:io:40-43`); the program space when absent. */
  taps: { tag: string; space?: 'io' | 'data'; lo: number; hi: number; read: boolean; write: boolean }[];
  /** Our frames tapped. */
  from: number;
  to: number;
  /** MAME's tapped frames are ours + offset (a board that boots out of step); 0 when absent. */
  offset?: number;
  /**
   * Processors whose program counter is logged with every tapped access, as
   * `tag=pc` fields after the time: where a hosted MCU stood when the main
   * CPU polled it, which says which of MAME's rounds the poll fell in.
   */
  watch?: string[];
}

/**
 * `cpu:a-b[:rw]`, or `cpu:io:a-b[:rw]` for the processor's I/O space, or
 * `cpu:data:a-b[:rw]` for its data space (an MCU's internal RAM, the MB88's) (hex).
 */
export function parseIoTap(spec: string): IoPlan['taps'][number] {
  // Read from the right: a processor's tag is a device path and may hold
  // colons itself (Venture's sound CPU is `soundbd:audiocpu`).
  const parts = spec.split(':');
  const mode = /^(r|w|rw|wr)$/.test(parts.at(-1) ?? '') && parts.length > 2 ? parts.pop()! : 'rw';
  const range = parts.pop() ?? '';
  const space = parts.at(-1) === 'io' || parts.at(-1) === 'data' ? parts.pop() as 'io' | 'data' : undefined;
  if (!space && parts.at(-1) === 'program') parts.pop();
  const tag = parts.join(':');
  const [lo, hi] = range.split('-').map(value => parseInt(value, 16));
  if (!tag || Number.isNaN(lo)) throw new Error(`--io ${spec}: expected <cpu>[:io|:data]:<start>-<end>[:r|w|rw]`);
  return { tag, ...(space ? { space } : {}), lo: lo!, hi: hi ?? lo!, read: mode.includes('r'), write: mode.includes('w') };
}

/** Everything our side needs; the MAME side is derived from it plus what our boot reports. */
/** MAME's media switch for each kind of software shelf. */
export const MEDIA_SWITCH: Record<string, string> = {
  cartridge: 'cart',
  cassette: 'cass',
  floppy: 'flop',
  quickload: 'quik',
};

export interface OraclePlan {
  target: string;
  title?: OracleTitle;
  /** Our frames at which the pictures are compared. */
  frames: number[];
  /** MAME frame = ours + offset, for each offset tried. */
  offsets: number[];
  /** The input both sides get: none, a Start schedule, or a contract's own actions. */
  input: InputMode;
  /** The machine's contract scenario to borrow (and, for `contract` input, replay). */
  scenario?: string;
  ram?: RamPlan;
  io?: IoPlan;
  /**
   * Every member of the machine written out at these frames of ours, on both
   * sides (`--state-frames`): ours-state-<frame>.txt, and MAME's
   * state-<frame + offset>.txt from the instrumented build.
   */
  state?: { from: number; to: number; offset?: number };
  /**
   * What our core did in these frames of ours, as the instrumented MAME
   * writes its own (`--events-frames`): ours-events.txt, for `diverge --events`.
   */
  events?: { from: number; to: number };
  /** Every gfx and tilemap draw of these frames of ours (`--draws-frames`): ours-draws.txt, for `diverge --draws`. */
  draws?: { from: number; to: number };
  /** Grade the run for a survey: drawing and animating, every 30 frames. */
  grade?: boolean;
  /** Each sound chip's RMS per this many frames (`mamekit levels`), written as ours-levels.json. */
  levels?: number;
  /** Frames our side runs. */
  last: number;
  /** Work directory both sides write into. */
  dir: string;
  /** Generated distribution to run. */
  dist: string;
}

/** One input both sides drive, by port and bits. */
export interface TimelineInput {
  port: string;
  mask: number;
  /** Given to MAME as the value our side read (`set`), never as a press. */
  analog?: true;
}

export type TimelineEvent =
  | { kind: 'press' | 'release'; input: number }
  /** An analog field's value, in the field's own units (shifted down by its mask). */
  | { kind: 'set'; input: number; value: number }
  | { kind: 'text'; text: string }
  | { kind: 'reset' }
  /** A software title's start command, then PLAY once typing ends. */
  | { kind: 'boot'; text: string; play: boolean };

export interface Timeline {
  inputs: TimelineInput[];
  /** Events by the frame after which they happen. */
  events: Record<number, TimelineEvent[]>;
}

/** Written by our side once the board has booted; the MAME run is built from it. */
export interface OursBoot {
  width: number;
  height: number;
  rotate: number;
  slotCards: Record<string, string>;
  emptySlots: string[];
  /** The title as MAME's `<list>:<name>`, when the machine runs one. */
  software?: string;
  /**
   * MAME's switch for the medium (`cart`, `cass`, `flop`, `quik`). A bare
   * `<list>:<name>` mounts a cartridge or a tape but leaves a quickload
   * unloaded, so the medium is always named when it is known.
   */
  media?: string;
  timeline: Timeline;
  /** The processors whose RAM is dumped, when the board's set was cut to the ones this boot has. */
  ramCpus?: RamPlan['cpus'];
  /** The members dumped by name, when the plan asked for them (`RamPlan.members`). */
  ramItems?: RamItem[];
}

/**
 * Start held for six frames every five seconds from frame 300, the schedule
 * the #167 board survey used: enough to get a title past its title screen
 * into play or a demo, the same on both sides. A machine whose pad has no
 * Start (the Master System's: its titles begin on button 1) presses player
 * one's first button instead.
 */
export function startSchedule(bindings: readonly FieldBinding[], last: number): GameInputAction[] {
  const keyed = (pattern: RegExp) => bindings.find(binding => pattern.test(binding.type ?? '') && binding.keys.length
    && (binding.player ?? 1) === 1);
  const start = keyed(/^IPT_START1?$/) ?? keyed(/^IPT_BUTTON1$/);
  if (!start) throw new Error('the machine has no Start key or first button to press');
  const actions: GameInputAction[] = [];
  for (let atFrame = 299; atFrame < last; atFrame += 300) {
    actions.push({ atFrame, code: start.keys[0]!, heldFrames: 6, releasedFrames: 0 });
  }
  return actions;
}

/**
 * A binding MAME is given as an on/off bit: a key, a button or a maintained
 * switch. On a digital field `set_value` is a press and `clear_value` a
 * release; a PORT_TOGGLE field flips on the press and shows it a frame later,
 * as ours does, so a toggle is pressed like any other key. Every other binding (a pedal, paddle, stick,
 * dial, trackball or light gun) moves a value our input model works out, and
 * MAME is given that value (`InputRecorder`).
 */
export function digital(binding: FieldBinding): boolean {
  return binding.activeValue === undefined && binding.relativeDelta === undefined &&
    binding.keyDelta === undefined && !binding.lightgun;
}

/**
 * The frame every action lands on, worked out the way runGameAcceptance runs
 * them: each waits for its frame, a key is held for `heldFrames` and released
 * for `releasedFrames` before the next action is looked at, and a later
 * action whose frame has already passed goes at once. A reset sets the board's
 * frame counter back to zero, so every action after one waits for its frame
 * counted from the reset; the timeline counts on, as MAME does.
 */
export function inputTimeline(
  actions: readonly GameInputAction[],
  bindings: readonly FieldBinding[],
  boot?: { frame: number; text: string; play: boolean },
): Timeline {
  const inputs: TimelineInput[] = [];
  const events: Record<number, TimelineEvent[]> = {};
  const at = (frame: number, event: TimelineEvent) => { (events[frame] ??= []).push(event); };
  const inputIndex = (binding: FieldBinding): number => {
    const found = inputs.findIndex(input => input.port === binding.port && input.mask === binding.mask);
    if (found >= 0) return found;
    inputs.push({ port: binding.port, mask: binding.mask });
    return inputs.length - 1;
  };
  // A key on an analog control moves a value, which the recorder gives MAME.
  const keyed = (code: string): number[] => {
    const matched = bindings.filter(binding => binding.keys.includes(code));
    if (!matched.length) throw new Error(`no control is bound to ${code}`);
    return matched.filter(digital).map(inputIndex);
  };
  let cursor = 0;
  let counterStart = 0;
  for (const action of actions) {
    cursor = Math.max(cursor, counterStart + action.atFrame);
    if ('reset' in action) { at(cursor, { kind: 'reset' }); counterStart = cursor; continue; }
    if ('text' in action) { at(cursor, { kind: 'text', text: action.text }); continue; }
    // An aim, like an analog action, moves a port value the recorder gives MAME.
    if ('aim' in action) continue;
    if ('analog' in action) { cursor += action.heldFrames + action.releasedFrames; continue; }
    if ('signal' in action) throw new Error(`a ${action.signal} signal has no port value to give MAME`);
    const pressed = 'codes' in action ? action.codes.flatMap(keyed) : keyed(action.code);
    for (const input of pressed) at(cursor, { kind: 'press', input });
    cursor += action.heldFrames;
    for (const input of pressed) at(cursor, { kind: 'release', input });
    cursor += action.releasedFrames;
  }
  if (boot) at(boot.frame, { kind: 'boot', text: boot.text, play: boot.play });
  return { inputs, events };
}

/** Our input model's port bytes, as the board reads them (KeyboardInput). */
export interface OurPorts {
  has(port: string): boolean;
  peek(port: string): number;
}

/**
 * What our side read, frame by frame, and the analog values MAME is given
 * from it.
 *
 * An analog control is mirrored as a value, not a gesture: MAME's
 * `analog_field::set_value` makes `read()` return that value as it stands, with
 * no PORT_SENSITIVITY, PORT_KEYDELTA, PORT_REVERSE, wrap or interpolation, so
 * both sides read the same port and the comparison measures the emulation, not
 * two input models. It is the value the driver reads: a dial or trackball's
 * wrapped counter, a reversed stick already reversed. The override is read at
 * once, unlike a digital value, which waits for the next ioport frame update:
 * the value our frame N reads goes to MAME at notifier N - 1, as the timeline's
 * event at N - 1 (`luaEvents` leaves `set` where it is).
 *
 * Only a control that moves is put on the timeline, so a card's controller
 * that is not plugged in, or a dial nobody turns, is never looked for in MAME.
 * Every input on the timeline is also logged as its port bits per frame, the
 * read-back MAME's side is compared with (`compareInputs`).
 */
export class InputRecorder {
  private readonly watched: { port: string; mask: number; analog: boolean; rest: number; sent: number; changes: [number, number][] }[] = [];
  private readonly timeline: Timeline;
  private readonly ports: OurPorts;

  /** `ports` is our input model before the first frame, every control at rest. */
  constructor(timeline: Timeline, bindings: readonly FieldBinding[], ports: OurPorts) {
    this.timeline = timeline;
    this.ports = ports;
    for (const input of timeline.inputs) {
      const rest = ports.peek(input.port) & input.mask;
      this.watched.push({ port: input.port, mask: input.mask, analog: Boolean(input.analog), rest, sent: rest, changes: [] });
    }
    for (const binding of bindings) {
      if (digital(binding) || !ports.has(binding.port) || this.find(binding.port, binding.mask)) continue;
      const rest = ports.peek(binding.port) & binding.mask;
      this.watched.push({ port: binding.port, mask: binding.mask, analog: true, rest, sent: rest, changes: [] });
    }
  }

  private find(port: string, mask: number) {
    return this.watched.find(entry => entry.port === port && entry.mask === mask);
  }

  /** Our port bytes as frame `frame` read them, called once it has run. */
  frame(frame: number): void {
    for (const entry of this.watched) {
      const value = this.ports.peek(entry.port) & entry.mask;
      if (entry.changes.at(-1)?.[1] !== value) entry.changes.push([frame, value]);
      if (!entry.analog || value === entry.sent) continue;
      entry.sent = value;
      const shift = Math.log2(entry.mask & -entry.mask);
      let input = this.timeline.inputs.findIndex(candidate => candidate.port === entry.port && candidate.mask === entry.mask);
      if (input < 0) {
        input = this.timeline.inputs.push({ port: entry.port, mask: entry.mask, analog: true }) - 1;
        // From the first frame, ours at rest too, so a rest MAME's own input
        // puts elsewhere cannot show as a difference in the emulation.
        if (frame > 1) (this.timeline.events[0] ??= []).push({ kind: 'set', input, value: entry.rest >>> shift });
      }
      (this.timeline.events[frame - 1] ??= []).push({ kind: 'set', input, value: value >>> shift });
    }
  }

  /** `frame input bits` whenever an input on the timeline changed, from frame 1. */
  readings(): string {
    const lines: [number, number, number][] = [];
    this.timeline.inputs.forEach((input, index) => {
      for (const [frame, value] of this.find(input.port, input.mask)?.changes ?? []) lines.push([frame, index, value]);
    });
    return lines.sort((left, right) => left[0] - right[0] || left[1] - right[1])
      .map(line => `${line.join(' ')}\n`).join('');
  }
}

/**
 * Move a software title's start to the frame our side actually typed on: it
 * waits for a quickload to finish loading, which can be after its shelf's
 * delay, and MAME must type on the same frame.
 */
export function moveBootEvent(timeline: Timeline, frame: number): void {
  const events = timeline.events;
  for (const [at, list] of Object.entries(events)) {
    const start = list.find(event => event.kind === 'boot');
    if (!start || Number(at) === frame) continue;
    const rest = list.filter(event => event !== start);
    if (rest.length) events[Number(at)] = rest;
    else delete events[Number(at)];
    (events[frame] ??= []).push(start);
  }
}

/**
 * The frame title-start.ts types a shelf's command after: it waits `delay`
 * seconds of frames, then posts on the next.
 */
export function bootFrame(boot: NonNullable<ShellConfig['software']>['shelves'][number]['boot'], refresh: number): number {
  return Math.round(boot!.delay * refresh) + 1;
}

/**
 * Each processor's RAM as the generated board maps it, mirrors once, and
 * each bank device's (an ADDRESS_MAP_BANK's own space: the Spectrum's
 * `specmem`, where its RAM is mapped behind the processor's one handler).
 * MAME finds either by its tag and reads its program space.
 */
export function boardRam(config: ShellConfig): RamPlan['cpus'] {
  type Mapped = { tag: string; ranges?: { kind: string; start: number; end: number }[] };
  const banks = (config.board as { bankDevices?: Mapped[] }).bankDevices ?? [];
  return [...config.board.cpus as Mapped[], ...banks].map(cpu => {
    const seen = new Set<string>();
    const ranges = (cpu.ranges ?? [])
      .filter(range => range.kind === 'ram' && range.end - range.start < 0x40000)
      .filter(range => {
        const key = `${range.start}-${range.end}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map(range => [range.start, range.end] as [number, number])
      .sort((left, right) => left[0] - right[0]);
    return { tag: cpu.tag, ranges };
  }).filter(cpu => cpu.ranges.length);
}

/**
 * The RAM ranges MAME's side cannot read back: a `writeonly()` share, which a
 * read through the address space finds unmapped. Both sides still dump them
 * (the plan, and with it MAME's cache key, stays as it was); the comparison
 * leaves their bytes out. Pac-Man's sprite coordinates at 0x5060 are one: its
 * every write agrees on both sides, its dump never did.
 */
export function boardWriteOnly(config: ShellConfig): { tag: string; start: number; end: number }[] {
  return config.board.cpus.flatMap(cpu =>
    ((cpu as { ranges?: { kind: string; start: number; end: number; writeOnly?: boolean }[] }).ranges ?? [])
      .filter(range => range.kind === 'ram' && range.writeOnly)
      .map(range => ({ tag: cpu.tag, start: range.start, end: range.end })));
}

/** `maincpu:0-7ff,6000-7fff` -> one processor's ranges. */
export function parseRanges(spec: string): { tag: string; ranges: [number, number][] } {
  const at = spec.lastIndexOf(':');
  if (at < 0) throw new Error(`expected <cpu>:<start>-<end>[,...], got ${spec}`);
  const ranges = spec.slice(at + 1).split(',').map(part => {
    const [start, end] = part.split('-').map(value => parseInt(value, 16));
    if (!Number.isFinite(start) || !Number.isFinite(end ?? start)) throw new Error(`bad range ${part} in ${spec}`);
    return [start!, end ?? start!] as [number, number];
  });
  return { tag: spec.slice(0, at), ranges };
}

/**
 * Whether a board's RAM has to be read by member name: its main processor
 * maps no RAM range, so its RAM is behind a handler (a Spectrum's or a C64's
 * whole address space, Missile Command's, Phoenix's banked video RAM). A fact
 * of the generated map, never a list of machines.
 */
export function boardRamByName(config: ShellConfig): boolean {
  const main = config.board.cpus[0] as { ranges?: { kind: string }[] } | undefined;
  return Boolean(main) && !(main!.ranges ?? []).some(range => range.kind === 'ram');
}

export function ramBytesPerFrame(cpus: RamPlan['cpus'], items: readonly RamItem[] = []): number {
  return cpus.reduce((sum, cpu) => sum + cpu.ranges.reduce((total, [start, end]) => total + end - start + 1, 0), 0)
    + items.reduce((sum, item) => sum + item.bytes, 0);
}

/** An item as a divergence names it: `m_videoram`, or `ram/m_pointer` on a device. */
export const ramItemLabel = (item: RamItem): string =>
  item.share ? `share ${item.name}` : item.device ? `${item.device}/${item.name}` : item.name;

/** The frames a RAM plan dumps, in order. */
export function ramFrames(ram: RamPlan): number[] {
  const frames: number[] = [];
  for (let frame = ram.from; frame <= ram.to; frame += ram.every) frames.push(frame);
  return frames;
}
