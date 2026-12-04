// The supported-game inventory, as plain data for the browser suite.
//
// src/games is the single source of truth for which machines are accepted and
// how each one is driven (frames, input schedule, checkpoints, goldens). The
// browser tests reuse it rather than keeping a second list that could drift:
// a game disabled in src/games/disabled/ disappears from browser QA too.
//
// It is read through a short Node run instead of an import because the tokens
// are TypeScript modules that import each other with .ts specifiers; Node runs
// them natively, so no transpiler configuration is involved.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

export interface GameAction {
  atFrame: number;
  code?: string;
  codes?: string[];
  heldFrames?: number;
  releasedFrames?: number;
  reset?: boolean;
}

export interface GameCheckpoint {
  video: string;
  state: string;
}

export interface GameContract {
  game: string;
  scenarioId?: string;
  category: string;
  screen: { width: number; height: number };
  soundKind: string;
  frames: number;
  minimumFps: number;
  checkpoints: number[];
  actions: GameAction[];
  romEnvironment: string;
  golden: {
    regions: Record<string, string>;
    checkpoints: Record<string, GameCheckpoint>;
    audio?: { rms?: number; writes?: number; nonzeroWrites?: number };
  };
}

let cached: GameContract[] | undefined;

export function contractKey(contract: GameContract): string {
  return contract.scenarioId ? `${contract.game}:${contract.scenarioId}` : contract.game;
}

export function snapshotKey(contract: GameContract): string {
  return contract.scenarioId ? `${contract.game}-${contract.scenarioId}` : contract.game;
}

/** Every discovered game contract, in discovery order. */
export function loadContracts(): GameContract[] {
  if (cached) return cached;
  const entry = pathToFileURL(join(repoRoot, 'src/games/contracts.ts')).href;
  const json = execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `import { loadGameContracts } from ${JSON.stringify(entry)};` +
      'process.stdout.write(JSON.stringify(await loadGameContracts()));',
    ],
    { cwd: repoRoot, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  cached = JSON.parse(json) as GameContract[];
  return cached;
}

/**
 * The arcade contracts this run covers. Narrow a run with
 * MAMEKIT_E2E_GAMES=pacman,galaga while bringing a machine up; the default is
 * every accepted machine, because that is the point of the suite.
 */
export function selectedContracts(): GameContract[] {
  const selected = process.env.MAMEKIT_E2E_GAMES
    ?.split(',').map(name => name.trim()).filter(Boolean);
  const contracts = loadContracts()
    .filter(contract => contract.category === 'arcade')
    .filter(contract => !selected || selected.includes(contract.game) || selected.includes(contractKey(contract)));
  if (!contracts.length) {
    throw new Error(`no arcade contract matched MAMEKIT_E2E_GAMES=${selected?.join(',')}`);
  }
  return contracts;
}

/** One contract by MAME short name. */
export function contractFor(game: string): GameContract {
  const contract = loadContracts().find(candidate => candidate.game === game);
  if (!contract) throw new Error(`no game contract for "${game}"`);
  return contract;
}

/** The generated config the app itself loads for this machine. */
export function generatedConfig(contract: GameContract): {
  sound: { kind: string };
  roms: { region: string; romSet?: string; loads?: { crc?: string; alt?: { crc: string }[] }[] }[];
  samples?: { set: string }[];
} {
  const file = join(repoRoot, 'dist/games', contract.category, contract.game, 'config.json');
  if (!existsSync(file)) {
    throw new Error(`no generated config for "${contract.game}" — run: npm run gen:all`);
  }
  return JSON.parse(readFileSync(file, 'utf8')) as ReturnType<typeof generatedConfig>;
}

/**
 * Local zips to hand the app's own ROM picker: the game set plus every MAME
 * device set its regions come from (namco51.zip and friends live beside the
 * game, exactly as a real MAME collection splits them), and its sample sets.
 * The Node harness runs with the samples (MAME's -samplepath), so a browser
 * run without them plays silence and its sound writes miss the golden. They
 * go last, as a player's drop may order them: the app keeps them all the same
 * (#317). `samples: false` hands over the ROMs alone, as a player who has no
 * sample set does.
 *
 * Paths follow TESTING.md: .data/roms/<category>/<game>.zip, overridable per
 * game through the token's ROM environment variable.
 */
export function romFiles(contract: GameContract, options: { samples?: boolean } = {}): string[] {
  const romsDir = join(repoRoot, '.data/roms', contract.category);
  const game = process.env[contract.romEnvironment] ?? join(romsDir, `${contract.game}.zip`);
  if (!existsSync(game)) {
    throw new Error(`${contract.game}: acceptance ROM is missing: ${game}`);
  }
  const config = generatedConfig(contract);
  // A non-merged set carries its parent's ROMs itself (pacman.zip holds every
  // ROM credited to puckman), so a set is only needed when the game's own zip
  // lacks some ROM it supplies.
  const held = zipCrcs(game);
  const covered = (set: string) => config.roms.filter(spec => spec.romSet === set).every(spec =>
    (spec.loads ?? []).every(load => [load.crc, ...(load.alt ?? []).map(alt => alt.crc)]
      .some(crc => crc !== undefined && held.has(parseInt(crc, 16)))));
  const dependencies = [...new Set(config.roms.flatMap(spec => spec.romSet ? [spec.romSet] : []))]
    .filter(set => set !== contract.game && !(covered(set) && !existsSync(join(romsDir, `${set}.zip`))));
  const missing = dependencies.filter(set => !existsSync(join(romsDir, `${set}.zip`)));
  if (missing.length) {
    throw new Error(`${contract.game}: missing device ROM sets: ${missing.join(', ')}`);
  }
  const samplesDir = process.env.MAMEKIT_SAMPLES ? resolve(process.env.MAMEKIT_SAMPLES) : join(repoRoot, '.data/samples');
  const samples = options.samples === false ? []
    : [...new Set((config.samples ?? []).map(entry => join(samplesDir, `${entry.set}.zip`)))];
  const absent = samples.filter(path => !existsSync(path));
  if (absent.length) {
    throw new Error(`${contract.game}: missing MAME sample sets: ${absent.join(', ')} (npm run fetch:acceptance-roms)`);
  }
  return [game, ...dependencies.map(set => join(romsDir, `${set}.zip`)), ...samples];
}

/** The CRC-32 of every member of a zip, from its central directory. */
function zipCrcs(path: string): Set<number> {
  const bytes = readFileSync(path);
  let end = bytes.length - 22;
  while (end >= 0 && bytes.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) return new Set();
  const crcs = new Set<number>();
  let at = bytes.readUInt32LE(end + 16);
  for (let entry = bytes.readUInt16LE(end + 10); entry > 0; entry--) {
    if (bytes.readUInt32LE(at) !== 0x02014b50) break;
    crcs.add(bytes.readUInt32LE(at + 16));
    at += 46 + bytes.readUInt16LE(at + 28) + bytes.readUInt16LE(at + 30) + bytes.readUInt16LE(at + 32);
  }
  return crcs;
}
