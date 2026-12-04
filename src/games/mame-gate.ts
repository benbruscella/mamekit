/**
 * MAME's own hashes as a gate (#311): for each frame of a contract that
 * matched MAME exactly, the hash of MAME's picture and of MAME's RAM, kept
 * beside the goldens in `src/games/mame/<contract>.json`. The acceptance
 * harness hashes its own run the same way at the same frames, so CI catches a
 * move away from MAME without running MAME.
 *
 * A golden says what the machine did when it was recorded; this says what
 * MAME does. R-Type shipped with no sprites because its golden was recorded
 * with none, and nothing set a golden against MAME (#246).
 *
 * Both sides are hashed in one form, MAME's:
 *   - a picture is RGB at MAME's size, ours turned by the driver's ROT flag
 *     and widened by MAME's scale (GALAXIAN_XSCALE), as `mamekit against`
 *     compares them;
 *   - RAM is the comparison's RAM plan, each processor's ranges then each
 *     member read by name, read at the instant the frame is presented, with
 *     the bytes MAME can't read back (a write-only share, a member MAME keeps
 *     no save item for) zeroed. It is one running hash over every frame from
 *     the first, checked at each picture frame, so a difference on any frame
 *     fails and the failure names the window it fell in.
 * The file carries the transform and the plan, so the harness needs neither
 * MAME nor `tools/`.
 *
 * `mamekit gate` writes the files from MAME's captures, and only a frame the
 * harness's own run hashes the same: a corrupted run (#190) can lose frames,
 * never store a wrong one. A re-record that moves away from MAME is refused
 * unless the departure is given a reason (record-goldens --away-from-mame).
 */

import { createHash, type Hash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** A byte array both sides hold under one name (tools/compare/plan.ts RamItem). */
export interface GateRamItem {
  device: string;
  name: string;
  share?: true;
  bytes: number;
  parts?: number;
}

export interface GateRamPlan {
  /** Each processor (or bank device) and its RAM ranges, inclusive, in the order read. */
  cpus: { tag: string; ranges: [number, number][] }[];
  /** Members read by name after the ranges. */
  items?: GateRamItem[];
  /** Byte positions of a frame's dump left out on both sides: [from, to), in order. */
  skip?: [number, number][];
}

export interface GateFrame {
  /** MAME's picture at this frame of ours. */
  picture?: string;
  /** MAME's RAM, chained over every frame from the first to this one. */
  ram?: string;
}

export interface Departure {
  /** The frames given up. */
  frames: number[];
  measures: ('picture' | 'ram')[];
  reason: string;
  /** The date it was accepted (YYYY-MM-DD). */
  on: string;
}

/** `src/games/mame/<contract>.json` */
export interface MameGate {
  contract: string;
  /** The MAME release the hashes are of. */
  mame: string;
  picture: {
    /** The driver's ROT flag: ours is turned clockwise by it. */
    rotate: number;
    /** How many times wider MAME draws the board's horizontal axis; 1 when the same. */
    scale: number;
    /** MAME's frame that ours was set against is ours plus this. */
    offset: number;
  };
  /** Absent when the board has no RAM both sides read, or none matched. */
  ram?: GateRamPlan & { offset: number };
  /** By our frame number, counted as MAME counts them (a reset does not set it back). */
  frames: Record<string, GateFrame>;
  /** Frames that matched MAME once and were given up on purpose, with why. */
  departures?: Departure[];
}

export function mameGatePath(root: string, key: string): string {
  return join(root, 'src/games/mame', `${key.replace(/[^\w.-]+/g, '_')}.json`);
}

export function readMameGate(root: string, key: string): MameGate | undefined {
  const path = mameGatePath(root, key);
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) as MameGate : undefined;
}

