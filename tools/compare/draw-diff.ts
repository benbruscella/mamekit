// The draws of a frame, MAME's against ours: every gfx element drawn, every
// point a vector board adds to its display list,
// (drawgfx.cpp's opaque, transpen, zoom_... by the same names) and every
// tilemap, in the order they were drawn. For a picture that differs while RAM
// does not, the first draw that differs says which sprite or layer it is, and
// whether it is its code, colour, position, zoom or scroll.
//
// MAME's side is the instrumented build's `D` and `G` lines (docs/MAME.md);
// ours is `GeneratedBoard.traceDraws`. A frame's draws are numbered by the
// frame notifier's count when they were made.

export interface DrawCall {
  frame: number;
  /** What must agree, as text: a gfx draw whole; a tilemap's scroll, flags and priority. */
  key: string;
  /** The line as written, for showing. */
  line: string;
}

export function parseDraws(text: string): DrawCall[] {
  const draws: DrawCall[] = [];
  for (const line of text.split('\n')) {
    const fields = line.split(' ');
    // A vector board's display list: each point as the game gave it, and each clear.
    if (fields[0] === 'W' || fields[0] === 'C') draws.push({ frame: Number(fields[1]), key: `${fields[0]} ${fields.slice(2).join(' ')}`, line });
    else if (fields[0] === 'D') draws.push({ frame: Number(fields[1]), key: fields.slice(2).join(' '), line });
    // A tilemap's owner and pixel size are named differently on the two sides.
    else if (fields[0] === 'G') draws.push({ frame: Number(fields[1]), key: `tilemap ${fields.slice(5).join(' ')}`, line });
  }
  return draws;
}

export interface DrawDifference {
  frame: number;
  /** Position in the frame's draws, from 0. */
  index: number;
  mame?: string;
  ours?: string;
  /** How many draws each side made in the frame. */
  counts: [number, number];
}

/**
 * Each of our frames in the window against MAME's frame `offset` on: the
 * first draw that differs in each, earliest frame first.
 */
export function compareDraws(mame: readonly DrawCall[], ours: readonly DrawCall[], offset = 0):
  { frames: number; identical: number; differences: DrawDifference[] } {
  const byFrame = (draws: readonly DrawCall[]) => {
    const frames = new Map<number, DrawCall[]>();
    for (const draw of draws) frames.set(draw.frame, [...frames.get(draw.frame) ?? [], draw]);
    return frames;
  };
  const theirs = byFrame(mame);
  const mine = byFrame(ours);
  const differences: DrawDifference[] = [];
  let identical = 0;
  for (const frame of [...mine.keys()].sort((left, right) => left - right)) {
    const left = theirs.get(frame + offset);
    const right = mine.get(frame)!;
    if (!left) continue;
    const length = Math.max(left.length, right.length);
    let index = 0;
    while (index < length && left[index]?.key === right[index]?.key) index++;
    if (index === length) { identical++; continue; }
    differences.push({
      frame, index,
      ...(left[index] ? { mame: left[index]!.line } : {}),
      ...(right[index] ? { ours: right[index]!.line } : {}),
      counts: [left.length, right.length],
    });
  }
  return { frames: identical + differences.length, identical, differences };
}
