// The touch panel a machine's bindings plan, the gate its stick moves in, and
// where it all goes on a phone: under the picture and never over it.

import assert from 'node:assert/strict';
import type { FieldBinding } from './input.ts';
import {
  buttonCaption, buttonsUnder, layoutTouch, leanDirections, placeCluster, planTouchPanel, shifted, stickSize,
  type Box, type Direction, type TouchPanel,
} from './touch-panel.ts';

let bit = 0;
const bind = (type: string, label = type, extra: Partial<FieldBinding> = {}): FieldBinding =>
  ({ port: 'IN0', mask: 1 << (bit++ % 8), keys: [], label, type, ...extra });
const lever = (ways?: number, side = '', only: string[] = ['UP', 'DOWN', 'LEFT', 'RIGHT']): FieldBinding[] =>
  only.map(direction => bind(`IPT_JOYSTICK${side}_${direction}`, undefined, ways ? { ways } : {}));
const buttons = (...names: (string | undefined)[]): FieldBinding[] =>
  names.map((name, index) => bind(`IPT_BUTTON${index + 1}`, name));
const coin = [bind('IPT_COIN1'), bind('IPT_COIN2'), bind('IPT_START1'), bind('IPT_START2')];
const caps = (list: { cap: string }[]): string[] => list.map(entry => entry.cap);

