// Input port state. Each port has a generated resting ("init") byte computed
// from field polarities in the knowledge graph: classic active-low ports rest
// at 0xff-ish (bit set = released), but e.g. galaxian's inputs are active-HIGH
// (bit set = pressed) — polarity is per binding.
//
// The keyboard is one source of edges; `gamepad.ts` is the other and drives
// the same fields through `press()`. Polarity, SOCD, maintained switches and
// analog ramps live here once, so both sources agree on what a port reads.

import type { InputPorts } from './types.ts';
import type { RangeSpec, ReadHandler } from './bus.ts';

/**
 * Build read handlers for the generated "port.<TAG>" keys (from .portr()
 * entries in the address map): each returns the live port byte.
 */
export function portHandlers(ranges: RangeSpec[], inputs: InputPorts): Record<string, ReadHandler> {
  const out: Record<string, ReadHandler> = {};
  for (const r of ranges) {
    if (r.read?.startsWith('port.')) {
      const tag = r.read.slice('port.'.length);
      out[r.read] = () => inputs.read(tag);
    }
  }
  return out;
}

export interface FieldBinding {
  /**
   * The slot card this control belongs to (`ctrl2:zapper`), for a controller
   * only some titles fit: the binding is live only while that card is in.
   */
  card?: string;
  /**
   * A light gun's axis (IPT_LIGHTGUN_X/Y): the port holds where the pointer
   * is over the screen, mapped across MAME's PORT_MINMAX.
   */
  lightgun?: { axis: 'x' | 'y'; min: number; max: number };
  port: string;   // "IN0", "IN1", ...
  mask: number;
  /** DOM KeyboardEvent.code values that activate this field; empty for a player the keyboard does not serve */
  keys: string[];
  label: string;
  /**
   * The MAME input type (IPT_BUTTON1, IPT_JOYSTICK_LEFT, IPT_COIN1). A
   * relative control's two halves carry a _LEFT/_RIGHT/_UP/_DOWN suffix. A
   * gamepad binds by this, never by key, so a game's bespoke key table does
   * not move its pad buttons.
   */
  type?: string;
  /** which player's control this is; 1 when absent, and only player 1 has keys */
  player?: number;
  /** true (default) = pressed clears bits; false = pressed sets bits */
  activeLow?: boolean;
  /** Maintained cabinet switch: each keydown flips it and keyup leaves it set. */
  toggle?: boolean;
  /** MAME's PORT_IMPULSE(n): a press shows for exactly n frames, however long it is held. */
  impulse?: number;
  /** Absolute value driven while an analog control key is held. */
  activeValue?: number;
  /**
   * MAME's PORT_KEYDELTA for an absolute analog control: how far the port
   * travels toward `activeValue` per emulated frame while the key is held,
   * and back toward its own rest value when released. A steering wheel that
   * snapped straight to full lock and back was unusable.
   */
  keyDelta?: number;
  /**
   * MAME's PORT_CENTERDELTA for an absolute analog control: 0 means it stays
   * where it was put when nothing drives it (the Vaus paddle), anything else
   * that it springs back to rest.
   */
  centerDelta?: number;
  /** Relative masked delta applied each emulated frame while held. */
  relativeDelta?: number;
  /**
   * MAME's PORT_SENSITIVITY for a relative control, percent: one pixel of
   * mouse, spinner or trackball travel moves the port this/100 units.
   */
  sensitivity?: number;
  /**
   * MAME's PORT_nWAY on a digital joystick direction: the gate the physical
   * lever moves inside. 4 is the square gate that cannot hold a diagonal,
   * which is what Donkey Kong's ladders and Pac-Man's maze were built for;
   * 16 asks for no restriction at all. Absent means MAME declared none,
   * which its own restriction treats as 8.
   */
  ways?: number;
  /**
   * What MAME's natural keyboard types with a keyboard key: its `PORT_CHAR`s,
   * one list per shift state (`[["2"], ['"']]`). A key that types no
   * character is spelled the way MAME's coded strings name it (`{F1}`), and a
   * shift key says which it is (`{SHIFT_1}`). See natural-keyboard.ts.
   */
  chars?: string[][];
}

export interface DipDefault {
  port: string;
  mask: number;
  value: number;
  name: string;
  /** PORT_CONFNAME: the machine's own setup, as MAME's Machine Configuration menu lists it */
  config?: boolean;
  /** a switch's settings, as MAME names them (PORT_DIPSETTING or PORT_CONFSETTING) */
  settings?: { value: number; name: string }[];
}

export interface PortSpec { tag: string; init: number }

/**
 * One thing a control did, in the only form a session can log, send to a peer
 * and replay: the generated binding's index -- both peers hold the same
 * generated table -- and what happened to it. Nothing here names a key, a pad
 * or a port, so a remote player's events replay through exactly the path a
 * local one's take.
 */
export type InputEvent =
  | { kind: 'edge'; binding: number; down: boolean; source: string }
  | { kind: 'travel'; binding: number; units: number }
  /** A light gun's axis, set to where it is aimed. */
  | { kind: 'aim'; binding: number; value: number }
  | { kind: 'release' };

/**
 * The bindings live with these cards in their slots: a controller only some
 * titles fit (the NES Zapper, `card: "ctrl2:zapper"`) is bound only while it
 * is in, and every other binding always.
 */
export function bindingsForCards(
  bindings: readonly FieldBinding[],
  slotCards: Readonly<Record<string, string>> | undefined,
): FieldBinding[] {
  return bindings.filter(binding => {
    if (!binding.card) return true;
    const at = binding.card.indexOf(':');
    return slotCards?.[binding.card.slice(0, at)] === binding.card.slice(at + 1);
  });
}

/**
 * The slot cards a title's controllers need: each name in its software
 * list's `peripheral` feature that is a card some binding belongs to, in the
 * slot that binding names. The first listed wins a slot.
 */
export function peripheralCards(
  bindings: readonly FieldBinding[],
  peripherals: readonly string[],
): Record<string, string> {
  const cards: Record<string, string> = {};
  for (const peripheral of peripherals) {
    const card = bindings.find(binding => binding.card?.endsWith(`:${peripheral}`))?.card;
    if (!card) continue;
    const slot = card.slice(0, card.indexOf(':'));
    cards[slot] ??= peripheral;
  }
  return cards;
}

