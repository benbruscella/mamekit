/**
 * Time Machine: rewind ring buffer, frame stepping, speed control, and ROM-free
 * shareable replay links with instant "Take Over Controls".
 *
 * A MAMEKIT host feature (ARCHITECTURE.md section 8): it works on every machine
 * through the generic `board.save()` / `board.load()` structural state engine
 * and deterministic `InputEvent` stream — zero per-machine code, zero ROM bytes
 * ever embedded in a replay link.
 */

import { DECK_GOLD, paintTitleButton, titleButton } from './controls.ts';
import type { DipOverride } from './dip-panel.ts';
import type { InputEvent } from './input.ts';
import type { MachineState } from './types.ts';

export interface ReplayPayload {
  v: 1;
  game: string;
  /** ROM + board identity fingerprint; refuses mismatched dumps. */
  identity: string;
  /** Total emulated frames in the recording. */
  frames: number;
  /** Non-default DIP switch settings active when the recording started. */
  dips?: DipOverride[];
  /** Sparse [deltaFromPreviousFrame, events] pairs for compact storage. */
  log: [number, InputEvent[]][];
}

export interface Keyframe {
  readonly frame: number;
  readonly state: MachineState;
}

export interface TimeMachineOptions {
  /** Frames between saved keyframes (default 15 = 4/sec at 60 Hz). */
  snapshotInterval?: number;
  /** Maximum keyframes kept in the ring buffer (default 160 ≈ 40 s at 60 Hz). */
  maxSnapshots?: number;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(text: string): Uint8Array {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

async function compressRaw(input: Uint8Array): Promise<Uint8Array> {
  if (typeof CompressionStream === 'undefined') return input;
  const stream = new CompressionStream('deflate-raw');
  const writer = stream.writable.getWriter();
  await writer.write(input as unknown as BufferSource);
  await writer.close();
  const buf = await new Response(stream.readable).arrayBuffer();
  return new Uint8Array(buf);
}

async function decompressRaw(input: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') return input;
  const stream = new DecompressionStream('deflate-raw');
  const writer = stream.writable.getWriter();
  await writer.write(input as unknown as BufferSource);
  await writer.close();
  const buf = await new Response(stream.readable).arrayBuffer();
  return new Uint8Array(buf);
}

/** Compress a ReplayPayload into a compact URL-safe token (`#replay=<token>`). */
export async function encodeReplay(payload: ReplayPayload): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(payload));
  const compressed = await compressRaw(json);
  // Prefix 'z' for deflate-raw, 'j' for uncompressed fallback.
  const prefix = compressed !== json ? 'z' : 'j';
  return prefix + bytesToBase64Url(compressed);
}

/** Decode a URL-safe replay token back into a validated ReplayPayload. */
export async function decodeReplay(token: string): Promise<ReplayPayload> {
  if (!token || token.length < 2) throw new Error('Replay link is empty or truncated');
  const mode = token[0];
  const raw = base64UrlToBytes(token.slice(1));
  const bytes = mode === 'z' ? await decompressRaw(raw) : mode === 'j' ? raw : (() => { throw new Error('Unknown replay encoding'); })();
  const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<ReplayPayload>;
  if (parsed.v !== 1 || typeof parsed.game !== 'string' || typeof parsed.identity !== 'string' || !Array.isArray(parsed.log)) {
    throw new Error('Invalid MAMEKIT replay format');
  }
  return {
    v: 1,
    game: parsed.game,
    identity: parsed.identity,
    frames: Number(parsed.frames ?? 0),
    ...(Array.isArray(parsed.dips) ? { dips: parsed.dips } : {}),
    log: parsed.log,
  };
}

/**
 * Pure deterministic rewind ring buffer and replay player.
 * Tracks keyframes and sparse frame-indexed input events from cold boot.
 */