export function renderMameGate(gate: MameGate): string {
  const frames = Object.fromEntries(Object.entries(gate.frames).sort(([a], [b]) => Number(a) - Number(b)));
  // A range or a skip is one line: [start, end].
  return `${JSON.stringify({ ...gate, frames }, null, 2).replace(/\[\s+(\d+),\s+(\d+)\s+\]/g, '[$1, $2]')}\n`;
}

export function writeMameGate(root: string, gate: MameGate): void {
  const path = mameGatePath(root, gate.contract);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, renderMameGate(gate));
}

/** The frames a gate checks, in order. */
export function gateFrames(gate: MameGate): number[] {
  return Object.keys(gate.frames).map(Number).sort((a, b) => a - b);
}

// --- one form for both sides -------------------------------------------------

/** The hash a gate stores: SHA-256, first 16 hex digits. */
export function digest(hash: Hash): string {
  return hash.digest('hex').slice(0, 16);
}

export function pictureHash(rgb: Uint8Array): string {
  return digest(createHash('sha256').update(rgb));
}

export interface GatePicture {
  width: number;
  height: number;
  /** RGB, three bytes a pixel. */
  rgb: Uint8Array;
}

/**
 * Our framebuffer (canvas byte order: R, G, B, A) as RGB, turned clockwise by
 * the driver's ROT flag: MAME's snapshot is the presented picture.
 */
export function turnedPicture(rgba: Uint8Array, width: number, height: number, rotate: number): GatePicture {
  const turned = rotate === 90 || rotate === 270;
  const out = { width: turned ? height : width, height: turned ? width : height, rgb: new Uint8Array(width * height * 3) };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [tx, ty] = rotate === 90 ? [height - 1 - y, x]
        : rotate === 180 ? [width - 1 - x, height - 1 - y]
        : rotate === 270 ? [y, width - 1 - x]
        : [x, y];
      const from = (y * width + x) * 4;
      const to = (ty * out.width + tx) * 3;
      out.rgb[to] = rgba[from]!;
      out.rgb[to + 1] = rgba[from + 1]!;
      out.rgb[to + 2] = rgba[from + 2]!;
    }
  }
  return out;
}

/**
 * A turned picture at MAME's resolution, where MAME draws the board's
 * horizontal axis `scale` times wider (GALAXIAN_XSCALE): each pixel repeated
 * along that axis, which a quarter turn has made the picture's vertical one.
 * MAME's picture is never shrunk to ours instead, since that would average
 * away what MAME puts on only some of a pixel's copies (Tutankham's stars).
 */
export function widenedPicture(picture: GatePicture, scale: number, rotate: number): GatePicture {
  if (scale === 1) return picture;
  const vertical = rotate === 90 || rotate === 270;
  const width = vertical ? picture.width : picture.width * scale;
  const height = vertical ? picture.height * scale : picture.height;
  const rgb = new Uint8Array(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const from = ((vertical ? Math.floor(y / scale) : y) * picture.width + (vertical ? x : Math.floor(x / scale))) * 3;
      rgb.set(picture.rgb.subarray(from, from + 3), (y * width + x) * 3);
    }
  }
  return { width, height, rgb };
}

/** Our framebuffer as MAME presents it: turned, then widened. tools/compare compares pictures in this form. */
export function presentedPicture(rgba: Uint8Array, width: number, height: number, rotate: number, scale = 1): GatePicture {
  return widenedPicture(turnedPicture(rgba, width, height, rotate), scale, rotate);
}

/** A frame's dump with the skipped bytes zeroed: a copy, the dump is left as it was. */
export function maskedRam(bytes: Uint8Array, skip: readonly [number, number][] | undefined): Uint8Array {
  if (!skip?.length) return bytes;
  const copy = Uint8Array.from(bytes);
  for (const [from, to] of skip) copy.fill(0, from, to);
  return copy;
}

/** RAM hashed over every frame in turn; `at()` is the chain so far. */
export class RamChain {
  private readonly hash = createHash('sha256');
  private readonly skip: readonly [number, number][] | undefined;
  frames = 0;

  constructor(skip?: readonly [number, number][]) {
    this.skip = skip;
  }

