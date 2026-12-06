import assert from 'node:assert/strict';
import { routeOf } from './router.ts';

// The menu and the rooms are one page; a machine that runs on arrival is not.
for (const path of ['', 'arcade/', 'arcade', 'consoles/', 'computers/']) assert.deepEqual(routeOf(path), { kind: 'menu' }, path);
assert.deepEqual(routeOf('consoles/nes/'), { kind: 'room', game: 'nes' });
assert.deepEqual(routeOf('computers/c64'), { kind: 'room', game: 'c64' });
for (const path of ['arcade/qbert/', 'consoles/nes/dossier/', 'browse/', 'g/nes/', 'main.js']) {
  assert.deepEqual(routeOf(path), { kind: 'load' }, path);
}

console.log('router.spec: menu, room and loaded addresses passed');
