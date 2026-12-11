---
name: altbeast-334
description: "Altered Beast #334 (2026-12-06/07): RAM/pixel/sound-exact; System 16B 68000 reset/spin rules; netlist whole blocks, LIFO ties, tick rounding, first-block/cut/block-first-input fixes; mario residue = solver ulps; init statements strip comments"
metadata:
  node_type: memory
  type: project
  originSessionId: 72fe4540-4643-4f2a-aa2e-cb4779b63d66
  modified: 2026-12-06T12:50:08.876Z
---

Altered Beast (segas16b.cpp, i8751 + 315-5195 mapper) is pixel-exact, RAM-exact, input-exact and sound-exact (both chips plus the mixer netlist the same samples) on its 2,400-frame contract. This was established 2026-12-06 on branch t3/altbeast-subissue-pr.

**68000 and System 16B rules (from MAME source):**
- RESET: asserting it only suspends the CPU. Releasing it resets the device, sets `m_totalcycles = 0` and resumes it from every suspend reason (`interface_pre_reset`).
- `vpa_sync` uses `total_cycles() % 10`, so eaten (suspended) cycles count toward the total.
- `spin_until_time` is a trigger suspend plus a timer that ends a round.
- Line changes before the scheduler starts are synchronous.
- The mapper's `open_bus_r` reads `read_word(pc)`, so a held CPU must keep its PC.

**Netlist (speaker runtime):**
- **Whole blocks:** MAME runs a netlist block whole, at 50 Hz and at driver-write cuts. Inputs are handed over through the block's update sample, inclusive.
  - Rendering up to the mix point (frames, a feeder's `stream.update`) lost every tick past the samples rendered so far: 16k YM2151 samples a second, a residual 25 dB below the signal.
  - Now `renderNetlist` stops at the blocks done and the mix waits for it (up to 20 ms).
- **Queue order on ties:** `timed_queue_linear::push` puts a new entry ahead of entries with an equal time (LIFO on ties).
  - Feeder ticks due together run the most recently queued first. At reset the inputs are queued in channel order.
  - Clues in the solve log: RCOM1/RCOM2 alternate in MAME's `solve_now` order, and the SPEECH `change_state` solve came first at the first tick.
- **Tick rounding:** `fromMachineTime` used a fixed 1e-6 tick tolerance. Past about 1 s it cut exact ticks (`fire/1e10`) one short. The tolerance is now relative (`|t|*1e-14`).
- **Nothing before the first block:** until block 0 ends, `nativeDone` is 0. Letting sample 0 through had rendered the AYs 1,333 samples ahead.
- **A cut just past a block boundary:** the chunk's cut applies whatever block the counter is on. Requiring `chunkBlock === blocks` handed out the next block's whole end, so Scramble's AYs ran 2,788 samples ahead of the sound CPU.
- **A block's first input:** a block's trailing ticks can run past what it was handed (they set nothing), but they advanced `pos`. So the unread kept at the chunk end began past the next block's first sample, and the first tick hit offset -1. Kungfum's AY went in a period late at 20.18 s; 1942 was hit the same way. Keep unread from no later than `handed + 1` of the block in progress. This needs a rate whose truncated tick period drifts across blocks (223,721 Hz in the spec).
- After these fixes, kungfum, 1942, altbeast, popeye and frogger give the same samples as MAME. Scramble (9.19 s) and scobra (9.92 s) already differed on main.
- **Mario's residue is the solver arithmetic:** values differ from MAME at the ulp level from the very first solve, on main too. The 74LS629 VCO plus the CD4020 divider turn that into a tick shift (16 ticks by 0.406 s). It needs a bit-exact matrix solve; this was not done here.
- **Typed initial arrays:** an `int32_t` member array with an initialiser is now an Int32Array, so MAME's double-to-int truncation applies. The SN76489 `m_vol_table` stamps moved, and the chips are now the same samples as MAME.
- MAME's `S -` lines in `mame-solves.txt` are `solve()` calls returning early: less than a quantum since the last step, a no-op.

**Tooling pitfalls:**
- `levels --solves` printed no comparison for this netlist. Our nets are named by one terminal and MAME's by their terminal lists. The scratch mapping was: find the MAME net whose list contains our terminal.
- `levels --dist <abs path>` is joined onto the project root; link the tree under `.cache` instead.
- The `--against` commit overlay fails once the board IR format has moved on; use `--alone`.

**Compiler:** #338's `initMachineStatements` did not strip comments, so `m_romboard = 3;` after a `// ...` line was dropped. Fixed, and the duplicate `initMemberAssignments` lowering was removed.

**Shinobi's** golden moved toward MAME through the RESET change. Its 7751 DAC was stuck with a DC level at the merge base.

Related: [[sound-309]], [[exact-ties-309]], [[dont-skim-do-good]], [[host-machine-faults]].
