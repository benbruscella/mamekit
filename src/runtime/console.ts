// A console's room (#17, #330): the shared room (room.ts) with a cartridge
// slot's way of reading a file and booting with it, and the drawn cartridges
// its shelf shows. Same video-store aesthetic as menu.ts (palette copied, not
// imported), plus the console's own accent color.
//
// The cartridge half owns: reading a dropped or fetched .nes / flat image /
// zip, identifying it against the generated softlist catalogue (nes-ines.ts,
// cart-identify.ts), keeping it in the visitor's own browser (cartstore.ts,
// by explicit user approval 2026-07-07), and booting it by handing runShell()
// preloaded regions with the cart facts in a CLONE of cfg.board. Nothing here
// is game-specific: titles, boards and what the slot takes all come from
// config.json, softlist.json, the shelf index and games.json.
//
// What is on the shelf is the generator's: a title is listed when a check
// against MAME recorded that it runs (shelf.ts). A visitor's own cartridge
// that is not on it still plays, marked as not checked.

import { runShell, type ShellConfig } from './shell.ts';
import { openCartStore, type CartRecord } from './cartstore.ts';
import {
  parseINes,
  identify,
  inesFromSoftlistSet,
  type ResolvedCart,
  type SoftCatalog,
} from './nes-ines.ts';
import { cartImageFromSoftlistSet, resolveFlatCart } from './cart-identify.ts';
import { cartSupport, mountCart, resolveCartImage } from './cart-mount.ts';
import { readZip, crc32 } from './zip.ts';
import { oracleFacet, oracleLines, type OracleCheck } from './oracle-check.ts';
import { artworkSources } from './artwork-source.ts';
import { consoleDeckSvg } from './console-art.ts';
import { runRoom, type OwnedItem, type RoomApi, type RoomMedia } from './room.ts';
import type { ShelfIndex, ShelfListing } from './shelf.ts';
import { machineUrl, sectionsOf } from './topbar.ts';

const GOLD = '#f2c200';
const ACCENT = '#e60012'; // NES front-loader stripe red
const MAX_CART = 8 * 1024 * 1024; // no real cartridge is bigger than 8 MiB

// --- artwork tunables (named so the orchestrator can screenshot-iterate) -------
const CART_W = 200;
const CART_H = 250;
const CART_BODY_TOP = '#9a9a94';   // NES grey plastic, lit from above
const CART_BODY_BOT = '#77776f';   // same plastic in shadow at the base
const CART_LABEL_BG = '#f4f1e7';   // classic off-white label
const CART_LABEL_FRAME = '#141414'; // black-bordered NES label frame

// The drawn label, as one set of numbers so the SVG and the photo overlay in
// applyCartArt cannot drift apart.
//
// A cartridge showing real box photography gets a taller label: box scans are
// about 0.70 wide-to-tall while the moulded label is 0.88, so the standard rect
// crops roughly a fifth of the image away. The shell has room down to the base
// step at y=195, which is what LABEL_H_ART spends.
/**
 * A console's cartridge, as a shell profile.
 *
 * Two consoles' cartridges do not look alike, and the shelf is the one place a
 * visitor recognises the machine before reading a word: an Atari 2600 cart is a
 * black shell whose label covers nearly the whole face under a ribbed top grip,
 * where the NES cart is grey plastic with the grip down its left flank and a
 * narrower label beside it. Everything the label carries -- generated art, the
 * photo overlay, the title -- is placed from the profile's own rect, so a new
 * shell is a new entry here rather than an edit to five coordinate sets.
 *
 * Neither drawing carries a wordmark, a logo or a likeness of any product: they
 * are the industrial features that make a cartridge readable at 200px.
 */
interface CartShell {
  /** the drawn label, in viewBox units */
  label: { x: number; y: number; w: number; h: number };
  /** the label's height when a box scan is composited into it */
  artHeight: number;
  /** generated label art fills this sub-rect of the label */
  art: { x: number; y: number; w: number; h: number };
  /** where the drawn title starts, and how many characters fit a line */
  title: { x: number; y: number; wrap: number };
  bodyTop: string;
  bodyBottom: string;
  /** engraved text on the shell reads against the plastic, not the label */
  moulding: string;
  /** the plastic around the label: grip, shoulders, base step */
  chrome(): string;
}

/** the black frame sits this far outside the label on every side */
const LABEL_FRAME_PAD = 3.5;

/** ~20 fine horizontal grooves down the NES shell's left flank. */
function nesGrip(): string {
  let ridges = '';
  for (let index = 0; index < 20; index++) {
    const y = 32 + index * 6.6;
    ridges += `<rect x="16" y="${y}" width="30" height="3" fill="rgba(0,0,0,.24)"/>`
      + `<rect x="16" y="${y + 3}" width="30" height="1.6" fill="rgba(255,255,255,.28)"/>`;
  }
  return ridges;
}

/** The 2600's grip: vertical ribs across the top band, above the label. */
function vcsGrip(): string {
  let ribs = '';
  for (let index = 0; index < 26; index++) {
    const x = 16 + index * 6.8;
    ribs += `<rect x="${x}" y="12" width="3.2" height="20" rx="1.2" fill="rgba(0,0,0,.34)"/>`
      + `<rect x="${x + 3.2}" y="12" width="1.5" height="20" rx=".7" fill="rgba(255,255,255,.13)"/>`;
  }
  return ribs;
}

/**
 * The Game Boy's grip: fine vertical ribs across the base, below the label,
 * moulded into the plastic where a thumb pushes the cartridge home.
 */
function dmgGrip(): string {
  let ribs = '';
  for (let index = 0; index < 22; index++) {
    const x = 26 + index * 6.6;
    ribs += `<rect x="${x}" y="206" width="3.4" height="30" rx="1.4" fill="rgba(0,0,0,.26)"/>`
      + `<rect x="${x + 3.4}" y="206" width="1.6" height="30" rx=".8" fill="rgba(255,255,255,.24)"/>`;
  }
  return ribs;
}

/**
 * The Super Nintendo / Super Famicom cartridge's grip: fine ridges down each
 * curved shoulder of the top edge, where fingers pull the cartridge out.
 */
function sfcGrip(): string {
  let ridges = '';
  for (let index = 0; index < 5; index++) {
    const y = 14 + index * 5.2;
    ridges += `<rect x="12" y="${y}" width="22" height="2.4" rx="1" fill="rgba(0,0,0,.22)"/>`
      + `<rect x="166" y="${y}" width="22" height="2.4" rx="1" fill="rgba(0,0,0,.22)"/>`;
  }
  return ridges;
}

/**
 * The Master System cartridge's grip: horizontal ribs across the lower face,
 * below the label, stepped in from the shell's edges where the face is flat.
 */
function smsGrip(): string {
  let ribs = '';
  for (let index = 0; index < 8; index++) {
    const y = 204 + index * 4.6;
    ribs += `<rect x="34" y="${y}" width="132" height="2.2" rx="1" fill="rgba(0,0,0,.42)"/>`
      + `<rect x="34" y="${y + 2.2}" width="132" height="1" rx=".5" fill="rgba(255,255,255,.09)"/>`;
  }
  return ribs;
}

