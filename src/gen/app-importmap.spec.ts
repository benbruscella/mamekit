import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildAppImportMap, refreshAppImportMaps, renderImportMapTag } from './app-importmap.ts';

const root = mkdtempSync(join(tmpdir(), 'mamekit-importmap-'));
try {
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
  writeFileSync(join(root, 'runtime/core/generated-frame.js'), 'export class GeneratedFrameRunner { baseDiffAttos() {} }\n');
  writeFileSync(join(root, 'runtime/core/generated-frame.ts'), '// source twin ignored\n');
  writeFileSync(join(root, 'runtime/generated/devices/m68000.js'), 'import d from "./m68000.device.ir.json" with { type: "json" };\n');
  writeFileSync(join(root, 'runtime/generated/devices/m68000.device.ir.json'), '{"name":"m68000"}');
  writeFileSync(join(root, 'runtime/generated/devices/raw.ir.json'), '{"ignored":true}');
  writeFileSync(join(root, 'runtime/generated/audio/stream-worklet.js'), '// worklet\n');
  writeFileSync(join(root, 'games/arcade/mk/generated/board.js'), 'import b from "./board.json" with { type: "json" };\n');
  writeFileSync(join(root, 'games/arcade/mk/generated/board.json'), '{"game":"mk"}');
  writeFileSync(join(root, 'games/arcade/mk/config.json'), '{"game":"mk"}');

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
    assert.match(value, new RegExp(`^${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=[0-9a-f]{10}$`));
  }
  assert.equal(first.mainUrl, first.imports['./main.js']);

  // Editing one runtime module rotates only that module's hash; untouched
  // modules (like a 51 MB CPU core) keep the exact same URL for browser caching.
  writeFileSync(join(root, 'runtime/core/generated-frame.js'), 'export class GeneratedFrameRunner { baseDiffAttos() { return 0; } }\n');
  const second = buildAppImportMap(root);
  assert.notEqual(second.imports['../runtime/core/generated-frame.js'], first.imports['../runtime/core/generated-frame.js']);
  assert.equal(second.imports['../runtime/generated/devices/m68000.js'], first.imports['../runtime/generated/devices/m68000.js']);

  // renderImportMapTag produces valid JSON and escapes `<`.
  const tag = renderImportMapTag(first.imports);
  assert.ok(tag.startsWith('<script type="importmap">') && tag.endsWith('</script>'));
  const parsed = JSON.parse(tag.slice('<script type="importmap">'.length, -'</script>'.length));
  assert.deepEqual(parsed.imports, first.imports);
  assert.ok(!renderImportMapTag({ './a</script>': './b' }).includes('</script></script>'));

  // refreshAppImportMaps updates every app entry route and skips /app/g/ redirect stubs.
  const entryHtml = (base: string, map: string, main: string) =>
    `<!doctype html><html><head>${base}${map}</head><body><script type="module" src="${main}"></script></body></html>`;
  writeFileSync(join(root, 'app/index.html'), entryHtml('', tag, first.mainUrl));
  writeFileSync(join(root, 'app/arcade/index.html'), entryHtml('<base href="../">', tag, first.mainUrl));
  writeFileSync(join(root, 'app/arcade/mk/index.html'), entryHtml('<base href="../../">', tag, first.mainUrl));
  const redirectStub = '<!doctype html><html><head><title>Moved</title></head><body></body></html>';
  writeFileSync(join(root, 'app/g/mk/index.html'), redirectStub);

  assert.equal(refreshAppImportMaps(root), 3);
  for (const rel of ['app/index.html', 'app/arcade/index.html', 'app/arcade/mk/index.html']) {
    const html = readFileSync(join(root, rel), 'utf8');
    const match = /<script type="importmap">([\s\S]*?)<\/script>/.exec(html);
    assert.ok(match, `${rel} keeps importmap tag`);
    assert.equal(JSON.parse(match[1]!).imports['../runtime/core/generated-frame.js'], second.imports['../runtime/core/generated-frame.js']);
  }
  assert.equal(readFileSync(join(root, 'app/g/mk/index.html'), 'utf8'), redirectStub);
  assert.equal(refreshAppImportMaps(root), 0, 'second refresh with no changes is a no-op');
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log('app-importmap.spec: content-hashed importmap, selective rotation, and HTML refresh passed');
