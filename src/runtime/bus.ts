// Generic Z80 memory bus built from generated address-range descriptors.
// Dispatch is a flat 64k handler-id table + handler arrays — one indexed load
// and one call per access, fast enough for ~10M accesses/sec with headroom.
import { work } from '../ir/work-count.ts';

/** A range installed at run time may answer from bytes the installer handed over (`install_rom(start, end, base)`). */
export type InstalledRange = RangeSpec & { bytes?: ArrayLike<number> };

export interface RangeSpec {
  start: number;
  end: number;
  mirror?: number;
  /** ROM region supplying this range when it differs from the primary ROM. */
  region?: string;
  /** Address bits decoded into the handler offset rather than mirrored away. */
  select?: number;
  /** Byte offset in the supplied ROM corresponding to this range's start. */
  romOffset?: number;
  kind: 'rom' | 'ram' | 'handler' | 'nop';
  /** handler registry keys, e.g. "galaga_state.bosco_dsw_r" */
  read?: string;
  write?: string;
  /** shared RAM tag; ranges with the same share alias the same bytes */
  share?: string;
  /**
   * RAM that is a device's own storage from an offset on: an `install_ram`
   * handed a RAM device's `pointer()` (the 48K Spectrum's 0x5b00-0xffff).
   */
  deviceStorage?: { tag: string; offset: number };
  /** MAME `.bankr()/.bankw()`: this range is a byte-addressed bank window. */
  bank?: string;
  /** MAME `.umask16(...)`: the data lines this range's handler is wired to. */
  umask?: number;
  /** Native data width declared by a source handler on a wider CPU bus. */
  handlerWidth?: 8 | 16;
  readOnly?: boolean;
  writeOnly?: boolean;
  /** The MAME write handler explicitly stores this shared RAM byte itself. */
  writeHandlerOwnsRam?: boolean;
  viewTag?: string;
  viewEntry?: number;
}

export type ReadHandler = (addr: number, offset: number, memMask?: number) => number;
export type WriteHandler = (addr: number, offset: number, data: number, memMask?: number) => void;
type WordReadHandler = (addr: number, offset: number) => number;
type WordWriteHandler = (addr: number, offset: number, data: number) => void;

export interface HandlerRegistry {
  read: Record<string, ReadHandler>;
  write: Record<string, WriteHandler>;
}

// address_space::m_unmap defaults to zero in MAME. Drivers that call
// unmap_value_high must carry that choice explicitly in generated IR rather
// than making every NOP/unmapped range read high.
const OPEN_BUS = 0x00;

/** Convert a native MAME space address to the byte-indexed backing bus. */
export function byteAddress(address: number, addressShift = 0): number {
  if (!Number.isInteger(addressShift)) throw new Error('address shift must be an integer');
  if (addressShift < 0) return Math.floor(address / 2 ** -addressShift);
  return address * 2 ** addressShift;
}

function wordReadHandler(handler: ReadHandler, littleEndian = false): ReadHandler {
  return (address, offset) => {
    const lowByte = littleEndian ? (address & 1) === 0 : (address & 1) !== 0;
    const value = handler(
      address,
      offset >>> 1,
      lowByte ? 0x00ff : 0xff00,
    ) & 0xffff;
    return lowByte ? value & 0xff : value >>> 8;
  };
}

function wordWriteHandler(handler: WriteHandler, littleEndian = false): WriteHandler {
  return (address, offset, data) => {
    const lowByte = littleEndian ? (address & 1) === 0 : (address & 1) !== 0;
    if (lowByte) handler(address, offset >>> 1, data & 0xff, 0x00ff);
    else handler(address, offset >>> 1, (data & 0xff) << 8, 0xff00);
  };
}

// MAME `.umask16(0xff00)` / `.umask16(0x00ff)`: an 8-bit device wired to one
// byte lane of a 16-bit bus. It answers only on its own lane, its handler
// offset counts whole words, and the byte reaches it right-justified — MAME's
// unitmask machinery does that shift, so the generated device method never
// sees the lane it happens to sit on. Without this, a byte written to the
// high lane arrives as `data << 8` and truncates to zero inside the device.
const HIGH_BYTE_LANE = 0xff00;
const LOW_BYTE_LANE = 0x00ff;

/** True when `umask` selects exactly one byte lane of a 16-bit bus. */
function isByteLane(umask: number | undefined): umask is number {
  return umask === HIGH_BYTE_LANE || umask === LOW_BYTE_LANE;
}

function byteLane(umask: number, littleEndian: boolean): number {
  if (littleEndian) return umask === LOW_BYTE_LANE ? 0 : 1;
  return umask === HIGH_BYTE_LANE ? 0 : 1;
}

// Nothing is wired to the other lane, so it reads as the space's unmap value
// (MAME's handler_entry_read_units starts from `m_space->unmap()`): System
// 16B's 315-5195 mapper, `umask16(0x00ff)` under `unmap_value_high()`, reads
// ff00 at an even word.
function laneReadHandler(
  handler: ReadHandler,
  umask: number,
  littleEndian = false,
  unmap = OPEN_BUS,
): ReadHandler {
  const lane = byteLane(umask, littleEndian);
  return (address, offset) =>
    (address & 1) === lane ? handler(address, offset >>> 1) & 0xff : unmap;
}

function laneWordReadHandler(
  handler: ReadHandler,
  umask: number,
  littleEndian = false,
  unmap = OPEN_BUS,
): WordReadHandler {
  const shift = byteLane(umask, littleEndian) === 0 ? 8 : 0;
  const idle = shift ? unmap : unmap << 8;
  return (address, offset) => ((handler(address, offset >>> 1) & 0xff) << shift) | idle;
}

// The byte reaches a lane handler right-justified, so the mem_mask it is
// handed describes those eight delivered bits — not the bus lane they came
// from. Handing it the lane instead would make the u8 width adapter in
// generated-board shift a byte that is already in place.
const LANE_MEM_MASK = 0xff;

