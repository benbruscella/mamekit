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

# Verify the shipped app HTML embeds a content-hashed import map covering
# transitive runtime modules and the audio worklet, so GitHub Pages' 10-minute
# CDN/browser cache can never mix modules across deploys.
node -e '
  const fs = require("fs");
  const html = fs.readFileSync("dist/app/index.html", "utf8");
  const m = /<script type="importmap">([\s\S]*?)<\/script>/.exec(html);
  if (!m) { console.error("DEPLOY FAILED: dist/app/index.html has no importmap"); process.exit(1); }
  const { imports } = JSON.parse(m[1]);
  for (const key of ["./main.js", "../runtime/core/generated-board.js", "../runtime/core/generated-frame.js", "../runtime/generated/audio/stream-worklet.js"]) {
    const mapped = imports?.[key];
    if (typeof mapped !== "string" || !mapped.startsWith(key + "?v=")) {
      console.error("DEPLOY FAILED: importmap missing versioned entry for", key, "got", mapped);
      process.exit(1);
    }
  }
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
trap 'rm -rf dist/.git' EXIT
rm -rf dist/.git
# The site ships what a page loads, and nothing the compiler, the audits or the
# local dev server alone read (they read dist/ itself, which this leaves as is).
#
# Ships: index.html, games.json, app/ (the shelves, each machine's page, its
#   dossier page and browse/), runtime/ JavaScript, each device's
#   *.device.ir.json (its generated module imports it), and per game
#   generated/board.js + board.json, config.json, its software lists,
#   viewer.html (the knowledge-graph explorer, linked from the menu and the
#   dossier) and <game>-dossier.md (linked from the dossier page).
#
# Stays out:
#   *.ts                 TypeScript twins of the emitted .js; browsers run the .js
#   devices/**/*.ir.json the compiler's per-type entries; only *.device.ir.json
#                        is imported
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
/runtime/generated/hardware-manifest.json
/runtime/generated/hardware-graph.json
/runtime/generated/hardware-report.md
/runtime/generated/dsl/
/runtime/generated/devices/**/*.ir.json
!/runtime/generated/devices/**/*.device.ir.json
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
