// Mouse, spinner and trackball -> the generated relative fields.
//
// A spinner or an arcade trackball reaches the browser as a USB mouse, so
// the third input source is pointer movement. It drives only the controls
// MAME calls relative -- dials and trackballs, generated as a LEFT/RIGHT or
// UP/DOWN pair of pulse halves -- and it moves them the way ioport.cpp does
// for a relative device: every pixel of travel is PORT_SENSITIVITY/100 port
// units, accumulated across frames so nothing is lost to rounding. The
// keyboard's per-frame ramp and the pad's held direction stay as they are;
// this only adds distance.

import type { FieldBinding, KeyboardInput } from './input.ts';

/** One relative axis: the half that decrements and the half that increments. */
interface Axis {
  positive: FieldBinding;
  /**
   * An absolute control's travel (a paddle, IPT_PADDLE): the mouse moves the
   * field itself, between the two ends its keys drive it to.
   */
  absolute?: { min: number; max: number };
  /** the sign a positive pixel delta carries into the port (PORT_REVERSE flips it) */
  sign: number;
  /** MAME's sensitivity, percent */
  sensitivity: number;
  /** pixels travelled since the last frame, fractional carry included */
  pending: number;
}

/** MAME's relative-axis direction suffixes, and which pointer axis each reads. */
const AXES: [string, string, 'x' | 'y'][] = [['_LEFT', '_RIGHT', 'x'], ['_UP', '_DOWN', 'y']];

export class PointerInput {
  private axes: { x: Axis[]; y: Axis[] } = { x: [], y: [] };
  private input: KeyboardInput;
  private target: Element | null = null;
  private listeners: ((captured: boolean) => void)[] = [];
  private captured = false;
  debug = false;

  constructor(input: KeyboardInput, bindings: FieldBinding[]) {
    this.input = input;
    for (const [negativeSuffix, positiveSuffix, axis] of AXES) {
      for (const positive of bindings) {
        if (positive.relativeDelta === undefined || !positive.type?.endsWith(positiveSuffix)) continue;
        const stem = positive.type.slice(0, -positiveSuffix.length);
        const negative = bindings.find(candidate =>
          candidate.type === stem + negativeSuffix && candidate.port === positive.port &&
          candidate.mask === positive.mask && (candidate.player ?? 1) === (positive.player ?? 1));
        if (!negative || (positive.player ?? 1) !== 1) continue;
        this.axes[axis].push({
          positive,
          sign: Math.sign(positive.relativeDelta) || 1,
          sensitivity: positive.sensitivity ?? 100,
          pending: 0,
        });
      }
    }
    this.addPaddles(bindings);
  }

  /**
   * A paddle, as MAME drives one from a mouse: absolute, but moved by the
   * mouse's travel at PORT_SENSITIVITY rather than placed where it points.
   * Its two key halves carry the ends of its travel (`activeValue`).
   */
  private addPaddles(bindings: FieldBinding[]): void {
    for (const positive of bindings) {
      const paddle = /^(IPT_PADDLE(?:_V)?)_(RIGHT|DOWN)$/.exec(positive.type ?? '');
      if (!paddle || positive.activeValue === undefined || (positive.player ?? 1) !== 1) continue;
      const negative = bindings.find(candidate =>
        candidate.type === `${paddle[1]}_${paddle[2] === 'RIGHT' ? 'LEFT' : 'UP'}` &&
        candidate.port === positive.port && candidate.mask === positive.mask);
      if (negative?.activeValue === undefined) continue;
      const toward = Math.sign(positive.activeValue - negative.activeValue) || 1;
      this.axes[paddle[2] === 'RIGHT' ? 'x' : 'y'].push({
        positive,
        sign: toward,
        sensitivity: positive.sensitivity ?? 100,
        pending: 0,
        absolute: {
          min: Math.min(positive.activeValue, negative.activeValue),
          max: Math.max(positive.activeValue, negative.activeValue),
        },
      });
    }
  }

