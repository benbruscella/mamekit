---
name: sound-309
description: "#309 sound rows (2026-12-02): four mix-stage causes found with `levels --chips` sample comparison, none in a chip; the netlist device's exact I/O rule; open: frogger first 3 samples, mario netlist"
metadata:
  type: project
---

2026-12-02, #309. I first explained the onset rows as "probably MAME's resampler" from a spectrogram. That was wrong in every case; the user said "dont skim, do good" ([[dont-skim-do-good]]). `mamekit levels <t> --input contract --alone --chips` then compared every stream sample by sample and each cause took one run.

**Method:** chips first. If a chip's own stream is "the same samples", it is right; walk down the chain to the first stream that is not. The stream files are `.cache/compare/levels/<t>/{mame,ours}-streams/`; when the tool says "first differs at 0 s" with a gain far from 1, load the two `.f32` files and look for the first unit-gain difference by hand (the tool now only rescales when that is 40 dB better).

**Causes (all in `src/hardware/speaker/runtime.ts`):**
1. A stream read by another device (AY -> FILTER_RC, timeplt) was handed each span's mean; MAME uses `audio_resampler_lofi` per output there too. Now `lofi.outputs`.
2. A netlist feeder's `stream.update` before a register write brought it only to the last 48 kHz sample; MAME renders through the write's own sample at the chip's rate. Now `feeder.lead`.
3. NETLIST_SOUND runs at its configured clock (`sound.netlistRate`, 1942: 93,750 Hz) and is resampled to the speaker; ours solved at 48 kHz.
4. `reset()` zeroed the streams' positions while machine time carries on (soft reset since #303), so everything after a reset played late by the uptime. Qix: 2.7 s. This is a player-visible bug on any reset.

5. **The netlist sound device's own I/O rule** (netlist.cpp, nl_interface.h; `renderNetlist`). Fitting timing by experiment failed twice (each fit one board); reading the source gave it in one go and 1942's `snd_nl` became the same samples over 30 s:
   - Blocks: the device updates 50 times a second (`STREAMS_UPDATE_FREQUENCY`); the netlist runs to the start of the block's last sample.
   - Input: `nld_sound_in` is a clock inside the netlist. First tick one *netlist* sample in, then every feeder period **truncated to 100 ps ticks** (so it drifts 6 us/s and wraps every 0.85 s on 1942); each block restarts at sample `floor(t*rate)+1`; a tick past the block's samples sets nothing.
   - Output: sample i of a block is the last change before `lastBlockEnd + (i+1)*floor(1e10/rate)` ticks (zero at first, so the first block is a sample "late"), never past the block's target; a solve's output lands **one tick after the solve** (`analog_output_t::push`). That one tick decided a whole block once per wrap.
   - Reset: `update_param` on every device; a resistor's is `change_state`, so every group's first solve is MIN_TS_TS (1 ns) in, not maxStep in. That solve is 1942's power-on sample (0.2477). `maxStep` is `floor` to ticks.
   - Lesson: when two fits disagree, stop fitting and read the device.

6. **kungfum's AYs were not a sound bug.** Two AY outputs differed from 11.3 s with RAM identical. `diverge kungfum --input contract --frames 0-2 --io irem_audio:iremsound:800-fffc --events` showed MAME's 6803 acknowledging an IRQ at 4.7 ms that ours never had: `irem_audio_device::device_reset` asserts the line, and a board-level device (methods run as board handlers) had its `device_start` lowered but never its `device_reset`. Now `resetHandler` on such devices (`src/kg/build.ts`), run by `runDeviceResets` before machine_reset. All six AY outputs the same samples. A chip stream that differs with RAM identical means the sound CPU's own state (not in compared RAM) left MAME: bisect with `--events` from frame 0.

