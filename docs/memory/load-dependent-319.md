---
name: load-dependent-319
description: "#319: mslug's browser state flake was the qa replay reading the host clock (RTC), not load; polepos's sound-hash flake didn't recur in 131 runs (host fault)"
metadata:
  type: project
---

2026-12-04, branch `issue-319-load-dependent` (commit 54cec574).

- **A "load-dependent" state flake on a board with a clock chip can be the host's clock.** The browser's `?qa=1` replay booted without `baseTime`, so the uPD4990A read `new Date()`. mslug's BIOS keeps the date in RAM: 23:59:45 moves checkpoints 1200/2400/3000, while 12:00:00 moves none. The fix passes `CONTRACT_BASE_TIME` in qa mode. The arcade contract test holds the page clock (`page.clock.setFixedTime`) at 2026-12-04 23:59:45 so a regression fails every run. Use a frozen clock, not a shifted ticking one: the moment the BIOS reads it must be exact.
- Boards that compile a clock chip: mslug (UPD4990A); ffight/sf2 mention M48T35.
- polepos: 131 looped runs gave no hash drift. One died on a V8 Maglev background-compile CHECK, the [[host-machine-faults]] family.

**How to apply:** before calling a browser-only state mismatch "load", check whether the board has a clock chip and whether the page set `baseTime`.
