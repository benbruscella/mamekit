# CONTRIBUTING

This guide defines how to change MAMEKIT and how to add a machine without
turning the repository into a collection of handwritten emulator ports.

Read [SYSTEM ARCHITECTURE](ARCHITECTURE.md) before changing compiler
boundaries. Read [TESTING](TESTING.md) before accepting a generated behavior
change or recording a game golden.

## 1. CONTRIBUTION CONTRACT

MAMEKIT is a MAME-source compiler, not a general C++ transpiler and not a
TypeScript rewrite of MAME. Contributions must preserve these invariants:

1. Emulated hardware behavior comes from MAME source, macro DSLs, opcode DSLs,
   the knowledge graph, and typed intermediate representations.
2. `src/runtime` contains only generic IR execution and browser services. It
   must not contain handwritten MAME CPUs, sound chips, video systems, boards,
   or game drivers.
3. Machine-specific facts belong in MAME source-derived graph or IR data, not
   in game-name conditionals.
4. A generated distribution is self-contained. Files under `dist` must not
   import `src`, absolute local paths, or another stale build tree.
5. Unsupported source forms fail visibly through diagnostics and reports.
   They are not silently approximated to make a catalog entry appear playable.
6. ROMs are supplied locally for testing. They are never committed, copied
   into `dist`, served, deployed, or stored as CI artifacts. CI downloads the
   contracts' ROM closure from the public ROM mirror
   (`npm run fetch:acceptance-roms`) once, keeps it in the repository's
   Actions cache, and its real-ROM shards restore it from there.

MAME-specific assumptions are expected. It is reasonable for a compiler to
understand MAME conventions such as `_AUDIO` device types, `mute_w`, address
map builders, `GAME` macros, or an opcode-list DSL. It is not reasonable for a
shared emitter or runtime to ask whether the current game is `invaders`,
`pooyan`, or any other short name.

Hardware-specific compilers are also valid when the hardware is identified by
the extracted machine graph and its MAME source definition. The distinction is
important: a generated AY8910 implementation is reusable source lowering; a
checked-in `pooyan-sound.ts` implementation is a game port.

## 2. DEVELOPMENT ENVIRONMENT

Required:

- Node.js 23.6 or newer;
- dependencies installed with `npm ci`;
- a MAME checkout, normally at `../mame`;
- legally obtained local ROMs for acceptance and browser testing only.

Name this machine's paths in a git-ignored `.env` at the repository root;
`.env.example` lists every variable (`MAME_SRC`, `MAME_BIN`, `MAMEKIT_ROMS`,
`MAMEKIT_SAMPLES`):

```sh
cp .env.example .env    # then fill in the paths
```

A variable set in the shell wins over `.env`, and `--mame-src` wins over both.

Start from a valid repository and compiler baseline:

```sh
npm ci
npm run test:unit
npm run test:current
```

`test:current` deletes and regenerates `dist`. Do not preserve local changes
there; it is disposable compiler output.

## 3. CHOOSE THE CORRECT OWNER

Fix the earliest stage that has lost or misrepresented the MAME fact.

| Evidence | Correct owner |
|---|---|
| Declaration, macro, clock, map, ROM, input, or graphics fact is absent | `src/kg/parse.ts` or graph construction |
| C++ class, method, statement, or source span is absent | MAME AST/source discovery |
| Required entity exists but is not reachable | knowledge-graph edge or closure logic |
| Handler syntax cannot be represented | handler IR parser or operation vocabulary |
| CPU instruction or state semantics differ from MAME | CPU compiler, opcode DSL, or code generator |
| Device method cannot execute | generic device compiler or handler lowering |
| Palette, bitmap, tile, sprite, crop, or rotation is wrong | video compiler and generated video plan |
| Audio ports, topology, clocks, components, routing, or gain are wrong | the chip's compiled device, its routes, or the stream mix |
| Correct IR executes incorrectly for multiple machines | generic runtime |
| Only one game appears to need a shared-code branch | graph or IR is missing a source-derived fact |

Do not start by patching the visible browser symptom. Inspect the graph,
machine IR, hardware closure, provenance, and diagnostics first.

## 4. ADDING A MACHINE

The target outcome is a small QA token plus reusable compiler improvements.
Adding the next machine should not add a board implementation, CPU port,
renderer, or sound class under `src`.

### CANDIDATE WORKFLOW

The canonical path. The steps after it are the detailed reference for each
stage.

Start with only the MAME short name:

```sh
npm run game:init -- <shortname>
```

This finds the driver in the configured MAME checkout, extracts the selected
machine, generates an isolated runnable app, writes a capability-gap dossier,
and creates a `candidate` pair under `src/games/candidates/`. A candidate is
included in clean generation, compiler coverage and the published catalog,
where the menu labels it EXPERIMENTAL, but it is not accepted: the real-ROM
acceptance sweep skips it until promotion.

