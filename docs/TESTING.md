# TESTING

MAMEKIT tests a compiler, generated emulator hardware, and a browser host. A
single test style cannot cover all three honestly. This document defines the
quality gates for supported machines and the evidence required before a
behavioral baseline may change.

## 1. GOAL

When a new machine is added, every target in `src/games` must continue to
produce the same generated machine behavior unless an intentional, reviewed
fix changes it. The tests therefore protect both sides of the compiler
boundary:

1. MAME source is parsed and lowered as expected;
2. a clean generated distribution remains complete and self-contained;
3. real ROM code follows the same input, CPU, video, and audio trajectory.

The tests do not prove universal MAME compatibility. They prove specific
source forms, generated hardware contracts, and named supported machines.

## 2. TEST LEVELS

| Gate | Command | MAME source | ROMs | CI |
|---|---|---:|---:|---:|
| Type and colocated specs | `npm run test:unit` | yes | no | yes |
| Current clean generation + semantic drift | `npm run test:current` | yes | no | yes |
| All registered target generation | `npm run test:generation` | yes | no | manual |
| Generated game behavior | `npm run test:games:matrix` | no after generation | yes | required Actions job |
| Candidate game behavior | `npm run test:candidates` | no after generation | yes | pull requests: the candidates a diff reaches, checks only; all of them when run by hand |
| Shared-core blast radius | `npm run test:blast-radius` | no after generation | yes | local |
| Browser presentation | `npm run test:e2e` | no after generation | yes | local |

`npm test` runs every colocated spec, clean generation/audit, and then every
real-ROM game contract. It is the local shared-core gate and requires the ROMs
under `.data/roms`. CI also runs the complete ROM-backed gate without storing
archives in git or Actions: it downloads only the accepted set closure from the
same public, immutable mirror used by the application, then verifies every file
against MAME's declared size and CRC.

Every CI job runs on hosted arm64 Linux. The x64 hosted runners come in two
speeds a run cannot choose between: the same commit generated in 17 minutes on
one and 31 on the other. The two long phases are split across runners like
the contracts. Four `Unit and lowering specs i/4` runners each take an
interleaved quarter of the specs (`SPEC_SHARD=i/4`), gathered into the
required `Unit and lowering specs` check. Eight `Generate targets i/8` runners
each generate an interleaved eighth of the targets (`mamekit --all --shard
i/8`); `Clean generation and audit` merges their directories, finishes the
build once (`mamekit --all --assemble`: the hardware closure, the app and the
manifests) and runs `npm run audit:current`. The result is the same
distribution a single `npm run gen:all` makes.

The distribution is generated once per run by `Clean generation and audit` and
handed to the gate as an artifact; the gate is split across sixteen arm64
Linux runners (`--shard i/16`) against that same distribution. The shares are
balanced by each contract's duration in the previous run
(`src/games/acceptance-shards.ts`), longest first onto the least-loaded
runner, because contracts take from seven seconds to three and a half minutes
and a split by count left one runner twice another's work. The generation job
hands every shard the same durations file, so they agree on the split, and
the gate checks afterwards that every contract ran exactly once and keeps the
new durations in the Actions cache for the next run. arm64 was chosen when fps
was a gate: the x64 hosted VM measured 45.1-49.4 fps against CPS1's exact 50
fps contract. fps only warns now (see "The speed gate" below), but the split is
still across machines and never within one, so the fps each contract reports
measures the build and not two contracts sharing a runner's cores.
`ROM-backed accepted contracts` remains a real Actions check required on
`main` — it is now the job that aggregates the shards, and it passes only when
every shard passed.

### TYPE AND COLOCATED SPECS

`test:unit` runs strict TypeScript checking followed by every `*.spec.ts` under
`src` and `tools` (`src/test/run-specs.ts`; `tsconfig.json` includes both).
Tests live beside the implementation they constrain:

```
src/mame/video-compiler.ts
src/mame/...generic compiler specs...
src/games/pooyan.game.ts
src/games/pooyan.game.spec.ts
```

These specs cover source parsing, graph construction, IR lowering, generated
source topology, CPU/device semantics, and hardware-neutral runtime behavior.
The game specs verify the named MAME source contract used by each supported
machine. They do not load ROMs or import a handwritten game implementation.
`npm run build` is also non-emitting, so colocated specs and QA tokens can
never be compiled into or pollute the canonical generated `dist` tree.

Every executable module in `src/runtime` must have an adjacent spec. The
`runtime-spec-inventory.spec.ts` guard enforces this as new files are added.
Declaration-only modules (`types.ts` and `audio-protocol.ts`) are explicit
exceptions because they have no runtime behavior to execute. Browser
orchestrators expose small pure contracts for Node unit tests; complete DOM,
canvas, audio and interaction behavior remains part of browser QA.

### CURRENT CLEAN GENERATION

