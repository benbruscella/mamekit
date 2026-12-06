import assert from 'node:assert/strict';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { requiresPlayableGeneration, auditGenerated } from './audit-generated.ts';
import { REQUIRED_TARGETS } from './targets.ts';
import { gamesManifest } from '../serve.ts';
import { artworkDir, mameSourceDir } from '../paths.ts';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const mameSource = mameSourceDir(projectRoot);
const outRoot = join(projectRoot, 'dist');
const cli = join(projectRoot, 'bin/mamekit.js');

assert.ok(
  existsSync(join(mameSource, 'src/mame')),
  `generation test requires sibling MAME source at ${mameSource}`,
);

rmSync(outRoot, { recursive: true, force: true });

// Exercise the same bounded worker pipeline users run, including one shared
// hardware closure and app build, rather than maintaining a second build loop.
run(['--all', '--mame-src', mameSource, '--out', outRoot]);

const audit = auditGenerated(outRoot);
assert.deepEqual(audit.failures, [], audit.failures.join('\n'));
assert.equal(audit.targets, REQUIRED_TARGETS.length);
assert.equal(audit.familyAdapters, 0);
assert.ok(audit.executableHardware >= 2);

const registry = readFileSync(
  join(outRoot, 'app/registry.js'),
  'utf8',
);
assert.ok(registry.includes('loadGeneratedMachine'));
assert.ok(!registry.includes('/src/'));
for (const target of REQUIRED_TARGETS) {
  const machine = readFileSync(join(outRoot, 'app/machine', `${target}.js`), 'utf8');
  assert.ok(machine.includes('registerGeneratedBoard'), `${target}: machine module registers its board`);
  assert.ok(!machine.includes('/src/'));
}
assert.ok(!existsSync(join(outRoot, 'app/modules')));
assert.ok(existsSync(join(outRoot, 'runtime/core/generated-board.js')));

const games = JSON.parse(
  await gamesManifest(outRoot, artworkDir(projectRoot)),
) as {
  game: string;
  supported: boolean;
  preview?: boolean;
  generationGaps: string[];
}[];
assert.deepEqual(games.map(game => game.game).sort(), [...REQUIRED_TARGETS].sort(),
  'the generated catalogue must retain every target, including experimental computers');
for (const game of games) {
  if (!requiresPlayableGeneration(game.game, true)) {
    assert.equal(game.preview, true, `${game.game}: a candidate must be labelled experimental`);
  }
}
const blocked = games
  .filter(game => !game.supported && requiresPlayableGeneration(game.game, true))
  .map(game => `${game.game}: ${game.generationGaps.join(', ')}`)
  .sort();
assert.deepEqual(
  blocked,
  [],
  `generated machines are not playable:\n${blocked.join('\n')}`,
);

console.log(
  `clean-generation: ${audit.targets} targets generated from ../mame; ` +
  `${audit.executableHardware} executable hardware definitions; self-contained app passed`,
);

function run(args: string[]): void {
  const result = spawnSync(process.execPath, [cli, ...args], {
    cwd: projectRoot,
    stdio: 'inherit',
    // This gate exists to prove generation works from scratch, so the local
    // generation cache must never satisfy any part of it.
    env: { ...process.env, MAMEKIT_NO_CACHE: '1' },
  });
  if (result.error) throw result.error;
  assert.equal(
    result.status,
    0,
    `mamekit ${args.join(' ')} exited with ${result.status}`,
  );
}
