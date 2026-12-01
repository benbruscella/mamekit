import assert from 'node:assert/strict';
import { KeyboardInput, portHandlers, type FieldBinding } from './input.ts';

/**
 * A machine only ever sees input at a frame boundary (see KeyboardInput
 * .advance), so settle what is queued before reading a port back.
 */
function settle<T extends { latch(): void }>(model: T): T {
  model.latch();
  return model;
}


function keyEvent(type: 'keydown' | 'keyup', code: string, repeat = false): Event {
  const event = new Event(type, { cancelable: true });
  Object.defineProperties(event, {
    code: { value: code },
    repeat: { value: repeat },
  });
  return event;
}

const input = new KeyboardInput([
  { port: 'IN0', mask: 0x01, keys: ['Space'], label: 'P1_BUTTON1' },
  { port: 'IN0', mask: 0x02, keys: ['ArrowLeft'], label: 'P1_LEFT' },
  { port: 'IN0', mask: 0x04, keys: ['ArrowRight'], label: 'P1_RIGHT' },
  { port: 'IN1', mask: 0x01, keys: ['Digit1'], label: 'START1', activeLow: false },
  { port: 'IN1', mask: 0x02, keys: ['Digit9'], label: 'SERVICE1', activeLow: false, toggle: true },
  { port: 'PEDAL', mask: 0xff, keys: ['ArrowUp'], label: 'PEDAL', activeLow: false,
    activeValue: 0x90 },
  { port: 'DIAL', mask: 0xff, keys: ['KeyA'], label: 'DIAL_LEFT', activeLow: false,
    relativeDelta: -4 },
  { port: 'DIAL', mask: 0xff, keys: ['KeyD'], label: 'DIAL_RIGHT', activeLow: false,
    relativeDelta: 4 },
], [], [
  { tag: 'IN0', init: 0xff },
  { tag: 'IN1', init: 0x00 },
  { tag: 'PEDAL', init: 0x00 },
  { tag: 'DIAL', init: 0x00 },
]);
const target = new EventTarget();
input.attach(target);

const down = keyEvent('keydown', 'Space');
target.dispatchEvent(down);
assert.equal(down.defaultPrevented, true);
assert.equal(settle(input).read('IN0'), 0xfe);
target.dispatchEvent(keyEvent('keyup', 'Space'));
assert.equal(settle(input).read('IN0'), 0xff);

target.dispatchEvent(keyEvent('keydown', 'Digit1'));
assert.equal(settle(input).read('IN1'), 0x01);
target.dispatchEvent(keyEvent('keyup', 'Digit1'));
assert.equal(settle(input).read('IN1'), 0x00);

target.dispatchEvent(keyEvent('keydown', 'Digit9'));
target.dispatchEvent(keyEvent('keyup', 'Digit9'));
assert.equal(settle(input).read('IN1'), 0x02, 'a maintained switch must survive keyup');
target.dispatchEvent(new Event('blur'));
assert.equal(settle(input).read('IN1'), 0x02, 'a maintained switch must survive focus loss');
target.dispatchEvent(keyEvent('keydown', 'Digit9'));
assert.equal(settle(input).read('IN1'), 0x00, 'the next keydown must release a maintained switch');

target.dispatchEvent(keyEvent('keydown', 'ArrowLeft'));
target.dispatchEvent(keyEvent('keydown', 'ArrowRight'));
assert.equal(settle(input).read('IN0') & 0x06, 0x02, 'newest opposite direction must win');
target.dispatchEvent(keyEvent('keyup', 'ArrowRight'));
assert.equal(settle(input).read('IN0') & 0x06, 0x04, 'releasing newest direction must restore held opposite');
target.dispatchEvent(new Event('blur'));
assert.equal(settle(input).read('IN0'), 0xff);

target.dispatchEvent(keyEvent('keydown', 'ArrowUp'));
assert.equal(settle(input).read('PEDAL'), 0x90, 'absolute pedal must use its source maximum');
target.dispatchEvent(keyEvent('keyup', 'ArrowUp'));
assert.equal(settle(input).read('PEDAL'), 0x00, 'absolute pedal must return to its source rest value');

target.dispatchEvent(keyEvent('keydown', 'KeyA'));
assert.equal(settle(input).read('DIAL'), 0xfc, 'relative dial must wrap its hardware counter');
input.advance();
assert.equal(settle(input).read('DIAL'), 0xf8, 'held relative dial must advance every emulated frame');
target.dispatchEvent(keyEvent('keydown', 'KeyD', true));
assert.equal(settle(input).read('DIAL'), 0xf8, 'browser key repeat must not double-advance a relative dial');
target.dispatchEvent(keyEvent('keyup', 'KeyA'));
input.advance();
assert.equal(settle(input).read('DIAL'), 0xf8, 'released relative dial must retain its hardware counter');

