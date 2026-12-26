// The side nav: the app's sections down the left of every page, with the
// consoles and computers the build holds under theirs. It is how a visitor
// goes from one machine to another without passing through the menu, and
// where a room hangs its own views (its library, the visitor's collection).
// Everything on it comes from the manifest; nothing is listed here.

import { SECTION_LABEL, machineUrl, sectionUrl, type TopSection } from './topbar.ts';

const GOLD = '#f2c200';

/** A machine with a room, as the nav names it. */
export interface NavMachine {
  game: string;
  title: string;
  section: 'consoles' | 'computers';
}

/**
 * The machines that have rooms, in the manifest's order. A machine's regional
 * versions (MAME's clones of one parent) are one entry, the parent's, named
 * without the region, as they are one box on the menu.
 */
export function navMachines(manifest: readonly { game: string; kind?: string; fullname?: string; title?: string; cloneof?: string }[]): NavMachine[] {
  const rooms = manifest.filter(entry => entry.kind === 'console' || entry.kind === 'computer');
  const machines: NavMachine[] = [];
  const seen = new Set<string>();
  for (const entry of rooms) {
    const key = entry.cloneof ?? entry.game;
    if (seen.has(key)) continue;
    seen.add(key);
    const head = rooms.find(other => other.game === key) ?? entry;
    const name = (head.fullname ?? head.title ?? head.game).replace(/\s*\([^)]*\)$/, '');
    machines.push({
      game: head.game,
      title: head.kind === 'console' ? name.split(' / ')[0]! : name,
      section: head.kind === 'console' ? 'consoles' : 'computers',
    });
  }
  return machines.sort((a, b) => a.title.localeCompare(b.title));
}

/** What the room's banner says of a machine, from its generated config: its library, processor and picture. */
export function machineStats(
  board: { cpus: readonly { type?: string; clock: number }[]; screen: { width: number; height: number; refresh: number } },
  titles: number,
): { value: string; label: string }[] {
  const cpu = board.cpus[0];
  const rate = cpu ? (cpu.clock >= 1e6 ? `${(cpu.clock / 1e6).toFixed(2)} MHz` : `${(cpu.clock / 1e3).toFixed(0)} kHz`) : '';
  return [
    { value: titles.toLocaleString('en-US'), label: titles === 1 ? 'TITLE' : 'TITLES' },
    ...(cpu?.type ? [{ value: cpu.type.toUpperCase(), label: `CPU · ${rate}` }] : []),
    { value: `${board.screen.width}×${board.screen.height}`, label: `SCREEN · ${board.screen.refresh.toFixed(2)} Hz` },
    ...(board.cpus.length > 1 ? [{ value: String(board.cpus.length), label: 'PROCESSORS' }] : []),
  ];
}

export interface SideNavOptions {
  /** the sections that hold a machine, in order */
  sections: readonly TopSection[];
  machines: readonly NavMachine[];
  /** the section lit, and the machine of it the page is */
  section?: TopSection;
  game?: string;
  /** switch in place (the menu); absent, a section is a link to the menu */
  onSection?: (section: TopSection) => void;
}

export interface SideNav {
  element: HTMLElement;
  /** where a page hangs its own items, under the machines */
  extra: HTMLElement;
  setActive(section: TopSection): void;
}