const CART_SHELLS: Record<string, CartShell> = {
  nes: {
    label: { x: 53.5, y: 15.5, w: 133, h: 151 },
    artHeight: 168,
    art: { x: 53.5, y: 25.5, w: 133, h: 64 },
    title: { x: 60, y: 112, wrap: 15 },
    bodyTop: CART_BODY_TOP,
    bodyBottom: CART_BODY_BOT,
    moulding: 'rgba(20,20,20,.42)',
    chrome: () => `
    <rect x="6" y="4" width="188" height="242" rx="9" fill="url(#cb)"/>
    <rect x="6" y="4" width="26" height="13" rx="4" fill="rgba(0,0,0,.16)"/>
    <rect x="168" y="4" width="26" height="13" rx="4" fill="rgba(0,0,0,.16)"/>
    <rect x="10" y="6" width="180" height="2.5" rx="1.2" fill="rgba(255,255,255,.42)"/>
    <rect x="6" y="196" width="188" height="50" fill="rgba(0,0,0,.07)"/>
    <rect x="6" y="195" width="188" height="1.6" fill="rgba(0,0,0,.22)"/>
    <rect x="6" y="197" width="188" height="1.2" fill="rgba(255,255,255,.18)"/>
    ${nesGrip()}`,
  },
  // The Atari 2600 cartridge: a black shell whose label covers nearly the whole
  // face, under a ribbed grip strip along the top edge, with a shallow lip at
  // the base where it seats in the slot.
  vcs: {
    label: { x: 20, y: 42, w: 160, h: 150 },
    artHeight: 162,
    art: { x: 20, y: 54, w: 160, h: 70 },
    title: { x: 27, y: 142, wrap: 18 },
    bodyTop: '#3a3a3d',
    bodyBottom: '#232326',
    moulding: 'rgba(228,228,232,.34)',
    chrome: () => `
    <rect x="6" y="4" width="188" height="242" rx="7" fill="url(#cb)"/>
    <rect x="10" y="6" width="180" height="2" rx="1" fill="rgba(255,255,255,.22)"/>
    ${vcsGrip()}
    <rect x="6" y="34" width="188" height="1.6" fill="rgba(0,0,0,.42)"/>
    <rect x="6" y="35.6" width="188" height="1" fill="rgba(255,255,255,.10)"/>
    <rect x="6" y="208" width="188" height="38" rx="3" fill="rgba(0,0,0,.20)"/>
    <rect x="6" y="207" width="188" height="1.4" fill="rgba(0,0,0,.38)"/>
    <rect x="6" y="209" width="188" height="1" fill="rgba(255,255,255,.09)"/>`,
  },
  // The Game Boy cartridge: grey plastic, a chamfered top-right corner so it
  // can only go in one way round, a label over most of the face, and a ribbed
  // grip along the base. The chamfer is the feature that makes the shape
  // recognisable at 200px, and it is a moulding, not a mark.
  dmg: {
    label: { x: 26, y: 30, w: 148, h: 148 },
    artHeight: 160,
    art: { x: 26, y: 42, w: 148, h: 66 },
    title: { x: 33, y: 132, wrap: 17 },
    bodyTop: '#b6b4ab',
    bodyBottom: '#8e8c84',
    moulding: 'rgba(24,24,24,.40)',
    chrome: () => `
    <path d="M14 12 a8 8 0 0 1 8-8 h124 l32 32 v198 a8 8 0 0 1-8 8 h-148 a8 8 0 0 1-8-8 z"
      fill="url(#cb)"/>
    <path d="M146 4 l32 32 h-32 z" fill="rgba(0,0,0,.13)"/>
    <path d="M18 8 h126 l30 30" fill="none" stroke="rgba(255,255,255,.40)" stroke-width="2.4"/>
    <rect x="14" y="198" width="172" height="1.8" fill="rgba(0,0,0,.24)"/>
    <rect x="14" y="199.8" width="172" height="1.2" fill="rgba(255,255,255,.22)"/>
    ${dmgGrip()}`,
  },
  // The Super Nintendo / Super Famicom cartridge: a squat grey shell, wider
  // than it is tall, with rounded shoulders at the top edge and a landscape
  // label across the upper face -- which is what a box scan from either region
  // is fitted into (fitLabelToArt narrows it for a portrait Japanese box).
  sfc: {
    label: { x: 22, y: 50, w: 156, h: 112 },
    artHeight: 112,
    art: { x: 22, y: 60, w: 156, h: 48 },
    title: { x: 29, y: 128, wrap: 17 },
    bodyTop: '#c4c3bf',
    bodyBottom: '#96958f',
    moulding: 'rgba(24,24,24,.40)',
    chrome: () => `
    <path d="M6 30 q0-22 22-24 h144 q22 2 22 24 v204 a12 12 0 0 1-12 12 h-164 a12 12 0 0 1-12-12 z" fill="url(#cb)"/>
    <path d="M40 6 h120 v22 q0 8-8 8 h-104 q-8 0-8-8 z" fill="rgba(0,0,0,.08)"/>
    <path d="M28 8 h144" stroke="rgba(255,255,255,.45)" stroke-width="2.2"/>
    ${sfcGrip()}
    <rect x="6" y="198" width="188" height="1.8" fill="rgba(0,0,0,.24)"/>
    <rect x="6" y="199.8" width="188" height="1.2" fill="rgba(255,255,255,.20)"/>`,
  },
  // The Master System cartridge: an upright black shell, a portrait label over
  // the top of the face (a box scan fits it with little cropping), a raised
  // lip along the top edge and a ribbed grip on the face below the label.
  sms: {
    label: { x: 34, y: 20, w: 132, h: 150 },
    artHeight: 174,
    art: { x: 34, y: 30, w: 132, h: 64 },
    title: { x: 41, y: 118, wrap: 15 },
    bodyTop: '#36363a',
    bodyBottom: '#161618',
    moulding: 'rgba(228,228,232,.34)',
    chrome: () => `
    <path d="M30 4 h140 l8 8 v226 a8 8 0 0 1-8 8 h-140 a8 8 0 0 1-8-8 v-226 z" fill="url(#cb)"/>
    <path d="M30 4 h140 l8 8 v4 h-156 v-4 z" fill="rgba(255,255,255,.07)"/>
    <rect x="22" y="16" width="156" height="1.4" fill="rgba(0,0,0,.45)"/>
    <rect x="26" y="7" width="148" height="1.6" rx=".8" fill="rgba(255,255,255,.20)"/>
    <rect x="28" y="198" width="144" height="42" rx="3" fill="rgba(0,0,0,.22)"/>
    <rect x="28" y="198" width="144" height="1.2" fill="rgba(0,0,0,.5)"/>
    ${smsGrip()}`,
  },
};

