// The one top bar (#330): the boot menu, a console's room and a computer's
// room all wear it, so going from one to another never rearranges the page.
// Left to right: the name (the site's home page); in the middle, the sections
// that have machines; the page's search box, where it has one in the bar (the
// menu: a room's is under its machine's name), and the way into the archive.
//
// A page gives it what differs: which section is lit, what a section tab
// does (the menu switches shelves in place, a room links back to the menu),
// and its own search box.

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
  /** the sections that hold a machine, in order; one alone shows no tabs */
  sections: readonly TopSection[];
  active?: TopSection;
  /** switch in place (the menu); absent, a tab is a link to the menu */
  onSection?: (section: TopSection) => void;
  /** the page's search box, styled and placed by the bar */
  search?: HTMLInputElement;
}

export interface TopBar {
  element: HTMLElement;
  setActive(section: TopSection): void;
}

const GOLD = '#f2c200';

export function buildTopBar(options: TopBarOptions): TopBar {
  const bar = document.createElement('header');
  bar.setAttribute('data-top-bar', '');
  // It stays at the top of the window: the sections and the search are one
  // reach away however far down a shelf the visitor is.
  // Three columns, the outer two alike, so the sections sit in the middle of
  // the window whatever is either side of them.
  bar.style.cssText = `position:sticky;top:0;z-index:45;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:14px 22px;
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
  // A narrow window has no room for three columns: the bar wraps instead.
  const narrow = document.createElement('style');
  narrow.textContent = '@media (max-width:900px){[data-top-bar]{display:flex!important;flex-wrap:wrap}}';
  bar.appendChild(narrow);

  const tabs = document.createElement('nav');
  tabs.style.cssText = 'display:flex;gap:8px;flex:0 0 auto';
  const pills = new Map<TopSection, HTMLElement>();
  let active = options.active;
  const paint = (): void => {
    for (const [section, pill] of pills) {
      const on = section === active;
      pill.style.background = on ? GOLD : 'transparent';
      pill.style.color = on ? '#1b1b1b' : '#9fb0ff';
      pill.style.borderColor = on ? GOLD : '#2a3160';
      if (on) pill.setAttribute('aria-current', 'page'); else pill.removeAttribute('aria-current');
    }
  };
  if (options.sections.length > 1) {
    for (const section of options.sections) {
      const pill = document.createElement(options.onSection ? 'button' : 'a');
      pill.textContent = SECTION_LABEL[section];
      pill.setAttribute('data-tab', section);
      pill.style.cssText = `padding:7px 18px;border-radius:20px;border:2px solid #2a3160;text-decoration:none;
        font:800 11px ui-sans-serif,system-ui;letter-spacing:2px;cursor:pointer`;
      if (pill instanceof HTMLAnchorElement) pill.href = sectionUrl(section);
      else pill.addEventListener('click', () => options.onSection!(section));
      pills.set(section, pill);
      tabs.appendChild(pill);
    }
  }
  bar.appendChild(tabs);
  paint();
  // The right column ends short of the corner sash.
  const end = document.createElement('div');
  end.style.cssText = 'display:flex;gap:14px;align-items:center;justify-content:flex-end;min-width:0;padding-right:122px';

  if (options.search) {
    const search = options.search;
    search.type = 'search';
    search.style.cssText = `flex:1 1 220px;min-width:80px;max-width:420px;padding:9px 14px;
      border-radius:20px;border:2px solid #2a3160;background:#0a0c1c;color:#eee;
      font:14px ui-sans-serif,system-ui;outline:none`;
    search.addEventListener('focus', () => { search.style.borderColor = GOLD; });
    search.addEventListener('blur', () => { search.style.borderColor = '#2a3160'; });
    end.appendChild(search);
  }

  const browse = document.createElement('a');
  browse.href = 'browse/';
  browse.textContent = 'BROWSE THE ARCHIVE';
  browse.style.cssText = `padding:8px 14px;border:1px solid #43509a;
    border-radius:999px;color:#b9c3ff;text-decoration:none;font-size:11px;font-weight:800;letter-spacing:1px;flex:0 0 auto`;
  end.appendChild(browse);
  bar.appendChild(end);

  // The corner sash to the source: a band centred on the bar's top-right
  // diagonal inside a clipping square, so both ends cut cleanly at its edges.
  const sashClip = document.createElement('div');
  sashClip.style.cssText = 'position:absolute;top:0;right:0;bottom:0;width:150px;overflow:hidden;z-index:40;pointer-events:none';
  const sash = document.createElement('a');
  sash.href = 'https://github.com/benbruscella/mamekit';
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

  return {
    element: bar,
    setActive(section) { active = section; paint(); },
  };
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