// --- the plan ------------------------------------------------------------------
{
  const maze = planTouchPanel([...lever(4), ...coin, bind('IPT_SERVICE1')]);
  assert.equal(maze.left?.kind === 'stick' && maze.left.ways, 4);
  assert.deepEqual(caps([...maze.pills, ...maze.starts]), ['Coin', 'Start'], 'player one\'s coin and start, and no operator switch');
  assert.equal(maze.buttons.length, 0);

  const shooter = planTouchPanel([...lever(2, '', ['LEFT', 'RIGHT']), ...buttons(undefined), ...coin]);
  assert.equal(shooter.left?.kind === 'stick' && shooter.left.ways, 2);
  assert.deepEqual(shooter.buttons.map(({ cap, caption }) => [cap, caption]), [['A', '']],
    'a button the driver does not name gets no invented name');

  const none = planTouchPanel(lever());
  assert.equal(none.left?.kind === 'stick' && none.left.ways, 8, 'no PORT_nWAY is MAME\'s no restriction');

  const fighter = planTouchPanel([...lever(8), ...buttons('P1 Jab Punch', 'P1 Strong Punch', 'P1 Fierce Punch',
    'P1 Short Kick', 'P1 Forward Kick', 'P1 Roundhouse Kick')]);
  assert.deepEqual(caps(fighter.buttons), ['A', 'B', 'C', 'D', 'E', 'F']);
  assert.equal(fighter.buttons[0]!.caption, 'Jab Punch');

  const pad = planTouchPanel([...lever(), ...buttons('Y', 'B', 'A', 'X', 'L', 'R'), bind('IPT_SELECT'), bind('IPT_START')], 'console');
  assert.deepEqual(caps(pad.buttons), ['Y', 'B', 'A', 'X'], 'a pad\'s own letters');
  assert.deepEqual(caps(pad.shoulders), ['L', 'R']);
  assert.deepEqual(caps([...pad.pills, ...pad.starts]), ['Select', 'Start']);
  const handheld = planTouchPanel([...lever(), ...buttons('Button B', 'Button A')], 'console');
  assert.deepEqual(caps(handheld.buttons), ['B', 'A'], 'B is left of A, as on the machine');

  // The cross: a pad's, by MAME's own port name or the pad's Start and Select.
  const on = (port: string, list: FieldBinding[]): FieldBinding[] => list.map(binding => ({ ...binding, port }));
  const cross = (list: FieldBinding[], kind?: string): boolean => {
    const { left } = planTouchPanel(list, kind);
    return left?.kind === 'stick' && left.cross === true;
  };
  assert.equal(cross(on('ctrl1:JOYPAD', [...lever(8), ...buttons(undefined, undefined)]), 'console'), true, 'a control pad');
  assert.equal(cross([...lever(), ...buttons('Button B', 'Button A'), bind('IPT_START'), bind('IPT_SELECT')], 'console'), true, 'a handheld');
  assert.equal(cross(on('joyport1:JOY', [...lever(8), ...buttons(undefined)]), 'console'), false, 'a joystick in a console');
  assert.equal(cross(on('STD_JOY1', lever()), 'console'), false);
  assert.equal(cross([...lever(8), ...coin]), false, 'an arcade cabinet has a lever');
  assert.equal(cross(on('JOYPAD', lever(8)), 'computer'), false);

  const vcs = [...lever(), ...buttons(undefined), bind('IPT_OTHER', 'Select Game'), bind('IPT_OTHER', 'Reset Game')];
  assert.deepEqual(caps(planTouchPanel(vcs, 'console').pills), ['Select Game', 'Reset Game'], 'the console\'s own switches start its games');
  assert.deepEqual(caps(planTouchPanel(vcs, undefined).pills), [], 'an arcade board\'s IPT_OTHER is a debugging aid');

  const rocks = planTouchPanel([...buttons('Rotate left', 'Rotate right', 'Fire', 'Thrust', 'Hyperspace')]);
  assert.deepEqual(rocks.leftButtons.map(button => button.caption), ['Rotate left', 'Rotate right']);
  assert.deepEqual(rocks.buttons.map(button => button.caption), ['Fire', 'Thrust', 'Hyperspace']);
  assert.deepEqual([caps(rocks.leftButtons), caps(rocks.buttons)], [['\u2190', '\u2192'], ['A', 'B', 'C']]);

  const twin = planTouchPanel([...lever(undefined, 'LEFT'), ...lever(undefined, 'RIGHT')]);
  assert.ok(twin.left?.kind === 'stick' && twin.right?.kind === 'stick');

  const relative = (axis: string, ...ways: string[]): FieldBinding[] => ways.map(way => bind(`IPT_${axis}_${way}`, undefined, { relativeDelta: 4 }));
  const ball = planTouchPanel([...lever(8), ...relative('TRACKBALL_X', 'LEFT', 'RIGHT'), ...relative('TRACKBALL_Y', 'UP', 'DOWN')]);
  assert.deepEqual(ball.left, { kind: 'drag', name: 'Trackball', axes: 'xy' }, 'the ball, not the joystick MAME also gives it');
  const spinner = planTouchPanel(relative('DIAL', 'LEFT', 'RIGHT'));
  assert.deepEqual(spinner.left, { kind: 'drag', name: 'Spinner', axes: 'x' });

  const wheel = (centerDelta?: number) => planTouchPanel(['LEFT', 'RIGHT'].map(way =>
    bind(`IPT_PADDLE_${way}`, undefined, { activeValue: 10, ...(centerDelta === undefined ? {} : { centerDelta }) })));
  assert.ok(wheel().left?.kind === 'stick', 'a wheel that springs back is a stick');
  assert.equal(wheel(0).left?.kind, 'drag', 'a paddle that stays put is dragged');

  const driver = planTouchPanel([bind('IPT_BUTTON3', 'Gear Change'), bind('IPT_PEDAL2'), bind('IPT_PEDAL')]);
  assert.deepEqual(caps(driver.buttons), ['A', 'BRAKE', 'GAS']);

  const gun = planTouchPanel([...lever(), ...buttons('B', 'A'),
    bind('IPT_LIGHTGUN_X', 'Aim', { card: 'ctrl2:zapper', lightgun: { axis: 'x', min: 0, max: 255 } }),
    bind('IPT_BUTTON1', 'Lightgun Trigger', { card: 'ctrl2:zapper' })]);
  assert.deepEqual(caps(gun.buttons), ['B', 'A'], 'a gun is fired by tapping the picture');

  assert.equal(buttonCaption(bind('IPT_BUTTON6', 'Right Trigger / Machine Guns')), 'Machine Guns');
  assert.equal(buttonCaption(bind('IPT_BUTTON2', 'P1 Shoot / Block')), 'Shoot / Block');
}

