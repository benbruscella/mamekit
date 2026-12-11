---
name: gen-all-at-end
description: While developing one game, compile only that game; gen:all is fine once at the very end as a final check, never during iteration
metadata:
  node_type: memory
  type: feedback
  originSessionId: 9e9e69c6-e37f-4806-b877-66271b86f0e4
  modified: 2026-12-06T08:59:23.557Z
---

MAMEKIT compiles one game at a time. While developing a game, never run `gen:all`. Build only that game:
- Compiler changes: `npm run game:dev -- <t>`.
- Runtime-only changes: `npm run mamekit -- build --out .cache/dev/<t>`.
- Fill `dist` for `mamekit gate` / `game:check`: `node bin/mamekit.js <t> --skip-app`, then `node bin/mamekit.js --build-runtime --build-app --targets <t>`. The gate refuses a candidate, so `game:promote` comes first.

One `gen:all` (with `test:current`) at the very end, when the work is done, is fine "just to make sure" nothing else broke. Tell the user before starting it.

**Why:** gen:all costs about an hour with the sweep and blocks the dev server's dist. The user objected to gen:all during development: 2026-11-18 (SNES) and 2026-12-06 (#333 scobra, #335 paperboy, #334 altbeast). On 2026-12-06 (#334) they clarified: "you can do it at the end just to make sure". The rule is single-target while iterating, one final gen:all.

**How to apply:** never reach for gen:all to unblock a gate or check mid-work; use the single-target commands above and targeted rebuilds of affected games ([[frugal-blast-radius]]). Keep exactly one gen:all for the end-of-work checklist. See [[single-target-gen-scope]].
