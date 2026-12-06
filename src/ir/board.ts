// Canonical board intermediate representation.
//
// This is the single contract between MAME source lowering and every consumer:
// the browser runtime, the shell, the acceptance harness, generated reports and
// the artifact closure. It is neutral by construction — it names no browser API
// and no compiler internal, and src/ir imports nothing outside src/ir.
//
// Values here are serialized verbatim into each target's generated board.json.

import { BOARD_IR_SCHEMA_VERSION } from './version.ts';
import type { GeneratedSampleWindow } from './audio-protocol.ts';
import type { GeneratedVideoExecution } from './video-execution.ts';
import type { GeneratedNetlistPlanData } from './netlist-plan.ts';

export interface BoardSourceRef {
  file: string;
  line: number;
  column?: number;
}

/** One decoded address range in a CPU address space. */
export interface RangeSpec {
  start: number;
  end: number;
  mirror?: number;
  /** ROM region supplying this range when it differs from the CPU's primary region. */
  region?: string;
  /** Byte offset in the ROM region corresponding to this range's start. */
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
  /**
   * MAME `.bankr()/.bankw()`: the memory bank this range is a window on.
   *
   * A bank is byte-addressed storage, not a device handler. On a 16-bit bus
   * that distinction is the whole meaning of the range: a native 16-bit
   * handler is indexed by word, a bank by byte, and reading a bank through
   * the word adapter returns every other byte.
   */
  bank?: string;
  /**
   * MAME `.umask16(...)`: the data lines this range's handler is wired to.
   * An 8-bit device on a 16-bit bus answers only on its own byte lane, and
   * the byte is shifted down to the handler's width. Absent means the handler
   * spans the full bus width.
   */
  umask?: number;
  /** This memory range does not accept CPU writes. */
  readOnly?: boolean;
  /** This memory range does not return its stored bytes to the CPU. */
  writeOnly?: boolean;
  /** The MAME write handler explicitly stores this shared RAM byte itself. */
  writeHandlerOwnsRam?: boolean;
  /** MAME memory_view entry that conditionally overlays this range. */
  viewTag?: string;
  viewEntry?: number;
}

export interface GeneratedCallback {
  id: string;
  ownerTag: string;
  signal: string;
  /**
   * The owning device's devcb member, when MAME does not name it after the
   * accessor. `toaplan_dsp_device` declares `halt_callback()` over
   * `m_halt_cb`, and its own handlers raise the line by the member name.
   */
  member?: string;
  slot?: number;
  operation: string;
  targetTag?: string;
  targetClass?: string;
  targetMethod?: string;
  targetPort?: string;
  /**
   * A read devcb a CPU's own space answers (the RP2A03's `apu_read_mem`,
   * `m_program.read_interruptible(offset)`): the space it reads.
   */
  targetSpace?: 'program';
  /** The value a `set_constant` read answers. */
  constant?: number;
  /**
   * MAME `device_delegate` configuration (`set_pri_callback(FUNC(...))`)
   * rather than a devcb the board dispatches: the owning device calls the
   * delegate itself, so composition binds it to the device instead of
   * lowering it to a board connection.
   */
  delegate?: boolean;
  /**
   * A delegate array's element count, when the delegate is one slot of it
   * (`read8smo_delegate::array<5> m_custom_input`): the unset slots answer
   * `isnull()` as MAME's do.
   */
  slots?: number;
  /**
   * Members the delegate's setter assigns besides the delegate, evaluated:
   * `set_custom_input(1, 0x60, ...)` also sets `m_custom_input_mask[1] = 0x60`.
   */
  memberValues?: { member: string; index?: number; value: number; size?: number }[];
  inputLine?: string;
  /** Constant line state supplied by MAME's set_inputline helper. */
  delivery?: CpuLineDelivery;
  periodHz?: number;
  /** The period in attoseconds, as attotime.h truncates it (attotimePeriodAttoseconds). */
  periodAttoseconds?: string;
  /** A periodic TIMER device's start delay in attoseconds (`set_start_delay`, zero without). */
  startDelayAttoseconds?: string;
  periodExpr?: string;
  scanlines?: number[];
  /** TIMER.configure_scanline start and cadence, expanded against screen vtotal. */
  scanlineStart?: number;
  scanlineIncrement?: number;
  /** Palette size, from `palette_device`'s own constructor argument. */
  entries?: number;
  /** The palette's indirect_entries, its constructor's argument after `entries`. */
  indirectEntries?: number;
  /** A screen update that writes palette indices rather than colours. */
  indexed?: boolean;
  /**
   * The generated device whose method the callback names, when a device
   * installed the callback on itself instead of the driver declaring it.
   */
  deviceTag?: string;
  /** Skip a source scanline callback when its PROM lookup is electrically zero. */
  promGate?: { member: string; mask: number };
  /** MAME scheduler::perfect_quantum duration requested by an appended devcb. */
  quantumSeconds?: number;
  transforms?: string[];
  source?: BoardSourceRef;
}

// ---------------------------------------------------------------------------
// Typed effects
//
// A GeneratedCallback is a record of what the MAME source said. It carries C++
// method names, and the runtime used to re-read them: a regex recovered
// `irq0_line_hold` and `nmi_line_pulse`, string comparisons recovered
// INPUT_LINE_NMI, `mute_w` and `flip_screen_set`. A name the runtime failed to
// recognise produced no error — the operation was simply never performed.
//
// A BoardEffect is what the board actually does, resolved during generation.
// The runtime executes effects and never parses a MAME name; an effect the
// compiler cannot resolve fails the build instead of disappearing.
// ---------------------------------------------------------------------------

/**
 * CPU interrupt/control pins, named as pins rather than as MAME methods.
 * `halt` is MAME's scheduler-level INPUT_LINE_HALT, which suspends the
 * processor. `busreq` is a bus request the core answers itself, through its
 * own execute_set_input and BUSACK output, as the Z80's does.
 */
export type CpuLine =
  | 'irq' | 'irq1' | 'irq2' | 'irq3' | 'irq4' | 'irq5' | 'irq6' | 'irq7'
  | 'firq' | 'nmi' | 'reset' | 'halt' | 'busreq'
  /** A line the core names itself (`APU_IRQ_LINE`), carried in `input`, held at its level. */
  | 'core';

/**
 * The host's numbers for MAME's scheduler-level input lines. diexec.h numbers
 * INPUT_LINE_NMI, INPUT_LINE_RESET and INPUT_LINE_HALT from MAX_INPUT_LINES - 3;
 * the runtime keeps them negative, apart from every line a core numbers for
 * itself, and every compiled core, device and board resolves the three names
 * to these. Everything else in diexec.h is read from MAME's source.
 */
export const HOST_INPUT_LINES = {
  INPUT_LINE_NMI: -1,
  INPUT_LINE_RESET: -2,
  INPUT_LINE_HALT: -3,
} as const;

/**
 * How a source drives the pin. MAME's driver_device interrupt generators
 * distinguish these: irqN_line_hold stays asserted until acknowledged,
 * irqN_line_assert leaves the line up, nmi_line_pulse strobes it.
 */
/**
 * How a callback drives a CPU line. `level` is devcb's `set_inputline(tag,
 * line)`: the line follows the data. The others are its valued form,
 * `set_inputline(tag, line, value)`, which sets the line to that value when
 * the (transformed) data is non-zero and does nothing otherwise.
 */
export type CpuLineDelivery = 'hold' | 'assert' | 'pulse' | 'clear' | 'level';