`test:current` invokes `gen:all`, which deletes `dist`, generates every
auto-discovered supported-game contract from MAME, builds their shared
hardware closure and app, then runs three audits: `audit:generated`,
`audit:facts` (machine facts against MAME's own `-listxml`; without a
same-release `MAME_BIN` it skips and passes, as in CI) and `audit:semantics`.
It detects stale-output masking,
missing modules, unsupported hardware, duplicate trees, embedded machine JSON,
imports from `src`, blocked catalog entries, and ROM-free BoardIR drift across
all supported targets. Source locations are excluded from the semantic digest;
callbacks, frame events, devices, handlers, maps, palette configuration and
the rest of executable BoardIR are not.

`audit:generated` also fails when a deploy could leave a browser running two
builds at once. The site is static and cached for ten minutes, so a browser
can hold one module from before a deploy and fetch its neighbour after it;
every other check starts from an empty cache and cannot see that. Each app
page therefore carries an import map that gives every shipped module a URL
with its content hash (`src/gen/app-importmap.ts`), and the audit fails when a
page's map is not the one the shipped files hash to, when `app/build.json`
names another build, or when any shipped module imports, statically or on
demand, a file the map does not version. `scripts/deploy-pages.sh` runs the
same check before it publishes. In a browser,
`e2e/specs/deploy-cache.spec.ts` (no ROMs) checks that every module actually
loaded carries its hash, and that a page behind the site's build reloads once
before it loads a machine (`src/runtime/build-check.ts`).

