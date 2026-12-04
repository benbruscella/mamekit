import assert from 'node:assert/strict';
import { candidatesReached } from './blast-radius.ts';

// Which candidate contracts a PR runs in CI (#311): wide where in doubt.
const candidates = ['zx81', 'msx:tape', 'msx:cart'];
assert.deepEqual(candidatesReached([], candidates), [], 'no change, no run');
assert.deepEqual(candidatesReached(['docs/TESTING.md', 'tools/compare/gate.ts', 'e2e/game.spec.ts', '.github/workflows/ci.yml', 'README.md'], candidates), [],
  'documents, tools, browser tests and CI reach no machine');
assert.deepEqual(candidatesReached(['src/games/candidates/msx.game.ts'], candidates), ['msx:tape', 'msx:cart'], "a candidate's own contract");
assert.deepEqual(candidatesReached(['src/games/mame/msx_tape.json', 'src/games/work/zx81.json'], candidates), ['zx81', 'msx:tape', 'msx:cart'],
  'its recorded neighbours, by machine');
assert.deepEqual(candidatesReached(['src/games/dkong.game.ts', 'src/games/work/dkong.json'], candidates), [], "another game's contract");
for (const file of ['src/runtime/scheduler.ts', 'src/ir/execute.ts', 'src/hardware/namco/x.ts', 'src/gen/emit.ts', 'package.json', '.nvmrc']) {
  assert.deepEqual(candidatesReached([file], candidates), candidates, `${file} reaches every machine`);
}
console.log('blast-radius spec passed');
