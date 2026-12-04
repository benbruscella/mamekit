---
name: e2e-live-audio-gap
description: "e2e 'audible at full speed': whole-run silence comes and goes on this Mac (rerun); single failures meant guessed input; crashes/boot timeouts under 4 workers pass on retry"
metadata:
  node_type: memory
  type: project
  originSessionId: edf49a13-39f7-4544-9704-bf4b77c183c1
  modified: 2026-12-04T01:44:28.494Z
---

The "boots, takes a coin and is audible at full speed" test sometimes fails
for nearly every board in a full `npm run test:e2e` on this Mac (peak exactly
0): Aug 2026, the #311 run, and one of three full runs on 2026-12-04 (#317).
The next full run, same code, passed every board's audible test, as do single
runs and four-worker runs of a dozen boards. So blanket silence across a whole
run is this machine, not the code: rerun before investigating. Since #317 a
silence failure prints `audioDiagnosis` (the board's nonzero writes, the
AudioContext's state and whether its clock advanced), which says next time
whether it is the board or the audio graph.

What it turned out to be when one failed:
- **Guessed input**: the test pressed one coin, start and fire on a fixed
  clock. Battlezone needs two coins per credit; Final Fight is silent until
  frame 1,603, after its second start. The test now plays the contract's whole
  schedule by the board's frame count (`boardFrame`) and stops once audible.
- **Load**: under the default four workers a board can miss the 60 s boot
  ("neither the drop screen nor the machine appeared"); rerun alone before
  investigating.

Netplay on this Mac needs `--disable-features=WebRtcHideLocalIpsWithMdns`
(in `e2e/playwright.config.ts` since #317): macOS local network privacy keeps
Chromium's mDNS host candidates from resolving and the room's connection fails.

Related: [[e2e-webserver-is-the-browser-check]], [[gates-311]].
