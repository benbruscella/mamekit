import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export interface AppImportMap {
  /** Specifier map relative to `/app/` (`<base href>` on subroutes points here). */
  imports: Record<string, string>;
  /** Versioned URL for `./main.js`, matching its entry in `imports`. */
  mainUrl: string;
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
  return { imports, mainUrl: imports['./main.js'] ?? './main.js' };
}

/** Render the inline `<script type="importmap">` tag for an app HTML page. */
export function renderImportMapTag(imports: Record<string, string>): string {
  const json = JSON.stringify({ imports }).replace(/</g, '\\u003c');
  return `<script type="importmap">${json}</script>`;
}

const IMPORT_MAP_RE = /<script type="importmap">[\s\S]*?<\/script>/;
const MAIN_SCRIPT_RE = /<script type="module" src="\.\/main\.js(?:\?v=[^"]*)?"><\/script>/;

/**
 * Recompute content hashes from `outRoot` and refresh the import map and
 * `main.js` script URL in every app entry HTML page under `outRoot/app`.
 * Used by `mamekit build` after a fast runtime-only rebuild.
 */
export function refreshAppImportMaps(outRoot: string): number {
  const appDir = join(outRoot, 'app');
  if (!existsSync(join(appDir, 'index.html'))) return 0;
  const { imports, mainUrl } = buildAppImportMap(outRoot);
  const mapTag = renderImportMapTag(imports);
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
