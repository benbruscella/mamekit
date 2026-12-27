// The touch controls: a control panel drawn on a phone and played with thumbs
// (issue #355).
//
// A host feature (ARCHITECTURE.md section 8), and one more source of the
// presses the keyboard and the pad make: everything goes through
// `KeyboardInput.press()`, a dragged spinner through `PointerInput.move()`,
// so rooms, replays and save states see nothing new. What is on the panel and
// where is planned in touch-panel.ts from the generated bindings.
//
// The stick is a picture. What a thumb touches is the whole of its side of
// the panel, so it need not land on it. The base is bolted down, as a cabinet's
// is: one that came to the thumb was always somewhere else. Only the knob
// moves, as far as the ring's wall. A console's directional pad is a cross
// instead, and stays where it is: a tap on an arm is a press, and a thumb rolls
// from one arm to the next.

import { DECK_GOLD } from './controls.ts';
import type { FieldBinding, KeyboardInput } from './input.ts';
import { pointWithin } from './page-turn.ts';
import type { PointerInput } from './pointer.ts';
import {
  ballSize, buttonsUnder, crossSize, DEADZONE, DIRECTIONS, layoutTouch, leanDirections, placeCluster, planTouchPanel, shifted, stickSize,
  type Box, type Direction, type PlacedButton, type Spot, type TouchButton, type TouchDrag, type TouchGeometry, type TouchLayout,
  type TouchPanel, type TouchStick,
} from './touch-panel.ts';

/** Where a visitor's own choice of touch controls is kept: '1' on, '0' off, absent for the device's. */
const TOUCH_KEY = 'mamekit:touch';

/** Whether this device can be touched at all, so offering the controls means something. */
export function touchCapable(): boolean {
  return (globalThis.navigator?.maxTouchPoints ?? 0) > 0;
}

/** Whether to put the touch controls up: a phone or a tablet, unless the visitor said otherwise. */
export function touchWanted(): boolean {
  if (!touchCapable()) return false;
  let kept: string | null = null;
  try { kept = localStorage.getItem(TOUCH_KEY); } catch { /* not kept */ }
  if (kept) return kept === '1';
  return globalThis.matchMedia?.('(hover: none) and (pointer: coarse)').matches === true;
}

export function keepTouchChoice(on: boolean): void {
  try { localStorage.setItem(TOUCH_KEY, on ? '1' : '0'); } catch { /* not kept */ }
}

export interface TouchControlsOptions {
  bindings: readonly FieldBinding[];
  kind?: string;
  title: string;
  input: Pick<KeyboardInput, 'press' | 'set' | 'onReleaseAll'>;
  pointer: Pick<PointerInput, 'move'>;
  /** the menu pill: the cabinet's other controls */
  onMenu: () => void;
  /** a computer's own keyboard, made when it is first asked for */
  keyboard?: () => HTMLElement;
}

export interface TouchControls {
  element: HTMLElement;
  panel: TouchPanel;
  /** lay everything out for a screen of this size, and say where the picture goes */
  layout(geometry: TouchGeometry): TouchLayout;
  /** once per emulated frame, before the pointer's own: what is held stays held, and a ball rolls on */
  advance(): void;
  /** let go of everything */
  release(): void;
}

