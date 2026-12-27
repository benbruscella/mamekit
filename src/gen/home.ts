// The site's front door: dist/index.html. One static page that says what
// MAME History is, how MAMEKIT builds it, and what you can play it with.
//
// Everything on it is read from the generated tree at emit time — machine
// counts, the year span, which flyers exist, which machines keep memory
// between visits — plus the same key and pad tables the app binds from, so
// the legend it prints is the legend the game shows. Nothing here is a
// hand-picked list of games, and no count on it is typed by hand.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gameCategory, generatedGameOutputs, machineRoute } from './output-layout.ts';
import { standardPadButton } from '../runtime/gamepad.ts';
import type { FieldBinding } from '../runtime/input.ts';
import { mostReleased } from '../runtime/shelf.ts';
import { planTouchPanel, type TouchPanel } from '../runtime/touch-panel.ts';
import { panelHtml, PHONE_STYLE, phoneHtml, type PhoneMachine } from './home-phone.ts';

export type HomeKind = 'arcade' | 'console' | 'computer';

export interface HomeMachine {
  game: string;
  /** display title: the MAME fullname without its maker/year tail or alias */
  title: string;
  year: string;
  manufacturer: string;
  kind: HomeKind;
  /** a web-sized flyer exists at artwork/covers/<game>.webp */
  cover: boolean;
  /** a cabinet photo exists at artwork/media/cabinets/<game>.webp */
  cabinet: boolean;
  /** a machine photo exists at artwork/media/consoles/<game>.webp or media/computers/<game>.webp */
  photo: boolean;
  /** its high-score table is kept between visits: config.json carries hiscore.dat rows */
  scores: boolean;
  /** it has battery-backed RAM kept between visits: the machine declares an NVRAM device */
  battery: boolean;
  /** the controls a phone gives it, and its picture's width over its height as the monitor stands */
  touch?: { panel: TouchPanel; shape: number };
  /** a screen of its most released title that has one, relative to the page */
  snap?: { src: string; title: string };
}

export interface HomeData {
  machines: HomeMachine[];
  /** the MAME revision the tree was compiled from; shown short */
  mameRevision?: string;
  /** the generator's shared keyboard table, by MAME input type */
  keyFor: (type: string) => string[] | undefined;
  /** the generator's six-button fighter table (punch row, kick row), when it has one */
  fighterKeyFor?: (type: string) => string[] | undefined;
  /** the build's clock, for the vintage tile; defaults to now */
  now?: Date;
}

/** What `config.json` says about memory kept between visits. */
interface ConfigShape {
  hiscore?: { rows?: unknown[] };
  kind?: string;
  bindings?: FieldBinding[];
  board?: { screen?: { rotate?: number; physicalAspect?: [number, number] } };
  shelves?: { list: string; url: string }[];
}

/** The part of a shelf's index the page reads: which titles have a picture of their screen. */
interface ShelfShape {
  titles?: { title: string; versions: unknown[]; art?: { snap?: string } }[];
}

/** The device list `runtime-report.json` already publishes, as `tag:TYPE`. */
interface ReportShape {
  requirements?: { devices?: { name?: string }[] };
}

interface MetaShape {
  game?: string;
  title?: string;
  fullname?: string;
  year?: string | number;
  manufacturer?: string;
  kind?: string;
}

const escapeHtml = (value: unknown): string => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/** The name a visitor knows a machine by: no alias list, no maker/year tail. */
export function homeTitle(meta: Pick<MetaShape, 'fullname' | 'title' | 'kind' | 'game'>): string {
  const name = (meta.fullname ?? meta.title ?? meta.game ?? '').replace(/\s*\(.*\)$/, '');
  return meta.kind === 'computer' ? name : name.split(' / ')[0]!.trim() || name;
}

/** Every generated machine, as the home page describes it. */
export function readHomeMachines(outRoot: string, included?: Set<string>): HomeMachine[] {
  const machines: HomeMachine[] = [];
  for (const output of generatedGameOutputs(outRoot)) {
    if (included && !included.has(output.game)) continue;
    let meta: MetaShape;
    try {
      meta = JSON.parse(readFileSync(join(output.dir, 'meta.json'), 'utf8')) as MetaShape;
    } catch {
      continue; // a half-generated directory must not break the front page
    }
    const kind: HomeKind = meta.kind === 'console' || meta.kind === 'computer' ? meta.kind : 'arcade';
    // Which machines remember is a generated fact, read from the artifacts
    // that already carry it: the compiled hiscore.dat rows in config.json,
    // and the NVRAM device in the runtime report's own device list (25 MB of
    // board IR says the same thing, and this page has no reason to open it).
    const config = readJson<ConfigShape>(join(output.dir, 'config.json'));
    const report = readJson<ReportShape>(join(output.dir, 'runtime-report.json'));
    machines.push({
      game: output.game,
      title: homeTitle({ ...meta, game: output.game }),
      year: String(meta.year ?? ''),
      manufacturer: String(meta.manufacturer ?? ''),
      kind,
      cover: existsSync(join(outRoot, 'artwork', 'covers', `${output.game}.webp`)),
      cabinet: existsSync(join(outRoot, 'artwork', 'media', 'cabinets', `${output.game}.webp`)),
      photo: (kind === 'console' || kind === 'computer') &&
        existsSync(join(outRoot, 'artwork', 'media', PHOTO_TREE[kind], `${output.game}.webp`)),
      scores: Boolean(config?.hiscore?.rows?.length),
      battery: (report?.requirements?.devices ?? [])
        .some(device => String(device.name ?? '').split(':').at(-1) === 'NVRAM'),
      touch: touchFacts(config),
      snap: shelfSnap(outRoot, output.dir, config),
    });
  }
  return machines.sort((a, b) => a.year.localeCompare(b.year) || a.game.localeCompare(b.game));
}

function touchFacts(config: ConfigShape | undefined): HomeMachine['touch'] {
  if (!config?.bindings?.length) return undefined;
  const { rotate = 0, physicalAspect: [across, along] = [4, 3] } = config.board?.screen ?? {};
  const upright = rotate === 90 || rotate === 270;
  return { panel: planTouchPanel(config.bindings, config.kind), shape: upright ? along / across : across / along };
}

function shelfSnap(outRoot: string, dir: string, config: ConfigShape | undefined): HomeMachine['snap'] {
  for (const shelf of config?.shelves ?? []) {
    const titles = readJson<ShelfShape>(join(dir, shelf.url))?.titles ?? [];
    const pictured = titles.filter(title => title.art?.snap &&
      existsSync(join(outRoot, 'artwork', 'carts', shelf.list, title.art.snap)));
    const [best] = mostReleased(pictured, 1);
    if (best) return { src: `artwork/carts/${encodeURIComponent(shelf.list)}/${encodeURIComponent(best.art!.snap!)}`, title: best.title };
  }
  return undefined;
}