  add(bytes: Uint8Array): void {
    this.hash.update(maskedRam(bytes, this.skip));
    this.frames++;
  }

  at(): string {
    return digest(this.hash.copy());
  }
}

// --- reading our board's RAM as the comparison does --------------------------

type Bus = { read(address: number): number };
type NamedMemory = { device: string; name: string; share?: true; parts: ArrayLike<number>[] };
interface GateBoard {
  cpuBuses?: Map<string, Bus>;
  bankDeviceBuses?: Map<string, Bus>;
  namedMemory?(): NamedMemory[];
}
/** The board config's processors and bank devices, for the shares an address range already reads. */
export interface MappedBoard {
  cpus: readonly { ranges?: readonly { share?: string }[] }[];
  bankDevices?: readonly { ranges?: readonly { share?: string }[] }[];
}

const partBytes = (part: ArrayLike<number>): Uint8Array => ArrayBuffer.isView(part)
  ? new Uint8Array(part.buffer, part.byteOffset, part.byteLength)
  : Uint8Array.from(part as ArrayLike<number>, value => value & 0xff);

const itemKey = (entry: { device: string; name: string; share?: true }) =>
  `${entry.share ? 'share ' : ''}${entry.device}/${entry.name}`;

/**
 * A frame's RAM: each processor's ranges read through its bus, then each
 * member by name. The members are listed at the first read (once
 * machine_start has allocated them) unless the plan names them, and the same
 * list is read on every frame after; a member is asked for afresh each frame,
 * since a machine can give it another array as it runs.
 */
export class RamReader {
  items: GateRamItem[] | undefined;
  readonly cpus: GateRamPlan['cpus'];
  private readonly board: unknown;
  private readonly mapped: MappedBoard;
  private readonly members: boolean;

  /** `members`: read members by name, listing them at the first read; or the plan's own list of them. */
  constructor(board: unknown, mapped: MappedBoard, cpus: GateRamPlan['cpus'], members: boolean | readonly GateRamItem[]) {
    this.board = board;
    this.mapped = mapped;
    this.cpus = cpus;
    this.members = Array.isArray(members) ? members.length > 0 : Boolean(members);
    if (Array.isArray(members)) this.items = [...members];
  }

  private get live(): GateBoard {
    return this.board as GateBoard;
  }

  private named(): Uint8Array[] {
    if (!this.members) return [];
    const all = this.live.namedMemory?.() ?? [];
    // A share an address range already reads is not read twice.
    const ranged = new Set([...this.mapped.cpus, ...this.mapped.bankDevices ?? []]
      .flatMap(cpu => (cpu.ranges ?? []).flatMap(range => range.share ? [range.share] : [])));
    const named = all.filter(entry => !(entry.share && ranged.has(entry.name)));
    const held = new Map(named.map(entry => [itemKey(entry), Buffer.concat(entry.parts.map(partBytes))]));
    this.items ??= named.map(entry => ({
      device: entry.device, name: entry.name, ...(entry.share ? { share: true as const } : {}), bytes: held.get(itemKey(entry))!.length,
      ...(entry.parts.length > 1 ? { parts: entry.parts.length } : {}),
    }));
    return this.items.map(item => {
      const bytes = new Uint8Array(item.bytes);
      bytes.set((held.get(itemKey(item)) ?? new Uint8Array()).subarray(0, item.bytes));
      return bytes;
    });
  }

  read(): Uint8Array {
    const chunks: Uint8Array[] = [];
    for (const cpu of this.cpus) {
      const bus = this.live.cpuBuses?.get(cpu.tag) ?? this.live.bankDeviceBuses?.get(cpu.tag);
      if (!bus) throw new Error(`the board has no CPU bus ${cpu.tag}`);
      for (const [start, end] of cpu.ranges) {
        const bytes = new Uint8Array(end - start + 1);
        for (let address = start; address <= end; address++) bytes[address - start] = Number(bus.read(address)) & 0xff;
        chunks.push(bytes);
      }
    }
    chunks.push(...this.named());
    return Buffer.concat(chunks);
  }
}

