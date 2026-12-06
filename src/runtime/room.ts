// The room behind a console or computer tile on the boot menu (#330): one
// room for every machine that takes software. It shows the machine, the
// visitor's own files, and the machine's shelves -- the titles of
// each software list (shelf.ts), searched, filtered and sorted the same way
// whether the list holds nine cartridges or nine thousand tapes.
//
// What differs between a cartridge slot and a tape deck is how a file is read
// and how the machine boots with it. That half is a RoomMedia: console.ts
// gives the room one for a cartridge slot, software.ts one for a computer's
// transports. The room itself knows no machine, no list and no medium.
//
// A title is a family: the parent set and its clones. Its tile plays the
// default version (the generator's order: a finished release from the
// machine's own region) and opens to every other. A version the browser does
// not keep yet is fetched by a web search, kept, and booted in one step.
// Anything outside MAME's lists is the visitor's own file to drop.

import { fetchRomBytes } from './rom-source.ts';
import {
  EMPTY_QUERY, mediumNoun, placeFromSearch, placeToSearch, queryShelf, shelfFacets, shelfRows,
  type ShelfIndex, type ShelfListing, type ShelfMatch, type ShelfPlace, type ShelfQuery, type ShelfRow,
  type ShelfTitle, type ShelfVersion,
} from './shelf.ts';
import { machineStarted, navigate, takeView } from './router.ts';
import { buildTopBar, sectionUrl, typingTarget, type TopSection } from './topbar.ts';
import { artworkSources } from './artwork-source.ts';

const GOLD = '#f2c200';
const TILE_W = 160;
const TILE_H = 200;
/** Titles painted at a time; the shelf grows as its end scrolls into view. */
const PAGE = 60;

export type Tone = 'ok' | 'warn' | 'bad' | 'muted';
const TONE: Record<Tone, string> = { ok: '#5ecf7a', warn: '#e8b64c', bad: '#e0504d', muted: '#8b93c4' };

/** A file this browser keeps for the machine, as the room shows and plays it. */
export interface OwnedItem {
  /** the store's record id; its last `:` part is the file's crc */
  id: string;
  /** the software list and set the catalogue identified it as, when it did */
  list?: string;
  set?: string;
  /** the file as kept: "smb1.zip" */
  file: string;
  title: string;
  sub: string;
  status: { text: string; tone: Tone };
  canPlay: boolean;
  /** why Play is off */
  whyNot?: string;
  /** rows for its details */
  facts: [string, string][];
  /** MAME's own note on starting it */
  note?: string;
  /** firmware it cannot boot without that this browser does not keep, read when painted */
  needs?: () => string[];
  /** its drawn medium, a 200x250 SVG */
  drawing: string;
  art?: ShelfTitle['art'];
}

export interface RoomAction {
  label: string;
  title: string;
  attr: string;
  primary?: boolean;
  enabled: boolean;
  run(): void;
  /** the button once it is in the page, for a title or state the medium keeps current */
  mounted?(button: HTMLButtonElement): void;
}

/** What the room gives a medium to work with. */
export interface RoomApi {
  toast(text: string): void;
  /** leave the room and run the machine with a kept file, or with nothing */
  play(item: OwnedItem | null): void;
  /** repaint the visitor's own tiles (their `needs` moved) */
  repaintOwned(): void;
  button(text: string, solid: boolean, enabled: boolean): HTMLButtonElement;
  openModal(build: (body: HTMLElement, footer: HTMLElement, close: () => void) => void): void;
}

/** How one kind of machine reads a file and boots with it. */
export interface RoomMedia {
  game: string;
  section: TopSection;
  /** the sections the menu has machines in */
  sections: readonly TopSection[];
  heading: { title: string; sub: string; beta?: boolean };
  /** the machine's photograph in the artwork tree, and what is drawn until it loads */
  photo?: string;
  drawnHero?: string;
  /** false when this build cannot run the machine at all */
  canPlay: boolean;
  banners: { text: string; tone: Tone; attr: string }[];
  /** file extensions the picker offers, with their dots */
  accepts: string[];
  dropHint: string;
  maxBytes: number;
  listings: readonly ShelfListing[];
  /** a list's index, merged across the machine's versions when it has several */
  shelf(listing: ShelfListing): Promise<ShelfIndex | null>;
  /** what the masthead offers beside inserting a file: a computer's Power on */
  actions(room: RoomApi): RoomAction[];
  /** extra controls under the masthead: a region choice, the firmware it keeps */
  controls?(host: HTMLElement, room: RoomApi): void | Promise<void>;
  /** the machine's own details */
  about?(body: HTMLElement, footer: HTMLElement, close: () => void, room: RoomApi): void;
  owned(): Promise<OwnedItem[]>;
  /**
   * Keep a file, whoever produced it: a fetch, a drop or the picker. Returns
   * the items it became (an archive can hold several), or why it was refused.
   * A file already kept returns its item.
   */
  ingest(name: string, bytes: Uint8Array, list?: string): Promise<OwnedItem[] | string>;
  remove(item: OwnedItem): Promise<void>;
  /** Leave the room and run the machine with the item, or with nothing (Power on). */
  boot(item: OwnedItem | null, returnUrl: string): void | Promise<void>;
  /** a shelf title's drawn medium, a 200x250 SVG */
  draw(index: ShelfIndex, title: ShelfTitle, version: ShelfVersion, kept: boolean): string;
  /** lay a title's art over its drawn medium */
  decorate(cover: HTMLElement, list: string | undefined, art: ShelfTitle['art']): void;
  /**
   * What a version says beside its check: on a machine with several versions,
   * the one version it was checked on.
   */
  marks?(list: string, version: ShelfVersion): { text: string; title: string; attr: [string, string] }[];
  /** something to come back to instead of the room: a title restarted from inside the machine */
  resume?(owned: readonly OwnedItem[], returnUrl: string): Promise<boolean>;
}

function el(tag: string, css: string): HTMLElement {
  const e = document.createElement(tag);
  e.style.cssText = css;
  return e;
}

interface Tile {
  item: HTMLElement;
  key: string;
  play(): void;
  info(): void;
  eject(): void;
}

/** What is kept across a game, so coming back lands where the visitor left. */
interface KeptPlace { scroll: number; selected?: string }