// --- the gate --------------------------------------------------------------------
{
  const all: Direction[] = ['up', 'down', 'left', 'right'];
  const at = (degrees: number, ways: 4 | 8, held: Direction[] = [], available = all): string =>
    leanDirections(Math.cos(degrees * Math.PI / 180), Math.sin(degrees * Math.PI / 180), ways, available, new Set(held)).sort().join('+');
  assert.deepEqual(leanDirections(0.1, 0.1, 8, all), [], 'a thumb resting in the middle asks for nothing');
  assert.equal(at(0, 4), 'right');
  assert.equal(at(90, 4), 'down');
  assert.equal(at(270, 4), 'up');
  for (let degrees = 0; degrees < 360; degrees++) {
    for (const held of [[], ['up'], ['right']] as Direction[][]) {
      assert.ok(!at(degrees, 4, held).includes('+'), 'a 4-way gate never holds two');
      assert.notEqual(at(degrees, 4, held), '', `a 4-way gate has no dead corner (${degrees} from ${held})`);
      assert.notEqual(at(degrees, 8, held), '');
    }
  }
  assert.equal(at(48, 4, ['right']), 'right', 'past the corner, the direction held keeps it');
  assert.equal(at(55, 4, ['right']), 'down', 'and then gives it up');
  assert.equal(at(45, 8), 'down+right');
  assert.equal(at(10, 8), 'right');
  assert.equal(at(90, 8, [], ['left', 'right', 'up']), '', 'a direction the machine has not got');
  assert.deepEqual(leanDirections(0.5, -1, 2, ['left', 'right']), ['right'], 'a 2-way lever reads its one axis');
  assert.deepEqual(leanDirections(1, -0.5, 2, ['up', 'down']), ['up']);
}

// --- the buttons -----------------------------------------------------------------
{
  const box = { x: 0, y: 0, width: 200, height: 200 };
  const [left, right] = placeCluster(2, box, false);
  assert.equal(placeCluster(1, box, false)[0]!.y, 100, 'one button is in the middle of its zone');
  assert.ok(left!.x < right!.x && left!.y > right!.y, 'two buttons rise to the right');
  assert.deepEqual(buttonsUnder(left!.x, left!.y, [left!, right!]), [0]);
  assert.equal(buttonsUnder((left!.x + right!.x) / 2, (left!.y + right!.y) / 2, [left!, right!]).length, 2, 'a thumb across both presses both');
  assert.deepEqual(buttonsUnder(-200, -200, [left!, right!]), []);
  for (const count of [2, 3, 4, 5, 6]) {
    const placed = placeCluster(count, box, false);
    placed.forEach((button, index) => assert.deepEqual(buttonsUnder(button.x, button.y, placed), [index], `${count} buttons: a thumb on one presses one`));
  }
}

