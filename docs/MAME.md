# MAME: THE SOURCE, THE BINARY, AND THE INSTRUMENTED BUILD

MAMEKIT uses MAME three ways. Each has its own copy, and they must all be the
same release.

| What | Where | Used for | Ever modified? |
|---|---|---|---|
| The source checkout | `MAME_SRC` (`.env`) | The compiler reads drivers, devices and headers from it | Never |
| The stock binary | `MAME_BIN` (`.env`) | The oracle: `audit:facts`, `mamekit against`, `record`, `compare`, `diverge`, `levels` | Never |
| The instrumented build | `.mamekit/mame-diag/<release>/` | Diagnosis only: `mamekit diverge --rounds` | It is `MAME_SRC`'s release plus our patch |

The current release is **0.289** (tag `mame0289`).

## 1. THE SOURCE CHECKOUT

`MAME_SRC` is a git clone of MAME checked out at the release tag. It is source
only: nothing is built there, and nothing in it is edited. A tool that finds
local changes in it refuses to go on.

The compiler takes machine facts from it, and attribution from its driver
headers (`copyright-holders`), never from its commit history.

## 2. THE STOCK BINARY

`MAME_BIN` is an unmodified MAME of the same release. It is the only MAME a
result is ever judged by. A binary whose version is not the source checkout's
is refused (`src/gen/listxml.ts`).

Its side of every comparison run is cached in `.mamekit/mame/<release>/`, keyed
by what MAME was given, so a baseline costs MAME's hours once.

## 3. THE INSTRUMENTED BUILD

### Why it exists

Stock MAME can be asked what the bus did (Lua taps: `mamekit diverge`), what RAM
holds and what the screen shows. It cannot be asked what its **core** did: which
device ran in which scheduler round, when a timer fired, when an input line
reached a processor. That logging is compiled out of release builds, and neither
Lua nor the debugger reaches it.

