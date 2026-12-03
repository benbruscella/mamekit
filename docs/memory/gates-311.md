---
name: gates-311
description: "#311: MAME's hashes as the gate (src/games/mame/), refusal to move away from MAME, candidate checks in CI by blast radius, per-machine unresolved list, dropped configuration-call audit; pitfalls found on the way"
metadata:
  node_type: memory
  type: project
  originSessionId: edf49a13-39f7-4544-9704-bf4b77c183c1
  modified: 2026-12-03T20:10:56.825Z
---

#311 (branch `311-gates-tooling-and-scheduler-gaps`, Dec 2026). The user chose: every exact frame in the gate, RAM chained every frame, a departure = flag + reason in the file, cache-only MAME first, candidates by blast radius, dropped configuration calls = "gate + declared consumers".

- **`mamekit gate`** writes `src/games/mame/<contract>.json` from cached MAME runs (`against --mame-cache-only`), then a harness probe (gate-child) keeps only the frames ours matches. Analog boards (arkanoid, centiped, missile, marble, polepos) lose late frames: the harness interpolates analog input by beam (`frameFraction`), the comparison sets it null.
- **The meter must run inside the board's own `uncounted`** (dist `runtime/ir/work-count.js`, passed to `GateMeter.attach`). Its RAM reads go through bus handlers and pengo's work counts rose 16 handler calls a frame until fixed. Importing src's work-count gives a different module instance from the board's.
- `record-goldens --away-from-mame "<reason>"` is the only way past a gate move; it drops the moved pictures and the RAM chain from the first move on.
- Sweep reads the live dist: regenerating any target mid-sweep fails every later contract with "Cannot find module dist/app/registry.js" ([[dist-rebuild-breaks-sweeps]]).
- Dropped configuration calls: `src/gen/configuration-calls.ts`, checked in `audit:generated`. Derived-config `remove_*_callback()` needed handling in two places: kg/build.ts shadowing and emit-machine's inline-delegate fallback (it re-derives setters from the device's raw config lines, base and patch together).
- A composite device's children are collected through its config's CALLS chain too (mame/hardware.ts), or a derived device whose add_mconfig only calls its base's (Q*bert's REV1A) reports as a generation gap.
- The unresolved census (`node tools/unresolved-calls.ts`) gives no stale list if any run crashes under load (SIGBUS, rewind flake), and a filtered re-run is "partial" and **overwrites** `.cache/unresolved-calls/report.json`. Keep the full run's log; merge the re-run by hand (lines over 6 machines are cut short: settle them from the per-contract counts). The first census of #311 found 60 of 95 entries stale (fixed in #303/#309 but left listed).
- e2e canvas test order: regions, checkpoints, sound writes, then the snapshot. A board failing only the snapshot matches its golden in the browser, so refresh the snapshot. Open (Dec 2026, not caused by #311): gauntlet/polepos/venture count exactly half the golden's writes in the browser (goldens from #243); sample boards (congo, panic, zaxxon, carnival) miss nonzero writes, and e2e can't fix that by dropping the sample zip, even with a reload (the app keeps a dropped set "for the next start").
- Epic leftovers found already fixed: 6.3 hpos in one-line rounds (#303), rtype soundcpu I/O taps and Gauntlet's 803170/80300e taps (#299/#301). 7.6: no generated board has a STREAM_SYNCHRONOUS device.

Related: [[speed-gates-314]], [[exact-ties-309]], [[use-sweep-not-matrix]].
