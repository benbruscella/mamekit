import { createHash } from 'node:crypto';
import {
  constants,
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';

export interface AppImportMap {
  /** Specifier map relative to `/app/` (`<base href>` on subroutes points here). */
  imports: Record<string, string>;
  /** Content-hashed filename URL for `./main.js`, matching its entry in `imports`. */
  mainUrl: string;
  /** One id for the whole map: it changes when any shipped module does. */
  build: string;
}

export interface AssetManifest {
  /** Build id of the current build. */
  build: string;
  /** Paths relative to `outRoot` (POSIX `/`) of every hashed asset in this build. */
  assets: string[];
  /** Build id of the immediately previous build whose changed assets are kept. */
  retainedBuild?: string;
  /** Paths relative to `outRoot` (POSIX `/`) of previous-build hashed assets kept on disk. */
  retained: string[];
}

export interface PreviousAssetsSnapshot {
  manifest: AssetManifest;
  root: string;
  cleanup(): void;
}

export interface RetainDeployResult {
  copied: number;
  unchanged: number;
  pruned: number;
  retainedBuild?: string;
  summary: string;
}

const HASHED_ASSET_RE = /\.([0-9a-f]{10})\.(js|json)$/;
const ASSET_MANIFEST_REL = 'app/asset-manifest.json';

/** Whether `filePath` is a content-hashed asset emitted beside its plain module. */
export function isHashedAsset(filePath: string): boolean {
  return HASHED_ASSET_RE.test(filePath);
}

/** Insert a 10-hex content hash before `.js` or `.json`. */
export function hashedAssetPath(filePath: string, hash: string): string {
  return filePath.replace(/(\.(?:js|json))$/, `.${hash}$1`);
}

/** Extract the 10-hex content hash from a hashed asset path, if present. */
export function hashedAssetHash(filePath: string): string | undefined {
  return HASHED_ASSET_RE.exec(filePath)?.[1];
}

/** Strip the content hash from a hashed asset path to recover its plain sibling path. */
export function plainAssetPath(filePath: string): string {
  return filePath.replace(HASHED_ASSET_RE, '.$2');
}

function hashFile(filePath: string): string {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex').slice(0, 10);
}

function toPosix(path: string): string {
  return path.split('\\').join('/');
}

function isSafeRelativeAsset(rel: string): boolean {
  return (
    typeof rel === 'string' &&
    rel.length > 0 &&
    !rel.startsWith('/') &&
    !rel.includes('\\') &&
    !rel.split('/').includes('..') &&
    isHashedAsset(rel)
  );
}

function copyAssetFile(src: string, dest: string): void {
  mkdirSync(dirname(dest), { recursive: true });
  // Copy-on-write clone on APFS/reflink filesystems (0 extra blocks), falling
  // back to a regular copy elsewhere. Never hardlink: overwriting the plain
  // file on the next build would mutate the retained hashed copy in place.
  copyFileSync(src, dest, constants.COPYFILE_FICLONE);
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
      } else if (entry.isFile() && !isHashedAsset(entry.name) && include(relPath)) {
        const key = `${specifierPrefix}${relPath}`;
        entries.push([key, hashedAssetPath(key, hashFile(fullPath))]);
      }
    }
  };
  walk(rootDir, '');
}

function walkHashedAssets(outRoot: string): string[] {
  const found: string[] = [];
  for (const group of ['app', 'runtime', 'games']) {
    const groupDir = join(outRoot, group);
    if (!existsSync(groupDir)) continue;
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const fullPath = join(dir, entry.name);
        if (entry.isDirectory()) walk(fullPath);
        else if (entry.isFile() && isHashedAsset(entry.name)) {
          found.push(toPosix(relative(outRoot, fullPath)));
        }
      }
    };
    walk(groupDir);
  }
  return found.sort();
}

/** Delete any content-hashed assets inside `rootDir` (used when staging build inputs). */
export function removeHashedAssets(rootDir: string): void {
  if (!existsSync(rootDir)) return;
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) walk(fullPath);
      else if (entry.isFile() && isHashedAsset(entry.name)) rmSync(fullPath, { force: true });
    }
  };
  walk(rootDir);
}