export class TimeMachine {
  readonly snapshotInterval: number;
  readonly maxSnapshots: number;
  private keyframes: Keyframe[] = [];
  /** Sparse map: frame -> events applied on that frame. */
  private readonly inputs = new Map<number, InputEvent[]>();
  /** Current logical frame index (next frame to run). */
  frame = 0;
  /** Playback mode: live recording, or deterministic replay of a shared run. */
  mode: 'live' | 'replay' = 'live';
  /** Total frame length of the active replay (when mode === 'replay'). */
  replayLength = 0;
  /** Sparse replay events (when mode === 'replay'). */
  private replayEvents = new Map<number, InputEvent[]>();
  /** Emulation speed multiplier (0.25, 0.5, 1, 2). */
  speed = 1;

  constructor(options: TimeMachineOptions = {}) {
    this.snapshotInterval = Math.max(1, Math.trunc(options.snapshotInterval ?? 15));
    this.maxSnapshots = Math.max(2, Math.trunc(options.maxSnapshots ?? 160));
  }

  /** Clear all history back to cold boot frame 0. */
  reset(): void {
    this.keyframes = [];
    this.inputs.clear();
    this.replayEvents.clear();
    this.frame = 0;
    this.mode = 'live';
    this.replayLength = 0;
  }

  /** Earliest frame currently reachable via rewind. */
  get earliestFrame(): number {
    return this.keyframes[0]?.frame ?? this.frame;
  }

  /** Latest frame currently reachable (replay end in replay mode, else current frame). */
  get latestFrame(): number {
    return this.mode === 'replay' ? Math.max(this.frame, this.replayLength) : this.frame;
  }

  /** Number of stored keyframes in the ring buffer. */
  get keyframeCount(): number {
    return this.keyframes.length;
  }

  /**
   * Call right BEFORE stepping `this.frame` with `events`.
   * Captures a keyframe on snapshot intervals (or frame 0) and records any events.
   */
  beforeFrame(events: readonly InputEvent[], capture: () => MachineState): void {
    const f = this.frame;
    const needKeyframe = this.keyframes.length === 0 || f - this.keyframes[this.keyframes.length - 1]!.frame >= this.snapshotInterval;
    if (needKeyframe) {
      this.keyframes.push({ frame: f, state: capture() });
      if (this.keyframes.length > this.maxSnapshots) this.keyframes.shift();
    }
    if (this.mode === 'live') {
      if (events.length) this.inputs.set(f, events.map(e => ({ ...e })));
      else this.inputs.delete(f);
    }
  }

  /** Call right AFTER `this.frame` has finished stepping. */
  afterFrame(): void {
    this.frame++;
    if (this.mode === 'replay' && this.frame >= this.replayLength) {
      // Automatically hand back live controls once the replay finishes.
      this.takeOver();
    }
  }

  /** Events to inject for `this.frame` while in replay mode. */
  replayInputsForFrame(frame = this.frame): InputEvent[] {
    return this.replayEvents.get(frame)?.map(e => ({ ...e })) ?? [];
  }

