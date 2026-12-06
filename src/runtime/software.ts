// Software room (issue #101): the shelf behind a computer tile on the boot
// menu. A console has one cartridge list; a computer's software arrives on
// several media -- the C64 driver declares cartridge, cassette, two floppy and
// a quickload list -- so this room is one shelf per generated software list,
// browsed by medium.
//
// Same video-store aesthetic as console.ts (palette copied, not imported).
// Nothing here is machine-specific: which shelves exist, what each holds, the
// image extensions it accepts and whether the generated board can mount the
// medium all come from config.json's `software` block, which the generator
// derived from the driver's SOFTWARE_LIST declarations, the hash/*.xml lists
// and the board's own device composition.
//
// A set the visitor fetches or drops is kept in their own browser exactly as
// a console cartridge is (cartstore.ts), as the zip it arrived in, so a
// two-sided tape stays one thing. Playing it hands runShell() the images the
// set holds; the shell's own transport controls mount them at power-on and
// the machine's firmware is asked for the way any romset is.

import {
  requiredRomRegions, runShell, storedRomFiles, type MountedImage, type ShellConfig, type SoftwareShelf,
} from './shell.ts';
import { openRomStore } from './romstore.ts';
import { firmwareSets as firmwareStatus, holdsFirmware, type FirmwareSet } from './firmware-status.ts';
import { openCartStore, type CartRecord } from './cartstore.ts';
import { readZip, crc32 } from './zip.ts';
import { fetchRomBytes, machineSetDir, machineSetKeys } from './rom-source.ts';
import { wrapCartTitle } from './console.ts';
import { artworkSources } from './artwork-source.ts';
import { emptyMediaSlots, softwarePart, withoutSlotFirmware } from './title-start.ts';
import { chooseVersion, versionFilters, versionLabel, type MachineVersion } from './machine-versions.ts';
import { runRoom, type OwnedItem, type RoomApi } from './room.ts';
import { mediumNoun, type ShelfIndex, type ShelfListing, type ShelfTitle } from './shelf.ts';
import { machineUrl, sectionsOf } from './topbar.ts';

export { mediumNoun };

const GOLD = '#f2c200';
const MAX_SET = 16 * 1024 * 1024; // a disk image set; no tape or cart is near it

/** the generated catalogue, as the room reads it (src/kg/softlist.ts writes it) */
export interface SoftRom {
  size: number; crc: string; offset: number; file?: string;
  /** a cartridge chip's dataarea */
  area?: string;
  /** where MAME reads the chip again from its start (`loadflag="reload"`) */
  reloads?: { offset: number; size: number }[];
}
export interface SoftEntry {
  name: string;
  description: string;
  year: string;
  publisher: string;
  cloneof?: string;
  slot: string;
  prg: { size: number; roms: SoftRom[] };
  supported?: 'no' | 'partial';
  parts?: number;
  /** MAME's note on starting the set: `Commodore: Load "JINGLE",8,1` */
  usage?: string;
  /** the video standard the list says the set was made for (`<info name="video">`) */
  video?: string;
  /** the title's own start command, from its usage note, over its shelf's */
  start?: string;
  /** each cartridge dataarea's declared size ("roml": 8192) */
  areas?: Record<string, number>;
  /** chips of a side dataarea the slot reads by name (an SNES DSP's `addon`), after the program in a flat image */
  extra?: SoftRom[];
  /** the part's other features: a C64 cartridge's `exrom` and `game` */
  features?: Record<string, string>;
  /** configuration switches the title's note asks for (software-shelves usageSwitches) */
  switches?: { port: string; mask: number; value: number }[];
}
export interface SoftCatalog {
  list: string;
  description: string;
  interface: string;
  entries: SoftEntry[];
  crcIndex: Record<string, number[]>;
}

/** games.json manifest entry (the fields the room shows in the header) */
interface MenuEntry {
  game: string;
  kind?: string;
  dataPath?: string;
  /** MAME's parent machine, for a regional version */
  cloneof?: string;
  fullname: string;
  year: string;
  manufacturer: string;
  supported?: boolean;
  /** a compiled but unfinished machine the development build exposes */
  preview?: boolean;
  driverFile?: string;
  /** the artwork tree holds a photograph of the machine (media/computers) */
  hasPhoto?: boolean;
}