/**
 * The shell this room draws, chosen once from the software list's own cartridge
 * interface -- `a2600_cart`, `nes_cart`, `coleco_cart`, `gameboy_cart`, `snes_cart`,
 * `sms_cart` -- so the
 * drawing follows MAME's own name for the slot rather than a hand-kept console
 * list.
 */
export let activeShell: CartShell = CART_SHELLS.nes!;
/** Test seam: the room sets this from the software list's cartridge interface. */
export const useCartShell = (name: string | undefined): void => { activeShell = shellForInterface(name); };
export const shellForInterface = (name: string | undefined): CartShell =>
  name === 'a2600_cart' ? CART_SHELLS.vcs!
    : name === 'gameboy_cart' ? CART_SHELLS.dmg!
    : name === 'snes_cart' ? CART_SHELLS.sfc!
    : name === 'sms_cart' ? CART_SHELLS.sms!
    : CART_SHELLS.nes!;

/** viewBox units as a percentage, for overlaying HTML on the drawn cartridge */
const pct = (v: number, total: number) => `${(v / total * 100).toFixed(3)}%`;
const STRIPE_TESTED = '#2f6bd8';       // blue label stripe — verified
const STRIPE_EXPERIMENTAL = '#e6a02a'; // amber label stripe — experimental
const STRIPE_UNSUPPORTED = '#8f8f8f';  // grey label stripe — can't run
const STRIPE_PLACEHOLDER = '#5b6079';  // muted stripe — empty slot
const SEAL_GREEN = '#37a24b';
// friendly PCB names for the compatibility strip (slot family -> mapper board)
const SLOT_PCB: Record<string, string> = {
  nrom: 'NROM', uxrom: 'UxROM', cnrom: 'CNROM', sxrom: 'MMC1', txrom: 'MMC3',
  pxrom: 'MMC2', fxrom: 'MMC4', gxrom: 'GxROM', axrom: 'AxROM', bnrom: 'BNROM',
};
type CartState = 'placeholder' | 'lit' | 'experimental' | 'unsupported';

/** Past this many boards the room counts them rather than naming each one. */
const MAX_NAMED_BOARDS = 12;

/** games.json manifest entry (the fields the room shows in About) */
interface MenuEntry {
  game: string;
  kind?: string;
  title: string;
  fullname: string;
  year: string;
  manufacturer: string;
  supported?: boolean;
  /** Runs, but a gap that only silences it is still open (no sound yet). */
  silent?: boolean;
  silentGaps?: string[];
  hasHistory?: boolean;
  historyCredit?: string;
  driverFile?: string;
  license?: string;
  copyrightHolders?: string;
  /** The latest frame-for-frame comparison with MAME (oracle.json). */
  oracle?: OracleCheck;
  /**
   * Who MAMEDEV credits for the driver: header copyright-holders plus their own
   * published release notes. Never commit counts — see src/gen/driver-history.ts.
   */
  credits?: {
    people: {
      name: string;
      headerCredit: boolean;
      machineCredit: boolean;
      notes: number;
      firstRelease?: string;
      lastRelease?: string;
    }[];
    source: string;
    releases?: { first: string; last: string; count: number };
  };
  /** How much the driver file was committed to. Explicitly not attribution. */
  commitActivity?: {
    firstCommit: string;
    lastCommit: string;
    commits: number;
    authors: number;
    mameRevision?: string;
    method: string;
  };
}

const hex8 = (n: number) => n.toString(16).padStart(8, '0');
const esc = (s: string) => s.replace(/[&<>]/g, c => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : '&gt;'));
const stripSet = (s: string) => s.replace(/\s*\(.*\)$/, ''); // drop the "(Europe, rev. A)" region suffix
const browseSlug = (value: string): string => value.normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .replace(/-{2,}/g, '-') || 'unknown';
const browseUrl = (facet: string, value: string): string =>
  `browse/${facet}/${browseSlug(value)}/`;

function el(tag: string, css: string): HTMLElement {
  const e = document.createElement(tag);
  e.style.cssText = css;
  return e;
}

/**
 * The game's name, under the cartridge.
 *
 * The drawn label prints the title, but a cart with a box scan composites that
 * scan OVER the label — so every cart that has art lost the one place its name
 * appeared, leaving a wall of boxes captioned only by board and set name. Two
 * lines, clamped: enough for "The Addams Family - Pugsley's Scavenger Hunt",
 * and a fixed height so tiles in a row still line up on the shelf lip.
 */
function titleLine(text: string, maxWidth: number): HTMLElement {
  // Fixed two-line box so every tile in a row lines up, but the text is centred
  // inside it: a one-line title left at the top hangs a hole under itself.
  const box = el('div', `max-width:${maxWidth}px;height:26px;display:flex;
    align-items:center;justify-content:center`);
  const line = el('div', `display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;
    overflow:hidden;color:#cbd1ff;font:600 11px ui-sans-serif,system-ui,sans-serif;
    line-height:13px;text-align:center;word-break:break-word`);
  line.textContent = text;
  box.title = text;
  box.appendChild(line);
  return box;
}

/** greedy word-wrap into at most 2 lines, ellipsizing overflow */
export function wrapCartTitle(s: string, max = 17): string[] {
  const words = s.split(/\s+/).filter(Boolean);
  const lines = ['', ''];
  let li = 0;
  for (const w of words) {
    if (!lines[li] && w.length > max) {
      lines[li] = w.slice(0, max - 1) + '…';
      continue;
    }
    const t = lines[li] ? `${lines[li]} ${w}` : w;
    if (t.length <= max) { lines[li] = t; continue; }
    if (li === 0 && !lines[1]) { li = 1; lines[1] = w; continue; }
    lines[1] = lines[1].slice(0, max - 1).replace(/\s+$/, '') + '…';
    break;
  }
  return (lines[1] ? lines : [lines[0]]).map(l => (l.length > max ? l.slice(0, max - 1) + '…' : l));
}

// --- inline-SVG cartridge artwork ----------------------------------------------
// The iconic NES grey cart: plastic body + grip ridges + black-framed label with
// a colored top-stripe. State drives palette/marks; text is crisp <text>.
function artHash(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  return hash >>> 0;
}

/** The label is 133px wide: past ~21 characters the sub line reaches its edge. */
function clampSub(sub: string, max = 21): string {
  return sub.length <= max ? sub : `${sub.slice(0, max - 1).trimEnd()}…`;
}


// Deterministic label art. Four distinct compositions rather than one, because
// 4,500 tiles of the same sun-over-mountain read as a placeholder rather than a
// shelf. Motif, palette and geometry all derive from the softlist id, so a cart
// always looks like itself. No copyrighted box scans are involved; a real label
// photo, when the visitor has one, is drawn on top of this (applyCartArt).


