// The one top bar (#330): the boot menu, a console's room and a computer's
// room all wear it, so going from one to another never rearranges the page.
// Left to right: the name (the site's home page); in the middle, the search
// box of whatever is under it; the way into the archive. The sections are the
// side nav's (sidenav.ts).

export type TopSection = 'arcade' | 'consoles' | 'computers';

export const SECTION_LABEL: Record<TopSection, string> = {
  arcade: 'ARCADE',
  consoles: 'CONSOLES',
  computers: 'COMPUTERS',
};

/**
 * The menu's address for a section, relative to the app's base: a route of
 * its own, `/app/arcade/`, `/app/consoles/`, `/app/computers/`. Each is a
 * real directory in the build, as a machine's page under it is, because a
 * static host rewrites nothing.
 */
export function sectionUrl(section: TopSection): string {
  return `./${section}/`;
}

/**
 * Hold every relative address to the app's base as it is now, before the page's
 * own address changes. A relative `<base>`, and a page with none, resolve
 * against the current address: after `/app/` took `/app/arcade/`, the next tab
 * became `/app/arcade/consoles/` and the art was looked for under it.
 */
export function pinAppBase(): void {
  const root = new URL('./', document.baseURI).href;
  const base = document.querySelector('base') ?? document.head.appendChild(document.createElement('base'));
  base.href = root;
}

/** A machine's page, under its section: `/app/arcade/qbert/`, `/app/consoles/nes/`. */
export function machineUrl(section: TopSection, game: string): string {
  return `./${section}/${encodeURIComponent(game)}/`;
}

/** The section a path names: its last segment, with or without the closing slash. */
export function sectionFromPath(pathname: string): TopSection | undefined {
  const last = /\/([^/]+)\/?$/.exec(pathname)?.[1];
  return last === 'arcade' || last === 'consoles' || last === 'computers' ? last : undefined;
}

/** The sections a manifest fills, in the bar's order: a machine with no kind is an arcade one. */
export function sectionsOf(manifest: readonly { kind?: string }[]): TopSection[] {
  const kinds = new Set(manifest.map(entry => entry.kind === 'console' ? 'consoles'
    : entry.kind === 'computer' ? 'computers' : 'arcade'));
  return (['arcade', 'consoles', 'computers'] as const).filter(section => kinds.has(section));
}

export interface TopBarOptions {
  /** the page's search box, styled and placed by the bar */
  search?: HTMLInputElement;
}

export interface TopBar {
  element: HTMLElement;
}

const GOLD = '#f2c200';

/** Where the bar's end leads, or the drawer on a narrow window. */
export const ARCHIVE_URL = 'browse/';
export const SOURCE_URL = 'https://github.com/benbruscella/mamekit';