input.setDip('IN0', 0x80, 0);
assert.equal(settle(input).read('IN0'), 0x7f);
assert.equal(settle(input).read('missing'), 0xff);
assert.equal(input.dump(), 'IN0=7f IN1=00 PEDAL=00 DIAL=f8');

const handlers = portHandlers([
  { start: 0, end: 0, kind: 'handler', read: 'port.IN0' },
  { start: 1, end: 1, kind: 'handler', read: 'device.status' },
], input);
assert.equal(handlers['port.IN0']?.(0, 0), 0x7f);
assert.equal(handlers['device.status'], undefined);

console.log('input.spec: polarity, SOCD, release, DIP and generated port handlers passed');

// --- source-neutral edges ----------------------------------------------------
//
// A gamepad reaches the same fields through press(); it must see the same
// polarity, SOCD and release behaviour the keyboard gets, and learn about a
// releaseAll so it can re-press what is still physically held.
{
  const bindings = [
    { port: 'IN0', mask: 0x01, keys: ['Space'], label: 'IPT_BUTTON1', type: 'IPT_BUTTON1' },
    { port: 'IN0', mask: 0x02, keys: ['ArrowLeft'], label: 'IPT_JOYSTICK_LEFT', type: 'IPT_JOYSTICK_LEFT' },
    { port: 'IN0', mask: 0x04, keys: ['ArrowRight'], label: 'IPT_JOYSTICK_RIGHT', type: 'IPT_JOYSTICK_RIGHT' },
    // player two's stick on the same port under the same labels
    { port: 'IN0', mask: 0x20, keys: [], label: 'IPT_JOYSTICK_LEFT', type: 'IPT_JOYSTICK_LEFT', player: 2 },
    { port: 'IN0', mask: 0x40, keys: [], label: 'IPT_JOYSTICK_RIGHT', type: 'IPT_JOYSTICK_RIGHT', player: 2 },
    { port: 'IN1', mask: 0x02, keys: ['Digit9'], label: 'SERVICE1', activeLow: false, toggle: true },
  ];
  const pads = new KeyboardInput(bindings, [], [{ tag: 'IN0', init: 0xff }, { tag: 'IN1', init: 0x00 }]);
  const padTarget = new EventTarget();
  pads.attach(padTarget);
  let released = 0;
  pads.onReleaseAll(() => released++);

  pads.press(bindings[0]!, true);
  assert.equal(settle(pads).read('IN0'), 0xfe, 'a pressed edge from another source drives the field');
  pads.press(bindings[0]!, false);
  assert.equal(settle(pads).read('IN0'), 0xff);

  padTarget.dispatchEvent(keyEvent('keydown', 'ArrowLeft'));
  pads.press(bindings[2]!, true);
  assert.equal(settle(pads).read('IN0') & 0x06, 0x02, 'a pad direction over a held key resolves SOCD the same way');
  pads.press(bindings[2]!, false);
  assert.equal(settle(pads).read('IN0') & 0x06, 0x04, 'and hands back to the still-held key');
  padTarget.dispatchEvent(keyEvent('keyup', 'ArrowLeft'));

  pads.press(bindings[3]!, true);
  pads.press(bindings[1]!, true);
  assert.equal(settle(pads).read('IN0'), 0xff & ~0x20 & ~0x02, 'the two players\' lefts are not each other\'s opposite');
  pads.press(bindings[4]!, true);
  assert.equal(settle(pads).read('IN0'), 0xff & ~0x40 & ~0x02, 'player two\'s right displaces player two\'s left only');

  pads.press(bindings[5]!, true);
  pads.press(bindings[5]!, false);
  assert.equal(settle(pads).read('IN1'), 0x02, 'a maintained switch toggles on the press edge only');

  padTarget.dispatchEvent(new Event('blur'));
  assert.equal(released, 1, 'release listeners hear a blur');
  assert.equal(settle(pads).read('IN0'), 0xff);
  assert.equal(settle(pads).read('IN1'), 0x02);
}

