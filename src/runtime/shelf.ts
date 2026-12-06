// The software shelf: one model for every machine that takes software, a
// console's one cartridge list and a computer's several lists alike (#330).
//
// A shelf holds titles, not dumps. A title is a MAME software-list family:
// the parent set and the clones under it (`cloneof`), each a version of the
// same game -- a region, a revision, a prototype, a multi-disk set. Every set
// of the list is on the shelf (#330): the generator (src/gen/shelf-index.ts)
// writes one index per list, and each version says what is known of it --
// whether a verified dump can be fetched, and how its check against MAME came
// out (src/games/shelf-evidence.ts). Nothing here is written per machine.
//
// This module is the pure half: the index's shape, and how a room searches,
// filters and sorts it. The DOM is shelf-browser.ts.

import type { MediumKind } from './shell.ts';

/**
 * How a version's check against MAME came out: its picture is MAME's to the
 * pixel, it runs and differs, or it did not pass.
 */
export type ShelfCheck = 'exact' | 'runs' | 'failed';

/** Whether a version's check against MAME passed. */
export function passedCheck(version: Pick<ShelfVersion, 'check'>): boolean {
  return version.check === 'exact' || version.check === 'runs';
}

/** One set of a title: the parent, or a clone of it. */
export interface ShelfVersion {
  /** software-list short name: "smb3u" */
  name: string;
  /** the list's own description, with its set note: "Super Mario Bros. 3 (USA, Rev. A)" */
  description: string;
  year: string;
  publisher: string;
  /** the verified dump's archive, below the shelf's `dumpsKey`; absent, there is none to fetch */
  file?: string;
  /** absent when the set has not been checked against MAME */
  check?: ShelfCheck;
  /** this build mounts neither its medium nor its format yet */
  unmountable?: true;
  /** what the set note says of this version: ["USA", "Rev. A"] */
  tags: string[];
  /** sides or disks, when more than one */
  parts?: number;
  /** MAME's own verdict on the set, when it is not plain working */
  supported?: 'partial' | 'no';
}

/**
 * The order of `orderVersions`, with what can be played ahead of what cannot:
 * a set with no dump to fetch or no way to mount it last, and ahead of those a
 * set that failed its check or that MAME calls not working.
 */
export function playableFirst<V extends Pick<ShelfVersion, 'file' | 'check' | 'unmountable' | 'supported'>>(
  versions: readonly V[],
): V[] {
  const rank = (version: V): number => !version.file || version.unmountable ? 2
    : version.check === 'failed' || version.supported === 'no' ? 1 : 0;
  return [...versions].sort((a, b) => rank(a) - rank(b));
}

/** One game on the shelf: its versions, the one Play starts first. */
export interface ShelfTitle {
  /** the family's short name: the parent's, whether or not the parent itself is on the shelf */
  name: string;
  /** the default version's description without its set note */
  title: string;
  year: string;
  publisher: string;
  versions: ShelfVersion[];
  /** shelf art under artwork/carts/<list>/: the whole medium, or its label only; and a screen of the game, where one was fetched */
  art?: { cart?: string; sticker?: string; snap?: string };
}

/** shelf/<list>.json */
export interface ShelfIndex {
  list: string;
  description: string;
  interface: string;
  kind: MediumKind;
  /** bucket / .data key the dumps live under: "consoles/nes" */
  dumpsKey: string;
  titles: ShelfTitle[];
}

/** A machine's shelf as its config.json lists it. */
export interface ShelfListing {
  list: string;
  description: string;
  kind: MediumKind;
  /** the index, relative to the machine's data directory */
  url: string;
  titles: number;
  versions: number;
}

/** The medium's noun, for labels: "cassettes", "cartridges", "disks". */
export function mediumNoun(kind: MediumKind, count = 2): string {
  const noun = kind === 'cassette' ? 'cassette'
    : kind === 'floppy' ? 'disk'
      : kind === 'quickload' ? 'program'
        : 'cartridge';
  return count === 1 ? noun : `${noun}s`;
}

/** A description without its trailing set note: "Elite (Firebird)" -> "Elite". */
export function stripSetNote(description: string): string {
  return description.replace(/(\s*\([^()]*\))+\s*$/, '').trim() || description;
}

/**
 * What a description's set notes say, in order: "Zelda (Europe, Rev. A)
 * (Beta)" -> ["Europe", "Rev. A", "Beta"].
 */
export function setNoteTags(description: string): string[] {
  const notes = /((?:\s*\([^()]*\))+)\s*$/.exec(description)?.[1] ?? '';
  return [...notes.matchAll(/\(([^()]*)\)/g)]
    .flatMap(match => match[1]!.split(','))
    .map(tag => tag.trim())
    .filter(Boolean);
}

const REGIONS = ['World', 'USA', 'Europe', 'Japan', 'Asia', 'Korea', 'Brazil', 'Australia', 'Canada',
  'France', 'Germany', 'Spain', 'Italy', 'Netherlands', 'Sweden', 'UK', 'China', 'Taiwan', 'Hong Kong'];