`audit:generated` also fails on a machine configuration call that nothing
takes (#311). The runtime applies a device's configuration calls before
`device_start`: a method the generated device carries is invoked, the host
answers a few, and anything else used to be skipped without a word (the
Spectrum's cassette state, until #291). `src/gen/configuration-calls.ts` sorts
every call on a device with a generated definition as carried, consumed by
composition (declared once per method, with where, and checked against the
board where it can be, so a declaration can't drift: `set_clock` must equal the
device clock, `set_screen` must name the board's first screen) or dropped.
Generation prints each dropped call; the audit fails on one not listed for that
machine in `KNOWN_DROPPED_CONFIGURATION`, and on a listed machine that no
longer drops it. The list only shrinks.

### COMPILED NETLISTS AGAINST MAME'S ENGINE

`test:netlists` runs every `NETLIST_SOUND` a generated machine carries beside
MAME's own netlist engine. It builds `nltool` from the MAME checkout's
`src/lib/netlist` once per checkout revision (under `.cache/nltool`), drives
both with the same events (resistance and voltage streams, logic toggles, and a
byte staircase into each `NETLIST_INT_INPUT`), and fails when the level is more than 0.5 dB off or
any third-octave band from 50 Hz to 16 kHz is more than 1.5 dB off. Ours runs
through the solver API the worklet uses, at each input's own sample time, so
it checks the browser's scheduling, not a test-only path. Run it after `gen:all`
whenever the netlist compiler, the solver or a board's netlist routing changes.
Comparing whole machines against MAME (`mamekit compare`) can't do this
job: the runs diverge and its level is one RMS figure, so a missing snare reads
as a fraction of a dB.

### ALL-TARGET GENERATION

`test:generation` retains the wider all-target compiler contract. It is
intentionally separate while targets are being restored one at a time. Run it
before broad parser, KG, IR schema, hardware closure, or app registry changes.

### GENERATED GAME BEHAVIOR

`test:games:matrix` imports the compiled modules from `dist`, loads local ROMs, and
executes each generated board for the frame count declared by its token. For
each supported game it checks:

- every required ROM slot and CRC;
- assembled region hashes;
- generated coin and start input bindings;
- native framebuffer dimensions;
- exact framebuffer hashes at each token's checkpoints;
- exact CPU/device state hashes at the same checkpoints;
- generated audio register write count and trace hash: the board's own
  writes, the same ones the browser counts. A chip's stream the harness
  watches for an audio requirement (`<tag>.stream`, or every chip under
  `MAMEKIT_OBSERVE_STREAMS=1`) feeds that requirement and never these counts,
  so watching a board doesn't change its golden (#317);
- required named-device activity for composite paths, including source clock
  events where decoding depends on them;
- generated PCM hash and RMS level;
- visible frame progression and non-silent output;
- the work done to reach each checkpoint, against the counts recorded beside
  its goldens (see "The speed gate" below);
- measured full-contract throughput against the token's `minimumFps`, which
  warns and never fails.

Every contract with at least two checkpoints also proves the machine survives
a save state: the board is captured at the second-to-last checkpoint, the run
carries on to the end, the board is put back to the capture and the logged key
edges are replayed, and every frame from there must hash exactly as it did
the first time -- framebuffer, state and sound writes. Runtime state the save
walker cannot see (a closure variable, a class without `stateKeys()`) shows
up here as a diverged trajectory rather than surviving as a silent desync.
`MAMEKIT_STATE_DEEP=1` adds a second board that lived a different life for
the same number of frames before taking the save; `MAMEKIT_STATE_REPORT=1`
prints what the walker skipped as opaque.

Every contract also fails on a call that resolves to nothing. In a player's
browser such a call still answers 0, so a gap the contracts never reached
cannot stop a game. In a contract it must be accounted for, in one of two ways:
- **A declared no-op:** it has no effect in MAMEKIT's model, and it is listed
  with its reason in `src/ir/framework-calls.ts`. Save-state and debugger
  registration are examples.
- **A known gap:** it is listed in `src/games/unresolved-calls.ts`, which only
  shrinks. Each entry names the machines that reach it, and the check is per
  machine (#311): an entry for one machine does not cover another that comes
  to reach the same call.

A new MAME call that answers 0 is therefore a failing contract, not a quiet
wrong value. `node tools/unresolved-calls.ts [game ...]` runs the contracts
with a census and lists every unresolved call, the machines that reach it, and
how often. Run over every contract, it also names known gaps that a listed
machine no longer reaches, which must be deleted from that machine's entry. It names none when any run ended
early, with no result or by throwing part way (an fps floor on a busy machine):
that run never reached its later calls, so live entries would look unreached.
It lists the runs that ended early instead, to be run again alone.

Each token owns its checkpoint and input schedule because machines reach their
input-ready attract state at different times. Frame counts range from 600 to
6,200 so each golden reaches active gameplay; Galaga (2,600) and Dig Dug
(2,400) run past their three-CPU self-tests before coin and start input, and
Venture (6,200) past its long board self-test.
Every action has deterministic press and release durations. A test failure
therefore identifies a changed trajectory, not only a final screenshot.
A light-gun scenario aims as well as presses: `{ atFrame, aim: [x, y] }`
(`GameAimAction`) sets every `IPT_LIGHTGUN_X`/`Y` field to that point of the
visible screen, the way the pointer's position does in the browser, and goes
into the input log so the save-state round trip replays it. `nes:duckhunt`
aims the Zapper at a duck before pulling the trigger.

The same determinism is what two-player netplay rests on (#128): a machine
sees input only at a frame boundary, so the same ROM and the same input log
produce the same trajectory in another browser as surely as they do in a
rerun here. `src/runtime/session.spec.ts` plays a game between two input
models over an in-memory channel and fails if their ports ever disagree.

Each contract runs in its own optimized Node process. The short gap between
contracts lets macOS reclaim JIT mappings for the unusually large generated
CPU modules; without it, rapid process churn can end in a native Node signal
instead of a useful emulator assertion. This isolation does not affect the
generated browser runtime.

The matrix is deliberately non-fail-fast. It writes
`.cache/acceptance-report.json`, including the tested commit and every target's
result, so one early failure cannot hide the rest of the regression set. An
accepted suite is green only at 100%. A mismatch is never waived merely because
it also occurs at the PR base: either identify the last proven-green commit and
fix the regression, or move an honestly unsupported target out of the accepted
inventory with a linked issue.

Run the same complete path used by GitHub Actions with:

```sh
npm run test:games:ci
```

That command clean-generates first, runs the three audits, fetches any
missing accepted primary/parent/device sets, and runs the non-fail-fast matrix.
To reproduce exactly what one CI runner did, add the same shard selector and
the run's `contract-durations` artifact (the shares depend on it):

```sh
npm run test:games:matrix -- --shard 3/16 --durations contract-durations.json
```
The Actions job uploads `.cache/acceptance-report.json` even on failure, so a
focused local pass cannot masquerade as the required full-suite check.

### THE SPEED GATE: WORK COUNTS, AND FPS AS A WARNING

A check whose result depends on which machine runs it must never fail the
build (#314). Wall-clock fps does: this Mac runs contracts about twice as fast
as a CI runner, and CI runners differ from one another by several percent, so
the same commit used to pass on one run and fail on the next. The gate is
the *work* a contract does, which is as deterministic as its hashes.

The runtime counts it where it happens (`src/ir/work-count.ts`), in generic
code with no per-machine list:

- emulated cycles, per CPU (read from the board's snapshot at each checkpoint);
- scheduler rounds: each timeslice, and each step of a lockstep;
- timer callbacks fired: device timers, the screen's line events and the
  scheduler's periodic timers;
- calls into a device or driver handler through a bus (bank windows are
  storage, not calls);
- methods and handlers run by the IR interpreter rather than as emitted code,
  in total and by name;
- each sound stream's `sound_stream_update` calls and the samples they made.

They're plain increments at sites that already do far more work, and they're
always on, so a contract measures the code a player runs. Their cost is not
measurable: alternating runs with and without them on dkong, junglek, galaga,
gauntlet and nes:smb3u differed by less than the same build's run-to-run
spread (10-30% on this Mac).

Each contract's counts at every checkpoint are recorded beside its goldens, in
`src/games/work/<contract>.json` (`c64:disk` is `c64_disk.json`), by the same
`record-goldens` that writes the goldens. A contract fails when a gated total
rises **more than 5% and by more than 1,000** at any checkpoint
(`src/games/work-counts.ts`). The gated totals are each CPU's cycles, rounds,
timers, handler calls, interpreted calls, and each stream's updates and
samples. The failure names the counter, the checkpoint and both values, and
under a rising interpreted total it names the methods that grew. The
by-name counts are recorded but never gated, so a method moving between
interpreted and emitted code doesn't need a re-record unless the total moves.
The tolerance is policy, not noise absorption: there is no noise. The floor of
1,000 keeps a small counter going from 3 to 4 from failing.

Accepting a rise is a deliberate re-record, as for a golden:
`node src/games/record-goldens.ts <contract>` (or `--from-sweep`) writes the
new counts, prints every rise it accepted, and exits 1 so it has to be read
once. Give the reason in the PR. A fall past the same tolerance is reported,
never failed: the contract prints `work fell:`, the matrix lists it, and CI
adds a notice. It's a speed-up worth re-recording. `mamekit sweep` classifies
a contract whose fingerprints all match but whose work rose as `WORK`.

fps is still measured and printed, because it's what a player feels. A
contract below its `minimumFps` prints `please check fps: dkong: 37.6 fps,
threshold 39` and still passes. The matrix gathers these lines at the end of
the run. On GitHub Actions each becomes a warning annotation and a line in the
job summary, and the build stays green. A warning that persists across runs is
a real slowdown, and it's the one thing the work count can't see: the same
work getting more expensive. #309's exact attotime moved onto BigInt
arithmetic without changing a single count.

The throughput measurement includes CPU execution, generated video and
checkpoint hashing. Sound rendering is timed apart and printed as its own
share of real time (`sound 28% of real time`): in the browser it runs on the
AudioWorklet's thread. A share that approaches 100% is a game whose sound
would crackle. Each contract sets its own `minimumFps`, and one that sets none
gets 10 (`src/games/source-contract.ts`).

With a work count per contract, the time a host takes to reach a frame is the
work times that host's cost per unit of work. That cost can be measured once
per host from any contract, which estimates fps on a machine without running
every contract there.

Generated device code must additionally pass a compiled-versus-interpreted
differential spec. Compare emitted writes, framebuffer effects and every device
member after identical calls. A relative performance assertion belongs with a
proven hot loop; absolute real-time acceptance remains in the game token.

### BEHAVIOR AGAINST MAME

A golden says a machine still does what it did. Whether that is what MAME
does is checked locally, against a MAME binary of the source checkout's
release, by `mamekit` commands:

```sh
cp .env.example .env                          # once: set MAME_SRC and MAME_BIN
npm run mamekit -- against dkong --ram        # one machine: pictures, RAM, bus, audio
npm run mamekit -- compare dkong dkongjr      # better / same / worse against a baseline
npm run mamekit -- compare dkong --against main   # against another commit's runtime, nothing checked out
npm run mamekit -- show --markdown            # the baseline, for an issue
npm run mamekit -- diverge marble             # the first bus access that leaves MAME
npm run mamekit -- sweep                      # every contract, classified: video, state, audio, stamps, failed
npm run mamekit -- levels tmnt                # each sound chip's level over time, beside another commit's
npm run mamekit -- help against               # every option of a command
```

`mamekit record` takes a baseline of every contract scenario, with no input
and with the contract's input. It runs MAME for each one, so ask before
starting a full recording. `mamekit compare` re-runs the baseline's stored
plans on the current tree and exits 1 when any measure is worse. MAME's side of
every run is cached under `.mamekit/mame/`, keyed by everything MAME is given,
so a comparison after a fix starts no MAME process unless our side changed
what MAME is given (an analog value, a typed command's frame). A verdict is
`worse` only past its measure's tolerance (a level moving more than 1 dB, a
first RAM divergence more than 2 frames earlier, an exact frame lost); a
smaller change prints as `moved`. `mamekit diverge` then names the first bus
access that differs, choosing the ranges from the board's own maps. After a
change confined to `src/runtime`, `mamekit build` recompiles `dist/runtime` in
seconds, with output identical to a full build. CI does not run
these commands: it has no MAME binary. It checks MAME's own hashes instead
(next section). [ENGINEERING](ENGINEERING.md) section 7 has the measures, the
verdict rules, the cache flags and where every report is written.

### MAME'S OWN HASHES: THE GATE AGAINST MAME

A golden records what the machine did when it was recorded, so a golden
recorded wrong passes forever: R-Type shipped with no sprites because its
golden was recorded with none (#246). Since #311, each contract has a second
file beside its goldens, `src/games/mame/<contract>.json`, holding **MAME's**
hashes at every frame where the contract matches MAME exactly. The acceptance
harness hashes its own run the same way at the same frames, so CI catches a
move away from MAME without running MAME (`src/games/mame-gate.ts`).

- **Pictures**: at the comparison's frames (every 300, and the last), MAME's
  picture as RGB at MAME's size. Ours is turned by the driver's ROT flag and
  widened by MAME's scale first, as `mamekit against` compares them.
- **RAM**: one running hash over every frame from the first, in the
  comparison's RAM plan (each processor's mapped RAM, then members read by
  name, read the instant the frame is presented), checked at each picture
  frame. A difference on any frame fails the contract, even one that heals,
  and the failure names the 300-frame window it fell in. Bytes MAME can't read
  back (a write-only share, a member MAME keeps no save item for) are left out.
- **Every exact frame**: a scenario that leaves MAME at frame 3000 is still
  gated up to 2700.

The file carries the picture transform and the RAM plan, so the harness needs
neither MAME nor `tools/`. Reading and hashing RAM every frame is left out of
the fps figure, as the save-state bookkeeping is. It costs about 20% of wall
time on Final Fight (264 KB a frame) and nothing measurable on small boards.
`mamekit sweep` classifies a contract whose golden fingerprints all match but
which moved away from MAME as `MAME`.

`npm run mamekit -- gate [<target> ...]` writes the files. For each scenario
it runs `mamekit against --input contract --ram` with the arguments
`mamekit record` uses, so MAME's side comes from the cache, then hashes MAME's
captures. Then it runs the contract through the harness as CI does, and
writes a frame only where the two hashes agree. A run this Mac corrupts (#190)
can only lose frames, never store a wrong one. The recorder lists any frame the
comparison calls exact and the harness doesn't (the harness hands a
trackball's travel out against the beam, the comparison as MAME is given it).
`--mame-cache-only` starts no MAME process and lists the scenarios it couldn't
take. Re-run `mamekit gate` for a contract after a fix brings more of it onto
MAME.

A re-record that moves away from MAME is refused: `record-goldens` writes
nothing for that contract and exits 1. If the move is intended (MAME's own
behaviour is the thing being departed from, or a known gap is traded for a
better one), state it:

```sh
node src/games/record-goldens.ts gauntlet --away-from-mame "slapstic bank timing, #400"
```

The frames that moved leave the gate, and the reason, the frames and the date
stay in the file's `departures`, where the PR diff shows them.

### BROWSER PRESENTATION

`test:e2e` is the Playwright suite in `e2e/`. It plays every accepted arcade
contract through the real app (`e2e/support/contracts.ts`) and is what
replaces play-testing each one by hand; the console and computer rooms have
their own specs (`console.spec.ts`, `computer.spec.ts`).

The Node contracts above import generated modules directly, so the app is
absent from them: no DOM, no canvas, no AudioWorklet, no keyboard. A broken
audio route or a stalled blit passes `test:games` and still ships. The browser
suite drives `/app/<section>/<game>/`, feeds the app's own ROM picker from
`.data/roms`, and replays the same token schedule through window key events,
then compares:

- assembled region hashes, so the picker built the accepted ROM set;
- every checkpoint's framebuffer and state hash against the token's golden;
- the sound-register writes the board emitted, against the token's audio
  golden — the live pass only proves *something* is audible, which a single
  dead channel passes (Gyruss's silent i8039 percussion, issue #58). This
  catches a channel going silent; a channel that was never wired agrees with
  its own golden, and only a register-stream diff against real MAME finds it;
- the presented canvas against `e2e/snapshots/<game>-final.png`;
- measured sound on the app's own AudioWorklet graph, which the offline audio
  probe never touches;
- emulated frames per wall-clock second against the token's `minimumFps`.

The goldens are the token's, so there is no second baseline to keep in step. A
browser failure means the app path diverged from the accepted machine.

`?qa=1` parks the shell's wall-clock timestep and hands frame advancement to
`window.mamekit.step()`, so a browser run is as deterministic as a Node one.
Every other part of the page — input, board, audio, blit — is unchanged.

`npm run test:e2e:headed` runs the same suite in a real browser window, one
machine at a time, so a failure can be watched rather than inferred. Narrow it
with `MAMEKIT_E2E_GAMES=<game>`.

To decide *which* machines to exercise in the browser after a runtime or compiler
change, use `npm run blast-radius` rather than guessing. It compares the PR
merge-base (from `MAMEKIT_BASE_SHA`, `MAMEKIT_BASE_REF`, or `origin/main`) plus
working-tree edits, then derives the affected set from
the generated artifacts — each `board.json` names the devices, callbacks,
handlers and CPUs its machine composes — and prints the matching
`MAMEKIT_E2E_GAMES=...` command. See
[ENGINEERING GUIDE](ENGINEERING.md) section 6A.

The suite is local only, and not for want of ROMs: CI already fetches the
accepted closure for the Node contracts. `ci.yml` has no browser job, and this
suite drives a real browser through every arcade contract, each test allowed
five minutes (`e2e/playwright.config.ts`). See
[e2e/README](../e2e/README.md) for layout, snapshot recording, the full list of
environment switches, and the opt-in `rom-search` spec, which requires the
public mirror to hand back a bootable set.

### THE CONSOLE

A console has no romset of its own, so its Node contracts are accepted against
a cartridge: `node src/games/acceptance.ts --list` names `nes:smb3u`,
`nes:smb1`, `nes:duckhunt`, `nes:arkanoid`, `coleco:dkong`, `a2600:combat`,
`gameboy:tetris` (a plain ROM board) and `gameboy:sml2` (an MBC1 with
battery-backed RAM, which the title checks before its first screen). The
console room is app path those contracts never touch, and `e2e/specs/console.spec.ts` covers it for the NES shelf. It asserts what
issues #85 and #330 asked for:

- the boot menu offers a CONSOLES tab and the machine is on that shelf. The tab
  bar is derived from what the manifest holds (`menuTabs`), so its presence is
  the honest signal that the target is in the build — issue #53 dropped it and
  nothing went red;
- the shelf lists titles, not dumps: every set of the software list is in the
  generated shelf index (`shelf/<list>.json`), a family is one tile with its
  other versions under it, a clone's short name finds its title, and a title's
  address opens it;
- typing in the search box only searches (no shortcut acts on a letter), and
  the search survives a reload because it is part of the address;
- the room wears the menu's top bar;
- with `MAMEKIT_E2E_ROMSEARCH=1`, playing a title really does fetch a
  cartridge and boot it to a drawn frame. The assertion is on pixels, because a
  cartridge that boots to a blank screen is exactly the state the console was
  found in.

The shelf, the cartridge scans and the fetchable dumps are one contract with
one source, the generated shelf index: `node tools/cart-art.ts --check` (or
`make cart-art-check` in `.data/`) reports any title on it without art, and
`--scope library` does the same for every verified dump so art is ready
before it is wanted. A computer's list is checked the same way with
`--list <list> --machine computers/<target>`.

### WHAT A SHELF SAYS OF A TITLE

Every set of a machine's software lists is on its shelf. A set is marked
checked only when it was run on the generated machine beside MAME for 1500
frames, by

```sh
npm run mamekit -- against <target> --shelf boards      # one title per cartridge board, plus the contract titles
npm run mamekit -- against <target> --shelf smb,zelda --versions   # named titles with every version
npm run mamekit -- against <target> --shelf all --limit 200        # the next 200 unchecked sets with a verified dump
npm run mamekit -- against <target> --shelf checked --retry         # after a fix: the recorded sets that did not pass
```

Each result is one line in `src/games/shelf/<target>.json`, keyed
`<list>:<set>`: the verdict (`exact`: MAME's picture pixel for pixel; `runs`:
boots and animates but the picture differs; or why it failed: `static`
(a picture that never moved and is not MAME's; a still screen that is MAME's
own is `exact`), `blank`, `error`, `timeout`), the frame and input, the MAME release, the
mamekit commit, and a hash of our last picture. `exact` and `runs` pass,
unless the picture is one a different title also ends on, which is the machine's own picture and vouches for neither. A set
already checked at this MAME release is skipped; `--retry` re-runs the ones
that did not pass (after a fix), `--fresh` all of them. The record is
committed, so what a build's shelf says is reviewable as a diff. A run of many
MAME processes needs the usual OK, and the tool imports the working tree, so
do not edit `src` or rebuild `dist` under a long run (give it `--dist` with a
snapshot).

## 3. GAME TOKENS

The `src/games` directory is the supported-machine QA inventory: 90 accepted
modules, one deliberately small token per machine (a module may hold several
scenarios, so `node src/games/acceptance.ts --list` prints more contracts than
modules and is the full set). For example:

```
src/games/pacman.game.ts
src/games/pacman.game.spec.ts
src/games/pooyan.game.ts
src/games/pooyan.game.spec.ts
src/games/timeplt.game.ts
src/games/timeplt.game.spec.ts
src/games/invaders.game.ts
src/games/invaders.game.spec.ts
src/games/galaxian.game.ts
src/games/galaxian.game.spec.ts
src/games/galaga.game.ts
src/games/galaga.game.spec.ts
src/games/digdug.game.ts
src/games/digdug.game.spec.ts
src/games/mpatrol.game.ts
src/games/mpatrol.game.spec.ts
src/games/rocnrope.game.ts
src/games/rocnrope.game.spec.ts
src/games/junofrst.game.ts
src/games/junofrst.game.spec.ts
src/games/gyruss.game.ts
src/games/gyruss.game.spec.ts
```

The token declares only:

- MAME short name, category, driver and machine configuration;
- ROM environment variable;
- expected screen and generated audio kind;
- full-contract minimum fps;
- frame checkpoints and input schedule;
- compact hashes for the accepted generated behavior.

A game whose generated build is known bad moves to `src/games/disabled/`, a
directory discovery never reads, so it stops being generated, audited and
shipped. Each parked module carries a header note with the play-test finding
that disabled it, and its spec keeps running from there, so the driver must
still compile. Re-enabling one is moving the module and spec back up. No game
is parked now: #145 re-enabled or dropped every one, so the folder is absent,
and `src/games/discovery.ts` keeps the `disabled` lifecycle for the next.

It must never contain CPU instructions, address-map behavior, graphics decode,
palette logic, sprite drawing, sound synthesis, or a board implementation.
Those facts must continue to come from MAME through AST, KG and typed IR
lowering.

Shared mechanics belong in `acceptance-harness.ts`. The harness owns ROM
assembly, generated module loading, input dispatch, frame stepping, generated
audio probing and comparison. Adding a game should add data and focused source
assertions, not copy the harness.

### WHY THE OLD POOYAN FILES DID NOT SCALE

`src/gen/pooyan-acceptance.ts` gave a game-specific executable to the generic
generation package. Every additional game would have encouraged another copy
of ROM loading, keyboard events, frame scheduling and audio sampling. It also
made `src/gen` look responsible for Pooyan runtime behavior.

`src/mame/pooyan-video-compiler.spec.ts` was a useful test in the wrong
ownership namespace. It described a supported game's source contract, not the
generic video compiler in isolation. A growing list of game-named files under
`src/mame` would hide which games are intentionally supported and scatter each
game's acceptance evidence across unrelated packages.

The assertions were not discarded. They now live in `src/games/pooyan.game.spec.ts`
beside the Pooyan token, while generic video lowering remains in
`src/mame/video-compiler.ts`. This preserves colocated tests without confusing
generic compiler ownership with the supported-game inventory.

## 4. RUNNING REAL-ROM CONTRACTS

Generate a clean current distribution first:

```sh
npm run test:current
npm run test:games:matrix
```

The default ROM locations are under the gitignored `.data/` tree. An arcade
set is `.data/roms/arcade/<game>.zip`, for example:

```text
.data/roms/arcade/pacman.zip
.data/roms/arcade/pooyan.zip
.data/roms/arcade/timeplt.zip
.data/roms/arcade/invaders.zip
.data/roms/arcade/galaxian.zip
.data/roms/arcade/galaga.zip
.data/roms/arcade/digdug.zip
.data/roms/arcade/mpatrol.zip
.data/roms/arcade/rocnrope.zip
.data/roms/arcade/junofrst.zip
.data/roms/arcade/gyruss.zip
```

A console's cartridge is `.data/roms/consoles/<console>/<cartridge>.zip`
(`.data/roms/consoles/nes/smb3u.zip`) and a computer title
`.data/roms/computers/<machine>/<list>/<name>.zip`
(`.data/roms/computers/c64/c64_cass/crazycom.zip`), each beside the machine's
own sets. `node src/games/acceptance.ts --list` names every contract.

Override them without moving files (`MAMEKIT_<GAME>_ROM`, for example):

```sh
MAMEKIT_PACMAN_ROM=/path/pacman.zip \
MAMEKIT_POOYAN_ROM=/path/pooyan.zip \
MAMEKIT_TIMEPLT_ROM=/path/timeplt.zip \
MAMEKIT_INVADERS_ROM=/path/invaders.zip \
MAMEKIT_GALAXIAN_ROM=/path/galaxian.zip \
MAMEKIT_GALAGA_ROM=/path/galaga.zip \
MAMEKIT_DIGDUG_ROM=/path/digdug.zip \
MAMEKIT_MPATROL_ROM=/path/mpatrol.zip \
MAMEKIT_ROCNROPE_ROM=/path/rocnrope.zip \
MAMEKIT_JUNOFRST_ROM=/path/junofrst.zip \
MAMEKIT_GYRUSS_ROM=/path/gyruss.zip \
npm run test:games:matrix
```

ROMs are copyrighted, gitignored, never copied into `dist`, and never
committed, served, deployed or stored as Actions artifacts. CI still runs
every real-ROM contract. The "Clean generation and audit" job is the only one
that fetches: it restores the newest acceptance ROM cache (the repository's
own Actions cache), fetches from the public mirror only the sets of the
accepted and candidate closures that cache lacks (`npm run
fetch:acceptance-roms`, then `-- --candidates`, each with `--closure <file>`),
and saves the result under a key hashed from the closure's file list. A run
whose closure hasn't changed asks the mirror for nothing. The ROM-backed
shards and the candidates job restore that exact key and run the fetch with
`MAMEKIT_ACCEPTANCE_OFFLINE=1`, so a set missing from the cache fails the job
instead of reaching the mirror. A throttled request (HTTP 429 or 503) is
retried with growing waits and honours `Retry-After`. The harness verifies
each archive against MAME's declared sizes and CRCs before it runs.

## 5. CHANGING A GOLDEN

Do not update a golden merely to make a failing test pass. First determine
which compiler, graph, IR, generated hardware, input, timing, video, or audio
change produced the difference.

After the new behavior has been compared with MAME and manually verified in
the browser, record candidate values with:

```sh
npm run test:games:record
```

This command rewrites each token's `golden` object and its work counts in
`src/games/work/`. Review the resulting diff before keeping it; recording is
not evidence that the new behavior is correct. A behaviour change usually
moves the work too. The recorder lists every work count that rose past the
gate's tolerance, and a rise needs its reason stated just as a golden does.
A contract whose run moves away from MAME where it matched is not recorded at
all without `--away-from-mame "<reason>"` (see "MAME's own hashes" above).

To inspect the exact final native frame from a focused contract, set a PPM
output path:

```sh
MAMEKIT_CAPTURE_FRAME=/tmp/digdug.ppm \
MAMEKIT_UPDATE_GOLDENS=1 \
node -e "import { runGameAcceptance } from './src/games/acceptance-harness.ts'; import { digdug } from './src/games/digdug.game.ts'; await runGameAcceptance(digdug)"
```

Review the diff and keep only the affected token changes. Then rerun
`npm run test:games:matrix` without the recording flag. A review should be able to
explain every changed region, frame-state, video, write, or PCM hash.

If executable BoardIR intentionally changes, `npm run test:current` will also
reject the semantic baseline. Update it only after the affected real-ROM and
browser contracts pass, using `npm run record:semantics`, and include the
source-derived reason in the PR. A source-line movement alone never requires a
baseline update. The recorder runs every gated contract of each machine whose
semantics changed (or reads them from a sweep, `--from-sweep <dir>`) and
refuses, writing nothing, when one no longer matches MAME where it did, as
`record-goldens` refuses a golden (#311). `--away-from-mame "<why, #issue>"`
records it and keeps the departure in each gate's file.

Region hash changes normally mean a different ROM set or patch and require
special scrutiny. A framebuffer-only change points toward video or timing. A
state hash change before the video changes points toward CPU/device/input
execution. Audio write changes point toward board/device routing; PCM-only
changes point toward generated synthesis or resampling.

## 6. ADDING A SUPPORTED GAME

Use the [candidate workflow](CONTRIBUTING.md#candidate-workflow). It starts from a
MAME short name, creates a staged candidate, and keeps generation, acceptance,
and publication readiness separate.

If a new title requires changes to `acceptance-harness.ts`, first decide
whether the requirement is a reusable hardware category or an accidental
game-specific branch. The harness may gain generic DSP or input capabilities;
it must not gain game logic.

## 7. CI CONTRACT

`.github/workflows/ci.yml` runs on pushes and pull requests. It:

1. checks out MAMEKIT;
2. sparse-checks out the pinned MAME source commit used to establish these
   contracts;
3. installs the locked npm dependencies on the repository's Node version;
4. runs every colocated spec, a quarter on each of four runners;
5. regenerates every discovered accepted/candidate machine from a clean
   output directory, an eighth on each of eight runners, assembles the
   distribution once over all of them, and runs `audit:current`'s three
   audits: generated structure, machine facts (skipped and passing, since CI
   has no MAME binary) and semantic BoardIR;
6. in each ROM-backed shard, downloads the distribution generated in step 5
   and the exact accepted ROM closure from the application's public mirror,
   verifies the ROMs against MAME metadata, runs that shard's contracts, and uploads its report even when one or more fail (one
   artifact per shard, `rom-acceptance-report-<shard>`);
7. aggregates the sixteen shards into the required `ROM-backed accepted
   contracts` check, after checking that every contract ran exactly once;
8. on a pull request, runs the candidate contracts the diff reaches
   (`node tools/blast-radius.ts --candidates`: a candidate's own contract,
   work or MAME-gate file reaches that candidate; documentation and tools
   reach none; anything else machine-facing reaches them all) with `--checks`.
   A candidate has no golden to hold it to, so it is held to what can't be
   faked: its ROMs load and verify, no call resolves to nothing unless listed
   for it, the screen draws (three or more colours at some checkpoint) and
   moves, a save state replays, and its MAME gate holds where it has one. This
   job is not a required check; run by hand, it runs every candidate in full.

A contract killed by a signal and one that stops answering are each retried
once. Failures about behaviour or work are never retried, and nothing about
speed can fail: hosted throughput varies by runner rather than by attempt
(measured across one run: 0.61x to 1.70x of the same contract's previous
duration), which is why fps only warns. Each shard's warnings appear as
annotations on the run and in its job summary.

GitHub branch protection additionally requires the actual Actions check named
`ROM-backed accepted contracts`; a manually created commit status is not used.

The MAME commit is pinned deliberately. Updating it is a source migration and
must be reviewed separately from a MAMEKIT implementation change. Run all
source, generation and real-ROM gates before changing the pin.

## 8. FAILURE TRIAGE

| Failure | Start investigation at |
|---|---|
| Game source spec | driver AST, KG reachability, named lowering rule |
| Type check | changed IR/runtime contract or stale import |
| Clean generation | generator diagnostics and runtime report |
| Generated audit | output ownership, duplicate/stale files, blocked hardware |
| Region hash | ROM revision, clone matching, driver-init patches |
| Early state hash | CPU, memory map, reset, interrupt or device callback |
| State changes after input | binding polarity, port mapping, coin/start timing |
| Video hash only | palette, graphics decode, tile/sprite rendering, crop/rotation |
| Audio write hash | sound map, latch, callback, sound CPU/device routing |
| PCM hash only | generated DSP, chip clock, gain, mute or resampling |
| Browser only | app registry, URL/MIME, canvas, AudioWorklet or scheduler |
| Browser checkpoint hash while `test:games` passes | ROM picker assembly, shell input dispatch, run-loop frame accounting |
| Browser snapshot only | canvas geometry, rotation, blit |
| Browser audio only | AudioWorklet module URL, worklet init message, gain routing |

Always reproduce after a clean generation. A mixed `dist` is not valid test
evidence.