// A maintained switch shows its flip a frame after the press, as MAME's does:
// ioport_manager::frame_update folds every PORT_TOGGLE into its port before
// it updates the fields, so the press is seen by one frame update and the new
// position by the next. A probe's latch() shows it at once.
{
  const toggle = { port: 'IN2', mask: 0x01, keys: ['F1'], label: 'Auto Up / Manual Down', activeLow: false, toggle: true };
  const switches = new KeyboardInput([toggle], [], [{ tag: 'IN2', init: 0x00 }]);
  switches.press(toggle, true);
  switches.advance();
  assert.equal(switches.read('IN2'), 0x00, 'the frame the press lands on still reads the old position');
  switches.press(toggle, false);
  switches.advance();
  assert.equal(switches.read('IN2'), 0x01, 'the next frame reads the new one');
  switches.advance();
  assert.equal(switches.read('IN2'), 0x01, 'and it stays there');
  switches.press(toggle, true);
  switches.releaseAll();
  switches.advance();
  assert.equal(switches.read('IN2'), 0x01, 'a release in the same frame keeps the switch where it shows');
  switches.advance();
  assert.equal(switches.read('IN2'), 0x00, 'until the flip reaches it');
  switches.press(toggle, true);
  switches.latch();
  assert.equal(switches.read('IN2'), 0x01, 'latch() shows a flip at once');
}

// reset(): back to a known place, which is what a shared machine needs.
{
  // Fire rests high and is active-low; the service switch rests low, is
  // active-high, and stays where it is put.
  const fresh = new KeyboardInput([
    { port: 'IN0', mask: 0x01, keys: ['Space'], label: 'FIRE' },
    { port: 'IN0', mask: 0x02, keys: ['Digit9'], label: 'SERVICE', activeLow: false, toggle: true },
  ], [], [{ tag: 'IN0', init: 0xfd }]);
  const t = new EventTarget();
  fresh.attach(t);
  t.dispatchEvent(keyEvent('keydown', 'Digit9'));  // a maintained switch, flipped
  t.dispatchEvent(keyEvent('keydown', 'Space'));   // and a button, held
  assert.equal(settle(fresh).read('IN0'), 0xfe, 'the switch is on and the button is down');
  fresh.releaseAll();
  assert.equal(settle(fresh).read('IN0'), 0xff, 'a lost keyup drops the button and leaves the switch');
  t.dispatchEvent(keyEvent('keydown', 'Space'));
  fresh.reset();
  assert.equal(fresh.read('IN0'), 0xfd, 'reset clears the switch, the hold and the queue at once');
  fresh.latch();
  assert.equal(fresh.read('IN0'), 0xfd, 'and nothing was left queued to land afterwards');
}

console.log('input.spec: press() edges and release listeners passed');

// Two keys on one field: the field stays pressed until both are up.
{
  const shared = new KeyboardInput([
    { port: 'IN0', mask: 0x01, keys: ['Space', 'KeyX'], label: 'IPT_BUTTON1', type: 'IPT_BUTTON1' },
  ], [], [{ tag: 'IN0', init: 0xff }]);
  const t = new EventTarget();
  shared.attach(t);
  t.dispatchEvent(keyEvent('keydown', 'Space'));
  t.dispatchEvent(keyEvent('keydown', 'KeyX'));
  t.dispatchEvent(keyEvent('keyup', 'Space'));
  assert.equal(settle(shared).read('IN0'), 0xfe, 'X still holds fire after Space is released');
  t.dispatchEvent(keyEvent('keyup', 'KeyX'));
  assert.equal(settle(shared).read('IN0'), 0xff);
}

