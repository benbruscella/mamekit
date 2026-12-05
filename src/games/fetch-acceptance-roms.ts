/** Download the exact ROM-set closure needed by accepted contracts.
 *
 * The application already offers these immutable objects from its public ROM
 * mirror. CI uses the same source instead of storing copyrighted archives in
 * git, an Actions artifact, or a secret. Each archive is still verified by the
 * acceptance harness against MAME's declared file sizes and CRCs before any
 * machine runs.
 *
 * In CI one job fetches, once per run, behind the repository's Actions cache;
 * the shards restore that cache and run this with
 * `MAMEKIT_ACCEPTANCE_OFFLINE=1`, so a set missing from it is an error rather
 * than a request to the mirror (#321). `--closure <file>` writes the closure's
 * files, one per line, which CI hashes for the cache key and prunes the cache
 * to.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { ShellConfig } from '../runtime/shell.ts';
import { romSystemKey, unresolvedDependencyRomSets } from '../runtime/shell.ts';
import { ROM_BUCKET_BASE, SAMPLE_BUCKET_BASE, cartridgeShelfDir, encodeRomKey, machineSetDir, machineSetKeys } from '../runtime/rom-source.ts';
import { readZip } from '../runtime/zip.ts';
import { gameOutputDir } from '../gen/output-layout.ts';
import { romsDir, samplesDir } from '../paths.ts';
import { loadCandidateGameContracts, loadGameContracts } from './contracts.ts';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const parallelism = 8;
/** Attempts at one object on a throttling (429/503) or failed request. */
const attempts = 7;
/** The longest a single wait may be, `Retry-After` included. */
const maxWaitMs = 60_000;

/** Set in a CI shard: the closure comes from the restored cache, and a missing set is an error. */
function offline(): boolean {
  return Boolean(process.env.MAMEKIT_ACCEPTANCE_OFFLINE);
}

interface RomRequirement {
  /** folder below the ROM root: "arcade", "consoles/coleco/bios", "consoles/nes" */
  dir: string;
  set: string;
  /**
   * Every key the set may be filed under, in the order to try, when there is
   * more than `dir/set.zip`: a clone's firmware under its family's name
   * (computers/c64/bios/c64.zip for c64p), and console BIOS sets at the
   * category root, where they sat until issue #162 (machineSetKeys).
   */
  keys?: string[];
}

function key(requirement: RomRequirement): string {
  return `${requirement.dir}/${requirement.set}`;
}

function requirementKeys(requirement: RomRequirement): string[] {
  return requirement.keys ?? [`${key(requirement)}.zip`];
}

/** The requirement for a machine's own set, under any name the app tries for it. */
function machineSet(category: string, system: string | undefined, set: string): RomRequirement {
  return { dir: machineSetDir(category, system ?? category), set, keys: machineSetKeys(set, category, system) };
}

/** One of a machine's dependency sets (c1541.zip beside c64.zip), which has only its own name. */
function dependencySet(category: string, system: string | undefined, set: string): RomRequirement {
  const dir = machineSetDir(category, system ?? category);
  return { dir, set, keys: [...new Set([`${dir}/${set}.zip`, `${category}/${set}.zip`])] };
}

/** How long to wait before attempt `attempt + 1`: the server's `Retry-After` when it gives one, else 2, 4, 8 ... s. */
export function retryDelayMs(attempt: number, retryAfter: string | null, now = Date.now()): number {
  if (retryAfter) {
    const seconds = Number(retryAfter);
    const ms = Number.isFinite(seconds) ? seconds * 1_000 : Date.parse(retryAfter) - now;
    if (Number.isFinite(ms) && ms >= 0) return Math.min(maxWaitMs, ms);
  }
  return Math.min(maxWaitMs, 2_000 * 2 ** (attempt - 1));
}

/**
 * One object from the mirror, or `undefined` when it has none (404). A
 * throttled answer (429, 503), another 5xx or a failed request is retried with
 * growing waits: the old three tries a second or two apart all landed inside
 * the same throttle (#321).
 */
