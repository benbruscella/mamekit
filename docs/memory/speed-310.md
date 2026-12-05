---
name: speed-310
description: "#310 (Dec 2026): closing interpreter fallbacks cut interpreted calls massively but moved fps little except spyhunt/scramble/bublbobl; composed devices' handlers were never compiled; two emitter parity bugs found; next lever is typed pointers in emitted code"
metadata:
  node_type: memory
  type: project
  originSessionId: b5c31a69-8a5c-441f-a796-066d6679def3
  modified: 2026-12-04T14:14:25.555Z
---

Branch `310-win-back-speed-compiled-chips-and-exact-timing`, commits 04080f10 and 3c33588d (2026-12-04/05). The user chose "close the fallbacks first".

**Finding why a method stays interpreted.** `interpretedByName` in `src/games/work/<contract>.json` names the methods. Then add a temporary env-gated trace in `generatedDeviceMethodsSource` (root, selected, overloaded) and in `supportsMethod` (the first unsupported expression), and rebuild with `--build-runtime --build-app`. Board-scope methods only trace through a per-game `node bin/mamekit.js <game> --no-cache`. The trace's className label is unreliable.

**Gaps closed:** data-only `(u8 data)` and space-first `(address_space &space, offs_t offset)` bus handlers; chains longer than two links (`linkedMemberCallName` recurses; the receiver goes in chainReceivers); `perfect_quantum`, `add_quantum` and `currently_executing` in HOST_SERVICE_CALLS; unqualified DEFAULT_CONSTANTS; finder array roots in the board scope. Also **composed devices**: classHierarchy on a board device entry, with no package. Board codegen skipped every `_device` owner, so the SSIO, Cheap Squeak, Williams ADPCM, M62 and Toaplan DSP handlers were never compiled. The 1541 only compiled because its class is `c1541_device_base`.

**Parity bugs that widening exposed** (bisect by commenting out entries of the built board.js `return {...}` table):
- An emitted nested write `m_x[i][j]` to an unwritten board member was lost, because `runtime.member` answers 0. Now `runtime.writableElement`.
- A delegate whose target takes `u32 &` out-parameters gets values from emitted code; the interpreter passes lvalues via machine.callbacks. Its callers now stay interpreted (wardner).

**Why:** interpreted-call counts fell 30-100% on 75 contracts, but fps on mk, elevator and berzerk barely moved. On those boards the interpreter is not the cost. On mk the cost is emitted code calling execute.js pointer helpers: ymfm `m_cache.waveform[]` through readIndex/generatedPointerElement, and the TMS34010's `&AREG`.
**How to apply:** the next fps lever is typed pointers and direct member calls in the emitter (4.5). One sweep flake per run is normal ([[acceptance-run-flake]]): a rewind sound divergence or a RangeError, which pass alone. Related: [[interpreter-share-is-the-budget]], [[speed-309]], [[speed-gates-314]].

**Emitter pass, part 1 (2026-12-05, b256b7f7, 3f47af70, 7405b2f1).** Measure where the remaining helper time goes with a profile script that charges each helper's time to the emitted function that called it. mk's helper time came from four things: union getters, which looped over bytes; union field pointers, which walked their path; pointers into plain arrays (ymfm's `m_waveform` is a nested JS array, not typed); and `opm_registers.write`.

That last one was not declined. A method that writes through a reference is left out of the compiled map, and its only caller was another module's `m_regs.write?.()`. It is now published under `Symbol.for('mamekit.referenceMethods')` with its ABI, and the runtime binds it for `definition.construct` objects only when the references arrive as lvalues.

Union lanes ride on the shared path array under a symbol, so save states (which alias by identity) and `runtime.same` are untouched. Don't make a typed view the pointer's `source`: the save walker would restore it as a detached copy.

`src` edits can reach a running sweep, because acceptance imports some `src` modules. Edit only after it finishes. The `workcmp.ts` scratch script (compareWork over `<sweep>/runs/*.json`) lists rises and falls before re-recording.

**Part 2 and close (2026-12-05, 3dceb99d, 167ae0dd, 2452dfb0; #325 merged, #310 closed).** Two things a method needs before it can compile. A raw pointer to an object in driver state needs a `pointer: true` state member, which starts null rather than 0. A method defined through a `*_MEMBER(Class::name)` macro needs the macro found in the raw file texts: preprocessing has already expanded it. The speaker now reuses one `sound_stream` surface per stream; building it fresh on every update was a fifth of the speaker's cost on Taito SJ. kungfum's sound stamps moved in this batch and are not explained; reverting the speaker did not restore them. The rest went to #326.

**#326 interpreted-method pass (2026-12-05, PR #327).** Most of what stayed interpreted was never a codegen root, not declined. Find it by adding a temporary env-gated trace at `methodClosure` (root/selected/overloaded, plus duplicate sources) and at the decline points, keyed by className+method; dedupe by method name alone hides later classes. Roots added this pass: methods stored in a member (`m_x = &cls::m`), `_r(address_space &)`, port customs, and `video.delegates` targets (rewritten as direct calls so out-parameter targets compile in-closure). Fixes the wider compile exposed: `Number(undefined) !== 0` null tests, `rectangle` assignment aliasing, and `u8`/`uint8_t` signatures that turned overrides into overloads. Bisect a picture regression by filtering which rewrite applies (an env filter in the codegen) and regenerating the single target.
