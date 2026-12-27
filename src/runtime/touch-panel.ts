// What a phone's control panel holds and where it goes: the pure half of the
// touch controls (issue #355).
//
// A host feature (ARCHITECTURE.md section 8). The panel is planned from the
// machine's generated bindings alone: which levers MAME declares and the gate
// each moves in (PORT_nWAY), how many buttons and what PORT_NAME calls them,
// whether a control is a spinner, a trackball or an analogue stick. Nothing
// here names a machine, so the next generated one gets its panel for free.
// touch-controls.ts draws the plan and turns touches into presses.

import { bindingPlayer } from './input.ts';
import type { FieldBinding } from './input.ts';
import { fitScreenBox } from './screen-presentation.ts';

export type Direction = 'up' | 'down' | 'left' | 'right';

export const DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'];

/** A lever, or an analogue stick when `analog`: what each way it leans drives. */
export interface TouchStick {
  kind: 'stick';
  /** what a screen reader calls it */
  name: string;
  bindings: Partial<Record<Direction, FieldBinding[]>>;
  /** the gate: 2 and 4 hold one direction at a time, 8 holds two in a corner */
  ways: 2 | 4 | 8;
  /** the stick sets a value in proportion to its lean, not a switch */
  analog: boolean;
  /** a directional pad, drawn and played as a cross that stays where it is */
  cross?: true;
}

/** A spinner, paddle or trackball, turned by dragging. */
export interface TouchDrag {
  kind: 'drag';
  name: string;
  /** a ball rolls both ways; a knob turns one */
  axes: 'x' | 'y' | 'xy';
}

/** One button: everything it presses, the cap's letter and the words under it. */
export interface TouchButton {
  bindings: FieldBinding[];
  cap: string;
  caption: string;
}

export interface TouchPanel {
  /** under the left thumb: a lever, something to drag, or buttons that lean left */
  left?: TouchStick | TouchDrag;
  /** a second lever, under the right thumb */
  right?: TouchStick;
  /** buttons that belong under the left thumb of a machine with no lever ("Rotate left") */
  leftButtons: TouchButton[];
  buttons: TouchButton[];
  /** a pad's L and R, at the top corners */
  shoulders: TouchButton[];
  /** coin, select and a console's own switches: small, and out of the thumbs' way */
  pills: TouchButton[];
  /** what starts a game, in the corner of its own */
  starts: TouchButton[];
  /** a controller's number pad */
  keypad: TouchButton[];
  /** the machine is a computer: its own keyboard can be shown */
  keyboard: boolean;
}

const LEVER = /^IPT_JOYSTICK(LEFT|RIGHT)?_(UP|DOWN|LEFT|RIGHT)$/;
const ANALOG_STICK = /^IPT_AD_STICK_[XY]_(UP|DOWN|LEFT|RIGHT)$/;
const WHEEL = /^IPT_PADDLE(?:_V)?_(UP|DOWN|LEFT|RIGHT)$/;
const RELATIVE = /^IPT_(DIAL|DIAL_V|TRACKBALL_X|TRACKBALL_Y|MOUSE_X|MOUSE_Y)_(UP|DOWN|LEFT|RIGHT)$/;

function gate(bindings: Partial<Record<Direction, FieldBinding[]>>): 2 | 4 | 8 {
  const all = DIRECTIONS.flatMap(direction => bindings[direction] ?? []);
  const across = Boolean(bindings.left || bindings.right);
  const along = Boolean(bindings.up || bindings.down);
  if (!across || !along) return 2;
  // PORT_nWAY as declared; none declared, and 16, are MAME's "no restriction".
  return all.some(binding => binding.ways === 4) ? 4 : 8;
}

function stick(
  name: string, found: readonly { direction: Direction; binding: FieldBinding }[], analog = false,
): TouchStick {
  const bindings: TouchStick['bindings'] = {};
  for (const { direction, binding } of found) (bindings[direction] ??= []).push(binding);
  return { kind: 'stick', name, bindings, ways: gate(bindings), analog };
}