const hex8 = (n: number) => n.toString(16).padStart(8, '0');
const esc = (s: string) => s.replace(/[&<>]/g, c => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;'));
const stripSet = (s: string) => s.replace(/\s*\(.*\)$/, '');

function el(tag: string, css: string): HTMLElement {
  const e = document.createElement(tag);
  e.style.cssText = css;
  return e;
}

function artHash(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  return hash >>> 0;
}

// --- inline-SVG media artwork ---------------------------------------------------
// One 200x250 tile for every medium so a mixed shelf lines up; the drawing
// inside is the medium's own silhouette. None carries a wordmark, logo or
// likeness of any product -- they are the industrial features that make a
// tape, a disk and a cartridge readable at 200px.

export type MediaState = 'catalog' | 'available' | 'owned' | 'display';

const TILE_W = 200;
const TILE_H = 250;

interface MediaArt {
  title: string;
  sub: string;
  state: MediaState;
  /** deterministic label art key: the set's short name */
  artKey: string;
  /** the zip this set is, or would be */
  code?: string;
  /** MAME's own verdict, when the list marks the set */
  supported?: 'no' | 'partial';
  /** number of sides / disks, when more than one */
  parts?: number;
}

function labelText(o: MediaArt, x: number, y: number, wrap: number, size: number, dim: boolean): string {
  const lines = wrapCartTitle(o.title, wrap);
  const titleColor = dim ? '#8b8b86' : '#181818';
  const subColor = dim ? '#7a7a75' : '#5f5744';
  const title = lines.map((line, index) =>
    `<text x="${x}" y="${y + index * (size + 3)}" font-family="ui-sans-serif,system-ui,sans-serif" font-size="${size}" font-weight="800" fill="${titleColor}">${esc(line)}</text>`).join('');
  const sub = `<text x="${x}" y="${y + lines.length * (size + 3) + 1}" font-family="ui-sans-serif,system-ui,sans-serif" font-size="9" font-weight="600" fill="${subColor}">${esc(o.sub.length > 26 ? `${o.sub.slice(0, 25).trimEnd()}…` : o.sub)}</text>`;
  return title + sub;
}

function stripeFor(o: MediaArt, hue: number): string {
  return o.state === 'owned' ? '#2f6bd8'
    : o.state === 'display' ? '#8f8f8f'
      : `hsl(${hue} 62% 46%)`;
}

/** A compact cassette: shell, window with two reels, label across the top. */
function cassetteSvg(o: MediaArt, hue: number, dim: boolean): string {
  const stripe = stripeFor(o, hue);
  const body = dim ? '#3a3a3f' : '#2b2b30';
  return `
    <rect x="8" y="60" width="184" height="128" rx="8" fill="${body}" stroke="#101014" stroke-width="2"/>
    <rect x="12" y="64" width="176" height="120" rx="6" fill="none" stroke="rgba(255,255,255,.08)"/>
    <!-- label, printed on the shell's upper half -->
    <rect data-label-bg x="20" y="70" width="160" height="56" rx="3" fill="#f4f1e7"/>
    <rect x="20" y="70" width="160" height="8" fill="${stripe}"/>
    ${labelText(o, 26, 96, 22, 11, dim)}
    <!-- window and reels -->
    <rect x="42" y="134" width="116" height="34" rx="6" fill="#111318" stroke="#0a0b0e"/>
    <circle cx="72" cy="151" r="12" fill="#e9e6dd"/><circle cx="72" cy="151" r="5" fill="#2b2b30"/>
    <circle cx="128" cy="151" r="12" fill="#e9e6dd"/><circle cx="128" cy="151" r="5" fill="#2b2b30"/>
    <rect x="86" y="147" width="28" height="8" rx="2" fill="#6d5f3a"/>
    <!-- screw holes and the capstan cut-outs on the base edge -->
    <circle cx="20" cy="178" r="2.2" fill="#0d0d10"/><circle cx="180" cy="178" r="2.2" fill="#0d0d10"/>
    <rect x="60" y="180" width="8" height="8" fill="#0d0d10"/><rect x="132" y="180" width="8" height="8" fill="#0d0d10"/>
    ${o.parts && o.parts > 1 ? `<text x="176" y="180" text-anchor="end" font-family="ui-monospace,monospace" font-size="8" font-weight="800" fill="#c9c9d1">×${o.parts}</text>` : ''}`;
}

/** A 5.25" floppy: black sleeve, hub ring, read window, label at the top. */
function floppySvg(o: MediaArt, hue: number, dim: boolean): string {
  const stripe = stripeFor(o, hue);
  const body = dim ? '#2c2c31' : '#1c1c21';
  return `
    <rect x="12" y="32" width="176" height="176" rx="4" fill="${body}" stroke="#0a0a0d" stroke-width="2"/>
    <!-- label -->
    <rect data-label-bg x="24" y="42" width="152" height="62" rx="2" fill="#f4f1e7"/>
    <rect x="24" y="42" width="152" height="8" fill="${stripe}"/>
    ${labelText(o, 30, 68, 21, 11, dim)}
    <!-- hub -->
    <circle cx="100" cy="150" r="28" fill="#0c0c0f"/>
    <circle cx="100" cy="150" r="16" fill="#3a3a41"/>
    <circle cx="100" cy="150" r="5" fill="#0c0c0f"/>
    <!-- head window and the write-protect notch -->
    <rect x="90" y="182" width="20" height="24" rx="3" fill="#3a3a41"/>
    <rect x="182" y="120" width="8" height="14" fill="#0b0b0e"/>
    <line x1="100" y1="150" x2="100" y2="150" stroke="none"/>
    ${o.parts && o.parts > 1 ? `<text x="172" y="200" text-anchor="end" font-family="ui-monospace,monospace" font-size="8" font-weight="800" fill="#c9c9d1">×${o.parts}</text>` : ''}`;
}

/** A computer cartridge: wide flat shell with a full-face label. */
function cartridgeSvg(o: MediaArt, hue: number, dim: boolean): string {
  const stripe = stripeFor(o, hue);
  const body = dim ? '#3b3a38' : '#2a2927';
  return `
    <path d="M22 44 h156 a6 6 0 0 1 6 6 v112 a6 6 0 0 1 -6 6 h-18 l-6 14 h-108 l-6 -14 h-18 a6 6 0 0 1 -6 -6 v-112 a6 6 0 0 1 6 -6 z" fill="${body}" stroke="#0e0d0c" stroke-width="2"/>
    <rect data-label-bg x="34" y="56" width="132" height="98" rx="3" fill="#f4f1e7"/>
    <rect x="34" y="56" width="132" height="10" fill="${stripe}"/>
    ${labelText(o, 40, 86, 18, 12, dim)}
    <!-- edge connector -->
    <rect x="52" y="180" width="96" height="6" fill="#b89a3c"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${54 + i * 8}" y="180" width="1.2" height="6" fill="#6a5720"/>`).join('')}`;
}

/** A quickload: the program listing itself, a sheet with a fanfold edge. */
function listingSvg(o: MediaArt, hue: number, dim: boolean): string {
  const stripe = stripeFor(o, hue);
  return `
    <rect x="30" y="34" width="140" height="180" rx="3" fill="${dim ? '#d9d7cf' : '#f4f1e7'}" stroke="#a9a390"/>
    ${Array.from({ length: 9 }, (_, i) => `<circle cx="38" cy="${46 + i * 20}" r="2.2" fill="#b8b3a2"/><circle cx="162" cy="${46 + i * 20}" r="2.2" fill="#b8b3a2"/>`).join('')}
    <rect data-label-bg x="48" y="44" width="104" height="40" fill="none"/>
    <rect x="48" y="44" width="104" height="6" fill="${stripe}"/>
    ${labelText(o, 50, 66, 16, 10, dim)}
    ${Array.from({ length: 8 }, (_, i) => `<rect x="50" y="${100 + i * 13}" width="${60 + ((artHash(o.artKey + i) >>> 4) % 40)}" height="4" rx="1" fill="#9a9483"/>`).join('')}`;
}

/** The drawn tile for one set, by the medium its shelf holds. */
export function mediaSvg(kind: SoftwareShelf['kind'], o: MediaArt): string {
  const hash = artHash(o.artKey || o.title);
  const hue = hash % 360;
  const dim = o.state === 'display';
  const inner = kind === 'cassette' ? cassetteSvg(o, hue, dim)
    : kind === 'floppy' ? floppySvg(o, hue, dim)
      : kind === 'quickload' ? listingSvg(o, hue, dim)
        : cartridgeSvg(o, hue, dim);
  const seal = o.state === 'available' || o.state === 'owned'
    ? `<circle cx="178" cy="34" r="12" fill="${o.state === 'owned' ? '#2f6bd8' : '#37a24b'}" stroke="#fff" stroke-width="2"/>
       <text x="178" y="39" text-anchor="middle" font-family="ui-sans-serif,sans-serif" font-size="14" font-weight="900" fill="#fff">✓</text>`
    : '';
  const verdict = o.supported
    ? `<rect x="14" y="222" width="${o.supported === 'no' ? 96 : 84}" height="16" rx="3" fill="${o.supported === 'no' ? '#7a2a2a' : '#6b5520'}"/>
       <text x="${o.supported === 'no' ? 62 : 56}" y="234" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" font-weight="800" fill="#f4e6e6" letter-spacing=".6">${o.supported === 'no' ? 'MAME: NOT WORKING' : 'MAME: PARTIAL'}</text>`
    : '';
  const code = o.code
    ? `<text x="186" y="240" text-anchor="end" font-family="ui-monospace,monospace" font-size="8.5" font-weight="700" fill="#8a8fb0">${esc(o.code.length > 26 ? `…${o.code.slice(-25)}` : o.code)}</text>`
    : '';
  return `<svg viewBox="0 0 ${TILE_W} ${TILE_H}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" data-medium="${kind}">
    ${inner}${seal}${verdict}${code}
  </svg>`;
}

// --- identification ----------------------------------------------------------------