export type BoardEffect =
  /** Drive a CPU interrupt or control pin. */
  | {
    kind: 'cpu-line'; tag: string; line: CpuLine; delivery: CpuLineDelivery;
    /**
     * The core's own input-line constant for a pin the core answers itself
     * (`Z80_INPUT_LINE_BUSREQ`), numbered by the core's header.
     */
    input?: string;
  }
  /**
   * Call a method on a device. `ownerClass` names the MAME class that declares
   * it, because a device may be implemented either as an instantiated
   * generated device or — for composite boards such as timeplt_audio — by the
   * generated handler for that class. The runtime picks whichever exists.
   */
  | { kind: 'device-method'; tag: string; method: string; ownerClass?: string }
  /** Execute a generated handler program. */
  | { kind: 'handler'; handler: string; deviceTag?: string }
  /** Read an input port back to the caller (MAME set_ioport). */
  | { kind: 'port-read'; port: string }
  /**
   * Answer a read devcb from a CPU's own space at the offset the device asks:
   * the RP2A03's `apu_read_mem`, `m_program.read_interruptible(offset)`, which
   * the DMC fetches its samples through.
   */
  | { kind: 'cpu-space-read'; tag: string; space: 'program' }
  /** Answer a read with a fixed value (MAME set_constant). */
  | { kind: 'constant'; value: number }
  /** Board-level video control lowered from MAME's flip_screen helpers. */
  | { kind: 'video-control'; control: 'flip-screen' | 'flip-screen-x' | 'flip-screen-y' }
  /** Audio control routed to the generated sound backend. */
  | { kind: 'audio-control'; tag: string; control: 'mute' | 'enable'; offset?: number }
  /**
   * Register write to a secondary stream device that the generated worklet
   * mixes (junofrst's R2R DAC). The device is not instantiated by the board,
   * so the write is forwarded to the audio sink by name.
   */
  | { kind: 'audio-write'; tag: string; method: string }
  /**
   * MAME `scheduler::perfect_quantum`: interleave every processor finely for
   * this long. A driver appends it to a devcb when the other side of a latch
   * must be given real time as soon as the latch is written, rather than at
   * the next scheduling boundary.
   */
  | { kind: 'perfect-quantum'; seconds: number }
  /** MAME .set_nop(): the board deliberately leaves this output unconnected. */
  | { kind: 'unconnected' };

export type BoardTransform =
  | { kind: 'invert' }
  | { kind: 'mask'; value: number }
  | { kind: 'bit'; bit: number }
  | { kind: 'rshift'; bits: number }
  | { kind: 'lshift'; bits: number };

/**
 * One resolved connection from a source callback to the effect it performs.
 * `callbackId` keeps the MAME provenance a step away rather than duplicating it.
 */
export interface BoardConnection {
  callbackId: string;
  effect: BoardEffect;
  transforms: BoardTransform[];
  source?: BoardSourceRef;
}

/** A constant table lowered from a driver, as JSON holds it. */
export type GeneratedTableValue = number | string | GeneratedTableValue[] | { [field: string]: GeneratedTableValue };

/** The key a type's rendered-as-a-stream variant is registered under. */
export const STREAM_VARIANT_SUFFIX = ':STREAM';

export interface GeneratedDevice {
  id: string;
  tag: string;
  type: string;
  /**
   * This machine renders the device as a compiled stream, its type's stream
   * variant, because its sound is routed into a stream device or a stream
   * device's into it; elsewhere a worklet may play the same type.
   */
  stream?: true;
  /**
   * The inputs other sound devices route into, as a bit mask:
   * device_sound_interface::get_sound_requested_inputs_mask, which a DAC
   * reads to know whether its range is streamed (DAC_INPUT_RANGE_HI/LO).
   */
  soundInputs?: number;
  /** C++ class DEFINE_DEVICE_TYPE binds to this device type. */
  className?: string;
  /** That class and its MAME base classes, most derived first. */
  classHierarchy?: string[];
  /**
   * The class derives from a `device_*image_interface`. A device composed into
   * the board this way has no image mounted, so its `is_loaded()` and
   * `exists()` are false, as MAME's are with nothing on the command line.
   */
  imageInterface?: true;
  /** Owning board device for a device_add_mconfig child. */
  hostTag?: string;
  /**
   * `<class>.device_start`, when the device's class declares one and it
   * lowered. MAME starts a device before the machine runs, and that is where
   * a device derives the constant tables its own methods then read.
   */
  startHandler?: string;
  /** `<class>.device_reset` for a composed device whose methods are board handlers. */
  resetHandler?: string;
  /**
   * The interface overrides a composed slot card answers its bus through
   * (`c1541_device_base.cbm_iec_atn`): the board hands the bus a card object
   * whose methods run these handlers in the card's own scope.
   */
  interfaceHandlers?: string[];
  /**
   * Every data member a composed card's classes declare, by name. The bus a
   * card plugs into may set some of them (`m_bus`, `m_slot`), so they are
   * members of the card's scope that none of its own handlers assign.
   */
  cardMembers?: string[];
  /**
   * The device's own address space 0 over its ROM region, which its
   * `device_rom_interface` reads through (a banked OKI). Absent when it reads
   * its region directly.
   */
  romMap?: GeneratedSampleWindow[];
  member?: string;
  clock?: number;
  /** Setter calls from the machine config: numbers, and tags as strings. */
  /**
   * A table the constructor took is data of its own shape: DISCRETE's node
   * blocks (src/mame/static-aggregate.ts AggregateValue).
   */
  configuration?: { method: string; args: (number | string | (number | string)[] | { rectangle: number[] } | GeneratedTableValue)[] }[];
  /**
   * Delegates the machine configuration binds on this device, by setter:
   * `m_maincpu->set_scanline_ind16_callback(m_video,
   * FUNC(midtunit_video_device::scanline_update))` names the `video` device's
   * `scanline_update`.
   */
  delegates?: { setter: string; tag: string; method: string }[];
  /** Constructor-configured scalar members that are not ordinary setter calls. */
  memberValues?: Record<string, number>;
  /** Constructor-configured shared-pointer member -> board share bindings. */
  memoryShares?: Record<string, string>;
  /**
   * Constructor-configured memory-region member -> board region: a finder the
   * device's constructor re-points at one of its arguments
   * (`m_cpuregion.set_tag(std::forward<T>(cpu_tag))`).
   */
  memoryRegions?: Record<string, string>;
  /**
   * Host-owned storage lowered from source device allocation/configuration.
   * `runs` is what the driver's machine_start leaves in it at power-on, as
   * `[byte, count]` pairs covering every byte (see ram-compiler `ramPowerOn`).
   */
  memoryAllocations?: Record<string, { bytes: number; fill: number; runs?: [number, number][] }>;
  /** Source-declared slot option table/default from the machine config. */
  slotOptions?: string;
  slotDefault?: string;
  /** Machine-config overrides for a device's source-declared address spaces. */
  addressMaps?: { index: number; ranges: RangeSpec[] }[];
  /** Address spaces owned by an executing device rather than a board CPU. */
  addressSpaces?: {
    semantics: GeneratedAddressSpaceSemantics;
    ranges: RangeSpec[];
    globalMask?: number;
  }[];
  source?: BoardSourceRef;
}

export interface GeneratedHandler {
  id: string;
  ownerClass: string;
  method: string;
  parameters?: string;
  body?: string;
  constants?: Record<string, number>;
  program?: GeneratedHandlerProgram;
  source?: BoardSourceRef;
  /** Typed-finder spellings callers reach this handler by (`m_adpcm_sound.write`). */
  finderAliases?: string[];
}

/**
 * MAME framework service calls a generated device may reach directly, spelled
 * as the chain its source writes: `screen().vpos()`.
 *
 * These are not device-to-device links -- there is no target device to resolve
 * -- but services the board binds for every device it composes. The emitter
 * and the runtime both read this list, so a chain one side emits and the other
 * never binds cannot exist. Without it a video device's scanline renderer is
 * declined by codegen and runs interpreted: the TMS9928A's `update_line` calls
 * `screen().vpos()` on its first line, which took the ColecoVision to 17 fps.
 */

/**
 * `tilemap_manager::set_flip_all`, reached as `machine().tilemap()`: the video
 * package binds it for a board's screen update, and the emitter calls it by
 * this name. Donkey Kong's screen update starts with it and runs once per
 * partial update, 224 times a frame, so declining it kept that update
 * interpreted.
 */
