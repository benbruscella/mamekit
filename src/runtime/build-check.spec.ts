import assert from 'node:assert/strict';
import { createBuildCheck, ensureCurrentBuild, type BuildCheckHost } from './build-check.ts';

function host(page: string | undefined, site: () => Promise<string | undefined>) {
  const state = { reloads: 0, asked: 0, reloadedFor: null as string | null, time: 0 };
  const h: BuildCheckHost = {
    pageBuild: () => page,
    siteBuild: () => { state.asked++; return site(); },
    reloadedFor: () => state.reloadedFor,
    markReloadedFor: build => { state.reloadedFor = build; },
    reload: () => { state.reloads++; },
    now: () => state.time,
  };
  return { h, state };
}
const settled = async (p: Promise<void>): Promise<boolean> =>
  Promise.race([p.then(() => true), new Promise<boolean>(r => setTimeout(() => r(false), 20))]);

// The same build: go on, and ask once while the answer is fresh.
{
  const { h, state } = host('aaa', async () => 'aaa');
  const check = createBuildCheck(h, 1000);
  assert.equal(await settled(check()), true);
  assert.equal(await settled(check()), true);
  assert.equal(state.asked, 1);
  state.time = 2000;
  await check();
  assert.equal(state.asked, 2);
  assert.equal(state.reloads, 0);
}

// The site moved on: reload, and never let the import proceed.
{
  const { h, state } = host('aaa', async () => 'bbb');
  const check = createBuildCheck(h);
  assert.equal(await settled(check()), false);
  assert.equal(state.reloads, 1);
  assert.equal(state.reloadedFor, 'bbb');
}

// Already reloaded for that build and still behind: carry on, no loop.
{
  const { h, state } = host('aaa', async () => 'bbb');
  state.reloadedFor = 'bbb';
  assert.equal(await settled(createBuildCheck(h)()), true);
  assert.equal(state.reloads, 0);
}

// The build cannot be read (offline, an older site): carry on.
for (const site of [async () => undefined, async () => { throw new Error('offline'); }]) {
  const { h, state } = host('aaa', site);
  assert.equal(await settled(createBuildCheck(h)()), true);
  assert.equal(state.reloads, 0);
}

// A page that names no build (Node, an older page) is never checked.
{
  const { h, state } = host(undefined, async () => 'bbb');
  assert.equal(await settled(createBuildCheck(h)()), true);
  assert.equal(state.asked, 0);
}
assert.equal(await settled(ensureCurrentBuild()), true, 'outside a browser the check passes');

console.log('build-check.spec: a page behind the site reloads once, and otherwise carries on');