/**
 * Which player a binding serves. Start and coin carry their player in the
 * type rather than in PORT_PLAYER -- IPT_START2 is a player-one keyboard
 * binding -- so the type wins when it names one.
 */
export function bindingPlayer(binding: FieldBinding): number {
  const numbered = /^IPT_(?:START|COIN)(\d)$/.exec(binding.type ?? '');
  return numbered ? Number(numbered[1]) : binding.player ?? 1;
}

interface Field {
  /** this field's index in the generated bindings table; an event's identity */
  index: number;
  port: string;
  mask: number;
  activeLow: boolean;
  label: string;
  player: number;
  toggle: boolean;
  impulse?: number;
  activeValue?: number;
  centerDelta?: number;
  keyDelta?: number;
  relativeDelta?: number;
  /** MAME's PORT_nWAY for this switch, when the source declared one. */
  ways?: number;
  /** `player:number` of the digital joystick this switch belongs to. */
  stick?: string;
  /** which of MAME's four direction bits this switch is: UP, DOWN, LEFT, RIGHT. */
  dir?: number;
}

/**
 * What MAME's `digital_joystick::frame_update` carries between frames for one
 * lever (`src/emu/ioport.cpp`). State only: which switches the lever has is
 * wiring and lives in `stickFields`, so a save captures the two numbers and
 * never walks into the field table.
 */
interface Stick {
  /** m_current as the previous frame left it */
  previous: number;
  /** m_current4way: what a PORT_4WAY switch is allowed to assert */
  four: number;
}

/**
 * When a queued event takes effect within one frame.
 *
 * `hold` runs before the frame's interpolation baseline is taken, so what a
 * press changes is already in place when the frame begins -- which is where
 * an immediately-applied press used to land. `travel` runs after the baseline
 * and after MAME's per-frame ramp, so a spinner's distance is handed out
 * across the frame instead of appearing whole at its start.
 */
type Phase = 'hold' | 'travel';

const OPPOSITE_SUFFIX: Record<string, string> = { _LEFT: '_RIGHT', _RIGHT: '_LEFT', _UP: '_DOWN', _DOWN: '_UP' };

// MAME's JOYDIR_UP/DOWN/LEFT/RIGHT, in the order its IPT_DIGITAL_JOYSTICK
// block declares them: direction = (type - (FIRST + 1)) % 4.
const JOY_UP = 1 << 0;
const JOY_DOWN = 1 << 1;
const JOY_LEFT = 1 << 2;
const JOY_RIGHT = 1 << 3;
const JOY_VERTICAL = JOY_UP | JOY_DOWN;
const JOY_HORIZONTAL = JOY_LEFT | JOY_RIGHT;
const JOY_DIRECTIONS = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

/**
 * Which lever a MAME input type is a switch of, and which switch.
 *
 * MAME derives both arithmetically from the type's position in its own
 * enum -- stick number `(type - (FIRST + 1)) / 4`, direction the remainder --
 * so a panel with two levers gates each one separately. The three names here
 * are that block in order: JOYSTICK, JOYSTICKRIGHT, JOYSTICKLEFT.
 */
/** Frames of port reads behind each seat decision (`followReads`): half a second. */
const SEAT_WINDOW = 25;

function joystickAxis(type: string | undefined): { stick: number; dir: number } | undefined {
  const match = /^IPT_JOYSTICK(LEFT|RIGHT)?_(UP|DOWN|LEFT|RIGHT)$/.exec(type ?? '');
  if (!match) return undefined;
  const stick = match[1] === undefined ? 0 : match[1] === 'RIGHT' ? 1 : 2;
  return { stick, dir: JOY_DIRECTIONS.indexOf(match[2]!) };
}

