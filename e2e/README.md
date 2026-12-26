# BROWSER QA (e2e)

Playwright tests that play every supported machine through the real app.

`npm run test:games` proves a generated board behaves correctly when driven
directly from Node. It never opens the app: no DOM, no canvas, no
AudioWorklet, no keyboard. Everything a visitor touches is therefore unproven
by that gate, which is how a broken audio path can pass it and still ship a
silent game. This suite closes that gap, and it is what replaces play-testing
each machine by hand.

## LAYOUT

```
e2e/
├── playwright.config.ts   projects, the dev server, snapshot locations
├── specs/
│   ├── arcade.spec.ts     every accepted machine, boot -> coin -> play
│   ├── console.spec.ts    the console room: tab, shelf, cartridge fetch
│   ├── gamepad.spec.ts    a synthetic Standard Gamepad through the shell's poll
│   ├── kept-set.spec.ts   a kept set cleared when the machine's requirements change
│   ├── pointer.spec.ts    real mouse travel over the screen turning a dial (spinner)
│   ├── rom-search.spec.ts opt-in: is the romset findable on the web
│   └── touch.spec.ts      thumbs on an emulated phone, upright and on its side
├── support/
│   ├── contracts.ts       the src/games inventory, as data
│   └── game.ts            booting, replaying, audio and screen read-back
└── snapshots/             one presented frame per machine
```

## WHAT IS CHECKED

`arcade.spec.ts` runs two passes per machine.

The **contract pass** loads `/app/<section>/<game>/?qa=1`, feeds the app's own ROM
picker from `.data/roms`, with the machine's sample sets from `.data/samples`
(`MAMEKIT_SAMPLES`) after its ROMs as the Node contract runs with them, and
replays that machine's accepted input schedule —
coin, start, joystick, buttons — through window key events. `?qa=1` parks the
wall-clock timestep so the test owns frame advancement, and boots the board at
the contracts' `-rtc` (`CONTRACT_BASE_TIME`) rather than the host's clock, as
the Node harness and MAME's reference do; every other part of the page is
untouched. The test holds the page's own clock at 2026-12-04 23:59:45, a moment
that moves Metal Slug's BIOS date into three checkpoints, so a replay that
reads the host's time fails every run (#319). It then compares:

- assembled region hashes, so the picker built the accepted ROM set;
- every checkpoint's framebuffer and CPU/device state hash against the golden
  in `src/games/<game>.ts`;
- the sound-register writes the board emitted, against the token's accepted
  audio golden;
- the presented canvas against `snapshots/<game>-final.png`.

The goldens are the ones the Node contract already owns. There is no second
baseline to keep in step: a browser failure means the app path diverged.

`console.spec.ts` covers the NES room; the consoles' gameplay is accepted by
their own Node contracts, each against a cartridge (`nes:smb1`,
`coleco:dkong`, `a2600:combat`, `gameboy:tetris`). It checks
that the boot menu offers a CONSOLES tab with the machine on it, and that every
title the machine claims support for is on the shelf with a cartridge scan and
an enabled "⌕ Search" button. With `MAMEKIT_E2E_ROMSEARCH=1` it also fetches a
cartridge from the mirror, boots it, and asserts the canvas is not blank.

The **live pass** loads the same machine with its normal run loop and plays it
in real time with real key events. It plays the contract's own schedule, each
action at its frame by the board's own count, until sound reaches the
speakers or the schedule ends, because machines differ in when they take a
coin, how many make a credit (Battlezone two), what is set up first (the
Williams service menu) and when they first make a sound (Final Fight not until
frame 1,603). It checks that the machine reaches full
speed and that sound actually reaches the speakers, measured on the app's own
AudioWorklet graph. Attract mode measures exactly `0` there, so the threshold
is not a judgement call.

### WHY BOTH AUDIO CHECKS

The live pass only asks "did *anything* reach the speakers", which a single
broken channel passes easily. Gyruss shipped with its entire i8039 percussion
channel emitting nothing — issue #58's missing swarm — while the AYs kept the
music playing, so every check still went green.

The contract pass therefore also compares the *stream*: how many sound-register
writes the board emitted, and how many were nonzero, against the token's
golden. Restoring Gyruss's channel moved that count from 72,835 to 193,874.
The total must match exactly; the nonzero count within 0.01%, because the
golden comes from Node's V8 and the browser runs Chromium's, and in a
near-silent stretch one engine's mix lands on exactly 0.0 where the other
leaves a residue of about 1e-12 (Mario differs by four in 1.49 million).