export interface IdentifiedSet {
  list: string;
  entry: SoftEntry;
  /** how many of the set's images the zip actually held */
  matched: number;
}

/**
 * Which catalogued set a zip's members are, by crc. A set is the software
 * list's own unit: every side of a tape or disk of a game is a member of one
 * zip, matched chip for chip the way a console cartridge set is. The catalog
 * whose entry matches the most members wins; a member matching nothing is
 * fine -- sets carry notes and manuals too.
 */
export function identifySet(
  members: Map<string, Uint8Array>,
  catalogs: Iterable<SoftCatalog>,
  /** the set the archive was filed as, taken of two sets with the same images */
  prefer?: string,
): IdentifiedSet | null {
  // A merged set (MAME's own layout) holds the parent's images at its root
  // and each clone's under a folder of the clone's name: mminer.zip carries
  // `mminers/manic miner (software projects) - side 1.tzx` beside its own
  // tape. The root is the set the zip is named for, so it is identified by
  // that alone when its root holds anything a list names.
  const catalogList = [...catalogs];
  const root = new Map([...members].filter(([name]) => !name.includes('/')));
  if (root.size && root.size < members.size) {
    const parent = identifyMembers(root, catalogList, prefer);
    if (parent) return parent;
  }
  return identifyMembers(members, catalogList, prefer);
}

function identifyMembers(
  members: Map<string, Uint8Array>,
  catalogs: readonly SoftCatalog[],
  prefer?: string,
): IdentifiedSet | null {
  const crcs = new Set([...members.values()].map(bytes => hex8(crc32(bytes))));
  let best: IdentifiedSet | null = null;
  for (const catalog of catalogs) {
    const hits = new Map<number, number>();
    for (const crc of crcs) {
      for (const index of catalog.crcIndex[crc] ?? []) hits.set(index, (hits.get(index) ?? 0) + 1);
    }
    // crcIndex only names the first image; count the rest by walking the entry
    for (const [index] of hits) {
      const entry = catalog.entries[index]!;
      const matched = entry.prg.roms.filter(rom => crcs.has(rom.crc)).length;
      if (!best || matched > best.matched || (matched === best.matched && entry.name === prefer && best.entry.name !== prefer)) {
        best = { list: catalog.list, entry, matched };
      }
    }
  }
  return best;
}

/**
 * The images inside a set the shell can mount, by the shelf's extensions. The
 * list's own order is kept where the catalog names the files, so side 1 is
 * offered before side 2.
 */
/**
 * Whether a catalogued set holds an image the shelf's transport reads. A
 * shelf lists the image formats its drive reads (software-shelves), and a
 * list can still carry sets in another one: the C64's misc disks include a
 * `.img` its 1541 cannot read, which used to boot with the drive empty.
 */
export function entryPlayable(entry: Pick<SoftEntry, 'prg'>, shelf: Pick<SoftwareShelf, 'extensions' | 'imageDevice'>): boolean {
  // A cartridge is read area by area into its slot, not as an image file.
  if (shelf.imageDevice) return entry.prg.roms.some(rom => rom.area);
  return entry.prg.roms.some(rom => {
    const extension = rom.file?.includes('.') ? rom.file.split('.').pop()!.toLowerCase() : '';
    return Boolean(extension) && shelf.extensions.includes(extension);
  });
}

export function mountableImages(
  members: Map<string, Uint8Array>,
  extensions: readonly string[],
  entry?: SoftEntry,
): MountedImage[] {
  const accepted = new Set(extensions.map(extension => extension.toLowerCase()));
  const images = [...members.entries()]
    .filter(([name, bytes]) => bytes.length > 0 && accepted.has(name.split('.').pop()!.toLowerCase()))
    .map(([name, bytes]) => ({ name: name.split('/').pop() ?? name, bytes }));
  if (!entry) return images;
  const order = new Map(entry.prg.roms.map((rom, index) => [rom.file?.toLowerCase(), index]));
  // A list marks a disk write protected as a feature its drive's call_load reads.
  const features = entry.features;
  // The entry's own images, when the zip holds them: a merged set also
  // carries every clone's, which are other sets and not this one's sides.
  const own = new Set(entry.prg.roms.map(rom => rom.crc));
  const mine = images.filter(image => own.has(hex8(crc32(image.bytes))));
  return (mine.length ? mine : images).map(image => features ? { ...image, features } : image).sort((a, b) =>
    (order.get(a.name.toLowerCase()) ?? 1e9) - (order.get(b.name.toLowerCase()) ?? 1e9));
}

// --- the room ---------------------------------------------------------------------------

/**
 * A computer's room: the shared room (room.ts) with a computer's way of
 * reading a set and booting with it -- several media, each on its own
 * transport, a machine that may come in regional versions, and firmware of
 * its own to ask for.
 */
