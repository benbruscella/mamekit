import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FieldBinding } from '../runtime/input.ts';
import { planTouchPanel } from '../runtime/touch-panel.ts';
import {
  emitHomePage,
  featuredCovers,
  homePageHtml,
  homeTitle,
  keycap,
  panelShapes,
  phonePictures,
  readHomeMachines,
  type HomeMachine,
} from './home.ts';

// Titles read the way the shelf reads them: no alias list, no maker/year tail.
assert.equal(homeTitle({ fullname: 'Traverse USA / Zippy Race', kind: 'arcade' }), 'Traverse USA');
assert.equal(homeTitle({ fullname: 'Nintendo Entertainment System / Famicom (NTSC)', kind: 'console' }), 'Nintendo Entertainment System');
assert.equal(homeTitle({ fullname: 'Commodore 64 (PAL)', kind: 'computer' }), 'Commodore 64');
assert.equal(homeTitle({ title: 'Pac-Man (Midway, 1980)', game: 'pacman' }), 'Pac-Man');

assert.equal(keycap('ArrowLeft'), '←');
assert.equal(keycap('KeyX'), 'X');
assert.equal(keycap('Digit5'), '5');
assert.equal(keycap('Space'), 'Space');

const machine = (game: string, year: string, kind: HomeMachine['kind'] = 'arcade', cover = true): HomeMachine =>
  ({ game, title: game.toUpperCase(), year, manufacturer: 'Maker', kind, cover, cabinet: cover, photo: kind === 'console', scores: false, battery: false });

// The strip is a timeline: evenly spaced through the years, never the first N.
const many = Array.from({ length: 30 }, (_, i) => machine(`g${String(i).padStart(2, '0')}`, String(1978 + i)));
const featured = featuredCovers(many, 4);
assert.deepEqual(featured.map(m => m.game), ['g00', 'g09', 'g19', 'g29']);
assert.deepEqual(featuredCovers([machine('a', '1980'), machine('b', '1981', 'arcade', false)]).map(m => m.game), ['a'],
  'only machines with a flyer are featured');

const keyFor = (type: string): string[] | undefined => ({
  IPT_JOYSTICK_LEFT: ['ArrowLeft'], IPT_JOYSTICK_RIGHT: ['ArrowRight'],
  IPT_JOYSTICK_UP: ['ArrowUp'], IPT_JOYSTICK_DOWN: ['ArrowDown'],
  IPT_BUTTON1: ['Space', 'KeyX'], IPT_BUTTON2: ['KeyZ'], IPT_START1: ['Digit1'], IPT_COIN1: ['Digit5'],
} as Record<string, string[]>)[type];

const fighterKeyFor = (type: string): string[] | undefined => ({
  IPT_BUTTON1: ['KeyA', 'Space'], IPT_BUTTON2: ['KeyS'], IPT_BUTTON3: ['KeyD'],
  IPT_BUTTON4: ['KeyZ'], IPT_BUTTON5: ['KeyX'], IPT_BUTTON6: ['KeyC'],
} as Record<string, string[]>)[type];

const html = homePageHtml({
  machines: [
    { ...machine('pacman', '1980'), title: 'Pac-Man', scores: true },
    { ...machine('nes', '1985', 'console'), title: 'Nintendo <NES>' },
    machine('c64', '1982', 'computer', false),
  ],
  mameRevision: 'f34f02505e32c1993c6a782b6814232cbfc74e36',
  keyFor,
  fighterKeyFor,
  now: new Date('2026-09-08'),
});

