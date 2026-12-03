/**
 * Setting the two sides' captures against each other: pictures, RAM, bus
 * traffic and the inputs each side read. Everything here reads files the two runs wrote and nothing else.
 */

import { closeSync, existsSync, openSync, readFileSync, readSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { ramBytesPerFrame, ramItemLabel, type RamItem, type RamPlan, type TimelineInput } from './plan.ts';

export interface Picture {
  width: number;
  height: number;
  /** RGB, three bytes a pixel. */
  rgb: Uint8Array;
}

/**
 * Our framebuffer is the screen's native orientation in canvas byte order
 * (R, G, B, A); MAME's snapshot is the presented picture, rotated by the
 * driver's ROT flag. Ours is turned clockwise by that flag to meet it.
 */
export function oursPicture(path: string, width: number, height: number, rotate: number): Picture {
  const rgba = readFileSync(path);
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
 * Ours at MAME's resolution, where MAME draws the board's horizontal axis
 * `scale` times wider (GALAXIAN_XSCALE): each of our pixels repeated along
 * that axis, which a quarter turn has made the picture's vertical one. MAME's
 * picture is never shrunk to ours instead, since that would average away what
 * MAME puts on only some of a pixel's copies (Tutankham's stars).
 */
export function scaledPicture(picture: Picture, scale: number, rotate: number): Picture {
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

/** MAME's snapshot_pixels: rgb_t words, 0xAARRGGBB, little-endian. */
export function mamePicture(path: string, width: number, height: number): Picture {
  const words = readFileSync(path);
  const rgb = new Uint8Array(width * height * 3);
  for (let index = 0; index < width * height; index++) {
    rgb[index * 3] = words[index * 4 + 2]!;
    rgb[index * 3 + 1] = words[index * 4 + 1]!;
    rgb[index * 3 + 2] = words[index * 4]!;
  }
  return { width, height, rgb };
}

/** Pixels whose colour differs, or undefined when the pictures are not the same size. */
export function differingPixels(left: Picture, right: Picture): number | undefined {
  if (left.width !== right.width || left.height !== right.height) return undefined;
  let count = 0;
  for (let index = 0; index < left.width * left.height; index++) {
    const at = index * 3;
    if (left.rgb[at] !== right.rgb[at] || left.rgb[at + 1] !== right.rgb[at + 1] || left.rgb[at + 2] !== right.rgb[at + 2]) count++;
  }
  return count;
}

/** MAME, ours, and ours dimmed with every differing pixel in red, side by side. */
export function sideBySide(mame: Picture, ours: Picture): Picture {
  const gap = 4;
  const width = mame.width + ours.width * 2 + gap * 2;
  const height = Math.max(mame.height, ours.height);
  const rgb = new Uint8Array(width * height * 3).fill(48);
  const blit = (picture: Picture, left: number, pixel: (index: number) => [number, number, number]) => {
    for (let y = 0; y < picture.height; y++) {
      for (let x = 0; x < picture.width; x++) {
        const [r, g, b] = pixel(y * picture.width + x);
        const to = (y * width + left + x) * 3;
        rgb[to] = r; rgb[to + 1] = g; rgb[to + 2] = b;
      }
    }
  };
  const colour = (picture: Picture) => (index: number): [number, number, number] =>
    [picture.rgb[index * 3]!, picture.rgb[index * 3 + 1]!, picture.rgb[index * 3 + 2]!];
  blit(mame, 0, colour(mame));
  blit(ours, mame.width + gap, colour(ours));
  const comparable = mame.width === ours.width && mame.height === ours.height;
  blit(ours, mame.width + ours.width + gap * 2, index => {
    const [r, g, b] = colour(ours)(index);
    const [mr, mg, mb] = comparable ? colour(mame)(index) : [r, g, b];
    if (r !== mr || g !== mg || b !== mb) return [255, 0, 0];
    const grey = Math.round((r + g + b) / 12);
    return [grey, grey, grey];
  });
  return { width, height, rgb };
}

/** A plain 8-bit RGB PNG, no dependencies. */
export function writePng(path: string, picture: Picture): void {
  const chunk = (type: string, data: Uint8Array): Buffer => {
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body) >>> 0, body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(picture.width, 0);
  header.writeUInt32BE(picture.height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const stride = picture.width * 3;
  const rows = Buffer.alloc((stride + 1) * picture.height);
  for (let y = 0; y < picture.height; y++) {
    rows[y * (stride + 1)] = 0;
    rows.set(picture.rgb.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  }
  writeFileSync(path, Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows)),
    chunk('IEND', new Uint8Array()),
  ]));
}

