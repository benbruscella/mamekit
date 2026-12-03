---
name: use-sweep-not-matrix
description: Validation speed — find moved goldens with `mamekit sweep --jobs 8`, write them with `record-goldens --from-sweep`, never loop the serial acceptance matrix
metadata:
  type: feedback
---

For "which goldens moved" use `npm run mamekit -- sweep --jobs 8` (about 18 minutes for 110 contracts, classified by what moved), then `node src/games/record-goldens.ts --from-sweep .mamekit/sweep/<started> <contracts>` to write the named goldens from the sweep's own results. Run unit tests and `audit:generated` beside the sweep. `test:games:matrix` is the fps-honest gate; locally give it `--jobs N` (reruns alone whatever failed beside others).

**Why:** on 2026-12-02 (#309) the user said "why is everything still so slow?" and "can we speed it up more first? it's so slow". I had run the one-at-a-time matrix twice (68 minutes each) plus a serial golden re-record, when the sweep already existed. MAME was not the slow side: its runs are cached.

**How to apply:** before any full validation pass, plan it as parallel jobs on dist's snapshot (sweep + unit + audit together, then compare `--jobs 10`). Related: [[frugal-blast-radius]], [[gen-all-at-end]], [[sweep-watch-command]].
