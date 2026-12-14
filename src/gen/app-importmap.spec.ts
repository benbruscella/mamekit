import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import {
  auditAppImportMap,
  buildAppImportMap,
  hashedAssetHash,
  hashedAssetPath,
  isHashedAsset,
  plainAssetPath,
  readAssetManifest,
  refreshAppImportMaps,
  removeHashedAssets,
  renderImportMapTag,
  retainPreviousDeployAssets,
  snapshotPreviousAssets,
  syncHashedAppAssets,
} from './app-importmap.ts';

function populateFixture(root: string, frameSource: string): void {
  mkdirSync(join(root, 'app/machine'), { recursive: true });
  mkdirSync(join(root, 'app/arcade/mk'), { recursive: true });
  mkdirSync(join(root, 'app/g/mk'), { recursive: true });
  mkdirSync(join(root, 'runtime/core'), { recursive: true });
  mkdirSync(join(root, 'runtime/generated/devices'), { recursive: true });
  mkdirSync(join(root, 'runtime/generated/audio'), { recursive: true });
  mkdirSync(join(root, 'games/arcade/mk/generated'), { recursive: true });

  writeFileSync(join(root, 'app/main.js'), 'import "./machine/mk.js";\n');
  writeFileSync(join(root, 'app/machine/mk.js'), 'import "../../games/arcade/mk/generated/board.js";\n');
  writeFileSync(join(root, 'runtime/core/generated-board.js'), 'import "./generated-frame.js";\n');
  writeFileSync(join(root, 'runtime/core/generated-frame.js'), frameSource);
  writeFileSync(join(root, 'runtime/core/generated-frame.ts'), '// source twin ignored\n');
  writeFileSync(join(root, 'runtime/generated/devices/m68000.js'), 'import d from "./m68000.device.ir.json" with { type: "json" };\n');
  writeFileSync(join(root, 'runtime/generated/devices/m68000.device.ir.json'), '{"name":"m68000"}');
  writeFileSync(join(root, 'runtime/generated/devices/raw.ir.json'), '{"ignored":true}');
  writeFileSync(join(root, 'runtime/generated/audio/stream-worklet.js'), '// worklet\n');
  writeFileSync(join(root, 'games/arcade/mk/generated/board.js'), 'import b from "./board.json" with { type: "json" };\n');
  writeFileSync(join(root, 'games/arcade/mk/generated/board.json'), '{"game":"mk"}');
  writeFileSync(join(root, 'games/arcade/mk/config.json'), '{"game":"mk","runtimeUrl":"../runtime/generated/audio/"}');
}

function writeEntryPages(root: string, mapTag: string, mainUrl: string): string {
  const entryHtml = (base: string) =>
    `<!doctype html><html><head>${base}${mapTag}</head><body><script type="module" src="${mainUrl}"></script></body></html>`;
  writeFileSync(join(root, 'app/index.html'), entryHtml(''));
  writeFileSync(join(root, 'app/arcade/index.html'), entryHtml('<base href="../">'));
  writeFileSync(join(root, 'app/arcade/mk/index.html'), entryHtml('<base href="../../">'));
  const redirectStub = '<!doctype html><html><head><title>Moved</title></head><body></body></html>';
  writeFileSync(join(root, 'app/g/mk/index.html'), redirectStub);
  return redirectStub;
}

// Path helpers
assert.equal(hashedAssetPath('./main.js', '0123456789'), './main.0123456789.js');
assert.equal(hashedAssetPath('../runtime/generated/devices/m68000.device.ir.json', 'abcdef0123'), '../runtime/generated/devices/m68000.device.ir.abcdef0123.json');
assert.equal(isHashedAsset('main.0123456789.js'), true);
assert.equal(isHashedAsset('m68000.device.ir.abcdef0123.json'), true);
assert.equal(isHashedAsset('main.js'), false);
assert.equal(isHashedAsset('m68000.device.ir.json'), false);
assert.equal(hashedAssetHash('runtime/core/generated-frame.0123456789.js'), '0123456789');
assert.equal(plainAssetPath('runtime/core/generated-frame.0123456789.js'), 'runtime/core/generated-frame.js');
assert.equal(plainAssetPath('runtime/generated/devices/m68000.device.ir.abcdef0123.json'), 'runtime/generated/devices/m68000.device.ir.json');