Without it, a difference in ordering has to be inferred from bus logs, which is
slow and often wrong. With it, one run prints the answer. The C64 disk row of
[#309](https://github.com/benbruscella/mamekit/issues/309) took hours of
inference and was settled by the first trace: a device that stops short of a
round's target pulls the target back to where it stands.

We cannot get this into MAME, so we carry it.

### What it is

A patch, kept in this repository: `tools/mame-patches/core-trace.patch`. It adds
one header (`src/emu/mktrace.h`) and short hooks in eight files of MAME's core
(`schedule.cpp`, `diexec.cpp`, `screen.cpp`, `ioport.cpp`, `video.cpp`,
`sound.cpp`, `drawgfx.cpp`, `tilemap.cpp`) and one device (`vector.cpp`). It changes no behaviour: every hook
only writes, and only when the environment asks.

Those files are BSD-3-Clause in MAME, and a patch carries a few of their lines
as context. The header is ours.

It answers four questions:

| Question | Asked with | What MAME writes |
|---|---|---|
| In what order, and when, did the core do things? | `diverge --rounds`, `--events` | the trace (`MAMEKIT_TRACE`) |
| Which chip's state differs, and from which frame? | `diverge --state` | every save item, per frame (`MAMEKIT_STATE`) |
| Which sprite or layer is drawn differently? | `diverge --draws` | every gfx and tilemap draw, in the trace |
| Which sound chip differs? | `levels --chips` | each stream's own output (`MAMEKIT_STREAMS`) |

| Variable | Meaning |
|---|---|
| `MAMEKIT_TRACE` | the file to write; unset, the build is silent |
| `MAMEKIT_TRACE_FROM`, `MAMEKIT_TRACE_TO` | the window, in seconds of machine time |
| `MAMEKIT_TRACE_WHAT` | comma list of `round,timer,arm,line,screen,suspend,port,draw` (default: all but `port` and `draw`) |
| `MAMEKIT_STATE`, `MAMEKIT_STATE_FRAMES` | a directory and `a-b`: every save item of the machine is written as `state-<frame>.txt` for those frames, counted as the frame notifier counts them |
| `MAMEKIT_STREAMS` | a directory: every sound stream's output before mixing or resampling, as `<device>.<stream>.<channel>.f32` with its rate in a `.rate` file |

One event a line. Times are seconds with all eighteen attosecond digits, so two
events can be ordered exactly.

| Line | Meaning |
|---|---|
| `R base target why` | a round begins; `why` is `quantum` or `timer` |
| `X tag ran local total` | a device ran `ran` cycles and stands at `local` |
| `M target` | a device stopped short and the round's target moved to it |
| `E tag local` | a device with no clock was brought to the target |
| `T expire name param` | a timer's callback is about to run |
| `A now expire period name` | a timer was armed (`adjust`) |
| `Y now expire name` | a temporary timer was made (`synchronize`, `timer_set`) |
| `N now name enabled` | a timer was enabled or disabled |
| `B now tag stolen` | the running device's slice was aborted |
| `Q now tag line state vector` | an input line change was asked for (`set_input_line`) |
| `L now tag line state vector` | the change reached the device |
| `K now tag line vector pc` | the device acknowledged an interrupt |
| `H now tag suspend\|resume reason` | a device was suspended or resumed |
| `V now tag begin\|end frame` | VBLANK began or ended; `frame` is `frame_number()` after it |
| `U now tag scanline` | `update_partial` |
| `O now tag beamy beamx` | `reset_origin` |
| `F now` | the input ports' frame update |
| `P now tag value` | an input port was read |
| `D frame name w h code color flipx flipy x y [scalex scaley]` | a gfx element was drawn (`name` is drawgfx.cpp's: `transpen`, `prio_zoom_transpen`, ...) |
| `G frame tag w h rows cols scrollx scrolly flags priority` | a tilemap was drawn |
| `W frame x y color intensity` | a point was added to the vector display list (vector.cpp) |
| `C frame` | the vector display list was cleared |

A state file has one line an item, `name valsize count hex`, where `name` is
MAME's own (`MOS 6526 CIA/:u1/0/m_icr`); an item over 64 KB is `crc32:<hex>`.
Our devices are compiled from MAME's source, so the same member has the same
name on our side, which is what makes the two comparable member by member.

### Why a patch and not a branch

Decided on 2026-12-02. A branch from the tag (`mame0289-mamekit`, rebased onto
each release) was the alternative. The patch won because:

- it lives with the tool that reads its output, is reviewed in the same pull
  requests, and is there on a fresh clone;
- nothing persistent is added to the MAME clone, and `MAME_SRC` stays a clean
  checkout of the tag;
- a release bump is the same work either way (a three-way apply or a rebase),
  and both fail loudly in the same place;
- it cannot be mistaken for a MAME variant.

If the instrumentation ever grows to many commits over many files, `git am`
turns the patches into a branch in a minute.

### Building it

```sh
npm run mamekit -- trace <target>      # e.g. c64, polepos
```

This:

1. checks that `MAME_SRC` has no local changes;
2. makes a git worktree of it at the same commit, in
   `.mamekit/mame-diag/<release>/src` (git-ignored), if there is none;
3. applies every patch in `tools/mame-patches/` there;
4. builds **only the target's driver** (`make SUBTARGET=mk<driver>
   SOURCES=<driver file>`), into `.mamekit/mame-diag/<release>/src/mk<driver>`.

The first build takes about ten minutes. The worktree keeps its object files, so
a second driver, or a changed patch, takes about a minute.

```sh
npm run mamekit -- trace --all         # one binary holding every contract's driver
```

Do this once per MAME release (the best part of an hour). With it built, no
machine needs a build of its own: every command below finds it.

The worktree is **disposable**: the release and the patch make it again. It is
kept only for speed. Its one trace in the MAME clone is an entry in
`.git/worktrees`, which `mamekit trace --clean` removes with it.

### Using it

```sh
npm run mamekit -- diverge c64 --scenario disk --frames 267-267 \
  --io u7:dd00-dd0f --io iec8:c1541:ucd5:1800-180f --rounds
```

`diverge` takes four options that run MAME's side on the instrumented binary.
They can be combined, and each keeps both sides' files in
`.cache/compare/diverge/<target>/`.

| Option | Use it when | What it prints |
|---|---|---|
| `--state` | RAM or pictures differ and you do not know which chip | Every member of every device, MAME's beside ours, at each frame of the window: the members that come to differ and the frame they do. What already differs at the first frame is counted, not listed |
| `--events` | Something happens early or late | Each timer's firings, each input line reaching a processor, each interrupt acknowledge and each VBLANK edge, MAME's against ours, and the first that differs with both times |
| `--rounds` | You need to see why MAME ordered things as it did | MAME's scheduler rounds around the first difference: base, target, the cycles each device ran, timers fired and armed, synchronizes |
| `--draws` | Pictures differ and RAM does not | Every gfx element and tilemap draw of each frame, in order, and the first that differs |

Start with `--state` and `--events`: they name the chip and the event without
anything being read by eye. `--rounds` is for understanding a rule of MAME's
once the event is known.

Our side of `--events`, `--draws` and `--state` comes from the runtime itself
(`GeneratedBoard.traceCore`, `traceDraws`, `namedState`), written in MAME's own
line formats, and costs nothing when no run is being traced.

```sh
npm run mamekit -- levels 1942 --input contract --chips
```

`levels --chips` adds a row for each of MAME's sound streams under ours, and
then sets every stream beside ours **sample by sample**, at its own rate and
before any mixing: "the same samples", or the first sample that differs and how
far below MAME's the difference is. Chips that are the same samples are right
whatever the mix does later, so the first stream that is not is where a sound
difference starts. On #309 this turned "the onsets differ, probably the
resampler" into four separate, exact causes in the mix, none of them in a chip.

A vector board has no pixels of MAME's to match (MAME's picture is its own
renderer's), so it is judged by its display list: `diverge --draws` compares
every point added to it and every clear.

The instrumented binary is never an oracle. Only `diverge --rounds` runs it, it
is passed `--no-mame-cache`, and its results go into no baseline.

### Changing it

Edit the files in the worktree as if it were a branch, rebuild with
`mamekit trace <target>`, and when it does what you want:

```sh
npm run mamekit -- trace --export     # writes tools/mame-patches/core-trace.patch
```

Then commit the patch here. Add a line to the table above and to
`describeTraceEvent` (`tools/compare/mame-trace.ts`) for a new event kind.

Rules for the patch:

- It must not change what MAME does. A hook writes a line and nothing else.
- It must be silent, and cost one branch, when `MAMEKIT_TRACE` is unset.
- Keep hooks to one or two lines at stable places (function entry, an existing
  log line), so they survive MAME's own edits.

## 4. MOVING TO A NEW MAME RELEASE

All three move together.

1. **Source.** In the MAME clone: `git fetch --tags && git checkout mame0290`.
2. **Binary.** Install the stock MAME of the same release and point `MAME_BIN`
   at it. A mismatch is refused by name.
3. **Caches.** MAME's cached runs are per release (`.mamekit/mame/<release>/`),
   so the old ones are simply not read. A baseline recorded against the old
   release is not a baseline for the new one: record again (`mamekit record`,
   which needs the owner's OK: it is hours of MAME).
4. **Facts.** `npm run audit:facts`, then generation and the usual gates.
   **MAME's gate** (`src/games/mame/`) holds the old release's hashes, and
   each file names its release: write them again with `mamekit gate` once the
   baseline is recorded (its runs fill the cache the gate reads). A frame the
   new MAME draws differently is MAME's change, not ours, so take it from the
   new release rather than departing from it.
5. **The instrumented build.** `npm run mamekit -- trace <target>` makes a new
   worktree at the new release and applies the patch with a three-way merge.
   - If it applies: done.
   - If it does not: the command stops and names the patch. Fix the few lines in
     the worktree it names, run `mamekit trace --export`, and commit the new
     patch. The hooks sit in old, stable code (`timeslice`, `execute_timers`,
     `set_state_synced`, `vblank_begin`), so this should be rare.
6. **Old worktree.** `npm run mamekit -- trace --clean-all` removes the previous
   release's worktree and binaries.
7. Update the release named at the top of this file and in `CLAUDE.md`.