/** The two phones: an arcade cabinet's lever and button, and a console's control pad. */
export function phonePictures(machines: HomeMachine[]): { upright?: PhoneMachine; side?: PhoneMachine } {
  // A tall monitor fills a phone held upright, and one lever and one button
  // is the panel most cabinets had. The list is in year order: the first is the oldest.
  const cabinet = machines.find(({ kind, cover, touch }) => kind === 'arcade' && cover && touch && touch.shape < 1 &&
    touch.panel.left?.kind === 'stick' && touch.panel.left.ways > 2 && !touch.panel.right && touch.panel.buttons.length === 1);
  // The pad with the most on it.
  const [pad] = machines.filter(({ snap, touch }) => snap && touch?.panel.left?.kind === 'stick' && touch.panel.left.cross)
    .sort((a, b) => b.touch!.panel.buttons.length - a.touch!.panel.buttons.length);
  return {
    upright: cabinet && { title: cabinet.title, ...cabinet.touch!,
      picture: `artwork/covers/${encodeURIComponent(cabinet.game)}.webp`, showing: `${cabinet.title} flyer` },
    side: pad && { title: pad.title, ...pad.touch!, picture: pad.snap!.src, showing: pad.snap!.title },
  };
}

/** One machine for each shape of panel, the oldest of its shape, to show that they differ. */
export function panelShapes(machines: HomeMachine[]): { machine: HomeMachine; says: string }[] {
  const shapes: [string, (panel: TouchPanel) => boolean][] = [
    ['a trackball to roll', panel => panel.left?.kind === 'drag' && panel.left.axes === 'xy' && panel.buttons.length > 0],
    ['two sticks', panel => panel.right?.ways === 8],
    ['six buttons, named', panel => panel.buttons.length === 6 && panel.buttons.every(button => button.caption) && panel.left?.kind === 'stick' && !panel.left.analog],
    ['buttons alone', panel => !panel.left && panel.leftButtons.length > 0],
  ];
  return shapes.flatMap(([says, is]) => {
    const machine = machines.find(({ kind, touch }) => kind === 'arcade' && touch && is(touch.panel));
    return machine ? [{ machine, says }] : [];
  });
}

/** A generated artifact, or undefined: a half-generated tree must not break the page. */
function readJson<T>(file: string): T | undefined {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as T;
  } catch {
    return undefined;
  }
}

/**
 * Up to `count` flyers spread evenly across the years, so the strip reads as
 * a timeline rather than the alphabet.
 */
export function featuredCovers(machines: HomeMachine[], count = 12): HomeMachine[] {
  return spread(machines.filter(machine => machine.cover), count);
}

/** Up to `count` of a year-sorted list, evenly spaced from first to last. */
export function spread<T>(items: T[], count: number): T[] {
  if (items.length <= count) return items;
  const picked: T[] = [];
  for (let i = 0; i < count; i++) {
    picked.push(items[Math.floor(i * (items.length - 1) / (count - 1))]!);
  }
  return picked;
}

/** A DOM key code as a keycap reads it. */
export function keycap(code: string): string {
  const named: Record<string, string> = {
    ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
    Space: 'Space', Enter: 'Enter', ShiftRight: 'Shift', ShiftLeft: 'Shift',
  };
  return named[code] ?? code.replace(/^(Key|Digit)/, '');
}

const KIND_LABEL: Record<HomeKind, [string, string]> = {
  arcade: ['arcade machine', 'arcade machines'],
  console: ['console', 'consoles'],
  computer: ['computer', 'computers'],
};

function plural(n: number, [one, many]: [string, string]): string {
  return `${n} ${n === 1 ? one : many}`;
}