function matching(
  bindings: readonly FieldBinding[], pattern: RegExp, group: number,
): { direction: Direction; binding: FieldBinding }[] {
  return bindings.flatMap(binding => {
    const match = pattern.exec(binding.type ?? '');
    return match ? [{ direction: match[group]!.toLowerCase() as Direction, binding }] : [];
  });
}

/**
 * Whether a console's directions are a pad's cross rather than a lever.
 *
 * MAME says which it plugged in by the port it reads: a control pad is a
 * JOYPAD, a digital joystick a JOY. A machine whose controller is built in has
 * no such port, but Start or Select among its controls is a pad's: a console
 * from the days of joysticks has those as switches on the console.
 */
function isPad(lever: readonly { binding: FieldBinding }[], all: readonly FieldBinding[], kind?: string): boolean {
  return kind === 'console' && (lever.some(({ binding }) => /(?:^|:)JOYPAD$/.test(binding.port))
    || all.some(binding => binding.type === 'IPT_START' || binding.type === 'IPT_SELECT'));
}

/** "Button A" and "A" are both the letter A on a cap. */
function capLetter(label: string): string | undefined {
  const short = label.trim().replace(/^(?:P|Player )1 /, '').replace(/^Button /, '');
  return /^[A-Z0-9]{1,2}$/.test(short) ? short : undefined;
}

/**
 * The words under a button: MAME's PORT_NAME, or nothing where the driver
 * gives none -- "fire" would be our invention on Donkey Kong's jump button. A name that
 * says where the switch is and then what it does ("Right Trigger / Machine
 * Guns") keeps what it does; a short pair ("Shoot / Block") is both.
 */
export function buttonCaption(binding: FieldBinding): string {
  if (/^IPT_/.test(binding.label) || capLetter(binding.label)) return '';
  const name = binding.label.trim().replace(/^(?:P|Player )1 /, '');
  const parts = name.split(' / ');
  return name.length > 16 && parts.length > 1 ? parts[parts.length - 1]! : name;
}

function numbered(type: string | undefined): number {
  return Number(/^IPT_BUTTON(\d+)$/.exec(type ?? '')?.[1] ?? 0);
}

/** One button per control: a control on two joystick interfaces is still one button. */
function group(bindings: readonly FieldBinding[]): FieldBinding[][] {
  const groups = new Map<string, FieldBinding[]>();
  for (const binding of bindings) {
    const key = `${binding.type}|${binding.label}`;
    const list = groups.get(key);
    if (list) list.push(binding); else groups.set(key, [binding]);
  }
  return [...groups.values()];
}

const PEDAL_CAPS: Record<string, string> = { IPT_PEDAL: 'GAS', IPT_PEDAL2: 'BRAKE', IPT_PEDAL3: 'CLUTCH' };

/**
 * The panel for a machine, from its bindings.
 *
 * Only player one's controls: a phone is one player, as the keyboard is. The
 * operator's switches stay in the menu with the rest of the cabinet's tools.
 */
