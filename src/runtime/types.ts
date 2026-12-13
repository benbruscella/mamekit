// Shared runtime contracts. Everything in src/runtime is hardware-neutral;
// machine and hardware behavior is generated from MAME source.

/** Loaded ROM regions, keyed by MAME region tag ("maincpu", "gfx1", "proms", ...). */
export type Regions = Record<string, Uint8Array>;

/**
 * A board video renderer. Native (pre-rotation) resolution; the shell applies
 * screen rotation (ROT90 etc.) when blitting.
 */
export interface VideoRenderer {
  readonly width: number;    // native visible width  (galaga: 288)
  readonly height: number;   // native visible height (galaga: 224)
  /** Render one full frame as packed ABGR (canvas ImageData byte order). */
  render(frame: Uint32Array): void;
  /** Render one native raster line when MAME requests scanline updates. */
  renderLine?(frame: Uint32Array, line: number): void;
  /** Called once per vblank to latch per-frame state (starfield scroll, etc). */
  vblank(): void;
  /**
   * Called when the vblank ends: MAME's `screen_device::vblank_end`, where
   * the screen's own frame_number() counts.
   */
  vblankEnd?(): void;
}

/** Active-low raw input port state, updated by the shell from DOM events. */
export interface InputPorts {
  /** read the current byte for a port tag ("IN0", "IN1", "DSWA", "DSWB") */
  read(tag: string): number;
  /** Whether the machine declares this port (a slot card may declare its own). */
  has?(tag: string): boolean;
  /**
   * MAME's coin lockout, bit n for IPT_COIN(n+1): a locked-out coin reads as
   * released, as ioport.cpp does with -coin_lockout on.
   */
  setCoinLockout?(locked: number): void;
}

// ---------------------------------------------------------------------------
// board contracts shared by the shell and generated machine composition
// ---------------------------------------------------------------------------

import type { BoardConfig } from '../ir/host-config.ts';
import type { SoundMixerControl } from '../hardware/sound-runtime.ts';
export type { BoardConfig, CpuSpec } from '../ir/host-config.ts';
export type { SoundMixerControl } from '../hardware/sound-runtime.ts';


export interface BoardSinks {
  /**
   * Sound register write, forwarded to the audio worklet. `frac` is the write's position within the current video
   * frame (0..1, e.g. scanline/vtotal): boards emulate a whole frame in one
   * burst, so without it every write lands at the same instant and fast SFX
   * sweeps quantize into chirpy stair-steps. Pass it whenever known.
   *
   * On a stereo board each mixed sample (`stream.pcm`) also carries its left
   * and right: `data` stays the mono mix, the mean of MAME's speaker channels.
   */
  soundWrite: (offset: number, data: number, frac?: number, method?: string, left?: number, right?: number) => void;
  /**
   * Stream devices whose own rendered samples are also reported, one
   * `<tag>.stream` write a sample: an acceptance gate on one chip of a mix (a
   * TMS5220C's speech under a YM2151's music). The browser asks for none.
   */
  observeStreams?: readonly string[];
  /**
   * Every stream update of every sound device: its tag, its own rate and
   * each output's samples, before anything mixes or resamples them. For a
   * diagnostic run that sets them beside MAME's (`mamekit levels --chips`).
   */
  streamSamples?: (tag: string, rate: number, outputs: readonly Float64Array[], count: number) => void;
  /**
   * Every netlist solve until `until` seconds: its time, its next step and
   * its nets' voltages, one line each, in the form the instrumented MAME's
   * MAMEKIT_NETLIST writes (`mamekit levels --solves`).
   */
  netlistSolves?: NetlistSolveSink;
  /**
   * MAME's `sound_manager::system_mute`: the machine silences every speaker
   * (Frogger's and Scramble's "sound disable" bit). `frac` is where in the
   * frame it took effect, as for `soundWrite`.
   */
  mute?: (muted: boolean, frac?: number) => void;
}

export interface BoardSnapshot {
  frame: number;
  cpus: {
    tag: string;
    pc: number;
    sp: number;
    halted: boolean;
    held?: boolean;
    cycles?: number;
  }[];
  /** current credit count when the board tracks one (shown in the status line) */
  credits?: number;
  [extra: string]: unknown;
}

/** A composed machine: CPUs + devices + video, stepped one frame at a time. */
export interface CassetteMedia {
  tag: string;
  /** MAME's name for the deck ("Commodore 1530 Datassette", "Cassette"). */
  deck?: string;
  extensions: string[];
  mount(extension: string, bytes: Uint8Array): void;
  play(): void;
  stop(): void;
  rewind(): void;
  /** tape position in seconds */
  position(): number;
  /** mounted image length in seconds, 0 with nothing mounted */
  length(): number;
  /** the transport is in PLAY; the computer's motor line decides whether tape moves */
  playing(): boolean;
  /** the computer is driving the motor */
  motorOn(): boolean;
}

/** A disk drive the host can put a disk in: the drive is generated, the disk is the visitor's. */
export interface DiskMedia {
  tag: string;
  extensions: string[];
  /**
   * Insert a disk image (replacing any disk already in the drive). `features`
   * are its software-list part's, when it came from one: a list can mark a
   * disk write protected, as some protection schemes need.
   */
  mount(extension: string, bytes: Uint8Array, name?: string, features?: Readonly<Record<string, string>>): void;
  eject(): void;
  /** A disk is in the drive. */
  loaded(): boolean;
  /** The spindle motor is running: the drive is reading or writing. */
  spinning(): boolean;
  /** The head's position, in whole tracks from 1 as a DOS counts them. */
  track(): number;
  /** Tracks the drive can reach, counted the same way. */
  trackCount(): number;
}

