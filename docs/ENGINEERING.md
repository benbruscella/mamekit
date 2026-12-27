# ENGINEERING GUIDE

This document is the operational reference for changing MAMEKIT. Read
[SYSTEM ARCHITECTURE](ARCHITECTURE.md) first when changing compiler or runtime
boundaries.

## 1. ENVIRONMENT

### REQUIRED

- Node.js 23.6 or newer;
- npm dependencies installed with `npm ci`;
- this repository at any path;
- a MAME checkout at a release tag, named by `MAME_SRC`
  (`mame0289`). The compiler only reads its source, so nothing needs to be
  built there;
- local ROMs only for acceptance and manual browser validation;
- optionally a MAME **binary** of the same release as that checkout, named by
  `MAME_BIN`, for `npm run audit:facts`, the MAME comparison tools and
  reference captures. A prebuilt release binary kept outside the checkout is
  the usual setup.

Both paths belong to one machine, so they live in a git-ignored `.env` at the
repository root (`src/local-env.ts`), never in the repository: copy
`.env.example` and fill it in. `MAMEKIT_ROMS` and `MAMEKIT_SAMPLES` move the
ROM and sample sets away from `.data/roms` and `.data/samples`. A variable set
in the shell wins over `.env`; a missing or wrong one is reported by name.

The binary must be the same release as the source checkout. A dump from another
release describes a different MAME, so every difference it reports is noise;
`src/gen/listxml.ts` compares the binary's `-version` against the checkout's
`BARE_BUILD_VERSION` and refuses rather than guessing. Read the source version
from the checkout's `makefile` — `build/generated/version.cpp` is a build artifact and
goes stale. A package-manager `mame` on `PATH` is usually a different release
than your checkout, which is exactly the case the refusal exists for.

### LOCAL ASSET TREE

ROMs and artwork are copyrighted, so they live outside version control in one
hidden, gitignored tree:

```text
.data/roms/arcade/<set>.zip           arcade sets: each board's own, its parent's, its devices'
.data/roms/consoles/<system>/         cartridges by software-list short name, BIOS in bios/
.data/roms/computers/<family>/<list>/ software per software list, BIOS in <family>/bios/
.data/samples/<set>.zip               MAME's sample sets, played by the contracts and `mamekit against`
.data/artwork/                        bezels, flyers, cabinet and marquee scans
.data/artwork/carts/<list>/           shelf art by software-list short name: cart labels, computer covers
.data/_input/                         the one inbox for everything above (make import)
.data/_input/<system>/                a cover archive dropped here is scoped to that system's shelves
.data/_input/_done/ _duplicate/ ...   where each input ends up, by verdict
.data/_input/_review/<list>/          covers held for a person to accept
.data/_input/_quarantine/             what tidying took off a shelf, logged in quarantine.jsonl
.data/_input/_reports/                every import and tidy run's report
.data/release-notes/raw/              MAMEDEV's published whatsnew/messnew notes
.data/release-notes/index.json        digested driver credits generation reads
.data/Makefile                        npm wrappers + the DreamObjects sync
.data/.env                            DH_ACCESS_KEY_ID / DH_SECRET_KEY
```

**Re-fetch the release notes after every MAME update:**

```sh
node tools/fetch-release-notes.ts        # new releases only; existing files are kept
make -C .data sync-release-notes         # mirror them to the bucket
```

Driver credits come from those notes plus each driver's `copyright-holders`
header (`src/gen/driver-attribution.ts`). A release whose notes were never
fetched contributes no credits at all, so a machine updated in the newest MAME
release will silently under-credit until this is run. Nothing here is committed:
the notes are MAMEDEV's own prose, cached like roms and artwork.

**Fetch artwork into `.data/artwork/`.** Neither fetcher overwrites a file that
is already there:

```sh
node tools/download-artwork.ts [game ...]   # bezels and layouts (archive.org), flyers, cabinets, marquees
```