export class KeyboardInput implements InputPorts {
  private state: Record<string, number> = {};
  private init: Record<string, number> = {};
  private byKey = new Map<string, Field[]>();
  private byBinding = new Map<FieldBinding, Field>();
  /** where each field's presses go while seated as another player (`setSeat`) */
  private seated: (Field | undefined)[] = [];
  private seatPlayer = 1;
  /** while following reads (`followReads`): each watched port, 0 for player one's, 1 for the other seat's */
  private seatWatch: Record<string, 0 | 1> | undefined;
  private seatReads = [0, 0];
  private seatFrames = 0;
  private seatFollows = 1;
  private seatListener: ((player: number) => void) | undefined;
  /**
   * The sources physically holding each field, for SOCD restore and analog
   * ramps. A field is held while any source holds it: Space and X both fire
   * button one, and a pad's A echoes its X on a two-button machine, so one
   * release must not drop a control the other hand is still pressing.
   */
  private holds = new Map<string, Set<string>>();
  private toggled = new Map<string, boolean>();
  private fields: Field[] = [];
  /** Each IPT_COINn field and its coin index (n-1), for the coin lockout. */
  private coinFields: { field: Field; coin: number }[] = [];
  /** Locked-out coins, bit n for IPT_COIN(n+1); the board owns and saves it. */
  private lockedCoins = 0;
  /** opposite joystick direction per field id (LEFT<->RIGHT, UP<->DOWN) */
  private opposite = new Map<string, Field>();
  /** what each lever's last frame decided, by `player:number`; saved state */
  private sticks = new Map<string, Stick>();
  /** the four switches of each lever, by the same key; wiring, never saved */
  private stickFields = new Map<string, Field[]>();
  /** the last gate line printed per lever, so a held corner logs once */
  private loggedGate = new Map<string, string>();
  /**
   * When each field was last pressed, as a running count of edges. Two
   * opposite directions physically held at once are resolved by this: a
   * keyboard makes that routine and the newest press is the one the player
   * means.
   */
  private pressOrder = new Map<string, number>();
  private sequence = 0;
  /**
   * Which frame each field was last pressed on, and the running count of
   * frames settled.
   *
   * A lever resting in a corner needs to know which of the two switches
   * closed later, and the per-edge count above is too fine to answer it: two
   * controls a single poll reported together are simultaneous as far as the
   * player is concerned, whatever order the table happens to list them in.
   */
  private pressFrame = new Map<string, number>();
  /** Which frame each field last opened, for telling a bounce from a move. */
  private releaseFrame = new Map<string, number>();
  private frameCount = 0;
  /**
   * Bindings pressed and released inside one frame's batch of events, held
   * asserted for that one frame.
   *
   * A source posts what it saw, and a press and a release that both land
   * between two frames would otherwise cancel inside `advance()` and never
   * reach the machine at all. That window is one frame while the page keeps
   * up and the whole of a stall when it does not, which is why a tap
   * sometimes did nothing.
   */
  private carried = new Set<number>();
  /**
   * Maintained switches flipped since the last frame boundary, which the port
   * shows only from the next one. MAME folds every PORT_TOGGLE into its port's
   * value before it updates the fields (ioport_manager::frame_update), so a
   * flip is read a frame after the press that made it, a frame later than a
   * plain key.
   */
  private flips = new Set<number>();
  /** Each PORT_IMPULSE field's frames still to show, and whether its switch was closed last frame. */
  private impulses = new Map<string, { left: number; pressed: boolean }>();
  private releaseListeners: (() => void)[] = [];
  /** ports holding a relative control, and their bytes as the frame began */
  private relativePorts = new Set<string>();
  /**
   * Absolute analog controls sharing one port field, by `port:mask`. A wheel
   * is two bindings over the same byte -- one per direction -- so the ramp has
   * to decide the target for the pair, not for each half independently.
   */
  private analogGroups = new Map<string, Field[]>();
  private frameStart: Record<string, number> = {};
  /** signed units each relative control (port:mask) has moved this frame */
  private frameDelta = new Map<string, number>();
  /**
   * Progress through the frame being emulated, 0..1, when the host knows it.
   * With it, a relative control's frame of travel is handed out gradually
   * -- MAME's `frame_interpolate` -- so a game that reads its trackball
   * counter several times a frame sees steps its 4-bit counter can carry.
   */
  frameFraction: (() => number) | null = null;
  /** when true, every key event + resulting port bytes go to the console */
  debug = false;
  /**
   * Where an input event goes instead of this frame's queue.
   *
   * A machine only ever sees input at a frame boundary, so every source --
   * keyboard, pad, pointer, or a peer across the network -- posts an event
   * and `advance()` applies it. A session installs itself here to stamp each
   * event with the frame it lands on, log it and send it on; with nothing
   * installed the events simply wait for the next frame.
   */
  sink: ((event: InputEvent) => void) | null = null;
  /** Events posted since the last frame, when no sink has taken them. */
  private pending: InputEvent[] = [];
  private readonly bindings: readonly FieldBinding[];

  constructor(bindings: FieldBinding[], _dipDefaults: DipDefault[], ports: PortSpec[]) {
    // dip defaults are already folded into each port's init byte by the generator
    for (const p of ports) { this.init[p.tag] = p.init; this.state[p.tag] = p.init; }
    this.bindings = bindings;
    const fields: Field[] = [];
    for (const [index, b] of bindings.entries()) {
      const f: Field = {
        index,
        port: b.port,
        mask: b.mask,
        activeLow: b.activeLow !== false,
        label: b.label,
        player: b.player ?? 1,
        toggle: b.toggle === true,
        ...(b.impulse ? { impulse: b.impulse } : {}),
        activeValue: b.activeValue,
        keyDelta: b.keyDelta,
        ...(b.centerDelta !== undefined ? { centerDelta: b.centerDelta } : {}),
        relativeDelta: b.relativeDelta,
        ways: b.ways,
      };
      const coin = /^IPT_COIN(\d+)$/.exec(b.type ?? '');
      if (coin) this.coinFields.push({ field: f, coin: Number(coin[1]) - 1 });
      const axis = joystickAxis(b.type);
      if (axis) {
        f.stick = `${f.player}:${axis.stick}`;
        f.dir = axis.dir;
        if (!this.sticks.has(f.stick)) this.sticks.set(f.stick, { previous: 0, four: 0 });
        const switches = this.stickFields.get(f.stick) ?? [];
        switches.push(f);
        this.stickFields.set(f.stick, switches);
      }
      fields.push(f);
      this.byBinding.set(b, f);
      if (f.relativeDelta !== undefined) this.relativePorts.add(f.port);
      if (f.keyDelta !== undefined && f.activeValue !== undefined) {
        const key = `${f.port}:${f.mask}`;
        const group = this.analogGroups.get(key) ?? [];
        group.push(f);
        this.analogGroups.set(key, group);
      }
      for (const key of b.keys) {
        let list = this.byKey.get(key);
        if (!list) { list = []; this.byKey.set(key, list); }
        list.push(f);
      }
    }
    this.fields = fields;
    // SOCD pairs: opposite joystick directions on the same port. Arcade sticks
    // can never assert both, so game code ignores one — with a keyboard,
    // overlapping opposite arrows is routine and the newest press must win.
    // Two players' sticks often share one port under the same labels, so the
    // pair is also matched by player.
    for (const f of fields) {
      for (const [suffix, oppSuffix] of Object.entries(OPPOSITE_SUFFIX)) {
        if (!f.label.endsWith(suffix)) continue;
        const prefix = f.label.slice(0, -suffix.length);
        const opp = fields.find(o => o.port === f.port && o.player === f.player && o.label === prefix + oppSuffix);
        if (opp) this.opposite.set(this.fid(f), opp);
      }
    }
  }

  private fid(f: Field): string { return `${f.port}:${f.mask}:${f.player}:${f.label}`; }

  private isHeld(f: Field): boolean { return (this.holds.get(this.fid(f))?.size ?? 0) > 0; }

  /** record one source's hold on a field and answer whether anything still holds it */
  private hold(f: Field, source: string, down: boolean): boolean {
    let sources = this.holds.get(this.fid(f));
    if (!sources) { sources = new Set(); this.holds.set(this.fid(f), sources); }
    if (down) sources.add(source); else sources.delete(source);
    return sources.size > 0;
  }

