import assert from 'node:assert/strict';
import {
  EMPTY_QUERY, isUnreleased, mediumNoun, orderVersions, placeFromSearch, placeToSearch, queryShelf,
  setNoteTags, shelfFacets, shelfRows, stripSetNote, titleSortKey, versionRegions,
  type ShelfIndex, type ShelfTitle, type ShelfVersion,
} from './shelf.ts';

// --- set notes ---------------------------------------------------------------
assert.equal(stripSetNote('Elite (Firebird)'), 'Elite');
assert.equal(stripSetNote('Zelda (Europe, Rev. A) (Beta)'), 'Zelda');
assert.equal(stripSetNote('(Untitled)'), '(Untitled)', 'a description that is only a note keeps it');
assert.deepEqual(setNoteTags('Zelda (Europe, Rev. A) (Beta)'), ['Europe', 'Rev. A', 'Beta']);
assert.deepEqual(setNoteTags('Pitfall!'), []);
assert.deepEqual(setNoteTags('Ghosts (and) Goblins (USA)'), ['USA'], 'only the trailing notes are tags');
assert.deepEqual(versionRegions({ tags: ['Europe', 'Rev. A', 'USA'] }), ['Europe', 'USA']);
assert.equal(isUnreleased({ tags: ['USA', 'Prototype'] }), true);
assert.equal(isUnreleased({ tags: ['Europe', 'Rev. A'] }), false);
assert.equal(isUnreleased({ tags: ['USA', 'older prototype'] }), true, 'wherever the note says it');
assert.equal(mediumNoun('cassette'), 'cassettes');
assert.equal(mediumNoun('floppy', 1), 'disk');
assert.equal(mediumNoun('cartridge', 1), 'cartridge');

// --- the default version -------------------------------------------------------
// Playing a title plays the finished release from the machine's own region:
// a 60 Hz machine's is the USA set, a 50 Hz machine's the European one, and
// MAME's parent only breaks a tie.
const v = (name: string, ...tags: string[]) => ({ name, tags });
const family = [v('zeldaj', 'Japan'), v('zeldap', 'USA', 'Prototype'), v('zelda', 'Europe'), v('zeldau', 'USA')];
assert.deepEqual(orderVersions(family, 'zelda', 60).map(x => x.name), ['zeldau', 'zeldaj', 'zelda', 'zeldap']);
assert.deepEqual(orderVersions(family, 'zelda', 50).map(x => x.name), ['zelda', 'zeldaj', 'zeldau', 'zeldap']);
assert.deepEqual(orderVersions([v('a1'), v('a')], 'a', 60).map(x => x.name), ['a', 'a1'], 'the parent leads its equals');
assert.deepEqual(orderVersions([v('b1', 'USA'), v('b2', 'USA')], 'b', 60).map(x => x.name), ['b1', 'b2'], "else the list's order");
assert.deepEqual(orderVersions([v('p', 'Prototype')], 'p', 60).map(x => x.name), ['p'], 'a title that is only a prototype still plays');

// --- browsing ----------------------------------------------------------------------
const version = (name: string, description: string, year: string, publisher: string, check: 'exact' | 'runs' = 'exact'): ShelfVersion =>
  ({ name, description, year, publisher, file: `${name}.zip`, check, tags: setNoteTags(description) });
const title = (name: string, text: string, versions: ShelfVersion[]): ShelfTitle =>
  ({ name, title: text, year: versions[0]!.year, publisher: versions[0]!.publisher, versions });
const index: Pick<ShelfIndex, 'titles'> = { titles: [
  title('zelda', 'The Legend of Zelda', [
    version('zeldau', 'The Legend of Zelda (USA)', '1987', 'Nintendo'),
    version('zeldaj', 'Zelda no Densetsu (Japan)', '1994', 'Nintendo', 'runs'),
  ]),
  title('pitfall', 'Pitfall!', [version('pitfall', 'Pitfall!', '1982', 'Activision')]),
  title('elite', 'Élite', [version('elite', 'Élite (Europe)', '1991', 'Imagineer', 'runs')]),
] };
const rows = shelfRows(index);
const names = (query: Partial<typeof EMPTY_QUERY>, kept?: (t: ShelfTitle) => boolean) =>
  queryShelf(rows, { ...EMPTY_QUERY, ...query }, kept).map(match => match.row.title.name);

assert.equal(titleSortKey('The Legend of Zelda'), 'legend of zelda');
assert.deepEqual(names({}), ['elite', 'zelda', 'pitfall'], 'by title, articles and accents aside');
assert.deepEqual(names({ sort: 'year' }), ['pitfall', 'zelda', 'elite']);
assert.deepEqual(names({ sort: 'publisher' }), ['pitfall', 'elite', 'zelda']);
assert.deepEqual(names({ text: 'elite' }), ['elite'], 'a search folds accents');
assert.deepEqual(names({ text: 'nintendo 1987' }), ['zelda'], 'every word must be found');
assert.deepEqual(names({ text: 'galaga' }), []);
// Search matches clones and says which: "densetsu" is only the Japanese set's word.
const clone = queryShelf(rows, { ...EMPTY_QUERY, text: 'densetsu' });
assert.deepEqual(clone.map(match => [match.row.title.name, match.versions]), [['zelda', [1]]]);
assert.equal(queryShelf(rows, { ...EMPTY_QUERY, text: 'zelda' })[0]!.versions, undefined, 'a match on the title names no version');
assert.deepEqual(names({ text: 'zeldaj' }), ['zelda'], 'a short name finds its title');
assert.deepEqual(names({ check: 'runs' }), ['elite', 'zelda']);
assert.deepEqual(names({ check: 'exact' }), ['zelda', 'pitfall']);
assert.deepEqual(names({ publisher: 'Activision' }), ['pitfall']);
assert.deepEqual(names({ decade: '1990' }), ['elite', 'zelda'], "a version's year counts");
assert.deepEqual(names({ region: 'Japan' }), ['zelda']);
assert.deepEqual(names({ kept: true }, t => t.name === 'pitfall'), ['pitfall']);
assert.deepEqual(names({ kept: true }), []);

const facets = shelfFacets(index);
assert.deepEqual(facets.checks, [['exact', 2], ['runs', 2]]);
assert.deepEqual(facets.publishers, [['Activision', 1], ['Imagineer', 1], ['Nintendo', 1]]);
assert.deepEqual(facets.decades, [['1980', 2], ['1990', 2]]);
assert.deepEqual(facets.regions, [['Europe', 1], ['Japan', 1], ['USA', 1]]);

// --- a title's address ----------------------------------------------------------------
assert.equal(placeToSearch({ query: EMPTY_QUERY }), '', 'the bare room has a bare address');
const place = {
  list: 'nes', title: 'zelda', version: 'zeldaj',
  query: { text: 'zelda no', check: 'runs' as const, publisher: 'Nintendo', decade: '1990', region: 'Japan', kept: true, sort: 'year' as const },
};
assert.deepEqual(placeFromSearch(placeToSearch(place)), place, 'a place survives its address');
assert.deepEqual(placeFromSearch('?check=bogus&sort=bogus&cart=1234'), { query: EMPTY_QUERY }, 'unknown values fall back');

console.log('shelf.spec: set notes, default version, search, filters, facets and addresses passed');
