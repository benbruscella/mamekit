import assert from 'node:assert/strict';
import { CONTRACT_BASE_TIME } from '../ir/host-config.ts';
import { applySpeakerFilter } from './speaker-filter.ts';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gameOutputDir } from '../gen/output-layout.ts';
import { romsDir, samplesDir } from '../paths.ts';
import { cartridgeShelfDir, machineSetDir, machineSetKeys } from '../runtime/rom-source.ts';
import { AUDIO_PROBES } from '../hardware/acceptance-registry.ts';
import { bindingsForCards, KeyboardInput } from '../runtime/input.ts';
import {
  assembleRegions,
  applyRomTransforms,
  checkRomSet,
  romSystemKey,
  unresolvedDependencyRomSets,
  type MountedImage,
  type ShellConfig,
  type SoftwareShelf,
} from '../runtime/shell.ts';
import type { Board, BoardSinks, BoardSnapshot, CassetteMedia, DiskMedia, MachineState, QuickloadMedia, Regions } from '../runtime/types.ts';
import { NaturalKeyboard } from '../runtime/natural-keyboard.ts';
import { identifySet, mountableImages, type SoftCatalog as SoftwareCatalog } from '../runtime/software.ts';
import { claimImages, emptyMediaSlots, softwarePart, TitleStart, withoutSlotFirmware } from '../runtime/title-start.ts';
import { captureState, restoreState } from '../runtime/machine-state.ts';
import { samplePathMembers, type SamplePath } from '../runtime/sample-path.ts';
import { crc32, readZip } from '../runtime/zip.ts';
import { isDeclaredFrameworkNoOp } from '../ir/framework-calls.ts';
import { knownUnresolved } from './unresolved-calls.ts';
import { cartImageFromZip, cartSupport, mountCart, resolveCartImage, type SlotDeviceRegistry } from '../runtime/cart-mount.ts';
import type { SoftCatalog } from '../runtime/nes-ines.ts';
import type {
  GameAcceptanceGolden,
  GameCheckpointGolden,
  GameTestContract,
} from './types.ts';
import { assertExecutableActions } from './input-actions.ts';
import { compareWork, describeChange, FPS_WARNING, readContractWork, WORK_FELL, workFailure, type ContractWork, type WorkCounts } from './work-counts.ts';
import { GateMeter, gateFailure, readMameGate, type GateMeasured, type MameGate, type MappedBoard } from './mame-gate.ts';

/** One host input the save-state replay must repeat, at the step it happened. */
type InputLogEntry = { step: number } & (
  | { type: 'keydown' | 'keyup'; code: string }
  | { type: 'reset' }
  /** a natural-keyboard press: the binding's index in config.bindings */
  | { type: 'press'; binding: number; down: boolean }
  /** PLAY on a tape transport, by its tag */
  | { type: 'play'; transport: string }
  /** an absolute control set to a value: a light gun aimed */
  | { type: 'set'; binding: number; value: number }
);

export interface SoundWrite {
  offset: number;
  data: number;
  frac?: number;
  method?: string;
  /**
   * A stereo board's mix sample: its left and right, played but never
   * hashed -- the golden's writes stay the mono mix.
   */
  left?: number;
  right?: number;
}

interface AudioProbe {
  /** `mutes`: the machine's system-mute changes this frame, in order. */
  render(writes: readonly SoundWrite[], capture: boolean, mutes?: readonly { muted: boolean; frac: number }[]): void;
  finish(
    writes: SoundWrite[],
    wavPath?: string,
  ): GameAcceptanceGolden['audio'];
  /**
   * RMS of what reaches the browser's destination: after the speaker's
   * high-pass and master gain. The golden's `rms` is the worklet's own output,
   * which keeps a chip's DC offset -- the SID's alone measures 0.5 with every
   * voice silent -- so this, not that, is what says the machine made a sound.
   */
  audibleRms(): number;
}

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

/** Probe render rate; independent of any browser AudioContext. */
const PROBE_OUTPUT_RATE = 48_000;

export interface GameAcceptanceOptions {
  /** Generated tree to exercise, including an isolated candidate build. */
  outRoot?: string;
  /** Explicitly register an unpublished candidate for offline recording. */
  registerCandidate?: boolean;
  /**
   * Diagnostic mode for an audio capture. It records from frame zero, writes
   * PCM to this path, and skips the normal gameplay golden assertions.
   */
  captureAudio?: string;
  /** Replay the contract's input actions during a diagnostic audio capture. */
  captureActions?: boolean;
  /** Optional register-write trace paired with a diagnostic audio capture. */
  captureAudioWrites?: string;
  /** Duration override used by diagnostic captures. */
  frames?: number;
  /** Direct source-CPU writes used only for isolated hardware diagnostics. */
  programWrites?: {
    atFrame: number;
    cpu: string;
    address: number;
    data: number;
  }[];
  /** Return current fingerprints without comparing them to recorded goldens. */
  recording?: boolean;
  /**
   * Hash the run as MAME's gate does at these frames, whatever the contract's
   * own gate file holds (`mamekit gate` recording one): every listed frame's
   * picture, and RAM chained up to each when the plan has RAM. The hashes come
   * back as the result's `mame`.
   */
  mameGate?: Pick<MameGate, 'frames' | 'picture' | 'ram'>;
  /**
   * A candidate's checks that can't be faked (#311), in place of its golden
   * and work counts, which an in-progress machine may have recorded wrong:
   * some checkpoint's picture is drawn (three colours or more), every MAME
   * gate frame holds, and no unlisted call resolves to nothing.
   * MAMEKIT_CHECKS_ONLY=1 sets it (`acceptance-matrix --checks`).
   */
  checksOnly?: boolean;
  /**
   * Measure throughput but do not fail on the contract's fps floor, and hand
   * the figures here: `mamekit sweep` runs several contracts at once, where a
   * floor would fail for load rather than for behaviour.
   */
  throughput?: (measured: { emulatedFps: number; minimumFps: number }) => void;
  /**
   * Every sound write as the board makes it, read-only: `mamekit levels`
   * sums each chip's observed stream (`<tag>.stream`, with
   * MAMEKIT_OBSERVE_STREAMS=1) per window of frames.
   */
  /** Every sound write as it happens; a stereo board's mix samples bring their left and right. */
  onSoundWrite?: (write: { method?: string; data: number; left?: number; right?: number }) => void;
  /** Read-only per-frame diagnostic hook for long-state-transition captures. */
  inspectFrame?: (frame: {
    number: number;
    /** Exact public snapshot used by the checkpoint state fingerprint. */
    snapshot: Readonly<BoardSnapshot>;
    framebuffer: Uint32Array;
    state: Readonly<Record<string, unknown>>;
    /** Read-only shared-memory view for locating stalled generated machines. */
    shares: Readonly<Record<string, Uint8Array>>;
    /** Read-only register access for diagnosing interrupt/state transitions. */
    cpus: ReadonlyMap<string, { get(name: string): number }>;
    /** Read-only access to generated CPU buses for address-level diagnostics. */
    buses: ReadonlyMap<string, { read(address: number): number }>;
    /** Read-only generated-device state for latch/line diagnostics. */
    devices: ReadonlyMap<string, { get(name: string): number }>;
    /** Sound writes emitted during this frame, before the probe consumes them. */
    writes: readonly SoundWrite[];
  }) => void;
  /**
   * Diagnostic hook called once, before the first frame, with the booted board
   * and the configuration it was built from: the slot cards it holds and the
   * media slots it left empty, which a MAME reference run has to be given too
   * (mamekit against), and the input model whose ports the board reads.
   */
  onBoard?: (booted: { board: Board; boardConfig: ShellConfig['board']; config: ShellConfig; input: KeyboardInput }) => void;
  /**
   * Called when a software title's start acts, after `frame` frames: the frame
   * it types its command on can wait for a quickload to finish loading, so a
   * MAME reference run has to be told when it happened.
   */
  onTitleStart?: (frame: number, message: string) => void;
}

/**
 * Fail the contract on a call that resolves to nothing and that no one has
 * accounted for (#178): not a declared framework no-op, not a known gap.
 * A census tool that installed its own listener keeps it.
 *
 * The harness's own listener is replaced on every run: one process can run
 * several contracts (record:semantics does), and a listener kept from the
 * first judged every later machine by the first one's known gaps -- digdug,
 * run after asteroid, failed on a gap unresolved-calls.ts lists for digdug.
 */
let harnessMissingCall: ((name: string) => undefined) | undefined;
export function failOnUnaccountedCalls(game: string): void {
  const hooks = globalThis as { mamekitMissingCall?: (name: string) => undefined };
  if (hooks.mamekitMissingCall && hooks.mamekitMissingCall !== harnessMissingCall) return;
  harnessMissingCall = (name: string): undefined => {
    if (isDeclaredFrameworkNoOp(name) || knownUnresolved(name, game)) return undefined;
    throw new Error(
      `${game}: the call "${name}" resolves to nothing, so it would answer 0. ` +
      'Generate what MAME does, or declare it in src/ir/framework-calls.ts with its reason. ' +
      'src/games/unresolved-calls.ts lists known gaps per machine; an entry for another machine does not cover this one.',
    );
  };
  hooks.mamekitMissingCall = harnessMissingCall;
}

/**
 * What a contract run measured: its golden fingerprints, and the work it did
 * to reach each checkpoint (#314), which record-goldens writes beside them.
 */
export type GameAcceptanceResult = GameAcceptanceGolden & {
  work?: ContractWork;
  /** The run's hashes at the frames of its MAME gate (src/games/mame/, #311), when it has one. */
  mame?: GateMeasured;
};