export function planTouchPanel(all: readonly FieldBinding[], kind?: string): TouchPanel {
  const bindings = all.filter(binding => bindingPlayer(binding) === 1);
  const main = matching(bindings, /^IPT_JOYSTICK_(UP|DOWN|LEFT|RIGHT)$/, 1);
  const leftLever = matching(bindings, /^IPT_JOYSTICKLEFT_(UP|DOWN|LEFT|RIGHT)$/, 1);
  const rightLever = matching(bindings, /^IPT_JOYSTICKRIGHT_(UP|DOWN|LEFT|RIGHT)$/, 1);
  const analog = matching(bindings, ANALOG_STICK, 1);
  const paddles = matching(bindings, WHEEL, 1);
  // A wheel that springs back is a stick; a paddle that stays put is dragged.
  const wheel = paddles.filter(({ binding }) => binding.centerDelta !== 0);
  const turned = [
    ...matching(bindings, RELATIVE, 2),
    ...paddles.filter(({ binding }) => binding.centerDelta === 0),
  ];

  // What the machine was built around goes under the left thumb: MAME gives
  // Centipede a joystick as well as its trackball, and the ball is the game.
  let left: TouchPanel['left'];
  if (turned.length) {
    const across = turned.some(({ direction }) => direction === 'left' || direction === 'right');
    const along = turned.some(({ direction }) => direction === 'up' || direction === 'down');
    left = {
      kind: 'drag',
      name: across && along ? 'Trackball' : 'Spinner',
      axes: across && along ? 'xy' : along ? 'y' : 'x',
    };
  } else if (analog.length) left = stick('Stick', analog, true);
  else if (wheel.length) left = stick('Steering wheel', wheel, true);
  else if (main.length) {
    left = isPad(main, bindings, kind) ? { ...stick('Directional pad', main), cross: true } : stick('Joystick', main);
  }
  else if (leftLever.length) left = stick('Left joystick', leftLever);
  const right = rightLever.length ? stick('Right joystick', rightLever) : undefined;

  // A light gun's trigger is the tap that aims it, on the picture itself.
  const guns = new Set(bindings.filter(binding => binding.lightgun).map(binding => binding.card ?? binding.port.split(':')[0]));
  const actions = group(bindings
    .filter(binding => numbered(binding.type) && !guns.has(binding.card ?? binding.port.split(':')[0]))
    .sort((a, b) => numbered(a.type) - numbered(b.type)));
  const pads = actions.map((list, index): TouchButton => ({
    bindings: list,
    cap: capLetter(list[0]!.label) ?? String.fromCharCode(65 + index),
    caption: buttonCaption(list[0]!),
  }));
  const shoulders = pads.filter(button => button.cap === 'L' || button.cap === 'R');
  let buttons = pads.filter(button => !shoulders.includes(button));
  let leftButtons: TouchButton[] = [];
  if (!left) {
    const leaning = buttons.filter(button => / (?:left|right)$/i.test(button.caption));
    if (leaning.length === 2 && leaning.length < buttons.length) {
      leftButtons = leaning.sort((a, b) => Number(/right$/i.test(a.caption)) - Number(/right$/i.test(b.caption)));
      buttons = buttons.filter(button => !leaning.includes(button));
      // Two that turn the ship are arrows, and the letters start after them.
      leftButtons = leftButtons.map((button, index) => ({ ...button, cap: index ? '\u2192' : '\u2190' }));
      buttons = buttons.map((button, index) => ({
        ...button, cap: capLetter(button.bindings[0]!.label) ?? String.fromCharCode(65 + index),
      }));
    }
  }
  for (const list of group(bindings.filter(binding => /^IPT_PEDAL\d?$/.test(binding.type ?? '')))) {
    buttons.push({ bindings: list, cap: PEDAL_CAPS[list[0]!.type!] ?? 'PEDAL', caption: '' });
  }

  const pill = (type: string, word: string): TouchButton[] =>
    group(bindings.filter(binding => binding.type === type)).slice(0, 1).map(list => ({
      bindings: list,
      cap: /^IPT_/.test(list[0]!.label) ? word : buttonCaption(list[0]!) || word,
      caption: '',
    }));
  const pills = [
    ...pill('IPT_COIN1', 'Coin'), ...pill('IPT_SELECT', 'Select'),
    // The 2600's Select and Reset and the Master System's Pause are switches on
    // the console, which MAME can only call IPT_OTHER. On an arcade board the
    // same type is a debugging aid.
    ...(kind === 'console'
      ? group(bindings.filter(binding => binding.type === 'IPT_OTHER'))
        .map(list => ({ bindings: list, cap: list[0]!.label, caption: '' }))
      : []),
  ];
  const starts = [...pill('IPT_START1', 'Start'), ...pill('IPT_START', 'Start')];
  const keypad = group(bindings.filter(binding => binding.type === 'IPT_KEYPAD'))
    .map(list => ({ bindings: list, cap: list[0]!.label.trim().split(/\s+/)[0]!, caption: '' }));

  return {
    left, right, leftButtons, buttons, shoulders, pills, starts, keypad,
    keyboard: bindings.some(binding => binding.type === 'IPT_KEYBOARD'),
  };
}

