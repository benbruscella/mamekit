import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  departFrom,
  GateMeter,
  gateFailure,
  gateMoves,
  maskedRam,
  mameGatePath,
  pictureHash,
  presentedPicture,
  RamChain,
  RamReader,
  readMameGate,
  writeMameGate,
  type MameGate,
} from './mame-gate.ts';

// --- pictures in MAME's form -------------------------------------------------

// A 2x1 framebuffer, red then green, in canvas byte order.
const rgba = new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255]);
assert.deepEqual(presentedPicture(rgba, 2, 1, 0), { width: 2, height: 1, rgb: new Uint8Array([255, 0, 0, 0, 255, 0]) });
// ROT90 turns it clockwise: red on top.
assert.deepEqual(presentedPicture(rgba, 2, 1, 90), { width: 1, height: 2, rgb: new Uint8Array([255, 0, 0, 0, 255, 0]) });
// ROT270: green on top.
assert.deepEqual(presentedPicture(rgba, 2, 1, 270), { width: 1, height: 2, rgb: new Uint8Array([0, 255, 0, 255, 0, 0]) });
// MAME's scale widens the board's horizontal axis, which a quarter turn made vertical.
assert.deepEqual(presentedPicture(rgba, 2, 1, 0, 2).rgb, new Uint8Array([255, 0, 0, 255, 0, 0, 0, 255, 0, 0, 255, 0]));
assert.deepEqual(presentedPicture(rgba, 2, 1, 90, 2), {
  width: 1, height: 4, rgb: new Uint8Array([255, 0, 0, 255, 0, 0, 0, 255, 0, 0, 255, 0]),
});
// The hash is of the picture alone: alpha plays no part.
assert.equal(pictureHash(presentedPicture(rgba, 2, 1, 0).rgb),
  pictureHash(presentedPicture(new Uint8Array([255, 0, 0, 0, 0, 255, 0, 7]), 2, 1, 0).rgb));

// --- RAM chained over every frame --------------------------------------------

const chained = (frames: number[][], skip?: [number, number][]) => {
  const chain = new RamChain(skip);
  return frames.map(bytes => { chain.add(new Uint8Array(bytes)); return chain.at(); });
};
const run = chained([[1, 2, 3], [1, 2, 4], [9, 9, 9]]);
assert.equal(new Set(run).size, 3, 'each frame moves the chain');
// A difference on one frame moves the chain from there on, even when it heals.
const healed = chained([[1, 2, 3], [1, 2, 5], [9, 9, 9]]);
assert.equal(healed[0], run[0]);
assert.notEqual(healed[1], run[1]);
assert.notEqual(healed[2], run[2], 'the chain remembers a frame that healed');
// Skipped bytes play no part, and the dump itself is left as it was.
const bytes = new Uint8Array([1, 2, 3, 4]);
assert.deepEqual([...maskedRam(bytes, [[1, 3]])], [1, 0, 0, 4]);
assert.deepEqual([...bytes], [1, 2, 3, 4]);
assert.deepEqual(chained([[1, 2, 3, 4]], [[1, 3]]), chained([[1, 7, 7, 4]], [[1, 3]]));

// --- reading a board's RAM as the comparison does ----------------------------

const memory = new Uint8Array(0x100).map((_, index) => index);
const fakeBoard = {
  cpuBuses: new Map([['maincpu', { read: (address: number) => memory[address]! }]]),
  bankDeviceBuses: new Map([['specmem', { read: (address: number) => 0x80 | address }]]),
  namedMemory: () => [
    { device: '', name: 'm_videoram', parts: [new Uint8Array([7, 8])] },
    // A share an address range already reads is not read again.
    { device: '', name: 'shared', share: true as const, parts: [new Uint8Array([1])] },
    { device: 'ram', name: 'm_pointer', parts: [[0x1ff, 2], new Uint8Array([3])] },
  ],
};
const mapped = { cpus: [{ ranges: [{ share: 'shared' }] }] };
const reader = new RamReader(fakeBoard, mapped, [{ tag: 'maincpu', ranges: [[0x10, 0x12]] }, { tag: 'specmem', ranges: [[0, 1]] }], true);
assert.deepEqual([...reader.read()], [0x10, 0x11, 0x12, 0x80, 0x81, 7, 8, 0xff, 2, 3]);
assert.deepEqual(reader.items, [
  { device: '', name: 'm_videoram', bytes: 2 },
  { device: 'ram', name: 'm_pointer', bytes: 3, parts: 2 },
]);
// The plan's own items, in its order, whatever the board lists first.
assert.deepEqual([...new RamReader(fakeBoard, mapped, [], [{ device: 'ram', name: 'm_pointer', bytes: 3 }]).read()], [0xff, 2, 3]);
assert.throws(() => new RamReader(fakeBoard, mapped, [{ tag: 'subcpu', ranges: [[0, 0]] }], false).read(), /no CPU bus subcpu/);

