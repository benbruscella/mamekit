import assert from 'node:assert/strict';
import { decodeReplay, encodeReplay, TimeMachine } from './time-machine.ts';
import type { InputEvent } from './input.ts';
import type { MachineState } from './types.ts';

// Deterministic toy machine to verify exact rewind, scrubbing, and replay takeover.
interface ToyBoard {
  frame: number;
  score: number;
  buttonHeld: boolean;
}

const makeState = (b: ToyBoard): MachineState => ({
  format: 1,
  game: 'toy',
  frame: b.frame,
  regions: {},
  shares: { ram: new Uint8Array([b.score & 0xff, b.buttonHeld ? 1 : 0]) },
  roots: { frame: b.frame, score: b.score, buttonHeld: b.buttonHeld },
});

const loadState = (b: ToyBoard, s: MachineState): void => {
  const r = s.roots as ToyBoard;
  b.frame = r.frame;
  b.score = r.score;
  b.buttonHeld = r.buttonHeld;
};

const stepBoard = (b: ToyBoard, events: InputEvent[]): void => {
  for (const e of events) {
    if (e.kind === 'edge' && e.binding === 0) b.buttonHeld = e.down;
  }
  b.frame++;
  b.score += b.buttonHeld ? 10 : 1;
};

// 1. Record 40 frames with button held from frame 10..20.
const board: ToyBoard = { frame: 0, score: 0, buttonHeld: false };
const tm = new TimeMachine({ snapshotInterval: 10, maxSnapshots: 20 });

const snapshotsByFrame = new Map<number, number>();
for (let f = 0; f < 40; f++) {
  const events: InputEvent[] = f === 10
    ? [{ kind: 'edge', binding: 0, down: true, source: 'k' }]
    : f === 20
      ? [{ kind: 'edge', binding: 0, down: false, source: 'k' }]
      : [];
  tm.beforeFrame(events, () => makeState(board));
  stepBoard(board, events);
  tm.afterFrame();
  snapshotsByFrame.set(board.frame, board.score);
}

assert.equal(tm.frame, 40);
assert.equal(board.score, 10 * 1 + 10 * 10 + 20 * 1); // 130
assert.equal(tm.earliestFrame, 0);

// 2. Rewind to frame 15 (mid-button-hold, between keyframes 10 and 20) -> exact state!
const ok = tm.seek(
  15,
  s => loadState(board, s),
  events => stepBoard(board, events),
  () => makeState(board),
);
assert.equal(ok, true);
assert.equal(tm.frame, 15);
assert.equal(board.frame, 15);
assert.equal(board.score, snapshotsByFrame.get(15));
assert.equal(board.buttonHeld, true, 're-simulating from keyframe 10 re-applied the button press at frame 10');

// 3. Export replay, compress to URL token, decode, play back, and take over mid-run!
const payload = tm.exportReplay('toy', 'abc123', [{ port: 'DSW1', mask: 3, value: 0 }]);
assert.equal(payload.frames, 15);
assert.equal(payload.log.length, 1);
assert.deepEqual(payload.dips, [{ port: 'DSW1', mask: 3, value: 0 }]);

const token = await encodeReplay(payload);
assert.ok(token.length < 220, `replay URL token should be compact, got ${token.length} chars`);
const decoded = await decodeReplay(token);
assert.deepEqual(decoded, payload);

// Replay on a fresh cold board up to frame 12, then take over controls!
const replayBoard: ToyBoard = { frame: 0, score: 0, buttonHeld: false };
const tm2 = new TimeMachine({ snapshotInterval: 5 });
tm2.loadReplay(decoded);
assert.equal(tm2.mode, 'replay');

for (let i = 0; i < 12; i++) {
  const events = tm2.replayInputsForFrame();
  tm2.beforeFrame(events, () => makeState(replayBoard));
  stepBoard(replayBoard, events);
  tm2.afterFrame();
}
assert.equal(replayBoard.score, snapshotsByFrame.get(12), 'replay reproduces exact score at frame 12');
assert.equal(replayBoard.buttonHeld, true);

// Take over controls at frame 12 and release the button early!
tm2.takeOver();
assert.equal(tm2.mode, 'live');
const release: InputEvent[] = [{ kind: 'edge', binding: 0, down: false, source: 'k' }];
tm2.beforeFrame(release, () => makeState(replayBoard));
stepBoard(replayBoard, release);
tm2.afterFrame();
assert.equal(replayBoard.buttonHeld, false);
assert.equal(replayBoard.score, snapshotsByFrame.get(12)! + 1);

console.log('time-machine.spec: keyframe rewind, exact mid-interval seek, compressed replay links, and take-over passed');