export interface FrameResult {
  /** Our frame. */
  frame: number;
  /** MAME's frame it was set against. */
  mame: number;
  /** Differing pixels; absent when a side has no picture. */
  pixels?: number;
  /** Set when the pictures differ in size: "256x240 vs 256x224", ours as compared (at MAME's scale). */
  size?: string;
}

/**
 * Every compared frame at every offset, and the one offset the run is read at.
 * One offset for the run, never the best per frame: a frame-by-frame choice
 * would hide a machine running at the wrong speed.
 *
 * The offset is 0 unless another has more frames exact, and then the nearest
 * such to 0. Fewer differing pixels alone does not move it: a still attract
 * screen fits two offsets, and Arkanoid's 26,014 pixels at 0 against 26,000 at
 * +1 chose +1 on nothing (#309). `settled` is an offset already decided, the
 * scenario's no-input run's: a played run is read there whatever it would
 * choose itself, since input cannot change the frame a machine boots on, and
 * a played C64 exact at +1 with its no-input run exact at 0 is one frame late,
 * not exact.
 *
 * `ours.scale` is how many times wider MAME draws the board's horizontal axis
 * (`scaledScreen`, from MAME's own facts): ours is compared at MAME's
 * resolution. It never comes from the pictures' shapes, so a plain width
 * error is still a size.
 */
export function comparePictures(
  dir: string,
  frames: readonly number[],
  offsets: readonly number[],
  ours: { width: number; height: number; rotate: number; scale?: number },
  settled?: number,
): {
  offset: number;
  /** Every offset as good as the one kept: a still picture fits several. */
  tied: number[];
  /** The offset leaving the fewest differing pixels, when it is not the one kept. */
  fewest?: { offset: number; pixels: number };
  results: FrameResult[];
  /** Every offset tried and its frames, so a later run can be read at a baseline's offset. */
  byOffset: Record<number, FrameResult[]>;
  pictures: Map<number, { mame?: Picture; ours?: Picture }>;
} {
  const sizeText = join(dir, 'mame-size.txt');
  const [mameWidth, mameHeight] = existsSync(sizeText)
    ? readFileSync(sizeText, 'utf8').trim().split(/\s+/).map(Number) as [number, number]
    : [0, 0];
  const oursFor = new Map<number, Picture>();
  for (const frame of frames) {
    const path = join(dir, `ours-${frame}.rgba`);
    if (existsSync(path)) {
      // The picture's own size when it recorded one; the boot size otherwise.
      const sizePath = join(dir, `ours-${frame}.size`);
      const [width, height] = existsSync(sizePath)
        ? readFileSync(sizePath, 'utf8').trim().split(/\s+/).map(Number) as [number, number]
        : [ours.width, ours.height];
      oursFor.set(frame, scaledPicture(oursPicture(path, width, height, ours.rotate), ours.scale ?? 1, ours.rotate));
    }
  }
  const mameFor = (frame: number): Picture | undefined => {
    const path = join(dir, `mame-${frame}.rgb`);
    return existsSync(path) ? mamePicture(path, mameWidth, mameHeight) : undefined;
  };
  const resultsAt = (offset: number): FrameResult[] => frames.map(frame => {
    const left = mameFor(frame + offset);
    const right = oursFor.get(frame);
    const result: FrameResult = { frame, mame: frame + offset };
    if (!left || !right) return result;
    const pixels = differingPixels(left, right);
    if (pixels === undefined) result.size = `${left.width}x${left.height} vs ${right.width}x${right.height}`;
    else result.pixels = pixels;
    return result;
  });
  const total = (results: FrameResult[]) => results.reduce((sum, result) =>
    sum + (result.pixels ?? Number.MAX_SAFE_INTEGER / 1e6), 0);
  const exactFrames = (results: FrameResult[]) => results.filter(result => result.pixels === 0).length;
  // Nearest 0 first; the sort is stable, so equals keep that order.
  const tried = [...offsets].sort((a, b) => Math.abs(a) - Math.abs(b))
    .map(offset => ({ offset, results: resultsAt(offset) }));
  const ranked = [...tried].sort((a, b) => exactFrames(b.results) - exactFrames(a.results));
  const best = tried.find(candidate => candidate.offset === settled) ?? ranked[0] ?? { offset: 0, results: [] };
  const tied = tried.filter(candidate => total(candidate.results) === total(best.results))
    .map(candidate => candidate.offset).sort((a, b) => a - b);
  const least = [...tried].sort((a, b) => total(a.results) - total(b.results))[0];
  const pictures = new Map(frames.map(frame => [frame, { mame: mameFor(frame + best.offset), ours: oursFor.get(frame) }]));
  const byOffset = Object.fromEntries(tried.map(candidate => [candidate.offset, candidate.results]));
  return {
    offset: best.offset, tied, results: best.results, byOffset, pictures,
    ...(least && total(least.results) < total(best.results) ? { fewest: { offset: least.offset, pixels: total(least.results) } } : {}),
  };
}