// --- the stick's gate --------------------------------------------------------

/** A thumb this far out of the travel, 0 to 1, has not left the middle. */
export const DEADZONE = 0.28;
/** How far past a sector's edge the thumb goes before the stick changes its mind, in degrees. */
const HYSTERESIS = 7;

/** Screen angle of each direction, clockwise from right (y grows downwards). */
const ANGLE: Record<Direction, number> = { right: 0, down: 90, left: 180, up: 270 };

function apart(a: number, b: number): number {
  const difference = Math.abs(a - b) % 360;
  return difference > 180 ? 360 - difference : difference;
}

/**
 * Which directions a lean asserts, `x` and `y` in -1..1 of the travel.
 *
 * A 4-way lever is given four 90-degree sectors and never more than one
 * direction, so a corner is a clean turn and MAME's own tie-break for two
 * switches at once is never needed. An 8-way lever holds two across the
 * middle 45 degrees of a corner. The direction already held keeps its sector
 * a little longer, so a thumb resting on an edge does not chatter.
 */
export function leanDirections(
  x: number, y: number, ways: 2 | 4 | 8, available: readonly Direction[],
  held: ReadonlySet<Direction> = new Set(),
): Direction[] {
  if (ways === 2) {
    const [value, less, more] = available.includes('left') || available.includes('right')
      ? [x, 'left', 'right'] as const : [y, 'up', 'down'] as const;
    const direction = value < 0 ? less : more;
    return Math.abs(value) > DEADZONE && available.includes(direction) ? [direction] : [];
  }
  if (Math.hypot(x, y) <= DEADZONE) return [];
  const angle = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  const half = ways === 4 ? 45 : 67.5;
  const active = available.filter(direction => {
    return apart(angle, ANGLE[direction]) <= half + (held.has(direction) ? HYSTERESIS : 0);
  });
  if (ways === 8 || active.length < 2) return active;
  return [active.find(direction => held.has(direction)) ?? active[0]!];
}

// --- where the buttons go ----------------------------------------------------

export interface Spot { x: number; y: number }

/**
 * Button centres for a cluster, in button diameters, and the box they fill.
 *
 * Buttons read left to right in the order the machine numbers them, rising
 * towards the right as a thumb swings: two on a diagonal, three in an arc.
 * Four make a pad's diamond (left, bottom, right, top), which is the order
 * the SNES numbers its own. Five and six are a fighting panel's two rows.
 * `narrow` folds three into a triangle, for the strip beside a picture.
 */
export function clusterSpots(count: number, wide = false, narrow = false): { spots: Spot[]; width: number; height: number } {
  const step = 1.16;
  let raw: Spot[];
  if (wide) raw = Array.from({ length: count }, (_, index) => ({ x: index * 1.5, y: 0 }));
  else if (count === 2) raw = [{ x: 0, y: 0.72 }, { x: 1.08, y: 0 }];
  else if (count === 3 && narrow) raw = [{ x: 0, y: 1.62 }, { x: 1.22, y: 1.3 }, { x: 0.98, y: 0 }];
  else if (count === 3) raw = [{ x: 0, y: 0.92 }, { x: 1.02, y: 0.3 }, { x: 2.16, y: 0 }];
  else if (count === 4) raw = [{ x: 0, y: 0.92 }, { x: 0.92, y: 1.84 }, { x: 1.84, y: 0.92 }, { x: 0.92, y: 0 }];
  else {
    const columns = count <= 6 ? 3 : 4;
    raw = Array.from({ length: count }, (_, index) => {
      const column = index % columns;
      return { x: column * step, y: Math.floor(index / columns) * (step + 0.24) + (columns - 1 - column) * 0.16 };
    });
  }
  const rise = Math.min(...raw.map(spot => spot.y));
  raw = raw.map(spot => ({ x: spot.x, y: spot.y - rise }));
  const width = Math.max(0, ...raw.map(spot => spot.x)) + 1;
  const height = Math.max(0, ...raw.map(spot => spot.y)) + 1;
  return { spots: raw.map(spot => ({ x: spot.x + 0.5, y: spot.y + 0.5 })), width, height };
}

