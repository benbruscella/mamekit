#!/usr/bin/env bash
# Publish dist/ to the gh-pages branch as a single history-free commit.
#
#   npm run deploy
#
# ROMs are never published here: visitors load their own zip through the in-app
# drop zone, validated against the chip manifest.
#
# Artwork is split. The 779 MB of archival scans and bezel packs stays on the
# bucket, published by `make sync-artwork` in .data/ — a copy inside dist/ was
# most of GitHub Pages' 1 GB budget spent on files that never change. But the
# ~24 MB the app actually displays ships with the site, because the bucket is
# an object store in one datacenter rather than an edge CDN: ~870 ms per object
# against Pages' ~30 ms, and no HTTP/2, so a 47-cover shelf queued eight deep
# behind six connections and took seconds.
#
# What ships is decided in exactly one place: shipWebArtwork in
# src/gen/generate.ts, which wipes dist/artwork and rewrites it on every
# buildApp. This script does not get its own opinion — see the check below.
set -euo pipefail
cd "$(dirname "$0")/.."

npm run gen:all

# A returning visitor's browser must never pair a module it cached before this
# deploy with one fetched after it (the `baseDiffAttos is not a function`
# outage). Every shipped module is versioned by the import map in each app
# page; this fails the deploy when a page's map is not the one the files hash
# to, or when any module imports a file the map does not version.
node --input-type=module -e '
  import { auditAppImportMap } from "./src/gen/app-importmap.ts";
  const failures = auditAppImportMap("dist");
  if (failures.length) {
    console.error("DEPLOY FAILED: shipped modules are not all versioned:");
    for (const failure of failures.slice(0, 20)) console.error("- " + failure);
    process.exit(1);
  }
  console.log("import map: every shipped module is versioned");
'