/** Read `app/asset-manifest.json` from `outRoot`, or undefined if missing/unparseable. */
export function readAssetManifest(outRoot: string): AssetManifest | undefined {
  const file = join(outRoot, ASSET_MANIFEST_REL);
  if (!existsSync(file)) return undefined;
  try {
    const parsed = JSON.parse(readFileSync(file, 'utf8')) as Partial<AssetManifest>;
    if (typeof parsed.build !== 'string' || !Array.isArray(parsed.assets)) return undefined;
    return {
      build: parsed.build,
      assets: parsed.assets.filter((item): item is string => typeof item === 'string'),
      ...(typeof parsed.retainedBuild === 'string' ? { retainedBuild: parsed.retainedBuild } : {}),
      retained: Array.isArray(parsed.retained)
        ? parsed.retained.filter((item): item is string => typeof item === 'string')
        : [],
    };
  } catch {
    return undefined;
  }
}

function writeAssetManifest(outRoot: string, manifest: AssetManifest): void {
  const file = join(outRoot, ASSET_MANIFEST_REL);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(manifest)}\n`);
}

/**
 * Snapshot the previous build's manifest and any of its hashed assets under
 * `subdirs` before a rebuild wipes those directories (e.g. `app`, `runtime/core`).
 */
export function snapshotPreviousAssets(
  outRoot: string,
  subdirs: readonly string[],
): PreviousAssetsSnapshot | undefined {
  const manifest = readAssetManifest(outRoot);
  if (!manifest) return undefined;
  const prefixes = subdirs.map(dir => `${toPosix(dir).replace(/\/+$/, '')}/`);
  const root = mkdtempSync(join(tmpdir(), 'mamekit-prev-assets-'));
  const seen = new Set<string>();
  for (const rel of [...manifest.assets, ...manifest.retained]) {
    if (seen.has(rel) || !isSafeRelativeAsset(rel)) continue;
    seen.add(rel);
    if (!prefixes.some(prefix => rel.startsWith(prefix))) continue;
    const src = join(outRoot, rel);
    if (existsSync(src)) copyAssetFile(src, join(root, rel));
  }
  return {
    manifest,
    root,
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  };
}

/**
 * Build a per-file content-hashed import map for every ES module (`.js`) and
 * imported JSON module (`.device.ir.json`, `board.json`) shipped under `outRoot`.
 *
 * Every module is addressed by its own content-hashed filename (`x.<hash>.js`,
 * `x.<hash>.json`) rather than a query string: static hosts like GitHub Pages
 * ignore query strings, so an old cached page asking for `x.js?v=<old>` would
 * receive the new build's file and run mixed first-screen modules before the
 * build check reloads it (#353). With content-hashed filenames and the previous
 * deploy's changed files kept beside the current ones, an old page resolves its
 * own build's exact files while unchanged modules (like the 51 MB `m68000.js`)
 * keep the same URL across deploys.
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
 * Materialize content-hashed copies of every asset in `map`, keep the
 * immediately previous build's changed hashed assets on disk, prune anything
 * older, and record the result in `app/asset-manifest.json`.
 *
 * Plain-named files are left in place so Node consumers (acceptance harness,
 * audits, `mamekit build`) continue to import them by plain name.
 */
export function syncHashedAppAssets(
  outRoot: string,
  map: AppImportMap,
  previous?: { manifest: AssetManifest; root?: string },
): AssetManifest {
  const appDir = join(outRoot, 'app');
  const prevManifest = previous?.manifest ?? readAssetManifest(outRoot);
  const currentAssets: string[] = [];

  for (const [plainSpec, hashedSpec] of Object.entries(map.imports)) {
    const src = resolve(appDir, plainSpec);
    const dest = resolve(appDir, hashedSpec);
    if (!existsSync(dest) || statSync(dest).size !== statSync(src).size) {
      copyAssetFile(src, dest);
    }
    currentAssets.push(toPosix(relative(outRoot, dest)));
  }
  currentAssets.sort();
  const currentSet = new Set(currentAssets);

  const retained: string[] = [];
  let retainedBuild: string | undefined;
  if (prevManifest) {
    const sameBuild = prevManifest.build === map.build;
    const candidates = sameBuild ? prevManifest.retained : prevManifest.assets;
    retainedBuild = sameBuild ? prevManifest.retainedBuild : prevManifest.build;
    const seen = new Set<string>();
    for (const rel of candidates) {
      if (seen.has(rel) || currentSet.has(rel) || !isSafeRelativeAsset(rel)) continue;
      seen.add(rel);
      const dest = join(outRoot, rel);
      if (!existsSync(dest) && previous?.root) {
        const snap = join(previous.root, rel);
        if (existsSync(snap)) copyAssetFile(snap, dest);
      }
      if (existsSync(dest) && hashFile(dest) === hashedAssetHash(rel)) {
        retained.push(rel);
      }
    }
  }
  retained.sort();
  const retainedSet = new Set(retained);

  for (const rel of walkHashedAssets(outRoot)) {
    if (!currentSet.has(rel) && !retainedSet.has(rel)) {
      rmSync(join(outRoot, rel), { force: true });
    }
  }

  const manifest: AssetManifest = {
    build: map.build,
    assets: currentAssets,
    ...(retained.length && retainedBuild ? { retainedBuild } : {}),
    retained,
  };
  writeAssetManifest(outRoot, manifest);
  return manifest;
}

/**
 * Copy the previous deploy's changed hashed assets from `previousDeployRoot`
 * (e.g. a shallow clone of `gh-pages`) into a freshly built `outRoot`, keeping
 * one previous deploy and dropping anything older. Used by `scripts/deploy-pages.sh`.
 */
export function retainPreviousDeployAssets(
  outRoot: string,
  previousDeployRoot: string,
): RetainDeployResult {
  const currentManifest = readAssetManifest(outRoot);
  if (!currentManifest) {
    throw new Error(`${join(outRoot, ASSET_MANIFEST_REL)} is missing; build the app first`);
  }
  const prevManifest = readAssetManifest(previousDeployRoot);
  if (!prevManifest) {
    return {
      copied: 0,
      unchanged: 0,
      pruned: 0,
      summary: 'previous deploy: no asset-manifest.json on gh-pages (first hashed deploy)',
    };
  }

  const sameBuild = prevManifest.build === currentManifest.build;
  const candidates = sameBuild ? prevManifest.retained : prevManifest.assets;
  const retainedBuild = sameBuild ? prevManifest.retainedBuild : prevManifest.build;
  const currentSet = new Set(currentManifest.assets);
  const retained: string[] = [];
  const seen = new Set<string>();
  let copied = 0;
  let unchanged = 0;

  for (const rel of candidates) {
    if (seen.has(rel) || !isSafeRelativeAsset(rel)) continue;
    seen.add(rel);
    if (currentSet.has(rel)) {
      unchanged++;
      continue;
    }
    const src = join(previousDeployRoot, rel);
    if (!existsSync(src)) continue;
    if (hashFile(src) !== hashedAssetHash(rel)) continue;
    copyAssetFile(src, join(outRoot, rel));
    retained.push(rel);
    copied++;
  }
  retained.sort();
  const retainedSet = new Set(retained);
  const pruned = sameBuild
    ? 0
    : prevManifest.retained.filter(rel => !currentSet.has(rel) && !retainedSet.has(rel)).length;

  const updated: AssetManifest = {
    build: currentManifest.build,
    assets: currentManifest.assets,
    ...(retained.length && retainedBuild ? { retainedBuild } : {}),
    retained,
  };
  writeAssetManifest(outRoot, updated);

  const label = retainedBuild ? ` (${retainedBuild})` : '';
  const summary = sameBuild
    ? `previous deploy${label}: same build redeployed; kept ${copied} retained assets`
    : `previous deploy${label}: kept ${copied} changed assets, ${unchanged} unchanged, pruned ${pruned} older`;
  return {
    copied,
    unchanged,
    pruned,
    ...(retained.length && retainedBuild ? { retainedBuild } : {}),
    summary,
  };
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
const MAIN_SCRIPT_RE = /<script type="module" src="\.\/main(?:\.[0-9a-f]{10})?\.js(?:\?v=[^"]*)?"><\/script>/;

/**
 * Recompute content hashes from `outRoot`, emit new hashed assets while keeping
 * the immediately previous build's changed assets on disk, and refresh the
 * import map and `main.<hash>.js` entry URL in every app HTML page under
 * `outRoot/app`. Used by `mamekit build` after a fast runtime-only rebuild.
 */
export function refreshAppImportMaps(outRoot: string): number {
  const appDir = join(outRoot, 'app');
  if (!existsSync(join(appDir, 'index.html'))) return 0;
  const map = buildAppImportMap(outRoot);
  syncHashedAppAssets(outRoot, map);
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
 * - each app page carries the build id, the map and the content-hashed entry
 *   that the files on disk hash to now (nothing was rewritten after the map);
 * - `app/build.json` names the same build;
 * - every mapped asset exists on disk at its hashed filename and its content
 *   hashes to the hash in its name;
 * - `app/asset-manifest.json` lists the current build's hashed assets and any
 *   retained previous-build assets, every retained asset still hashes to its
 *   own filename (old URLs still resolve to old content), and no untracked
 *   hashed assets remain unpruned on disk;
 * - every relative import in a shipped module, static or dynamic, resolves to
 *   a file the map versions;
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
        const page = toPosix(relative(outRoot, fullPath));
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

  // Every mapped module must exist at its content-hashed filename and match its hash.
  const expectedAssets: string[] = [];
  for (const [key, value] of Object.entries(map.imports)) {
    const expectedHash = hashedAssetHash(value);
    if (!expectedHash) {
      failures.push(`${key}: mapped target ${value} is not a content-hashed filename`);
      continue;
    }
    const hashedFile = resolve(appDir, value);
    const rel = toPosix(relative(outRoot, hashedFile));
    expectedAssets.push(rel);
    if (!existsSync(hashedFile)) {
      failures.push(`${rel}: hashed asset is missing on disk`);
    } else if (hashFile(hashedFile) !== expectedHash) {
      failures.push(`${rel}: hashed asset content does not match its filename hash ${expectedHash}`);
    }
  }
  expectedAssets.sort();
  const expectedSet = new Set(expectedAssets);

  // Asset manifest: tracks the current build's hashed files and up to one
  // retained previous build, and guards against unpruned accumulation on disk.
  const manifest = readAssetManifest(outRoot);
  if (!manifest) {
    failures.push(`${ASSET_MANIFEST_REL}: missing or unreadable`);
  } else {
    if (manifest.build !== map.build) {
      failures.push(`${ASSET_MANIFEST_REL} names build ${manifest.build}, the shipped files are ${map.build}`);
    }
    const manifestAssets = [...manifest.assets].sort();
    if (
      manifestAssets.length !== expectedAssets.length ||
      manifestAssets.some((asset, i) => asset !== expectedAssets[i])
    ) {
      failures.push(`${ASSET_MANIFEST_REL}: asset list does not match the current import map`);
    }
    const retainedSet = new Set<string>();
    for (const rel of manifest.retained) {
      if (!isSafeRelativeAsset(rel)) {
        failures.push(`${ASSET_MANIFEST_REL}: invalid retained asset path ${rel}`);
        continue;
      }
      if (expectedSet.has(rel)) {
        failures.push(`${ASSET_MANIFEST_REL}: retained asset ${rel} duplicates a current build asset`);
        continue;
      }
      retainedSet.add(rel);
      const file = join(outRoot, rel);
      const expectedHash = hashedAssetHash(rel)!;
      if (!existsSync(file)) {
        failures.push(`${rel}: retained previous-build asset is missing on disk`);
      } else if (hashFile(file) !== expectedHash) {
        failures.push(`${rel}: retained previous-build asset no longer matches its filename hash ${expectedHash}`);
      }
    }
    for (const rel of walkHashedAssets(outRoot)) {
      if (!expectedSet.has(rel) && !retainedSet.has(rel)) {
        failures.push(`${rel}: untracked hashed asset on disk (not pruned)`);
      }
    }
  }

  const fileOf = (key: string): string => resolve(appDir, key);
  const keyOf = (file: string): string => {
    const rel = toPosix(relative(appDir, file));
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
          failures.push(`${toPosix(relative(outRoot, file))} imports ${specifier}, which the import map does not version (${targetKey})`);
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