function laneWriteHandler(
  handler: WriteHandler,
  umask: number,
  littleEndian = false,
): WriteHandler {
  const lane = byteLane(umask, littleEndian);
  return (address, offset, data) => {
    if ((address & 1) === lane) handler(address, offset >>> 1, data & 0xff, LANE_MEM_MASK);
  };
}

function laneWordWriteHandler(
  handler: WriteHandler,
  umask: number,
  littleEndian = false,
): WordWriteHandler {
  const shift = byteLane(umask, littleEndian) === 0 ? 8 : 0;
  return (address, offset, data) =>
    handler(address, offset >>> 1, (data >>> shift) & 0xff, LANE_MEM_MASK);
}

/**
 * A handler counted as it is called (#314: `work.handlerCalls`), wrapped once
 * as its range is installed. A bank window is storage, not a handler call.
 */
function countedRead(handler: ReadHandler | undefined, range: InstalledRange): ReadHandler | undefined {
  if (!handler || range.bank) return handler;
  return (address, offset, memMask) => {
    work.handlerCalls++;
    return handler(address, offset, memMask);
  };
}

function countedWrite(handler: WriteHandler | undefined, range: InstalledRange): WriteHandler | undefined {
  if (!handler || range.bank) return handler;
  return (address, offset, data, memMask) => {
    work.handlerCalls++;
    handler(address, offset, data, memMask);
  };
}

export class Bus {
  private readId = new Uint8Array(0x10000);
  private writeId = new Uint8Array(0x10000);
  private highReadId = new Map<number, Uint8Array>();
  private highWriteId = new Map<number, Uint8Array>();
  private highReadBase = new Map<number, Uint32Array>();
  private highWriteBase = new Map<number, Uint32Array>();
  private readFns: ReadHandler[] = [() => OPEN_BUS];
  private writeFns: WriteHandler[] = [() => { /* open bus */ }];
  private readonly wordReadFns: (WordReadHandler | undefined)[] = [];
  private readonly wordWriteFns: (WordWriteHandler | undefined)[] = [];
  /** Byte-lane handler ranges by their address span, to compose the two lanes of one span. */
  private readonly laneRanges = new Map<string, {
    lane: number;
    read: ReadHandler | null;
    write: WriteHandler | null;
    wordRead: WordReadHandler | null;
    wordWrite: WordWriteHandler | null;
  }>();
  /**
   * The decode arrays of the last page each direction touched.
   *
   * A processor whose whole space lies above 0xffff (the TMS34010) decodes
   * every access through these maps, and consecutive accesses nearly always
   * share a page.
   */
  private lastReadPage = -1;
  private lastReadIds?: Uint8Array;
  private lastReadBases?: Int32Array | Uint32Array | Float64Array;
  private lastWritePage = -1;
  private lastWriteIds?: Uint8Array;
  private lastWriteBases?: Int32Array | Uint32Array | Float64Array;
  private base = new Uint32Array(0x10000);  // range base addr per address (for offset calc)
  private readonly viewMappings: {
    tag: string; entry: number; start: number; end: number; mirror: number;
    readIdx: number; writeIdx: number; read: boolean; write: boolean;
  }[] = [];
  private readonly activeViews = new Map<string, number>();
  private baseReadId?: Uint8Array;
  private baseWriteId?: Uint8Array;
  private baseAddresses?: Uint32Array;
  private readonly addressMask: number;
  /** shared RAM blocks by tag, so the machine/video can alias them */
  shares: Record<string, Uint8Array>;
  /** RAM ranges no share names, in map order: reachable only here, so a save state takes them from here. */
  private readonly ram: Uint8Array[] = [];
  /** Optional board-provided AS_OPCODES read path. */
  readOpcode?: (addr: number) => number;
  /**
   * MAME `address_space::install_readwrite_tap`.
   *
   * A tap observes an access without answering it. Protection hardware such
   * as the Atari slapstic decodes nothing but the sequence of addresses the
   * CPU touches, so it is invisible to the address map and has to watch the
   * space itself. A word access fires one tap, as it does in MAME, rather
   * than one per byte lane.
   */
  private readonly accessTaps: ((address: number, write: boolean) => void)[] = [];
  private tapDepth = 0;

  installAccessTap(tap: (address: number, write: boolean) => void): void {
    this.accessTaps.push(tap);
    this.forgetDirectPages();
  }

  /**
   * Plain storage a read handler only indexes: a ROM range's bytes, or a
   * little-endian RAM range's with no read handler. The byte at offset `off`
   * of the range is `bytes[start + off]`.
   */
  private readonly directReads = new WeakMap<ReadHandler, { bytes: ArrayLike<number>; start: number }>();
  private readonly directWrites = new WeakMap<WriteHandler, { bytes: Uint8Array; start: number }>();
  /**
   * Two-slot cache of pages `read16le` reads straight from storage (e.g. a
   * ROM code page and a RAM data page without evicting each other on every
   * instruction), and two slots for `write16le`. Every decode change forgets them.
   */
  private directPageNumber = -1;
  private directBytes: ArrayLike<number> = new Uint8Array(0);
  private directDelta = 0;
  private directPageNumber2 = -1;
  private directBytes2: ArrayLike<number> = new Uint8Array(0);
  private directDelta2 = 0;
  private directWritePageNumber = -1;
  private directWriteBytes: Uint8Array = new Uint8Array(0);
  private directWriteDelta = 0;
  private directWritePageNumber2 = -1;
  private directWriteBytes2: Uint8Array = new Uint8Array(0);
  private directWriteDelta2 = 0;
  private readonly directPages = new Map<number, { bytes: ArrayLike<number>; delta: number } | null>();
  private readonly directWritePages = new Map<number, { bytes: Uint8Array; delta: number } | null>();

  private forgetDirectPages(): void {
    this.directPageNumber = -1;
    this.directPageNumber2 = -1;
    this.directWritePageNumber = -1;
    this.directWritePageNumber2 = -1;
    this.directPages?.clear();
    this.directWritePages?.clear();
  }