// Counts, span and the kinds present come from the machines, not from prose.
assert.match(html, /1 arcade machine · 1 console · 1 computer · 1980–1985/);
assert.match(html, /compiled from MAME f34f02505e/);
assert.match(html, /<h1>Retro gaming, <em>transpiled\.<\/em><\/h1>/);
assert.match(html, /<b>46<\/b><span>years of nostalgia/, 'the oldest machine is from 1980; the build is 2026');
// Relative routes only: the page must work under a Pages base path.
assert.match(html, /href="app\/"/);
assert.match(html, /href="app\/browse\/"/);
assert.match(html, /href="app\/arcade\/pacman\/"/);
assert.match(html, /src="artwork\/covers\/pacman\.webp"/);
assert.doesNotMatch(html, /covers\/c64\.webp/, 'no flyer, no strip entry');
assert.doesNotMatch(html, /href="\//, 'no root-absolute URLs');
// Titles are escaped on the way in.
assert.match(html, /Nintendo &lt;NES&gt;/);
assert.doesNotMatch(html, /<NES>/);
// The keyboard legend is a drawn keyboard with the generator's keys lit:
// arrows move, Space and X fire, 5 coins; a key the table lacks stays dark.
assert.match(html, /aria-label="Keyboard"/);
const keyCaptions = [...html.matchAll(/font-size="7"[^>]*fill="(#f2c200|#3ccf6a)"[^>]*>([^<]*)<\/text>/g)]
  .map(m => `${m[1] === '#f2c200' ? 'arcade' : 'fighter'}:${m[2]}`);
assert.equal(keyCaptions.filter(c => c === 'arcade:MOVE').length, 4, 'four arrows move');
assert.equal(keyCaptions.filter(c => c === 'arcade:FIRE').length, 2, 'Space and X both fire');
assert.ok(keyCaptions.includes('arcade:COIN'));
assert.ok(keyCaptions.includes('arcade:START'));
assert.ok(!keyCaptions.includes('arcade:FIRE 3'), 'a role with no key is left out');
// The six-button fighter rows light the home row and the row below it.
assert.deepEqual(keyCaptions.filter(c => c.startsWith('fighter:')), ['fighter:LP', 'fighter:MP', 'fighter:HP', 'fighter:LK', 'fighter:MK', 'fighter:HK']);
assert.doesNotMatch(homePageHtml({ machines: [machine('pacman', '1980')], keyFor }), /six-button fighters/, 'no fighter table, no fighter legend');
// The fight box legend is the runtime's own standard mapping.
assert.match(html, />LP<\/text>/);
assert.match(html, />X<\/text>/, 'light punch sits on X');
assert.match(html, />RT<\/text>/, 'heavy kick sits on RT');
assert.match(html, />START<\/text>/);
assert.match(html, />COIN<\/text>/);
assert.match(html, /FightBox R10-Pro/);
// One room per kind present, each a link into its tab of the app.
assert.match(html, /Three rooms/);
assert.match(html, /<h2>Arcade, Consoles and Computers\.<\/h2>/);
assert.match(html, /class="room" href="app\/arcade\/"/);
assert.match(html, /class="room" href="app\/consoles\/"/);
assert.match(html, /class="room" href="app\/computers\/"/);
assert.match(html, /artwork\/media\/cabinets\/pacman\.webp/, 'the arcade room shows cabinets');
assert.match(html, /artwork\/media\/consoles\/nes\.webp/, 'the console room shows the hardware');
assert.match(html, /aria-label="Home computer"/, 'a computer without a photograph is drawn');
const photographed = homePageHtml({ machines: [
  { ...machine('c64', '1982', 'computer', false), title: 'Commodore 64', photo: true },
  { ...machine('c64p', '1982', 'computer', false), title: 'Commodore 64', photo: true },
], keyFor });
assert.match(photographed, /artwork\/media\/computers\/c64\.webp/, 'a computer with a photograph shows it');
assert.doesNotMatch(photographed, /computers\/c64p\.webp/, 'NTSC and PAL of one machine are one photograph');
assert.doesNotMatch(photographed, /aria-label="Home computer"/, 'and it is not drawn as well');
const arcadeOnly = homePageHtml({ machines: [machine('pacman', '1980')], keyFor });
assert.match(arcadeOnly, /One room/);
assert.doesNotMatch(arcadeOnly, /app\/consoles\//, 'a room with nothing in it is not offered');
assert.match(html, /Unofficial\. We build and test on one; FightBox is not affiliated/, 'the partnership is plainly unofficial');

// What the machines remember between visits is counted, never asserted: one
// machine with a score table here, so the sentence is singular and the
// battery half is left out entirely.
assert.match(html, /<h2>The machine is never turned off\.<\/h2>/);
assert.match(html, /<b>1<\/b> machine keeps its high-score table\./);
assert.doesNotMatch(html, /battery-backed RAM/, 'no NVRAM machine, no NVRAM clause');
assert.match(html, /<a href="#memory">Memory<\/a>/);
const remembering = homePageHtml({
  machines: [
    { ...machine('pacman', '1980'), scores: true },
    { ...machine('galaga', '1981'), scores: true },
    { ...machine('joust', '1982'), scores: true, battery: true },
    { ...machine('qix', '1981'), battery: true },
  ],
  keyFor,
});
assert.match(remembering, /<b>3<\/b> machines keep their high-score tables, and <b>2<\/b> machines keep the battery-backed RAM/);
// A build where nothing remembers offers neither the section nor its link.
const forgetful = homePageHtml({ machines: [machine('c64', '1982', 'computer', false)], keyFor });
assert.doesNotMatch(forgetful, /never turned off/, 'nothing to remember, no section');
assert.doesNotMatch(forgetful, /#memory/, 'and no nav link to it');
assert.match(html, />TRACKBALL<\/text>/);
assert.match(html, />SPINNER<\/text>/);

// The phone section draws the panels the machines really get, and picks its
// machines by what they are: the oldest upright cabinet with one lever and one
// button, and the control pad with the most on it.
const controls = (...types: string[]): FieldBinding[] => types.map((type, bit) => (
  { port: 'IN0', mask: 1 << bit, keys: [], label: type, type, ways: 4, activeLow: true }) as unknown as FieldBinding);
const LEVER = ['LEFT', 'RIGHT', 'UP', 'DOWN'].map(way => `IPT_JOYSTICK_${way}`);
const touched = (base: HomeMachine, shape: number, types: string[], kind?: string): HomeMachine =>
  ({ ...base, touch: { panel: planTouchPanel(controls(...types), kind), shape } });
const wideCabinet = touched(machine('wide', '1979'), 4 / 3, [...LEVER, 'IPT_BUTTON1']);
const tallCabinet = touched(machine('tall', '1981'), 3 / 4, [...LEVER, 'IPT_BUTTON1', 'IPT_COIN1', 'IPT_START1']);
const flyerless = touched(machine('plain', '1980', 'arcade', false), 3 / 4, [...LEVER, 'IPT_BUTTON1']);
const snap = { src: 'artwork/carts/pad/best.snap.webp', title: 'Best & Most' };
const smallPad = { ...touched(machine('small', '1989', 'console'), 10 / 9, [...LEVER, 'IPT_BUTTON1', 'IPT_START'], 'console'), snap };
const bigPad = { ...touched(machine('big', '1990', 'console'), 4 / 3, [...LEVER, 'IPT_BUTTON1', 'IPT_BUTTON2', 'IPT_START'], 'console'), snap };
const blankPad = touched(machine('blank', '1991', 'console'), 4 / 3, [...LEVER, 'IPT_BUTTON1', 'IPT_BUTTON2', 'IPT_BUTTON3', 'IPT_START'], 'console');
const twin = touched(machine('twin', '1982'), 4 / 3,
  ['LEFT', 'RIGHT', 'UP', 'DOWN'].flatMap(way => [`IPT_JOYSTICKLEFT_${way}`, `IPT_JOYSTICKRIGHT_${way}`]).slice(0, 8));
for (const side of [twin.touch!.panel.left, twin.touch!.panel.right]) if (side?.kind === 'stick') side.ways = 8;
const all = [wideCabinet, flyerless, tallCabinet, twin, smallPad, bigPad, blankPad];
assert.equal(phonePictures(all).upright?.title, 'TALL', 'a tall monitor, with a flyer to show');
assert.equal(phonePictures(all).side?.title, 'BIG', 'the fullest pad that has a picture of a game');
assert.deepEqual(panelShapes(all).map(shape => shape.machine.game), ['twin']);
const phonePage = homePageHtml({ machines: all, keyFor });
assert.match(phonePage, /<section id="phone">/);
assert.match(phonePage, /<a href="#phone">Phone<\/a>/);
assert.match(phonePage, /src="artwork\/covers\/tall\.webp"/);
assert.match(phonePage, /src="artwork\/carts\/pad\/best\.snap\.webp"/);
assert.match(phonePage, /data-touch-stick data-live/, 'the arcade phone has a lever');
assert.match(phonePage, /data-touch-cross data-live/, 'the console phone has a cross');
assert.match(phonePage, /data-touch-arm="right" data-on/, 'pushed to the right');
assert.match(phonePage, />COIN<\/div>/i);
assert.match(phonePage, /<h3><small>Phones and tablets<\/small>Touch<\/h3>/);
assert.doesNotMatch(phonePage, /(?:undefined|NaN)/);
assert.doesNotMatch(phonePage, /href="\//);
assert.doesNotMatch(html, /id="phone"|#phone/, 'no machine to show, no section and no links to it');
assert.match(html, /<h2>Keyboard, or the real thing\.<\/h2>/);

// Emitting reads the generated tree: meta.json per machine, covers by file.
const outRoot = mkdtempSync(join(tmpdir(), 'mamekit-home-'));
try {
  for (const [category, game, meta] of [
    ['arcade', 'pacman', { fullname: 'Pac-Man (Midway)', year: '1980', manufacturer: 'Midway' }],
    ['arcade', 'broken', null],
    ['consoles', 'nes', { fullname: 'Nintendo Entertainment System / Famicom (NTSC)', year: 1985, kind: 'console' }],
    ['computers', 'c64', { fullname: 'Commodore 64 (NTSC)', year: '1982', kind: 'computer' }],
  ] as const) {
    const dir = join(outRoot, 'games', category, game);
    mkdirSync(dir, { recursive: true });
    if (meta) writeFileSync(join(dir, 'meta.json'), JSON.stringify(meta));
  }
  // The two artifacts the memory facts are read from, for pacman only.
  const pacmanDir = join(outRoot, 'games', 'arcade', 'pacman');
  writeFileSync(join(pacmanDir, 'config.json'), JSON.stringify({ hiscore: { rows: [{ address: 0x4e88 }] } }));
  writeFileSync(join(pacmanDir, 'runtime-report.json'), JSON.stringify({
    requirements: { devices: [{ name: 'nvram:NVRAM' }, { name: 'namco:NAMCO' }] },
  }));
  mkdirSync(join(outRoot, 'artwork', 'covers'), { recursive: true });
  writeFileSync(join(outRoot, 'artwork', 'covers', 'pacman.webp'), '');
  mkdirSync(join(outRoot, 'artwork', 'media', 'consoles'), { recursive: true });
  writeFileSync(join(outRoot, 'artwork', 'media', 'consoles', 'nes.webp'), '');
  mkdirSync(join(outRoot, 'artwork', 'media', 'computers'), { recursive: true });
  writeFileSync(join(outRoot, 'artwork', 'media', 'computers', 'c64.webp'), '');
  const machines = readHomeMachines(outRoot);
  assert.deepEqual(machines.map(m => [m.game, m.title, m.year, m.kind, m.cover, m.cabinet, m.photo]), [
    ['pacman', 'Pac-Man', '1980', 'arcade', true, false, false],
    ['c64', 'Commodore 64', '1982', 'computer', false, false, true],
    ['nes', 'Nintendo Entertainment System', '1985', 'console', false, false, true],
  ], 'a directory without meta.json is skipped, not fatal');
  assert.deepEqual(machines.map(m => [m.game, m.scores, m.battery]), [
    ['pacman', true, true],
    ['c64', false, false],
    ['nes', false, false],
  ], 'memory facts come from config.json and the runtime report; missing files read as false');
  const written = emitHomePage(outRoot, { keyFor, mameRevision: 'abc' });
  assert.deepEqual(written, { machines: 3, covers: 1 });
  const page = readFileSync(join(outRoot, 'index.html'), 'utf8');
  assert.match(page, /^<!doctype html>/);
  assert.match(page, /1 arcade machine · 1 console · 1 computer · 1980–1985/);
  assert.equal(readHomeMachines(outRoot, new Set(['nes'])).length, 1, 'a --targets subset narrows the page');
} finally {
  rmSync(outRoot, { recursive: true, force: true });
}

console.log('home.spec: titles, featured flyers, legends, phone pictures, escaping and emit from the generated tree passed');
