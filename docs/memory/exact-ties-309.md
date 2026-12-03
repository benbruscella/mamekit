---
name: exact-ties-309
description: "#309 (2026-12-02): the scheduler and wiring rules behind the last RAM differences on the C64/Spectrum tapes, The Simpsons, Pole Position; what c64/disk still needs (MAME's round log)"
metadata:
  node_type: memory
  type: project
  originSessionId: a413689f-3730-4ca0-a7e1-0c32b10f9557
  modified: 2026-12-02T11:08:04.673Z
---

#309, 2026-12-02. Each was found with `mamekit diverge` plus a scratch probe of our side; each is exact against MAME afterwards (pictures and RAM over the whole contract).

**MAME rules confirmed in schedule.cpp / screen.cpp**
- `timeslice` runs a cycle only when `delta >= m_attoseconds_per_cycle` (no `+ 1`). So a timer at T fires **before** cycle `floor(T)` of every executing device, and after every cycle that ends by T. A bus access stamped cycle R sees every timer with expiry < R+1.
- Under a perfect quantum our 6502 runs one cycle a slice (`elapsedCycles()` is always 0 at an access, so `catchUpDeviceTime(lag)` does nothing there). The fix is `leadTimers`: the cycle's device time goes to the timers first with hosted processors held, then the cycle runs, then the hosted processors run theirs (`timerLeadSeconds`, `hostedProcessorsHeld`, `releaseHostedProcessors`).
- That delivery must not use `TIMER_NOW_TOLERANCE_SECONDS` (1e-10): the real ties are 7 ps and 62 ps. `withPreciseTimerDelivery` (1e-13, strictly inside the cycle).
- `preFire(overshoot)` with a negative overshoot (a timer fired early within tolerance) gave hosted processors more than the lump and never took it back: 67 ps every third of a second on the C64's CIAs.
- `time_until_pos` measures from a VBLANK start and time zero is one: the first `vblank_begin` is a frame after power-on, and `vblank_end` is armed from it. So the first pass of the vbend line ends nothing, and `frame_number()` is frames run minus one (Spectrum FLASH).
- `vblank_end` calls registered VBLANK delegates before `frame_update` on an `UPDATE_AFTER_VBLANK` screen (K052109 `update_scroll`).
- Between frames `machine().time()` is the scheduler base, not the CPU's overrun position: a host action there (tape Play) otherwise starts a cycle late.

**Round grid rules (Elevator Action, 2026-12-02; RAM-exact both runs to frame 1800 after them)**
- Found by comparing every round's base and target to the attosecond: a temporary `R`/`X` probe in `runProcessors` against MAME's `R`/`X` trace lines. The first round that differs names the rule. A RAM difference at frame 893 started at 2.56 ms.
- First frame: no `vblank_end` timer, so no round ends at vbend and no `screen_vblank` 0 events run (`vblankEndArmed`, `isBoundary`). This is the same rule as the `frame_number` bullet above, now also covering rounds and events.
- A round ends only at a timer. In a quantum window our runner pays lines one at a time, but a line end with no timer is not a round end: the round runs base + quantum, up to the next timer line (`crossesLine`, `nextTimerLine`). The same applies to the round the window closes in. Consequence: the base can now start a `runProcessors` call past its first line's start. `roundStart` must then be that line's start, not the base, or every line position (device clock, timer bounds) is off. That broke Up'n Down, Gauntlet and Marble until it was fixed. To find which rule breaks a board, switch each rule off in turn.
- `perfect_quantum` does not cut the running slice (add_quantum only changes the next timeslice). Taito SJ's ZLSTATUS read asks for it with no synchronize. Latch writes and input lines synchronize on their own.
- A timer held exactly that lies 1–16 as past the base (inside `TIMER_SLOP`) still gets its own round, and the next base is its expiry (`nextTimerExact`). Example: the 50 Hz `sound_manager` timer, with a perfect-quantum grid that accumulates truncated quanta.

**Silent mis-wirings**
- A driver's `m_exp->get_card_device()` was unbound and read 0 (`hostedSurface.get_card_device` now answers it). Symptom: Spectrum odd ports floated instead of reaching the default kempjoy card.
- `configureHostedProcessor` bound a hosted MCU's port callbacks that `wireGeneratedDevice` had already bound; a devcb runs every listener, so the host method ran twice per access. Harmless for latches, fatal for a read with side effects (Pole Position `steering_changed_r`). Check `device.listening(signal, slot)` first.

**Diagnosis notes**
- A `--watch` PC of a *hosted MCU* differs from MAME's by an instruction or two all the time (round structure); it is not evidence the MCU is out of step.
- Z80 boards: MAME's tap logs every opcode byte fetch, ours does not, so a ROM-range read tap never lines up. Tap RAM the program does not execute (the stack).
- `maincpu:io:a-b` taps an I/O space.
- The harness presses a relative control's key as an instant `relativeDelta` plus the frame's ramp, and reads interpolate inside the frame; MAME is given the end-of-frame value as an override. That did **not** cause a RAM difference once the MCU was right.
- Audio rows with level 0.1 dB and bands 0.5 dB but different onsets: the onset measure (`tools/compare-audio.mjs`) counts crossings of 1.4x the mean magnitude, and MAME's resampler leaves aliased AY tones in the gaps that our averaging does not. Not chased further.
- "Attract sound under the silence floor" (1942, frogger, scramble): MAME's wav has a one-sample power-on click and a 50 ms filter settle, then exact zeros.

**c64/disk, c64p/disk, both tapes and snes/smkart: RAM identical at every frame (closed 2026-12-03).**
- 1541 (a card's processor): its devices get the cycle the processor is about to run first (`leadCardTimers`, like `leadTimers` for the board), and a timer armed in that cycle counts from the cycle's start, not from the devices a cycle on (`setGeneratedTimerArmLead`). The symptoms were a GCR byte 1.4 us late and the VIA IRQ an instruction late.
- SNES: a cartridge processor with no perfect quantum (DSP-1) runs in the round after the board's processors, as a hosted MCU does. A precise driver timer never fires through delivery or at the round-end beam catch-up when `roundTimers` is set (`firePreciseTimers` returns); the next round's start fires it. This change also moved stamps on berzerk, c64p basic/cartridge and snes/smw, all still the same against MAME.

Related: [[ram-and-pictures-303]], [[perfect-quantum-device-access]], [[mid-instruction-timer-order]], [[diverge-tap-addressing]], [[codegen-silent-zero]].
