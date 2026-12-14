// A deploy must not leave a visitor running two builds at once.
//
// The site is static and cached for ten minutes: a browser can hold a module
// from before a deploy and fetch its neighbour after it. That pairing shipped
// once (`this.frameRunner.baseDiffAttos is not a function`) and nothing here
// could see it, because every other check starts from an empty cache.
//
// Every shipped module is addressed by its own content-hashed filename
// (`x.<hash>.js`), and the previous deploy's changed hashed files stay on disk
// beside the new ones (#353): even a cached page from the previous deploy that
// loads uncached first-screen modules before `build-check.ts` reloads it gets
// its own build's exact files rather than a mix.
//
// Needs a generated app but no ROMs: nothing here boots a machine.

import { expect, test } from '@playwright/test';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';
import { auditAppImportMap, buildAppImportMap, refreshAppImportMaps } from '../../src/gen/app-importmap.ts';

const DIST_ROOT = resolve(process.env.MAMEKIT_OUT_ROOT || join(import.meta.dirname, '../../dist'));
const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function startStaticServer(root: string): Promise<{ url: string; close(): Promise<void> }> {
  // Static file server mirroring GitHub Pages: ignores query strings and serves
  // files strictly by pathname.
  const server = createServer((req, res) => {
    const parsed = new URL(req.url ?? '/', 'http://127.0.0.1');
    let rel = normalize(decodeURIComponent(parsed.pathname)).replace(/^\/+/, '');
    if (rel.includes('..')) { res.writeHead(403).end(); return; }
    let file = join(root, rel || 'index.html');
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!parsed.pathname.endsWith('/')) {
        res.writeHead(301, { location: `${parsed.pathname}/${parsed.search}` }).end();
        return;
      }
      file = join(file, 'index.html');
    }
    if (!existsSync(file)) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, {
      'content-type': MIME[extname(file)] ?? 'application/octet-stream',
      'cache-control': 'no-store',
    });
    res.end(readFileSync(file));
  });
  return new Promise(resolveServer => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolveServer({
        url: `http://127.0.0.1:${port}`,
        close: () => new Promise(done => server.close(() => done())),
      });
    });
  });
}

function stageFirstScreenApp(dest: string): void {
  mkdirSync(join(dest, 'app'), { recursive: true });
  for (const rel of [
    'app/index.html',
    'app/arcade/index.html',
    'app/consoles/index.html',
    'app/computers/index.html',
    'app/main.js',
    'app/registry.js',
  ]) {
    const src = join(DIST_ROOT, rel);
    if (!existsSync(src)) continue;
    mkdirSync(join(dest, rel, '..'), { recursive: true });
    cpSync(src, join(dest, rel));
  }
  for (const tree of ['runtime/core', 'runtime/ir', 'runtime/hardware']) {
    const src = join(DIST_ROOT, tree);
    if (existsSync(src)) cpSync(src, join(dest, tree), { recursive: true });
  }
  writeFileSync(join(dest, 'games.json'), '[]\n');
}

