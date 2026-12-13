import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

export interface AppImportMap {
  /** Specifier map relative to `/app/` (`<base href>` on subroutes points here). */
  imports: Record<string, string>;
  /** Versioned URL for `./main.js`, matching its entry in `imports`. */
  mainUrl: string;
  /** One id for the whole map: it changes when any shipped module does. */
  build: string;
}

function hashFile(filePath: string): string {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex').slice(0, 10);
}

function collectFiles(
  rootDir: string,
  specifierPrefix: string,
  include: (relPath: string) => boolean,
  entries: [string, string][],
): void {
  if (!existsSync(rootDir)) return;
  const walk = (dir: string, relDir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const fullPath = join(dir, entry.name);
      const relPath = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(fullPath, relPath);
      } else if (entry.isFile() && include(relPath)) {
        const key = `${specifierPrefix}${relPath}`;
        entries.push([key, `${key}?v=${hashFile(fullPath)}`]);
      }
    }
  };
  walk(rootDir, '');
}

/**
 * Build a per-file content-hashed import map for every ES module (`.js`) and
 * imported JSON module (`.device.ir.json`, `board.json`) shipped under `outRoot`.
 *
 * Browsers and GitHub Pages' CDN (`max-age=600`) cache unversioned ES modules
 * independently; without versioned transitive specifiers, a deploy that adds or
 * renames a method across two runtime modules (e.g. `generated-board.js` ->
 * `generated-frame.js`) can pair a freshly fetched caller with a cached older
 * callee. Per-file hashes bust changed modules atomically while keeping
 * unchanged modules (such as large CPU cores) cached across deploys.
 */
export function buildAppImportMap(outRoot: string): AppImportMap {
  const entries: [string, string][] = [];
  collectFiles(join(outRoot, 'app'), './', rel => rel.endsWith('.js'), entries);
  collectFiles(
    join(outRoot, 'runtime'),
    '../runtime/',
    rel => rel.endsWith('.js') || rel.endsWith('.device.ir.json'),
    entries,
  );
  collectFiles(
    join(outRoot, 'games'),
    '../games/',
    rel => rel.endsWith('/generated/board.js') || rel.endsWith('/generated/board.json'),
    entries,
  );
  entries.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const imports: Record<string, string> = {};
  for (const [key, value] of entries) imports[key] = value;
  const build = createHash('sha256').update(JSON.stringify(imports)).digest('hex').slice(0, 12);
  return { imports, mainUrl: imports['./main.js'] ?? './main.js', build };
}

/**
 * What an app page carries in its head: the build id the running page compares
 * with the site's (`src/runtime/build-check.ts`), then the import map.
 */
export function renderBuildHead(map: AppImportMap): string {
  return `<meta name="mamekit-build" content="${map.build}">\n${renderImportMapTag(map.imports)}`;
}

/** `app/build.json`: the build the site serves now, read uncached by open pages. */
export function writeBuildId(outRoot: string, map: AppImportMap): void {
  writeFileSync(join(outRoot, 'app/build.json'), `${JSON.stringify({ build: map.build })}\n`);
}

/** Render the inline `<script type="importmap">` tag for an app HTML page. */
export function renderImportMapTag(imports: Record<string, string>): string {
  const json = JSON.stringify({ imports }).replace(/</g, '\\u003c');
  return `<script type="importmap">${json}</script>`;
}

const IMPORT_MAP_RE = /(?:<meta name="mamekit-build" content="[^"]*">\n)?<script type="importmap">[\s\S]*?<\/script>/;
const MAIN_SCRIPT_RE = /<script type="module" src="\.\/main\.js(?:\?v=[^"]*)?"><\/script>/;

/**
 * Recompute content hashes from `outRoot` and refresh the import map and
 * `main.js` script URL in every app entry HTML page under `outRoot/app`.
 * Used by `mamekit build` after a fast runtime-only rebuild.
 */
export function refreshAppImportMaps(outRoot: string): number {
  const appDir = join(outRoot, 'app');
  if (!existsSync(join(appDir, 'index.html'))) return 0;
  const map = buildAppImportMap(outRoot);
  const { mainUrl } = map;
  const mapTag = renderBuildHead(map);
  writeBuildId(outRoot, map);
  const mainTag = `<script type="module" src="${mainUrl}"></script>`;
  let updated = 0;
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        // Legacy /app/g/<game>/ pages are redirect stubs, not app entry pages.
        if (dir === appDir && entry.name === 'g') continue;
        walk(fullPath);
      } else if (entry.isFile() && entry.name === 'index.html') {
        const before = readFileSync(fullPath, 'utf8');
        if (!MAIN_SCRIPT_RE.test(before)) continue;
        let after = before.replace(MAIN_SCRIPT_RE, mainTag);
        if (IMPORT_MAP_RE.test(after)) {
          after = after.replace(IMPORT_MAP_RE, mapTag);
        } else {
          after = after.replace('</head>', `${mapTag}\n</head>`);
        }
        if (after !== before) {
          writeFileSync(fullPath, after);
          updated++;
        }
      }
    }
  };
  walk(appDir);
  return updated;
}