function labelArtFor(hash: number, hue: number): string {
  const { x: ART_X, y: ART_Y, w: ART_W, h: ART_H } = activeShell.art;
  const pick = (shift: number, mod: number) => (hash >>> shift) % mod;
  const back = `<rect x="${ART_X}" y="${ART_Y}" width="${ART_W}" height="${ART_H}" fill="hsl(${hue} 38% 17%)"/>`;
  const ink = (deg: number, s: number, l: number) => `hsl(${(hue + deg) % 360} ${s}% ${l}%)`;
  const right = ART_X + ART_W;
  const bottom = ART_Y + ART_H;

  switch (hash % 4) {
    case 0: { // sun over ridges
      const cx = ART_X + 22 + pick(8, ART_W - 44);
      return back
        + `<circle cx="${cx}" cy="${ART_Y + 16 + pick(16, 14)}" r="${10 + pick(20, 10)}" fill="${ink(42, 78, 58)}" opacity=".9"/>`
        + `<path d="M${ART_X} ${bottom - 9} L${ART_X + 30 + pick(4, 30)} ${ART_Y + 22} L${ART_X + 78 + pick(12, 36)} ${bottom - 9} Z" fill="${ink(185, 48, 27)}"/>`
        + `<path d="M${ART_X} ${bottom} L${ART_X + 50 + pick(10, 26)} ${ART_Y + 36} L${right} ${bottom} Z" fill="${ink(215, 42, 36)}"/>`;
    }
    case 1: { // stacked bands with a horizon strip
      let bands = back;
      const n = 4 + pick(6, 3);
      for (let i = 0; i < n; i++) {
        const h = ART_H / n;
        bands += `<rect x="${ART_X}" y="${ART_Y + i * h}" width="${ART_W}" height="${h}"
          fill="${ink(24 * i, 60 - i * 4, 26 + i * 7)}" opacity=".95"/>`;
      }
      return bands
        + `<circle cx="${right - 24 - pick(14, 40)}" cy="${ART_Y + 18}" r="${8 + pick(9, 7)}" fill="${ink(60, 85, 66)}"/>`;
    }
    case 2: { // radiating rays from a low corner
      const ox = pick(6, 2) ? ART_X + 8 : right - 8;
      let rays = back;
      for (let i = 0; i < 6; i++) {
        rays += `<path d="M${ox} ${bottom} L${ART_X + (i * ART_W) / 6} ${ART_Y} L${ART_X + ((i + 1) * ART_W) / 6} ${ART_Y} Z"
          fill="${ink(i * 14, 62, 24 + i * 5)}" opacity=".9"/>`;
      }
      return rays
        + `<circle cx="${ox}" cy="${bottom}" r="${12 + pick(18, 8)}" fill="${ink(48, 88, 62)}" opacity=".95"/>`;
    }
    default: { // sprite grid, the "arcade screenshot" look
      let cells = back;
      const cols = 6 + pick(8, 3);
      const rows = 3 + pick(12, 2);
      const cw = ART_W / cols;
      const ch = ART_H / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (((hash >>> ((r * cols + c) % 24)) & 3) === 0) continue;
          cells += `<rect x="${ART_X + c * cw + 1}" y="${ART_Y + r * ch + 1}" width="${cw - 2}" height="${ch - 2}" rx="1"
            fill="${ink((r * cols + c) * 11, 66, 30 + ((r + c) % 4) * 9)}"/>`;
        }
      }
      return cells;
    }
  }
}

/** Real labels print their part code bottom-right; the set name goes there. */
function clampCode(code: string, max = 26): string {
  return code.length <= max ? code : `…${code.slice(-(max - 1))}`;
}