export interface RamDifference {
  cpu: string;
  address: string;
  mame: number;
  ours: number;
}

export interface RamResult {
  offset: number;
  bytesPerFrame: number;
  /** Frames both sides dumped and were set against each other; 0 means nothing was compared. */
  compared: number;
  /** Differing bytes at each of our dumped frames, at `offset`. */
  differing: Record<number, number>;
  /**
   * At each compared frame, MAME's RAM against the nearest of our frames
   * around it (MAME frame = ours + offset): how near the two machines are
   * late in a run, whatever phase they boot in.
   */
  nearest: Record<number, { offset: number; bytes: number }>;
  /** Members compared by name (plan.ts RamItem), and those MAME has no save item of that name and size for. */
  byName?: string[];
  unmatched?: string[];
  /** Our first frame whose RAM differs from MAME's, and where. */
  firstDivergence?: { frame: number; mame: number; bytes: number; addresses: RamDifference[] };
}

/**
 * One side's dump, read a frame at a time. A run's whole dump is near a
 * gigabyte on CPS-1 (264 KB a frame, 3600 frames), and several runs compare at
 * once: only the few frames the offsets reach are ever held.
 */
class FrameDump {
  private readonly parts: { fd: number; size: number }[] = [];
  private readonly index = new Map<number, number>();
  private readonly held = new Map<number, Buffer>();
  private readonly size: number;
  private readonly keep: number;

  /** `files` are a frame's bytes in order: MAME's ranges and its named members are two files. */
  constructor(files: readonly { path: string; size: number }[], frames: readonly number[], keep: number) {
    const used = files.filter(file => file.size > 0);
    this.size = used.reduce((sum, file) => sum + file.size, 0);
    this.keep = keep;
    if (!used.length || used.some(file => !existsSync(file.path))) return;
    const whole = Math.min(...used.map(file => Math.floor(statSync(file.path).size / file.size)));
    frames.forEach((frame, position) => { if (position < whole) this.index.set(frame, position); });
    this.parts = used.map(file => ({ fd: openSync(file.path, 'r'), size: file.size }));
  }

  get(frame: number): Buffer | undefined {
    const position = this.index.get(frame);
    if (position === undefined) return undefined;
    const kept = this.held.get(frame);
    if (kept) return kept;
    const bytes = Buffer.allocUnsafe(this.size);
    let at = 0;
    for (const part of this.parts) {
      readSync(part.fd, bytes, at, part.size, position * part.size);
      at += part.size;
    }
    this.held.set(frame, bytes);
    if (this.held.size > this.keep) this.held.delete(this.held.keys().next().value!);
    return bytes;
  }

  close(): void {
    for (const part of this.parts) closeSync(part.fd);
  }
}

/** Where a byte of a frame's dump came from. */
function addressAt(ram: RamPlan, position: number): { cpu: string; address: number } {
  for (const cpu of ram.cpus) {
    for (const [start, end] of cpu.ranges) {
      const length = end - start + 1;
      if (position < length) return { cpu: cpu.tag, address: start + position };
      position -= length;
    }
  }
  // A member read by name: its label stands where a processor's tag does, its offset as the address.
  for (const item of ram.items ?? []) {
    if (position < item.bytes) return { cpu: ramItemLabel(item), address: position };
    position -= item.bytes;
  }
  return { cpu: '?', address: -1 };
}

/** The items MAME found a save item for (oracle-items.lua's mame-items.txt: `<index> ok|missing|size <n>`). */
function matchedItems(dir: string, items: readonly RamItem[]): boolean[] {
  const path = join(dir, 'mame-items.txt');
  const found = new Array<boolean>(items.length).fill(false);
  if (!existsSync(path)) return found;
  for (const line of readFileSync(path, 'utf8').split('\n').filter(Boolean)) {
    const [index, status] = line.split(' ');
    if (status === 'ok' && Number(index) < found.length) found[Number(index)] = true;
  }
  return found;
}