async function fetchObject(url: string, label: string): Promise<Uint8Array | undefined> {
  if (offline()) throw new Error(`${label}: not in the restored ROM cache (MAMEKIT_ACCEPTANCE_OFFLINE)`);
  let last = 'request failed';
  for (let attempt = 1; attempt <= attempts; attempt++) {
    let retryAfter: string | null = null;
    try {
      const response = await fetch(url);
      if (response.ok) return new Uint8Array(await response.arrayBuffer());
      if (response.status === 404) return undefined;
      last = `${label}: HTTP ${response.status}`;
      if (response.status !== 429 && response.status < 500) break;
      retryAfter = response.headers.get('retry-after');
    } catch (error) {
      last = `${label}: ${error instanceof Error ? error.message : String(error)}`;
    }
    if (attempt < attempts) {
      const wait = retryDelayMs(attempt, retryAfter);
      console.log(`${last}; retrying in ${Math.round(wait / 1_000)} s`);
      await new Promise(resolveWait => setTimeout(resolveWait, wait));
    }
  }
  throw new Error(last);
}

async function fetchArchive(requirement: RomRequirement): Promise<{ key: string; bytes: Uint8Array }> {
  const base = (process.env.MAMEKIT_ACCEPTANCE_ROM_BASE ?? ROM_BUCKET_BASE).replace(/\/$/, '');
  for (const objectKey of requirementKeys(requirement)) {
    const bytes = await fetchObject(`${base}/${encodeRomKey(objectKey)}`, objectKey);
    if (bytes) return { key: objectKey, bytes };
  }
  throw new Error(`${requirementKeys(requirement).join(', ')}: HTTP 404`);
}

/**
 * Each requirement's archive, read from the ROM root or fetched into it. `files`
 * collects the object key each one is filed under: the closure.
 */
async function downloadMissing(requirements: RomRequirement[], files: Set<string>): Promise<Map<string, Uint8Array>> {
  const unique = [...new Map(requirements.map(requirement => [key(requirement), requirement])).values()];
  const downloaded = new Map<string, Uint8Array>();
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(parallelism, unique.length) }, async () => {
    while (cursor < unique.length) {
      const requirement = unique[cursor++]!;
      const local = requirementKeys(requirement).find(objectKey => existsSync(join(romsDir(projectRoot), objectKey)));
      if (local) {
        downloaded.set(key(requirement), new Uint8Array(readFileSync(join(romsDir(projectRoot), local))));
        files.add(local);
        continue;
      }
      // Filed where the bucket had it, which is where the harness looks.
      const fetched = await fetchArchive(requirement);
      const path = join(romsDir(projectRoot), fetched.key);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, fetched.bytes);
      downloaded.set(key(requirement), fetched.bytes);
      files.add(fetched.key);
      console.log(`fetched ${fetched.key} (${fetched.bytes.length} bytes)`);
    }
  }));
  return downloaded;
}

/** MAME's sample sets, which a contract's machine plays as MAME's run does. */
async function downloadMissingSampleSets(sets: readonly string[]): Promise<void> {
  const base = (process.env.MAMEKIT_ACCEPTANCE_SAMPLE_BASE ?? SAMPLE_BUCKET_BASE).replace(/\/$/, '');
  for (const set of sets) {
    const path = join(samplesDir(projectRoot), `${set}.zip`);
    if (existsSync(path)) continue;
    const bytes = await fetchObject(`${base}/${encodeURIComponent(`${set}.zip`)}`, `samples/${set}.zip`);
    if (!bytes) throw new Error(`samples/${set}.zip: HTTP 404`);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, bytes);
    console.log(`fetched samples/${set}.zip`);
  }
}

/**
 * The files of a fetched closure: `roms/<key>` below the ROM root and
 * `samples/<set>.zip` below the sample root.
 */
export interface AcceptanceRomClosure {
  files: string[];
}