export const TILEMAP_SET_FLIP_ALL = 'machine().tilemap().set_flip_all';

/**
 * Board framework calls reached through a two-call chain, each bound by the
 * board under its whole name. `machine().scheduler().perfect_quantum` is the
 * SNES's every APU port write (snes_w_io); declined, all of the 65C816's I/O
 * writes stayed interpreted.
 */
export const VIDEO_FRAMEWORK_CHAIN_CALLS: readonly string[] = [
  TILEMAP_SET_FLIP_ALL,
  'machine().scheduler().perfect_quantum',
];

export const HOST_SERVICE_CALLS: readonly string[] = [
  'machine().sample_rate',
  // The scheduler's clock, bound on every device; a chip that measures time
  // by differencing two readings -- the cassette transport advancing its
  // tape -- reaches it by this name, emitted and interpreted alike.
  'machine().time',
  // MAME's running_machine::rand, the LCG every device shares. The 64H156
  // draws its random flux reversals from it on every bit cell while the drive
  // motor runs, so a gate array left interpreted for want of it ran at a
  // crawl.
  'machine().rand',
  'screen().vpos',
  'screen().hpos',
  'screen().width',
  'screen().height',
  'screen().frame_number',
  'screen().time_until_pos',
  // Custom sprite devices compose against the same priority bitmap as the
  // driver's tilemaps. The host installs the bitmap after device construction,
  // before any screen update can invoke this service.
  'screen().priority',
  // MAME guards a register write with this so a debugger peek changes nothing.
  // It sits at the top of the TMS9928A's `read` and `register_write`, and left
  // the whole port path -- every VRAM byte a game writes -- interpreted.
  'machine().side_effects_disabled',
  // running_machine::phase(): RESET while the board resets, RUNNING after.
  'machine().phase',
  // A device method runs in its caller's time, so a synchronize it posts
  // runs at once and both branches MAME picks between on this answer do the
  // same thing (generated-device binds it). ymfm asks it on every status
  // change: `ymfm_sync_check_interrupts`.
  'machine().scheduler().currently_executing',
  // The interleave a device asks for itself, bound for every device: the
  // Taito SJ security interface's ten microseconds on each status poll.
  'machine().scheduler().perfect_quantum',
  'machine().scheduler().add_quantum',
  // The coin lockouts, which the board binds as machine state (a locked-out
  // coin reads as released). A driver's output latch sets them beside its
  // bank and flip bits: Bubble Bobble's MCU port 1, every write it makes.
  'machine().bookkeeping().coin_lockout_w',
  'machine().bookkeeping().coin_lockout_global_w',
  // The scheduler's clock. Hardware that measures an interval differences two
  // readings of it, and a chip that does so on every register access -- the
  // Game Boy PPU brings its whole state machine up to date that way -- left
  // its hottest method interpreted for the sake of one call.
  'machine().time',
  // The screen's visible rectangle, which a device asks for when it clears a
  // band of its own bitmap (`m_bitmap.fill(colour, screen().visible_area())`).
  'screen().visible_area',
  // A video processor brings the picture up to a line before it interrupts
  // and reprograms the screen from its own timing registers: the TMS34010's
  // scanline callback does both on every line it fires.
  'screen().update_partial',
  'screen().configure',
  // The MC6845 re-bases the screen at the top of each frame it counts, on
  // every line it steps through (handle_line_timer, Qix's CRTC).
  'screen().reset_origin',
  // A custom renderer selects the palette's shadow preset while walking its
  // sprite list, and draws its shadow pens through that preset's table.
  'palette().shadow_mode',
  'palette().set_shadow_mode',
  'palette().shadows_enabled',
  'palette().highlights_enabled',
  'palette().shadow_table',
  // device_t::owner()->memshare(tag()): a sprite device finds its sprite RAM
  // as the share named for its own tag (sprite.h's device_start).
  'owner().memshare',
];

export type GeneratedExpression =
  /**
   * `wide` carries the exact decimal digits of an integer literal too large for
   * a double, so the executor can promote the expression around it to 64-bit.
   * MAME's Game Boy PPU interleaves two bit planes with
   * `plane * 0x0101010101010101U`, which is meaningless in floating point.
   */
  | { kind: 'number'; value: number; floating?: boolean; single?: true; wide?: string }
  | { kind: 'string'; value: string }
  /**
   * `floating` marks an identifier the source declared `float`/`double`. C++
   * decides `a / b` from the operands' declared types, and the IR otherwise
   * only sees a float when the text has a literal or a cast -- so a resistor
   * network computed entirely through float locals divided as integers.
   */
  | { kind: 'identifier'; name: string; floating?: boolean }
  | { kind: 'unary'; operator: string; operand: GeneratedExpression }
  // `pointer` records that the source cast to a pointer or reference type.
  // `valueType` keeps only the numeric words, so the interpreter narrows
  // exactly as it always has; generated code, which has no value to inspect,
  // uses `pointer` to know the cast is an identity.
  | {
      kind: 'cast';
      valueType: string;
      pointer?: boolean;
      operand: GeneratedExpression;
    }
  // `attotime`: one of attotime's operators in a device that holds attotime
  // exactly (exact-attotime.ts), or one of its two public fields.
  | { kind: 'binary'; operator: string; left: GeneratedExpression; right: GeneratedExpression; precision?: 64; signed?: true; identity?: true; attotime?: true }
  | {
      kind: 'assignment';
      target: GeneratedExpression;
      operator: string;
      value: GeneratedExpression;
      postfix?: boolean;
    }
  | { kind: 'conditional'; condition: GeneratedExpression; whenTrue: GeneratedExpression; whenFalse: GeneratedExpression }
  | { kind: 'member'; object: GeneratedExpression; property: string; attotime?: true }
  | { kind: 'index'; object: GeneratedExpression; index: GeneratedExpression }
  /**
   * `references` lists the arguments the callee takes by non-const C++
   * reference, when the compiler knows the class of the object a member call
   * reaches: ymfm's engine reads the keyed channel back through
   * `m_regs.write(regnum, data, keyon_channel, keyon_opmask)`.
   */
  | { kind: 'call'; callee: GeneratedExpression; args: GeneratedExpression[]; references?: number[] }
  /**
   * A C++ lambda, as a value.
   *
   * MAME installs address-space taps with one -- every Atari 2600 bank-switch
   * cartridge switches its bank from a `install_read_tap(..., [this](offs_t
   * address, u8 &, u8) { ... })`. The capture list carries no value the IR
   * needs: everything a MAME lambda captures is `this`, which the surrounding
   * program already resolves. A parameter the source left unnamed keeps its
   * position with an empty name.
   */
  | {
      kind: 'lambda';
      parameters: string[];
      /**
       * C++ init-captures: `[this, base = &region->as_u8()]` introduces a new
       * name, evaluated once where the lambda is written. Plain captures need
       * nothing recorded -- the body already runs in the enclosing scope.
       */
      captures?: { name: string; value: GeneratedExpression }[];
      body: GeneratedHandlerOperation[];
    };

export type GeneratedHandlerOperation =
  | { op: 'declare'; name: string; valueType?: string; value?: GeneratedExpression; static?: true }
  | { op: 'assign'; target: GeneratedExpression; operator: string; value: GeneratedExpression }
  | { op: 'call'; expression: Extract<GeneratedExpression, { kind: 'call' }> }
  | { op: 'return'; value?: GeneratedExpression }
  | { op: 'break' }
  | { op: 'continue' }
  | {
      op: 'if';
      condition: GeneratedExpression;
      then: GeneratedHandlerOperation[];
      else?: GeneratedHandlerOperation[];
    }
  | {
      op: 'for';
      initialize: GeneratedHandlerOperation[];
      condition: GeneratedExpression;
      iterate: GeneratedHandlerOperation[];
      body: GeneratedHandlerOperation[];
    }
  | {
      op: 'while';
      condition: GeneratedExpression;
      body: GeneratedHandlerOperation[];
    }
  | {
      op: 'do-while';
      condition: GeneratedExpression;
      body: GeneratedHandlerOperation[];
    }
  | {
      op: 'switch';
      expression: GeneratedExpression;
      cases: {
        values?: GeneratedExpression[];
        body: GeneratedHandlerOperation[];
      }[];
    }
  /**
   * C++ `try`: Musashi reports an address error by `throw 10` from deep in a
   * bus access, and execute_run catches it to take the exception. A catch
   * names the type it takes (`int`; none for `...`) and the local it binds;
   * `finally` is what a scope's local object destructs on the way out
   * (the RAII `fpu_rounding_saver` execute_run declares).
   */
  | {
      op: 'try';
      body: GeneratedHandlerOperation[];
      catches: { valueType?: string; name?: string; body: GeneratedHandlerOperation[] }[];
      finally?: GeneratedHandlerOperation[];
    };