#### Bring the candidate up

1. Read `.cache/dev/<shortname>/games/<category>/<shortname>/CAPABILITY_GAP.md`.
   Implement missing behavior as reusable extraction, typed IR, generated
   execution, or a capability selected by source shape. Never add a game-name
   runtime branch.
2. Rebuild the isolated target with `npm run game:dev -- <shortname>`. Open its
   app and compare cold boot, controls, video, audio, reset, and active play
   with the pinned MAME revision.
3. Edit the scaffolded `.game.ts` machine/media definition and add one or more
   deterministic scenarios. Computers can stage BIOS, cartridge, quickload,
   cassette, floppy, and peripheral support independently; a scenario should
   claim only the media it actually verifies.
   Keyboard chords are executable now. Analog and machine-signal actions are
   planned vocabulary: acceptance and promotion reject them until a generated
   input binding is implemented. Use the existing `reset: true` action for a
   board reset; a declared `signal: 'reset'` is not a reset implementation.
4. Keep source-shape assertions in the adjacent `.game.spec.ts`. Put reusable
   parser, compiler, CPU, device, or renderer assertions beside the owning
   implementation.
5. Run `npm run game:check -- <shortname>` frequently. Before promotion, run a
   clean full generation and audit so the candidate is tested in the same
   hardware closure as accepted targets.

For ambitious platforms, treat the dossier as a dependency plan. Related
targets such as Mortal Kombat and NBA Jam should share TMS34010, T-Unit video,
DMA-template, and sound-board capability work while retaining separate source
protection, init, input, and acceptance facts. A peripheral such as a 1541 is
a composed machine with its own CPU, devices, bus, firmware, media, and tests;
it need not block an earlier C64 cartridge/PRG milestone.

#### Record and promote

Only record a golden after the target is visibly correct and the scenario
exercises real behavior:

```sh
node src/games/record-goldens.ts <shortname>
npm run game:check -- <shortname>
npm run audit:game-package -- <shortname>
npm run game:promote -- <shortname>
```

To record one scenario, use `<shortname>:<scenario-id>`; a bare machine name
records each scenario into its own golden. Recording also works against the
isolated tree with `MAMEKIT_OUT_ROOT=.cache/dev/<shortname>`. The full build
generates and publishes candidates as preview (EXPERIMENTAL) entries; the
real-ROM acceptance sweep (`npm run test:games` and the CI ROM job) leaves them
out. Promotion rebases the moved pair's relative imports.

A machine with a `SAMPLES` device records against its real sample set, from
`.data/samples/<set>.zip` (`make -C .data samples-status`), so its golden is the
recordings MAME plays. The harness refuses to run without the set.

Review every golden change. Region changes imply ROM or patch changes; early
state changes imply execution/lifecycle changes; framebuffer changes imply
video/timing changes; audio write changes imply routing or scheduling; PCM-only
changes imply synthesis/resampling. Never update a golden merely to make a
failure disappear. Promotion requires accepted-level contract validation, a
playable runtime report, and a complete package audit before moving the pair
into `src/games/`.

Goldens remain inline for now. They are strongly typed and reviewed beside
the scenario that produces them; the recorder locates the selected scenario
using the TypeScript syntax tree. Move them to JSON only if payload size becomes a
measured maintenance problem; doing so now would add loading/schema indirection
without reducing onboarding work.

#### Final gates

```sh
npm run test:unit
npm run test:current
npm run test:games
MAMEKIT_E2E_GAMES=<shortname> npm run test:e2e
```

The full QA rationale lives in [Testing](TESTING.md); the debugging checklist
and presentation requirements are the steps below. To compare a candidate's
pictures, RAM and bus traffic with MAME itself, run
`npm run mamekit -- against <target>` (it loads candidate contracts too);
[Engineering](ENGINEERING.md) section 7 documents it and the rest of the
comparison commands.

### QUICK PATH

For an already listed target, the normal sequence is:

```sh
node bin/mamekit.js graph <target>       # inspect extraction first
npm run clean
node bin/mamekit.js <target> --skip-app  # generate only this machine
node bin/mamekit.js --build-runtime --build-app --targets <target>
npm run audit:generated
npm run audit:game-package -- <target>  # after adding local presentation assets
npm run serve                            # verify ROM, input, video and audio
```

Register bring-up work as an explicit candidate. It joins clean generation and
the published catalog, where the menu labels it EXPERIMENTAL, but not the
required real-ROM acceptance sweep. `npm run test:candidates` runs every
candidate contract locally; quote its result in a PR that touches a candidate,
so one that worked and then stops is seen (issue #208). On a pull request CI
runs the candidates the diff reaches with checks that can't be faked (ROMs,
unresolved calls, a screen that draws and moves, save-state replay, the MAME
gate: TESTING.md section 7); started by hand (Actions -> CI -> Run workflow) it
runs every candidate in full. Discovery adds it only
when both
`src/games/candidates/<target>.game.ts` and its colocated spec exist; an
orphaned file is an error.