  /**
   * Settle every port byte for the frame about to run.
   *
   * This is the machine's only input boundary: what is queued is applied
   * here, and nothing touches a port again until the frame is over. That is
   * what lets a session say which frame an event belongs to -- and replay a
   * peer's events into exactly that frame -- instead of depending on when a
   * browser happened to deliver a key.
   *
   * `events` is the session's list for this frame; without one the queue this
   * input model filled itself is used.
   */
  advance(events?: readonly InputEvent[]): void {
    this.followSeat();
    const list = events ?? this.takePending();
    // 1. What the controls did since the last frame, in the order it happened,
    // then MAME's own once-a-frame resolution of every lever on the panel.
    this.settle(list);
    // 2. Where each relative port stood as the frame begins; every delta landed
    // from here to the board's frame() is what this frame interpolates.
    for (const tag of this.relativePorts) this.frameStart[tag] = this.state[tag];
    this.frameDelta.clear();
    // 3. MAME's PORT_KEYDELTA ramp: browser key-repeat is an OS preference and
    // may be delayed, disabled, or absent in automation, so a held relative
    // control moves once per emulated frame regardless.
    for (const field of this.fields) {
      if (field.relativeDelta === undefined || !this.isHeld(field)) continue;
      this.travel(field, field.relativeDelta);
    }
    // 3b. The same ramp for an absolute control. MAME moves an analog field
    // toward full deflection by PORT_KEYDELTA while a key is held and springs
    // it back toward its own rest value when released; it never jumps. A
    // steering wheel that snapped between hard left and hard right could not
    // be driven.
    this.rampAnalog();
    // 4. Distance a spinner, trackball or mouse covered, handed out across the
    // frame rather than appearing whole at its start.
    for (const event of list) this.applyEvent(event, 'travel');
  }

  /**
   * Apply what is queued without running a frame's ramp -- for a preflight
   * probe that presses a control and reads the port back without emulating
   * anything. The run loop uses `advance()`.
   */
  latch(): void {
    const list = this.takePending();
    this.settle(list);
    for (const event of list) this.applyEvent(event, 'travel');
    this.showFlips();
    // A probe reads the port back immediately, so an absolute control settles
    // at its destination here rather than over the frames a ramp would take.
    this.rampAnalog(true);
  }

  /**
   * Apply one batch of events and settle every switch they touched.
   *
   * MAME does its digital work once a frame in this order too: every port's
   * switches are read, `digital_joystick::frame_update` resolves each lever,
   * and only then does a field decide whether its bit reaches the port.
   */
  private settle(list: readonly InputEvent[]): void {
    // Last frame's flips of a maintained switch reach the port now.
    this.showFlips();
    // Last frame's one-frame holds go back to whatever is physically held.
    for (const index of this.carried) {
      const field = this.fields[index];
      if (field && field.stick === undefined) this.apply(field, this.isHeld(field));
    }
    this.carried.clear();
    this.frameCount++;
    const tapped = new Set<number>();
    for (const event of list) {
      this.applyEvent(event, 'hold');
      // A wholesale release means nothing is held any more, so a press it
      // swept away is not a tap: re-asserting one there is how a control
      // gets stuck on after the page loses focus. A press after it is.
      if (event.kind === 'release') tapped.clear();
      else if (event.kind === 'edge' && event.down) tapped.add(event.binding);
    }
    // A press the same batch also released is held for this one frame, so a
    // tap between two frames still reaches the machine.
    for (const index of tapped) {
      const field = this.fields[index];
      if (!field || field.toggle || field.relativeDelta !== undefined) continue;
      if (this.isHeld(field)) continue;
      this.carried.add(index);
      if (field.stick === undefined) this.apply(field, true);
      if (this.debug) {
        console.log(`[input f${this.frameCount}] ${field.label} pressed and released between ` +
          `two frames -> held for this one`);
      }
    }
    this.settleSticks();
    this.settleImpulses();
  }

  /**
   * MAME's PORT_IMPULSE, once a frame as ioport_field::frame_update does it:
   * a press that finds no impulse running starts one of the field's length,
   * and the field shows pressed while it runs and released after, whatever
   * the switch does. Pengo's coin is PORT_IMPULSE(2): held for longer, MAME's
   * coin slot had closed again where ours still read the switch.
   */
  private settleImpulses(): void {
    for (const field of this.fields) {
      if (!field.impulse || field.stick !== undefined) continue;
      const id = this.fid(field);
      const pressed = this.pressed(field);
      const state = this.impulses.get(id) ?? { left: 0, pressed: false };
      if (pressed && !state.pressed && state.left === 0) state.left = field.impulse;
      state.pressed = pressed;
      const shown = state.left > 0;
      if (shown) state.left--;
      this.impulses.set(id, state);
      this.apply(field, shown);
    }
  }

  /** Physically held, or held for this one frame because it was tapped. */
  private pressed(f: Field): boolean {
    return this.isHeld(f) || this.carried.has(f.index);
  }

