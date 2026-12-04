/**
 * `npm run record:semantics`: records the ROM-free semantic baseline
 * (src/gen/semantic-baseline.ts), and refuses to when a machine whose
 * semantics changed no longer matches MAME where it did (#311).
 *
 * The baseline itself holds no pictures, so the change is judged by what it
 * does: every contract of a changed machine that has a MAME gate
 * (src/games/mame/) is run, or read from a sweep (`--from-sweep <dir>`), and a
 * picture or RAM hash that moved refuses the whole recording. `--away-from-mame
 * "<why, #issue>"` records it anyway, and the departure goes into each gate's
 * file, as `record-goldens` does for a golden.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { generatedSemanticBaseline, SEMANTIC_BASELINE_PATH, type SemanticBaseline } from '../gen/semantic-baseline.ts';
import { runGameAcceptance, type GameAcceptanceResult } from './acceptance-harness.ts';
import { loadRegisteredGameContracts } from './contracts.ts';
import { departFrom, gateMoves, readMameGate, writeMameGate, type GateMove } from './mame-gate.ts';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

/** Machines whose fingerprint is new or differs from the recorded one. */
export function changedMachines(recorded: SemanticBaseline | undefined, actual: SemanticBaseline): string[] {
  return Object.keys(actual.targets)
    .filter(name => recorded?.targets[name]?.sha256 !== actual.targets[name]!.sha256)
    .sort();
}

const contractKey = (contract: { game: string; scenarioId?: string }): string =>
  contract.scenarioId ? `${contract.game}:${contract.scenarioId}` : contract.game;

function sweepResult(dir: string, key: string): GameAcceptanceResult {
  const path = join(resolve(dir), 'runs', `${key.replace(/[^\w.-]+/g, '_')}.json`);
  const run = JSON.parse(readFileSync(path, 'utf8')) as { result?: GameAcceptanceResult; error?: string };
  if (!run.result) throw new Error(`${key}: the sweep has no result for it${run.error ? ` (${run.error})` : ''}`);
  return run.result;
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const option = (name: string) => {
    const at = argv.indexOf(name);
    return at >= 0 ? argv[at + 1] : undefined;
  };
  const awayFromMame = option('--away-from-mame');
  if (argv.includes('--away-from-mame') && !awayFromMame?.trim()) throw new Error('--away-from-mame needs its reason');
  const sweepDir = option('--from-sweep');
  const outRoot = resolve(process.env.MAMEKIT_OUT_ROOT ?? join(projectRoot, 'dist'));
  const actual = generatedSemanticBaseline(outRoot);
  const recorded = existsSync(SEMANTIC_BASELINE_PATH)
    ? JSON.parse(readFileSync(SEMANTIC_BASELINE_PATH, 'utf8')) as SemanticBaseline
    : undefined;
  const changed = changedMachines(recorded, actual);

  const loaded = await loadRegisteredGameContracts(['accepted', 'candidate']);
  const moved: { key: string; moves: GateMove[] }[] = [];
  for (const { contract, registration } of loaded.filter(entry => changed.includes(entry.contract.game))) {
    const key = contractKey(contract);
    const gate = readMameGate(projectRoot, key);
    if (!gate) continue;
    const result = sweepDir ? sweepResult(sweepDir, key) : await runGameAcceptance(contract, projectRoot, {
      recording: true,
      registerCandidate: registration.lifecycle === 'candidate',
    });
    if (!result.mame) throw new Error(`${key}: the run measured nothing for its MAME gate`);
    const moves = gateMoves(gate, result.mame);
    console.log(`${key}: ${moves.length ? `moves away from MAME ${gate.mame} (${moves.map(move => `${move.measure} ${move.frame}`).join(', ')})` : 'still matches MAME'}`);
    if (moves.length) moved.push({ key, moves });
  }

  if (moved.length && !awayFromMame) {
    console.error(`REFUSED: ${moved.map(entry => entry.key).join(', ')} no longer ${moved.length === 1 ? 'matches' : 'match'} MAME where ${moved.length === 1 ? 'it' : 'they'} did. ` +
      'Nothing written. If the move is intended: --away-from-mame "<why, #issue>"');
    process.exitCode = 1;
    return;
  }
  for (const { key, moves } of moved) {
    writeMameGate(projectRoot, departFrom(readMameGate(projectRoot, key)!, moves, awayFromMame!, new Date().toISOString().slice(0, 10)));
    console.warn(`${key}: gave up ${moves.length} MAME-matched hash(es): ${awayFromMame}`);
  }
  writeFileSync(SEMANTIC_BASELINE_PATH, `${JSON.stringify(actual, null, 2)}\n`);
  console.log(`recorded generated semantic baseline for ${Object.keys(actual.targets).length} targets` +
    (changed.length ? ` (changed: ${changed.join(', ')})` : ''));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
