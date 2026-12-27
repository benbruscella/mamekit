// The home page's pictures of the touch controls (issue #355).
//
// Each is the real panel, not a drawing of one: planned from a machine's own
// generated bindings, laid out by the planner the game page uses and dressed in
// the same stylesheet, only standing still. So the page cannot advertise a
// control the game does not put on the glass.

import { crossSvg, MENU_LINES, TOUCH_STYLE, TURN } from '../runtime/touch-controls.ts';
import {
  ballSize, crossSize, DIRECTIONS, layoutTouch, placeCluster, shifted, stickSize,
  type Box, type Direction, type Spot, type TouchButton, type TouchGeometry, type TouchPanel, type TouchStick,
} from '../runtime/touch-panel.ts';

const escapeHtml = (value: string): string => value
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const px = (value: number): string => `${Math.round(value * 10) / 10}px`;
const at = (box: Box): string => `left:${px(box.x)};top:${px(box.y)};width:${px(box.width)};height:${px(box.height)}`;
const square = (box: Box, size: number, shift: Spot): Box => ({
  x: box.x + (box.width - size) / 2 + shifted(box.width - size, shift.x),
  y: box.y + (box.height - size) / 2 + shifted(box.height - size, shift.y), width: size, height: size });

function stickHtml(plan: TouchStick, box: Box, shift: Spot, lean?: Direction): string {
  const arms = DIRECTIONS.filter(direction => plan.bindings[direction]?.length);
  const on = lean && arms.includes(lean) ? lean : undefined;
  const live = on ? ' data-live' : '';
  if (plan.cross) {
    const art = crossSvg(arms).replace(`data-touch-arm="${on}"`, `data-touch-arm="${on}" data-on`);
    return `<div data-touch-cross${live} style="${at(square(box, crossSize(box), shift))}">${art}</div>`;
  }
  const size = stickSize(box), ball = Math.round(size * 0.42), travel = size / 2 - ball / 2 - 2;
  const marks = arms.map(direction => `<div data-touch-mark="${direction}"${direction === on ? ' data-on' : ''} ` +
    `style="transform:rotate(${TURN[direction]}deg) translateY(${px(10 - size / 2)})"></div>`).join('');
  const x = on === 'left' ? -travel : on === 'right' ? travel : 0;
  const y = on === 'up' ? -travel : on === 'down' ? travel : 0;
  return `<div data-touch-stick${live} style="${at(square(box, size, shift))}">${marks}<div data-touch-nub ` +
    `style="width:${ball}px;height:${ball}px;margin:${-ball / 2}px 0 0 ${-ball / 2}px;transform:translate(${px(x)},${px(y)})"></div></div>`;
}

function buttonsHtml(buttons: readonly TouchButton[], box: Box, shift: Spot, wide: boolean, down?: number): string {
  const tight = buttons.length > 3;
  return placeCluster(buttons.length, { ...box, x: 0, y: 0 }, buttons.some(button => button.caption), wide, shift)
    .map(({ x, y, radius }, index) => {
      const { cap, caption } = buttons[index]!;
      const font = Math.round(radius * (cap.length > 3 ? 0.36 : cap.length > 1 ? 0.5 : 0.68));
      const span = radius * (tight ? 2.3 : 3);
      return `<div data-touch-cap${index === down ? ' data-down' : ''} style="${at({
        x: box.x + x - radius, y: box.y + y - radius, width: radius * 2, height: radius * 2 })};font-size:${font}px">${escapeHtml(cap)}</div>` +
        (caption ? `<div data-touch-words style="left:${px(box.x + x)};top:${px(box.y + y + radius + (tight ? 3 : 8))};` +
          `width:${px(span)};font-size:${tight ? 7.5 : 9.5}px;${tight ? 'letter-spacing:.2px' : ''}">${escapeHtml(caption)}</div>` : '');
    }).join('');
}

export interface Pose {
  /** which way the lever is being pushed */
  lean?: Direction;
  /** which button has a thumb on it */
  down?: number;
}