/** The regions a version's tags name, in the tags' order. */
export function versionRegions(version: Pick<ShelfVersion, 'tags'>): string[] {
  return version.tags.filter(tag => REGIONS.includes(tag));
}

/** A version that is not a finished release: a prototype, a hack, a pirate, a demo. */
export function isUnreleased(version: Pick<ShelfVersion, 'tags'>): boolean {
  return version.tags.some(tag => /\b(prototype|proto|beta|alpha|demo|sample|hack|pirate|bootleg|unl|unlicensed|homebrew|aftermarket)\b/i.test(tag));
}

/**
 * The order a title's versions are offered in, the default first: the
 * finished releases before the rest, of those the ones from a region the
 * machine's picture rate belongs to (a 50 Hz machine is a European one), the
 * parent before its clones, then the list's own order.
 */
export function orderVersions<V extends Pick<ShelfVersion, 'name' | 'tags'>>(
  versions: readonly V[],
  parent: string,
  refresh: number,
): V[] {
  const home = refresh > 0 && refresh < 55 ? ['Europe', 'World', 'UK', 'Australia'] : ['USA', 'World', 'Japan'];
  const regionRank = (version: V): number => {
    const regions = versionRegions(version);
    if (!regions.length) return home.length;
    const ranks = regions.map(region => home.indexOf(region)).filter(rank => rank >= 0);
    return ranks.length ? Math.min(...ranks) : home.length + 1;
  };
  const rank = (version: V): number[] => [
    isUnreleased(version) ? 1 : 0,
    regionRank(version),
    version.name === parent ? 0 : 1,
  ];
  return versions.map((version, index) => ({ version, index, rank: rank(version) }))
    .sort((a, b) => a.rank[0]! - b.rank[0]! || a.rank[1]! - b.rank[1]! || a.rank[2]! - b.rank[2]! || a.index - b.index)
    .map(entry => entry.version);
}

// --- browsing -------------------------------------------------------------------------

export type ShelfSort = 'title' | 'year' | 'publisher';

export interface ShelfQuery {
  /** free text: every word must be found in the title or one of its versions */
  text: string;
  /** '' for any */
  check: '' | ShelfCheck | 'unchecked';
  publisher: string;
  /** a decade's first year as text ("1980"), or '' */
  decade: string;
  region: string;
  /** only titles this browser keeps a version of */
  kept: boolean;
  sort: ShelfSort;
}

export const EMPTY_QUERY: ShelfQuery = { text: '', check: '', publisher: '', decade: '', region: '', kept: false, sort: 'title' };

/** A title prepared for searching: its words, and each version's. */
export interface ShelfRow {
  title: ShelfTitle;
  /** lower-cased text of the title and every version */
  haystack: string;
  /** each version's own lower-cased text, in `title.versions` order */
  versionText: string[];
  sortKey: string;
}

const fold = (text: string): string => text.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase();

