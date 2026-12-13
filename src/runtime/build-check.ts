// A page that outlives a deploy must not go on loading modules.
//
// Every module URL carries the hash of its content (src/gen/app-importmap.ts),
// but the hashes live in the page, and a static host ignores the query: a page
// from before a deploy asks for `x.js?v=<old>` and is handed the new file. A
// module it already holds is the old one, so the next import pairs a new
// caller with an old callee. That is how `frameRunner.baseDiffAttos is not a
// function` reached players. The page's build id is checked against the
// site's before a machine's modules are imported; a page that has fallen
// behind is loaded again, which fetches the current page and its hashes.

export interface BuildCheckHost {
  /** The build this page was written by, when it names one. */
  pageBuild(): string | undefined;
  /** The build the site serves now; undefined when it cannot be read. */
  siteBuild(): Promise<string | undefined>;
  /** The site build this tab last reloaded for, so one build reloads once. */
  reloadedFor(): string | null;
  markReloadedFor(build: string): void;
  reload(): void;
  now(): number;
}

/**
 * The check: resolves when the page may go on importing, and never resolves
 * once it has asked for a reload. An answer is kept for `freshMs`, so a menu
 * loading many machines asks once.
 */
export function createBuildCheck(host: BuildCheckHost, freshMs = 30_000): () => Promise<void> {
  let checkedAt = -Infinity;
  let pending: Promise<void> | undefined;
  return () => {
    const page = host.pageBuild();
    if (!page) return Promise.resolve();
    if (pending) return pending;
    if (host.now() - checkedAt < freshMs) return Promise.resolve();
    pending = host.siteBuild().catch(() => undefined).then(site => {
      pending = undefined;
      if (!site || site === page) {
        if (site) checkedAt = host.now();
        return;
      }
      // Reloading did not help once (an edge still serving the old page):
      // carry on rather than loop.
      if (host.reloadedFor() === site) return;
      host.markReloadedFor(site);
      host.reload();
      return new Promise<void>(() => {});
    });
    return pending;
  };
}

const RELOADED_KEY = 'mamekit-build-reloaded';

const browserHost: BuildCheckHost = {
  pageBuild: () => typeof document === 'undefined' ? undefined
    : document.querySelector<HTMLMetaElement>('meta[name="mamekit-build"]')?.content || undefined,
  // Beside the app's entry, wherever the page's own address has moved to.
  siteBuild: () => fetch(new URL('../../app/build.json', import.meta.url), { cache: 'no-store' })
    .then(r => r.ok ? r.json() : undefined)
    .then(json => typeof json?.build === 'string' ? json.build as string : undefined),
  reloadedFor: () => { try { return sessionStorage.getItem(RELOADED_KEY); } catch { return null; } },
  markReloadedFor: build => { try { sessionStorage.setItem(RELOADED_KEY, build); } catch { /* private mode */ } },
  reload: () => location.reload(),
  now: () => Date.now(),
};

/** Resolves when this page is the site's current build (or cannot tell). */
export const ensureCurrentBuild = createBuildCheck(browserHost);