/** The panel's look: the game page's own, and the home page's picture of it. */
export const TOUCH_STYLE = `
[data-touch]{position:absolute;inset:0;pointer-events:none;color:#cbd1ff;font:700 11px ui-sans-serif,system-ui,sans-serif;
  -webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
[data-touch] *{box-sizing:border-box}
[data-touch-slab]{position:absolute;
  background:repeating-linear-gradient(100deg,rgba(255,255,255,.016) 0 1px,transparent 1px 4px),
    radial-gradient(120% 90% at 50% 0,rgba(159,176,255,.10),transparent 60%),
    linear-gradient(180deg,#1b2145 0%,#121631 48%,#0a0d20 100%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.07)}
[data-touch-slab]::before{content:'';position:absolute;background:linear-gradient(90deg,transparent,${DECK_GOLD}66 14%,${DECK_GOLD} 50%,${DECK_GOLD}66 86%,transparent)}
[data-touch-slab=under]::before{left:0;right:0;top:0;height:2px;box-shadow:0 0 14px ${DECK_GOLD}66}
[data-touch-slab=left]::before,[data-touch-slab=right]::before{top:0;bottom:0;width:2px;
  background:linear-gradient(180deg,transparent,${DECK_GOLD}88 30%,${DECK_GOLD}88 70%,transparent)}
[data-touch-slab=left]::before{right:0}[data-touch-slab=right]::before{left:0}
[data-touch-bar]{position:absolute;display:flex;align-items:center;gap:8px;min-width:0}
[data-touch-bar=end]{justify-content:flex-end}
[data-touch-pill]{pointer-events:auto;touch-action:none;appearance:none;margin:0;height:34px;min-width:44px;padding:0 13px;border-radius:999px;
  display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:0 1 auto;overflow:hidden;white-space:nowrap;
  font:800 10.5px ui-sans-serif,system-ui,sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:#d5dbff;cursor:pointer;
  background:linear-gradient(180deg,#232b5c,#141937);border:1px solid #39437f;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 2px 5px rgba(0,0,0,.5)}
[data-touch-pill=menu]{padding:0;width:44px;flex:0 0 auto}
[data-touch-slim] [data-touch-bar]{gap:5px}
[data-touch-slim] [data-touch-pill]{padding:0 9px;letter-spacing:.5px;font-size:10px;min-width:32px}
[data-touch-slim] [data-touch-pill=menu]{padding:0;width:38px}
[data-touch-pill][data-down]{color:#231b00;background:linear-gradient(180deg,#ffd83f,${DECK_GOLD});border-color:#b9930a;
  box-shadow:0 0 18px ${DECK_GOLD}88}
[data-touch-zone]{position:absolute;pointer-events:auto;touch-action:none}
[data-touch-stick]{position:absolute;left:0;top:0;border-radius:50%;pointer-events:none;
  background:radial-gradient(circle at 50% 42%,rgba(4,6,18,.92) 0 36%,rgba(10,13,34,.75) 62%,rgba(24,30,68,.5) 100%);
  border:1px solid rgba(203,209,255,.22);
  box-shadow:inset 0 6px 18px rgba(0,0,0,.65),inset 0 -1px 0 rgba(255,255,255,.08),0 0 0 6px rgba(255,255,255,.022);
  transition:border-color .12s,box-shadow .12s}
[data-touch-stick][data-live]{border-color:${DECK_GOLD}aa;
  box-shadow:inset 0 6px 18px rgba(0,0,0,.65),0 0 0 6px ${DECK_GOLD}14,0 0 30px ${DECK_GOLD}33}
[data-touch-mark]{position:absolute;left:50%;top:50%;width:0;height:0;border:5px solid transparent;border-bottom:7px solid rgba(203,209,255,.34);border-top:0;
  margin:-3.5px 0 0 -5px;transition:border-color .08s}
[data-touch-mark][data-on]{border-bottom-color:${DECK_GOLD};filter:drop-shadow(0 0 5px ${DECK_GOLD})}
[data-touch-nub]{position:absolute;left:50%;top:50%;border-radius:50%;
  background:radial-gradient(circle at 36% 28%,rgba(255,255,255,.55),rgba(190,199,255,.26) 30%,rgba(110,122,196,.20) 62%,rgba(40,48,100,.45) 100%);
  border:1px solid rgba(255,255,255,.38);box-shadow:0 7px 14px rgba(0,0,0,.55),inset 0 -5px 10px rgba(0,0,0,.28);
  transition:transform .08s ease-out}
[data-touch-stick][data-live] [data-touch-nub]{transition:none;border-color:#ffe27a;
  background:radial-gradient(circle at 36% 28%,#fff3b8,#ffd83f 28%,${DECK_GOLD} 60%,#a67f00 100%);
  box-shadow:0 7px 16px rgba(0,0,0,.55),0 0 24px ${DECK_GOLD}77}
[data-touch-cross]{position:absolute;pointer-events:none;border-radius:50%;
  background:radial-gradient(circle,rgba(4,6,18,.85) 0 40%,rgba(10,13,34,.6) 64%,rgba(24,30,68,.35) 100%);
  border:1px solid rgba(203,209,255,.16);box-shadow:inset 0 5px 16px rgba(0,0,0,.6);transition:border-color .12s,box-shadow .12s}
[data-touch-cross][data-live]{border-color:${DECK_GOLD}88;box-shadow:inset 0 5px 16px rgba(0,0,0,.6),0 0 26px ${DECK_GOLD}2a}
[data-touch-cross] svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 6px 7px rgba(0,0,0,.6));
  transition:transform .06s ease-out}
[data-touch-arm]{fill:rgba(203,209,255,.42);transition:fill .06s}
[data-touch-arm][data-on]{fill:#ffe27a;filter:drop-shadow(0 0 5px ${DECK_GOLD})}
[data-touch-cap]{position:absolute;border-radius:50%;pointer-events:none;display:flex;align-items:center;justify-content:center;
  color:rgba(255,255,255,.92);font-weight:800;text-shadow:0 1px 2px rgba(0,0,0,.6);
  background:radial-gradient(circle at 50% 24%,rgba(159,176,255,.30),rgba(46,55,115,.42) 46%,rgba(8,10,28,.88) 100%);
  border:1px solid rgba(203,209,255,.34);
  box-shadow:0 0 0 4px rgba(4,6,18,.55),0 0 0 5px rgba(203,209,255,.10),0 8px 16px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.22);
  transition:transform .06s,background .08s,box-shadow .08s}
[data-touch-cap][data-down]{color:#231b00;text-shadow:none;transform:scale(.94);border-color:#ffe27a;
  background:radial-gradient(circle at 50% 24%,#fff3b8,#ffd83f 34%,${DECK_GOLD} 100%);
  box-shadow:0 0 0 4px rgba(4,6,18,.55),0 0 0 5px ${DECK_GOLD}77,0 0 28px ${DECK_GOLD}77}
[data-touch-words]{position:absolute;pointer-events:none;text-align:center;transform:translateX(-50%);line-height:1.1;
  color:#98a3de;font-weight:700;letter-spacing:.9px;text-transform:uppercase;text-shadow:0 1px 2px #000}
[data-touch-ball]{position:absolute;border-radius:50%;pointer-events:none;overflow:hidden;border:1px solid rgba(203,209,255,.3);
  box-shadow:0 0 0 8px rgba(4,6,18,.6),0 0 0 9px rgba(203,209,255,.14),0 14px 30px rgba(0,0,0,.6);transition:box-shadow .12s}
[data-touch-ball]>i{position:absolute;inset:-2px;display:block;border-radius:50%}
[data-touch-ball=ball]>i:first-child{background:radial-gradient(circle,#ffffff2e 0 2.5px,transparent 3px) 0 0/22px 22px,
  radial-gradient(circle,#0b0e2255 0 2.5px,transparent 3px) 11px 11px/22px 22px,#4a57a8}
[data-touch-ball=knob]>i:first-child{background:repeating-conic-gradient(#39437f 0 5deg,#1a2049 5deg 10deg)}
[data-touch-ball=knob]>i:first-child::after{content:'';position:absolute;left:50%;top:12%;width:8px;height:20px;margin-left:-4px;border-radius:4px;
  background:${DECK_GOLD};box-shadow:0 0 10px ${DECK_GOLD}aa}
[data-touch-ball]>i:last-child{background:radial-gradient(circle at 34% 26%,rgba(255,255,255,.55),rgba(255,255,255,.07) 28%,transparent 48%),
  radial-gradient(circle at 50% 50%,transparent 52%,rgba(0,0,0,.6) 100%)}
[data-touch-ball][data-live]{box-shadow:0 0 0 8px rgba(4,6,18,.6),0 0 0 9px ${DECK_GOLD}aa,0 0 34px ${DECK_GOLD}44}
[data-touch-sheet]{position:absolute;pointer-events:auto;display:flex;align-items:center;justify-content:center;padding:6px;overflow:auto;
  background:linear-gradient(180deg,#121631,#0a0d20)}
[data-touch-keys]{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;width:min(280px,100%)}
[data-touch-key]{appearance:none;touch-action:none;height:46px;border-radius:12px;border:1px solid #39437f;color:#eef1ff;font:800 18px ui-sans-serif,system-ui,sans-serif;
  background:linear-gradient(180deg,#232b5c,#141937);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 2px 5px rgba(0,0,0,.5)}
[data-touch-key][data-down]{color:#231b00;background:linear-gradient(180deg,#ffd83f,${DECK_GOLD})}
@media (prefers-reduced-motion:reduce){[data-touch] *{transition:none!important}}
`;