/** The dist runtime's work counters (src/ir/work-count.ts): the board's own module, not a copy. */
interface WorkCounterModule {
  resetWork(): void;
  workSnapshot(cycles?: Record<string, number>): WorkCounts;
  uncounted?<T>(inspect: () => T): T;
}

export async function runGameAcceptance(
  contract: GameTestContract,
  root = projectRoot,
  options: GameAcceptanceOptions = {},
): Promise<GameAcceptanceResult> {
  assertExecutableActions(contract);
  failOnUnaccountedCalls(contract.game);
  if (process.env.MAMEKIT_PROFILE_HANDLERS === '1') {
    (globalThis as { __mamekitHandlerCounts?: Map<string, number> })
      .__mamekitHandlerCounts = new Map();
  }
  const diagnosticCapture = options.captureAudio !== undefined;
  const framesToRun = options.frames ?? contract.frames;
  const outRoot = resolve(options.outRoot ?? process.env.MAMEKIT_OUT_ROOT ?? join(root, 'dist'));
  const gameDir = gameOutputDir(outRoot, contract.category, contract.game);
  assert.ok(existsSync(gameDir), `${contract.game}: generated output is missing: ${gameDir}`);

  let config = JSON.parse(
    readFileSync(join(gameDir, 'config.json'), 'utf8'),
  ) as ShellConfig;
  // A console's own set is filed with its cartridges (consoles/coleco/bios/),
  // a computer's with its family's software (the PAL C64 loads
  // computers/c64/bios/c64.zip), an arcade board's at the category root:
  // the keys the app itself tries (machineSetKeys).
  const systemKey = romSystemKey(config);
  const setDir = join(romsDir(root), machineSetDir(contract.category, systemKey ?? `${contract.category}/${contract.game}`));
  const setPaths = machineSetKeys(contract.game, contract.category, systemKey).map(key => join(romsDir(root), key));
  const romPath = resolve(
    process.env[contract.romEnvironment]
      ?? setPaths.find(path => existsSync(path)) ?? setPaths[0]!,
  );
  // A computer title boots with the media slots it does not use empty, and
  // their cards' firmware goes with them, as in the software room.
  const software = contract.software
    ? await loadContractSoftware(contract, config, root, gameDir)
    : undefined;
  if (software?.emptySlots.length) {
    config = { ...config, roms: withoutSlotFirmware(config.roms, software.emptySlots) };
  }
  // Firmware a cartridge board carries (a VRC7's ds1001.zip) belongs to the
  // machine only once that board is mounted, below.
  const cardRoms = config.roms.filter(rom => rom.cards);
  config = { ...config, roms: config.roms.filter(rom => !rom.cards) };
  // A console's own set holds only what the machine carries without a
  // cartridge -- the Game Boy's boot ROM, the ColecoVision's BIOS -- and the
  // NES and the 2600 carry nothing at all.
  const systemSet = config.roms.some(rom => rom.loads?.length);
  assert.ok(!systemSet || existsSync(romPath),
    `${contract.game}: acceptance ROM is missing: ${romPath}` +
    (contract.category === 'arcade' ? '' : ' (make -C .data roms-tidy files a loose BIOS set there)'));
  assert.equal(config.game, contract.game);
  assert.equal(config.sound.kind, contract.soundKind);

  const files = systemSet
    ? await readZip(new Uint8Array(readFileSync(romPath)))
    : new Map<string, Uint8Array>();
  // The machine's own module, the one the browser loads for it: its board
  // and the devices it is built from. A device missing from that closure
  // fails here as it would on the page.
  const registry = await import(moduleUrl(join(outRoot, 'app/registry.js'))) as {
    loadGeneratedMachine(game: string): Promise<void>;
  };
  await registry.loadGeneratedMachine(contract.game);
  // A console's cartridge is identified against the slot device the registry
  // just registered, in dist's own runtime -- not a second copy of it.
  const cartridge = contract.cartridge
    ? await mountContractCartridge(contract, { ...config, roms: [...config.roms, ...cardRoms] }, root, gameDir,
      await import(moduleUrl(join(outRoot, 'runtime/core/generated-device.js'))) as SlotDeviceRegistry)
    : undefined;
  if (cartridge) config = { ...config, roms: cartridge.roms };

  // MAME commonised device ROMs into their own sets, so a board's parts come
  // from several zips: galaga.zip plus namco51.zip and namco54.zip. The set
  // names are the MAME device short names carried in the generated manifest.
  for (const romSet of unresolvedDependencyRomSets(config.roms, contract.game, files)) {
    const devicePath = resolve(join(setDir, `${romSet}.zip`));
    assert.ok(
      existsSync(devicePath),
      `${contract.game}: MAME dependency ROM set "${romSet}" is missing: ${devicePath}`,
    );
    for (const [name, bytes] of await readZip(new Uint8Array(readFileSync(devicePath)))) {
      files.set(name, bytes);
    }
  }
  // The sample sets MAME's run has too (-samplepath): a contract measures the
  // real sound, and a game reading `playing` back runs differently without them.
  const samplePath: SamplePath = {};
  for (const set of new Set((config.samples ?? []).map(entry => entry.set))) {
    const path = join(samplesDir(root), `${set}.zip`);
    assert.ok(existsSync(path), `${contract.game}: MAME sample set "${set}" is missing: ${path} (npm run fetch:acceptance-roms)`);
    samplePath[set] = samplePathMembers(await readZip(new Uint8Array(readFileSync(path))));
  }
  const boardConfig: ShellConfig['board'] = {
    ...config.board,
    game: config.game,
    baseTime: CONTRACT_BASE_TIME,
    ...(Object.keys(samplePath).length ? { samplePath } : {}),
    ...(cartridge ? { cart: cartridge.cart } : {}),
    ...(software?.emptySlots.length ? { emptySlots: software.emptySlots } : {}),
    ...(software?.slotCards || cartridge?.slotCards
      ? { slotCards: { ...software?.slotCards, ...cartridge?.slotCards } }
      : {}),
    ...(software?.powerOn || cartridge?.images
      ? { images: { ...software?.powerOn, ...cartridge?.images } }
      : {}),
  };
  // A controller's controls are live only while its card is in the slot, as
  // the shell has them.
  config = { ...config, bindings: bindingsForCards(config.bindings, boardConfig.slotCards) };
  const critical = new Set(config.board.cpus.map(cpu => cpu.region));
  const buildRegions = (): Regions => {
    const assembled = assembleRegions(config.roms, files, () => {}, critical);
    for (const patch of config.romPatches ?? []) {
      const region = assembled[patch.region];
      if (region && patch.offset < region.length) region[patch.offset] = patch.value;
    }
    applyRomTransforms(assembled, config.romTransforms ?? []);
    // A board may write into a mounted region (battery RAM), so every board
    // gets its own copy of the cartridge.
    for (const [region, bytes] of Object.entries(cartridge?.regions ?? {})) {
      assembled[region] = bytes.slice();
    }
    return assembled;
  };
  const romCheck = checkRomSet(config.roms, files, critical);
  // Every chip MAME says is dumped must be present. Zero-filling a missing
  // ROM and carrying on produces goldens for hardware that does not exist;
  // undumped chips (NO_DUMP in MAME) are excluded by checkRomSet itself.
  assert.deepEqual(
    [...romCheck.missingCritical, ...romCheck.missingOther],
    [],
    `${contract.game}: ROM set is incomplete`,
  );
  assert.deepEqual(romCheck.crcMismatch, []);
  const regions = buildRegions();

  const generatedRuntime = await import(
    moduleUrl(join(outRoot, 'runtime/core/generated-board.js'))
  ) as {
    registerGeneratedBoard(game: string, factory: unknown): void;
    loadBoardSlotCards(boardConfig: ShellConfig['board']): Promise<void>;
    createBoard(
      boardConfig: ShellConfig['board'],
      regions: Regions,
      inputs: KeyboardInput,
      sinks: BoardSinks,
    ): Board;
  };
  // Register the selected compiled machine explicitly for offline acceptance.
  // Public registry membership is a publishing decision, not test readiness.
  if (options.registerCandidate) {
    assert.ok(options.recording, 'candidate registration is only allowed during offline recording');
    const selected = await import(moduleUrl(join(gameDir, 'generated/board.js')));
    assert.equal(selected.default.machine.game, contract.game);
    generatedRuntime.registerGeneratedBoard(contract.game, selected.default.createBoard);
  }

  const eventTarget = new EventTarget();
  const input = new KeyboardInput(config.bindings, config.dipDefaults, config.ports);
  input.debug = process.env.MAMEKIT_DEBUG_INPUT === '1';
  input.attach(eventTarget);
  verifyInputBindings(contract, config, input, eventTarget);

  const pendingWrites: SoundWrite[] = [];
  const allWrites: SoundWrite[] = [];
  /** Each watched chip stream's samples (`<tag>.stream`): which rendered anything, for a silent board's report. */
  const observedStreams: Record<string, { samples: number; nonzero: number }> = {};
  const streamWavDir = process.env.MAMEKIT_STREAM_WAV;
  const streamPcm: Record<string, number[]> = {};
  if (streamWavDir) {
    process.on('exit', () => {
      for (const [method, samples] of Object.entries(streamPcm)) {
        writePcm16Wav(join(streamWavDir, `${contract.game}-${method.replace(/[^\w.-]/g, '_')}.wav`),
          Float32Array.from(samples), STREAM_WAV_RATE);
      }
    });
  }
  // MAMEKIT_STREAM_SAMPLES=<dir>: every stream's own samples at its own rate,
  // one float32 file an output (`<tag>.<output>.f32`, its rate in `<tag>.rate`):
  // what the instrumented MAME writes per stream (docs/MAME.md).
  const streamSampleDir = process.env.MAMEKIT_STREAM_SAMPLES;
  /** By stream: how many samples it has made, and how many each output's file holds. */
  const streamSampleFiles = new Map<string, { made: number; written: number[] }>();
  const streamSampleName = (tag: string) => tag.replace(/[:/ ]/g, '_');
  const writeStreamSamples = (tag: string, rate: number, outputs: readonly Float64Array[], count: number): void => {
    if (replayWrites) return;
    let files = streamSampleFiles.get(tag);
    if (!files) {
      streamSampleFiles.set(tag, files = { made: 0, written: [] });
      writeFileSync(join(streamSampleDir!, `${streamSampleName(tag)}.rate`), `${rate}\n`);
    }
    // An update that put nothing is still that many samples of silence, as
    // MAME's stream file has them: a stopped cassette's stream would
    // otherwise begin where its tape did.
    for (let output = 0; output < Math.max(1, outputs.length, files.written.length); output++) {
      const path = join(streamSampleDir!, `${streamSampleName(tag)}.${output}.f32`);
      if (files.written[output] === undefined) {
        writeFileSync(path, '');
        files.written[output] = 0;
      }
      const samples = new Float32Array(files.made - files.written[output]! + count);
      const made = outputs[output];
      if (made) samples.set(made.subarray(0, count), samples.length - count);
      appendFileSync(path, new Uint8Array(samples.buffer));
      files.written[output] = files.made + count;
    }
    files.made += count;
  };
  // MAMEKIT_NETLIST_SOLVES=<file>: every netlist solve from MAMEKIT_NETLIST_FROM
  // (default 0) to MAMEKIT_NETLIST_TO seconds (default 0.05), in the
  // instrumented MAME's MAMEKIT_NETLIST form.
  const netlistSolveFile = process.env.MAMEKIT_NETLIST_SOLVES;
  const netlistSolves = netlistSolveFile ? (() => {
    writeFileSync(netlistSolveFile, '');
    const lines: string[] = [];
    const flush = () => { if (lines.length) appendFileSync(netlistSolveFile, `${lines.join('\n')}\n`); lines.length = 0; };
    process.on('exit', flush);
    return {
      from: Number(process.env.MAMEKIT_NETLIST_FROM ?? 0),
      until: Number(process.env.MAMEKIT_NETLIST_TO ?? 0.05),
      write: (line: string) => { lines.push(line); if (lines.length >= 4096) flush(); },
    };
  })() : undefined;
  /** Set while the save-state round trip replays; its writes go here instead. */
  let replayWrites: SoundWrite[] | undefined;
  const pendingMutes: { muted: boolean; frac: number }[] = [];
  const requiredAudioCounts = new Map<number, number>();
  const requiredAudioValues = new Map<number, Set<number>>();
  await generatedRuntime.loadBoardSlotCards(boardConfig);
  // The board counts its work in dist's own module; a tree built before the
  // counters existed has none, and its contract is then not gated on work.
  const workPathInDist = join(outRoot, 'runtime/ir/work-count.js');
  const workCounter = existsSync(workPathInDist)
    ? await import(moduleUrl(workPathInDist)) as WorkCounterModule
    : undefined;
  workCounter?.resetWork();
  const board = generatedRuntime.createBoard(
    boardConfig,
    regions,
    input,
    {
      soundWrite: (offset, data, frac, method, left, right) => {
        const write = { offset, data, frac, method };
        // `<tag>.stream` is a chip's stream the harness asked to watch
        // (observeStreams, below): the speaker reports it only on request, the
        // browser never asks, and nothing plays it. Watching must not change
        // what the run measured, so it feeds the audio requirements and the
        // stream WAVs, not the golden's write counts, hash or save-state
        // comparison: there it counted every sample twice (#317).
        const observed = method?.endsWith('.stream') ?? false;
        if (replayWrites) { if (!observed) replayWrites.push(write); return; }
        options.onSoundWrite?.({ ...(method ? { method } : {}), data: Number(data) || 0, ...(left === undefined ? {} : { left, right: right ?? left }) });
        const played = left === undefined ? write : { ...write, left, right: right ?? left };
        // MAMEKIT_STREAM_WAV=<dir>: each observed chip's own stream, as it
        // reaches the speaker, kept for a WAV of its own (see below).
        if (streamWavDir && observed) (streamPcm[method!] ??= []).push(Number(data) || 0);
        pendingWrites.push(played);
        if (!observed) allWrites.push(write);
        else {
          const seen = observedStreams[method!] ??= { samples: 0, nonzero: 0 };
          seen.samples++;
          if (Number(data) !== 0) seen.nonzero++;
        }
      },
      mute: (muted, frac = 0) => {
        if (!replayWrites) pendingMutes.push({ muted, frac });
      },
      ...(streamSampleDir ? { streamSamples: writeStreamSamples } : {}),
      ...(netlistSolves ? { netlistSolves } : {}),
      // A gate on one chip of the mix names its stream: `tms.stream`.
      // MAMEKIT_OBSERVE_STREAMS=1 watches every chip, so a silent board's
      // report says which of its streams rendered anything.
      observeStreams: [
        ...(contract.audioRequirements ?? [])
          .filter(requirement => requirement.method.endsWith('.stream'))
          .map(requirement => requirement.method.slice(0, -'.stream'.length)),
        ...(process.env.MAMEKIT_OBSERVE_STREAMS === '1'
          ? (JSON.parse(readFileSync(join(gameDir, 'generated/board.json'), 'utf8')) as { sound?: { deviceTags?: string[] } })
            .sound?.deviceTags ?? []
          : []),
      ],
    },
  );
  assert.equal(board.fbWidth, contract.screen.width);
  assert.equal(board.fbHeight, contract.screen.height);
  const title = software?.images.length ? mountContractSoftware(contract, board, software.images) : undefined;
  // As the shell does (shell.ts): a relative control's frame of travel is
  // handed out against the beam, MAME's frame_interpolate. Without it a board
  // that reads its trackball mid-frame -- Missile Command, from its scanline
  // IRQ -- saw one lump per frame here and gradual steps in the browser.
  input.frameFraction = () => board.frameFraction?.() ?? 1;
  options.onBoard?.({ board, boardConfig, config, input });
  // MAME's own hashes (#311): the contract's gate file, or the frames a
  // recording asks for. A diagnostic capture is not a contract run.
  const contractId = contract.scenarioId ? `${contract.game}:${contract.scenarioId}` : contract.game;
  const mameGate = diagnosticCapture ? undefined : readMameGate(root, contractId);
  const gateMeter = options.mameGate ? new GateMeter(options.mameGate, true)
    : mameGate ? new GateMeter(mameGate) : undefined;
  gateMeter?.attach(board, boardConfig as unknown as MappedBoard, workCounter?.uncounted);

  const audio = await createAudioProbe(config, outRoot);
  let framebuffer = new Uint32Array(board.fbWidth * board.fbHeight);
  const checkpoints: GameAcceptanceGolden['checkpoints'] = {};
  /** The most colours any checkpoint's picture showed, counted to three: under three it never drew. */
  let mostColours = 0;
  /** The work done by each checkpoint, cumulative from power-on (#314). */
  const work: ContractWork['checkpoints'] = {};
  const checkpointFrames = new Set(diagnosticCapture ? [] : contract.checkpoints);
  // --- save-state round trip (machine-state.ts) ------------------------------
  // The state is taken at the second-to-last checkpoint and the run carries
  // on to the end; afterwards the board is put back to that state, the same
  // key edges are replayed from the log, and every frame from there must
  // hash exactly as it did the first time. A field the walker misses shows
  // up here as a diverged trajectory rather than surviving as a desync.
  const roundTripFrame = diagnosticCapture || contract.checkpoints.length < 2 ||
    process.env.MAMEKIT_STATE_ROUNDTRIP === '0'
    ? undefined
    : contract.checkpoints.at(-2)!;
  // A candidate built before the runtime could save is still a candidate.
  const canSave = typeof (board as { save?: unknown }).save === 'function';
  /** Frames run so far; the key log and the per-step hashes are keyed by it. */
  let step = 0;
  const inputLog: InputLogEntry[] = [];
  // MAME's natural keyboard, as the shell builds it, for typed text and a
  // title's start command. What it presses and the PLAY a start ends with go
  // into the log, so the save-state replay presses exactly the same.
  const typing = config.bindings.some(binding => binding.chars?.length)
    ? new NaturalKeyboard({
        press: (binding, down, source) => {
          inputLog.push({ step, type: 'press', binding: config.bindings.indexOf(binding), down });
          input.press(binding, down, source);
        },
      }, config.bindings, config.naturalKeyboard?.alternates)
    : undefined;
  for (const text of [
    ...contract.actions.flatMap(action => 'text' in action ? [action.text] : []),
    ...(software?.boot ? [software.boot.command] : []),
  ]) {
    assert.ok(typing, `${contract.game}: the machine has no keys that type, so it cannot type ${JSON.stringify(text)}`);
    assert.deepEqual(typing.untypable(text), [], `${contract.game}: no key types these characters of ${JSON.stringify(text)}`);
  }
  const start = software?.boot && typing
    ? new TitleStart(software.boot, config.board.screen.refresh, typing, title?.tape && {
        playing: () => title.tape!.playing(),
        play: () => {
          inputLog.push({ step, type: 'play', transport: title.tape!.tag });
          title.tape!.play();
        },
      }, message => options.onTitleStart?.(step, message), () => !title?.quickloads.some(quickload => quickload.pending()))
    : undefined;
  const stepHashes = new Map<number, GameCheckpointGolden>();
  const stepSnapshots = new Map<number, string>();
  let debugNext: MachineState | undefined;
  /** Time the harness spends on its own round-trip bookkeeping, excluded from throughput. */
  let bookkeepingMs = 0;
  /**
   * Time rendering sound, also excluded: in the browser it runs on the
   * AudioWorklet's own thread, so the fps floor measures emulation alone and
   * the sound engine is reported as its own share of real time.
   */
  let audioMs = 0;
  let debugTrace: string[] = [];
  const traceLog: string[] = [];
  if (process.env.MAMEKIT_STATE_DEBUG === '1' && process.env.MAMEKIT_TRACE_CPU) {
    const cpu = (board as unknown as { cpus: Map<string, Record<string, unknown>> }).cpus.get(process.env.MAMEKIT_TRACE_CPU)!;
    const proto = Object.getPrototypeOf(cpu) as { step(): number };
    (cpu as { step?: () => number }).step = function (this: { get(name: string): number; stallCycles?: number } & Record<string, unknown>) {
      const before = `${this.get('PC').toString(16)} a=${this.get('A').toString(16)} sp=${this.get('SP').toString(16)} st=${this.stallCycles} ` +
        `nmi=${String(this.m_nmi_pending)}/${String(this.m_nmi_state)} irq=${String(this.m_irq_state)} P=${String(this.m_P)} ir=${String(this.m_IR)} ref=${String(this.m_ref)}`;
      const took = proto.step.call(this);
      traceLog.push(`${before} -> ${took}`);
      return took;
    };
    const bus = cpu.bus as { read(address: number): number };
    const read = bus.read;
    bus.read = (address: number) => {
      const value = read(address);
      if (address >= 0x1000) traceLog.push(`R ${address.toString(16)}=${value.toString(16)}`);
      return value;
    };
    const run = (proto as unknown as { run(target: number): number }).run;
    (cpu as { run?: (target: number) => number }).run = function (this: object, target: number) {
      const total = run.call(this, target);
      traceLog.push(`RUN ${target} -> ${total}`);
      return total;
    };
  }
  let roundTrip: { step: number; state: MachineState; input: unknown; writes: number } | undefined;
  const opaque = new Map<string, number>();
  const startedAt = performance.now();
  const runFrame = (): void => {
    const nextFrame = board.snapshot().frame + 1;
    for (const write of options.programWrites ?? []) {
      if (write.atFrame !== nextFrame) continue;
      const bus = (board as unknown as {
        cpuBuses?: Map<string, { write(address: number, data: number): void }>;
      }).cpuBuses?.get(write.cpu);
      assert.ok(bus, `${contract.game}: diagnostic CPU bus ${write.cpu} is missing`);
      bus.write(write.address, write.data);
    }
    typing?.tick(1 / config.board.screen.refresh);
    input.advance();
    traceLog.length = 0;
    // A screen a device reconfigured takes its new visible area here.
    if (framebuffer.length !== board.fbWidth * board.fbHeight) framebuffer = new Uint32Array(board.fbWidth * board.fbHeight);
    board.frame(framebuffer);
    step++;
    gateMeter?.frame(framebuffer, board.fbWidth, board.fbHeight);
    if (input.debug && !input.dump().split(' ').every(value => value.endsWith('=ff'))) {
      const devices = (board as unknown as {
        devices?: Map<string, { invoke(name: string): unknown }>;
      }).devices;
      console.log(
        `[input-readback] ${input.dump()} ` +
        `pia0.a=${Number(devices?.get('pia0')?.invoke('get_in_a_value')).toString(16)} ` +
        `pia0.b=${Number(devices?.get('pia0')?.invoke('get_in_b_value')).toString(16)}`,
      );
    }
    const snapshot = board.snapshot();
    options.inspectFrame?.({
      number: snapshot.frame,
      snapshot,
      framebuffer,
      state: (board as unknown as {
        state?: Record<string, unknown>;
      }).state ?? {},
      shares: (board as unknown as {
        shares?: Record<string, Uint8Array>;
      }).shares ?? {},
      cpus: (board as unknown as {
        cpus?: Map<string, { get(name: string): number }>;
      }).cpus ?? new Map(),
      buses: (board as unknown as {
        cpuBuses?: Map<string, { read(address: number): number }>;
      }).cpuBuses ?? new Map(),
      devices: (board as unknown as {
        devices?: Map<string, { get(name: string): number }>;
      }).devices ?? new Map(),
      writes: pendingWrites,
    });
    for (const [index, requirement] of (contract.audioRequirements ?? []).entries()) {
      if (snapshot.frame < requirement.fromFrame) continue;
      if (requirement.toFrame !== undefined && snapshot.frame > requirement.toFrame) continue;
      const count = pendingWrites.filter(write =>
        write.method === requirement.method &&
        (requirement.offset === undefined || write.offset === requirement.offset) &&
        write.data !== 0).length;
      requiredAudioCounts.set(
        index,
        (requiredAudioCounts.get(index) ?? 0) + count,
      );
      const values = requiredAudioValues.get(index) ?? new Set<number>();
      for (const write of pendingWrites) {
        if (
          write.method === requirement.method &&
          (requirement.offset === undefined || write.offset === requirement.offset)
        ) values.add(write.data);
      }
      requiredAudioValues.set(index, values);
    }
    const audioStarted = performance.now();
    audio.render(pendingWrites, diagnosticCapture || snapshot.frame >= 120, pendingMutes);
    audioMs += performance.now() - audioStarted;
    pendingWrites.length = 0;
    pendingMutes.length = 0;
    // First occurrence wins. A contract may soft-reset mid-replay (Qix's
    // operator flow stores a language in NVRAM, then resets), and reset puts
    // the board's frame counter back to zero — so every checkpoint below the
    // reset frame is passed a second time. Recording unconditionally
    // overwrote the boot values with post-reset ones, which the browser
    // replay in e2e/support/game.ts never does: it walks its checkpoint list
    // monotonically and records each frame once. That mismatch, not any
    // execution difference, is what made Qix look like it diverged (#79).
    if (checkpointFrames.has(snapshot.frame) &&
      checkpoints[String(snapshot.frame)] === undefined) {
      checkpoints[String(snapshot.frame)] = {
        video: hash(new Uint8Array(framebuffer.buffer)),
        state: stateHash(snapshot),
      };
      if (mostColours < 3) mostColours = Math.max(mostColours, coloursUpTo(framebuffer, 3));
      if (workCounter) {
        work[String(snapshot.frame)] = workCounter.workSnapshot(
          Object.fromEntries(snapshot.cpus.map(cpu => [cpu.tag, cpu.cycles ?? 0])));
      }
    }
    if (roundTrip) {
      const started = performance.now();
      stepHashes.set(step, {
        video: hash(new Uint8Array(framebuffer.buffer)),
        state: stateHash(snapshot),
      });
      if (process.env.MAMEKIT_STATE_DEBUG === '1' || process.env.MAMEKIT_STATE_DIFF === '1') {
        stepSnapshots.set(step, stableJson(snapshot));
        if (step === roundTrip.step + 1) { debugNext = board.save(); debugTrace = [...traceLog]; }
      }
      bookkeepingMs += performance.now() - started;
    } else if (snapshot.frame === roundTripFrame && canSave) {
      const started = performance.now();
      roundTrip = {
        step,
        state: (board as Board & { save(options?: { onOpaque?: (path: string, value: object) => void }): MachineState })
          .save({
            onOpaque: (path, value) => {
              const key = `${path.replace(/\.\d+(?=\.|$)/g, '.#')}: ${value.constructor.name}`;
              opaque.set(key, (opaque.get(key) ?? 0) + 1);
            },
          }),
        input: captureState(input),
        writes: allWrites.length,
      };
      bookkeepingMs += performance.now() - started;
    }
    // After the frame's hashes, as the shell steps it after the frame: a
    // PLAY pressed here is replayed before the next frame, where it acts.
    start?.advance();
  };
  const send = (type: 'keydown' | 'keyup', code: string): void => {
    inputLog.push({ step, type, code });
    key(eventTarget, type, code);
  };

  const captureActions = !diagnosticCapture || options.captureActions;
  for (const action of captureActions ? contract.actions : []) {
    while (board.snapshot().frame < action.atFrame) runFrame();
    if ('reset' in action) {
      inputLog.push({ step, type: 'reset' });
      board.reset();
      continue;
    }
    if ('codes' in action) {
      pulseMany(send, action.codes, runFrame, action.heldFrames, action.releasedFrames);
      continue;
    }
    if ('text' in action) {
      typing!.postCoded(action.text);
      continue;
    }
    if ('aim' in action) {
      const axes = config.bindings.filter(binding => binding.lightgun);
      if (!axes.length) throw new Error(`${contract.game}: an aim action needs a light gun`);
      for (const binding of axes) {
        const value = action.aim[binding.lightgun!.axis === 'x' ? 0 : 1];
        inputLog.push({ step, type: 'set', binding: config.bindings.indexOf(binding), value });
        input.set(binding, value);
      }
      continue;
    }
    if ('analog' in action || 'signal' in action) {
      throw new Error(`${contract.game}: unsupported input action`);
    }
    pulse(
      send,
      action.code,
      runFrame,
      action.heldFrames,
      action.releasedFrames,
    );
  }
  while (board.snapshot().frame < framesToRun) runFrame();
  if (gateMeter) gateMeter.active = false;
  const finalSnapshot = board.snapshot();
  // Throughput is the machine's own run: the save-state round trip below
  // replays part of it again, and the per-step hashing that feeds it is the
  // harness's bookkeeping, so neither counts against the floor.
  // MAME's gate reads and hashes RAM every frame: bookkeeping too.
  const elapsedSeconds = (performance.now() - startedAt - bookkeepingMs - audioMs - (gateMeter?.elapsedMs ?? 0)) / 1000;
  const emulatedFps = framesToRun / elapsedSeconds;
  const audioShare = audioMs / 1000 / (framesToRun / config.board.screen.refresh);
  if (roundTrip) {
    if (process.env.MAMEKIT_STATE_REPORT === '1') {
      const bytes = roundTrip.state.shares && Object.values(roundTrip.state.shares).reduce((t, b) => t + b.length, 0);
      console.log(`${contract.game}: save state at frame ${roundTripFrame}: ` +
        `${Object.keys(roundTrip.state.regions).length} dirty regions, ${bytes} share bytes`);
      for (const [key, count] of [...opaque].sort()) console.log(`  opaque ${key} x${count}`);
    }
    // The same board, rewound: its every container holds end-of-run values,
    // so anything the load leaves behind is a value that has moved on.
    await replayFromState(board, input, roundTrip.step, roundTrip.state, roundTrip.input, 'rewind');
    if (process.env.MAMEKIT_STATE_DEEP === '1') {
      // A second board that lived a different life for the same number of
      // frames (attract mode, no coins), then takes the saved state.
      const deepInput = new KeyboardInput(config.bindings, config.dipDefaults, config.ports);
      const deepBoard = generatedRuntime.createBoard(
        boardConfig,
        buildRegions(),
        deepInput,
        { soundWrite: (offset, data, frac, method) => { replayWrites?.push({ offset, data, frac, method }); } },
      );
      deepInput.frameFraction = () => deepBoard.frameFraction?.() ?? 1;
      if (software?.images.length) mountContractSoftware(contract, deepBoard, software.images);
      const scratch = new Uint32Array(deepBoard.fbWidth * deepBoard.fbHeight);
      for (let index = 0; index < roundTrip.step; index++) { deepInput.advance(); deepBoard.frame(scratch); }
      await replayFromState(deepBoard, deepInput, roundTrip.step, roundTrip.state, roundTrip.input, 'divergent');
    }
  }

  async function replayFromState(
    target: Board,
    targetInput: KeyboardInput,
    fromStep: number,
    state: MachineState,
    inputState: unknown,
    label: string,
  ): Promise<void> {
    if (!roundTrip) return;
    try {
      target.load(state);
    } catch (error) {
      assert.fail(`${contract.game}: save state ${label} load failed: ${(error as Error).message}`);
    }
    const inputDiagnostics = restoreState(targetInput, inputState);
    assert.deepEqual(inputDiagnostics, [], `${contract.game}: input state did not restore (${label})`);
    const replayTarget = new EventTarget();
    targetInput.attach(replayTarget);
    const replayFramebuffer = new Uint32Array(target.fbWidth * target.fbHeight);
    const writes: SoundWrite[] = [];
    replayWrites = writes;
    const mismatches: string[] = [];
    let replayStep = fromStep;
    let logIndex = inputLog.findIndex(entry => entry.step >= fromStep);
    if (logIndex < 0) logIndex = inputLog.length;
    try {
      while (replayStep < step) {
        for (; logIndex < inputLog.length && inputLog[logIndex]!.step === replayStep; logIndex++) {
          const entry = inputLog[logIndex]!;
          if (entry.type === 'reset') target.reset();
          else if (entry.type === 'press') targetInput.press(config.bindings[entry.binding]!, entry.down, 'natural-keyboard');
          else if (entry.type === 'play') target.media?.().find(media => media.tag === entry.transport)!.play();
          else if (entry.type === 'set') targetInput.set(config.bindings[entry.binding]!, entry.value);
          else key(replayTarget, entry.type, entry.code);
        }
        targetInput.advance();
        traceLog.length = 0;
        target.frame(replayFramebuffer);
        replayStep++;
        if (process.env.MAMEKIT_STATE_DIFF === '1' && debugNext && replayStep === fromStep + 1) {
          // Every container that differs one frame after the load, whether or
          // not the picture or the snapshot noticed (sound state, mostly).
          for (const line of [...diffStates(debugNext, target.save())].slice(0, 40)) console.log(`  differs after one frame: ${line}`);
        }
        const expected = stepHashes.get(replayStep);
        const actual = {
          video: hash(new Uint8Array(replayFramebuffer.buffer)),
          state: stateHash(target.snapshot()),
        };
        if (expected && (expected.video !== actual.video || expected.state !== actual.state)) {
          mismatches.push(`step ${replayStep} (frame ${target.snapshot().frame}): ` +
            `video ${expected.video}/${actual.video} state ${expected.state}/${actual.state}`);
          if (process.env.MAMEKIT_STATE_DEBUG === '1') {
            console.log(`original: ${stepSnapshots.get(replayStep)}`);
            console.log(`replayed: ${stableJson(target.snapshot())}`);
            if (debugNext && replayStep === fromStep + 1) {
              for (const line of [...diffStates(debugNext, target.save())].slice(0, 40)) console.log(`  differs: ${line}`);
              const index = debugTrace.findIndex((line, at) => line !== traceLog[at]);
              console.log(`  trace lengths ${debugTrace.length} vs ${traceLog.length}, first difference at ${index}`);
              for (let at = Math.max(0, index - 4); at < index + 4 && index >= 0; at++) console.log(`    ${at}: ${debugTrace[at]} | ${traceLog[at]}`);
            }
          }
          if (mismatches.length >= 3) break;
        }
      }
    } finally {
      replayWrites = undefined;
    }
    assert.deepEqual(
      mismatches,
      [],
      `${contract.game}: trajectory diverged after a save-state ${label} load at step ${fromStep}`,
    );
    const original = allWrites.slice(roundTrip.writes);
    const trace = (list: SoundWrite[]) => hash(new TextEncoder().encode(
      list.map(write => `${write.offset}:${write.data}:${write.method ?? ''}:${write.frac ?? ''}`).join('\n')));
    if (process.env.MAMEKIT_STATE_DEBUG === '1') {
      const at = original.findIndex((write, index) => JSON.stringify(write) !== JSON.stringify(writes[index]));
      if (at >= 0) console.log(`first differing sound write ${at} of ${original.length}: ` +
        `${JSON.stringify(original.slice(at, at + 3))} / ${JSON.stringify(writes.slice(at, at + 3))}`);
    }
    assert.equal(
      `${writes.length}/${trace(writes)}`,
      `${original.length}/${trace(original)}`,
      `${contract.game}: sound writes diverged after a save-state ${label} load`,
    );
  }
  if (process.env.MAMEKIT_CAPTURE_FRAME) {
    writeFramePpm(
      process.env.MAMEKIT_CAPTURE_FRAME,
      framebuffer,
      board.fbWidth,
      board.fbHeight,
    );
  }

  const result: GameAcceptanceGolden = {
    regions: Object.fromEntries(
      Object.entries(regions)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([name, bytes]) => [name, hash(bytes)]),
    ),
    checkpoints,
    audio: audio.finish(allWrites, options.captureAudio),
  };
  if (diagnosticCapture) {
    if (options.captureAudioWrites) {
      writeFileSync(options.captureAudioWrites, `${JSON.stringify(allWrites, null, 2)}\n`);
    }
    console.log(
      `${contract.game}: wrote ${options.captureAudio} ` +
      `(${framesToRun} frames, ${emulatedFps.toFixed(1)} emulated fps)`,
    );
    return result;
  }
  assert.equal(Object.keys(checkpoints).length, contract.checkpoints.length);
  const debugBoard = board as unknown as {
    shares?: Record<string, Uint8Array>;
    state?: Record<string, unknown>;
    cpus?: Map<string, { get(name: string): number }>;
    devices?: Map<string, { get(name: string): number }>;
  };
  const debugTilemap = debugBoard.state?.m_tilemap as {
    tiles?: unknown[];
  } | undefined;
  const debugPalette = debugBoard.state?.m_palette as {
    colors?: Uint32Array;
  } | undefined;
  const debugVideoRam = debugBoard.state?.m_videoram as
    | Uint8Array
    | { pixels?: Uint32Array }
    | undefined;
  const debugVideoBytes = ArrayBuffer.isView(debugVideoRam)
    ? debugVideoRam as Uint8Array
    : debugVideoRam?.pixels;
  const sharedActivity = Object.fromEntries(
    Object.entries(debugBoard.shares ?? {}).map(([name, bytes]) => [
      name,
      {
        nonzero: bytes.reduce((count, value) => count + Number(value !== 0), 0),
        hash: hash(bytes),
        first: [...bytes.slice(0, 16)],
        last: [...bytes.slice(-16)],
      },
    ]),
  );
  const finalCpuRegisters = Object.fromEntries(
    [...(debugBoard.cpus ?? [])].map(([tag, cpu]) => [
      tag,
      Object.fromEntries(
        ['A', 'B', 'C', 'D', 'E', 'H', 'L', 'HL', 'IX', 'IY', 'PC', 'SP',
          'm_pc', 'm_x', 'm_y', 'm_u', 'm_s', 'm_d', 'm_dp', 'm_cc',
          'm_firq_line', 'm_irq_line', 'm_nmi_state', 'm_service_attention']
          .concat(['m_irq_state.0', 'm_wai_state'])
          .map(name => [name, cpu.get(name)]),
      ),
    ]),
  );
  const numericDriverState = Object.fromEntries(
    Object.entries(debugBoard.state ?? {})
      .filter((entry): entry is [string, number] => typeof entry[1] === 'number')
      .sort(([left], [right]) => left.localeCompare(right)),
  );
  const generatedDeviceState = Object.fromEntries(
    [...(debugBoard.devices ?? [])].map(([tag, device]) => [
      tag,
      Object.fromEntries(
        ['m_a_input_overrides_output_mask', 'm_ddr_a', 'm_ctl_a', 'm_out_a',
          'm_ddr_b', 'm_ctl_b', 'm_out_b', 'm_in_ca1', 'm_out_ca2',
          'm_irq_a1', 'm_irq_a_state', 'm_state', 'm_latched_value',
          'm_latch_written']
          .map(name => [name, device.get(name)]),
      ),
    ]),
  );
  assert.ok(
    new Set(Object.values(checkpoints).map(value => value.video)).size >= 3,
    `${contract.game}: video did not progress ` +
      `(${JSON.stringify({
        checkpoints,
        snapshot: finalSnapshot,
        cpuRegisters: finalCpuRegisters,
        generatedDeviceState,
        driverState: numericDriverState,
        sharedActivity,
        tilemap: {
          tiles: debugTilemap?.tiles?.length ?? 0,
          first: debugTilemap?.tiles?.find(Boolean),
        },
        palette: debugPalette?.colors
          ? {
              colors: debugPalette.colors.length,
              unique: new Set(debugPalette.colors).size,
              nonblack: debugPalette.colors.reduce(
                (count, color) => count + Number(color !== 0xff000000),
                0,
              ),
            }
          : undefined,
        videoRam: debugVideoBytes
          ? {
              bytes: debugVideoBytes.length,
              nonzero: [...debugVideoBytes].reduce(
                (count, value) => count + Number(value !== 0),
                0,
              ),
              hash: hash(new Uint8Array(
                debugVideoBytes.buffer,
                debugVideoBytes.byteOffset,
                debugVideoBytes.byteLength,
              )),
            }
          : undefined,
      })})`,
  );
  // A board MAME's own code leaves silent (`soundKind: 'none'`, Mario's
  // uncompiled netlist) makes no sound to prove; every other board must.
  const silentBoard = config.sound.kind === 'none';
  assert.ok(
    silentBoard ||
    result.audio.writes > 0,
    `${contract.game}: generated sound has no writes ` +
      `(${JSON.stringify({
        audio: result.audio,
        sharedActivity,
        cpuRegisters: finalCpuRegisters,
        generatedDeviceState,
        snapshot: finalSnapshot,
      })})`,
  );
  assert.ok(
    silentBoard ||
    audio.audibleRms() > 0.001,
    `${contract.game}: generated sound is silent ` +
      `(${JSON.stringify({
        audio: result.audio,
        audibleRms: audio.audibleRms(),
        methods: Object.fromEntries(
          [...new Set(allWrites.map(write => write.method ?? 'register'))].map(method => [
            method,
            allWrites.filter(write => (write.method ?? 'register') === method).length,
          ]),
        ),
        nonzeroMethods: Object.fromEntries(
          [...new Set(allWrites.map(write => write.method ?? 'register'))].map(method => [
            method,
            allWrites.filter(write => (write.method ?? 'register') === method && write.data !== 0).length,
          ]),
        ),
        nanMethods: Object.fromEntries(
          [...new Set(allWrites.map(write => write.method ?? 'register'))].map(method => [
            method,
            allWrites.filter(write => (write.method ?? 'register') === method && Number.isNaN(Number(write.data))).length,
          ]),
        ),
        writes: allWrites.slice(0, 32),
        observedStreams,
        sharedActivity,
        cpuRegisters: finalCpuRegisters,
        cpuInterrupts: Object.fromEntries(
          [...(debugBoard.cpus ?? [])].map(([tag, cpu]) => [
            tag,
            {
              iff1: cpu.get('m_iff1'),
              irq: cpu.get('m_irq_state'),
              hold: cpu.get('m_irq_hold'),
              nmi: cpu.get('m_nmi_pending'),
            },
          ]),
        ),
        snapshot: finalSnapshot,
      })})`,
  );
  if (contract.minimumAudioRms !== undefined) {
    assert.ok(
      result.audio.rms >= contract.minimumAudioRms,
      `${contract.game}: audio RMS ${result.audio.rms} is below the ` +
        `${contract.minimumAudioRms} contract floor`,
    );
  }
  for (const requirement of contract.shareRequirements ?? []) {
    const activity = sharedActivity[requirement.share];
    assert.ok(activity, `${contract.game}: required share "${requirement.share}" is missing`);
    assert.ok(
      activity.nonzero >= requirement.minimumNonzeroBytes,
      `${contract.game}: share "${requirement.share}" has ${activity.nonzero} nonzero bytes ` +
        `(minimum ${requirement.minimumNonzeroBytes})`,
    );
    if (requirement.maximumNonzeroBytes !== undefined) {
      assert.ok(
        activity.nonzero <= requirement.maximumNonzeroBytes,
        `${contract.game}: share "${requirement.share}" has ${activity.nonzero} nonzero bytes ` +
          `(maximum ${requirement.maximumNonzeroBytes})`,
      );
    }
  }
  for (const [index, requirement] of (contract.audioRequirements ?? []).entries()) {
    const actual = requiredAudioCounts.get(index) ?? 0;
    const window = requirement.toFrame === undefined
      ? `after frame ${requirement.fromFrame}`
      : `from frame ${requirement.fromFrame} through ${requirement.toFrame}`;
    const source = requirement.offset === undefined
      ? requirement.method
      : `${requirement.method} offset ${requirement.offset}`;
    assert.ok(
      actual >= requirement.minimumNonzeroWrites,
      `${contract.game}: ${source} audio emitted ${actual} nonzero writes ` +
        `${window} (minimum ${requirement.minimumNonzeroWrites})`,
    );
    if (requirement.maximumNonzeroWrites !== undefined) {
      assert.ok(
        actual <= requirement.maximumNonzeroWrites,
        `${contract.game}: ${source} audio emitted ${actual} nonzero writes ` +
          `${window} (maximum ${requirement.maximumNonzeroWrites})`,
      );
    }
    if (requirement.minimumDistinctValues !== undefined) {
      const distinct = requiredAudioValues.get(index)?.size ?? 0;
      assert.ok(
        distinct >= requirement.minimumDistinctValues,
        `${contract.game}: ${source} audio emitted ${distinct} distinct values ` +
          `${window} (minimum ${requirement.minimumDistinctValues})`,
      );
    }
  }
  console.log(
    `${contract.game}: ${emulatedFps.toFixed(1)} emulated fps ` +
      `(minimum ${contract.minimumFps}); sound ${(audioShare * 100).toFixed(0)}% of real time`,
  );
  const handlerCounts = (globalThis as {
    __mamekitHandlerCounts?: Map<string, number>;
  }).__mamekitHandlerCounts;
  if (handlerCounts) {
    console.log([...handlerCounts]
      .sort((left, right) => right[1] - left[1])
      .slice(0, 30)
      .map(([name, count]) => `${count.toLocaleString()} ${name}`)
      .join('\n'));
  }

  const measuredWork: ContractWork | undefined = workCounter ? { contract: contractId, checkpoints: work } : undefined;
  // Behaviour first, then the work it took. Wall-clock fps comes last and
  // never fails: it depends on the runner, and the work count is the gate.
  const checksOnly = options.checksOnly ?? process.env.MAMEKIT_CHECKS_ONLY === '1';
  if (options.recording || process.env.MAMEKIT_UPDATE_GOLDENS === '1') {
    if (!options.recording) {
      console.log(`${contract.game}:\n${JSON.stringify(result, null, 2)}`);
    }
  } else if (checksOnly) {
    // What an in-progress machine can't record its way past: a blank screen
    // (the Spectrum's went unnoticed while candidates never ran) and MAME.
    assert.ok(mostColours >= 3 || !contract.checkpoints.length,
      `${contractId}: no checkpoint picture shows more than ${mostColours} colour(s): the screen never drew`);
    if (mameGate && gateMeter) {
      const failure = gateFailure(contractId, mameGate, gateMeter.measured);
      if (failure) assert.fail(failure);
    }
  } else {
    assert.ok(contract.golden, `${contract.game}: no acceptance golden is recorded`);
    assert.deepEqual(result, contract.golden, `${contract.game}: generated behavior changed`);
    if (measuredWork) checkWork(contractId, root, measuredWork);
    // Then MAME: a frame that matched MAME still does.
    if (mameGate && gateMeter) {
      const failure = gateFailure(contractId, mameGate, gateMeter.measured);
      if (failure) assert.fail(failure);
    }
  }
  options.throughput?.({ emulatedFps, minimumFps: contract.minimumFps });
  // Below its threshold a contract warns: please check fps. The matrix
  // gathers these into a CI annotation and the job summary.
  if (emulatedFps < contract.minimumFps) {
    console.warn(`${FPS_WARNING} ${contractId}: ${emulatedFps.toFixed(1)} fps, threshold ${contract.minimumFps}`);
  }
  return {
    ...result,
    ...(measuredWork ? { work: measuredWork } : {}),
    ...(gateMeter ? { mame: gateMeter.measured } : {}),
  };
}

