import { mkdirSync, writeFileSync, cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cacheIdentityFromEnv, cachingDisabled, copyTree, entryTree, genCacheRoot, hashTree, readEntry, writeEntry } from './gen-cache.ts';
import { deriveBezelArtwork, copyBezelArtwork } from './bezel-artwork.ts';
import { GAME_CATEGORIES, gameOutputDir, machineRoute } from './output-layout.ts';
import { emitArchiveRoutes } from './archive.ts';
import { emitHomePage } from './home.ts';
import { readBuildManifest } from './build-manifest.ts';
import { stageGeneratedBoards } from './app-targets.ts';
import { inputKeys, sixButtonKeys } from './input-bindings.ts';
import { compileStaged, stageRuntimeTrees, writeStagedTsconfig } from './runtime-build.ts';
import {
  buildAppImportMap,
  removeHashedAssets,
  renderBuildHead,
  snapshotPreviousAssets,
  syncHashedAppAssets,
  writeBuildId,
} from './app-importmap.ts';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

const WEB_ARTWORK_TREES = ['covers', 'media/marquees', 'media/cabinets', 'media/consoles', 'media/computers'];

/**
 * Every software list's shelf art (`carts/<list>/`): the NES's label scans,
 * the C64's covers. A list's art is shipped because its shelf has it, so a
 * list that gains art needs no entry here.
 */
function cartArtTrees(source: string): string[] {
  const carts = join(source, 'carts');
  if (!existsSync(carts)) return [];
  return readdirSync(carts, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && !entry.name.startsWith('_'))
    .map(entry => `carts/${entry.name}`);
}

async function shipWebArtwork(outRoot: string): Promise<void> {
  const source = join(projectRoot, '.data/artwork');
  const target = join(outRoot, 'artwork');
  rmSync(target, { recursive: true, force: true });
  if (!existsSync(source)) return;
  let shipped = 0;
  let bytes = 0;
  for (const tree of [...WEB_ARTWORK_TREES, ...cartArtTrees(source)]) {
    const from = join(source, tree);
    if (!existsSync(from)) continue;
    for (const name of readdirSync(from)) {
      if (!name.endsWith('.webp')) continue;
      const dest = join(target, tree, name);
      mkdirSync(dirname(dest), { recursive: true });
      cpSync(join(from, name), dest);
      shipped++;
      bytes += statSync(dest).size;
    }
  }
  const bezels = await deriveBezelArtwork(source);
  if (bezels?.shipped) {
    copyBezelArtwork(source, target);
    shipped += bezels.shipped;
    bytes += bezels.bytes;
    const saved = bezels.sourceBytes
      ? ` (re-encoded ${(bezels.sourceBytes / 1048576).toFixed(1)} MB of PNG -> ` +
        `${(bezels.bytes / 1048576).toFixed(1)} MB)`
      : '';
    console.log(
      `bezels: ${bezels.shipped} resolved${bezels.unresolved ? `, ${bezels.unresolved} without a usable lay` : ''}${saved}`,
    );
  }
  if (shipped) {
    console.log(`web artwork: ${shipped} images (${(bytes / 1048576).toFixed(1)} MB) -> dist/artwork`);
  }
}

// Painted by the page itself, before the bundle arrives: a white page between
// the menu and a room, or while a room's module loads, read as a broken
// navigation (#330). The colour is the one every page of the app sits on.
const PAGE_BACKDROP = '<style>html,body{margin:0;background:#06070f}</style>';