// Frame interpolation: with the board reporting its progress through the
// frame, a relative port hands out the frame's travel gradually (MAME's
// frame_interpolate), so a counter read four times a frame sees a quarter
// of the distance each time; without a fraction it is the plain end value.
{
  const dial: FieldBinding[] = [
    { port: 'TB', mask: 0xf0, keys: ['ArrowLeft'], label: 'IPT_TRACKBALL_X_LEFT', type: 'IPT_TRACKBALL_X_LEFT', activeLow: false, relativeDelta: -1 },
    { port: 'TB', mask: 0xf0, keys: ['ArrowRight'], label: 'IPT_TRACKBALL_X_RIGHT', type: 'IPT_TRACKBALL_X_RIGHT', activeLow: false, relativeDelta: 1 },
    { port: 'TB', mask: 0x01, keys: ['KeyX'], label: 'IPT_BUTTON1', type: 'IPT_BUTTON1' },
  ];
  const tb = new KeyboardInput(dial, [], [{ tag: 'TB', init: 0x01 }]);
  let fraction = 1;
  tb.frameFraction = () => fraction;
  tb.advance();
  tb.nudge(dial[1]!, 12); // 12 units this frame, in the high nibble
  fraction = 0;
  assert.equal(settle(tb).read('TB'), 0x01, 'at the top of the frame the counter has not moved');
  fraction = 0.25;
  assert.equal(settle(tb).read('TB'), 0x31, 'a quarter in, a quarter of the travel');
  fraction = 0.5;
  assert.equal(settle(tb).read('TB'), 0x61);
  fraction = 1;
  assert.equal(settle(tb).read('TB'), 0xc1, 'between frames the full travel is there');
  // The next frame starts from where the last one ended, and a counter that
  // wraps interpolates the short way round.
  tb.advance();
  tb.nudge(dial[1]!, 8); // 12 + 8 = 20 -> wraps to 4
  fraction = 0.5;
  assert.equal(settle(tb).read('TB'), 0x01, '12 + 4 = 16 wraps to 0 halfway');
  // 12 forward on a 4-bit counter looks like 4 back; the frame's own signed
  // travel, not the wrapped bytes, decides the direction.
  tb.advance();
  tb.nudge(dial[1]!, 12);
  fraction = 0.25;
  assert.equal(settle(tb).read('TB'), 0x71, 'a quarter of +12 from 4 is 7, never 3');
  tb.advance();
  tb.nudge(dial[1]!, -12); // back to 4
  fraction = 1;
  assert.equal(settle(tb).read('TB'), 0x41);
  tb.advance();
  tb.nudge(dial[1]!, -6);
  fraction = 0.5;
  assert.equal(settle(tb).read('TB'), 0x11, 'backwards travel interpolates backwards');
  // The button bit in the same port is untouched by the blend.
  fraction = 0.5;
  assert.equal(settle(tb).read('TB') & 0x01, 0x01);
  tb.frameFraction = null;
  assert.equal(settle(tb).read('TB'), 0xe1, 'no fraction, no interpolation');
}
console.log('input.spec: frame interpolation of relative controls passed');