  /**
   * Jump to `targetFrame` by loading the nearest prior keyframe and silently
   * re-simulating forward to `targetFrame`. Returns true if the seek succeeded.
   */
  seek(
    targetFrame: number,
    load: (state: MachineState) => void,
    stepSilent: (events: InputEvent[]) => void,
    capture: () => MachineState,
  ): boolean {
    if (!this.keyframes.length) return false;
    const clamped = Math.max(this.earliestFrame, Math.min(this.latestFrame, Math.trunc(targetFrame)));
    // Find the last keyframe <= clamped
    let anchor: Keyframe | undefined;
    for (let i = this.keyframes.length - 1; i >= 0; i--) {
      if (this.keyframes[i]!.frame <= clamped) {
        anchor = this.keyframes[i]!;
        break;
      }
    }
    if (!anchor) return false;
    load(anchor.state);
    // In live mode, seeking backward prunes future keyframes & future inputs
    // so new play diverges cleanly from this moment.
    if (this.mode === 'live') {
      this.keyframes = this.keyframes.filter(k => k.frame <= anchor.frame);
      for (const f of [...this.inputs.keys()]) {
        if (f >= clamped) this.inputs.delete(f);
      }
    } else {
      this.keyframes = this.keyframes.filter(k => k.frame <= clamped);
    }
    this.frame = anchor.frame;
    while (this.frame < clamped) {
      const f = this.frame;
      const source = this.mode === 'replay' ? this.replayEvents : this.inputs;
      const events = source.get(f)?.map(e => ({ ...e })) ?? [];
      if (f > anchor.frame && f - this.keyframes[this.keyframes.length - 1]!.frame >= this.snapshotInterval) {
        this.keyframes.push({ frame: f, state: capture() });
        if (this.keyframes.length > this.maxSnapshots) this.keyframes.shift();
      }
      stepSilent(events);
      this.frame++;
    }
    return true;
  }

  /** Begin deterministic playback of a decoded ReplayPayload from frame 0. */
  loadReplay(payload: ReplayPayload): void {
    this.reset();
    this.mode = 'replay';
    this.replayLength = Math.max(0, payload.frames);
    let cursor = 0;
    for (const [delta, events] of payload.log) {
      cursor += delta;
      if (events.length) {
        this.replayEvents.set(cursor, events.map(e => ({ ...e })));
        this.inputs.set(cursor, events.map(e => ({ ...e })));
      }
    }
  }

  /**
   * Hand live controls back to the visitor right at `this.frame`, keeping all
   * prior history so they can still rewind or export the combined run!
   */
  takeOver(): void {
    if (this.mode !== 'replay') return;
    for (const f of [...this.inputs.keys()]) {
      if (f >= this.frame) this.inputs.delete(f);
    }
    this.replayEvents.clear();
    this.mode = 'live';
    this.replayLength = 0;
  }

  /** Export the recorded session from frame 0..this.frame as a ROM-free ReplayPayload. */
  exportReplay(game: string, identity: string, dips?: readonly DipOverride[]): ReplayPayload {
    const sorted = [...this.inputs.entries()]
      .filter(([f, ev]) => f < this.frame && ev.length > 0)
      .sort(([a], [b]) => a - b);
    const log: [number, InputEvent[]][] = [];
    let prev = 0;
    for (const [f, events] of sorted) {
      log.push([f - prev, events.map(e => ({ ...e }))]);
      prev = f;
    }
    return {
      v: 1,
      game,
      identity,
      frames: this.frame,
      ...(dips && dips.length ? { dips: dips.map(d => ({ ...d })) } : {}),
      log,
    };
  }
}

export interface TimeMachinePanelOptions {
  machine: TimeMachine;
  refreshHz: number;
  isPaused: () => boolean;
  setPaused: (paused: boolean) => void;
  onSeek: (targetFrame: number) => void;
  onStepOne: () => void;
  onShareReplay: () => Promise<void>;
  onDownloadReplay: () => void;
  onImportReplayFile: (file: File) => Promise<void>;
  onTakeOver: () => void;
}

export interface TimeMachinePanel {
  readonly element: HTMLElement;
  refresh(): void;
}