export interface GeneratedHandlerProgram {
  operations: GeneratedHandlerOperation[];
  diagnostics: string[];
}

export interface GeneratedRange {
  id: string;
  start: number;
  end: number;
  raw: string;
  read?: string;
  write?: string;
  props: Record<string, unknown>;
  source?: BoardSourceRef;
}

export interface GeneratedAddressMap {
  id: string;
  className: string;
  name: string;
  ranges: GeneratedRange[];
  source?: BoardSourceRef;
}

/** Electrical/addressing properties of one MAME address_space. */
export interface GeneratedAddressSpaceSemantics {
  /** Device that owns the space; not necessarily a CPU. */
  ownerTag: string;
  name: 'program' | 'io' | 'opcodes' | string;
  dataWidth: 8 | 16 | 32 | 64;
  /** MAME address shift: -3 means native addresses select individual bits. */
  addressShift: number;
  endianness: 'big' | 'little';
}

export interface GeneratedExecutionCpu {
  tag: string;
  type?: string;
  clock: number;
  /** Effective instruction-cycle clock after a MAME device's internal divider. */
  cycleClock?: number;
  /** Whether a 68000 exposes logical IRQ levels instead of its three physical IPL pins. */
  interruptMixer?: boolean;
  /** Source handler mapped in the CPU's interrupt-acknowledge address space. */
  interruptAcknowledge?: string;
  /**
   * The devices on a Z80's daisy chain by board tag, highest priority first
   * (`set_daisy_config`). The CPU asks them, not its IRQ line, for the IM2
   * vector, and tells them about RETI.
   */
  daisyChain?: string[];
  region: string;
  /** Explicit source CPU-space semantics; no runtime CPU-family inference required. */
  space?: GeneratedAddressSpaceSemantics;
  ranges?: RangeSpec[];
  mask?: number;
  /** `map.unmap_value_high()`: an unmapped read answers all ones. */
  unmapHigh?: boolean;
  /** Optional AS_OPCODES map/region, distinct from program data reads. */
  opcode?: {
    ranges: RangeSpec[];
    region: string;
    globalMask?: number;
  };
  io?: { ranges: RangeSpec[]; globalMask?: number; space?: GeneratedAddressSpaceSemantics };
  /**
   * The driver's AS_DATA map, where the core keeps one apart from its program
   * space: the i8751's external data (MOVX), which System 16B wires to the
   * 315-5195 mapper's registers.
   */
  data?: {
    ranges: RangeSpec[];
    globalMask?: number;
    space?: GeneratedAddressSpaceSemantics;
    /** `map.unmap_value_high()`: what nothing answers reads 0xff. */
    unmapHigh?: boolean;
  };
  source?: BoardSourceRef;
}

export interface GeneratedScreen {
  width: number;
  height: number;
  /** Native MAME visible-area origin within the full raster. */
  xOffset?: number;
  yOffset?: number;
  refresh: number;
  /**
   * MAME's `m_frame_period`, in attoseconds: `HZ_TO_ATTOSECONDS(pixclock) *
   * htotal * vtotal` for a raw screen. A decimal string, because a frame is
   * past what a JSON number holds exactly.
   */
  frameAttoseconds?: string;
  /** The whole raster's width, which is what MAME's `screen().width()` is. */
  htotal?: number;
  vtotal: number;
  vbstart: number;
  vbend?: number;
  /**
   * Rendering cadence: `scanline` from MAME's VIDEO_UPDATE_SCANLINE, `partial`
   * when a driver handler or a device of the machine calls `update_partial`
   * on the screen, `frame` otherwise.
   */
  updateMode?: 'frame' | 'scanline' | 'partial';
  /**
   * MAME's VIDEO_VARIABLE_WIDTH: the screen update is called once per
   * scanline, with a bitmap of that one line and a clip of that line
   * (screen_device::update_partial). The SNES PPU draws its line at row 0.
   */
  variableWidth?: true;
  /**
   * MAME's VIDEO_UPDATE_AFTER_VBLANK: the primary screen's `frame_update`
   * (the screen update, the input poll, the frame notifier) runs when VBLANK
   * ends instead of when it starts (screen_device::vblank_end), so a frame
   * runs from one VBLANK end to the next.
   */
  updateAfterVblank?: true;
  /**
   * screen_device::physical_aspect(): the shape the unrotated picture is
   * shown at, reduced. `set_physical_aspect(w, h)` where the driver gives one;
   * otherwise 4:3 for a raster or vector screen (MAME assumes a standard CRT)
   * and absent for an LCD or SVG screen, whose pixels are square.
   */
  physicalAspect?: [number, number];
  /**
   * A vector monitor (SCREEN_TYPE_VECTOR, or a VECTOR device as the screen):
   * the beam draws lines, so the picture has no raster lines.
   */
  vector?: true;
  rotate: number;
  /** SCREEN, CPU, or video device responsible for producing pixels. */
  ownerTag?: string;
  ownerKind?: 'screen' | 'cpu' | 'device';
  pixelClock?: number;
  scanlineCallback?: string;
  shiftRegisterCallbacks?: { read?: string; write?: string };
  source?: BoardSourceRef;
}

export interface GeneratedFrameEvent {
  callbackId: string;
  ownerTag: string;
  signal: string;
  line: number;
  state: number;
  /**
   * A periodic timer's rate (`set_periodic_int`): it fires every period from
   * power-on, on no line of its own, and `line` says nothing.
   */
  frequency?: number;
  /** Its period in attoseconds, as MAME's attotime holds it; 1 / frequency without. */
  periodAttoseconds?: string;
  /**
   * When it first fires after reset, in attoseconds: a periodic TIMER device
   * is armed `adjust(start delay, param, period)`, so at its start delay.
   * Without, one period (`set_periodic_int`).
   */
  firstAttoseconds?: string;
  source?: BoardSourceRef;
}

/**
 * A `TIMER` device the driver arms itself.
 *
 * `TIMER(config, m_x).configure_generic(FUNC(cls::cb))` declares a one-shot
 * with no period: driver code sets it with `m_x->adjust(when, param)` and the
 * callback runs once, at that time, with that parameter. Atari System 1 drives
 * its whole scanline-interrupt chain this way, so without it the board runs,
 * takes its vblank interrupts, and never draws.
 */
export interface GeneratedGenericTimer {
  /** Device tag, for save state and diagnostics. */
  tag: string;
  /** Driver finder the `->adjust()` call names. */
  member: string;
  /** `<class>.<method>` of the TIMER_DEVICE_CALLBACK_MEMBER it fires. */
  handler: string;
  /**
   * An `emu_timer` the driver allocates and arms itself (`timer_alloc` +
   * `adjust` in machine_start), rather than a TIMER device. MAME ends a
   * timeslice at each of its expiries, so the board schedules by the line.
   */
  driver?: true;
  /**
   * Armed inside a line (`time_until_pos(v, h)` with a pixel, or a duration
   * in clocks), so it fires between instructions rather than at a line.
   */
  precise?: true;
  /**
   * Armed only ever for now (`adjust(attotime::zero)`), never from a beam
   * position: it ends the round it is due in like any timer, and gives the
   * board no reason to schedule line by line.
   */
  beamFree?: true;
  source?: BoardSourceRef;
}

