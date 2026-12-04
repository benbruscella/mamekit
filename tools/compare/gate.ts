/**
 * MAME's own hashes as a gate (#311): write src/games/mame/<contract>.json
 * for each contract scenario, from MAME's captures, for every frame where
 * the acceptance harness's own run is MAME's.
 *
 *   mamekit gate [<target>|<target>/<scenario> ...] [options]
 *
 *   --jobs N         targets at once (default: half the cores)
 *   --dry-run        say what would be written, and write nothing
 *   --mame-cache-only  start no MAME: a scenario whose MAME side is not cached is listed, not taken
 *   --refresh-mame   run MAME for every step and replace what the cache kept
 *   --verify-mame    run MAME and check it against the cache (#190)
 *   --live-dist      read dist itself, not a snapshot taken at the start
 *
 * For each scenario:
 *   1. `mamekit against <target> --input contract --ram --keep` runs both
 *      sides with the arguments `mamekit record` gives (so MAME's side comes
 *      from the cache when it ran the same before, `--audio` included) and
 *      keeps the captures. The pictures are read at the offset it settles,
 *      RAM at its own.
 *   2. MAME's pictures at every frame that is exact are hashed, and MAME's
 *      RAM is chained over every frame, up to the frame before the first that
 *      differs, its value taken at each compared frame.
 *   3. The contract runs through the acceptance harness (gate-child.ts), as
 *      CI runs it, hashing the same frames the same way.
 *   4. A frame is written only when step 3 gives step 2's hash. One the
 *      comparison calls exact and the harness does not is reported: the
 *      harness drives the board as the browser does (a trackball's travel
 *      handed out against the beam), and the comparison as MAME is driven.
 *
 * A run on this Mac is corrupted now and then (#190). A corrupted run can
 * only lose frames here, never store a wrong one: a frame needs the harness
 * and MAME to agree to the bit. A frame lost that way shows in step 4's
 * report; take that scenario again with --verify-mame.
 *
 * Departures (record-goldens --away-from-mame) are kept when a file is
 * written again.
 */

import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadGameContracts } from '../../src/games/contracts.ts';
import { snapshotDist } from '../../src/gen/dist-snapshot.ts';
import { gameOutputDir } from '../../src/gen/output-layout.ts';
import type { ShellConfig } from '../../src/runtime/shell.ts';
import {
  gateFrames, mameGatePath, pictureHash, RamChain, readMameGate, renderMameGate, writeMameGate,
  type GateFrame, type GateMeasured, type MameGate,
} from '../../src/games/mame-gate.ts';
import { baselineUnits, comparedFrames, selectUnits, type BaselineUnit } from './baseline.ts';
import { FrameDump, mamePicture, skippedRam } from './compare.ts';
import { mameFrames, projectRoot } from './mame-side.ts';
import { boardRam, boardRamByName, boardWriteOnly, ramFrames, type OraclePlan, type OursBoot, type RamPlan } from './plan.ts';
import { cliEntry, localRoot } from './paths.ts';
import type { RunReport } from './report.ts';

const argv = process.argv.slice(2);
const valued = new Set(['--jobs']);
const names: string[] = [];
const options = new Map<string, string>();
for (let index = 0; index < argv.length; index++) {
  const arg = argv[index]!;
  if (!arg.startsWith('--')) names.push(arg);
  else options.set(arg, valued.has(arg) ? argv[++index]! : '');
}
const jobs = Math.max(1, Number(options.get('--jobs') ?? Math.floor(availableParallelism() / 2)));
const dryRun = options.has('--dry-run');
const cacheFlags = ['--refresh-mame', '--verify-mame', '--mame-cache-only'].filter(name => options.has(name));
const dist = options.has('--live-dist') ? join(projectRoot, 'dist') : snapshotDist(projectRoot, 'gate');
const scratchRoot = join(localRoot, 'gate', new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19));
mkdirSync(scratchRoot, { recursive: true });