function formatTimecode(frame: number, refreshHz: number): string {
  const sec = frame / Math.max(1, refreshHz);
  const mins = Math.floor(sec / 60);
  const rem = sec - mins * 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

export function createTimeMachinePanel(options: TimeMachinePanelOptions): TimeMachinePanel {
  const { machine, refreshHz } = options;
  const root = document.createElement('div');
  root.dataset.timeMachinePanel = '';
  root.style.cssText = `display:flex;flex-direction:column;gap:11px;width:min(480px,92vw);
    padding:16px 18px;border-radius:12px;box-sizing:border-box;text-align:left;
    background:linear-gradient(150deg,rgba(24,30,68,.98),rgba(9,12,29,.99));border:1px solid #2e3875;
    box-shadow:inset 0 1px rgba(255,255,255,.06),0 18px 44px rgba(0,0,0,.55);
    font:12px ui-sans-serif,system-ui,sans-serif;color:#d5dbff`;
  for (const type of ['keydown', 'keyup']) {
    root.addEventListener(type, event => event.stopPropagation());
  }

  // Header
  const header = document.createElement('div');
  header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px';
  const eyebrow = document.createElement('span');
  eyebrow.textContent = 'TIME MACHINE';
  eyebrow.style.cssText = `color:${DECK_GOLD};font:800 10px ui-monospace,monospace;letter-spacing:2px`;
  const clock = document.createElement('span');
  clock.style.cssText = 'font:11px ui-monospace,monospace;color:#9fb0ff';
  header.append(eyebrow, clock);

  // Replay Take-Over banner (shown only while playing a shared replay)
  const replayBanner = document.createElement('div');
  replayBanner.dataset.replayBanner = '';
  replayBanner.style.cssText = `display:none;align-items:center;justify-content:space-between;gap:10px;
    padding:9px 12px;border-radius:9px;background:rgba(242,194,0,.12);border:1px solid rgba(242,194,0,.45)`;
  const replayText = document.createElement('span');
  replayText.style.cssText = 'font:600 12px ui-sans-serif,system-ui,sans-serif;color:#ffe680';
  replayText.textContent = 'Playing shared replay';
  const takeOverBtn = document.createElement('button');
  takeOverBtn.type = 'button';
  takeOverBtn.textContent = 'Take over controls';
  takeOverBtn.style.cssText = `padding:6px 12px;border-radius:7px;border:0;cursor:pointer;
    background:${DECK_GOLD};color:#1d1600;font:800 11px ui-sans-serif,system-ui,sans-serif;white-space:nowrap`;
  takeOverBtn.onclick = () => options.onTakeOver();
  replayBanner.append(replayText, takeOverBtn);

  // Scrubber timeline
  const scrubWrap = document.createElement('div');
  scrubWrap.style.cssText = 'display:flex;flex-direction:column;gap:4px';
  const scrubber = document.createElement('input');
  scrubber.type = 'range';
  scrubber.min = '0';
  scrubber.max = '0';
  scrubber.value = '0';
  scrubber.setAttribute('aria-label', 'Scrub timeline');
  scrubber.style.cssText = 'width:100%;accent-color:#f2c200;cursor:pointer';
  let scrubbing = false;
  scrubber.onpointerdown = () => { scrubbing = true; };
  scrubber.onpointerup = () => { scrubbing = false; };
  scrubber.oninput = () => {
    options.onSeek(Number(scrubber.value));
    refresh();
  };
  const rangeLabels = document.createElement('div');
  rangeLabels.style.cssText = 'display:flex;justify-content:space-between;font:10px ui-monospace,monospace;color:#7883be';
  const startLabel = document.createElement('span');
  const endLabel = document.createElement('span');
  rangeLabels.append(startLabel, endLabel);
  scrubWrap.append(scrubber, rangeLabels);

  // Transport controls
  const transport = document.createElement('div');
  transport.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap';
  const leftBtns = document.createElement('div');
  leftBtns.style.cssText = 'display:flex;align-items:center;gap:5px';
  const back3 = titleButton('−3s', 'Rewind 3 seconds', 'Jump back 3 seconds', 'normal', 'rewind');
  const stepBack = titleButton('−1f', 'Step back 1 frame', 'Step backward by one exact frame', 'quiet');
  const pauseBtn = titleButton('Pause', 'Pause or resume', 'Pause or resume the machine', 'normal', 'play');
  const stepFwd = titleButton('+1f', 'Step forward 1 frame', 'Advance one exact frame while paused', 'quiet');
  leftBtns.append(back3, stepBack, pauseBtn, stepFwd);

  // Speed selector
  const speedWrap = document.createElement('div');
  speedWrap.style.cssText = 'display:flex;align-items:center;gap:3px';
  const speeds = [0.25, 0.5, 1, 2];
  const speedBtns = speeds.map(s => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = `${s}×`;
    b.setAttribute('aria-label', `Speed ${s}x`);
    b.style.cssText = 'padding:3px 7px;border-radius:6px;cursor:pointer;font:700 10px ui-monospace,monospace;border:1px solid #303a78;background:#111634;color:#aeb7ea';
    b.onclick = () => {
      machine.speed = s;
      refresh();
    };
    speedWrap.append(b);
    return { speed: s, btn: b };
  });
  transport.append(leftBtns, speedWrap);

  back3.onclick = () => {
    options.onSeek(machine.frame - Math.round(refreshHz * 3));
    refresh();
  };
  stepBack.onclick = () => {
    options.setPaused(true);
    options.onSeek(machine.frame - 1);
    refresh();
  };
  pauseBtn.onclick = () => {
    options.setPaused(!options.isPaused());
    refresh();
  };
  stepFwd.onclick = () => {
    options.setPaused(true);
    options.onStepOne();
    refresh();
  };

  // Shareable Replay section
  const shareRow = document.createElement('div');
  shareRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding-top:10px;border-top:1px solid #232b5c';
  const shareBtn = titleButton('Share replay link', 'Copy ROM-free replay link', 'Copy a compact URL that replays this run from boot — no ROMs included', 'normal');
  const saveFileBtn = titleButton('Export file', 'Download replay JSON', 'Download this replay as a .mamekit-replay.json file', 'quiet');
  const loadFileBtn = titleButton('Load replay…', 'Load replay file', 'Play a .mamekit-replay.json file from disk', 'quiet');
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.json,.mamekit-replay';
  fileInput.style.display = 'none';
  fileInput.onchange = () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (file) void options.onImportReplayFile(file);
  };
  shareBtn.onclick = () => { void options.onShareReplay(); };
  saveFileBtn.onclick = () => options.onDownloadReplay();
  loadFileBtn.onclick = () => fileInput.click();
  shareRow.append(shareBtn, saveFileBtn, loadFileBtn, fileInput);

  root.append(header, replayBanner, scrubWrap, transport, shareRow);

  const refresh = (): void => {
    const paused = options.isPaused();
    const earliest = machine.earliestFrame;
    const latest = machine.latestFrame;
    clock.textContent = `f ${machine.frame} · ${formatTimecode(machine.frame, refreshHz)} (${machine.keyframeCount} keyframes)`;
    replayBanner.style.display = machine.mode === 'replay' ? 'flex' : 'none';
    if (machine.mode === 'replay') {
      replayText.textContent = `Replay ${formatTimecode(machine.frame, refreshHz)} / ${formatTimecode(machine.replayLength, refreshHz)}`;
    }
    if (!scrubbing) {
      scrubber.min = String(earliest);
      scrubber.max = String(Math.max(earliest, latest));
      scrubber.value = String(machine.frame);
    }
    startLabel.textContent = `${formatTimecode(earliest, refreshHz)} (oldest rewind)`;
    endLabel.textContent = formatTimecode(latest, refreshHz);

    const word = pauseBtn.querySelector<HTMLElement>('[data-word]');
    if (word) word.textContent = paused ? 'Resume' : 'Pause';
    paintTitleButton(pauseBtn, paused);

    for (const { speed, btn } of speedBtns) {
      const active = machine.speed === speed;
      btn.style.background = active ? DECK_GOLD : '#111634';
      btn.style.color = active ? '#1d1600' : '#aeb7ea';
      btn.style.borderColor = active ? DECK_GOLD : '#303a78';
    }
  };

  refresh();
  return { element: root, refresh };
}
