import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runRoom } from './room.ts';

assert.equal(typeof runRoom, 'function');

// One room for consoles and computers (#330): whatever differs between a
// cartridge slot and a tape deck arrives as a RoomMedia. The room itself
// names no machine, software list or medium, so a new console or computer
// gets the whole shelf without a line here.
const source = readFileSync(new URL('./room.ts', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
for (const word of ['nes', 'snes', 'a2600', 'coleco', 'gameboy', 'sms', 'c64', 'spectrum', 'cass', 'flop']) {
  assert.ok(!new RegExp(`['"\`]${word}[_'"\`]`).test(source), `room.ts must not name ${word}`);
}
// Its shortcuts never act on what is being typed: every key handler on the
// window goes through typingTarget first.
assert.ok(source.includes('typingTarget('), 'the keyboard handler asks whether the visitor is typing');
// Its place is kept under a key the menu's `mamekit:` purge leaves alone.
assert.ok(!/['"`]mamekit:/.test(source), 'room state is not stored under the purged prefix');

console.log('room.spec: the shared room is media-neutral and typing-safe');