/**
 * MAME `address_map_bank_device`: an address space with no processor of its
 * own. The driver reaches it with `read8`/`write8` (and moves its window with
 * `set_bank`), so the board decodes its map as it would a CPU's.
 */
export interface GeneratedBankDevice {
  tag: string;
  /** Driver finder the driver's calls name (`m_mainmap`). */
  member?: string;
  dataWidth: number;
  addrWidth: number;
  /** `set_stride`: address units one bank moves the window by. */
  stride: number;
  ranges: RangeSpec[];
  mask?: number;
  unmapHigh?: boolean;
  source?: BoardSourceRef;
}

export interface GeneratedExecutionPlan {
  cpus: GeneratedExecutionCpu[];
  /** Processor-less address spaces the driver reaches by method call. */
  bankDevices?: GeneratedBankDevice[];
  /** Driver-armed one-shot timers; see GeneratedGenericTimer. */
  genericTimers?: GeneratedGenericTimer[];
  /** Every independently clocked execute participant, CPUs included. */
  participants?: {
    tag: string;
    kind: 'cpu' | 'device' | 'dma' | 'dsp' | 'peripheral';
    clock: number;
    cycleClock?: number;
    space?: GeneratedAddressSpaceSemantics;
    /** Participants this bus master may stall while it owns a shared bus. */
    stallTargets?: string[];
    arbitration?: 'fixed-priority' | 'round-robin' | 'source-callback';
  }[];
  /**
   * MAME required/optional_region_ptr member -> ROM region tag, declared by the
   * driver's own state class. The video plan carries the same map for boards
   * that have one; a console whose picture comes from a device still needs it,
   * because driver handlers index those pointers directly (the Game Boy's
   * boot_r answers out of m_region_boot).
   */
  regionBindings?: Record<string, string>;
  /** Source-defined power-on contents for battery-backed/shared RAM. */
  initialShares?: { share: string; bytes?: number[]; fill?: number }[];
  /** Source member names that alias an address-map memory share. */
  shareBindings?: { share: string; member: string; bits?: 8 | 16 }[];
  /**
   * The driver's `optional_shared_ptr` finders whose share no address map of
   * this machine declares: `found()` answers false for each.
   */
  unmappedShareFinders?: string[];
  /**
   * The driver's `optional_device` finders this machine's configuration builds
   * no device for: each is null, and `found()` answers false.
   */
  absentDeviceFinders?: string[];
  /**
   * Shares the driver state class makes itself (`memory_share_creator`):
   * sized by their constructor, mapped by no address map.
   */
  createdShares?: { share: string; member: string; bytes: number; bits: 8 | 16 | 32 }[];
  /** Driver lifecycle handlers executed in source-derived base-first order. */
  startHandlers?: string[];
  resetHandlers?: string[];
  /** Delegate members the driver init points at one of its handlers. */
  initDelegates?: { member: string; handler: string }[];
  /**
   * The driver's own memory banks that no bank below plans: configured as
   * its code runs (`m_bank_cartridge->set_base(...)`), and installed into a
   * space the same way (`install_read_bank`).
   */
  memoryBanks?: { member: string; tag: string }[];
  /** The driver's memory_region finders, member to region: each is the region, or null. */
  regionObjects?: Record<string, string>;
  banks?: {
    tag: string;
    member: string;
    region?: string;
    /** Per-entry ROM region when one hardware bank spans several devices. */
    entryRegions?: (string | null)[];
    /** Driver-owned byte arrays backing entries instead of a ROM region. */
    entryMembers?: (string | null)[];
    /**
     * A RAM device whose `pointer()` storage backs the entries instead of a
     * ROM region: the 128K's `configure_entries(0, 8, m_ram->pointer(), 0x4000)`.
     */
    device?: string;
    /**
     * Byte offset into the region for each bank entry, indexed by MAME entry
     * number. A bank configured by several calls (configure_entries plus a
     * stray configure_entry) is fully described here; unconfigured entries are
     * null, and selecting one is an error just as it is in MAME.
     */
    entryOffsets: (number | null)[];
    dynamicShift?: number;
    /** Entry the driver selects at power on, when it is not the first one. */
    initialEntry?: number;
    source?: BoardSourceRef;
  }[];
  screen: GeneratedScreen;
  /**
   * MAME `machine_config::set_perfect_quantum`: interleave the processors as
   * finely as the schedule can for the whole run, rather than between
   * scheduled events. A board says this when its processors share state
   * through a handshake nothing coarser survives.
   */
  perfectQuantum?: boolean;
  /**
   * The processor `set_perfect_quantum` names. MAME's quantum is its
   * minimum_quantum(): one of its cycles times its execute_min_cycles(), and
   * each round every processor runs the whole cycles of its own that fit.
   */
  perfectQuantumTag?: string;
  /**
   * MAME `machine_config::set_maximum_quantum`, in seconds: no timeslice is
   * longer. Read where a processor waits on the next timeslice (a core
   * parked for BUSREQ looks again when it starts).
   */
  maximumQuantum?: number;
  /**
   * MAME `sound_manager::STREAMS_UPDATE_FREQUENCY`, in Hz: the sound
   * manager's periodic update timer, armed from power-on on every machine.
   * MAME's rounds end on it as on any timer.
   */
  streamsUpdateFrequency?: number;
  /**
   * Every device with a device_execute_interface, in configuration order,
   * and its execute_min_cycles() where its source states one. MAME's perfect
   * interleave, the length of a `perfect_quantum` round, is the second
   * shortest of their cycle times that many cycles (schedule.cpp
   * compute_perfect_interleave). A device whose execute_min_cycles() reads
   * its own state (the 6805's) answers it at run time.
   */
  executeDevices?: { tag: string; minCycles?: number }[];
  /**
   * MAME `space(AS_*).specific(m_x)` / `.cache(m_x)`: a driver member that
   * reads and writes a processor's address space directly.
   */
  spaceAccessors?: { member: string; cpu: string; space: 'program' | 'io' | 'opcodes' }[];
  customs?: {
    port: string;
    mask: number;
    member: string;
    handler?: string;
    source?: 'screen-vblank' | 'device-line';
    /**
     * MAME `PORT_READ_LINE_DEVICE_MEMBER(tag, FUNC(class::method))`: the bit
     * is an output line of another device rather than a switch. The device
     * answers it live, so a board that reads its own latch status through an
     * input port sees the real thing.
     */
    deviceTag?: string;
    activeLow?: boolean;
  }[];
  inputMembers?: {
    member: string;
    tags: string[];
    outputs?: {
      mask: number;
      activeLow: boolean;
      deviceTag: string;
      method: string;
    }[];
  }[];
  /** Source PORT_CHANGED_MEMBER callbacks, including optimized state latches. */
  inputLatches?: {
    port: string;
    mask: number;
    activeLow: boolean;
    stateMember?: string;
    index?: number;
    handler: string;
    /**
     * A slot card's own PORT_CHANGED_MEMBER: the slot whose card answers,
     * and the card's method (the NES Zapper's `trigger`, on `ctrl2`).
     */
    slot?: string;
    method?: string;
  }[];
  frameEvents: GeneratedFrameEvent[];
  screenUpdate?: {
    handler: string;
    /**
     * The generated device that owns the update, when a video-display
     * processor installed it on itself rather than the driver naming a
     * method of its own state class. MAME's TMS9928A does exactly this in
     * `device_config_complete()`, so coleco.cpp declares no screen update at
     * all and the picture is the device's to draw.
     */
    deviceTag?: string;
    /**
     * The update writes palette indices, not colours.
     *
     * MAME says so in the update's own signature -- `bitmap_ind16 &` -- and the
     * host has to resolve every pixel through the palette afterwards. A driver
     * handler carries its parameters in the board IR; a device's does not, so
     * the answer travels here instead of being looked up at run time.
     */
    indexed?: boolean;
    source?: BoardSourceRef;
  };
  /**
   * The routine that fills each palette: the init callback MAME passes to
   * `palette_device`'s constructor. The host runs each once, at that palette's
   * device_start, and keeps the pens it sets.
   */
  paletteInits?: {
    /** The palette's finder member (`m_palette`, `m_spr_palette`). */
    member: string;
    /** Absent when the driver's own code colours the palette as it starts. */
    handler?: string;
    entries?: number;
    /** indirect_entries: the callback sets indirect colours and points pens at them. */
    indirectEntries?: number;
    source?: BoardSourceRef;
  }[];
  /**
   * A `palette_device` with no init routine and no decoded plan: its pens are
   * set by the driver's own code (`set_pen_color`) as the machine runs.
   */
  paletteDevice?: {
    tag: string;
    entries: number;
    source?: BoardSourceRef;
  };
}