/**
 * The deterministic speed gate (#314): fail when the work done to reach a
 * checkpoint rose past its tolerance, naming what grew. A fall is reported,
 * as a speed-up worth re-recording.
 */
function checkWork(key: string, root: string, measured: ContractWork): void {
  const recorded = readContractWork(root, key);
  assert.ok(recorded,
    `${key}: no work counts are recorded (src/games/work/). Record them with node src/games/record-goldens.ts ${key}`);
  const failure = workFailure(key, recorded, measured);
  if (failure) assert.fail(failure);
  for (const fall of compareWork(recorded, measured).falls) {
    console.log(`${WORK_FELL} ${key}: ${describeChange(fall)}. Worth re-recording.`);
  }
}

/**
 * The scenario's cartridge, mounted the way the console room mounts one: read
 * by the console's own cartridge reader, identified against its generated
 * software list, then placed into the regions its PCB loads.
 */
async function mountContractCartridge(
  contract: GameTestContract,
  config: ShellConfig,
  root: string,
  gameDir: string,
  devices: SlotDeviceRegistry,
): Promise<NonNullable<ReturnType<typeof mountCart>>> {
  const path = join(romsDir(root), cartridgeShelfDir(contract.category, contract.game, config.cart?.list), `${contract.cartridge}.zip`);
  assert.ok(existsSync(path), `${contract.game}: acceptance cartridge is missing: ${path}`);
  const catalog = JSON.parse(readFileSync(
    join(gameDir, config.cart?.catalogUrl ?? 'softlist.json'),
    'utf8',
  )) as SoftCatalog;
  const support = cartSupport(config, devices);
  const image = cartImageFromZip(await readZip(new Uint8Array(readFileSync(path))), catalog, support, contract.cartridge);
  assert.ok(image, `${contract.game}: ${contract.cartridge}.zip holds no cartridge this console reads`);
  const resolved = resolveCartImage(image, catalog, support, contract.cartridge);
  assert.ok(resolved, `${contract.game}: ${contract.cartridge}.zip is not a cartridge this console reads`);
  // Every chip MAME lists must match, as for an arcade set: a different dump
  // of the same title is a different machine to record goldens against.
  assert.equal(resolved.meta?.name, contract.cartridge,
    `${contract.game}: ${contract.cartridge}.zip identifies as ${resolved.meta?.name ?? 'nothing in the software list'}`);
  assert.ok(!resolved.approx, `${contract.game}: ${contract.cartridge}.zip only partly matches its software-list entry`);
  assert.ok(resolved.playable, `${contract.game}: ${contract.cartridge}: ${resolved.reason ?? 'not playable'}`);
  const mounted = mountCart(config, resolved);
  assert.ok(mounted, `${contract.game}: ${contract.cartridge} has nowhere to mount`);
  return mounted;
}

