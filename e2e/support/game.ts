// Driving a generated machine through the real app.
//
// Everything here goes through what a visitor touches: the game's own page,
// its ROM picker, its canvas, its AudioWorklet and window keyboard events.
// Nothing imports a generated module directly — that is the Node acceptance
// harness's job, and duplicating it here would test the wrong path.

import type { Page } from '@playwright/test';
import type { GameAction, GameCheckpoint, GameContract } from './contracts.ts';
import { romFiles } from './contracts.ts';

/** Console/page errors collected for the lifetime of one game page. */
export interface PageFaults {
  errors: string[];
}

/** Collect console and uncaught errors for the lifetime of one game page. */
export function watchFaults(page: Page): PageFaults {
  const faults: PageFaults = { errors: [] };
  page.on('console', message => {
    if (message.type() === 'error') faults.errors.push(message.text());
  });
  page.on('pageerror', error => faults.errors.push(String(error)));
  return faults;
}

export interface ReplayPlan {
  actions: GameAction[];
  checkpoints: number[];
  frames: number;
}

export interface ReplayResult {
  checkpoints: Record<string, GameCheckpoint>;
  regions: Record<string, string>;
  /** emulated frames per second while the canvas was being driven flat out */
  fps: number;
  /** sound-register writes the board emitted, counted at the shell's own sink */
  soundWrites: { total: number; nonzero: number };
}

/**
 * Load a machine the way the app does, feeding its ROM picker from the local
 * dump tree. `qa` parks the wall-clock run loop so the caller owns frame
 * advancement; without it the page runs exactly as it does for a visitor.
 */
export async function bootGame(
  page: Page,
  contract: GameContract,
  options: { qa?: boolean; hash?: string; samples?: boolean } = {},
): Promise<PageFaults> {
  const faults = watchFaults(page);
  await page.goto(
    `/app/${contract.category}/${contract.game}/${options.qa ? '?qa=1' : ''}${options.hash ?? ''}`);

  // The picker only exists once the drop screen is up; clicking the overlay is
  // the same gesture a visitor makes. A browser context that already keeps
  // the set (a reload inside one test) boots straight in and shows no drop
  // screen, so whichever comes first wins.
  const booted = () => page.waitForFunction(
    () => Boolean((window as unknown as { mamekit?: unknown }).mamekit),
    undefined,
    { timeout: 60_000 },
  );
  const dropScreen = page.locator('[data-dropzone]').waitFor({ state: 'visible', timeout: 60_000 })
    .then(() => 'drop' as const, () => 'none' as const);
  const first = await Promise.race([dropScreen, booted().then(() => 'booted' as const, () => 'none' as const)]);
  if (first === 'drop') {
    const chooser = page.waitForEvent('filechooser');
    await page.locator('[data-overlay]').click();
    await (await chooser).setFiles(romFiles(contract, { samples: options.samples }));
    // The drop screen holds its per-chip verdict on screen before booting.
    await booted();
  } else if (first === 'none') {
    throw new Error(`${contract.game}: neither the drop screen nor the machine appeared`);
  }
  return faults;
}

/**
 * Replay a contract's input schedule against the page's own canvas and report
 * the same hashes the Node contract records, so the two can be compared
 * directly instead of through a second set of baselines.
 */