export interface GeneratedGfxLayout {
  width: number;
  height: number;
  total: number | string;
  planes: number;
  planeOffsets: (number | string)[];
  xOffsets: (number | string)[];
  yOffsets: (number | string)[];
  charIncrement: number;
}

export interface GeneratedGfxEntry {
  region: string;
  offset: number;
  /** Decode from the live `m_<region>` share instead of immutable ROM. */
  ram?: boolean;
  /** MAME gfxdecode device member owning this entry. */
  decodeMember?: string;
  /** MAME palette device member used by this decode entry. */
  paletteMember?: string;
  colorBase: number;
  colorCount: number;
  xscale: number;
  yscale: number;
  layout: GeneratedGfxLayout;
}

/**
 * A palette_device decoded by one of MAME's builtin PROM init routines
 * (palette_device::RRRRGGGGBBBB_proms and kin): fixed weights of PROM bits.
 * Every other palette is the driver's own init callback, run as a handler.
 */
export interface GeneratedPromPalettePlan {
  region: string;
  /** Lookup PROM when it is separate from the RGB PROM. */
  lookupRegion?: string;
  colorCount: number;
  min: number;
  max: number;
  scaler: number;
  channels: {
    channel: 'r' | 'g' | 'b';
    bits: number[];
    /** Whether the source PROM bit is inverted before entering the network. */
    inverted?: boolean[];
    /** Byte offset from the palette index for each source bit. */
    offsets?: number[];
    /** MAME-declared contribution for each bit when the source uses fixed weights. */
    weights?: number[];
    resistances: number[];
    pulldown: number;
    pullup: number;
  }[];
  lookupOffset: number;
  lookupCount: number;
  lookupMask: number;
  banks: {
    penOffset: number;
    /** Distance between destination pens written by successive loop iterations. */
    penStride?: number;
    colorOr: number;
    /** Distance between direct indirect-color values; defaults to one. */
    colorStride?: number;
    lookupOffset?: number;
    lookupCount?: number;
    /**
     * Source PROM terms combined to form one indirect color. This preserves
     * boards whose lookup value spans several PROM addresses or regions.
     */
    lookupTerms?: {
      region: string;
      offset: number;
      mask: number;
      shift: number;
    }[];
    /**
     * A lookup PROM value that maps to a fixed indirect color instead of the
     * bank's normal colorOr mapping.  Pole Position's PROMs use value 15 as a
     * shared transparent color across otherwise distinct palette banks.
     */
    lookupValueOverride?: number;
    overrideColor?: number;
    /** Source lookup value -> indirect color for bit shuffles/non-linear wiring. */
    colorMap?: number[];
    /** Direct palettes map pen N to color colorOr + N without a lookup PROM. */
    direct?: boolean;
  }[];
  transparentIndirect: number;
  source?: BoardSourceRef;
}

/**
 * MAME palette_device configured by set_format over CPU-writable palette RAM
 * (no color PROM). The channel decode comes from the emupal.cpp overload the
 * driver names, and the share tags follow palette_device::device_start, which
 * binds memshare(tag()) plus an optional tag()+"_ext" high-byte share.
 */
export interface GeneratedRamPalettePlan {
  /** palette_device tag; also the base memory share name. */
  tag: string;
  /** Byte order selected explicitly or inherited from the owning CPU share. */
  endianness?: 'little' | 'big';
  /** High-byte share tag when MAME splits palette RAM across two shares. */
  extShare?: string;
  entries: number;
  /** raw_to_rgb_converter bytes per entry, before any base/ext split. */
  bytesPerEntry: number;
  /** MAME standard_rgb_decoder template arguments, per channel. */
  channels: {
    channel: 'r' | 'g' | 'b';
    bits: number;
    shift: number;
  }[];
  /** Optional intensity field used by MAME's standard_irgb_decoder. */
  intensity?: { bits: number; shift: number };
  /** Fixed pens established by a palette init callback alongside writable RAM. */
  initialColors?: { pen: number; color: number }[];
  /** inverted_rgb_decoder complements the raw value before expansion. */
  inverted?: boolean;
  /**
   * `set_format(bytes, cls::raw_to_rgb, entries)`: the driver's own converter,
   * as `<class>.<method>`. It runs as the board handler it is for every entry
   * written, and `channels` is then empty.
   */
  converter?: string;
  /**
   * Reset-time palette RAM writes made explicitly by the driver. Some boards
   * power up with undefined palette RAM and MAME supplies a visible POST
   * pattern in machine_reset().
   */
  resetWrites?: {
    offset: number;
    data: number;
    ext?: boolean;
  }[];
  /** Driver reset method that supplied resetWrites. */
  resetSource?: BoardSourceRef;
  source?: BoardSourceRef;
}

export interface GeneratedTilemapPlan {
  member: string;
  /** Source memory exposed through tilemap.user_data(). */
  userDataMember?: string;
  userDataOffset?: number;
  userDataBytes?: number;
  /** MAME gfxdecode member passed to tilemap::create. */
  decodeMember?: string;
  tileWidth: number;
  tileHeight: number;
  columns: number;
  rows: number;
  mapper: string;
  tileInfo: string;
  /**
   * Share holding the device's own base memory, and its element width.
   *
   * `tilemap_device` binds `m_basemem` to the share named after the device tag
   * and the driver reads its map through `basemem_read(tile_index)` rather
   * than through a driver member -- Atari System 1 has no `m_playfieldram` at
   * all, only `m_playfield_tilemap->basemem_read()`.
   */
  baseShare?: string;
  bytesPerEntry?: number;
  scrollColumns?: number;
  scrollRows?: number;
  /** MAME tilemap origin offsets for normal and flipped rendering. */
  scrollDx?: [number, number];
  scrollDy?: [number, number];
  transparentPen?: number;
  transparentIndirect?: number;
  /** Per-tile group pen masks declared through MAME tilemap_t::set_transmask. */
  transmasks?: {
    group: number;
    foreground: number;
    background: number;
  }[];
  source?: BoardSourceRef;
}

export interface GeneratedBitmapPlan {
  member: string;
  rowStart: number;
  rows: number;
  bytesPerRow: number;
  xOffset: number;
  lsbFirst: boolean;
  /** Packed source pixels; omitted for the original one-bit framebuffer plan. */
  bitsPerPixel?: number;
  /** Source-derived palette RAM network used by packed bitmap hardware. */
  paletteRam?: {
    member: string;
    entries: number;
    min: number;
    max: number;
    scaler: number;
    channels: {
      channel: 'r' | 'g' | 'b';
      bits: number[];
      resistances: number[];
      pulldown: number;
      pullup: number;
    }[];
    /**
     * The driver's own set_format converter, `Class.method` (a board
     * handler taking the raw entry): Tutankham's raw_to_rgb_func, run as
     * palette_device::write8 runs it, resnet.cpp and all.
     */
    converter?: string;
    /** Direct source table used by palette formats such as Qix R2G2B2I2. */
    lookup?: {
      values: number[];
      intensityShift: number;
      intensityMask: number;
      channels: {
        channel: 'r' | 'g' | 'b';
        valueShift: number;
        valueMask: number;
        valueTableShift: number;
      }[];
    };
  };
  /** Bank selecting a consecutive palette page (one page per source value). */
  paletteBankMember?: string;
  flipXMember?: string;
  flipYMember?: string;
  black: number;
  white: number;
  source?: BoardSourceRef;
}

