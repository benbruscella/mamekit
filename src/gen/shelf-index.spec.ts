import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ShelfEvidence, ShelfTitleCheck } from '../games/shelf-evidence.ts';
import { buildShelfIndex, familyOf, writeShelfIndex, type ShelfCatalogEntry, type ShelfIndexInput } from './shelf-index.ts';

const check = (verdict: ShelfTitleCheck['verdict'], picture: string): ShelfTitleCheck =>
  ({ verdict, frame: 1500, input: 'start', mame: '0.289', mamekit: 'abc', checked: '2026-12-06', picture });
const entry = (name: string, description: string, more: Partial<ShelfCatalogEntry> = {}): ShelfCatalogEntry =>
  ({ name, description, year: '1987', publisher: 'Nintendo', ...more });

const entries = [
  entry('zelda', 'The Legend of Zelda (Europe)'),
  entry('zeldau', 'The Legend of Zelda (USA)', { cloneof: 'zelda' }),
  entry('zeldaj', 'Zelda no Densetsu (Japan)', { cloneof: 'zelda', year: '1994' }),
  entry('zeldap', 'The Legend of Zelda (USA, Prototype)', { cloneof: 'zelda' }),
  entry('contra', 'Contra (USA)', { publisher: 'Konami' }),
  entry('nodump', 'No Dump (USA)'),
  entry('unchecked', 'Unchecked (USA)'),
  entry('broken', 'Broken (USA)'),
  entry('mameno', 'MAME Says No (USA)', { supported: 'no' }),
  entry('partial', 'Partly (USA)', { supported: 'partial', parts: 2 }),
  entry('odd', 'Odd Format (USA)'),
  entry('biosa', 'Bios Game A (USA)'),
  entry('biosb', 'Bios Game B (USA)'),
];
const evidence: ShelfEvidence = { target: 'nes', titles: {
  'nes:zelda': check('exact', 'z'),
  'nes:zeldau': check('runs', 'z'),
  'nes:zeldaj': check('static', 'zj'),
  'nes:zeldap': check('exact', 'zp'),
  'nes:contra': check('exact', 'c'),
  'nes:nodump': check('exact', 'n'),
  'nes:broken': check('error', ''),
  'nes:mameno': check('exact', 'm'),
  'nes:partial': check('runs', 'p'),
  'nes:odd': check('exact', 'o'),
  'nes:biosa': check('exact', 'bios'),
  'nes:biosb': check('exact', 'bios'),
  'other:unchecked': check('exact', 'u'),
} };
const input: ShelfIndexInput = {
  list: 'nes', description: 'Nintendo Entertainment System cartridges', interface: 'nes_cart', kind: 'cartridge',
  dumpsKey: 'consoles/nes',
  entries,
  dumps: new Map(entries.filter(e => e.name !== 'nodump').map(e => [e.name, `${e.name}.zip`])),
  evidence,
  art: { zelda: { sticker: 'art/zelda.webp' }, contra: { cart: 'art/contra.webp' } },
  refresh: 60,
  mounts: e => e.name !== 'odd',
};

assert.equal(familyOf({ name: 'zeldau', cloneof: 'zelda' }), 'zelda');
assert.equal(familyOf({ name: 'zelda' }), 'zelda');

// A version is listed when the list has it, the audit holds a verified dump,
// this build can mount it, MAME does not call it broken, and a check against
// MAME passed with a picture that is the title's own.
const index = buildShelfIndex(input);
assert.deepEqual(index.titles.map(title => title.name), ['contra', 'partial', 'zelda'],
  'no dump, no check, a failed check, MAME\'s "no", an unmountable format and the machine\'s own picture are all left off');
const zelda = index.titles.find(title => title.name === 'zelda')!;
assert.deepEqual(zelda.versions.map(version => [version.name, version.check]),
  [['zeldau', 'runs'], ['zelda', 'exact'], ['zeldap', 'exact']],
  'the 60 Hz machine plays the USA set first; the failed Japanese set is not a version; the prototype is last');
assert.equal(zelda.title, 'The Legend of Zelda', 'titled by the version played first, without its set note');
assert.deepEqual(zelda.art, { sticker: 'art/zelda.webp' }, "the parent's art stands in for the default version's");
assert.deepEqual(zelda.versions[0]!.tags, ['USA']);
assert.equal(zelda.versions[0]!.file, 'zeldau.zip');
const partial = index.titles.find(title => title.name === 'partial')!;
assert.equal(partial.versions[0]!.supported, 'partial');
assert.equal(partial.versions[0]!.parts, 2);
assert.equal(partial.art, undefined);
// The same list on a 50 Hz machine defaults to the European parent.
assert.equal(buildShelfIndex({ ...input, refresh: 50 }).titles.find(title => title.name === 'zelda')!.versions[0]!.name, 'zelda');
// A parent with no supported version of its own still gives the family its name.
const orphan = buildShelfIndex({ ...input, dumps: new Map([['zeldau', 'zeldau.zip']]) });
assert.deepEqual(orphan.titles.map(title => [title.name, title.versions.length]), [['zelda', 1]]);
// Nothing checked, nothing listed.
assert.deepEqual(buildShelfIndex({ ...input, evidence: { target: 'nes', titles: {} } }).titles, []);

const outDir = mkdtempSync(join(tmpdir(), 'shelf-index-'));
const listing = writeShelfIndex(outDir, input);
assert.deepEqual(listing, {
  list: 'nes', description: 'Nintendo Entertainment System cartridges', kind: 'cartridge',
  url: 'shelf/nes.json', titles: 3, versions: 5,
});
assert.deepEqual(JSON.parse(readFileSync(join(outDir, 'shelf', 'nes.json'), 'utf8')), index);

console.log('shelf-index.spec: families, default versions, refusals and the written index passed');