const STYLE = `<style>${PHONE_STYLE}
:root{--night:#080a17;--panel:#121732;--line:#2b3467;--gold:#f2c200;--ink:#eef0ff;--muted:#929bd0;--dim:#5f689c}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;min-height:100vh;background:radial-gradient(circle at 70% 0,#20285a 0,var(--night) 42%);color:var(--ink);font:15px/1.55 ui-sans-serif,system-ui,sans-serif}
a{color:inherit}.wrap{max-width:1180px;margin:auto;padding:28px 24px 80px}
nav{display:flex;flex-wrap:wrap;gap:12px 22px;align-items:center;color:var(--muted);font-size:13px;font-weight:700;letter-spacing:.04em}
nav a{text-decoration:none}nav a:hover{color:var(--gold)}nav strong{color:var(--gold);margin-right:auto;font:800 17px/1 ui-monospace,monospace;letter-spacing:.12em;text-shadow:0 0 14px rgba(242,194,0,.45)}
.hero{padding:76px 0 40px;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:40px;align-items:center}
.eyebrow{color:var(--gold);font-size:11px;letter-spacing:.18em;text-transform:uppercase;font-weight:800}
h1{font-size:clamp(40px,6.6vw,74px);line-height:.98;margin:12px 0 18px;letter-spacing:-.01em}
h1 em{font-style:normal;color:var(--gold)}
.dek{max-width:560px;color:var(--muted);font-size:18px;margin:0 0 26px}
.cta{display:flex;gap:12px;flex-wrap:wrap}
.btn{display:inline-block;padding:13px 22px;border-radius:999px;text-decoration:none;font-weight:800;font-size:13px;letter-spacing:.08em;text-transform:uppercase;border:1px solid var(--line);transition:.16s transform,.16s border-color,.16s background}
.btn:hover{transform:translateY(-2px);border-color:var(--gold)}
.btn.gold{background:var(--gold);color:#1b1b1b;border-color:var(--gold);box-shadow:0 8px 30px rgba(242,194,0,.25)}
.stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.stat{background:rgba(18,23,50,.88);border:1px solid var(--line);border-radius:16px;padding:18px 20px}
.stat b{display:block;font:800 34px/1 ui-monospace,monospace;color:var(--gold)}
.stat span{color:var(--muted);font-size:13px}
.strip{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(150px,1fr);gap:14px;overflow-x:auto;padding:8px 0 18px;margin:20px -24px 0;padding-inline:24px;scroll-snap-type:x proximity}
.strip a{scroll-snap-align:start;text-decoration:none;color:var(--muted);font-size:12px}
.strip img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:10px;border:1px solid var(--line);background:var(--panel);transition:.16s transform,.16s border-color}
.strip a:hover img{transform:translateY(-4px);border-color:var(--gold)}
.strip small{display:block;margin-top:8px;color:var(--ink);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rooms{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.room{display:flex;flex-direction:column;gap:12px;text-decoration:none;background:rgba(18,23,50,.88);border:1px solid var(--line);border-radius:18px;padding:22px;transition:.16s transform,.16s border-color}
.room:hover{transform:translateY(-3px);border-color:var(--gold)}
.room h3{margin:0;font-size:22px;color:var(--gold)}.room .count{font:800 13px ui-monospace,monospace;color:var(--muted);letter-spacing:.06em;text-transform:uppercase}
.room p{margin:0;color:var(--muted);font-size:14px}
.room .go{margin-top:auto;color:var(--ink);font-weight:800;font-size:12px;letter-spacing:.08em;text-transform:uppercase}
.shelf{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;align-items:end;min-height:0}
.shelf img{width:100%;height:auto;aspect-ratio:3/4;object-fit:contain;object-position:bottom;display:block;filter:drop-shadow(0 8px 14px rgba(0,0,0,.5))}
.shelf.photos{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.shelf.photos img{aspect-ratio:3/2}
.names{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px}
.names li{font-size:12px;color:var(--ink);background:#1b2148;border:1px solid #3b4680;border-radius:999px;padding:3px 9px}
section{margin-top:76px}
h2{font-size:clamp(26px,3.4vw,38px);margin:8px 0 10px;line-height:1.1}
.lede{max-width:720px;color:var(--muted);font-size:17px;margin:0 0 28px}
.pipe{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;counter-reset:step}
.step{background:rgba(18,23,50,.88);border:1px solid var(--line);border-radius:14px;padding:18px 16px 16px;position:relative}
.step::before{counter-increment:step;content:counter(step,decimal-leading-zero);font:800 12px ui-monospace,monospace;color:var(--dim);letter-spacing:.1em}
.step strong{display:block;color:var(--gold);margin:8px 0 6px;font-size:15px}
.step span{color:var(--muted);font-size:13px;line-height:1.45;display:block}
.tenets{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-top:14px;padding:0;list-style:none}
.tenets li{border-top:2px solid var(--line);padding-top:10px;font-size:13px;color:var(--muted)}
.tenets b{display:block;color:var(--ink);font-size:14px;margin-bottom:3px}
.pads{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.pad{background:rgba(18,23,50,.88);border:1px solid var(--line);border-radius:18px;padding:24px;display:flex;flex-direction:column;gap:14px}
.pad h3{margin:0;font-size:20px;color:var(--gold)}.pad h3 small{display:block;color:var(--muted);font-size:12px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;margin-bottom:6px}
.pad p{margin:0;color:var(--muted);font-size:14px}
.legend{margin:0;font-size:12px;color:var(--muted)}.legend .gold{color:var(--gold)}.legend .green{color:#3ccf6a}
.art{width:100%;height:auto;display:block}
.pad.full{grid-column:1/-1}.pad.wide{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);align-items:center;gap:24px}.pad .copy{display:flex;flex-direction:column;gap:14px}
.partner{display:flex;gap:12px;align-items:center;border:1px solid rgba(242,194,0,.55);background:linear-gradient(90deg,rgba(242,194,0,.12),rgba(242,194,0,.03));border-radius:12px;padding:10px 14px}
.partner .mark{font-size:22px;line-height:1}.partner b{display:block;color:var(--gold);font-size:14px}.partner em{display:block;font-style:normal;color:var(--muted);font-size:12px;margin-top:2px}
.note{font-size:12px;color:var(--dim);margin:0}
footer{margin-top:80px;border-top:1px solid var(--line);padding-top:24px;color:var(--muted);font-size:13px;display:flex;gap:18px;flex-wrap:wrap;align-items:center}
footer a{text-decoration:none}footer a:hover{color:var(--gold)}footer .rev{margin-left:auto;font:12px ui-monospace,monospace;color:var(--dim)}
@media(max-width:900px){.hero{grid-template-columns:1fr;padding-top:48px}.pipe,.tenets{grid-template-columns:repeat(2,minmax(0,1fr))}.rooms{grid-template-columns:1fr}}
@media(max-width:640px){.pads,.pad.wide{grid-template-columns:1fr}.pipe,.tenets{grid-template-columns:1fr}nav{gap:14px;flex-wrap:wrap}nav strong{width:100%;margin-bottom:6px}.wrap{padding-inline:18px}.strip{margin-inline:-18px;padding-inline:18px}}
.phones{display:grid;grid-template-columns:auto minmax(0,1fr);gap:56px;align-items:center}
.phones .copy{display:flex;flex-direction:column;gap:26px;min-width:0}.phones .lede{margin:0}.phones h2{margin-bottom:0}
.phones .phone{margin-left:12px}.phones .side{align-self:center;margin:6px 0}
.points{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 24px;font-size:14px;color:var(--muted)}
.points b{display:block;color:var(--ink);font-size:15px;margin-bottom:2px}
.onphone{display:inline-flex;align-items:center;gap:10px;margin-top:20px;color:var(--muted);font-size:14px;text-decoration:none}
.onphone svg{flex:0 0 auto;color:var(--gold)}.onphone b{color:var(--ink)}.onphone:hover b{color:var(--gold)}
.panels{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;margin:4px 0 0;padding:0;list-style:none}
.panels li{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;font-size:13px;color:var(--muted)}.panels b{display:block;color:var(--ink);font-size:14px}
.phone.panel{--s:.62}.phone{--s:.82}.phone.side{--s:.8}
@media(max-width:1120px){.phone.side{--s:.66}.phone.panel{--s:.52}}
@media(max-width:960px){.phones{display:flex;flex-direction:column;align-items:stretch;gap:30px}.phones .copy{display:contents}.phones .intro{order:-2}.phones .lede{order:-1}.phones .phone{align-self:center;margin:14px 0}.phone.side{--s:.8}.panels{grid-template-columns:repeat(2,minmax(0,1fr))}.phone.panel{--s:.8}}
@media(max-width:760px){.phone.side{--s:.6}.phone.panel{--s:.6}}
@media(max-width:560px){.phone{--s:.78}.phone.side{--s:.41}.phone.panel{--s:.36}.points{grid-template-columns:1fr}.panels{gap:20px 10px}}
</style>`;

/**
 * A fight-box panel with the roles the standard mapping gives each button,
 * plus the trackball and spinner a cabinet-style stick carries, which reach
 * the browser as a mouse.
 */
