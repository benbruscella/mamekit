// Every supported arcade machine, played through the app a visitor uses.
//
// The set comes from src/games, so a machine parked in src/games/disabled/
// leaves browser QA at the same moment it leaves generation. Narrow a run with
// MAMEKIT_E2E_GAMES=pacman,galaga while bringing a machine up.

import { expect, test } from '@playwright/test';
import { contractKey, selectedContracts, snapshotKey } from '../support/contracts.ts';
import { knownIssue } from '../support/known-issues.ts';
import { audioDiagnosis, audioPeak, boardFrame, bootGame, keysFor, replayContract, screenPng, screenRefresh, trackAudioPeak } from '../support/game.ts';

for (const contract of selectedContracts()) {
  test.describe(contractKey(contract), () => {
    const known = knownIssue(contract.game);
    test.skip(Boolean(known), `known issue #54: ${known}`);

    test('plays its accepted contract on the app canvas', async ({ page }) => {
      // The replay boots at the contract's -rtc, never the host's clock. The
      // page's clock is held at a moment that moves mslug's BIOS date into
      // three checkpoints' state, so a replay that reads the host's time fails
      // every run instead of at some hours of the day (#319).
      await page.clock.setFixedTime(new Date(2026, 11, 4, 23, 59, 45));
      const faults = await bootGame(page, contract, { qa: true });

      const result = await replayContract(page, {
        actions: contract.actions,
        checkpoints: contract.checkpoints,
        frames: contract.frames,
      });

      // The app's own ROM picker assembled the regions the contract accepted:
      // right set, right CRCs, right driver-init patches and transforms.
      expect(result.regions).toEqual(contract.golden.regions);

      // Every checkpoint is bit-identical to the accepted baseline. The
      // schedule inserts a coin, presses start and works player 1's controls,
      // so matching it end to end means the app delivered all of that to the
      // board and got the accepted machine back.
      expect(result.checkpoints).toEqual(contract.golden.checkpoints);

      // The sound stream the board emitted, against the token's accepted audio
      // golden. Real-time playback cannot reproduce the offline PCM hash, so
      // without this a whole silent channel passes every other check — Gyruss
      // shipped with its entire i8039 percussion channel emitting nothing.
      expect(result.soundWrites.total, 'sound-register writes').toBe(contract.golden.audio?.writes);
      // Nonzero within 0.01%: the golden is Node's V8 and this is Chromium's,
      // and in a near-silent stretch a mix of decaying terms lands on exactly
      // 0.0 in one and a 1e-12 residue in the other. Mario's differ by four in
      // 1.49 million (#317). A channel going silent moves the count by
      // thousands; the total and every checkpoint above stay exact.
      const nonzero = contract.golden.audio?.nonzeroWrites ?? 0;
      expect(Math.abs(result.soundWrites.nonzero - nonzero), `nonzero sound writes: ${result.soundWrites.nonzero}, golden ${nonzero}`)
        .toBeLessThanOrEqual(Math.floor(nonzero * 1e-4));

      // Hashes come from the framebuffer; this is the canvas that was actually
      // presented, so a shell that stopped blitting still fails here.
      expect(await screenPng(page)).toMatchSnapshot(`${snapshotKey(contract)}-final.png`);
      expect(faults.errors).toEqual([]);
    });

    test('boots, takes a coin and is audible at full speed', async ({ page }) => {
      const faults = await bootGame(page, contract);

      // Real wall-clock play through real key events — the timestep, the
      // AudioWorklet and the browser's own scheduling all participate.
      const coin = (await keysFor(page, 'IPT_COIN1'))[0];
      expect(coin, 'no generated IPT_COIN1 binding').toBeTruthy();

      // The contract's own schedule, each action at its frame by the board's
      // own count, until anything reaches the speakers or the schedule runs
      // out. Machines disagree about everything a guess would need: when they
      // take a coin (Pac-Man at frame 300, Ghouls'n Ghosts at 2,050), how many
      // make a credit (Battlezone two), how long a coin's reset lasts
      // (Carnival), what has to be set up first (the Williams service menu,
      // Qix's reset out of test mode), and when they first make a sound:
      // Final Fight is silent through attract and its coin until frame 1,603,
      // after its second start (#317). Listening from boot lets attract music
      // count as evidence too.
      await trackAudioPeak(page);
      const audible = async () => contract.soundKind === 'none' || await audioPeak(page) > 1e-4;
      const untilFrame = async (target: number) => {
        while (await boardFrame(page) < target && !await audible()) await page.waitForTimeout(100);
      };
      for (const action of [...contract.actions].sort((left, right) => left.atFrame - right.atFrame)) {
        await untilFrame(action.atFrame);
        if (await audible()) break;
        if (action.reset) {
          // As the contract pass does it: the board's own reset.
          await page.evaluate(() => (window as unknown as { mamekit: { board: { reset(): void } } }).mamekit.board.reset());
          continue;
        }
        const codes = action.codes ?? (action.code ? [action.code] : []);
        for (const code of codes) await page.keyboard.down(code);
        await untilFrame(action.atFrame + (action.heldFrames ?? 6));
        for (const code of codes) await page.keyboard.up(code);
      }
      await untilFrame(contract.frames);
      const peak = await audioPeak(page);
      test.info().annotations.push({ type: 'audio', description: `peak rms ${peak.toFixed(4)}` });
      if (contract.soundKind !== 'none') {
        // Silence is the failure the Node audio probe cannot see: it renders
        // the DSP offline and never touches this graph. Attract mode measures
        // exactly 0 here, so any real signal clears this by orders of magnitude.
        if (!(peak > 1e-4)) expect(peak, `no sound reached the speakers: ${await audioDiagnosis(page)}`).toBeGreaterThan(1e-4);
      }

      // A machine heard early has stopped its schedule within seconds, before
      // the status line has measured anything: give it eight seconds of its
      // own frames first.
      const refresh = await screenRefresh(page);
      while (await boardFrame(page) < 8 * refresh) await page.waitForTimeout(250);

      // The status line reports emulated frames per wall-clock second. Hold the
      // machine to the lower of two bounds, because each alone is wrong for
      // some machine: the run loop caps fps at the screen refresh, so Berzerk's
      // token floor of 60 would demand 100% of the cap with no headroom; and a
      // machine the tokens already accept as slow (Ghouls'n Ghosts manages 49
      // fps flat out in Node, hence minimumFps 10) must not be asked for real
      // time it has never reached.
      const status = await page.locator('body').innerText();
      const fps = Number(/(\d+) fps/.exec(status)?.[1] ?? 0);
      const floor = Math.min(Math.floor(refresh * 0.9), contract.minimumFps);
      test.info().annotations.push({ type: 'speed', description: `${fps} fps of ${refresh.toFixed(1)} Hz` });
      expect(fps, `below the accepted floor of ${floor} fps`).toBeGreaterThanOrEqual(floor);
      expect(faults.errors).toEqual([]);
    });
  });
}