function part(name: string, value = ''): HTMLElement {
  const element = document.createElement('div');
  element.setAttribute(`data-touch-${name}`, value);
  return element;
}

function flag(element: Element, name: string, on: boolean): void {
  if (on) element.setAttribute(name, ''); else element.removeAttribute(name);
}

/** The value an absolute control's binding drives its field to, in the field's own units. */
function fieldValue(binding: FieldBinding): number {
  const shift = Math.log2(binding.mask & -binding.mask);
  return ((binding.activeValue ?? 0) & binding.mask) >>> shift;
}

/**
 * Where a lean puts an analogue axis: the middle of its travel, moved toward
 * whichever end it leans to. `amount` is -1..1 of the stick's own travel.
 */
export function leanValue(low: FieldBinding, high: FieldBinding, amount: number): number {
  const from = fieldValue(low), to = fieldValue(high);
  const eased = Math.abs(amount) < DEADZONE / 2 ? 0 : amount;
  return Math.round((from + to) / 2 + eased * (to - from) / 2);
}

/**
 * What one control holds down. The wanted set is what the thumbs say; the
 * held one is what the machine has been told, which `releaseAll` clears
 * under us, so the next frame presses again whatever a thumb is still on.
 */
export function heldPresses(input: Pick<KeyboardInput, 'press' | 'onReleaseAll'>, source: string): {
  sync(): void; want(next: Iterable<FieldBinding>): void;
} {
  let wanted = new Set<FieldBinding>();
  const held = new Set<FieldBinding>();
  input.onReleaseAll(() => held.clear());
  const sync = (): void => {
    for (const binding of wanted) if (!held.has(binding)) { held.add(binding); input.press(binding, true, source); }
    for (const binding of [...held]) if (!wanted.has(binding)) { held.delete(binding); input.press(binding, false, source); }
  };
  return { sync, want(next) { wanted = new Set(next); sync(); } };
}