export function cartSvg(o: {
  title: string; sub: string; state: CartState; artKey?: string;
  /** the zip this cartridge is, or would be: "mario1.zip" */
  code?: string;
  /**
   * A real label photo is about to be composited over this drawing. The label
   * grows to fit it, and the drawn stand-ins for a label — generated art, title,
   * publisher, zip name — are left out rather than peeking around the photo.
   */
  sticker?: boolean;
  /** mapper board, moulded into the shell's base: "MMC3" */
  board?: string;
  /** dump verified against the software list — the seal beside the board */
  verified?: boolean;
}): string {
  const hash = artHash(o.artKey ?? o.title);
  const hue = hash % 360;
  const catalogStripe = `hsl(${hue} 62% 46%)`;
  const stripe = o.state === 'lit' ? STRIPE_TESTED
    : o.state === 'experimental' ? STRIPE_EXPERIMENTAL
      : o.state === 'unsupported' ? STRIPE_UNSUPPORTED
        : o.artKey ? catalogStripe : STRIPE_PLACEHOLDER;
  const dim = (o.state === 'placeholder' && !o.artKey) || o.state === 'unsupported';
  const dashed = o.state === 'placeholder' && !o.artKey;
  const titleColor = dim ? '#8b8b86' : '#181818';
  const subColor = dim ? '#7a7a75' : '#6b6045';
  // The label is narrower than the cart, so titles wrap sooner than the
  // exported default: a real NES label is ~70% of the shell width.
  const shell = activeShell;
  const { x: LABEL_X, y: LABEL_Y, w: LABEL_W } = shell.label;
  const lines = wrapCartTitle(o.title, shell.title.wrap);
  const labelH = o.sticker ? shell.artHeight : shell.label.h;

  const titleSvg = lines.map((l, i) =>
    `<text x="${shell.title.x}" y="${shell.title.y + i * 19}" font-family="ui-sans-serif,system-ui,sans-serif" font-size="14" font-weight="800" fill="${titleColor}">${esc(l)}</text>`).join('');

  // State marks and the empty-slot chip ride on the label, so they are placed
  // from its rect rather than from one shell's coordinates -- a 2600 label is
  // wider, lower and differently proportioned to an NES one.
  const labelRight = LABEL_X + LABEL_W;
  const labelMidX = LABEL_X + LABEL_W / 2;
  const labelBottom = LABEL_Y + labelH;
  let mark = '';
  if (o.state === 'lit') {
    const cx = labelRight - 19;
    const cy = LABEL_Y + 26;
    mark = `<circle cx="${cx}" cy="${cy}" r="14" fill="${SEAL_GREEN}" stroke="#fff" stroke-width="2"/>`
      + `<text x="${cx}" y="${cy + 5.5}" text-anchor="middle" font-family="ui-sans-serif,sans-serif" font-size="16" font-weight="900" fill="#fff">✓</text>`;
  } else if (o.state === 'experimental') {
    const x = labelRight - 44;
    const y = LABEL_Y + 15;
    mark = `<rect x="${x}" y="${y}" width="42" height="17" rx="3" fill="${STRIPE_EXPERIMENTAL}"/>`
      + `<text x="${x + 21}" y="${y + 12.5}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="10" font-weight="800" fill="#221a05" letter-spacing="1">EXP</text>`;
  } else if (o.state === 'unsupported') {
    mark = `<text x="${labelMidX}" y="${LABEL_Y + 54}" text-anchor="middle" font-family="ui-sans-serif,sans-serif" font-size="30" font-weight="900" fill="#e0504d" opacity=".9">✕</text>`;
  }
  const chip = o.state === 'placeholder' && !o.artKey
    ? `<rect x="${labelMidX - 58}" y="${labelBottom - 32}" width="116" height="24" rx="12" fill="rgba(6,8,20,.55)" stroke="${STRIPE_PLACEHOLDER}" stroke-width="1.5" stroke-dasharray="4 3"/>`
      + `<text x="${labelMidX}" y="${labelBottom - 16}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="10" font-weight="800" fill="#c6cdec" letter-spacing=".5">◍ INSERT DUMP</text>`
    : '';
  // Every catalog entry gets deterministic label art from its metadata. This
  // keeps all 4,000+ carts visually distinct without bundling copyrighted box
  // scans: color, sun position and horizon bars are stable for the softlist id.
  const labelArt = o.artKey ? labelArtFor(hash, hue) : '';

  return `<svg viewBox="0 0 ${CART_W} ${CART_H}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img">
    <defs>
      <linearGradient id="cb" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${shell.bodyTop}"/><stop offset="1" stop-color="${shell.bodyBottom}"/>
      </linearGradient>
      <clipPath id="clabel">
        <rect x="${shell.art.x}" y="${shell.art.y}" width="${shell.art.w}" height="${shell.art.h}"/>
      </clipPath>
    </defs>
    <!-- the plastic: grip, shoulders and base step, per console shell -->
    ${shell.chrome()}
    <!-- the label, black-framed, placed by the shell profile -->
    <rect data-label-frame x="${LABEL_X - LABEL_FRAME_PAD}" y="${LABEL_Y - LABEL_FRAME_PAD}" width="${LABEL_W + LABEL_FRAME_PAD * 2}" height="${labelH + LABEL_FRAME_PAD * 2}" rx="3" fill="none" stroke="${CART_LABEL_FRAME}" stroke-width="3"${dashed ? ' stroke-dasharray="7 5"' : ''}/>
    <rect data-label-bg x="${LABEL_X}" y="${LABEL_Y}" width="${LABEL_W}" height="${labelH}" rx="2" fill="${CART_LABEL_BG}"/>
    ${o.sticker ? '' : `<rect x="${LABEL_X}" y="${LABEL_Y}" width="${LABEL_W}" height="10" fill="${stripe}"/>
    <g clip-path="url(#clabel)">${labelArt}</g>
    ${titleSvg}
    <text x="${shell.title.x}" y="${shell.title.y + lines.length * 19 + 4}" font-family="ui-sans-serif,system-ui,sans-serif" font-size="10" font-weight="600" fill="${subColor}">${esc(clampSub(o.sub))}</text>
    ${o.code ? `<text x="${labelRight - 6}" y="${labelBottom - 5}" text-anchor="end" font-family="ui-monospace,monospace"
      font-size="8.5" font-weight="700" letter-spacing=".2" fill="${dim ? '#8b8b86' : '#8a8172'}"
      >${esc(clampCode(o.code))}</text>` : ''}`}
    <!-- moulded insertion arrow and the base recess -->
    <path d="M92 208 H108 L100 222 Z" fill="rgba(0,0,0,.26)"/>
    <rect x="68" y="228" width="64" height="9" rx="3" fill="rgba(0,0,0,.13)"/>
    ${dim ? `<rect x="6" y="4" width="188" height="242" rx="9" fill="rgba(6,7,15,.5)"/>` : ''}
    <!-- base moulding: the board on the left, its verification seal on the
         right, both on the bottom lip so the insertion arrow keeps its own band.
         They live on the shell rather than in the caption because a cartridge
         with a box scan has no drawn label left to print them on, and they are
         struck the same way — engraved, one shadowed and one green — so the
         pair reads as moulding rather than as a badge stuck to the plastic. -->
    ${o.board ? `<text x="18" y="240" font-family="ui-monospace,monospace" font-size="10" font-weight="800"
      letter-spacing=".6" fill="${shell.moulding}">${esc(o.board)}</text>` : ''}
    ${o.verified ? `<text x="182" y="240.5" text-anchor="end" font-family="ui-sans-serif,system-ui,sans-serif"
      font-size="13" font-weight="900" fill="${SEAL_GREEN}" opacity=".85">✓</text>` : ''}
    ${chip}${mark}
  </svg>`;
}


async function fetchCatalog(cfg: ShellConfig): Promise<SoftCatalog | null> {
  // catalogUrl is relative to the canonical generated machine directory.
  try {
    const r = await fetch(`../${cfg.dataPath}/${cfg.cart?.catalogUrl ?? 'softlist.json'}`);
    return r.ok ? await r.json() as SoftCatalog : null;
  } catch { return null; }
}

async function fetchManifest(): Promise<MenuEntry[]> {
  try { return await fetch('../games.json').then(r => r.json()) as MenuEntry[]; }
  catch { return []; }
}

/**
 * The console's room: the shared room (room.ts) with a cartridge slot's way
 * of reading a file and booting with it. Which reader applies, what the slot
 * takes and which boards it plays all come from the generated config.
 */