export interface GeneratedVideoPlan {
  /**
   * Rendering cadence required by the lowered video implementation. This is
   * source-derived when a screen update delegates to scanline-buffered sprite
   * hardware even if the machine configuration itself has no scanline flag.
   */
  updateMode?: 'scanline' | 'partial';
  gfx: GeneratedGfxEntry[];
  /**
   * MAME required/optional_region_ptr member -> ROM region tag. The C++ member
   * name is not always derivable from the tag (for example,
   * m_sprite_height_prom binds "spr_height_prom").
   */
  regionBindings?: Record<string, string>;
  /** Byte offset applied to a region pointer assigned inside a source callback. */
  regionBindingOffsets?: Record<string, number>;
  palette?: GeneratedPromPalettePlan;
  /** Palette RAM decoded by a MAME set_format converter instead of a PROM. */
  ramPalette?: GeneratedRamPalettePlan;
  /**
   * palette_device's enable_shadows() and enable_highlights(): the palette
   * holds a shadow group, then a highlight group, after its `entries` base
   * colours, and shadow_table() remaps a pen into one (dipalette.cpp).
   */
  paletteGroups?: { entries: number; shadows: boolean; highlights: boolean };
  tilemaps: GeneratedTilemapPlan[];
  /** Layouts named by `std::make_unique<gfx_element>(...)`, by source name. */
  gfxLayouts?: Record<string, GeneratedGfxLayout>;
  initialState: Record<string, unknown>;
  /** MAME may render at a hardware sub-pixel scale (Galaxian uses 3x horizontally). */
  renderScale?: { x: number; y: number };
  /** Driver-init delegate member -> selected MAME method, or null when explicitly cleared. */
  delegates?: Record<string, string | null>;
  bitmap?: GeneratedBitmapPlan;
  /**
   * Nibble-packed background RAM addressing, lowered from draw_background.
   * The Popeye board revisions each wire the row/column counters to different
   * RAM address and nibble-select pins, so the numbers cannot be assumed.
   */
  bankedBackground?: {
    /** BIT(row, rowShift, 6) picks the background RAM row. */
    rowShift: number;
    /** BIT(column, columnShift, 6) picks the background RAM column. */
    columnShift: number;
    /** Which counter drives the high/low nibble select, and from which bit. */
    nibble: { source: 'row' | 'column'; bit: number };
    /** Revisions that feed background scroll bit 8 into the column counter. */
    columnHighFromScroll: boolean;
  };
  vector?: {
    /**
     * A generated vector generator (`set_vector("vector")`) that appends to
     * vector_device's display list itself; the host draws that list.
     */
    type: 'device';
    generator: string;
  };
  source?: BoardSourceRef;
}

export interface GeneratedSoundBinding {
  kind: string;
  deviceTag: string;
  deviceTags?: string[];
  deviceType: string;
  /** MAME device type per chip index, when a bank mixes several chips. */
  deviceTypes?: string[];
  writeMethods: string[];
  enableMethods: string[];
  controlOffset: number;
  routes?: GeneratedAudioRoute[];
  /** A netlist's `NETLIST_LOGIC_INPUT` lines, as handlers reach them. */
  netlistLogicInputs?: { deviceTag: string; param: string; shift: number; members: string[] }[];
  /** A netlist's `NETLIST_INT_INPUT` parameters (an R-2R DAC's VAL), as handlers reach them. */
  netlistParamInputs?: { deviceTag: string; param: string; shift: number; mask: number; members: string[] }[];
  /** The bound finders a handler can test on a netlist board. */
  netlistFinders?: string[];
  /**
   * The board's NETLIST_SOUND, compiled from its netlist and run in the
   * stream mix: the streams routed to `netlistTag` are its stream inputs.
   */
  netlist?: GeneratedNetlistPlanData;
  netlistTag?: string;
  /**
   * The rate its stream runs at: the clock NETLIST_SOUND is configured with
   * (1942's `AUDIO_CLOCK / 8 / 2`, 93,750 Hz), which is also how often the
   * netlist is sampled. MAME's mixer resamples it to the speaker from there.
   */
  netlistRate?: number;
  /**
   * Devices on the same speaker that render their own stream on the main
   * thread (sound_stream_update at machine().sample_rate()), with the gain
   * their route reaches the speaker at: the Spectrum 128's beeper and
   * cassette, beside its AY.
   */
  streamDevices?: {
    deviceTag: string;
    gain: number;
    outputGains?: number[];
    /** The streams routed into this one's inputs, by feeder output (-1, all of them). */
    inputs?: { tag: string; output: number; input: number; gain: number }[];
  }[];
}

export interface GeneratedAudioRoute {
  chip: number;
  channel: number;
  gain: number;
  target: string;
  targetInput?: number;
  filter?: { index: number; bank: number; channel: number };
  /**
   * On a board whose speakers have a left and a right (a speaker channel
   * placed off centre, `SPEAKER(config, "speaker", 2).front()`): this route's
   * gain into the host's left and right outputs, apart from the mono `gain`.
   * A channel left of centre is left, right of it right, a centred one both
   * at full volume (sound.cpp `find_channel_mapping`); the pair's mean is
   * `gain`.
   */
  stereo?: [number, number];
}

/**
 * One data member of the driver's own state class, with the width MAME
 * declared it at.
 *
 * The board's state object is otherwise built from whatever a handler happens
 * to write, so a member has no width at all: `m_gb_io[5] += 1` counted past
 * 255 forever and the Game Boy's TIMECNT never wrapped to zero, which is the
 * one event that raises its timer interrupt. Every Game Boy game whose music
 * runs off that interrupt played silence.
 */
export interface GeneratedStateMember {
  name: string;
  /** Constant scalar initializer from the source constructor/declaration. */
  initial?: number;
  /** 1 for `bool`; otherwise the declared integer width. Absent only on a delegate or a pointer. */
  bits?: 1 | 8 | 16 | 32;
  /**
   * A `*_delegate` member: MAME's null delegate until the driver binds one,
   * so `isnull()` answers true (System 16A's `m_lamp_changed_w`).
   */
  delegate?: true;
  /**
   * A raw pointer to an object (`emu_timer *m_raster_irq = nullptr`): null
   * until the driver points it at one.
   */
  pointer?: true;
  signed?: boolean;
  /** Element count when the member is a fixed C array (`uint8_t m_io[0x10]`). */
  arrayLength?: number;
  /** A `std::vector` of this width: empty until the driver sizes it. */
  vector?: true;
  /** Every dimension of a multi-dimensional C array (`[32][4]`), outermost first. */
  arrayShape?: number[];
  /**
   * The file-scope static table a driver init points this member at
   * (`m_nbajam_prot_table = nbajam_prot_values;`), element by element.
   */
  initialValues?: number[];
  /**
   * A struct member, each element an object of these fields at their declared
   * widths: the SNES's `struct { uint8_t dmap; uint16_t src_addr; ... }
   * m_dma_channel[8];`. `bits` is absent on one.
   */
  fields?: GeneratedStateField[];
}

/** One field of a struct state member: `uint16_t src_addr = 0;`. */
export interface GeneratedStateField {
  name: string;
  bits: 1 | 8 | 16 | 32;
  signed?: boolean;
  initial?: number;
}