const root = mkdtempSync(join(tmpdir(), 'mamekit-importmap-'));
try {
  const frameV1 = 'export class GeneratedFrameRunner { baseDiffAttos() {} }\n';
  const frameV2 = 'export class GeneratedFrameRunner { baseDiffAttos() { return 0; } }\n';
  const frameV3 = 'export class GeneratedFrameRunner { baseDiffAttos() { return 1; } }\n';
  populateFixture(root, frameV1);

  const first = buildAppImportMap(root);
  assert.deepEqual(Object.keys(first.imports), [
    '../games/arcade/mk/generated/board.js',
    '../games/arcade/mk/generated/board.json',
    '../runtime/core/generated-board.js',
    '../runtime/core/generated-frame.js',
    '../runtime/generated/audio/stream-worklet.js',
    '../runtime/generated/devices/m68000.device.ir.json',
    '../runtime/generated/devices/m68000.js',
    './machine/mk.js',
    './main.js',
  ]);
  for (const [key, value] of Object.entries(first.imports)) {
    const ext = key.endsWith('.json') ? '\\.json' : '\\.js';
    const stem = key.replace(/\.(?:js|json)$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(value, new RegExp(`^${stem}\\.[0-9a-f]{10}${ext}$`));
  }
  assert.equal(first.mainUrl, first.imports['./main.js']);

  // renderImportMapTag produces valid JSON and escapes `<`.
  const tag = renderImportMapTag(first.imports);
  assert.ok(tag.startsWith('<script type="importmap">') && tag.endsWith('</script>'));
  const parsed = JSON.parse(tag.slice('<script type="importmap">'.length, -'</script>'.length));
  assert.deepEqual(parsed.imports, first.imports);
  assert.ok(!renderImportMapTag({ './a</script>': './b' }).includes('</script></script>'));

  // Build 1: materialize hashed copies beside plain files and refresh pages.
  const redirectStub = writeEntryPages(root, tag, first.mainUrl);
  assert.equal(refreshAppImportMaps(root), 3);
  assert.deepEqual(auditAppImportMap(root), []);
  const frameV1Hashed = resolve(root, 'app', first.imports['../runtime/core/generated-frame.js']!);
  assert.equal(readFileSync(frameV1Hashed, 'utf8'), frameV1);
  assert.equal(readFileSync(join(root, 'runtime/core/generated-frame.js'), 'utf8'), frameV1, 'plain file stays for Node consumers');

  // Build 2: edit one runtime module; only its hash rotates, untouched modules
  // (like a 51 MB CPU core) keep the exact same URL, and Build 1's hashed file
  // stays on disk with Build 1's exact bytes (never mutated in place).
  writeFileSync(join(root, 'runtime/core/generated-frame.js'), frameV2);
  const second = buildAppImportMap(root);
  assert.notEqual(second.imports['../runtime/core/generated-frame.js'], first.imports['../runtime/core/generated-frame.js']);
  assert.equal(second.imports['../runtime/generated/devices/m68000.js'], first.imports['../runtime/generated/devices/m68000.js']);

  assert.equal(refreshAppImportMaps(root), 3);
  for (const rel of ['app/index.html', 'app/arcade/index.html', 'app/arcade/mk/index.html']) {
    const html = readFileSync(join(root, rel), 'utf8');
    const match = /<script type="importmap">([\s\S]*?)<\/script>/.exec(html);
    assert.ok(match, `${rel} keeps importmap tag`);
    assert.equal(JSON.parse(match[1]!).imports['../runtime/core/generated-frame.js'], second.imports['../runtime/core/generated-frame.js']);
  }
  assert.equal(readFileSync(join(root, 'app/g/mk/index.html'), 'utf8'), redirectStub);
  assert.equal(refreshAppImportMaps(root), 0, 'second refresh with no changes is a no-op');

  // Build 1's hashed URL still resolves to Build 1's exact content after Build 2!
  const frameV2Hashed = resolve(root, 'app', second.imports['../runtime/core/generated-frame.js']!);
  assert.equal(readFileSync(frameV2Hashed, 'utf8'), frameV2);
  assert.equal(readFileSync(frameV1Hashed, 'utf8'), frameV1, 'old hashed URL still serves old content after build 2');
  const manifest2 = readAssetManifest(root);
  assert.equal(manifest2?.build, second.build);
  assert.equal(manifest2?.retainedBuild, first.build);
  assert.deepEqual(manifest2?.retained, [
    first.imports['../runtime/core/generated-frame.js']!.replace(/^\.\.\//, ''),
  ]);
  assert.deepEqual(auditAppImportMap(root), []);

  // Each page names the build, app/build.json names the same one, and the id
  // moves with any module.
  const pageBuild = /<meta name="mamekit-build" content="([0-9a-f]{12})">/.exec(readFileSync(join(root, 'app/index.html'), 'utf8'))?.[1];
  assert.equal(pageBuild, second.build);
  assert.equal(JSON.parse(readFileSync(join(root, 'app/build.json'), 'utf8')).build, second.build);
  assert.notEqual(second.build, first.build);

  // Build 3: retains Build 2's hashed file and prunes Build 1's!
  writeFileSync(join(root, 'runtime/core/generated-frame.js'), frameV3);
  const third = buildAppImportMap(root);
  refreshAppImportMaps(root);
  const frameV3Hashed = resolve(root, 'app', third.imports['../runtime/core/generated-frame.js']!);
  assert.equal(readFileSync(frameV3Hashed, 'utf8'), frameV3);
  assert.equal(readFileSync(frameV2Hashed, 'utf8'), frameV2, 'build 2 is retained during build 3');
  assert.equal(existsSync(frameV1Hashed), false, 'build 1 is pruned on build 3');
  assert.deepEqual(auditAppImportMap(root), []);

  // snapshotPreviousAssets preserves hashed files across a directory wipe (as in buildApp).
  const snap = snapshotPreviousAssets(root, ['app', 'runtime/core']);
  assert.ok(snap);
  try {
    rmSync(join(root, 'app'), { recursive: true, force: true });
    rmSync(join(root, 'runtime/core'), { recursive: true, force: true });
    mkdirSync(join(root, 'app/machine'), { recursive: true });
    mkdirSync(join(root, 'app/arcade/mk'), { recursive: true });
    mkdirSync(join(root, 'app/g/mk'), { recursive: true });
    mkdirSync(join(root, 'runtime/core'), { recursive: true });
    writeFileSync(join(root, 'app/main.js'), 'import "./machine/mk.js"; // v4\n');
    writeFileSync(join(root, 'app/machine/mk.js'), 'import "../../games/arcade/mk/generated/board.js";\n');
    writeFileSync(join(root, 'runtime/core/generated-board.js'), 'import "./generated-frame.js";\n');
    writeFileSync(join(root, 'runtime/core/generated-frame.js'), frameV1);
    const fourth = buildAppImportMap(root);
    syncHashedAppAssets(root, fourth, snap);
    writeEntryPages(root, renderImportMapTag(fourth.imports), fourth.mainUrl);
    refreshAppImportMaps(root);
    assert.equal(readFileSync(frameV3Hashed, 'utf8'), frameV3, 'wiped tree previous build asset restored from snapshot');
    assert.equal(existsSync(frameV2Hashed), false, 'older asset pruned after rebuild');
    assert.deepEqual(auditAppImportMap(root), []);
  } finally {
    snap.cleanup();
  }

  // removeHashedAssets strips hashed copies without touching plain sources.
  const stagedCopy = join(root, 'staged-test');
  mkdirSync(stagedCopy, { recursive: true });
  writeFileSync(join(stagedCopy, 'm68000.js'), 'plain');
  writeFileSync(join(stagedCopy, 'm68000.0123456789.js'), 'hashed');
  writeFileSync(join(stagedCopy, 'm68000.device.ir.json'), '{}');
  writeFileSync(join(stagedCopy, 'm68000.device.ir.0123456789.json'), '{}');
  removeHashedAssets(stagedCopy);
  assert.equal(existsSync(join(stagedCopy, 'm68000.js')), true);
  assert.equal(existsSync(join(stagedCopy, 'm68000.device.ir.json')), true);
  assert.equal(existsSync(join(stagedCopy, 'm68000.0123456789.js')), false);
  assert.equal(existsSync(join(stagedCopy, 'm68000.device.ir.0123456789.json')), false);
  rmSync(stagedCopy, { recursive: true, force: true });

  // Audit checks: missing worklet, stale pages/manifest, missing/corrupted hashed
  // asset, corrupted retained asset, untracked hashed file, unversioned imports.
  writeFileSync(join(root, 'games/arcade/mk/config.json'), '{"game":"mk","runtimeUrl":"../runtime/elsewhere/"}');
  assert.deepEqual(auditAppImportMap(root), ['the audio worklet ../runtime/elsewhere/stream-worklet.js is not in the import map']);
  writeFileSync(join(root, 'games/arcade/mk/config.json'), '{"game":"mk","runtimeUrl":"../runtime/generated/audio/"}');
  assert.deepEqual(auditAppImportMap(root), []);

  // A module changed after the pages were written: pages, build.json, hashed file and manifest all fail.
  writeFileSync(join(root, 'runtime/core/generated-frame.js'), 'export class GeneratedFrameRunner {}\n');
  const behind = auditAppImportMap(root);
  assert.equal(behind.filter(failure => failure.includes('not the ones the shipped files hash to')).length, 3);
  assert.ok(behind.some(failure => failure.startsWith('app/build.json names build')));
  assert.ok(behind.some(failure => failure.includes('hashed asset is missing on disk')));
  assert.ok(behind.some(failure => failure.startsWith('app/asset-manifest.json names build')));
  refreshAppImportMaps(root);
  assert.deepEqual(auditAppImportMap(root), []);

  // Corrupted current hashed asset content is caught.
  const currentMap = buildAppImportMap(root);
  const currentFrameHashed = resolve(root, 'app', currentMap.imports['../runtime/core/generated-frame.js']!);
  const currentFrameBytes = readFileSync(currentFrameHashed);
  writeFileSync(currentFrameHashed, '// tampered\n');
  assert.ok(auditAppImportMap(root).some(f => f.includes('hashed asset content does not match its filename hash')));
  writeFileSync(currentFrameHashed, currentFrameBytes);
  assert.deepEqual(auditAppImportMap(root), []);

  // Corrupted retained previous-build asset is caught (e.g. if an old URL were overwritten).
  const retainedRel = readAssetManifest(root)!.retained[0]!;
  const retainedPath = join(root, retainedRel);
  const retainedBytes = readFileSync(retainedPath);
  writeFileSync(retainedPath, '// overwritten by new build\n');
  assert.ok(auditAppImportMap(root).some(f => f.includes('retained previous-build asset no longer matches its filename hash')));
  writeFileSync(retainedPath, retainedBytes);
  assert.deepEqual(auditAppImportMap(root), []);

  // Untracked / unpruned hashed asset on disk is caught.
  const orphan = join(root, 'runtime/core/orphan.deadbeef00.js');
  writeFileSync(orphan, '// stale deploy\n');
  assert.ok(auditAppImportMap(root).some(f => f.includes('untracked hashed asset on disk (not pruned)')));
  rmSync(orphan);
  assert.deepEqual(auditAppImportMap(root), []);

  // A module importing a shipped file the map does not version, statically or
  // on demand, is the hole coming back.
  writeFileSync(join(root, 'runtime/core/loader.js'),
    'import raw from "../generated/devices/raw.ir.json" with { type: "json" };\n' +
    'export const later = () => import("../../games/arcade/mk/config.json");\n' +
    'export { GeneratedFrameRunner } from "./generated-frame.js";\n' +
    'const text = "import x from \'../generated/devices/raw.ir.json\'";\n');
  refreshAppImportMaps(root);
  assert.deepEqual(auditAppImportMap(root), [
    'runtime/core/loader.js imports ../generated/devices/raw.ir.json, which the import map does not version (../runtime/generated/devices/raw.ir.json)',
    'runtime/core/loader.js imports ../../games/arcade/mk/config.json, which the import map does not version (../games/arcade/mk/config.json)',
  ]);

  // --- deploy retention across 3 fresh builds (scripts/deploy-pages.sh) -------
  const buildFresh = (dir: string, frame: string) => {
    populateFixture(dir, frame);
    const map = buildAppImportMap(dir);
    writeEntryPages(dir, renderImportMapTag(map.imports), map.mainUrl);
    refreshAppImportMaps(dir);
    return map;
  };
  const emptyPrev = join(root, 'deploy-empty');
  mkdirSync(emptyPrev, { recursive: true });
  const deploy1 = join(root, 'deploy-1');
  const map1 = buildFresh(deploy1, frameV1);
  const res1 = retainPreviousDeployAssets(deploy1, emptyPrev);
  assert.equal(res1.copied, 0, 'first hashed deploy with no prior manifest succeeds cleanly');
  assert.deepEqual(auditAppImportMap(deploy1), []);

  const deploy2 = join(root, 'deploy-2');
  const map2 = buildFresh(deploy2, frameV2);
  const res2 = retainPreviousDeployAssets(deploy2, deploy1);
  assert.equal(res2.copied, 1);
  assert.equal(res2.retainedBuild, map1.build);
  const d1FrameInD2 = resolve(deploy2, 'app', map1.imports['../runtime/core/generated-frame.js']!);
  assert.equal(readFileSync(d1FrameInD2, 'utf8'), frameV1, 'deploy 2 serves deploy 1 old file at its hashed URL');
  assert.deepEqual(auditAppImportMap(deploy2), []);

  // Re-deploying build 2 preserves build 1's retained file rather than dropping it.
  const deploy2b = join(root, 'deploy-2b');
  buildFresh(deploy2b, frameV2);
  const res2b = retainPreviousDeployAssets(deploy2b, deploy2);
  assert.equal(res2b.copied, 1);
  assert.equal(res2b.retainedBuild, map1.build);
  assert.equal(readFileSync(resolve(deploy2b, 'app', map1.imports['../runtime/core/generated-frame.js']!), 'utf8'), frameV1);
  assert.deepEqual(auditAppImportMap(deploy2b), []);

  // Deploy 3 keeps deploy 2's changed asset and prunes deploy 1's!
  const deploy3 = join(root, 'deploy-3');
  buildFresh(deploy3, frameV3);
  const res3 = retainPreviousDeployAssets(deploy3, deploy2);
  assert.equal(res3.copied, 1);
  assert.equal(res3.pruned, 1);
  assert.equal(res3.retainedBuild, map2.build);
  assert.equal(readFileSync(resolve(deploy3, 'app', map2.imports['../runtime/core/generated-frame.js']!), 'utf8'), frameV2);
  assert.equal(existsSync(resolve(deploy3, 'app', map1.imports['../runtime/core/generated-frame.js']!)), false, 'deploy 1 pruned on deploy 3');
  assert.deepEqual(auditAppImportMap(deploy3), []);
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log('app-importmap.spec: content-hashed filenames, retention, pruning, deploy carry-over and audit passed');
