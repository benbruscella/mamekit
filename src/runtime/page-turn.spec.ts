// A touch on a page turned a quarter clockwise, read as the page is drawn.

import assert from 'node:assert/strict';
import { pageTurned, pointWithin, setPageTurned, turnInsets } from './page-turn.ts';

// An element 200 wide and 80 tall at (30, 40) on a page drawn 700 by 390.
const at = { x: 30, y: 40, width: 200, height: 80 };
const across = 390;
const rect = (left: number, top: number, width: number, height: number) =>
  ({ getBoundingClientRect: () => ({ left, top, width, height }) as DOMRect });

assert.equal(pageTurned(), false);
assert.deepEqual(pointWithin(rect(at.x, at.y, at.width, at.height), { clientX: 35, clientY: 47 }), { x: 5, y: 7, width: 200, height: 80 });
const notch = { top: 59, right: 0, bottom: 34, left: 0 };
assert.deepEqual(turnInsets(notch), notch);

setPageTurned(true);
// rotate(90deg) puts the page's (x, y) at (across - y, x) on the glass.
const onGlass = rect(across - at.y - at.height, at.x, at.height, at.width);
for (const [x, y] of [[0, 0], [5, 7], [200, 80], [120, 11]] as const) {
  const touch = { clientX: across - (at.y + y), clientY: at.x + x };
  assert.deepEqual(pointWithin(onGlass, touch), { x, y, width: 200, height: 80 }, `(${x}, ${y})`);
}
assert.deepEqual(turnInsets(notch), { top: 0, right: 34, bottom: 0, left: 59 }, 'the notch is on the left, the home bar on the right');
setPageTurned(false);

console.log('page-turn.spec: touches and insets on a turned page passed');