// --- the gate the lever moves inside -----------------------------------------
//
// MAME reads PORT_nWAY once a frame and decides there whether a direction
// switch reaches the port at all (digital_joystick::frame_update). A square
// 4-way gate cannot hold a diagonal, and the machines that declare one were
// built knowing it: Donkey Kong's ladders and Pac-Man's maze read left+up as
// horizontal, so a stick with a square restrictor walked past the ladder.
{
  const stick = (ways: number | undefined, player = 1): FieldBinding[] => [
    { port: 'IN0', mask: 0x01, keys: [], label: 'Up', type: 'IPT_JOYSTICK_UP', ways, player },
    { port: 'IN0', mask: 0x02, keys: [], label: 'Down', type: 'IPT_JOYSTICK_DOWN', ways, player },
    { port: 'IN0', mask: 0x04, keys: [], label: 'Left', type: 'IPT_JOYSTICK_LEFT', ways, player },
    { port: 'IN0', mask: 0x08, keys: [], label: 'Right', type: 'IPT_JOYSTICK_RIGHT', ways, player },
  ];
  const UP = 0x01, DOWN = 0x02, LEFT = 0x04, RIGHT = 0x08;
  /** Which directions the port is asserting, on an active-low panel. */
  const asserted = (model: KeyboardInput): number => ~model.read('IN0') & 0x0f;

  const four = stick(4);
  const gate = new KeyboardInput(four, [], [{ tag: 'IN0', init: 0xff }]);
  gate.press(four[2]!, true, 'lever');
  gate.advance();
  assert.equal(asserted(gate), LEFT, 'a lever pushed left reads left');
  // The restrictor is square, so travelling from left to up crosses up-left.
  gate.press(four[0]!, true, 'lever');
  gate.advance();
  assert.equal(asserted(gate), UP,
    'a 4-way lever moving from left to up must land on up, not stay horizontal');
  gate.press(four[2]!, false, 'lever');
  gate.advance();
  assert.equal(asserted(gate), UP, 'and stays up once the corner is left behind');
  // Held still, the gate holds its answer rather than re-deciding each frame.
  gate.advance();
  assert.equal(asserted(gate), UP);
  gate.press(four[0]!, false, 'lever');
  gate.advance();
  assert.equal(asserted(gate), 0, 'and the lever centres');

  // Rest straight to a diagonal names no direction that changed on its own.
  // MAME's documented fallback is the horizontal axis, and it stands when the
  // two switches closed on the same frame in the order the table lists them.
  gate.press(four[0]!, true, 'lever');
  gate.press(four[3]!, true, 'lever');
  gate.advance();
  assert.equal(asserted(gate), RIGHT, 'a diagonal from rest falls to the horizontal axis');
  gate.press(four[0]!, false, 'lever');
  gate.press(four[3]!, false, 'lever');
  gate.advance();

  // A source that knew which way the lever was leaning says so by posting
  // that direction last. Always answering "horizontal" meant shoving a 4-way
  // stick up-left from centre gave left and held it, so the player could not
  // climb -- which is the whole complaint the gate was meant to fix.
  gate.press(four[3]!, true, 'lever');  // right, the weaker axis
  gate.press(four[0]!, true, 'lever');  // up, the one it is leaning on
  gate.advance();
  assert.equal(asserted(gate), UP, 'a corner leaning vertical reads the vertical axis');
  gate.advance();
  assert.equal(asserted(gate), UP, 'and holds it while the lever stays there');
  gate.press(four[0]!, false, 'lever');
  gate.press(four[3]!, false, 'lever');
  gate.advance();

  // A switch that closed on a later frame still outranks any ordering inside
  // one frame: that is a real direction change and MAME's own rule owns it.
  gate.press(four[0]!, true, 'lever');
  gate.advance();
  gate.press(four[2]!, true, 'lever');
  gate.advance();
  assert.equal(asserted(gate), LEFT, 'a later frame beats an ordering within one');
  gate.press(four[0]!, false, 'lever');
  gate.press(four[2]!, false, 'lever');
  gate.advance();

  // The same lever declared 8-way keeps its diagonal: that machine was built
  // for a round gate and reads both switches.
  const eight = stick(8);
  const open = new KeyboardInput(eight, [], [{ tag: 'IN0', init: 0xff }]);
  open.press(eight[2]!, true, 'lever');
  open.advance();
  open.press(eight[0]!, true, 'lever');
  open.advance();
  assert.equal(asserted(open), UP | LEFT, 'an 8-way lever keeps up-left');

  // A lever MAME declared nothing for is an 8-way as far as its own
  // restriction is concerned.
  const plain = stick(undefined);
  const unmarked = new KeyboardInput(plain, [], [{ tag: 'IN0', init: 0xff }]);
  unmarked.press(plain[2]!, true, 'lever');
  unmarked.press(plain[0]!, true, 'lever');
  unmarked.advance();
  assert.equal(asserted(unmarked), UP | LEFT, 'an unmarked lever is not gated');

  // Opposites never reach the port together on any gate, because no real
  // lever can assert them: the newest press wins and releasing it hands the
  // lever back to the one still held.
  open.press(eight[0]!, false, 'lever');
  open.press(eight[3]!, true, 'lever');
  open.advance();
  assert.equal(asserted(open), RIGHT, 'the newest of two opposites wins');
  open.press(eight[3]!, false, 'lever');
  open.advance();
  assert.equal(asserted(open), LEFT, 'and releasing it hands the lever back');

  // Two levers on one panel are gated apart, as MAME numbers them apart.
  const pair = [...stick(4, 1), ...stick(4, 2).map((b, i) => ({ ...b, mask: 0x10 << i }))];
  const panel = new KeyboardInput(pair, [], [{ tag: 'IN0', init: 0xff }]);
  panel.press(pair[2]!, true, 'p1');
  panel.advance();
  panel.press(pair[4]!, true, 'p2'); // player two's up
  panel.advance();
  assert.equal(~panel.read('IN0') & 0xff, LEFT | 0x10,
    "player two's lever must not move player one's");
}
console.log('input.spec: MAME 4-way, 8-way and opposite gating passed');