  /**
   * MAME's `digital_joystick::frame_update`, once per lever per frame.
   *
   * A real cabinet's lever moves inside a gate, and a `PORT_4WAY` gate is
   * square: the machine was built knowing up and left can never arrive
   * together. An arcade stick with a square or octagonal restrictor produces
   * those diagonals freely, and a 4-way game reads the pair as horizontal --
   * which is a player walking past the ladder they are trying to climb. A
   * keyboard almost never makes a diagonal, so nothing showed this before.
   *
   * MAME resolves it by favouring the direction that just changed, so a lever
   * travelling from left to up passes through up-left and lands on up at
   * once; a diagonal it cannot attribute to a change falls to horizontal.
   */
  private settleSticks(): void {
    for (const [name, switches] of this.stickFields) {
      const stick = this.sticks.get(name)!;
      let current = 0;
      for (const f of switches) if (this.pressed(f)) current |= 1 << f.dir!;
      current = this.resolveOpposites(switches, current);
      const settled = current !== stick.previous && this.bounced(switches, current, stick.previous);
      if (this.debug && settled) {
        console.log(`[input f${this.frameCount}] lever ${name} ignored a switch that re-closed ` +
          `within a frame; the gate keeps its answer`);
      }
      if (current !== stick.previous && !settled) {
        let four = current;
        // Zero the switches that did not change, which leaves the new one.
        if ((four & JOY_VERTICAL) && (four & JOY_HORIZONTAL)) four ^= four & stick.previous;
        // Still diagonal: the lever went from rest, or from one diagonal
        // straight to another, and neither switch can be called the change.
        //
        // MAME picks the horizontal axis, and says in the same comment why it
        // can afford to: with a keyboard the case is rare. With a lever it is
        // the normal way into a corner, and always answering "horizontal"
        // means shoving a 4-way stick up-left from centre gives left and
        // holds it -- which is a player unable to climb. So the axis whose
        // switch closed later wins, because a lever crosses one edge of the
        // gate before the other. Only when both closed on the same frame is
        // there nothing to go on, and that is where MAME's answer stands.
        if ((four & JOY_VERTICAL) && (four & JOY_HORIZONTAL)) {
          let vertical = Math.max(this.arrived(switches, JOY_UP), this.arrived(switches, JOY_DOWN));
          let horizontal = Math.max(this.arrived(switches, JOY_LEFT), this.arrived(switches, JOY_RIGHT));
          if (vertical === horizontal) {
            // Both closed on the same frame. A source that knew which way the
            // lever was leaning said so by posting that one last, so fall
            // through to the finer per-edge order; where it knew nothing the
            // order is its table's and this lands on MAME's horizontal.
            vertical = Math.max(this.stamp(switches, JOY_UP), this.stamp(switches, JOY_DOWN));
            horizontal = Math.max(this.stamp(switches, JOY_LEFT), this.stamp(switches, JOY_RIGHT));
          }
          four &= vertical > horizontal ? ~JOY_HORIZONTAL : ~JOY_VERTICAL;
        }
        stick.four = four;
      } else {
        stick.four &= current;
      }
      stick.previous = current;
      for (const f of switches) {
        // MAME reads m_way per switch, not per lever, and 16 asks for no
        // restriction at all.
        const allowed = f.ways === 16 ? current : f.ways === 4 ? stick.four : current;
        this.apply(f, (allowed & (1 << f.dir!)) !== 0);
      }
      if (!this.debug) continue;
      // ?debug=1: a direction the player is physically holding that the gate
      // refused. This is the line that separates "the press was lost" from
      // "the machine was told and ignored it".
      //
      // Only when the answer changes. A held corner is the same decision
      // sixty times a second, and printing it every frame buries the edges
      // either side of it in a thousand identical lines.
      const held = switches.filter(f => this.pressed(f));
      const gated = held.filter(f => {
        const allowed = f.ways === 16 ? current : f.ways === 4 ? stick.four : current;
        return (allowed & (1 << f.dir!)) === 0;
      });
      // What is compared is the lever's own decision and nothing else. The
      // frame stamp changes every frame, and the port dump changes whenever
      // any other control moves -- a button press was enough to make one
      // unchanged corner print itself a second time.
      const decision = gated.length
        ? `lever ${name} holding ${held.map(f => f.label).join('+')} ` +
          `-> gate dropped ${gated.map(f => f.label).join('+')}`
        : '';
      if (decision !== (this.loggedGate.get(name) ?? '')) {
        this.loggedGate.set(name, decision);
        if (decision) console.log(`[input f${this.frameCount}] ${decision} | ${this.dump()}`);
      }
    }
  }

  /**
   * Opposite directions on one lever, which a real gate cannot assert at once.
   *
   * MAME zeroes both, because on a cabinet the pair can only mean a broken
   * switch. Here the pair is routine -- a keyboard rolls one arrow onto the
   * other, and a thumbstick crosses centre -- so the newest press wins and
   * releasing it hands the lever back to the one still held. Either way the
   * port never sees both, which is all the machine was built to assume.
   */
  private resolveOpposites(switches: readonly Field[], current: number): number {
    for (const [a, b] of [[JOY_UP, JOY_DOWN], [JOY_LEFT, JOY_RIGHT]] as const) {
      if ((current & a) === 0 || (current & b) === 0) continue;
      current &= ~(this.stamp(switches, a) >= this.stamp(switches, b) ? b : a);
    }
    return current;
  }

  /**
   * Whether the only thing that changed on this lever is a switch that
   * bounced.
   *
   * MAME re-decides a lever whenever the set of closed switches differs from
   * last frame's, and calls whatever is newly closed the direction the player
   * moved to. A real lever is held by a hand and a gate, so that is sound on
   * a cabinet. A stick on a desk reports a switch open for one frame and
   * closed again on the next, and the returning switch then looks exactly
   * like a new direction -- so a corner held perfectly still flips to the
   * other axis, and flips back on the next bounce. That is the lever
   * visibly changing its mind under a hand that has not moved.
   *
   * A direction that closed again within a frame of opening was never let
   * go of, so nothing changed and the gate keeps the answer it had. A switch
   * that stayed open longer, or one closing for the first time, is a real
   * move and MAME's rule owns it.
   */
  private bounced(switches: readonly Field[], current: number, previous: number): boolean {
    const arrived = current & ~previous;
    // Something let go: that is a move, whatever else happened alongside it.
    if (arrived === 0 || (previous & ~current) !== 0) return false;
    // A lever at rest is not holding anything for a switch to bounce under.
    // Pushing it somewhere the frame after letting go is a move, however
    // quickly it follows.
    if (previous === 0) return false;
    for (const f of switches) {
      const bit = 1 << f.dir!;
      if ((arrived & bit) === 0 || !this.pressed(f)) continue;
      const closed = this.pressFrame.get(this.fid(f)) ?? 0;
      const opened = this.releaseFrame.get(this.fid(f)) ?? 0;
      if (opened === 0 || closed < opened || closed - opened > 1) return false;
    }
    return true;
  }

  /** Which frame one direction of a lever last closed on; 0 if never. */
  private arrived(switches: readonly Field[], bit: number): number {
    let newest = 0;
    for (const f of switches) {
      if ((1 << f.dir!) !== bit || !this.pressed(f)) continue;
      newest = Math.max(newest, this.pressFrame.get(this.fid(f)) ?? 0);
    }
    return newest;
  }