/** `candidates` fetches the candidate contracts' closure instead (`test:candidates`). */
export async function fetchAcceptanceRoms(candidates = false): Promise<AcceptanceRomClosure> {
  const romFiles = new Set<string>();
  const contracts = await (candidates ? loadCandidateGameContracts() : loadGameContracts());
  const machines = [...new Map(contracts.map(contract => [
    `${contract.category}/${contract.game}`,
    { category: contract.category, game: contract.game },
  ])).values()];
  const configs = new Map(machines.map(machine => {
    const configPath = join(
      gameOutputDir(join(projectRoot, 'dist'), machine.category, machine.game),
      'config.json',
    );
    if (!existsSync(configPath)) {
      throw new Error(`${machine.game}: generate the accepted distribution before fetching ROMs`);
    }
    return [machine.game, JSON.parse(readFileSync(configPath, 'utf8')) as ShellConfig] as const;
  }));
  // A title is filed on its list's shelf, so a machine that plays one must
  // have been generated with that list: without its hash/<list>.xml (CI checks
  // out MAME sparsely) the machine has no shelves, no dumps folder, and every
  // key below would point at the category root.
  for (const contract of contracts) {
    if (contract.software && !configs.get(contract.game)!.software?.dumpsKey) {
      throw new Error(`${contract.game}: a scenario plays ${contract.software.list}:${contract.software.name}, but the ` +
        `generated machine has no software shelves -- generate it with hash/${contract.software.list}.xml in the MAME checkout`);
    }
  }
  // A console with nothing on board but its cartridge slot (the NES, the
  // 2600) has no set of its own; its cartridges sit on its list's shelf
  // (cartridgeShelfDir), the Mark III's on the Master System's.
  // Firmware a cartridge board carries (a VRC7's ds1001.zip) is the
  // machine's only for a cartridge on that board; it is fetched below.
  const withSet = machines.filter(machine =>
    configs.get(machine.game)!.roms.some(rom => !rom.cards && rom.loads?.length));
  const system = (game: string) => romSystemKey(configs.get(game)!);
  const primary = withSet.map(machine => machineSet(machine.category, system(machine.game), machine.game));
  const cartridges = [...new Map(contracts.flatMap(contract => contract.cartridge
    ? [[`${cartridgeShelfDir(contract.category, contract.game, configs.get(contract.game)!.cart?.list)}/${contract.cartridge}`, {
        dir: cartridgeShelfDir(contract.category, contract.game, configs.get(contract.game)!.cart?.list),
        set: contract.cartridge,
      }] as const]
    : [])).values()];
  // A computer title sits on its list's shelf in the family's folder:
  // computers/c64/c64_cass/hero.zip.
  const titles = [...new Map(contracts.flatMap(contract => {
    const dumps = configs.get(contract.game)!.software?.dumpsKey;
    return contract.software && dumps
      ? [[`${dumps}/${contract.software.list}/${contract.software.name}`, {
          dir: `${dumps}/${contract.software.list}`,
          set: contract.software.name,
        }] as const]
      : [];
  })).values()];
  const archives = await downloadMissing([...primary, ...cartridges, ...titles], romFiles);

  const dependencies: RomRequirement[] = [];
  for (const machine of withSet) {
    const config = configs.get(machine.game)!;
    const bytes = archives.get(key(machineSet(machine.category, system(machine.game), machine.game)))!;
    const files = await readZip(bytes);
    for (const set of unresolvedDependencyRomSets(config.roms.filter(rom => !rom.cards), machine.game, files)) {
      dependencies.push(dependencySet(machine.category, system(machine.game), set));
    }
  }
  // A contract's cartridge needs the firmware of the board its software-list
  // entry names (the `slot` feature): Lagrange Point's VRC7 needs ds1001.zip.
  for (const contract of contracts) {
    const config = configs.get(contract.game)!;
    const cardRoms = config.roms.filter(rom => rom.cards);
    if (!contract.cartridge || !cardRoms.length) continue;
    const catalog = JSON.parse(readFileSync(join(gameOutputDir(join(projectRoot, 'dist'), contract.category, contract.game),
      config.cart?.catalogUrl ?? 'softlist.json'), 'utf8')) as { entries?: { name: string; slot?: string }[] };
    const slot = catalog.entries?.find(entry => entry.name === contract.cartridge)?.slot;
    for (const rom of cardRoms) {
      if (slot && rom.cards!.includes(slot) && rom.romSet) {
        dependencies.push(dependencySet(contract.category, system(contract.game), rom.romSet));
      }
    }
  }
  await downloadMissing(dependencies, romFiles);
  const sampleSets = [...new Set([...configs.values()].flatMap(config => (config.samples ?? []).map(entry => entry.set)))];
  await downloadMissingSampleSets(sampleSets);
  console.log(
    `acceptance ROM closure ready: ${primary.length} primary set(s), ` +
    `${cartridges.length} cartridge(s), ${titles.length} software title(s), ` +
    `${new Set(dependencies.map(key)).size} dependency set(s), ${sampleSets.length} sample set(s)`,
  );
  return {
    files: [...[...romFiles].map(file => `roms/${file}`), ...sampleSets.map(set => `samples/${set}.zip`)].sort(),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const closure = await fetchAcceptanceRoms(process.argv.includes('--candidates'));
  const closureIndex = process.argv.indexOf('--closure');
  if (closureIndex >= 0) {
    const target = process.argv[closureIndex + 1];
    if (!target) throw new Error('--closure needs a file to write the closure to');
    mkdirSync(dirname(resolve(target)), { recursive: true });
    writeFileSync(target, closure.files.map(file => `${file}\n`).join(''));
  }
}