// --- a tap between two frames ------------------------------------------------
//
// Sources post what they saw and `advance()` settles it, so a press and a
// release that both land between two frames used to cancel and never reach
// the machine at all. That window is one frame while the page keeps up and
// the whole of a stall when it does not.
{
  const tap: FieldBinding[] = [
    { port: 'IN0', mask: 0x01, keys: ['Space'], label: 'Fire', type: 'IPT_BUTTON1' },
    { port: 'IN0', mask: 0x04, keys: [], label: 'Left', type: 'IPT_JOYSTICK_LEFT', ways: 4 },
  ];
  const quick = new KeyboardInput(tap, [], [{ tag: 'IN0', init: 0xff }]);
  quick.press(tap[0]!, true, 'pad');
  quick.press(tap[0]!, false, 'pad');
  quick.advance();
  assert.equal(quick.read('IN0') & 0x01, 0x00, 'a press and release inside one frame still fires');
  quick.advance();
  assert.equal(quick.read('IN0') & 0x01, 0x01, 'and is released on the next frame');

  // A tapped direction is gated like a held one rather than skipping the rule.
  quick.press(tap[1]!, true, 'pad');
  quick.press(tap[1]!, false, 'pad');
  quick.advance();
  assert.equal(quick.read('IN0') & 0x04, 0x00, 'a tapped direction reaches the lever');
  quick.advance();
  assert.equal(quick.read('IN0') & 0x04, 0x04);

  // Losing focus is not a tap: it means nothing is held, and a control
  // re-asserted there is a control stuck on.
  quick.press(tap[0]!, true, 'pad');
  quick.releaseAll();
  quick.advance();
  assert.equal(quick.read('IN0'), 0xff, 'a press the same batch released wholesale stays released');
}
console.log('input.spec: a tap between two frames reaches the machine');
// --- a lever that bounces must not change the gate's mind -------------------
//
// A microswitch dropping out for an instant and coming straight back is not
// the player moving the lever, but "favour the direction that changed" reads
// it as exactly that: a corner held steady flips to the other axis. The gate
// only re-decides when the set of closed switches differs from last frame's,
// so a release and a press inside one frame cancel and the answer stands.
{
  const stick: FieldBinding[] = [
    { port: 'IN0', mask: 0x01, keys: [], label: 'Up', type: 'IPT_JOYSTICK_UP', ways: 4 },
    { port: 'IN0', mask: 0x02, keys: [], label: 'Down', type: 'IPT_JOYSTICK_DOWN', ways: 4 },
    { port: 'IN0', mask: 0x04, keys: [], label: 'Left', type: 'IPT_JOYSTICK_LEFT', ways: 4 },
    { port: 'IN0', mask: 0x08, keys: [], label: 'Right', type: 'IPT_JOYSTICK_RIGHT', ways: 4 },
  ];
  const lever = new KeyboardInput(stick, [], [{ tag: 'IN0', init: 0xff }]);
  const facing = (): string[] => stick.filter(b => (~lever.read('IN0') & b.mask) !== 0).map(b => b.label);

  lever.press(stick[1]!, true, 'lever');   // down
  lever.advance();
  lever.press(stick[3]!, true, 'lever');   // and into the down-right corner
  lever.advance();
  assert.deepEqual(facing(), ['Right'], 'the direction that changed wins');
  lever.advance();
  assert.deepEqual(facing(), ['Right'], 'and the corner holds');

  // the right switch bounces: out and back inside one frame
  lever.press(stick[3]!, false, 'lever');
  lever.press(stick[3]!, true, 'lever');
  lever.advance();
  assert.deepEqual(facing(), ['Right'], 'a bounce on the held switch changes nothing');
  // and on the one the gate is suppressing
  lever.press(stick[1]!, false, 'lever');
  lever.press(stick[1]!, true, 'lever');
  lever.advance();
  assert.deepEqual(facing(), ['Right'], 'a bounce on the suppressed switch changes nothing either');

  // a real release, on its own frame, is still a real change
  lever.press(stick[3]!, false, 'lever');
  lever.advance();
  assert.deepEqual(facing(), ['Down'], 'letting go of right hands the lever to down');
}
console.log('input.spec: a bouncing switch does not flip a held corner');
// The same bounce, but spanning a frame: the switch is reported open on one
// poll and closed again on the next, with a frame in between.
//
// This is what a real stick does, and it is the whole of the ZigZag report.
// MAME's rule re-decides whenever the set of closed switches differs from
// last frame's, so the momentary gap makes the returning switch look like the
// direction the player just moved to, and a corner held steady flips to the
// other axis -- then flips back on the next bounce.
{
  const stick: FieldBinding[] = [
    { port: 'IN0', mask: 0x01, keys: [], label: 'Up', type: 'IPT_JOYSTICK_UP', ways: 4 },
    { port: 'IN0', mask: 0x02, keys: [], label: 'Down', type: 'IPT_JOYSTICK_DOWN', ways: 4 },
    { port: 'IN0', mask: 0x04, keys: [], label: 'Left', type: 'IPT_JOYSTICK_LEFT', ways: 4 },
    { port: 'IN0', mask: 0x08, keys: [], label: 'Right', type: 'IPT_JOYSTICK_RIGHT', ways: 4 },
  ];
  const lever = new KeyboardInput(stick, [], [{ tag: 'IN0', init: 0xff }]);
  const facing = (): string[] => stick.filter(b => (~lever.read('IN0') & b.mask) !== 0).map(b => b.label);

  lever.press(stick[3]!, true, 'lever');   // right
  lever.advance();
  lever.press(stick[0]!, true, 'lever');   // and up: into the up-right corner
  lever.advance();
  assert.deepEqual(facing(), ['Up'], 'the direction that changed wins');

  lever.press(stick[3]!, false, 'lever');  // the right switch opens for one frame
  lever.advance();
  assert.deepEqual(facing(), ['Up'], 'and a gap on the suppressed switch shows nothing');
  lever.press(stick[3]!, true, 'lever');   // and closes again
  lever.advance();
  assert.deepEqual(facing(), ['Up'], 'a switch that bounced is not a direction the player moved to');
  lever.advance();
  assert.deepEqual(facing(), ['Up'], 'and the corner still holds');

  // A switch that stays open is a real change, and the lever follows it.
  lever.press(stick[0]!, false, 'lever');
  lever.advance();
  assert.deepEqual(facing(), ['Right'], 'letting go of up hands the lever to right');

  // So is one that comes back after being properly away. A frame is 16ms and
  // no hand lets go and pushes again inside one, so the gap is what separates
  // the player from the switch: anything longer is a move.
  lever.advance();
  lever.press(stick[0]!, true, 'lever');
  lever.advance();
  assert.deepEqual(facing(), ['Up'], 'pushing up again is a real direction change');
}
console.log('input.spec: a bounce across a frame does not flip a held corner');