export async function runConsole(cfg: ShellConfig): Promise<void> {
  const support = cartSupport(cfg);
  // The cartridge this console's software list describes decides the shell
  // the shelf draws, once, before the first tile is built.
  useCartShell(cfg.cart?.interface);
  // What this slot takes is MAME's own `file_extensions()`, generated into the config.
  const cartExtensions = cfg.cart?.extensions?.length
    ? cfg.cart.extensions
    : support.ines ? ['.nes'] : ['.rom', '.col', '.bin'];
  const listName = cfg.cart?.list;
  const listings = cfg.shelves ?? [];
  const cartArt: Record<string, { cart?: string; sticker?: string }> = cfg.cart?.cartArt ?? {};
  // The catalogue identifies a file and says how its chips mount. It runs to
  // megabytes on a big list, so the room paints before it lands.
  const catalogReady = fetchCatalog(cfg);
  const [store, manifest] = await Promise.all([openCartStore(), fetchManifest()]);
  const entry = manifest.find(game => game.game === cfg.game) ?? null;
  // stale-bundle guard: generated before the board compiled
  const coreSupported = entry?.supported !== false;

  const indexes = new Map<string, Promise<ShelfIndex | null>>();
  const shelf = (listing: ShelfListing): Promise<ShelfIndex | null> => {
    let pending = indexes.get(listing.list);
    if (!pending) {
      pending = fetch(`../${cfg.dataPath}/${listing.url}`)
        .then(r => r.ok ? r.json() as Promise<ShelfIndex> : null, () => null);
      indexes.set(listing.list, pending);
    }
    return pending;
  };
  // A kept file is "checked" when it is a version the shelf lists: the same
  // recorded evidence, never a list of its own.
  const supportReady = Promise.all(listings.map(shelf)).then(loaded => {
    support.games = loaded.flatMap(index => index?.titles.flatMap(title => title.versions.map(version => version.name)) ?? []);
  });

  const boardOf = (slot: string | undefined): string => slot || support.defaultSlot || '';
  const boardLabel = (slot: string | undefined): string => {
    const board = boardOf(slot);
    return board === '' ? 'UNKNOWN BOARD' : SLOT_PCB[board] ?? board.toUpperCase();
  };

  /**
   * The set a file is named for: `smetroidu.zip` is Super Metroid (USA), though
   * the Japanese set is the same chips and the bytes alone would name either.
   */
  const setNameOf = (file: string): string => file.replace(/^.*\//, '').replace(/\.[a-z0-9]+$/i, '');
  const records = new Map<string, { rec: CartRecord; resolved: ResolvedCart | null }>();
  function itemOf(rec: CartRecord, catalog: SoftCatalog | null): OwnedItem {
    const resolved = resolveCartImage(new Uint8Array(rec.bytes), catalog, support, setNameOf(rec.name));
    records.set(rec.id, { rec, resolved });
    const meta = resolved?.meta;
    const exact = meta !== undefined && !resolved?.approx;
    const file = meta ? `${meta.name}.zip` : rec.name;
    const state: CartState = resolved?.tier === 'tested' ? 'lit'
      : resolved?.tier === 'experimental' ? 'experimental' : 'unsupported';
    const title = stripSet(meta?.description ?? rec.name.replace(/\.[a-z0-9]+$/i, ''));
    const sub = meta ? [meta.publisher, meta.year].filter(Boolean).join(' · ') : `${(rec.size / 1024).toFixed(0)} KB`;
    const board = resolved?.slot ? boardLabel(resolved.slot) : '';
    const art = meta ? cartArt[meta.name] : undefined;
    const status: OwnedItem['status'] = !resolved ? { text: 'CANNOT READ — REMOVE', tone: 'bad' }
      : resolved.tier === 'tested' ? { text: '✓ CHECKED AGAINST MAME', tone: 'ok' }
        : resolved.tier === 'experimental'
          ? { text: meta ? 'YOUR OWN FILE — NOT CHECKED' : 'UNIDENTIFIED — NOT CHECKED', tone: 'warn' }
          : { text: (resolved.reason ?? 'BOARD NOT SUPPORTED').toUpperCase(), tone: 'muted' };
    const facts: [string, string][] = [];
    if (meta) {
      facts.push(['Software list', `${listName ?? ''} (MAME hash/${listName ?? ''}.xml)`], ['Title', meta.description]);
      if (meta.year) facts.push(['Year', meta.year]);
      if (meta.publisher) facts.push(['Publisher', meta.publisher]);
      if (meta.pcb) facts.push(['PCB', meta.pcb]);
      facts.push(['Set', meta.name + (meta.cloneof ? ` (a version of ${meta.cloneof})` : '')]);
      if (resolved?.approx) facts.push(['Match', resolved.ines ? 'program matches, graphics differ' : 'a different dump of this title']);
    }
    facts.push(['File', `${rec.name} · ${(rec.size / 1024).toFixed(0)} KB`]);
    // An iNES header has facts a flat cartridge image simply does not carry.
    if (rec.ines) {
      facts.push(['PRG ROM', `${(rec.ines.prgSize / 1024).toFixed(0)} KB · crc ${rec.prgCrc}`]);
      facts.push(['CHR', rec.ines.chrSize ? `${(rec.ines.chrSize / 1024).toFixed(0)} KB ROM · crc ${rec.chrCrc}` : 'CHR RAM']);
      facts.push(['iNES mapper', String(rec.ines.mapper)], ['Battery', rec.ines.battery ? 'yes' : 'no']);
    } else {
      facts.push(['ROM', `${(rec.size / 1024).toFixed(0)} KB · crc ${rec.imageCrc ?? '—'}`]);
    }
    if (resolved?.slot) facts.push(['Board', `${boardLabel(resolved.slot)} (${resolved.slot})`]);
    const canPlay = resolved !== null && resolved.playable && coreSupported;
    return {
      id: rec.id,
      ...(exact && listName ? { list: listName, set: meta!.name } : {}),
      file,
      title,
      sub,
      status,
      canPlay,
      ...(canPlay ? {} : { whyNot: !resolved ? 'not a cartridge this slot reads' : !coreSupported ? 'this build cannot run the console yet' : resolved.reason ?? 'its board is not supported' }),
      facts,
      drawing: cartSvg({ title, sub, state, code: file, sticker: Boolean(art?.sticker), board }),
      ...(art ? { art } : {}),
    };
  }

  /** Keep one cartridge image, or return the item it already is. */
  async function shelve(name: string, bytes: Uint8Array, catalog: SoftCatalog | null): Promise<OwnedItem> {
    const ines = support.ines ? parseINes(bytes) : null;
    const resolved = ines ? identify(ines, catalog, support, setNameOf(name)) : resolveFlatCart(bytes, catalog, support, setNameOf(name));
    const id = `${cfg.game}:${hex8(crc32(bytes))}`;
    const existing = records.get(id);
    if (existing) return itemOf(existing.rec, catalog);
    const rec: CartRecord = {
      id,
      console: cfg.game,
      name,
      bytes: bytes.slice().buffer,
      size: bytes.length,
      addedAt: Date.now(),
      ...(ines ? {
        ines: { mapper: ines.mapper, prgSize: ines.prgSize, chrSize: ines.chrSize, mirroring: ines.mirroring, battery: ines.battery },
        ...(resolved.prgCrc ? { prgCrc: resolved.prgCrc } : {}),
        chrCrc: resolved.chrCrc ?? null,
      } : { imageCrc: resolved.image?.crc ?? hex8(crc32(bytes)) }),
    };
    // A quota or IndexedDB failure keeps it for this visit only.
    try { await store.add(rec); } catch { /* in memory */ }
    return itemOf(rec, catalog);
  }

  async function ingest(name: string, bytes: Uint8Array): Promise<OwnedItem[] | string> {
    if (bytes.length > MAX_CART) return `${name}: bigger than 8 MiB — not a cartridge`;
    await supportReady;
    const catalog = await catalogReady;
    if (name.toLowerCase().endsWith('.zip') || (bytes[0] === 0x50 && bytes[1] === 0x4b)) {
      let members: Map<string, Uint8Array>;
      try { members = await readZip(bytes); }
      catch { return `${name} isn't a readable zip`; }
      if (!support.ines) {
        // A software-list set is the cart's individual chips, and their file
        // names do not sort into load order: only the catalogue says where
        // each chip belongs, matched by crc.
        const set = cartImageFromSoftlistSet(members, catalog, setNameOf(name));
        if (set) return [await shelve(`${set.entry.name}.zip`, set.bytes, catalog)];
        // Otherwise the zip holds the cartridge image itself.
        const parts = [...members.entries()].filter(([, data]) => data.length > 0);
        if (!parts.length) return `${name}: nothing inside`;
        if (parts.length > 1) return `${name}: several files inside and no catalogued set matches them`;
        const [innerName, image] = parts[0]!;
        if (image.length > MAX_CART) return `${name}: bigger than 8 MiB — not a cartridge`;
        return [await shelve(innerName.split('/').pop() ?? name, image, catalog)];
      }
      const kept: OwnedItem[] = [];
      for (const [inner, data] of members) {
        if (data.length <= MAX_CART && parseINes(data)) kept.push(await shelve(inner.split('/').pop() ?? inner, data, catalog));
      }
      if (kept.length) return kept;
      // No whole .nes inside: a MAME software-list set, rebuilt from its chips.
      const set = inesFromSoftlistSet(members, catalog, setNameOf(name));
      if (set) return [await shelve(`${set.entry.name}.nes`, set.bytes, catalog)];
      return `${name}: no iNES cartridge or known chip set inside`;
    }
    // A flat console takes the file as the cartridge; only the NES can reject
    // one on sight, because only it has a header to check.
    if (!support.ines || parseINes(bytes)) return [await shelve(name, bytes, catalog)];
    return `${name} isn't an iNES cartridge (.nes)`;
  }

  function boot(item: OwnedItem | null, returnUrl: string): void {
    const kept = item ? records.get(item.id) : undefined;
    if (!kept?.resolved) return;
    document.body.textContent = '';
    const mounted = mountCart(cfg, kept.resolved);
    if (!mounted) return;
    const { regions, cart, images, slotCards, roms } = mounted;
    void runShell({
      ...cfg,
      roms,
      title: kept.resolved.meta?.description ?? kept.rec.name.replace(/\.[a-z0-9]+$/i, ''),
      menuUrl: returnUrl, // Esc: back to this room, where the visitor left it
      board: {
        ...cfg.board, // CLONE — never mutate the fetched config
        cart,
        ...(images ? { images: { ...cfg.board.images, ...images } } : {}),
        ...(slotCards ? { slotCards: { ...cfg.board.slotCards, ...slotCards } } : {}),
      },
    }, regions);
  }

  /**
   * A title's art over its drawn cartridge: `sticker` is the label only and
   * sits inside the drawn label, narrowed to the scan's own shape so nothing
   * of it is cropped; `cart` is the whole cartridge and stands in for the
   * drawing. The site's `.webp` sibling first, the archival scan as fallback.
   */
  function decorate(cover: HTMLElement, list: string | undefined, art: { cart?: string; sticker?: string } | undefined): void {
    const file = art?.sticker ?? art?.cart;
    if (!list || !file) return;
    const sticker = art!.sticker !== undefined;
    const img = document.createElement('img');
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.style.cssText = sticker
      ? `position:absolute;left:${pct(activeShell.label.x, CART_W)};top:${pct(activeShell.label.y, CART_H)};
         width:${pct(activeShell.label.w, CART_W)};height:${pct(activeShell.artHeight, CART_H)};
         object-fit:contain;opacity:0;transition:opacity .2s ease;pointer-events:none;border-radius:2px`
      : `position:absolute;inset:0;width:100%;height:100%;object-fit:contain;
         opacity:0;transition:opacity .2s ease;pointer-events:none`;
    img.addEventListener('load', () => {
      if (sticker && img.naturalWidth && img.naturalHeight) {
        const { label, artHeight } = activeShell;
        // Whichever side binds: a tall scan narrows the label, a wide one lowers it.
        const aspect = img.naturalWidth / img.naturalHeight;
        const width = Math.min(label.w, artHeight * aspect);
        const height = Math.min(artHeight, label.w / aspect);
        const x = label.x + label.w / 2 - width / 2;
        const y = label.y + (artHeight - height) / 2;
        const place = (node: Element | null, pad: number): void => {
          node?.setAttribute('x', String(x - pad));
          node?.setAttribute('width', String(width + pad * 2));
          node?.setAttribute('y', String(y - pad));
          node?.setAttribute('height', String(height + pad * 2));
        };
        place(cover.querySelector('[data-label-bg]'), 0);
        place(cover.querySelector('[data-label-frame]'), LABEL_FRAME_PAD);
        img.style.left = pct(x, CART_W);
        img.style.width = pct(width, CART_W);
        img.style.top = pct(y, CART_H);
        img.style.height = pct(height, CART_H);
        img.style.objectFit = 'cover';
      }
      img.style.opacity = '1';
    });
    const [web, archival] = artworkSources(`carts/${list}/${file}`);
    img.addEventListener('error', () => {
      if (img.src.endsWith(web)) { img.src = archival; return; }
      img.remove();
    });
    img.src = web;
    cover.appendChild(img);
  }

  // --- the machine's own details -------------------------------------------------------
  function about(body: HTMLElement, footer: HTMLElement, close: () => void, room: RoomApi): void {
    const section = (name: string): HTMLElement => {
      const s = el('div', 'margin-bottom:14px');
      const t = el('div', `font-weight:700;color:#9fb0ff;letter-spacing:1.5px;font-size:11px;
        margin-bottom:6px;border-bottom:1px solid #232a58;padding-bottom:4px`);
      t.textContent = name.toUpperCase();
      s.appendChild(t);
      body.appendChild(s);
      return s;
    };
    const row = (parent: HTMLElement, name: string, value: string, href?: string): void => {
      const r = el('div', 'display:flex;gap:10px;margin:2px 0');
      const l = el('span', 'color:#6b76b8;min-width:120px;flex-shrink:0');
      l.textContent = name;
      const v = href ? document.createElement('a') : el('span', 'color:#e8eaf6');
      v.style.cssText = href ? 'color:#b8c4ff;text-decoration:none' : 'color:#e8eaf6';
      if (href && v instanceof HTMLAnchorElement) v.href = href;
      v.textContent = value;
      r.append(l, v);
      parent.appendChild(r);
    };
    const h = el('div', `font-size:26px;font-weight:800;color:${GOLD};line-height:1.2;margin-bottom:2px`);
    h.textContent = (entry?.fullname ?? cfg.title).replace(/\s*\(.*\)$/, '');
    const subh = el('div', 'color:#7f8ac9;font-size:14px;margin-bottom:14px');
    subh.textContent = [entry?.manufacturer, entry?.year].filter(Boolean).join(' · ');
    body.append(h, subh);

    // machine facts straight from the generated config (the knowledge graph)
    const hw = section('The machine (extracted from the MAME driver)');
    for (const cpu of cfg.board.cpus) {
      const family = (cpu.type ?? 'z80').toUpperCase();
      row(hw, cpu === cfg.board.cpus[0] ? 'Processors' : '',
        `${family} "${cpu.tag}" @ ${(cpu.clock / 1e6).toFixed(3)} MHz`, browseUrl('cpu', family));
    }
    if (cfg.sound && cfg.sound.kind !== 'none') {
      const sound = cfg.sound.kind.toUpperCase();
      row(hw, 'Sound', sound, browseUrl('sound', sound));
    }
    const sc = cfg.board.screen;
    const screen = `${sc.width}×${sc.height} @ ${sc.refresh.toFixed(2)} Hz${sc.rotate ? ` · rotated ${sc.rotate}°` : ''}`;
    row(hw, 'Screen', screen, browseUrl('screen', screen));
    if (cfg.cart) {
      row(hw, 'Cartridge slot', `${cfg.cart.interface} · ${support.slots.length.toLocaleString('en-US')} boards`);
      const shelved = listings.reduce((sum, listing) => sum + listing.titles, 0);
      row(hw, 'On the shelf', `${shelved.toLocaleString('en-US')} titles checked against MAME`);
    }
    if (entry?.oracle) {
      const [first, ...rest] = oracleLines(entry.oracle);
      row(hw, 'Checked against MAME', first!, browseUrl('mame-check', oracleFacet(entry.oracle)));
      for (const line of rest) row(hw, '', line);
    }

    const ppl = section('The MAME driver — the people who reverse-engineered it');
    if (entry?.driverFile) row(ppl, 'Driver source', entry.driverFile, browseUrl('driver', entry.driverFile));
    if (entry?.copyrightHolders) row(ppl, 'Written by', entry.copyrightHolders, browseUrl('written-by', entry.copyrightHolders));
    if (entry?.license) row(ppl, 'License', entry.license, browseUrl('license', entry.license));
    // Credit and activity are different claims and are shown as such: names
    // come from MAMEDEV's own record, the commit count says only how much the
    // file was committed to.
    if (entry?.credits?.people.length) {
      row(ppl, 'Credited by MAMEDEV', entry.credits.people.slice(0, 6).map(person => person.name).join(', '));
      row(ppl, 'Credit source', entry.credits.source);
    }
    if (entry?.commitActivity) {
      const activity = entry.commitActivity;
      row(ppl, 'Commit activity',
        `${activity.commits} commits by ${activity.authors} commit authors, `
        + `${activity.firstCommit.slice(0, 4)}–${activity.lastCommit.slice(0, 4)} `
        + '— activity on the driver file, not a statement of authorship');
    }

    // the console's story, in the same "- CHAPTER -" split as the menu's
    if (entry?.hasHistory) {
      const story = section('The story');
      void fetch(`../${encodeURIComponent(cfg.game)}/history.txt`).then(r => r.ok ? r.text() : '').then(text => {
        if (!text) { story.remove(); return; }
        const parts = text.split(/^- ([A-Z][A-Z0-9 .&''/-]{2,}) -\s*$/m);
        const intro = el('div', 'white-space:pre-wrap;color:#c9cde8;font-size:14.5px');
        intro.textContent = parts[0]!.trim();
        story.appendChild(intro);
        for (let i = 1; i < parts.length; i += 2) {
          const chapter = (parts[i + 1] ?? '').trim();
          if (!chapter) continue;
          const chap = el('details', 'margin-top:10px;border:1px solid #232a58;border-radius:8px;overflow:hidden');
          const summary = document.createElement('summary');
          summary.style.cssText = `cursor:pointer;padding:8px 14px;font-weight:700;letter-spacing:1.5px;
            font-size:11px;color:${GOLD};background:#171c40;list-style:none;user-select:none`;
          summary.textContent = `◆ ${parts[i]!.trim()}`;
          const text2 = el('div', 'white-space:pre-wrap;color:#c9cde8;padding:10px 14px');
          text2.textContent = chapter;
          chap.append(summary, text2);
          story.appendChild(chap);
        }
        const credit = el('div', 'color:#4b5384;font-size:11px;margin-top:8px');
        credit.textContent = entry.historyCredit ?? 'Story courtesy of Gaming History (arcade-history.com)';
        story.appendChild(credit);
      });
    }

    const dossier = document.createElement('a');
    dossier.href = `${machineUrl('consoles', cfg.game)}dossier/`;
    dossier.textContent = 'Full dossier';
    dossier.style.cssText = `padding:9px 18px;border-radius:8px;font-weight:700;text-decoration:none;
      border:2px solid #2a3160;color:#9fb0ff`;
    const done = room.button('Close', true, true);
    done.setAttribute('data-primary', '');
    done.addEventListener('click', close);
    footer.append(dossier, done);
  }

  const banners: RoomMedia['banners'] = [];
  if (!store.persistent) banners.push({ text: 'Private browsing — what you keep lasts only this session', tone: 'warn', attr: 'data-banner-private' });
  if (!coreSupported) banners.push({ text: 'Console core still compiling — cartridges can be kept but not played', tone: 'muted', attr: 'data-banner-core' });
  // The machine runs; a sound device it has no executable core for is the only
  // thing outstanding. Say which, rather than leaving a quiet console looking broken.
  else if (entry?.silent) {
    const chips = (entry.silentGaps ?? []).map(gap => gap.split(':')[1] ?? gap).join(', ');
    banners.push({ text: `Cartridges play, but silently — ${chips || 'the sound hardware'} is not generated yet`, tone: 'warn', attr: 'data-banner-silent' });
  }
  const declaredBoards = cfg.cart?.boards ?? support.slots.length;
  const boards = support.slots.length > MAX_NAMED_BOARDS
    ? `${support.slots.length === declaredBoards ? 'every one' : support.slots.length.toLocaleString('en-US')} of the ${declaredBoards.toLocaleString('en-US')} boards MAME's cartridge slot declares`
    : `${support.slots.map(slot => SLOT_PCB[slot] ?? slot.toUpperCase()).join(', ') || 'no'} boards`;

  await runRoom({
    game: cfg.game,
    section: 'consoles',
    sections: sectionsOf(manifest),
    heading: {
      title: (entry?.fullname ?? cfg.title).replace(/\s*\(.*\)$/, ''),
      sub: [entry?.manufacturer, entry?.year].filter(Boolean).join(' · '),
    },
    photo: `media/consoles/${cfg.game}.png`,
    drawnHero: consoleDeckSvg(200, 112, { idPrefix: 'hero' }),
    canPlay: coreSupported,
    banners,
    notes: 'Software is never distributed with mamekit. A title you play is found by a web search and kept only in this browser. '
      + `The shelf lists what has been checked against MAME; your own cartridge still plays on ${boards}.`,
    accepts: cartExtensions,
    dropHint: `Drop ${cartExtensions.join(' / ')} or .zip files anywhere on this page, or click to choose`,
    maxBytes: MAX_CART,
    listings,
    shelf,
    actions: () => [],
    about,
    owned: async () => {
      await supportReady;
      const catalog = await catalogReady;
      return (await store.list(cfg.game)).map(rec => itemOf(rec, catalog));
    },
    ingest,
    remove: async item => {
      records.delete(item.id);
      await store.remove(item.id);
    },
    boot,
    draw: (_index, title, version, kept) => cartSvg({
      title: title.title,
      sub: [title.publisher, title.year].filter(Boolean).join(' · '),
      state: kept ? 'lit' : 'placeholder',
      artKey: title.name,
      code: `${version.name}.zip`,
      sticker: Boolean(title.art?.sticker),
      verified: true,
    }),
    decorate,
  });
}
