---
name: shelf-330
description: "#330 shelves: one room (room.ts) for consoles and computers, shelf/<list>.json from softlist + audit + src/games/shelf evidence; per-machine app modules; evidence-run pitfalls"
metadata:
  type: project
---

Issue #330 (2026-12) replaced the hand-written `CART_GAME_SUPPORT`, `carts.json`
and `software/<list>.available.json` (all gone) with one model. Supersedes the
wiring described in [[nes-console-shelf]] and [[computer-software-room]].

- `src/runtime/room.ts` is the one room; `console.ts` and `software.ts` only
  supply a `RoomMedia`. `topbar.ts` is the bar the menu wears too.
- The shelf is `shelf/<list>.json` (`src/gen/shelf-index.ts`): titles (cloneof
  families) whose versions have a verified dump in the audit AND a passing
  check in `src/games/shelf/<target>.json`. Nothing is listed unchecked.
- Checks: `npm run mamekit -- against <target> --shelf boards|all|<names>`
  (`--versions`, `--retry`, `--fresh`, `--limit`). Pass = `exact` or `runs`;
  a still picture identical to MAME's is `exact`; a picture two different
  families share is the machine's own and vouches for neither.
- User decisions (2026-12-05): bar is "runs and is the cartridge" (pixel-exact
  is a badge, not a gate); seed = old hand-written titles + one per board,
  wider batches need the user's OK ([[ask-before-mame-sweeps]]); TOSEC lists
  stay out (MAME lists only); one PR, staged on the branch.
- The app no longer imports every machine: `app/registry.js` maps game ->
  `app/machine/<game>.js` (board + the devices the hardware manifest's `uses`
  and `composedOf` name). The acceptance harness loads the same module, so a
  missing device fails a contract. Menu JS went 90 MB -> 2.4 MB.

**Pitfalls hit:**
- The evidence tool imports live `src`: editing a runtime file mid-run wrote
  34 `SyntaxError` verdicts. Run long batches from a copy of `src`+`tools`
  with `--dist <snapshot>` and `src/games/shelf` symlinked back.
- Two softlist sets can be the same chips (smetroidu/smetroidj, zelda3u):
  identification takes the name the file was filed as (`prefer` argument),
  else the harness says "identifies as <twin>".
- `mamekit:`-prefixed storage keys are purged by the menu on every visit; room
  and menu place keys are `mamekit-…`.
- `tools/cart-art.ts` scopes are now `shelf` (default, from the shelf index)
  and `library` (every verified dump).
