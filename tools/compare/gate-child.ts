/**
 * One contract of a `mamekit gate` recording, in a process of its own: run it
 * through the acceptance harness exactly as CI does, hashing the frames the
 * probe lists as MAME's gate hashes them, and write those hashes.
 *
 *   node tools/compare/gate-child.ts <game>[:<scenario>] <probe.json> <out.json> [<dist>]
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { runGameAcceptance } from '../../src/games/acceptance-harness.ts';
import { loadGenerationGameContracts } from '../../src/games/contracts.ts';
import type { MameGate } from '../../src/games/mame-gate.ts';

const [key, probePath, out, dist] = process.argv.slice(2);
if (!key || !probePath || !out) {
  console.error('usage: node tools/compare/gate-child.ts <game>[:<scenario>] <probe.json> <out.json>');
  process.exit(2);
}
const contract = (await loadGenerationGameContracts())
  .find(candidate => (candidate.scenarioId ? `${candidate.game}:${candidate.scenarioId}` : candidate.game) === key);
if (!contract) throw new Error(`no contract ${key}`);
const probe = JSON.parse(readFileSync(probePath, 'utf8')) as Pick<MameGate, 'frames' | 'picture' | 'ram'>;
const result = await runGameAcceptance(contract, undefined, {
  recording: true, mameGate: probe, throughput: () => {}, ...(dist ? { outRoot: dist } : {}),
});
writeFileSync(out, `${JSON.stringify({ mame: result.mame ?? {} })}\n`);
