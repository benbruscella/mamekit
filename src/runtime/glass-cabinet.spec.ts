import assert from 'node:assert/strict';
import { displayToNativePixel, mameSourceUrl, MemoryHunter, unpackPixel } from './glass-cabinet.ts';

// 1. MAME GitHub provenance links format cleanly.
assert.equal(
  mameSourceUrl('src/mame/pacman/pacman.cpp', 420),
  'https://github.com/mamedev/mame/blob/mame0289/src/mame/pacman/pacman.cpp#L420',
);
assert.equal(
  mameSourceUrl('/src/mame/sega/segas16b.cpp'),
  'https://github.com/mamedev/mame/blob/mame0289/src/mame/sega/segas16b.cpp',
);

// 2. Display-to-native pixel mapping handles 0°, 90°, 180°, and 270° rotated cabinets.
assert.deepEqual(displayToNativePixel(10, 20, 288, 224, 288, 224, 0), { x: 10, y: 20 });
// ROT90 on a 288x224 native screen (displayed 224x288): top-left display (0,0) -> native (0, 223)
assert.deepEqual(displayToNativePixel(0, 0, 224, 288, 288, 224, 90), { x: 0, y: 223 });
// ROT270: top-left display (0,0) -> native (287, 0)
assert.deepEqual(displayToNativePixel(0, 0, 224, 288, 288, 224, 270), { x: 287, y: 0 });
// ROT180: top-left display (0,0) -> native (287, 223)
assert.deepEqual(displayToNativePixel(0, 0, 288, 224, 288, 224, 180), { x: 287, y: 223 });

// 3. Packed ABGR unpacks cleanly into RGB + #RRGGBB.
assert.deepEqual(unpackPixel(0xff3366ff >>> 0), { r: 0xff, g: 0x66, b: 0x33, hex: '#FF6633' });

// 4. Universal MemoryHunter narrows down lives/score bytes and freezes values live.
const mainram = new Uint8Array([0, 3, 100, 0, 50]); // offset 1 = lives (3), offset 2 = score (100)
const videoram = new Uint8Array([0x20, 0x20, 0x41]);
const shares = [
  { tag: 'mainram', bytes: mainram },
  { tag: 'videoram', bytes: videoram },
];

const hunter = new MemoryHunter();
assert.equal(hunter.snapshot(shares), 8);

// Player loses a life (3 -> 2) and scores points (100 -> 120)
mainram[1] = 2;
mainram[2] = 120;
const decreased = hunter.filter(shares, 'decreased');
assert.equal(hunter.matchCount, 1, 'only the lives byte decreased');
assert.equal(decreased[0]!.share, 'mainram');
assert.equal(decreased[0]!.offset, 1);
assert.equal(decreased[0]!.previous, 3);
assert.equal(decreased[0]!.current, 2);

// Freeze lives at 9 and confirm applyFreezes holds it even after the game decrements it.
hunter.setFreeze('mainram', 1, 9);
mainram[1] = 1;
hunter.applyFreezes(shares);
assert.equal(mainram[1], 9, 'frozen byte restored to 9');
assert.equal(hunter.listFreezes().length, 1);

hunter.setFreeze('mainram', 1, undefined);
assert.equal(hunter.listFreezes().length, 0);

console.log('glass-cabinet.spec: provenance URLs, rotated pixel mapping, RAM hunter, and live freezer passed');
