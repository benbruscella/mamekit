# Changelog

What changed in MAMEKIT, one entry per pull request merged to `main`, newest
first. Each entry says what changed **for players** (machines, sound, controls,
the site) and what happened **under the hood** (the compiler, IR, runtime and
tooling work behind it).

Each heading gives the time the PR merged to `main` (Sydney time, AEST/AEDT),
the merge commit and the pull request.

## Maintaining this file

When a pull request merges to `main`, add its entry at the top of the list,
under **Unreleased** until then:

```
## YYYY-MM-DD HH:MM AEST · `shorthash` · [#N](https://github.com/benbruscella/mamekit/pull/N)
### Short title

**For players:** what someone playing would notice, or "Nothing visible".

**Under the hood:** the technique or the root cause, for developers.
```

The heading values come from
`TZ=Australia/Sydney git log main --first-parent -1 --date=format-local:'%Y-%m-%d %H:%M %Z' --format='%ad · %h'`.
Name machines by their titles, keep entries to facts in the PR and its diff,
and credit nobody by name: attribution comes from MAME's driver headers and
MAMEDEV's release notes (see the README).

## Unreleased

### Touch controls: more room between the stick and the buttons

**For players:** On a phone held upright, the stick or cross now sits lower and further left, and the buttons higher and further right, so a thumb pushing right no longer runs into the one on the buttons. Turned sideways, nothing changes.

**Under the hood:** `layoutTouch()` gives each side a shift off the middle of its zone, and `shifted()` limits it to the room the zone has. The touch zones are unchanged. The home page's phones use the same shifts.

### On the home page: play it on your phone

**For players:** The home page shows what playing on a phone looks like: one held upright with an arcade game, one turned sideways with a console, and the different panels that trackball, twin-stick, six-button and button-only games get. On an iPhone or iPad, a game's sound now counts as media playback, so the silent switch should no longer mute it.

**Under the hood:** `home-phone.ts` draws the phones from the machines' generated bindings with the game page's own planner, sizes and stylesheet, so the pictures cannot drift from the controls. The machines are chosen by the shape of their panel, not by name. `AudioOutput.start()` sets `navigator.audioSession.type` to `playback` where the browser has it; the default, `auto`, treats Web Audio as background sound.

### Phone play: a cross for control pads, a Turn button, a machine drawer and clearer searches

**For players:** On a phone, the on-screen stick's base now stays where it is and its knob stops at the ring. Consoles that came with a control pad (NES, Super NES, Game Boy, Master System) get a cross instead of a stick. A Turn button in the menu draws the game sideways on a phone whose rotation is locked. The picture is larger beside the controls, and Exit game is the first button in the menu. On narrow windows the list of machines is a drawer behind a menu button instead of a strip that scrolled sideways. Tapping a search box no longer leaves the page zoomed, and searching a console's or computer's library puts the results directly under the search box.