/**
 * The scenario's computer title, read the way the software room reads one:
 * identified against its shelf's generated catalogue with every image
 * matched, as a cartridge is, and its images in the order the list names
 * them. Its shelf says how it starts and which media slots it leaves empty.
 */
async function loadContractSoftware(
  contract: GameTestContract,
  config: ShellConfig,
  root: string,
  gameDir: string,
): Promise<{
  images: MountedImage[];
  /** a cartridge, held by its slot from power-on (BoardConfig.images) */
  powerOn?: NonNullable<ShellConfig['board']['images']>;
  /** the card a card's list needs in its slot (BoardConfig.slotCards) */
  slotCards?: Record<string, string>;
  boot?: SoftwareShelf['boot'];
  emptySlots: string[];
}> {
  const { list, name } = contract.software!;
  const shelf = config.software?.shelves.find(candidate => candidate.list === list);
  assert.ok(shelf, `${contract.game}: the machine has no ${list} shelf`);
  assert.ok(shelf.mountable, `${contract.game}: ${list} media do not mount yet`);
  const path = join(romsDir(root), config.software!.dumpsKey, list, `${name}.zip`);
  assert.ok(existsSync(path), `${contract.game}: acceptance title is missing: ${path}`);
  const catalog = JSON.parse(readFileSync(join(gameDir, shelf.catalogUrl), 'utf8')) as SoftwareCatalog;
  const members = await readZip(new Uint8Array(readFileSync(path)));
  const identified = identifySet(members, [catalog], name);
  assert.equal(identified?.entry.name, name,
    `${contract.game}: ${name}.zip identifies as ${identified?.entry.name ?? `nothing in ${list}`}`);
  assert.equal(identified.matched, identified.entry.prg.roms.length,
    `${contract.game}: ${name}.zip only partly matches its software-list entry`);
  const emptySlots = emptyMediaSlots(config.software, list);
  if (shelf.imageDevice) {
    // A cartridge's chips go into its slot by area, as the room's Play puts them.
    const part = softwarePart(members, identified.entry);
    assert.ok(part, `${contract.game}: ${name}.zip is missing a chip its ${list} entry names`);
    return {
      images: [], powerOn: { [shelf.imageDevice]: { name: `${name}.zip`, software: part } },
      ...(shelf.card ? { slotCards: { [shelf.imageDevice]: shelf.card } } : {}),
      ...(shelf.boot ? { boot: shelf.boot } : {}), emptySlots,
    };
  }
  const images = mountableImages(members, shelf.extensions, identified.entry);
  assert.ok(images.length, `${contract.game}: ${name}.zip holds no image a ${list} transport reads`);
  return { images, ...(shelf.boot ? { boot: shelf.boot } : {}), emptySlots };
}

