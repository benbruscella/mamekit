import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { BoardIr } from '../ir/board.ts';
import { decodeBoardIr } from '../ir/decode.ts';
import { validateBoardIr } from '../ir/validate.ts';
import { auditAppImportMap, isHashedAsset } from './app-importmap.ts';
import { buildClosureFailures, readBuildManifest } from './build-manifest.ts';
import { configurationFailures, droppedConfigurationIn } from './configuration-calls.ts';
import { gameDataPath, generatedGameOutputs, machineRoute } from './output-layout.ts';
import { CANDIDATE_TARGETS } from './targets.ts';

export { REQUIRED_TARGETS } from './targets.ts';

export function requiresPlayableGeneration(target: string, published: boolean): boolean {
  return published && !CANDIDATE_TARGETS.includes(target);
}

export interface GeneratedAudit {
  targets: number;
  familyAdapters: number;
  callbacks: number;
  frameEvents: number;
  screenUpdates: number;
  sourceMapHandlers: number;
  executableHardware: number;
  failures: string[];
}

interface GeneratedSoundSurface {
  kind?: string;
}

/** Executable device types a board's IR names that its machine module does not import. */
function machineModuleGaps(outRoot: string, gameDir: string, machineModule: string): string[] {
  const manifestPath = join(outRoot, 'runtime/generated/hardware-manifest.json');
  const boardPath = join(gameDir, 'generated/board.json');
  if (!existsSync(manifestPath) || !existsSync(boardPath)) return [];
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
    hardware?: { type: string; executable?: boolean; executableKind?: string }[];
  };
  const executable = new Set((manifest.hardware ?? [])
    .filter(hardware => hardware.executable && hardware.executableKind === 'device')
    .map(hardware => hardware.type.toLowerCase()));
  const imported = new Set([...machineModule.matchAll(/\/devices\/([^/"']+)\.js/g)].map(match => match[1]!.toLowerCase()));
  const named = new Set<string>();
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) { for (const item of value) walk(item); return; }
    if (!value || typeof value !== 'object') return;
    const node = value as Record<string, unknown>;
    if (typeof node.type === 'string' && 'tag' in node) named.add(node.type.toLowerCase());
    for (const item of Object.values(node)) walk(item);
  };
  walk(JSON.parse(readFileSync(boardPath, 'utf8')));
  return [...named].filter(type => executable.has(type) && !imported.has(type)).sort();
}

export function auditGenerated(outRoot: string): GeneratedAudit {
  const failures: string[] = [];
  let callbacks = 0;
  let frameEvents = 0;
  let screenUpdates = 0;
  let sourceMapHandlers = 0;
  let familyAdapters = 0;
  const generatedTargets = generatedGameOutputs(outRoot);
  const buildManifest = readBuildManifest(outRoot);
  const publishedTargets = new Set(
    buildManifest?.publishedTargets ?? generatedTargets.map(target => target.game),
  );
  if (!generatedTargets.length) failures.push('no generated games found');
  const registryPath = join(outRoot, 'app/registry.js');
  const registry = existsSync(registryPath) ? readFileSync(registryPath, 'utf8') : '';
  if (!registry) failures.push('unified generated registry is missing');
  else if (!registry.includes('loadGeneratedMachine')) {
    failures.push('unified generated registry does not load machines');
  }
  // One module a machine, and the registry itself imports none of them: a
  // page that loaded every machine to show a menu is what #330 removed.
  else if (/^import /m.test(registry)) {
    failures.push('unified generated registry imports modules up front');
  }
  for (const target of generatedTargets) {
    if (!publishedTargets.has(target.game)) continue;
    const machinePath = join(outRoot, 'app/machine', `${target.game}.js`);
    const machineModule = existsSync(machinePath) ? readFileSync(machinePath, 'utf8') : '';
    if (!machineModule.includes('registerGeneratedBoard')) {
      failures.push(`${target.game}: no machine module registers its board`);
      continue;
    }
    // The module is the machine's whole hardware on a page: a device its
    // board composes and the module does not import would be looked up and
    // not found, which a board answers by leaving the device out.
    const missing = machineModuleGaps(outRoot, target.dir, machineModule);
    if (missing.length) failures.push(`${target.game}: its machine module does not import ${missing.join(', ')}`);
  }
  if (!existsSync(join(outRoot, 'app/browse/index.html'))) {
    failures.push('browse archive index is missing');
  }
  if (!existsSync(join(outRoot, 'app/browse/index.json'))) {
    failures.push('browse archive data is missing');
  }

  // A dist whose catalog, hardware closure and build manifest disagree is a
  // mixed build: boards registered against a closure that was not built for
  // them. Serving or auditing it as if it were coherent is the failure this
  // check exists to prevent.
  for (const failure of buildClosureFailures(
    outRoot,
    generatedTargets.map(target => target.game),
  )) {
    failures.push(failure);
  }

  // A machine configuration call nothing takes (#311): generated, consumed
  // as declared, or listed for that machine in configuration-calls.ts.
  for (const failure of configurationFailures(
    droppedConfigurationIn(outRoot),
    generatedTargets.map(target => target.game),
  )) {
    failures.push(failure);
  }

  const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
  const forbiddenHardwareCopies = [
    'ay8910', 'er2055', 'galaxian-sound', 'i8080', 'invaders-sound', 'konami1',
    'ls259', 'm6502', 'm6803', 'm6809', 'mb14241', 'mcs48', 'msm5205',
    'namco06', 'namco51', 'namco53', 'namco54', 'nes-apu', 'nes-cart',
    'starfield05xx', 'timeplt-audio', 'wsg', 'ym2203', 'z80',
  ];
  for (const name of forbiddenHardwareCopies) {
    if (existsSync(join(projectRoot, `src/runtime/${name}.ts`))) {
      failures.push(`handwritten MAME hardware copy remains: src/runtime/${name}.ts`);
    }
  }
  if (existsSync(join(projectRoot, 'src/runtime/capabilities.ts'))) {
    failures.push('handwritten runtime hardware capability table remains');
  }
  // A `generated-` name does not make a file generated: the 68705 and Z80 PIO
  // lived here for months as `generated-m68705.ts` and `generated-z80pio.ts`,
  // written by hand. These are the generic executors; a new one is a design
  // change that belongs in this list, not a chip that belongs in src/runtime.
  const genericExecutors = new Set([
    'generated-board', 'generated-board-shape', 'generated-cpu', 'generated-device',
    'generated-effects', 'generated-frame', 'generated-handler', 'generated-machine',
    'generated-source-shape', 'generated-video',
  ]);
  for (const file of readdirSync(join(projectRoot, 'src/runtime'))) {
    const name = /^(generated-[\w-]+?)(?:\.spec)?\.ts$/.exec(file)?.[1];
    if (name && !genericExecutors.has(name)) {
      failures.push(`src/runtime/${file} is not a generic executor; generate the hardware it implements`);
    }
  }

  let executableHardware = 0;
  let hardwareEntries: {
    type: string;
    status: string;
    executable?: boolean;
    /** internal part satisfied by these executable host devices */
    hostedBy?: string[];
    uses?: { game: string }[];
  }[] = [];
  const manifestPath = join(outRoot, 'runtime/generated/hardware-manifest.json');
  if (!existsSync(manifestPath)) {
    failures.push('generated hardware manifest is missing');
  } else {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
      hardware?: {
        type: string;
        status: string;
        executable?: boolean;
        /** internal part satisfied by these executable host devices */
        hostedBy?: string[];
        executableKind?: 'cpu' | 'device' | 'audio' | 'composition';
        executableArtifact?: string;
        uses?: { game: string }[];
      }[];
    };
    hardwareEntries = manifest.hardware ?? [];
    executableHardware = manifest.hardware?.filter(hardware => hardware.executable).length ?? 0;
    for (const hardware of manifest.hardware ?? []) {
      if (
        !hardware.executable ||
        !hardware.executableArtifact ||
        hardware.executableKind === 'composition'
      ) continue;
      const artifact = join(outRoot, 'runtime/generated', hardware.executableArtifact);
      if (!existsSync(artifact)) {
        failures.push(`${hardware.type} executable artifact is missing: ${hardware.executableArtifact}`);
      }
    }
    // The Z80 is MAME's z80_device compiled whole by the device compiler,
    // its execute_run the state machine z80make.py generates.
    const z80 = manifest.hardware?.find(hardware => hardware.type === 'Z80');
    if (z80 && (!z80.executable || z80.executableKind !== 'device' || !z80.executableArtifact)) {
      failures.push('Z80 is not emitted as an executable source-derived device');
    } else if (z80) {
      const definitionPath = join(outRoot, 'runtime/generated', z80.executableArtifact!);
      if (existsSync(definitionPath)) {
        const definition = JSON.parse(readFileSync(definitionPath, 'utf8')) as {
          hierarchy?: string[];
          summary?: { diagnostics?: number };
        };
        if (!definition.hierarchy?.includes('z80_device') || definition.summary?.diagnostics !== 0) {
          failures.push('Z80 executable artifact is incomplete or has compiler diagnostics');
        }
      }
    }
    // The 8080 is MAME's i8080_cpu_device compiled whole by the device compiler.
    const i8080 = manifest.hardware?.find(hardware => hardware.type === 'I8080');
    if (i8080 && (!i8080.executable ||
        i8080.executableKind !== 'device' ||
        !i8080.executableArtifact)) {
      failures.push('I8080 is not emitted as an executable source-derived device');
    } else if (i8080) {
      const definitionPath = join(outRoot, 'runtime/generated', i8080.executableArtifact!);
      if (existsSync(definitionPath)) {
        const definition = JSON.parse(readFileSync(definitionPath, 'utf8')) as {
          hierarchy?: string[];
          summary?: { diagnostics?: number };
        };
        if (!definition.hierarchy?.includes('i8085a_cpu_device') ||
            definition.summary?.diagnostics !== 0) {
          failures.push('I8080 executable artifact is incomplete or has compiler diagnostics');
        }
      }
    }
    const ls259 = manifest.hardware?.find(hardware => hardware.type === 'LS259');
    if (ls259 && (!ls259.executable ||
        ls259.executableKind !== 'device' ||
        !ls259.executableArtifact)) {
      failures.push('LS259 is not emitted as an executable source-derived device');
    } else if (ls259) {
      const definitionPath = join(outRoot, 'runtime/generated', ls259.executableArtifact!);
      if (!existsSync(definitionPath)) {
        failures.push(`LS259 executable artifact is missing: ${ls259.executableArtifact}`);
      } else {
        const definition = JSON.parse(readFileSync(definitionPath, 'utf8')) as {
          hierarchy?: string[];
          summary?: { methods?: number; compiledMethods?: number; diagnostics?: number };
        };
        if (!definition.hierarchy?.includes('addressable_latch_device') ||
            definition.summary?.methods !== definition.summary?.compiledMethods ||
            definition.summary?.diagnostics !== 0) {
          failures.push('LS259 executable artifact is incomplete or has compiler diagnostics');
        }
      }
    }
  }

  for (const { game: target, category, dir } of generatedTargets) {
    const required = [
      'config.json',
      'dossier.json',
      'DOSSIER.md',
      `${target}-dossier.md`,
      'graph.json',
      'runtime-report.json',
      'generated/board.ts',
      'generated/board.js',
      'generated/board.json',
      'generated/provenance.json',
    ];
    for (const file of required) {
      if (!existsSync(join(dir, file))) failures.push(`${target}: missing ${file}`);
    }
    if (publishedTargets.has(target) &&
      !existsSync(join(outRoot, `app/${machineRoute(category, target)}/dossier/index.html`))) {
      failures.push(`${target}: styled dossier route is missing`);
    }
    if (!existsSync(join(dir, 'generated/board.json'))) continue;
    const boardSource = readFileSync(join(dir, 'generated/board.ts'), 'utf8');
    if (!boardSource.includes('createBoard:')) {
      failures.push(`${target}: generated board module has no createBoard factory`);
    }
    if (boardSource.includes('import BoardAdapter')) familyAdapters++;
    if (boardSource.includes('import BoardAdapter')) {
      failures.push(`${target}: generated board imports a handwritten adapter`);
    }
    if (!boardSource.includes("from './board.json' with { type: 'json' }")) {
      failures.push(`${target}: generated board does not import board JSON`);
    }
    if (!boardSource.includes('decodeBoardIr(')) {
      failures.push(`${target}: generated board asserts its IR instead of decoding it`);
    }
    if (boardSource.includes('JSON.parse')) {
      failures.push(`${target}: generated board embeds serialized machine data`);
    }

    // A board that declares a sound plan must also reach the speaker. The two
    // ends are generated separately -- the board IR names the chip, the app
    // config names the kind the shell starts audio for and the worklet it
    // loads -- and nothing tied them together: the Game Boy shipped with a
    // complete APU in its board IR, `"kind": "none"` in its config, and no
    // worklet, so the shell never opened an audio context at all.
    const configPath = join(dir, 'config.json');
    const boardJsonPath = join(dir, 'generated/board.json');
    if (existsSync(configPath) && existsSync(boardJsonPath)) {
      const boardSound = (JSON.parse(readFileSync(boardJsonPath, 'utf8')) as {
        sound?: GeneratedSoundSurface;
      }).sound;
      const appSound = (JSON.parse(readFileSync(configPath, 'utf8')) as {
        sound?: GeneratedSoundSurface;
      }).sound;
      if (boardSound?.kind && boardSound.kind !== 'none') {
        if (!appSound?.kind || appSound.kind === 'none') {
          failures.push(
            `${target}: board IR declares ${boardSound.kind} sound but the app config plays none`,
          );
        } else {
          const worklet = join(
            outRoot,
            'runtime/generated/audio',
            `${appSound.kind}-worklet.js`,
          );
          if (!existsSync(worklet)) {
            failures.push(
              `${target}: app config plays ${appSound.kind} sound with no ` +
              `${appSound.kind}-worklet.js for the shell to load`,
            );
          }
        }
      }
    }

    const reportPath = join(dir, 'runtime-report.json');
    if (existsSync(reportPath)) {
      const report = JSON.parse(readFileSync(reportPath, 'utf8')) as {
        schemaVersion?: number;
        boardMode?: string;
        playable?: boolean;
        playableWithoutSound?: boolean;
        silentGaps?: string[];
        generationGaps?: string[];
        requirements?: {
          composition?: { status: string }[];
        };
      };
      if (report.schemaVersion !== 2 || report.boardMode !== 'generated') {
        failures.push(`${target}: generation report does not describe generated composition`);
      }
      if (report.requirements?.composition?.some(item => item.status !== 'generated')) {
        failures.push(`${target}: generation report retains non-generated board composition`);
      }
      // A board runs when its execution path is complete. A gap that only
      // silences it -- a sound device with nothing but an audio route -- is
      // reported, not failed: the machine draws and takes input either way.
      // The distinction is the report's own (`silentGaps`), so this cannot be
      // widened by accident into tolerating a board that will not run.
      if (report.playable !== true && report.playableWithoutSound === true) {
        console.warn(
          `note: ${target} runs without sound (${(report.silentGaps ?? []).join(', ')})`,
        );
      } else if (requiresPlayableGeneration(target, publishedTargets.has(target)) &&
        report.playable !== true) {
        // Candidates remain in the compiler/IR audit while their source
        // capabilities are incomplete. Playability remains an acceptance gate;
        // catalogue visibility does not promote a candidate.
        failures.push(
          `${target}: generation report is not playable` +
          (report.generationGaps?.length
            ? ` (blocked by ${report.generationGaps.join(', ')})`
            : ''),
        );
      }
      const expectedGaps = hardwareEntries
        .filter(entry => entry.uses?.some(use => use.game === target))
        .filter(entry =>
          entry.status !== 'declarative-host' &&
          !entry.executable &&
          !entry.hostedBy?.length)
        .map(entry => entry.type)
        .sort();
      const actualGapTypes = (report.generationGaps ?? [])
        // Device tags may themselves be hierarchical (`snd_nl:cin0`), so
        // the hardware type is the suffix after the final separator.
        .map(gap => gap.slice(gap.lastIndexOf(':') + 1))
        .sort();
      for (const gap of expectedGaps) {
        if (!actualGapTypes.includes(gap)) {
          failures.push(`${target}: generation report omits hardware gap ${gap}`);
        }
      }
      for (const gap of actualGapTypes) {
        if (!expectedGaps.includes(gap)) {
          failures.push(`${target}: generation report contains false hardware gap ${gap}`);
        }
      }
    }

    let machine: BoardIr;
    try {
      machine = decodeBoardIr(
        JSON.parse(readFileSync(join(dir, 'generated/board.json'), 'utf8')),
        target,
      );
    } catch (error) {
      failures.push(`${target}: ${(error as Error).message}`);
      continue;
    }
    for (const diagnostic of validateBoardIr(machine)) {
      failures.push(`${target}: ${diagnostic.path}: ${diagnostic.message}`);
    }
    if (machine.game !== target) failures.push(`${target}: machine key is ${machine.game}`);
    if (!machine.callbacks.length) failures.push(`${target}: no generated callbacks`);
    if (!machine.execution?.cpus.length) failures.push(`${target}: no generated CPU execution plan`);
    if (!machine.execution?.screen.vtotal) failures.push(`${target}: no generated screen timing`);
    if (!machine.video && !machine.execution.screenUpdate) {
      failures.push(`${target}: no generated video or screen-update plan`);
    }
    const callbackIds = new Set(machine.callbacks.map(callback => callback.id));
    if (callbackIds.size !== machine.callbacks.length) failures.push(`${target}: duplicate callback IDs`);
    callbacks += machine.callbacks.length;
    frameEvents += machine.execution?.frameEvents.length ?? 0;

    const handlers = new Map(
      (machine.handlers ?? []).map(handler => [`${handler.ownerClass}.${handler.method}`, handler]),
    );
    const used = new Set(
      (machine.maps ?? []).flatMap(map =>
        map.ranges.flatMap(range => [range.read, range.write].filter(Boolean) as string[]),
      ),
    );
    for (const key of used) {
      const handler = handlers.get(key);
      if (!handler?.body) continue;
      sourceMapHandlers++;
      if (!handler.program) failures.push(`${target}: ${key} has source but no program`);
      else if (handler.program.diagnostics.length) {
        failures.push(`${target}: ${key}: ${handler.program.diagnostics.join('; ')}`);
      }
    }
    const screenUpdate = machine.execution?.screenUpdate;
    if (!screenUpdate) {
      failures.push(`${target}: no generated screen-update plan`);
    } else if (
      machine.video?.bitmap ||
      machine.video?.vector
    ) {
      // Direct framebuffer/vector boards are rendered by their generated
      // hardware plan.
      screenUpdates++;
    } else if (screenUpdate.deviceTag) {
      // A video-display processor draws its own picture, so the update is one
      // of its generated device methods and never appears among the driver's
      // handlers. What must hold is that the board actually composes it.
      if (machine.devices?.some(device => device.tag === screenUpdate.deviceTag)) {
        screenUpdates++;
      } else {
        failures.push(
          `${target}: screen-update device "${screenUpdate.deviceTag}" is not composed`,
        );
      }
    } else {
      const handler = handlers.get(screenUpdate.handler);
      if (!handler?.program) failures.push(`${target}: screen update ${screenUpdate.handler} has no program`);
      else if (handler.program.diagnostics.length) {
        failures.push(
          `${target}: screen update ${screenUpdate.handler}: ${handler.program.diagnostics.join('; ')}`,
        );
      } else {
        screenUpdates++;
      }
    }
    for (const event of machine.execution?.frameEvents ?? []) {
      if (!callbackIds.has(event.callbackId)) {
        failures.push(`${target}: frame event references missing ${event.callbackId}`);
      }
      if (event.line < 0 || event.line >= machine.execution.screen.vtotal) {
        failures.push(`${target}: frame event ${event.callbackId} has invalid line ${event.line}`);
      }
    }

    // The registry names a machine by where its data lives and loads its
    // module; the module imports the board.
    const listed = registry.includes(`dataPath: '${gameDataPath(category, target)}'`) ||
      registry.includes(`dataPath: "${gameDataPath(category, target)}"`);
    if (publishedTargets.has(target) && !listed) {
      failures.push(`${target}: missing from unified generated registry`);
    } else if (!publishedTargets.has(target) && listed) {
      failures.push(`${target}: candidate leaked into the unified generated registry`);
    }
  }
  const appDir = join(outRoot, 'app');
  if (existsSync(join(outRoot, '.build'))) {
    failures.push('compiled app retains its temporary source build directory');
  }
  if (existsSync(join(appDir, 'modules'))) {
    failures.push('app retains the legacy duplicated modules directory');
  }
  for (const root of [appDir, join(outRoot, 'runtime'), join(outRoot, 'games')]) {
    if (existsSync(root)) {
      for (const file of recursiveFiles(root).filter(path => path.endsWith('.js') && !isHashedAsset(path))) {
        const source = readFileSync(file, 'utf8');
        if (file.includes(`${join(outRoot, 'runtime/generated')}/`) &&
            /JSON\.parse\(["']\{/.test(source)) {
          failures.push(
            `generated runtime embeds serialized IR in ${file.slice(outRoot.length + 1)}`,
          );
        }
        for (const match of source.matchAll(
          /(?:from\s+|import\s*\()\s*['"]([^'"]+)['"]/g,
        )) {
          const specifier = match[1]!;
          if (specifier.startsWith('/') || /(^|\/)src(\/|$)/.test(specifier)) {
            failures.push(
              `compiled output has non-self-contained import ${specifier} in ${file.slice(outRoot.length + 1)}`,
            );
          }
        }
      }
    }
  }
  return {
    targets: generatedTargets.length,
    familyAdapters,
    callbacks,
    frameEvents,
    screenUpdates,
    sourceMapHandlers,
    executableHardware,
    failures,
  };
}

function recursiveFiles(root: string): string[] {
  const files: string[] = [];
  const stack = [root];
  while (stack.length) {
    const directory = stack.pop()!;
    for (const entry of readdirSync(directory)) {
      const path = join(directory, entry);
      if (statSync(path).isDirectory()) stack.push(path);
      else files.push(path);
    }
  }
  return files;
}

function main(): void {
  const outRoot = process.argv[2] ?? 'dist';
  const audit = auditGenerated(outRoot);
  // A browser must never pair one shipped module from its cache with another
  // fetched after a deploy: every one is versioned by the pages' import map.
  if (existsSync(join(outRoot, 'app/index.html'))) audit.failures.push(...auditAppImportMap(outRoot));
  if (audit.failures.length) {
    console.error(`generated audit failed (${audit.failures.length})`);
    for (const failure of audit.failures) console.error(`- ${failure}`);
    process.exitCode = 1;
    return;
  }
  console.log(
    `generated audit passed: ${audit.targets} targets, ` +
    `${audit.callbacks} callbacks, ${audit.frameEvents} frame events, ` +
    `${audit.screenUpdates} screen updates, ${audit.sourceMapHandlers} source map handlers, ` +
    `${audit.executableHardware} executable hardware cores, ` +
    `${audit.familyAdapters} family adapters remain`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