// --- the harness's meter -------------------------------------------------------

const plan = { cpus: [{ tag: 'maincpu', ranges: [[0, 1]] as [number, number][] }], offset: 0 };
const picture = { rotate: 0, scale: 1, offset: 0 };
const fb = new Uint32Array([0xff0000ff]);
const meterFor = (gate: Pick<MameGate, 'frames' | 'picture' | 'ram'>, everyFrame = false) => {
  const meter = new GateMeter(gate, everyFrame);
  meter.attach(fakeBoard, mapped);
  return meter;
};
// Frames 1 and 2 hashed by the chain, the picture at 2 only.
const probe = meterFor({ frames: { 2: {} }, picture, ram: plan }, true);
probe.frame(fb, 1, 1);
probe.frame(fb, 1, 1);
probe.active = false;
probe.frame(fb, 1, 1);
const expected = chained([[0, 1], [0, 1]])[1];
const pictureAt = pictureHash(presentedPicture(new Uint8Array(fb.buffer), 1, 1, 0).rgb);
assert.deepEqual(probe.measured, { 2: { picture: pictureAt, ram: expected } }, 'a frame after the run is over is not counted');
// A gate measures only what it holds.
const onlyRam = meterFor({ frames: { 1: { ram: 'x' } }, picture, ram: plan });
onlyRam.frame(fb, 1, 1);
assert.deepEqual(Object.keys(onlyRam.measured[1]!), ['ram']);

// Its bus reads run inside the board's own `uncounted`: they are not the machine's work.
let inside = 0;
const quiet = new GateMeter({ frames: { 1: { ram: 'x' } }, picture, ram: plan });
quiet.attach(fakeBoard, mapped, inspect => { inside++; return inspect(); });
quiet.frame(fb, 1, 1);
assert.ok(inside >= 1, 'the meter measures through uncounted');

// --- moves, failures and departures ---------------------------------------------

const gate: MameGate = {
  contract: 'dkong',
  mame: '0.289',
  picture,
  ram: plan,
  frames: { 300: { picture: 'p300', ram: 'r300' }, 600: { picture: 'p600', ram: 'r600' }, 900: { picture: 'p900', ram: 'r900' } },
};
assert.deepEqual(gateMoves(gate, gate.frames), []);
assert.equal(gateFailure('dkong', gate, gate.frames), undefined);
const moved = { ...gate.frames, 600: { picture: 'other', ram: 'other' }, 900: { picture: 'p900', ram: 'other' } };
assert.deepEqual(gateMoves(gate, moved), [
  { frame: 600, measure: 'picture' }, { frame: 600, measure: 'ram' }, { frame: 900, measure: 'ram' },
]);
// A frame the run never reached has moved too.
assert.deepEqual(gateMoves(gate, { 300: gate.frames[300]! }).map(move => `${move.measure} ${move.frame}`),
  ['picture 600', 'ram 600', 'picture 900', 'ram 900']);
const failure = gateFailure('nes:smb1', gate, moved)!;
assert.match(failure, /no longer matches MAME 0\.289/);
assert.match(failure, /picture at frame 600/);
// RAM is named by the window it moved in, once: later frames follow from the chain.
assert.match(failure, /RAM between frames 301 and 600/);
assert.doesNotMatch(failure, /and 900/);
assert.match(failure, /against nes --scenario smb1/);
assert.match(failure, /--away-from-mame/);

// A departure drops the pictures that moved and the chain from where it moved, and keeps why.
const departed = departFrom(gate, gateMoves(gate, moved), 'the sprite fix, #400', '2026-12-03');
assert.deepEqual(departed.frames, { 300: { picture: 'p300', ram: 'r300' }, 900: { picture: 'p900' } });
assert.deepEqual(departed.departures, [{ frames: [600, 900], measures: ['picture', 'ram'], reason: 'the sprite fix, #400', on: '2026-12-03' }]);
assert.deepEqual(gateMoves(departed, moved), [], 'what is left still holds');

// --- the file ---------------------------------------------------------------------

const root = mkdtempSync(join(tmpdir(), 'mame-gate-'));
try {
  writeMameGate(root, { ...gate, contract: 'nes:smb1' });
  assert.equal(mameGatePath(root, 'nes:smb1'), join(root, 'src/games/mame/nes_smb1.json'));
  assert.deepEqual(readMameGate(root, 'nes:smb1'), { ...gate, contract: 'nes:smb1' });
  assert.equal(readMameGate(root, 'nes:smb3u'), undefined);
  // Ranges stay on one line, so a diff shows what moved.
  assert.match(readFileSync(mameGatePath(root, 'nes:smb1'), 'utf8'), /"ranges": \[\n\s+\[0, 1\]\n/);
} finally {
  rmSync(root, { recursive: true, force: true });
}