const contracts = await loadGameContracts();
const units = selectUnits(baselineUnits(contracts), names);
const contractKey = (unit: BaselineUnit) => unit.scenario ? `${unit.target}:${unit.scenario}` : unit.target;

function run(args: string[], log: string): Promise<number | null> {
  return new Promise(done => {
    const child = spawn(process.execPath, args, { cwd: projectRoot, stdio: ['ignore', 'pipe', 'pipe'] });
    let text = '';
    child.stdout.on('data', (chunk: Buffer) => { text += chunk.toString(); });
    child.stderr.on('data', (chunk: Buffer) => { text += chunk.toString(); });
    child.on('close', (status, signal) => {
      writeFileSync(log, text);
      done(signal ? null : status);
    });
  });
}

const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;

interface UnitOutcome {
  key: string;
  /** Frames written, by measure. */
  pictures: number;
  ramTo?: number;
  /** Frames the comparison called exact and the harness did not hash the same. */
  lost: string[];
  note?: string;
  wrote?: boolean;
}

/** MAME's hashes for the frames the comparison found exact, from the kept captures. */
function mameHashes(dir: string, report: RunReport, config: ShellConfig, frames: readonly number[]): {
  gate: Omit<MameGate, 'contract' | 'frames'>;
  hashes: Record<number, GateFrame>;
} {
  const boot = readJson<OursBoot>(join(dir, 'ours-boot.json'));
  const plan = readJson<OraclePlan>(join(dir, 'plan.json'));
  const hashes: Record<number, GateFrame> = {};
  const pixels = report.pixels;
  const [width, height] = readFileSync(join(dir, 'mame-size.txt'), 'utf8').trim().split(/\s+/).map(Number) as [number, number];
  for (const result of pixels?.frames ?? []) {
    if (result.pixels !== 0) continue;
    (hashes[result.frame] ??= {}).picture = pictureHash(mamePicture(join(dir, `mame-${result.mame}.rgb`), width, height).rgb);
  }
  const gate: Omit<MameGate, 'contract' | 'frames'> = {
    mame: report.mame,
    picture: { rotate: boot.rotate, scale: pixels?.scale ?? 1, offset: pixels?.offset ?? 0 },
  };
  const ramResult = report.ram;
  if (plan.ram && ramResult?.compared) {
    const ram: RamPlan = { ...plan.ram, ...(boot.ramCpus ? { cpus: boot.ramCpus } : {}), ...(boot.ramItems ? { items: boot.ramItems } : {}) };
    const ours = ramFrames(ram);
    // Every frame from the first must be MAME's for the chain to be: up to the first that differs.
    const firstDiffering = ours.find(frame => (ramResult.differing[frame] ?? 1) !== 0);
    const through = firstDiffering === undefined ? ours.at(-1)! : firstDiffering - 1;
    if (ours[0] === 1 && ram.every === 1 && through >= 1) {
      const skip = skippedRam(dir, ram, boardWriteOnly(config));
      const ranges: [number, number][] = [];
      for (let index = 0; index < skip.length; index++) {
        if (!skip[index]) continue;
        const from = index;
        while (index < skip.length && skip[index]) index++;
        ranges.push([from, index]);
      }
      const rangeBytes = ram.cpus.reduce((sum, cpu) => sum + cpu.ranges.reduce((total, [start, end]) => total + end - start + 1, 0), 0);
      const size = rangeBytes + (ram.items ?? []).reduce((sum, item) => sum + item.bytes, 0);
      const offset = ramResult.offset;
      const dump = new FrameDump([
        { path: join(dir, 'mame-ram.bin'), size: rangeBytes },
        { path: join(dir, 'mame-items.bin'), size: size - rangeBytes },
      ], mameFrames({ ...plan, ram }, ours).ram, 2);
      try {
        const chain = new RamChain(ranges);
        const wanted = new Set(frames);
        for (let frame = 1; frame <= through; frame++) {
          const bytes = dump.get(frame + offset);
          if (!bytes) break;
          chain.add(bytes);
          if (wanted.has(frame)) (hashes[frame] ??= {}).ram = chain.at();
        }
      } finally {
        dump.close();
      }
      gate.ram = {
        cpus: ram.cpus,
        ...(ram.items?.length ? { items: ram.items } : {}),
        ...(ranges.length ? { skip: ranges } : {}),
        offset,
      };
    }
  }
  return { gate, hashes };
}

