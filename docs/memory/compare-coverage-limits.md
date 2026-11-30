---
name: compare-coverage-limits
description: "mamekit record/compare: no played run measures RAM; RAM dumps stop at 256 MB (CPS-1 at frame 1016 of 3600), so 'RAM identical' can miss the frames whose pictures differ"
metadata:
  type: project
---

Found 2026-12-01 in `tools/compare/baseline.ts` (`unitPlan`, `ramWindow`, `RAM_BUDGET_BYTES`), checked against the stored plans of `compare --against 77835105`:
- The contract-input run has no `--ram` on any scenario.
- RAM is truncated on 6: ffight, sf2, sf2ce at 1016 of 3600; ghouls 1016 of 2300; mslug 2016 of 3000; snes/smkart 2048 of 3000.
- RAM isn't planned on 7: missile, phoenix, spec128 menu and tape, spectrum basic, tape and cartridge.

**Why:** 14.5 said "pictures differ with RAM identical" for CPS-1, but the pictures go wrong at 1200 and RAM stopped at 1016.
**How to apply:** before calling a picture difference a video fault, check the RAM window covers that frame and that the run was the same input. #309 section 1 fixes the holes. [[ram-and-pictures-303]]