/** Degrees clockwise from up, for whatever is drawn once and turned. */
export const TURN: Record<Direction, number> = { up: 0, right: 90, down: 180, left: 270 };

/** The cross, drawn: one piece, with an arrow on each arm the machine reads. */
export function crossSvg(arms: readonly Direction[]): string {
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
      <defs><linearGradient id="touch-cross" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3b4377"/><stop offset=".5" stop-color="#232a55"/><stop offset="1" stop-color="#151a38"/></linearGradient></defs>
      <path d="M48 11h24q6 0 6 6v25h25q6 0 6 6v24q0 6-6 6H78v25q0 6-6 6H48q-6 0-6-6V78H17q-6 0-6-6V48q0-6 6-6h25V17q0-6 6-6z"
        fill="url(#touch-cross)" stroke="rgba(203,209,255,.4)" stroke-width="1.2"/>
      <circle cx="60" cy="60" r="10.5" fill="rgba(4,6,18,.38)"/>
      ${arms.map(direction => `<path data-touch-arm="${direction}" d="M60 19l8.5 11.5h-17z" transform="rotate(${TURN[direction]} 60 60)"/>`).join('')}
    </svg>`;
}

/** The three lines on the menu pill. */
export const MENU_LINES = '<svg width="18" height="14" viewBox="0 0 18 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1.5 1.5h15M1.5 7h15M1.5 12.5h15"/></svg>';

/** One control on the panel, as the loop and the layout see it. */
interface Control {
  layout(box: Box, shift: Spot): void;
  advance(): void;
  release(): void;
}

export function createTouchControls(options: TouchControlsOptions): TouchControls {
  const { input, pointer } = options;
  const panel = planTouchPanel(options.bindings, options.kind);
  const element = document.createElement('div');
  element.dataset.touch = '';
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', `${options.title} touch controls`);
  const style = document.createElement('style');
  style.textContent = TOUCH_STYLE;
  const slabs = [part('slab', 'under'), part('slab', 'right')];
  const bars = [part('bar', 'start'), part('bar', 'end')];
  element.append(style, ...slabs, ...bars);
  // iOS answers a held touch with its magnifier and a double one with a zoom
  // unless the touch itself is refused; pointer events still arrive.
  element.addEventListener('touchstart', event => {
    if (!(event.target as Element).closest?.('[data-touch-pill=menu],[data-touch-sheet]')) event.preventDefault();
  }, { passive: false });
  element.addEventListener('contextmenu', event => event.preventDefault());

  const holder = (source: string) => heldPresses(input, source);

  /** A zone that follows one thumb at a time, wherever in it the thumb goes. */
  const track = (
    zone: HTMLElement,
    on: { down(x: number, y: number): void; move(x: number, y: number): void; up(): void },
  ): void => {
    let thumb: number | undefined;
    const at = (event: PointerEvent, then: (x: number, y: number) => void): void => {
      const { x, y } = pointWithin(zone, event);
      then(x, y);
    };
    zone.addEventListener('pointerdown', event => {
      if (thumb !== undefined) return;
      event.preventDefault();
      thumb = event.pointerId;
      try { zone.setPointerCapture(event.pointerId); } catch { /* a synthetic touch */ }
      at(event, on.down);
    });
    zone.addEventListener('pointermove', event => { if (event.pointerId === thumb) at(event, on.move); });
    const up = (event: PointerEvent): void => {
      if (event.pointerId !== thumb) return;
      thumb = undefined;
      on.up();
    };
    zone.addEventListener('pointerup', up);
    zone.addEventListener('pointercancel', up);
  };

  const zoneFor = (name: string, label: string): HTMLElement => {
    const zone = part('zone', name);
    zone.setAttribute('role', 'group');
    zone.setAttribute('aria-label', label);
    element.append(zone);
    return zone;
  };
  const place = (target: HTMLElement, box: Box): void => {
    target.style.left = `${box.x}px`; target.style.top = `${box.y}px`;
    target.style.width = `${box.width}px`; target.style.height = `${box.height}px`;
  };

  /** Where in its zone a control of this size is drawn. */
  const middle = (box: Box, size: number, shift: Spot): Spot => (
    { x: box.width / 2 + shifted(box.width - size, shift.x), y: box.height / 2 + shifted(box.height - size, shift.y) });

  const makeStick = (plan: TouchStick, side: string): Control => {
    const zone = zoneFor(side, plan.name);
    const ring = part('stick', side);
    const nub = part('nub');
    const available = DIRECTIONS.filter(direction => plan.bindings[direction]?.length);
    const marks = new Map(available.map(direction => {
      const mark = part('mark', direction);
      ring.append(mark);
      return [direction, mark];
    }));
    ring.append(nub);
    zone.append(ring);
    const hold = holder(`touch:${side}`);
    let radius = 60, travel = 40;
    let centre = { x: 0, y: 0 };
    let lean = { x: 0, y: 0 };
    let live = false;
    let active = new Set<Direction>();
    const paint = (): void => {
      ring.style.transform = `translate(${centre.x - radius}px,${centre.y - radius}px)`;
      nub.style.transform = `translate(${lean.x * travel}px,${lean.y * travel}px)`;
      flag(ring, 'data-live', live);
      for (const [direction, mark] of marks) flag(mark, 'data-on', active.has(direction));
    };
    const follow = (x: number, y: number): void => {
      let dx = x - centre.x, dy = y - centre.y;
      // A lever that moves on one axis only is drawn, and dragged, on it.
      if (!plan.bindings.up && !plan.bindings.down) dy = 0;
      if (!plan.bindings.left && !plan.bindings.right) dx = 0;
      const out = Math.hypot(dx, dy);
      if (out > travel) { dx *= travel / out; dy *= travel / out; }
      lean = { x: dx / travel, y: dy / travel };
      active = new Set(leanDirections(lean.x, lean.y, plan.ways, available, active));
      if (!plan.analog) hold.want([...active].flatMap(direction => plan.bindings[direction]!));
      paint();
    };
    const up = (): void => {
      live = false;
      lean = { x: 0, y: 0 };
      active = new Set();
      hold.want([]);
      paint();
    };
    track(zone, {
      down(x, y) {
        live = true;
        follow(x, y);
      },
      move: follow,
      up,
    });
    const steer = (less: Direction, more: Direction, amount: number): void => {
      for (const low of plan.bindings[less] ?? []) {
        const high = plan.bindings[more]?.find(other => other.port === low.port && other.mask === low.mask);
        if (!high) continue;
        input.set(low, leanValue(low, high, amount));
      }
    };
    return {
      layout(next, shift) {
        place(zone, next);
        const size = stickSize(next);
        radius = size / 2;
        const ball = Math.round(size * 0.42);
        // The knob's edge meets the ring's: the wall is where it looks to be.
        travel = radius - ball / 2 - 2;
        ring.style.width = ring.style.height = `${size}px`;
        nub.style.width = nub.style.height = `${ball}px`;
        nub.style.margin = `${-ball / 2}px 0 0 ${-ball / 2}px`;
        for (const [direction, mark] of marks) {
          mark.style.transform = `rotate(${TURN[direction]}deg) translateY(${-(radius - 10)}px)`;
        }
        centre = middle(next, size, shift);
        paint();
      },
      advance() {
        if (plan.analog && live) {
          steer('left', 'right', lean.x);
          steer('up', 'down', lean.y);
        } else hold.sync();
      },
      release: up,
    };
  };

  const makeCross = (plan: TouchStick, side: string): Control => {
    const zone = zoneFor(side, plan.name);
    const pad = part('cross', side);
    const available = DIRECTIONS.filter(direction => plan.bindings[direction]?.length);
    pad.innerHTML = crossSvg(available);
    const cross = pad.querySelector('svg')!;
    const arms = new Map(available.map(direction => [direction, pad.querySelector(`[data-touch-arm=${direction}]`)!]));
    zone.append(pad);
    const hold = holder(`touch:${side}`);
    let centre = { x: 0, y: 0 }, radius = 60;
    let active = new Set<Direction>();
    const lean = (x: number, y: number, live: boolean): void => {
      active = live ? new Set(leanDirections(x, y, plan.ways, available, active)) : new Set();
      hold.want([...active].flatMap(direction => plan.bindings[direction]!));
      flag(pad, 'data-live', live);
      for (const [direction, arm] of arms) flag(arm, 'data-on', active.has(direction));
      // The cross rocks on its middle towards whichever arm is down.
      const across = Number(active.has('right')) - Number(active.has('left'));
      const along = Number(active.has('down')) - Number(active.has('up'));
      cross.style.transform = across || along ? `perspective(300px) rotateX(${-along * 13}deg) rotateY(${across * 13}deg)` : '';
    };
    const at = (x: number, y: number): void => {
      // In reach of an arm's own length, so only the hub is the middle.
      lean((x - centre.x) / (radius * 0.6), (y - centre.y) / (radius * 0.6), true);
    };
    const up = (): void => lean(0, 0, false);
    track(zone, { down: at, move: at, up });
    return {
      layout(box, shift) {
        place(zone, box);
        const size = crossSize(box);
        radius = size / 2;
        centre = middle(box, size, shift);
        place(pad, { x: centre.x - radius, y: centre.y - radius, width: size, height: size });
      },
      advance: hold.sync,
      release: up,
    };
  };

  const makeDrag = (plan: TouchDrag): Control => {
    const zone = zoneFor('left', plan.name);
    const ball = part('ball', plan.axes === 'xy' ? 'ball' : 'knob');
    const skin = document.createElement('i');
    ball.append(skin, document.createElement('i'));
    zone.append(ball);
    /** Machine pixels per pixel of thumb: a phone is a small desk to roll a mouse on. */
    const GAIN = 1.7;
    let last = { x: 0, y: 0 }, spun = { x: 0, y: 0 };
    let live = false, moved = { x: 0, y: 0 }, speed = { x: 0, y: 0 };
    const roll = (dx: number, dy: number): void => {
      pointer.move(dx * GAIN, dy * GAIN);
      spun = { x: spun.x + dx, y: spun.y + dy };
      skin.style[plan.axes === 'xy' ? 'backgroundPosition' : 'transform'] = plan.axes === 'xy'
        ? `${spun.x}px ${spun.y}px,${spun.x + 11}px ${spun.y + 11}px`
        : `rotate(${plan.axes === 'y' ? spun.y : spun.x}deg)`;
    };
    const up = (): void => { live = false; flag(ball, 'data-live', false); };
    track(zone, {
      down(x, y) { live = true; last = { x, y }; speed = { x: 0, y: 0 }; moved = { x: 0, y: 0 }; flag(ball, 'data-live', true); },
      move(x, y) {
        const dx = plan.axes === 'y' ? 0 : x - last.x, dy = plan.axes === 'x' ? 0 : y - last.y;
        last = { x, y };
        moved = { x: moved.x + dx, y: moved.y + dy };
        roll(dx, dy);
      },
      up,
    });
    return {
      layout(box, shift) {
        place(zone, box);
        const size = ballSize(box);
        const { x, y } = middle(box, size, shift);
        place(ball, { x: x - size / 2, y: y - size / 2, width: size, height: size });
      },
      advance() {
        // A trackball is heavy: flicked, it keeps rolling after the hand has
        // left it. A spinner or a paddle stops where it is let go.
        if (live) {
          speed = { x: speed.x * 0.5 + moved.x * 0.5, y: speed.y * 0.5 + moved.y * 0.5 };
          moved = { x: 0, y: 0 };
        } else if (plan.axes === 'xy' && Math.hypot(speed.x, speed.y) > 0.4) {
          speed = { x: speed.x * 0.94, y: speed.y * 0.94 };
          roll(speed.x, speed.y);
        }
      },
      release() { up(); speed = { x: 0, y: 0 }; },
    };
  };

  /** A cluster of buttons, played by as many thumbs as land on it. */
  const makeButtons = (buttons: TouchButton[], name: string, wide = false): Control => {
    const zone = zoneFor(name, 'Buttons');
    const hold = holder(`touch:${name}`);
    const caps = buttons.map(button => {
      const cap = part('cap', button.cap);
      cap.textContent = button.cap;
      cap.setAttribute('role', 'img');
      cap.setAttribute('aria-label', button.caption || button.cap);
      const words = part('words');
      words.textContent = button.caption;
      zone.append(cap, words);
      return { cap, words };
    });
    let placed: PlacedButton[] = [];
    const thumbs = new Map<number, number[]>();
    const settle = (): void => {
      const down = new Set([...thumbs.values()].flat());
      caps.forEach(({ cap }, index) => flag(cap, 'data-down', down.has(index)));
      hold.want([...down].flatMap(index => buttons[index]!.bindings));
    };
    const touch = (event: PointerEvent): void => {
      const { x, y } = pointWithin(zone, event);
      thumbs.set(event.pointerId, buttonsUnder(x, y, placed));
      settle();
    };
    zone.addEventListener('pointerdown', event => {
      event.preventDefault();
      try { zone.setPointerCapture(event.pointerId); } catch { /* a synthetic touch */ }
      touch(event);
    });
    zone.addEventListener('pointermove', event => { if (thumbs.has(event.pointerId)) touch(event); });
    const up = (event: PointerEvent): void => { if (thumbs.delete(event.pointerId)) settle(); };
    zone.addEventListener('pointerup', up);
    zone.addEventListener('pointercancel', up);
    return {
      layout(box, shift) {
        place(zone, box);
        const captions = buttons.some(button => button.caption);
        placed = placeCluster(buttons.length, { ...box, x: 0, y: 0 }, captions, wide, shift);
        caps.forEach(({ cap, words }, index) => {
          const { x, y, radius } = placed[index]!;
          place(cap, { x: x - radius, y: y - radius, width: radius * 2, height: radius * 2 });
          const letters = buttons[index]!.cap.length;
          cap.style.fontSize = `${Math.round(radius * (letters > 3 ? 0.36 : letters > 1 ? 0.5 : 0.68))}px`;
          const tight = buttons.length > 3;
          words.style.cssText = `left:${x}px;top:${y + radius + (tight ? 3 : 8)}px;max-width:${radius * (tight ? 2.3 : 3)}px;
            font-size:${tight ? 7.5 : 9.5}px;${tight ? 'letter-spacing:.2px' : ''}`;
          // A long word under the outside button stays on the panel.
          const half = words.offsetWidth / 2 + 4;
          words.style.left = `${Math.max(half, Math.min(box.width - half, x))}px`;
        });
      },
      advance: hold.sync,
      release() { thumbs.clear(); settle(); },
    };
  };

  /** A small button that presses while it is held: coin, start, a keypad's digit. */
  const pressing = (button: TouchButton, target: HTMLElement): HTMLElement => {
    const hold = holder(`touch:${button.cap}`);
    const set = (down: boolean): void => {
      flag(target, 'data-down', down);
      hold.want(down ? button.bindings : []);
    };
    target.addEventListener('pointerdown', event => {
      event.preventDefault();
      try { target.setPointerCapture(event.pointerId); } catch { /* a synthetic touch */ }
      set(true);
    });
    target.addEventListener('pointerup', () => set(false));
    target.addEventListener('pointercancel', () => set(false));
    releases.push(() => set(false));
    return target;
  };
  const releases: (() => void)[] = [];
  const button = (attribute: string, value: string, text: string, label = text): HTMLButtonElement => {
    const made = document.createElement('button');
    made.type = 'button';
    made.tabIndex = -1;
    made.setAttribute(`data-touch-${attribute}`, value);
    made.setAttribute('aria-label', label);
    made.textContent = text;
    return made;
  };

  const controls: { control: Control; box: (layout: TouchLayout) => Box; shift: 'leftShift' | 'rightShift' }[] = [];
  const add = (control: Control, box: (layout: TouchLayout) => Box, shift: 'leftShift' | 'rightShift' = 'rightShift'): void => {
    controls.push({ control, box, shift });
  };
  if (panel.left) {
    const { left } = panel;
    add(left.kind === 'drag' ? makeDrag(left) : left.cross ? makeCross(left, 'left') : makeStick(left, 'left'), layout => layout.left, 'leftShift');
  } else if (panel.leftButtons.length) add(makeButtons(panel.leftButtons, 'left'), layout => layout.left, 'leftShift');
  if (panel.right) {
    add(makeStick(panel.right, 'right'), layout => layout.middle || !panel.buttons.length || layout.portrait
      ? layout.right
      : { ...layout.right, y: layout.right.y + layout.right.height * 0.36, height: layout.right.height * 0.64 });
  }
  if (panel.buttons.length) {
    const alone = !panel.left && !panel.leftButtons.length;
    add(makeButtons(panel.buttons, 'buttons', alone && panel.buttons.length <= 3), layout => layout.middle ??
      (panel.right ? { ...layout.right, height: layout.right.height * 0.36 } : layout.right));
  }

  // --- the pills -------------------------------------------------------------
  const menu = button('pill', 'menu', '', 'Menu');
  menu.innerHTML = MENU_LINES;
  menu.addEventListener('click', () => { release(); options.onMenu(); });
  const pillFor = (pill: TouchButton): HTMLElement => pressing(pill, button('pill', pill.bindings[0]!.type ?? '', pill.cap));
  // One beside the menu; a console with more switches than that has the rest across from it.
  bars[0]!.append(menu, ...panel.pills.slice(0, 1).map(pillFor));
  bars[1]!.append(...panel.pills.slice(1).map(pillFor), ...panel.shoulders.map(pillFor), ...panel.starts.map(pillFor));

  // A number pad or the computer's own keyboard takes the panel over while it
  // is wanted: there is not the room to show it beside the stick.
  const sheet = part('sheet');
  sheet.style.display = 'none';
  element.append(sheet);
  let sheetFor: HTMLElement | undefined;
  const sheetPill = (name: string, make: () => HTMLElement): HTMLElement => {
    const opener = button('pill', name.toLowerCase(), name);
    let content: HTMLElement | undefined;
    opener.addEventListener('pointerdown', event => {
      event.preventDefault();
      release();
      const open = sheetFor !== opener;
      if (sheetFor) flag(sheetFor, 'data-down', false);
      sheetFor = open ? opener : undefined;
      flag(opener, 'data-down', open);
      sheet.style.display = open ? 'flex' : 'none';
      if (open) sheet.replaceChildren(content ??= make());
    });
    return opener;
  };
  if (panel.keypad.length) {
    bars[1]!.prepend(sheetPill('Keypad', () => {
      const keys = part('keys');
      // A telephone's order, whichever way the driver lists them.
      const order = '123456789*0#';
      const sorted = [...panel.keypad].sort((a, b) => order.indexOf(a.cap) - order.indexOf(b.cap));
      keys.append(...sorted.map(key => pressing(key, button('key', key.cap, key.cap))));
      return keys;
    }));
  }
  if (panel.keyboard && options.keyboard) bars[1]!.prepend(sheetPill('Keyboard', options.keyboard));

  const release = (): void => {
    for (const { control } of controls) control.release();
    for (const letGo of releases) letGo();
  };
  const hidden = (): void => { if (document.hidden) release(); };
  document.addEventListener('visibilitychange', hidden);

  return {
    element,
    panel,
    layout(geometry) {
      const layout = layoutTouch(panel, geometry);
      flag(element, 'data-touch-slim', !layout.portrait);
      slabs[0]!.setAttribute('data-touch-slab', layout.portrait ? 'under' : 'left');
      slabs.forEach((slab, index) => {
        const box = layout.slabs[index];
        slab.style.display = box ? '' : 'none';
        if (box) place(slab, box);
      });
      bars.forEach((bar, index) => place(bar, layout.bars[index]!));
      for (const { control, box, shift } of controls) control.layout(box(layout), layout[shift]);
      place(sheet, layout.portrait
        ? { x: 0, y: layout.left.y, width: geometry.width, height: layout.left.height }
        : { x: 0, y: geometry.height * 0.42, width: geometry.width, height: geometry.height * 0.58 });
      return layout;
    },
    advance() { for (const { control } of controls) control.advance(); },
    release,
  };
}