// A key pressed with Cmd or Ctrl held is the browser's shortcut (Cmd+V pastes
// into a computer), not machine input; its release still lets go of anything held.
{
  const keys = new KeyboardInput([{ port: 'KEYS', mask: 0x01, keys: ['KeyV'], label: 'V' }], [], [{ tag: 'KEYS', init: 0xff }]);
  const target = new EventTarget();
  keys.attach(target);
  const press = (type: 'keydown' | 'keyup', modifiers: { metaKey?: boolean; ctrlKey?: boolean } = {}) => {
    const event = keyEvent(type, 'KeyV');
    Object.defineProperties(event, { metaKey: { value: Boolean(modifiers.metaKey) }, ctrlKey: { value: Boolean(modifiers.ctrlKey) } });
    target.dispatchEvent(event);
    return event;
  };
  const idle = settle(keys).read('KEYS');
  const shortcut = press('keydown', { metaKey: true });
  assert.equal(settle(keys).read('KEYS'), idle, 'Cmd+V presses nothing');
  assert.equal(shortcut.defaultPrevented, false, 'and the browser keeps its paste');
  press('keydown', { ctrlKey: true });
  assert.equal(settle(keys).read('KEYS'), idle, 'Ctrl+V presses nothing either');
  press('keydown');
  assert.notEqual(settle(keys).read('KEYS'), idle, 'a plain V types');
  press('keyup', { metaKey: true });
  assert.equal(settle(keys).read('KEYS'), idle, 'a release with Cmd held still lets go');
}
console.log('input.spec: Cmd and Ctrl shortcuts stay the browser\'s');

{
  // Seated as player two, the keyboard's stick and fire drive player two's
  // controls on the same device -- a card's second joystick port -- while
  // another device's player-one stick, start and keys stay where they were.
  const seated = new KeyboardInput([
    { port: 'exp:LINE4', mask: 0x01, keys: ['Space'], label: 'IPT_BUTTON1', type: 'IPT_BUTTON1' },
    { port: 'exp:LINE4', mask: 0x10, keys: ['ArrowLeft'], label: 'IPT_JOYSTICK_LEFT', type: 'IPT_JOYSTICK_LEFT' },
    { port: 'exp:LINE3', mask: 0x10, keys: [], label: 'IPT_BUTTON1', type: 'IPT_BUTTON1', player: 2 },
    { port: 'exp:LINE3', mask: 0x01, keys: [], label: 'IPT_JOYSTICK_LEFT', type: 'IPT_JOYSTICK_LEFT', player: 2 },
    { port: 'LINE3', mask: 0x10, keys: ['Digit5'], label: '5', type: 'IPT_KEYBOARD' },
    { port: 'PAD', mask: 0x01, keys: ['KeyX'], label: 'IPT_BUTTON2', type: 'IPT_BUTTON2' },
  ], [], [
    { tag: 'exp:LINE4', init: 0x1f },
    { tag: 'exp:LINE3', init: 0x1f },
    { tag: 'LINE3', init: 0x1f },
    { tag: 'PAD', init: 0x01 },
  ]);
  const keys = new EventTarget();
  seated.attach(keys);
  assert.deepEqual(seated.seats(), [2]);
  seated.setSeat(2);
  keys.dispatchEvent(keyEvent('keydown', 'Space'));
  keys.dispatchEvent(keyEvent('keydown', 'ArrowLeft'));
  keys.dispatchEvent(keyEvent('keydown', 'KeyX'));
  settle(seated);
  assert.equal(seated.read('exp:LINE3'), 0x0e, 'player two fires and leans left');
  assert.equal(seated.read('exp:LINE4'), 0x1f, 'player one is not pressed');
  assert.equal(seated.read('PAD'), 0x00, 'a control player two lacks stays player one\'s');
  // Moving seats lets go of everything held, so nothing sticks on either.
  seated.setSeat(1);
  settle(seated);
  assert.equal(seated.read('exp:LINE3'), 0x1f);
  keys.dispatchEvent(keyEvent('keyup', 'Space'));
  keys.dispatchEvent(keyEvent('keyup', 'ArrowLeft'));
  keys.dispatchEvent(keyEvent('keyup', 'KeyX'));
  keys.dispatchEvent(keyEvent('keydown', 'Space'));
  keys.dispatchEvent(keyEvent('keydown', 'Digit5'));
  settle(seated);
  assert.equal(seated.read('exp:LINE4'), 0x1e, 'back on player one');
  assert.equal(seated.read('LINE3'), 0x0f, 'a key is nobody\'s seat');
}