/** Each transport's first claimed image, inserted before the first frame as the shell's bays insert it. */
function mountContractSoftware(
  contract: GameTestContract,
  board: Board,
  images: readonly MountedImage[],
): { tape?: CassetteMedia; quickloads: QuickloadMedia[] } {
  const tapes = board.media?.() ?? [];
  const quickloads = board.quickloads?.() ?? [];
  const transports: (CassetteMedia | DiskMedia | QuickloadMedia)[] = [...tapes, ...board.disks?.() ?? [], ...quickloads];
  const claimed = claimImages(transports, images);
  claimed.forEach((mine, index) => {
    const image = mine[0];
    if (image) transports[index]!.mount(image.name.split('.').pop()!.toLowerCase(), image.bytes, image.name, image.features);
  });
  assert.ok(claimed.some(mine => mine.length), `${contract.game}: no transport reads ${images.map(image => image.name).join(', ')}`);
  const tape = tapes.find((_, index) => claimed[index]!.length);
  return { ...(tape ? { tape } : {}), quickloads };
}

export function verifyInputBindings(
  contract: GameTestContract,
  config: ShellConfig,
  input: KeyboardInput,
  target: EventTarget,
): void {
  for (const code of new Set(contract.actions.flatMap(action =>
    'code' in action ? [action.code] : 'codes' in action ? action.codes : []))) {
    const binding = config.bindings.find(candidate => candidate.keys.includes(code));
    assert.ok(binding, `${contract.game}: ${code} has no generated input binding`);
    input.latch();
    const released = input.read(binding.port);
    key(target, 'keydown', code);
    // A machine only ever sees input at a frame boundary, so settle the
    // queue before reading the port back: this probe runs no frames.
    input.latch();
    const pressed = input.read(binding.port);
    const expected = binding.relativeDelta !== undefined
      ? (released & ~binding.mask) |
        (((released & binding.mask) + binding.relativeDelta) & binding.mask)
      : binding.activeValue !== undefined
        ? (released & ~binding.mask) | (binding.activeValue & binding.mask)
        : binding.activeLow
          ? released & ~binding.mask
          : released | binding.mask;
    assert.equal(pressed, expected, `${contract.game}: ${code} did not reach ${binding.port}`);
    key(target, 'keyup', code);
    input.latch();
    // A PORT_IMPULSE(n) press shows for n frames whatever the key does:
    // settle the frames it still has to run before reading the release.
    for (let frame = 1; frame < (binding.impulse ?? 0); frame++) input.latch();
    if (binding.toggle) {
      assert.equal(input.read(binding.port), expected);
      key(target, 'keydown', code);
      key(target, 'keyup', code);
      input.latch();
    }
    if (binding.relativeDelta !== undefined || binding.centerDelta === 0) {
      // A dial is a persistent hardware counter, not a switch that springs
      // back on keyup, and a paddle with no centre delta (the Vaus) stays
      // where it was put. Restore the preflight probe before the replay.
      input.setDip(binding.port, binding.mask, released);
    }
    assert.equal(input.read(binding.port), released);
  }
}