  /** How recently one direction of a lever was pressed; 0 if never. */
  private stamp(switches: readonly Field[], bit: number): number {
    let newest = 0;
    for (const f of switches) {
      if ((1 << f.dir!) !== bit || !this.pressed(f)) continue;
      newest = Math.max(newest, this.pressOrder.get(this.fid(f)) ?? 0);
    }
    return newest;
  }

  /**
   * Move every absolute analog control one frame's PORT_KEYDELTA toward where
   * its keys say it should be -- full deflection while held, its own rest
   * value when not. `snap` jumps straight there instead, for `latch()`.
   */
  private rampAnalog(snap = false): void {
    for (const group of this.analogGroups.values()) {
      const first = group[0]!;
      const shift = Math.log2(first.mask & -first.mask);
      const held = group.find(field => this.pressed(field));
      // A control MAME leaves where it was put stays there when let go.
      if (!held && group.every(field => field.centerDelta === 0)) continue;
      const target = held?.activeValue !== undefined
        ? (held.activeValue & first.mask) >>> shift
        : (this.init[first.port] & first.mask) >>> shift;
      const current = (this.state[first.port] & first.mask) >>> shift;
      if (current === target) continue;
      const step = Math.max(1, Math.abs(held?.keyDelta ?? first.keyDelta ?? 1));
      const next = snap
        ? target
        : current < target
          ? Math.min(target, current + step)
          : Math.max(target, current - step);
      this.state[first.port] =
        (this.state[first.port] & ~first.mask) | ((next << shift) & first.mask);
    }
  }

  /**
   * Which frame the machine is about to run, counted by this model.
   *
   * Every debug line carries it, because the question that matters when a
   * control misbehaves is almost always "did those two edges land in the
   * same frame or different ones" -- and a log without it cannot answer
   * that. Two rounds of this issue were spent guessing at it.
   */
  frames(): number { return this.frameCount; }

  /** The generated binding an event names. */
  binding(index: number): FieldBinding | undefined {
    return this.bindings[index];
  }

  private takePending(): InputEvent[] {
    const list = this.pending;
    this.pending = [];
    return list;
  }

  /** Queue one event for the next frame, or hand it to the session that took over. */
  private post(event: InputEvent): void {
    if (this.sink) this.sink(event);
    else this.pending.push(event);
  }

  /** Apply one queued event in the phase of the frame that owns it. */
  private applyEvent(event: InputEvent, phase: Phase): void {
    if (event.kind === 'release') {
      if (phase === 'hold') this.applyRelease();
      return;
    }
    const field = this.fields[event.binding];
    if (!field) return;
    if (event.kind === 'travel') {
      if (phase === 'travel' && field.relativeDelta !== undefined && event.units) {
        this.travel(field, event.units);
      }
      return;
    }
    if (event.kind === 'aim') {
      if (phase === 'travel') {
        const shift = Math.log2(field.mask & -field.mask);
        this.state[field.port] = (this.state[field.port] & ~field.mask) | ((event.value << shift) & field.mask);
      }
      return;
    }
    if (phase === 'hold') this.applyEdge(field, event.down, event.source);
  }

  /** move a relative control by signed units, wrapped in its mask, and log the frame's travel */
  private travel(field: Field, units: number): void {
    const shift = Math.log2(field.mask & -field.mask);
    const current = (this.state[field.port] & field.mask) >>> shift;
    const width = field.mask >>> shift;
    this.state[field.port] = (this.state[field.port] & ~field.mask) | (((current + units) & width) << shift);
    const key = `${field.port}:${field.mask}`;
    this.frameDelta.set(key, (this.frameDelta.get(key) ?? 0) + units);
  }

  /** drive a field active (pressed) or back to its resting bits */
  private apply(f: Field, active: boolean): void {
    // A ramped analog control is owned by rampAnalog(); the edge only changes
    // which way it is travelling, never the value.
    if (f.keyDelta !== undefined && f.activeValue !== undefined) return;
    if (active) {
      this.state[f.port] = f.activeValue !== undefined
        ? (this.state[f.port] & ~f.mask) | (f.activeValue & f.mask)
        : f.activeLow ? this.state[f.port] & ~f.mask : this.state[f.port] | f.mask;
    } else {
      this.state[f.port] = (this.state[f.port] & ~f.mask) | (this.init[f.port] & f.mask);
    }
  }

  attach(target: EventTarget): void {
    target.addEventListener('keydown', ev => this.onKey(ev as KeyboardEvent, true));
    target.addEventListener('keyup', ev => this.onKey(ev as KeyboardEvent, false));
    // keyup events are lost when focus leaves (OS shortcuts — notably
    // Ctrl+Arrow on macOS — tab switches, screenshots): release everything
    // or keys stay latched ("sticky" input)
    target.addEventListener('blur', () => this.releaseAll());
    target.addEventListener('visibilitychange', () => { if (document.hidden) this.releaseAll(); });
  }

  /**
   * One edge on one generated field, from any source. A gamepad's polled
   * buttons arrive here; the keyboard's key events arrive through `onKey`
   * and reach the same place. `binding` is the generated object the field
   * was constructed from, so a source that holds the config's bindings needs
   * no lookup of its own. `source` names what is holding the field — a pad's
   * control, say — so two controls on one field release it only together.
   */
  press(binding: FieldBinding, down: boolean, source = 'press'): void {
    const field = this.byBinding.get(binding);
    if (field) this.drive(field, down, false, source);
  }

  /**
   * Move a relative control by a whole number of port units, as a spinner,
   * trackball or mouse does: no hold, no per-frame ramp, just the distance
   * travelled this frame, wrapped within the field's mask like `advance()`.
   */
  nudge(binding: FieldBinding, units: number): void {
    const field = this.byBinding.get(binding);
    if (!field || field.relativeDelta === undefined || !units) return;
    this.post({ kind: 'travel', binding: field.index, units });
  }