/**
 * Reads RAM the instant a frame is presented, where MAME reads it (the start
 * of VBLANK), by wrapping the frame runner's render. A screen updated by
 * scanline is never presented whole; `take` then returns undefined and the
 * caller reads when the frame has run.
 */
export function readAtPresentation(board: unknown, wanted: () => boolean, read: () => Uint8Array): { take(): Uint8Array | undefined } {
  let presented: Uint8Array | undefined;
  const runner = (board as { frameRunner?: { video?: { render(framebuffer: Uint32Array): void } } }).frameRunner;
  const video = runner?.video;
  if (video && (board as GateBoard).cpuBuses) {
    const render = video.render.bind(video);
    video.render = framebuffer => {
      render(framebuffer);
      if (wanted()) presented = read();
    };
  }
  return {
    take() {
      const taken = presented;
      presented = undefined;
      return taken;
    },
  };
}

// --- the harness's side ------------------------------------------------------

/** What a run hashed at a gate's frames. */
export type GateMeasured = Record<string, GateFrame>;

/**
 * The harness's measure of a gate: hand it each frame as it runs (`frame`),
 * and it hashes the picture at the gate's frames and chains RAM up to the
 * last frame with a RAM hash.
 */
export class GateMeter {
  readonly measured: GateMeasured = {};
  private readonly pictures: Set<number>;
  private readonly ramAt: Set<number>;
  private readonly lastRam: number;
  private readonly chain: RamChain | undefined;
  private reader: RamReader | undefined;
  private presentation: { take(): Uint8Array | undefined } | undefined;
  private framesRun = 0;
  /** Off once the run is over: the save-state replay runs frames again. */
  active = true;
  /** Time spent reading and hashing, which the harness leaves out of its throughput. */
  elapsedMs = 0;

  readonly gate: Pick<MameGate, 'frames' | 'picture' | 'ram'>;

  /** `everyFrame`: hash every listed frame, whatever it holds (a recording's probe). */
  private uncounted = <T>(inspect: () => T): T => inspect();

  constructor(gate: Pick<MameGate, 'frames' | 'picture' | 'ram'>, everyFrame = false) {
    this.gate = gate;
    const frames = Object.entries(gate.frames);
    this.pictures = new Set(frames.filter(([, value]) => everyFrame || value.picture).map(([frame]) => Number(frame)));
    this.ramAt = new Set(gate.ram ? frames.filter(([, value]) => everyFrame || value.ram).map(([frame]) => Number(frame)) : []);
    this.lastRam = Math.max(0, ...this.ramAt);
    this.chain = gate.ram && this.lastRam ? new RamChain(gate.ram.skip) : undefined;
  }

  /**
   * Once the board exists, before its first frame. `uncounted` is the board's
   * own work-count module's (src/ir/work-count.ts, as dist built it): the
   * meter's bus reads call handlers the machine did not, and must not count
   * as its work.
   */
  attach(board: unknown, mapped: MappedBoard, uncounted?: <T>(inspect: () => T) => T): void {
    if (uncounted) this.uncounted = uncounted;
    if (!this.chain || !this.gate.ram) return;
    const ram = this.gate.ram;
    const reader = new RamReader(board, mapped, ram.cpus, ram.items ?? false);
    this.reader = reader;
    this.presentation = readAtPresentation(board, () => this.active && this.framesRun < this.lastRam, () => this.timed(() => reader.read()));
  }

  /** Its time is not the machine's speed, and its bus reads are not the machine's work. */
  private timed<T>(inspect: () => T): T {
    const started = performance.now();
    try {
      return this.uncounted(inspect);
    } finally {
      this.elapsedMs += performance.now() - started;
    }
  }