export function compareRam(
  dir: string,
  ram: RamPlan,
  oursFrames: readonly number[],
  mameFrames: readonly number[],
  offsets: readonly number[],
  compared: readonly number[],
  unread: readonly { tag: string; start: number; end: number }[] = [],
): RamResult {
  const items = ram.items ?? [];
  const rangeBytes = ramBytesPerFrame(ram.cpus);
  const size = ramBytesPerFrame(ram.cpus, items);
  const span = offsets.length ? Math.max(...offsets) - Math.min(...offsets) : 0;
  // Ours writes a frame's ranges and members to one file; MAME's members come from the wrapper script's own.
  const ours = new FrameDump([{ path: join(dir, 'ours-ram.bin'), size }], oursFrames, span + 2);
  const mame = new FrameDump([
    { path: join(dir, 'mame-ram.bin'), size: rangeBytes },
    { path: join(dir, 'mame-items.bin'), size: size - rangeBytes },
  ], mameFrames, span + 2);
  try {
    // Bytes MAME's side cannot read back (plan.ts boardWriteOnly) are not compared,
    // nor a member MAME keeps no save item for (a ROM, a view of a share).
    const skipped = new Uint8Array(size);
    if (unread.length) {
      for (let index = 0; index < rangeBytes; index++) {
        const { cpu, address } = addressAt(ram, index);
        if (unread.some(range => range.tag === cpu && address >= range.start && address <= range.end)) skipped[index] = 1;
      }
    }
    const matched = matchedItems(dir, items);
    let itemAt = rangeBytes;
    items.forEach((item, index) => {
      if (!matched[index]) skipped.fill(1, itemAt, itemAt + item.bytes);
      itemAt += item.bytes;
    });
    const comparedBytes = size - items.reduce((sum, item, index) => sum + (matched[index] ? 0 : item.bytes), 0);
    const count = (left: Buffer, right: Buffer) => {
      // Most frames of most runs are identical: one memcmp, no walk.
      if (left.equals(right)) return 0;
      let differing = 0;
      for (let index = 0; index < size; index++) if (!skipped[index] && left[index] !== right[index]) differing++;
      return differing;
    };
    // Nearest 0 first; the sorts below are stable, so equals keep that order.
    const nearestFirst = [...offsets].sort((a, b) => Math.abs(a) - Math.abs(b));
    // Frame by frame, every offset at each, so both dumps are read once, in order.
    const differingAt = new Map(nearestFirst.map(offset => [offset, {} as Record<number, number>]));
    for (const frame of oursFrames) {
      const right = ours.get(frame);
      if (!right) continue;
      for (const offset of nearestFirst) {
        const left = mame.get(frame + offset);
        if (left) differingAt.get(offset)![frame] = count(left, right);
      }
    }
    const ranked = nearestFirst.map(offset => {
      const differing = differingAt.get(offset)!;
      const values = Object.values(differing);
      return { offset, differing, total: values.length ? values.reduce((sum, value) => sum + value, 0) : Infinity };
    }).sort((a, b) => a.total - b.total);
    const best = ranked[0]!;
    // MAME's frame held, ours searched around it: the measure the old RAM
    // oracle reported, so its numbers carry over.
    const nearest: RamResult['nearest'] = {};
    for (const frame of compared) {
      const reference = mame.get(frame);
      if (!reference) continue;
      for (const offset of nearestFirst) {
        const candidate = ours.get(frame - offset);
        if (!candidate) continue;
        const bytes = count(reference, candidate);
        if (nearest[frame] === undefined || bytes < nearest[frame].bytes) nearest[frame] = { offset, bytes };
      }
    }
    const result: RamResult = {
      // Less the members MAME has no item for, so a board whose every member went unmatched reads as none.
      offset: best.offset, bytesPerFrame: comparedBytes, compared: Object.keys(best.differing).length, differing: best.differing, nearest,
      ...(items.length ? {
        byName: items.filter((_, index) => matched[index]).map(item => `${ramItemLabel(item)} (${item.bytes})`),
        unmatched: items.filter((_, index) => !matched[index]).map(ramItemLabel),
      } : {}),
    };
    const first = oursFrames.find(frame => (best.differing[frame] ?? 0) > 0);
    if (first !== undefined) {
      const left = mame.get(first + best.offset)!;
      const right = ours.get(first)!;
      const addresses: RamDifference[] = [];
      for (let index = 0; index < size && addresses.length < 64; index++) {
        if (skipped[index] || left[index] === right[index]) continue;
        const { cpu, address } = addressAt(ram, index);
        addresses.push({ cpu, address: address.toString(16), mame: left[index]!, ours: right[index]! });
      }
      result.firstDivergence = { frame: first, mame: first + best.offset, bytes: best.differing[first]!, addresses };
    }
    return result;
  } finally {
    ours.close();
    mame.close();
  }
}