  /** A page's direct read storage, or null: one range decodes all of it, read by indexing. */
  private directPage(page: number): { bytes: ArrayLike<number>; delta: number } | null {
    let found = this.directPages.get(page);
    if (found !== undefined) return found;
    found = null;
    if (page < 16) {
      const start = page << 12;
      const id = this.readId[start]!;
      const base = this.base[start]! & 0xffff;
      if (id !== 0) {
        const direct = this.directReads.get(this.readFns[id]!);
        if (direct) {
          let uniform = true;
          for (let offset = 1; offset < 0x1000 && uniform; offset++) {
            uniform = this.readId[start + offset] === id && (this.base[start + offset]! & 0xffff) === base;
          }
          if (uniform) found = { bytes: direct.bytes, delta: direct.start - base };
        }
      }
    } else {
      const ids = this.highReadId.get(page);
      const bases = this.highReadBase.get(page);
      if (ids && bases) {
        const id = ids[0]!, base = bases[0]!;
        let uniform = true;
        for (let offset = 1; offset < 0x1000 && uniform; offset++) uniform = ids[offset] === id && bases[offset] === base;
        const direct = uniform && id !== 0 ? this.directReads.get(this.readFns[id]!) : undefined;
        if (direct) found = { bytes: direct.bytes, delta: direct.start - base };
      }
    }
    this.directPages.set(page, found);
    return found;
  }

  /** A page's direct write storage, or null: one plain RAM range decodes all of it. */
  private directWritePage(page: number): { bytes: Uint8Array; delta: number } | null {
    let found = this.directWritePages.get(page);
    if (found !== undefined) return found;
    found = null;
    if (page < 16) {
      const start = page << 12;
      const id = this.writeId[start]!;
      const base = this.base[start]! >>> 16;
      if (id !== 0) {
        const direct = this.directWrites.get(this.writeFns[id]!);
        if (direct) {
          let uniform = true;
          for (let offset = 1; offset < 0x1000 && uniform; offset++) {
            uniform = this.writeId[start + offset] === id && (this.base[start + offset]! >>> 16) === base;
          }
          if (uniform) found = { bytes: direct.bytes, delta: direct.start - base };
        }
      }
    } else {
      const ids = this.highWriteId.get(page);
      const bases = this.highWriteBase.get(page);
      if (ids && bases) {
        const id = ids[0]!, base = bases[0]!;
        let uniform = true;
        for (let offset = 1; offset < 0x1000 && uniform; offset++) uniform = ids[offset] === id && bases[offset] === base;
        const direct = uniform && id !== 0 ? this.directWrites.get(this.writeFns[id]!) : undefined;
        if (direct) found = { bytes: direct.bytes, delta: direct.start - base };
      }
    }
    this.directWritePages.set(page, found);
    return found;
  }

  private tap(address: number, write: boolean): void {
    if (this.tapDepth) return;
    this.tapDepth++;
    for (const tap of this.accessTaps) tap(address, write);
    this.tapDepth--;
  }

  /** The address mask a space with these ranges decodes through. */
  static addressMaskOf(ranges: readonly RangeSpec[]): number {
    const highest = Math.max(0, ...ranges.map(range => Math.max(range.end, range.mirror ?? 0)));
    // A bit-addressed TMS34010 space reaches byte 0x1fffffff once scaled.
    return highest > 0xffffff ? 0x1fffffff : highest > 0xffff ? 0xffffff : 0xffff;
  }

  /** MAME `address_space::addrmask()`. */
  addrmask(): number {
    return this.addressMask;
  }

  constructor(
    ranges: RangeSpec[],
    rom: Uint8Array,
    registry: HandlerRegistry,
    shares: Record<string, Uint8Array> = {},
    dataWidth: 8 | 16 = 8,
    regions?: Readonly<Record<string, Uint8Array>>,
    endianness: 'big' | 'little' = 'big',
    /** MAME `unmap_value_high()`: unmapped bytes read as 0xff. */
    unmapHigh = false,
  ) {
    this.shares = shares;
    if (unmapHigh) this.readFns[0] = () => 0xff;
    this.unmapByte = unmapHigh ? 0xff : OPEN_BUS;
    this.addressMask = Bus.addressMaskOf(ranges);
    this.mapping = { rom, registry, dataWidth, regions, endianness };
    for (const r of ranges) this.mapRange(r);
    this.baseReadId = this.readId.slice();
    this.baseWriteId = this.writeId.slice();
    this.baseAddresses = this.base.slice();
    this.rebuildViews();
  }

  /** What an unmapped byte reads: MAME `unmap_value_high()` or open bus. */
  private unmapByte = OPEN_BUS;

  /** What the constructor was given, which an install maps its ranges with. */
  private readonly mapping: {
    rom: Uint8Array;
    registry: HandlerRegistry;
    dataWidth: 8 | 16;
    regions?: Readonly<Record<string, Uint8Array>>;
    endianness: 'big' | 'little';
  };

  /**
   * MAME `address_space::install_*` after the space is built: the driver's
   * machine_start choosing which input handler answers a window (Neo Geo's
   * `in0_edge_joy_r` when a control port is fitted). A later install wins over
   * whatever already decoded those addresses, as in MAME; `unmap` leaves
   * them open.
   */
  install(ranges: readonly InstalledRange[], unmap?: { start: number; end: number; mirror: number; read: boolean; write: boolean }): void {
    // Under the selected views: the install changes what lies beneath them.
    this.readId.set(this.baseReadId!);
    this.writeId.set(this.baseWriteId!);
    this.base.set(this.baseAddresses!);
    if (unmap) this.unmapRange(unmap);
    for (const r of ranges) this.mapRange(r);
    this.baseReadId = this.readId.slice();
    this.baseWriteId = this.writeId.slice();
    this.baseAddresses = this.base.slice();
    this.lastReadPage = -1;
    this.forgetDirectPages();
    this.lastWritePage = -1;
    this.rebuildViews();
  }

