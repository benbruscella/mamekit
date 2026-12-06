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

// Every set the list holds is on the shelf (#330). A version says whether a
// verified dump can be fetched, whether this build mounts it, what MAME says of
// it and how its check came out; none of that hides it.
const index = buildShelfIndex(input);
assert.deepEqual(index.titles.map(title => title.name),
  ['biosa', 'biosb', 'broken', 'contra', 'mameno', 'nodump', 'odd', 'partial', 'zelda', 'unchecked']);
assert.equal(index.titles.reduce((sum, title) => sum + title.versions.length, 0), entries.length);
const only = (name: string) => index.titles.find(title => title.name === name)!.versions[0]!;
assert.equal(only('unchecked').check, undefined, "another list's check is not this set's");
assert.equal(only('broken').check, 'failed');
assert.equal(only('biosa').check, 'failed', "the machine's own picture is not the title's");
assert.equal(only('nodump').file, undefined);
assert.equal(only('nodump').check, 'exact');
assert.equal(only('odd').unmountable, true);
assert.equal(only('mameno').supported, 'no');
const zelda = index.titles.find(title => title.name === 'zelda')!;
assert.deepEqual(zelda.versions.map(version => [version.name, version.check]),
  [['zeldau', 'runs'], ['zelda', 'exact'], ['zeldap', 'exact'], ['zeldaj', 'failed']],
  'the 60 Hz machine plays the USA set first; the prototype is after the releases and the failed set last');
assert.equal(zelda.title, 'The Legend of Zelda', 'titled by the version played first, without its set note');
assert.deepEqual(zelda.art, { sticker: 'art/zelda.webp' }, "the parent's art stands in for the default version's");
assert.deepEqual(zelda.versions[0]!.tags, ['USA']);
assert.equal(zelda.versions[0]!.file, 'zeldau.zip');
assert.equal(only('partial').supported, 'partial');
assert.equal(only('partial').parts, 2);
assert.equal(index.titles.find(title => title.name === 'partial')!.art, undefined);
// The same list on a 50 Hz machine defaults to the European parent.
assert.equal(buildShelfIndex({ ...input, refresh: 50 }).titles.find(title => title.name === 'zelda')!.versions[0]!.name, 'zelda');
// A set with a dump to fetch is played ahead of those without one.
const lone = buildShelfIndex({ ...input, dumps: new Map([['zelda', 'zelda.zip']]) });
assert.equal(lone.titles.find(title => title.name === 'zelda')!.versions[0]!.name, 'zelda');
// Nothing checked and nothing dumped, still listed.
const bare = buildShelfIndex({ ...input, dumps: new Map(), evidence: { target: 'nes', titles: {} } });
assert.equal(bare.titles.length, index.titles.length);

const outDir = mkdtempSync(join(tmpdir(), 'shelf-index-'));
const listing = writeShelfIndex(outDir, input);
assert.deepEqual(listing, {
  list: 'nes', description: 'Nintendo Entertainment System cartridges', kind: 'cartridge',
  url: 'shelf/nes.json', titles: 10, versions: 13,
});
assert.deepEqual(JSON.parse(readFileSync(join(outDir, 'shelf', 'nes.json'), 'utf8')), index);

console.log('shelf-index.spec: families, default versions, refusals and the written index passed');