# This used to prune the tree to '*.webp' before pushing, on the theory that a
# stale dist/ might still hold the full archival scans. It cannot: gen:all
# above starts with `npm run clean`, and shipWebArtwork rm -rf's dist/artwork
# before writing it. What the prune did instead was quietly re-decide what may
# ship, using a rule that had to be kept in step with the builder by hand — and
# it wasn't. The moment bezels began shipping a .json sidecar beside each
# .webp, the deploy deleted every sidecar, and since the runtime reads the
# sidecar to find the bezel, all 63 games silently went back to pulling their
# multi-megabyte pack off the bucket. The site was slower than before the
# change, and locally everything looked correct.
#
# So the intent survives as a check, not an edit. The tree ships exactly as
# built; anything shipWebArtwork would not have written fails the deploy loudly
# rather than being swept up on the way out.
if [[ -d dist/artwork ]]; then
  strays="$(find dist/artwork -type f ! -name '*.webp' ! -name '*.json' | head -5)"
  if [[ -n "$strays" ]]; then
    echo "DEPLOY FAILED: dist/artwork holds files shipWebArtwork did not write:" >&2
    echo "$strays" >&2
    echo "the archival scans belong on the bucket (make sync-artwork), not in dist" >&2
    exit 1
  fi
  # A bezel is its .webp *and* its geometry sidecar; either alone is useless,
  # and a half-shipped pair is exactly what went out last time — silently,
  # because the .webp still 200s and the runtime just falls back. Assert the
  # pairing rather than trusting it.
  for art in dist/artwork/bezels/*.webp; do
    [[ -e "$art" ]] || break
    if [[ ! -e "${art%.webp}.json" ]]; then
      echo "DEPLOY FAILED: $art has no geometry sidecar — every game would fall" >&2
      echo "back to pulling its full pack off the bucket" >&2
      exit 1
    fi
  done
fi
printf 'web artwork shipped: %s images, %s sidecars, %s\n' \
  "$(find dist/artwork -name '*.webp' 2>/dev/null | wc -l | tr -d ' ')" \
  "$(find dist/artwork -name '*.json' 2>/dev/null | wc -l | tr -d ' ')" \
  "$(du -sh dist/artwork 2>/dev/null | cut -f1 || echo 0)"

touch dist/.nojekyll

# custom domain: Pages needs a CNAME file at the branch root, and our
# force-push would wipe the one GitHub writes — so we own it here
# (override with PAGES_DOMAIN=other.domain, or PAGES_DOMAIN= to disable)
PAGES_DOMAIN="${PAGES_DOMAIN-mamehistory.com}"
if [[ -n "$PAGES_DOMAIN" ]]; then
  printf '%s\n' "$PAGES_DOMAIN" > dist/CNAME
fi

URL="$(git remote get-url origin)"
prev_pages="$(mktemp -d)"
trap 'rm -rf dist/.git "$prev_pages"' EXIT
rm -rf dist/.git

# Keep the previous deploy's changed content-hashed assets beside the new
# deploy's ones (#353): a cached page from before this deploy still resolves
# its own build's exact files while the build check reloads it. Assets older
# than the immediately previous deploy are dropped.
ls_status=0
git ls-remote --exit-code --heads "$URL" gh-pages >/dev/null 2>&1 || ls_status=$?
if [[ "$ls_status" -eq 0 ]]; then
  git clone --depth 1 --branch gh-pages --single-branch -q "$URL" "$prev_pages"
  node --input-type=module -e '
    import { auditAppImportMap, retainPreviousDeployAssets } from "./src/gen/app-importmap.ts";
    const retained = retainPreviousDeployAssets("dist", process.argv[1]);
    console.log(retained.summary);
    const failures = auditAppImportMap("dist");
    if (failures.length) {
      console.error("DEPLOY FAILED: retained previous-deploy assets failed audit:");
      for (const failure of failures.slice(0, 20)) console.error("- " + failure);
      process.exit(1);
    }
  ' "$prev_pages"
elif [[ "$ls_status" -eq 2 ]]; then
  echo "previous deploy: no existing gh-pages branch, shipping current build only"
else
  echo "DEPLOY FAILED: could not query gh-pages on $URL (exit $ls_status)" >&2
  exit 1
fi

# The site ships what a page loads, and nothing the compiler, the audits or the
# local dev server alone read (they read dist/ itself, which this leaves as is).
#
# Ships: index.html, games.json, app/ (the shelves, each machine's page, its
#   dossier page, browse/, build.json, asset-manifest.json and content-hashed
#   JS), content-hashed runtime/ JavaScript and *.device.ir.<hash>.json, per
#   game content-hashed generated/board.<hash>.js + board.<hash>.json,
#   config.json, its software lists, viewer.html (the knowledge-graph explorer,
#   linked from the menu and the dossier) and <game>-dossier.md (linked from
#   the dossier page), plus the previous deploy's changed hashed assets.
#
# Stays out:
#   *.ts                 TypeScript twins of the emitted .js; browsers run the .js
#   unhashed app/**/*.js, runtime/**/*.js, *.device.ir.json, board.js, board.json
#                        plain-named twins kept in dist/ for Node consumers
#                        (acceptance, audits, mamekit build); browsers load the
#                        content-hashed files through each page's import map
#   devices/**/*.ir.json the compiler's per-type entries; only hashed
#                        *.device.ir.<hash>.json is imported
#   hardware-manifest/graph/report, generated/dsl/   compiler input and reports
#   graph.full.json, graph.json, graph.cypher   knowledge graph exports; the
#                        viewer carries its own copy, and nothing links them
#   viewer.full.html     unlinked unfiltered viewer
#   DOSSIER.md           byte-identical copy of <game>-dossier.md
#   dossier.json, meta.json, provenance.json, runtime-report.*   read by the
#                        archive builder, audits and dev server
#   build-manifest.json, .driver-cache.json   build bookkeeping
cat > dist/.gitignore <<'IGNORE'
/.build/
/.driver-cache.json
/build-manifest.json
*.ts
/app/**/*.js
!/app/**/*.[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f].js
/runtime/**/*.js
!/runtime/**/*.[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f].js
/runtime/**/*.device.ir.json
/runtime/generated/hardware-manifest.json
/runtime/generated/hardware-graph.json
/runtime/generated/hardware-report.md
/runtime/generated/dsl/
/runtime/generated/devices/**/*.ir.json
/games/**/generated/board.js
/games/**/generated/board.json
/games/**/graph.full.json
/games/**/graph.json
/games/**/graph.cypher
/games/**/viewer.full.html
/games/**/DOSSIER.md
/games/**/dossier.json
/games/**/meta.json
/games/**/provenance.json
/games/**/runtime-report.json
/games/**/runtime-report.md
IGNORE
git -C dist init -q -b gh-pages
git -C dist add -A
# Verify the staged gh-pages tree carries every hashed asset (current and
# retained) and none of their unhashed plain twins (which would double site size).
node --input-type=module -e '
  import { execFileSync } from "node:child_process";
  import { plainAssetPath, readAssetManifest } from "./src/gen/app-importmap.ts";
  const manifest = readAssetManifest("dist");
  if (!manifest) {
    console.error("DEPLOY FAILED: dist/app/asset-manifest.json is missing");
    process.exit(1);
  }
  const staged = new Set(execFileSync("git", ["-C", "dist", "ls-files"], { encoding: "utf8" }).split("\n").filter(Boolean));
  const missing = [...manifest.assets, ...manifest.retained].filter(rel => !staged.has(rel));
  const plainTwins = manifest.assets.map(plainAssetPath).filter(rel => staged.has(rel));
  if (missing.length || plainTwins.length) {
    if (missing.length) console.error("DEPLOY FAILED: hashed assets missing from gh-pages commit:", missing.slice(0, 10));
    if (plainTwins.length) console.error("DEPLOY FAILED: plain unhashed module twins staged for gh-pages:", plainTwins.slice(0, 10));
    process.exit(1);
  }
  console.log(`staged gh-pages assets: ${manifest.assets.length} current, ${manifest.retained.length} retained`);
