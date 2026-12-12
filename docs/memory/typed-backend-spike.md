---
name: typed-backend-spike
description: "2026-12-07 YM2151 spike — typed-heap emission is 5.4x faster than current generated code, bit-exact; basis for a backend re-architecture"
metadata:
  node_type: memory
  type: project
  originSessionId: 7e1ea24b-aeae-46c3-b457-a1d11aecd8f1
  modified: 2026-12-07T11:23:11.142Z
---

On 2026-12-07 (PR #342 branch t3/fix-mk2-fps), a hand-written scratchpad port of ymfm's YM2151, written as a typed backend would emit it, was measured against today's generated code and native C++. In that design all state lives in one ArrayBuffer, an object is a byte address, a field is a fixed offset read through the view of its C++ type, and calls are static.

- Results: typed ~700 ns/sample, current ~3,800 ns, native clang -O2 ~190 ns. The weighted output was identical on all three (24009068 24009068).
- In mk, ym2151.js is 17.5% of self time. Generated device code plus generated-device.js/execute.js helpers is about 70%, so the gain only matters if every device converts. The YM2151 alone is about 1.2x.
- The current emitter's cost comes from member lookups through `runtime.members`, `$d?.` optional calls, `?? 0`, untyped `__shr_`/`__add_` helpers and object-per-instance state, even though the static types are known.

**Why:** the user asked whether we need to re-architect for mk speed ("don't cheat, if we can't get 100% then we cant"). The spike was the agreed proof before any wider change.

**Not a port:** the hand-written YM2151 lived only in the scratchpad, as a speed benchmark. It must never land in `src`. A typed backend is an emitter change: every device's typed code is generated from MAME's source, as today's is (CLAUDE.md HARD RULES).

**How to apply:** a typed backend must keep host features (save states can snapshot the heap via a name→offset layout table) and the compare tools (`diverge --state` reads members by name) working. Convert one device at a time, gated by sweep/hash equality. Related: [[speed-310]], [[interpreter-share-is-the-budget]], [[runtime-cost-of-declared-types]].
