// The app's single page. The menu's sections and the machines' rooms are
// views of one document: going between them swaps what is drawn, with a
// spinner while the next one loads. A running machine is a page of its own --
// leaving it loads afresh, which is what shuts the emulator and its sound
// down completely -- and so is anything outside the app.

import { pinAppBase } from './topbar.ts';

/** What an address under the app's base shows. */
export type Route =
  | { kind: 'menu' }
  /** a machine with a room: its shelf, in this document */
  | { kind: 'room'; game: string }
  /** anything a router does not draw: a running machine, a dossier, the site */
  | { kind: 'load' };

/** The route of a path below the app's base: "consoles/nes/", "arcade/". */
export function routeOf(path: string): Route {
  if (/^(?:(?:arcade|consoles|computers)\/?)?$/.test(path)) return { kind: 'menu' };
  const room = /^(?:consoles|computers)\/([^/]+)\/?$/.exec(path)?.[1];
  return room ? { kind: 'room', game: decodeURIComponent(room) } : { kind: 'load' };
}

const sameView = (a: Route, b: Route): boolean =>
  a.kind === b.kind && (a.kind !== 'room' || a.game === (b as { game: string }).game);

let view = new AbortController();
/** told when a view takes the page: the moment its loading is over */
let painted: (() => void) | undefined;
let started: () => void = () => {};

/** A machine now runs in this view: from here on, going anywhere loads afresh. */
export function machineStarted(): void {
  started();
}

/**
 * The page, for a view about to draw itself: the one before is let go -- its
 * listeners fall with the signal it was given -- and its drawing cleared.
 * Returns the signal the new view hangs its own listeners on.
 */
export function takeView(): AbortSignal {
  view.abort();
  view = new AbortController();
  document.body.textContent = '';
  document.body.style.cssText = '';
  scrollTo(0, 0);
  painted?.();
  return view.signal;
}

let go: (url: string) => void = url => { location.href = url; };

/** Go to an address: within the page when the router draws it, else by loading it. */
export function navigate(url: string): void {
  go(url);
}

function spinner(): () => void {
  const host = document.createElement('div');
  host.setAttribute('data-route-spinner', '');
  host.setAttribute('role', 'status');
  host.setAttribute('aria-label', 'Loading');
  host.style.cssText = 'position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;pointer-events:none';
  const ring = document.createElement('div');
  ring.style.cssText = `width:54px;height:54px;border-radius:50%;border:5px solid rgba(242,194,0,.22);border-top-color:#f2c200;
    box-shadow:0 0 24px rgba(0,0,0,.55);background:rgba(6,7,15,.7)`;
  host.appendChild(ring);
  // A view that is ready at once shows no spinner at all.
  const timer = setTimeout(() => {
    document.documentElement.appendChild(host);
    ring.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 800, iterations: Infinity });
  }, 120);
  return () => { clearTimeout(timer); host.remove(); };
}

/**
 * Start the app on the page's address. `mount` draws a menu or a room, or runs
 * the machine of an address that names one.
 */
export function startApp(mount: (game: string | null) => Promise<void>): void {
  // Relative addresses are the app base's, whatever the page's address becomes.
  const named = /\/(?:arcade|consoles|computers)\/([^/]+)\/?$/.exec(location.pathname)?.[1];
  const game = (named && decodeURIComponent(named)) || new URLSearchParams(location.search).get('g');
  pinAppBase();
  const base = new URL(document.baseURI).pathname;
  const routeAt = (url: URL): Route =>
    url.origin === location.origin && url.pathname.startsWith(base) ? routeOf(url.pathname.slice(base.length)) : { kind: 'load' };

  // An arcade machine's address runs it: nothing here draws over a machine.
  let shown: Route = game && routeAt(new URL(location.href)).kind !== 'room'
    ? { kind: 'load' } : routeAt(new URL(location.href));
  let machine = location.pathname;
  started = () => { shown = { kind: 'load' }; machine = location.pathname; };
  // One view loads at a time; the address may move on while it does.
  let wanted: { route: Route; game: string | null } | undefined;
  let loading = false;
  const draw = async (route: Route, name: string | null): Promise<void> => {
    wanted = { route, game: name };
    if (loading) return;
    loading = true;
    try {
      while (wanted) {
        const next: { route: Route; game: string | null } = wanted;
        wanted = undefined;
        shown = next.route;
        // A running machine draws its own progress.
        const done = next.route.kind === 'load' ? undefined : spinner();
        const taken = new Promise<void>(resolve => { painted = resolve; });
        await Promise.race([mount(next.game), taken]);
        done?.();
      }
    } finally {
      loading = false;
    }
  };
  const nameOf = (route: Route): string | null => route.kind === 'room' ? route.game : null;

  go = href => {
    const url = new URL(href, document.baseURI);
    const route = routeAt(url);
    if (route.kind === 'load' || shown.kind === 'load') { location.href = url.href; return; }
    history.pushState(null, '', url.href);
    if (!sameView(route, shown)) void draw(route, nameOf(route));
  };
  addEventListener('popstate', () => {
    const route = routeAt(new URL(location.href));
    // A machine is left by loading afresh; on its own address, its room answers.
    if (shown.kind === 'load') { if (location.pathname !== machine) location.reload(); return; }
    // Within one view the view answers: a section of the menu, a room's title.
    if (sameView(route, shown)) return;
    if (route.kind === 'load') location.reload();
    else void draw(route, nameOf(route));
  });
  addEventListener('click', ev => {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const link = (ev.target as Element | null)?.closest?.('a[href]');
    if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
    const url = new URL(link.href);
    if (shown.kind === 'load' || url.hash || routeAt(url).kind === 'load') return;
    ev.preventDefault();
    go(url.href);
  });

  void draw(shown, shown.kind === 'menu' ? null : game);
}
