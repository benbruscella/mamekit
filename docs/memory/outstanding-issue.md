---
name: outstanding-issue
description: "#247 (the outstanding-gaps epic) closed 2026-12-01; a new finding gets its own issue; #309 accuracy, #310 speed (closed; continued in #326), #311 tooling"
metadata:
  type: feedback
---

#247 was the log of known-but-unfixed gaps. On 2026-12-01 the user said it was "blowing out" and agreed to close it once every entry had a home:
- #309: one full comparison with MAME, then pictures, played runs and sound onsets.
- #310: CI speed and fps floors.
- #311: gates, tooling and scheduler gaps.
- #186: Game Boy.
- Opened 2026-12-12: #344 `levels --chips` below-rate streams, #345 `--dist` absolute paths, #346 `MAMEKIT_OUT_ROOT` in the CLI, #347 `levels --solves` compares nothing, #348 Mario solver ulps, #349 OKIM6295 one sample early.
- Known differences (14.1, 14.3, 14.6, 14.12) and flakes (7.8, 11.4) are recorded in its closing table, not being worked on.

**Why:** a log with no finish line can't be closed, and it mixed bugs, old compares, floors and flakes.
**How to apply:** put a new finding in the open issue it belongs to, or open a new one. Don't add to #247 and don't start another catch-all log. Its body is kept so `(issue #247, 5.2)` comments resolve; don't add new code references to it. Never recreate docs/OUTSTANDING.md. Related: [[sound-242]], [[issue-progress-comments]], [[compare-coverage-limits]].