**Under the hood:** `touch-panel.ts` picks the cross from the generated bindings (a console whose lever is on a `JOYPAD` port, or that has MAME's start or select input), so no machine is named. `page-turn.ts` rotates the page in CSS and maps pointer positions back for the touch controls, the light gun and the glass cabinet. iOS zooms to any text box under 16px and stays zoomed, so boxes are 16px on touch devices and the game page fixes its scale. `e2e/specs/touch.spec.ts` now also covers the cross, Turn, the drawer and searching.

### Touch controls: play on a phone

**For players:** On a phone or tablet a game now fills the screen, with a control panel to play it by thumb: under the picture when the phone is upright, either side of it when it is turned. The stick comes to wherever the thumb lands and follows it. Each machine gets its own panel: a stick alone, a stick and up to six buttons, two sticks, a trackball or spinner to drag, or buttons alone. Save, load, the other cabinet controls and a way back to the menu slide up from a menu button, which pauses the game outside a two-player room. A connected gamepad puts the panel away, and a Touch button in the control deck turns it on or off. Tested in an emulated phone, not yet on a real one.

**Under the hood:** `touch-panel.ts` plans the panel from the generated bindings (MAME input types, `PORT_nWAY`, `PORT_NAME`) and lays it out; `touch-controls.ts` draws it and posts through `KeyboardInput.press()` and `PointerInput.move()` like the other input sources, so no machine is named. Page sizes come from `documentElement.clientWidth`, since a phone widens `innerWidth` to whatever overflows. Audio now resumes on any later gesture, not only the first. `e2e/specs/touch.spec.ts` plays seven machines with Chromium touch events in both orientations.

### Living hardware museum & cabinet feel: Glass Cabinet X-Ray, Sound Mixer & Netlist Workbench, Time Machine, Rollback Netplay, DIP Switches, and Phosphor Glow

**For players:** Every machine on the site gains six interactive cabinet and museum features in its control deck:
- **Glass Cabinet (`X-Ray`)**: open the live board while a game runs to inspect CPU cycle activity, PC/SP registers, device provenance (linked straight to MAME C++ lines), address maps, a 9×9 **Pixel X-Ray** loupe over the screen, and a **RAM Lab** (snapshot/diff memory hunter, live byte poker, and freeze toggles).
- **Sound Mixer & Netlist Workbench (`Mixer`)**: solo, mute, and adjust gain on every individual sound chip and feeder with live oscilloscopes and VU meters. On netlist machines (such as Mario Bros., Altered Beast, Kung-Fu Master, 1942, Popeye, Frogger, Scramble, and Super Cobra), inspect live circuit node voltages and tune resistors and capacitors in real time before resetting back to MAME's schematic values.
- **Time Machine (`Time`)**: rewind and scrub backward through gameplay, pause and step frame-by-frame (`−1f` / `+1f`), adjust speed (`0.25×`–`2×`), and share compact ROM-free replay links (`#replay=...`) or `.mamekit-replay.json` files where anyone can watch a run deterministically and click **Take over controls** at any frame.
- **GGPO-style Rollback Netplay**: two-player rooms predict speculative frames ahead of the peer (with lower input delay) and silently roll back and re-simulate via the generic state engine when a late peer input differs, keeping controls crisp without false desyncs.
- **Physical DIP Switch Bank & Service Mode (`DIPs`)**: flip tactile red-and-white 8-bit DIP rockers or MAME's named settings, toggle Cabinet Service / Test Mode, persist custom switches per game, and reset the board to apply power-on settings.
- **Phosphor Glow (`Glow`)**: authentic XY vector phosphor decay trails and dual-stage additive bloom on vector displays (such as Asteroids and Battlezone), plus subtle phosphor halation and curved-glass vignette on raster CRTs.

**Under the hood:**
- All six features are hardware-neutral MAMEKIT host features (`ARCHITECTURE.md` §8) built on the generic execution model with zero per-machine code and zero changes to `SAVED_BOARD_FIELDS`, `HOST_MODELS`, or deterministic emulation when untouched.
- Added `src/runtime/screen-glow.ts`, `src/runtime/mixer-panel.ts`, `src/runtime/dip-panel.ts`, `src/runtime/time-machine.ts`, and `src/runtime/glass-cabinet.ts` with adjacent unit specs.
- Extended `SoundRuntimeHooks` (`src/hardware/sound-runtime.ts`), `createStreamMixer` (`src/hardware/speaker/runtime.ts`), and `GeneratedNetlistSolver` (`src/hardware/speaker/netlist-solver.ts`) with zero-overhead-when-idle per-chip mixing/metering and passive component tuning.
- Extended `Session` (`src/runtime/session.ts`) and `createNetplay` (`src/runtime/netplay.ts`) with edge-prediction rollback, confirmed-frame state checks, and lower rollback RTT delay curves.
- `lowerInputs` (`src/gen/lower-inputs.ts`) now preserves `PORT_DIPSETTING` labels on regular DIP switches as well as `PORT_CONFNAME` configuration switches.

### A deploy can no longer leave a visitor running two builds at once

**For players:** Visiting right after the site is updated no longer breaks a game with a JavaScript error. A page that was opened before an update reloads itself once when a game is next started.

**Under the hood:** `src/gen/app-build.ts` versioned only `./main.js`, so under GitHub Pages' 10-minute cache a browser could pair a module it held from before a deploy with one fetched after it (`this.frameRunner.baseDiffAttos is not a function`). No check could see this, because every one starts from an empty cache. Each app page now embeds an import map giving every shipped module and imported JSON file a URL with its own content hash (`src/gen/app-importmap.ts`), so an unchanged file such as a large CPU core stays cached; the audio worklet's URL is resolved through the same map. Each page also names its build, and `src/runtime/build-check.ts` compares that with `app/build.json`, read uncached, before a machine's modules are imported: a page behind the site reloads once. The machine config, games list and software catalogue fetches revalidate. `audit:generated` and `scripts/deploy-pages.sh` fail when a page's map is not the one the shipped files hash to, or when any shipped module imports a file the map does not version, and `e2e/specs/deploy-cache.spec.ts` checks in a browser that every loaded module carries its hash and that a stale page reloads once.

## 2026-12-13 13:39 AEDT · `e57b9d95` · [#350](https://github.com/benbruscella/mamekit/pull/350)
### Exact Mario Bros. netlist and OKIM6295 audio, solve comparison, and CLI/compare fixes

**For players:** Mario Bros. netlist audio now matches MAME sample for sample across its contract run, and attenuated OKIM6295 voices (such as in NBA Jam, Street Fighter II, and Final Fight) now match MAME's exact integer sample levels.

**Under the hood:**
- The netlist solver now follows MAME's operation order and integer-tick queue: 2×2 groups use Cramer's rule, rows sum non-rail then rail terminals in element order, capacitors compute `C * (1 / h) + gmin`, the event queue tracks exact integer ticks instead of drifting floating-point seconds, frontier updates respect MAME's LIFO tick ordering, and cut blocks reset their output buffer immediately at block end. Mario Bros. now matches all 1,492,252 netlist samples against MAME (#348).
- `add_int`, `put_int` and `put_int_clamp` truncate their arguments to 32-bit integers as MAME's `sound_stream` does, matching all OKIM6295 samples on Mortal Kombat, NBA Jam, Street Fighter II, Street Fighter II': Champion Edition, and Final Fight (#349).
- `levels --chips` now records below-rate and multi-stream chips (writing leading silence and indexing multi-stream chips `<tag>~<n>`) so chips like the OKIM6295 can be compared sample by sample against MAME (#344).
- `levels --solves` parses both solve logs, matches each group to MAME's solver through terminal names, and reports the first solve whose time, step or voltages differ (#347).
- `levels` and `diverge` resolve absolute `--dist` paths instead of joining them onto the project root (#345), `bin/mamekit.js` honours `MAMEKIT_OUT_ROOT` when `--out` is absent (#346), and single-target netlist-only builds (Mario Bros.) emit the stream worklet artifact.

## 2026-12-12 15:08 AEDT · `6dd587f8` · [#343](https://github.com/benbruscella/mamekit/pull/343)
### Mortal Kombat and NBA Jam play banked OKI speech

**For players:** Mortal Kombat and NBA Jam now play the right digitized announcer voices and sound effects (such as "Kano wins" and other banked OKI samples) instead of reading the wrong ROM bank.

**Under the hood:** `deviceRomMap` in `src/gen/emit-machine.ts` looked up a sound chip's ROM region by its bare leaf tag (`oki`) instead of the resolved composite subdevice tag (`adpcm:oki`), dropping the Williams ADPCM board's banked/fixed OKI address map. Passing the resolved device tag restores the source-derived `romMap` windows for subdevice sound chips; the audio goldens for Mortal Kombat and NBA Jam are updated accordingly while all video and state hashes stay unchanged.

## 2026-12-11 20:08 AEDT · `556ad075` · [#342](https://github.com/benbruscella/mamekit/pull/342)
### Mortal Kombat runs at full speed (over 2× faster)

**For players:** Mortal Kombat now runs above its native 54.7 Hz speed: on the same machine, its acceptance run rose from about 28–30 to 55–68 emulated frames per second, with every picture, sound and state hash unchanged. Other games on 16-bit buses, MC6809E or TMS34010 CPUs, banked ROMs, or ymfm sound chips share the same generic speedups.

**Under the hood:** All the fixes are generic, and none changes a result:
- The emitter knows that elements of a `std::array` or C array of pointers are pointers, as it already did for `std::vector`, so ymfm's `m_op[opnum] != nullptr` tests the pointer instead of turning each operator into a string several times per sample.
- A device's `self` object is rebuilt in one operation once complete, so V8 keeps large plain-C++ objects (ymfm's operators and register files) in fast property storage instead of hash tables.
- Plain C++ objects publish their compiled methods and context (`$d`, `$c`, non-enumerable). Emitted code calls leaf allocations directly through module-level bindings, and inlines cross-class one-line pure getters straight onto the target's `$members`.
- One-line pure methods substitute safe integer literals and plain identifiers directly so nested bit-extraction helpers fold to single expressions instead of temporary-variable chains.
- Static constant tables written with east-const or empty bounds hoist out of hot methods, indexed method-dispatch tables hoist into function arrays, non-escaping `&obj.field` pointer locals alias their holder directly, pure trampoline cases inside `while (1) { switch (...) }` state loops fold onto their target cases when the state variable is an unobservable local, `memory_access` and non-array `std::unique_ptr` members call through directly without pointer dereferencing, anonymous union fields carry their declared integer types, and `__builtin_clz` emits `Math.clz32`.
- Union members share cached getter and setter functions per lane and index across instances so V8 keeps register accessors monomorphic and inlines them; flat scalar structs allocate from cached prototypes.
- A 16-bit bus gives ROM ranges word handlers, skips tap bookkeeping when no taps are installed, and keeps two direct read pages and two direct write pages across low and high memory so interleaved ROM fetches and RAM accesses do not evict each other. Sparse internal device spaces reject addresses outside their mapped span straight to the board's wide bus, and zero-shift bus address translation avoids per-access helper calls.
- Memory banks cache their active slice (re-checking the selected entry so save-state restores stay coherent), device calls from the board reuse `preparedCall`, byte-array copies use `Uint8Array.set`, the scheduler avoids per-round `Attotime.exact` BigInt allocations, and the speaker runtime reuses scratch `Float64Array` buffers across stream updates.

### Altered Beast, generated from MAME's `segas16b.cpp` ([#334](https://github.com/benbruscella/mamekit/issues/334))

**For players:** Altered Beast (`altbeast`, Sega 1988) is a new arcade game, with its flyer, cabinet and marquee. With coin, start, movement, punch, kick and jump input, it matches MAME pixel for pixel at every compared frame, and its RAM is identical on all 2,400 frames. Its YM2151 music, UPD7759 speech and the mixer netlist give the same samples as MAME's. It is an accepted contract, and CI checks it against MAME's own hashes. Kung-Fu Master's and 1942's netlist sound now gives MAME's exact samples, and Popeye's and Frogger's stay exact. Shinobi's DAC no longer holds a stuck DC level. The SN76489 games (Bank Panic, Lady Bug, Mr. Do!, Wonder Boy, Track & Field and others) moved to MAME's integer volume table.

**Under the hood:** The fixes are generic:
- System 16B's i8751 and 315-5195 mapper come from MAME's source. On the 68000, asserting RESET only suspends the CPU; releasing it resets the device and restarts `total_cycles()` (`vpa_sync` counts from it).
- MAME's netlist sound device runs a block whole, at its 50 Hz update or a driver write's cut, and the speaker now does the same:
  - Inputs are handed over through the block's update sample, inclusive, and the mix waits for the block.
  - Feeder ticks due together run in the netlist queue's LIFO order.
  - Machine time converts to netlist ticks with a relative tolerance, so exact ticks are no longer cut one short after about a second.
  - Nothing renders before the first block ends, and a write just past a block boundary cuts the block it falls in.
  - A block's first input sample is kept, even when the previous block's trailing tick ran past its own samples.
- A machine-config init's statements are read with comments stripped, so `m_romboard` after a comment is no longer dropped.
- An `int32_t` member array with an initialiser is stored typed, so MAME's double-to-int truncation applies (the SN76489 `m_vol_table`).
- A processor's methods are looked up in a set, not a fresh copy of their list. The 315-5195 mapper asks for its CPU's `pc()` at every open-bus read, and a RAM dump of Altered Beast ran seven times faster.
- Carnival's state hash moved, and it stays pixel- and RAM-exact against MAME. Scramble's and Super Cobra's netlists differ from MAME at 9 s, as they did before. Mario's netlist differs only from solver round-off, as it did before.

### Paperboy, generated from MAME's `atarisy2.cpp` ([#335](https://github.com/benbruscella/mamekit/issues/335))

**For players:** Paperboy (`paperboy`, Atari Games 1984) is a new arcade game, with its flyer, cabinet and marquee. With coin, throw, steering and pedalling input, it matches MAME pixel for pixel at every compared frame, and its RAM is identical on all 2,400 frames. Its YM2151 music is the same samples as MAME's, and the attract-mode mix is within 0.1 dB. It is an accepted contract, and CI checks it against MAME's own hashes: eight pictures, and RAM through 2,400 frames. Missile Command and Metal Slug stay exact against MAME through the scheduler changes this needed. Double Dragon's and Street Fighter II' Champion Edition's YM2151 now give MAME's exact samples, and Gauntlet's, Mortal Kombat's and R-Type's sound moved with the same YM2151 fix.

**Under the hood:** Atari System 2 runs a DEC T11 on an octal, little-endian 16-bit map, with a slapstic banking its ROM. The fixes are generic:
- The compiler gains the T11 and ADC0809 as generated devices, octal literals, and `signed` / `signed char` widths. A driver init's member assignments and device calls now run as a handler (`init_paperboy`'s pedal count and TMS5220 `/RS`; Marble Madness's trackball type and Spy Hunter's scroll offset run too). The init's `memcpy` mirrors of ROM regions stay with region assembly. The video compiler reads constants from nested headers (atarimo.h's `DATA_MASK`).
- In the runtime, finder arrays (`required_memory_bank_array`) are concrete members. Tilemap words are in host order on a little-endian bus too. Inside a device-compiled core's slice, the beam counts the core's elapsed cycles. Nested integer arrays keep typed rows (ymfm's signed LFO table).
- On a board whose rounds end at timers, the driver's own emu_timers end them too. Their expiries are held to the attosecond and put on the screen's raster grid, and ties fire in the order they were armed, as MAME's timer list does. `vpos()` wraps into the raster: in VBLANK, Metal Slug's sprite chip had read line -23 and drawn the frame from an empty sprite list. Mortal Kombat's and NBA Jam's first frame now runs MAME's number of rounds (about 2,970), and their work counts rose with it.
- `promote-game` accepts a candidate whose gaps are bounded by its own declared runtime coverage.

### Moon Cresta, generated from MAME's `galaxian.cpp` ([#338](https://github.com/benbruscella/mamekit/issues/338))

**For players:** Moon Cresta (`mooncrst`, Nichibutsu 1980) is a new arcade game, with its flyer, cabinet, marquee and MAME bezel. With coin, start, fire and left/right input it matches MAME pixel for pixel at every compared frame, its RAM is identical on all 1,200 frames, every input read agrees, and its sound is level with MAME's overall and in every band. It is an accepted contract, and CI checks it against MAME's own hashes: four pictures and RAM through 1,200 frames.

**Under the hood:** MAME's `mooncrst()` is `galaxian_base()` with its own `mooncrst_map` and Moon Cresta's sound board. `init_mooncrst()` adds the graphics-bank extensions and decrypts the program. The first run executed encrypted code and played Galaxian's sound mix; four generic fixes put both right:
- The driver-init program compiler finds a ROM write in a helper the init hands a region to, through a pointer parameter (`decode_mooncrst(int length, uint8_t *dest)`). It leaves out call statements into class methods that write no ROM (`common_init`, which the video compiler lowers).
- A device's own machine config now carries its setters onto the devices its base config built, as it already carried route edits and replacements. `mooncrst_sound_device` calls Galaxian's config, then `m_discrete->set_intf(mooncrst_discrete)`. Routes and replacements stay with their own handling, so Q*bert and Venture generate the same boards as before.
- A table field written `&(name)`, as discrete.h's `DISCRETE_IMPORT` spells it, lowers as a reference to that table. Moon Cresta's network imports Galaxian's, then deletes and replaces its final mixer.
- `MOONCRST_SOUND` compiles whole as a device, beside `GALAXIAN_SOUND`.

### The site deploys again: compact generated IR, and only what pages load ships

**For players:** The site can be published again. GitHub had refused the last deploy because one generated file was over its 100 MB limit. Pages also load less device data. Everything a visitor can reach is still there: every machine, its dossier, the knowledge-graph viewer and the browse pages.

**Under the hood:** Every capability package's `*.device.ir.json` and the per-type `*.ir.json` from `src/mame/hardware.ts` were written with two-space indentation. The generic device package already wrote compact JSON. The cartridge slots nest every card's devices several levels deep, so the indentation alone made `c64_expansion_slot.device.ir.json` 144 MB (26 MB compact) and `sns_cart_slot.device.ir.json` 56 MB. Shipped JSON drops from about 657 MB to 288 MB, which also brings `dist` back under GitHub Pages' 1 GB site limit. `npm run deploy` now names any file over 100 MB before pushing, rather than after uploading the whole pack. Read a file with `jq .` to see it indented.

The deploy also leaves out what only the compiler, the audits or the dev server read. That covers every `.ts` twin (the 390 NES board twins had slipped past the old pattern), the per-type `*.ir.json` entries, `generated/dsl/`, and each game's knowledge-graph exports (`graph.full.json`, `graph.json`, `graph.cypher`). It also covers the unlinked `viewer.full.html`, the duplicate `DOSSIER.md`, and `dossier.json`, `meta.json`, `provenance.json`, `runtime-report.*`, `build-manifest.json` and `.driver-cache.json`. The published tree, before artwork, goes from 878 MB to 373 MB, and every relative import and link in what ships resolves. Local `dist` is untouched.

### Super Cobra, generated from MAME's `galaxian.cpp` ([#333](https://github.com/benbruscella/mamekit/issues/333))

**For players:** Super Cobra (`scobra`, Konami 1981) is a new arcade game, with its flyer, cabinet, marquee and MAME bezel. With coin, start, fire, bomb and flying input it matches MAME pixel for pixel at every compared frame, its RAM is identical on all 1,200 frames, every input read agrees, and its sound is within 0.1 dB of MAME's in every band. It is an accepted contract, and CI checks it against MAME's own hashes: four pictures and RAM through 1,200 frames.

**Under the hood:** No compiler change was needed. MAME's `scobra()` is `scramble_base()` with its own `scobra_map` and `init_scobra()` with Scramble's video extensions, and all of it compiles from source: 44/44 methods and 11/11 address-map handlers. `tools/download-artwork.ts` fetches flyers, cabinets and marquees from the Arcade Database's per-machine media paths (`media/mame/machines/<game>/<kind>`). Its old `media/mame.current/` tree now answers 403 to every request.

### Sega Master System and Mark III, generated from MAME's `sms.cpp` ([#172](https://github.com/benbruscella/mamekit/issues/172))

**For players:** The Sega Master System II (`sms`) and the Sega Mark III (`sg1000m3`) are new consoles, and both run at full speed. Alex Kidd in Miracle World boots on the Master System II and plays from the title screen into the first level, matching MAME in picture, RAM, input reads and sound over 30 seconds. The Mark III has no BIOS, so it runs the Korean and unlicensed cartridges the Master System II's BIOS turns away. One title on each of its ten cartridge boards matches MAME pixel for pixel, among them Nemesis, Janggun-ui Adeul and Cosmic Spacehead. Both are accepted contracts, and CI checks them against MAME's own hashes: six pictures and RAM through 1,800 frames on Alex Kidd, five pictures and RAM through 1,500 on Nemesis. The Light Phaser and paddle follow in #331, and the shelf in #330.

**Under the hood:** The 315-5124 and 315-5246 VDPs, with their SEGAPSG child, compile whole as generic devices. A new `src/hardware/sms` package mounts the Master System's and the Mark III's cartridge slots with every board their tables declare, reading each table, list and controller default from source, and the joypad on `SMS_CONTROL_PORT`. General compiler fixes made this possible:
- A machine-config helper handed a device is expanded at its call, and `device_add_mconfig` follows an explicit base call.
- File-scope tables bind through the base-constructor chain (the VDP's line timing).
- A device child's `DERIVED_CLOCK` divides its owner's clock. The PSG had played three times too high.
- A `set_refresh_hz` after `set_raw` sets the frame period.
- Slot defaults named by bus constants resolve. `lib/util` classes built as locals join the device, and `std::` is never stripped as a device namespace.
- `device_remove` keeps a device the config re-adds under the removed tag.
- A machine config's constant member assignments (`m_is_mark_iii = true`) are the members' starting values.
- An explicit base call to a class that only inherits the method (`sms1_state::machine_reset()`) reaches the class that defines it.
- `memregion()` of an absent region is `nullptr`.
- An `optional_device` the configuration builds nothing for is `nullptr`, and the board codegen knows it. The Master System II's `read_bus`, which every opcode fetch goes through, tests its absent card and expansion slots, so it had run interpreted. `sms` went from 29 to 115 fps in Node. Nine other machines name such a finder (asteroid, kungfum, marble, qbert, rtype, shinobi, upndown, wboy, nes), and all their contracts pass unchanged.
- A slot naming several interfaces matches each.
- A console's cartridges are found on its list's shelf.

### The browser's contract replay boots at the contract's clock ([#319](https://github.com/benbruscella/mamekit/issues/319))

**For players:** Nothing visible. A machine with a clock chip still reads your computer's date and time, as MAME does.

**Under the hood:** The app's `?qa=1` replay set a board's clock chip from the host's time, while the Node harness and MAME's reference boot every contract at `CONTRACT_BASE_TIME`. Metal Slug's BIOS keeps the date in RAM, so its checkpoints' state sometimes changed with the second the browser run started. The replay now boots at the contract's `-rtc`, which stays out of the machine's identity for saves and rooms. The arcade contract test holds the page's clock at a moment that moved three of Metal Slug's checkpoints, so any read of the host's time fails every run. Pole Position's occasional sound-hash change didn't recur in 131 runs under load; one of those runs died on a V8 internal check in Maglev's background compiler, the fault on this Mac recorded in #190.

### CI fetches the contracts' ROMs once per run, behind a cache ([#321](https://github.com/benbruscella/mamekit/issues/321))

**For players:** Nothing visible.

**Under the hood:** Sixteen contract shards each asked the ROM mirror for the same closure at the same moment, and some drew HTTP 503 before any contract ran. Now only the generate job fetches. It restores the newest acceptance ROM cache from the repository's Actions cache, fetches only the accepted and candidate sets that cache lacks, removes anything outside the closure, and saves the result under a key hashed from the closure's file list (`fetch-acceptance-roms.ts --closure`). The shards and the candidates job restore that exact key, and a miss fails the job. They then run the fetch with `MAMEKIT_ACCEPTANCE_OFFLINE=1`, so a missing set is an error instead of a request to the mirror. A throttled (429/503) or failed request is retried seven times with growing waits up to 60 s, honouring `Retry-After`. Sample sets go through the same retry; before this they had none.

### A machine's sample set is kept from any drop, and the browser checks agree with the goldens ([#317](https://github.com/benbruscella/mamekit/issues/317))

**For players:** Dropping a game's ROMs and its sample set together now keeps the samples whichever order the browser hands the files over in. When the ROM zip came first, the sample set was silently ignored, and Congo Bongo, Panic!, Zaxxon and Carnival played without their sampled sounds.

**Under the hood:** The zip that completed a ROM set booted the machine and ended the drop, so a sample set after it was never opened; sample sets in a drop are now kept first. The acceptance harness counted the chip streams it watches for an audio requirement (`<tag>.stream`) in a golden's write counts and hash, which counted every sample twice on nine boards. They now feed only the requirement, and those goldens are re-recorded (sound writes only). The browser's live pass plays the contract's own schedule by the board's frame count until it hears sound, instead of guessing one coin and a start (Battlezone takes two coins, and Final Fight is silent until after its second start). The browser compares the nonzero-sample count within 0.01%, because Chromium's V8 and Node's differ in the last bit where a near-silent mix lands on zero. The e2e picker gets each machine's sample sets, and asks for a parent ROM set only when the game's own zip lacks its ROMs. The netplay spec's WebRTC connection on macOS needs Chromium's mDNS host names turned off. About fifty e2e snapshots taken before the recent golden moves are refreshed.

### Final Fight, Wardner, Tutankham, Qix, Mortal Kombat, Missile Command and others match MAME, found by a fuller comparison ([#309](https://github.com/benbruscella/mamekit/issues/309))

**For players:** Wardner has its sprites: the player, the enemies and the name-entry cursor were not drawn at all. Its text layer reaches the foot of the screen. Final Fight no longer shows stray "END" tiles around its intro text. In Street Fighter II and Champion Edition the floors and ceilings scroll line by line, as in MAME, instead of in steps of 16 lines. Tutankham has its star field, which blinks, and its maze scrolls on screen where it stood still before. Tutankham and Juno First are drawn at the monitor's full horizontal resolution. Scramble's stars blink. Mortal Kombat's fights have their sky, their health bars and a clean arena: the game's protection check failed in the first fight and left the screen uncleared. NBA Jam's courts are cleared the same way. Qix draws each line as the beam reaches it, so a line written mid-frame no longer shows a frame early. Missile Command runs in step with MAME from power-on; its interrupts came a scanline early and its random numbers differed. Pengo, Mat Mania and every other board with an impulse coin take one coin per press however long the key is held. Defender, Robotron, Sinistar, Metal Slug and Jet Pac on the Spectrum now play out exactly as in MAME for the tested minute. The Spectrum 128 slows the processor for the screen on the right scanlines. Tape loading on the Commodore 64, the 64C and both Spectrums now runs exactly as in MAME from the first pulse to the loaded game, the C64's loading sound included. Manic Miner finds the Kempston joystick interface MAME plugs into the Spectrum by default. FLASH swaps on MAME's frame. The Simpsons' clouds move with its title instead of a frame behind it. Pole Position's steering turns the car by every step of the wheel: three steps in four were lost. Galaxian, Scramble, Frogger, Jump Bug and Zig Zag are drawn at the monitor's full horizontal resolution, so their stars are the thin points MAME draws and no longer fill a whole pixel. Sound that reaches the speaker through a filter or a sound network starts its notes when MAME's does: 1942, Time Pilot, Tutankham, Burger Time and Traverse USA. Jungle King's and Elevator Action's sampled sounds follow their volume control as MAME's do. A Spectrum tape's loading noise is MAME's. After a reset, sound is no longer late by however long the machine had been running; Qix's was 2.7 seconds behind. Elevator Action now plays exactly as in MAME, with and without input: its security MCU took an interrupt an instruction early, and its game drifted from MAME's from about five seconds in. Every sound network (1942, Frogger, Scramble, Popeye, Mario Bros. and Kung-Fu Master) now plays the same samples as MAME's, power-on included. Kung-Fu Master's sound-inhibit line, which the game sets from its screen-flip register, now reaches the sound board. Super Mario Kart, and the Commodore 64 and 64C loading from tape and from disk, run in step with MAME for their whole tests.

**Under the hood:** Four gaps in the shared tilemap and gfx lowering. A tile callback's `tileinfo.pen_data` was assigned and ignored; CPS-1 points an out-of-range code at a blank tile that way, and the tile cache now draws from it. A scroll row shorter than a tile took one scrollx per tile row; each band of lines is now drawn with its own, as `tilemap_t::draw_common` does. A tilemap with a scroll delta and no scroll value did not wrap. A `device_gfx_interface` device that names its table in `device_start` (`decode_gfx(gfxinfo)`, Toaplan's sprite generator) had no gfx set, and its draw was skipped silently; the table selection reads `device_start` too. `GFX_PMASK_*` are bound. Goldens of the four boards are re-recorded: each is now exact against MAME at every compared frame, with no input and played.

Tutankham's `screen_update` never ran: the compiler recognised a packed framebuffer in it and drew video RAM itself, without the star field, the scroll register or partial updates. That recogniser is gone, and Tutankham and Juno First run MAME's update at the screen's 768 pixels. What it needed is general: a RAM palette coloured by the driver's own converter (`set_format(1, tutankhm_state::raw_to_rgb_func, 16)`); `found()` on a share finder, true where the share is mapped and false for an `optional_shared_ptr` the machine gives none (Juno First's scroll); and periodic TIMER devices (`configure_periodic`, with rescap.h's `PERIOD_OF_555_ASTABLE`), armed at their start delay and then every period, which is the 555 that blinks the stars, Scramble's too, and the ColecoVision's paddle timer. Emitted handlers divide a declared integer by a literal in place, store through a pointer local into its memory, dereference a share directly, and reach `pen_color` and `found()` through the board's links; Tutankham's per-pixel update went from 48 to 127 emulated frames a second with them.

Ten rules of MAME's scheduler and screen that only a byte-for-byte run shows:
- A timer due inside a processor's cycle fires before that cycle (`timeslice` runs a cycle only once the target has reached its end). Under a perfect quantum the timers are now given each cycle before the processor runs it, and the executing devices after. A turbo tape loader polls the CIA every seven cycles and read a datassette edge one poll late.
- That delivery fires only the timers strictly inside the cycle, with no "due within rounding": a 44.1 kHz tick 7 ps after a cycle's start was taken as due at it.
- Device time handed to hosted processors ahead of a timer never exceeds the lump being delivered. The C64's CIAs gained 67 ps on the 6510 every third of a second.
- Between frames `machine().time()` is the scheduler's base, not where the processor stopped past it. A Spectrum tape started from the host began a T-state late.
- VBLANK delegates (`register_vblank_callback`) run with the line's events, before an `UPDATE_AFTER_VBLANK` screen is drawn: the K052109 latches its scroll there.
- The first VBLANK end after power-on ends nothing (`vblank_end` is armed from `vblank_begin`), so `frame_number()` is one behind the frames run. It ends no round either, and the screen's VBLANK-end callbacks do not run there.
- A round ends only at a timer. Inside a `perfect_quantum` window the lines are paid one at a time, but a round runs its whole quantum across a line's end, up to the next line a timer stands on, and so does the round the window closes in. The lines a call pays are measured from where the first of them starts, even when such a round has left the base past it.
- `perfect_quantum` does not end the running slice: `add_quantum` changes only the next timeslice. Elevator Action's security MCU asks for it on every status read and synchronizes nothing; ours had stopped its main Z80 there.
- A timer held to the attosecond that is a few attoseconds past the base is not yet due: the round runs up to it, and the next round starts from its expiry. MAME's 50 Hz sound timer stood an attosecond past Elevator Action's base, and every perfect round after it was an attosecond off.

These four were found by setting every round's base and target beside MAME's (from the instrumented build's trace) to the attosecond: the first round that differs names the rule. Elevator Action's rounds are now MAME's through its whole run, and its RAM at every frame; its first difference had been at frame 893, fifteen seconds in, and it came from a round that ended at 2.56 ms where MAME's did not.

Five things in the sound mix, each found by setting every chip's own stream beside MAME's sample by sample (`mamekit levels --chips`), where the chips themselves were already the same samples:
- A device that reads another's stream takes it through MAME's resampler, an output at a time. Given each span's mean, Time Pilot's six RC filters were 23 to 32 dB off MAME's; they now agree to 105 dB.
- A stream that feeds a netlist is brought up to the sample a register write falls in before the write applies, at its own rate, not to the last speaker sample.
- A sound netlist runs at the rate `NETLIST_SOUND` is configured with (1942's is 93,750 Hz) and is resampled to the speaker from there.
- A soft reset keeps the streams' clocks, as MAME's `sound_manager::reset` does. They restarted from sample zero while machine time carried on, and the next render caught the whole uptime up again.
- A sound netlist takes its inputs and gives its samples as MAME's device does, in netlist time's 100 ps ticks: updated 50 times a second, each input clocked by a clock inside the netlist that starts one netlist sample in and restarts with each update, each output sample cut at whole tick periods from the last update's end, and a solve's output reaching the stream one tick after the solve. A netlist's first solve is a nanosecond in, not a whole step in, as its reset leaves it. 1942's netlist is now the same 2.8 million samples as MAME's over its 30 second run, its power-on sample included; Scramble's went from 23 to 51 dB below MAME's and Popeye's from 28 to 37.
- A netlist's sample block also ends at every write the game makes to it, not only at the 50 Hz update: an input's `sync_callback` brings the stream up to the write's sample before the write applies. A group with capacitors solves at the moment of an input change before applying it, then steps again a nanosecond later; machine time is truncated to netlist ticks and a solve's next time step rounded to them. The route gain is applied in the mix, so the netlist's stream is MAME's pre-route stream. Mario Bros.' netlist went from 6 dB to 32 dB below MAME's.
- Set beside MAME solve by solve (`mamekit levels --solves`, from a solve log in the instrumented build), the six netlists are the same samples as MAME's. At reset every terminal's handler runs once: a capacitor's `solve_now` at time 0 puts its group a whole step on. A value pushed onto a rail (an op-amp's supplies, an analog input, a stream's voltage) is heard one 100 ps quantum later, and each group on that rail solves then. So are a frontier's output and an analog net read by logic. A logic input starts low and drives its value a nanosecond after reset and after each write, and a write that leaves the parameter as it is does nothing, as MAME's does. An op-amp's output buffer keeps MAME's 1 Ω, and a transistor's junction capacitances are capacitors. The shortcut that lowered logic inputs and inverters straight onto analog nets is gone: every logic device runs behind MAME's proxies.

A device's own finder reached through the device's finder from another class (`m_audio->m_audio_SINH`) is now the finder the board binds. It had been a bare name that tested null, so `m62_flipscreen_w` never wrote Kung-Fu Master's sound inhibit. The interpreter takes the pairs from the plan's device tree (`hostTag` and `member`).

Super Mario Kart's memory left MAME's at frame 84 and is now identical over its 3,000 frames. Cartridge processors without a perfect quantum (the DSP-1) run in the round after the board's processors, as a hosted MCU does, so the 5A22's status polls find it where MAME's does. A driver timer held to the attosecond fires at the start of the next round, never inside one or at the round-end catch-up: the SNES's horizontal-blank timer fired a quarter of a microsecond early.

On the Commodore 64 and 64C, the 1541's devices are given the cycle its processor is about to run before it runs it, as the board's are, and a timer armed in that cycle counts from the cycle's start. The drive's GCR byte had come 1.4 us late and its VIA interrupt an instruction late. Disk and tape loading now keep the same memory as MAME's at every frame (they had differed from frames 267 to 502).

C `float` arithmetic is done in single precision where MAME's is (`Math.fround`), for literals and operands of type `float`.

A board-level device whose methods run as the board's handlers has its `device_reset` run, before the driver's `machine_reset`, as its `device_start` already was. Irem's sound board asserts its 6803's interrupt there; without it Kung-Fu Master's sound program started 31 ms differently and two of its AY channels played out of phase with MAME's. All six are now the same samples.

Three things kept Taito SJ's sampled sound (Jungle King's roar, Elevator Action's effects) from MAME's, where its DAC and the DISCRETE that sets its volume are now the same 46.7 million samples each. `set_clock` on a device made earlier in the same configuration was dropped, so the volume network ran at 48,000 Hz and not the DAC's 1,536,000. A device whose type is always a stream was never told which of its inputs are routed (`get_sound_requested_inputs_mask`), so the DAC took its low rail as a constant. And a device reading a stream at its own rate takes the samples as they are, as `sound_stream::do_update` does; they went through the resampler at the speaker's rate.

Running at MAME's rates cost speed, and CI's fps floors caught it: Jungle King ran at half its speed and the C64 with a disk drive at three-fifths. Six fixes bring it back, none of which changes a sample or a cycle:
- A card interface handler's bindings are made once, not on every call. Each call had rebuilt the board's prepared machine calls, and the C64's IEC bus signals go through here on every edge. That was a sixth of a disk load's time on main too.
- An exact attotime holds its attoseconds as two exact doubles, so a sum, a difference or a comparison needs no bigint. The 1541 does one per bit. A number converted to an exact attotime is cached.
- A board on a perfect quantum finds its next timer over a flat list of every timer, not by walking the device tree each round.
- The address of an object a reference parameter names is the object. In the compiler, a `sound_stream &` is an object reference, as an `address_space &` is. DISCRETE's `m_stream = &stream` had run the interpreter on every output sample.
- A stream input's reader is resolved once per update, not on every sample.
- The resampler sums its in-range blocks without a per-sample bounds check, and a native-rate lead is copied out rather than spliced.

They did not bring all of it back. On CI, Jungle King ran at 25.6 fps against its floor of 35, Elevator Action at 22.9 against 25, and the C64 and 64C disk loads at 9.0 against 10 and 7.7 against 8. Those four floors are now about 80% of what CI measured (20, 18, 7 and 6). Winning the speed back, chiefly by compiling the sound methods that still run interpreted, is #310.

A stream whose update reads `machine().time()` (the cassette's, from `get_position()`) is updated on MAME's 50 Hz sound update timer and nowhere else, with the device as it stands then, and is heard one period on. Rendered whenever the mix ran, the Spectrum's loading sound was not MAME's from the first sample; it is now the same samples. The compiler marks such a device (`streamReadsTime`) from its lowered `sound_stream_update`.

The Galaxian family's screen keeps the size MAME's `set_raw` gives it (768 sub-pixels); nothing divides it back to 256.

64-bit arithmetic is signed where C's is: an operation whose 64-bit operands are all `int64_t` wraps, divides, shifts and compares as one. avgdvg.cpp clips a vector with `s64(cx0 - x0) * s64(y1 - y0) / (x1 - x0)`; unsigned, a negative product came out near 2^64 and Battlezone's clipped points landed elsewhere in 813 frames of 1,155. Vector boards are now judged by their display list (`mamekit diverge --draws`), point by point against MAME's, and Asteroids' and Battlezone's are identical over their contracts.

A constructor that starts a member at a duration (`m_amplifier_freakout_time(attotime::from_usec(16))`) is read; it was zero. Found by `mamekit diverge --state`.

Two silent mis-wirings: `device_slot_interface::get_card_device()` asked by a driver of its slot answered zero, so the Spectrum sent no odd port to its expansion card; and a hosted MCU's port callbacks were bound to its host device twice, which ran Pole Position's `steering_changed_r` (it steps a counter on each read) twice a read.

The comparison that found them: `mamekit record` and `compare` now dump RAM on both runs of every scenario, with no input and with the contract's input, to the contract's last frame. `ram:contract` is a sixth measure. The 256 MB limit that stopped Final Fight, Street Fighter II, Ghouls'n Ghosts, Metal Slug and Super Mario Kart early is gone: dumps are read a frame at a time and MAME's cache is streamed. Where the main CPU maps no RAM range (Missile Command, Phoenix, the Commodore 64, the ZX Spectrums), RAM is compared by member name, MAME's save items and shares against `GeneratedBoard.namedMemory()`, through a wrapper script (`oracle-items.lua`) so `oracle.lua` and every cached MAME run keyed by it are unchanged. Bank-device address spaces count as board RAM. A vector screen's MAME snapshot is taken at our size, so Asteroids and Battlezone count pixels. A scenario has one frame offset: 0 unless another has more exact frames, and the played run is read at the no-input run's. `record` runs anything that differs from MAME again before listing it, and `compare` retakes a measure that came out worse. `test:games:matrix --jobs N` runs N contracts at once and reruns alone whatever failed beside others, and `record-goldens --from-sweep <dir> <contracts>` writes goldens from what a `mamekit sweep` already measured; our stream files (`levels --chips`) hold a silent update as silence, as MAME's do.

### An instrumented MAME that says what MAME's core did ([#311](https://github.com/benbruscella/mamekit/issues/311))

**For players:** Nothing visible.

**Under the hood:** Stock MAME can be asked what the bus, RAM and screen hold, not what its core did, so a difference in order or in one chip's state had to be inferred. `tools/mame-patches/core-trace.patch` adds that to a build used for diagnosis only: scheduler rounds, timers, input lines, interrupt acknowledges, VBLANK, every save item per frame, every gfx and tilemap draw, and each sound stream's own output. `mamekit trace <target>` (or `--all`) builds it in a git worktree of the MAME clone at the release's commit; `MAME_SRC` is never edited and the stock `MAME_BIN` remains the only oracle. `mamekit diverge` reads it four ways: `--state` names the device member that comes to differ and its frame, `--events` the first timer, input line, interrupt acknowledge or VBLANK edge that differs (our runtime writes the same lines: `traceCore`, `traceDraws`, `namedState`), `--draws` the first sprite or tilemap draw, `--rounds` MAME's rounds around the difference. `mamekit levels --chips` shows MAME's sound chips one by one and sets each stream beside ours sample by sample: the first sample that differs, and how far apart they are. `docs/MAME.md` has the format and the steps for a new MAME release.

`mamekit record`, `compare` and `npm run test:games:matrix` now run from a snapshot of `dist` taken when they start, so the tree can be rebuilt while one runs.

A Commodore 64 with a disk drive follows MAME's rounds between its two processors: each runs the cycles that end by the round's target, and one that stops short pulls the target back. The 1541's serial port reads now come after the C64's writes as in MAME, which moves the first difference in its RAM from frame 267 to 339.

### A crisp picture that fills the screen, and a CRT mode ([#305](https://github.com/benbruscella/mamekit/issues/305))

**For players:** Every machine's picture is sharp: text and tile edges are hard instead of blurred, with no uneven columns, and the screen fills the space the page gives it instead of stopping at a whole multiple of its height. The Scanlines button is now **CRT**: the picture goes soft along each raster line with a darker gap between lines, as its monitor showed it. If you had Scanlines on, CRT is on. In a small window the gaps fade out instead of striping. Vector games keep their smooth lines, and they and machines with an LCD, such as the Game Boy, have no CRT button.

**Under the hood:** The screen canvas was the native frame, stretched by the browser's bilinear filter, with the scanlines a striped `div` on top. The frame is now enlarged into the canvas first (`screen-presentation.ts`): with nearest-neighbour at the largest whole multiple that fits, per axis and in device pixels, so the browser's smoothing touches only the edge of each dot. CRT mode keeps the source resolution along each line, enlarges by whole rows across them and darkens each line's last rows. Both go through the one screen path in `shell.ts`, bezel and rotated screens included. The screen IR gains `vector`, from MAME's `SCREEN_TYPE_VECTOR`, so the shell knows a vector monitor from the screen itself. Save-state thumbnails read the native frame and are unchanged.

### Typed keys reach the computers on MAME's frame ([#307](https://github.com/benbruscella/mamekit/issues/307))

**For players:** Keys typed for you reach the Commodore 64, 64C and ZX Spectrum on the same frame as in MAME. The Commodore cartridges and the 64C's quickload match MAME's pictures at every frame compared, the disk drives' memory is far closer, and the C64's and Spectrum's tape loading is closer. The 64C's tape loading is slightly further off than before. R-Type's pictures match MAME's, Galaxian's and Jump Bug's stars are in MAME's places, and the Game Boy's sound is closer.

**Under the hood:** MAME's natural keyboard timer fires mid-frame and the ports show the key at the next ioport update. `NaturalKeyboard` now holds each key edge for that update, while the buffer (and the PLAY that waits on it) still moves at the timer. The goldens of the computer contracts that type are re-recorded.

On the C64 and 64C, the VIC-II and the CIAs now stay level with the 6510:
- They are timed off the processor, not the beam, whose period isn't the truncated clock MAME counts the chips in.
- Their cycles are counted in MAME's whole attoseconds. At the untruncated rate they lost a cycle in about four million.
- A lone processor with another executing device beside it runs cycle by cycle, as MAME's perfect quantum does. Without a disk drive mounted, the 6510 took about a third of the CIA's interrupts an instruction late.

Also:
- `pal5bit` and its siblings repeat bits as MAME's `palexpand` does. Scaled by 255/31, some of R-Type's colours were one level off.
- `hpos()` counts MAME's pixels on a board drawn back down from MAME's 3x width. The Galaxian family's stars start from the beam position they are enabled at.
- `attotime_to_clocks` counts in MAME's truncated clock period, and a countdown of doubles that ends on a tick reads as that tick (the 1541's VIA counter, the Game Boy's sound).

### Battlezone, R-Type, Double Dragon, Q*bert, Arkanoid, Carnival, Combat and more match MAME's memory: exact timers, hosted MCU lines, the beam's column ([#303](https://github.com/benbruscella/mamekit/issues/303))

**For players:** Jungle King's sprite collisions work. The Simpsons draws its layers in the right order, and the ZX Spectrum's tape-loading pictures are closer to MAME's. Battlezone, R-Type, Double Dragon, Q*bert, Combat, Arkanoid, Carnival, Metal Slug, Pac-Man and Ms. Pac-Man now have the same memory as MAME on every frame compared with no input.

**Under the hood:**
- `attotime::from_*` products stay exact (`markAttotimeFactoryProducts`). Battlezone's vector generator re-armed its timer 1.27 ps short, which cost the POKEY a cycle.
- A device timer whose countdown agrees with its exact expiry from the round's base is put back on it when the devices stand ahead of the base. Battlezone's rounds had run 660 ns past MAME's; Metal Slug and R-Type gained too.
- A hosted processor's own input-line changes synchronize, as MAME's do, and end its slice. Arkanoid's main CPU had seen its MCU's flag clear 22 us early.
- `screen.hblank()` is bound, and `hpos()` (and so `update_now()`) follows the running processor in one-line rounds (Carnival, the Spectrum's border).
- Indexed `&=` through a pointer uses the element's type (Jungle King's collision rectangles).
- Synchronized work drains only when due and bounds a round on its exact time; a soft reset is a zero-delay timer that re-arms periodic interrupts; NMI edges are kept under HALT; `add_quantum` is modelled (R-Type).
- Pac-Man's interrupt-vector write no longer clears the IRQ line. `konami_sortlayers` compiles and zoomed sprites use MAME's truncated steps (The Simpsons).
- The sound manager's 50 Hz timer bounds a round on its exact time (Q*bert), and a timer armed at power-on has an exact expiry where rounds end at timers (Double Dragon's MSM5205s). A timer a few picoseconds off no longer lets devices run past the next one.
- The line settle stops short of the soonest timer instead of paying a processor's whole overrun (R-Type's YM2151 fired 706 ns early).
- A driver's or device's access through a program space is masked to it, the chip's address lines included, and an overrun paid at a round's end is not paid again to a catch-up (Combat's TIA and RIOT reads).
- A mounted card's processor counts in MAME's perfect interleave and runs in its rounds (Super Mario Kart's DSP-1; its first difference moves from frame 84 to 86).
- `mamekit diverge` gains `--list`, `--around`, taps on hosted processors, and `--watch`, which logs other processors' PCs with each access on both sides.

### Qix, Wardner, the Namco four, Mortal Kombat and NBA Jam match MAME: the MC6845 re-bases the screen, a reset keeps time, held CPUs run last ([#300](https://github.com/benbruscella/mamekit/issues/300))

**For players:** Nothing visible in most games. Qix runs exactly as MAME does, through a reset too: its memory matches MAME's on every compared frame, with and without input. Wardner's memory matches MAME's on every compared frame too, where it left MAME at the first, and so do Dig Dug's, Xevious's, Galaga's and Pole Position's. Mortal Kombat and NBA Jam already matched MAME; the tool comparing them was wrong.

**Under the hood:**
- `mamekit against`/`diverge` convert byte addresses through a space's address shift. MAME's Lua accessors and taps take the space's own units, bits on the TMS34010 and words on the TMS32010's I/O. The oracle had compared Mortal Kombat's palette with MAME's VRAM, and `read_range` dropped a bit-addressed range's last byte.
- `has_screen()` resolves, and `screen().reset_origin()` re-bases the frame runner (`GeneratedFrameRunner.resetOrigin`). The MC6845 calls it each time its frame counter wraps, and VBLANK moves onto the CRTC's phase: 2.85 ms on Wardner, 0.54 ms on Qix.
- `board.reset()` is MAME's soft reset. Devices and processors reset; emulated time, the beam and the device clock carry on, and periodic interrupts are re-armed a period from now.
- A CPU held in RESET or HALT runs after the active devices in a round, as MAME's `rebuild_execute_list` orders it. Wardner's halted Z80 had eaten to the round's end before its TMS32010 let it go.
- A processor that synchronized still ends the round where its whole cycles stopped, as MAME's `target = max(m_localtime, m_basetime)` does for every device. Wardner's TMS32010 released the main Z80 a fraction of a cycle short of the round's end, and the Z80 ate one cycle more than MAME's.
- `screen_device::vblank()` compares times: the VBLANK bit is read from the beam unrounded, not through vpos's half-pixel rounding, which cleared Wardner's VBLANK bit one poll early.
- `screen().has_screen_update()` and `refresh_attoseconds()` answer the TMS9928A's `device_config_complete`, which `has_screen()` now reaches.
- A timer armed in work the device clock's own processor posted with `synchronize()` counts down from the time the work was posted, not from the round's end the devices had reached. The 06xx's NMI timer, re-armed by a control write, had run two Z80 cycles off its clock edge. Dig Dug and Xevious now match MAME's memory on every compared frame.
- A devcb's unconnected default comes from its constructor, `m_iack_in(*this, 0xffff)`, where it had been guessed: 0xff for an 8-bit read and 0 otherwise. Pole Position's Z8002s pushed an interrupt tag of 0 where MAME pushes 0xffff. About sixty defaults moved, most of them to 0: an i8255's, Z80 PIO's or PIA's unconnected port now reads 0, as in MAME.
- The valued `set_inputline(tag, line, ASSERT_LINE/CLEAR_LINE/HOLD_LINE)` acts only when its data is set, as devcb's `if ((data ^ exor) & mask)` does, and a call that comes to nothing synchronizes nothing. Pole Position's LS259 Q0, `set_inputline(maincpu, 0, CLEAR_LINE).invert()`, had cleared the IRQ and cut the Z80's slice when the IRQ was enabled.
- A hosted MCU's RESET, taken from its host's reset signal, changes once the round has run up to the write, like any other input line. Galaga's 51xx and 54xx had started 37 MCU cycles before the main Z80's LS259 write released them. Galaga and Pole Position now match MAME's memory on every compared frame.
- `mamekit against`/`diverge --io cpu:data:a-b` tap a processor's data space, a hosted MCU's included.

### The ZX Spectrum draws its picture, and its tapes wait for PLAY ([#290](https://github.com/benbruscella/mamekit/issues/290))

**For players:** The ZX Spectrum and Spectrum 128 show a picture again, where the screen stayed black. A tape now loads: Manic Miner reaches its title screen on the 48K, where it stopped at "Bytes: MM2". The BASIC prompt, the 128's menu and both loaded titles are pixel-exact against MAME on the frames compared. During a load, the border stripes sit up to a line from MAME's. Both machines lose their EXPERIMENTAL label.

**Under the hood:**
- `constexpr rgb_t spectrum_pens[16]` is written as braced `{ r, g, b }` rows. Static aggregate lowering emitted them as untyped rows, so `set_pen_colors` received sixteen arrays and every pen became colour 0. An `rgb_t` element now lowers to one packed word from its declared type: three items are `rgb_t(r, g, b)`, four are `rgb_t(a, r, g, b)`, one value is `rgb_t(u32)`. No other generated board had such a table.
- The Spectrum's machine configuration calls `set_default_state(CASSETTE_STOPPED | ...)` on its cassette. The generated cassette device didn't carry that method and the board's configuration dropped the call, so the constructor's `CASSETTE_PLAY` stood and a mounted tape ran from the mount. The 48K's `LOAD ""` joined the first header part-way and never found it. The tape goldens had recorded that failed load.
- `mamekit against --scenario` now types the start command and presses PLAY on MAME's side for a scenario's own tape, not only for a title given on the command line. `mamekit diverge` taps an I/O range with its map's `select` bits; the Spectrum's ULA at `map(0x00, 0x00).select(0xfffe)` had tapped no access.
- Both machines are promoted from candidates: their five scenarios now run in the real-ROM acceptance sweep.

### Marble Madness draws its marble: sprites merge through the dirty map again ([#288](https://github.com/benbruscella/mamekit/issues/288))

**For players:** Marble Madness draws the marble in play. Gauntlet's and Shinobi's sprites come out exactly as MAME draws them. All three are pixel-exact against MAME on every compared frame: Marble Madness's frames 600–2300, and frames 600/1200/1800 for Gauntlet, 60–1200 for Shinobi. They were 161–164, 653–1,469 and 729–10,774 pixels off.

**Under the hood:** `sprite_device` sizes its `sparse_dirty_bitmap` with `m_dirty.resize(w, h)`, which sizes its cells with `m_bitmap.resize(w, h)`. The device codegen lowered both as `std::vector::resize`, and the runtime's container resize hands a non-container back unchanged. So the dirty map stayed 0×0, `iterate_dirty_rects` returned nothing, and `screen_update` merged no motion object. The motion-object bitmap was also never cleared, because `clear()` walks the same rects. Codegen now calls a class object's own `resize` (`isObjectReceiver`). The emitted `runtime.resize`, like the interpreter, resizes only real containers and otherwise calls the receiver's own `resize`. Only `atari_motion_objects` and `sega_sys16a_sprites` emitted such a call.

### `read_safe` answers its fallback, and `diverge` taps ports after the I/O map's mask ([#247](https://github.com/benbruscella/mamekit/issues/247))

**For players:** Nothing audible. Frisky Tom's sound chip now reads 0 from a debug port it doesn't have, as in MAME, where it read `0xf0`.

**Under the hood:**
- `optional_ioport::read_safe(defval)` returns `defval` for a port the machine doesn't declare. Ours ignored the fallback and returned the input layer's idle `0xff`. Frisky Tom's `portb_r` reads Seicross's DEBUG port as `read_safe(0)`. Of the contract machines, only Frisky Tom and Q*bert read a port they don't declare, and Q*bert's acceptance is unchanged.
- `mamekit diverge`'s I/O tap logged a port access with its full 16-bit address. A Z80 puts a register on the high byte (A for `OUT (n),A`, B for `OUT (C),r`), so most of Frisky Tom's port accesses fell outside the tapped range. MAME's tap sees the address after the map's `global_mask`, and ours now masks it the same way. Frisky Tom's port traffic matches MAME's (1,152 accesses over frames 1–60).

### Frisky Tom matches MAME: synchronized reset pulses, lost wait states, and `space.unmap()` ([#284](https://github.com/benbruscella/mamekit/issues/284))

**For players:** Frisky Tom plays exactly as MAME does, attract mode and a played game alike. Its RAM matches MAME's on all 1,800 compared frames and its picture on every compared frame. It used to leave MAME at frame 468.

**Under the hood:** three generic runtime gaps, each found with `mamekit diverge` and an MCU access tap:
- `pulse_input_line` is ASSERT then CLEAR through `set_state_synced`, so it lands where the round ends. Ours applied it at once, so Frisky Tom's MCU, reset from the Z80's slice, restarted 609 µs before MAME's.
- `adjust_icount` on a processor that isn't executing is lost, because MAME's scheduler overwrites `*m_icountptr` when the next slice starts. Ours carried it into that slice: the MCU's wait-state taps on its reset-vector read put it 4 cycles behind. `spin_until_time` is still deferred.
- `space.unmap()` answers 0 unless the map says `unmap_value_high()`. The watchdog's `reset_r` returned `0xff` where MAME returns `00`.

### C64 covers on the shelves, one inbox for `.data`, and a bucket that matches it ([#159](https://github.com/benbruscella/mamekit/issues/159))

**For players:** 1,137 Commodore 64 titles show their real box art in the software room in place of the drawn tape, disk or cartridge: 853 tapes, 181–185 cartridges (PAL/NTSC), 25 VIC-10 cartridges and 23 disks. A cover is shown whole and at its own shape, so a square disk sleeve and a tall tape inlay both stand on the shelf uncropped.

**Under the hood:**
- `tools/rom-library/covers.ts` replaces `tools/c64-covers.ts`. It matches TOSEC's `Cover.zip` scans to shelf titles by normalised name. Where a title has several scans, the one whose label agrees with MAME's publisher wins, then the plainest name. A scan whose label disagrees is held in `_input/_review/`.
- Scans wider than 0.7:1 are cropped to their front panel when they show a fold: a column, in the band where a front can start, crossing most rows with a grey edge or a colour change. The right-most strong fold wins, so back, spine and front lose both. Near-square and narrow scans ask for a stronger fold, and a scan with none stays whole, because cutting a title costs more than a spine left on. 631 of 1,137 covers are cropped.
- Extraction is one batched `unzip` per archive: 71 s for 1,137 covers, against ten minutes with one call per scan.
- `.data/_input/` is the single inbox. `make import` routes each input by its content: dumps by hash, `.wav` zips as sample sets, `.lay` zips as arcade artwork, image zips in `_input/<system>/` as covers. Outcomes, review, quarantine and reports live in its `_*` folders, and `make status` adds a covers row per computer.
- `make bucket-tidy` (`DRY=1` first) moves every bucket object with no local file to `_quarantine/<key>` in the bucket. `make sync` never removed anything.
- `sync-artwork` skips `_*` folders and dot-files.

### MAME's round rules: the sound manager's timer, line-start screen timers, synced input lines ([#275](https://github.com/benbruscella/mamekit/issues/275))

**For players:** Venture plays a coin-and-play game exactly as MAME does: its RAM matches MAME's on all 6,200 frames, where it used to drift from frame 3900. Centipede, Galaxian, Gyruss, Juno First and Pengo now match MAME's RAM on every frame too.

**Under the hood:** four places where our scheduler ended rounds differently from MAME's, each found in the round log of a diagnostic MAME 0.289 build (`schedule.cpp` with `VERBOSE`):
- `sound_manager`'s update timer runs at `STREAMS_UPDATE_FREQUENCY` (50 Hz) on every machine and ends MAME's rounds. The compiler reads the rate from `sound.h` (`execution.streamsUpdateFrequency`) and the board runs it as a round timer.
- MAME's screen timers fire at the start of their line. A line carrying one also ended our round at its end. Rounds now end only at the line's start, scanline 0's timer is line 0, and each frame closes at its end.
- `set_input_line` synchronizes whoever drives the line (`set_state_synced`), including a processor's own lines. Exidy's main CPU clears its own IRQ on every read of its interrupt latch, and that read ended MAME's round there.
- A processor that synchronizes ends the round where it stopped (`target = max(m_localtime, m_basetime)`), not at the access that posted the work. The 6502 `position` hook from #213 is gone.

### The Super Nintendo ([#174](https://github.com/benbruscella/mamekit/issues/174), [#269](https://github.com/benbruscella/mamekit/pull/269))

**For players:** The Super Nintendo is a new console, generated from MAME's `snes.cpp` with its cartridge shelf. Super Mario World plays at full speed in the browser, in stereo, and matches MAME pixel for pixel. Eleven titles are verified against MAME: Super Mario World, Zelda: A Link to the Past, Super Metroid, F-Zero, Mega Man X, Super Castlevania IV, Final Fantasy III, Donkey Kong Country, Chrono Trigger, Pilotwings and Super Mario Kart. The last two run the cartridge's own DSP-1 chip. Battery saves are kept per cartridge on every console. Every board with an off-centre speaker channel now plays in stereo: Gauntlet, Marble Madness, Metal Slug, Qix, Gyruss, Pole Position, Rampage, The Simpsons, Spy Hunter and the Game Boy.

**Under the hood:**
- The 65C816/5A22, SPC700, S-DSP and PPU are compiled whole from MAME, with no hand-written hardware. The compiler learned g65816's per-mode build units, token-pasted opcode tables, devcb offsets, struct scalar operators (`operator unsigned()` and `operator=(unsigned)`), and run-time cartridge installs.
- The scheduler gained screen reconfiguration, timer-expiry beam positions and precise driver timers. Processors inside a cartridge a slot mounts (the DSP-1's uPD7725) are scheduled on a clock of their own, run up to the main CPU's time before every access to their card.
- Software lists keep a cartridge's side areas, such as an SNES DSP's `addon` firmware. Identification counts them, so two revisions with one program ROM are told apart.
- Stereo is a host feature for every board: each speaker route carries left and right gains from MAME's speaker positions, and the mono mix is unchanged.
- The game-package audit knows consoles and computers.

### Venture's music plays: the 8253 counts in exact attotime ([#272](https://github.com/benbruscella/mamekit/issues/272), [#274](https://github.com/benbruscella/mamekit/issues/274))

**For players:** Venture's music is back. Its tones come from the sound board's 8253 timer, which never toggled, so only the sound effects played. Its sound now matches MAME's within 0.3 dB in attract and in play, every band within 1.5 dB. With a coin and a game played, its RAM follows MAME's to frame 3900, where it used to leave at 3184.

**Under the hood:**
- A device whose source reads attotime's fields (`m_seconds`, `m_attoseconds`) now holds attotime exactly: whole seconds and integer attoseconds, with attotime.h's own operators (`src/ir/exact-attotime.ts`). The compiler decides from the source (`src/mame/exact-attotime-marking.ts`) and marks its attotime operators and field accesses, and the interpreter and emitted code run them on the exact type. `machine().time()` and `from_hz` answer exact values there, and a device timer armed with an exact delay keeps an exact expiry that its callback sees as `machine().time()`.
- The 8253's counter update divides `now - m_last_updated` by its clock period. With attotime in doubles the fields were unlowered and read 0, so the counter never counted and its timer disarmed. Lowered from doubles, about 51 s in, a whole number of periods sometimes divided to one fewer and the timer re-fired on the spot. `attoseconds_t` is 64-bit to the wide-precision pass, and attotime.h's constants (`ATTOSECONDS_PER_SECOND`) are read from MAME.
- Every other device keeps attotime in seconds. Of the machines built today only Venture changes.

### Venture stays in step with MAME ([#271](https://github.com/benbruscella/mamekit/issues/271))

**For players:** Venture's attract mode now plays out exactly as MAME's does. With no input its RAM matches MAME's on every one of 6,200 frames, where it used to drift from frame 2048, and every picture checked is pixel-exact.

**Under the hood:**
- The presentation and frame events run at the scheduler's time. MAME calls `screen_update` and the vblank callbacks from screen timers, so `machine().time()` there is the event instant. Ours answered with the board's first processor, which stops on whole cycles, up to a cycle short of the event. A driver timer armed there (`machine().time()` plus a `time_until_pos` measured from the beam) came out that much early. Exidy's collision timers raised Venture's IRQ an instruction before MAME's. `GeneratedFrameRunner.baseBeam()` gives the beam at that instant.
- A device timer's `remaining()` and `elapsed()` are read on the reading processor's clock, the lead `adjust()` already takes off when it arms. Venture's sound 6502 polled its 6532 timer up to a quantum short.
- `mamekit diverge` and `against --io` read a tap from the right, so a processor tag with a colon (`soundbd:audiocpu`) is no longer cut at the first one.

### Mario's sound circuit plays from MAME's netlist ([#268](https://github.com/benbruscella/mamekit/issues/268))

**For players:** Mario Bros. has sound. Its walk, skid and power-on sounds come from the board's TTL and VCO circuit, compiled from MAME's netlist. Before this, the board was silent. In a started game its level is within 0.2 dB of MAME's for each second of the contract run.

**Under the hood:**
- The netlist compiler has a logic layer. Logic nets run on MAME's event queue beside the analog solves (`logic_output_t::push`, a later push replacing a pending one). Where logic meets analog it goes through `nld_d_to_a_proxy` and `nld_a_to_d_proxy` with the family's thresholds and output stages. The logic devices are generic kinds whose constants are read from MAME's source (`src/mame/netlist-devices.ts`): any `TRUTH_TABLE` of the macro library with its delays, the 74123-family one-shot (its `desc_` timing, K, RI, and trigger and clear tables evaluated from `trigfunc`), the 74LS629 VCO's fitted polynomial, and the CD4020-family counter's stages and delays.
- New analog elements: `SYS_DSW`, `CCCS`, `CCVS`, `CS` (the LM3900's model 4), and `R2R_DAC` as a Thevenin source. `Solver.DYNAMIC_TS` steps each group by `compute_next_time_step`. Positional device arguments follow each type's `NETLIB_DEVICE_IMPL` parameter list. The five netlists that already shipped compile byte-identical.
- `NETLIST_INT_INPUT` is bound like `NETLIST_LOGIC_INPUT`, with its shift and mask. A finder passed by member (`m_audio_snd[0]`) is bound by that name. A board whose only sound is a netlist is mixed as a stream. `m_audio_snd[0/1].write` leave `KNOWN_UNRESOLVED_CALLS`.
- `npm run test:netlists` now finds the plans in `generated/board.json` (it was reading `config.json`, which no longer carries them, and found nothing). It also drives integer inputs. Mario is within 0.1 dB of nltool in every band.
- Mario's contract coin is a 4-frame pulse. This revision rejects a 10-frame one as a coin jam, so the old contract never started a game.
- `tools/unresolved-calls.ts` lists no stale entries when any run ended early, and names those runs instead.
- `mamekit compare` judges RAM per compared frame. A change in how many frames lined up is a note on the verdict, not the verdict.

### The dead Exidy collision delivery is deleted ([#252](https://github.com/benbruscella/mamekit/issues/252))

**For players:** Nothing visible.

**Under the hood:** Item 47 of [#178](https://github.com/benbruscella/mamekit/issues/178). The hand-written Exidy collision detector went out with the direct-screen renderers in #240, and Venture has run MAME's own `check_collision` and collision timers since. What the detector fed was still in `generated-board.ts`: a `machine().schedule_exidy_collision` board call MAME does not have, a queue of up to 128 pending collisions, its per-scanline delivery into `m_int_condition`, and its reset and save-state field. No generated machine calls it, so all of it is deleted, along with two unused interfaces in `generated-video.ts`. A new `RETIRED_BOARD_CALLS` guard in `architecture.spec.ts` fails if either name appears anywhere in `src` again.

### Node 26.13.0 and TypeScript 6 ([#244](https://github.com/benbruscella/mamekit/issues/244))

**For players:** Nothing visible.

**Under the hood:** `.nvmrc` moves from Node 26.12.1 to 26.13.0, and CI picks it up from that file. TypeScript moves from 5.9 to 6.0. It is the last major release with the JavaScript compiler API, which the onboarding and golden-recording tools use. TypeScript 6 no longer loads every `@types` package by default, so the app build's generated tsconfig now names `node`, as the root one does. `@types/node` moves to ^26.6.6 and Playwright to 1.65.

### Discrete sound circuits play from MAME's own tables ([#236](https://github.com/benbruscella/mamekit/issues/236))

**For players:** Eighteen machines with analog sound circuits now play them as MAME does: Asteroids, Battlezone, Bump 'n' Jump, Burger Time, Donkey Kong, Donkey Kong Jr., Elevator Action, Galaga, Galaxian, Gyruss, Jungle King, Moon Patrol, Phoenix, Pole Position, Qix, Space Invaders, Traverse USA and Xevious. Battlezone now has its engine, shell and explosion sounds; before, only its POKEY played. Xevious's attract mode was silent and now plays. Galaxian, Space Invaders and Battlezone were 40 dB or more from MAME with no input and are now within 2 dB. Pole Position, Donkey Kong and Donkey Kong Jr. come within 0.1 dB with contract input. Phoenix's level now matches, but its 250 and 500 Hz bands are still 9 to 14 dB low.

**Under the hood:**
- `DISCRETE` is compiled whole from `discrete.cpp`, its `disc_*.hxx` node classes (only the preprocessed source has them) and the drivers' own custom nodes. Each board's table is lowered as data from the driver (`src/mame/static-aggregate.ts`) and handed to the device as `set_intf` configuration.
- A stream routed into another one is its input. Battlezone's POKEY feeds the table's `DISCRETE_INPUTX_STREAM`, and the mixer answers `stream.get(input, n)` output by output.
- A chip routed into a stream device, or out of one, renders on that machine as its MAME class compiled whole (`devices/<type>.stream.ts`). This covers the AY-3-8910s and MSM5205s on Bump 'n' Jump, Burger Time, Gyruss, Moon Patrol and Traverse USA, and the DAC whose range Elevator Action's and Jungle King's `dacvol` table sets. Every other board keeps its worklet.
- Galaxian's and Space Invaders' sound boards compile as generic devices holding the board's own DISCRETE. The SN76477, TMS36xx and Phoenix's effects board are stream devices.
- The hand models are gone: `discrete-effects`, `discrete-dac`, `phoenix-audio-compiler.ts`, `discrete-counter-lfsr` and `discrete-sn76477`, the Namco 54xx/52xx filter cores, the AY worklet's discrete mixer, the DAC reference levels, and the `discrete` sound kind.
- The mono fold is the mean of every speaker channel (Pole Position has four), a stream's `put()` keeps each output, and `ALL_OUTPUTS` from a stream device sums all of them.
- Device compiler gaps fixed on the way: constructors whose parameters default in the header, inline constructors, and classes a macro declares (`DAC_GENERATOR`); function-pointer members; vectors sized by their constructor; tables zero-padded to their declared length; pointer-to-table tables; table entries that are macros; and qualified enumerators in machine configuration.
- The compiled tables run fast enough for the slowest CI runners. The stream mix renders when 256 samples are due and at each frame end, not on every CPU slice. A device still renders whenever it updates itself, so each frame keeps its samples and only frame-edge timing moves: 29 audio goldens change by under 0.06 dB, and Galaga by 0.2 dB, toward MAME.
- Several codegen changes help too:
  - each emitted method gets its own dereference helper, so it sees only its own pointer shapes rather than every method's;
  - a range-for reads its element once an iteration;
  - a struct-pointer local hoists its pointee;
  - a void method's result no longer also asks the container.
- On the development Mac, Donkey Kong goes from 50 to 104 fps, Gyruss from 19 to 84, Space Invaders to 91, and Elevator Action from 12 to 62.
- Against the `adc376b9` MAME 0.289 baseline, pixels and RAM are `same` on all 18 machines. #236 explains each audio measure that reads worse, or leaves it open: Phoenix's bands and some contract onsets.

### Every sound family plays at MAME's level, from its routes ([#234](https://github.com/benbruscella/mamekit/issues/234))

**For players:** Most machines change level, and most now match MAME: with contract input, 51 of 70 measured scenarios are within 1 dB, up from 8. Many get louder, some by a lot: Frogger and Scramble by about 16 dB, Moon Patrol by 13. Some get quieter: Joust and Defender by about 6 dB, NES games by about 4. Frogger, Scramble, 1942, Popeye and Kung-Fu Master now play through their real analog sound circuits, so their filters, and the snare and hi-hat that Kung-Fu Master's AY noise makes, come from the board's own netlist. Gyruss and Moon Patrol play through their discrete networks the same way.

**Under the hood:**
- Every `*_MASTER_GAIN` and the `masterGain` capability are gone, along with the engines' own rescaling: the SN76489's division by chip count, the DAC's and AY's division by their total route gain, the AY's doubled swing and the NES APU's `OUT_GAIN`. Each engine now outputs what its MAME stream does, and only routes set the level.
- `src/mame/netlist-compiler.ts` compiles MAME's netlist language, and `netlist-solver.ts` steps the result: sparse LU per solver group, backward Euler, and Newton only where a diode or transistor is. Kidniki, the largest here, took 6.5 us a sample on the development Mac with a MAME sweep running. The solver is hand-written but generic, and pinned in `HOST_BOUNDARIES`. Mario's netlist isn't compiled: its VCOs and TTL need a digital simulator, and it had no master gain to delete.
- The netlist takes each AY sample at the AY's own time, as MAME's `SAMPLE_RATE_INPUT_ADAPTIVE` inputs do, and each solver group keeps its own clock with MAME's `change_state` (old value, new value 1 ns later). Averaging the AY's resistances down to 48 kHz first had cut fast noise by more than 10 dB, which left Kung-Fu Master dull and without its snare and hi-hat. `npm run test:netlists` now checks every compiled netlist against MAME's own `nltool`, built from the MAME checkout: all five are within 0.2 dB in every band. On this Mac, sound for real play now takes 37% of real time on Kung-Fu Master and 28% on Scramble. The acceptance harness no longer counts sound rendering in a game's emulated fps, because the browser renders it on the AudioWorklet's own thread, and it prints the sound's share of real time beside the fps.
- An AY plays the table its `set_flags` selects (`sound.chipOutputs`), including `AY8910_RESISTOR_OUTPUT`'s MOSFET table.
- `reset_routes` and `add_route` in a derived configuration now take effect, down through a device's own config (Popeye's netlist, Q\*bert's DAC at 0.20). A route through a chip's owner or an RC filter takes that device's route too, a stereo target's route counts half, and a Spectrum AY card's base config joins the machine.
- Every compiled mix, the netlist and DAC paths included, clamps its raw sum to full scale, where MAME's speaker stage clamps to 16 bits. Without it Bank Panic read 5 dB over MAME. With it Kung-Fu Master moves from +3.1 to +2.5 dB, and Popeye, Scramble and Time Pilot, which also reach it, stay within 0.25 dB.
- `DISCRETE` lowering drops nodes that reach no output and adds `DIVIDE`, `RCFILTER`, `RCFILTER_SW` and data inputs, which retires the linear mixer path. Qix's `fullScale` normalization is gone, and a YM2610's three MAME outputs map to the engine's channels.
- 41 acceptance contracts changed, in sound values only: no checkpoint's picture or state hash moved. `tools/compare-audio.mjs` reports peaks.
- Against the `ad2b8f85` MAME 0.289 baseline, pixels and RAM are `same` on all 70 scenarios. 24 read worse on some audio measure, and #234 explains them.

### Kept ROM sets are checked against what a machine now requires ([#232](https://github.com/benbruscella/mamekit/issues/232))

**For players:** If a machine's requirements have changed since this browser kept its set, and the set no longer meets them, the set is cleared and the drop screen says why. Try web search there also fetches sample sets, so Carnival with a kept ROM can now reach its samples. Sets kept before this are checked once on their next boot, and any that doesn't fully match is deleted from the browser, including any kept ROM for Carnival, Congo, Panic, Q\*bert or Zaxxon whose sample set isn't kept. A set kept after this stays until the requirements change, even without its samples or short of a chip.

**Under the hood:**
- `RomRecord.requires` records the machine's dumped chip CRCs and sample sets when a set is kept, and `clearOutdatedRomSet` compares them at boot. A mismatch alone doesn't clear a set, or a set accepted short would be asked for on every boot.
- Media slot and card firmware don't count as requirements, so a C64 tape title's kept set survives a disk title, which asks for `c1541.zip` alone.

### YM2151 boards play at MAME's level ([#230](https://github.com/benbruscella/mamekit/issues/230))

**For players:** Thirteen machines with a YM2151 change level. Most get about 3 dB louder, matching MAME. On Gauntlet, the music comes down against the voice and effects, which were about 6 dB too quiet beside it. Marble Madness's music is about 2 dB quieter.

**Under the hood:**
- The YM2151 family's master gain of 0.7 is gone, because MAME's mix has nothing like it. `streamLevel`, which only existed to climb back above it, is gone too.
- A YM2151 route to one channel of a stereo target counts half, and so does a K053260 on one, because the browser plays one channel, the average of MAME's two.
- Goldens are measured before the master gain, so only Gauntlet, Marble Madness, The Simpsons and TMNT re-recorded.

### Machines with sample sets play the real recordings ([#228](https://github.com/benbruscella/mamekit/issues/228))

**For players:**
- Zaxxon, Space Panic, Congo Bongo, Carnival and Q*bert play MAME's recorded samples instead of invented tones, from the sample set you add, kept only in your browser. Zaxxon, Space Panic and Congo Bongo now match MAME's level to within 0.2 dB.
- A machine without its set runs as MAME does, silent on those channels, and its page and details say which set is missing.
- TMNT's title music is now decoded from MAME's source and matches MAME's level.

**Under the hood:**
- `samples.cpp` compiles whole as a stream device, because a driver reads `playing` back. `GeneratedSamplesCore`, its copy in `sn76489-compiler.ts`, the OPM worklet's raw player and the `synthesized-samples` limitation are deleted.
- The stream mixer renders a device with several streams channel by channel, each at its recording's rate, through MAME's `audio_resampler_lofi`.
- Sample sets reach the board as `BoardConfig.samplePath`, read through a host `emu_file`. `flac_decoder` is answered in `runtime/sample-path.ts`, since libFLAC is no MAME source. Sets count towards machine identity.
- A driver init's helper that writes driver state runs as a start handler, and a bundled library's free function lowers as a handler (`ymfm::decode_fp`).
- A board handler's default argument no longer loses its parameter: `int length = 1` was read as a parameter named `1`.
- Beside a stream, the DAC and SN76489 mixes sum at their routes' gains. A samples stream comes in above the YM2151's master gain.

### Per-cycle device timers cost a little less ([#226](https://github.com/benbruscella/mamekit/issues/226))

**For players:** Nothing visible. NES carts with a per-cycle IRQ timer run slightly faster, and Lagrange Point already plays at a solid 60 fps in the browser on an M3 Pro.

**Under the hood:**
- A timer that isn't due leaves `IrTimer.tick` at once, the round no longer allocates a closure to find the soonest timer, and the attotime carry has a fast path. CPU time against `main`, three runs each: gradius2 73–75 to 76–80 fps, Lagrange Point 51–52 to 52–53, `smb1` unchanged within noise. No golden changes.
- Lagrange Point's contract floor stays at 20 fps, because the 30 fps goal is dropped. Its contract takes about 25 fps on a CI runner, estimated from its duration, and the floor guards the test run rather than play.
- Merging the rounds no processor runs in is ruled out: bounded by the next other timer, it took rounds from 30,000 to 20,000 a frame, gained nothing on gradius2, and changed Lagrange Point's `writeHash`.

### The frame runner keeps MAME's attosecond time ([#220](https://github.com/benbruscella/mamekit/issues/220))

**For players:** Many arcade machines stay closer to MAME for longer: Donkey Kong's main CPU now runs instruction for instruction with MAME's for at least the 60 frames checked, and Space Invaders' memory matches at every frame compared. Marble Madness drifts further from MAME in its attract demo and in play, and its sound in play is further off.

**Under the hood:**
- Round bases, targets and each processor's local time are whole attoseconds (`src/runtime/attotime.ts`), with cycles worked out as `timeslice()` does, `m_divshift` included. A time is two doubles updated in place: a frame is past what one double holds exactly, and a BigInt would allocate on every round.
- Each screen's `m_frame_period` is in the IR (`execution.screen.frameAttoseconds`), from its `set_raw` or `set_refresh_hz` values. Lines fall at `frame base + index * m_scantime`. This is the only semantic change: with the field removed, all 92 boards match their previous hashes.
- `vpos()` and `hpos()` add MAME's half pixel before dividing, because whole cycles can leave a processor attoseconds short of a line.
- Device timers still keep floating-point seconds, so a round bounded by one allows 16 attoseconds either way (`TIMER_SLOP`).
- dkong's Z80 trace is identical to MAME's across all 60 traced frames (305,910 instructions), past frame 8's NMI where the previous build parted from it.
- Against the `105af76f` MAME 0.289 baseline, 24 of 107 scenarios are worse on some measure. Marble, Rampage, Spy Hunter and Frisky Tom were run old against new: each first differs from MAME at the same frames, so what changed is the drift after it. Pengo's and Gun.Smoke's RAM first differ earlier, by one byte, while their totals fall (Pengo's from 6,285 bytes to 31). The goldens in 88 files are re-recorded with this evidence, C64 and C64P included.
- Oracle and baseline MAME runs set `SDL_VIDEO_DRIVER=dummy`. Under `-video none`, SDL's Cocoa video still gave each process a window and took the cursor on a Mac. `compare dkong marble` under it is `same` on all five measures. `--watch` keeps its real window.

### Hosted MCUs and DSPs run in MAME's round ([#222](https://github.com/benbruscella/mamekit/issues/222))

**For players:**
- Xevious no longer resets itself in a loop: its pictures match MAME at every checkpoint.
- Galaga and Dig Dug play as MAME does: the main CPU's traffic with their Namco I/O chips matches MAME byte for byte.
- The Simpsons' sound CPU no longer halts.
- Pole Position's speech chip boots as MAME's does, so its speech no longer plays out of step with the game.

**Under the hood:**
- The Namco 5x MB88s, the 68705 and the TMS320C10 run as round processors beside their host on every board without a perfect quantum. One held in reset eats its slice.
- Rounds end at the soonest device timer (`min(base + quantum, next timer)`). A timer armed mid-round that becomes the soonest aborts the running slice.
- A round device measures the timers it arms from the round's base, as MAME's `machine().time()` does. The next round fires any that are overdue first, and a periodic timer catches up the periods it missed.
- `synchronize()` work runs at its posting time, and every device defers it.
- NMI is a level line, and `cycles_to_attotime` is bound.
- Every cycle-to-time conversion uses MAME's truncated `HZ_TO_ATTOSECONDS(clock)`.
- A round asks only the devices that own a timer for the soonest one; asking every device cost Lagrange Point a quarter of its frame.
- Lagrange Point's speed floor drops to 20 fps. Its VRC IRQ timer fires every CPU cycle, as MAME's does, so it runs about 30,000 rounds a frame and reaches 27 fps on a CI runner. Running the rounds in which no processor runs as one is #220.
- `time_until_pos` keeps MAME's half-pixel "already passed" rule, which ends Metal Slug's intermittent timer runaway.
- Against the `9b12e8fc` MAME 0.289 baseline, 18 of 36 scenarios are worse on some measure.
  - Xevious's and Wardner's contract runs were bad MAME-side recordings: rerun directly, both match MAME's input on every frame and land within 0.3 dB.
  - Each of the rest first diverges from MAME on the same frame as `main` does, so they are drift.
- Better:
  - Xevious's RAM differences fall from 173,790 bytes to 13,581.
  - Arkanoid becomes pixel-exact at 300, 900 and 1500.
  - Galaga, Pole Position, Venture and Wardner come closer on RAM.
  - Game Boy Tetris's audio comes closer.
- The C64 and C64P goldens change only with the truncated cycle time (an A/B build without it passes). No MAME baseline covers them yet; recording one is #220.
- Every changed acceptance golden is re-recorded.

### A MAME baseline for the eight machines #219 re-recorded without one ([#221](https://github.com/benbruscella/mamekit/issues/221))

**For players:** Nothing visible.

**Under the hood:**
- Gauntlet, Juno First, Marble Madness, Mortal Kombat, NBA Jam, Rampage, Shinobi and Spy Hunter have a MAME 0.289 baseline, recorded from `main` at `d4dcb02b` into `.oracle/baseline/d4dcb02b/`. Their goldens changed in #219 with nothing to compare them against; later scheduler work (#220, #222) is judged against this.
- Against the older `090275cf` baseline (#204), Mortal Kombat, NBA Jam and Shinobi are unchanged, and Gauntlet's, Marble Madness's and Rampage's RAM is closer to MAME's.
- Spy Hunter's attract mode is silent where MAME's plays sound (-39.5 dB), as it already was in `090275cf`. It plays with input.

### Scheduler rounds follow MAME's rules: the machine's quantum, whole cycles, configuration order ([#217](https://github.com/benbruscella/mamekit/issues/217))

**For players:**
- Donkey Kong's main CPU now runs instruction for instruction as MAME's does through its first seven frames, sprite DMA included, and Donkey Kong Junior's RAM first differs from MAME's at frame 11 instead of 8. Wonder Boy's RAM and Bubble Bobble's pictures are closer to MAME's.
- Seventeen machines' attract modes shift slightly: Bubble Bobble, Double Dragon, Donkey Kong, Donkey Kong Junior, Gauntlet, Gyruss, Juno First, Marble Madness, Mortal Kombat, NBA Jam, Rampage, Shinobi, Spy Hunter, Up'n Down, Venture, Wardner and Wonder Boy.

**Under the hood:**
- A round runs processors in configuration order, and a device suspended for the round (`suspend_until_trigger`) after the active ones, as MAME's `rebuild_execute_list` does. Donkey Kong's 8257 waits behind the sound CPU, and runs between the CPUs once a request releases it.
- Each processor runs whole cycles, and one left short of the target ends the round there for the ones after it (`target = max(m_localtime, m_basetime)`). A processor that left a round early runs only to the next round's target, from where it stands: Rampage's Z80 had run 325 owed cycles in a one-cycle round, and its sound board lost a nibble and fell silent.
- No round is longer than the machine's `set_maximum_quantum`. The parked-core stand-in for it is gone.
- A `perfect_quantum` window is rounds of MAME's perfect interleave, not one instruction at a time. `execution.executeDevices` lists every device with a `device_execute_interface` and its `execute_min_cycles()`, read from its class's own source (`mameExecuteFacts`); the 6805's comes from the device at run time.
- A bus master runs in the round like any execute device. The 8257's every DMA byte now lands on MAME's cycle.
- The quantum and the window's interleave apply only where every device that executes is in the round. Xevious, Galaga, Dig Dug, Arkanoid, Elevator Action and Wardner host MCUs on device time, which lose their handshakes in shorter rounds, so they keep their rounds until those MCUs are scheduled.

### The Intel 8257 DMA compiles from MAME, and waits for its trigger as MAME's does ([#216](https://github.com/benbruscella/mamekit/issues/216))

**For players:**
- Donkey Kong's and Donkey Kong Junior's sprite DMA now starts one scheduler round after the Z80 grants the bus, as MAME's does. Their attract mode and sound change; the comparison against MAME 0.289 is pending.

**Under the hood:**
- `compileI8257` and its seven hand-restated methods are deleted. `i8257.cpp` compiles whole: 38 methods, 0 diagnostics.
- `struct { ... } m_name[N];` is an array of N structs. The bound was dropped, and the struct's fields leaked out as members of the device.
- `suspend_until_trigger`, `trigger` and `abort_timeslice` lower for any device that executes. Suspension changes take effect at the next round start (the frame runner's `onRound`, MAME's `apply_suspend_changes`). A suspended device that eats cycles is charged its slice without running, and an abort throws away the rest of the running device's slice. A device's own method of the same name still wins.
- `machine().scheduler().abort_timeslice()` ends the executing processor's slice. It had run the delivered processors for a 4096-cycle burst.
- MAME baselines and comparisons move from `.cache/oracle/` to `.oracle/`, so `npm run clean:all` no longer deletes them.

### The Z80 DMA compiles from MAME, and a bus master holds the Z80 as MAME's does ([#214](https://github.com/benbruscella/mamekit/issues/214))

**For players:**
- Mario Bros. plays and sounds as it did, and compares the same against MAME 0.289 on every measure.
- Donkey Kong and Donkey Kong Junior stop their Z80 while the sprite DMA copies, as the real boards do. Their sprite transfers now happen at MAME's instants, and their played-through pictures are closer to MAME's.
- Every machine's VBLANK interrupt arrives when MAME's does, a scanline sooner than before. Against MAME 0.289, Mr. Do!'s and Popeye's RAM match at every frame, Congo Bongo, Donkey Kong Junior, Rampage, Rygar and Zaxxon gain exact frames, and Xevious goes from 32,611 differing pixels to 596.

**Under the hood:**
- A line's frame events (`screen_vblank`, scanline TIMERs, `set_vblank_int`) fire before the processors run that line, where MAME's timer expires; they fired after it. Donkey Kong's frame-5 divergence was this, not its Z80: its first three NMIs now land on MAME's cycle.
- The hand-written Z80 DMA in generated-board.ts is deleted. `z80dma.cpp` compiles as an ordinary device: its sequencer, clocked by its own 4 MHz timer, plus search, RR/WR decoding, `rdy_w` through `synchronize()`, and the daisy-chain interface.
- An in-class method that returns a reference to a member is inlined as a function-like macro, and a `#define` naming one expands. The DMA's every register (`WR0` is `REG(0, 0)`) had lowered to a bare name reading 0.
- Pointer minus pointer gives the count between them in the interpreter's compiled `-`, as `evaluate()` already did.
- `Z80_INPUT_LINE_BUSREQ` lowers to a `busreq` pin the core answers itself, numbered from its header. The board no longer holds the CPU and acknowledges for it.
- A core whose service block hands back its slice parks. It looks again at the next device-timer expiry, bounded by the machine's `set_maximum_quantum`, which is now lowered. The I8257 (Donkey Kong), the Z80 DMA (Mario) and the Taito SJ MCU (Elevator Action) share this path.
- The `halt` pin no longer fires `busack_cb`. MAME's INPUT_LINE_HALT acknowledges nothing.
- `DEVICE_TYPE_BRANCHES` loses `Z80DMA`.
- Mario's one-byte RAM difference at frame 19 is explained in ARCHITECTURE. MAME's Z80 stops mid-instruction at a frame boundary, and ours finishes the instruction first.

### POKEY compiles from MAME, engine and register reads both ([#200](https://github.com/benbruscella/mamekit/issues/200))

**For players:**
- Missile Command's sound and picture are closer to MAME's.
- Centipede plays at MAME's level; it was 11 dB quiet.
- Battlezone still lacks its engine, shell and explosion sounds, which come from a discrete network that isn't converted yet.

**Under the hood:**
- The hand-written POKEY engine, its main-thread read mirror (RANDOM, KBCODE, POT, status) and `pokey-compiler.ts` are deleted. POKEY is an ordinary compiled stream device: sound kind `stream`, or `stream.pcm` into the YM2151 worklet beside it.
- A non-CPU `device_execute_interface` device runs after the CPUs in each round, as MAME's scheduler does. Perfect-quantum boards, hosted processors and bus masters keep the old delivery.
- `machine().scheduler().synchronize(...)` compiles. Struct methods compile. Bank-device ranges get device handlers.
- `constexpr` helpers such as `RES_K` and `CAP_U` expand in device configuration.
- The frame runner rounds a line-fraction carry a hair up before taking whole cycles. 13.9999… had run 13.
- A DISCRETE device no longer takes the board's sound plan from a stream device.
- The stream worklet takes only `*.pcm` writes as samples.
- Emitted code subscripts local C arrays directly, keeps never-escaping constant integer arrays as plain arrays, and calls allocated struct-array elements without probing them.

### Eleven device forks become ordinary devices, and the dead System 16B code goes ([#203](https://github.com/benbruscella/mamekit/issues/203))

**For players:** Nothing visible. Every affected machine compares the same against MAME 0.289 as before.

**Under the hood:**
- Eleven `SPECIALIZED` compile functions are deleted, and those devices compile from MAME's source as any device does: the three input mergers, LATCH8, PIT8253, MOS6532, K051960, K052109, Lady Bug's video, the M68705P5 and Midway's T-Unit video. Five of the forks covered a gap the compiler had since closed.
- A function template is instanced wherever the machine names it: the boards' machine config (`set_clk<0>(...)`, which the graph now keeps as `set_clk_0`), calls through the device's finder, and qualified names in maps and callbacks. An XTAL parameter is its frequency, and an XTAL overload no longer shadows the arithmetic one it forwards to.
- The constructor chain chooses overloads by type, carries brace lists and map constructors down as text, and builds struct members and mapped device spaces from them. The 6805's `m_params` and internal map come from there.
- The body of a constructor that has a brace-list argument or a brace member initializer was read from the wrong brace, which hid every initializer after it.
- A device that only lowers after the C preprocessor is detected by its source including a non-header file, and is preprocessed when it does not lower as written.
- File-scope `src/emu` enums such as `DRAWMODE_*` reach the devices that name them. `evalExpr` evaluates unsigned casts (`~u32(0)`) and integer literal suffixes (`1U`).
- A scoped enum's enumerators are numbered within their own enum: the 6805's `addr_mode::IX1` had taken the disassembler's `md::IX1`.
- A keyword is never a member name. `protected:` before an anonymous enum had made a member called `enum` in eleven devices.
- A device whose `device_start` reads callbacks or tilemaps starts once the board has bound them. LATCH8 had never forwarded a write; the fork's forced `m_has_write` hid it.
- Deleted as dead:
  - `system16b-layers`, the `SEGA_SYS16B_SPRITES` board branch, and generated-video.ts's only `SEGA_SYS16A_SPRITES` branch;
  - the `MOS6532` register decoding in generated-board.ts, with its regex fallback, since all three RIOT boards already reach MAME's `ram_map`/`io_map`.
- The guard lists shrink:
  - `SPECIALIZED_COMPILERS` from 17 to 6;
  - `REPLACED_METHODS` by 5;
  - `DEVICE_TYPE_BRANCHES` by 3;
  - `DIRECT_SCREEN_SHAPES` by 1.
- `oracle:baseline compare` no longer calls an unchanged wrong-size picture worse (`Infinity - Infinity` is NaN).

### ZX Spectrum cartridges load under MAME's region name, and candidate contracts run where a failure is seen ([#208](https://github.com/benbruscella/mamekit/issues/208))

**For players:** Nothing visible. Interface 2 cartridges such as Jetpac already played in the browser.

**Under the hood:**
- A declared `std::string`, and a cast to one, was narrowed to a number, so `device_generic_cart_interface::rom_alloc` named every generic cartridge's ROM region `"0"`. A `std::string` now keeps its text.
- `append`, `c_str`, `data`, `size`, `length` and `empty` are lowered in the interpreter and in device codegen (`runtime.stringMethod`). `append` stores the new text back into its receiver.
- The tracing stripper took `logerror(...)` but left its receiver, so `device().logerror(...)` became `device().TRACE_NOOP()`, a member call nothing answers. The receiver now goes with the call.
- `tag()` on a card's child answered the slot's tag. It now answers the device's own, so the Interface 2's cartridge ROM is `exp:intf2:cartslot:cart:rom`, as MAME names it.
- `npm run test:candidates` runs every candidate contract locally, and CI runs it only when started by hand: on a PR the job shows as skipped. The matrix takes `--timeout <minutes>` for contracts longer than its 5-minute cap. The Spectrum cartridge had failed the strict harness unseen since #182, because nothing ran candidates. CI's MAME checkout gains the Spectrum software lists, so CI generates the Spectrum with its shelves as a local build does.
- The ZX Spectrum and Spectrum 128 goldens are re-recorded. They were already stale before this change.

### The MAME oracle compares Galaxian, Scramble, Frogger, Jump Bug, Zig Zag, Tutankham and Juno First at MAME's own screen scale ([#207](https://github.com/benbruscella/mamekit/issues/207))

**For players:** Nothing visible.

**Under the hood:**
- MAME draws these screens 3x wider than the board's 256 pixels (`GALAXIAN_XSCALE`), so every frame the oracle compared was a size mismatch. It now repeats each of our pixels 3 times along the board's horizontal axis, after rotation, and compares at MAME's resolution.
- The factor comes from `scaledScreen` against MAME's `-listxml`, never from the pictures, so a plain width error is still a size mismatch. MAME's picture is never shrunk, which would average away its sub-pixel stars.
- Run reports and the baseline record `pixels.scale`, and the side-by-side PNGs show both pictures at MAME's size.
- The 7 machines' pixels were re-taken into baseline `090275cf`. Frogger, Juno First and Zig Zag with no input are pixel-exact against MAME. In Galaxian's checked frame, every differing pixel is a star.

### A MAME baseline for every contract scenario, and a command that judges a change against it ([#204](https://github.com/benbruscella/mamekit/issues/204))

**For players:** Nothing visible.

**Under the hood:**
- `npm run oracle:baseline -- record` runs every contract scenario through `tools/mame-oracle.ts` twice. The first run has no input and measures pixels, RAM and audio. The second has the contract's own input and measures pixels and audio. That is 107 scenarios of 92 targets, taken from the contracts rather than listed by hand.
- Results go to `.cache/oracle/baseline/<commit>/`, together with each step's arguments and the commit, `src` tree, MAME, Node and dist build that produced them. No oracle run or generation writes there.
- `compare <targets>` re-runs the stored plans and says better, same or worse for each of five measures. It exits 1 when any is worse. `show` lists every scenario that could not be measured, and why.
- `tools/mame-oracle.ts --audio` records MAME with `-wavwrite` and sets that against our own capture, so the audio heard is the run's own input and title. `--out` writes one invocation's runs to their own file.
- MAME gets its sample sets from `.data/samples` (`-samplepath`), as it gets its sets from the library, never from a `mame.ini`. `record <targets> --redo <measures>` re-takes measures by name when MAME's reference changes.
- RAM ranges taken from the board now leave out a processor that a boot lacks. A C64 tape, cartridge or quickload leaves the 1541 out, and the oracle refused those runs.
- `compare-audio.mjs` writes `compare.json`. `compare-game-audio.ts`:
  - takes `--scenario`;
  - loads candidate contracts;
  - gives MAME the scenario's cartridge. Before, `nes` booted Super Mario Bros. 3 on our side against an empty MAME slot.

### Every piece of hand-written hardware pinned by name, apart from the host ([#201](https://github.com/benbruscella/mamekit/issues/201))

**For players:** Nothing visible.

**Under the hood:**
- `src/runtime/architecture.spec.ts` declares `HOST_BOUNDARIES`, with a reason for each entry: the `SCREEN` and `VECTOR` hosts (moved out of `DEVICE_TYPE_BRANCHES`), the shared stream worklet and the offline probe's resampler.
- Three new exact, shrink-only lists cover what no guard did:
  - `REPLACED_METHODS`: the 25 `replaceMethod` sites in `src/hardware/device/extract.ts`;
  - `SPECIALIZED_COMPILERS`: the 17 types compiled by their own function;
  - `HAND_WRITTEN_ENGINES`: 81 classes in `src/hardware` and in the compilers' emitted worklets.
- An added entry fails the spec with its name, and so does a removed one until it is deleted from its list.
- ARCHITECTURE's "What is still hand-written" cites these lists as its source of truth. #178 is done when all five are empty.

### The oracle replays every contract in MAME, and four of the gaps it found ([#198](https://github.com/benbruscella/mamekit/issues/198))

**For players:** Spy Hunter's picture is no longer drawn 16 lines low: its text layer now has MAME's scroll, because the machine's own video start finally runs. A cabinet toggle switch (Defender, Joust and Robotron's Auto Up / Manual Down, Pole Position's gear change) takes effect a frame after it is pressed, as on MAME. Centipede's, Marble Madness's and Missile Command's reversed trackball axes, and the ColecoVision's driving wheel, roller and Super Action slider, start where MAME's do. Donkey Kong and Donkey Kong Jr. now run their video start, as do Centipede, Crush Roller, Ms. Pac-Man, Pengo and R-Type.

**Under the hood:**
- `tools/mame-oracle.ts --input contract` now replays all 102 contracts. Analog controls (pedal, paddle, stick, dial, trackball, light gun) are given to MAME as the value our port read each frame (`InputRecorder`), not as key presses. MAME 0.289's `analog_field::set_value` override is read at once and replaces the whole port, so analog values keep their frame, and `oracle.lua` refuses an analog field that shares its port.
- Every run now compares what both sides' ports read on every frame.
- `oracle.lua` survives MAME rerunning its autoboot script after every reset.
- Our side counts frames on through a reset, which resets the board's frame counter but not MAME's. Joust and Robotron are pixel-exact against MAME through their reset.
- MAME snapshots use `-snapview native`.
- `KeyboardInput` shows a toggle's flip at the next frame boundary (MAME's `update_defvalue` runs before the fields update).
- A `PORT_REVERSE` relative field starts at its mask, because MAME reverses x to ~x.
- `IPT_DIAL` honours `PORT_REVERSE`.
- `MCFG_VIDEO_START_OVERRIDE` and `MCFG_MACHINE_START_OVERRIDE` are read through the base configs a machine config calls.
- `VIDEO_START_CALL_MEMBER(x)` lowers to a call of `video_start_x`.

### The Z80 CTC compiled from MAME, and IM 2 vectors through the Z80's daisy chain ([#181](https://github.com/benbruscella/mamekit/issues/181))

**For players:** Rampage's attract demo stays with MAME's for longer. It used to run two frames ahead of MAME's and drift from about frame 600; now it keeps MAME's frame, and at frames 600 to 1200 it differs from MAME's picture by a tenth to a quarter as many pixels as before. Spy Hunter plays as before.

**Under the hood:** The Z80 CTC used to be hand-written twice: `compileZ80Ctc` replaced ten of MAME's methods, and a runtime model in `generated-board.ts` advanced its timers once a scanline and handed the CPU its vector. Both are gone, and `Z80CTC` is off `DEVICE_TYPE_BRANCHES`. `z80ctc.cpp` compiles as it stands, with its four `z80ctc_channel_device` children, their `emu_timer`s and the daisy-chain methods. Every gap this exposed was general and silent:
- A `required_device_array` builds one child per element, tagged from its finder's format (`ch0` to `ch3`).
- `device_add_mconfig` runs once at generation, so `m_channel[ch]->m_index = ch` numbers the channels.
- A child handle exposes the child's members as well as its methods.
- `DEVICE_SELF_OWNER` finds the owner, and a device answers `clock()` and `clocks_to_attotime` to whatever holds it.
- A child added with no clock has clock 0, as in MAME.
- A reset runs `device_reset`, then the children, then `device_reset_after_children` and `interface_post_reset`.
- A namespace-scope `const uint8_t Z80_DAISY_INT = 0x01;` is read as a constant. Unread, it was 0, so no daisy device could raise an interrupt.

That reset order now runs the Game Boy cartridge slot's `device_reset_after_children` too. All it does is log the cartridge header, but it reaches three calls MAMEKIT cannot answer yet: `machine().disable_side_effects`, `cartheader::checksum` and the device's `memregion`. These are listed as known gaps for `gameboy`. A base call to one of `device_t`'s empty lifecycle defaults is declared as such in `framework-calls.ts`.

The Z80 now compiles `z80daisy.cpp`'s chain walk. The machine's `set_daisy_config` table, which for MCR sits in `mcr_m.cpp`, becomes the CPU's `daisyChain` in the IR. The board links the chain as `daisy_init` does, so the core takes its IM 2 vector from `z80daisy_irq_ack()` and signals RETI to the chain. A call through a pointer local (`intf->z80daisy_irq_ack()`) used to be emitted as 0 and is now a call.

### Sound writes timed by the processor that makes them, and Gauntlet's mixer, speech and POKEY as MAME has them ([#196](https://github.com/benbruscella/mamekit/pull/196))

**For players:** Mat Mania's sampled bell and count and Gyruss's drums and voices are clean again, where they had been a noisy smear. Gauntlet's speech is no longer harsh: it matches MAME's brightness while it speaks. The click when Gauntlet's sound board leaves reset is gone, and the game's own volume settings for its music, effects and speech now apply. POKEY sound effects in Gauntlet, Marble Madness, Missile Command, Centipede and Battlezone no longer fold ultrasonic tones back into the audible range.

**Under the hood:** A sound write was stamped with the progress through the whole scheduler round, so a round of several lines squeezed its writes into its last line, and some ran backwards (37 games). `GeneratedFrameRunner.runningFrameLines` now gives the running processor's own position from the frame's origin, including where a slice overran to, and `frameLines()` adds the cycles of the current instruction, as MAME's `machine().time()` does. No DAC writes run backwards any more in Mat Mania (4.4% before) or Gyruss (0.22%). `ALL_OUTPUTS` resolved to nothing and read as 0; it is now 65535, from `emu/disound.h`. The OPM worklet, which had no `set_output_gain` handling at all, scales a YM2151's outputs and an auxiliary device's route gain. MAME's default stream resampler, `audio_resampler_lofi` from `src/emu/resampler.cpp`, is now emitted once as a shared piece (`src/mame/lofi-resampler.ts`). The POKEY's 1.79 MHz stream and the TMS5220's 8.1 kHz speech both go through it, instead of keeping one sample in 37 and holding each sample. The OPM worklet's other sample-and-hold devices (OKI, K007232 and others) still hold, and are next.

Mortal Kombat and NBA Jam: two silent mis-lowerings. `sizeof(mk_prot_values)` on a file-scope table the compiler folds into its handlers came out 1, so the protection chip's search saw one entry; a folded table now keeps its size. `uint16_t m_shiftreg[(8 * 512 * sizeof(uint16_t))/2]` did not evaluate as an array bound and the TMS34010's shift register was one word, so the row transfers that clear video RAM copied nothing; a bound written with `sizeof` of a fixed-width type evaluates.

Qix: the second framebuffer recogniser is gone. The MC6845 draws the screen through the driver's row callback (`MC6845_UPDATE_ROW` and its sibling macros are parsed as the methods they declare), a device may draw the screen of a driver that has a `video_start`, and `palette_device::pens()`, `read8` and `write8` answer for a driver handler.

Inputs: `PORT_IMPULSE(n)` is lowered and applied once a frame as `ioport_field::frame_update` does.

Time. `vpos()` is the running processor's own position in a one-line round too (Defender's video counter read on the cycle a line began). A settle at a line's end never carries the device clock past a timer some processor has not reached (NBA Jam's YM2151 timer against its sound 6809). A comparison of two attotimes is attotime's operator in every device and holds to the picosecond on seconds in doubles (the YM2610's busy flag ending on the cycle Metal Slug's Z80 read it). The driver's `time_until_pos` at power-on is measured from line 0 (Missile Command's 32V interrupt). A standalone round device (a POKEY) runs where MAME's timeslice ends, at a timer, a synchronize or the quantum, and not at each line this schedule stops on; a driver timer firing catches it up.

Memory. A `memory_share_creator` in the driver class is a share of the size its constructor gives (Missile Command's video RAM, now compared). An `install_ram` handed a RAM device's `pointer()` is that device's storage (the 48K Spectrum's 0x5b00-0xffff). A derived machine config's calls on a device its base built are evaluated in the derived class, and `config.replace()` drops what the base had set: the Spectrum 128's ULA had the 48K's screen area, a line lower.

## 2026-10-25 23:13 AEDT · `8ae66b11` · [#193](https://github.com/benbruscella/mamekit/pull/193)
### Node 26.12.1, and no catch on the emulation path hides an error

**For players:** Nothing visible.

**Under the hood:** `.nvmrc` moves from Node 26.8.1 to 26.12.1, which takes V8's fix for object literals sharing their double fields under Maglev OSR (nodejs/node#66457), with `@types/node` ^26 and Playwright 1.64 to match. Two catches on the emulation path no longer swallow errors: a cartridge whose installer throws (a stack overflow included) used to carry on half-mounted, and the save-state walker turned any setter error into a "cannot assign" diagnostic. `installSlotCard` now checks for an installer by presence, and only a TypeError counts as a refused slot. The non-determinism in [#190](https://github.com/benbruscella/mamekit/issues/190) is narrowed to V8, not fixed: a whole contract fits in a 75 KB stack, the emulation path has no clocks, randomness or threads, and Bubble Bobble still diverged once and crashed natively twice in 50 runs.

## 2026-10-25 21:36 AEDT · `938a8466` · [#192](https://github.com/benbruscella/mamekit/pull/192)
### PlayStation pads: Sony's names, console Select and Start in order, and a DualShock 4 on the home page

**For players:** A DualShock 4 or DualSense is recognised by name, and the control legend shows the buttons as Sony prints them: □ △ ✕ ○, L1/R1/L2/R2 and Share/Options. On the NES and Game Boy, a pad's Select and Start buttons are now Select and Start, in that order. The home page's Controllers section has a "Wireless" card with a drawing of a DualShock 4 and pairing steps.

**Under the hood:** `gamepad.ts` detects Sony pads by USB vendor id `054c` in the Chrome/Safari and Firefox id formats. Where the browser gives no ids, as Chrome-family browsers on macOS 26 do, it detects them by the bare name `Wireless Controller (STANDARD GAMEPAD)`; a pad that carries ids is never taken for Sony by name. `IPT_SELECT` maps to standard button 8 and `IPT_START` to 9, and the arcade cabinet rule for `IPT_START1`/`IPT_COIN1` is unchanged. The home page's drawing takes its labels from the same table the gamepad poll uses.

## 2026-10-25 19:06 AEDT · `d8d5ce68` · [#191](https://github.com/benbruscella/mamekit/pull/191)
### NES VRC7 sound: ymfm's OPLL compiled from MAME

**For players:** Konami VRC7 cartridges play their FM music: Lagrange Point is heard, with its music starting at the same moment as in MAME. A VRC7 cartridge asks for `ds1001.zip`, the chip's instrument ROM that MAME also requires, the way the ColecoVision asks for its BIOS. No other cartridge asks for it.

**Under the hood:** The DS1001 (a Yamaha OPLL) compiles from MAME's bundled `3rdparty/ymfm` library with no diagnostics, and matches a native clang build of ymfm on all 46,100 samples of a register script. The device compiler gained class templates compiled per instance, held objects built by their own constructors, `using` aliases across classes, reference and `mutable` members, class constants that shadow the flat cross-file table, and non-const reference arguments that write back. A reference bound to a call's result is now evaluated once; as an l-value it re-ran `output->clear()` on every read, so only the last channel was heard. A device child that does not lower is now reported instead of vanishing (18 in a clean build). Lagrange Point runs at 81 fps in the Node harness with music playing, up from 29. The app's `tsc` check now declares JSON imports opaque, because inferring the generated IR's literal types took the clean build past its 8 GB heap.

## 2026-10-25 09:48 AEDT · `5a907b2a` · [#189](https://github.com/benbruscella/mamekit/pull/189)
### NES part 3: MAME's power-on origin on every board, and 314 of 344 NES boards pixel-exact

**For players:** Every machine now starts its first frame where MAME does, at the start of VBLANK, and presents each frame at MAME's snapshot instant. Sound writes are no longer stamped out of order where the frame wraps past line 0, which had garbled Gyruss and Mat Mania. On the NES, the G-101, JF-24 and TQROM boards and the bottom line of the picture now match MAME. Duck Hunt matches MAME to frame 1100, and 314 of 344 NES cartridge boards are pixel-exact at frame 1500, up from 272.

**Under the hood:** The frame runner starts at `vbstart` and runs frames from VBLANK to VBLANK; screens whose VBLANK wraps to line 0 keep origin 0, and the `present: 'frame-boundary'` flag is gone. Sound timestamps, trackball interpolation and the Neo Geo clock measure the frame from that origin. The 6502 runs reset as its first instruction, sees timers as MAME's cycle-suspending core does (a catch-up before every device access and a two-cycle lookahead before each instruction), and converts method arguments to their declared C types. Line 239 keeps the previous frame because device time is held just short of `vbstart` until the frame is presented, as MAME's `remaining()` check implies. Cartridges' own input ports read their declared defaults. Every acceptance golden was re-recorded for the origin change.

## 2026-10-24 11:48 AEDT · `7ebbb098` · [#183](https://github.com/benbruscella/mamekit/pull/183)
### NES part 2: the MMC5 at full speed and in step with MAME, and the MMC5 and Sunsoft 5B heard

**For players:** Castlevania III runs at full speed: an MMC5 frame takes 11 ms instead of 40. The NES no longer starts a frame behind MAME. MMC5 PCM and the Sunsoft 5B's sound are audible. Every MMC5 battery cartridge boots, and multicarts that count resets start on their first game. 272 of 344 NES boards are pixel-exact against MAME at frame 1500, up from 248.

**Under the hood:** Device codegen treats one-line inline accessors as roots, so `get_draw_phase` and its kind stop running in the interpreter 30,000 times a frame, and each device keeps one prepared call per method. Device-facing beam reads measure from the real beam until the first line boundary. `ay8910.cpp` now lowers, after eight general fixes: `#if` on a parenthesised define, if-with-initializer, class-sized array bounds, qualified static tables, constructor bodies run at generation, `make_unique` float arrays, smart-pointer `get()` and struct methods. Silent zeros on the cartridge load path are fixed: `strncmp` (every MMC1 read as an MMC1B), battery load and save, `sscanf` and `emu_timer::reset()`. The NES package no longer declares a second `pcb_reset` by hand, and iNES images use the NES 2.0 exponent size form.

## 2026-10-24 00:06 AEDT · `46a00db1` · [#182](https://github.com/benbruscella/mamekit/pull/182)
### Fix MAME calls that answered a silent 0, with a census and strict contracts

**For players:** Coin lockout works as in MAME, so Final Fight refuses coins while it locks them out and Metal Slug's coins unlock. Battlezone, Frogger, Scramble and Up'n Down mute their sound when the game asks to, as in attract mode. Spy Hunter's sound board is connected to the game: its wheel, pedal and music board were wired through three delegates that had been dropped.

**Under the hood:** `tools/unresolved-calls.ts` counts every call that resolved to nothing, and `src/ir/framework-calls.ts` declares the calls answered on purpose, each with its reason. Every contract now fails on an unresolved call in neither that list nor the known-gaps list, which went from 146 to 135. Fixed: `std::begin`/`end`/`fill`/`min_element`/`max_element`, `system_mute`, virtual overrides that call their base (kept as `method__base` handlers), `HOLD_LINE` and the interrupt acknowledge for generated processors, `machine().time` in board handlers, and forwarding-delegate setters recognised by their shape.

## 2026-10-23 10:22 AEDT · `796a95e2` · [#177](https://github.com/benbruscella/mamekit/pull/177)
### The 68705 and Z80 PIO compile from MAME, and the docs catch up

**For players:** Arkanoid and Elevator Action now run their protection MCU from MAME's own source, at the same accuracy against MAME as before and at full speed. Wonder Boy's Z80 PIO is generated too, and is still pixel-exact.

**Under the hood:** The last two hand-written chips in `src/runtime` are deleted. The 68705 compiles from `m6805.cpp`, `6805ops.hxx` and `m68705.cpp` through the C-preprocessor route. It needed opcode-handler macro heads, template handlers instantiated from the opcode tables (enum arguments included), member-function-pointer dispatch, MAME `PAIR` registers and the device's own address map. Five silent general bugs surfaced:
- out-of-class `const noexcept` methods were never parsed, so the MCU ran four times too fast;
- `machine_config const &` constructors credited a device's finders to the wrong class, giving Elevator Action's interface and Space Invaders' SN76477 the wrong tags;
- `m_mcu->set_input_line` from a composite parent answered 0;
- RESET now suspends and restarts the core as `diexec.cpp` does;
- Elevator Action's hand-written port listeners ran on top of the interface's compiled handlers, so every port write happened twice.

`architecture.spec.ts` and `audit:generated` now reject new hand-written hardware, with shrink-only allowlists. What remains hand-written is tracked in [#178](https://github.com/benbruscella/mamekit/issues/178). All of `docs/` was checked against the code and rewritten.

## 2026-10-23 01:19 AEDT · `9a563748` · [#175](https://github.com/benbruscella/mamekit/pull/175)
### Compare any machine against MAME, with the result on its page

**For players:** Each machine's page and the console room's About panel can now show a "Checked against MAME" line, such as "Pixel-exact against MAME 0.289 at frames 300, 600, 900". The archive gains a matching filter. Machines nobody has checked show nothing.

**Under the hood:** `tools/mame-oracle.ts` runs a generated machine next to a MAME binary of the same release, with the same input, and compares pictures, RAM every frame, or bus traffic over an address range. A `--survey` mode grades one title per cartridge board: 248 of 344 NES boards were pixel-exact at frame 1500. The MAME side is one Lua script with known pitfalls built in, and `src/gen/oracle-result.ts` ships each summary as `oracle.json`. `tools/` is now type-checked with the rest of the tree, and five dead or broken tools were removed.

## 2026-10-22 18:47 AEDT · `e41169ae` · [#169](https://github.com/benbruscella/mamekit/pull/169)
### NES: every MAME cartridge board, the Zapper, the Vaus and cartridge sound

**For players:** All 402 NES cartridge boards in MAME's list now compile, and cartridges load the way MAME loads them. Duck Hunt works with the Zapper (aim with the pointer), Arkanoid with the Vaus paddle, and Namco 163 and VRC6 cartridge sound is audible. Mr. Gimmick, Gemfire, Esper Dream 2 and Abadox were pixel-exact against MAME at frame 1500.

**Under the hood:** The slot mounts software-list parts through MAME's own `call_load_pcb` and `call_load_ines`, and each card type is a separate module loaded on demand (21 MB on disk instead of 50 MB inline). New light-gun input, absolute paddles, and a screen that answers `pixel(x, y)` for the Zapper's sensor. Card sound devices mix into the NES worklet at their route gain, with native-rate streams averaged down to 48 kHz. Ten silent compiler gaps were fixed, among them C++ character literals read as strings and nested structs leaking fields into their outer struct.

## 2026-10-21 14:13 AEDT · `9ce5bcfe` · [#168](https://github.com/benbruscella/mamekit/pull/168)
### Retry generator workers that crash with SIGILL

**For players:** Nothing visible.

**Under the hood:** Node 26 on macOS arm64 reports V8 faults in JIT code as SIGILL. That is the same intermittent crash older releases reported as SIGBUS or SIGSEGV, so `retryableGeneratorSignal` in `src/gen/generator-workers.ts` now retries it too.

## 2026-10-21 13:27 AEDT · `64285b84` · [#166](https://github.com/benbruscella/mamekit/pull/166)
### ZX Spectrum 48K and 128K, with tapes, cartridges and snapshots

**For players:** The ZX Spectrum 48K and 128K (with the +2) are playable. They load tapes (TZX, TAP, WAV), Interface 2 cartridges such as Jet Pac, and `.sna`/`.z80` snapshots. Play types the right LOAD command for you. The 48K boot and the 128K menu are pixel-exact against MAME 0.289, and the 128K's AY sound plays.

**Under the hood:** The ULA, contention, beeper, AY, tape formats, Interface 2 and snapshot loader all come from compiled MAME source. A new `stream` sound kind plays main-thread stream devices such as the beeper and cassette through a shared worklet. Generic fixes include 128K bank arrays over RAM pointers, `space().specific()` accessors (without them every 128K opcode fetch read 0), screens that honour horizontal beam position, and `frame_number()` counted at `vblank_end`, which made FLASH work. A full sweep caught regressions in Missile Command, Up'n Down and Neo Geo audio banks; all were fixed before merge.

## 2026-10-20 20:01 AEDT · `10dbb807` · [#164](https://github.com/benbruscella/mamekit/pull/164)
### Commodore 64: one-click play, cartridges, quickload and MAME-exact raster timing

**For players:** C64 titles now start with one click. Play types the LOAD and RUN commands, and the machine fast-forwards while a tape or disk loads. Cartridges (465 C64 and 28 VIC-10 titles), `.prg`/`.t64` quickload and `.wav` tapes work. There is one C64 tile covering PAL and NTSC, an on-screen keyboard, a joystick-port swap, paste, and an automatic resume when you come back. Batman, Pac-Man and others are pixel-exact against MAME 0.289.

**Under the hood:** Under `set_perfect_quantum`, an executing device (VIC-II, CIA) is now caught up to cycle k−1 before a CPU access on cycle k. That matches MAME's one-cycle slice. A nested-array `memcpy` aliased rows and drew sprites 0 and 1 a line early, and CPU clocks are now u32 as in MAME. The emitted handler runtime was a V8 dictionary-mode object; making it a plain object gave tape fast-forward about 2.7x real time and disks real-time speed.

## 2026-10-18 22:46 AEDT · `41e51d12` · [#163](https://github.com/benbruscella/mamekit/pull/163)
### A ROM library that audits, imports and tidies every system's dumps

**For players:** Nothing changes in play. Console BIOS sets now live in each console's own folder (`consoles/coleco/bios/`), and the old location still works as a fallback.

**Under the hood:** `tools/rom-library.ts`, driven by `make -C .data roms-*`, identifies dumps by size, CRC32 and SHA1 against MAME's own lists, never by file name. It reads nested zip, 7z and rar archives without unpacking them to disk, and files sets in the shape MAME loads. The supported systems are derived from the game contracts, so no machine is listed by hand. Nothing is deleted: unclaimed files go to quarantine with a log. One root cause fixed: blank `$FF`/`$00` banks made C64 cartridges "match" ColecoVision chips.

## 2026-10-18 13:19 AEDT · `e28f259f` · [#160](https://github.com/benbruscella/mamekit/pull/160)
### Commodore 64: artwork, one media panel, a working 1541 and faster disks

**For players:** C64 disks work. The 1541 drive is compiled from MAME, so disk shelves are playable and you can insert your own `.d64` or `.g64`. The tape and disk controls are one panel with a loading badge and a drive lamp, and the machine has a photograph. Tape titles run at full speed again, because a transport is only attached when the title needs it. NBA Jam runs about 17% faster.

**Under the hood:** `src/hardware/floppy/` and `src/mame/floppy-compiler.ts` lower `floppy_image_device` and every format a connector registers. Timers that fall due mid-instruction now fire as on MAME's 6502 (`suspendsMidInstruction`). This fixed a tape Play that snapped back to STOPPED about one press in five. C64 power-on RAM now comes from `machine_start`, and Cauldron then matched MAME's 182,525 SID writes in order. Disk speed came from general codegen: per-field struct copies, compiled line handlers, and dropping constant-false branches.

## 2026-10-16 11:46 AEDT · `60ef268f` · [#156](https://github.com/benbruscella/mamekit/pull/156)
### Fix the NES and Game Boy blank screens, and accept each console against a real cartridge

**For players:** The NES and Game Boy draw again; both had booted to one flat colour. Super Mario Bros. 3's status bar is back, and ColecoVision Donkey Kong draws its bottom row. Super Mario Bros., SMB3, Tetris, ColecoVision Donkey Kong and Atari 2600 Combat are now tested on every change.

**Under the hood:** The per-line settle ran the device clock a round ahead of the CPU, so the 2C02's beam timer kept missing and never reached VBLANK. Settling to where the CPU actually stands, slice overrun included, fixed it. The Game Boy's `palette_gb` file-scope table never reached the palette program, so every pen was black with no diagnostic. The MMC3 IRQ compared against a foreign enum constant that resolved to nothing. A k051960 timer was handed to the wrong member in source order. Consoles now have acceptance contracts, so a blank screen fails CI.

## 2026-10-15 14:55 AEDT · `cea53f31` · [#154](https://github.com/benbruscella/mamekit/pull/154)
### Make hardware choices at compile time and remove three handwritten runtime pieces

**For players:** No new games. The Simpsons' old save states are refused, because its EEPROM now uses MAME's layout. A save that fails to load now leaves the running game untouched instead of half replaced.

**Under the hood:** The Simpsons' serial EEPROM, the Williams screen and palette, and the Galaxian object-RAM fast path were handwritten runtime code. They are replaced by MAME's own compiled code. Video shape choices are now written into `BoardIr.videoExecution` at compile time, so `src/runtime` no longer searches handler text (115 `body.includes` checks down to none). `src/gen/generate.ts` went from 3,354 lines to 46, split into lowering modules. Runtime certification gaps moved into each game's contract.

## 2026-09-24 12:25 AEST · `a2149360` · [#153](https://github.com/benbruscella/mamekit/pull/153)
### Add BurgerTime, Bump 'n' Jump, Missile Command and Battlezone

**For players:** Four new arcade games: BurgerTime, Bump 'n' Jump, Missile Command and Battlezone. BurgerTime and Bump 'n' Jump are pixel-exact against MAME through 3,000 frames of attract, and their sound is within 0.1 dB of MAME. Battlezone draws its vectors over its backdrop with the red and green overlay. Battlezone's engine and explosion sounds are still missing. Mortal Kombat gains its missing buttons, and twin-stick legends are clearer.

**Under the hood:** The DECO CPU-7 and C10707 encrypted 6502s lower from their `mi_decrypt` overrides. The 6502 fetch is now lowered from MAME's `prefetch_start`/`prefetch_end`, which adds SYNC and makes an IRQ take MAME's 7 cycles. Discrete op-amp and CR filter networks lower node by node in volts. Battlezone's AVG and mathbox are generated devices; that took `goto` between switch cases, wrapping fixed-width arrays, and fixing emitted `>>` that was always `>>>`.

## 2026-09-21 13:34 AEST · `7f39d08e` · [#150](https://github.com/benbruscella/mamekit/pull/150)
### Add Bomb Jack and Hyper Sports, and give Track & Field its speech

**For players:** Bomb Jack and Hyper Sports are playable, both pixel-exact against MAME 0.289 at the frames checked. Track & Field now has its VLM5030 speech and DAC sound, and it speaks at the same moments MAME does. Bomb Jack's long "PUSH BUTTON FOR CHECK" screen at power-on is authentic; MAME shows it for as long.

**Under the hood:** The VLM5030 is compiled from `vlm5030.cpp` as an ordinary generated device. That needed forward `goto` lowered as a flag and a one-pass loop, `.hxx` includes, and file-scope coefficient tables lifted as constant members. A device `#define` containing `/` was read only up to the slash, which made speech run about twice as long. Bomb Jack needed templated config helpers, owner-class submaps and multi-declarator constants; dropping the extra names had lost the sprite loop's bound. The device-finder Proxy now answers JavaScript and save-state protocol names itself instead of forwarding them as MAME calls.

## 2026-09-17 17:11 AEST · `90d4ebff` · [#146](https://github.com/benbruscella/mamekit/pull/146)
### Emulate the four-way lever gate, and stop losing quick taps

**For players:** Four-way games such as Donkey Kong, Pac-Man, Dig Dug and Mr. Do now read a diagonal the way their cabinet lever would. You no longer walk past the ladder you meant to climb. Quick taps that pressed and released within one frame are no longer lost, and real arcade sticks behave better in corners and when a switch bounces.

**Under the hood:** `PORT_4WAY` was parsed but never lowered. It now reaches each binding as `ways`, and `KeyboardInput.advance()` runs MAME's own `digital_joystick::frame_update` once per lever per frame. Three host-side departures for USB sticks are commented as such: newest press wins on opposite directions, a corner from rest follows the stronger axis, and debounce is counted in pad polls. A press is now held for the frame it arrived in. No golden moved; all 76 real-ROM contracts pass.

## 2026-09-16 15:48 AEST · `dcaccd17` · [#145](https://github.com/benbruscella/mamekit/pull/145)
### Enable the disabled games, add Marble Madness, and use MAME's timeslices

**For players:** Wardner, Spy Hunter and Sinistar are now playable, and Marble Madness is added with a working trackball. Out Run was removed. Gauntlet's attract mode is silent again, as on MAME. Menu tiles gain EXPERIMENTAL, INSERT ROM and PLAY sashes.

**Under the hood:** The 68010 was a relabelled 68000. It now compiles Musashi's 68010 variant, including the prefetch re-read that Marble Madness's slapstic counts. `synchronize()` and `perfect_quantum` now follow MAME, with round length taken from a scanline timer's own cadence. Before, a 190 µs boundary split Gauntlet's 13 µs sound-latch burst. A `#define` regex using `\s` made every include guard swallow the next line and lose its first constant. `tools/mame-ram-oracle.ts` measures RAM distance from MAME instead of agreement with a golden.

## 2026-09-11 21:43 AEST · `fe9212b6` · [#141](https://github.com/benbruscella/mamekit/pull/141)
### A two-player lobby you can follow, and a toolbar

**For players:** Inviting a second player is now a dialog that does one step at a time. It builds the invite as it opens, shares it in one action, copies the reply for the joiner, and takes the reply pasted anywhere on the page. Leaving is its own button, Esc closes the lobby instead of leaving the game, and the title row's six pills became a grouped toolbar. A joiner on a one-slot cabinet such as Space Invaders can now insert a coin.

**Under the hood:** The lobby is a state machine over the existing WebRTC offer/answer transport, with a clear error for each failure. One shared button style now lives in `src/runtime/controls.ts`. The only behaviour change is in `src/runtime/session.ts`: player two's coin maps onto the single slot when the cabinet has no second one.

## 2026-09-11 17:32 AEST · `54b74f11` · [#139](https://github.com/benbruscella/mamekit/pull/139)
### Attribution from MAMEDEV's records, and machine facts checked against MAME

**For players:** Machine pages credit people from the driver's `copyright-holders` line and MAMEDEV's published release notes. Commit counts appear separately, labelled as commit activity. The README and home page now state plainly that a deterministic compiler generates the code, with no language model in that path, and how machines are verified.

**Under the hood:** `src/gen/release-notes.ts` and `driver-attribution.ts` parse the release notes (0.100 to 0.289, plus the MESS notes) and join them to drivers. `npm run audit:facts` compares every machine's name, year, maker, screen, clocks and ROMs against MAME's own `-listxml` from a binary of the same release. Of 175 first-run disagreements, 173 were shape mismatches such as u32 clocks. The two real ones: unrecorded `ROM_IGNORE` bytes, and the Galaxian family's 3x-wide screens, which are now reported on every run as a known divergence.

## 2026-09-10 20:18 AEST · `18f72821` · [#135](https://github.com/benbruscella/mamekit/pull/135)
### Two-player netplay: invite somebody into your game

**For players:** Press 2 player to get a link for a friend. They open it with their own copy of the same ROM set and take player two, in their own browser, frame for frame. Nothing passes through a server, and no ROM or machine state crosses the link, only the inputs.

**Under the hood:** `input.ts` now delivers input only at frame boundaries, in four phases that reproduce the old timing exactly. `session.ts` logs which frame each event belongs to, so a peer's press replays into the same frame. The WebRTC offer travels inside the invite link, compressed, and the answer comes back as a pasted code. Both machines restart from their own boot snapshot and compare a fingerprint every 60 frames to catch divergence.

## 2026-09-10 10:54 AEST · `baf0cd96` · [#133](https://github.com/benbruscella/mamekit/pull/133)
### Keep the ROM, NVRAM and high scores in the browser

**For players:** A dropped arcade ROM set is kept in your browser, so the next visit boots straight in. Forget ROM removes it. Battery-backed memory persists for games such as Joust, Robotron, Defender and Q*bert, and 64 machines keep their high-score tables between visits.

**Under the hood:** Every share or region an `NVRAM` device declares is loaded before the first frame and saved on change and on `pagehide`, as `nvram_load`/`nvram_save` do. MAME's `plugins/hiscore/hiscore.dat` is compiled into each target's `config.json`, and the shell runs the plugin's own logic against the generated board. The project policy changes: a visitor's own dump may be kept in their own browser, but the site still never serves, commits or deploys a ROM.

## 2026-09-09 13:15 AEST · `7686baa8` · [#130](https://github.com/benbruscella/mamekit/pull/130)
### Save states for every machine, stored in the browser

**For players:** Every machine can save and load states, kept in your browser. There is a shelf of thumbnails, and Shift+F7 saves and F7 loads the newest. A save never loads into a different machine.

**Under the hood:** `src/runtime/machine-state.ts` walks every container the board holds and writes state back in place, so aliases and hot-path links survive a load. A load with any mismatch is refused whole. Every accepted contract now does a round trip: save, run on, rewind, replay, and every frame must hash the same. The bugs it found were all state hidden from the walker, such as bus RAM in closures, hosted-MCU carries, sound hooks and a TMS5220 sample carry.

## 2026-09-08 12:39 AEST · `faa07402` · [#126](https://github.com/benbruscella/mamekit/pull/126)
### Gamepad, spinner and trackball input, and a home page

**For players:** Gamepads work, including a second pad for player two, and six-button fighters get a sensible button layout. Spinners and trackballs that appear as a mouse drive Arkanoid, Centipede and Pole Position. Fast rolls in Centipede are no longer lost. The site has a real front page, and the tagline is "Retro gaming, transpiled."

**Under the hood:** `src/runtime/gamepad.ts` maps the W3C Standard Gamepad onto MAME input types, using each binding's new `type` and `player` fields. `src/runtime/pointer.ts` scales pointer travel by `PORT_SENSITIVITY` as `ioport.cpp` does. Relative controls had been delivered in one lump per frame. They now follow MAME's `frame_interpolate`, spreading the frame's travel across it by beam position. The home page is generated from the build by `src/gen/home.ts`, with no hand-typed counts.

## 2026-09-07 18:32 AEST · `b1f61c9b` · [#122](https://github.com/benbruscella/mamekit/pull/122)
### Commodore 64 cassette loading with SID audio at full PAL speed

**For players:** A Computers tab arrives with the Commodore 64. The PAL machine loads tapes such as Nebulus into gameplay with SID sound, at the full 50.12 Hz PAL rate. Uridium and Wizball also load. Disks, cartridges and quickload are not done yet.

**Under the hood:** The C64's CPU, VIC, CIA, PLA, cassette transport and SID are compiled from MAME source through the existing pipeline. Against native MAME, the SID differed by at most 3/1024 in a sample over 36 configurations. Compiler fixes covered nested preprocessor handling, typed array sizing, function pointers and SID constants, plus lower bus-call and pointer-dispatch overhead. ROMs are matched against MAME software lists and never shipped.

## 2026-09-05 13:48 AEST · `ae4cca8e` · [#121](https://github.com/benbruscella/mamekit/pull/121)
### First-class machine onboarding and required ROM-backed QA

**For players:** Dig Dug's gameplay and Namco audio are back, and Ghosts'n Goblins' palette assembles correctly. Congo's sample sounds no longer corrupt its other audio. Congo, Panic and Zaxxon now say plainly that their sample effects are approximations.

**Under the hood:** Machines have candidate, accepted and disabled lifecycles, with `init-game`, `dev-game`, `check-game` and promotion tools. A contract can hold several scenarios, each with its own golden. Game-name and family branches were removed from the shared runtime. A required GitHub Actions job now clean-generates against pinned MAME and runs every accepted contract against real ROMs. The IR also gains address-space, scheduling and composite-machine foundations for later consoles and computers.

## 2026-09-04 11:56 AEST · `4ac962ad` · [#120](https://github.com/benbruscella/mamekit/pull/120)
### R-Type is back, with sound, sprites and artwork

**For players:** R-Type is re-enabled and playable, with sound, sprites and its cabinet artwork.

**Under the hood:** Fixes to the V30's interrupts and instruction execution, PIC acknowledgement, reset lines, timers, bus lanes and shared-memory binding. Together they let the sound Z80 run its uploaded program. M72 video got tilemap source selection, typed 16-bit buffered sprite RAM and byte-accurate memory copies. Bezel and web artwork are now kept in the generated output.

## 2026-09-04 09:02 AEST · `da559bd9` · [#117](https://github.com/benbruscella/mamekit/pull/117)
### The Simpsons and Teenage Mutant Ninja Turtles

**For players:** The Simpsons and Teenage Mutant Ninja Turtles are playable, with their colours, sprites, controls and sound. The Simpsons gets its fight sound effects alongside the music.

**Under the hood:** The Konami K052109 tilemap path and the K053246 and K051960 sprite renderers are compiled, including device callbacks, palette services and priority drawing. New K053260 four-voice PCM/KADPCM playback joins the YM2151 path. TMNT keeps its YM2151, K007232, uPD7759 and raw-sample routing. Transitive Konami input macros are now retained, which wired up player-one controls.

## 2026-09-03 14:22 AEST · `2d7a304a` · [#116](https://github.com/benbruscella/mamekit/pull/116)
### Eight more arcade games

**For players:** Adds Cosmic Avenger, Centipede, Final Fight, Joust, Lady Bug, Robotron, Shinobi and Xevious, with their cabinet artwork. Shinobi takes a plain `shinobi.zip`, and Xevious draws with the right colours and transparency.

**Under the hood:** New POKEY and YM2151 hardware and runtime paths, and wider device, audio and video lowering. Fixes include Cosmic Avenger's PROM colours and device-owned background tilemap, and Xevious's palette banks and indirect pens. Shinobi uses the unprotected System 16A set, with a paged tile, priority, palette and scanline-sprite compositor.

## 2026-09-02 20:04 AEST · `f94b699c` · [#110](https://github.com/benbruscella/mamekit/pull/110)
### Game Boy: a source-derived LR35902, PPU, APU and cartridge bus

**For players:** The Game Boy compiles from MAME, boots and runs a cartridge, and the console room shows its own grey cartridge. It is not playable yet: the picture is a flat background because the PPU never reaches its drawing mode, and the DMG boot ROM is not mapped.

**Under the hood:** The LR35902 has no opcode DSL. Its 256 cases are `.hxx` files included into a switch and written with statement macros, which `compileMameLr35902` expands and lowers. The slot IR now records how a cartridge mounts. A Game Boy card reaches for the CPU's address space itself, the opposite of the Atari 2600. Twenty silent compiler and runtime gaps were fixed. One example: `PAGE_ROM_SIZE` is declared five times in one header with three values, so flattening it per file banked MBC1 in the wrong steps.
## 2026-09-01 10:30 AEST · `ab34eede` · [#109](https://github.com/benbruscella/mamekit/pull/109)
### Green Beret, Track & Field, Up'n Down, Pole Position and Q*bert return

**For players:** Five parked arcade games are back. Green Beret, Track & Field, Up'n Down and Q*bert match real MAME pixel for pixel in attract mode, and Pole Position differs only by one sprite beside the credit counter. Q*bert now credits, starts and plays with its sound, Up'n Down takes coins, and Venture's sound, which had gone almost silent, is restored.

**Under the hood:** Seven MAME-lowering fixes. Comments with commas in `i86.h` shifted 128 I8088/V30 cycle constants, so comments are now stripped with `stripCppComments` rather than a regex. That core's sign flag was stuck at 0 for 8-bit results, and its shift-by-CL opcodes (0xd2/0xd3) were never lowered, so every following instruction decoded one byte short. `PORT_DIPUNUSED`/`PORT_DIPUNKNOWN` and analog `PORT_BIT` defaults now follow MAME's declared power-on values, checked against `-listxml`. Other fixes: a MOS6532 rewrite that sent every RIOT register write to port A, a bezel picker that chose by view name instead of geometry, and a shared `Pair16Bytes` class that took Bubble Bobble from 60 to 97 fps.

## 2026-08-31 13:52 AEST · `957f4aeb` · [#100](https://github.com/benbruscella/mamekit/pull/100)
### Atari 2600 console support

**For players:** The Atari 2600 arrives as a console. Like the NES, it has no BIOS: the cartridge you supply is the whole machine.

**Under the hood:** A new `src/hardware/a2600` package covers the TIA video and sound halves, the cartridge slot and the control ports. `tia-audio-compiler.ts` lowers `tiasound.cpp` even though its class sits in an anonymous namespace, and a function-like macro preprocessor expands statement macros such as `RESXX_APPLY_ACTIVE_HMOVE`, which every TIA sprite position goes through. `address-space-install.ts` records the `install_*` calls a cartridge's own `install_memory_handlers` makes, so its banking comes straight from MAME. `total_cycles()` now includes cycles from the instruction in progress, which moved the timing of every board that reads it.

## 2026-08-28 15:36 AEST · `e71dfefd` · [#98](https://github.com/benbruscella/mamekit/pull/98)
### ColecoVision, and a cartridge shelf that works for any console

**For players:** The ColecoVision is the second console. It boots its own BIOS, runs cartridges with keypad, joystick and both fire buttons, and its shelf lists 238 carts. Fast-forward (`F`) now works on every machine, arcade included. Zaxxon, Carnival, Venture and Donkey Kong also run much faster (Zaxxon went from 33 to 82 fps).

**Under the hood:** The TMS9928A compiles from MAME source, including its per-scanline `update_line`. The handler IR gained range-`for` loops, template-typed declarations and `PORT_CONDITION`. Screen geometry now comes from running the device's own `device_config_complete()`. Codegen treats any method with an `offs_t offset` parameter as hot, which compiled the cartridge-slot read that runs on every instruction fetch, and the compiled framebuffers match the interpreter's byte for byte. The shelf now picks a cart reader from the catalog's `interface` instead of sniffing bytes.

## 2026-08-27 18:00 AEST · `7b072eea` · [#97](https://github.com/benbruscella/mamekit/pull/97)
### Arkanoid, Rygar and Wonder Boy return

**For players:** Three parked games are back. Arkanoid no longer jumps from round to round on its own, Rygar draws its player sprite, and Wonder Boy now runs at full speed with its background.

**Under the hood:** Arkanoid's PC-keyed boot shim is gone, and its real 68705 MCU now runs with a port-input model and a reset line held for as long as it is asserted. Device methods are now resolved through each device's class hierarchy, because matching on the bare method name had sent every `watchdog.reset_w` to the MCU's reset line. A `device_gfx_interface` device such as `TECMO_SPRITE` now answers its own `gfx(n)`. Wonder Boy had dropped back to the interpreter because a typed collision array failed a shape check.

## 2026-08-27 13:55 AEST · `0ac56f01` · [#96](https://github.com/benbruscella/mamekit/pull/96)
### Metal Slug returns, and 68000 cycle timing is fixed

**For players:** Metal Slug boots, coins up and plays again, player sprite included. Every 68000 game (Street Fighter II, Ghouls'n Ghosts, Gauntlet, Rampage) now keeps closer time with real MAME.

**Under the hood:** The sprites were never the problem. The generated M68000 threw away every `m_icount -= X` an opcode body charged itself, and the `m_cyc_*` variant counts from `init_cpu_m68000()` came out as 0 because `emitIdentifier` returned `'0'` for any name it could not resolve. Both are fixed, and an unresolved identifier now fails generation. The Neo Geo BIOS RAM test now ends on frame 277, the same frame as MAME.

## 2026-08-27 09:20 AEST · `83ec3802` · [#90](https://github.com/benbruscella/mamekit/pull/90)
### Gauntlet

**For players:** Gauntlet is playable, with YM2151 music, POKEY effects and TMS5220 speech all on one speaker.

**Under the hood:** New compilers for POKEY, TMS5220, the Atari slapstic and the `atari_motion_objects` sprite engine, each built from MAME source. The slapstic watches CPU accesses through a new `execution.accessTaps` bus tap. Extra sound chips are hosted through `sound.auxiliaryDevices`. The TMS5220 runs on the main thread rather than in the worklet, because the sound CPU polls its `/READY` pin. The frame scheduler now hands over at timer lines, bounded at 250 µs, and many existing goldens were re-recorded in the same change.

## 2026-08-26 08:59 AEST · `dda39d29` · [#89](https://github.com/benbruscella/mamekit/pull/89)
### Ms. Pac-Man, Mr. Do! and Congo Bongo

**For players:** Three new arcade games. Ms. Pac-Man and Mr. Do! match real MAME pixel for pixel. Congo Bongo now draws its gorilla, monkey, hunter and coconuts and plays its sound.

**Under the hood:** `driver-init-compiler.ts` lowers a driver init to handler IR when nothing declarative fits; it is narrowly gated, and only Ms. Pac-Man's bank-building init qualifies. Mr. Do!'s palette callback is executed instead, which needed `bitswap<N>`, functional casts, typed local arrays, float division and single-precision `float` stores. Those type fixes also corrected arrays in Berzerk, Defender, Elevator Action, Jungle King and Moon Patrol. Templated handlers with hex arguments now resolve, every SN76489 variant is lowered, and driver handlers that declare an `address_space` now receive one.

## 2026-08-25 21:54 AEST · `a197ff46` · [#86](https://github.com/benbruscella/mamekit/pull/86)
### The NES comes back, with box art on 904 cartridges

**For players:** The NES console is back and boots again. 904 of 945 cartridges on the shelf now show box art instead of a blank label. The redesigned console room makes the cartridge itself the button and shows each game's name. Click-to-choose now works in Safari, and dialogs no longer appear in a serif font.

**Under the hood:** Four shared faults stopped the NES from booting. Pointer members lost their `*`, so `Number()` turned the whole CHR ROM into a string. Device time drifted behind the beam until the PPU stopped. `attotime::zero` was undefined. And reference parameters needed `generatedReferent`. `tools/nes-cart-art.ts` matches libretro thumbnails by printed title in tiers, with guards on sequel numbers.

## 2026-08-25 12:12 AEST · `58745b86` · [#84](https://github.com/benbruscella/mamekit/pull/84)
### Street Fighter II sprite order and all six buttons

**For players:** In Street Fighter II, sprites now stack correctly, so "INSERT COIN" draws over Blanka instead of behind him. All six attack buttons work: A S D punch and Z X C kick.

**Under the hood:** The handwritten CPS1 sprite loop used plain `transpen` where MAME's `DRAWSPRITE` uses `prio_transpen`, which reversed the object table's first-entry-wins order. `GeneratedTilemap.draw` also discarded its priority argument. `GeneratedPriorityOp` now tells the "claim" rule apart from the "stamp" rule. The kick row on `IN2` was missing because the shared keymap stopped at `IPT_BUTTON3`. The handwritten sprite loop is recorded as debt to be replaced by function-macro expansion.

## 2026-08-25 10:46 AEST · `9078c1bf` · [#83](https://github.com/benbruscella/mamekit/pull/83)
### Qix test fix: a recording error, not an emulation bug

**For players:** Nothing changes in how Qix plays. Its browser test now runs instead of being skipped.

**Under the hood:** Qix's test soft-resets partway through, and `board.reset()` sets the frame counter back to 0. The Node harness then recorded checkpoints 30 and 60 a second time, after the reset, while the browser recorded them once. `acceptance-harness.ts` now keeps each checkpoint's first occurrence. The browser and Node runs matched all along.

## 2026-08-25 09:56 AEST · `6aaf838f` · [#80](https://github.com/benbruscella/mamekit/pull/80)
### Street Fighter II, and CPS1 at full speed

**For players:** Street Fighter II: The World Warrior is added. CPS1 games now run faster than real time: Street Fighter II Champion Edition went from 48 to about 97 fps.

**Under the hood:** Codegen now also compiles handlers that are hot because of how they are wired (CPU address ranges, tile-info callbacks, the screen update), not only those with nested loops. That exposed a set of emitter/interpreter mismatches, all where emitted code trusted the declared type and the interpreter trusted the runtime value. Examples are pointer `==` through `Number()` and absent members read as `undefined`. C++ integer division also came out as JavaScript `/`, and fixing it repaired Berzerk, Moon Patrol and Rampage.

## 2026-08-24 20:37 AEST · `2defdeda` · [#81](https://github.com/benbruscella/mamekit/pull/81)
### Ghouls'n Ghosts test snapshot re-recorded

**For players:** Nothing visible; this is test bookkeeping after the Ghouls'n Ghosts fix.

**Under the hood:** The stored Ghouls'n Ghosts e2e snapshot had captured the broken blank-tile screen. It is now re-recorded from the fixed board. The Qix skip entry now points to issue #79.

## 2026-08-24 19:38 AEST · `433bdcfc` · [#78](https://github.com/benbruscella/mamekit/pull/78)
### Ghouls'n Ghosts levels draw, and FM sound no longer lags

**For players:** Ghouls'n Ghosts no longer covers the playfield in blank tiles when a level starts. In games with YM2151 or YM2203 sound, effects no longer drift half a second behind the action.

**Under the hood:** `cpu-codegen.ts` emitted C++ `>>` as JavaScript's signed `>>`, so the 68000's `SWAP` sign-extended values with bit 31 set. Both codegens now emit `>>>`. The OPM and OPN worklets had no limit on their frame queue, and every queued frame is permanent latency. They now cap it at three frames and fast-forward the register writes from dropped frames, so key-ons are not lost.

## 2026-08-24 17:42 AEST · `c6dc49e9` · [#76](https://github.com/benbruscella/mamekit/pull/76)
### Rampage gets its sound, and sprites stack correctly on MCR boards

**For players:** Rampage now has sound, and its sprites overlap in the right order.

**Under the hood:** Four fixes. `.umask16()` byte lanes are now modelled from the parser to the bus. DAC resolution comes from `DAC_GENERATOR` in `dac.h`, so the 10-bit AD7533 is no longer masked to 8 bits. `perfect_quantum` is a real scheduler operation, so command nibbles sent 45 µs apart are no longer missed. `prio_transmask` now has a real priority bitmap. Along the way, `CAP_P`/`CAP_N` values had been evaluating to NaN everywhere, and machine composition now follows MAME's statement order, so `cpus[0]` is the main CPU.

## 2026-08-23 21:08 AEST · `81e35a53` · [#73](https://github.com/benbruscella/mamekit/pull/73)
### Move to a newer MAME source revision

**For players:** Nothing visible; Asteroids now uses MAME's newer vector-display device.

**Under the hood:** The pinned MAME revision moves forward. Newer MAME makes a vector display its own video-output device, so `kg/build.ts` binds `vector_device::video_output_update` as the screen update. The docs were renamed to `ARCHITECTURE.md` and `ENGINEERING.md`, and the old BoardIR migration note was deleted.

## 2026-08-23 19:41 AEST · `90285771` · [#72](https://github.com/benbruscella/mamekit/pull/72)
### Zaxxon colours, backgrounds and full speed

**For players:** Zaxxon's text now has its real colours, its background is drawn correctly, and it runs at a full 60 fps in the browser instead of 30. Eight other games, including Defender, Bubble Bobble and Ghouls'n Ghosts, also got faster.

**Under the hood:** The palette callback's `m_color_codes = &color_prom[256]` was not recognised in its east-const spelling, and `pixmap.width()` read as 0, which left the background unmasked. The interpreter now lets the runtime value decide whether a zero-argument member call is a function call or a field read. That let the emitter drop its `callsMethodOnLocal` guard and compile the renderer: Zaxxon went from 36 to 220 fps in Node.

## 2026-08-23 18:07 AEST · `bf699210` · [#69](https://github.com/benbruscella/mamekit/pull/69)
### Popeye's sprites and backgrounds drawn correctly

**For players:** Popeye, Brutus and the speech balloons are no longer mangled, and the staircases and storefronts draw properly. Rampage also renders at its full width.

**Under the hood:** `gfxRenderScale()` halved the framebuffer whenever any decode was scaled. It now does so only when every decode shares one xscale. Virtual calls were resolved against the caller's class, so Popeye ran the tnx1 board's `draw_background`. `findDispatchedFunction()` now models MAME's virtual dispatch, and a new `bankedBackground` video-plan field carries the addressing bits for each board revision.

## 2026-08-23 16:35 AEST · `0435df99` · [#67](https://github.com/benbruscella/mamekit/pull/67)
### 1942 at full speed, and faster emulation everywhere

**For players:** 1942 went from about 16 to 123 fps, and every other game got faster too.

**Under the hood:** The interpreter's compiled-program cache never hit, because it was keyed by a bindings object rebuilt on every call. Operator lookup, value wrapping and assignment targets now resolve at compile time. `emit-handler-codegen.ts` emits JavaScript directly for board handlers with nested loops, using the same emitter as device codegen. Seven type-vs-value hazards were fixed along the way, including pointer-local indexing and `rectangle` copies that aliased the caller's rectangle.

## 2026-08-22 15:47 AEST · `d85cbb03` · [#65](https://github.com/benbruscella/mamekit/pull/65)
### Venture's sound restored

**For players:** Venture plays its sound again.

**Under the hood:** The 6532's `m_ram` (`memory_share_creator`) started out as the number 0. The interpreter allocates an array on first write, but compiled methods silently dropped the writes, so once `ram_w` was compiled the sound 6502 had no zero page or stack. Memory-block members now start as arrays. `machine().side_effects_disabled()` is now bound, and `ASSERT_LINE`/`CLEAR_LINE` from `diexec.h` are lowered, so generated devices can assert interrupt lines and not only clear them.

## 2026-08-21 18:43 AEST · `769a5743` · [#64](https://github.com/benbruscella/mamekit/pull/64)
### Defender can turn around

**For players:** Defender's Reverse and Hyperspace buttons now work. The controls are A Hyperspace, S Smart Bomb, Z Thrust, X or Space Fire, and C Reverse.

**Under the hood:** The shared keymap stopped at `BUTTON3`, and `parse.ts` cut `PORT_NAME(DEF_STR( Reverse ))` off at its first `)`. The parser now uses balanced `matchParen`. The test had only been running the attract demo, because Defender needs several Start presses, so it now presses Start six times. Also in this PR: same-origin bezel artwork is resolved ahead of time.

## 2026-08-21 13:01 AEST · `d97ab3e1` · [#59](https://github.com/benbruscella/mamekit/pull/59)
### Gyruss swarm sound

**For players:** In Gyruss, the swarm sound now plays when enemies arrive, and the sound mix is balanced like MAME's.

**Under the hood:** Three stacked faults. `m_discrete.write` and `NODE()` were bound only for hosted MCUs, so the i8039's DAC writes never reached the sound. AY channels used the normalised curve where `AY8910_DISCRETE_OUTPUT` needs the ladder's own voltages. The discrete mixer's `cF`/`cAmp` terms were never lowered. The browser test now also compares sound-register write counts with the golden.

## 2026-08-21 08:59 AEST · `296ec2a7` · [#57](https://github.com/benbruscella/mamekit/pull/57)
### Browser test suite with Playwright

**For players:** Nothing new to play; every game now has a browser test, and Dig Dug's sound sequencing is corrected.

**Under the hood:** A new Playwright e2e suite runs each game's acceptance contract on the app canvas, checks that it is audible through the shipped AudioWorklet, and keeps a final-frame snapshot. Known play-test issues are skipped by name. `tools/blast-radius.ts` is new. Dig Dug's Namco 53xx mode select had collapsed to a single bit: a devcb `.append()` chain now OR-combines its reads, and a transform on a read accessor applies to the value read.

## 2026-08-20 19:48 AEST · `7a87bdc6` · [#55](https://github.com/benbruscella/mamekit/pull/55)
### Seventeen broken arcade games and the NES parked

**For players:** Seventeen arcade games that play-testing found broken are removed from the site for now, along with the NES. Among them are Q*bert, Gauntlet, Metal Slug, Rygar and Pole Position. The arcade list goes from 64 to 47.

**Under the hood:** A target is disabled by moving its contract and spec into `src/games/disabled/`, which discovery skips, so there is no target list to edit. Each parked module records what testing found, and its specs still compile under `test:unit`. The boot menu now builds its tabs from the manifest. CI no longer runs twice for each PR commit.

## 2026-08-20 17:36 AEST · `afb88edd` · [#52](https://github.com/benbruscella/mamekit/pull/52)
### Forty new arcade games

**For players:** Forty arcade targets are added, taking the supported set from 24 to 64. They include Berzerk, Double Dragon, Moon Patrol, Mario Bros., Bubble Bobble, Defender, 1942, Street Fighter II Champion Edition and Zaxxon. Double Dragon gets real music, and audio pops from worklet underruns are gone. Some of the new targets still fail acceptance.

**Under the hood:** New families are compiled from MAME source, among them YM2151 (built from ymfm tables), Namco WSG, OKIM6295, M68705, DAC, samples and vector. Frame-mode video now presents at `screen.vbstart` like MAME, which fixed Berzerk's torn player. Handler bindings now use prototype-chained overlays, so a binding added later is no longer lost. A pointer-declaration rewrite that matched across newlines had blanked Moon Patrol's text palette.

## 2026-08-01 17:26 AEST · `614668b4` · [#51](https://github.com/benbruscella/mamekit/pull/51)
### Eight more arcade games with generated sound and video

**For players:** Eight arcade games are added: Scramble, Donkey Kong, Frogger, Traverse USA / Zippy Race, Frisky Tom, Bank Panic, Jungle King and Qix.

**Under the hood:** This adds SN76489, discrete DAC/effects, AY-8910 mixing and MSM5205 routing, and keeps MAME's HOLD_LINE, ASSERT_LINE and PULSE_LINE interrupt semantics. Generation for all targets now runs in parallel. New golden-recording, timing and performance contracts protect the existing games. Jungle King's audio CPU matched a MAME trace exactly: 909,816 DAC writes over 1,800 frames.
## 2026-07-31 16:30 AEST · `adb65355` · [#49](https://github.com/benbruscella/mamekit/pull/49)
### Game facts become linked archive pages

**For players:** A new "Browse the archive" index lets you explore machines by driver, CPU, sound chip, screen, licence, manufacturer and year, and the facts on each game's Learn/About page now link to those pages. Each game has a proper HTML dossier with a Markdown download. The machine graph opens as a readable, subsystem-by-subsystem story, with the raw graph kept as an advanced mode with shareable links. The Arcade shelf now shows four games per row on desktop.

**Under the hood:** The archive index and its facets are generated as static pages with routes that work on GitHub Pages. Dossier HTML renders from the same canonical dossier data as the Markdown download.

## 2026-07-31 15:56 AEST · `da4b119d` · [#48](https://github.com/benbruscella/mamekit/pull/48)
### Bubble Bobble joins the arcade

**For players:** Bubble Bobble (Japan, Ver 0.1) is playable, with the correct colours, YM3526 music and its themed MAME bezel. Boards whose artwork has several views now pick the named bezel view over a plain upright surround.

**Under the hood:** The triple-Z80 plus M6801U4 Taito board lowers from MAME as 15 composed devices with no game adapter: banks, latches, input mergers, a reset chain and an object-column renderer. Palette byte order became a generated palette property, so big-endian RGBx444 palette RAM decodes correctly. A YM3526 (OPL) path sits beside the YM2203 one, with ymfm-derived tables, envelopes, feedback, timers and IRQ routing. A blast-radius check against clean `main` showed the other 14 arcade games byte-identical, and it caught a global frame-presentation change before merge.

## 2026-07-30 19:28 AEST · `151e90ea` · [#46](https://github.com/benbruscella/mamekit/pull/46)
### The NES, generated from MAME source, with a cartridge shelf

**For players:** The NES is back, now generated from MAME source. Bring your own `.nes` or `.zip` dumps for NROM, UxROM, CNROM, MMC1 and MMC3 cartridges; they are stored only in your browser. A new console room shows a cartridge shelf with cart art, marks each cart as verified or experimental, and lets you play, inspect or eject it. Super Mario Bros., 1943, Adventure Island, The Legend of Zelda and Super Mario Bros. 3 all run at 60 fps.

**Under the hood:** The RP2A03 CPU/APU, PPU, controller ports and cartridge slot all come from MAME source. The runtime gained device slots and links, timers, pointer and reference semantics, qualified base-method calls, and generated memory and bank resources. Compiling the hot scanline callbacks and cartridge bus entry points took the NES from about 30 fps to 60 fps without frame skipping. CI now finds the pinned MAME checkout through `MAME_SRC`.

## 2026-07-29 20:00 AEST · `1e8b719f` · [#45](https://github.com/benbruscella/mamekit/pull/45)
### Kung-Fu Master

**For players:** Kung-Fu Master (Irem M62) is playable, with its AY-3-8910 music and both MSM5205 speech and effects channels.

**Under the hood:** The knowledge graph now applies device changes from derived machine configs to an inherited base, most-derived first, in each game's subgraph. A setter in a derived config shadows the same callback from the base, so the right screen update and clocks win. The video compiler gained `region_ptr` finder bindings and lowers MAME's shared `compute_res_net_all` PROM palette helper. A Lua script in `tools/` drives MAME with the same coin and start timing as the acceptance contract, for audio comparisons.

## 2026-07-29 15:11 AEST · `1f66ed2c` · [#42](https://github.com/benbruscella/mamekit/pull/42)
### Zig Zag

**For players:** Zig Zag, a game on Galaxian-family hardware, is playable. Shelf covers now crop flyers to fit without letterboxing or cutting off titles. A game's story can come from a curated text file instead of Gaming History.

**Under the hood:** ROM loading follows MAME's `ROM_CONTINUE` and `ROM_IGNORE` cursor, so one chip can fill two graphics regions. The AY8910 package gained MAME's BC1 address-line helpers. A common video-RAM write shape (`update_partial`, store, `mark_tile_dirty`) now compiles to direct calls, chosen by source structure, not by game name. Running it through the IR interpreter had dropped Zig Zag from 61 fps to the mid-30s after a coin. The contributor guide now lists progetto-SNAPS and Gaming History as artwork and story sources.

## 2026-07-29 12:12 AEST · `174c4426` · [#41](https://github.com/benbruscella/mamekit/pull/41)
### Commando, plus MAME audio A/B checks

**For players:** Commando is playable with both YM2203 sound chips, running at 59 fps inside its bezel.

**Under the hood:** This was the first new game on the BoardIR architecture. New pieces include opcode decryption on a separate Z80 `AS_OPCODES` bus, IRQ-PROM-backed interrupt timing, vectored `HOLD_LINE` interrupts and `ALL_OUTPUTS` audio routes. The audio bug was MAME's `INPUT_LINE_RESET` being treated as NMI: the sound Z80 kept re-entering, walked its stack backwards and made 1.9 million YM writes instead of about 313,000. A new `audio:compare` command records our worklet beside a real MAME `-wavwrite` run, and `audit:game-package` checks a game's local artwork and history.

## 2026-07-29 10:35 AEST · `a8b2c6f6` · [#40](https://github.com/benbruscella/mamekit/pull/40)
### BoardIR: one validated board IR and hardware packages

**For players:** Galaxian runs at about 61 fps, above its 60.6 Hz refresh, for the first time. Galaxian's background sound now follows MAME's circuit instead of running about 15x too fast. Ghosts'n Goblins shows its power-on test screens and plays at the right pitch. Space Invaders' bezel and coloured overlay now display correctly. Galaga keeps a pending vblank interrupt it used to lose.

**Under the hood:** The board compiles into one `board.json` (schema 3) under `src/ir/`, decoded at load with field-path and MAME-line errors. Callbacks become typed effects at compile time instead of regex matching in the browser. Hardware families moved into self-contained `src/hardware/<family>/` packages, and a game is now two files. Strictness surfaced real bugs: an `if/else` fallthrough that cleared IRQ0 on NMI release, an unimplemented `lshift()` that broke the Namco 53xx, dropped `NO_DUMP` ROMs and ignored YM2203 prescaler writes. Caching parsed method signatures gave the speedups.

## 2026-07-26 09:25 AEST · `f83fad91` · [#39](https://github.com/benbruscella/mamekit/pull/39)
### Ghosts'n Goblins, generated from MAME source

**For players:** Ghosts'n Goblins is generated from MAME source and pixel-identical to MAME 0.288 at every checkpoint tested. A torn vertical band in scrolling stages is gone; the bug could affect any game with a single scrolling tilemap.

**Under the hood:** The 6809 core now has a shared `compileM6809Core`, so the MC6809 lowers from `m6809.lst` (768/768 opcodes). A new OPN compiler lowers the YM2203 from MAME's bundled ymfm tables. RAM palettes lower from `set_format`, and the parser learned template classes and device-array finder tags. Runtime fixes: scrolled tilemaps now repaint the whole screen, C++ default arguments are honoured, and `irqN_line_hold` works for periodic interrupts, which was what kept the sound CPU from reading its latch. A dropped `add_route` gain on array elements had made the audio 12 dB too loud.

## 2026-07-25 10:28 AEST · `ee2a4f70` · [#37](https://github.com/benbruscella/mamekit/pull/37)
### Gyruss, generated from MAME source

**For players:** Gyruss is the eleventh arcade game generated from MAME source. Torn cyan sprite fragments no longer cut through the logo and text.

**Under the hood:** The compiler derives the five-AY8910 topology and discrete mixer from MAME, lowers static lookup tables and `set_transmask` priority, and excludes `#if 0` ROM declarations. The generic bus now lets MAME handlers own shared-RAM writes, so `update_partial()` runs before the store and mid-frame sprite changes render as on the board. Galaxian also uses these partial-raster handlers; its video goldens changed and its CPU and audio hashes did not.

## 2026-07-24 21:08 AEST · `b4f21506` · [#36](https://github.com/benbruscella/mamekit/pull/36)
### Juno First, and a fix for a high-pitched AY buzz

**For players:** Juno First is the tenth generated arcade game. A continuous high-pitched buzz in AY-3-8910 games is gone.

**Under the hood:** New pieces are the MCS-48/I8039 sound MCU from MAME source, memory-bank topology in the graph, auxiliary DAC routing through the AY worklet, and RC-filter layout inferred from handler IR. The buzz, measured at 15,860.96 Hz from an iPad recording, was a minimum-period AY tone aliasing. The mixer kept only the last native sample when dropping from about 223.7 kHz to 48 kHz. It now runs a two-pole anti-alias stage before decimation. Every executable `src/runtime` module must now have an adjacent spec, enforced by a test.

## 2026-07-24 19:41 AEST · `183af5df` · [#35](https://github.com/benbruscella/mamekit/pull/35)
### Roc'n Rope, generated from MAME source

**For players:** Roc'n Rope is generated from MAME source, and its terrain draws correctly.

**Under the hood:** MAME's M6809 opcode DSL and KONAMI-1 opcode decryption now compile into the generated CPU. The terrain bug came from `MUL`: it stores a `uint16_t`, but helper selection had guessed 8 bits from how the expression was spelled. Lowering now keeps the declared type, with a CPU regression test. Each game's acceptance run is isolated, so generated modules no longer pile up as the game list grows.

## 2026-07-24 14:21 AEST · `0b0a86e3` · [#34](https://github.com/benbruscella/mamekit/pull/34)
### Moon Patrol and generated Irem M52 hardware

**For players:** Moon Patrol is the eighth game generated from MAME source, running at 57 fps in the browser.

**Under the hood:** M6803 execution, M52 tile, sprite, background and clip-rectangle video, a nested sound board, dual AY8910s and MSM5205 ADPCM all lower from MAME source and graph facts. Executable `device_add_mconfig` trees are treated as generated compositions. CI now rejects false generation gaps.

## 2026-07-24 10:28 AEST · `95ebfafd` · [#33](https://github.com/benbruscella/mamekit/pull/33)
### Dig Dug, and Galaga's death explosion restored

**For players:** Dig Dug is the seventh game built by the compiler. Galaga's player-death explosion sound is back.

**Under the hood:** The Namco 53XX input MCU and 54XX discrete audio now come from MAME source. The missing explosion was a RAM sizing bug: hosted MCU RAM was sized from the first inherited 4-bit accessor (16 nibbles), but MAME builds the MB8844 with a 6-bit data space (64 nibbles). The compiler now reads `dataAddressBits` from the CPU constructor. The 54XX DAC ladder and op-amp filter are derived from source, and audio checks can target a frame window.

## 2026-07-23 20:50 AEST · `2886f47e` · [#30](https://github.com/benbruscella/mamekit/pull/30)
### MAMEKIT becomes a MAME source compiler

**For players:** Six arcade machines now run from code generated from MAME source: Pac-Man, Pooyan, Time Pilot, Space Invaders, Galaxian and Galaga. The other games will return one at a time through the same pipeline.

**Under the hood:** The handwritten TypeScript emulator ports were removed and replaced by a compiler: MAME C++ and its macro and opcode DSLs become an AST, then a knowledge graph, then typed IR, then generated modules. Z80 and I8080 cores, devices, Namco WSG, AY8910 and discrete AudioWorklets are all generated. `src/runtime` became hardware-neutral, and unsupported source shapes report diagnostics instead of being approximated. The branch changed 205 files, adding about 18,900 lines and deleting about 36,300.

## 2026-07-19 16:31 AEST · `28903c8a` · [#28](https://github.com/benbruscella/mamekit/pull/28)
### Pooyan and Time Pilot

**For players:** Pooyan and Time Pilot are added. They share the Konami sound board already built for Roc'n Rope. Real-ROM play was not yet verified when this merged.

**Under the hood:** The Time Pilot sound section (Z80, two AY-3-8910s, soundlatch, LS90 timer, filter switching) moved into a shared `runtime/timeplt-audio.ts`, and Roc'n Rope now uses it. Each game got a board and video module. Time Pilot's mainlatch, written through a lambda the parser emitted as a no-op, was patched to a write handler.

## 2026-07-19 14:55 AEST · `1ec78c96` · [#26](https://github.com/benbruscella/mamekit/pull/26)
### Roc'n Rope

**For players:** Roc'n Rope (Konami, 1983) is added as the seventh arcade game.

**Under the hood:** The knowledge graph now resolves includes from MAME's `shared/` directory, which brings in the `TIMEPLT_AUDIO` sound board. Devices without a clock inherit their C++ constructor default, and `DERIVED_CLOCK` resolves against the owning device. ROM patches made in a driver's `init_*` function now flow through to the shell. New board and video modules cover the KONAMI-1 CPU, its RAM-overlaid IRQ vectors and the resnet palette.

## 2026-07-09 10:05 AEST · `42164a17` · [#23](https://github.com/benbruscella/mamekit/pull/23)
### Dig Dug

**For players:** Dig Dug plays in the browser, with high scores saved in your browser.

**Under the hood:** Dig Dug reuses the Galaga Namco stack (three Z80s, WSG, 06xx, 51xx). New modules cover the 53xx DIP-switch reader, the ER2055 EAROM and the paged dirt background. The 53xx is an HLE recovered from MAME 0.121, because later MAME uses the MCU dump. The generator now maps one driver file to several board families by machine name, since `galaga.cpp` hosts both games.

## 2026-07-07 20:16 AEST · `53b628e6` · [#19](https://github.com/benbruscella/mamekit/pull/19)
### The NES, the first console

**For players:** The NES is the first console. The boot menu has Arcade and Consoles tabs, and the NES room has a cartridge shelf: drop your own Super Mario Bros. dump and it plays. Carts are identified by CRC and kept in your own browser, and each is shown as tested, experimental or unsupported before you drop it.

**Under the hood:** The parser learned the `CONS/SYST/COMP` macros, `SOFTWARE_LIST`, console screen setters and slot-device defaults. Constants now resolve from external device headers, and input ports come from the controller slot device. `src/kg/softlist.ts` turns `hash/nes.xml` into a 4,545-entry cart catalog. This first version used handwritten 6502/RP2A03, PPU, APU and mapper (NROM, UxROM, CNROM, MMC1, MMC3) modules.

## 2026-07-07 17:07 AEST · `c75b9578` · [#18](https://github.com/benbruscella/mamekit/pull/18)
### Audio scheduling and mix fixes

**For players:** A periodic crackle every 1.7 seconds or so is gone. Ghosts'n Goblins has sound again, Moon Patrol's explosions are fixed, and Gyruss's drums no longer drown out its theme.

**Under the hood:** The worklet scheduler now paces by the board's true refresh (60.606 Hz, not 60). Sound writes are batched into one `postMessage` per emulated frame across all worklets; Juno First's DAC had been sending about 4,000 messages a second. Gyruss mix weights and DAC gain come from the driver's discrete resistor network. `?debug` streams scheduler telemetry.

## 2026-07-07 17:05 AEST · `3d99299d` · [#15](https://github.com/benbruscella/mamekit/pull/15)
### Audio levels calibrated against real MAME

**For players:** Juno First's drums and speech are no longer buried about 9 dB under the music, and AY-3-8910 music plays at the right level.

**Under the hood:** A Lua write-tap on real MAME 0.288 showed the emulation matched write for write; the gap was all in rendering. AY channel gain was 9.4 dB hot against MAME's `ay8910.cpp` scaling. A fixed 0.5 ms DAC ramp never finished on fast write streams, so the ramp is now half the stream's own write gap. Per-band levels now sit within about 1.2 dB of a real MAME recording.

## 2026-07-07 10:39 AEST · `dcff5b33` · [#14](https://github.com/benbruscella/mamekit/pull/14)
### mame2js is renamed MAMEKIT

**For players:** The project, first called mame2js, is now MAMEKIT. The site has a short legal footer: no ROMs are hosted or stored, and the project is independent of MAMEDEV.

**Under the hood:** The package, CLI, `window.mamekit` debug handle, storage prefix and deploy paths were all renamed; the menu purges the old `mame2js:*` keys and IndexedDB data from visitors' browsers. The README was rewritten around what the project is and is not, with a per-machine status table.

## 2026-07-07 10:22 AEST · `ea0bddf2` · [#13](https://github.com/benbruscella/mamekit/pull/13)
### Juno First, no ROM storage, and timed audio writes

**For players:** Juno First is playable at 61 fps in its original bezel. Gyruss now plays real percussion instead of a stub. ROMs are never stored or fetched: a drag-and-drop is the only source, each page load. Older ROM sets from clone families are accepted. Games still being built show "IN DEVELOPMENT" instead of crashing.

**Under the hood:** A new MCS-48 (i8039) core runs the sound MCU on both boards. Sound writes carry a scanline-derived timestamp so the worklet applies them at the right sample; this removed the Konami "chirp". Konami RC filters and Moon Patrol's MSM5205 routing were added. Cpp `##` token pasting in port macros was fixed, which gave Juno First its left and right inputs. New tools render audio headlessly and A/B it against MAME.

## 2026-07-06 19:41 AEST · `07865ca2` · [#9](https://github.com/benbruscella/mamekit/pull/9)
### Ghosts'n Goblins, the first Capcom board

**For players:** Ghosts'n Goblins plays at 60 fps with music. ROM sets that use older chip names (such as `gg3`/`gg4`/`gg5`) now validate, for every game.

**Under the hood:** A YM2203 FM engine was ported from ymfm, with its SSG half on the existing AY8910 core. The MC6809 gained an IRQ acknowledge counter for faithful `HOLD_LINE`, because the boot code masks IRQs and counts vblanks with `SYNC`. The generator now reads every `ROM_START` block in a driver and emits per-slot alternate CRCs.

## 2026-07-06 15:15 AEST · `4ef94d1f` · [#7](https://github.com/benbruscella/mamekit/pull/7)
### Deploy to GitHub Pages

**For players:** The site went live on GitHub Pages (then at `/mame2js/`). ROMs are never published: you load your own zip, checked chip by chip.

**Under the hood:** All app URLs became relative, so one build works at any base path. `games.json` is emitted at generate time. `npm run deploy` publishes `dist/` to a history-free `gh-pages` branch, with artwork excluded unless `--artwork` is passed.

## 2026-07-06 13:49 AEST · `51b605d6` · [#6](https://github.com/benbruscella/mamekit/pull/6)
### Gyruss, Space Invaders, Moon Patrol, and game stories

**For players:** Gyruss, Space Invaders and Moon Patrol are playable, taking the project (then mame2js) from three games to six. Clicking a game opens a story page with marquee, flyer, cabinet photo, machine facts and the Gaming History write-up. A ROM drop zone lists the chips a zip needs and checks it before booting.

**Under the hood:** New spec-tested cores, then ported by hand: M6809 with KONAMI-1 decryption, Intel 8080, M6803, MB14241, MSM5205, AY-3-8910 and a Space Invaders sound synth. The parser gained multi-line port macros, `PORT_INCLUDE`/`PORT_MODIFY`, scoped `set_addrmap` patches and per-field input polarity. A Markdown dossier is generated per game.

## 2026-07-05 23:55 AEST · `d9d5da99` · [#2](https://github.com/benbruscella/mamekit/pull/2)
### Pac-Man, Galaxian, and a boot menu

**For players:** Pac-Man and Galaxian boot and play. A single app (the project was then called mame2js) has a boot menu like a video-store shelf, with search and keyboard browsing, and each game plays inside its scanned cabinet bezel. Galaga gains its explosion sound.

**Under the hood:** The parser learned modern `XTAL` constants, port ranges, Z80 I/O maps, address-map and machine-config composition, `GFXDECODE_SCALE` and per-field input polarity. Active-high inputs had caused Galaxian's stuck-coin boot loop. Pac-Man's `AAAAAAAA` attract text was a missing `PORT_CONFNAME`, not an emulation bug. Each game's output became data only (`config.json`, `meta.json`), and Ctrl is permanently unbound.

## 2026-07-05 16:35 AEST · `9bdb3d72` · before pull requests
### mame2js: the first commit, and Galaga plays

**For players:** Galaga ran in the browser, compiled from MAME's source.

**Under the hood:** The project began as mame2js, a knowledge-graph-first MAME-to-TypeScript transpiler: parse the driver, build a graph of its devices, maps and handlers, and generate code a browser runs. The README and the first agent-facing docs followed the same afternoon (`bbf256e4`, `1a757909`). It was renamed MAMEKIT two days later (#14).