  /** Whether this machine has any control a pointer can drive. */
  get active(): boolean { return this.axes.x.length + this.axes.y.length > 0; }

  /** The bindings pointer movement reaches, for the legend. */
  bindings(): FieldBinding[] {
    return [...this.axes.x, ...this.axes.y].map(axis => axis.positive);
  }

  /** Called when the pointer is captured by or released from the screen. */
  onChange(listener: (captured: boolean) => void): void { this.listeners.push(listener); }

  get isCaptured(): boolean { return this.captured; }

  /** Accumulate pointer travel in pixels. */
  move(dx: number, dy: number): void {
    for (const axis of this.axes.x) axis.pending += dx;
    for (const axis of this.axes.y) axis.pending += dy;
  }

  /**
   * Deliver the frame's travel as whole port units, keeping the fraction for
   * the next frame. Called once per emulated frame from the run loop.
   */
  advance(): void {
    for (const axis of [...this.axes.x, ...this.axes.y]) {
      if (!axis.pending) continue;
      const scaled = axis.pending * axis.sensitivity / 100;
      const whole = Math.trunc(scaled);
      if (!whole) continue;
      axis.pending -= whole * 100 / axis.sensitivity;
      if (Math.abs(axis.pending) < 1e-9) axis.pending = 0;
      if (axis.absolute) {
        const value = this.input.value(axis.positive) + whole * axis.sign;
        this.input.set(axis.positive, Math.max(axis.absolute.min, Math.min(axis.absolute.max, value)));
        continue;
      }
      this.input.nudge(axis.positive, whole * axis.sign);
      if (this.debug) {
        console.log(`[pointer] ${axis.positive.label} ${whole * axis.sign > 0 ? '+' : ''}${whole * axis.sign} | ${this.input.dump()}`);
      }
    }
  }

  /**
   * Listen on the screen. As in MAME, every mouse movement while the page
   * has focus turns the dial -- a spinner's cursor wanders wherever it
   * likes, and where it is means nothing. A click on the cabinet captures
   * the pointer so the cursor stops wandering at all; Escape (the browser's
   * own exit) hands it back.
   */
  attach(screen: Element, doc: Document = document): void {
    if (!this.active) return;
    this.target = screen;
    // A touch is followed by mouse events the browser makes up for it. They
    // are not a hand on a spinner: the touch panel moves that itself.
    let touched = false;
    for (const type of ['pointerdown', 'pointermove']) {
      doc.addEventListener(type, event => { touched = (event as PointerEvent).pointerType === 'touch'; }, true);
    }
    (screen.parentElement ?? screen).addEventListener('click', () => {
      if (touched || doc.pointerLockElement === screen) return;
      // Raw counts, please: the OS's pointer acceleration turns a fast roll
      // of a trackball into a lurch. Older browsers reject the option, and
      // then the plain lock is still better than none.
      const lock = screen as HTMLElement & { requestPointerLock?: (options?: { unadjustedMovement: boolean }) => Promise<void> | void };
      const attempt = lock.requestPointerLock?.({ unadjustedMovement: true });
      if (attempt && typeof (attempt as Promise<void>).catch === 'function') {
        (attempt as Promise<void>).catch(() => lock.requestPointerLock?.());
      }
    });
    doc.addEventListener('pointerlockchange', () => this.setCaptured(doc.pointerLockElement === screen));
    doc.addEventListener('mousemove', event => {
      if (touched) return;
      const mouse = event as MouseEvent;
      if (this.captured || doc.hasFocus()) this.move(mouse.movementX, mouse.movementY);
    });
  }

  private setCaptured(captured: boolean): void {
    if (captured === this.captured) return;
    this.captured = captured;
    if (this.debug) console.log(`[pointer] ${captured ? 'captured' : 'released'}`);
    for (const listener of this.listeners) listener(captured);
  }
}