  /** After each frame the run steps, with its framebuffer and size. */
  frame(framebuffer: Uint32Array, width: number, height: number): void {
    if (this.active) this.timed(() => this.measure(framebuffer, width, height));
  }

  private measure(framebuffer: Uint32Array, width: number, height: number): void {
    const number = ++this.framesRun;
    if (this.pictures.has(number)) {
      const { rgb } = presentedPicture(new Uint8Array(framebuffer.buffer, framebuffer.byteOffset, width * height * 4),
        width, height, this.gate.picture.rotate, this.gate.picture.scale);
      (this.measured[number] ??= {}).picture = pictureHash(rgb);
    }
    if (this.chain && this.reader && number <= this.lastRam) {
      this.chain.add(this.presentation?.take() ?? this.reader.read());
      if (this.ramAt.has(number)) (this.measured[number] ??= {}).ram = this.chain.at();
    }
  }
}

export interface GateMove {
  frame: number;
  measure: 'picture' | 'ram';
}

/** The gate's frames whose hash the run did not give, in order. */
export function gateMoves(gate: Pick<MameGate, 'frames'>, measured: GateMeasured): GateMove[] {
  const moves: GateMove[] = [];
  for (const frame of gateFrames(gate as MameGate)) {
    const want = gate.frames[frame]!;
    const got = measured[frame];
    for (const measure of ['picture', 'ram'] as const) {
      if (want[measure] && got?.[measure] !== want[measure]) moves.push({ frame, measure });
    }
  }
  return moves;
}

/** Why a run fails the gate, or undefined when every frame is MAME's. */
export function gateFailure(key: string, gate: MameGate, measured: GateMeasured): string | undefined {
  const moves = gateMoves(gate, measured);
  if (!moves.length) return undefined;
  const window = (move: GateMove): string => {
    if (move.measure === 'picture') return `picture at frame ${move.frame}`;
    // The chain is right at the RAM frame before and wrong here: it moved in between.
    const earlier = gateFrames(gate).filter(frame => frame < move.frame && gate.frames[frame]!.ram);
    const from = earlier.at(-1);
    return `RAM between frames ${from === undefined ? 1 : from + 1} and ${move.frame}`;
  };
  const firstRam = moves.find(move => move.measure === 'ram');
  const shown = [...moves.filter(move => move.measure === 'picture'), ...(firstRam ? [firstRam] : [])];
  return [
    `${key}: the run no longer matches MAME ${gate.mame} where it did (src/games/mame/, #311):`,
    ...shown.map(move => `  ${window(move)}`),
    `See what moved with: npm run mamekit -- against ${key.split(':')[0]}` +
      `${key.includes(':') ? ` --scenario ${key.split(':')[1]}` : ''} --input contract --ram. ` +
      'If the move is intended, re-record with a reason: node src/games/record-goldens.ts ' +
      `${key} --away-from-mame "<why, #issue>"`,
  ].join('\n');
}

/**
 * The gate less the frames that moved, and the departure that says why: what
 * record-goldens --away-from-mame writes.
 */
export function departFrom(gate: MameGate, moves: readonly GateMove[], reason: string, on: string): MameGate {
  const frames: Record<string, GateFrame> = {};
  const ramFrom = Math.min(...moves.filter(move => move.measure === 'ram').map(move => move.frame));
  for (const [frame, value] of Object.entries(gate.frames)) {
    const kept: GateFrame = { ...value };
    if (moves.some(move => move.measure === 'picture' && move.frame === Number(frame))) delete kept.picture;
    // A chain that moved is wrong from there on.
    if (Number(frame) >= ramFrom) delete kept.ram;
    if (kept.picture || kept.ram) frames[frame] = kept;
  }
  const given = [...new Set(moves.map(move => move.frame))].sort((a, b) => a - b);
  const measures = [...new Set(moves.map(move => move.measure))].sort();
  return {
    ...gate,
    frames,
    departures: [...gate.departures ?? [], { frames: given, measures, reason, on }],
  };
}