export interface BoardIr {
  schemaVersion: typeof BOARD_IR_SCHEMA_VERSION;
  game: string;
  family: string;
  driverFile: string;
  /** What the MAME source declared, with its spans — the provenance record. */
  callbacks: GeneratedCallback[];
  /** What the board does, resolved at generation time — the executable model. */
  connections: BoardConnection[];
  execution: GeneratedExecutionPlan;
  devices?: GeneratedDevice[];
  handlers?: GeneratedHandler[];
  /**
   * The file-scope constant tables the handlers read by name, as data:
   * dkong_v.cpp's `static const res_net_info dkong_net_info = { ... }`, which
   * its palette callback hands resnet.cpp's compute_res_net.
   */
  staticTables?: Record<string, GeneratedTableValue>;
  /** Declared widths for the driver state class's own integer members. */
  stateMembers?: GeneratedStateMember[];
  maps?: GeneratedAddressMap[];
  video?: GeneratedVideoPlan;
  /** Renderer bindings resolved from source during compilation. */
  videoExecution?: GeneratedVideoExecution;
  sound?: GeneratedSoundBinding;
  /** Optional host/peripheral topology and mountable media, kept separate from execution. */
  composition?: {
    machines: { id: string; role: 'host' | 'peripheral'; target?: string }[];
    buses: {
      id: string;
      kind: string;
      participants: string[];
      arbitration?: 'fixed-priority' | 'round-robin' | 'source-callback';
    }[];
    media: {
      id: string;
      kind: 'bios' | 'romset' | 'device-rom' | 'cartridge' | 'quickload' | 'cassette' | 'floppy';
      machine: string;
      interface?: string;
      required: boolean;
    }[];
  };
  /**
   * Direct JavaScript for handlers whose IR shape shows nested hot loops,
   * attached by the generated board module at load time.
   *
   * Behaviour, so it lives in the generated module rather than board.json, and
   * it is never serialised: `decodeBoardIr` reads the JSON, and this is set on
   * the decoded board afterwards. A handler absent here stays on the
   * interpreter, which remains the semantic reference for all of them.
   */
  compiledHandlers?: Record<string, GeneratedCompiledHandler>;
  /**
   * Every host call name the compiled handlers reach. The runtime resolves
   * them once into `GeneratedHandlerRuntime.links`, a small fast-mode table,
   * instead of probing the ~1,800-entry calls dictionary on every access.
   */
  compiledHandlerLinks?: string[];
}

/**
 * What emitted handler code is given in place of the interpreter's execution
 * context: the board's own state, its late-bound host calls, and a way to reach
 * handlers the emitter did not compile.
 */
export interface GeneratedHandlerRuntime {
  /** C++ exceptions for emitted try/catch: recognise, match by type, track the one being handled. */
  cpp?: {
    isThrow(error: unknown): boolean;
    matches(valueType: string | null, value: unknown): boolean;
    enter(error: unknown): void;
    leave(): void;
  };
  readonly members: Record<string, unknown>;
  readonly calls: Record<string, (...args: any[]) => unknown>;
  /**
   * The subset of `calls` the emitted code names, resolved once. Emitted
   * methods read `runtime.links ?? runtime.calls`, so a runtime without it
   * still works, just through the dictionary.
   */
  links?: Record<string, ((...args: any[]) => unknown) | undefined>;
  readonly palette: number[];
  readIndex(value: unknown, index: number): unknown;
  writeIndex(value: unknown, index: number, next: unknown): unknown;
  addressOf(value: unknown, index: number): {
    generatedPointer: true;
    source: ArrayLike<number> & { [index: number]: number };
    offset: number;
  };
  /** `&object.field`: a union field by its union and path, else the field's slot. */
  fieldAddress(object: unknown, property: string): unknown;
  /** `&call()` where the call answers an object: the object. */
  objectAddress(value: unknown): unknown;
  /** `*(uint16_t *)p` over bytes: the word there, little-endian, aligned or not. */
  packedWord(value: unknown, signed: boolean): number;
  /** `std::swap` of two objects: their contents trade; false when not objects. */
  swapObjects(left: unknown, right: unknown): boolean;
  /** C++ `*value`, resolved by the operand's shape rather than assumed. */
  dereference(value: unknown): unknown;
  /** Where a pointer points within its memory, for ordering two pointers (`data < ramend`). */
  pointerOffset(value: unknown): number;
  /**
   * A `u16*`/`s16*` declaration over byte memory, reinterpreted rather than
   * copied, so the wider view writes through to the same shared bytes.
   */
  packedView(value: unknown, signed: boolean): unknown;
  byteView(value: unknown): unknown;
  /** A MAME memory container's own accessor (`m_vram.get()`), from the array. */
  container(value: unknown, method: string): unknown;
  /** A std::string method over the JS string that stands for one. */
  stringMethod(value: unknown, method: string, ...args: unknown[]): unknown;
  /** C arithmetic promoted to 64 bits by a literal too wide for a double. */
  wide(operator: string, left: unknown, right: unknown): unknown;
  /** The low 32 bits of a `wide` answer (execute.ts generatedLow32). */
  low32(value: unknown): unknown;
  /** C++ `*pointer = value`, over a generated pointer or plain memory. */
  pointerStore(pointer: unknown, value: unknown): unknown;
  /** C++ `a + b` when neither side is known to be a number. */
  add(left: unknown, right: unknown): unknown;
  subtract(left: unknown, right: unknown): unknown;
  resize(container: unknown, length: number): unknown;
  /** An attotime accessor on a duration held as seconds. */
  attotime(seconds: number, method: string, ...args: number[]): number;
  /** attotime's operators and fields, exactly (src/ir/exact-attotime.ts). */
  attotimeBinary(operator: string, left: unknown, right: unknown): unknown;
  attotimeField(value: unknown, property: string): number | bigint;
  withAttotimeField(value: unknown, property: string, field: unknown): unknown;
  attotimeFieldAssignment(operator: string, current: number | bigint, value: unknown): unknown;
  invoke(name: string, ...args: unknown[]): unknown;
  /** Context-free MAME framework macros, identical to the interpreter's. */
  macro(name: string, ...args: unknown[]): unknown;
  /** MAME COMBINE_DATA against an emitted pointer. */
  combineData(pointer: unknown, data: unknown, memMask: unknown): unknown;
  /** C++ `/`: integral between integers, exact otherwise. */
  divide(left: unknown, right: unknown): number;
  /** C++ `>>`: arithmetic on a negative value, logical otherwise. */
  shiftRight(left: unknown, right: unknown): number;
  /** C++ `==`/`!=` where an operand can be a pointer, not a number. */
  same(left: unknown, right: unknown): boolean;
  /** C++ `&=`: rectangle intersection when the target is one, else bitwise. */
  andAssign(current: unknown, value: unknown): unknown;
  /** C++ `&`: a new rectangle when the left side is one, else bitwise. */
  and(left: unknown, right: unknown): unknown;
  /** A member read the state object has no entry for, as the interpreter resolves it. */
  member(name: string): unknown;
  /**
   * The value half of an emitted board call through a member, for when no
   * binding answers it: called with arguments it calls the value's method
   * (0 when there is none), called without it reads an accessor the way the
   * interpreter does (a method is called, a scalar read, a container asked).
   * A member that holds nothing falls back to `bare`, the method's own name.
   * `direct` uses the object as it stands rather than dereferencing it.
   */
  memberCall(
    object: unknown,
    property: string,
    direct: number,
    bare: ((...args: any[]) => unknown) | undefined,
  ): (...args: any[]) => unknown;
  /** The container an indexed write stores into, materialised on first use. */
  writableMember(name: string): unknown;
  /** An inner index of a write, its element allocated when missing (execute.ts generatedWritableElement). */
  writableElement(parent: unknown, index: unknown): unknown;
  /** MAME `scheduler().synchronize(callback, parameter)`; `''` only ends the slice (execute.ts generatedSynchronize). */
  synchronize(callback: string, parameter: unknown): number;
  /**
   * The board package's own reference-call overrides — the base dictionary the
   * interpreter consults before anything else (a video package's
   * shape-recognised fast paths live here). Emitted board handlers check it
   * before calling a sibling compiled method directly, so a runtime override
   * keeps its interpreter precedence.
   */
  readonly overrides: Record<string, (...args: any[]) => unknown>;
}

export type GeneratedCompiledHandler = (
  runtime: GeneratedHandlerRuntime,
  ...args: unknown[]
) => unknown;
