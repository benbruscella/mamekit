---
name: speed-309
description: "#309 CI fps failures (2026-12-03): accuracy work slowed junglek 2x, C64 disk 1.6x; how they were found (main worktree + --cpu-prof per side) and the six fixes; local matrix passing does not mean CI passes"
metadata:
  node_type: memory
  type: project
  originSessionId: a413689f-3730-4ca0-a7e1-0c32b10f9557
  modified: 2026-12-02T23:38:23.156Z
---

On 2026-12-02 CI failed #309 on speed only: five fps floors (junglek, elevator, dkong, dkongjr, frogger) and both C64 disk contracts at the 8-minute hang guard. My local `--jobs 6` matrix had passed all 110. This Mac is about twice CI's speed, so **a local pass says nothing about CI floors.** Compare against main instead: a CI contract that runs 1.3x or more slower than main's last green run is a regression; 5-10% on a tight floor is runner noise (dkong/dkongjr/frogger matched main locally).

**Method that worked:**
- `git worktree add --detach <scratch>/main-wt <main sha>`, symlink node_modules, copy .env plus MAMEKIT_ROMS/SAMPLES, then `gen:all` there (6 min).
- Run `node --cpu-prof --cpu-prof-dir=X src/games/acceptance.ts <target>` on each side and diff self-time by file and by function.
- Use positionTicks for line-level hot spots.
- To find which methods run interpreted, temporarily patch `executeMethod` in dist with a counter.
- Long C64 disk profiles hit this Mac's SIGILL fault ([[host-machine-faults]]); `--cpu-prof-interval 4000` got through.
- A self-time figure with almost no positionTicks (Bus `mapRange`) is a profiler artifact.

**Causes and fixes:**
- **Card scope handlers:** `cardScope` rebuilt `deviceHandlerBindings` on every call, which missed `preparedMachineCalls`' cache (classStem regex). Pre-existing, and a sixth of C64 disk time.
- **Exact attotime:** `ExactAttotime` now holds hi/lo doubles (`wide` bigint fallback; `attos` is a getter). The save factory reads hi/lo, wide or old attos.
- **Timer walk:** `gridTimer` used `untilNextTimer` tree walks every perfect-quantum round. `soonestExpiry` walks a flat timer list instead, invalidated by `timerTopology`.
- **Taito SJ sound:** the 1.536 MHz DAC+DISCRETE updates on every DAC write, about 35k updates a second. Fixes: `addressOf` of a reference-parameter object returns the object; `sound_stream` was added to `isObjectReference`; per-update input readers; resampler fast path.

Result on this Mac: junglek 36 to 52 fps (main 73; the gap is the accurate 1.5 MHz network), C64 disk 266 s to 178 s (main 164 s). See [[interpreter-share-is-the-budget]], [[sound-309]].
