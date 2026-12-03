// A frozen copy of dist for a long run to read, so the tree can go on being
// rebuilt underneath it.
//
// The full comparison takes hours and the acceptance matrix one; both load
// boards and the runtime from dist as they go, so a `mamekit build` or a
// regeneration in the middle used to give a run two different machines (and
// meant nothing could be built until it ended). A snapshot is an APFS clone
// (`cp -Rc`: seconds, no space until something changes), named for the run
// and removed when it exits. One left by a run that was killed is removed by
// the next.

import { existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { copyTree } from './gen-cache.ts';

const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'EPERM';
  }
};

/** Where snapshots live: beside the other local caches, never in dist. */
export const snapshotRoot = (projectRoot: string): string => join(projectRoot, '.cache/dist-snapshot');

/** A snapshot's directory name carries the pid of the run that owns it. */
export const snapshotName = (label: string, pid: number): string => `${label.replace(/[^\w.-]/g, '_')}-${pid}`;
export const snapshotOwner = (name: string): number | undefined => {
  const pid = Number(/-(\d+)$/.exec(name)?.[1]);
  return Number.isInteger(pid) && pid > 0 ? pid : undefined;
};

/**
 * Clone `dist` for this process and answer the clone's path. It is removed
 * when the process exits; snapshots whose owner is gone are removed first.
 */
export function snapshotDist(projectRoot: string, label: string, dist = join(projectRoot, 'dist')): string {
  const root = snapshotRoot(projectRoot);
  if (existsSync(root)) {
    for (const name of readdirSync(root)) {
      const owner = snapshotOwner(name);
      if (owner === undefined || !alive(owner)) rmSync(join(root, name), { recursive: true, force: true });
    }
  }
  if (!existsSync(dist)) throw new Error(`no generated output at ${dist}`);
  const snapshot = join(root, snapshotName(label, process.pid));
  copyTree(dist, snapshot);
  const remove = () => rmSync(snapshot, { recursive: true, force: true });
  process.once('exit', remove);
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => { remove(); process.exit(130); });
  }
  return snapshot;
}