export interface IoAccess {
  frame: number;
  kind: 'R' | 'W';
  tap: number;
  address: string;
  data: string;
  /** The emulated time of the access in seconds, from power-on. */
  time?: number;
  /** Watched processors' program counters at the access (`--io-watch`), by tag, in hex. */
  watch?: Record<string, string>;
}

export interface IoResult {
  mame: number;
  ours: number;
  /** The first access that differs, counting from the start of the window. */
  firstDivergence?: { index: number; mame?: IoAccess; ours?: IoAccess; before: IoAccess[] };
}

export function readAccesses(path: string): IoAccess[] {
  if (!existsSync(path)) return [];
  return readFileSync(path, 'utf8').split('\n').filter(Boolean).map(line => {
    const [frame, kind, tap, address, data, time, ...fields] = line.split(' ');
    const watch = fields.length
      ? Object.fromEntries(fields.map(field => [field.slice(0, field.lastIndexOf('=')), field.slice(field.lastIndexOf('=') + 1)]))
      : undefined;
    return { frame: Number(frame), kind: kind as 'R' | 'W', tap: Number(tap), address: address!, data: data!,
      ...(time === undefined ? {} : { time: Number(time) }), ...(watch ? { watch } : {}) };
  });
}

/** The two access sequences in order, frame labels aside: they drift with the offset. */
export function compareIo(dir: string): IoResult {
  const mame = readAccesses(join(dir, 'mame-io.txt'));
  const ours = readAccesses(join(dir, 'ours-io.txt'));
  const same = (left: IoAccess, right: IoAccess) =>
    left.kind === right.kind && left.tap === right.tap && left.address === right.address && left.data === right.data;
  const result: IoResult = { mame: mame.length, ours: ours.length };
  const length = Math.max(mame.length, ours.length);
  for (let index = 0; index < length; index++) {
    const left = mame[index];
    const right = ours[index];
    if (left && right && same(left, right)) continue;
    result.firstDivergence = {
      index,
      ...(left ? { mame: left } : {}),
      ...(right ? { ours: right } : {}),
      before: ours.slice(Math.max(0, index - 6), index),
    };
    break;
  }
  return result;
}

export interface InputsResult {
  /** Inputs on the timeline, and the frames both sides read them on. */
  inputs: number;
  frames: number;
  /** Frames on which some input read differently. */
  differing: number;
  firstDivergence?: { frame: number; port: string; mask: number; mame: number; ours: number };
}

/** `frame input bits` change lines -> each input's bits on every frame from 1 to `last`. */
function readReadings(path: string, inputs: number, last: number): (number | undefined)[][] {
  const values = Array.from({ length: inputs }, () => new Array<number | undefined>(last + 1).fill(undefined));
  const changes = existsSync(path) ? readFileSync(path, 'utf8').split('\n').filter(Boolean)
    .map(line => line.split(' ').map(Number) as [number, number, number]) : [];
  for (const [frame, input, value] of changes) {
    if (input >= inputs || frame > last) continue;
    values[input]!.fill(value, Math.max(1, frame));
  }
  return values;
}

/**
 * Whether MAME read each input as ours did, frame by frame: the check that
 * the timeline gave MAME what our side read, on the frame it read it (a
 * press's timing, a toggle's state, an analog value), before any picture is
 * blamed on the emulation.
 */
export function compareInputs(dir: string, inputs: readonly TimelineInput[], last: number): InputsResult | undefined {
  if (!inputs.length || !existsSync(join(dir, 'mame-inputs.txt'))) return undefined;
  const mame = readReadings(join(dir, 'mame-inputs.txt'), inputs.length, last);
  const ours = readReadings(join(dir, 'ours-inputs.txt'), inputs.length, last);
  const result: InputsResult = { inputs: inputs.length, frames: 0, differing: 0 };
  for (let frame = 1; frame <= last; frame++) {
    let compared = false;
    let differs = false;
    inputs.forEach((input, index) => {
      const left = mame[index]![frame];
      const right = ours[index]![frame];
      if (left === undefined || right === undefined) return;
      compared = true;
      if (left === right) return;
      differs = true;
      result.firstDivergence ??= { frame, port: input.port, mask: input.mask, mame: left, ours: right };
    });
    if (compared) result.frames++;
    if (differs) result.differing++;
  }
  return result;
}