`download-artwork` with no argument fetches whatever every game contract is
still missing. Cover archives (TOSEC's C64 `Cover.zip`) go through the inbox
instead: dropped in `.data/_input/c64/`, `make import` matches every title on
that system's generated shelves to a front scan by name and writes a 240 px
`<name>.webp` under `artwork/carts/<list>/`. A scan wider than 0.7:1 may
carry a spine, or a back and a spine, left of its front; the importer looks
for the fold (a column crossing most rows with an edge or a colour change)
and keeps what lies right of it. With no fold it keeps the whole scan. A scan
whose re-release label disagrees with MAME's publisher is held in
`_input/_review/<list>/`; accepting it means moving it into
`artwork/carts/<list>/`. Run `npm run audit:game-package -- <target>` to see
what a machine still lacks.

`src/paths.ts` is the only place that names `.data`; tooling resolves paths
through `romsDir()`, `artworkDir()` and `releaseNotesDir()` rather than
hardcoding any of them. ROMs are
never served or deployed — `src/cli.ts` mounts artwork explicitly and nothing
mounts roms. Run `make -C .data help` for the sync targets.

### DATA LIBRARY

Everything new for `.data` is dropped in `.data/_input/`, and
`tools/rom-library.ts` files it. It keeps `.data/roms`, `samples` and
`artwork` in the shape the app and the harness read, for every supported system at once. "Supported" is derived: the systems
and their software lists come from the game contracts and each target's
generated `config.json`, the lists themselves from MAME's `hash/`, so it needs
a generated `dist/` and nothing in it names a machine.

```sh
make -C .data status                      # per system: lists, BIOS, arcade sets, samples, covers
make -C .data import DRY=1                # every verdict for everything in _input/, nothing moved
make -C .data import                      # tidy, then file everything in _input/
make -C .data roms-import DRY=1           # the same, dumps only (samples-, artwork-, covers-import likewise)
make -C .data roms-missing LIST=a2600     # the uncovered games (REGION=western LIMIT=40 CSV=1)
make -C .data roms-missing DAT=1          # + a Logiqx want list per list in _input/_reports/
make -C .data bucket-tidy DRY=1           # bucket objects with no local file, which bucket-tidy quarantines
```

Each input is routed by what it holds: a zip of `.wav` files is a sample set,
a zip with a `.lay` is MAME artwork for the arcade machine it is named after
(`artwork/<game>.zip`), a zip of images under `_input/<system>/` is a cover
archive, and anything else is dumps.

Identification is by chip size, CRC32 and SHA1 against the list, never by file
name. Inputs may be loose files or archives of archives (zip natively; 7z and
rar through the system's bsdtar), and the chips one archive holds pool, so a
MAME set of loose chips or a tape whose sides are two files completes as one
entry. A set is filed as the zip `mame <machine> <name>` loads, its chips
under the list's own names, and recorded in the shelf's `_manifest.json`.
A uniform-byte bank is never evidence of anything (a blank C64 cartridge bank
"matched" ColecoVision chips), but once real chips name a set, the blank banks
MAME lists beside them are supplied. Nothing is deleted: tidying moves a
console BIOS set into `<system>/bios/` (a cartridge board's firmware, the
VRC7's `ds1001.zip`, goes there under its own name, never as `nes.zip`),
renames a computer list folder to its
list, and quarantines whatever no supported list or machine claims,
MAME-unsupported sets included, into `_input/_quarantine/`; inputs park in
`_input/_done/` and its siblings, and every run writes `_input/_reports/`.

`make sync` only adds and updates: it never removes a bucket object. `make
bucket-tidy` brings the bucket to the local tree's shape: every object under a
synced prefix with no local file at that path (renamed, retired or misfiled)
is moved server side to `_quarantine/<its key>` in the bucket, never deleted.

Tidying also keeps an arcade zip that only MAME's own run of a supported
machine loads. Our Q*bert never reads the Votrax's `votrsc01a.zip`, but MAME
refuses to start without it, and `mamekit against` runs MAME from these shelves.
MAME's `-listxml` says which device sets those are (a `device_ref` whose
device has ROMs), so this needs `MAME_BIN` (in `.env`) set to a binary of the checkout's
release, or a `.cache/listxml` that an earlier run warmed. Without either,
tidy leaves those zips where they are and says why.

Sample sets are named in generated output rather than listed by hand: each
machine's `config.json` carries `samples` (`{ tag, set, names }`), lowered
from the `set_samples_names` array, and `audit:facts` checks it against
`-listxml`'s `sampleof` and `<sample>` entries. MAME gives samples no CRCs, so
`samples-import` identifies a zip by the `.wav`/`.flac` names it covers. It
files the zip as `.data/samples/<set>.zip` with the samples at the root, where
MAME looks, and uses the same outcome folders and reports as `roms-import`.
`roms-status` gives the sets a row, and `make sync-samples` uploads them
public-read: the app fetches one when the player asks the web for the ROMs, and
`npm run fetch:acceptance-roms` supplies them to CI's contracts.

MAME source discovery order is implemented by the CLI. Override automatic
discovery with:

```sh
node bin/mamekit.js <target> --mame-src /path/to/mame
```

or set `MAME_SRC` in `.env`.

Node runs repository TypeScript directly. The browser distribution is compiled
with the local TypeScript dependency using `rewriteRelativeImportExtensions`.

## 2. COMMANDS

| Command | Purpose |
|---|---|
| `npm run clean` | remove all generated distribution output |
| `npm run gen -- <target>` | extract and generate one target, then build app |
| `npm run gen:all` | clean and generate every target with an acceptance contract |
| `npm run build` | type-check repository TypeScript without writing to `dist` |
| `npm run test:unit` | strict type check plus every source/compiler/runtime spec |
| `npm run test:current` | clean-generate and audit the currently supported games |
| `npm run audit:generated` | audit the games currently present in `dist` |
| `npm run audit:facts` | diff generated machine facts against MAME's own `-listxml` |
| `npm run mamekit -- against <target> [<title>]` | run a machine beside MAME and compare pictures, RAM, bus traffic and audio (section 7) |
| `npm run mamekit -- record\|compare\|show [<target>]` | record every contract scenario against MAME, and judge a change against that record (section 7) |
| `npm run mamekit -- diverge <target> [<title>]` | the first bus access that differs from MAME, per processor (section 7) |
| `npm run mamekit -- sweep [<target> ...]` | run the acceptance contracts and classify what moved in each (section 7) |
| `npm run mamekit -- levels <target> [<title>]` | each sound chip's level over time, beside another commit's (section 7) |
| `npm run mamekit -- gate [<target> ...]` | write MAME's own picture and RAM hashes for each contract, `src/games/mame/`, which CI checks (TESTING "MAME's own hashes") |
| `npm run mamekit -- help <command>` | a comparison command's options |
| `npm run mamekit -- build [--check]` | recompile only `dist/runtime` from `src`, in about two seconds (section 4) |
| `node tools/fetch-release-notes.ts` | fetch MAMEDEV release notes for driver credits |
| `npm run audit:game-package -- <target>` | validate local artwork, history and dossier completeness |
| `npm run audio:compare -- <target>` | compare MAMEKIT and MAME power-on WAVs (`MAME_BIN` from `.env`) |
| `npm run test:generation` | clean-generate every required target and audit all output |
| `npm run test:games` | deterministic real-ROM contracts for supported games |
| `npm run test:candidates` | the same for candidate contracts, which no gate requires |
| `npm run test:blast-radius` | run every old and new real-ROM game canary |
| `npm run blast-radius` | which machines a change can reach, and the e2e command for exactly those |
| `npm run test:games:record` | record candidate game baselines for review |
| `npm run serve` | serve `dist` exactly as it is on localhost -- no compile |
| `npm run serve:build` | recompile the app shell from `src`, then serve `dist` |
| `npm run deploy` | clean-generate and publish the static site |

The broad `test:generation` command is destructive to `dist` and expensive. It
generates every target in `REQUIRED_TARGETS`: the accepted set, the candidates,
and the consoles `nes`, `coleco`, `a2600` and `gameboy`, which `targets.ts`
names whether or not a contract accepts them -- a console dropping out of the
build is what issue #53 did, with nothing going red.

A console has no romset to accept against; it is accepted against a cartridge.
Its contract's scenario names one by MAME software-list short name
(`cartridge: 'smb1'`), the set lives at
`.data/roms/consoles/<console>/<cartridge>.zip`, with the console's own set in
`.data/roms/consoles/<console>/bios/` (the ColecoVision BIOS, the Game Boy's DMG
boot ROM; the NES and the 2600 have none), and the harness mounts it through `src/runtime/cart-mount.ts`, the code
the console room boots a visitor's cartridge with. Goldens, the save-state round
trip and the audio probe then apply exactly as for an arcade set. Before #155
no console had a contract, and the NES and the Game Boy each drew one flat
colour for months with every gate green.

A computer is accepted at its own firmware and against software-list titles.
A scenario's `software: { list, name }` names one; its set lives at
`.data/roms/<the machine's dumps folder>/<list>/<name>.zip`
(`.data/roms/computers/c64/c64_cass/crazycom.zip`), every image is matched
against the generated catalogue as a cartridge is, and the harness then does
what the software room's Play does through `src/runtime/title-start.ts`: the
other media slots booted empty, each image in the transport whose formats read
it, the shelf's start command typed through the natural keyboard and PLAY
pressed on a tape. A `{ atFrame, text }` action types MAME's coded form
(`RUN{ENTER}`) the same way. Natural-keyboard presses and PLAY go into the
input log, so the save-state round trip replays them exactly. `c64p` has six
scenarios: BASIC (a SID note and the 10 PRINT maze), a tape (Crazy Comets), an
original disk (Bounty Bob Strikes Back), a quickload (Broken Limits, the one
title in MAME's `c64_quik`, PAL only), a banked cartridge (`c64_cart:kungfum`)
and an Ultimax cartridge (`vic10:jlander`), and `fetch:acceptance-roms` fetches
each title beside the machine's own sets. The harness's silence check reads the
signal after the browser's speaker high-pass, not the worklet's output the
golden's `rms` records: the SID's DC offset alone measures 0.5 with every voice
silent.

A console's own cartridge bus is covered by a colocated spec under
`src/hardware/<console>/`, which is where a bus that installs itself has to be
tested: a Game Boy PCB is not describable by an address map, so
`gameboy.spec.ts` mounts a synthetic cartridge -- as a software-list part and
as a file -- runs the slot's own `call_load` against a recording address
space, and reads back the windows and the RAM view the board decoded, its
RAM-enable register's selections and a battery save's round trip.

### C64 development

`c64` (NTSC) and `c64p` (PAL) are computer targets with generated cassette
transport, a generated 1541 disk drive, a generated quickload, the expansion
port with every cartridge card a software list names, and SID audio. Both
are accepted (`src/games/c64.game.ts`, `src/games/c64p.game.ts`): BASIC, a
tape, a disk and a cartridge each, checked against MAME 0.289's own NTSC and
PAL machines, and a quickload and an Ultimax cartridge on the PAL one.

`npm run gen:all` and `npm run dev` expose all generated targets in the
catalogue, including the Computers tab. Candidates are labelled experimental;
menu visibility does not grant gameplay acceptance.
For an isolated build, `node bin/mamekit.js dev-game c64p`. A title is checked
against MAME 0.289 with `mamekit against` (section 7):
`npm run mamekit -- against c64p c64_cass:<name> --frames <n>` boots it as the
room's Play does on both sides, types the shelf's command and presses PLAY.

In the app, open the Commodore 64 under **Computers**: the NTSC and PAL
machines are one box and one room, and the room's **REGION** control (Auto,
NTSC, PAL) picks which plays. Auto boots each title on the machine its
software list lets it through to (MAME's `set_filter`), and of two the one the
list's video note names, else PAL; a set checked on one
machine alone is marked `PAL ONLY` or `NTSC ONLY`. The room is the one
consoles use too (`src/runtime/room.ts`): one shelf per software list the
driver declares (cassettes, cartridges, two disk lists, quickloads), each read
from `dist/games/computers/c64p/shelf/<list>.json`, every title of the list,
marked with its check against MAME (`mamekit against c64p --shelf`, TESTING
"What a shelf says of a title"). Tapes, disks, quickloads
and cartridges all mount, and the first shelf with a title opens. Playing a
title fetches its default version into the browser and boots it; its other
versions are under it (`i`, or the `+N VERSIONS` chip),
and **◍ Insert your own…** (or a drop anywhere on the page) takes a TAP, a
disk image, a `.prg`, `.p00` or `.t64`, or a software-list ZIP. **Play** boots the machine with the set's images mounted
on the tape transport or in the disk drive, after the machine asks for its
own `c64.zip` and, for a disk title, the drive's `c1541.zip` firmware
(dropped, or found by the web search under `computers/c64/bios/`). A title
boots with only its own transport attached: a tape title leaves `iec8` empty
and a disk title leaves `tape` empty, as MAME's `-iec8 ""` and `-tape ""` do.
The missing transport's strip reads NOT CONNECTED, and **Connect** restarts
the title with it. **Power on** attaches both. Multi-image sets expose an image
selector. **Play** starts the title itself: once the machine has had three
seconds to come up, its shelf's command (`boot`, generated from the
`BOOT_POLICY` in `src/gen/software-shelves.ts`) is typed through MAME's
natural keyboard -- `LOAD` and `RUN` for a tape, with **Play** pressed on the
deck once they are typed, and `LOAD"*",8,1` and `RUN` for a disk -- and the
load runs warped. A quickload needs no command to load: the device holds the
file for its own three seconds (MAME's `CBM_QUICKLOAD_DELAY`), writes it into
memory where its header says, and sets BASIC's pointers past it, and the
start types `RUN` only once that has happened. Power on leaves the keyboard to you: type `LOAD"$",8` and
`LIST` for a directory. The control panel holds one strip per transport --
DATASSETTE, DISK DRIVE (with **Flip** for a set of more than one disk) and
QUICKLOAD, whose **Open…** takes a program at any time -- and the toolbar holds
**Swap joystick ports** (MAME's own JOYSWAP switch, preset for the 25 titles
whose note asks for port 1 and kept per title), **Keyboard** (the C64's whole
keyboard on screen), **Reset**,
**Fast-forward**, **Warp loading** (fast-forward on its own while a tape's
motor runs or the drive spins, remembered per machine) and **Paste** (the
clipboard typed on the computer's keys), all buttons so the computer retains
its letter and function keys. Leaving a title keeps where it was: the next
Play of the same title carries on from there (Reset starts it over), and a
disk the machine wrote to is put back as it was written. Tape speed remains under the emulated
computer's motor control.

To type into a board from Node, as the app does: build a `NaturalKeyboard`
(`src/runtime/natural-keyboard.ts`) over the `KeyboardInput` and the config's
`bindings` and `naturalKeyboard.alternates`, `post()` or `postCoded()` the
text, and call its `tick(1 / refresh)` before `advance()` on every frame.
`e2e/specs/computer.spec.ts` is the browser gate for the room.

To check what a tape title does against MAME itself, drive both the same way:
MAME 0.289 with `-iec8 "" -cass <image>.tap -video none -nothrottle`, an
`-autoboot_script` that posts `LOAD{ENTER}` at frame 150 and calls
`manager.machine.cassettes[...]:play()` at frame 300, and a Lua write tap on
`:u7`'s program space at `$D400`-`$D7FF`; on this side, wrap the board's
`m_sid.write` call binding after `noteCallLinksChanged()`. Cauldron I & II's
first 300 seconds produce the same 182,525 SID writes in the same order, and
the music matches MAME's WAV band for band. A load can also depend on the
phase PLAY lands on, so check more than one: post the command on frames 150
to 157 on both sides (`TYPEAT` in a Lua frame notifier) and press PLAY once
`natkeyboard.is_posting` clears; the C64's KERNAL tape reader is sensitive to
a few cycles of interrupt latency, and a Lua read tap on `$DC06`/`$DC07`/`$DC0D`
gives MAME's Timer B readings to set beside ours.

The 1541 is MAME's own `c1541`, composed into `iec8` from source: its 6502
and DOS ROM, both 6522 VIAs, the 64H156 gate array, the ALPS drive mechanism
and the `d64`/`g64` formats. MAME's 1541 reads a disk a flux reversal at a time
on a 16 MHz gate-array clock; headless, a whole Nebulus load now averages real
time (about 19.5 ms a 20 ms PAL frame), with its hardest stretch just over it.
Even with the motor off, an attached 1541 puts
the machine in permanent lockstep with a second processor, which is why tape
titles boot without it. To diagnose the drive in Node, boot an isolated build, mount an image
through `board.disks()[0].mount(extension, bytes)`, type `LOAD"$",8`, and read
the DOS job queue at 1541 RAM `$00`-`$05` (1 is success, 3 no sync, 9 a header
checksum) alongside the drive's `m_cyl` and the gate array's `cur_live`.

Matched software belongs in `.data/roms/computers/c64/<software-list>/` and
firmware in `.data/roms/computers/c64/bios/`, which is where `make -C .data
roms-import` files it; its reports go to `.data/roms/_new/_reports/`, the
inputs it used to `.data/roms/_new/_imported/` and what nothing claims to
`.data/roms/_quarantine/` (see ROM LIBRARY). The generator reads
the `_manifest.json` in each of those folders to build the shelf's
availability index, keyed by the driver family so the PAL and NTSC machines
share one collection. Neither BIOS nor game data belongs in generated output.

A cartridge title boots with the cartridge already in the expansion port and
both other slots empty, and starts itself; nothing is typed. The port's 54
cards are compiled from MAME's own `c64_expansion_cards`, limited to the ones
`c64_cart` and `vic10` name (`src/hardware/c64/extract.ts`), and a title whose
list names none takes `standard`. To check one against MAME,
`npm run mamekit -- against c64p c64_cart:<set> --input none` runs MAME with
`-iec8 "" -tape ""` and the set mounted, and compares the frames: Pac-Man, Kung-Fu Master, Robocop 2, Narco Police, the C64GS
cartridge and three VIC-10 carts are pixel-identical to MAME 0.289. A bare
`.crt`, `.80`, `.a0` or `.e0` dropped in the room goes in as a file: the port's
own `get_default_card_software` reads a `.crt`'s header for its card through
MAME's `lib/formats/cbm_crt.cpp`, compiled in because the port calls it.

The quickload is MAME's `quickload_image_device`, generated from
`snapquik.cpp`; the driver's `quickload_c64` callback and the
`general_cbm_loadsnap` it calls are board handlers. They read the file
through `device_image_interface`'s calls (`length`, `fread`, `fseek`,
`is_filetype`), which the device runtime answers over the mounted bytes, as it
answers `machine()` and `timer_alloc`. To check one against MAME, run
`-quik <file>` with an `-autoboot_script` that posts `RUN{ENTER}` on frame
152: the program is in memory on frame 151 on both sides, and Broken Limits'
intro screen is pixel-identical at frame 1687.

SID oscillator, envelope, noise, mixing and filter behavior is compiled from
MAME's `sid.cpp`, `sidvoice.cpp`, and `sidenvel.cpp`. The host renders that
generated device against emulated time and sends PCM to the audio worklet.
`node tools/check-sid-native.ts` compiles the same MAME C++ sources and compares
36 register configurations across 147,456 samples. It needs a C++17 compiler;
`MAME_SRC` and `CXX` override the source directory and compiler. The colocated
SID spec also checks the recorded native samples and envelope release.

### ZX Spectrum development

The 48K (`spectrum`) and the 128K (`spec128`, with the +2 on the same tile)
are generated from `spectrum.cpp` and `spec128.cpp`. Their firmware belongs in
`.data/roms/computers/spectrum/bios/` (`spectrum.zip`, `spec128.zip`,
`specpls2.zip`) and their software in
`.data/roms/computers/spectrum/<software-list>/`: both machines share one
collection, because `spectrum_cass` is declared by `spectrum.cpp`'s
`spectrum_common`, which the 128K's config calls. A merged software-list zip
(MAME's own layout: the parent's images at the root, each clone's under
`<clone>/`) is identified as the parent.

**Tapes.** `spectrum_cass` mounts on the machine's own `CASSETTE`, which
reads MAME's `tzx_cassette_formats` (TZX, TAP and `.blk`, compiled from
`lib/formats/tzx_cas.cpp`, and WAV). **Play** starts a tape the way the
firmware takes it: on the 48K `j""` and ENTER (LOAD "" in K mode), on the
128K and +2 ENTER on the menu's Tape Loader, then PLAY. The cassette sits on
no slot and hands no loader its file, so the start is keyed by the board's
ULA type instead (`BOARD_BOOT_POLICY` in `src/gen/software-shelves.ts`). The
Spectrum's cassette has no motor line: it plays from PLAY until MAME stops it
at the end of the tape, so warp while loading runs for exactly that long.
`castool convert spectrum <tape> <out.wav>` (from the MAME 0.289 release)
gives MAME's own waveform to compare a tape against; Manic Miner and
AstroBlaster decode sample for sample.

**Cartridges.** `spectrum_cart` is the ZX Interface 2's list, declared in that
card's own `device_add_mconfig` beside the `GENERIC_CARTSLOT` that reads it,
so its shelf carries `card: "intf2"` and a cartridge title boots with
`BoardConfig.slotCards` putting the Interface 2 in `exp` in place of the 48K's
Kempston joystick (MAME's `-exp intf2 -cart <set>`). The Interface 2's two
Sinclair joysticks are bound while it holds the slot. To check against MAME:
`spectrum -exp intf2 -cart jetpac` with the software-list folder on
`-rompath` and `-hashpath` pointing at MAME's `hash/`.

**Snapshots.** The `SNAPSHOT` device takes `.sna`, `.z80` and the rest of
`spec_snqk.cpp`'s formats from the room's SNAPSHOT strip, and the driver's
loader restores the Z80 through MAME's `set_state_int`, which the generated
core answers from its own `state_add` table and `state_import`. MAME runs
`-snapshot <file>`; a homemade 48K `.sna` is pixel-identical at frame 100.

**Checking frames against MAME.** `mamekit against` (section 7) does this
with the alignment below built in. MAME's frame notifier fires at the end of a
frame and the harness hook before one, so an input MAME posts on frame N is
this side's frame N + 1; MAME's snapshot of frame N is this side's frame N.
With that, the 48K's boot, BASIC typed by keyword (PRINT, then BEEP after the
CAPS SHIFT + SYMBOL SHIFT chord for E mode), the 128K menu, Jet Pac's title,
menu and game start, and a snapshot are pixel-identical to MAME 0.289. Jet
Pac's play then diverges within ten frames of the start: its aliens are drawn
from the Z80's R register, and the two sides do not yet run the same number of
instructions per frame.

Neither command holds a target list of its own. `gen:all` is
`node bin/mamekit.js --all`, and the set is derived from the acceptance
contracts in `src/games/contracts.ts`: a game with a contract is by definition
one that must generate and pass. `src/gen/targets.spec.ts` asserts that target
discovery, the generated catalog and the contracts name the same set.

A target is removed from that set by moving its contract module and spec into
`src/games/disabled/`, which discovery does not read. The pair stays in the
tree with a header note recording what play-testing found, its spec keeps
running under `test:unit` so the driver still has to compile, and re-enabling a
fixed game is moving the two files back up. Issue #53 parked the first batch
there. No target is parked now: #145 re-enabled or dropped every one, so the
folder is absent from the tree, but `src/games/discovery.ts` keeps the
`disabled` lifecycle for the next.

Target generation is already parallel. `gen:all` uses a bounded worker pool
(memory-aware, capped at 8 — see `src/gen/generator-workers.ts`). Override it
with `npm run gen:all -- --jobs 12` or `MAMEKIT_JOBS=12`; do not launch an
unbounded process per target because every worker parses and lowers a sizeable
MAME source closure before the shared runtime/app build runs once.

The hardware closure lowers across a pool of the same size
(`src/mame/closure-pool.ts`, workers in `src/mame/closure-worker.ts`). Each
capability is one job, and a family whose types lower independently
(`extractsPerType` in its registry entry: the generated devices, the stream
sound chips) is one job per type. Workers write their own artifacts and
answer with the manifest's share. The results merge in registry order and two
jobs may emit one path only with identical bytes, so the output is the same
as one process lowering everything in turn. Before #265 every capability ran
synchronously on the main thread: about 560 s on an M3 Pro and 15 of the 17
minutes CI's assemble step took. With the pool it is about 100 s locally.
The run prints its slowest jobs, which bound it: DISCRETE's single compile
first, then the NES boards, the 68000 and the C64.

Each target generates in a process of its own, and every one needs MAME's
device index (`indexMameHardware`): about twenty seconds of reading every
source file under `src/devices` and `src/mame`. A build indexes once and
hands the index to its children through a temporary file
(`shareHardwareIndex`, `MAMEKIT_HARDWARE_INDEX`); the spec runner does the
same for its specs. Before that, Galaga spent 22 of its 26 seconds building
it. The NES capability compiles its ~390 cartridge boards in worker processes
the same way (`src/mame/nes-board-worker.ts`), which took the hardware
closure from minutes to about one.

A full build can also be split across machines, which is how CI runs it.
`mamekit --all --shard i/n` generates every n-th target from the i-th into a
clean output directory and stops. Once every shard's directories are merged
into one output directory, `mamekit --all --assemble` finishes the build: it
refuses to run if any target is missing, then builds the hardware closure,
the app and the manifests exactly as `--all` does. `npm run audit:current`
then runs the audits `test:current` runs after `gen:all`.

`gen:all` memoizes derived artifacts in the gitignored `.cache/` tree: driver
git history, per-target output, the hardware closure (CPU cores included) and
the compiled app. The build's only inputs are the MAME checkout and this
repository's source, so every entry records the exact MAME HEAD revision and
a content hash of mamekit's own src/bin/tools it was derived from. A quick
pre-step (one `git rev-parse` + `git status` + hashing `src/`, well under a
second) verifies every entry against the current identity and prunes drift
before anything is reused; stale or missing pieces re-derive and refresh
their entries in the same run. A dirty MAME working tree disables caching
entirely. A warm build is byte-identical to a cold one — the cache changes
when derivation runs, never what it produces.

Nothing under `.cache/` is ever committed — delete the directory freely to
force re-derivation, or pass `--no-cache` (`npm run gen:all -- --no-cache`)
for a one-off fully uncached build. `test:generation` always runs uncached:
it exists to prove generation works from scratch, and the cache must never
satisfy any part of it.

## 3. CLEAN GENERATION IS MANDATORY

Never evaluate a complete build on top of an existing `dist`. Deleted or
renamed generated modules can survive and hide missing compiler behavior.

The accepted full sequence is:

```sh
npm run clean
npm run gen:all
npm run audit:generated
```

`gen:all` already invokes `clean`; the explicit form is useful when running
individual CLI phases manually.

The app build also recreates `dist/app`, `dist/runtime/core`, `dist/artwork`
and its temporary `dist/.build` staging tree. It does not delete canonical
per-game or generated hardware data because those are emitted by earlier
phases.

## 4. GENERATING ONE TARGET

Use this sequence while bringing up a target in isolation:

```sh
npm run clean
node bin/mamekit.js <target> --skip-app
node bin/mamekit.js --build-runtime --build-app --targets <target>
npm run audit:generated
```

**Changing only the runtime.** A change confined to `src/runtime`, `src/ir` or a
hardware package's runtime-facing files doesn't need the 12-minute
`--build-app`:

```sh
npm run mamekit -- build            # dist/runtime/{core,ir,hardware} from src, ~2 s
npm run mamekit -- build --check    # write nothing; list modules that differ from dist
```

`mamekit build` (`src/gen/runtime-build.ts`) stages the same three trees the
app build stages, at the same paths, and runs the app's own tsc over them
alone. That gives the same bytes, type-checked: after a full `--build-app`,
`build --check` reports all 100 modules identical. A module whose JavaScript
didn't change keeps its time, and one whose source is gone is removed. It
doesn't touch the generated closure, the boards or the app, so a change to a
compiler, an emitter or a generated artifact still needs `--build-app` or
`gen:all`.

`--targets` accepts registered targets from `src/gen/targets.ts`, which derives
from the acceptance contracts. A `--targets` build produces a partial
distribution on purpose; `audit:generated` rejects it as a mixed build until a
full `gen:all` rebuilds the closure and the manifest together.

The target is categorized from its MAME declaration:

```
dist/games/arcade/<target>/
dist/games/consoles/<target>/
dist/games/computers/<target>/
```

Inspect these files before opening the browser:

- `graph.json`: target dependency graph;
- `graph.full.json`: full driver context;
- `config.json`: browser/ROM/input facts;
- `generated/board.json`: complete executable board IR (decoded, not asserted);
- `generated/provenance.json`: source ownership;
- `runtime-report.md`: generated behavior and hardware gaps;
- `DOSSIER.md`: generated archival machine document.

## 5. ADDING A TARGET

### STEP 1: REGISTER AND EXTRACT

A game joins the accepted set by gaining an acceptance contract in
`src/games/`; the target lists derive from there. To look at a driver before it
has one, run:

```sh
node bin/mamekit.js graph <target>
```

Review the CLI's device and ROM-region digest. Open the generated graph viewer
or inspect graph JSON. Confirm:

- the intended `Game` node exists;
- the category is correct;
- machine configuration call chains are complete;
- every CPU and device has the expected tag and clock;
- each CPU has the correct program and I/O maps;
- ROM regions, offsets, sizes and hashes match MAME;
- input polarity and DIP defaults are present;
- graphics layouts and decode entries are reachable;
- callbacks and screen-update handlers have source locations.

Do not begin browser debugging while the graph is visibly incomplete.

### STEP 2: GENERATE MACHINE IR

Run target generation with `--skip-app`. Inspect `runtime-report.json` and the
generated machine. Compiler diagnostics identify unsupported source forms more
reliably than a blank browser screen.

The generated board module should remain a small import/composition wrapper.
If it contains game logic or large literals, that logic is being emitted at the
wrong layer.

### STEP 3: BUILD THE HARDWARE CLOSURE

Build runtime/app for only the target. Check
`dist/runtime/generated/hardware-report.md` and
`hardware-manifest.json`.

Each required non-host hardware type must be executable. A type may be:

- generated CPU;
- generated device;
- generated audio implementation;
- generated machine composition;
- explicitly declarative browser-host service.

Audio machines compose several sound devices, each its MAME class compiled
whole and mixed in the stream mix. Preserve MAME `add_route` output, target,
gain, and destination-input facts in the graph and machine IR. A
source-declared `AY8910 + FILTER_RC` or `AY8910 + MSM5205 + DISCRETE` chain
renders as compiled streams, each feeding the next as MAME routes it; do not
replace it with a game-specific mixer or silently select only the first
supported chip. A new sound chip is a type in `sound-device/definition.ts`,
never an engine or a sound kind of its own (the `SOUND_KINDS` guard in
`architecture.spec.ts` fails on one).

Do not mark unsupported hardware as executable to make the catalog button
appear. The runtime report and manifest are honesty contracts.

### STEP 4: ADD ACCEPTANCE COVERAGE

Add focused compiler specs for every new AST or lowering rule. Add the small
game token and colocated source spec described in [TESTING](TESTING.md), then
record a real-ROM contract when target behavior reaches boot/video/input/audio.

Acceptance tests import compiled modules from `dist`. They should not import a
source-side emulation implementation because that bypasses the artifact being
validated.

### STEP 5: COMPLETE AND VERIFY THE GAME PACKAGE

The adjacent token/spec pair is auto-discovered, putting the game in
`gen:all`, the required-target set and the acceptance run without a central
list edit. Complete the local presentation assets and extracted history
described in [CONTRIBUTING](CONTRIBUTING.md), then run:

```sh
npm run audit:game-package -- <target>
```

For a sound-capable game, compare the generated power-on sequence with a real
MAME recording before accepting its audio golden:

```sh
npm run audio:compare -- <target>      # MAME_BIN from .env
```

The command runs MAME with `-wavwrite`, captures the actual emitted MAMEKIT
worklet, and writes both WAVs plus their spectrogram under `.files/`, with the
numbers it prints in `compare.json` beside them.

## 5A. ADDING HARDWARE

A MAME device family is one package under `src/hardware/<family>/`:

| File | Layer | Purpose |
|---|---|---|
| `definition.ts` | neutral | id, MAME types, typed ports, browser constants |
| `extract.ts` | compile time | MAME source to IR plus emitted artifacts |
| `acceptance.ts` | tooling | probe against the emitted artifact in `dist` |
| `runtime.ts` | browser | optional: wires the generated IR into the running board |

Register it in `src/hardware/registry.ts` (compile time). Sound needs no
package of its own: a sound chip is compiled by the `sound-device`
capability (or the capability that owns its composition) and plays through
the stream mix, the one installer in `src/hardware/sound-runtime-registry.ts`.
`registry.spec.ts` fails if a package directory exists but is not registered.

`extract.ts` must return undefined when it cannot lower the family, so the
manifest leaves the type unresolved rather than claiming an executable core
that is not there. It must also not touch MAME source before it has seen its
device: every registered extractor runs against every closure.

Never import `extract.ts` from a neutral or runtime module —
`src/ir/dependency-direction.spec.ts` enforces the compile -> IR -> execution
direction and will fail the build.

## 6. WHERE TO FIX A FAILURE

Choose the layer from evidence, not from the visible symptom.

| Evidence | Correct owner |
|---|---|
| Target or macro facts missing from graph | `src/kg/parse.ts` or `src/kg/build.ts` |
| Method/class/source span missing | `src/mame/ast.ts` or source discovery |
| Wrong graph relationship or closure | KG edge construction/subgraph logic |
| Handler has unsupported syntax | `src/mame/handler-ir.ts` |
| CPU opcode expansion/semantics missing | opcode DSL or CPU compiler/codegen |
| Device method cannot lower | device compiler or generic handler vocabulary |
| Palette/tile/sprite/bitmap plan incomplete | video compiler and generated video IR |
| Audio control/topology/component plan incomplete | the chip's compiled device, its routes, or the stream mix |
| IR is correct but execution is wrong for every target | generic runtime |
| Only one game needs a hardcoded branch | source/graph/IR model is still missing a fact |
| A callback does nothing at run time | connection lowering in `src/ir/lower-connections.ts` |
| A device decodes bus traffic no map mentions | `execution.accessTaps` from its `set_range` |
| A two-CPU handshake half-works | the frame quantum, before the device (both directions) |
| A board runs a fixed workload slow or fast | cycle charges the opcode body makes itself, not the decode table |
| A CPU core reads a source name it never declares | the CPU definition's constants; codegen fails rather than emitting 0 |
| A board is audible but one chip is silent | its type missing from `STREAM_SOUND_TYPES`, or a route that never reaches a speaker |
| A sound chip plays at the wrong pitch | its stream rate: below the speaker's it is resampled, adaptive rates are the speaker's |
| A machine's SCREEN carries no geometry | the video device that claimed it with `set_screen`, whose `device_config_complete` sets the raw params |
| A compiled board is slow with a flat profile | `%HasFastProperties` on what its hot path reads; a dictionary-mode table wants a resolved links table, not a faster hardware model. An object literal with a getter is born in dictionary mode, and so is a table built one key at a time |
| A small emitted method still costs a call per use | its bytecode size (`node --print-bytecode --print-bytecode-filter=<method>`) against V8's 460-byte inlining limit; a cold path spelled inline belongs in a runtime helper |
| A device method the profile shows interpreted | its codegen decline (`supportsMethod` with `onUnsupported`), or a slot card/child never marked a root |
| A device reads display memory no CPU map mentions | its own `device_memory_interface` space, not a board share |
| A screen a device updates line by line shows one line, or last frame's picture | the screen's `updateMode`: a device whose source calls `update_partial` makes it `partial` (`mameDeviceUpdatesPartially`), and a call in VBLANK draws nothing until line 0 |
| A scanline one-shot fires once per frame | `vpos()` and the device-timer beam disagreeing at a line boundary |
| A statement lowers with no diagnostic but wrong | a silently mis-parsed form; add the spec before the fix |
| A device writes and nothing changes | a container method emitted as `?.()` on an array that has no such method (`insert`, `erase`), or an iterator added to as a number; read the drive's own error channel (a 1541's `25, WRITE ERROR`) |
| A raster effect lands a few cycles early | an executing device's register access ran before the device reached the access's cycle (perfect quantum: catch up to k-1) |
| Compiled device code and the interpreter disagree | the emitter's operator, not the device: `>>` on a negative value (`runtime.shiftRight`), a bus read repeated inside a macro expansion |
| A device's integer array holds out-of-range values | its element width; a fixed C++ array is backed by the matching typed array |
| A comparison against a C++ character always fails | a character literal compiled as a string: `'N'` is the integer 78, and MAME's iNES check `magic[0] == 'N'` compared it with NaN |
| A `get_feature(...)` or other string test is never true | a string in a condition is a non-null `const char *`, not `Number("vertical")`; every software-list feature was skipped |
| A struct field reads the wrong shape | a struct nested in another is registered under its qualified name: `nes_defs.h` declares a different `square_t` in `apu_t` and in `mmc5_sound_t` |
| A lookup over a file-scope table answers nothing | the table was not lifted: file-scope struct arrays are lifted only for the device whose own methods read them (`pcb_list[]` behind `m_pcb_id`) |
| A host call's out-parameter stays zero | the host object must declare it (`REFERENCE_PARAMETERS`, src/ir/execute.ts): `core_file::length(u64 &)` writes through its argument |
| A functional cast answers 0 | a framework type alias (`sound_stream::sample_t(x)`) spelled as a cast is a cast, not a call to nothing |
| A method between `#if NAME` and `#endif` will not parse | `NAME` must be a literal `#define`d in the same file, parenthesised or not (`#define ENABLE_REGISTER_TEST (0)`) |
| A cross-device call is slow though compiled | it is reached by name; use the device's `preparedCall`, and check that an accessor (`get_draw_phase`) is a codegen root |
| A console runs a frame behind MAME's | a device's first `time_until_pos` measured from the power-on credit instead of the beam (see ARCHITECTURE, the first line boundary) |
| A string compared by prefix always matches | `strncmp` is answered beside `strcmp`; unanswered it was 0, equal, so every MMC1 cartridge read as an MMC1B |
| A battery cartridge cannot boot | `battery_load` on the image surface fills from MAME's default (`fill` or `def_buffer`) when no battery is kept |
| A device array member has no storage | its bounds are evaluated with the class's own constants (`m_vol_table[NUM_CHANNELS][16]`) |
| A member the constructor sets reads as zero | the constructor body is interpreted at generation (indexed and chained assignments, calls to the device's own methods); a body that does not lower changes nothing |
| A pointer member into a file-scope table is null | the table is lifted (`static const T::name x = {...}`, no `struct` needed) and the pointer holds a copy of what its initializer selects |
| A floating-point table reads as integers | `make_unique<float[]>` (and `sound_stream::sample_t`) allocates `ALLOCF`, a `Float64Array`, not bytes |
| A call through `m_x.get()` writes nowhere | a `std::unique_ptr`/`shared_ptr` member's `get()` is the member itself |
| A constant reads as zero | a qualified declared type (`static constexpr sound_stream::sample_t MAX_OUTPUT = 1.0;`) |
| A call on a struct value does nothing | the struct's inline methods (`tone_t::set_period`) are compiled per type (`structMethods`) and carried on its values |
| A scalar member behaves as an array | a fixed array's length was taken from another class in the same file (`int m_latch, m_reset;` beside a neighbour's `m_latch[2]`); only a member declared with a bound takes one |
| A reset-counting cartridge starts on the wrong game | the card was reset twice at power-on; MAME resets it once, from the driver's `machine_reset` |
| A software-list set will not mount though every chip matches | its rebuilt iNES header could not say its size: past 4,095 banks NES 2.0 uses the exponent form (the 64 MB dpcmcart set) |
| A device's stream plays at the wrong pitch | `sound_stream::set_sample_rate` after `stream_alloc` retunes it (the AY's internal divider) |
| A device's child is silent and nothing says why | the child did not lower: it is left out with a warning and listed in `omittedChildren` |
| A device's `isunset()` says a callback the machine binds is unset | the device started before the board wired it; a `device_start` that reads callbacks or tilemaps waits for both (`startReadsHostBindings`). LATCH8 never forwarded a write |
| A template method's parameter lowered as `auto` | its instance is named only outside the device: the boards' machine config (`set_clk<0>`), a call through its finder, a qualified `FUNC(...)` (`HardwareUse.references`) |
| A constructor initializer after a brace list sets nothing | the constructor's body was read from an argument's or initializer's brace (`constructorBodyBrace`); the 6805's `m_ram_size` was lost after `m_port_open_drain{...}` |
| A scoped enumerator has another enum's value | it was numbered from a flat table of leaf names; each `enum class` numbers its own (`addr_mode::IX1` had taken `md::IX1`) |
| A device's member of a library class is a number | the library's header is reached through MAME's `3rdparty` include root, and the class is built as a held object (`m_chip`, a `ymfm::ds1001`) |
| A class template's constant reads another class's value | it is the instance's: `RegisterType::CHANNELS` is resolved with the template argument, and a class's own constant shadows the file's |
| A callee's write through a `T &` parameter never comes back | across objects the call needs `references` (the receiver's class is the member's declared type); a reference bound to a call's result is evaluated once |
| A struct method writes a field and nothing changes | a handler-parameter default (`data`, `offset`) shadowed the field; struct methods run without them |
| A card's chip reads its ROM region as empty | the child carries its MAME tag (`nes_slot:vrc7:vrc7snd`), and the region is found as `<tag>:<name>`; card firmware is tagged with its `cards` in `roms` |
| A method named like a device service never runs | a plain class's `clock(...)` is its own method, not `device_t::clock()` |
| Emitted and interpreted code disagree on a call nothing answers | an unresolved reference is falsy to the interpreter and an object to emitted code; answer the call (a composed image device's `is_loaded()` is false) rather than relying on either |
| A driver's IRQ arrives a line early or late | where its timer was armed against the beam: driver emu_timers fire after the line settles and schedule the board by the line |
| A device reads its region as empty | a finder's `*this, "name"` is the device's subtag (`avg:prom`) first |
| A machine diverges after a save-state load | state the walker cannot see: a closure variable (lift it into `hostModel()`), a class without `stateKeys()`, a derived cache not rebuilt in `stateRestored()` |
| A save state is refused with "missing from the save" | a slot the machine allocates as it runs (`generatedResources`, a driver-state member): an open record is restored key set and all, so check the container is not one that declares fixed keys |
| Two browsers in a room drift apart | something reached a port outside `input.advance()`, or the two machines did not start from the same place; the room names the frame it happened on |
| A room runs faster than the board's refresh | the input delay's frames in hand were counted as a backlog to catch up on; only unspent timestep time may run a frame |
| An input reaches the machine a frame late | it was posted after `input.advance()` ran; every source must post before that boundary (see the run loop in `shell.ts`) |
| A lever's diagonals block one axis on a 4-way machine | the generated binding's `ways`; MAME gates the lever in `digital_joystick::frame_update`, not the game |
| A tap does nothing while the page is stalling | both edges landed in one batch and cancelled; `input.advance()` holds a press for a frame |
| A hardware family needs a new central branch | it needs a capability package instead |
| Audit reports a mixed build | regenerate fully; `--targets` builds are partial by design |
| App cannot locate config/module | output layout, manifest `dataPath`, or relative URL |
| Old deleted code appears to work | stale `dist`; clean and reproduce |

The default solution is a reusable MAME-source lowering improvement. Never add
`src/runtime/z80.ts`, `src/runtime/ay8910.ts`, a game-named renderer, or a
family board adapter.

## 6A. WHICH MACHINES A CHANGE REACHES

`npm run blast-radius` answers "what else could this have moved" from the
generated artifacts rather than by sweeping. Each `board.json` names the
devices, callbacks, handlers and CPUs its machine actually composes, so the
affected set is derivable:

```sh
node tools/blast-radius.ts --device NAMCO_53XX     # machines with that device
node tools/blast-radius.ts --signal k_port_callback
node tools/blast-radius.ts --handler pacman_sound_w
node tools/blast-radius.ts --cpu z80 --sound wsg
node tools/blast-radius.ts --multi-slot            # >1 callback on one devcb slot
node tools/blast-radius.ts --read-transform        # transformed device-method reads
node tools/blast-radius.ts                         # infer from the working diff
```

It prints the machines, why each matched, and the `MAMEKIT_E2E_GAMES=...`
command that exercises exactly them.

`--candidates [--base <ref>]` prints, as one comma list, the candidate
contracts a diff reaches: CI's pull-request candidate job runs exactly those
(TESTING.md section 7). A candidate's own `.game.ts`, its spec, or its
`src/games/work/` or `src/games/mame/` file reaches that candidate; `docs/`,
`tools/`, `e2e/`, `.github/` and Markdown reach none; anything else reaches
all of them, because a candidate has no golden to say it did not move.

Query the *mechanism you changed*, not the file you edited. A generic
`src/runtime` module reaches every machine and the tool says so rather than
inventing a narrow answer; the useful question is then which machines compose
the specific device, signal or handler the change touches. When the 2026-08-20
devcb read fix landed, `--read-transform` and `--multi-slot` named seven
candidates out of forty-seven, and running only those found the single machine
whose behaviour actually moved.

This narrows what to test. It never decides whether a difference is acceptable
— that still needs the goldens, and a comparison against real MAME when the
behaviour itself is in question.

## 7. TEST STRATEGY

The complete QA architecture, supported-game token pattern, CI boundary,
golden policy and failure triage are defined in [TESTING](TESTING.md).

### GENERATED AUDIT

```sh
npm run audit:generated
```

The audit scans every target currently present under the three game categories
(`arcade`, `consoles`, `computers`). It
checks:

- required config, graph, machine, board and provenance files;
- machine schema, CPU plan, callbacks and screen timing;
- source handler lowering diagnostics;
- hardware closure artifacts;
- canonical app registry imports;
- no handwritten MAME hardware files under `src/runtime`;
- no legacy `dist/app/modules` duplication;
- no temporary `.build` tree;
- no embedded serialized IR in generated JavaScript;
- no imports of `src` or absolute local paths;
- no machine configuration call that nothing takes, unless listed for that
  machine in `src/gen/configuration-calls.ts` (#311; TESTING.md "CURRENT CLEAN
  GENERATION"). A call composition takes before runtime is declared there with
  where; generation prints every dropped one.

### FACT AUDIT AGAINST MAME

```sh
npm run audit:facts      # MAME_BIN from .env (section 1)
```

The generated audit checks that output is well formed; this one checks that it
is *true*, by asking MAME. For every generated machine it compares our
source-derived facts against that MAME's `-listxml` answer:

- full name, year, manufacturer and driver file;
- screen width, height, rotation, htotal, vtotal, vbstart, vbend and refresh;
- CPU clocks, per tag;
- ROM loads per region: name, CRC, offset and total length.

No acceptance golden looks at any of these, so before this audit existed a
misparse in one of them shipped silently and stayed wrong.

Comparing like with like takes care, and the comparison is deliberate about it:
MAME states one `size` per chip covering `ROM_LOAD` plus every `ROM_CONTINUE`
and `ROM_IGNORE` after it, its device clocks are u32 and print truncated, its
`chip type="cpu"` includes every device with an execute interface rather than the
board's CPU list, and BIOS alternatives appear as selectable ROMs a board never
loads all of. A difference that survives all of that is a real disagreement.

Genuine differences in what each side models are printed as divergences (`~`)
and do not fail the audit — see `scaledScreen` in `src/gen/fact-audit.ts` for the
one case, MAME's integer horizontal scaling of the Galaxian family.

Without a matching MAME binary the audit skips with a message and passes, which
is what CI does; `--require` turns that skip into a failure.

### BEHAVIOUR AGAINST MAME: `mamekit against`, `record`, `compare`

The `mamekit` CLI compares a generated machine with MAME itself. These
commands are the only way to do it: there is no separate tool, and no scratch
Lua (until #260 they were `tools/mame-oracle.ts` and `tools/mame-baseline.ts`,
together "the oracle").

**Setup, once.** Copy `.env.example` to `.env` and set `MAME_SRC` (the source
checkout, at the release tag) and `MAME_BIN` (a binary of the *same* release).
[MAME.md](MAME.md) covers the three copies of MAME in use, the instrumented
build behind `mamekit diverge --state`, `--events`, `--rounds` and `--draws`
and `levels --chips`, and moving to a new MAME release.

**Long runs read a snapshot of `dist`.** `mamekit record`, `mamekit compare` and
`npm run test:games:matrix` clone `dist` when they start (an APFS clone under
`.cache/dist-snapshot/`, removed when the run ends) and run every machine from
the clone. So `mamekit build` and regeneration are safe while one is running,
and the run measures the tree it started with. `--live-dist` reads `dist`
itself.
No command takes a path on the command line. A binary of another release is
refused, and a missing or wrong variable is named in the error with what it
should point at. The target must be generated in `dist` (`npm run gen:all`).

**Running them.** `bin/mamekit.js` hands these commands to `tools/compare/`;
everything else goes to the compiler (`src/cli.ts`), which imports nothing
from `tools/`. Run them as `npm run mamekit -- <command>` or
`node bin/mamekit.js <command>`. `mamekit help <command>` prints a command's
options.

| Command | Does |
|---|---|
| `mamekit against <target> [<title>]` | one machine against MAME: pictures, `--ram`, `--io`, `--audio`, `--input none\|start\|contract`, `--survey`, `--shelf` (what a shelf says of each title) |
| `mamekit record [<target> ...]` | record a baseline of every contract scenario (runs MAME: ask before a full one) |
| `mamekit compare [<target> ...]` | better / same / moved / worse per measure against the newest baseline, or `--against <commit>` |
| `mamekit show [<target> ...]` | print a baseline; `--markdown` for an issue |
| `mamekit diverge <target> [<title>]` | the first bus access that differs from MAME, per processor, with no ranges given |
| `mamekit sweep [<target> ...]` | run the acceptance contracts and classify what moved in each (no MAME) |
| `mamekit levels <target> [<title>]` | each sound chip's level per 300 frames, beside another commit's and MAME's mix |
| `mamekit gate [<target> ...]` | MAME's hashes at every frame a contract matches MAME, for CI (MAME's side from the cache; `--mame-cache-only` starts none) |

```sh
npm run mamekit -- against pacman --frames 300,600,900 --ram
npm run mamekit -- against nes cvania3u --frames 120,300,1500
npm run mamekit -- against c64p c64_cart:pacman --input none
npm run mamekit -- against nes --survey
npm run mamekit -- compare dkong dkongjr
npm run mamekit -- show --markdown
npm run mamekit -- diverge marble
npm run mamekit -- diverge wboy --frames 29-29 --io soundcpu:0-ffff:rw --list soundcpu --around 8
```

`diverge --list all|<cpu>` prints every tapped access of the window with
MAME's and our times side by side and the cycles between them, and
`--around N` keeps only those near a difference. It is how to read when each
side took an interrupt, rather than only that they differ. Both access logs
stay in `.cache/compare/diverge/<target>/`. A processor a device hosts is
tapped by its device path, `--io bmcu:mcu:0-7ff` for Taito SJ's security
68705: its program space is the device's own, its addresses masked to the
space's width as MAME's tap sees them.

**Where things go.**

| Path | Holds | Survives `npm run clean:all` |
|---|---|---|
| `.cache/compare/<target>.json` | the latest `against` report per target | no |
| `.cache/compare/<target>/<title>/` | side-by-side PNGs and the audio spectrogram | no |
| `.cache/compare/diverge/<target>/` | the last `diverge` window's access logs, MAME's and ours | no |
| `.mamekit/baseline/<commit>/` | baselines (`record`) | yes |
| `.mamekit/compare/` | the latest comparison (`compare`) and its logs | yes |
| `.mamekit/mame/<version>/` | MAME's side of every run (the MAME cache, below) | yes |

All of them are gitignored.

Goldens say a machine still does what it did; `mamekit against` says whether
that is what MAME does. It runs one machine, or one of its titles, on both sides with
the same input: ours through the acceptance harness exactly as a contract boots
it (a title without a contract borrows its machine's), MAME through one Lua
script, `tools/compare/oracle.lua`, which every comparison shares. It then
reports the result as a number: differing pixels per frame, differing RAM bytes
and the first frame they differ on, the first bus access that differs. Most of
the silent faults #167 fixed — a character literal compiled as a string, every
software-list feature skipped, `m_pcb_id` never a number, NES RAM powering on
zeroed — were found this way, not by a golden.

**What it compares.**

- *Pictures* at `--frames` (default 600). Each side writes a side-by-side PNG
  (MAME | ours | ours dimmed with every differing pixel red) under
  `.cache/compare/<target>/<title>/`. Where MAME draws the screen an integer
  times wider than the board's own pixels (`scaledScreen`: the Galaxian family,
  Tutankham and Juno First, 3x), each of our pixels is repeated that many times
  along the board's horizontal axis and the pictures are compared, and shown,
  at MAME's resolution; the report's `pixels.scale` says so. The factor comes
  from MAME's `-listxml`, never from the pictures, so a plain width error is
  still a size mismatch. MAME's picture is never shrunk to ours, which would
  average away the stars it puts on only some of a pixel's copies.
- *RAM* with `--ram`, every frame from 1, for every RAM range the generated
  board maps, or the ranges named (`--ram maincpu:0-7ff`). A processor this
  boot does not have is left out of the board's ranges, such as the 1541's
  when a C64 tape leaves the drive slot empty; one named is refused. A
  `writeonly()` share is dumped but not compared: MAME's side reads it through
  the address space, where nothing answers (Pac-Man's sprite coordinates at
  0x5060). The plan, and so MAME's cache key, stays the same. A bank device's
  own space counts as the board's too: the Spectrum's RAM is mapped in
  `specmem`, behind the processor's one handler, and MAME reads that space by
  the same tag. Where the main processor maps no RAM range at all (a
  Spectrum, a C64, Missile Command, Phoenix's banked video RAM), a read
  through the address space would run the handler, so the RAM is also read
  **by member name**: ours dumps the byte arrays the driver holds
  (`m_videoram_pg`), each RAM device's bytes (`ram/m_pointer`) and every share
  no range maps, and MAME dumps its save-state item or share of the same name
  through `oracle-items.lua`. That is a wrapper around `oracle.lua`, as
  `oracle-watch.lua` is, so no other machine's cached MAME run changes. A
  member MAME keeps no item of that name and size for (a ROM, a view) is
  listed as not compared. Which boards these are is read from the generated
  map (`boardRamByName`), never a list. The report gives
  the first frame that differs and its addresses (`mame/ours`). It also gives,
  at each compared frame, MAME's RAM against the nearest of our frames, which
  is the figure the earlier RAM-only comparison reported (Green Beret: 16, 25 and 19
  bytes at frames 600, 900 and 1200; 9, 18 and 6 since #184). Both sides read
  RAM at the start of VBLANK, ours as the frame is presented, which since the
  frame runner starts where MAME's beam does (#184) is the same instant. A
  screen updated by scanline is never presented whole, so its RAM is read when
  the frame has run all its lines, that many lines after MAME's (until #184 the
  NES's always were, 22 lines apart, and about 20 bytes of Super Mario Bros.
  run without input always differed; now none do). It is the measuring stick
  for a scheduler change: a board that moves further from MAME has regressed,
  whatever its hashes say.
- *Bus traffic* with `--io maincpu:2000-7fff:rw --io-frames 3-9`. Both sides
  log every read and write in the range, and the report gives the first one
  that differs. That is how Bio Miracle was narrowed to a game-state byte
  rather than a register. Each access carries its emulated time in seconds
  (`work/*-io.txt`, last column; MAME's is `machine.time` inside the tap, the
  CPU's local time), so two traces that agree on values can still be compared
  cycle for cycle: times the CPU clock gives the cycle, MAME's counting the
  cycles before the access and ours the access itself, a constant one apart.
  That is how the NES's first-VBLANK boards were traced to an NMI a few
  cycles late (#184). MAME's OAM DMA writes `$2004` through the program space
  and so appears on its tap; ours does not.
- *Audio* with `--audio`. MAME records the run with `-wavwrite`, and our side's
  capture (what reaches the browser's output) is set against it by
  `tools/compare-audio.mjs`: the level (ours over MAME, in dB), the share of
  each octave band, and the onset rate, a tempo proxy. The spectrogram is
  written beside the frame PNGs. Unlike `audio:compare`, both sides get the
  run's input and its title, so a contract's play is heard, not a silent
  attract mode.
- *Inputs*, whenever the run drives any. Each side logs the bits of every
  driven input on every frame: ours from the port byte the board reads, and
  MAME's from `port:read()` in the frame notifier. The report gives the frames
  on which MAME read something different and the first one
  (`inputs (5, 1150 frames): MAME read what ours read on every frame`). It
  checks that the timeline gave MAME the same input on the same frame. If it
  fails, the pictures say nothing about the emulation.

**Input.** A machine runs with no input by default (attract mode is
deterministic on both sides), and so does a computer title, which starts the
way its shelf does (typed command, PLAY). A console title gets the Start
schedule by default: Start held for six frames every 300, from frame 300.
`--input none|start` overrides either default. `--input contract --scenario <id>`
replays a contract's own actions, and every contract can be replayed (#198).
Keys, chords, typed text and resets are given to MAME as they are. A key on a
digital field is a press (`set_value(1)`) and a release (`clear_value()`). A
`PORT_TOGGLE` field is pressed the same way, because MAME flips it on the press
as ours does. MAME folds toggles into the port before it updates the fields, so
a flip is read a frame after the press, with MAME's own keyboard too. Since
#198 ours does the same (`KeyboardInput`'s `flips`). A software title's start command is typed through MAME's natural
keyboard on the frame `title-start.ts` types it, and PLAY is pressed once typing
ends.

An analog control (pedal, paddle, analog stick, dial, trackball, light gun) is
given to MAME as a *value*, not a gesture. Our input model works out what the
port reads every frame: key travel, `PORT_KEYDELTA` ramp, centring, a dial's
wrapped counter, an aim. `against` records it and calls `set_value` with it
whenever it changes (`InputRecorder` in `tools/compare/plan.ts`). In MAME 0.289,
`analog_field::read` returns that override as it stands, with no sensitivity,
key delta, reverse, wrap or interpolation, so both sides read the same port
and only the emulation differs. Two consequences:

- Our side hands a frame's dial or trackball travel out against the beam
  (MAME's `frame_interpolate`), but the override has no interpolation.
  `against` therefore turns ours off (`frameFraction`), and both sides read one
  value per frame.
- The override is the *whole* port, unshifted and unmasked: `read()` assigns
  `result = m_adjoverride` and returns. Every other field on that port is
  lost. `oracle.lua` refuses an analog input unless it is its port's only
  field, starting at bit 0. Every contract's analog field is.

Only a control that moves goes on the timeline, so MAME is never asked for a
controller card that isn't plugged in. Once a control is on the timeline, MAME
is given our rest value from the first frame, so a rest MAME's own input puts
elsewhere cannot show up as an emulation difference. (Until #198 one did:
`PORT_REVERSE` turns a relative count x into ~x, not −x, so a reversed trackball
rests at its mask, `0xff`. Ours rested at 0; it now rests at the mask too.)
`analog` contract actions hold the
timeline like a key and reach MAME the same way, through the value they move.
A `signal` action has no port value and is refused (the harness refuses both).

**Frames.** Both sides count frames as they run them, from one VBLANK to the
next, and a frame's input takes effect at its start. An input given at frame N
is read during frame N + 1: the harness's `atFrame`. A digital control set from
Lua takes effect at MAME's next ioport frame update, which is itself a frame
notifier and runs before the script's, so `against` gives MAME a press or
release one notifier early (`luaEvents`). An analog value is read straight from
its override, so it keeps its frame, as typed text, PLAY and resets do. Until
#198 a light gun's aim was shifted like a press and reached MAME a frame early.

A reset sets our board's frame counter back to zero. The harness then waits for
each later action's frame on that counter, so Joust's Advance at "700", after
its reset at 620, is pressed at frame 1320, and it runs its full length again
after the reset. MAME's count goes on through a soft reset. So our side counts
the frames it runs itself, the timeline counts actions after a reset from the
reset, and MAME runs as many frames as ours did. Until #198 our frames after a
reset were numbered from 1 again, which made Joust and Robotron look as if they
diverged at their reset. They are pixel-exact against MAME through it.

Our frame N is set against MAME's N + offset, and the offset
is searched (`--search 2`, or a fixed `--offset`). One offset is kept for the
whole run, never the best per frame, because choosing per frame would hide a
machine running at the wrong speed. It is 0 unless another offset has more
frames exact: fewer differing pixels alone moves nothing, since a still screen
fits several (Arkanoid's 26,014 px at 0 against 26,000 at +1 once chose +1).
Offsets that fit equally well are listed (`as good at -1 +0`), and an offset
that would leave fewer pixels is said, not taken (`+1 would leave 213 over the
run`). `--settled-offset K` reads the run at an offset already decided while
still capturing every offset, so MAME's side is unchanged: `record` gives a
scenario's contract run the offset its no-input run settled, because input
cannot change the frame a machine boots on. RAM keeps its own offset, the one
leaving the fewest differing bytes over the run, 0 on a tie: the SNES's
pictures are a frame behind MAME's with its RAM in step. A vector screen has
no pixels of its own, so MAME is given `-snapsize` at our picture's size
(vector screens only) and the two are counted. MAME's pictures come
from `video:snapshot_pixels()`, the image a `-snapshot` PNG holds, rotated as
the driver presents it. Ours is turned to match. `screen:pixels()` in a frame
notifier returns the frame before.

**MAME the same way every time.** The tool refuses a binary of another release
(`src/gen/listxml.ts`). Sets come from the library alone (`-rompath`), and so do
sample sets (`-samplepath`, `MAMEKIT_SAMPLES` or `.data/samples`), never
from a `mame.ini`. Without
Zaxxon's, Space Panic's, Congo Bongo's, Carnival's or Q*bert's samples, MAME
plays silence where they belong. Every run gets a fresh `-nvram_directory` and
`-cfg_directory`, because MAME writes NVRAM back on exit and a reused
directory boots warm. MAME runs the autoboot script again after every machine
reset, whether a contract's `reset` or a watchdog's, because its reset notifier
re-arms the autoboot timer. A rerun of `oracle.lua` returns at once, since
otherwise it would count frames from zero again and truncate its captures.
Until #198, Joust and Robotron never got past their contract's reset. Snapshots
are `-snapview native`, the screen alone. The default view also takes in a
layout's artwork, so Spy Hunter's lamp row made MAME's picture 480x500 against
our 480x480, and it could never be compared. The title is given as `<list>:<name>`, so no media switch
is needed, and our boot's slot cards and empty slots are passed on:
`-ctrl2 zapper`, `-iec8 ""`. The Lua script keeps its taps and files in
globals, uses `add_machine_stop_notifier`, and does not log its own RAM reads
as bus traffic.

**Out of the way.** MAME runs `-window -nomaximize -video none -sound none`,
because without `-window` it takes over a Mac's screen even with no video.
Both sides run at `nice 10`. `--background` moves them onto the efficiency
cores (`taskpolicy -b`), which is slower but never felt. `--watch` gives MAME
a real window. A survey runs one title at a time unless given `--jobs`.

**Survey.** `--survey` runs one title per cartridge board that has a local
dump, to frame 1500 with the Start schedule, and grades each: it errors, times
out, stays blank, stays still, or reaches a picture that is exact or differs
from MAME's. Failures are listed by cause, and errors by message, so a fault
shared by forty boards reads as one line. The report is saved after every title
and the next survey resumes, skipping titles already graded on the same commit
(`--fresh` re-runs them). Our side runs in a child process, and a title that
fails is run once more and recorded as `retried`, because one or two titles in
a sweep fail once and pass the next run.

**Shelf evidence.** `--shelf boards|all|checked|<names>` is the same run kept as
evidence: what a console's or computer's shelf says of each software title
(#330). Each set's verdict goes to `src/games/shelf/<target>.json`, which the
generator reads when it writes `shelf/<list>.json`; regenerate the target
afterwards. `boards` is one title per cartridge board plus the contract
titles, names take `--versions` for every clone of each, and `all` takes
`--limit`. TESTING "What a shelf says of a title" has the record's shape and
the pass rule.

**The MAME cache.** MAME is deterministic for a given release, machine and
input, so its side of a run (pictures, RAM dumps, bus taps, input read-back
and `-wavwrite`) is recorded once and kept in `.mamekit/mame/<version>/`,
gzipped (`tools/compare/mame-cache.ts`). A run whose MAME side is already
kept starts no MAME process and prints `MAME's side from the cache`; `record`
and `compare` end with how many runs came from the cache and how many ran
MAME.

The key is a hash of everything MAME is given: its arguments and Lua plan
(less the run's own work directory), `oracle.lua`'s code (not its comments), the MAME version, and the
size and modification time of every set file the run can read (the machine,
its `cloneof`/`romof` parents, device sets, sample set, fitted cards, `bios/`
paths and the software title). Part of MAME's input comes from our run:
analog values our side recorded, and the frame a quickload typed on. When our
side changes those, the key changes and MAME runs again; nothing else does.
Replacing a set the run reads also re-runs it, and adding a set for another
machine doesn't. Only runs MAME finished are kept.

| Flag (`against`, `record`, `compare`) | Does |
|---|---|
| `--refresh-mame` | run MAME and replace what was kept |
| `--verify-mame` | run MAME and check it byte for byte against what was kept; a machine whose two runs differ is listed in `.mamekit/mame/<version>/uncacheable.json` and from then on always runs |
| `--no-mame-cache` | neither read nor write the cache |

A MAME run can only depend on the host through its clock chips, and `-rtc`
pins those to `CONTRACT_BASE_TIME`, the date the harness boots at. Since then
no machine has needed to be marked uncacheable by hand. `--verify-mame` is how
to check one, Metal Slug's RTC for example.

**The report** is `.cache/compare/<target>.json`: per run, every compared frame
with the MAME frame it was set against and its differing pixels, the offset
used, the first RAM divergence, the I/O result, the exact MAME command, the
date and the mamekit commit (marked `dirty` with local changes). The #167
comparisons are one command:

```sh
npm run mamekit -- against nes \
  --titles gimmick,gemfire,erika,smw,esperdr2,abadox,cvania3u,biomirac --frames 1500
```

**Shown with the exhibit.** Generation turns each report into the machine's
`oracle.json` (`src/gen/oracle-result.ts`), keeping only runs from the source
checkout's MAME release. This happens outside the per-target cache, beside the
runtime reports, and `mamekit against` refreshes the file after every run. The machine's
page says what it found ("pixel-exact against MAME 0.289 at frames 300, 600,
900 (no input)", "6 of 8 titles pixel-exact at frame 1500"), and the archive's
*Checked against MAME* facet lists machines by it. A machine nobody has checked
says nothing. Running MAME stays local: CI keeps the goldens.

**The baseline.** The report keeps only the latest run of each title, and
generation turns it into `oracle.json`, so a change's "before" is gone as soon
as `against` is run on the "after". A baseline is kept apart:

```sh
npm run mamekit -- record --jobs 4     # every contract scenario: runs MAME, ask first
npm run mamekit -- compare dkong dkongjr
npm run mamekit -- show --markdown
```

`record` runs every contract scenario (accepted and candidate; nothing is listed
by hand) through `mamekit against` twice, both with `--ram` and `--audio`: the
first run has no input, the second the contract's own. The frames
compared are every 300 (a wider step past 2400 frames, so there are at most
eight) and the contract's last frame. RAM is compared on every frame of both
runs, to the last: the two dumps are read a frame at a time and MAME's is
packed as a stream, so CPS-1's 264 KB a frame over 3600 frames is no limit
(until #309 a 256 MB limit stopped it at frame 1016, and no played run
measured RAM). It writes `.mamekit/baseline/<commit>/<target>.json`, outside `.cache`,
which `npm run clean:all` deletes. Nothing else writes there, so neither a
later `against` run, a generation nor a clean can change it. It also fills the
MAME cache, so a later `compare` runs only our side. Baselines recorded before
#260 store `tools/mame-oracle.ts` as each step's first argument; they are run
as `against`, and still compare.
Each file holds:

- each step's exact arguments;
- the identity: commit, `src` tree hash and whether it was `main`'s, MAME
  release, Node and dist build id.

`record` refuses a dirty tree or a Node other than `.nvmrc`'s.
`record --baseline <commit>` finishes a baseline from a later commit only when
its `src` tree, MAME, Node and dist build are all the same, as after a
tools-only fix. Each measure notes the commit it was taken on. A recorded
measure is replaced only when asked, by name: `record <targets> --baseline
<commit> --redo audio` takes it again. That is for when MAME's reference itself
changed, such as a sample set added to `.data/samples`. It never runs a
measure already recorded, so a stopped recording resumes. A failed measure is
retried by the next `record`, and every failing step is run once more before
it is believed (#190). So is every step that differs from MAME: this host
corrupts a run now and then, so a difference is recorded once two runs agree
on it (`confirmed`), a third run deciding when two disagree. MAME's side comes
from the cache on a repeat. `compare` takes a measure that came out `worse` a
second time for the same reason. A scenario either side cannot run is kept as `failed`
with the reason. One that cannot be measured, such as a board that maps no
RAM, is kept as `skipped` with the reason. `show` lists both.

`compare` re-runs the stored arguments on the current tree. MAME's side comes
from the cache, so it runs our side alone, half the cores' worth of targets at
a time (`--jobs` overrides; `record` runs one at a time). Its time is our
side's: dkong's two runs take about 47 s, almost all of it emulation. It
prints a verdict for each of six measures: pixels with no input, pixels with
the contract's input, RAM with no input (`ram`), RAM with the contract's input
(`ram:contract`, `n/a` against a baseline from before #309), audio with no
input, and audio with the contract's input. It exits 1 if any measure is worse.

**Verdicts.** `worse` and `better` are *material*: the measure moved past its
tolerance. A move within the tolerance prints as `moved` and never fails a
comparison. The summary lists the material regressions first, then the
improvements, then the moves. The rules and the numbers are in
`tools/compare/baseline.ts` (`TOLERANCE`):

| Measure | Worse when | Within tolerance (`moved`) |
|---|---|---|
| Pixels | a frame that was exact no longer is; the first differing frame comes earlier | the count at an unchanged first divergence changes by less than 4x or 2000 px |
| RAM | it starts to differ, or the first differing frame comes more than 2 frames earlier | the first divergence moves 2 frames or fewer; bytes (at the first divergence, then per compared frame) change by less than 4x or 16 B |
| Audio | the level moves more than 1 dB further from MAME's, the summed band differences grow by more than 3 dB, or the onset rate moves more than max(0.25/s, 10% of MAME's) further off | smaller moves; rounding (0.05 dB, 0.1 dB, 0.02/s) is `same` |
| Any | the run fails where the baseline ran, or MAME read different input | — |

RAM is judged per compared frame, never on how many frames lined up: a moved
alignment compares a frame more or fewer, and elevator's 206,866 → 3,208
differing bytes read as worse for one frame fewer (#268). A change in the frame
count is a note on the verdict.

Pixels are read at the baseline's frame offset first. When every frame the
baseline had exact is still exact there, that reading stands, so a still
attract screen that also fits offset −1 can't flip the run's offset and read
as "no longer exact" (gauntlet, #240). Only when the baseline's offset no
longer holds does the run's own offset search count.

The tolerances were set against #255's final comparison. Under the old
any-move rules 32 scenarios read worse; under these, 6 do. Five of the six
are #255's own list of real regressions (bublbobl, friskyt, galaxian, gng,
mk), and the sixth is sf2ce's RAM at frame 2. Both sides are deterministic, so
a change that touches nothing measured reads `same` everywhere.

**Against another commit, with nothing checked out.** A baseline answers "is
this better than when it was recorded". Two flags answer "is this better than
that commit" directly, with no checkout, no stash and no second worktree:

```sh
npm run mamekit -- compare dkong marble --against main     # both runtimes run now, verdicts as above
npm run mamekit -- against marble --runtime main --ram     # one run on main's runtime
```

`tools/compare/overlay.ts` takes the commit's `src` with `git archive`, clones
`dist` into `.cache/compare/overlay/<commit>/` (an APFS clone, so it takes
seconds and no space), and builds the commit's runtime into the clone with
`mamekit build`'s compiler. The overlay is reused while the commit and dist's
build id are unchanged. It is made of copies, not links: Node resolves a
symlinked module to its real path, so a board loaded through a link would
import dist's runtime instead.

The overlay keeps this tree's generated boards and closure, so it measures the
*runtime* only. That is the right question for a scheduler or runtime change
(#255), and the run says so when the two commits' compiler trees (`src/mame`,
`src/gen`, `src/kg`, `src/games`) differ too. MAME's side is the same for both
runs, so its cache serves both. An `against --runtime` run is an experiment:
it is never saved as the target's report, so it never reaches the exhibit's
`oracle.json`. `compare --against` writes to
`.mamekit/compare/against-<commit>/`.

**The first divergence: `mamekit diverge`.** A comparison says a machine left
MAME. `diverge` says where, as one bus access, with no address ranges given:

```sh
npm run mamekit -- diverge marble                 # find the frame, tap it, print the access
npm run mamekit -- diverge marble --show          # only the ranges it would tap
npm run mamekit -- diverge nes smb1 --frames 120-125
```

- *Ranges* come from the generated board's address maps
  (`tools/compare/diverge-plan.ts`). On a board of several processors it taps
  every device more than one of them reaches (latches, sound chips on a shared
  bus, shared RAM devices), every share more than one maps, and every control
  register (a handler whose method names a bank, latch, reset, halt, IRQ, NMI,
  acknowledge, sound command or watchdog). On a board of one processor it taps
  every device handler and control register. RAM and ROM are never tapped, and
  a mirrored range is tapped across its mirrors. `--io <cpu>:<a>-<b>` names
  ranges instead.
- *Frames* come from one `against --ram` run: the first frame whose RAM
  differs. The frames up to it are tapped on both sides. If the first
  differing access lands in the window's first frame, the cause may be
  earlier, so the window is widened back, doubling, up to three times.
  `--frames a-b` skips the search, and `--until N` (default 1800) bounds it.
- *The result* is, per processor, the first access that differs in kind,
  address or value, or in time by more than two of its cycles. MAME stamps an
  access with the cycles before it and ours with the access itself, a constant
  one apart. It shows the accesses before it that both sides agree on, and
  which processor left MAME first. On Marble Madness, unprompted: the 6502
  reads `$1820` (`switch_6502_r`) as `97` in MAME and `87` in ours at frame 384.

Both sides log an access the way the CPU issued it. A 68000's word access is
one word, in ours (the tap wraps the bus's `read16be`/`write16be`/`read16le`/
`write16le` as well as its byte calls) and in MAME, where `oracle.lua` turns a
tap that covers one byte lane of a word back into that byte at its address.
MAME taps whole bus words, so a range is installed word-aligned and only
accesses that touch the bytes asked for are kept, the same rule ours applies.
Until #260, our side logged no word accesses at all, which hid half of Marble
Madness's traffic.

**Sound over time: `mamekit levels`.** The comparison's audio is one figure for
the whole run, so a sound that stops early reads as a fraction of a dB.
`levels` prints each sound chip's RMS per window of frames (default 300), our
run beside another commit's runtime (default: the newest baseline's commit,
through the overlay above; `--against <commit>`, or `--alone`), with the
whole mix and MAME's mix underneath:

```sh
npm run mamekit -- levels tmnt --input contract
npm run mamekit -- levels gauntlet --against main --window 600
```

```
levels in dBFS per 300 frames (5.1 s); * = more than 3 dB from ours
frames              1-    301-    601-    901-   1201-   1501-
samples         -80.0   -80.0   -26.5   -23.4   -25.4   -80.0
  ec3a74f3      -80.0   -80.0   -26.5   -23.4   -25.4   -80.0
ymsnd           -80.0   -80.0   -80.0   -80.0   -80.0   -29.3
  ec3a74f3      -80.0   -80.0   -80.0   -80.0   -80.0   -29.0
mix             -80.0   -80.0   -26.5   -23.4   -25.4   -29.3
  MAME          -80.0   -80.0   -26.5   -23.4   -25.4   -29.3
```

Each chip's figure is its stream as it reaches the speaker: `against
--levels N` sets `MAMEKIT_OBSERVE_STREAMS=1` and sums every `<tag>.stream`
sample per window (the harness's `onSoundWrite` hook) into `ours-levels.json`.
The mixes are windows of our capture and MAME's `-wavwrite`, DC removed per
window, with MAME's side cached. MAME can't say what each chip played, but its
mix says when ours departs from it. A window more than 3 dB from ours is
marked `*`. That is how #255 saw TMNT's 3 dB drop as the title-music sample
stopping early, not as a quieter mix.

**A sweep of the contracts: `mamekit sweep`.** `test:games` stops at the first
failure, and `test:games:matrix` says PASS or FAIL, so a golden that moved and
a board that went silent read the same. `sweep` runs the acceptance contracts
(the accepted ones; `--candidates` adds the rest), several at a time
(`--jobs`, default 4), and says what moved in each:

| Class | Means |
|---|---|
| `failed` | the contract didn't run to its end: an exception, a crash, a timeout |
| `video` | a checkpoint's picture changed |
| `state` | a checkpoint's machine state changed, its picture didn't |
| `audio` | the sound's write count changed, or its level moved past 0.05 dB |
| `stamps` | the same writes at the same level, landing at other times: what a scheduler change does |
| `regions` | a ROM region's hash changed |
| `mame` | every golden fingerprint is the golden's, but a frame that matched MAME no longer does (`src/games/mame/`, #311) |
| `work` | every fingerprint is the golden's, but a work count rose past the gate's tolerance (#314) |
| `unchanged` | every fingerprint is the golden's |

Each line carries the checkpoints that changed, the write-count swing and the
level swing in dB. Each contract runs in its own process through the harness
in recording mode (`tools/compare/sweep-child.ts`), so a golden mismatch is a
result, not an exception. It reports fps but never fails on a floor, because
the contracts share the machine (the harness's `throughput` option). A
contract that dies on a signal or a timeout runs once more. Progress goes to
`.mamekit/sweep/<started>/progress.txt`, one line per contract. The command
prints a ready-to-paste loop that watches it, and writes `results.json` at the
end. It exits 1 when any contract isn't `unchanged`.

```sh
npm run mamekit -- sweep                      # every accepted contract
npm run mamekit -- sweep dkong galaga --jobs 2
```

For an fps-honest run, use `test:games:matrix`, which runs one contract at a
time and asserts the floors.

**What CI checks without MAME or ROMs.** `npm run test:unit` type-checks the
tool with the rest of the tree (`tsconfig.json` includes all of `tools/`), so a
harness hook it uses cannot be renamed under it.
`tools/compare/*.spec.ts` cover:

- the input timeline against the harness's own frame rules;
- every kind of control a contract drives (pedal, paddle, analog stick, dial,
  trackball, toggle, light gun) driven through a real `KeyboardInput` and
  replayed into a model of MAME's two read rules, digital a frame update late
  and analog at once, so that MAME reads what ours read on every frame
  (`input-mirror.spec.ts`);
- MAME's command line: slot options before the title, the medium named,
  cold-boot directories, and the out-of-the-way flags;
- the pixel, RAM and I/O comparisons, and the PNG writer;
- survey grading and grouping;
- the baseline's units, plans and verdicts (`baseline.spec.ts`);
- the MAME cache's key, set fingerprint and captures (`mame-cache.spec.ts`);
- the ranges `diverge` picks from a board's maps, and its per-processor
  comparison by value and time (`diverge-plan.spec.ts`);
- a sweep's classification of a run against its golden (`sweep-plan.spec.ts`);
- the level windows, the WAV reader and the levels table (`levels-plan.spec.ts`).

With no Lua in CI, `mame-side.spec.ts` holds `oracle.lua` and the plan writer
to one vocabulary: every plan field read is written, every timeline event kind
is applied, and the pitfalls above stay fixed in the code.

### ALL-TARGET GENERATION

```sh
npm run test:generation
```

This is the highest-confidence compiler contract. It deletes `dist`, generates
every required target, builds one hardware closure and app,
runs the generated audit, and verifies that the generated catalog has no
blocked target.

Run it after changes to shared parsing, graph reachability, IR schemas,
hardware closure resolution, build topology, or app registration.

### FPS ON CI

CI runs at about half local speed, so a local fps figure says nothing about
CI's. Work that falls into the interpreter, wherever codegen declines it,
costs fps that a local run hides: removing the direct-screen shapes (#240)
dropped dkong, dkongjr, elevator and junglek below their CI fps thresholds
while local runs still showed 80+ fps. The work count catches that on any
host: the contract's interpreted total rises past its tolerance and the
failure names the methods that grew ([TESTING](TESTING.md), "The speed
gate"). What the count can't see is the same work getting dearer (a BigInt
where a double was). That shows only as CI's "please check fps" warnings, so
read them after a change to a hot path.

### BROWSER VERIFICATION

For UI/runtime changes, test the final generated distribution with Playwright
or a real browser. Required checks:

1. menu loads all three categories from `games.json`;
2. target route imports its canonical generated board;
3. JSON module imports receive `application/json` MIME;
4. local ROM file picker accepts and validates the correct set;
5. framebuffer is nonblank and correctly oriented;
6. status PC values progress and frame rate is stable;
7. coin, start and gameplay inputs are observed, from the keyboard, from a
   connected gamepad (`e2e/specs/gamepad.spec.ts` drives a synthetic one) and,
   for a machine with a dial or trackball, from mouse travel over the screen
   (`e2e/specs/pointer.spec.ts`);
8. generated audio worklet loads after a user gesture;
9. a save state made on the deck (or Shift+F7) loads back (F7), survives a
   reload, and is refused when it came from another machine
   (`e2e/specs/savestate.spec.ts`);
10. an accepted ROM set is kept in the browser and a reload boots without the
    drop screen; a high score written into the machine's hiscore.dat table
    survives that reload; Forget ROM brings the drop screen back
    (`e2e/specs/memory.spec.ts`);
11. two browsers join a room from the invite link, restart together, stay
   frame for frame identical, run at the board's own refresh, and take every
   coin and start button from both sides; the reply code connects from a
   paste anywhere on the page as well as from the box
   (`e2e/specs/netplay.spec.ts`);
12. page and console error logs remain empty;
13. desktop/mobile layout has no overlap.

Use screenshots and canvas-pixel checks for visual changes. A successful HTTP
response alone does not validate an emulator frame.

## 8. OUTPUT INSPECTION

Useful checks after generation:

```sh
find dist -maxdepth 5 -type f | sort
du -sh dist/app dist/runtime dist/games
rg -n "app/modules|/src/|JSON\.parse\(\"\{" dist
git diff --check
```

Expected properties:

- `dist/app` is small and contains no runtime/game copies;
- shared generated hardware appears once under `dist/runtime/generated`;
- each target appears once under its category;
- generated board source is small;
- large machine/hardware values are JSON;
- compiled output uses only relative imports within `dist`.

## 9. TYPESCRIPT AND SOURCE CONVENTIONS

Repository TypeScript uses strict mode and `erasableSyntaxOnly` because Node
runs CLI files through native type stripping.

- avoid enums, namespaces and constructor parameter properties;
- use `import type` for type-only imports;
- use `.ts` extensions in source imports where repository conventions require
  them;
- generated browser builds rewrite relative TypeScript imports to `.js`;
- use structured parsers/IR rather than source-string replacement;
- preserve source spans through each lowering stage;
- fail with diagnostics instead of adding permissive behavior.

Keep checked-in comments focused on non-obvious source assumptions or lowering
semantics.

## 10. DOCUMENTATION RULES

The current documentation set is intentionally minimal:

- root `README.md`;
- `docs/ARCHITECTURE.md`;
- `docs/ENGINEERING.md`;
- `docs/TESTING.md`;
- `docs/CONTRIBUTING.md`, which holds the candidate workflow for adding a machine;
- `docs/MAME.md`, which holds how MAME itself is used: the source checkout, the
  stock binary, the instrumented build and its patch, and the release bump.

Documentation filenames use `UPPERCASE_WITH_UNDERSCORES.md`, and every file
in the set, the root `README.md` and `CLAUDE.md` included, follows it.

Do not add another README or a narrow document that duplicates an existing
section. Extend one of the five documents under `docs/`. Generated per-machine
archival text is named `DOSSIER.md`.

## 11. DEPLOYMENT

Production is a static GitHub Pages site at `mamehistory.com`.

```sh
npm run deploy
```

The site carries no ROMs, and artwork is split. The 779 MB of archival scans
and bezel packs stays in the artwork bucket, published by `make sync-artwork`
in `.data/`, and the browser falls back to it (`src/runtime/artwork-source.ts`);
a copy inside `dist` was most of GitHub Pages' 1 GB budget spent on files that
never change. What the app displays ships with the site, because Pages serves
it far faster than the bucket: on every app build `shipWebArtwork`
(`src/gen/app-build.ts`) wipes `dist/artwork` and rewrites it with the
web-sized `.webp` covers, cartridge art, marquees, cabinets and console and
computer media, and each bezel's `.webp` with its `.json` geometry sidecar.

The deployment script:

1. runs clean `gen:all`;
2. checks `dist/artwork` without editing it: any file but a `.webp` or `.json`,
   or a bezel `.webp` without its sidecar, fails the deploy;
3. writes `.nojekyll` and the configured `CNAME`;
4. creates an ephemeral Git repository inside `dist`;
5. force-pushes one static snapshot to `gh-pages`;
6. waits up to five minutes for the Pages build to report `built`, requesting a
   fresh build once if it is stuck, and fails if it errors or never finishes;
7. probes the live `games.json` and warns if its game count differs from the
   one in `dist`;
8. removes the ephemeral repository on exit.

ROMs are never deployed. Deployment requires the local MAME checkout and any
opt-in local artwork/history assets, so it is manual by design.

All runtime paths must remain relative, with one exception: the shipped
artwork is loaded root-relative (`/artwork/...`, `webArtworkUrl` in
`src/runtime/artwork-source.ts`), because `dist`'s root is the site root on
Pages and under `--serve` alike. Routes are real
directories, because a static host rewrites nothing: `app/<section>/index.html`
with `<base href="../">` for a menu section, and
`app/<section>/<target>/index.html` with `<base href="../../">` for a machine
(`machineRoute` in the build, `sectionUrl` and `machineUrl` in the runtime).
`app/g/<target>/`, a machine's address before the sections, forwards to it. Production audio
requires HTTPS because AudioWorklet requires a secure context.

`dist/index.html` is the front door, written by `src/gen/home.ts` after the
artwork ships: machine counts, the year span and the flyer strip are read from
the generated tree, and its controller legend comes from the generator's key
table and the runtime's standard gamepad mapping, so the page cannot drift
from what the app binds. Its pictures of phones (`src/gen/home-phone.ts`) are
the touch panel itself, planned from the same bindings and dressed in the same
stylesheet. It links only relatively (`app/`, `app/browse/`,
`artwork/covers/`).

## 12. CHANGE COMPLETION CHECKLIST

Before considering compiler/runtime work complete:

1. clean generation succeeds;
2. unit and focused compiler tests pass;
3. generated audit passes;
4. relevant real-ROM acceptance passes;
5. browser frame/input/audio verification passes when behavior is user-facing;
6. generated output contains no duplicate or stale tree;
7. runtime reports expose no hidden new gap;
8. documentation still describes the actual output and ownership boundary;
9. `git diff --check` is clean;
10. unrelated user changes remain untouched.