The reverse holds for a target that regresses: move the module and its spec
into `src/games/disabled/` with a header note saying what play-testing found,
and it stops being generated, audited and shipped while its spec keeps
compiling the driver under `test:unit`. Issue #53 parked the first batch there;
#145 re-enabled or dropped every parked target, so the folder does not exist
today. Discovery (`src/games/discovery.ts`) still honours it.

### STEP 1: IDENTIFY THE TARGET

Use the MAME short name. Targets are discovered from contract files; there is
no package-script list to edit. The one handwritten list is `SYSTEM_TARGETS` in
`src/gen/targets.ts`, which names the consoles (`nes`, `coleco`, `a2600`,
`gameboy`) that are generated whether or not a contract accepts them; each also
has its own contract.

Extract its graph:

```sh
node bin/mamekit.js graph <target>
```

Inspect the CLI digest and generated graph. Confirm:

- game/system declaration, parent and category;
- machine configuration call chain;
- CPU and device tags, types and clocks;
- program and I/O maps, masks, shares and handlers;
- ROM regions, loads, offsets, sizes and hashes;
- input polarity, defaults and DIP switches;
- graphics layouts, decode entries and palette dependencies;
- callbacks, interrupts, screen timing and source locations;
- audio routes and source-defined sound hardware.

Useful output is under:

```text
dist/games/arcade/<target>/
dist/games/consoles/<target>/
dist/games/computers/<target>/
```

`graph.json` is the target-reachable graph. `graph.full.json` contains the
full parsed driver context. If either is visibly incomplete, fix extraction
before attempting browser debugging.

### STEP 2: GENERATE THE TARGET IN ISOLATION