async function gateUnit(unit: BaselineUnit): Promise<UnitOutcome> {
  const key = contractKey(unit);
  const outcome: UnitOutcome = { key, pictures: 0, lost: [] };
  const scratch = join(scratchRoot, key.replace(/[^\w.-]+/g, '_'));
  mkdirSync(scratch, { recursive: true });
  const config = readJson<ShellConfig>(join(gameOutputDir(dist, unit.category as never, unit.target), 'config.json'));
  const hasRam = boardRam(config).length > 0 || boardRamByName(config);
  const frames = comparedFrames(unit.frames);
  // 1. Both sides, captures kept.
  const reportPath = join(scratch, 'against.json');
  for (let attempt = 0; attempt < 2 && !existsSync(reportPath); attempt++) await run([cliEntry, 'against', unit.target, ...(unit.scenario ? ['--scenario', unit.scenario] : []),
    '--input', 'contract', '--frames', frames.join(','), '--audio', '--timeout', '1800', ...(hasRam ? ['--ram'] : []),
    '--keep', '--dist', dist, '--out', reportPath, ...cacheFlags], join(scratch, 'against.log'));
  if (!existsSync(reportPath)) return { ...outcome, note: `the comparison wrote no report (${join(scratch, 'against.log')})` };
  const report = Object.values(readJson<Record<string, RunReport>>(reportPath))[0];
  if (!report?.workDir) return { ...outcome, note: report?.ours?.error ?? report?.mameError ?? 'the comparison kept no captures' };
  const dir = report.workDir;
  try {
    if (report.ours?.error || report.mameError) return { ...outcome, note: report.ours?.error ?? report.mameError };
    // Inputs MAME read differently are noted, not refused: a frame is kept only
    // where MAME's bytes and ours agree, which no difference makes by chance.
    if (report.inputs?.differing) outcome.note = `MAME read the inputs differently on ${report.inputs.differing} frame(s)`;
    // 2. MAME's hashes.
    const { gate, hashes } = mameHashes(dir, report, config, frames);
    if (!Object.keys(hashes).length) return { ...outcome, note: 'no frame matched MAME' };
    // 3. The harness's, at the same frames.
    const probe: Pick<MameGate, 'frames' | 'picture' | 'ram'> = {
      frames: Object.fromEntries(Object.entries(hashes).map(([frame, value]) => [frame, { ...value }])),
      picture: gate.picture,
      ...(gate.ram ? { ram: gate.ram } : {}),
    };
    const probePath = join(scratch, 'probe.json');
    const measuredPath = join(scratch, 'measured.json');
    writeFileSync(probePath, `${JSON.stringify(probe)}\n`);
    // A run that fails is run once more: one contract in a few dozen fails on
    // a given run and passes the next on this Mac (a native crash, one picture
    // hash), and a real fault fails the same way twice.
    let status: number | null = 1;
    for (let attempt = 0; attempt < 2 && status !== 0; attempt++) {
      rmSync(measuredPath, { force: true });
      status = await run([join(projectRoot, 'tools/compare/gate-child.ts'), key, probePath, measuredPath, dist], join(scratch, 'harness.log'));
    }
    if (status !== 0 || !existsSync(measuredPath)) return { ...outcome, note: `the harness run failed (${join(scratch, 'harness.log')})` };
    const measured = readJson<{ mame: GateMeasured }>(measuredPath).mame;
    // 4. Only what both give.
    const kept: Record<string, GateFrame> = {};
    let ramGood = true;
    for (const frame of Object.keys(hashes).map(Number).sort((a, b) => a - b)) {
      const want = hashes[frame]!;
      const got = measured[frame] ?? {};
      const entry: GateFrame = {};
      if (want.picture) {
        if (got.picture === want.picture) entry.picture = want.picture;
        else outcome.lost.push(`picture ${frame}`);
      }
      if (want.ram) {
        if (ramGood && got.ram === want.ram) entry.ram = want.ram;
        else if (ramGood) { outcome.lost.push(`ram ${frame}`); ramGood = false; }
      }
      if (entry.picture || entry.ram) kept[frame] = entry;
    }
    outcome.pictures = Object.values(kept).filter(value => value.picture).length;
    const ramFrames = Object.entries(kept).filter(([, value]) => value.ram).map(([frame]) => Number(frame));
    if (ramFrames.length) outcome.ramTo = Math.max(...ramFrames);
    if (!Object.keys(kept).length) return { ...outcome, note: 'the harness matched MAME at no frame' };
    const previous = readMameGate(projectRoot, key);
    const file: MameGate = {
      contract: key,
      ...gate,
      ...(ramFrames.length ? {} : { ram: undefined }),
      frames: kept,
      ...(previous?.departures?.length ? { departures: previous.departures } : {}),
    };
    if (!ramFrames.length) delete file.ram;
    if (!dryRun) writeMameGate(projectRoot, file);
    outcome.wrote = !dryRun && renderMameGate(file) !== (previous ? renderMameGate(previous) : '');
    if (previous) {
      const dropped = gateFrames(previous).filter(frame => (previous.frames[frame]!.picture && !kept[frame]?.picture) ||
        (previous.frames[frame]!.ram && !kept[frame]?.ram));
      if (dropped.length) outcome.note = [outcome.note, `frames no longer matched: ${dropped.join(', ')}`].filter(Boolean).join('; ');
    }
    return outcome;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

console.log(`MAME's gate for ${units.length} scenario(s), ${jobs} target(s) at a time${dryRun ? ' (dry run)' : ''}; logs in ${scratchRoot}`);
const groups = new Map<string, BaselineUnit[]>();
for (const unit of units) groups.set(unit.target, [...groups.get(unit.target) ?? [], unit]);
const queue = [...groups.values()];
const outcomes: UnitOutcome[] = [];
await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, async () => {
  // One target's scenarios in turn: they share its comparison report.
  for (let list = queue.shift(); list; list = queue.shift()) {
    for (const unit of list) {
      let outcome: UnitOutcome;
      try {
        outcome = await gateUnit(unit);
      } catch (error) {
        outcome = { key: contractKey(unit), pictures: 0, lost: [], note: String((error as Error)?.message ?? error).split('\n')[0] };
      }
      outcomes.push(outcome);
      const what = outcome.pictures || outcome.ramTo
        ? `${outcome.pictures} picture(s)${outcome.ramTo ? `, RAM through ${outcome.ramTo}` : ''}`
        : 'nothing';
      console.log(`${outcome.key.padEnd(20)} ${what}${outcome.lost.length ? `; harness differs from MAME at ${outcome.lost.join(', ')}` : ''}` +
        `${outcome.note ? `; ${outcome.note}` : ''}${outcome.wrote ? ` -> ${mameGatePath('.', outcome.key)}` : ''}`);
    }
  }
}));
const lost = outcomes.filter(outcome => outcome.lost.length);
console.log(`\n${outcomes.filter(outcome => outcome.pictures || outcome.ramTo).length} of ${outcomes.length} scenario(s) gated.`);
if (lost.length) {
  console.log(`${lost.length} where the comparison called a frame exact and the harness differed: ${lost.map(outcome => outcome.key).join(', ')}.` +
    ' Check one with --verify-mame before believing it (#190).');
}