export async function replayContract(page: Page, plan: ReplayPlan): Promise<ReplayResult> {
  return page.evaluate(async (input: ReplayPlan) => {
    const mamekit = (window as unknown as {
      mamekit: {
        board: { snapshot(): Record<string, unknown> & { frame: number }; reset(): void };
        regions: Record<string, Uint8Array>;
        framebuffer: Uint32Array;
        step(count: number): void;
        qaDrive: boolean;
        soundWrites: { total: number; nonzero: number };
      };
    }).mamekit;
    if (!mamekit.qaDrive) throw new Error('replay needs the ?qa=1 drive mode');

    // The page's own zip module, so the checkpoint hash is computed by the
    // same crc32 the Node contract uses. Held in a variable because the URL is
    // resolved by the browser, not by the type checker.
    const zipModule = '/runtime/core/zip.js';
    const { crc32 } = await import(zipModule) as { crc32(bytes: Uint8Array): number };
    const hash = (bytes: Uint8Array): string => crc32(bytes).toString(16).padStart(8, '0');

    // Same stable serialisation the Node contract hashes, so a state hash
    // means the same thing on both sides.
    const stableJson = (value: unknown): string => {
      if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;
      if (value && typeof value === 'object') {
        return `{${Object.entries(value)
          .sort(([left], [right]) => left.localeCompare(right))
          .map(([key, item]) => `${JSON.stringify(key)}:${stableJson(item)}`)
          .join(',')}}`;
      }
      return JSON.stringify(value);
    };
    const stateHash = (snapshot: Record<string, unknown>): string => hash(
      new TextEncoder().encode(stableJson({
        cpus: snapshot.cpus,
        credits: snapshot.credits ?? null,
        generatedDevices: snapshot.generatedDevices ?? null,
      })),
    );

    // Untrusted synthetic events carry the same `code` the shell binds on, and
    // are what the Node harness dispatches too.
    const key = (type: 'keydown' | 'keyup', code: string): void => {
      const event = new Event(type, { cancelable: true });
      Object.defineProperties(event, { code: { value: code }, repeat: { value: false } });
      window.dispatchEvent(event);
    };

    const checkpoints: Record<string, { video: string; state: string }> = {};
    const pending = [...input.checkpoints].sort((left, right) => left - right);
    let next = 0;
    const frame = (): number => mamekit.board.snapshot().frame;
    // Advance in chunks that stop exactly on each checkpoint. The shell blits
    // once per chunk, which is the only difference from a visitor's loop.
    const runTo = (target: number): void => {
      while (frame() < target) {
        const stop = next < pending.length && pending[next]! < target ? pending[next]! : target;
        mamekit.step(stop - frame());
        if (next < pending.length && frame() === pending[next]) {
          const snapshot = mamekit.board.snapshot();
          checkpoints[String(snapshot.frame)] = {
            video: hash(new Uint8Array(mamekit.framebuffer.buffer)),
            state: stateHash(snapshot),
          };
          next++;
        }
      }
    };

    const startedAt = performance.now();
    for (const action of input.actions) {
      runTo(action.atFrame);
      if (action.reset) {
        mamekit.board.reset();
        continue;
      }
      const codes = action.codes ?? (action.code ? [action.code] : []);
      if (!codes.length) throw new Error('replay action has no executable input binding');
      for (const code of codes) key('keydown', code);
      runTo(frame() + (action.heldFrames ?? 0));
      for (const code of [...codes].reverse()) key('keyup', code);
      runTo(frame() + (action.releasedFrames ?? 0));
    }
    runTo(input.frames);
    const seconds = (performance.now() - startedAt) / 1000;

    return {
      checkpoints,
      regions: Object.fromEntries(
        Object.entries(mamekit.regions)
          .sort(([left], [right]) => left.localeCompare(right))
          .map(([name, bytes]) => [name, hash(bytes)]),
      ),
      fps: input.frames / seconds,
      soundWrites: { ...mamekit.soundWrites },
    };
  }, plan);
}

/**
 * Start tracking the loudest moment reaching the speakers, measured on the
 * app's own AudioWorklet graph. Silence there is the failure the Node audio
 * probe cannot see: it renders the DSP offline and never touches this wiring.
 *
 * Tracking runs for the whole session rather than a fixed window on purpose.
 * A window has to guess when a machine makes noise, and machines disagree:
 * Space Invaders is silent until play starts, Commando plays attract music and
 * then opens a level quietly. Guessing wrong reports a healthy machine as
 * mute. Peak-over-everything answers the question actually being asked — did
 * this machine ever make a sound — and a machine whose audio path is broken
 * still reads exactly 0 throughout.
 */