export async function runSoftwareRoom(cfg: ShellConfig): Promise<void> {
  const [store, manifest] = await Promise.all([openCartStore(), fetchManifest()]);
  // A machine's regional versions -- MAME's clones of one parent, the PAL C64
  // of the NTSC one -- share one room (machine-versions.ts). Each keeps its own
  // config, the catalogues its own software-list filter let through and its
  // own checks against MAME, and Play picks the version per title.
  const entry = manifest.find(item => item.game === cfg.game) ?? null;
  const familyName = entry?.cloneof ?? cfg.game;
  const versions = await loadVersions(cfg, entry, manifest, familyName);
  const head = versions.find(version => version.game === familyName) ?? versions[0]!;
  const familyTitle = (head.entry?.fullname ?? head.cfg.title).replace(/\s*\(.*\)$/, '');
  // Every version's lists, once each: the same lists, filtered and checked per machine.
  const shelves: SoftwareShelf[] = [];
  const shelfOf = new Map<string, Map<string, SoftwareShelf>>();
  const listings: ShelfListing[] = [];
  const listingOf = new Map<string, Map<string, ShelfListing>>();
  for (const version of versions) {
    for (const shelf of version.cfg.software?.shelves ?? []) {
      let byVersion = shelfOf.get(shelf.list);
      if (!byVersion) {
        byVersion = new Map();
        shelfOf.set(shelf.list, byVersion);
        shelves.push(shelf);
      }
      byVersion.set(version.game, shelf);
    }
    for (const listing of version.cfg.shelves ?? []) {
      let byVersion = listingOf.get(listing.list);
      if (!byVersion) {
        byVersion = new Map();
        listingOf.set(listing.list, byVersion);
        listings.push({ ...listing });
      }
      byVersion.set(version.game, listing);
      const shown = listings.find(other => other.list === listing.list)!;
      shown.titles = Math.max(shown.titles, listing.titles);
      shown.versions = Math.max(shown.versions, listing.versions);
    }
  }
  const dumpsKey = head.cfg.software?.dumpsKey ?? head.cfg.dataPath.replace(/^games\//, '');
  const firmware = head.cfg.roms.some(spec => spec.loads.length > 0);
  // The sets the machine asks for, as the drop screen names them: a C64 with
  // its 1541 wants c64.zip and the drive's c1541.zip.
  const firmwareSets = [...new Set(head.cfg.roms.filter(spec => spec.loads.length > 0)
    .flatMap(spec => spec.loads.map(load => load.romSet ?? spec.romSet ?? head.game)))]
    .map(set => `${set}.zip`);
  const firmwareNames = firmwareSets.length > 1
    ? `${firmwareSets.slice(0, -1).join(', ')} and ${firmwareSets.at(-1)}`
    : firmwareSets[0] ?? `${head.game}.zip`;

  // A candidate machine is exposed by the development build as a preview:
  // the menu opens it, so the room plays it. Only a build whose closure lacks
  // the board is barred.
  const coreSupported = versions.some(version => version.entry?.supported !== false || version.entry?.preview === true);
  /** Each list's sets across every version, the first version's entry kept. */
  const catalogs = new Map<string, SoftCatalog>();
  /** Every version's own catalogues, as generated: what a dropped set is identified against. */
  const sources: SoftCatalog[] = [];
  /** For each list, the versions whose catalogues hold each set. */
  const listedBy = new Map<string, Map<string, string[]>>();
  /** For each list, the versions whose shelf holds each set: where it was checked to run. */
  const checkedOn = new Map<string, Map<string, string[]>>();
  const loading = new Map<string, Promise<void>>();

  const shelfFor = (list: string | undefined): SoftwareShelf | undefined =>
    shelves.find(shelf => shelf.list === list);
  /** The versions a set plays on: where it was checked, else where it is listed. */
  const holders = (list: string | undefined, set: string | undefined): string[] | undefined =>
    list && set ? checkedOn.get(list)?.get(set) ?? listedBy.get(list)?.get(set) : undefined;

  /** Fetch a list's catalogues once: what identifies a set and says how it starts. */
  function loadCatalog(shelf: SoftwareShelf): Promise<void> {
    let pending = loading.get(shelf.list);
    if (pending) return pending;
    pending = (async () => {
      const merged: SoftEntry[] = [];
      const names = new Map<string, string[]>();
      let first: SoftCatalog | undefined;
      for (const [game, own] of shelfOf.get(shelf.list) ?? []) {
        const version = versions.find(candidate => candidate.game === game)!;
        try {
          const r = await fetch(`../${version.cfg.dataPath}/${own.catalogUrl}`);
          if (!r.ok) continue;
          const catalog = await r.json() as SoftCatalog;
          sources.push(catalog);
          first ??= catalog;
          for (const item of catalog.entries) {
            const held = names.get(item.name);
            if (held) held.push(game);
            else { names.set(item.name, [game]); merged.push(item); }
          }
        } catch { /* that version's list stays out */ }
      }
      if (first) catalogs.set(shelf.list, { ...first, entries: merged });
      listedBy.set(shelf.list, names);
    })();
    loading.set(shelf.list, pending);
    return pending;
  }

  /** A list's shelf: each version's index, merged, a title on it when any version's has it. */
  const indexes = new Map<string, Promise<ShelfIndex | null>>();
  function shelf(listing: ShelfListing): Promise<ShelfIndex | null> {
    let pending = indexes.get(listing.list);
    if (pending) return pending;
    pending = (async () => {
      let merged: ShelfIndex | null = null;
      const titles = new Map<string, ShelfTitle>();
      const checked = new Map<string, string[]>();
      for (const [game, own] of listingOf.get(listing.list) ?? []) {
        const version = versions.find(candidate => candidate.game === game)!;
        let index: ShelfIndex | null = null;
        try {
          const r = await fetch(`../${version.cfg.dataPath}/${own.url}`);
          index = r.ok ? await r.json() as ShelfIndex : null;
        } catch { /* that version's shelf stays out */ }
        if (!index) continue;
        merged ??= { ...index, titles: [] };
        for (const title of index.titles) {
          let shown = titles.get(title.name);
          if (!shown) titles.set(title.name, shown = { ...title, versions: [] });
          for (const set of title.versions) {
            checked.set(set.name, [...checked.get(set.name) ?? [], game]);
            if (!shown.versions.some(other => other.name === set.name)) shown.versions.push(set);
          }
        }
      }
      checkedOn.set(listing.list, checked);
      if (merged) merged.titles = [...titles.values()].sort((a, b) => a.title.localeCompare(b.title) || a.name.localeCompare(b.name));
      return merged;
    })();
    indexes.set(listing.list, pending);
    return pending;
  }
  const shelvesReady = Promise.all(listings.map(shelf));
  const onShelf = (list: string | undefined, set: string | undefined): boolean =>
    Boolean(list && set && checkedOn.get(list)?.has(set));

  // --- region ----------------------------------------------------------------------------
  // The region, chosen here rather than on the boot menu: Auto plays each
  // title on the version it was checked on, and of two the one the list says
  // it was made for; a version picked by hand wins wherever the title runs on
  // it. Remembered per machine.
  const regionKey = `mamekit-region:${familyName}`;
  let preference = 'auto';
  try {
    const stored = localStorage.getItem(regionKey);
    if (stored && versions.some(version => version.game === stored)) preference = stored;
  } catch { /* no storage: Auto */ }
  const versionForPowerOn = (): Version => chooseVersion(versions, undefined, preference);

  // --- firmware ---------------------------------------------------------------------------
  // What the machine's firmware is and which of it this browser keeps, said
  // here, before Play, rather than on the drop screen after it: a missing
  // drive ROM costs only the disks, and a dropped or fetched set boots every
  // version (firmware-status.ts). Play itself never waits on a decision.
  const romStore = await openRomStore();
  const critical = requiredRomRegions(head.cfg.roms, head.cfg.board.cpus.map(cpu => cpu.region));
  const mediaSlots = [...new Set(shelves.flatMap(own => own.slots ?? []))];
  const siblings = versions.filter(version => version !== head).map(version => version.game);
  let sets: FirmwareSet[] = [];
  let room: RoomApi | undefined;
  let powerButton: HTMLButtonElement | undefined;
  let paintFirmware = (): void => {};

  const records = new Map<string, CartRecord>();
  function ownedEntry(rec: CartRecord): SoftEntry | undefined {
    if (!rec.list || !rec.set) return undefined;
    return catalogs.get(rec.list)?.entries.find(candidate => candidate.name === rec.set);
  }
  /** The sets a title cannot boot without, for the version that would play it. */
  function missingFor(rec: CartRecord | null): string[] {
    const version = rec
      ? chooseVersion(versions, holders(rec.list, rec.set), preference, ownedEntry(rec)?.video)
      : versionForPowerOn();
    const empty = emptyMediaSlots(version.cfg.software, rec?.list, []);
    const roms = withoutSlotFirmware(version.cfg.roms, empty);
    const regions = new Set(roms.map(spec => spec.region));
    return sets.filter(set => !set.kept && (!set.slot || !empty.includes(set.slot)))
      .filter(set => head.cfg.roms.some(spec => regions.has(spec.region) && spec.loads.length > 0 &&
        spec.loads.some(load => (load.romSet ?? spec.romSet ?? head.game) === set.name)))
      .map(set => `${set.name}.zip`);
  }
  function paintPower(): void {
    if (!powerButton) return;
    const power = versionForPowerOn();
    const missing = firmware ? missingFor(null) : [];
    powerButton.dataset.needs = missing.join(' ');
    powerButton.title = `${firmware
      ? `Boot the machine with nothing loaded — it asks for its own ${firmwareNames} firmware first`
      : 'Boot the machine with nothing loaded'}${versions.length > 1 ? ` (${power.entry?.fullname ?? power.game})` : ''}`
      + (missing.length ? ` — needs ${missing.join(' + ')}` : '');
  }
  async function refreshFirmware(): Promise<void> {
    const kept = await storedRomFiles(romStore, head.game, head.cfg.roms, critical, siblings);
    sets = firmwareStatus(head.cfg.roms, head.game, kept?.files ?? new Map(), mediaSlots);
    paintFirmware();
    paintPower();
    room?.repaintOwned();
  }
  /** Keep a zip that holds this machine's chips with the rest of its firmware; false if it holds none. */
  async function keepFirmware(name: string, bytes: Uint8Array): Promise<boolean> {
    let members: Map<string, Uint8Array>;
    try { members = await readZip(bytes); } catch { return false; }
    if (!holdsFirmware(members, head.cfg.roms)) return false;
    const record = await romStore.get(head.game).catch(() => null);
    const zips = [...(record?.zips ?? []).filter(zip => zip.name.toLowerCase() !== name.toLowerCase()),
      { name, bytes: bytes.slice().buffer }];
    try { await romStore.put({ game: head.game, zips, addedAt: Date.now() }); }
    catch { room?.toast(`${name}: this browser could not keep it`); return true; }
    room?.toast(romStore.persistent ? `${name} kept in this browser` : `${name} kept for this visit only`);
    await refreshFirmware();
    return true;
  }
  /** The web search the drop screen offers, from here: each missing set under the keys the app tries. */
  async function searchFirmware(missing: FirmwareSet[]): Promise<void> {
    const category = head.cfg.dataPath.replace(/^games\//, '').split('/')[0] ?? 'computers';
    for (const set of missing) {
      const dir = machineSetDir(category, dumpsKey);
      const keys = set.name === head.game
        ? machineSetKeys(set.name, category, dumpsKey)
        : [...new Set([`${dir}/${set.name}.zip`, `${category}/${set.name}.zip`])];
      let found = false;
      for (const key of keys) {
        const bytes = await fetchRomBytes(key);
        if (bytes && await keepFirmware(`${set.name}.zip`, bytes)) { found = true; break; }
      }
      if (!found) room?.toast(`${set.name}.zip: no web source had it — add your own`);
    }
  }

  /** The region choice and the firmware bar, under the masthead. */
  function controls(host: HTMLElement, api: RoomApi): Promise<void> {
    room = api;
    const caption = (text: string): HTMLElement => {
      const c = el('span', 'color:#7f8ac9;font:700 11px ui-monospace,monospace;letter-spacing:2px');
      c.textContent = text;
      return c;
    };
    if (versions.length > 1) {
      const region = el('div', 'display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px');
      region.setAttribute('data-region-control', '');
      region.setAttribute('role', 'group');
      region.setAttribute('aria-label', 'Region');
      region.appendChild(caption('REGION'));
      const buttons = new Map<string, HTMLButtonElement>();
      const paint = (): void => {
        for (const [value, choice] of buttons) {
          const on = value === preference;
          choice.setAttribute('aria-pressed', String(on));
          choice.style.cssText = `padding:5px 12px;border-radius:999px;font:800 11px ui-monospace,monospace;letter-spacing:1px;cursor:pointer;
            ${on ? `background:${GOLD};color:#1b1b1b;border:2px solid ${GOLD}` : 'background:#111633;color:#cbd1ff;border:2px solid #303a78'}`;
        }
        paintPower();
        api.repaintOwned();
      };
      for (const [value, text, title] of [
        ['auto', 'AUTO', 'Each title on the version it was checked on, and of two the one the list says it was made for'],
        ...versions.map(version => [version.game, version.label,
          `${version.entry?.fullname ?? version.game}${version.preview ? ' — in beta: no gameplay acceptance yet' : ''}`]),
      ] as [string, string, string][]) {
        const choice = document.createElement('button');
        choice.setAttribute('data-region', value);
        choice.title = title;
        choice.textContent = text;
        if (versions.find(version => version.game === value)?.preview) {
          const beta = el('span', 'margin-left:6px;font-size:9px;letter-spacing:1px;opacity:.75');
          beta.textContent = 'BETA';
          choice.appendChild(beta);
        }
        choice.addEventListener('click', () => {
          preference = value;
          try { localStorage.setItem(regionKey, value); } catch { /* not kept */ }
          paint();
          choice.blur();
        });
        buttons.set(value, choice);
        region.appendChild(choice);
      }
      host.appendChild(region);
      paint();
    }
    if (!firmware) return Promise.resolve();
    const bar = el('div', 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12.5px;margin-top:12px');
    bar.setAttribute('data-firmware-status', '');
    host.appendChild(bar);
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = '.zip';
    picker.multiple = true;
    picker.tabIndex = -1;
    picker.setAttribute('aria-hidden', 'true');
    picker.style.cssText = 'position:fixed;left:-9999px;width:1px;height:1px;opacity:0';
    host.appendChild(picker);
    picker.addEventListener('change', () => {
      const files = [...(picker.files ?? [])];
      picker.value = '';
      void (async () => {
        for (const file of files) {
          const bytes = new Uint8Array(await file.arrayBuffer());
          if (!await keepFirmware(file.name, bytes)) api.toast(`${file.name}: no chip this machine loads`);
        }
      })();
    });
    /** What a medium needs, as the bar says it: "disks need it". */
    const slotNoun = (slot: string): string => {
      const kinds = [...new Set(shelves.filter(own => own.slots?.includes(slot)).map(own => mediumNoun(own.kind)))];
      return kinds.length ? kinds.join(' and ') : `the ${slot} slot`;
    };
    paintFirmware = (): void => {
      bar.textContent = '';
      bar.appendChild(caption('FIRMWARE'));
      for (const set of sets) {
        const chip = el('span', `padding:3px 10px;border-radius:999px;font:700 11px ui-monospace,monospace;
          ${set.kept ? 'color:#5ecf7a;border:1px solid #2b6b3d' : 'color:#f0a35e;border:1px solid #7a4b20'}`);
        chip.setAttribute('data-firmware', set.name);
        chip.dataset.kept = String(set.kept);
        chip.textContent = `${set.kept ? '✓' : '✗'} ${set.name}.zip${set.kept ? '' : set.slot ? ` — ${slotNoun(set.slot)} need it` : ' — every title needs it'}`;
        chip.title = set.kept ? `${set.name}.zip is kept in this browser` : `${set.name}.zip is not in this browser yet`;
        bar.appendChild(chip);
      }
      const missing = sets.filter(set => !set.kept);
      const add = api.button('◍ Add firmware…', false, true);
      add.setAttribute('data-firmware-add', '');
      add.style.cssText += ';padding:4px 12px;font-size:12px';
      add.title = `Choose ${firmwareNames} (kept only in this browser)`;
      add.addEventListener('click', () => picker.click());
      bar.appendChild(add);
      if (missing.length) {
        const find = api.button('⌕ Search the web', false, true);
        find.setAttribute('data-firmware-search', '');
        find.style.cssText += ';padding:4px 12px;font-size:12px';
        find.addEventListener('click', () => { void searchFirmware(missing); });
        bar.appendChild(find);
      } else {
        const ok = el('span', 'color:#5f6aa8');
        ok.textContent = 'kept in this browser — titles boot straight in';
        bar.appendChild(ok);
      }
    };
    return refreshFirmware();
  }

  // --- the visitor's own sets -----------------------------------------------------------------
  function itemOf(rec: CartRecord): OwnedItem {
    records.set(rec.id, rec);
    const own = shelfFor(rec.list);
    const soft = ownedEntry(rec);
    const title = stripSet(soft?.description ?? rec.name.replace(/\.[a-z0-9]+$/i, ''));
    const sub = soft ? [soft.publisher, soft.year].filter(Boolean).join(' · ') : `${(rec.size / 1024).toFixed(0)} KB`;
    const canPlay = coreSupported && Boolean(own?.mountable) && (!soft || entryPlayable(soft, own!));
    const cover = own && rec.set ? own.art?.[rec.set] : undefined;
    const facts: [string, string][] = [];
    if (own) facts.push(['Software list', `${own.list} (${own.description})`], ['Medium', `${mediumNoun(own.kind, 1)} · ${own.interface}`]);
    if (soft) {
      if (soft.year) facts.push(['Year', soft.year]);
      if (soft.publisher) facts.push(['Publisher', soft.publisher]);
      facts.push(['Set', soft.name + (soft.cloneof ? ` (a version of ${soft.cloneof})` : '')]);
      if (soft.parts) facts.push(['Parts', String(soft.parts)]);
      if (soft.supported) facts.push(['MAME status', soft.supported === 'no' ? 'not working' : 'partially working']);
      if (soft.usage) facts.push(['How to start', soft.usage]);
      for (const rom of soft.prg.roms) facts.push([rom.file ?? 'image', `${(rom.size / 1024).toFixed(0)} KB · crc ${rom.crc}`]);
    }
    facts.push(['File', `${rec.name} · ${(rec.size / 1024).toFixed(0)} KB`]);
    return {
      id: rec.id,
      ...(rec.list ? { list: rec.list } : {}),
      ...(rec.set ? { set: rec.set } : {}),
      file: rec.name,
      title,
      sub,
      status: onShelf(rec.list, rec.set) ? { text: '✓ CHECKED AGAINST MAME', tone: 'ok' }
        : soft ? { text: 'YOUR OWN FILE — NOT CHECKED', tone: 'warn' }
          : { text: 'UNIDENTIFIED — PLAYABLE AS IS', tone: 'warn' },
      canPlay,
      ...(canPlay ? {} : {
        whyNot: !coreSupported ? 'this build cannot run the machine yet'
          : own?.mountable && soft ? `not a format this drive reads (${own.extensions.map(extension => `.${extension}`).join(' ')})`
            : 'this medium does not mount yet',
      }),
      facts,
      ...(soft?.usage ? { note: soft.usage } : {}),
      needs: () => missingFor(rec),
      drawing: mediaSvg(own?.kind ?? 'cartridge', {
        title,
        sub,
        state: 'owned',
        artKey: rec.set ?? rec.name,
        code: rec.name,
        ...(soft?.supported ? { supported: soft.supported } : {}),
        ...(soft?.parts ? { parts: soft.parts } : {}),
      }),
      ...(cover ? { art: { cart: cover } } : {}),
    };
  }

  /**
   * Keep one set, whoever produced it: a fetch, the drop zone or the picker.
   * Kept as the zip it arrived in; a bare image is wrapped as a one-member set
   * so the play path is one path.
   */
  async function ingest(name: string, bytes: Uint8Array, hintList?: string): Promise<OwnedItem[] | string> {
    if (bytes.length > MAX_SET) return `${name}: bigger than 16 MiB — not a software set`;
    // The machine's own firmware dropped on the room is kept as firmware.
    if (firmware && /\.zip$/i.test(name) && await keepFirmware(name, bytes)) return [];
    const isZip = name.toLowerCase().endsWith('.zip') || (bytes[0] === 0x50 && bytes[1] === 0x4b);
    let members: Map<string, Uint8Array>;
    if (isZip) {
      try { members = await readZip(bytes); }
      catch { return `${name} isn't a readable zip`; }
    } else {
      members = new Map([[name, bytes]]);
    }
    // Identify against every list, not only the one on screen: a dropped
    // file names no list, and a fetched one is checked the same way.
    await Promise.all([...shelves.map(loadCatalog), shelvesReady]);
    const identified = identifySet(members, sources, name.replace(/^.*\//, '').replace(/\.[a-z0-9]+$/i, ''));
    // The list on screen is only a hint: a disk image dropped while the
    // tapes are showing belongs with the disks. A cartridge list takes a set
    // its list identifies whole: the slot reads its chips by area, so there
    // is no image file to look for.
    const hint = shelfFor(hintList);
    const takes = (candidate: SoftwareShelf | undefined): boolean => Boolean(candidate && (candidate.imageDevice
      ? (identified?.list === candidate.list && softwarePart(members, identified.entry)) ||
        (!identified && mountableImages(members, candidate.extensions).length)
      : mountableImages(members, candidate.extensions).length));
    const own = shelfFor(identified?.list) ?? (takes(hint) ? hint : shelves.find(takes) ?? hint);
    if (!own) return `${name}: no image inside that this machine reads`;
    if (!takes(own)) {
      return own.imageDevice ? `${name}: not every chip of a ${own.list} set is inside`
        : `${name}: no ${own.extensions.map(extension => `.${extension}`).join(' / ')} image inside`;
    }
    // Kept under the machine's parent, and known by its crc whichever version
    // a set was first kept under, so one title is kept once.
    const crc = hex8(crc32(bytes));
    const existing = [...records.values()].find(rec => rec.id.split(':').pop() === crc);
    if (existing) return [itemOf(existing)];
    const rec: CartRecord = {
      id: `${familyName}:${crc}`,
      console: familyName,
      name: identified ? `${identified.entry.name}.zip` : name,
      bytes: bytes.slice().buffer,
      size: bytes.length,
      addedAt: Date.now(),
      list: own.list,
      ...(identified ? { set: identified.entry.name } : {}),
    };
    try { await store.add(rec); } catch { /* kept for this visit only */ }
    return [itemOf(rec)];
  }

  // --- boot -----------------------------------------------------------------------------
  // A medium's transport is attached only for the titles that use it: a tape
  // title boots with the disk drive's slot empty, as MAME's `-iec8 ""` does,
  // rather than running the 1541's processor in lockstep with the machine's
  // own for nothing. Power on attaches every one (title-start.ts).
  // A title restarted from inside the machine to connect a transport comes
  // back through a reload; this carries what to boot across it.
  const restartKey = `mamekit-restart:${familyName}`;

  async function boot(item: OwnedItem | null, returnUrl: string, attached: string[] = [], pinned?: string): Promise<void> {
    const rec = item ? records.get(item.id) ?? null : null;
    // The version that plays it: the one it was checked on, else the region
    // chosen here (machine-versions.ts). A restart to connect a transport
    // comes back to the same one.
    const version = versions.find(candidate => candidate.game === pinned) ??
      (rec ? chooseVersion(versions, holders(rec.list, rec.set), preference, ownedEntry(rec)?.video) : versionForPowerOn());
    const machine = version.cfg;
    let images: MountedImage[] = [];
    // A cartridge goes into its slot before the machine starts (BoardConfig.images).
    let powerOnImages: NonNullable<ShellConfig['board']['images']> | undefined;
    // And when the list is a card's, that card goes into the slot first.
    let slotCards: Record<string, string> | undefined;
    let title = machine.title;
    const own = rec ? shelfOf.get(rec.list ?? '')?.get(version.game) ?? shelfFor(rec.list) : undefined;
    const soft = rec ? ownedEntry(rec) : undefined;
    if (rec) {
      if (!own?.mountable) { room?.toast(`${rec.name}: this medium does not mount yet`); return; }
      const bytes = new Uint8Array(rec.bytes);
      const isZip = bytes[0] === 0x50 && bytes[1] === 0x4b;
      let members: Map<string, Uint8Array>;
      try { members = isZip ? await readZip(bytes) : new Map([[rec.name, bytes]]); }
      catch { room?.toast(`${rec.name}: could not read the set`); return; }
      const part = own.imageDevice && soft ? softwarePart(members, soft) : undefined;
      if (own.imageDevice) {
        // A list title is its part; a bare file (a .crt) is the file, whose
        // own header the port's chooser reads.
        const file = part ? undefined : mountableImages(members, own.extensions)[0];
        if (!part && !file) { room?.toast(`${rec.name}: not every chip of the set is inside`); return; }
        powerOnImages = { [own.imageDevice]: part ? { name: rec.name, software: part } : { name: file!.name, bytes: file!.bytes } };
        if (own.card) slotCards = { [own.imageDevice]: own.card };
      } else {
        images = mountableImages(members, own.extensions, soft);
        if (!images.length) { room?.toast(`${rec.name}: no image inside to mount`); return; }
      }
      title = `${stripSet(soft?.description ?? rec.name.replace(/\.[a-z0-9]+$/i, ''))} — ${machine.title}`;
    }
    document.body.textContent = '';
    document.body.style.cssText = '';
    const emptySlots = emptyMediaSlots(machine.software, rec?.list, attached);
    // A title whose usage note names its own command starts with that one.
    const shelfBoot = own?.boot && soft?.start ? { ...own.boot, command: soft.start } : own?.boot;
    if (versions.length > 1) console.info(`[room] ${rec ? rec.name : 'power on'}: the ${version.entry?.fullname ?? version.game}`);
    const cfg2: ShellConfig = {
      ...machine,
      title,
      menuUrl: returnUrl, // Esc: back to this room, where the visitor left it
      ...(emptySlots.length || powerOnImages ? {
        board: {
          ...machine.board,
          ...(emptySlots.length ? { emptySlots } : {}),
          ...(slotCards ? { slotCards } : {}),
          ...(powerOnImages ? { images: powerOnImages } : {}),
        },
      } : {}),
      ...(soft?.usage ? { usage: soft.usage } : {}),
      ...(rec ? { titleKey: rec.id } : {}),
      ...(soft?.switches?.length ? { switches: soft.switches } : {}),
      // A title starts itself: its list's command is typed once the machine
      // is up (Power on, with no title, leaves the keyboard to the visitor).
      ...(shelfBoot ? { boot: shelfBoot } : {}),
      ...(version.preview ? { preview: true } : {}),
      // The other versions' kept firmware is this one's too: the PAL C64 loads
      // the NTSC machine's chips, and a set kept for one boots the other.
      ...(versions.length > 1 ? { firmwareFrom: versions.filter(other => other !== version).map(other => other.game) } : {}),
    };
    await runShell(cfg2, undefined, images, {
      attach: slot => {
        try {
          sessionStorage.setItem(restartKey, JSON.stringify({ set: rec?.id ?? null, attached: [...attached, slot], version: version.game }));
        } catch { /* no session storage: the reload lands in the room */ }
        location.reload();
      },
    });
  }

  /**
   * A title's cover in place of its drawn medium, where its list has one (the
   * .webp the site ships under artwork/carts/<list>/). A cover is shown whole,
   * at its own shape, standing on the tile's floor -- a tape inlay is tall, a
   * disk sleeve square -- so nothing of it is cropped. The drawing stays until
   * the cover has loaded: one that fails leaves it.
   */
  function decorate(cover: HTMLElement, list: string | undefined, art: { cart?: string } | undefined): void {
    if (!list || !art?.cart) return;
    const [web] = artworkSources(`carts/${list}/${art.cart}`);
    const img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.setAttribute('data-cover', '');
    img.style.cssText = 'position:absolute;left:0;bottom:0;width:100%;height:100%;border-radius:8px;opacity:0;' +
      'box-shadow:0 12px 22px rgba(0,0,0,.45);transition:opacity .2s ease;pointer-events:none';
    img.onerror = () => img.remove();
    img.onload = () => {
      const tile = cover.clientWidth && cover.clientHeight ? cover.clientWidth / cover.clientHeight : TILE_W / TILE_H;
      const shape = img.naturalWidth / img.naturalHeight;
      const width = shape > tile ? 100 : (shape / tile) * 100;
      const height = shape > tile ? (tile / shape) * 100 : 100;
      img.style.width = `${width}%`;
      img.style.height = `${height}%`;
      img.style.left = `${(100 - width) / 2}%`;
      img.style.opacity = '1';
      cover.querySelector<SVGElement>(':scope > svg')?.style.setProperty('visibility', 'hidden');
      cover.style.boxShadow = 'none';
    };
    img.src = web;
    cover.appendChild(img);
  }

  const kindsShown = [...new Set(shelves.map(own => mediumNoun(own.kind)))];
  await runRoom({
    game: cfg.game,
    section: 'computers',
    sections: sectionsOf(manifest),
    heading: {
      title: versions.length > 1 ? familyTitle : (entry?.fullname ?? cfg.title).replace(/\s*\(.*\)$/, ''),
      sub: [head.entry?.manufacturer, head.entry?.year].filter(Boolean).join(' · '),
      // A preview machine plays, but its emulation has no gameplay acceptance
      // yet; with versions, the version says so on its own button instead.
      beta: versions.every(version => version.preview),
    },
    ...(head.entry?.hasPhoto ? { photo: `media/computers/${head.game}.png` } : {}),
    canPlay: coreSupported,
    // A version checked on one machine version of several says which: Play starts that one.
    marks: (list, version) => {
      const on = checkedOn.get(list)?.get(version.name);
      if (versions.length < 2 || on?.length !== 1) return [];
      const only = versions.find(candidate => candidate.game === on[0])!;
      return [{
        text: `${only.label} ONLY`,
        title: `Checked on the ${only.entry?.fullname ?? only.label} alone; Play starts that version`,
        attr: ['data-region-only', only.game],
      }];
    },
    banners: store.persistent ? [] : [{ text: 'Private browsing — what you keep lasts only this session', tone: 'warn', attr: 'data-banner-private' }],
    notes: 'Software is never distributed with mamekit. A title you play is found by a web search and kept only in this browser. '
      + `The shelf lists what has been checked against MAME; your own ${kindsShown.join(', ') || 'files'} still play.`
      + (firmware ? ` Playing boots the machine, which first asks for its own ${firmwareNames} firmware.` : ''),
    accepts: [...new Set(shelves.flatMap(own => own.extensions.map(extension => `.${extension}`)))],
    dropHint: `Drop a set zip or a bare image (${shelves.flatMap(own => own.extensions).map(extension => `.${extension}`).join(' ')}) anywhere on this page, or click to choose`,
    maxBytes: MAX_SET,
    listings,
    shelf,
    actions: api => [{
      label: '⏻ Power on',
      attr: 'data-power-on',
      title: 'Boot the machine with nothing loaded',
      primary: true,
      enabled: coreSupported,
      run: () => api.play(null),
      mounted: button => { powerButton = button; paintPower(); },
    }],
    controls,
    about: (body, footer, close, api) => {
      const h = el('div', `font-size:26px;font-weight:800;color:${GOLD};line-height:1.2;margin-bottom:2px`);
      h.textContent = familyTitle;
      const subh = el('div', 'color:#7f8ac9;font-size:14px;margin-bottom:14px');
      subh.textContent = [head.entry?.manufacturer, head.entry?.year].filter(Boolean).join(' · ');
      body.append(h, subh);
      const rows = el('div', 'display:grid;grid-template-columns:150px 1fr;gap:3px 10px');
      const fact = (name: string, value: string): void => {
        const k = el('span', 'color:#6b76b8'); k.textContent = name;
        const v = el('span', ''); v.textContent = value;
        rows.append(k, v);
      };
      for (const version of versions) fact(versions.length > 1 ? version.label : 'Machine', version.entry?.fullname ?? version.game);
      for (const cpu of head.cfg.board.cpus) fact('Processor', `${(cpu.type ?? '').toUpperCase()} "${cpu.tag}" @ ${(cpu.clock / 1e6).toFixed(3)} MHz`);
      const sc = head.cfg.board.screen;
      fact('Screen', `${sc.width}×${sc.height} @ ${sc.refresh.toFixed(2)} Hz`);
      for (const own of shelves) {
        const listing = listings.find(other => other.list === own.list);
        fact(own.list, `${own.description}: ${own.entries.toLocaleString()} sets in MAME's list, ` +
          `${(listing?.titles ?? 0).toLocaleString()} titles checked against MAME${own.mountable ? '' : ' (the medium does not mount yet)'}`);
      }
      if (head.entry?.driverFile) fact('Driver source', head.entry.driverFile);
      if (firmware) fact('Firmware', firmwareNames);
      body.appendChild(rows);
      const dossier = document.createElement('a');
      dossier.href = `${machineUrl('computers', head.game)}dossier/`;
      dossier.textContent = 'Full dossier';
      dossier.style.cssText = 'padding:9px 18px;border-radius:8px;font-weight:700;text-decoration:none;border:2px solid #2a3160;color:#9fb0ff';
      const done = api.button('Close', true, true);
      done.setAttribute('data-primary', '');
      done.addEventListener('click', close);
      footer.append(dossier, done);
    },
    owned: async () => {
      // Every version's kept sets, one row of them: a title kept by crc once.
      const recs: CartRecord[] = [];
      for (const rec of (await Promise.all(versions.map(version => store.list(version.game)))).flat()) {
        const crc = rec.id.split(':').pop();
        if (!recs.some(other => other.id.split(':').pop() === crc)) recs.push(rec);
      }
      // Their catalogues say what each is; the other lists load when a file is dropped.
      await Promise.all([shelvesReady, ...[...new Set(recs.map(rec => rec.list))]
        .map(list => shelfFor(list)).filter((own): own is SoftwareShelf => Boolean(own)).map(loadCatalog)]);
      return recs.map(itemOf);
    },
    ingest,
    remove: async item => {
      records.delete(item.id);
      await store.remove(item.id);
    },
    boot: (item, returnUrl) => boot(item, returnUrl),
    draw: (index, title, version, kept) => mediaSvg(index.kind, {
      title: title.title,
      sub: [title.publisher, title.year].filter(Boolean).join(' · '),
      state: kept ? 'owned' : 'available',
      artKey: title.name,
      code: `${version.name}.zip`,
      ...(version.supported ? { supported: version.supported } : {}),
      ...(version.parts ? { parts: version.parts } : {}),
    }),
    decorate,
    // Back from a restart that connected a transport: boot the same title again.
    resume: async (owned, returnUrl) => {
      let restart: { set: string | null; attached: string[]; version?: string } | undefined;
      try {
        const raw = sessionStorage.getItem(restartKey);
        sessionStorage.removeItem(restartKey);
        if (raw) restart = JSON.parse(raw) as typeof restart;
      } catch { /* storage unavailable or unreadable: stay in the room */ }
      if (!restart) return false;
      const item = restart.set === null ? null : owned.find(candidate => candidate.id === restart.set);
      if (item === undefined) return false;
      await boot(item, returnUrl, Array.isArray(restart.attached) ? restart.attached.map(String) : [], restart.version);
      return true;
    },
  });
}

async function fetchManifest(): Promise<MenuEntry[]> {
  try { return await fetch('../games.json').then(r => r.json()) as MenuEntry[]; }
  catch { return []; }
}

/** One regional version, with the config it boots with and its manifest entry. */
interface Version extends MachineVersion {
  cfg: ShellConfig;
  entry: MenuEntry | null;
  /** exposed before gameplay acceptance (or unbuildable): says BETA */
  preview: boolean;
}

function versionOf(cfg: ShellConfig, entry: MenuEntry | null): Version {
  return {
    game: cfg.game,
    cfg,
    entry,
    label: versionLabel(entry?.fullname ?? cfg.title, cfg.game),
    filters: versionFilters(cfg.software?.shelves ?? []),
    accepted: entry ? entry.supported !== false && !entry.preview : true,
    titles: (cfg.software?.shelves ?? []).reduce((sum, shelf) => sum + shelf.entries, 0),
    preview: entry?.preview === true || entry?.supported === false,
  };
}

/**
 * The room's versions: this machine and every other clone of its parent the
 * manifest lists, parent first. One whose config does not load is left out
 * rather than offered and failing.
 */
async function loadVersions(cfg: ShellConfig, entry: MenuEntry | null, manifest: readonly MenuEntry[], family: string): Promise<Version[]> {
  const listed = manifest.filter(other => other.kind === entry?.kind && (other.cloneof ?? other.game) === family);
  const versions = (await Promise.all(listed.map(async other => {
    if (other.game === cfg.game) return versionOf(cfg, other);
    try {
      const r = await fetch(`../${other.dataPath}/config.json`);
      return r.ok ? versionOf(await r.json() as ShellConfig, other) : undefined;
    } catch { return undefined; }
  }))).filter((version): version is Version => Boolean(version));
  if (!versions.some(version => version.game === cfg.game)) versions.unshift(versionOf(cfg, entry));
  return versions.sort((a, b) => Number(b.game === family) - Number(a.game === family));
}