const STATIC_IMPORT_RE =
  /^[ \t]*(?:import\s*|(?:(?:import|export)\b[^'"\n;=]*?|\}\s*)\bfrom\s*)['"]([^'"\n]+)['"]/gm;
const DYNAMIC_IMPORT_RE = /\bimport\(\s*['"]([^'"\n]+)['"]\s*\)/g;

/**
 * The check behind the map: every failure is a way a browser could load one
 * shipped file from its cache and another fresh, across a deploy.
 *
 * - each app page carries the build id, the map and the versioned entry that
 *   the files on disk hash to now (nothing was rewritten after the map);
 * - `app/build.json` names the same build;
 * - every relative import in a shipped module, static or dynamic, resolves to
 *   a file the map versions. A new kind of module or imported asset that the
 *   map does not cover fails here, not in a returning visitor's browser;
 * - the audio worklet every machine's config points at is versioned too.
 */
export function auditAppImportMap(outRoot: string): string[] {
  const failures: string[] = [];
  const appDir = join(outRoot, 'app');
  if (!existsSync(join(appDir, 'index.html'))) return [`${appDir}/index.html: no app was built`];
  const map = buildAppImportMap(outRoot);
  const head = renderBuildHead(map);
  const mainTag = `<script type="module" src="${map.mainUrl}"></script>`;
  if (!map.imports['./main.js']) failures.push('app/main.js is not in the import map');

  let pages = 0;
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) walk(fullPath);
      else if (entry.isFile() && entry.name === 'index.html') {
        const html = readFileSync(fullPath, 'utf8');
        if (!/<script type="module"/.test(html)) continue;
        pages++;
        const page = relative(outRoot, fullPath);
        if (!html.includes(head)) {
          failures.push(`${page}: its build id and import map are not the ones the shipped files hash to`);
        } else if (!html.includes(mainTag)) {
          failures.push(`${page}: its entry script is not ${map.mainUrl}`);
        } else if (html.indexOf(head) > html.indexOf(mainTag)) {
          failures.push(`${page}: the import map comes after the entry script, so it applies to nothing`);
        }
      }
    }
  };
  walk(appDir);
  if (!pages) failures.push('app: no page loads a module');

  const buildFile = join(appDir, 'build.json');
  const served = existsSync(buildFile) ? JSON.parse(readFileSync(buildFile, 'utf8')).build : undefined;
  if (served !== map.build) failures.push(`app/build.json names build ${served}, the shipped files are ${map.build}`);

  const fileOf = (key: string): string => resolve(appDir, key);
  const keyOf = (file: string): string => {
    const rel = relative(appDir, file).split('\\').join('/');
    return rel.startsWith('../') ? rel : `./${rel}`;
  };
  for (const key of Object.keys(map.imports)) {
    if (!key.endsWith('.js')) continue;
    const file = fileOf(key);
    const source = readFileSync(file, 'utf8');
    for (const pattern of [STATIC_IMPORT_RE, DYNAMIC_IMPORT_RE]) {
      pattern.lastIndex = 0;
      for (let found = pattern.exec(source); found; found = pattern.exec(source)) {
        const specifier = found[1]!;
        if (!specifier.startsWith('./') && !specifier.startsWith('../')) continue;
        const target = resolve(dirname(file), specifier);
        if (!existsSync(target)) continue;
        const targetKey = keyOf(target);
        if (!map.imports[targetKey]) {
          failures.push(`${relative(outRoot, file)} imports ${specifier}, which the import map does not version (${targetKey})`);
        }
      }
    }
  }
  // The audio worklet is loaded by URL, not imported: each machine's config
  // says where it is, and the shell asks the map for that address.
  const worklets = new Set<string>();
  const configs = (dir: string): void => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) configs(join(dir, entry.name));
      else if (entry.name === 'config.json') {
        const runtimeUrl = JSON.parse(readFileSync(join(dir, entry.name), 'utf8')).runtimeUrl;
        if (typeof runtimeUrl === 'string') worklets.add(`${runtimeUrl}stream-worklet.js`);
      }
    }
  };
  configs(join(outRoot, 'games'));
  for (const worklet of worklets) {
    if (!map.imports[worklet]) failures.push(`the audio worklet ${worklet} is not in the import map`);
  }
  return failures;
}
