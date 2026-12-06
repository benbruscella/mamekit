import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  machinePictures, readShelfEvidence, shelfEvidencePath, shelfRefusal, shelfVerdict, writeShelfEvidence,
  type ShelfEvidence, type ShelfTitleCheck,
} from './shelf-evidence.ts';

const check = (verdict: ShelfTitleCheck['verdict'], picture?: string, frame = 1500): ShelfTitleCheck =>
  ({ verdict, frame, input: 'start', mame: '0.289', mamekit: 'abc', checked: '2026-12-06', ...(picture ? { picture } : {}) });

// A record round-trips, sorted, one title a line (so a batch is a readable diff).
const root = mkdtempSync(join(tmpdir(), 'shelf-evidence-'));
mkdirSync(join(root, 'src', 'games', 'shelf'), { recursive: true });
assert.deepEqual(readShelfEvidence(root, 'nes'), { target: 'nes', titles: {} }, 'no record is an empty one');
const evidence: ShelfEvidence = { target: 'nes', titles: { 'nes:zelda': check('exact', 'a-1'), 'nes:contra': check('runs', 'a-2') } };
writeShelfEvidence(root, evidence);
const text = readFileSync(shelfEvidencePath(root, 'nes'), 'utf8');
assert.ok(text.indexOf('nes:contra') < text.indexOf('nes:zelda'), 'titles are written in order');
assert.equal(text.split('\n').filter(line => line.includes('"verdict"')).length, 2, 'one line a title');
assert.deepEqual(readShelfEvidence(root, 'nes').titles, evidence.titles);

// "Is the cartridge": a picture two different titles both end on, at the same
// frame under the same input, is the machine's own (a BIOS's built-in game, a
// no-cartridge screen), and neither title is vouched for by it.
const family = (key: string): string => key.replace(/j$/, '');
const shared: ShelfEvidence = { target: 'sms', titles: {
  'sms:alexkidd': check('exact', 'bios'),
  'sms:sonic': check('exact', 'bios'),
  'sms:wboy': check('exact', 'wboy'),
  'sms:wboyj': check('runs', 'wboy'),
  'sms:late': check('exact', 'bios', 900),
  'sms:broken': check('static', 'bios'),
} };
const machine = machinePictures(shared, family);
assert.deepEqual([...machine], ['1500/start/bios']);
assert.match(shelfRefusal(shared.titles['sms:sonic'], machine)!, /machine's own picture/);
assert.equal(shelfRefusal(shared.titles['sms:wboy'], machine), undefined, 'versions of one title may share a picture');
assert.equal(shelfRefusal(shared.titles['sms:wboyj'], machine), undefined);
assert.equal(shelfRefusal(shared.titles['sms:late'], machine), undefined, 'another frame is another scene');
assert.equal(shelfRefusal(shared.titles['sms:broken'], machine), 'static');
assert.equal(shelfRefusal(undefined, machine), 'not checked');
assert.equal(shelfRefusal(check('error'), machine), 'error');
assert.equal(shelfRefusal(check('runs'), machine), undefined, 'differing from MAME is recorded, not refused');

// A still picture is a failure only when it is not MAME's still picture.
assert.equal(shelfVerdict('exact', 0), 'exact');
assert.equal(shelfVerdict('diverges', 412), 'runs');
assert.equal(shelfVerdict('static', 0), 'exact', "a title waiting on MAME's own still screen");
assert.equal(shelfVerdict('static', 9), 'static');
assert.equal(shelfVerdict('static', undefined), 'static', 'nothing of MAME to compare with');
assert.equal(shelfVerdict('blank', 0), 'blank', 'nothing drawn is never a title');
assert.equal(shelfVerdict('timeout', undefined), 'timeout');

console.log('shelf-evidence.spec: record round trip, machine pictures and refusals passed');