async function createAudioProbe(
  config: ShellConfig,
  outRoot: string,
): Promise<AudioProbe> {
  installWorkletGlobals();
  // A silent board renders nothing: its result is the empty mix.
  if (config.sound.kind === 'none') {
    return {
      render() {},
      finish: writes => audioResult(writes, []).result,
      audibleRms: () => 0,
    };
  }
  const factory = AUDIO_PROBES[config.sound.kind];
  assert.ok(
    factory,
    `${config.game}: sound kind "${config.sound.kind}" has no acceptance probe — ` +
    'a capability package must supply one so its audio contract is actually checked',
  );
  const renderer = await factory({
    sound: config.sound,
    refresh: config.board.screen.refresh,
    outRoot,
    outputRate: PROBE_OUTPUT_RATE,
  });
  const chunks: Float32Array[] = [];
  // A stereo board's left and right, as the worklet plays them.
  const stereoChunks: [Float32Array, Float32Array][] = [];
  let audible = 0;
  let muted = false;
  return {
    render(writes, capture, mutes = []) {
      const samples = renderer.render(writes);
      const sides = renderer.sides?.();
      // MAME's system mute zeroes the speaker output from where it was set
      // (sound.cpp); the browser applies it as its output gain.
      let from = 0;
      const segment = (to: number) => {
        if (muted) {
          samples.fill(0, from, Math.max(from, to));
          for (const side of sides ?? []) side.fill(0, from, Math.max(from, to));
        }
        from = Math.max(from, to);
      };
      for (const change of mutes) {
        segment(Math.round(Math.min(1, Math.max(0, change.frac)) * samples.length));
        muted = change.muted;
      }
      segment(samples.length);
      if (capture) chunks.push(samples);
      if (capture && sides) stereoChunks.push(sides);
    },
    finish(writes, wavPath) {
      const { result, pcm } = audioResult(writes, chunks);
      const output = applyBrowserOutputStage(pcm, config.sound, PROBE_OUTPUT_RATE);
      let squares = 0;
      for (const sample of output) squares += sample * sample;
      audible = Math.sqrt(squares / Math.max(1, output.length));
      if (wavPath) writePcm16Wav(wavPath, output, PROBE_OUTPUT_RATE);
      // Beside it, a stereo board's two channels: `<capture>.stereo.wav`.
      if (wavPath && stereoChunks.length === chunks.length && stereoChunks.length) {
        const side = (index: 0 | 1) => applyBrowserOutputStage(audioResult([], stereoChunks.map(pair => pair[index])).pcm, config.sound, PROBE_OUTPUT_RATE);
        writePcm16Wav(stereoCapturePath(wavPath), side(0), PROBE_OUTPUT_RATE, side(1));
      }
      return result;
    },
    audibleRms: () => audible,
  };
}