  /**
   * Aim a light gun's axis: `fraction` is where the pointer is across the
   * screen, 0 to 1, and the port reads it across the field's PORT_MINMAX.
   */
  aim(binding: FieldBinding, fraction: number): void {
    const range = binding.lightgun;
    if (!range || !Number.isFinite(fraction)) return;
    const clamped = Math.max(0, Math.min(1, fraction));
    this.set(binding, Math.round(range.min + clamped * (range.max - range.min)));
  }

  /** Put an absolute control's field at `value` (its own units), at the frame boundary. */
  set(binding: FieldBinding, value: number): void {
    const field = this.byBinding.get(binding);
    if (!field || !Number.isFinite(value)) return;
    this.post({ kind: 'aim', binding: field.index, value: Math.round(value) });
  }

  /** An absolute control's field as it stands, in its own units. */
  value(binding: FieldBinding): number {
    const field = this.byBinding.get(binding);
    if (!field) return 0;
    const shift = Math.log2(field.mask & -field.mask);
    return ((this.state[field.port] ?? 0) & field.mask) >>> shift;
  }

  private drive(h: Field, down: boolean, repeat: boolean, source: string): void {
    if (repeat) return; // auto-repeat carries no new information
    this.post({ kind: 'edge', binding: (this.seated[h.index] ?? h).index, down, source });
  }

  /**
   * The player whose stick and buttons the keyboard and the first pad work.
   *
   * A host choice, not machine state: one keyboard is one player, and that
   * is player one -- but a computer's second joystick port is where some
   * titles read their only joystick (a Sinclair Interface 2 title on keys
   * 1 to 5), and nothing else in the house can reach it without a second
   * pad. Seated as player two, each of player one's controls drives player
   * two's control of the same type on the same device instead. Start, coin
   * and keys are nobody's seat and stay where they are.
   */
  seat(): number { return this.seatPlayer; }

  /** Move the keyboard and the first pad onto `player`'s controls; let go of everything first. */
  setSeat(player: number): void {
    this.seatWatch = undefined;
    this.moveSeat(player);
  }

  private moveSeat(player: number): void {
    // A key held across the move would be let go on the other seat's field.
    if (player !== this.seatPlayer) this.releaseAll();
    this.seatPlayer = player;
    this.seated = this.fields.map(field => player === 1 ? undefined : this.counterpart(field, player));
  }

  /**
   * Seat the keyboard wherever the running program reads its joystick: at
   * `player` once it reads that player's port and none of the player-one
   * ports seated there, back at player one once it reads one of those. A
   * computer's keyboard scan reads every row, so BASIC and a title that takes
   * either port stay at player one; a title that reads only the second port
   * (Gyruss, on an Interface 2's keys 1 to 5 -- MAME's own player 2) gets the
   * stick there without anybody having to know. `setSeat` pins a choice and
   * ends this. `onChange` hears every move.
   */
  followReads(player: number, onChange?: (player: number) => void): void {
    const watch: Record<string, 0 | 1> = {};
    for (const field of this.fields) {
      const target = this.counterpart(field, player);
      if (!target) continue;
      watch[field.port] = 0;
      watch[target.port] ??= 1;
    }
    this.seatWatch = watch;
    this.seatFollows = player;
    this.seatListener = onChange;
    this.seatReads = [0, 0];
    this.seatFrames = 0;
  }

  /** Decide, a window of frames at a time, which seat the program's reads ask for. */
  private followSeat(): void {
    if (!this.seatWatch || ++this.seatFrames < SEAT_WINDOW) return;
    const [mine, theirs] = this.seatReads;
    this.seatReads = [0, 0];
    this.seatFrames = 0;
    const wanted = mine! > 0 ? 1 : theirs! > 0 ? this.seatFollows : this.seatPlayer;
    if (wanted === this.seatPlayer) return;
    this.moveSeat(wanted);
    this.seatListener?.(wanted);
  }

  /** Players other than one whose controls the keyboard could be seated at. */
  seats(): number[] {
    const players = new Set<number>();
    for (const field of this.fields) {
      const player = bindingPlayer(this.bindings[field.index]!);
      if (player !== 1 && this.fields.some(candidate => this.counterpart(candidate, player) === field)) {
        players.add(player);
      }
    }
    return [...players].sort((a, b) => a - b);
  }

  /** Player `player`'s control of the same type on the same device as player one's `field`. */
  private counterpart(field: Field, player: number): Field | undefined {
    const binding = this.bindings[field.index]!;
    if (bindingPlayer(binding) !== 1 || !/^IPT_(?:JOYSTICK|BUTTON)/.test(binding.type ?? '')) return undefined;
    const device = (port: string): string => port.slice(0, port.lastIndexOf(':') + 1);
    return this.fields.find(candidate => {
      const other = this.bindings[candidate.index]!;
      return bindingPlayer(other) === player && other.type === binding.type &&
        device(candidate.port) === device(field.port);
    });
  }

  private applyEdge(h: Field, down: boolean, source: string): void {
    if (h.relativeDelta !== undefined) {
      this.hold(h, source, down);
      // Make a tap observable in the frame it happened, before the frame's
      // interpolation baseline is taken; the ramp that follows supplies
      // MAME's per-frame delta for as long as the control stays held.
      if (down) this.travel(h, h.relativeDelta);
      return;
    }
    if (h.toggle) {
      if (!down) return;
      this.toggled.set(this.fid(h), !(this.toggled.get(this.fid(h)) ?? false));
      this.flips.add(h.index);
      return;
    }
    const held = this.hold(h, source, down);
    if (down) {
      this.pressOrder.set(this.fid(h), ++this.sequence);
      this.pressFrame.set(this.fid(h), this.frameCount);
    } else {
      this.releaseFrame.set(this.fid(h), this.frameCount);
    }
    // A switch of a digital joystick belongs to the lever, not to this edge:
    // `settleSticks()` decides what all four of them assert, once, after every
    // event in the frame has landed.
    if (h.stick !== undefined) return;
    const opp = this.opposite.get(this.fid(h));
    this.apply(h, held);
    if (opp && this.isHeld(opp)) {
      // SOCD: newest direction wins while both are physically held;
      // releasing it hands control back to the still-held opposite
      this.apply(opp, !held);
    }
  }