export async function buildApp(
  outRoot: string,
  includedTargets?: readonly string[],
): Promise<boolean> {
  const included = includedTargets ? new Set(includedTargets) : undefined;
  const appDir = join(outRoot, 'app');
  const runtimeCoreDir = join(outRoot, 'runtime/core');
  const buildDir = join(outRoot, '.build');
  const srcDir = join(buildDir, 'src');
  // Before wiping app/ and runtime/core/, snapshot the previous build's hashed
  // assets from those trees so an incremental rebuild keeps them on disk for
  // any open/cached page from the previous build (#353).
  const previousAssets = snapshotPreviousAssets(outRoot, ['app', 'runtime/core']);
  try {
  // Recreate every compiled tree so renamed modules cannot survive a rebuild.
  rmSync(appDir, { recursive: true, force: true });
  rmSync(runtimeCoreDir, { recursive: true, force: true });
  rmSync(buildDir, { recursive: true, force: true });
  mkdirSync(appDir, { recursive: true });
  mkdirSync(join(srcDir, 'app'), { recursive: true });

  // The runtime, the IR and the hardware packages, staged as `mamekit build`
  // stages them (runtime-build.ts), so the two builds emit the same modules.
  stageRuntimeTrees(srcDir);
  // What each machine is built from, by the hardware manifest's own account:
  // the device types it uses and everything those compose.
  const deviceModules = new Map<string, { device?: string; stream?: string; composedOf: string[]; games: Set<string> }>();
  const hardwareManifestPath = join(outRoot, 'runtime/generated/hardware-manifest.json');
  if (existsSync(hardwareManifestPath)) {
    // The generated hardware tree is hundreds of MB; copyTree clones on APFS.
    // Strip content-hashed copies from the staged tree so the tsc input hash
    // matches a clean build.
    copyTree(join(outRoot, 'runtime/generated'), join(srcDir, 'runtime/generated'));
    removeHashedAssets(join(srcDir, 'runtime/generated'));
    const manifest = JSON.parse(readFileSync(hardwareManifestPath, 'utf8')) as {
      hardware?: {
        type: string;
        uses?: { game: string }[];
        composedOf?: string[];
        executable?: boolean;
        executableKind?: 'cpu' | 'device' | 'audio' | 'composition';
        executableArtifact?: string;
        streamArtifact?: string;
      }[];
    };
    for (const hardware of manifest.hardware ?? []) {
      const uses = hardware.uses ?? [];
      deviceModules.set(hardware.type, {
        ...(hardware.executable && hardware.executableKind === 'device'
          ? { device: `../../runtime/generated/devices/${hardware.type.toLowerCase()}.ts` } : {}),
        ...(hardware.streamArtifact ? { stream: `../../runtime/generated/${hardware.streamArtifact}` } : {}),
        composedOf: hardware.composedOf ?? [],
        games: new Set(uses.map(use => use.game)),
      });
    }
  }
  const generatedEntries = stageGeneratedBoards(outRoot, srcDir, included);
  // One module a machine (#330): its board and the devices it is built from,
  // registered when the module is imported. A page imports the one machine it
  // runs; the boot menu imports none. Importing every machine's board and
  // every device on every page was 250 modules and 90 MB of JavaScript before
  // the menu could paint, which is what made moving between pages slow.
  mkdirSync(join(srcDir, 'app/machine'), { recursive: true });
  for (const entry of generatedEntries) {
    const types = new Set<string>();
    const pending = [...deviceModules].filter(([, module]) => module.games.has(entry.game)).map(([type]) => type);
    while (pending.length) {
      const type = pending.pop()!;
      if (types.has(type)) continue;
      types.add(type);
      pending.push(...deviceModules.get(type)?.composedOf ?? []);
    }
    const devices: string[] = [];
    const streams: string[] = [];
    const imports: string[] = [];
    for (const type of [...types].sort()) {
      const module = deviceModules.get(type);
      if (module?.device) {
        imports.push(`import device_${devices.length} from '${module.device}';`);
        devices.push(`device_${devices.length}`);
      }
      // A stream variant is registered beside the type for any machine that
      // has the type: which of the two a board builds is the board's to say.
      if (module?.stream) {
        imports.push(`import stream_${streams.length} from '${module.stream}';`);
        streams.push(`stream_${streams.length}`);
      }
    }
    writeFileSync(join(srcDir, 'app/machine', `${entry.game}.ts`), `// GENERATED by mamekit — do not edit.
import { registerGeneratedMachine } from '../../runtime/core/generated-machine.ts';
import { registerGeneratedBoard } from '../../runtime/core/generated-board.ts';
import { registerGeneratedDevice, registerGeneratedStreamDevice } from '../../runtime/core/generated-device.ts';
${imports.join('\n')}
import board from '../../${entry.dataPath}/generated/board.ts';

for (const device of [${devices.join(', ')}]) registerGeneratedDevice(device);
for (const device of [${streams.join(', ')}]) registerGeneratedStreamDevice(device);
registerGeneratedMachine(board.machine);
registerGeneratedBoard(board.machine.game, board.createBoard);
`);
  }
  writeFileSync(join(srcDir, 'app/registry.ts'), `// GENERATED by mamekit — do not edit.
// Where each generated machine lives, and how to load one. Nothing here
// imports a machine: app/machine/<game>.js does, when asked for.
const machines: Record<string, { dataPath: string; load: () => Promise<unknown> }> = {
${generatedEntries.map(entry =>
    `  ${JSON.stringify(entry.game)}: { dataPath: '${entry.dataPath}', load: () => import('./machine/${entry.game}.ts') },`).join('\n')}
};

const loading = new Map<string, Promise<void>>();

/** Register a machine's board and devices; a no-op for a machine this build lacks. */
export function loadGeneratedMachine(game: string): Promise<void> {
  let pending = loading.get(game);
  if (!pending) {
    pending = Promise.resolve(machines[game]?.load()).then(() => {});
    loading.set(game, pending);
  }
  return pending;
}

export function generatedGames(): string[] {
  return Object.keys(machines);
}

export function generatedGamePath(game: string): string | undefined {
  return machines[game]?.dataPath;
}
`);

  writeFileSync(join(srcDir, 'app/main.ts'), `// GENERATED by mamekit — do not edit.
// Unified app: no ?g= -> boot menu; ?g=<game> -> load that game's generated
// config (pure knowledge-graph data) and run it.
import { runShell, type ShellConfig } from '../runtime/core/shell.ts';
import { runConsole } from '../runtime/core/console.ts';
import { runSoftwareRoom } from '../runtime/core/software.ts';
import { runMenu } from '../runtime/core/menu.ts';
import { startApp } from '../runtime/core/router.ts';
import { registerGeneratedBoardLoader } from '../runtime/core/generated-board.ts';
import { ensureCurrentBuild } from '../runtime/core/build-check.ts';
import { generatedGamePath, loadGeneratedMachine } from './registry.ts';

// A machine is loaded when something is about to run it: this page's own,
// another regional version picked in a room, a menu tile's cover shot.
// A page from before a deploy would pair the machine's new modules with the
// old ones it already holds, so such a page is loaded again first
// (runtime/core/build-check.ts).
const loadMachine = (game: string): Promise<void> =>
  ensureCurrentBuild().then(() => loadGeneratedMachine(game));
registerGeneratedBoardLoader(loadMachine);

// force https on real domains: AudioWorklet (all sound) needs a secure
// context, and github's own enforcement only kicks in after cert issuance
if (location.protocol === 'http:' && !/^(localhost|127\\.|192\\.168\\.|10\\.)/.test(location.hostname)) {
  location.replace(location.href.replace(/^http:/, 'https:'));
}

// A page served from a cache after a deploy: found out beside the boot, not
// ahead of it, so a current page waits for nothing.
void ensureCurrentBuild();

const fail = (err: unknown) => {
  console.error(err);
  document.body.insertAdjacentHTML('beforeend',
    '<pre style="color:#f66;padding:12px">' + String((err as Error)?.stack ?? err) + '</pre>');
};
// The router reads the page's address: a section alone is the menu, a machine's
// route (or the legacy ?g= param) its room or the running machine. Going
// between them stays in this document (runtime/core/router.ts).
function mount(game: string | null): Promise<void> {
  if (!game) return runMenu().catch(fail);
  const dataPath = generatedGamePath(game);
  if (!dataPath) return Promise.resolve(fail(new Error(\`no generated board for "\${game}"\`)));
  return Promise.all([
    fetch(\`../\${dataPath}/config.json\`, { cache: 'no-cache' })
      .then(r => { if (!r.ok) throw new Error(\`no generated config for "\${game}" — run: mamekit \${game}\`); return r.json(); }),
    // a room reads its slot device (which boards a cartridge can sit on) before anything boots
    loadMachine(game),
  ])
    .then(async ([cfg]) => {
      const config = cfg as ShellConfig;
      if (config.kind === 'console') await runConsole(config);      // console room: cart shelf, drop zone, per-cart boot
      else if (config.kind === 'computer') await runSoftwareRoom(config); // software room: one shelf per software list
      else await runShell(config);
    })
    .catch(fail);
}
startApp(mount);
`);

  // The generated IR JSON is data each module casts to its IR type
  // (`deviceData as unknown as GeneratedDeviceDefinition`), so nothing is
  // checked against the literal types tsc would otherwise infer for every
  // object in it. Inferred, those were 2.4 million types and 8.8 GB, past the
  // heap below once the VRC7's ymfm chip compiled (#188); declared opaque, the
  // program checks in 2.2 GB. tsc then emits no JSON, which it never had to:
  // the generated JSON is already in place in dist (see the restore below).
  writeFileSync(join(srcDir, 'json-modules.d.ts'), `declare module '*.json' {
  const value: unknown;
  export default value;
}
`);
  writeStagedTsconfig(buildDir);

  // The staged tree is tsc's complete input, so its content hash keys the
  // compiled output; the shared identity tag keeps entries answerable to the
  // MAME revision + compiler source they were built from.
  const compiledDir = join(buildDir, 'out');
  const tscCacheId = cachingDisabled() ? undefined : cacheIdentityFromEnv();
  const tscEntryDir = tscCacheId
    ? join(genCacheRoot(), 'app-tsc', hashTree(buildDir).slice(0, 24))
    : undefined;
  if (
    tscEntryDir && tscCacheId &&
    readEntry(tscEntryDir, tscCacheId) && existsSync(entryTree(tscEntryDir))
  ) {
    copyTree(entryTree(tscEntryDir), compiledDir);
    console.log('unified app: compiled output restored from cache');
  } else {
    console.log('compiling unified app with tsc...');
    // One program type-checks every generated device and CPU. The T-Unit
    // video device alone is 4 MB (MAME instantiates all 256 dma_draw
    // template variants), which took tsc past Node's default heap.
    if (!compileStaged(buildDir, 8192).ok) {
      console.error('tsc failed — app emitted but not compiled');
      rmSync(buildDir, { recursive: true, force: true });
      rmSync(appDir, { recursive: true, force: true });
      rmSync(runtimeCoreDir, { recursive: true, force: true });
      return false;
    }
    if (tscEntryDir && tscCacheId) {
      copyTree(compiledDir, entryTree(tscEntryDir));
      writeEntry(tscEntryDir, tscCacheId);
    }
  }
  for (const group of ['app', 'runtime', 'games']) {
    const compiledGroup = join(compiledDir, group);
    if (!existsSync(compiledGroup)) continue;
    cpSync(compiledGroup, join(outRoot, group), { recursive: true });
  }
  // tsc only emits JSON modules that are imported by executable code. The
  // closure manifest, hardware graph/report and device IR are build products
  // consumed by audits and the catalog, so restore the complete staged
  // generated tree after overlaying its compiled JavaScript modules.
  const stagedGenerated = join(srcDir, 'runtime/generated');
  if (existsSync(stagedGenerated)) {
    cpSync(stagedGenerated, join(outRoot, 'runtime/generated'), {
      recursive: true,
      // Incremental hardware generation replaces the TypeScript/IR first.
      // Any JavaScript beside it belongs to the previous compilation and must
      // not overwrite the modules tsc just emitted into the output tree.
      filter: source => !source.endsWith('.js') && !source.endsWith('.js.map'),
    });
  }

  // Content-hashed import map across every shipped ES module and imported JSON:
  // each module is emitted at its own content-hashed filename (`x.<hash>.js`,
  // `x.<hash>.json`) and mapped from its plain specifier, with the previous
  // build's changed hashed files kept on disk (#353). That way a cached page
  // from the previous deploy loads its own build's exact files even before
  // `runtime/core/build-check.ts` reloads it onto the new build.
  const appImportMap = buildAppImportMap(outRoot);
  syncHashedAppAssets(outRoot, appImportMap, previousAssets);
  const { mainUrl } = appImportMap;
  const importMapTag = renderBuildHead(appImportMap);
  writeBuildId(outRoot, appImportMap);
  writeFileSync(join(appDir, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MAME History</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><text y='13' font-size='13'>👾</text></svg>">
${PAGE_BACKDROP}
${importMapTag}
</head>
<body>
<script type="module" src="${mainUrl}"></script>
<noscript>mamekit needs JavaScript.</noscript>
</body>
</html>
`);

  // The menu's sections are routes of their own: /app/arcade/, /app/consoles/
  // and /app/computers/, real directories for the same reason a game's is.
  // The menu reads its section from the path (sectionFromPath); /app/ itself
  // opens the section the visitor left, else the first, and takes its address.
  for (const section of ['arcade', 'consoles', 'computers']) {
    mkdirSync(join(appDir, section), { recursive: true });
    writeFileSync(join(appDir, section, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<base href="../">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MAME History</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><text y='13' font-size='13'>👾</text></svg>">
${PAGE_BACKDROP}
${importMapTag}
</head>
<body>
<script type="module" src="${mainUrl}"></script>
<noscript>mamekit needs JavaScript.</noscript>
</body>
</html>
`);
  }

  // A machine's route is under its section, /app/<section>/<game>/, as a REAL
  // directory (static hosts have no rewrites). <base href="../../"> makes every
  // relative URL resolve exactly as it does on /app/, so the one compiled
  // bundle serves all routes. The address from before the sections,
  // /app/g/<game>/, forwards to it with its query and fragment, so a link
  // already shared still opens the machine.
  for (const category of GAME_CATEGORIES) {
    const categoryDir = join(outRoot, 'games', category);
    if (!existsSync(categoryDir)) continue;
    for (const entry of readdirSync(categoryDir)) {
      if (included && !included.has(entry)) continue;
      const gameDir = gameOutputDir(outRoot, category, entry);
      if (!existsSync(join(gameDir, 'meta.json'))) continue;
      let title = entry;
      try { title = JSON.parse(readFileSync(join(gameDir, 'meta.json'), 'utf8')).title ?? entry; } catch { /* keep slug */ }
      const dir = join(appDir, machineRoute(category, entry));
      mkdirSync(dir, { recursive: true });
      const former = join(appDir, 'g', entry);
      const moved = `../../${machineRoute(category, encodeURIComponent(entry))}/`;
      mkdirSync(former, { recursive: true });
      writeFileSync(join(former, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved</title>
<link rel="canonical" href="${moved}">
<script>location.replace(${JSON.stringify(moved)} + location.search + location.hash);</script>
<noscript><meta http-equiv="refresh" content="0;url=${moved}"></noscript>
</head>
<body><a href="${moved}">This machine has moved.</a></body>
</html>
`);
      writeFileSync(join(dir, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<base href="../../">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><text y='13' font-size='13'>👾</text></svg>">
${PAGE_BACKDROP}
${importMapTag}
</head>
<body>
<script type="module" src="${mainUrl}"></script>
<noscript>mamekit needs JavaScript.</noscript>
</body>
</html>
`);
    }
  }
  const archive = emitArchiveRoutes(outRoot, appDir, included);
  await shipWebArtwork(outRoot);
  // The front door at / (relative links, so it works under a Pages base
  // path): what this is, how it is built, and what plays it. It reads the
  // shipped flyers, so it is written after the artwork lands.
  const home = emitHomePage(outRoot, {
    keyFor: type => inputKeys('', type),
    fighterKeyFor: sixButtonKeys,
    mameRevision: readBuildManifest(outRoot)?.mameRevision,
    included,
  });
  console.log(`home page: ${home.machines} machines, ${home.covers} flyers -> ${join(outRoot, 'index.html')}`);
  rmSync(buildDir, { recursive: true, force: true });
  console.log(
    `archive ready: ${archive.games} games, ${archive.facetValues} facet pages, ` +
    `${archive.dossiers} dossiers`,
  );
  console.log(`app ready: ${join(appDir, 'index.html')}`);
  return true;
  } finally {
    previousAssets?.cleanup();
  }
}