/**
 * Diagnostic WAVs represent what reaches the browser destination, including
 * the output filter that lives after the AudioWorklet.
 */
function applyBrowserOutputStage(
  input: Float32Array,
  sound: ShellConfig['sound'],
  sampleRate: number,
): Float32Array {
  return applySpeakerFilter(input, sound.speakerFilter, sampleRate);
}

function audioResult(
  writes: SoundWrite[],
  chunks: Float32Array[],
): { result: GameAcceptanceGolden['audio']; pcm: Float32Array } {
  const sampleCount = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const pcm = new Float32Array(sampleCount);
  let offset = 0;
  let squares = 0;
  for (const chunk of chunks) {
    pcm.set(chunk, offset);
    offset += chunk.length;
    for (const sample of chunk) squares += sample * sample;
  }
  return {
    pcm,
    result: {
      writes: writes.length,
      nonzeroWrites: writes.filter(write => write.offset >= 0 && write.data !== 0).length,
      writeHash: jsonArrayHash(writes),
      pcmHash: hash(new Uint8Array(pcm.buffer)),
      rms: Math.round(Math.sqrt(squares / Math.max(1, sampleCount)) * 1_000_000) / 1_000_000,
    },
  };
}

/** The rate an observed stream reaches the speaker at (the mix's own). */
const STREAM_WAV_RATE = 48000;