function fightBoxSvg(top: string[], bottom: string[], small: [string, string]): string {
  const font = 'ui-sans-serif,system-ui';
  const button = (cx: number, cy: number, r: number, label: string, sub = '', dim = false): string =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${dim ? '#141a3c' : '#1b2148'}" stroke="${dim ? '#2b3467' : '#f2c200'}" stroke-width="2"/>` +
    (label ? `<text x="${cx}" y="${cy + (sub ? 2 : 5)}" text-anchor="middle" font-size="13" font-weight="800" fill="#eef0ff" font-family="${font}">${escapeHtml(label)}</text>` : '') +
    (sub ? `<text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="9" fill="#929bd0" font-family="ui-monospace,monospace">${escapeHtml(sub)}</text>` : '');
  const caption = (x: number, y: number, text: string, sub = ''): string =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="10" font-weight="800" letter-spacing=".08em" fill="#eef0ff" font-family="${font}">${escapeHtml(text)}</text>` +
    (sub ? `<text x="${x}" y="${y + 12}" text-anchor="middle" font-size="9" fill="#929bd0" font-family="ui-monospace,monospace">${escapeHtml(sub)}</text>` : '');
  const parts: string[] = [];
  parts.push('<rect x="1" y="1" width="578" height="238" rx="18" fill="#0d1129" stroke="#2b3467" stroke-width="2"/>');
  // the two small buttons on the top edge: the first is start, the second the coin slot
  parts.push(button(40, 30, 10, ''), button(76, 30, 10, ''));
  parts.push(caption(40, 56, small[0]), caption(76, 56, small[1]));
  // the trackball, left of the stick: a mouse to the browser
  parts.push('<circle cx="62" cy="150" r="38" fill="#141a3c" stroke="#3ccf6a" stroke-width="2"/>');
  parts.push('<circle cx="62" cy="150" r="30" fill="url(#ball)"/>');
  parts.push('<ellipse cx="50" cy="136" rx="10" ry="6" fill="rgba(255,255,255,.35)"/>');
  parts.push(caption(62, 212, 'TRACKBALL', 'mouse'));
  // directions: three in a row plus the thumb
  parts.push(button(152, 132, 21, '←', 'left'));
  parts.push(button(202, 116, 21, '↓', 'down'));
  parts.push(button(252, 132, 21, '→', 'right'));
  parts.push(button(226, 194, 23, '↑', 'up'));
  // the two action rows, arched like a real panel; a column past the mapped six stays dim
  const rowX = [318, 370, 422, 474];
  const arch = [0, 16, 22, 12];
  [top, bottom].forEach((row, r) => {
    rowX.forEach((x, i) => {
      const [label, sub] = row[i]?.split('|') ?? ['', ''];
      parts.push(button(x, (r ? 168 : 110) - arch[i]!, 23, label ?? '', sub ?? '', !label));
    });
  });
  // the spinner, top right: a knob with a pointer, also a mouse axis
  parts.push('<circle cx="540" cy="112" r="22" fill="#141a3c" stroke="#3ccf6a" stroke-width="2"/>');
  parts.push('<circle cx="540" cy="112" r="14" fill="#1b2148" stroke="#3ccf6a" stroke-width="1.5"/>');
  parts.push('<line x1="540" y1="112" x2="550" y2="101" stroke="#eef0ff" stroke-width="2.5" stroke-linecap="round"/>');
  parts.push(caption(540, 150, 'SPINNER', 'mouse'));
  const defs = '<defs><radialGradient id="ball" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#4f5c9e"/><stop offset="1" stop-color="#0b0e22"/></radialGradient></defs>';
  return `<svg class="art" viewBox="0 0 580 240" role="img" aria-label="Fight box layout with trackball and spinner">${defs}${parts.join('')}</svg>`;
}

/**
 * A DualShock 4 with the role each control plays, keyed by the names Sony
 * prints on it. `role` answers from the same table the poll drives, so a
 * button the mapping leaves free is drawn dim rather than guessed at.
 */
function dualShockSvg(role: (name: string) => string): string {
  const font = 'ui-sans-serif,system-ui';
  const text = (x: number, y: number, value: string, anchor = 'middle', size = 10, fill = '#eef0ff'): string =>
    value ? `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="800" letter-spacing=".08em" fill="${fill}" font-family="${font}">${escapeHtml(value)}</text>` : '';
  const edge = (name: string): string => (role(name) ? '#f2c200' : '#2b3467');
  const parts: string[] = [];
  // the shoulders sit behind the shell: triggers at the back, bumpers in front
  const shoulder = (x: number, y: number, h: number, name: string, baseline: number): string => {
    const label = role(name) ? `${name} · ${role(name)}` : name;
    return `<rect x="${x}" y="${y}" width="96" height="${h}" rx="7" fill="#141a3c" stroke="${edge(name)}" stroke-width="2"/>` +
      text(x + 48, baseline, label, 'middle', 9, role(name) ? '#eef0ff' : '#5d6699');
  };
  parts.push(shoulder(100, 2, 40, 'L2', 19), shoulder(384, 2, 40, 'R2', 19));
  parts.push(shoulder(104, 28, 30, 'L1', 46), shoulder(380, 28, 30, 'R1', 46));
  parts.push('<path d="M140,52 H440 C480,52 506,66 516,100 L548,214 C560,258 532,288 500,282 C478,278 460,262 446,244 ' +
    'C436,236 426,234 414,234 H166 C154,234 144,236 134,244 C120,262 102,278 80,282 C48,288 20,258 32,214 L64,100 ' +
    'C74,66 100,52 140,52 Z" fill="#0d1129" stroke="#2b3467" stroke-width="2"/>');
  // the touchpad and the PS button take no part in a cabinet
  parts.push('<rect x="214" y="64" width="152" height="80" rx="12" fill="#141a3c" stroke="#2b3467" stroke-width="2"/>');
  parts.push('<circle cx="290" cy="196" r="9" fill="#141a3c" stroke="#2b3467" stroke-width="2"/>');
  // Share and Options either side of the touchpad
  for (const [x, name] of [[186, 'Share'], [382, 'Options']] as const) {
    parts.push(`<rect x="${x}" y="70" width="12" height="26" rx="6" fill="#1b2148" stroke="${edge(name)}" stroke-width="2"/>`);
    parts.push(text(x + 6, 112, role(name) || name.toUpperCase(), 'middle', 9));
  }
  // the d-pad: four arms around a hub
  const arms: [number, number, string][] = [[0, -1, '↑'], [0, 1, '↓'], [-1, 0, '←'], [1, 0, '→']];
  for (const [dx, dy, arrow] of arms) {
    const cx = 130 + dx * 22, cy = 128 + dy * 22;
    parts.push(`<rect x="${cx - 11}" y="${cy - 11}" width="22" height="22" rx="4" fill="#1b2148" stroke="${edge('D-pad')}" stroke-width="2"/>`);
    parts.push(text(cx, cy + 4, arrow, 'middle', 11));
  }
  parts.push(text(130, 176, role('D-pad')));
  // the face buttons, each with its own mark in its own colour
  const face: [string, number, number, string, string][] = [
    ['△', 0, -1, '#3ccf6a', 'above'], ['○', 1, 0, '#ff6b81', 'right'],
    ['✕', 0, 1, '#7ab0ff', 'below'], ['□', -1, 0, '#ff8ad8', 'left'],
  ];
  for (const [name, dx, dy, colour, side] of face) {
    const cx = 450 + dx * 34, cy = 128 + dy * 34;
    parts.push(`<circle cx="${cx}" cy="${cy}" r="17" fill="#1b2148" stroke="${edge(name)}" stroke-width="2"/>`);
    const mark = {
      '△': `<polygon points="${cx},${cy - 8} ${cx + 8},${cy + 6} ${cx - 8},${cy + 6}" fill="none" stroke="${colour}" stroke-width="2"/>`,
      '○': `<circle cx="${cx}" cy="${cy}" r="7" fill="none" stroke="${colour}" stroke-width="2"/>`,
      '✕': `<path d="M${cx - 6},${cy - 6} L${cx + 6},${cy + 6} M${cx + 6},${cy - 6} L${cx - 6},${cy + 6}" stroke="${colour}" stroke-width="2.2" stroke-linecap="round"/>`,
      '□': `<rect x="${cx - 6}" y="${cy - 6}" width="12" height="12" fill="none" stroke="${colour}" stroke-width="2"/>`,
    }[name];
    parts.push(mark!);
    const label = role(name);
    if (side === 'above') parts.push(text(cx, cy - 24, label));
    if (side === 'below') parts.push(text(cx, cy + 32, label));
    if (side === 'right') parts.push(text(cx + 24, cy + 4, label, 'start'));
    if (side === 'left') parts.push(text(cx - 24, cy + 4, label, 'end'));
  }
  // the two sticks
  for (const [x, name] of [[210, 'left stick'], [370, 'right stick']] as const) {
    parts.push(`<circle cx="${x}" cy="196" r="28" fill="#141a3c" stroke="${edge(name)}" stroke-width="2"/>`);
    parts.push(`<circle cx="${x}" cy="196" r="18" fill="url(#stick)"/>`);
    parts.push(text(x, 252, role(name)));
  }
  const defs = '<defs><radialGradient id="stick" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#4f5c9e"/><stop offset="1" stop-color="#0b0e22"/></radialGradient></defs>';
  return `<svg class="art" viewBox="0 0 580 296" role="img" aria-label="DualShock 4 layout">${defs}${parts.join('')}</svg>`;
}

/** What a key does: its role on every cabinet, and its role on a six-button fighter. */
interface KeyRole { arcade?: string; fighter?: string }

/**
 * The keyboard, drawn, with every bound key lit and captioned. The rows are
 * a compact ANSI layout; which keys light up comes from the generator's
 * tables, never from this drawing.
 */
function keyboardSvg(roles: Map<string, KeyRole>): string {
  const font = 'ui-sans-serif,system-ui';
  const mono = 'ui-monospace,monospace';
  const size = 34, gap = 4, step = size + gap;
  type Key = { code: string; label: string; x: number; y: number; w?: number };
  const keys: Key[] = [];
  const row = (y: number, offset: number, codes: [string, string][]): void => {
    codes.forEach(([code, label], i) => keys.push({ code, label, x: offset + i * step, y }));
  };
  const letters = (text: string): [string, string][] => [...text].map(ch => [`Key${ch}`, ch]);
  row(0, 0, [...'1234567890'].map(ch => [`Digit${ch}`, ch] as [string, string]));
  row(step, 18, letters('QWERTYUIOP'));
  row(step * 2, 28, letters('ASDFGHJKL'));
  row(step * 3, 46, letters('ZXCVBNM'));
  keys.push({ code: 'Space', label: 'Space', x: 46 + step * 1.5, y: step * 4, w: step * 4 - gap });
  const ax = 10 * step + 30;
  keys.push({ code: 'ArrowUp', label: '↑', x: ax + step, y: step * 3 });
  keys.push({ code: 'ArrowLeft', label: '←', x: ax, y: step * 4 });
  keys.push({ code: 'ArrowDown', label: '↓', x: ax + step, y: step * 4 });
  keys.push({ code: 'ArrowRight', label: '→', x: ax + step * 2, y: step * 4 });
  const width = ax + step * 3;
  const height = step * 5;
  const parts = keys.map(key => {
    const role = roles.get(key.code);
    const w = key.w ?? size;
    const lit = role?.arcade ? '#f2c200' : role?.fighter ? '#3ccf6a' : '#3b4680';
    const fill = role ? '#1f2757' : '#141a3c';
    const captions: string[] = [];
    if (role?.arcade) captions.push(`<text x="${key.x + w / 2}" y="${key.y + 22}" text-anchor="middle" font-size="7" font-weight="800" fill="#f2c200" font-family="${mono}">${escapeHtml(role.arcade)}</text>`);
    if (role?.fighter) captions.push(`<text x="${key.x + w / 2}" y="${key.y + 30}" text-anchor="middle" font-size="7" font-weight="800" fill="#3ccf6a" font-family="${mono}">${escapeHtml(role.fighter)}</text>`);
    return `<rect x="${key.x}" y="${key.y}" width="${w}" height="${size}" rx="5" fill="${fill}" stroke="${lit}" stroke-width="${role ? 2 : 1}"/>` +
      `<text x="${key.x + 5}" y="${key.y + 12}" font-size="${key.label.length > 1 ? 8 : 10}" font-weight="700" fill="${role ? '#eef0ff' : '#5f689c'}" font-family="${font}">${escapeHtml(key.label)}</text>` +
      captions.join('');
  });
  return `<svg class="art" viewBox="-2 -2 ${width + 4} ${height + 4}" role="img" aria-label="Keyboard">${parts.join('')}</svg>`;
}

/** Where a console's or computer's photograph lives in the artwork tree. */
const PHOTO_TREE = { console: 'consoles', computer: 'computers' } as const;

/** A home computer's slab keyboard, drawn for a build whose tree has no photograph of one. */
function computerSvg(): string {
  const keys: string[] = [];
  const rows = [12, 12, 11, 10];
  rows.forEach((count, r) => {
    const y = 48 + r * 17;
    const x0 = 22 + r * 6;
    for (let i = 0; i < count; i++) keys.push(`<rect x="${x0 + i * 17}" y="${y}" width="14" height="13" rx="2" fill="#2a2f57" stroke="#3b4680"/>`);
  });
  keys.push('<rect x="58" y="116" width="120" height="13" rx="2" fill="#2a2f57" stroke="#3b4680"/>');
  return '<svg class="art" viewBox="0 0 240 150" role="img" aria-label="Home computer">' +
    '<rect x="6" y="30" width="228" height="112" rx="10" fill="#c9bfa5"/>' +
    '<rect x="6" y="30" width="228" height="12" rx="6" fill="#ddd3b8"/>' +
    '<rect x="14" y="44" width="212" height="94" rx="6" fill="#1b1e3a"/>' +
    keys.join('') + '</svg>';
}

const ROOM: Record<HomeKind, { title: string; href: string; blurb: string; go: string }> = {
  arcade: {
    title: 'Arcade', href: 'app/arcade/',
    blurb: 'The coin-op boards, with their flyers, bezels and marquees. Drop a ROM set once and the cabinet stays lit.',
    go: 'Walk the arcade',
  },
  console: {
    title: 'Consoles', href: 'app/consoles/',
    blurb: 'Living-room hardware with a cartridge shelf per machine. Pick a cart and boot it, no dump wrangling.',
    go: 'Open the console room',
  },
  computer: {
    title: 'Computers', href: 'app/computers/',
    blurb: 'Home computers with a software shelf per list: tapes, disks and carts, and a keyboard you type on directly.',
    go: 'Open the software room',
  },
};

function roomCard(kind: HomeKind, machines: HomeMachine[]): string {
  const room = ROOM[kind];
  const years = machines.map(machine => machine.year).filter(year => /^\d{4}$/.test(year));
  const span = years.length ? `${years[0]}–${years[years.length - 1]}` : '';
  let art = '';
  if (kind === 'arcade') {
    const cabinets = spread(machines.filter(machine => machine.cabinet), 4);
    art = cabinets.length ? `<div class="shelf">${cabinets.map(machine =>
      `<img src="artwork/media/cabinets/${encodeURIComponent(machine.game)}.webp" alt="${escapeHtml(machine.title)} cabinet" loading="lazy" width="300" height="400">`).join('')}</div>` : '';
  } else {
    // One photograph per machine name: NTSC and PAL of one computer are the
    // same box, and two of it side by side reads as a typo.
    const named = new Map<string, HomeMachine>();
    for (const machine of machines) if (machine.photo && !named.has(machine.title)) named.set(machine.title, machine);
    const photos = spread([...named.values()], 4);
    art = photos.length ? `<div class="shelf photos">${photos.map(machine =>
      `<img src="artwork/media/${PHOTO_TREE[kind]}/${encodeURIComponent(machine.game)}.webp" alt="${escapeHtml(machine.title)}" loading="lazy" width="400" height="300">`).join('')}</div>`
      : kind === 'computer' ? computerSvg() : '';
  }
  // Names, deduplicated: NTSC and PAL of one machine are one name here.
  const names = [...new Set(machines.map(machine => machine.title))];
  const shown = spread(names, 6);
  const list = `<ul class="names">${shown.map(name => `<li>${escapeHtml(name)}</li>`).join('')}` +
    `${names.length > shown.length ? `<li>+${names.length - shown.length} more</li>` : ''}</ul>`;
  return `<a class="room" href="${room.href}"><span class="count">${escapeHtml(plural(machines.length, KIND_LABEL[kind]))}${span ? ` · ${escapeHtml(span)}` : ''}</span>` +
    `<h3>${escapeHtml(room.title)}</h3>${art}<p>${escapeHtml(room.blurb)}</p>${list}<span class="go">${escapeHtml(room.go)} →</span></a>`;
}

export function homePageHtml(data: HomeData): string {
  const { machines } = data;
  const counts: Record<HomeKind, number> = { arcade: 0, console: 0, computer: 0 };
  for (const machine of machines) counts[machine.kind]++;
  const years = machines.map(machine => machine.year).filter(year => /^\d{4}$/.test(year)).sort();
  const span = years.length ? `${years[0]}–${years[years.length - 1]}` : '';
  // How long ago the oldest machine shipped, as of this build: the one
  // number on the page that grows on its own.
  const vintage = years.length ? (data.now ?? new Date()).getFullYear() - Number(years[0]) : 0;
  const kinds = (Object.keys(counts) as HomeKind[]).filter(kind => counts[kind] > 0);
  const summary = kinds.map(kind => plural(counts[kind], KIND_LABEL[kind])).join(' · ');

  const strip = featuredCovers(machines).map(machine =>
    `<a href="app/${machineRoute(gameCategory(machine.kind), encodeURIComponent(machine.game))}/" title="${escapeHtml(machine.title)}">` +
    `<img src="artwork/covers/${encodeURIComponent(machine.game)}.webp" alt="${escapeHtml(machine.title)} flyer" loading="lazy" width="300" height="400">` +
    `<small>${escapeHtml(machine.title)}</small>${escapeHtml([machine.manufacturer, machine.year].filter(Boolean).join(' · '))}</a>`).join('');

  // Every cabinet's keys, from the shared table, and the six-button fighter
  // rows from theirs, laid onto one drawn keyboard.
  const roles = new Map<string, KeyRole>();
  const role = (code: string, patch: KeyRole): void => { roles.set(code, { ...roles.get(code), ...patch }); };
  const arcadeRoles: [string, string][] = [
    ['IPT_JOYSTICK_LEFT', 'MOVE'], ['IPT_JOYSTICK_RIGHT', 'MOVE'], ['IPT_JOYSTICK_UP', 'MOVE'], ['IPT_JOYSTICK_DOWN', 'MOVE'],
    ['IPT_BUTTON1', 'FIRE'], ['IPT_BUTTON2', 'FIRE 2'], ['IPT_BUTTON3', 'FIRE 3'],
    ['IPT_START1', 'START'], ['IPT_COIN1', 'COIN'],
  ];
  for (const [type, caption] of arcadeRoles) for (const code of data.keyFor(type) ?? []) role(code, { arcade: caption });
  const fighterRoles: [string, string][] = [
    ['IPT_BUTTON1', 'LP'], ['IPT_BUTTON2', 'MP'], ['IPT_BUTTON3', 'HP'],
    ['IPT_BUTTON4', 'LK'], ['IPT_BUTTON5', 'MK'], ['IPT_BUTTON6', 'HK'],
  ];
  const fighter = Boolean(data.fighterKeyFor);
  if (data.fighterKeyFor) {
    // one key per button: the first of each; Space's alias stays as the shared fire
    for (const [type, caption] of fighterRoles) {
      const code = data.fighterKeyFor(type)?.[0];
      if (code) role(code, { fighter: caption });
    }
  }
  const keyboard = keyboardSvg(roles);

  const pad = (type: string): string => standardPadButton(type) ?? '';
  // The fighting-game shorthand: light, medium and heavy punch on the top
  // row, the kicks below, each over the pad button that drives it.
  const art = fightBoxSvg(
    [`LP|${pad('IPT_BUTTON1')}`, `MP|${pad('IPT_BUTTON2')}`, `HP|${pad('IPT_BUTTON3')}`],
    [`LK|${pad('IPT_BUTTON4')}`, `MK|${pad('IPT_BUTTON5')}`, `HK|${pad('IPT_BUTTON6')}`],
    ['START', 'COIN'],
  );
  // The same roles on a PlayStation pad, named the way Sony prints the caps.
  const sony = new Map<string, string>();
  const padRoles: [string, string][] = [
    ['IPT_JOYSTICK_UP', 'MOVE'], ['IPT_JOYSTICKRIGHT_UP', '2ND STICK'],
    ['IPT_BUTTON1', 'LP'], ['IPT_BUTTON2', 'MP'], ['IPT_BUTTON3', 'HP'],
    ['IPT_BUTTON4', 'LK'], ['IPT_BUTTON5', 'MK'], ['IPT_BUTTON6', 'HK'],
    ['IPT_START1', 'START'], ['IPT_COIN1', 'COIN'],
  ];
  for (const [type, caption] of padRoles) {
    const name = standardPadButton(type, 'playstation');
    if (name && !sony.has(name)) sony.set(name, caption);
  }
  // a pad's lever is both its d-pad and its left stick
  if (sony.has('D-pad')) sony.set('left stick', sony.get('D-pad')!);
  const ds4 = dualShockSvg(name => sony.get(name) ?? '');
  const fire = [standardPadButton('IPT_BUTTON1', 'playstation'), standardPadButton('IPT_BUTTON4', 'playstation')].join(' and ');

  // What the machines on this build actually remember. A section with
  // nothing behind it is left out, the way a room with nothing in it is.
  const scoreCount = machines.filter(machine => machine.scores).length;
  const batteryCount = machines.filter(machine => machine.battery).length;
  const kept = [
    scoreCount ? `<b>${scoreCount}</b> ${scoreCount === 1 ? 'machine keeps its high-score table' : 'machines keep their high-score tables'}` : '',
    batteryCount ? `<b>${batteryCount}</b> ${batteryCount === 1 ? 'machine keeps' : 'machines keep'} the battery-backed RAM their settings and bookkeeping live in` : '',
  ].filter(Boolean).join(', and ');
  const memory = kept ? `
<section id="memory">
  <div class="eyebrow">Between visits</div>
  <h2>The machine is never turned off.</h2>
  <p class="lede">Drop your ROM set once and it stays in your own browser, so the next visit skips the drop screen and boots straight into the game. The machine keeps what it wrote down while you played, too: ${kept}.</p>
  <p class="note">Which bytes those are comes from MAME itself — the operator memory each board declares, and the score tables MAME's own hiscore data names — so a machine remembers the same things the real one did. Your dump, your scores and your settings stay in your browser and never reach a server; <b>Forget ROM</b> and <b>Clear memory</b> on the game page throw either away.</p>
</section>
` : '';

  // The touch controls, drawn from the panels these machines really get.
  const phones = phonePictures(machines);
  const shapes = panelShapes(machines);
  const touchable = Boolean(phones.upright || phones.side);
  const phoneSection = touchable ? `
<section id="phone">
  <div class="phones">
    ${phones.upright ? phoneHtml(phones.upright, false, { lean: 'right', down: 0 }) : ''}
    <div class="copy">
      <div class="intro">
        <div class="eyebrow">On your phone</div>
        <h2>Play it on your phone.</h2>
      </div>
      <p class="lede">Open a game on a phone or tablet and its control panel comes up on the glass: under the picture when you hold it upright, either side when you turn it.</p>
      ${phones.side ? phoneHtml(phones.side, true, { lean: 'right', down: 0 }) : ''}
      <ul class="points">
        <li><b>The machine's own controls</b>A stick that moves the ways the real one did, and as many buttons as it had.</li>
        <li><b>A cross where there was one</b>Consoles that came with a control pad get a cross instead of a stick.</li>
        <li><b>Turn it, even when it's locked</b>A Turn button lays the game on its side if your phone's rotation is locked.</li>
        <li><b>Everything else in the menu</b>Save, load and the cabinet's other switches slide up from one button. You bring your own ROMs, as on a computer.</li>
      </ul>
      <div class="cta"><a class="btn gold" href="app/arcade/">Open the arcade</a></div>
    </div>
  </div>
</section>
` : '';
  const touchCard = shapes.length ? `
    <div class="pad full">
      <h3><small>Phones and tablets</small>Touch</h3>
      <p>Nothing to set up: each machine's panel is worked out from the controls it really had, so a trackball game gets a ball to roll and a fighter gets its six named buttons. Connect a gamepad and the panel steps aside.</p>
      <ul class="panels">${shapes.map(({ machine, says }) =>
        `<li>${panelHtml(machine.title, machine.touch!.panel, { lean: 'right', down: 0 })}<span><b>${escapeHtml(machine.title)}</b>${escapeHtml(says)}</span></li>`).join('')}</ul>
    </div>` : '';

  const revision = data.mameRevision ? data.mameRevision.slice(0, 10) : '';
  const nav = '<strong>MAME HISTORY</strong><a href="app/">Play</a><a href="#rooms">Rooms</a><a href="app/browse/">Archive</a>' +
    (touchable ? '<a href="#phone">Phone</a>' : '') + '<a href="#controllers">Controllers</a>' + (memory ? '<a href="#memory">Memory</a>' : '') +
    '<a href="#saves">Save states</a><a href="#twoplayer">Two player</a><a href="#mamekit">How it works</a>' +
    '<a href="https://github.com/benbruscella/mamekit" rel="noopener" target="_blank">GitHub</a>';

  const body = `
<div class="hero">
  <div>
    <div class="eyebrow">${escapeHtml(summary)}${span ? ` · ${escapeHtml(span)}` : ''}</div>
    <h1>Retro gaming, <em>transpiled.</em></h1>
    <p class="dek">MAME History runs the classics in your browser, compiled straight from MAME's own source. No plugins, no native build, nothing to install. Bring a ROM once, insert a coin.</p>
    <div class="cta"><a class="btn gold" href="app/">Insert coin</a><a class="btn" href="app/browse/">Browse the archive</a></div>
    ${touchable ? `<a class="onphone" href="#phone"><svg width="16" height="26" viewBox="0 0 16 26" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="1" y="1" width="14" height="24" rx="3.5"/><circle cx="5.5" cy="18" r="1.6"/><path d="M9.5 18h2" stroke-linecap="round"/></svg><span>Now on your phone, with the controls on the screen. <b>See how →</b></span></a>` : ''}
  </div>
  <div class="stats">
    ${kinds.map(kind => `<div class="stat"><b>${counts[kind]}</b><span>${escapeHtml(KIND_LABEL[kind][counts[kind] === 1 ? 0 : 1])}</span></div>`).join('')}
    <div class="stat"><b>${escapeHtml(span || '—')}</b><span>years covered</span></div>
    <div class="stat"><b>0</b><span>ROMs bundled. Yours stay on your machine.</span></div>
    ${vintage ? `<div class="stat"><b>${vintage}</b><span>years of nostalgia. Free with every coin.</span></div>` : ''}
  </div>
</div>
${strip ? `<div class="strip">${strip}</div>` : ''}

<section id="rooms">
  <div class="eyebrow">${kinds.length === 1 ? 'One room' : `${['', '', 'Two', 'Three'][kinds.length] ?? kinds.length} rooms`}</div>
  <h2>${escapeHtml(kinds.map(kind => ROOM[kind].title).join(', ').replace(/, ([^,]*)$/, ' and $1'))}.</h2>
  <p class="lede">The same compiler, three kinds of machine. Each room is a shelf you walk up to: arcade boards take a ROM set, consoles and computers take the software their real hardware took.</p>
  <div class="rooms">${kinds.map(kind => roomCard(kind, machines.filter(machine => machine.kind === kind))).join('')}</div>
</section>

${phoneSection}
<section id="controllers">
  <div class="eyebrow">Controllers</div>
  <h2>${touchable ? 'Keyboard, thumbs, or the real thing.' : 'Keyboard, or the real thing.'}</h2>
  <p class="lede">Every machine takes the keyboard out of the box${touchable ? ', and a phone or tablet gets its controls on the screen' : ''}. Plug in a USB pad or fight stick, or pair a Bluetooth pad, and it takes that too, with the controls legend on the game naming whichever you are holding.</p>
  <div class="pads">
    <div class="pad">
      <h3><small>Always on</small>Keyboard</h3>
      <p>The same keys on every cabinet; the game's own legend shows any title that differs.</p>
      ${keyboard}
      <p class="legend"><span class="gold">■</span> every cabinet${fighter ? ' &nbsp; <span class="green">■</span> six-button fighters: punches on the home row, kicks below' : ''}</p>
      <p class="note">Control is never bound: macOS takes Ctrl+Arrow for itself.</p>
    </div>
    <div class="pad">
      <h3><small>Plug and play</small>Gamepad, fight stick, spinner &amp; trackball</h3>
      <div class="partner"><span class="mark">🕹</span><span><b>Works with the FightBox R10-Pro</b><em>Unofficial. We build and test on one; FightBox is not affiliated with MAME History.</em></span></div>
      <p>Any pad the browser recognises as a Standard Gamepad works: the top row is the punches (light, medium, heavy), the bottom row the kicks, the first small button starts and the second inserts a coin. A second pad is player two. The spinner and trackball reach the browser as a mouse, and every dial and trackball machine takes them at MAME's own sensitivity, smoothed across the frame the way MAME does it.</p>
      ${art}
      <p class="note">Press any button after the game opens: browsers keep a pad hidden until it is touched. Games with fewer buttons fold the bottom row onto the top. On a spinner or trackball game, click the screen to capture the pointer so the cursor stays put; Esc lets go.</p>
    </div>
    <div class="pad wide">
      <div class="copy">
        <h3><small>Wireless</small>PlayStation, Xbox &amp; Bluetooth pads</h3>
        <p>A DualShock 4 or DualSense paired over Bluetooth is a Standard Gamepad to Chrome, Safari and Firefox, and so is an Xbox pad. It drives the same panel as the fight stick, and the legend on the game names each control the way your pad prints it: ${escapeHtml(standardPadButton('IPT_BUTTON1', 'playstation') ?? '')} and ${escapeHtml(standardPadButton('IPT_BUTTON2', 'playstation') ?? '')} on a PlayStation pad, X and Y on an Xbox one. Either stick or the d-pad steers.</p>
        <p class="note">To pair a DualShock 4, hold <b>Share</b> and <b>PS</b> together until the light bar flashes in pairs, then choose <b>DUALSHOCK 4 Wireless Controller</b> in your computer's Bluetooth settings. A USB cable works too. On a game with one or two buttons, ${escapeHtml(fire)} both fire.</p>
      </div>
      ${ds4}
    </div>${touchCard}
  </div>
</section>

${memory}
<section id="saves">
  <div class="eyebrow">Save states</div>
  <h2>Stop anywhere. Pick it up later.</h2>
  <p class="lede">Every machine can be captured mid-game and put back exactly as it was: every register, every byte of RAM, every timer. <b>Shift+F7</b> saves and <b>F7</b> loads the newest; the deck under the screen keeps a shelf of them with a picture of each moment.</p>
  <p class="note">Saves live in your own browser and never leave it. A save loads only into the machine that made it: the same game, the same ROM set, the same build.</p>
</section>

<section id="twoplayer">
  <div class="eyebrow">Two player</div>
  <h2>Take the other joystick, wherever you are.</h2>
  <p class="lede">Press <b>2 player</b> beside the title and you get a link to send somebody. They open it, bring their own copy of the same ROM set, and take player two: two browsers, a machine each, running the same game frame for frame.</p>
  <p>You both use the controls you already know: your own arrows and fire buttons drive your own player, so nobody has to learn a second set. Coin and start are the cabinet's, as they are on the real thing.</p>
  <p class="note">Your machines talk to each other directly, not through us — there is no server in the middle and nothing to sign up for. All that crosses is which control moved and when; no ROM and no game data ever leaves either browser. Both machines restart together when the game begins, so high scores are set aside for the duration.</p>
</section>

<section id="mamekit">
  <div class="eyebrow">How it works</div>
  <h2>Built by MAMEKIT, a compiler for MAME source.</h2>
  <p class="lede">MAMEKIT treats MAME's source as an archival technical record. It reads a driver, keeps every fact tied to the line it came from, and generates a self-contained web app. No hand-written chip ports, no Emscripten build of MAME.</p>
  <div class="pipe">
    <div class="step"><strong>MAME source</strong><span>C++ drivers plus the macro and opcode DSLs, read as they are.</span></div>
    <div class="step"><strong>Source-preserving AST</strong><span>MAME-specific parsing that never loses where a fact came from.</span></div>
    <div class="step"><strong>Knowledge graph</strong><span>Machines, chips, ports, screens and sound, each with provenance.</span></div>
    <div class="step"><strong>Typed IR</strong><span>Machine, handler, CPU, device, video and audio lowered to typed intermediate forms.</span></div>
    <div class="step"><strong>Generated web app</strong><span>JSON for data, JavaScript for behaviour, hosted by a generic browser runtime.</span></div>
  </div>
  <ul class="tenets">
    <li><b>MAME-specific</b>Not a general C++ transpiler.</li>
    <li><b>Source-derived</b>Not a shelf of handwritten TypeScript chips.</li>
    <li><b>Deterministic</b>A compiler, not a language model. No emulation behaviour comes from model weights.</li>
    <li><b>Verified</b>Each machine graded frame by frame against MAME itself.</li>
    <li><b>Inspectable</b>Every machine ships its dossier and its graph.</li>
    <li><b>Selective</b>Verified machines, not a universal claim.</li>
    <li><b>ROM-free</b>You supply legally obtained dumps.</li>
  </ul>
  <p class="lede">What this is not: it is not MAME, it is not bug-for-bug compatible with
  MAME, and it is not a substitute for it. Generated machines are a derivative work of
  the MAME source they were compiled from, and each one carries that driver's own
  licence and copyright holders. Credit shown for a driver comes from MAME's own
  headers and MAMEDEV's published release notes, never from commit history. For
  anything beyond the machines here, use MAME.</p>
</section>

<footer>
  <span>MAME History is open source.</span>
  <a href="https://github.com/benbruscella/mamekit" rel="noopener" target="_blank">github.com/benbruscella/mamekit</a>
  <a href="app/browse/">Archive</a>
  ${revision ? `<span class="rev">compiled from MAME ${escapeHtml(revision)}</span>` : ''}
</footer>`;

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<title>MAME History — retro gaming, transpiled</title>` +
    `<meta name="description" content="${escapeHtml(`Classic arcade machines, consoles and computers running in the browser, compiled from MAME source by MAMEKIT. ${summary}.`)}">` +
    `<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><text y='13' font-size='13'>👾</text></svg>">` +
    `${STYLE}</head><body><div class="wrap"><nav>${nav}</nav>${body}</div></body></html>\n`;
}

/** Write dist/index.html from the generated tree. */
export function emitHomePage(
  outRoot: string,
  options: { keyFor: HomeData['keyFor']; fighterKeyFor?: HomeData['fighterKeyFor']; mameRevision?: string; included?: Set<string> },
): { machines: number; covers: number } {
  const machines = readHomeMachines(outRoot, options.included);
  writeFileSync(join(outRoot, 'index.html'), homePageHtml({
    machines,
    mameRevision: options.mameRevision,
    keyFor: options.keyFor,
    fighterKeyFor: options.fighterKeyFor,
  }));
  return { machines: machines.length, covers: machines.filter(machine => machine.cover).length };
}