// --- the layout ------------------------------------------------------------------
{
  const panels: [string, TouchPanel][] = [
    ['lever only', planTouchPanel([...lever(4), ...coin])],
    ['one button', planTouchPanel([...lever(4), ...buttons(undefined), ...coin])],
    ['two', planTouchPanel([...lever(8), ...buttons(undefined, undefined)])],
    ['three', planTouchPanel([...lever(8), ...buttons(undefined, undefined, undefined)])],
    ['four', planTouchPanel([...lever(8), ...buttons('A', 'B', 'C', 'D')])],
    ['six', planTouchPanel([...lever(8), ...buttons('Jab Punch', 'b2', 'b3', 'b4', 'b5', 'b6')])],
    ['twin', planTouchPanel([...lever(undefined, 'LEFT'), ...lever(undefined, 'RIGHT'), ...buttons(undefined)])],
    ['buttons', planTouchPanel(buttons(undefined, undefined, undefined))],
  ];
  // The page a phone gives, upright and on its side (a browser's bars take
  // different amounts of each), then the notch and the home bar upright.
  const phones: [string, [number, number], [number, number], number, number][] = [
    ['iPhone SE', [375, 547], [667, 325], 0, 0], ['iPhone in Safari', [393, 659], [734, 343], 0, 0],
    ['iPhone from the Home Screen', [393, 852], [852, 393], 59, 34], ['large iPhone', [440, 956], [956, 440], 62, 34],
    ['small Android', [360, 640], [640, 310], 0, 0],
  ];
  const overlap = (a: Box, b: Box): boolean =>
    a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;
  for (const [machine, panel] of panels) {
    for (const [phone, tall, flat, notch, home] of phones) {
      for (const shape of [3 / 4, 4 / 3, 1.11]) {
        for (const upright of [true, false]) {
          const [width, height] = upright ? tall : flat;
          const safe = upright ? { top: notch, right: 0, bottom: home, left: 0 }
            : { top: 0, right: notch, bottom: home ? 21 : 0, left: notch };
          const plan = layoutTouch(panel, { width, height, safe, shape });
          const where = `${machine} on ${phone}, ${upright ? 'upright' : 'on its side'}, ${shape.toFixed(2)}`;
          assert.equal(plan.portrait, upright, where);
          const zones = plan.left === plan.right ? [plan.left] : [plan.left, plan.right, ...(plan.middle ? [plan.middle] : [])];
          for (const zone of [...zones, ...plan.bars]) {
            assert.ok(!overlap(plan.screen, zone), `${where}: a control over the picture`);
            assert.ok(zone.x >= 0 && zone.y >= 0 && zone.x + zone.width <= width + 0.5 && zone.y + zone.height <= height + 0.5, `${where}: off the glass`);
            assert.ok(zone.width >= 80 && zone.height >= (plan.bars.includes(zone) ? 44 : 140), `${where}: no room for a thumb (${JSON.stringify(zone)})`);
          }
          for (const [index, zone] of zones.entries()) {
            for (const other of zones.slice(index + 1)) assert.ok(!overlap(zone, other), `${where}: two controls in one place`);
          }
          assert.ok(Math.abs(plan.screen.width / plan.screen.height - shape) < 0.02, `${where}: the picture keeps its shape`);
          assert.ok(plan.screen.width * plan.screen.height > width * height * 0.24, `${where}: the picture is small`);
          const zone = plan.middle ?? plan.right;
          const placed = placeCluster(panel.buttons.length, zone, false, false, plan.rightShift);
          for (const button of placed) {
            assert.ok(button.radius >= 20, `${where}: a button ${button.radius * 2}px across`);
            assert.ok(button.x - button.radius >= zone.x && button.x + button.radius <= zone.x + zone.width &&
              button.y - button.radius >= zone.y && button.y + button.radius <= zone.y + zone.height, `${where}: a button outside its zone`);
          }
          // Upright, a thumb pushing the lever hard right is not among the buttons.
          if (upright && panel.left?.kind === 'stick' && !panel.right && placed.length) {
            const size = stickSize(plan.left);
            const thumb = (shift: { x: number; y: number }) => ({
              x: plan.left.x + plan.left.width / 2 + shifted(plan.left.width - size, shift.x) + size / 2,
              y: plan.left.y + plan.left.height / 2 + shifted(plan.left.height - size, shift.y) });
            const room = (from: { x: number; y: number }, buttons: typeof placed): number =>
              Math.min(...buttons.map(button => Math.hypot(button.x - from.x, button.y - from.y) - button.radius));
            const now = room(thumb(plan.leftShift), placed);
            const level = room(thumb({ x: 0, y: 0 }), placeCluster(panel.buttons.length, zone, false));
            assert.ok(now >= level - 0.5, `${where}: ${now} from the lever's thumb to a button, ${level} side by side`);
            if (placed.length <= 2) assert.ok(now >= 60, `${where}: ${now} from the lever's thumb to a button`);
          }
        }
      }
    }
  }
}

assert.equal(shifted(100, 30), 30);
assert.equal(shifted(40, -30), -14, 'no further than its zone has room for');
assert.equal(shifted(-10, 30), 0, 'none to spare');

console.log('touch-panel.spec: plans, gate, buttons and layouts passed');
