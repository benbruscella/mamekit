# MAMEKIT AGENT GUIDE

Read these in order before changing the project:

1. `README.md`
2. `docs/ARCHITECTURE.md`
3. `docs/ENGINEERING.md`

With `docs/TESTING.md`, `docs/CONTRIBUTING.md` (which holds the
candidate workflow for adding a machine) and `docs/MAME.md` (the MAME source
checkout, the stock binary, the instrumented build and how all three move to
a new MAME release), those are the complete current documentation set.

## HARD RULES

- MAMEKIT is a MAME-specific source compiler, not a general C++ transpiler.
- MAME hardware behavior must come from MAME AST/DSL lowering, the knowledge
  graph and typed generated IR.
- `src/ir` is the canonical BoardIR: neutral, imported by both sides, and it
  imports nothing outside itself.
- `src/runtime` is hardware-neutral browser hosting and generic IR execution.
  Do not add handwritten CPU, device, audio, video or board implementations.
- Host features (input sources, persistence, save states, netplay, session
  replay, presentation) are MAMEKIT's own design and need no MAME counterpart;
  they must reach every board through the generic execution model, never a
  per-machine list. See ARCHITECTURE.md section 8, "Host features".
- A hardware family is one package under `src/hardware/<family>/`. Its
  `runtime`-facing code wires generated IR; DSP, opcode semantics, register
  models and pixel loops belong in generated artifacts, never handwritten there.
- `src/runtime/architecture.spec.ts` guards against hand-written hardware
  coming back (ARCHITECTURE.md "Guards against hand-written hardware"). Its
  guards have no exception lists: a failing guard is answered by teaching the
  compiler the idiom, never by an entry. Only host code goes in
  `HOST_BOUNDARIES`, with its reason.
- Dependency direction is compile -> IR -> execution, enforced by
  `src/ir/dependency-direction.spec.ts`.
- JSON stores generated data; TypeScript/JavaScript stores behavior.
- Attribution comes from MAME driver headers (`copyright-holders`) and MAMEDEV's
  published release notes only. Commit history is activity, never authorship:
  nothing may label a `git log` tally as contributors, authors or credit. See
  README "ATTRIBUTION" and `src/gen/driver-history.ts`.
- Machine facts are checked against MAME's own `-listxml` (`npm run audit:facts`),
  using a MAME binary of the same release as the source checkout.
- Complete generation starts by deleting `dist`.
- Generated output has one canonical location and must not import `src`.
- ROMs are never committed, served or deployed.
- Do not bind Control as a game input.
- Do not run your own dev server; assume the user is already running one.

## ENVIRONMENT AND GATES

- Machine-local paths come from a git-ignored `.env` at the repository root
  (`src/local-env.ts`); `.env.example` lists every variable. A variable set in
  the shell wins over `.env`. Never write an absolute path to MAME into the
  repository.
  - `MAME_SRC`: the MAME source checkout, at the release tag (`mame0289`).
    Source only: no binary is built there. Unset, `../mame` is tried.
  - `MAME_BIN`: the prebuilt MAME binary of the same release, kept apart from
    the source. `audit:facts` and the MAME comparison tools read it; a binary
    of another release is refused. When the source moves to a new release, the
    binary moves to the matching release too.
  - `MAMEKIT_ROMS`, `MAMEKIT_SAMPLES`: ROM and sample sets, when not the
    default `.data/roms` and `.data/samples`.
- Compare a machine with MAME through the `mamekit` comparison commands,
  never scratch scripts: `npm run mamekit -- against <target>` (one machine),
  `record` / `compare` / `show` (baselines), `diverge <target>` (the first
  differing bus access), `sweep` (every contract, classified by what moved),
  `levels <target>` (each sound chip's level over time),
  `gate [<target>]` (MAME's own hashes, `src/games/mame/`, the CI gate
  against MAME), `help <command>` (options). `compare` says `worse`
  only past a measure's tolerance; `moved` is within it.
  `trace <target>` (or `trace --all`, once per MAME release) builds the
  instrumented MAME (`tools/mame-patches`, in a worktree: `MAME_SRC` is never
  edited). With it, `diverge --state` names the device member that comes to
  differ and its frame, `--events` the first timer, input line, interrupt
  acknowledge or VBLANK edge that differs, `--draws` the first sprite or
  tilemap draw, `--rounds` MAME's scheduler rounds, and `levels --chips`
  MAME's sound chips one by one. Use these before inferring anything from
  bus logs or writing a probe. See `docs/MAME.md`.
  `record`, `compare` and `test:games:matrix` run from a snapshot of `dist`,
  so building while one runs is safe.
  MAME's side is cached in `.mamekit/mame/`. A full `record`, or any run of
  many MAME processes, needs the user's OK first. See ENGINEERING.md section 7.
- Node.js 23.6+ runs repository TypeScript directly. `.nvmrc` pins the version
  development and CI both use; `nvm use` / `fnm use` picks it up, and the CI
  workflow reads the same file so the two cannot drift.
- `npm run gen:all` generates every target with an acceptance contract. The set
  derives from `src/games/contracts.ts`; no target list is written by hand.
- Run `npm run test:unit`, `npm run audit:generated`, and relevant real-ROM
  acceptance after changes.
- After a change confined to `src/runtime`, `src/ir` or a hardware package's
  runtime files, `npm run mamekit -- build` refreshes `dist/runtime` in
  seconds (identical to `--build-app`'s output). Compiler or emitter changes
  still need `--build-app` or `gen:all`.
- Use `npm run test:generation` for broad parser, graph, IR, runtime or output
  topology changes; it clean-generates every required target.