/**
 * An image device that loads a file into the machine itself: MAME's
 * quickload. There is no transport to work -- the file goes straight into
 * memory once the device's own delay has run out (the C64's is three seconds,
 * time for BASIC to come up first).
 */
export interface QuickloadMedia {
  tag: string;
  /** MAME's image_type_name: "quickload", or "snapshot" for a machine-state file. */
  medium?: string;
  /** MAME's name for the device ("Quickload", "Snapshot"). */
  deck?: string;
  extensions: string[];
  /** Hand the device a file; `name` is what MAME would call its basename. */
  mount(extension: string, bytes: Uint8Array, name?: string): void;
  /** Mounted, and the device has not loaded it yet. */
  pending(): boolean;
  /** Why the last load was refused, as the device reported it. */
  error(): string | undefined;
}

export interface Board {
  media?(): CassetteMedia[];
  disks?(): DiskMedia[];
  quickloads?(): QuickloadMedia[];
  readonly fbWidth: number;
  readonly fbHeight: number;
  frame(fb: Uint32Array): void;
  reset(): void;
  snapshot(): BoardSnapshot;
  /** progress through the frame being emulated, 0..1; 1 between frames */
  frameFraction?(): number;
  /** The whole machine, restorable by `load()` into a board of the same game and ROM set. */
  save(): MachineState;
  /** Write a `save()` back in place; throws, changing nothing further, if any part cannot be matched. */
  load(state: MachineState): void;
  /**
   * The memory MAME would carry between sessions: every share or region an
   * `NVRAM` device declares, live (writes land in the machine). A board with
   * no such device answers an empty list.
   */
  persistentMemory(): PersistentMemory[];
  /**
   * Byte access to one CPU's address space or to a board share, the way the
   * hiscore plugin addresses memory (`cpu.spaces[space]:read_u8`). Reads
   * and writes go through the bus, so a mapped handler answers as it would
   * for the CPU. Undefined when the board has no such CPU, space or share.
   */
  memory(row: { cpu: string; space?: string; share?: string }): MemoryAccess | undefined;
  /**
   * Each mounted image's battery as MAME writes it at exit
   * (device_image_interface::battery_save from the device's own call_unload):
   * a cartridge's save RAM, by the device holding it and the image's name.
   * Read back at the next boot through BoardImage.battery.
   */
  batteries(): BatteryImage[];
  /** Host-side studio mixer and optional netlist circuit workbench for this board. */
  soundMixer?(): SoundMixerControl | undefined;
  /** Read-only live hardware telemetry & MAME source provenance for the Glass Cabinet. */
  inspect?(): BoardInspection;
}

/** Read-only live snapshot of a running board's silicon, memory, and MAME provenance. */
export interface BoardInspection {
  readonly frame: number;
  readonly seconds: number;
  readonly driverFile?: string;
  readonly cpus: readonly {
    readonly tag: string;
    readonly type: string;
    readonly clock: number;
    readonly pc: number;
    readonly sp: number;
    readonly halted: boolean;
    readonly held: boolean;
    readonly cycles: number;
  }[];
  readonly devices: readonly {
    readonly tag: string;
    readonly type: string;
    readonly clock?: number;
    readonly source?: { readonly file: string; readonly line: number };
  }[];
  readonly addressMaps: readonly {
    readonly cpu: string;
    readonly ranges: readonly {
      readonly start: number;
      readonly end: number;
      readonly kind: string;
      readonly share?: string;
      readonly read?: string;
      readonly write?: string;
    }[];
  }[];
  readonly shares: readonly {
    readonly tag: string;
    readonly bytes: Uint8Array;
  }[];
  readonly handlers: readonly {
    readonly id: string;
    readonly ownerClass: string;
    readonly method: string;
    readonly source?: { readonly file: string; readonly line: number };
  }[];
  readonly video: {
    readonly width: number;
    readonly height: number;
    readonly refresh: number;
    readonly vector?: boolean;
    readonly source?: { readonly file: string; readonly line: number };
  };
}

/** One image's battery: the device that holds it, the image's name, the bytes battery_save was handed. */
export interface BatteryImage {
  tag: string;
  name: string;
  bytes: Uint8Array;
}

/** One battery-backed memory the board composed, by the MAME tag that declared it. */
export interface PersistentMemory {
  kind: 'share' | 'region';
  tag: string;
  bytes: Uint8Array;
}

export interface MemoryAccess {
  read(address: number): number;
  write(address: number, value: number): void;
}

/** One run of bytes a game keeps its scores in; see mame/hiscore-dat.ts. */
export interface HiscoreRow {
  cpu: string;
  space?: string;
  share?: string;
  address: number;
  length: number;
  first: number;
  last: number;
  fill?: number;
}

/** The target's hiscore.dat entry, compiled into its config. */
export interface HiscoreTable {
  delaySeconds?: number;
  rows: HiscoreRow[];
}

/**
 * A captured machine (see machine-state.ts). Structured-clone friendly, so
 * IndexedDB stores it as it is; nothing in it is a ROM byte the visitor did
 * not already supply.
 */
export interface MachineState {
  format: 1;
  game: string;
  frame: number;
  /** Regions whose bytes moved since assembly: NVRAM, EEPROM data, decrypted-in-place code. */
  regions: Record<string, Uint8Array>;
  /** Every board share, whole. */
  shares: Record<string, Uint8Array>;
  /** The walked runtime containers. */
  roots: unknown;
}

/** Where a diagnostic run's netlist solves go (`mamekit levels --solves`). */
export interface NetlistSolveSink {
  /** Seconds: solves from `from` (default 0) to `until`. */
  from?: number;
  until: number;
  write(line: string): void;
}