test.describe('deploy cache', () => {
  // The import map only versions what goes through it. Whatever the browser
  // actually fetched as code is asked for here, so a module that reaches the
  // page some other way (a worker, a URL built by hand) fails by name.
  test('every module the browser loads has a content-hashed filename', async ({ page }) => {
    const modules: string[] = [];
    page.on('request', request => {
      const url = new URL(request.url());
      if (request.resourceType() === 'script' || /\.js$/.test(url.pathname)) modules.push(url.pathname + url.search);
    });
    await page.goto('/app/consoles/coleco/');
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    expect(modules.length).toBeGreaterThan(10);
    expect(modules.some(url => /^\/runtime\/core\/generated-frame\.[0-9a-f]{10}\.js$/.test(url))).toBe(true);
    expect(modules.filter(url => !/\.[0-9a-f]{10}\.js$/.test(url))).toEqual([]);
  });

  // A cached page from build 1 opening against build 2 after a breaking export
  // rename across two first-screen modules (`main.js` <-> `router.js`): build 1's
  // hashed URLs still resolve to build 1's exact bytes, so the page boots
  // without throwing a mixed-module error, then reloads cleanly onto build 2.
  test('a page from the previous build resolves its own modules after a second build', async ({ page }) => {
    const scratch = mkdtempSync(join(tmpdir(), 'mamekit-e2e-deploy-'));
    let server: { url: string; close(): Promise<void> } | undefined;
    try {
      stageFirstScreenApp(scratch);
      refreshAppImportMaps(scratch);
      expect(auditAppImportMap(scratch)).toEqual([]);
      const build1 = buildAppImportMap(scratch);
      const build1Html = readFileSync(join(scratch, 'app/index.html'), 'utf8');
      const build1RouterPath = `/${build1.imports['../runtime/core/router.js']!.replace(/^\.\.\//, '')}`;
      const build1MainPath = `/app/${build1.imports['./main.js']!.replace(/^\.\//, '')}`;

      // Build 2: rename an export across first-screen modules `router.js` and
      // `main.js`. Mixing build 1's main with build 2's router (or vice versa)
      // would throw a SyntaxError before `build-check.ts` could reload.
      const routerFile = join(scratch, 'runtime/core/router.js');
      const mainFile = join(scratch, 'app/main.js');
      writeFileSync(routerFile, readFileSync(routerFile, 'utf8').replace(/\bstartApp\b/g, 'startAppV2'));
      writeFileSync(mainFile, readFileSync(mainFile, 'utf8').replace(/\bstartApp\b/g, 'startAppV2'));
      refreshAppImportMaps(scratch);
      expect(auditAppImportMap(scratch)).toEqual([]);
      const build2 = buildAppImportMap(scratch);
      const build2RouterPath = `/${build2.imports['../runtime/core/router.js']!.replace(/^\.\.\//, '')}`;
      expect(build2.build).not.toBe(build1.build);
      expect(build2RouterPath).not.toBe(build1RouterPath);

      server = await startStaticServer(scratch);

      const pageErrors: string[] = [];
      page.on('pageerror', err => pageErrors.push(String(err)));
      const fetched = new Map<string, number>();
      page.on('response', res => {
        const url = new URL(res.url());
        if (url.pathname.endsWith('.js')) fetched.set(url.pathname, res.status());
      });

      // Serve cached build 1 HTML on the first document load only; the reload
      // triggered by build-check.ts receives build 2's live HTML.
      let documentLoads = 0;
      await page.route(`${server.url}/app/**`, async route => {
        if (route.request().resourceType() === 'document' && documentLoads === 0) {
          documentLoads++;
          await route.fulfill({ contentType: 'text/html; charset=utf-8', body: build1Html });
          return;
        }
        if (route.request().resourceType() === 'document') documentLoads++;
        await route.continue();
      });

      await page.goto(`${server.url}/app/`);
      await expect.poll(
        () => page.evaluate(() => document.querySelector<HTMLMetaElement>('meta[name="mamekit-build"]')?.content),
      ).toBe(build2.build);
      await page.locator('[data-game-wall]').waitFor({ state: 'visible' });

      expect(pageErrors).toEqual([]);
      expect(documentLoads).toBe(2);
      expect(fetched.get(build1MainPath)).toBe(200);
      expect(fetched.get(build1RouterPath)).toBe(200);
      expect(fetched.get(build2RouterPath)).toBe(200);

      // Verify directly that build 1's URL still returns build 1's export
      // (`startApp`) while build 2's URL returns build 2's (`startAppV2`).
      const oldBody = await (await fetch(`${server.url}${build1RouterPath}`)).text();
      const newBody = await (await fetch(`${server.url}${build2RouterPath}`)).text();
      expect(oldBody).toContain('export function startApp(');
      expect(oldBody).not.toContain('startAppV2');
      expect(newBody).toContain('export function startAppV2(');
    } finally {
      if (server) await server.close();
      rmSync(scratch, { recursive: true, force: true });
    }
  });

  // A page from before a deploy: the site names another build than the page
  // does. It must load itself again before importing a machine, once.
  test('a page behind the site reloads before it loads a machine', async ({ page }) => {
    let documents = 0;
    page.on('request', request => { if (request.resourceType() === 'document') documents++; });
    await page.route('**/app/build.json', route =>
      route.fulfill({ contentType: 'application/json', body: '{"build":"another-build"}' }));
    await page.goto('/app/consoles/coleco/');
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    expect(documents).toBe(2);
    expect(await page.evaluate(() => sessionStorage.getItem('mamekit-build-reloaded'))).toBe('another-build');
  });

  test('a current page is not reloaded', async ({ page }) => {
    let documents = 0;
    page.on('request', request => { if (request.resourceType() === 'document') documents++; });
    await page.goto('/app/consoles/coleco/');
    await page.locator('[data-room]').waitFor({ state: 'visible' });
    expect(documents).toBe(1);
    expect(await page.evaluate(() => sessionStorage.getItem('mamekit-build-reloaded'))).toBeNull();
  });
});
