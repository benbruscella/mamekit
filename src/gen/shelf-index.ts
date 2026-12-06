// A machine's shelf index: the titles of one software list, the same artifact
// for a console's cartridges and a computer's tapes and disks (#330).
// shelf/<list>.json beside the machine.
//
// Every set MAME's list holds is on it. Three sources, none of them a list
// written for a machine:
//   - MAME's software list (the catalogue, and `cloneof` for the families);
//   - the local dump audit (which sets the library holds a verified dump of,
//     and so which a web search can fetch);
//   - the recorded checks against MAME (src/games/shelf-evidence.ts).
// The last two hide nothing: a version says whether it can be fetched and how
// its check came out. A title is a family of versions.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  machinePictures, shelfRefusal, type ShelfEvidence,
} from '../games/shelf-evidence.ts';
import {
  orderVersions, playableFirst, setNoteTags, stripSetNote,
  type ShelfIndex, type ShelfListing, type ShelfTitle, type ShelfVersion,
} from '../runtime/shelf.ts';
import type { MediumKind } from '../runtime/shell.ts';

/** A catalogue entry, as far as the shelf reads it (src/kg/softlist.ts). */
export interface ShelfCatalogEntry {
  name: string;
  description: string;
  year: string;
  publisher: string;
  cloneof?: string;
  supported?: 'no' | 'partial';
  parts?: number;
}

export interface ShelfIndexInput {
  list: string;
  description: string;
  interface: string;
  kind: MediumKind;
  dumpsKey: string;
  entries: readonly ShelfCatalogEntry[];
  /** verified dumps on hand: short name -> archive below `dumpsKey` */
  dumps: ReadonlyMap<string, string>;
  evidence: ShelfEvidence;
  /** shelf art by short name (src/gen/cart-art.ts) */
  art?: Readonly<Record<string, { cart?: string; sticker?: string }>>;
  /** the machine's picture rate, for which region's version is the default */
  refresh: number;
  /** a set this build cannot mount at all (a format no transport reads) */
  mounts?: (entry: ShelfCatalogEntry) => boolean;
}

/** The family a set belongs to: its parent's short name, or its own. */
export function familyOf(entry: Pick<ShelfCatalogEntry, 'name' | 'cloneof'>): string {
  return entry.cloneof ?? entry.name;
}

export function buildShelfIndex(input: ShelfIndexInput): ShelfIndex {
  const byName = new Map(input.entries.map(entry => [entry.name, entry]));
  const prefix = `${input.list}:`;
  const machine = machinePictures(input.evidence, key => {
    const entry = key.startsWith(prefix) ? byName.get(key.slice(prefix.length)) : undefined;
    return entry ? `${input.list}:${familyOf(entry)}` : key;
  });
  const families = new Map<string, { entry: ShelfCatalogEntry; version: ShelfVersion }[]>();
  for (const entry of input.entries) {
    const file = input.dumps.get(entry.name);
    const check = input.evidence.titles[`${input.list}:${entry.name}`];
    const version: ShelfVersion = {
      name: entry.name,
      description: entry.description,
      year: entry.year,
      publisher: entry.publisher,
      ...(file ? { file } : {}),
      ...(check ? {
        check: shelfRefusal(check, machine) !== undefined ? 'failed' as const
          : check.verdict === 'exact' ? 'exact' as const : 'runs' as const,
      } : {}),
      ...(input.mounts && !input.mounts(entry) ? { unmountable: true as const } : {}),
      tags: setNoteTags(entry.description),
      ...(entry.parts && entry.parts > 1 ? { parts: entry.parts } : {}),
      ...(entry.supported ? { supported: entry.supported } : {}),
    };
    const family = familyOf(entry);
    families.set(family, [...families.get(family) ?? [], { entry, version }]);
  }
  const titles: ShelfTitle[] = [];
  for (const [family, members] of families) {
    const versions = playableFirst(orderVersions(members.map(member => member.version), family, input.refresh));
    const head = versions[0]!;
    // The art of the version played first, else the parent's, else any version's.
    const art = [head.name, family, ...versions.map(version => version.name)]
      .map(name => input.art?.[name]).find(Boolean);
    titles.push({
      name: family,
      title: stripSetNote(head.description),
      year: head.year,
      publisher: head.publisher,
      versions,
      ...(art ? { art } : {}),
    });
  }
  titles.sort((a, b) => a.title.localeCompare(b.title) || a.name.localeCompare(b.name));
  return {
    list: input.list,
    description: input.description,
    interface: input.interface,
    kind: input.kind,
    dumpsKey: input.dumpsKey,
    titles,
  };
}

/** Write shelf/<list>.json and return how config.json lists it. */
export function writeShelfIndex(outDir: string, input: ShelfIndexInput): ShelfListing {
  const index = buildShelfIndex(input);
  mkdirSync(join(outDir, 'shelf'), { recursive: true });
  // compact on purpose: a full list is thousands of versions
  writeFileSync(join(outDir, 'shelf', `${input.list}.json`), JSON.stringify(index));
  return {
    list: input.list,
    description: input.description,
    kind: input.kind,
    url: `shelf/${input.list}.json`,
    titles: index.titles.length,
    versions: index.titles.reduce((sum, title) => sum + title.versions.length, 0),
  };
}