export async function trackAudioPeak(page: Page): Promise<void> {
  // The audio graph starts beside the machine, not before it.
  await page.waitForFunction(() => Boolean((window as unknown as {
    mamekit: { audio: { monitor(): AnalyserNode | null } };
  }).mamekit.audio.monitor()), undefined, { timeout: 30_000 }).catch(() => undefined);
  await page.evaluate(() => {
    const audio = (window as unknown as {
      mamekit: { audio: { monitor(): AnalyserNode | null } };
    }).mamekit.audio;
    const analyser = audio.monitor();
    if (!analyser) throw new Error('audio never started');
    const samples = new Float32Array(analyser.fftSize);
    const store = window as unknown as { __qaAudioPeak: number };
    store.__qaAudioPeak = 0;
    setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) sum += sample * sample;
      store.__qaAudioPeak = Math.max(store.__qaAudioPeak, Math.sqrt(sum / samples.length));
    }, 50);
  });
}

/** The loudest RMS seen since trackAudioPeak(). */
export async function audioPeak(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as { __qaAudioPeak: number }).__qaAudioPeak);
}

/**
 * The presented screen as a PNG: the rotated, tinted frame at native
 * resolution, which is what QA is actually asking about.
 *
 * Deliberately not the `[data-screen]` canvas or an element screenshot. That
 * canvas holds the frame enlarged for the window it is in (crisp or CRT, see
 * src/runtime/screen-presentation.ts) and is then CSS-scaled to fit, so both
 * differ between a headed and a headless window. The shell keeps the native
 * frame it enlarges from and hands it to QA as `mamekit.screenFrame`.
 */
export async function screenPng(page: Page): Promise<Buffer> {
  const dataUrl = await page.evaluate(() =>
    (window as unknown as { mamekit: { screenFrame: HTMLCanvasElement } }).mamekit.screenFrame.toDataURL('image/png'));
  return Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
}

/** The screen refresh the generated board actually runs at. */
export async function screenRefresh(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as {
    mamekit: { config: { board: { screen: { refresh: number } } } };
  }).mamekit.config.board.screen.refresh);
}

/**
 * Wall-clock seconds this machine needs to reach a given emulated frame, at
 * the screen refresh the generated board actually runs at (Space Invaders is
 * 59.54 Hz, not 60).
 */
export async function secondsToFrame(page: Page, frame: number): Promise<number> {
  return frame / await screenRefresh(page);
}

/**
 * Where silence came from, for a failure message: whether the board wrote
 * any nonzero sample, and whether the audio graph ran at all (its context's
 * state, and its clock across half a second).
 */
export async function audioDiagnosis(page: Page): Promise<string> {
  return page.evaluate(async () => {
    const mamekit = (window as unknown as {
      mamekit: { soundWrites: { total: number; nonzero: number }; audio: { ctx?: AudioContext | null } };
    }).mamekit;
    const ctx = mamekit.audio.ctx;
    const before = ctx?.currentTime ?? 0;
    await new Promise(resolve => setTimeout(resolve, 500));
    return JSON.stringify({
      writes: mamekit.soundWrites,
      context: ctx ? { state: ctx.state, sampleRate: ctx.sampleRate, advancedSeconds: +(ctx.currentTime - before).toFixed(3) } : null,
    });
  });
}

/** The frame the board has run to: what a contract's schedule counts in. */
export async function boardFrame(page: Page): Promise<number> {
  return page.evaluate(() =>
    (window as unknown as { mamekit: { board: { snapshot(): { frame: number } } } }).mamekit.board.snapshot().frame);
}

/** The keys the generated bindings assign to one MAME input, e.g. IPT_COIN1. */
export async function keysFor(page: Page, label: string): Promise<string[]> {
  return page.evaluate((wanted: string) => {
    const bindings = (window as unknown as {
      mamekit: { config: { bindings: { label: string; keys: string[] }[] } };
    }).mamekit.config.bindings;
    return bindings.filter(binding => binding.label === wanted).flatMap(binding => binding.keys);
  }, label);
}