/** The panel for one screen, standing still, with one thumb on the lever and one on a button. */
export function touchPanelHtml(panel: TouchPanel, geometry: TouchGeometry, pose: Pose = {}): { html: string; screen: Box; slab: Box } {
  const layout = layoutTouch(panel, geometry);
  const parts = layout.slabs.map((slab, index) =>
    `<div data-touch-slab="${layout.portrait ? 'under' : index ? 'right' : 'left'}" style="${at(slab)}"></div>`);
  const pill = (button: TouchButton): string => `<div data-touch-pill>${escapeHtml(button.cap)}</div>`;
  parts.push(`<div data-touch-bar style="${at(layout.bars[0])}"><div data-touch-pill="menu">${MENU_LINES}</div>` +
    `${panel.pills.slice(0, 1).map(pill).join('')}</div>`);
  parts.push(`<div data-touch-bar="end" style="${at(layout.bars[1])}">` +
    `${[...panel.pills.slice(1), ...panel.shoulders, ...panel.starts].map(pill).join('')}</div>`);
  if (panel.left?.kind === 'drag') {
    const { axes } = panel.left;
    parts.push(`<div data-touch-ball="${axes === 'xy' ? 'ball' : 'knob'}" style="${at(square(layout.left, ballSize(layout.left), layout.leftShift))}"><i></i><i></i></div>`);
  } else if (panel.left) parts.push(stickHtml(panel.left, layout.left, layout.leftShift, pose.lean));
  else if (panel.leftButtons.length) parts.push(buttonsHtml(panel.leftButtons, layout.left, layout.leftShift, false));
  if (panel.right) parts.push(stickHtml(panel.right, layout.right, layout.rightShift));
  if (panel.buttons.length) {
    const alone = !panel.left && !panel.leftButtons.length;
    parts.push(buttonsHtml(panel.buttons, layout.middle ?? layout.right, layout.rightShift, alone && panel.buttons.length <= 3, pose.down));
  }
  return {
    html: `<div data-touch${layout.portrait ? '' : ' data-touch-slim'}>${parts.join('')}</div>`,
    screen: layout.screen,
    slab: layout.slabs[0]!,
  };
}

/** A machine as the phone pictures show it. */
export interface PhoneMachine {
  title: string;
  panel: TouchPanel;
  /** the picture's width over its height, as its monitor stands */
  shape: number;
  /** what is on its screen, relative to the page */
  picture: string;
  /** what that picture is of */
  showing: string;
}

/** A phone with a machine on it: upright, or on its side. */
export function phoneHtml(machine: PhoneMachine, side: boolean, pose: Pose): string {
  const width = side ? 760 : 393, height = side ? 360 : 740;
  const safe = side ? { top: 0, right: 34, bottom: 10, left: 34 } : { top: 34, right: 0, bottom: 14, left: 0 };
  const { html, screen } = touchPanelHtml(machine.panel, { width, height, safe, shape: machine.shape }, pose);
  const label = `${machine.title} on a phone ${side ? 'turned sideways, with its controls either side of the picture' : 'held upright, with its controls under the picture'}`;
  return `<div class="phone${side ? ' side' : ''}" role="img" aria-label="${escapeHtml(label)}" style="--w:${width};--h:${height}"><div class="glass" aria-hidden="true">` +
    `<img src="${escapeHtml(machine.picture)}" alt="" loading="lazy" style="${at(screen)}">${html}</div></div>`;
}

/** Only the panel, as it is under the picture of a phone held upright. */
export function panelHtml(title: string, panel: TouchPanel, pose: Pose = {}): string {
  const width = 393, shape = 4 / 3, tall = 262;
  const { html, slab } = touchPanelHtml(panel,
    { width, height: Math.round(width / shape) + tall, safe: { top: 0, right: 0, bottom: 0, left: 0 }, shape }, pose);
  return `<div class="phone panel" role="img" aria-label="${escapeHtml(`${title} touch controls`)}" style="--w:${width};--h:${Math.round(slab.height)}">` +
    `<div class="glass" aria-hidden="true"><div style="position:absolute;inset:${px(-slab.y)} 0 0">${html}</div></div></div>`;
}

/**
 * Drawn at the size of a real phone and scaled as one picture, so nothing in
 * it moves against anything else at any width of page.
 */
export const PHONE_STYLE = `${TOUCH_STYLE}
.phone{--s:.8;position:relative;flex:0 0 auto;width:calc(var(--w)*var(--s)*1px);height:calc(var(--h)*var(--s)*1px)}
.phone .glass{position:absolute;left:0;top:0;width:calc(var(--w)*1px);height:calc(var(--h)*1px);transform:scale(var(--s));transform-origin:0 0;overflow:hidden;border-radius:44px;background:#04050d;pointer-events:none;box-shadow:0 0 0 10px #0a0d1f,0 0 0 12px #46528f,0 34px 70px rgba(0,0,0,.6),0 0 90px rgba(242,194,0,.10)}
.phone .glass *{pointer-events:none!important;animation:none}
.phone img{position:absolute;object-fit:cover;background:#000}
.phone.side img{image-rendering:pixelated}
.phone.panel .glass{border-radius:22px;box-shadow:0 0 0 1px var(--line)}
`;
