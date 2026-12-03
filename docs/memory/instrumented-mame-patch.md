---
name: instrumented-mame-patch
description: "Decision 2026-12-02: instrumented MAME (scheduler round log) is a self-managed patch kept in mamekit, built in a disposable worktree at the release tag; never a branch, never an edit to MAME_SRC, never the oracle binary"
metadata:
  node_type: memory
  type: feedback
  originSessionId: a413689f-3730-4ca0-a7e1-0c32b10f9557
  modified: 2026-12-01T23:32:34.475Z
---

Decided with the user on 2026-12-02 (during #309, for the C64 disk row). We cannot get instrumentation into MAME upstream, and MAME keeps releasing, so the method has to survive a release bump.

**Built the same day; the full procedure is in `docs/MAME.md`.**
- Patch: `tools/mame-patches/core-trace.patch` (adds `src/emu/mktrace.h`, hooks in `schedule.cpp`, `diexec.cpp`, `screen.cpp`, `ioport.cpp`). Env: `MAMEKIT_TRACE`, `_FROM`, `_TO`, `_WHAT`.
- `mamekit trace <target>` builds it (worktree `.mamekit/mame-diag/<release>/src`, binary `mk<driver>` there; ~10 min first, seconds after). `--export` writes the worktree's diff back as the patch; `--clean` removes it.
- `mamekit diverge <target> ... --rounds` runs MAME's side on it and prints rounds, timers, synchronizes, line changes, IRQ acknowledges around the first difference. No separate `MAME_DIAG_BIN`: the path is derived from the release and the contract's driver.
- **Use it first** when a difference is about order or timing. The c64/disk row took hours of inference from bus logs and its first trace showed the rule in one screen: each device that stops short of the round's target pulls the target back to where it stands (`target = max(m_localtime, m_basetime)`), so with two clocks every other round runs nothing and the first device in the list always goes first.
- The user's brief: "make the patch so good it solves all of our slow problems trying to work out wtf MAME is doing". When a new kind of question comes up that the trace cannot answer, add an event kind to the patch rather than inferring.

**Extended the same day (the user: "do all of them now"). What to reach for, in this order:**
1. `diverge <t> --frames a-b --io ... --state`: every device member, MAME's save items beside our `board.namedState()`, per frame; prints the members that *come to differ* in the window (what differs at its first frame is "standing": earlier or representation). Names the chip.
2. `--events`: our runtime writes MAME's event lines itself (`board.traceCore`: T timer, L line, K irq ack, V vblank) and the tool pairs the n-th of each stream; prints the first that differs with both times. Tolerance 20 ns (card timers sit a few ns off).
3. `--rounds`: MAME's rounds, to understand a rule once the event is known.
4. `--draws`: gfx/tilemap draw calls per frame, first that differs (ours: `board.traceDraws`, wraps `GeneratedGfxElement`/`GeneratedTilemap` prototypes only while tracing).
5. `levels <t> --chips`: MAME's per-stream output (`MAMEKIT_STREAMS`) as rows.
- `trace --all` builds one binary for every contract driver (`mkall`); `traceBinary()` prefers it.
- A callback-dispatch trace was **not** done: MAME's devcb is header-only and keeps no names at run time; `--state` catches the same bugs (a handler run twice shows as the member it steps).
- `record`/`compare`/`test:games:matrix` now run from an APFS clone of dist (`src/gen/dist-snapshot.ts`), so building during one is safe. For my own testing during a long run: `cp -Rc dist .cache/dist-dev; node bin/mamekit.js build --out .cache/dist-dev; mamekit against ... --dist .cache/dist-dev`.
- First use, c64/disk: `--rounds` gave the target-pull rule (first difference 267 -> 339 with `gridLockstep`); `--events` then named the next one in one run: the 64H156's `update_tick` fires at 5633010.938 us in MAME and 2.247 us later in ours (6th in frame 338), with the SO line 0 vs 1. Not yet fixed.

**The decision**
- The instrumentation is a **patch file kept in this repo** (`tools/mame-patches/`). It is the source of truth.
- The user considered a branch from the tag (`mame0289-mamekit`, rebased to `mame0290`) and chose the patch instead. My reasons, which the user accepted: one repo to keep right, present on a fresh clone and in CI, nothing persistent in the MAME clone, same effort at a release bump, cannot be mistaken for a MAME variant. Revisit only if the instrumentation grows to many commits over many files (`git am` turns the patches into a branch).
- **`MAME_SRC` is never touched**: it stays a clean checkout at the tag, no uncommitted files, no extra branches. The user asked this directly.
- The patch is applied in a **separate worktree** (`git worktree add --detach <dir> <tag>`) in a git-ignored directory. It is disposable (tag + patch recreate it) but kept between builds for the object files: first build of one driver ~10 min, later ones ~1 min. Removed at a release change or on request (`--clean`). The only side effect on the MAME clone is an entry in `.git/worktrees`.
- Build only the driver needed (`make SUBTARGET=<name> SOURCES=src/mame/<path>.cpp NOWERROR=1`), binary kept per release and per driver.
- **The stock `MAME_BIN` stays the oracle.** Baselines, `record`, `compare`, `audit:facts` never use the instrumented binary. It gets its own variable (planned `MAME_DIAG_BIN`) and its own cache key, and only `diverge` reads it (planned `--rounds`).

**Release bump procedure**
1. Move `MAME_SRC` and `MAME_BIN` to the new tag as usual.
2. Rebuild the instrumented binary: the command makes a new worktree at the new tag and applies the patch with `git apply --3way`.
3. If it does not apply, it must stop loudly. Fix the few lines in the worktree, re-export with `git diff` over the old patch file, commit that.

**What the patch does** (from the #275 recipe, [[mame-round-rules-275]]): in `src/emu/schedule.cpp`, turn on the round log (`VERBOSE`, 12-digit precision), write with `fprintf` to a file rather than `logerror` (`against` does not pass `-log`), gated on a time window so it is silent otherwise. It names every timer callback and each CPU's cycles run and local time per round.

**Why it is needed at all:** the round log is compiled out and neither Lua nor the debugger can see which device ran in which round. Everything else on #309 was found with the stock binary.

**Scope:** this is tooling (#311), first used for the c64/disk row of #309 ([[exact-ties-309]]). Building a diagnostic MAME is a long run the user should know about before it starts ([[ask-before-mame-sweeps]]).