export async function runRoom(media: RoomMedia): Promise<void> {
  const placeKey = `mamekit-room:${media.game}`;
  const initial = placeFromSearch(location.search);
  const params = new URLSearchParams(location.search);
  // `play` names a kept file to boot straight into (`cart` is its older name).
  const playParam = params.get('play') ?? params.get('cart');
  let inRoom = true;
  let modalDepth = 0;

  document.title = media.heading.title;
  const signal = takeView();
  signal.addEventListener('abort', () => { inRoom = false; });
  // A booted title replaces the room's DOM; Back rebuilds it by reloading. A
  // move to another address is the router's.
  const own = location.pathname;
  addEventListener('popstate', () => { if (location.pathname === own) location.reload(); }, { signal });
  document.body.style.cssText = 'margin:0;background:#06070f;color:#e8eaf6;font:14px/1.5 ui-sans-serif,system-ui,sans-serif;min-height:100vh';
  const root = el('div', `min-height:100vh;box-sizing:border-box;padding:0 0 60px;
    background:linear-gradient(#06070f, #0b0d1d 30%, #10142a)`);
  root.setAttribute('data-room', media.game);
  root.setAttribute(media.section === 'consoles' ? 'data-console-room' : 'data-software-room', media.game);
  document.body.appendChild(root);

  // --- the top bar, the same on every page ------------------------------------------
  const search = document.createElement('input');
  search.placeholder = 'Search titles, publishers, years…';
  search.setAttribute('data-shelf-search', '');
  search.value = initial.query.text;
  root.appendChild(buildTopBar({ sections: media.sections, active: media.section }).element);

  // --- toasts, buttons, modals --------------------------------------------------------
  const toastHost = el('div', 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:80;display:flex;flex-direction:column;gap:6px;align-items:center');
  document.body.appendChild(toastHost);
  const toast = (text: string): void => {
    const t = el('div', `padding:9px 16px;border-radius:8px;background:#1a1f45;border:1px solid ${GOLD};color:#f4f5ff;font-size:13px;box-shadow:0 10px 30px rgba(0,0,0,.6)`);
    t.setAttribute('role', 'status');
    t.setAttribute('data-toast', '');
    t.textContent = text;
    toastHost.appendChild(t);
    setTimeout(() => t.remove(), 4500);
  };
  const button = (text: string, solid: boolean, enabled: boolean): HTMLButtonElement => {
    const b = document.createElement('button');
    b.textContent = text;
    b.disabled = !enabled;
    b.style.cssText = `padding:8px 16px;border-radius:8px;font:inherit;font-size:13px;font-weight:700;
      cursor:${enabled ? 'pointer' : 'default'};
      ${solid && enabled ? `background:${GOLD};color:#1b1b1b;border:2px solid ${GOLD}`
        : `background:transparent;border:2px solid #2a3160;color:${enabled ? '#9fb0ff' : '#555c86'}`}
      ${enabled ? '' : ';opacity:.55'}`;
    return b;
  };
  const smallButton = (text: string, attr: string, solid: boolean, enabled: boolean): HTMLButtonElement => {
    const b = button(text, solid, enabled);
    b.setAttribute(attr, '');
    b.style.cssText += ';padding:4px 12px;font-size:11px;letter-spacing:.5px;white-space:nowrap';
    return b;
  };
  const openModal: RoomApi['openModal'] = build => {
    modalDepth++;
    const opener = document.activeElement as HTMLElement | null;
    const backdrop = el('div', `position:fixed;inset:0;z-index:50;background:rgba(3,4,10,.86);
      display:flex;align-items:center;justify-content:center;padding:24px`);
    backdrop.setAttribute('data-modal', '');
    // A modal hangs off the body, outside the room's own typeface.
    const card = el('div', `max-width:760px;width:100%;max-height:92vh;border-radius:12px;
      background:linear-gradient(#141838,#0c0f24);border:2px solid ${GOLD};
      box-shadow:0 24px 80px rgba(0,0,0,.8);font:14px/1.55 ui-sans-serif,system-ui;color:#e8eaf6;
      display:flex;flex-direction:column;overflow:hidden`);
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    const body = el('div', 'overflow:auto;flex:1;min-height:0;padding:22px 30px 20px');
    const footer = el('div', `display:flex;gap:12px;flex-wrap:wrap;align-items:center;flex-shrink:0;
      padding:14px 30px;border-top:1px solid #232a58;background:rgba(10,12,30,.92)`);
    card.append(body, footer);
    backdrop.appendChild(card);
    let closed = false;
    const close = (): void => {
      if (closed) return;
      closed = true;
      backdrop.remove();
      removeEventListener('keydown', onKey, true);
      modalDepth--;
      backdrop.dispatchEvent(new Event('closed'));
      opener?.focus?.();
    };
    const onKey = (ev: KeyboardEvent): void => {
      if (ev.key === 'Escape') { ev.stopPropagation(); ev.preventDefault(); close(); }
    };
    backdrop.addEventListener('click', ev => { if (ev.target === backdrop) close(); });
    addEventListener('keydown', onKey, { capture: true, signal });
    build(body, footer, close);
    document.body.appendChild(backdrop);
    (footer.querySelector<HTMLElement>('[data-primary]') ?? footer.querySelector<HTMLElement>('button'))?.focus();
  };
  const api: RoomApi = { toast, button, openModal, repaintOwned: () => paintOwned(), play: item => bootItem(item) };

  // --- masthead: the machine, and the search of its shelf ------------------------------
  const masthead = el('div', `display:flex;align-items:stretch;gap:18px 26px;flex-wrap:wrap;
    max-width:1280px;margin:0 auto;padding:22px 36px 6px;box-sizing:border-box`);
  if (media.photo || media.drawnHero) {
    const hero = el('div', `width:200px;height:112px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;
      filter:drop-shadow(0 8px 18px rgba(0,0,0,.5))`);
    hero.setAttribute('data-machine-hero', '');
    if (media.drawnHero) hero.innerHTML = media.drawnHero;
    else hero.style.display = 'none';
    if (media.photo) {
      const [web, archival] = artworkSources(media.photo);
      const photo = document.createElement('img');
      photo.decoding = 'async';
      photo.alt = '';
      photo.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain';
      photo.addEventListener('error', () => { if (!photo.src.endsWith(archival)) photo.src = archival; });
      // Swapped in only once it has decoded, so a machine with no scan keeps its drawing.
      photo.addEventListener('load', () => { hero.textContent = ''; hero.append(photo); hero.style.display = 'flex'; });
      photo.src = web;
    }
    masthead.appendChild(hero);
  }
  // The name over its line, then the search: the column is as tall as the picture
  // beside it, the search on its bottom edge.
  const heading = el('div', 'min-width:0;flex:1 1 320px;min-height:112px;display:flex;flex-direction:column;justify-content:space-between;gap:10px');
  const named = el('div', '');
  const h1 = el('h1', `margin:0;font-size:30px;font-weight:900;color:${GOLD};line-height:1.1`);
  h1.textContent = media.heading.title;
  if (media.heading.beta) {
    const beta = el('span', `margin-left:10px;padding:2px 8px;border-radius:999px;border:1px solid ${GOLD};
      font:800 10px ui-monospace,monospace;letter-spacing:1px;vertical-align:middle`);
    beta.textContent = 'BETA';
    h1.appendChild(beta);
  }
  const sub = el('div', 'color:#8f99d2;font-size:13px;margin-top:4px');
  sub.textContent = media.heading.sub;
  named.append(h1, sub);
  search.type = 'search';
  search.style.cssText = `width:100%;box-sizing:border-box;padding:9px 16px;border-radius:20px;border:2px solid #2a3160;
    background:#0a0c1c;color:#eee;font:14px ui-sans-serif,system-ui;outline:none`;
  search.addEventListener('focus', () => { search.style.borderColor = GOLD; });
  search.addEventListener('blur', () => { search.style.borderColor = '#2a3160'; });
  heading.append(named, search);
  masthead.appendChild(heading);
  root.appendChild(masthead);

  const board = el('div', 'max-width:1280px;margin:0 auto;padding:0 36px;box-sizing:border-box');
  root.appendChild(board);
  for (const banner of media.banners) {
    const b = el('div', `box-sizing:border-box;padding:10px 18px;border:1px solid ${TONE[banner.tone]};border-radius:10px;
      color:${TONE[banner.tone]};background:rgba(0,0,0,.35);font-size:13px;text-align:center;margin-top:14px`);
    b.setAttribute(banner.attr, '');
    b.textContent = banner.text;
    board.appendChild(b);
  }
  const controls = el('div', '');
  board.appendChild(controls);

  const rowHead = (text: string): HTMLElement => {
    const h = el('div', `display:flex;align-items:center;gap:14px;color:#7f8ac9;font-size:11px;
      font-weight:700;letter-spacing:2px;margin:30px 0 6px`);
    const lab = el('span', 'flex:0 0 auto');
    lab.textContent = text;
    const rule = el('span', 'flex:1;height:1px;background:linear-gradient(90deg,#2a3160,transparent)');
    h.append(lab, rule);
    return h;
  };

  // --- the visitor's own files, above the shelf, hidden until the first arrives -------
  const ownHead = rowHead('SAVED');
  ownHead.style.display = 'none';
  // One row that scrolls sideways: however much is saved, the shelf and what a
  // search finds on it stay on the first screen.
  const ownRow = el('div', 'display:flex;gap:22px;justify-content:flex-start;overflow-x:auto;padding:10px 8px 8px;scrollbar-width:thin');
  ownRow.setAttribute('data-own-shelf', '');
  // A mouse with no sideways scroll, a keyboard or a finger all need a way
  // along it: an arrow at each end that has more, over a fade of what is cut.
  const ownStrip = el('div', 'position:relative');
  const ownArrow = (side: 'left' | 'right'): HTMLButtonElement => {
    const arrow = document.createElement('button');
    arrow.setAttribute('data-saved-scroll', side);
    arrow.setAttribute('aria-label', side === 'left' ? 'Earlier saved titles' : 'More saved titles');
    arrow.textContent = side === 'left' ? '‹' : '›';
    arrow.style.cssText = `position:absolute;${side}:0;top:0;bottom:12px;width:64px;z-index:3;display:none;border:0;cursor:pointer;
      align-items:center;justify-content:${side === 'left' ? 'flex-start' : 'flex-end'};padding:0;
      background:linear-gradient(to ${side === 'left' ? 'right' : 'left'},#06070f 35%,transparent)`;
    const knob = el('span', `display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:20px;
      background:${GOLD};color:#1b1b1b;font:800 26px/1 ui-sans-serif,system-ui;box-shadow:0 6px 16px rgba(0,0,0,.6);padding-bottom:4px`);
    knob.textContent = arrow.textContent;
    arrow.textContent = '';
    arrow.appendChild(knob);
    arrow.addEventListener('click', () => ownRow.scrollBy({ left: (side === 'left' ? -1 : 1) * ownRow.clientWidth * 0.8, behavior: 'smooth' }));
    return arrow;
  };
  const earlier = ownArrow('left');
  const later = ownArrow('right');
  const paintArrows = (): void => {
    earlier.style.display = ownRow.scrollLeft > 4 ? 'flex' : 'none';
    later.style.display = ownRow.scrollLeft + ownRow.clientWidth < ownRow.scrollWidth - 4 ? 'flex' : 'none';
  };
  ownRow.addEventListener('scroll', paintArrows, { passive: true });
  new ResizeObserver(paintArrows).observe(ownRow);
  ownStrip.append(ownRow, earlier, later);
  board.append(ownHead, ownStrip);

  // --- the shelf -----------------------------------------------------------------------
  const shelfHead = rowHead('THE SHELF');
  board.appendChild(shelfHead);
  const tabs = el('div', 'display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px');
  tabs.setAttribute('role', 'tablist');
  board.appendChild(tabs);
  const filters = el('div', `display:flex;align-items:center;gap:10px;flex-wrap:wrap;
    padding:12px 14px;margin:0 0 18px;border:1px solid #252d62;border-radius:12px;
    background:linear-gradient(135deg,rgba(24,30,67,.96),rgba(9,12,29,.96))`);
  filters.setAttribute('data-shelf-filters', '');
  const dropdown = (attr: string, label: string): HTMLSelectElement => {
    const s = document.createElement('select');
    s.setAttribute(attr, '');
    s.setAttribute('aria-label', label);
    s.style.cssText = `padding:8px 10px;border-radius:8px;border:2px solid #303a78;max-width:160px;min-width:0;flex:0 1 auto;
      background:#111633;color:#d8dcff;font:inherit;font-size:13px;cursor:pointer`;
    return s;
  };
  const checkFilter = dropdown('data-filter-check', 'Checked against MAME');
  const publisherFilter = dropdown('data-filter-publisher', 'Publisher');
  const decadeFilter = dropdown('data-filter-decade', 'Decade');
  const regionFilter = dropdown('data-filter-region', 'Region');
  const sortBy = dropdown('data-shelf-sort', 'Sort by');
  for (const [value, label] of [['title', 'Sort: title'], ['year', 'Sort: year'], ['publisher', 'Sort: publisher']]) {
    const option = document.createElement('option');
    option.value = value!;
    option.textContent = label!;
    sortBy.appendChild(option);
  }
  const keptToggle = document.createElement('button');
  keptToggle.setAttribute('data-filter-kept', '');
  keptToggle.textContent = 'Saved';
  keptToggle.title = 'Only titles saved in this browser';
  const clear = button('Clear', false, true);
  clear.setAttribute('data-filter-clear', '');
  clear.style.cssText += ';padding:6px 12px;font-size:12px';
  const count = el('div', 'margin-left:auto;color:#8f99d2;font:12px ui-monospace,monospace;white-space:nowrap');
  count.setAttribute('data-shelf-count', '');
  filters.append(checkFilter, publisherFilter, decadeFilter, regionFilter, sortBy, keptToggle, clear, count);
  // What can be done with the machine ends the strip.
  const actions = el('div', 'display:flex;gap:8px;align-items:center;flex:0 0 auto');
  for (const action of media.actions(api)) {
    const b = button(action.label, action.primary === true, action.enabled);
    b.setAttribute(action.attr, '');
    b.title = action.title;
    b.addEventListener('click', () => action.run());
    b.style.cssText += ';padding:6px 12px;font-size:12px';
    actions.appendChild(b);
    action.mounted?.(b);
  }
  const insert = button('◍ Insert', false, true);
  insert.setAttribute('aria-label', 'Insert your own');
  insert.setAttribute('data-insert', '');
  insert.title = media.dropHint;
  insert.style.cssText += ';padding:6px 12px;font-size:12px';
  actions.appendChild(insert);
  if (media.about) {
    const about = button('About', false, true);
    about.setAttribute('aria-label', 'About this machine');
    about.setAttribute('data-about', '');
    about.addEventListener('click', () => openModal((body, footer, close) => {
      media.about!(body, footer, close, api);
      const note = el('div', 'color:#7f8ac9;font-size:12px;line-height:1.6;margin-top:16px');
      note.textContent = 'Software is never distributed with mamekit: a title you play is found by a web search and saved only in this browser.';
      body.appendChild(note);
    }));
    about.style.cssText += ';padding:6px 12px;font-size:12px';
    actions.appendChild(about);
  }
  filters.appendChild(actions);
  board.appendChild(filters);
  const stage = el('div', `position:relative;padding:22px 18px 32px;border-radius:14px;
    background:linear-gradient(90deg,#080913,#101329 50%,#080913);
    border:1px solid #202650;box-shadow:inset 0 12px 30px rgba(0,0,0,.65)`);
  const grid = el('div', `display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));
    align-items:start;justify-items:center;gap:26px 18px;position:relative;z-index:1`);
  grid.setAttribute('data-shelf', '');
  const lip = el('div', `position:absolute;left:8px;right:8px;bottom:10px;height:18px;border-radius:4px;
    background:linear-gradient(#575268,#211f2c 42%,#090a10 45%);box-shadow:0 8px 18px rgba(0,0,0,.8)`);
  stage.append(grid, lip);
  board.appendChild(stage);
  // The shelf's end: the next titles are painted as it comes into view.
  const sentinel = el('div', 'height:1px');
  board.appendChild(sentinel);

  const hint = el('div', 'text-align:center;color:#4b5384;padding:30px 28px 8px;font-size:12px');
  hint.textContent = '↑↓←→ browse · Enter: play · i: versions and details · /: search · E: remove a saved file · Esc: back · in the machine: Esc returns here';
  root.appendChild(hint);

  // --- state ---------------------------------------------------------------------------
  const query: ShelfQuery = { ...EMPTY_QUERY, ...initial.query };
  let active: ShelfListing | undefined = media.listings.find(listing => listing.list === initial.list)
    ?? media.listings.find(listing => listing.titles > 0) ?? media.listings[0];
  const indexes = new Map<string, Promise<ShelfIndex | null>>();
  const loadIndex = (listing: ShelfListing): Promise<ShelfIndex | null> => {
    let pending = indexes.get(listing.list);
    if (!pending) indexes.set(listing.list, pending = media.shelf(listing).catch(() => null));
    return pending;
  };
  let index: ShelfIndex | null = null;
  let rows: ShelfRow[] = [];
  let matches: ShelfMatch[] = [];
  let painted = 0;
  const shelfTiles: Tile[] = [];
  const owned: { item: OwnedItem; tile: Tile; cover: HTMLElement; needs: HTMLElement }[] = [];
  let selected = -1;
  let openTitle: string | undefined = initial.title;

  const keptItem = (list: string, name: string): OwnedItem | undefined =>
    owned.find(entry => entry.item.list === list && entry.item.set === name)?.item;
  const keptTitle = (title: ShelfTitle): boolean =>
    index !== null && title.versions.some(version => keptItem(index!.list, version.name));

  const place = (): ShelfPlace => ({
    ...(active && media.listings.length > 1 ? { list: active.list } : {}),
    ...(openTitle ? { title: openTitle } : {}),
    query,
  });
  /** The room's own address for its place: a title's stable URL. */
  const roomUrl = (extra = ''): string => {
    const at = placeToSearch(place());
    return `${location.pathname}${at}${extra ? `${at ? '&' : '?'}${extra}` : ''}`;
  };
  let writing: ReturnType<typeof setTimeout> | undefined;
  const writePlace = (): void => {
    clearTimeout(writing);
    writing = setTimeout(() => { if (inRoom) history.replaceState(history.state, '', roomUrl()); }, 150);
  };

  // --- tabs: one per list, when the machine has several --------------------------------
  const tabButtons = new Map<string, HTMLButtonElement>();
  const tabText = (listing: ShelfListing): string => {
    // Two lists of one medium (a machine's own cartridges and another's it
    // also takes, its original and miscellaneous disks) are told apart by name.
    const shared = media.listings.filter(other => other.kind === listing.kind).length > 1;
    return `${mediumNoun(listing.kind).toUpperCase()}${shared ? ` · ${listing.list}` : ''} · ${listing.titles.toLocaleString()}`;
  };
  if (media.listings.length > 1) {
    for (const listing of media.listings) {
      const tab = document.createElement('button');
      tab.setAttribute('role', 'tab');
      tab.setAttribute('data-media-tab', listing.list);
      tab.textContent = tabText(listing);
      tab.title = `${listing.description} (MAME hash/${listing.list}.xml): ${listing.titles.toLocaleString()} titles, ${listing.versions.toLocaleString()} versions`;
      tab.addEventListener('click', () => { void showShelf(listing, true); });
      tabs.appendChild(tab);
      tabButtons.set(listing.list, tab);
    }
  } else {
    tabs.style.display = 'none';
  }
  const paintTabs = (): void => {
    for (const [list, tab] of tabButtons) {
      const on = list === active?.list;
      tab.setAttribute('aria-selected', String(on));
      tab.style.cssText = `padding:8px 14px;border-radius:9px;font:700 11px ui-monospace,monospace;letter-spacing:1px;cursor:pointer;
        ${on ? `background:${GOLD};color:#1b1b1b;border:2px solid ${GOLD}` : 'background:#111633;color:#cbd1ff;border:2px solid #303a78'}`;
    }
  };

  // --- filters ---------------------------------------------------------------------------
  const fill = (target: HTMLSelectElement, all: string, options: [string, string][], value: string): string => {
    target.textContent = '';
    for (const [key, label] of [['', all] as [string, string], ...options]) {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = label;
      target.appendChild(option);
    }
    // A filter the new list has nothing for falls back to "all".
    target.value = options.some(([key]) => key === value) ? value : '';
    target.style.display = options.length > 1 ? '' : 'none';
    return target.value;
  };
  const paintFilters = (): void => {
    const facets = index ? shelfFacets(index) : { checks: [], publishers: [], decades: [], regions: [] };
    const CHECK_LABEL = { exact: "Picture is MAME's", runs: 'Runs, differs from MAME', failed: 'Did not pass', unchecked: 'Not checked' };
    query.check = fill(checkFilter, 'Checked: all', facets.checks.map(([check, total]) =>
      [check, `${CHECK_LABEL[check]} (${total.toLocaleString()})`]), query.check) as ShelfQuery['check'];
    query.publisher = fill(publisherFilter, 'Publisher: all', facets.publishers.map(([name, total]) =>
      [name, `${name} (${total.toLocaleString()})`]), query.publisher);
    query.decade = fill(decadeFilter, 'Years: all', facets.decades.map(([decade, total]) =>
      [decade, `${decade}s (${total.toLocaleString()})`]), query.decade);
    query.region = fill(regionFilter, 'Region: all', facets.regions.map(([region, total]) =>
      [region, `${region} (${total.toLocaleString()})`]), query.region);
    sortBy.value = query.sort;
    keptToggle.setAttribute('aria-pressed', String(query.kept));
    keptToggle.style.cssText = `padding:7px 12px;border-radius:8px;font:700 12px ui-sans-serif,system-ui;cursor:pointer;
      ${query.kept ? `background:${GOLD};color:#1b1b1b;border:2px solid ${GOLD}` : 'background:#111633;color:#cbd1ff;border:2px solid #303a78'}`;
    const filtered = Boolean(query.text || query.check || query.publisher || query.decade || query.region || query.kept);
    clear.style.display = filtered ? '' : 'none';
  };
  const changed = (): void => { paintFilters(); render(); writePlace(); };
  checkFilter.addEventListener('change', () => { query.check = checkFilter.value as ShelfQuery['check']; changed(); });
  publisherFilter.addEventListener('change', () => { query.publisher = publisherFilter.value; changed(); });
  decadeFilter.addEventListener('change', () => { query.decade = decadeFilter.value; changed(); });
  regionFilter.addEventListener('change', () => { query.region = regionFilter.value; changed(); });
  sortBy.addEventListener('change', () => { query.sort = sortBy.value as ShelfQuery['sort']; changed(); });
  keptToggle.addEventListener('click', () => { query.kept = !query.kept; changed(); });
  clear.addEventListener('click', () => {
    Object.assign(query, EMPTY_QUERY, { sort: query.sort });
    search.value = '';
    changed();
  });
  search.addEventListener('input', () => { query.text = search.value; changed(); });

  // --- tiles -----------------------------------------------------------------------------
  const coverEl = (svg: string): HTMLElement => {
    const c = el('div', `position:relative;width:${TILE_W}px;height:${TILE_H}px;border-radius:12px;cursor:pointer;
      transition:transform .15s ease, box-shadow .2s ease;box-shadow:0 12px 22px rgba(0,0,0,.45)`);
    c.innerHTML = svg;
    c.setAttribute('data-tile-cover', '');
    c.addEventListener('mouseenter', () => { c.style.transform = 'translateY(-6px)'; });
    c.addEventListener('mouseleave', () => { c.style.transform = ''; });
    return c;
  };
  const titleLine = (text: string): HTMLElement => {
    const box = el('div', 'max-width:164px;min-height:26px;display:flex;align-items:center;justify-content:center');
    const line = el('div', `display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;
      color:#cbd1ff;font:600 11px ui-sans-serif,system-ui,sans-serif;line-height:13px;text-align:center;word-break:break-word`);
    line.textContent = text;
    box.title = text;
    box.appendChild(line);
    return box;
  };
  const chip = (text: string, color: string, title: string): HTMLElement => {
    const c = el('span', `padding:1px 7px;border-radius:999px;border:1px solid ${color};color:${color};
      font:800 9px ui-monospace,monospace;letter-spacing:.6px;white-space:nowrap`);
    c.textContent = text;
    c.title = title;
    return c;
  };
  const checkChip = (version: Pick<ShelfVersion, 'check'>): HTMLElement => version.check === 'exact'
    ? chip('= MAME', TONE.ok, "Checked against MAME: its picture is MAME's, pixel for pixel")
    : version.check === 'runs' ? chip('RUNS', TONE.warn, 'Checked against MAME: it runs, and its picture differs from MAME\'s')
      : version.check === 'failed' ? chip('FAILED CHECK', TONE.bad, 'Checked against MAME: it did not pass')
        : chip('NOT CHECKED', TONE.muted, 'Not yet checked against MAME');
  /** Why Play cannot start a version this browser does not keep, if it cannot. */
  const unavailable = (version: ShelfVersion): string | undefined => version.unmountable
    ? 'this build cannot mount it yet'
    : !version.file ? 'no verified dump to fetch: drop your own copy anywhere on this page' : undefined;
  /** What stands in a version's way, as chips beside its check. */
  const limitChips = (host: HTMLElement, version: ShelfVersion): void => {
    if (version.supported === 'no') host.appendChild(chip('MAME: NOT WORKING', TONE.bad, "MAME's own list calls this set not working"));
    if (version.unmountable) host.appendChild(chip('NO MOUNT YET', TONE.muted, 'This build cannot mount it yet'));
    else if (!version.file) host.appendChild(chip('YOUR COPY', TONE.muted, 'No verified dump to fetch: drop your own copy anywhere on this page'));
  };

  function appendMarks(host: HTMLElement, list: string, version: ShelfVersion): void {
    for (const mark of media.marks?.(list, version) ?? []) {
      const c = chip(mark.text, '#aeb8ff', mark.title);
      c.setAttribute(mark.attr[0], mark.attr[1]);
      host.appendChild(c);
    }
  }
  function buildTitleTile(match: ShelfMatch): Tile {
    const list = index!;
    const { title } = match.row;
    const head = title.versions[0]!;
    const item = el('div', 'scroll-margin:100px 0 20px;display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;border-radius:10px');
    item.setAttribute('data-shelf-title', title.name);
    item.dataset.list = list.list;
    item.tabIndex = -1;
    const kept = keptTitle(title);
    if (kept) item.dataset.kept = '';
    const cover = coverEl(media.draw(list, title, head, kept));
    media.decorate(cover, list.list, title.art);
    // Under the medium, only what stands in a title's way: how its check came
    // out otherwise is in its details and the filter. How many versions it has
    // and whether one is saved here ride on the medium itself.
    const badges = el('div', 'display:flex;gap:5px;align-items:center;justify-content:center;flex-wrap:wrap;min-height:15px');
    if (head.check === 'failed') badges.appendChild(checkChip(head));
    if (!kept) limitChips(badges, head);
    appendMarks(badges, list.list, head);
    const corner = (css: string): string => `position:absolute;z-index:2;padding:2px 8px;border-radius:999px;
      background:rgba(8,10,24,.9);font:800 9px ui-monospace,monospace;letter-spacing:.6px;white-space:nowrap;${css}`;
    if (title.versions.length > 1) {
      const more = el('span', corner('top:7px;right:7px;border:1px solid #aeb8ff;color:#d5daff;cursor:pointer'));
      more.textContent = `+${title.versions.length - 1} VERSION${title.versions.length > 2 ? 'S' : ''}`;
      more.title = 'Other regions, revisions and releases of this title';
      more.setAttribute('data-versions', '');
      more.addEventListener('click', ev => { ev.stopPropagation(); tile.info(); });
      cover.appendChild(more);
    }
    if (kept) {
      const saved = el('span', corner('bottom:7px;left:7px;border:1px solid #7fa9ff;color:#a9c4ff'));
      saved.textContent = 'SAVED';
      saved.title = 'Saved in this browser: it plays without fetching it again';
      saved.setAttribute('data-saved', '');
      cover.appendChild(saved);
    }
    item.append(cover, titleLine(title.title), badges);
    // A search that found the title through its versions says which.
    if (match.versions) {
      const found = el('div', 'max-width:164px;color:#8f99d2;font-size:10px;text-align:center;line-height:1.3');
      found.setAttribute('data-matched-versions', '');
      found.textContent = match.versions.slice(0, 3).map(at => title.versions[at]!.tags.join(', ') || title.versions[at]!.name).join(' · ')
        + (match.versions.length > 3 ? ` · +${match.versions.length - 3}` : '');
      item.appendChild(found);
    }
    const status = el('div', `max-width:164px;font:700 10px ui-monospace,monospace;letter-spacing:.5px;text-align:center;color:${GOLD};display:none`);
    status.setAttribute('data-status', '');
    item.appendChild(status);
    item.title = `${head.description} — ${[title.publisher, title.year].filter(Boolean).join(', ')}`;
    const tile: Tile = {
      item,
      key: `${list.list}:${title.name}`,
      play: () => { void playVersion(list, title, match.versions?.length === 1 ? title.versions[match.versions[0]!]! : head, { cover, status }); },
      info: () => openTitlePanel(list, title),
      eject: () => {},
    };
    const playBtn = smallButton('▶ Play', 'data-play', true, media.canPlay && (kept || !unavailable(head)));
    playBtn.style.cssText += `;position:absolute;left:50%;transform:translateX(-50%);bottom:11px;opacity:0;
      transition:opacity .15s ease;box-shadow:0 6px 14px rgba(0,0,0,.55)`;
    playBtn.addEventListener('click', ev => { ev.stopPropagation(); tile.play(); });
    const infoBtn = smallButton('i', 'data-info', false, true);
    infoBtn.style.cssText += `;position:absolute;top:8px;left:7px;padding:0;width:20px;height:20px;border-radius:10px;
      line-height:1;background:rgba(8,10,24,.88);opacity:0;transition:opacity .15s ease`;
    infoBtn.title = 'Versions and details';
    infoBtn.addEventListener('click', ev => { ev.stopPropagation(); tile.info(); });
    cover.append(playBtn, infoBtn);
    const reveal = (shown: boolean): void => { playBtn.style.opacity = shown ? '1' : '0'; infoBtn.style.opacity = shown ? '1' : '0'; };
    cover.addEventListener('mouseenter', () => reveal(true));
    cover.addEventListener('mouseleave', () => reveal(false));
    cover.addEventListener('focusin', () => reveal(true));
    cover.addEventListener('focusout', () => reveal(false));
    cover.addEventListener('click', () => tile.play());
    return tile;
  }

  function paintMore(): void {
    if (!index) return;
    for (const match of matches.slice(painted, painted + PAGE)) {
      const tile = buildTitleTile(match);
      shelfTiles.push(tile);
      grid.appendChild(tile.item);
    }
    painted = Math.min(matches.length, painted + PAGE);
  }

  function render(): void {
    const keep = tiles()[selected]?.key;
    grid.textContent = '';
    shelfTiles.splice(0);
    painted = 0;
    matches = queryShelf(rows, query, keptTitle);
    paintOwned();
    paintMore();
    const total = index?.titles.length ?? 0;
    count.textContent = matches.length === total
      ? `${total.toLocaleString()} title${total === 1 ? '' : 's'}`
      : `${matches.length.toLocaleString()} of ${total.toLocaleString()}`;
    if (!matches.length) {
      const empty = el('div', 'grid-column:1/-1;padding:38px;color:#7982b8;text-align:center;line-height:1.7');
      empty.setAttribute('data-shelf-empty', '');
      empty.textContent = !index || !total
        ? `This list has no titles. Your own ${active ? mediumNoun(active.kind) : 'files'} still play: drop one anywhere on this page.`
        : 'Nothing on this shelf matches.';
      grid.appendChild(empty);
    }
    const at = keep ? tiles().findIndex(tile => tile.key === keep) : -1;
    selected = -1;
    if (at >= 0) select(at, false);
  }

  async function showShelf(listing: ShelfListing, user = false): Promise<void> {
    active = listing;
    paintTabs();
    grid.textContent = '';
    const wait = el('div', 'grid-column:1/-1;padding:38px;color:#7982b8;text-align:center');
    wait.textContent = `Loading ${listing.description}…`;
    grid.appendChild(wait);
    const loaded = await loadIndex(listing);
    if (active !== listing) return;
    index = loaded;
    rows = index ? shelfRows(index) : [];
    if (index && tabButtons.has(listing.list)) {
      tabButtons.get(listing.list)!.textContent = tabText({ ...listing, titles: index.titles.length });
    }
    paintFilters();
    render();
    if (user) writePlace();
  }

  new IntersectionObserver(entries => {
    if (inRoom && entries.some(entry => entry.isIntersecting) && painted < matches.length) paintMore();
  }, { rootMargin: '600px' }).observe(sentinel);

  // --- the visitor's own files ---------------------------------------------------------------
  function buildOwned(item: OwnedItem): typeof owned[number] {
    const wrap = el('div', `scroll-margin:100px 70px 20px;display:flex;flex:0 0 auto;flex-direction:column;align-items:center;gap:6px;width:${TILE_W + 20}px;border-radius:10px`);
    wrap.setAttribute('data-owned', item.id);
    if (item.set) wrap.setAttribute('data-owned-set', item.set);
    wrap.dataset.tone = item.status.tone;
    const cover = coverEl(item.drawing);
    media.decorate(cover, item.list, item.art);
    const status = el('div', `font-size:10px;font-weight:700;letter-spacing:.8px;text-align:center;min-height:13px;
      max-width:${TILE_W + 20}px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:${TONE[item.status.tone]}`);
    status.setAttribute('data-status', '');
    status.textContent = item.status.text;
    status.title = item.whyNot ?? item.status.text;
    // Said under the medium only when something stands in the way.
    if (item.status.tone === 'ok' || item.status.tone === 'warn') status.style.display = 'none';
    const needs = el('div', `font:700 10px ui-monospace,monospace;letter-spacing:.5px;color:#f0a35e;text-align:center`);
    needs.setAttribute('data-needs', '');
    const buttons = el('div', 'display:flex;gap:8px;align-items:center;justify-content:center;min-height:30px');
    const rebuild = (): void => {
      buttons.textContent = '';
      delete buttons.dataset.confirm;
      const play = smallButton('▶ Play', 'data-play', true, item.canPlay);
      play.title = item.canPlay ? 'Run the machine with this loaded' : item.whyNot ?? 'This cannot be played here';
      play.addEventListener('click', ev => { ev.stopPropagation(); tile.play(); });
      const info = smallButton('i', 'data-info', false, true);
      info.addEventListener('click', ev => { ev.stopPropagation(); tile.info(); });
      const eject = smallButton('⏏', 'data-eject', false, true);
      eject.title = 'Remove from this browser';
      eject.addEventListener('click', ev => { ev.stopPropagation(); tile.eject(); });
      buttons.append(play, info, eject);
    };
    const tile: Tile = {
      item: wrap,
      key: `own:${item.id}`,
      play: () => { if (item.canPlay) bootItem(item); else toast(item.whyNot ?? `${item.title} cannot be played here`); },
      info: () => openOwnedPanel(item),
      // Two steps and no dialog: a kept file is the visitor's, and gone means gone.
      eject: () => {
        if (buttons.dataset.confirm) return;
        buttons.dataset.confirm = '1';
        buttons.textContent = '';
        const ask = el('span', 'font-size:12px;color:#e8b64c;font-weight:700');
        ask.textContent = 'Remove?';
        const yes = smallButton('✔', 'data-eject-confirm', false, true);
        yes.style.borderColor = TONE.bad;
        yes.style.color = TONE.bad;
        const no = smallButton('✕', 'data-eject-cancel', false, true);
        const timer = setTimeout(rebuild, 4000);
        yes.addEventListener('click', ev => { ev.stopPropagation(); clearTimeout(timer); void removeOwned(item); });
        no.addEventListener('click', ev => { ev.stopPropagation(); clearTimeout(timer); rebuild(); });
        buttons.append(ask, yes, no);
        yes.focus();
      },
    };
    rebuild();
    cover.addEventListener('click', () => tile.play());
    wrap.append(cover, titleLine(item.title), status, needs);
    if (item.note) {
      const note = el('div', `max-width:${TILE_W + 20}px;color:#9aa4dc;font-size:10.5px;line-height:1.35;text-align:center;
        display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden`);
      note.setAttribute('data-usage', '');
      note.textContent = `ⓘ ${item.note}`;
      note.title = `MAME's note: ${item.note}`;
      wrap.appendChild(note);
    }
    wrap.appendChild(buttons);
    wrap.title = `${item.title} — ${item.file}`;
    return { item, tile, cover, needs };
  }
  function paintOwned(): void {
    for (const entry of owned) {
      const missing = entry.item.needs?.() ?? [];
      entry.needs.textContent = missing.length ? `NEEDS ${missing.join(' + ')}` : '';
      entry.needs.title = missing.length ? 'Play asks for it first; add it above to boot straight in' : '';
    }
    // The saved row answers the same search and filters as the shelf under it:
    // by its own words, or for a filter by the title it is a version of.
    const words = query.text.toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const filtering = Boolean(query.check || query.publisher || query.decade || query.region);
    const sets = new Set(filtering ? matches.flatMap(match => match.row.title.versions.map(version => version.name)) : []);
    let shown = 0;
    for (const entry of owned) {
      const { item } = entry;
      const text = `${item.title} ${item.sub} ${item.file} ${item.set ?? ''}`.toLocaleLowerCase();
      const visible = filtering
        ? item.list === index?.list && item.set !== undefined && sets.has(item.set)
        : words.every(word => text.includes(word));
      entry.tile.item.style.display = visible ? 'flex' : 'none';
      if (visible) shown++;
    }
    ownHead.style.display = shown ? '' : 'none';
    ownRow.style.display = shown ? 'flex' : 'none';
    ownHead.firstElementChild!.textContent = `SAVED · ${shown}`;
    paintArrows();
  }
  function addOwned(item: OwnedItem): typeof owned[number] {
    const existing = owned.find(entry => entry.item.id === item.id);
    if (existing) return existing;
    const entry = buildOwned(item);
    owned.push(entry);
    ownRow.appendChild(entry.tile.item);
    paintOwned();
    return entry;
  }
  async function removeOwned(item: OwnedItem): Promise<void> {
    await media.remove(item).catch(() => {});
    const at = owned.findIndex(entry => entry.item.id === item.id);
    if (at >= 0) { owned[at]!.tile.item.remove(); owned.splice(at, 1); }
    paintOwned();
    render();
  }
  const flash = (item: HTMLElement): void => {
    item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    item.style.outline = `3px solid ${GOLD}`;
    item.style.outlineOffset = '3px';
    setTimeout(() => { if (tiles()[selected]?.item !== item) item.style.outline = 'none'; }, 1400);
  };

  // --- playing ---------------------------------------------------------------------------
  function bootItem(item: OwnedItem | null): void {
    if (!media.canPlay) { toast('This build cannot run the machine yet'); return; }
    try {
      sessionStorage.setItem(placeKey, JSON.stringify({ scroll: scrollY, ...(tiles()[selected] ? { selected: tiles()[selected]!.key } : {}) } satisfies KeptPlace));
    } catch { /* no session storage: the room opens at its top */ }
    clearTimeout(writing);
    openTitle = undefined;
    const back = roomUrl();
    history.replaceState(history.state, '', back);
    // The game's own address boots it again; the kept file is named by its crc.
    history.pushState({ play: item?.id ?? null }, '', item ? roomUrl(`play=${encodeURIComponent(item.id.split(':').pop() ?? item.id)}`) : back);
    inRoom = false;
    machineStarted();
    toastHost.remove();
    void media.boot(item, back.replace(/^.*\/app\//, ''));
  }

  const fetching = new Set<string>();
  async function playVersion(
    list: ShelfIndex, title: ShelfTitle, version: ShelfVersion,
    feedback?: { cover?: HTMLElement; status: HTMLElement },
  ): Promise<void> {
    const kept = keptItem(list.list, version.name);
    if (kept) { bootItem(kept); return; }
    if (!media.canPlay) { toast('This build cannot run the machine yet'); return; }
    const why = unavailable(version);
    if (why || !version.file) { toast(`${title.title}: ${why}`); return; }
    if (fetching.has(version.file)) return;
    fetching.add(version.file);
    const restoreShadow = feedback?.cover?.style.boxShadow;
    if (feedback) {
      feedback.status.style.display = '';
      feedback.status.textContent = '⌕ SEARCHING THE WEB…';
      if (feedback.cover) feedback.cover.style.boxShadow = `0 0 34px ${GOLD}66, 0 22px 30px rgba(0,0,0,.75)`;
    }
    try {
      const bytes = await fetchRomBytes(`${list.dumpsKey}/${version.file}`);
      if (!bytes) { toast(`${title.title}: no web source had it — insert your own copy instead`); return; }
      // Named for the version asked for: two sets can be the same chips, and
      // the name is what tells the room which of them this is.
      const kept = await media.ingest(`${version.name}.zip`, bytes, list.list);
      if (typeof kept === 'string') { toast(kept); return; }
      for (const item of kept) addOwned(item);
      const item = kept.find(candidate => candidate.set === version.name) ?? kept[0];
      if (!item) return;
      if (item.canPlay && inRoom) bootItem(item);
      else { render(); flash(addOwned(item).tile.item); if (item.whyNot) toast(`${item.title}: ${item.whyNot}`); }
    } finally {
      fetching.delete(version.file!);
      if (feedback) {
        feedback.status.style.display = 'none';
        if (feedback.cover) feedback.cover.style.boxShadow = restoreShadow ?? '';
      }
    }
  }

  // --- a title's panel: its versions ----------------------------------------------------
  const facts = (host: HTMLElement, rowsOf: readonly [string, string][]): void => {
    const grid2 = el('div', 'display:grid;grid-template-columns:130px 1fr;gap:3px 10px');
    for (const [name, value] of rowsOf) {
      const k = el('span', 'color:#6b76b8'); k.textContent = name;
      const v = el('span', 'word-break:break-word'); v.textContent = value;
      grid2.append(k, v);
    }
    host.appendChild(grid2);
  };
  function openTitlePanel(list: ShelfIndex, title: ShelfTitle): void {
    openTitle = title.name;
    writePlace();
    openModal((body, footer, close) => {
      body.parentElement!.setAttribute('data-title-panel', title.name);
      const top = el('div', 'display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap');
      const cover = coverEl(media.draw(list, title, title.versions[0]!, keptTitle(title)));
      cover.style.cursor = 'default';
      cover.style.flex = '0 0 auto';
      media.decorate(cover, list.list, title.art);
      const about = el('div', 'flex:1 1 300px;min-width:0');
      const h = el('div', `font-size:24px;font-weight:800;color:${GOLD};line-height:1.2`);
      h.textContent = title.title;
      const subh = el('div', 'color:#8f99d2;font-size:13px;margin:2px 0 12px');
      subh.textContent = [title.publisher, title.year, list.description].filter(Boolean).join(' · ');
      about.append(h, subh);
      facts(about, [
        ['Software list', `${list.list} (MAME hash/${list.list}.xml)`],
        ['Title', title.name],
        ['Versions', `${title.versions.length} in MAME's list`],
      ]);
      top.append(cover, about);
      body.appendChild(top);
      const versionsHead = el('div', `font-weight:700;color:#9fb0ff;letter-spacing:1.5px;font-size:11px;
        margin:18px 0 8px;border-bottom:1px solid #232a58;padding-bottom:4px`);
      versionsHead.textContent = title.versions.length > 1 ? `VERSIONS · ${title.versions.length}` : 'VERSION';
      body.appendChild(versionsHead);
      const status = el('div', `font:700 11px ui-monospace,monospace;color:${GOLD};display:none;margin-bottom:8px`);
      status.setAttribute('data-status', '');
      body.appendChild(status);
      title.versions.forEach((version, at) => {
        const row = el('div', `display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 10px;border-radius:8px;
          ${at === 0 ? 'background:rgba(242,194,0,.07);border:1px solid rgba(242,194,0,.35)' : 'border:1px solid #1d2450'};margin-bottom:6px`);
        row.setAttribute('data-version', version.name);
        const text = el('div', 'flex:1 1 240px;min-width:0');
        const name = el('div', 'font-weight:700');
        name.textContent = version.description;
        const meta = el('div', 'color:#8f99d2;font-size:12px');
        meta.textContent = [version.publisher, version.year, `${version.name}.zip`,
          version.parts ? `${version.parts} parts` : '', version.supported === 'partial' ? 'MAME: partially working' : '']
          .filter(Boolean).join(' · ');
        text.append(name, meta);
        const marks = el('div', 'display:flex;gap:5px;align-items:center;flex-wrap:wrap');
        if (at === 0 && title.versions.length > 1) marks.appendChild(chip('PLAYS FIRST', GOLD, 'The version the title\'s tile plays'));
        marks.appendChild(checkChip(version));
        const kept = Boolean(keptItem(list.list, version.name));
        if (!kept) limitChips(marks, version);
        appendMarks(marks, list.list, version);
        if (kept) marks.appendChild(chip('SAVED', '#7fa9ff', 'Saved in this browser'));
        const play = smallButton('▶ Play', 'data-play-version', at === 0, media.canPlay && (kept || !unavailable(version)));
        if (at === 0) play.setAttribute('data-primary', '');
        play.addEventListener('click', () => {
          void playVersion(list, title, version, { status }).then(() => { if (!inRoom) close(); });
        });
        row.append(text, marks, play);
        body.appendChild(row);
      });
      const done = button('Close', false, true);
      done.addEventListener('click', close);
      const link = document.createElement('a');
      link.href = roomUrl();
      link.textContent = 'Link to this title';
      link.style.cssText = 'color:#9fb0ff;font-size:12px;margin-left:auto';
      link.addEventListener('click', ev => {
        ev.preventDefault();
        void navigator.clipboard?.writeText(new URL(roomUrl(), location.href).href).then(() => toast('Link copied'), () => {});
      });
      // The primary Play is the first focus, so Enter, Enter plays a title.
      const first = body.querySelector<HTMLElement>('[data-primary]');
      if (first) { const proxy = first; setTimeout(() => proxy.focus(), 0); }
      footer.append(done, link);
      body.parentElement!.parentElement!.addEventListener('closed', () => {
        if (openTitle === title.name) { openTitle = undefined; writePlace(); }
      });
    });
  }
  function openOwnedPanel(item: OwnedItem): void {
    openModal((body, footer, close) => {
      const h = el('div', `font-size:24px;font-weight:800;color:${GOLD};line-height:1.2;margin-bottom:2px`);
      h.textContent = item.title;
      const subh = el('div', `font-size:12px;font-weight:700;letter-spacing:.8px;color:${TONE[item.status.tone]};margin-bottom:14px`);
      subh.textContent = item.status.text;
      body.append(h, subh);
      facts(body, [...item.facts, ...(item.whyNot ? [['Status', item.whyNot] as [string, string]] : [])]);
      const play = button('▶ Play', true, item.canPlay);
      play.setAttribute('data-play', '');
      play.setAttribute('data-primary', '');
      play.addEventListener('click', () => { close(); bootItem(item); });
      const eject = button('⏏ Remove', false, true);
      eject.setAttribute('data-eject', '');
      eject.addEventListener('click', () => { close(); void removeOwned(item); });
      const done = button('Close', false, true);
      done.addEventListener('click', close);
      footer.append(play, eject, done);
    });
  }

  // --- the visitor's own files in ------------------------------------------------------------
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = [...new Set([...media.accepts, '.zip'])].join(',');
  picker.multiple = true;
  // In the document, not merely constructed: WebKit ignores a click on a detached input.
  picker.tabIndex = -1;
  picker.setAttribute('aria-hidden', 'true');
  picker.style.cssText = 'position:fixed;left:-9999px;width:1px;height:1px;opacity:0';
  root.appendChild(picker);
  insert.addEventListener('click', () => picker.click());
  async function handleFiles(files: File[]): Promise<void> {
    for (const file of files) {
      if (file.size > media.maxBytes) { toast(`${file.name}: too big to be software for this machine`); continue; }
      let bytes: Uint8Array;
      try { bytes = new Uint8Array(await file.arrayBuffer()); }
      catch { toast(`${file.name}: could not read the file`); continue; }
      const kept = await media.ingest(file.name, bytes, active?.list);
      if (typeof kept === 'string') { if (kept) toast(kept); continue; }
      for (const item of kept) flash(addOwned(item).tile.item);
      if (kept.length) render();
    }
  }
  picker.addEventListener('change', () => {
    const files = [...(picker.files ?? [])];
    picker.value = '';
    if (files.length) void handleFiles(files);
  });
  // dragenter/leave fire on every child crossed, so the depth is counted.
  let dragDepth = 0;
  const armed = (on: boolean): void => {
    root.style.outline = on ? `3px dashed ${GOLD}` : 'none';
    root.style.outlineOffset = on ? '-10px' : '';
  };
  addEventListener('dragover', ev => { if (inRoom) ev.preventDefault(); }, { signal });
  addEventListener('dragenter', ev => { if (!inRoom) return; ev.preventDefault(); if (++dragDepth === 1) armed(true); }, { signal });
  addEventListener('dragleave', () => { if (!inRoom) return; if (--dragDepth <= 0) { dragDepth = 0; armed(false); } }, { signal });
  addEventListener('drop', ev => {
    if (!inRoom) return;
    ev.preventDefault();
    dragDepth = 0;
    armed(false);
    const files = [...(ev.dataTransfer?.files ?? [])];
    if (files.length) void handleFiles(files);
  }, { signal });

  // --- keyboard and pad ------------------------------------------------------------------
  // Selection order mirrors the page: the visitor's own files, then the shelf.
  const savedTiles = (): Tile[] => owned.map(entry => entry.tile).filter(tile => tile.item.style.display !== 'none');
  const tiles = (): Tile[] => [...savedTiles(), ...shelfTiles];
  function select(at: number, scroll = true): void {
    const list = tiles();
    for (const tile of list) tile.item.style.outline = 'none';
    if (!list.length) { selected = -1; return; }
    selected = Math.max(0, Math.min(list.length - 1, at));
    // The shelf grows under the selection as it nears the painted end.
    if (selected >= list.length - 6 && painted < matches.length) paintMore();
    const tile = list[selected]!;
    tile.item.style.outline = `3px solid ${GOLD}`;
    tile.item.style.outlineOffset = '4px';
    if (scroll) tile.item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  /** Move by rows using where the tiles actually are: the two shelves wrap differently. */
  function move(dx: number, dy: number): void {
    const list = tiles();
    if (!list.length) return;
    if (selected < 0) { select(0); return; }
    if (dx) { select(selected + dx); return; }
    const from = list[selected]!.item.getBoundingClientRect();
    const centre = from.left + from.width / 2;
    let best = -1;
    let bestScore = Infinity;
    for (let at = selected + dy; at >= 0 && at < list.length; at += dy) {
      const box = list[at]!.item.getBoundingClientRect();
      const rowGap = dy > 0 ? box.top - from.top : from.top - box.top;
      if (rowGap < 8) continue;
      const score = rowGap * 4 + Math.abs(box.left + box.width / 2 - centre);
      if (score < bestScore) { bestScore = score; best = at; }
      if (rowGap > from.height * 2.5) break;
    }
    if (best >= 0) select(best);
    else if (dy > 0 && painted < matches.length) { paintMore(); move(0, dy); }
  }
  const leave = (): void => { navigate(sectionUrl(media.section)); };
  const switchList = (step: number): void => {
    if (media.listings.length < 2 || !active) return;
    const at = media.listings.indexOf(active);
    void showShelf(media.listings[(at + step + media.listings.length) % media.listings.length]!, true);
  };
  addEventListener('keydown', ev => {
    if (!inRoom || modalDepth > 0) return;
    if (ev.target === search) {
      // In the search box only these leave it; every other key is text.
      if (ev.key === 'Escape') {
        if (search.value) { search.value = ''; query.text = ''; changed(); } else search.blur();
        ev.preventDefault();
      } else if (ev.key === 'ArrowDown' || ev.key === 'Enter') {
        search.blur();
        select(shelfTiles.length ? savedTiles().length : 0);
        ev.preventDefault();
      }
      return;
    }
    if (typingTarget(ev) || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const list = tiles();
    switch (ev.key) {
      case 'ArrowRight': move(1, 0); ev.preventDefault(); break;
      case 'ArrowLeft': move(-1, 0); ev.preventDefault(); break;
      case 'ArrowDown': move(0, 1); ev.preventDefault(); break;
      case 'ArrowUp': move(0, -1); ev.preventDefault(); break;
      case 'Enter': list[selected]?.play(); break;
      case 'i': case 'I': list[selected]?.info(); break;
      case 'e': case 'E': list[selected]?.eject(); break;
      case '/': search.focus(); search.select(); ev.preventDefault(); break;
      case '[': switchList(-1); break;
      case ']': switchList(1); break;
      case 'Escape': leave(); break;
    }
  }, { signal });
  // A pad browses the shelf as the arrows do: the d-pad or left stick moves,
  // the bottom face button plays, the top one opens a title, the right one
  // goes back, and the shoulders change list. Read only while the room is up.
  const padHeld = new Map<string, number>();
  const padPress = (name: string, down: boolean, now: number, act: () => void): void => {
    const since = padHeld.get(name);
    if (!down) { padHeld.delete(name); return; }
    if (since === undefined) { padHeld.set(name, now + 380); act(); }
    else if (now >= since) { padHeld.set(name, now + 110); act(); }
  };
  const padOnce = (name: string, down: boolean, act: () => void): void => {
    if (!down) { padHeld.delete(name); return; }
    if (!padHeld.has(name)) { padHeld.set(name, Infinity); act(); }
  };
  const modalFocus = (step: number): void => {
    const modal = [...document.querySelectorAll<HTMLElement>('[data-modal]')].at(-1);
    const targets = modal ? [...modal.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]')] : [];
    if (!targets.length) return;
    const at = targets.indexOf(document.activeElement as HTMLElement);
    targets[(at + step + targets.length) % targets.length]!.focus();
  };
  const pollPads = (now: number): void => {
    if (!inRoom) return;
    requestAnimationFrame(pollPads);
    if (!document.hasFocus()) return;
    for (const pad of navigator.getGamepads?.() ?? []) {
      if (!pad || pad.mapping !== 'standard') continue;
      const pressed = (at: number): boolean => pad.buttons[at]?.pressed === true;
      const x = pad.axes[0] ?? 0;
      const y = pad.axes[1] ?? 0;
      const inModal = modalDepth > 0;
      padPress(`${pad.index}:l`, pressed(14) || x < -0.6, now, () => inModal ? modalFocus(-1) : move(-1, 0));
      padPress(`${pad.index}:r`, pressed(15) || x > 0.6, now, () => inModal ? modalFocus(1) : move(1, 0));
      padPress(`${pad.index}:u`, pressed(12) || y < -0.6, now, () => inModal ? modalFocus(-1) : move(0, -1));
      padPress(`${pad.index}:d`, pressed(13) || y > 0.6, now, () => inModal ? modalFocus(1) : move(0, 1));
      padOnce(`${pad.index}:a`, pressed(0), () => inModal ? (document.activeElement as HTMLElement | null)?.click() : tiles()[selected]?.play());
      padOnce(`${pad.index}:y`, pressed(3) || pressed(2), () => { if (!inModal) tiles()[selected]?.info(); });
      padOnce(`${pad.index}:b`, pressed(1), () => {
        if (inModal) dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        else leave();
      });
      padOnce(`${pad.index}:lb`, pressed(4), () => { if (!inModal) switchList(-1); });
      padOnce(`${pad.index}:rb`, pressed(5), () => { if (!inModal) switchList(1); });
    }
  };
  requestAnimationFrame(pollPads);

  // --- go ----------------------------------------------------------------------------------
  paintTabs();
  paintFilters();
  const shelfReady = active ? showShelf(active) : Promise.resolve(render());
  if (!media.listings.length) shelfHead.style.display = 'none';
  void Promise.resolve(media.controls?.(controls, api)).catch(() => {});
  // The visitor's own files: what they came back for, so they land first.
  const kept = await media.owned().catch(() => [] as OwnedItem[]);
  for (const item of kept) addOwned(item);
  await shelfReady;
  if (kept.length) render();

  const back = roomUrl();
  if (signal.aborted) return; // the visitor has already gone elsewhere
  if (await media.resume?.(kept, back.replace(/^.*\/app\//, ''))) { inRoom = false; machineStarted(); toastHost.remove(); return; }
  // A game's own address: boot the kept file it names, or fall back to the room.
  if (playParam) {
    const item = kept.find(candidate => candidate.id === playParam || candidate.id.split(':').pop() === playParam);
    history.replaceState(history.state, '', back);
    if (item?.canPlay && media.canPlay) { bootItem(item); return; }
  }
  // Back from a game: the same place on the shelf, the same title selected.
  let remembered: KeptPlace | undefined;
  try {
    const raw = sessionStorage.getItem(placeKey);
    sessionStorage.removeItem(placeKey);
    if (raw) remembered = JSON.parse(raw) as KeptPlace;
  } catch { /* no session storage */ }
  if (remembered) {
    if (remembered.selected) {
      let at = tiles().findIndex(tile => tile.key === remembered!.selected);
      const wanted = matches.findIndex(match => `${index?.list}:${match.row.title.name}` === remembered!.selected);
      while (at < 0 && wanted >= 0 && painted < matches.length) {
        paintMore();
        at = tiles().findIndex(tile => tile.key === remembered!.selected);
      }
      if (at >= 0) select(at, false);
    }
    scrollTo(0, remembered.scroll);
  } else if (openTitle) {
    // A title's own address opens it.
    const shown = index as ShelfIndex | null;
    const title = shown?.titles.find(candidate => candidate.name === openTitle);
    if (shown && title) openTitlePanel(shown, title);
    else { openTitle = undefined; writePlace(); }
  }
}
