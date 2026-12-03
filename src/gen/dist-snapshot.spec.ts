import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { snapshotDist, snapshotName, snapshotOwner, snapshotRoot } from './dist-snapshot.ts';

assert.equal(snapshotName('compare', 4242), 'compare-4242');
assert.equal(snapshotName('a b/c', 7), 'a_b_c-7');
assert.equal(snapshotOwner('compare-4242'), 4242);
assert.equal(snapshotOwner('stray'), undefined);

const root = mkdtempSync(join(tmpdir(), 'mamekit-snapshot-'));
try {
  mkdirSync(join(root, 'dist/runtime'), { recursive: true });
  writeFileSync(join(root, 'dist/runtime/a.js'), 'one');
  // A snapshot some run left behind when it was killed: its owner is not running.
  const stale = join(snapshotRoot(root), snapshotName('compare', 2 ** 22 + 12345));
  mkdirSync(stale, { recursive: true });
  const snapshot = snapshotDist(root, 'spec');
  assert.equal(readFileSync(join(snapshot, 'runtime/a.js'), 'utf8'), 'one');
  assert.equal(existsSync(stale), false, 'a snapshot whose owner is gone is removed');
  // The tree moves on; the run still reads what it started with.
  writeFileSync(join(root, 'dist/runtime/a.js'), 'two');
  assert.equal(readFileSync(join(snapshot, 'runtime/a.js'), 'utf8'), 'one', 'a rebuild does not reach the snapshot');
  assert.throws(() => snapshotDist(join(root, 'nowhere'), 'spec'), /no generated output/);
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log('dist-snapshot.spec: names, cloning, isolation and stale removal passed');