export function buildTopBar(options: TopBarOptions): TopBar {
  const bar = document.createElement('header');
  bar.setAttribute('data-top-bar', '');
  // It stays at the top of the window: the search is one reach away however
  // far down a shelf the visitor is. Three columns, the outer two alike, so
  // the search sits in the middle of the window whatever is either side.
  bar.style.cssText = `position:sticky;top:0;z-index:45;display:grid;grid-template-columns:1fr minmax(0,560px) 1fr;align-items:center;gap:14px 22px;
    padding:14px 28px;border-bottom:4px solid ${GOLD};overflow:hidden;
    background:linear-gradient(#141838,#0c0f24);box-shadow:0 6px 30px rgba(242,194,0,.15);
    font:14px ui-sans-serif,system-ui`;

  // The name leads out of the app to the site's home page, one level above it:
  // relative, so it holds under any site root.
  const home = document.createElement('a');
  home.href = '../';
  home.setAttribute('data-home', '');
  home.style.cssText = 'display:flex;flex-direction:column;gap:1px;text-decoration:none;flex:0 0 auto';
  const name = document.createElement('span');
  name.style.cssText = `font:800 24px ui-monospace,monospace;letter-spacing:2px;color:${GOLD};
    text-shadow:0 0 18px rgba(242,194,0,.55), 0 2px 0 #7a5c00`;
  name.textContent = 'MAME History';
  const sub = document.createElement('span');
  sub.style.cssText = 'color:#7f8ac9;letter-spacing:4px;font-size:9px;font-weight:600';
  sub.textContent = 'RETRO GAMING, TRANSPILED';
  home.append(name, sub);
  home.style.justifySelf = 'start';
  bar.appendChild(home);
  // A narrow window has no room for three columns. What is at the end goes in
  // the nav's drawer (sidenav.ts), and on a phone the search has a line of its own.
  const narrow = document.createElement('style');
  narrow.textContent = `@media (max-width:1000px){
    [data-top-bar]{display:flex!important;gap:10px 14px!important;padding:10px 16px!important}
    [data-top-end],[data-top-sash]{display:none!important}
    [data-top-search]{flex:1 1 auto}
  }
  @media (max-width:640px){[data-top-bar]{flex-wrap:wrap}[data-top-search]{flex:1 0 100%}[data-home]>span:first-child{font-size:20px!important}}`;
  bar.appendChild(narrow);

  const middle = document.createElement('div');
  middle.setAttribute('data-top-search', '');
  middle.style.cssText = 'display:flex;min-width:0';
  if (options.search) {
    const search = options.search;
    search.type = 'search';
    search.style.cssText = `flex:1 1 auto;min-width:80px;width:100%;box-sizing:border-box;padding:9px 16px;
      border-radius:20px;border:2px solid #2a3160;background:#0a0c1c;color:#eee;
      font:14px ui-sans-serif,system-ui;outline:none`;
    search.addEventListener('focus', () => { search.style.borderColor = GOLD; });
    search.addEventListener('blur', () => { search.style.borderColor = '#2a3160'; });
    middle.appendChild(search);
  }
  bar.appendChild(middle);
  // The right column ends short of the corner sash.
  const end = document.createElement('div');
  end.setAttribute('data-top-end', '');
  end.style.cssText = 'display:flex;gap:14px;align-items:center;justify-content:flex-end;min-width:0;padding-right:122px';

  const browse = document.createElement('a');
  browse.href = ARCHIVE_URL;
  browse.textContent = 'BROWSE THE ARCHIVE';
  browse.style.cssText = `padding:8px 14px;border:1px solid #43509a;
    border-radius:999px;color:#b9c3ff;text-decoration:none;font-size:11px;font-weight:800;letter-spacing:1px;flex:0 0 auto`;
  end.appendChild(browse);
  bar.appendChild(end);

  // The corner sash to the source: a band centred on the bar's top-right
  // diagonal inside a clipping square, so both ends cut cleanly at its edges.
  const sashClip = document.createElement('div');
  sashClip.setAttribute('data-top-sash', '');
  sashClip.style.cssText = 'position:absolute;top:0;right:0;bottom:0;width:150px;overflow:hidden;z-index:40;pointer-events:none';
  const sash = document.createElement('a');
  sash.href = SOURCE_URL;
  sash.target = '_blank';
  sash.rel = 'noopener';
  sash.textContent = '★ ON GITHUB';
  sash.title = 'Open source — github.com/benbruscella/mamekit';
  sash.style.cssText = `position:absolute;top:23px;right:-65px;width:200px;text-align:center;
    transform:rotate(45deg);pointer-events:auto;
    background:${GOLD};color:#1b1b1b;font-weight:800;font-size:10px;letter-spacing:1px;
    padding:7px 0;box-shadow:0 4px 16px rgba(0,0,0,.5);text-decoration:none`;
  sashClip.appendChild(sash);
  bar.appendChild(sashClip);

  return { element: bar };
}

/**
 * Whether a key press belongs to something the visitor is typing into. A
 * page's own shortcuts (a letter that opens a title, an arrow that moves the
 * selection) must not act on it: the console room's `i` and `e` once fired
 * while a search was being typed, opening a cartridge's details mid-word.
 */
export function typingTarget(ev: KeyboardEvent): boolean {
  const target = ev.target as (EventTarget & { tagName?: string; isContentEditable?: boolean }) | null;
  if (!target || typeof target.tagName !== 'string') return false;
  return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable === true;
}