{
  // Following reads: a program that reads only the second port's row gets
  // the stick there; one read of a player-one port brings it back; a pinned
  // seat stops following.
  const follow = new KeyboardInput([
    { port: 'exp:LINE4', mask: 0x01, keys: ['KeyX'], label: 'IPT_BUTTON1', type: 'IPT_BUTTON1' },
    { port: 'exp:LINE3', mask: 0x10, keys: [], label: 'IPT_BUTTON1', type: 'IPT_BUTTON1', player: 2 },
  ], [], [
    { tag: 'exp:LINE4', init: 0x1f },
    { tag: 'exp:LINE3', init: 0x1f },
  ]);
  const moves: number[] = [];
  follow.followReads(2, player => moves.push(player));
  const frames = (count: number, read: string[]): void => {
    for (let frame = 0; frame < count; frame++) {
      for (const tag of read) follow.read(tag);
      follow.advance();
    }
  };
  frames(30, []);
  assert.equal(follow.seat(), 1, 'nothing read, nothing moves');
  frames(30, ['exp:LINE3']);
  assert.equal(follow.seat(), 2, 'only the second port is read');
  frames(30, ['exp:LINE3', 'exp:LINE4']);
  assert.equal(follow.seat(), 1, 'a keyboard scan reads both');
  assert.deepEqual(moves, [2, 1]);
  follow.setSeat(2);
  frames(30, ['exp:LINE4']);
  assert.equal(follow.seat(), 2, 'a pinned seat stays');
}

// MAME's coin lockout (#178): a locked-out coin reads as released whichever
// way the port is wired, and the press counts again once the mech opens.
{
  const coins = new KeyboardInput([
    { port: 'IN0', mask: 0x04, keys: ['Digit5'], label: 'COIN1', type: 'IPT_COIN1', activeLow: false },
    { port: 'IN0', mask: 0x08, keys: ['Digit6'], label: 'COIN2', type: 'IPT_COIN2' },
  ], [], [{ tag: 'IN0', init: 0x08 }]);
  const slot = new EventTarget();
  coins.attach(slot);
  slot.dispatchEvent(keyEvent('keydown', 'Digit5'));
  slot.dispatchEvent(keyEvent('keydown', 'Digit6'));
  assert.equal(settle(coins).read('IN0'), 0x04, 'both coins pressed');
  coins.setCoinLockout(0b10);
  assert.equal(coins.read('IN0'), 0x0c, 'a locked active-low coin reads released');
  coins.setCoinLockout(0b11);
  assert.equal(coins.read('IN0'), 0x08, 'a locked active-high coin reads released');
  coins.setCoinLockout(0);
  assert.equal(coins.read('IN0'), 0x04, 'the held press counts once unlocked');
}

// MAME's PORT_IMPULSE(n): a press shows for exactly n frames, however long the
// switch stays closed, and a new one starts only after a release.
{
  const coin = { port: 'IN0', mask: 0x10, keys: ['Digit5'], label: 'IPT_COIN1', type: 'IPT_COIN1', impulse: 2 };
  const slot = new KeyboardInput([coin], [], [{ tag: 'IN0', init: 0xff }]);
  slot.press(coin, true);
  assert.equal(settle(slot).read('IN0'), 0xef, 'the press shows');
  assert.equal(settle(slot).read('IN0'), 0xef, 'for its second frame');
  assert.equal(settle(slot).read('IN0'), 0xff, 'and no longer, still held');
  assert.equal(settle(slot).read('IN0'), 0xff);
  slot.press(coin, false);
  assert.equal(settle(slot).read('IN0'), 0xff);
  slot.press(coin, true);
  slot.press(coin, false);
  assert.equal(settle(slot).read('IN0'), 0xef, 'a tap shows');
  assert.equal(settle(slot).read('IN0'), 0xef, 'for both frames, released or not');
  assert.equal(settle(slot).read('IN0'), 0xff);
}