A target that is not yet registered cannot use the `--targets` runtime/app
build: `src/cli.ts` refuses any target outside the required set ("invalid
runtime closure targets"). Generate a new target into its own isolated tree
under `.cache/dev/<target>` instead, which leaves `dist` untouched:

```sh
npm run game:init -- <target>   # first run: isolated tree plus a candidate pair
npm run game:dev -- <target>    # rebuild the isolated tree after a change
npm run audit:generated -- .cache/dev/<target>
```

Inspect at least (under `.cache/dev/<target>/` rather than `dist/`):

```text
generated/board.json
generated/provenance.json
runtime-report.md
runtime-report.json
dist/runtime/generated/hardware-report.md
dist/runtime/generated/hardware-manifest.json
```

The generated board module composes JSON machine IR with generic runtime
construction, and inlines emitted JavaScript for hot handlers
(`defined.compiledHandlers`, from `src/gen/emit-handler-codegen.ts`), so a
large generated module is expected. Game-name logic or behavior that did not
come from MAME source in that module indicates the wrong layer.

### STEP 3: CLOSE GENERATION GAPS

Treat each failure as evidence about a missing compiler capability:

1. A generator error usually identifies a parser, reachability, or unsupported
   source-shape gap.
2. A missing handler identifies the exact method or MAME expression that needs
   generic lowering.
3. A blocked hardware type identifies a CPU, device, video, or audio definition
   absent from the generated hardware closure.
4. Incorrect runtime behavior with correct IR identifies a generic executor
   defect.

Implement the narrowest reusable lowering rule that faithfully represents the
MAME source. Preserve the source file and span in the resulting IR. Add a
colocated compiler spec for every new AST shape, expression, operation, or
hardware semantic.

Profile before adding an optimization. If a source-derived device method is
slow because a large loop is walking handler IR, extend generic device codegen
rather than replacing the device with handwritten TypeScript. Keep unsupported
methods on the interpreter path and add a compiled-versus-interpreted
differential spec covering writes, framebuffer effects and complete device
state.

Never solve a gap by:

- adding `src/runtime/z80.ts`, `ay8910.ts`, or another handwritten chip;
- adding a game-named board, video, or audio runtime module;
- copying C++ behavior into a game token;
- checking `game === '<target>'` in shared code;
- checking a game-family device type when a generic MAME method or extracted
  capability expresses the same fact;
- marking unresolved hardware executable only to unblock the app;
- embedding serialized machine JSON in generated JavaScript;
- using Emscripten or WebAssembly as an alternate execution path.

### STEP 4: ADD THE QA TOKEN AND SOURCE SPEC

Add adjacent files:

```text
src/games/candidates/<target>.game.ts
src/games/candidates/<target>.game.spec.ts
```

Create these with `npm run game:init -- <target>` and follow the
[candidate workflow](#candidate-workflow). Do not hand-copy a registration.

Use an existing token only as a schema example. The token may declare:

- MAME short name, category, driver and machine configuration;
- ROM environment variable;
- expected native screen dimensions and generated audio kind;
- frame count, input schedule and minimum throughput;
- reviewed region, state, video and audio hashes.

It must not implement emulation behavior. The adjacent spec should assert the
MAME source facts and generated lowering essential to this machine. Generic
compiler behavior remains tested beside its compiler.

The candidate pair is auto-discovered and joins clean generation and the
published catalog (labelled EXPERIMENTAL), but remains outside the real-ROM
acceptance sweep until `game:promote` verifies its golden, runtime report, and
package. Extend `acceptance-harness.ts` only for a reusable machine capability,
never for game logic.

### STEP 5: VERIFY WITH REAL ROMS

Place the local archive at the token's default path or use its environment
variable. `npm run test:games` iterates accepted contracts only;
`node src/games/acceptance.ts <target>[:<scenario>]` checks one contract,
candidate or accepted, against its golden, and `npm run test:candidates` checks
them all. To record a candidate's golden, run its contract through the
recorder, which drives the same harness:

```sh
MAMEKIT_<TARGET>_ROM=/path/to/<target>.zip node src/games/record-goldens.ts <target>[:<scenario>]
```

It rewrites the token's `golden`; review that diff as described in step 7.

Validate all of the following before recording a baseline:

1. every required ROM validates and assembles into the expected region;
2. reset and boot progress rather than settling into an error loop;
3. coin and start inputs work with the extracted polarity;
4. gameplay input reaches the machine;
5. orientation, visible area, crop and placement match MAME;
6. tiles, sprites, priorities, clipping, masks and colors remain correct during
   active gameplay, not only on the title screen;
7. audio routing works and pitch, timing, mute and gain are credible;
8. frame rate remains above the token threshold;
9. browser console and page error logs remain empty.

Run the generated app and inspect the actual canonical output:

```sh
npm run serve
```

Use screenshots and canvas-pixel checks at desktop and mobile sizes. Exercise
the game long enough to reach moving sprites, score areas, clipping boundaries,
interrupt-driven transitions, and audible effects.

Passing hashes do not prove correctness. A deterministic test can faithfully
preserve a deterministic bug. Compare questionable behavior with MAME or a
trusted reference before accepting it.

### THE 40-GAME BRING-UP CHECKLIST

The first large arcade batch exposed a set of recurring traps. Treat this as a
mandatory checklist, not optional debugging advice. Most apparently unrelated
"does not boot", "no sound", corrupt-sprite, and false-blocker reports came
from one of these patterns.

#### 1. Prove a cold boot before testing inputs

Run the machine from reset with **no input at all** until MAME reaches its
attract/title state. Capture intermediate frames and compare their emulated
times with the same MAME revision. Then run a separate coin/start/gameplay
scenario.

Do not let an acceptance action hide a boot failure. Several boards ignore
coin/start during RAM, ROM, audio-board, or bookkeeping self-test; pressing a
key at a generic frame can be discarded, accidentally skip a state, or make a
broken attract path look healthy. Put input actions after the observed ready
state, not after an assumed number of seconds.

MAME has no universal `booted` signal. Drivers know about reset lines,
interrupts, watchdogs, device handshakes, and video updates, but "ready for a
player" is game software state. Do not add timers, fake boot-complete flags, or
UI spinners that guess. The stable user feedback is the board's real output;
the stable test is an observed title/attract checkpoint followed by accepted
coin and start inputs.

For a reference timeline, compare frames against MAME itself with
`mamekit against`. It boots MAME cold (fresh NVRAM and cfg directories, since
MAME writes NVRAM back on exit), windowed, from the binary `MAME_BIN` names in
`.env`, which must be the source checkout's release:

```sh
npm run mamekit -- against <target> --frames 300,600,900 --ram
npm run mamekit -- help against      # every option
```

MAME's side is cached by what MAME was given, so running it again after a fix
only re-runs ours. [ENGINEERING](ENGINEERING.md) section 7 documents the
options, the cache and the baseline commands.

#### 2. Never test new source against stale or mixed `dist`

`npm run build` type-checks; it does not update the JavaScript that the ROM
acceptance harness and browser load from `dist`. Rebuild runtime/app output
after changing runtime, generated hardware, or handler execution.

A target-only hardware build over the full catalog is deliberately refused:
its registry, closure, reports, and catalog describe different worlds. A
runtime report from such a mixed tree can both invent blockers and conceal real
ones. Targeted builds are useful only in an isolated/empty distribution. Before
recording status or goldens, always do:

```sh
npm run gen:all
npm run audit:generated
```

If a test passed before a rebuild and fails after it, trust the rebuilt result.
The Venture composite-callback regression was initially missed for exactly
this reason.

#### 3. Treat status as derived output, never a label to maintain by hand

"Supported", "blocked", and catalog grouping must come from one coherent full
hardware closure plus the current runtime certification. A source-resolved
type is not necessarily executable; a nested part may already be satisfied by
an executable host; and a declarative browser concept such as `SCREEN`,
`SPEAKER`, or `PALETTE` is not an emulated-device blocker.

When a game is reported blocked, classify every gap before coding:

| Reported gap | First check | Usual fix |
|---|---|---|
| Type is executable in the full manifest | stale/mixed target closure | clean full regeneration |
| Child is internal to a composite device | `hostTag`, `hostedBy`, nested config reachability | preserve `host:child` ownership |
| Screen/speaker/palette/timer is host-declarative | manifest status | correct capability classification |
| Source device has methods but no executable artifact | compiler diagnostics and unsupported syntax | extend generic device lowering |
| Map handler is missing | graph edge, map inheritance, submap lowering | fix extraction/closure before runtime |
| Report is playable but ROM stalls | cold boot, interrupts, callbacks, scheduler | fix behavior; do not relabel |

Do not bump a difficult game merely because the first report says blocked.
First determine whether the blocker is real, duplicated, hosted, declarative,
or an artifact of a stale build.

#### 4. Preserve nested machine ownership

MAME composite devices commonly call `device_add_mconfig` and create children
whose raw tags are generic (`cpu`, `pia`, `riot`, `pit`, `dac`). Those children
must retain the composite namespace (`soundbd:pia`, `soundbd:audiocpu`). The
same scoping applies to callbacks declared by the nested machine config, not
only to devices and ROM regions.

An unscoped callback can bind successfully to the wrong same-named cabinet
device and produce a plausible but dead machine. Verify all four together:

- emitted child device tag and `hostTag`;
- child CPU ROM region and address map;
- callback `ownerTag`;
- callback target/effect and the live runtime device it reaches.

Subdevice maps such as `map(...).m(m_riot, FUNC(...::ram_map))` must lower the
selected RAM/I/O submap, mirrors, and global mask. Zero-filled RAM or a generic
no-op handler is not a safe approximation.

Finder tags can also arrive through a templated device constructor rather than
the member declaration. A class may declare `optional_device(...DUMMY_TAG)` and
the selected machine config supplies `m_audiocpu`/`m_vlm` as macro arguments.
Do not resolve an empty finder to the first CPU. Preserve the configured
argument or, when lowering an already-typed member, resolve its member identity
(`m_audiocpu` to `audiocpu`). Track & Field silently delivered its sound IRQ to
the main CPU until this distinction was preserved.

#### 5. Callbacks are electrical connections, including during construction

A generated callback is not complete because it appears in `board.json`. Its
source signal must emit, every effect must bind, and assert/clear transitions
must reach the target. Composite devices implemented as source-compiled
handlers still own `devcb` members such as `m_pa_callback`; those delegates
need runtime emitters just like generated `Device` instances.

Construction and reset ordering matter. MAME wires machine configuration
before devices start or reset. Do not capture an unfinished effect/device table
by value in an early closure. Resolve it lazily when the signal fires, and add
a cold-start test that reaches the first real transition. Also replay source
initial latch output when the physical target would have observed it at power
on.

For every line callback, preserve the distinction between:

- asserted level and cleared level;
- `HOLD_LINE`, `ASSERT_LINE`, and a pulse;
- IRQ, NMI, reset, halt/bus request, and interrupt acknowledge;
- active-high and active-low transforms;
- callback data versus `(offset, data, mask)` conventions.

Dropping the clear edge often creates a boot loop; turning a held level into
repeated pulses often creates an interrupt storm.

#### 6. Multi-CPU boards need source scheduler facts

Correct clocks alone do not guarantee a working handshake. Preserve CPU clock
dividers, scanline/periodic events, device timers, and source calls such as
`config.set_perfect_quantum(...)`. Audio CPU, MCU, and main CPU communication
can fail when each processor runs the right total cycles in slices that are too
coarse or in the wrong line/event phase.

Low fps is not permission to reduce clocks, skip interrupts, raise generated
loop guards, or lower the acceptance threshold. First determine whether the
cost is an interpreter hot loop, a timer firing too frequently, duplicated
work at both scanline phases, or an incorrectly lowered busy-wait. Optimize the
generic generated path and differential-test it against the interpreter.

An error such as `generated handler while loop exceeded 1048576 iterations`
usually
means the compiled control flow, callback, timer, or CPU-visible condition is
wrong. Raising the guard converts a diagnosable bug into a hang.

Keep extending the handler language for recurring source syntax instead of
copying a handler into game code. Named casts such as
`reinterpret_cast<u16 *>(byte_buffer)` must preserve the typed view, and MAME
frequency tokens such as `24_MHz_XTAL` must lower to numeric clock values.
Those two generic parser fixes removed Wardner's sprite and screen-update gaps
and made the Simpsons vblank callback executable.

#### 7. Rendering includes hardware side effects

A screen that looks right can still be unplayable. Video hardware may expose
collision latches, scanline IRQs, sprite buffering, priority flags, or partial
update timing to the CPU. A direct renderer must preserve those side effects,
not only draw equivalent pixels. Venture's treasure/room behavior depends on
the Exidy motion-object/background collision bits and IRQ, for example.

During active play compare:

- native orientation, visible area, crop, and render scale;
- tile/character RAM updates and dirty behavior;
- sprite code banks, enable bits, coordinate bias, clipping and wrap;
- transparent pen versus palette color zero;
- sprite/background and sprite/sprite priority and collision;
- PROM lookup order, palette bit wiring, endianness and RAM palette writes;
- buffered sprite RAM and partial/scanline update boundaries.

Title screens rarely exercise these paths. A golden must include moving
sprites, room/stage transitions, score areas, and at least one meaningful
collision or priority case.

#### 8. Audible output is not proof of correct audio

Keep these as separate milestones:

1. command/handshake reaches the sound CPU or device;
2. source registers receive writes during **gameplay**, not only boot;
3. the stream mix renders non-silent PCM;
4. pitch, duration, waveform, envelope, filtering, gain, mute, and speech match
   MAME credibly.

A boot beep can satisfy a whole-run RMS floor while every game effect remains
dead. Require post-ready writes on the actual source paths (for example 8253,
6840, effects control, AY/YM registers, DAC, samples, or speech). Record method
counts and a PCM hash only after the contract has inserted a coin and started
play.

Timer chips have state beyond a divisor. Control-word writes, null-count state,
byte sequencing, gates, output polarity, and reload modes determine whether a
short boot tone stops or becomes an endless buzz. Likewise, a synthetic square
or sawtooth is not a substitute for a missing speech chip, noise path, sample,
or analog filter. Use the MAME audio A/B before approving "close enough".

#### 9. Inputs are protocols, not just key bindings

Confirm port tag, bit mask, polarity, impulse/edge behavior, player number,
cocktail mapping, service inputs, and DIP defaults. Some coin inputs reset a
CPU or feed a monostable instead of appearing as a stable readable bit. Test
coin acceptance visibly (credit count), then start acceptance, then sustained
gameplay controls. A keyboard event dispatched during self-test proves only
that the browser emitted a key.

#### 10. Separate ROM transport failures from emulation failures

Validate the same local ROM with the real-ROM harness before debugging a
browser fetch. A browser can report `ERR_FAILED 200 (OK)` because CORS,
content-encoding, range handling, or an object-store response header rejected
an otherwise successful HTTP response. Conversely, a successful fetch says
nothing about region assembly, device ROM sets, CRCs, transforms, or critical
ROM coverage.

Do not zero-fill a missing dumped chip and record the resulting screen. Include
device ROM sets, parent/shared files, region offsets, reload/continue/copy
transforms, and opcode/data views exactly as the generated manifest declares.

#### 11. Use a verification matrix, not one heroic test

Before declaring a game unblocked, obtain independent evidence for:

| Scenario | Required evidence |
|---|---|
| Cold boot, no input | reaches the same ready/attract state as MAME on a comparable timeline |
| Boot audio | starts and stops at credible times; no endless tone or buzz |
| Coin/start | credit changes and the game leaves attract mode |
| Active play | controls, sprites, colors, priorities and collisions behave |
| Gameplay audio | named post-boot device paths write and PCM is non-silent |
| Reset/reload | the same cold path works without stale browser/device state |
| Performance | work counts recorded; no "please check fps" warning with all real hardware behavior enabled |
| Browser | canvas and AudioWorklet run with no page/console error |

The source spec, compiler/device unit tests, no-input boot trace, gameplay ROM
contract, browser test, and MAME comparison catch different classes of error.
None substitutes for the others.

#### 12. Batch by reusable failure pattern

For a large target set, regenerate the full closure, group real blockers by
missing hardware/source shape, implement one shared capability, and regenerate
again. Good batches are "nested composite callback scoping", "hosted MCU",
"buffered sprite device", or "missing generated filter", not an arbitrary list
of game names. Re-run the status audit after each shared fix because one change
may correctly unblock several machines.

Keep the game token declarative and resist emergency game-name branches. A
branch that appears to fix one of forty games usually documents a missing IR
fact that will fail again on the forty-first.

For an audio A/B, the comparison command runs the MAME executable `MAME_BIN`
names in `.env` (or `--mame`). MAMEKIT captures the emitted worklet from a clean
power-on, MAME records its own run with `-wavwrite` (cold, windowed and from the
source checkout's release, as `mamekit against` runs it), and the tool writes
both WAVs plus a spectrogram:

```sh
npm run audio:compare -- <target> \
  --seconds 30 \
  --out .files/audio/<target>
```

This is optional when the machine has no audio. The tool loads accepted and
candidate contracts. `--scenario <id>` picks one of a machine's scenarios, and
a console scenario's cartridge is given to MAME too. A scenario that boots
other list software, such as a tape or a disk, is refused. For those, and to
hear a contract's play rather than its power-on, use `mamekit against --audio`.
The numbers it prints are also written to `compare.json`. Use it before
deciding that a write hash or merely audible output is correct.

A console or computer's shelf lists every set of MAME's software list from
the start, each marked unchecked until it has been run beside MAME: run
`npm run mamekit -- against <target> --shelf boards` (one title per cartridge
board, plus the contract titles), commit `src/games/shelf/<target>.json`, and
regenerate. There is no list of supported titles to write by hand; TESTING
"What a shelf says of a title" has the rule.

### STEP 6: ADD THE PRESENTATION PACKAGE

The ROM is only the executable machine payload. A supported arcade game also
has a local, gitignored presentation package under `.data/`:

```text
.data/artwork/<target>.zip                  MAME bezel and default.lay
.data/artwork/covers/<target>.png           promotional flyer
.data/artwork/media/cabinets/<target>.png   cabinet photograph
.data/artwork/media/marquees/<target>.png   marquee scan
.data/artwork/data/history/history.xml      shared Gaming History dataset
.data/artwork/data/history/<target>.txt     optional curated story override
```

### CONSOLE CARTRIDGE PHOTOGRAPHY

A console room draws every cartridge on its shelf itself, and uses real
photography wherever the machine's owner has it. Files live under the software
list name and are keyed by **softlist short name** — the same name the verified
dump zip carries, so `mame nes mario1` and `mario1.jpg` agree:

```text
.data/artwork/carts/<list>/<name>.<ext>           the whole cartridge, front on
.data/artwork/carts/<list>/<name>.sticker.<ext>   the label sticker only
.data/artwork/carts/<list>/<name>.snap.<ext>      a screen of the game
```

`<list>` is the software list (`nes`), `<ext>` is `png`, `jpg`, `jpeg` or
`webp`. The two kinds are used differently, so both are worth having:

| file | used as |
|---|---|
| `mario1.jpg` | replaces the drawn shell entirely — a real cart on the shelf |
| `mario1.sticker.jpg` | sits inside the drawn shell's label, keeping the moulded plastic |

A computer's room has no shell to composite into: there either file is the
title's cover, shown whole (a tape inlay, a disk sleeve, a box scan), and the
whole-medium file wins. A `.snap` is never a tile: the room's side nav lays
the list's covers and game screens out as a montage under the machine's own
views (see ARCHITECTURE.md section 9).

`node tools/cart-art.ts --list <list>` fetches box scans as stickers from the
libretro-thumbnails collection its `REPOS` table names for the list (for a
computer's list, add `--machine computers/<target>`); `--snaps <n>` fetches a
game screen for the list's `n` most released titles that have a box. Run
`--check` first: it reports what would be matched and downloads nothing.

When both exist the **sticker** wins: it composites into the drawn shell, so a shelf of mixed art still reads as one set of cartridges. Crop the sticker tight to the
label edges; it is placed into the label rect and will stretch to fill it.

Which files exist is resolved once, at generation: it bakes the index into
`config.json`, and the dev server and the deployed site both read that one
snapshot. A newly added file appears only after regenerating the target;
`npm run gen -- <target>` reports how many cartridges it found art for.

The generated snapshot exists because a shelf shows thousands of cartridges:
letting the browser probe for art it does not have would mean thousands of 404s
per visit.

These are photographs of copyrighted labels: like every other artwork path they
are gitignored. The app build copies their web-sized `.webp` siblings into
`dist/artwork`, which ships with the site; the archival scans stay on the
artwork bucket (`src/runtime/artwork-source.ts`).

Good first-stop catalogs are
[progetto-SNAPS](https://www.progettosnaps.net/) for MAME-named cabinets,
flyers, marquees, control panels, PCB photographs, snapshots and artwork packs,
and [Gaming History](https://www.arcade-history.com/) for stories. Record the
source of every asset. Catalog images can aggregate earlier collections, and a
surviving conversion cabinet is not evidence that a factory-standard cabinet
existed. progetto-SNAPS describes its cabinet images as free to use under fair
use; preserve its attribution and any named original contributor.

Generation prefers the optional curated `<target>.txt` when it exists,
otherwise extracts the target's story from Gaming History. It writes
`history.txt` and creates
`DOSSIER.md` from MAME source, git history, ROM/input/hardware facts and the
presentation paths. Artwork is intentionally not committed or included in CI.
The app build (`shipWebArtwork` in `src/gen/app-build.ts`) copies web-sized
`.webp` artwork and derived bezels into `dist/artwork`, which ships; archival
scans and bezel source packs stay on the artwork bucket, which
`make sync-artwork` in `.data/` publishes. Validate the complete local
package after generation:

```sh
npm run audit:game-package -- <target>
```

The audit verifies real PNG data, the bezel layout and its referenced images,
the generated dossier, and a successfully extracted history entry.

### STEP 7: RECORD AND REVIEW THE CONTRACT

Only after manual verification, record the candidate's own golden:

```sh
node src/games/record-goldens.ts <target>[:<scenario>]
```

`npm run test:games:record` and `npm run test:games` iterate accepted contracts
only: the first re-records every accepted game, and neither runs a candidate.
Use `npm run test:games` once the target is promoted.

The recorder updates the token's `golden` object directly. Review its git diff
and discard unrelated baseline changes before running the normal test.

Do not update hashes merely to make a failing test pass. Explain whether each
change came from ROM assembly, CPU/device state, video, audio writes, generated
PCM, input timing, or an intentional source migration.

### STEP 8: VERIFY THE CURRENT WORKING SET

After clean generation, audits, real-ROM acceptance, presentation validation,
and browser validation all pass, regenerate every discovered machine from an
empty `dist` and verify that existing contracts remain unchanged.

```sh
npm test
```

Run `npm run test:generation` after broad changes to parsing, graph
reachability, IR schemas, hardware closure, output layout, or app registration.
It generates the same required-target set as `gen:all`, but with the generation
cache disabled, and adds assertions over the result (registry, catalog,
experimental labelling, no blocked accepted machine); see
`src/gen/test-generation.ts`. It is intentionally more expensive than the
current-game CI gate.

### DEFINITION OF DONE

A machine is ready for the current working set when clean generation and both
audits pass, its runtime report has no hidden blocker, its real-ROM contract
and minimum fps pass, coin/start/gameplay/video/audio have been checked against
MAME and in the browser, its local artwork/history package is complete,
existing game goldens remain unchanged, and every new compiler rule has a
colocated reusable test. At that point the checked-in game-specific surface
should still be only `src/games/<target>.game.ts` and its adjacent spec.

## 5. TEST AND REVIEW REQUIREMENTS

Before submitting a change, run the smallest relevant checks while iterating,
then the complete applicable set:

```sh
npm run build
npm run test:unit
npm run test:current
npm run blast-radius            # which machines the change reaches, vs the PR base
npm run test:blast-radius       # full ROM matrix (test:games:matrix); requires local ROMs
git diff --check
```

Generated-output changes should also be inspected with:

```sh
find dist -maxdepth 5 -type f | sort
du -sh dist/app dist/runtime dist/games
rg -n "app/modules|/src/|JSON\.parse\(\"\{" dist
```

A pull request follows `.github/pull_request_template.md` and should state:

- MAME target and source revision used;
- parser, graph, IR, codegen, or runtime capabilities added;
- why each capability is reusable rather than game-specific;
- `npm run test:unit` and `npm run test:current` (including the semantic
  BoardIR audit) results;
- the `npm run blast-radius` result reviewed against the PR base;
- every affected ROM-backed contract passing, with measured fps;
- every affected browser contract passing, including coin/start/video/audio;
- intentional golden or semantic-baseline changes and their cause;
- no failure called pre-existing without its last proven-green commit;
- known approximations or unsupported MAME behavior.

CI checks source/compiler specs and clean generation against a pinned MAME
revision, then fetches the accepted ROM closure from the public mirror
(`src/games/fetch-acceptance-roms.ts`) once, behind an Actions cache, and runs
every accepted real-ROM contract across sixteen shards that restore it. CI runs no browser checks, so a green workflow
does not replace local browser evidence.

## 6. SOURCE AND OUTPUT HYGIENE

- Use `apply_patch` or ordinary edits for source; never hand-edit `dist` as a
  fix because regeneration will replace it.
- Keep tests beside the source or game token they constrain.
- Keep JSON as data and generated TypeScript/JavaScript as behavior.
- Preserve provenance whenever lowering MAME behavior.
- Keep the worktree's unrelated changes intact.
- Do not commit ROMs, generated temporary build trees, local media, or machine
  paths.
- Update documentation when a new compiler boundary, IR contract, command, or
  accepted approximation changes how the next engineer should work.

The measure of a successful machine contribution is not the number of files
added. It is how much more MAME source the compiler can faithfully understand
while keeping the checked-in runtime hardware-neutral.