  private unmapRange(range: { start: number; end: number; mirror: number; read: boolean; write: boolean }): void {
    for (let m = 0; ; m = (m - range.mirror) & range.mirror) {
      for (let a = range.start; a <= range.end; a++) {
        const ea = (a | m) & this.addressMask;
        if (ea <= 0xffff) {
          if (range.read) this.readId[ea] = 0;
          if (range.write) this.writeId[ea] = 0;
          continue;
        }
        const page = ea >>> 12;
        if (range.read) { const ids = this.highReadId.get(page); if (ids) ids[ea & 0xfff] = 0; }
        if (range.write) { const ids = this.highWriteId.get(page); if (ids) ids[ea & 0xfff] = 0; }
      }
      if (range.mirror === 0 || m === range.mirror) break;
    }
  }

  private mapRange(r: InstalledRange): void {
    const { rom, registry, dataWidth, regions, endianness } = this.mapping;
    const size = r.end - r.start + 1;
    let read: ReadHandler | null = null;
    let write: WriteHandler | null = null;
    let wordRead: WordReadHandler | null = null;
    let wordWrite: WordWriteHandler | null = null;
    // Set beside a `read`/`write` that only indexes storage (directReads/directWrites).
    let directRead: { bytes: ArrayLike<number>; start: number } | undefined;
    let directReadHandler: ReadHandler | null = null;
    let directWrite: { bytes: Uint8Array; start: number } | undefined;
    let directWriteHandler: WriteHandler | null = null;
    // A byte-lane device is wired to one half of the bus. A full-width byte
    // handler is different: both lanes reach consecutive device offsets,
    // as with the K051960's byte-addressed sprite RAM on a 68000.
    const lane = dataWidth === 16 && isByteLane(r.umask) ? r.umask : undefined;
    const byteHandler = dataWidth === 16 && r.handlerWidth === 8;
    const littleEndian = dataWidth === 16 && endianness === 'little';
    // A bank window is storage, so its handler is byte-addressed at every
    // bus width, exactly like the rom and ram ranges beside it. Only a MAME
    // device handler is native to the bus and indexed by word.
    const adaptRead = (h: ReadHandler): ReadHandler =>
      r.bank ? h
        : lane !== undefined ? laneReadHandler(h, lane, littleEndian, this.unmapByte)
        : byteHandler ? h
        : dataWidth === 16 ? wordReadHandler(h, littleEndian)
          : h;
    const adaptWordRead = (h: ReadHandler): WordReadHandler | null =>
      r.bank ? (dataWidth === 16 ? (a, off) => ((h(a, off) << 8) | h(a, off + 1)) & 0xffff : null)
        : lane !== undefined ? laneWordReadHandler(h, lane, littleEndian, this.unmapByte)
        : byteHandler ? (a, off) => ((h(a, off) << 8) | h(a, off + 1)) & 0xffff
        : dataWidth === 16 ? (a, off) => {
            const value = h(a, off >>> 1, 0xffff) & 0xffff;
            return littleEndian ? ((value & 0xff) << 8) | (value >>> 8) : value;
          }
          : null;
    const adaptWrite = (h: WriteHandler): WriteHandler =>
      r.bank ? h
        : lane !== undefined ? laneWriteHandler(h, lane, littleEndian)
        : byteHandler ? h
        : dataWidth === 16 ? wordWriteHandler(h, littleEndian)
          : h;
    const adaptWordWrite = (h: WriteHandler): WordWriteHandler | null =>
      r.bank
        ? (dataWidth === 16
          ? (a, off, data) => {
            h(a, off, (data >>> 8) & 0xff, 0xffff);
            h(a, off + 1, data & 0xff, 0xffff);
          }
          : null)
        : lane !== undefined ? laneWordWriteHandler(h, lane, littleEndian)
        : byteHandler ? (a, off, data) => {
          h(a, off, (data >>> 8) & 0xff, LANE_MEM_MASK);
          h(a + 1, off + 1, data & 0xff, LANE_MEM_MASK);
        }
        : dataWidth === 16 ? (a, off, data) => {
            const value = littleEndian
              ? ((data & 0xff) << 8) | ((data >>> 8) & 0xff)
              : data;
            h(a, off >>> 1, value & 0xffff, 0xffff);
          }
          : null;

    if (r.kind === 'rom') {
      const rangeRom = r.bytes ?? (r.region ? regions?.[r.region] : rom);
      if (!rangeRom) throw new Error(`missing ROM region: ${r.region}`);
      // offset-based so mirror images read the same region bytes
      read = (_a, off) => rangeRom[(r.romOffset ?? r.start) + off];
      directRead = { bytes: rangeRom, start: r.romOffset ?? r.start };
      directReadHandler = read;
      // Both bytes of a word, in the bus's big-endian view as every word
      // function answers: on a 16-bit bus a ROM word read was two byte
      // reads, and the TMS34010 fetches every opcode from ROM.
      if (dataWidth === 16) {
        const romBase = r.romOffset ?? r.start;
        wordRead = (_a, off) => ((rangeRom[romBase + off]! << 8) | rangeRom[romBase + off + 1]!) & 0xffff;
      }
    } else if (r.kind === 'ram') {
      // Storage handed in is its owner's, which saves it (a RAM device's).
      const handed = (r as InstalledRange).bytes as Uint8Array | undefined;
      const bytes = handed ?? (r.share
        ? (this.shares[r.share] ??= new Uint8Array(size))
        : new Uint8Array(size));
      if (!r.share && !handed) this.ram.push(bytes);
      if (dataWidth === 16) {
        const words = new Uint16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >>> 1);
        read = (_a, off) => littleEndian
          ? (off & 1 ? words[off >>> 1]! >>> 8 : words[off >>> 1]! & 0xff)
          : (off & 1 ? words[off >>> 1]! & 0xff : words[off >>> 1]! >>> 8);
        // The words are host-order views of the bytes, so on a little-endian
        // bus the byte at an offset is the byte there (the host is little-endian).
        if (littleEndian && new Uint8Array(Uint16Array.of(1).buffer)[0] === 1) {
          directRead = { bytes, start: 0 };
          directReadHandler = read;
        }
        write = (_a, off, d) => {
          const index = off >>> 1;
          words[index] = littleEndian
            ? (off & 1
              ? (words[index]! & 0x00ff) | ((d & 0xff) << 8)
              : (words[index]! & 0xff00) | (d & 0xff))
            : (off & 1
              ? (words[index]! & 0xff00) | (d & 0xff)
              : (words[index]! & 0x00ff) | ((d & 0xff) << 8));
        };
        if (directRead) {
          directWrite = { bytes, start: 0 };
          directWriteHandler = write;
        }
        wordRead = (_a, off) => littleEndian
          ? ((words[off >>> 1]! & 0xff) << 8) | (words[off >>> 1]! >>> 8)
          : words[off >>> 1]!;
        wordWrite = (_a, off, data) => {
          words[off >>> 1] = littleEndian
            ? ((data & 0xff) << 8) | ((data >>> 8) & 0xff)
            : data & 0xffff;
        };
      } else {
        read = (_a, off) => bytes[off];
        write = (_a, off, d) => { bytes[off] = d; };
      }
      // a RAM range may still have a write handler override (e.g. videoram_w)
      if (r.write) {
        const h = countedWrite(registry.write[r.write], r);
        if (!h) throw new Error(`missing write handler: ${r.write}`);
        const adapted = adaptWrite(h);
        const ramWrite = write!;
        const ramWordWrite = wordWrite;
        write = r.writeHandlerOwnsRam
          ? adapted
          : (a, off, d) => { ramWrite(a, off, d); adapted(a, off, d); };
        if (dataWidth === 16) {
          const handlerWordWrite = adaptWordWrite(h)!;
          wordWrite = r.writeHandlerOwnsRam
            ? handlerWordWrite
            : (a, off, data) => {
              ramWordWrite!(a, off, data);
              handlerWordWrite(a, off, data);
            };
        }
      }
      // MAME permits different mappings for the two directions in one
      // fluent range, for example `.portr("IN0").writeonly().share(...)`.
      // The share owns writes there, while reads must still reach IN0.
      if (r.read) {
        const h = countedRead(registry.read[r.read], r);
        if (!h) throw new Error(`missing read handler: ${r.read}`);
        read = adaptRead(h);
        wordRead = adaptWordRead(h);
      }
    }
    if (r.kind === 'handler' || (r.kind !== 'ram' && (r.read || r.write))) {
      if (r.read) {
        const h = countedRead(registry.read[r.read], r);
        if (!h) throw new Error(`missing read handler: ${r.read}`);
        read = adaptRead(h);
        wordRead = adaptWordRead(h);
      }
      if (r.write) {
        const h = countedWrite(registry.write[r.write], r);
        if (!h) throw new Error(`missing write handler: ${r.write}`);
        write = adaptWrite(h);
        wordWrite = adaptWordWrite(h);
      }
    }
    if (r.writeOnly && !r.read) read = null;
    if (r.readOnly && !r.write) write = null;