/** The key a title sorts by: no leading article, no punctuation. */
export function titleSortKey(title: string): string {
  return fold(title).replace(/^(the|a|an)\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

export function shelfRows(index: Pick<ShelfIndex, 'titles'>): ShelfRow[] {
  return index.titles.map(title => {
    const versionText = title.versions.map(version =>
      fold(`${version.description} ${version.publisher} ${version.year} ${version.name}`));
    return {
      title,
      versionText,
      haystack: `${fold(`${title.title} ${title.publisher} ${title.year} ${title.name}`)} ${versionText.join(' ')}`,
      sortKey: titleSortKey(title.title),
    };
  });
}

const decadeOf = (year: string): string => /^\d{3}/.test(year) ? `${year.slice(0, 3)}0` : '';

/** A match: the title, and the versions the search text found when it found fewer than all. */
export interface ShelfMatch {
  row: ShelfRow;
  /** indices into `row.title.versions` the text matched, when the title's own text did not */
  versions?: number[];
  /** how near a text search landed: 0 the title's own name, 1 its publisher, year or set, 2 a version only */
  rank?: number;
}

/**
 * The titles a query leaves, in its order. Search matches clones too: a word
 * only a version carries ("japan", "rev. a", a short name) finds the title
 * and says which versions held it.
 */
export function queryShelf(
  rows: readonly ShelfRow[],
  query: ShelfQuery,
  kept: (title: ShelfTitle) => boolean = () => false,
): ShelfMatch[] {
  const words = fold(query.text).split(/\s+/).filter(Boolean);
  const matches: ShelfMatch[] = [];
  for (const row of rows) {
    const { title } = row;
    if (query.check && !title.versions.some(version => (version.check ?? 'unchecked') === query.check)) continue;
    if (query.publisher && !title.versions.some(version => version.publisher === query.publisher)) continue;
    if (query.decade && !title.versions.some(version => decadeOf(version.year) === query.decade)) continue;
    if (query.region && !title.versions.some(version => versionRegions(version).includes(query.region))) continue;
    if (query.kept && !kept(title)) continue;
    if (!words.length) { matches.push({ row }); continue; }
    if (!words.every(word => row.haystack.includes(word))) continue;
    const own = fold(`${title.title} ${title.publisher} ${title.year} ${title.name}`);
    if (words.every(word => own.includes(word))) {
      const name = fold(title.title);
      matches.push({ row, rank: words.every(word => name.includes(word)) ? 0 : 1 });
      continue;
    }
    const versions = row.versionText
      .map((text, index) => words.every(word => text.includes(word) || own.includes(word)) ? index : -1)
      .filter(index => index >= 0);
    matches.push(versions.length && versions.length < title.versions.length ? { row, versions, rank: 2 } : { row, rank: 2 });
  }
  const by: Record<ShelfSort, (match: ShelfMatch) => string> = {
    title: match => match.row.sortKey,
    year: match => `${match.row.title.year || '9999'} ${match.row.sortKey}`,
    publisher: match => `${fold(match.row.title.publisher) || '￿'} ${match.row.sortKey}`,
  };
  const key = by[query.sort];
  return matches.map(match => ({ match, key: key(match) }))
    // What was searched for by name comes first: "mario" is Super Mario Bros.
    // before a title whose pirate version alone carries the word.
    .sort((a, b) => (a.match.rank ?? 0) - (b.match.rank ?? 0) || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
    .map(entry => entry.match);
}

/** What a shelf's filters can be set to, each with how many titles it leaves. */
export interface ShelfFacets {
  checks: [ShelfCheck | 'unchecked', number][];
  publishers: [string, number][];
  decades: [string, number][];
  regions: [string, number][];
}

export function shelfFacets(index: Pick<ShelfIndex, 'titles'>): ShelfFacets {
  const count = <K extends string>(values: (title: ShelfTitle) => Iterable<K>): Map<K, number> => {
    const counts = new Map<K, number>();
    for (const title of index.titles) {
      for (const value of new Set(values(title))) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return counts;
  };
  const byCount = <K extends string>(counts: Map<K, number>): [K, number][] =>
    [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const byName = <K extends string>(counts: Map<K, number>): [K, number][] =>
    [...counts].sort((a, b) => a[0].localeCompare(b[0]));
  return {
    checks: byCount(count(title => title.versions.map(version => version.check ?? 'unchecked'))),
    publishers: byName(count(title => title.versions.map(version => version.publisher).filter(Boolean))),
    decades: byName(count(title => title.versions.map(version => decadeOf(version.year)).filter(Boolean))),
    regions: byCount(count(title => title.versions.flatMap(versionRegions))),
  };
}

// --- a title's address ------------------------------------------------------------------

/**
 * The room's place as its address carries it, so a title has a stable URL
 * and coming back from a game lands where the visitor left: the list, the
 * query, and the title opened or played.
 */
export interface ShelfPlace {
  list?: string;
  /** the title opened: its family name */
  title?: string;
  /** the version of it, when not the default */
  version?: string;
  /** the visitor's own files in place of the list: all of them, or those played, latest first */
  view?: 'collection' | 'recent';
  query: ShelfQuery;
}

export function placeToSearch(place: ShelfPlace): string {
  const params = new URLSearchParams();
  if (place.list) params.set('list', place.list);
  if (place.title) params.set('title', place.title);
  if (place.version) params.set('version', place.version);
  if (place.view) params.set('view', place.view);
  const { query } = place;
  if (query.text) params.set('q', query.text);
  if (query.check) params.set('check', query.check);
  if (query.publisher) params.set('publisher', query.publisher);
  if (query.decade) params.set('decade', query.decade);
  if (query.region) params.set('region', query.region);
  if (query.kept) params.set('kept', '1');
  if (query.sort !== 'title') params.set('sort', query.sort);
  const text = params.toString();
  return text ? `?${text}` : '';
}

export function placeFromSearch(search: string): ShelfPlace {
  const params = new URLSearchParams(search);
  const check = params.get('check');
  const sort = params.get('sort');
  const view = params.get('view');
  return {
    ...(view === 'collection' || view === 'recent' ? { view } : {}),
    ...(params.get('list') ? { list: params.get('list')! } : {}),
    ...(params.get('title') ? { title: params.get('title')! } : {}),
    ...(params.get('version') ? { version: params.get('version')! } : {}),
    query: {
      text: params.get('q') ?? '',
      check: check === 'exact' || check === 'runs' || check === 'failed' || check === 'unchecked' ? check : '',
      publisher: params.get('publisher') ?? '',
      decade: params.get('decade') ?? '',
      region: params.get('region') ?? '',
      kept: params.get('kept') === '1',
      sort: sort === 'year' || sort === 'publisher' ? sort : 'title',
    },
  };
}

/**
 * A list's most released titles first: the ones MAME's list holds the most
 * versions of. Regional releases, revisions and reissues pile up on the games
 * that sold, so this is the shelf's own measure of what was famous.
 */
export function mostReleased<T extends { versions: readonly unknown[] }>(titles: readonly T[], count: number): T[] {
  return [...titles].sort((a, b) => b.versions.length - a.versions.length).slice(0, count);
}
