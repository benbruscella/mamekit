---
name: ci-sparse-mame-lists
description: "CI's MAME checkout is sparse: a new console's hash/<list>.xml must be added to all three sparse-checkout blocks in ci.yml, or CI generates it differently from local (wrong shelf, ROM fetch 404)"
metadata:
  node_type: memory
  type: project
  originSessionId: 4414c760-5d06-4231-89b4-d8201bbb56fe
  modified: 2026-12-05T12:32:44.049Z
---

CI checks MAME out with `sparse-checkout` in `.github/workflows/ci.yml` (three blocks: `src` plus named `hash/*.xml` and a few 3rdparty dirs). Locally the whole MAME tree is there, so a missing list never shows up locally.

2026-12-05, #172: `hash/sms.xml` and `hash/sg1000.xml` were missing. CI's generation read no list for the Mark III (`sg1000m3`), ranked its two lists equally, and shelved it on `sg1000`, so the ROM fetch asked the mirror for `consoles/sg1000/nemesis.zip` (HTTP 404). Locally it was `consoles/sms/nemesis.zip`.

**Why:** every software-list read in generation (shelf choice, catalog, slot facts) silently degrades without the XML.
**How to apply:** when promoting a console or computer contract, add each of its lists (and any list its slot interfaces reach) to all three sparse blocks. `src/games/ci-software-lists.spec.ts` now guards the lists named in accepted contracts' `media[].softwareLists`, but not lists only the machine config declares (sg1000 on the Mark III), so check those by hand.

Related: [[sms-172]], [[ci-local-checks]].