Be clear about what this buys. It catches a channel **going** silent, because
the count collapses against a golden recorded while it worked. It cannot catch
a channel that was **never** wired: Gyruss's golden was recorded from the
broken machine, so it agreed with itself. Only a comparison against real MAME
finds that class of bug — see the register-stream diff described in
[TESTING](../docs/TESTING.md) and used to find #58.

The offline PCM hash stays in the Node contract. Browser audio is rendered in
real time by the AudioWorklet and cannot reproduce it, so the browser checks
what the board *asked for* and the Node gate checks what the DSP *made of it*.

`rom-search.spec.ts` clicks the drop screen's "Try web search" button and
requires the public mirror to hand back a set that passes the CRC manifest and
boots. It downloads real romsets, so it is off unless
`MAMEKIT_E2E_ROMSEARCH=1`.

## RUNNING

This gate is local only: CI has no browser job, and a machine may take minutes
to replay. (CI does fetch the accepted ROMs and run every Node contract; ROMs
are never committed.) Generate a clean distribution first.

```sh
npm run test:current          # clean dist the suite will drive
npm run test:e2e              # every accepted arcade machine, headless
npm run test:e2e:headed       # watch it play in a real browser window
MAMEKIT_E2E_GAMES=invaders,pacman npm run test:e2e
MAMEKIT_E2E_ROMSEARCH=1 npm run test:e2e
```

The suite starts `mamekit --serve` itself, which recompiles the app from the
current tree, and reuses a server already listening on the port.

| Variable | Effect |
|---|---|
| `MAMEKIT_HEADED=1` | Open a real browser window. Playwright's own `--headed` does the same. |
| `MAMEKIT_E2E_GAMES` | Comma-separated machines to cover, instead of all of them. |
| `MAMEKIT_E2E_ROMSEARCH=1` | Also run the web-search spec, which downloads real romsets. |
| `MAMEKIT_SLOWMO` | Milliseconds between Playwright actions; only useful headed. |
| `MAMEKIT_PORT` | Port for the dev server (default 8280). |
| `PLAYWRIGHT_WORKERS` | Parallel machines. |

The browser runs with `--disable-features=WebRtcHideLocalIpsWithMdns`: the
netplay spec's two pages connect over WebRTC on one machine, and macOS's local
network privacy can stop Chromium's mDNS host names from resolving, which
fails the connection before it starts. Under the default four workers a slow
board can miss the 60-second boot ("neither the drop screen nor the machine
appeared"); run it alone before investigating.

### WATCHING IT PLAY

Headed drops to one worker on its own, so machines come up one at a time
rather than four windows at once. Pair it with `MAMEKIT_E2E_GAMES` to sit with
a single machine:

```sh
MAMEKIT_E2E_GAMES=invaders npm run test:e2e:headed
```

The live pass is the watchable one: it runs at the machine's real refresh rate
for about fifteen seconds, inserting a coin, pressing start and playing. The
contract pass drives frames itself and finishes a 600-frame contract in a
couple of seconds, which is the point of it.

## WHICH MACHINES TO RUN

After a runtime or compiler change, `npm run blast-radius` derives the affected
machines from the generated artifacts and prints the `MAMEKIT_E2E_GAMES=...`
command for exactly those, instead of sweeping all of them:

```sh
node tools/blast-radius.ts --device NAMCO_53XX
node tools/blast-radius.ts --multi-slot
node tools/blast-radius.ts                    # infer from the working diff
```

Query the mechanism you changed, not the file you edited. A generic
`src/runtime` module reaches every machine and the tool says so.

## SNAPSHOTS

`snapshots/<game>-final.png` is the canvas backing store — the rotated frame
the shell actually blitted, at native resolution — not a rendered element
screenshot, which drifts by a pixel between headed and headless windows.

Record with `npm run test:e2e:record`, and only after the checkpoint hashes
pass: the image is pinned by a golden that was already reviewed, so recording
it is not a decision. A snapshot that changes while the hashes still match
means the presentation path changed, not the machine.

## ADDING A MACHINE

Nothing. The set comes from `src/games`, so a new token joins browser QA when
it is added and leaves the moment it moves to `src/games/disabled/`. Only the
`snapshots/<game>-final.png` baseline needs recording.
