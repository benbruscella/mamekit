# Candidate games

Place an in-progress `<game>.game.ts` and `<game>.game.spec.ts` pair here.
Candidates participate in clean generation and compiler CI, and are published
in the catalog labelled EXPERIMENTAL, but are excluded from the accepted
real-ROM sweeps until promoted. `npm run test:candidates` runs their contracts
locally; quote its result in a PR that touches a candidate. On a PR, CI runs
the candidates the diff reaches with checks that can't be faked (ROMs,
unresolved calls, a screen that draws and moves, save-state replay, the MAME
gate); started by hand (Actions -> CI -> Run workflow) it runs them all in full.
See docs/TESTING.md section 7.
