---
name: speed-gates-314
description: "#314 (2026-12-03): fps only warns; the gate is deterministic work counts in src/games/work/<contract>.json (5% + 1,000 floor, totals gated, interpreted-by-name reported)"
metadata:
  type: project
---

Since #314, a contract never fails on fps. Below `minimumFps` it prints `please check fps:`, and the matrix turns that into a CI `::warning` and a job-summary line. The speed gate is the work count: `src/ir/work-count.ts` counts rounds, timers (screen line events included), bus handler calls, interpreted calls and stream updates/samples, and the board snapshot supplies cycles. The counts are recorded per contract and checkpoint in `src/games/work/<key>.json` by `record-goldens` (`--from-sweep` works too). A rise of >5% and >1,000 fails; a fall prints `work fell:`. The user chose: JSON per contract, gate totals only, 5% plus an absolute floor.

**Why:** fps floors failed CI on runner speed alone (dkong 9 times in 60 runs).
**How to apply:** after a change that adds work, re-record with a stated reason. The counts are byte-identical across runs and under `--jobs 8` load, so any difference is real. The counters cost nothing measurable on this Mac. nes:smb1 flaked 2 times in ~22 runs, with and without counters, the same as [[acceptance-run-flake]]. Related: [[speed-309]], [[use-sweep-not-matrix]].

Merged in PR #315 (2026-12-03). CI's arm64 runners have `perf_event_paranoid` 4: `perf stat -e instructions:u` works only under sudo, so the user's runs are refused. Instruction counts include V8 JIT and GC, so they would only ever be reported, never gated. The "Hardware counter probe" job is kept, not required. On the first CI run kungfum, frogger and scramble each came in under their thresholds by less than 0.5 fps, which is runner noise.
