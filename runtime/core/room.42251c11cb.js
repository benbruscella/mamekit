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
import { fetchRomBytes } from "./rom-source.js";
import { EMPTY_QUERY, mediumNoun, placeFromSearch, placeToSearch, queryShelf, shelfFacets, shelfRows, versionRegions, mostReleased, passedCheck, } from "./shelf.js";
import { machineStarted, navigate, takeView } from "./router.js";
import { buildSideNav, withSideNav } from "./sidenav.js";
import { buildTopBar, sectionUrl, typingTarget } from "./topbar.js";
import { artworkSources } from "./artwork-source.js";
const GOLD = '#f2c200';
const TILE_W = 160;
const TILE_H = 200;
/** Titles painted at a time; the shelf grows as its end scrolls into view. */
const PAGE = 60;
const TONE = { ok: '#5ecf7a', warn: '#e8b64c', bad: '#e0504d', muted: '#8b93c4' };
function el(tag, css) {
    const e = document.createElement(tag);
    e.style.cssText = css;
    return e;
}
export async function runRoom(media) {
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
    addEventListener('popstate', () => { if (location.pathname === own)
        location.reload(); }, { signal });
    document.body.style.cssText = 'margin:0;background:#06070f;color:#e8eaf6;font:14px/1.5 ui-sans-serif,system-ui,sans-serif;min-height:100vh';
    const root = el('div', `min-height:100vh;box-sizing:border-box;padding:0 0 60px;
    background:linear-gradient(#06070f, #0b0d1d 30%, #10142a)`);
    root.setAttribute('data-room', media.game);
    root.setAttribute(media.section === 'consoles' ? 'data-console-room' : 'data-software-room', media.game);
    // --- the top bar, the same on every page ------------------------------------------
    const search = document.createElement('input');
    search.placeholder = 'Search titles, publishers, years…';
    search.setAttribute('data-shelf-search', '');
    search.value = initial.query.text;
    const nav = buildSideNav({ sections: media.sections, machines: media.machines, section: media.section, game: media.game });
    document.body.appendChild(withSideNav(buildTopBar({ search }).element, nav.element, root));
    // --- toasts, buttons, modals --------------------------------------------------------
    const toastHost = el('div', 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:80;display:flex;flex-direction:column;gap:6px;align-items:center');
    document.body.appendChild(toastHost);
    const toast = (text) => {
        const t = el('div', `padding:9px 16px;border-radius:8px;background:#1a1f45;border:1px solid ${GOLD};color:#f4f5ff;font-size:13px;box-shadow:0 10px 30px rgba(0,0,0,.6)`);
        t.setAttribute('role', 'status');
        t.setAttribute('data-toast', '');
        t.textContent = text;
        toastHost.appendChild(t);
        setTimeout(() => t.remove(), 4500);
    };
    const button = (text, solid, enabled) => {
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
    const smallButton = (text, attr, solid, enabled) => {
        const b = button(text, solid, enabled);
        b.setAttribute(attr, '');
        b.style.cssText += ';padding:4px 12px;font-size:11px;letter-spacing:.5px;white-space:nowrap';
        return b;
    };
    const openModal = build => {
        modalDepth++;
        const opener = document.activeElement;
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
        const close = () => {
            if (closed)
                return;
            closed = true;
            backdrop.remove();
            removeEventListener('keydown', onKey, true);
            modalDepth--;
            backdrop.dispatchEvent(new Event('closed'));
            opener?.focus?.();
        };
        const onKey = (ev) => {
            if (ev.key === 'Escape') {
                ev.stopPropagation();
                ev.preventDefault();
                close();
            }
        };
        backdrop.addEventListener('click', ev => { if (ev.target === backdrop)
            close(); });
        addEventListener('keydown', onKey, { capture: true, signal });
        build(body, footer, close);
        document.body.appendChild(backdrop);
        (footer.querySelector('[data-primary]') ?? footer.querySelector('button'))?.focus();
    };
    const api = { toast, button, openModal, repaintOwned: () => paintOwned(), play: item => bootItem(item) };
    // --- the banner: the machine, large, with what the build knows of it ------------------
    const masthead = el('div', `display:flex;align-items:center;gap:20px 34px;flex-wrap:wrap;box-sizing:border-box;
    padding:26px 36px;border-bottom:1px solid #1c2247;
    background:radial-gradient(120% 160% at 0% 0%,#1a2046 0%,#0c0f24 55%,#080a17 100%)`);
    masthead.setAttribute('data-machine-banner', '');
    if (media.photo || media.drawnHero) {
        const hero = el('div', `width:300px;height:168px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;
      filter:drop-shadow(0 14px 26px rgba(0,0,0,.6))`);
        hero.setAttribute('data-machine-hero', '');
        if (media.drawnHero)
            hero.innerHTML = media.drawnHero;
        else
            hero.style.display = 'none';
        if (media.photo) {
            const [web, archival] = artworkSources(media.photo);
            const photo = document.createElement('img');
            photo.decoding = 'async';
            photo.alt = '';
            photo.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain';
            photo.addEventListener('error', () => { if (!photo.src.endsWith(archival))
                photo.src = archival; });
            // Swapped in only once it has decoded, so a machine with no scan keeps its drawing.
            photo.addEventListener('load', () => { hero.textContent = ''; hero.append(photo); hero.style.display = 'flex'; });
            photo.src = web;
        }
        masthead.appendChild(hero);
    }
    const heading = el('div', 'min-width:0;flex:1 1 320px');
    const h1 = el('h1', 'margin:0;font-size:38px;font-weight:900;color:#fff;line-height:1.08;letter-spacing:-.5px');
    h1.textContent = media.heading.title;
    if (media.heading.beta) {
        const beta = el('span', `margin-left:12px;padding:2px 8px;border-radius:999px;border:1px solid ${GOLD};color:${GOLD};
      font:800 10px ui-monospace,monospace;letter-spacing:1px;vertical-align:middle`);
        beta.textContent = 'BETA';
        h1.appendChild(beta);
    }
    const sub = el('div', `color:${GOLD};font:700 13px ui-sans-serif,system-ui;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px`);
    sub.textContent = media.heading.sub;
    heading.append(sub, h1);
    masthead.appendChild(heading);
    if (media.stats?.length) {
        const stats = el('div', `flex:0 0 auto;display:grid;grid-template-columns:auto auto;gap:14px 30px;
      padding-left:30px;border-left:1px solid #2a3160`);
        stats.setAttribute('data-machine-stats', '');
        for (const stat of media.stats) {
            const cell = el('div', 'min-width:0');
            const value = el('div', 'font:800 19px ui-sans-serif,system-ui;color:#fff;white-space:nowrap');
            value.textContent = stat.value;
            const label = el('div', 'font:700 10px ui-sans-serif,system-ui;letter-spacing:1.4px;color:#7f8ac9;white-space:nowrap;margin-top:1px');
            label.textContent = stat.label;
            cell.append(value, label);
            stats.appendChild(cell);
        }
        masthead.appendChild(stats);
    }
    root.appendChild(masthead);
    // On a phone the machine's picture, its settings and the filter strip fill the
    // glass, and the keyboard covers the rest: a search takes them away, so its
    // results are under the box. A filter that is in use stays in sight.
    const searching = document.createElement('style');
    searching.textContent = `@media (max-width:1000px){
    [data-searching] :is([data-machine-banner],[data-room-notice],[data-room-controls],[data-shelf-head],[data-room-actions],
      [data-shelf-filters]>select:not([data-in-use]),[data-filter-kept][aria-pressed=false]){display:none!important}
    [data-searching] [data-shelf-filters]{margin:10px 0!important;padding:5px 10px!important}
    [data-searching] [data-shelf-stage]{padding-top:14px!important}
    [data-searching] [role=tablist]{gap:6px!important;margin:12px 0 0!important}
    [data-searching] [role=tab]{padding:4px 8px!important;font-size:10px!important;letter-spacing:0!important}}`;
    root.appendChild(searching);
    const board = el('div', 'padding:0 36px;box-sizing:border-box');
    root.appendChild(board);
    for (const banner of media.banners) {
        const b = el('div', `box-sizing:border-box;padding:10px 18px;border:1px solid ${TONE[banner.tone]};border-radius:10px;
      color:${TONE[banner.tone]};background:rgba(0,0,0,.35);font-size:13px;text-align:center;margin-top:14px`);
        b.setAttribute(banner.attr, '');
        b.setAttribute('data-room-notice', '');
        b.textContent = banner.text;
        board.appendChild(b);
    }
    const controls = el('div', '');
    controls.setAttribute('data-room-controls', '');
    board.appendChild(controls);
    const rowHead = (text) => {
        const h = el('div', `display:flex;align-items:center;gap:14px;color:#7f8ac9;font-size:11px;
      font-weight:700;letter-spacing:2px;margin:30px 0 6px`);
        const lab = el('span', 'flex:0 0 auto');
        lab.textContent = text;
        const rule = el('span', 'flex:1;height:1px;background:linear-gradient(90deg,#2a3160,transparent)');
        h.append(lab, rule);
        return h;
    };
    // --- the visitor's own files: the collection, a view of the shelf's stage ------------
    const ownRow = el('div', `display:none;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));
    align-items:start;justify-items:center;gap:28px 18px;position:relative;z-index:1`);
    ownRow.setAttribute('data-own-shelf', '');
    // --- the shelf -----------------------------------------------------------------------
    const shelfHead = rowHead('THE LIBRARY');
    shelfHead.setAttribute('data-shelf-head', '');
    board.appendChild(shelfHead);
    const tabs = el('div', 'display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px');
    tabs.setAttribute('role', 'tablist');
    board.appendChild(tabs);
    const filters = el('div', `display:flex;align-items:center;gap:10px;flex-wrap:wrap;
    padding:12px 14px;margin:0 0 18px;border:1px solid #252d62;border-radius:12px;
    background:linear-gradient(135deg,rgba(24,30,67,.96),rgba(9,12,29,.96))`);
    filters.setAttribute('data-shelf-filters', '');
    const dropdown = (attr, label) => {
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
        option.value = value;
        option.textContent = label;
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
    actions.setAttribute('data-room-actions', '');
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
            media.about(body, footer, close, api);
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
    stage.setAttribute('data-shelf-stage', '');
    const grid = el('div', `display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));
    align-items:start;justify-items:center;gap:26px 18px;position:relative;z-index:1`);
    grid.setAttribute('data-shelf', '');
    const lip = el('div', `position:absolute;left:8px;right:8px;bottom:10px;height:18px;border-radius:4px;
    background:linear-gradient(#575268,#211f2c 42%,#090a10 45%);box-shadow:0 8px 18px rgba(0,0,0,.8)`);
    stage.append(grid, ownRow, lip);
    board.appendChild(stage);
    // The shelf's end: the next titles are painted as it comes into view.
    const sentinel = el('div', 'height:1px');
    board.appendChild(sentinel);
    const hint = el('div', 'text-align:center;color:#4b5384;padding:30px 28px 8px;font-size:12px');
    hint.textContent = '↑↓←→ browse · Enter: play · i: versions and details · /: search · E: remove a saved file · Esc: back · in the machine: Esc returns here';
    root.appendChild(hint);
    // --- state ---------------------------------------------------------------------------
    const query = { ...EMPTY_QUERY, ...initial.query };
    let active = media.listings.find(listing => listing.list === initial.list)
        ?? media.listings.find(listing => listing.titles > 0) ?? media.listings[0];
    const indexes = new Map();
    const loadIndex = (listing) => {
        let pending = indexes.get(listing.list);
        if (!pending)
            indexes.set(listing.list, pending = media.shelf(listing).catch(() => null));
        return pending;
    };
    let index = null;
    let rows = [];
    let matches = [];
    let painted = 0;
    const shelfTiles = [];
    const owned = [];
    let selected = -1;
    let openTitle = initial.title;
    let view = initial.view ?? 'library';
    // When each saved file was last played, for Recently Played.
    const recentKey = `mamekit-recent:${media.game}`;
    let played = {};
    try {
        played = JSON.parse(localStorage.getItem(recentKey) ?? '{}');
    }
    catch { /* none kept */ }
    const keptItem = (list, name) => owned.find(entry => entry.item.list === list && entry.item.set === name)?.item;
    const keptTitle = (title) => index !== null && title.versions.some(version => keptItem(index.list, version.name));
    const place = () => ({
        ...(active && media.listings.length > 1 ? { list: active.list } : {}),
        ...(openTitle ? { title: openTitle } : {}),
        ...(view !== 'library' ? { view } : {}),
        query,
    });
    /** The room's own address for its place: a title's stable URL. */
    const roomUrl = (extra = '') => {
        const at = placeToSearch(place());
        return `${location.pathname}${at}${extra ? `${at ? '&' : '?'}${extra}` : ''}`;
    };
    let writing;
    const writePlace = () => {
        clearTimeout(writing);
        writing = setTimeout(() => { if (inRoom)
            history.replaceState(history.state, '', roomUrl()); }, 150);
    };
    // --- the room's views, in the side nav under the machines ---------------------------
    // They belong to this machine, not to the site: they sit under its name, over its picture.
    const viewHead = el('div', `padding:2px 12px 8px;font:800 11px ui-sans-serif,system-ui;letter-spacing:2px;color:${GOLD};line-height:1.4`);
    viewHead.setAttribute('data-nav-context', '');
    viewHead.textContent = (media.machines.find(machine => machine.game === media.game)?.title ?? 'This machine').toUpperCase();
    nav.extra.appendChild(viewHead);
    // Under them, a montage of the machine's own library: the covers of the shelf's
    // most released titles (the ones with the most versions in MAME's list), in grey.
    const montage = el('div', `position:absolute;inset:0;pointer-events:none;overflow:hidden;
    filter:grayscale(1) brightness(.85);opacity:.4;
    -webkit-mask-image:linear-gradient(to bottom,rgba(0,0,0,.3) 0,#000 70%);mask-image:linear-gradient(to bottom,rgba(0,0,0,.3) 0,#000 70%)`);
    montage.setAttribute('data-nav-montage', '');
    montage.setAttribute('aria-hidden', 'true');
    nav.extra.style.position = 'relative';
    nav.extra.appendChild(montage);
    // Rows of three from the bottom up, each row shifted and every cover turned a little, until the block is full.
    const MONTAGE_ROW = 94;
    const MONTAGE_TURNS = [-7, 5, -5, 6, -6, 4, 8, -4, 3];
    let montageShelf;
    const paintMontage = (shelf = montageShelf) => {
        if (!shelf)
            return;
        montageShelf = shelf;
        montage.textContent = '';
        const rowCount = Math.min(14, Math.ceil(Math.max(300, nav.extra.clientHeight) / MONTAGE_ROW) + 1);
        // Covers and game screens by turns, the most released titles lowest, where the eye lands.
        const ranked = mostReleased(shelf.titles.filter(title => title.art?.cart ?? title.art?.sticker), shelf.titles.length)
            .sort((a, b) => Number(b.versions.some(passedCheck)) - Number(a.versions.some(passedCheck)));
        const screens = ranked.filter(title => title.art?.snap);
        const covers = [...ranked];
        for (let at = 0; at < rowCount * 3; at++) {
            const row = Math.floor(at / 3);
            const screen = (at + row) % 2 === 1 ? screens.shift() : undefined;
            const title = screen ?? covers.shift();
            if (!title)
                break;
            const left = -14 + (at % 3) * 84 + (row % 2 ? 40 : 0);
            const bottom = -22 + row * MONTAGE_ROW + ((at * 7) % 3) * 8;
            const cover = el('div', `position:absolute;left:${left}px;bottom:${bottom}px;width:${TILE_W}px;height:${TILE_H}px;
        transform-origin:left bottom;transform:scale(.56) rotate(${MONTAGE_TURNS[at % MONTAGE_TURNS.length]}deg)`);
            if (screen) {
                const shot = document.createElement('img');
                shot.alt = '';
                shot.decoding = 'async';
                shot.style.cssText = `position:absolute;left:0;bottom:0;width:100%;height:${Math.round(TILE_W * 0.82)}px;object-fit:cover;
          box-sizing:border-box;border:6px solid #2a2d3a;border-radius:10px;background:#000;image-rendering:pixelated`;
                const [web, archival] = artworkSources(`carts/${shelf.list}/${screen.art.snap}`);
                shot.addEventListener('error', () => { if (shot.src.endsWith(web))
                    shot.src = archival;
                else
                    cover.remove(); });
                shot.src = web;
                cover.appendChild(shot);
            }
            else {
                cover.innerHTML = media.draw(shelf, title, title.versions[0], false);
                media.decorate(cover, shelf.list, title.art);
            }
            montage.appendChild(cover);
        }
    };
    addEventListener('resize', () => paintMontage(), { signal });
    const viewItems = new Map();
    for (const [key, label] of [['library', 'Library'], ['collection', 'My Collection'], ['recent', 'Recently Played']]) {
        const item = document.createElement('button');
        item.setAttribute('data-nav-view', key);
        const name = el('span', 'flex:1 1 auto;text-align:left;overflow:hidden;text-overflow:ellipsis');
        name.textContent = label;
        const count = el('span', 'flex:0 0 auto;font:700 11px ui-monospace,monospace;color:#7f8ac9');
        item.append(name, count);
        item.addEventListener('click', () => setView(key, true));
        viewItems.set(key, { item, count });
        nav.extra.appendChild(item);
    }
    nav.extra.style.display = 'flex';
    const paintViews = () => {
        for (const [key, { item, count }] of viewItems) {
            const on = key === view;
            item.setAttribute('aria-pressed', String(on));
            item.style.cssText = `position:relative;z-index:1;display:flex;align-items:center;gap:8px;box-sizing:border-box;width:calc(100% - 14px);margin-left:14px;padding:6px 12px;
        border:0;border-left:1px solid #1c2247;border-radius:0 8px 8px 0;cursor:pointer;
        font:${on ? 700 : 400} 13px ui-sans-serif,system-ui;white-space:nowrap;
        ${on ? `background:rgba(242,194,0,.12);color:#fff;box-shadow:inset 3px 0 0 ${GOLD}` : 'background:transparent;color:#c3c9ee'}`;
            count.textContent = key === 'library' ? media.listings.reduce((sum, listing) => sum + listing.titles, 0).toLocaleString()
                : key === 'collection' ? (owned.length ? String(owned.length) : '') : '';
        }
        const own = view !== 'library';
        shelfHead.firstElementChild.textContent = view === 'collection' ? 'MY COLLECTION' : view === 'recent' ? 'RECENTLY PLAYED' : 'THE LIBRARY';
        grid.style.display = own ? 'none' : 'grid';
        ownRow.style.display = own ? 'grid' : 'none';
        // A list's filters are the library's; the visitor's own files answer the search.
        for (const control of [checkFilter, publisherFilter, decadeFilter, regionFilter, sortBy, keptToggle])
            control.hidden = own;
        tabs.style.visibility = own ? 'hidden' : '';
    };
    function setView(next, user = false) {
        view = next;
        selected = -1;
        paintViews();
        paintFilters();
        render();
        if (user) {
            writePlace();
            scrollTo({ top: 0 });
        }
    }
    // --- tabs: one per list, when the machine has several --------------------------------
    const tabButtons = new Map();
    const tabText = (listing) => {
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
    }
    else {
        tabs.style.display = 'none';
    }
    const paintTabs = () => {
        for (const [list, tab] of tabButtons) {
            const on = list === active?.list;
            tab.setAttribute('aria-selected', String(on));
            tab.style.cssText = `padding:8px 14px;border-radius:9px;font:700 11px ui-monospace,monospace;letter-spacing:1px;cursor:pointer;
        ${on ? `background:${GOLD};color:#1b1b1b;border:2px solid ${GOLD}` : 'background:#111633;color:#cbd1ff;border:2px solid #303a78'}`;
        }
    };
    // --- filters ---------------------------------------------------------------------------
    const fill = (target, all, options, value) => {
        target.textContent = '';
        for (const [key, label] of [['', all], ...options]) {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = label;
            target.appendChild(option);
        }
        // A filter the new list has nothing for falls back to "all".
        target.value = options.some(([key]) => key === value) ? value : '';
        target.style.display = options.length > 1 && view === 'library' ? '' : 'none';
        target.toggleAttribute('data-in-use', target.value !== '');
        return target.value;
    };
    const paintFilters = () => {
        root.toggleAttribute('data-searching', query.text.trim() !== '');
        const facets = index ? shelfFacets(index) : { checks: [], publishers: [], decades: [], regions: [] };
        const CHECK_LABEL = { exact: "Picture is MAME's", runs: 'Runs, differs from MAME', failed: 'Did not pass', unchecked: 'Not checked' };
        query.check = fill(checkFilter, 'Checked: all', facets.checks.map(([check, total]) => [check, `${CHECK_LABEL[check]} (${total.toLocaleString()})`]), query.check);
        query.publisher = fill(publisherFilter, 'Publisher: all', facets.publishers.map(([name, total]) => [name, `${name} (${total.toLocaleString()})`]), query.publisher);
        query.decade = fill(decadeFilter, 'Years: all', facets.decades.map(([decade, total]) => [decade, `${decade}s (${total.toLocaleString()})`]), query.decade);
        query.region = fill(regionFilter, 'Region: all', facets.regions.map(([region, total]) => [region, `${region} (${total.toLocaleString()})`]), query.region);
        sortBy.value = query.sort;
        keptToggle.setAttribute('aria-pressed', String(query.kept));
        keptToggle.style.cssText = `padding:7px 12px;border-radius:8px;font:700 12px ui-sans-serif,system-ui;cursor:pointer;
      ${query.kept ? `background:${GOLD};color:#1b1b1b;border:2px solid ${GOLD}` : 'background:#111633;color:#cbd1ff;border:2px solid #303a78'}`;
        const filtered = Boolean(query.text || query.check || query.publisher || query.decade || query.region || query.kept);
        clear.style.display = filtered && (view === 'library' || query.text) ? '' : 'none';
        keptToggle.hidden = view !== 'library';
    };
    const changed = () => { paintFilters(); render(); writePlace(); };
    checkFilter.addEventListener('change', () => { query.check = checkFilter.value; changed(); });
    publisherFilter.addEventListener('change', () => { query.publisher = publisherFilter.value; changed(); });
    decadeFilter.addEventListener('change', () => { query.decade = decadeFilter.value; changed(); });
    regionFilter.addEventListener('change', () => { query.region = regionFilter.value; changed(); });
    sortBy.addEventListener('change', () => { query.sort = sortBy.value; changed(); });
    keptToggle.addEventListener('click', () => { query.kept = !query.kept; changed(); });
    clear.addEventListener('click', () => {
        Object.assign(query, EMPTY_QUERY, { sort: query.sort });
        search.value = '';
        changed();
    });
    search.addEventListener('input', () => {
        query.text = search.value;
        changed();
        // With nothing above them, the first results are at the top of the page.
        if (query.text.trim() && !masthead.offsetHeight)
            scrollTo({ top: 0 });
    });
    // --- tiles -----------------------------------------------------------------------------
    const coverEl = (svg) => {
        const c = el('div', `position:relative;width:${TILE_W}px;height:${TILE_H}px;border-radius:12px;cursor:pointer;
      transition:transform .15s ease, box-shadow .2s ease;box-shadow:0 12px 22px rgba(0,0,0,.45)`);
        c.innerHTML = svg;
        c.setAttribute('data-tile-cover', '');
        c.addEventListener('mouseenter', () => { c.style.transform = 'translateY(-6px)'; });
        c.addEventListener('mouseleave', () => { c.style.transform = ''; });
        return c;
    };
    const titleLine = (text) => {
        const box = el('div', 'max-width:164px;min-height:26px;display:flex;align-items:center;justify-content:center');
        const line = el('div', `display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;
      color:#cbd1ff;font:600 11px ui-sans-serif,system-ui,sans-serif;line-height:13px;text-align:center;word-break:break-word`);
        line.textContent = text;
        box.title = text;
        box.appendChild(line);
        return box;
    };
    const chip = (text, color, title) => {
        const c = el('span', `padding:1px 7px;border-radius:999px;border:1px solid ${color};color:${color};
      font:800 9px ui-monospace,monospace;letter-spacing:.6px;white-space:nowrap`);
        c.textContent = text;
        c.title = title;
        return c;
    };
    const checkChip = (version) => version.check === 'exact'
        ? chip('= MAME', TONE.ok, "Checked against MAME: its picture is MAME's, pixel for pixel")
        : version.check === 'runs' ? chip('RUNS', TONE.warn, 'Checked against MAME: it runs, and its picture differs from MAME\'s')
            : version.check === 'failed' ? chip('FAILED CHECK', TONE.bad, 'Checked against MAME: it did not pass')
                : chip('NOT CHECKED', TONE.muted, 'Not yet checked against MAME');
    /** Why Play cannot start a version this browser does not keep, if it cannot. */
    const unavailable = (version) => version.unmountable
        ? 'this build cannot mount it yet'
        : !version.file ? 'no verified dump to fetch: drop your own copy anywhere on this page' : undefined;
    /** What stands in a version's way, as chips beside its check. */
    const limitChips = (host, version) => {
        if (version.supported === 'no')
            host.appendChild(chip('MAME: NOT WORKING', TONE.bad, "MAME's own list calls this set not working"));
        if (version.unmountable)
            host.appendChild(chip('NO MOUNT YET', TONE.muted, 'This build cannot mount it yet'));
        else if (!version.file)
            host.appendChild(chip('YOUR COPY', TONE.muted, 'No verified dump to fetch: drop your own copy anywhere on this page'));
    };
    function appendMarks(host, list, version) {
        for (const mark of media.marks?.(list, version) ?? []) {
            const c = chip(mark.text, '#aeb8ff', mark.title);
            c.setAttribute(mark.attr[0], mark.attr[1]);
            host.appendChild(c);
        }
    }
    const BOOKMARK = (filled) => `<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4 2h8v12l-4-3-4 3z" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    /** A title's card: its medium, its name and maker, where it is from, and what can be done with it. */
    function buildTitleTile(match) {
        const list = index;
        const { title } = match.row;
        const head = match.versions?.length === 1 ? title.versions[match.versions[0]] : title.versions[0];
        const item = el('div', `scroll-margin:100px 0 20px;display:flex;flex-direction:column;align-items:stretch;gap:4px;
      width:${TILE_W + 10}px;min-width:0;border-radius:10px`);
        item.setAttribute('data-shelf-title', title.name);
        item.dataset.list = list.list;
        item.tabIndex = -1;
        const kept = keptTitle(title);
        if (kept)
            item.dataset.kept = '';
        const cover = coverEl(media.draw(list, title, title.versions[0], kept));
        cover.style.alignSelf = 'center';
        media.decorate(cover, list.list, title.art);
        if (title.versions.length > 1) {
            const more = el('span', `position:absolute;z-index:2;top:7px;right:7px;padding:2px 8px;border-radius:999px;cursor:pointer;
        background:rgba(8,10,24,.9);border:1px solid #aeb8ff;color:#d5daff;font:800 9px ui-monospace,monospace;letter-spacing:.6px;white-space:nowrap`);
            more.textContent = `+${title.versions.length - 1} VERSION${title.versions.length > 2 ? 'S' : ''}`;
            more.title = 'Other regions, revisions and releases of this title';
            more.setAttribute('data-versions', '');
            more.addEventListener('click', ev => { ev.stopPropagation(); tile.info(); });
            cover.appendChild(more);
        }
        const name = el('div', `margin-top:4px;color:#fff;font:700 13px ui-sans-serif,system-ui;line-height:1.25;
      display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word`);
        name.textContent = title.title;
        const maker = el('div', 'color:#8f99d2;font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap');
        maker.textContent = [title.publisher, title.year].filter(Boolean).join(' · ');
        // Where the version played is from, then only what stands in its way: how
        // its check came out otherwise is in its details and the filter.
        const badges = el('div', 'display:flex;gap:5px;align-items:center;flex-wrap:wrap;min-height:17px;margin-top:2px');
        for (const region of versionRegions(head).slice(0, 3))
            badges.appendChild(chip(region.toUpperCase(), '#5b659f', `This version: ${head.description}`));
        if (head.check === 'failed')
            badges.appendChild(checkChip(head));
        if (!kept)
            limitChips(badges, head);
        appendMarks(badges, list.list, head);
        item.append(cover, name, maker, badges);
        // A search that found the title through its versions says which.
        if (match.versions) {
            const found = el('div', 'color:#8f99d2;font-size:10px;line-height:1.3');
            found.setAttribute('data-matched-versions', '');
            found.textContent = match.versions.slice(0, 3).map(at => title.versions[at].tags.join(', ') || title.versions[at].name).join(' · ')
                + (match.versions.length > 3 ? ` · +${match.versions.length - 3}` : '');
            item.appendChild(found);
        }
        const status = el('div', `font:700 10px ui-monospace,monospace;letter-spacing:.5px;color:${GOLD};display:none`);
        status.setAttribute('data-status', '');
        item.appendChild(status);
        item.title = `${head.description} — ${[title.publisher, title.year].filter(Boolean).join(', ')}`;
        const tile = {
            item,
            key: `${list.list}:${title.name}`,
            play: () => { void playVersion(list, title, head, { cover, status }); },
            info: () => openTitlePanel(list, title),
            eject: () => { },
        };
        const can = kept || !unavailable(head);
        const buttons = el('div', 'display:flex;gap:6px;align-items:center;margin-top:4px');
        const playBtn = smallButton('▶ Play', 'data-play', false, media.canPlay && can);
        playBtn.addEventListener('click', ev => { ev.stopPropagation(); tile.play(); });
        const infoBtn = smallButton('i', 'data-info', false, true);
        infoBtn.title = 'Versions and details';
        infoBtn.addEventListener('click', ev => { ev.stopPropagation(); tile.info(); });
        const mark = smallButton('', 'data-bookmark', false, can);
        mark.innerHTML = BOOKMARK(kept);
        mark.setAttribute('aria-pressed', String(kept));
        mark.setAttribute('aria-label', kept ? 'In My Collection' : 'Add to My Collection');
        mark.title = kept ? 'In My Collection' : 'Add to My Collection: saved in this browser, without playing it';
        if (kept)
            mark.style.color = GOLD;
        mark.addEventListener('click', ev => {
            ev.stopPropagation();
            const saved = title.versions.map(version => keptItem(list.list, version.name)).find(Boolean);
            if (saved) {
                setView('collection', true);
                flash(addOwned(saved).tile.item);
                return;
            }
            void keepVersion(list, title, head, { cover, status }).then(kept => {
                if (!kept)
                    return;
                toast(`${title.title}: added to My Collection`);
                render();
            });
        });
        buttons.append(playBtn, infoBtn, mark);
        item.appendChild(buttons);
        cover.addEventListener('click', () => tile.play());
        return tile;
    }
    function paintMore() {
        if (!index)
            return;
        for (const match of matches.slice(painted, painted + PAGE)) {
            const tile = buildTitleTile(match);
            shelfTiles.push(tile);
            grid.appendChild(tile.item);
        }
        painted = Math.min(matches.length, painted + PAGE);
    }
    function paintCount() {
        const total = index?.titles.length ?? 0;
        count.textContent = view !== 'library' ? `${savedTiles().length.toLocaleString()} saved`
            : matches.length === total
                ? `${total.toLocaleString()} title${total === 1 ? '' : 's'}`
                : `${matches.length.toLocaleString()} of ${total.toLocaleString()}`;
    }
    function render() {
        const keep = tiles()[selected]?.key;
        grid.textContent = '';
        shelfTiles.splice(0);
        painted = 0;
        matches = queryShelf(rows, query, keptTitle);
        paintOwned();
        paintMore();
        const total = index?.titles.length ?? 0;
        const saved = savedTiles().length;
        paintCount();
        if (!matches.length) {
            const empty = el('div', 'grid-column:1/-1;padding:38px;color:#7982b8;text-align:center;line-height:1.7');
            empty.setAttribute('data-shelf-empty', '');
            empty.textContent = !index || !total
                ? `This list has no titles. Your own ${active ? mediumNoun(active.kind) : 'files'} still play: drop one anywhere on this page.`
                : 'Nothing on this shelf matches.';
            grid.appendChild(empty);
        }
        ownEmpty.style.display = view !== 'library' && !saved ? '' : 'none';
        ownEmpty.textContent = query.text && owned.length ? 'Nothing here matches.'
            : view === 'recent' ? 'Nothing played yet. What you play is listed here, latest first.'
                : 'Nothing saved yet. Play a title or bookmark it, or drop your own file anywhere on this page.';
        paintViews();
        const at = keep ? tiles().findIndex(tile => tile.key === keep) : -1;
        selected = -1;
        if (at >= 0)
            select(at, false);
    }
    async function showShelf(listing, user = false) {
        active = listing;
        paintTabs();
        grid.textContent = '';
        const wait = el('div', 'grid-column:1/-1;padding:38px;color:#7982b8;text-align:center');
        wait.textContent = `Loading ${listing.description}…`;
        grid.appendChild(wait);
        const loaded = await loadIndex(listing);
        if (active !== listing)
            return;
        index = loaded;
        rows = index ? shelfRows(index) : [];
        if (index)
            paintMontage(index);
        if (index && tabButtons.has(listing.list)) {
            tabButtons.get(listing.list).textContent = tabText({ ...listing, titles: index.titles.length });
        }
        paintFilters();
        render();
        if (user)
            writePlace();
    }
    new IntersectionObserver(entries => {
        if (inRoom && entries.some(entry => entry.isIntersecting) && painted < matches.length)
            paintMore();
    }, { rootMargin: '600px' }).observe(sentinel);
    // --- the visitor's own files ---------------------------------------------------------------
    function buildOwned(item) {
        const wrap = el('div', `scroll-margin:100px 0 20px;display:flex;flex:0 0 auto;flex-direction:column;align-items:center;gap:6px;width:${TILE_W + 20}px;border-radius:10px`);
        wrap.setAttribute('data-owned', item.id);
        if (item.set)
            wrap.setAttribute('data-owned-set', item.set);
        wrap.dataset.tone = item.status.tone;
        const cover = coverEl(item.drawing);
        media.decorate(cover, item.list, item.art);
        const status = el('div', `font-size:10px;font-weight:700;letter-spacing:.8px;text-align:center;min-height:13px;
      max-width:${TILE_W + 20}px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:${TONE[item.status.tone]}`);
        status.setAttribute('data-status', '');
        status.textContent = item.status.text;
        status.title = item.whyNot ?? item.status.text;
        // Said under the medium only when something stands in the way.
        if (item.status.tone === 'ok' || item.status.tone === 'warn')
            status.style.display = 'none';
        const needs = el('div', `font:700 10px ui-monospace,monospace;letter-spacing:.5px;color:#f0a35e;text-align:center`);
        needs.setAttribute('data-needs', '');
        const buttons = el('div', 'display:flex;gap:8px;align-items:center;justify-content:center;min-height:30px');
        const rebuild = () => {
            buttons.textContent = '';
            delete buttons.dataset.confirm;
            const play = smallButton('▶ Play', 'data-play', false, item.canPlay);
            play.title = item.canPlay ? 'Run the machine with this loaded' : item.whyNot ?? 'This cannot be played here';
            play.addEventListener('click', ev => { ev.stopPropagation(); tile.play(); });
            const info = smallButton('i', 'data-info', false, true);
            info.addEventListener('click', ev => { ev.stopPropagation(); tile.info(); });
            const eject = smallButton('⏏', 'data-eject', false, true);
            eject.title = 'Remove from this browser';
            eject.addEventListener('click', ev => { ev.stopPropagation(); tile.eject(); });
            buttons.append(play, info, eject);
        };
        const tile = {
            item: wrap,
            key: `own:${item.id}`,
            play: () => { if (item.canPlay)
                bootItem(item);
            else
                toast(item.whyNot ?? `${item.title} cannot be played here`); },
            info: () => openOwnedPanel(item),
            // Two steps and no dialog: a kept file is the visitor's, and gone means gone.
            eject: () => {
                if (buttons.dataset.confirm)
                    return;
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
    function paintOwned() {
        for (const entry of owned) {
            const missing = entry.item.needs?.() ?? [];
            entry.needs.textContent = missing.length ? `NEEDS ${missing.join(' + ')}` : '';
            entry.needs.title = missing.length ? 'Play asks for it first; add it above to boot straight in' : '';
        }
        // The collection answers the search, and is laid out latest played first.
        const words = query.text.toLocaleLowerCase().split(/\s+/).filter(Boolean);
        owned.sort((a, b) => (played[b.item.id] ?? 0) - (played[a.item.id] ?? 0));
        for (const entry of owned) {
            const { item } = entry;
            const text = `${item.title} ${item.sub} ${item.file} ${item.set ?? ''}`.toLocaleLowerCase();
            const visible = words.every(word => text.includes(word)) && (view !== 'recent' || played[item.id] !== undefined);
            entry.tile.item.style.display = visible ? 'flex' : 'none';
            ownRow.appendChild(entry.tile.item);
        }
        ownRow.appendChild(ownEmpty);
    }
    const ownEmpty = el('div', 'grid-column:1/-1;padding:38px;color:#7982b8;text-align:center;line-height:1.7;display:none');
    ownEmpty.setAttribute('data-collection-empty', '');
    function addOwned(item) {
        const existing = owned.find(entry => entry.item.id === item.id);
        if (existing)
            return existing;
        const entry = buildOwned(item);
        owned.push(entry);
        ownRow.appendChild(entry.tile.item);
        paintOwned();
        paintCount();
        paintViews();
        return entry;
    }
    async function removeOwned(item) {
        await media.remove(item).catch(() => { });
        const at = owned.findIndex(entry => entry.item.id === item.id);
        if (at >= 0) {
            owned[at].tile.item.remove();
            owned.splice(at, 1);
        }
        paintOwned();
        render();
    }
    const flash = (item) => {
        item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        item.style.outline = `3px solid ${GOLD}`;
        item.style.outlineOffset = '3px';
        setTimeout(() => { if (tiles()[selected]?.item !== item)
            item.style.outline = 'none'; }, 1400);
    };
    // --- playing ---------------------------------------------------------------------------
    function bootItem(item) {
        if (!media.canPlay) {
            toast('This build cannot run the machine yet');
            return;
        }
        if (item) {
            played[item.id] = Date.now();
            try {
                localStorage.setItem(recentKey, JSON.stringify(played));
            }
            catch { /* not kept */ }
        }
        try {
            sessionStorage.setItem(placeKey, JSON.stringify({ scroll: scrollY, ...(tiles()[selected] ? { selected: tiles()[selected].key } : {}) }));
        }
        catch { /* no session storage: the room opens at its top */ }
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
    const fetching = new Set();
    /** Fetch a version and save it in this browser; the item it became, or nothing when it could not be. */
    async function keepVersion(list, title, version, feedback) {
        const kept = keptItem(list.list, version.name);
        if (kept)
            return kept;
        const why = unavailable(version);
        if (why || !version.file) {
            toast(`${title.title}: ${why}`);
            return undefined;
        }
        if (fetching.has(version.file))
            return undefined;
        fetching.add(version.file);
        const restoreShadow = feedback?.cover?.style.boxShadow;
        if (feedback) {
            feedback.status.style.display = '';
            feedback.status.textContent = '⌕ SEARCHING THE WEB…';
            if (feedback.cover)
                feedback.cover.style.boxShadow = `0 0 34px ${GOLD}66, 0 22px 30px rgba(0,0,0,.75)`;
        }
        try {
            const bytes = await fetchRomBytes(`${list.dumpsKey}/${version.file}`);
            if (!bytes) {
                toast(`${title.title}: no web source had it — insert your own copy instead`);
                return undefined;
            }
            // Named for the version asked for: two sets can be the same chips, and
            // the name is what tells the room which of them this is.
            const saved = await media.ingest(`${version.name}.zip`, bytes, list.list);
            if (typeof saved === 'string') {
                toast(saved);
                return undefined;
            }
            for (const item of saved)
                addOwned(item);
            return saved.find(candidate => candidate.set === version.name) ?? saved[0];
        }
        finally {
            fetching.delete(version.file);
            if (feedback) {
                feedback.status.style.display = 'none';
                if (feedback.cover)
                    feedback.cover.style.boxShadow = restoreShadow ?? '';
            }
        }
    }
    async function playVersion(list, title, version, feedback) {
        if (!media.canPlay) {
            toast('This build cannot run the machine yet');
            return;
        }
        const item = await keepVersion(list, title, version, feedback);
        if (!item)
            return;
        if (item.canPlay && inRoom)
            bootItem(item);
        else {
            setView('collection');
            flash(addOwned(item).tile.item);
            if (item.whyNot)
                toast(`${item.title}: ${item.whyNot}`);
        }
    }
    // --- a title's panel: its versions ----------------------------------------------------
    const facts = (host, rowsOf) => {
        const grid2 = el('div', 'display:grid;grid-template-columns:130px 1fr;gap:3px 10px');
        for (const [name, value] of rowsOf) {
            const k = el('span', 'color:#6b76b8');
            k.textContent = name;
            const v = el('span', 'word-break:break-word');
            v.textContent = value;
            grid2.append(k, v);
        }
        host.appendChild(grid2);
    };
    function openTitlePanel(list, title) {
        openTitle = title.name;
        writePlace();
        openModal((body, footer, close) => {
            body.parentElement.setAttribute('data-title-panel', title.name);
            const top = el('div', 'display:flex;gap:22px;align-items:flex-start;flex-wrap:wrap');
            const cover = coverEl(media.draw(list, title, title.versions[0], keptTitle(title)));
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
                if (at === 0 && title.versions.length > 1)
                    marks.appendChild(chip('PLAYS FIRST', GOLD, 'The version the title\'s tile plays'));
                marks.appendChild(checkChip(version));
                const kept = Boolean(keptItem(list.list, version.name));
                if (!kept)
                    limitChips(marks, version);
                appendMarks(marks, list.list, version);
                if (kept)
                    marks.appendChild(chip('SAVED', '#7fa9ff', 'Saved in this browser'));
                const play = smallButton('▶ Play', 'data-play-version', at === 0, media.canPlay && (kept || !unavailable(version)));
                if (at === 0)
                    play.setAttribute('data-primary', '');
                play.addEventListener('click', () => {
                    void playVersion(list, title, version, { status }).then(() => { if (!inRoom)
                        close(); });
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
                void navigator.clipboard?.writeText(new URL(roomUrl(), location.href).href).then(() => toast('Link copied'), () => { });
            });
            // The primary Play is the first focus, so Enter, Enter plays a title.
            const first = body.querySelector('[data-primary]');
            if (first) {
                const proxy = first;
                setTimeout(() => proxy.focus(), 0);
            }
            footer.append(done, link);
            body.parentElement.parentElement.addEventListener('closed', () => {
                if (openTitle === title.name) {
                    openTitle = undefined;
                    writePlace();
                }
            });
        });
    }
    function openOwnedPanel(item) {
        openModal((body, footer, close) => {
            const h = el('div', `font-size:24px;font-weight:800;color:${GOLD};line-height:1.2;margin-bottom:2px`);
            h.textContent = item.title;
            const subh = el('div', `font-size:12px;font-weight:700;letter-spacing:.8px;color:${TONE[item.status.tone]};margin-bottom:14px`);
            subh.textContent = item.status.text;
            body.append(h, subh);
            facts(body, [...item.facts, ...(item.whyNot ? [['Status', item.whyNot]] : [])]);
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
    async function handleFiles(files) {
        for (const file of files) {
            if (file.size > media.maxBytes) {
                toast(`${file.name}: too big to be software for this machine`);
                continue;
            }
            let bytes;
            try {
                bytes = new Uint8Array(await file.arrayBuffer());
            }
            catch {
                toast(`${file.name}: could not read the file`);
                continue;
            }
            const kept = await media.ingest(file.name, bytes, active?.list);
            if (typeof kept === 'string') {
                if (kept)
                    toast(kept);
                continue;
            }
            // A file of the visitor's own lands in their collection, in view.
            if (kept.length)
                setView('collection');
            for (const item of kept)
                flash(addOwned(item).tile.item);
        }
    }
    picker.addEventListener('change', () => {
        const files = [...(picker.files ?? [])];
        picker.value = '';
        if (files.length)
            void handleFiles(files);
    });
    // dragenter/leave fire on every child crossed, so the depth is counted.
    let dragDepth = 0;
    const armed = (on) => {
        root.style.outline = on ? `3px dashed ${GOLD}` : 'none';
        root.style.outlineOffset = on ? '-10px' : '';
    };
    addEventListener('dragover', ev => { if (inRoom)
        ev.preventDefault(); }, { signal });
    addEventListener('dragenter', ev => { if (!inRoom)
        return; ev.preventDefault(); if (++dragDepth === 1)
        armed(true); }, { signal });
    addEventListener('dragleave', () => { if (!inRoom)
        return; if (--dragDepth <= 0) {
        dragDepth = 0;
        armed(false);
    } }, { signal });
    addEventListener('drop', ev => {
        if (!inRoom)
            return;
        ev.preventDefault();
        dragDepth = 0;
        armed(false);
        const files = [...(ev.dataTransfer?.files ?? [])];
        if (files.length)
            void handleFiles(files);
    }, { signal });
    // --- keyboard and pad ------------------------------------------------------------------
    // The selection walks what the stage shows: the list's titles, or the visitor's own files.
    function savedTiles() { return owned.map(entry => entry.tile).filter(tile => tile.item.style.display !== 'none'); }
    function tiles() { return view === 'library' ? shelfTiles : savedTiles(); }
    function select(at, scroll = true) {
        const list = tiles();
        for (const tile of list)
            tile.item.style.outline = 'none';
        if (!list.length) {
            selected = -1;
            return;
        }
        selected = Math.max(0, Math.min(list.length - 1, at));
        // The shelf grows under the selection as it nears the painted end.
        if (selected >= list.length - 6 && painted < matches.length)
            paintMore();
        const tile = list[selected];
        tile.item.style.outline = `3px solid ${GOLD}`;
        tile.item.style.outlineOffset = '4px';
        if (scroll)
            tile.item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    /** Move by rows using where the tiles actually are: the two shelves wrap differently. */
    function move(dx, dy) {
        const list = tiles();
        if (!list.length)
            return;
        if (selected < 0) {
            select(0);
            return;
        }
        if (dx) {
            select(selected + dx);
            return;
        }
        const from = list[selected].item.getBoundingClientRect();
        const centre = from.left + from.width / 2;
        let best = -1;
        let bestScore = Infinity;
        for (let at = selected + dy; at >= 0 && at < list.length; at += dy) {
            const box = list[at].item.getBoundingClientRect();
            const rowGap = dy > 0 ? box.top - from.top : from.top - box.top;
            if (rowGap < 8)
                continue;
            const score = rowGap * 4 + Math.abs(box.left + box.width / 2 - centre);
            if (score < bestScore) {
                bestScore = score;
                best = at;
            }
            if (rowGap > from.height * 2.5)
                break;
        }
        if (best >= 0)
            select(best);
        else if (dy > 0 && painted < matches.length) {
            paintMore();
            move(0, dy);
        }
    }
    const leave = () => { navigate(sectionUrl(media.section)); };
    const switchList = (step) => {
        if (media.listings.length < 2 || !active)
            return;
        const at = media.listings.indexOf(active);
        void showShelf(media.listings[(at + step + media.listings.length) % media.listings.length], true);
    };
    addEventListener('keydown', ev => {
        if (!inRoom || modalDepth > 0)
            return;
        if (ev.target === search) {
            // In the search box only these leave it; every other key is text.
            if (ev.key === 'Escape') {
                if (search.value) {
                    search.value = '';
                    query.text = '';
                    changed();
                }
                else
                    search.blur();
                ev.preventDefault();
            }
            else if (ev.key === 'ArrowDown' || ev.key === 'Enter') {
                search.blur();
                select(0);
                ev.preventDefault();
            }
            return;
        }
        if (typingTarget(ev) || ev.metaKey || ev.ctrlKey || ev.altKey)
            return;
        const list = tiles();
        switch (ev.key) {
            case 'ArrowRight':
                move(1, 0);
                ev.preventDefault();
                break;
            case 'ArrowLeft':
                move(-1, 0);
                ev.preventDefault();
                break;
            case 'ArrowDown':
                move(0, 1);
                ev.preventDefault();
                break;
            case 'ArrowUp':
                move(0, -1);
                ev.preventDefault();
                break;
            case 'Enter':
                list[selected]?.play();
                break;
            case 'i':
            case 'I':
                list[selected]?.info();
                break;
            case 'e':
            case 'E':
                list[selected]?.eject();
                break;
            case '/':
                search.focus();
                search.select();
                ev.preventDefault();
                break;
            case '[':
                switchList(-1);
                break;
            case ']':
                switchList(1);
                break;
            case 'Escape':
                leave();
                break;
        }
    }, { signal });
    // A pad browses the shelf as the arrows do: the d-pad or left stick moves,
    // the bottom face button plays, the top one opens a title, the right one
    // goes back, and the shoulders change list. Read only while the room is up.
    const padHeld = new Map();
    const padPress = (name, down, now, act) => {
        const since = padHeld.get(name);
        if (!down) {
            padHeld.delete(name);
            return;
        }
        if (since === undefined) {
            padHeld.set(name, now + 380);
            act();
        }
        else if (now >= since) {
            padHeld.set(name, now + 110);
            act();
        }
    };
    const padOnce = (name, down, act) => {
        if (!down) {
            padHeld.delete(name);
            return;
        }
        if (!padHeld.has(name)) {
            padHeld.set(name, Infinity);
            act();
        }
    };
    const modalFocus = (step) => {
        const modal = [...document.querySelectorAll('[data-modal]')].at(-1);
        const targets = modal ? [...modal.querySelectorAll('button:not(:disabled), a[href]')] : [];
        if (!targets.length)
            return;
        const at = targets.indexOf(document.activeElement);
        targets[(at + step + targets.length) % targets.length].focus();
    };
    const pollPads = (now) => {
        if (!inRoom)
            return;
        requestAnimationFrame(pollPads);
        if (!document.hasFocus())
            return;
        for (const pad of navigator.getGamepads?.() ?? []) {
            if (!pad || pad.mapping !== 'standard')
                continue;
            const pressed = (at) => pad.buttons[at]?.pressed === true;
            const x = pad.axes[0] ?? 0;
            const y = pad.axes[1] ?? 0;
            const inModal = modalDepth > 0;
            padPress(`${pad.index}:l`, pressed(14) || x < -0.6, now, () => inModal ? modalFocus(-1) : move(-1, 0));
            padPress(`${pad.index}:r`, pressed(15) || x > 0.6, now, () => inModal ? modalFocus(1) : move(1, 0));
            padPress(`${pad.index}:u`, pressed(12) || y < -0.6, now, () => inModal ? modalFocus(-1) : move(0, -1));
            padPress(`${pad.index}:d`, pressed(13) || y > 0.6, now, () => inModal ? modalFocus(1) : move(0, 1));
            padOnce(`${pad.index}:a`, pressed(0), () => inModal ? document.activeElement?.click() : tiles()[selected]?.play());
            padOnce(`${pad.index}:y`, pressed(3) || pressed(2), () => { if (!inModal)
                tiles()[selected]?.info(); });
            padOnce(`${pad.index}:b`, pressed(1), () => {
                if (inModal)
                    dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
                else
                    leave();
            });
            padOnce(`${pad.index}:lb`, pressed(4), () => { if (!inModal)
                switchList(-1); });
            padOnce(`${pad.index}:rb`, pressed(5), () => { if (!inModal)
                switchList(1); });
        }
    };
    requestAnimationFrame(pollPads);
    // --- go ----------------------------------------------------------------------------------
    paintTabs();
    paintViews();
    paintFilters();
    const shelfReady = active ? showShelf(active) : Promise.resolve(render());
    if (!media.listings.length)
        shelfHead.style.display = 'none';
    void Promise.resolve(media.controls?.(controls, api)).catch(() => { });
    // The visitor's own files: what they came back for, so they land first.
    const kept = await media.owned().catch(() => []);
    for (const item of kept)
        addOwned(item);
    await shelfReady;
    if (kept.length)
        render();
    const back = roomUrl();
    if (signal.aborted)
        return; // the visitor has already gone elsewhere
    if (await media.resume?.(kept, back.replace(/^.*\/app\//, ''))) {
        inRoom = false;
        machineStarted();
        toastHost.remove();
        return;
    }
    // A game's own address: boot the kept file it names, or fall back to the room.
    if (playParam) {
        const item = kept.find(candidate => candidate.id === playParam || candidate.id.split(':').pop() === playParam);
        history.replaceState(history.state, '', back);
        if (item?.canPlay && media.canPlay) {
            bootItem(item);
            return;
        }
    }
    // Back from a game: the same place on the shelf, the same title selected.
    let remembered;
    try {
        const raw = sessionStorage.getItem(placeKey);
        sessionStorage.removeItem(placeKey);
        if (raw)
            remembered = JSON.parse(raw);
    }
    catch { /* no session storage */ }
    if (remembered) {
        if (remembered.selected) {
            let at = tiles().findIndex(tile => tile.key === remembered.selected);
            const wanted = matches.findIndex(match => `${index?.list}:${match.row.title.name}` === remembered.selected);
            while (at < 0 && wanted >= 0 && painted < matches.length) {
                paintMore();
                at = tiles().findIndex(tile => tile.key === remembered.selected);
            }
            if (at >= 0)
                select(at, false);
        }
        scrollTo(0, remembered.scroll);
    }
    else if (openTitle) {
        // A title's own address opens it.
        const shown = index;
        const title = shown?.titles.find(candidate => candidate.name === openTitle);
        if (shown && title)
            openTitlePanel(shown, title);
        else {
            openTitle = undefined;
            writePlace();
        }
    }
}
