---
name: mooncrst-338
description: "Moon Cresta #338 (PR #339) — \"source-complete\" game:init still hid three generic gaps; bin/mamekit.js ignores MAMEKIT_OUT_ROOT"
metadata:
  node_type: memory
  type: project
  originSessionId: f52b8891-fb86-4b3a-8888-1de1b3810fbc
  modified: 2026-12-06T07:18:27.380Z
---

Moon Cresta (#338, PR #339, 2026-12-06) is RAM-exact, pixel-exact and audio-level with MAME. The trial `game:init` report said source-complete (37/37 methods), but the game still ran encrypted code and played Galaxian's mix. A runtime report says nothing about driver-init ROM work or discrete tables, so run `mamekit against` before believing it.

Gaps fixed generically:
- driver-init program: writes through a helper's `uint8_t *dest` param count; non-ROM calls such as `common_init` are dropped
- `applyHostedRouteEdits` in kg/build.ts now carries a device sub-config's setters onto base-built devices; route and replace statements are excluded, otherwise `reset_routes()` became a configuration call on Q*bert's DAC
- `&(name)` in aggregates (DISCRETE_IMPORT)
- MOONCRST_SOUND added to DEVICE_MAME_TYPES

**Why:** a silently dropped table or setter gives a plausible but wrong machine (quiet by 7 dB, not silent).

**How to apply:** check blast radius by building every accepted target's source graph (cheap, in-process). Then regenerate only the touched targets and compare them with `generatedSemanticBaseline` against src/games/semantic-baseline.json. `node bin/mamekit.js <game>` writes to `dist` unless you pass `--out`; `MAMEKIT_OUT_ROOT` is ignored, so remove stray targets from dist afterwards. See [[frugal-blast-radius]], [[semantic-baseline-attribution]].
