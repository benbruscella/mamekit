---
name: diverge-tap-addressing
description: "`mamekit diverge --io` pitfalls found in #309: TMS34010 taps are byte addresses (bit address / 8), the C64's CPU tag is u7, ours does not log a CPU's internal I/O registers, and a discarded dummy read can be the first reported difference"
metadata:
  node_type: memory
  type: reference
  originSessionId: a413689f-3730-4ca0-a7e1-0c32b10f9557
  modified: 2026-12-01T14:52:07.093Z
---

Found while working #309's rows (2026-12-01/02); each cost a wasted MAME run.

- **TMS34010 boards (mk, nbajam):** `--io maincpu:a-b` takes byte addresses, the map's bit address divided by 8. VRAM `0-7ffff`, main RAM `200000-27ffff`, palette `300000-30ffff`, DMA `350000-35001f`, control `360000-360003`, the CPU's own I/O registers `18000000-1800003f`. A range given in bit addresses taps nothing and reports "identical, 0 accesses".
- **The CPU's internal I/O registers** (HCOUNT and friends) are logged on MAME's side only, so tapping them makes every one a "one side stops" difference. Read `mame-io.txt` directly instead.
- **C64:** the processor is `u7`, not `maincpu`. A board with no device handler in its maps (missile, c64) needs `--io` named by hand; `--io <cpu>:0-ffff` for a few frames is fine.
- **The first reported difference may be harmless:** a 6502 indexed store's dummy read of a POKEY register differs in value long before anything the program uses does. Filter the two logs (`.cache/compare/diverge/<target>/mame-io.txt`, `ours-io.txt`) for the first difference the program acts on.
- **A stale device read is MAME's behaviour:** a standalone execute device (POKEY) stands where MAME's last timeslice ended, so RANDOM and the pot counters read as of the last timer, synchronize or quantum end. To find which, brute-force the offset that gives MAME's value from our poly table and convert cycles to time.
- **`--watch <cpu>`** adds each access's PC and reruns MAME; with it and a ROM dump from `board.regions.<cpu>` a hand decode of 30 words finds the branch (mk's protection loop).

Related: [[mamekit-compare-commands]], [[single-target-gen-scope]] (a device-compiler fix needs `--build-runtime --build-app`, not a single-target regenerate).