    // Two byte-lane ranges over the same addresses, one per lane, are one
    // 16-bit mapping in MAME: a byte access reaches the handler wired to its
    // own lane, a word access gets its high byte from one and its low byte
    // from the other. Installed one after the other, the second replaced the
    // first: Spy Hunter's Cheap Squeak Deluxe maps its PIA on both lanes
    // (`umask16(0xff00)` for Spy Hunter, `umask16(0x00ff)` for Turbo Tag),
    // so its 68000 read the high lane through the low-lane handler, failed
    // its PIA self-test and never played the music.
    if (lane !== undefined && r.kind === 'handler') {
      const key = `${r.start}:${r.end}:${r.mirror ?? 0}:${r.select ?? 0}:${r.viewTag ?? ''}:${r.viewEntry ?? 0}`;
      const own = { lane, read, write, wordRead, wordWrite };
      const other = this.laneRanges.get(key);
      if (other && other.lane !== lane) {
        const mine = byteLane(lane, littleEndian);
        const myWord = mine === 0 ? 0xff00 : 0x00ff;
        if (read && other.read) {
          const ours = read;
          const theirs = other.read;
          read = (address, offset) => (address & 1) === mine ? ours(address, offset) : theirs(address, offset);
        } else read ??= other.read;
        if (wordRead && other.wordRead) {
          const ours = wordRead;
          const theirs = other.wordRead;
          wordRead = (address, offset) => (ours(address, offset) & myWord) | (theirs(address, offset) & ~myWord & 0xffff);
        } else wordRead ??= other.wordRead;
        // Each lane's write handler already ignores the other lane; the
        // range mapped first is written first, in map order.
        if (write && other.write) {
          const ours = write;
          const theirs = other.write;
          write = (address, offset, data, mask) => { theirs(address, offset, data, mask); ours(address, offset, data, mask); };
        } else write ??= other.write;
        if (wordWrite && other.wordWrite) {
          const ours = wordWrite;
          const theirs = other.wordWrite;
          wordWrite = (address, offset, data) => { theirs(address, offset, data); ours(address, offset, data); };
        } else wordWrite ??= other.wordWrite;
      }
      this.laneRanges.set(key, own);
    }

    if ((read && this.readFns.length > 255) || (write && this.writeFns.length > 255)) this.compactHandlers();
    // Only while `read`/`write` is still the storage's own: a handler, a lane
    // merge or writeonly()/readonly() replaced it otherwise.
    if (directRead && read && directReadHandler === read) this.directReads.set(read, directRead);
    if (directWrite && write && directWriteHandler === write) this.directWrites.set(write, directWrite);
    const readIdx = read ? this.readFns.push(read) - 1 : 0;
    const writeIdx = write ? this.writeFns.push(write) - 1 : 0;
    if (wordRead && readIdx) this.wordReadFns[readIdx] = wordRead;
    if (wordWrite && writeIdx) this.wordWriteFns[writeIdx] = wordWrite;
    if (readIdx > 255 || writeIdx > 255) throw new Error('too many bus handlers');