7. **junglek/elevator DAC (three causes, none in the DAC).** `m_dacvol->set_clock(48000 * 32)` on a device made in the same config was dropped (`src/kg/parse.ts` handled set_clock only for patches of another config's device). `soundInputs` (get_sound_requested_inputs_mask) was emitted only for devices *made* streams by routing, and a DAC always is one, so the DAC took the "constant lo" branch. A reader at its feeder's own rate must take samples directly (`sameRate` in the speaker runtime), and `renderAhead` brings such feeders up first. Both streams the same samples.

8. **Cassette stream (spectrum/tape onsets).** `cassette_image_device::sound_stream_update` reads `get_position()` at the update, so content depends on *when* it is updated: MAME does it only on the 50 Hz sound_manager timer, through sample `floor(t*rate)` inclusive. The compiler flags such devices (`streamReadsTime`: sound_stream_update reaches `machine().time()`); the board calls `streamsUpdate` from its `sound_manager.update` timer (only where `roundTimers`), and the mix plays what that made one period later. Same samples.

9. **Mario netlist (-6 dB, then -24.5 to -31.8 dB).**
   - The -6 dB was representation. The route gain had been folded into the output's mult and offset, but MAME's per-stream file is pre-route. The plan now keeps MAME's mult and offset and carries `output.gain`, which the speaker applies in the mix. This needs regeneration: a stale tree shows x5.
   - A block also ends at every driver write, not only at the 50 Hz timer: NETLIST_LOGIC/INT_INPUT `sync_callback` calls `update_to_current_time`, which calls `stream.update`. The update runs through sample `floor(now*R)` inclusive and does nothing at time zero. After it, `process_queue` and `param->set` run (`netlistWrite`, `cut`). Feeders restart at `floor(cutTime*rate)+1`.
   - `change_state`: a group with capacitors solves at now, then applies, then reschedules after MIN_TS_TS. Any other group reschedules after one quantum.
   - Machine time truncates to ticks (`nltime_from_attotime`). `from_fp` rounds to the nearest tick. The dynamic step is max(from_fp(max(sqrt(lte/|DD2|), min_ts)), 2 ticks).
   - Pitfall: the periodic block end must be `floor(blocks*rate/50)`. `floor((blocks/50)*rate)` shifted 1942 by one sample at 5.565 s.
   - Mario is not yet the same samples. Next step: a netlist-solve event in the MAME patch.

**Speed (the user: "it's so slow"):** use `mamekit sweep --jobs 8` (18 min) to find moved goldens, never the serial matrix (68 min); `record-goldens --from-sweep <dir> <contracts>` writes them without a rerun; `test:games:matrix --jobs N` for the gate; run unit tests beside the sweep. Our stream files now pad silent updates, so `levels --chips` aligns a stream that starts late.

**MAME's default resampler is lofi** (`sound.cpp default_resampler_type`), which `resampleChannel` already implements.

**Results:** timeplt 1.60/1.60, tutankhm 4.85/4.85, qix 2.34/2.34, 1942 6.37/6.36, btime 3.21/3.16, travrusa 4.16/4.00 (onsets ours/MAME).

**Still open:**
- Frogger/Scramble/Popeye power-on: the first 1 to 3 netlist samples still differ (frogger sample 0 MAME -0.00034, ours 0.053; swing -3.758 vs -3.881), then within 2e-6. It is the reset order of the CD4066 gates, TTL proxies and UA741 model at the 1 ns first solve. Reading the source did not settle it; the tool for it would be a netlist-solve event in the MAME patch (node voltages per solve). Not done.
- mario `snd_nl` -31.8 dB (item 9). kungfum `snd_nl` -28.6 dB (first samples, as frogger).
- Our per-chip rows in the levels table (the `<tag>.stream` soundWrites) are level-change logs, not samples; trust the sample comparison, not those rows.
- MAME's stream ids are in the file name (`_snd_nl.9.0.f32`): device, stream id, output.

Related: [[sound-298]], [[sound-242]], [[instrumented-mame-patch]], [[exact-ties-309]].
