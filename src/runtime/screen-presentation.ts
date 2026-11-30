/**
 * How the emulated frame is enlarged for the display: MAMEKIT's own
 * presentation (ARCHITECTURE.md section 8), the same for every board.
 *
 * The frame a board produces is the same either way. What changes is the
 * canvas it is drawn into before the browser scales that canvas, smoothly, to
 * the size the page gives the screen:
 *
 * - Crisp (the default) is sharp bilinear. The frame is enlarged with
 *   nearest-neighbour by the largest whole number that still fits the display,
 *   in device pixels, on each axis. The browser's smoothing then has less than
 *   a factor of two left to do, so it touches only the edge of each enlarged
 *   dot: edges stay hard, and no column comes out wider than its neighbour,
 *   which is what plain nearest-neighbour did to a 4:3 picture.
 * - CRT keeps the source resolution along each raster line, so the browser's
 *   smoothing blends neighbouring dots the way the beam spot and the video
 *   signal did, and enlarges by whole rows down the screen, darkening the
 *   last rows of each line into the gap between it and the next.
 *
 * A vector monitor has neither dots nor raster lines. Its frame is a drawing
 * of the beam, shown smoothed in both modes.
 */

export interface PresentationInput {
  /** The picture as it is displayed (after the monitor's rotation), in dots. */
  width: number;
  height: number;
  /** The CSS box the page gives it. */
  cssWidth: number;
  cssHeight: number;
  /** `devicePixelRatio`: the multiple is worked out in device pixels. */
  pixelRatio: number;
  /** The CRT look, on a screen that was a raster CRT. */
  crt: boolean;
  /**
   * A vector monitor: the frame is a drawing of the beam, with no dots of its
   * own to keep hard, so it is left to the browser's smoothing at any size.
   */
  vector?: boolean;
  /** A rotated monitor: its raster lines run down the display, not across it. */
  linesVertical: boolean;
  /** The picture is turned so that the gap after a line comes before it. */
  linesReversed: boolean;
}

export interface PresentationPlan {
  /** The canvas's own size: the frame is drawn into it with nearest-neighbour. */
  width: number;
  height: number;
  /**
   * CRT only: how dark each canvas row of one raster line is (0 clear, 1
   * black), in display order. Empty when no gap is drawn.
   */
  gap: number[];
}

/** Device pixels per raster line below which a gap is interference, not a line. */
const GAP_FADES_BELOW = 3;
/** ... and at which it has faded out entirely. */
const GAP_GONE_AT = 2;
/** How dark the gap between two lines gets. */
const GAP_DEPTH = 0.6;

const multiple = (display: number, source: number): number =>
  Math.max(1, Math.floor(display / Math.max(1, source) + 1e-6));

/**
 * The darkness of each of a raster line's `rows` canvas rows: the beam lights
 * the first of them fully and falls away over the last third.
 */
export function gapProfile(rows: number, strength: number): number[] {
  if (rows < 2 || strength <= 0) return [];
  return Array.from({ length: rows }, (_, row) => {
    const along = (row + 0.5) / rows;
    const fall = Math.min(1, Math.max(0, (along - 0.5) / 0.5));
    return GAP_DEPTH * strength * fall * fall * (3 - 2 * fall);
  });
}

export function planPresentation(input: PresentationInput): PresentationPlan {
  if (input.vector) return { width: input.width, height: input.height, gap: [] };
  const ratio = input.pixelRatio > 0 ? input.pixelRatio : 1;
  const across = multiple(input.cssWidth * ratio, input.width);
  const down = multiple(input.cssHeight * ratio, input.height);
  if (!input.crt) return { width: input.width * across, height: input.height * down, gap: [] };
  // Whole rows per raster line; the dots along a line are left to the
  // browser's smoothing.
  const lines = input.linesVertical ? input.width : input.height;
  const pitch = (input.linesVertical ? input.cssWidth : input.cssHeight) * ratio / Math.max(1, lines);
  const rows = input.linesVertical ? across : down;
  const strength = Math.min(1, Math.max(0, (pitch - GAP_GONE_AT) / (GAP_FADES_BELOW - GAP_GONE_AT)));
  const gap = gapProfile(rows, strength);
  if (input.linesReversed) gap.reverse();
  return input.linesVertical
    ? { width: input.width * rows, height: input.height, gap }
    : { width: input.width, height: input.height * rows, gap };
}

/**
 * The largest box of the given shape (width over height) inside the space
 * available, in whole CSS pixels.
 */
export function fitScreenBox(shape: number, availWidth: number, availHeight: number): { width: number; height: number } {
  const width = Math.min(availWidth, availHeight * shape);
  const height = width / shape;
  return { width: Math.max(1, Math.floor(width)), height: Math.max(1, Math.floor(height)) };
}