    const mirror = r.mirror ?? 0;
    if (r.viewTag) {
      if (r.end > 0xffff || (r.end | mirror) > 0xffff) {
        throw new Error(`memory view ${r.viewTag} exceeds the 16-bit generated bus`);
      }
      this.viewMappings.push({
        tag: r.viewTag,
        entry: r.viewEntry ?? 0,
        start: r.start,
        end: r.end,
        mirror,
        readIdx,
        writeIdx,
        read: Boolean(read),
        write: Boolean(write),
      });
      if (!this.activeViews.has(r.viewTag)) this.activeViews.set(r.viewTag, 0);
      return;
    }
    // Apply the range at every mirror/select image. Mirror bits disappear
    // from the handler offset; select bits remain (MAME's `.select(mask)`),
    // which is how sparsely decoded control latches receive high offset bits.
    for (let m = 0; ; m = (m - mirror) & mirror) {
      const select = r.select ?? 0;
      for (let s = 0; ; s = (s - select) & select) {
        const base = (r.start | m) & this.addressMask;
        for (let a = r.start; a <= r.end; a++) {
          const ea = (a | m | s) & this.addressMask;
          if (ea <= 0xffff) {
            if (read) {
              this.readId[ea] = readIdx;
              this.base[ea] = (this.base[ea] & 0xffff0000) | base;
            }
            if (write) {
              this.writeId[ea] = writeIdx;
              this.base[ea] = (this.base[ea] & 0x0000ffff) | (base << 16);
            }
            continue;
          }
          const page = ea >>> 12;
          const offset = ea & 0xfff;
          if (read) {
            const ids = this.highReadId.get(page) ?? new Uint8Array(0x1000);
            const bases = this.highReadBase.get(page) ?? new Uint32Array(0x1000);
            ids[offset] = readIdx;
            bases[offset] = base;
            this.highReadId.set(page, ids);
            this.highReadBase.set(page, bases);
          }
          if (write) {
            const ids = this.highWriteId.get(page) ?? new Uint8Array(0x1000);
            const bases = this.highWriteBase.get(page) ?? new Uint32Array(0x1000);
            ids[offset] = writeIdx;
            bases[offset] = base;
            this.highWriteId.set(page, ids);
            this.highWriteBase.set(page, bases);
          }
        }
        if (select === 0 || s === select) break;
      }
      if (mirror === 0 || m === mirror) break;
    }
    }

  /**
   * Drop the handlers no address decodes to any more and renumber the rest.
   * A space remapped while it runs installs over itself again and again:
   * System 16B's 315-5195 mapper unmaps the whole 68000 space and installs
   * every region afresh on each write to its region registers, a dozen
   * handlers each time, where the decode tables index at most 255.
   */
  private compactHandlers(): void {
    const compact = <F, W>(
      fns: F[],
      words: (W | undefined)[],
      tables: Uint8Array[],
      views: number[],
    ): { fns: F[]; words: (W | undefined)[]; renumber: Uint8Array } => {
      const used = new Uint8Array(256);
      used[0] = 1;
      for (const table of tables) for (let index = 0; index < table.length; index++) used[table[index]!] = 1;
      for (const id of views) used[id] = 1;
      const renumber = new Uint8Array(256);
      const kept: F[] = [];
      const keptWords: (W | undefined)[] = [];
      for (let id = 0; id < fns.length; id++) {
        if (!used[id]) continue;
        renumber[id] = kept.length;
        if (words[id]) keptWords[kept.length] = words[id];
        kept.push(fns[id]!);
      }
      for (const table of tables) for (let index = 0; index < table.length; index++) table[index] = renumber[table[index]!]!;
      return { fns: kept, words: keptWords, renumber };
    };
    const readTables = [this.readId, ...(this.baseReadId ? [this.baseReadId] : []), ...this.highReadId.values()];
    const writeTables = [this.writeId, ...(this.baseWriteId ? [this.baseWriteId] : []), ...this.highWriteId.values()];
    const reads = compact(this.readFns, this.wordReadFns, readTables, this.viewMappings.map(view => view.readIdx));
    const writes = compact(this.writeFns, this.wordWriteFns, writeTables, this.viewMappings.map(view => view.writeIdx));
    for (const view of this.viewMappings) {
      view.readIdx = reads.renumber[view.readIdx]!;
      view.writeIdx = writes.renumber[view.writeIdx]!;
    }
    this.readFns = reads.fns;
    this.writeFns = writes.fns;
    this.wordReadFns.length = 0;
    this.wordWriteFns.length = 0;
    reads.words.forEach((word, id) => { if (word) this.wordReadFns[id] = word; });
    writes.words.forEach((word, id) => { if (word) this.wordWriteFns[id] = word; });
    this.lastReadPage = -1;
    this.forgetDirectPages();
    this.lastWritePage = -1;
    if (this.readFns.length > 255 || this.writeFns.length > 255) throw new Error('too many bus handlers');
  }

  /** Save-state roots (machine-state.ts): the view selection; the overlays derive from it. */
  stateKeys(): readonly string[] {
    return ['activeViews', 'ram'];
  }

  stateRestored(): void {
    this.lastReadPage = -1;
    this.forgetDirectPages();
    this.lastWritePage = -1;
    this.rebuildViews();
  }

  /** Select a MAME memory_view entry and atomically refresh its address overlays. */
  selectView(tag: string, entry: number): number {
    if (!this.activeViews.has(tag)) return entry;
    this.activeViews.set(tag, entry);
    this.rebuildViews();
    return entry;
  }

  private rebuildViews(): void {
    if (!this.baseReadId || !this.baseWriteId || !this.baseAddresses) return;
    this.lastReadPage = -1;
    this.forgetDirectPages();
    this.lastWritePage = -1;
    this.readId.set(this.baseReadId);
    this.writeId.set(this.baseWriteId);
    this.base.set(this.baseAddresses);
    for (const mapping of this.viewMappings) {
      if (this.activeViews.get(mapping.tag) !== mapping.entry) continue;
      for (let mirror = 0; ; mirror = (mirror - mapping.mirror) & mapping.mirror) {
        const rangeBase = mapping.start | mirror;
        for (let address = mapping.start; address <= mapping.end; address++) {
          const effective = address | mirror;
          if (mapping.read) {
            this.readId[effective] = mapping.readIdx;
            this.base[effective] = (this.base[effective] & 0xffff0000) | rangeBase;
          }
          if (mapping.write) {
            this.writeId[effective] = mapping.writeIdx;
            this.base[effective] = (this.base[effective] & 0x0000ffff) | (rangeBase << 16);
          }
        }
        if (mapping.mirror === 0 || mirror === mapping.mirror) break;
      }
    }
  }

  read = (addr: number): number => {
    addr &= this.addressMask;
    if (this.accessTaps.length) this.tap(addr, false);
    if (addr <= 0xffff) {
      return this.readFns[this.readId[addr]](addr, addr - (this.base[addr] & 0xffff)) & 0xff;
    }
    this.lookup(addr, false);
    return this.readFns[this.lookupId](addr, addr - this.lookupBase) & 0xff;
  };

  read16be = (addr: number): number => {
    addr &= this.addressMask;
    // The tap bookkeeping below costs an exception frame on every access; a
    // board with no taps installed cannot need it.
    if (!this.accessTaps.length) return this.read16beUntapped(addr);
    this.tap(addr, false);
    this.tapDepth++;
    try {
      return this.read16beUntapped(addr);
    } finally {
      this.tapDepth--;
    }
  };

  private read16beUntapped(addr: number): number {
    this.lookup(addr, false);
    const id = this.lookupId;
    const base = this.lookupBase;
    this.lookup((addr + 1) & this.addressMask, false);
    const direct = id === this.lookupId && base === this.lookupBase
      ? this.wordReadFns[id]
      : undefined;
    return direct
      ? direct(addr, addr - base) & 0xffff
      : ((this.read(addr) << 8) | this.read(addr + 1)) & 0xffff;
  }

  /**
   * The little-endian word, for a 16-bit space MAME declares ENDIANNESS_LITTLE
   * (the V30's, the TMS34010's): one call to a word handler when both bytes
   * land in it, else the two bytes, low first.
   */
  read16le = (addr: number): number => {
    addr &= this.addressMask;
    // As read16be: the tap bookkeeping costs an exception frame on every
    // access, and the TMS34010 fetches every opcode through here.
    if (!this.accessTaps.length) {
      // An aligned word of a page that is plain storage: its two bytes.
      if ((addr & 1) === 0) {
        const page = addr >>> 12;
        if (page === this.directPageNumber) {
          const at = addr + this.directDelta;
          return (this.directBytes[at]! | (this.directBytes[at + 1]! << 8)) & 0xffff;
        }
        if (page === this.directPageNumber2) {
          const at = addr + this.directDelta2;
          return (this.directBytes2[at]! | (this.directBytes2[at + 1]! << 8)) & 0xffff;
        }
      }
      return this.read16leUntapped(addr);
    }
    this.tap(addr, false);
    this.tapDepth++;
    try {
      return this.read16leUntapped(addr);
    } finally {
      this.tapDepth--;
    }
  };

  private read16leUntapped(addr: number): number {
    if (!this.accessTaps.length && (addr & 1) === 0) {
      const page = addr >>> 12;
      const direct = this.directPage(page);
      if (direct) {
        this.directPageNumber2 = this.directPageNumber;
        this.directBytes2 = this.directBytes;
        this.directDelta2 = this.directDelta;
        this.directPageNumber = page;
        this.directBytes = direct.bytes;
        this.directDelta = direct.delta;
        const at = addr + direct.delta;
        return (direct.bytes[at]! | (direct.bytes[at + 1]! << 8)) & 0xffff;
      }
    }
    // Both bytes in one high page: one page lookup, not two. A TMS34010's
    // whole space is high, and most of its words are aligned.
    if (addr > 0xffff && (addr & 0xfff) !== 0xfff) {
      const page = addr >>> 12;
      if (page !== this.lastReadPage) {
        this.lastReadPage = page;
        this.lastReadIds = this.highReadId.get(page);
        this.lastReadBases = this.highReadBase.get(page);
      }
      const ids = this.lastReadIds;
      if (ids !== undefined) {
        const offset = addr & 0xfff;
        const id = ids[offset]!;
        const base = this.lastReadBases![offset]!;
        const direct = id === ids[offset + 1] && base === this.lastReadBases![offset + 1] ? this.wordReadFns[id] : undefined;
        if (direct) {
          const word = direct(addr, addr - base) & 0xffff;
          return ((word & 0xff) << 8) | (word >>> 8);
        }
      }
    }
    this.lookup(addr, false);
    const id = this.lookupId;
    const base = this.lookupBase;
    this.lookup((addr + 1) & this.addressMask, false);
    const direct = id === this.lookupId && base === this.lookupBase ? this.wordReadFns[id] : undefined;
    if (!direct) return (this.read(addr) | (this.read(addr + 1) << 8)) & 0xffff;
    // Word functions answer in the big-endian view on every bus (a
    // little-endian one swaps inside them, as read16be relies on), so the
    // little-endian word is that one swapped.
    const word = direct(addr, addr - base) & 0xffff;
    return ((word & 0xff) << 8) | (word >>> 8);
  }

  /** The little-endian word written: one word handler call, or two bytes, low first. */
  write16le = (addr: number, data: number): void => {
    addr &= this.addressMask;
    if (!this.accessTaps.length) {
      if ((addr & 1) === 0) {
        const page = addr >>> 12;
        if (page === this.directWritePageNumber) {
          const at = addr + this.directWriteDelta;
          this.directWriteBytes[at] = data & 0xff;
          this.directWriteBytes[at + 1] = (data >>> 8) & 0xff;
          return;
        }
        if (page === this.directWritePageNumber2) {
          const at = addr + this.directWriteDelta2;
          this.directWriteBytes2[at] = data & 0xff;
          this.directWriteBytes2[at + 1] = (data >>> 8) & 0xff;
          return;
        }
      }
      this.write16leUntapped(addr, data);
      return;
    }
    this.tap(addr, true);
    this.tapDepth++;
    try {
      this.write16leUntapped(addr, data);
    } finally {
      this.tapDepth--;
    }
  };

  private write16leUntapped(addr: number, data: number): void {
    if (!this.accessTaps.length && (addr & 1) === 0) {
      const page = addr >>> 12;
      const direct = this.directWritePage(page);
      if (direct) {
        this.directWritePageNumber2 = this.directWritePageNumber;
        this.directWriteBytes2 = this.directWriteBytes;
        this.directWriteDelta2 = this.directWriteDelta;
        this.directWritePageNumber = page;
        this.directWriteBytes = direct.bytes;
        this.directWriteDelta = direct.delta;
        const at = addr + direct.delta;
        direct.bytes[at] = data & 0xff;
        direct.bytes[at + 1] = (data >>> 8) & 0xff;
        return;
      }
    }
    this.lookup(addr, true);
    const id = this.lookupId;
    const base = this.lookupBase;
    this.lookup((addr + 1) & this.addressMask, true);
    const direct = id === this.lookupId && base === this.lookupBase ? this.wordWriteFns[id] : undefined;
    if (direct) {
      direct(addr, addr - base, ((data & 0xff) << 8) | ((data >>> 8) & 0xff));
      return;
    }
    this.write(addr, data);
    this.write(addr + 1, data >>> 8);
  }

  /** MAME reads a 68000 long as two word accesses, and taps it as two. */
  read32be = (addr: number): number =>
    ((this.read16be(addr) << 16) | this.read16be(addr + 2)) >>> 0;

  write = (addr: number, data: number): void => {
    addr &= this.addressMask;
    if (this.accessTaps.length) this.tap(addr, true);
    if (addr <= 0xffff) {
      this.writeFns[this.writeId[addr]](addr, addr - (this.base[addr] >>> 16), data & 0xff);
      return;
    }
    this.lookup(addr, true);
    this.writeFns[this.lookupId](addr, addr - this.lookupBase, data & 0xff);
  };

  write16be = (addr: number, data: number): void => {
    addr &= this.addressMask;
    if (this.accessTaps.length) this.tap(addr, true);
    this.tapDepth++;
    try {
      this.write16beUntapped(addr, data);
    } finally {
      this.tapDepth--;
    }
  };

  write32be = (addr: number, data: number): void => {
    this.write16be(addr, (data >>> 16) & 0xffff);
    this.write16be(addr + 2, data & 0xffff);
  };

  private write16beUntapped(addr: number, data: number): void {
    this.lookup(addr, true);
    const id = this.lookupId;
    const base = this.lookupBase;
    this.lookup((addr + 1) & this.addressMask, true);
    const direct = id === this.lookupId && base === this.lookupBase
      ? this.wordWriteFns[id]
      : undefined;
    if (direct) {
      direct(addr, addr - base, data & 0xffff);
      return;
    }
    this.write(addr, data >>> 8);
    this.write(addr + 1, data);
  }

  /**
   * The handler id and window base decoding one address, left in
   * `lookupId`/`lookupBase`.
   *
   * Scratch fields rather than a returned object: a word access looks up both
   * halves, and allocating two records per access was a fifth of a Mortal
   * Kombat frame -- its whole address space decodes through the high pages.
   */
  private lookupId = 0;
  private lookupBase = 0;

  private lookup(addr: number, write: boolean): void {
    if (addr <= 0xffff) {
      this.lookupId = write ? this.writeId[addr]! : this.readId[addr]!;
      this.lookupBase = write ? this.base[addr]! >>> 16 : this.base[addr]! & 0xffff;
      return;
    }
    const page = addr >>> 12;
    const offset = addr & 0xfff;
    if (write) {
      if (page !== this.lastWritePage) {
        this.lastWritePage = page;
        this.lastWriteIds = this.highWriteId.get(page);
        this.lastWriteBases = this.highWriteBase.get(page);
      }
      this.lookupId = this.lastWriteIds === undefined ? 0 : this.lastWriteIds[offset] ?? 0;
      this.lookupBase = this.lastWriteBases === undefined ? 0 : this.lastWriteBases[offset] ?? 0;
      return;
    }
    if (page !== this.lastReadPage) {
      this.lastReadPage = page;
      this.lastReadIds = this.highReadId.get(page);
      this.lastReadBases = this.highReadBase.get(page);
    }
    this.lookupId = this.lastReadIds === undefined ? 0 : this.lastReadIds[offset] ?? 0;
    this.lookupBase = this.lastReadBases === undefined ? 0 : this.lastReadBases[offset] ?? 0;
  }

  /** io space: unused on this board family */
  in = (_port: number): number => OPEN_BUS;
  out = (_port: number, _data: number): void => { /* unused */ };
  /**
   * Atomic word access to the io space, installed only when the CPU declares
   * a 16-bit one. Left undefined otherwise so a core that has no such space
   * keeps taking the byte path rather than silently widening its accesses.
   */
  in16be?: (port: number) => number;
  out16be?: (port: number, data: number) => void;
  in16le?: (port: number) => number;
  out16le?: (port: number, data: number) => void;
  /** The driver's AS_DATA map, installed only where it gives one (the i8751's MOVX space). */
  dataRead?: (address: number) => number;
  dataWrite?: (address: number, data: number) => void;
}