'
# GitHub refuses any file over 100 MB, but only after the whole pack has gone
# up. Check what is about to ship first, so the deploy fails in a second with
# the file named instead of after a 165 MB upload. (Generated IR is written as
# compact JSON for this reason: indented, the C64 expansion slot alone was 144 MB.)
oversize="$(cd dist && find . -type f -size +100000000c ! -path './.git/*' | while read -r f; do
  if git ls-files --error-unmatch -- "$f" >/dev/null 2>&1; then echo "$f"; fi
done)"
if [[ -n "$oversize" ]]; then
  echo "DEPLOY FAILED: over GitHub's 100 MB per-file limit:" >&2
  echo "$oversize" >&2
  exit 1
fi
git -C dist commit -qm "deploy"
git -C dist push -f "$URL" gh-pages
echo "pushed gh-pages — waiting for the Pages build (healthy ≈ 45 s)..."

# --- watchdog: a deploy isn't done until Pages says "built" ------------------
# Builds occasionally wedge in "building" (seen 90+ min) — one re-kick via the
# builds API unsticks them. Errored or still-stuck builds fail this script
# loudly instead of leaving the site silently stale.
kicked=0
for i in $(seq 1 30); do
  sleep 10
  status="$(gh api repos/benbruscella/mamekit/pages/builds/latest -q .status 2>/dev/null || echo unknown)"
  case "$status" in
    built) break ;;
    errored)
      echo "DEPLOY FAILED: Pages build errored:" >&2
      gh api repos/benbruscella/mamekit/pages/builds/latest -q .error.message >&2
      exit 1 ;;
    building|queued|unknown)
      if [ "$i" -ge 18 ] && [ "$kicked" -eq 0 ]; then
        echo "build stuck ($status after $((i*10))s) — requesting a fresh build"
        gh api repos/benbruscella/mamekit/pages/builds -X POST > /dev/null 2>&1 || true
        kicked=1
      fi ;;
  esac
done
if [ "${status:-}" != "built" ]; then
  echo "DEPLOY FAILED: Pages build still '$status' after 5 min — check https://github.com/benbruscella/mamekit/deployments" >&2
  exit 1
fi

# smoke-probe the live site (cache-busted) before declaring victory
want="$(node -e 'console.log(JSON.parse(require("fs").readFileSync("dist/games.json","utf8")).length)')"
got="$(curl -s "https://mamehistory.com/games.json?v=$RANDOM" | node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>console.log(JSON.parse(d).length))' 2>/dev/null || echo 0)"
if [ "$got" != "$want" ]; then
  echo "DEPLOY WARNING: live games.json has $got games, expected $want (CDN may lag ~10 min)" >&2
fi
echo "deployed & verified — $got games live at https://mamehistory.com"