export function buildSideNav(options: SideNavOptions): SideNav {
  const nav = document.createElement('nav');
  nav.setAttribute('data-side-nav', '');
  nav.setAttribute('aria-label', 'Machines');
  nav.style.cssText = `flex:0 0 232px;width:232px;box-sizing:border-box;position:sticky;top:74px;align-self:flex-start;
    height:calc(100vh - 74px);overflow-y:auto;padding:18px 12px 0;display:flex;flex-direction:column;gap:2px;
    border-right:1px solid #1c2247;background:#080a17;font:13px ui-sans-serif,system-ui;scrollbar-width:thin`;
  // A narrow window has no room for a column: the nav lies across the top and scrolls.
  const narrow = document.createElement('style');
  narrow.textContent = `@media (max-width:1000px){
    [data-nav-frame]{flex-direction:column!important}
    [data-side-nav]{position:static!important;align-self:stretch!important;min-width:0;max-width:100vw;width:auto!important;flex:0 0 auto!important;max-height:none!important;height:auto!important;
      flex-direction:row!important;overflow-x:auto;align-items:center;padding:8px 12px!important;border-right:0!important;border-bottom:1px solid #1c2247}
    [data-side-nav] a,[data-side-nav] button{white-space:nowrap;flex:0 0 auto;margin-left:0!important;border-left:0!important}
    [data-side-nav] [data-nav-extra]{flex-direction:row!important;flex:0 0 auto!important;min-height:0!important;background:none!important;align-items:center;border-top:0!important;margin:0!important;padding:0!important}
    [data-side-nav] [data-nav-context]{padding:0 8px!important}
    [data-side-nav] [data-nav-montage]{display:none}
  }`;
  nav.appendChild(narrow);

  let active = options.section;
  const heads = new Map<TopSection, HTMLElement>();
  const paint = (): void => {
    for (const [section, head] of heads) {
      const on = section === active;
      // The section the page shows is marked the way the page's own machine is: a lit row.
      const lit = on && !options.game;
      head.style.color = on ? GOLD : '#aeb8ff';
      head.style.background = lit ? 'rgba(242,194,0,.12)' : '';
      head.style.boxShadow = lit ? `inset 3px 0 0 ${GOLD}` : '';
      if (on) head.setAttribute('aria-current', 'page'); else head.removeAttribute('aria-current');
    }
  };
  for (const section of options.sections) {
    const head = document.createElement('a');
    head.href = sectionUrl(section);
    head.textContent = SECTION_LABEL[section];
    head.setAttribute('data-tab', section);
    head.style.cssText = `display:block;padding:9px 12px;margin-top:${heads.size ? 8 : 0}px;text-decoration:none;
      font:800 11px ui-sans-serif,system-ui;letter-spacing:2px;border-radius:8px`;
    head.title = `All ${SECTION_LABEL[section].toLowerCase()}`;
    if (options.onSection) head.addEventListener('click', ev => { ev.preventDefault(); options.onSection!(section); });
    heads.set(section, head);
    nav.appendChild(head);
    for (const machine of options.machines.filter(other => other.section === section)) {
      const on = machine.game === options.game;
      const item = document.createElement('a');
      item.href = machineUrl(section, machine.game);
      item.textContent = machine.title;
      item.title = machine.title;
      item.setAttribute('data-nav-machine', machine.game);
      if (on) item.setAttribute('data-current', '');
      item.style.cssText = `display:block;margin-left:14px;padding:6px 12px;border-radius:0 8px 8px 0;border-left:1px solid #1c2247;text-decoration:none;line-height:1.3;
        ${on ? `background:rgba(242,194,0,.12);color:#fff;font-weight:700;box-shadow:inset 3px 0 0 ${GOLD}` : 'color:#c3c9ee'}`;
      if (!on) {
        item.addEventListener('mouseenter', () => { item.style.background = '#141938'; });
        item.addEventListener('mouseleave', () => { item.style.background = ''; });
      }
      nav.appendChild(item);
    }
  }
  paint();
  const extra = document.createElement('div');
  extra.setAttribute('data-nav-extra', '');
  extra.style.cssText = 'display:none;flex:1 0 auto;flex-direction:column;gap:2px;min-height:300px;margin:14px -12px 0;padding:14px 12px 30px;border-top:1px solid #1c2247';
  nav.appendChild(extra);
  return { element: nav, extra, setActive(section) { active = section; paint(); } };
}

/** The page: the top bar over the side nav and the page's own content beside it. */
export function withSideNav(bar: HTMLElement, nav: HTMLElement, content: HTMLElement): HTMLElement {
  const page = document.createElement('div');
  const frame = document.createElement('div');
  frame.setAttribute('data-nav-frame', '');
  frame.style.cssText = 'display:flex;align-items:stretch;background:#06070f';
  content.style.flex = '1 1 0';
  content.style.minWidth = '0';
  frame.append(nav, content);
  page.append(bar, frame);
  return page;
}