  private onKey(ev: KeyboardEvent, down: boolean): void {
    // A key pressed with Cmd or Ctrl held is the browser's shortcut -- Cmd+V
    // pastes into a computer (shell.ts) -- never machine input: Control is
    // never a game binding. Releases still arrive, so nothing is left held.
    if (down && (ev.metaKey || ev.ctrlKey)) return;
    const hits = this.byKey.get(ev.code);
    if (!hits) {
      if (this.debug && down && !ev.repeat) console.log(`[input f${this.frameCount}] ${ev.code} unbound`);
      return;
    }
    ev.preventDefault();
    for (const h of hits) {
      this.drive(h, down, ev.repeat, ev.code);
      if (this.debug && !ev.repeat && h.relativeDelta === undefined && !h.toggle) {
        console.log(`[input f${this.frameCount}] ${ev.code} ${down ? 'DOWN' : 'UP'} -> ${h.port} ` +
          `mask=0x${h.mask.toString(16)} ${h.activeLow ? 'activeLow' : 'activeHigh'} ` +
          `| ports before this frame: ${this.dump()}`);
      }
    }
  }

  /** Save-state roots (machine-state.ts): port bytes, holds, toggles and this frame's travel. */
  stateKeys(): readonly string[] {
    return ['state', 'init', 'holds', 'toggled', 'frameStart', 'frameDelta', 'pending',
      'sticks', 'pressOrder', 'pressFrame', 'releaseFrame', 'sequence', 'frameCount', 'carried', 'flips', 'impulses'];
  }

  /** all port bytes as hex, for logging/overlay */
  dump(): string {
    return Object.entries(this.state).map(([t, v]) => `${t}=${v.toString(16).padStart(2, '0')}`).join(' ');
  }

  /**
   * Called after every `releaseAll`, so a polled source can forget what it
   * believed was held and re-press whatever still is on its next poll.
   */
  onReleaseAll(listener: () => void): void {
    this.releaseListeners.push(listener);
  }

  /** release every input back to its resting byte (dips keep their value) */
  releaseAll(): void {
    this.post({ kind: 'release' });
    // The sources forget at once, so a polled pad re-presses whatever is
    // still physically held on its next poll rather than waiting for the
    // port bytes to catch up at the frame boundary.
    for (const listener of this.releaseListeners) listener();
  }

  /**
   * Every control back to rest at once: nothing held, no maintained switch
   * set, nothing queued.
   *
   * `releaseAll` is what a lost keyup deserves — it leaves toggles alone,
   * because a service switch a player flipped is still flipped. This is for
   * starting again from a known place, which is what two browsers have to do
   * before they can share a machine.
   */
  reset(): void {
    this.pending = [];
    this.holds.clear();
    this.toggled.clear();
    this.flips.clear();
    this.impulses.clear();
    this.pressOrder.clear();
    this.pressFrame.clear();
    this.releaseFrame.clear();
    this.carried.clear();
    this.sequence = 0;
    this.frameCount = 0;
    for (const stick of this.sticks.values()) { stick.previous = 0; stick.four = 0; }
    for (const tag of Object.keys(this.state)) this.state[tag] = this.init[tag];
    for (const tag of this.relativePorts) this.frameStart[tag] = this.state[tag];
    this.frameDelta.clear();
    for (const listener of this.releaseListeners) listener();
  }

  /** The port half of `releaseAll`, at the frame boundary. */
  private applyRelease(): void {
    for (const tag of Object.keys(this.state)) this.state[tag] = this.init[tag];
    for (const tag of this.relativePorts) this.frameStart[tag] = this.state[tag];
    this.holds.clear();
    this.carried.clear();
    for (const stick of this.sticks.values()) { stick.previous = 0; stick.four = 0; }
    // A maintained switch stays where it shows, a flip still on its way included.
    for (const field of this.fields) {
      if (field.toggle && this.toggled.get(this.fid(field)) !== this.flips.has(field.index)) this.apply(field, true);
    }
  }

  /** Each maintained switch flipped since the last boundary, at its new position. */
  private showFlips(): void {
    for (const index of this.flips) {
      const field = this.fields[index];
      if (field) this.apply(field, this.toggled.get(this.fid(field)) ?? false);
    }
    this.flips.clear();
  }

  /** A port's byte as a probe sees it: not the program's read, so the seat does not follow it. */
  peek(tag: string): number {
    return this.state[tag] ?? 0xff;
  }

  setCoinLockout(locked: number): void {
    this.lockedCoins = locked;
  }

  has(tag: string): boolean {
    return tag in this.state;
  }

  read(tag: string): number {
    const watched = this.seatWatch?.[tag];
    if (watched !== undefined) this.seatReads[watched]++;
    let value = this.state[tag] ?? 0xff;
    // A locked-out coin reads as released; the press itself stays held, so it
    // counts once the game opens the mech again.
    if (this.lockedCoins) {
      for (const { field, coin } of this.coinFields) {
        if (field.port !== tag || !(this.lockedCoins & (1 << coin))) continue;
        value = field.activeLow ? value | field.mask : value & ~field.mask;
      }
    }
    if (!this.frameFraction || !this.relativePorts.has(tag)) return value;
    const fraction = this.frameFraction();
    if (fraction >= 1) return value;
    const start = this.frameStart[tag] ?? value;
    let blended = value;
    const done = new Set<string>();
    for (const field of this.fields) {
      if (field.relativeDelta === undefined || field.port !== tag) continue;
      const key = `${field.port}:${field.mask}`;
      if (done.has(key)) continue;
      done.add(key);
      const delta = this.frameDelta.get(key) ?? 0;
      if (!delta) continue;
      const shift = Math.log2(field.mask & -field.mask);
      const width = field.mask >>> shift;
      const from = (start & field.mask) >>> shift;
      const now = (from + Math.trunc(delta * fraction)) & width;
      blended = (blended & ~field.mask) | (now << shift);
    }
    return blended;
  }

  setDip(port: string, mask: number, value: number): void {
    this.init[port] = (this.init[port] & ~mask) | (value & mask);
    this.state[port] = (this.state[port] & ~mask) | (value & mask);
  }
}