/** Where a capture's stereo twin is written: `ours.pcm` -> `ours.pcm.stereo.wav`. */
export function stereoCapturePath(capture: string): string {
  return `${capture}.stereo.wav`;
}

/** A PCM16 WAV of one channel, or of two when `right` is given (interleaved). */
function writePcm16Wav(path: string, pcm: Float32Array, sampleRate: number, right?: Float32Array): void {
  const channels = right ? 2 : 1;
  const frames = right ? Math.min(pcm.length, right.length) : pcm.length;
  const size = frames * 2 * channels;
  const bytes = Buffer.alloc(44 + size);
  bytes.write('RIFF', 0);
  bytes.writeUInt32LE(36 + size, 4);
  bytes.write('WAVEfmt ', 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(channels, 22);
  bytes.writeUInt32LE(sampleRate, 24);
  bytes.writeUInt32LE(sampleRate * 2 * channels, 28);
  bytes.writeUInt16LE(2 * channels, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36);
  bytes.writeUInt32LE(size, 40);
  const pcm16 = (value: number) => Math.round(Math.max(-1, Math.min(1, value)) * 32767);
  for (let index = 0; index < frames; index++) {
    bytes.writeInt16LE(pcm16(pcm[index]!), 44 + index * 2 * channels);
    if (right) bytes.writeInt16LE(pcm16(right[index]!), 44 + index * 4 + 2);
  }
  writeFileSync(path, bytes);
}

/** Every path where two captured machines differ (MAMEKIT_STATE_DEBUG=1). */
function* diffStates(a: unknown, b: unknown, path = ''): Generator<string> {
  if (a === b) return;
  if (typeof a === 'number' && typeof b === 'number' && Number.isNaN(a) && Number.isNaN(b)) return;
  if (ArrayBuffer.isView(a) && ArrayBuffer.isView(b)) {
    const x = a as unknown as ArrayLike<number>;
    const y = b as unknown as ArrayLike<number>;
    if (x.length !== y.length) { yield `${path}: length ${x.length} vs ${y.length}`; return; }
    let count = 0;
    let first = -1;
    for (let index = 0; index < x.length; index++) if (x[index] !== y[index]) { count++; if (first < 0) first = index; }
    if (count) yield `${path}: ${count} elements differ (first at ${first}: ${x[first]} vs ${y[first]})`;
    return;
  }
  if (a instanceof Map && b instanceof Map) {
    for (const key of new Set([...a.keys(), ...b.keys()])) yield* diffStates(a.get(key), b.get(key), `${path}[${String(key)}]`);
    return;
  }
  if (a instanceof Set && b instanceof Set) { if ([...a].join() !== [...b].join()) yield `${path}: set differs`; return; }
  if (typeof a === 'object' && a && typeof b === 'object' && b) {
    const left = a as Record<string, unknown>;
    const right = b as Record<string, unknown>;
    for (const key of new Set([...Object.keys(left), ...Object.keys(right)])) {
      yield* diffStates(left[key], right[key], path ? `${path}.${key}` : key);
    }
    return;
  }
  yield `${path}: ${String(a)} vs ${String(b)}`;
}

function stateHash(snapshot: BoardSnapshot): string {
  return hash(new TextEncoder().encode(stableJson({
    cpus: snapshot.cpus,
    credits: snapshot.credits ?? null,
    generatedDevices: snapshot.generatedDevices ?? null,
  })));
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.entries(value)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => `${JSON.stringify(key)}:${stableJson(item)}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
}

type KeySender = (type: 'keydown' | 'keyup', code: string) => void;

function pulse(
  send: KeySender,
  code: string,
  frame: () => void,
  heldFrames: number,
  releasedFrames: number,
): void {
  send('keydown', code);
  for (let index = 0; index < heldFrames; index++) frame();
  send('keyup', code);
  for (let index = 0; index < releasedFrames; index++) frame();
}

function pulseMany(
  send: KeySender,
  codes: string[],
  frame: () => void,
  heldFrames: number,
  releasedFrames: number,
): void {
  for (const code of codes) send('keydown', code);
  for (let index = 0; index < heldFrames; index++) frame();
  for (const code of [...codes].reverse()) send('keyup', code);
  for (let index = 0; index < releasedFrames; index++) frame();
}

function key(target: EventTarget, type: 'keydown' | 'keyup', code: string): void {
  const event = new Event(type, { cancelable: true });
  Object.defineProperties(event, {
    code: { value: code },
    repeat: { value: false },
  });
  target.dispatchEvent(event);
}

function installWorkletGlobals(): void {
  const globals = globalThis as Record<string, unknown>;
  globals.AudioWorkletProcessor ??= class {};
  globals.sampleRate ??= 48_000;
  globals.registerProcessor ??= () => {};
}

/** Distinct colours in a picture, counting no further than `limit`. */
export function coloursUpTo(pixels: Uint32Array, limit: number): number {
  const seen = new Set<number>();
  for (let index = 0; index < pixels.length && seen.size < limit; index++) seen.add(pixels[index]!);
  return seen.size;
}

function hash(bytes: Uint8Array): string {
  return crc32(bytes).toString(16).padStart(8, '0');
}

/**
 * `hash` of `JSON.stringify(items)`, without building the string: a stream
 * board writes one sample per 48 kHz tick, and a tape title's 12,000 frames
 * of them is past the longest string V8 will make. The CRC runs on over the
 * same bytes in pieces, so the value is the one the whole string gives.
 */
function jsonArrayHash(items: readonly unknown[]): string {
  const encoder = new TextEncoder();
  let value = crc32(encoder.encode('['));
  for (let start = 0; start < items.length; start += 4096) {
    const text = items.slice(start, start + 4096).map(item => JSON.stringify(item) ?? 'null').join(',');
    value = crc32(encoder.encode(start ? `,${text}` : text), value);
  }
  return crc32(encoder.encode(']'), value).toString(16).padStart(8, '0');
}

function moduleUrl(path: string): string {
  return pathToFileURL(path).href;
}

function writeFramePpm(
  path: string,
  frame: Uint32Array,
  width: number,
  height: number,
): void {
  const header = Buffer.from(`P6\n${width} ${height}\n255\n`, 'ascii');
  const rgb = Buffer.allocUnsafe(width * height * 3);
  for (let index = 0; index < frame.length; index++) {
    const pixel = frame[index]!;
    rgb[index * 3] = pixel & 0xff;
    rgb[index * 3 + 1] = (pixel >>> 8) & 0xff;
    rgb[index * 3 + 2] = (pixel >>> 16) & 0xff;
  }
  writeFileSync(path, Buffer.concat([header, rgb]));
}