export interface PlacedButton { x: number; y: number; radius: number }

const CENTRED: Spot = { x: 0, y: 0 };

/** As much of a move off centre as the room round a control allows, short of its zone's edge. */
export function shifted(room: number, want: number): number {
  return Math.sign(want) * Math.min(Math.abs(want), Math.max(0, room / 2 - 6));
}

/** Room under each button for its words. */
const CAPTION = 15;

/** Fit a cluster into a box: as large as it goes, and never larger than a thumb wants. */
export function placeCluster(count: number, box: Box, captions: boolean, wide = false, shift: Spot = CENTRED): PlacedButton[] {
  if (!count) return [];
  const { spots, width, height } = clusterSpots(count, wide, box.width < 180);
  const largest = count === 1 ? 92 : count <= 4 ? 72 : 62;
  const words = captions ? CAPTION : 0;
  const size = Math.max(34, Math.min(largest, (box.width - (box.width < 200 ? 12 : 24)) / width, (box.height - 8 - words) / height));
  const left = box.x + (box.width - width * size) / 2 + shifted(box.width - width * size, shift.x);
  const top = box.y + (box.height - words - height * size) / 2 + shifted(box.height - words - height * size, shift.y);
  return spots.map(spot => ({ x: left + spot.x * size, y: top + spot.y * size, radius: size / 2 }));
}

/**
 * Which buttons a thumb at a point is on.
 *
 * A thumb is wider than the gap between two buttons, so one resting across
 * both presses both, which is how a running jump is played. A touch that
 * misses every cap by a little still counts for the nearest.
 */
export function buttonsUnder(x: number, y: number, buttons: readonly PlacedButton[]): number[] {
  const near = buttons
    .map((button, index) => ({ index, reach: Math.hypot(x - button.x, y - button.y) / button.radius }))
    .sort((a, b) => a.reach - b.reach);
  const on = near.filter(entry => entry.reach <= 1.35).slice(0, 2);
  if (on.length) return on.map(entry => entry.index);
  return near[0] && near[0].reach <= 1.75 ? [near[0].index] : [];
}

// --- the page ----------------------------------------------------------------

export interface Box { x: number; y: number; width: number; height: number }

/** How large each control is drawn in its zone, shared by the panel and the home page's picture of it. */
export const stickSize = (box: Box): number => Math.max(84, Math.min(148, box.width - 22, box.height - 18));
export const crossSize = (box: Box): number => Math.max(96, Math.min(172, box.width - 18, box.height - 14));
export const ballSize = (box: Box): number => Math.max(84, Math.min(150, box.width - 34, box.height - 30));

export interface TouchGeometry {
  width: number;
  height: number;
  /** what the notch, the rounded corners and the home bar take */
  safe: { top: number; right: number; bottom: number; left: number };
  /** the picture's width over its height */
  shape: number;
}

export interface TouchLayout {
  portrait: boolean;
  screen: Box;
  /** the metal the controls sit on: one panel under the picture, or one each side */
  slabs: Box[];
  /** where the pills go: menu and coin, then start */
  bars: [Box, Box];
  left: Box;
  right: Box;
  /** between two sticks, for a twin-stick machine's button */
  middle?: Box;
  /** how far off the middle of its zone each side's control is drawn, where there is room */
  leftShift: Spot;
  rightShift: Spot;
}

const BAR = 46;
/**
 * Under an upright picture the two thumbs share one panel, and a lever pushed
 * to the right points its thumb at the buttons. So the lever sits low and out
 * to the left, the buttons high and out to the right, and it passes below them.
 */
const LEVER_SHIFT: Spot = { x: -18, y: 46 };
const BUTTONS_SHIFT: Spot = { x: 12, y: -38 };
/** The least a panel under the picture can be and still fit two thumbs. */
const PANEL_MIN = 200;
/** Past this a panel is only further to reach. */
const PANEL_MAX = 372;

/**
 * Where everything goes on a screen of this size.
 *
 * Upright, the picture has the top at the width of the phone and the panel is
 * underneath it, never over it; a tall monitor gives up a little height so the
 * panel has room for a thumb each side. On its side, the picture has the
 * middle at full height and the panel is split either side of it.
 */
export function layoutTouch(panel: TouchPanel, geometry: TouchGeometry): TouchLayout {
  const { width, height, safe, shape } = geometry;
  const twin = Boolean(panel.right);
  const handed = twin || panel.buttons.length > 0 || panel.shoulders.length > 0;
  if (height > width) {
    const room = height - safe.top - safe.bottom;
    const least = Math.min(PANEL_MIN, room * 0.5);
    const box = fitScreenBox(shape, width, room - least);
    const tall = Math.min(PANEL_MAX, room - box.height);
    const top = height - safe.bottom - tall;
    const screen = {
      x: (width - box.width) / 2, y: safe.top + (room - tall - box.height) / 2,
      width: box.width, height: box.height,
    };
    const zone = { y: top + BAR, height: tall - BAR };
    const slabs = [{ x: 0, y: top, width, height: tall + safe.bottom }];
    const bars: [Box, Box] = [
      { x: 10, y: top, width: width / 2 - 12, height: BAR },
      { x: width / 2 + 2, y: top, width: width / 2 - 12, height: BAR },
    ];
    // A machine that is all lever gives it the whole panel, for either thumb;
    // one that is all buttons spreads them across it.
    if (!handed || (!panel.left && !panel.leftButtons.length)) {
      const all = { x: 0, width, ...zone };
      return { portrait: true, screen, slabs, bars, left: all, right: all, leftShift: CENTRED, rightShift: CENTRED };
    }
    const middle = twin && panel.buttons.length
      ? { x: width / 2 - 42, width: 84, ...zone } : undefined;
    // A fighting panel's six buttons need more of the width than the lever.
    const split = twin ? 0.5 : panel.buttons.length > 4 ? 0.42 : panel.buttons.length > 2 ? 0.46 : 0.5;
    const edge = middle ? middle.x : width * split;
    const apart = !twin && panel.left && panel.buttons.length > 0;
    return {
      portrait: true, screen, slabs, bars, middle,
      leftShift: apart ? LEVER_SHIFT : CENTRED, rightShift: apart ? BUTTONS_SHIFT : CENTRED,
      left: { x: 0, width: edge, ...zone },
      right: { x: middle ? middle.x + middle.width : edge, width: middle ? edge : width - edge, ...zone },
    };
  }
  const inset = Math.max(safe.left, safe.right);
  // Every pixel here is one the picture loses twice, so a side is as slim as
  // the widest thing in it: a stick or two buttons, a diamond, a fighting panel.
  const many = Math.max(panel.buttons.length, panel.leftButtons.length);
  const least = many > 4 ? 160 : many > 2 ? 140 : 122;
  const box = fitScreenBox(shape, Math.max(120, width - 2 * (inset + least)), height);
  const screen = { x: (width - box.width) / 2, y: (height - box.height) / 2, width: box.width, height: box.height };
  const side = screen.x;
  const slabs = [
    { x: 0, y: 0, width: side, height },
    { x: width - side, y: 0, width: side, height },
  ];
  const inner = side - inset;
  const zone = { y: BAR + 4, height: height - BAR - 4 - Math.max(safe.bottom, 8) };
  const leftX = inset, rightX = width - side;
  return {
    portrait: false, screen, slabs, leftShift: CENTRED, rightShift: CENTRED,
    bars: [
      { x: leftX + 6, y: 4, width: inner - 12, height: BAR },
      { x: rightX + 6, y: 4, width: inner - 12, height: BAR },
    ],
    left: { x: leftX, width: inner, ...zone },
    right: { x: rightX, width: inner, ...zone },
  };
}
