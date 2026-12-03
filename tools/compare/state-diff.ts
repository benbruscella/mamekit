// Every member of the machine, MAME's beside ours, by device tag and member
// name: which chip a difference is in, and from which frame.
//
// MAME's side is the instrumented build's state file (docs/MAME.md): every
// save item it registered, `name valsize count hex`. Ours is the board's
// `namedState()`, `tag<TAB>name<TAB>values`. Our devices are compiled from
// MAME's source, so a member has the same name on both sides; what has no
// counterpart (a timer's bookkeeping, a struct we keep as objects, a host
// model's own state) is simply not compared, and counted.

export interface StateItem {
  tag: string;
  name: string;
  /** Bytes a value (MAME's side only: ours are numbers of no fixed width). */
  size?: number;
  values: bigint[];
}

const key = (tag: string, name: string): string => `${tag}/${name}`;

/** `Device Name/:tag/index/member` as the tag and the member; undefined for what is no device member. */
export function parseMameItemName(name: string): { tag: string; member: string; index: number } | undefined {
  if (name.startsWith('timer/')) return undefined;
  const match = /^.*?\/(:[^/]*)\/(\d+)\/(.+)$/.exec(name);
  if (!match) return undefined;
  return { tag: match[1]!.slice(1), index: Number(match[2]), member: match[3]! };
}

/** MAME's state file: the items that are device members, by `tag/member`. */
export function parseMameState(text: string): Map<string, StateItem> {
  const items = new Map<string, StateItem>();
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('#')) continue;
    const fields = line.split(' ');
    const hex = fields.pop()!;
    const count = Number(fields.pop());
    const size = Number(fields.pop());
    const named = parseMameItemName(fields.join(' '));
    if (!named || named.index !== 0 || hex.startsWith('crc32:') || !(size > 0)) continue;
    const values: bigint[] = [];
    for (let at = 0; at < count; at++) {
      // Little-endian, as the host that wrote it holds them.
      let value = 0n;
      for (let byte = size - 1; byte >= 0; byte--) {
        value = (value << 8n) | BigInt(parseInt(hex.substr((at * size + byte) * 2, 2), 16) || 0);
      }
      values.push(value);
    }
    items.set(key(named.tag, named.member), { tag: named.tag, name: named.member, size, values });
  }
  return items;
}

/** Our state file, as `formatOurState` wrote it. */
export function parseOurState(text: string): Map<string, { tag: string; name: string; values: number[] }> {
  const items = new Map<string, { tag: string; name: string; values: number[] }>();
  for (const line of text.split('\n')) {
    if (!line) continue;
    const [tag, name, values] = line.split('\t');
    if (name === undefined) continue;
    items.set(key(tag!, name), { tag: tag!, name, values: values ? values.split(',').map(Number) : [] });
  }
  return items;
}

/** One line a member, for a frame's file. Members over 65,536 values are left out, as MAME's are hashed. */
export function formatOurState(state: readonly { tag: string; name: string; values: ArrayLike<number> }[]): string {
  let text = '';
  for (const entry of state) {
    if (entry.values.length > 65_536) continue;
    text += `${entry.tag}\t${entry.name}\t${Array.from(entry.values, value => Number(value)).join(',')}\n`;
  }
  return text;
}

const float64 = new Float64Array(1);
const bits64 = new BigUint64Array(float64.buffer);

/** Our number as MAME would hold it in `size` bytes, as an integer wrapped to the width. */
function asInteger(value: number, size: number): bigint {
  return BigInt.asUintN(size * 8, BigInt(Math.trunc(value)));
}

/** The same as a double's or a float's bits: a JS number does not say which MAME declared. */
function asFloat(value: number, size: number): bigint | undefined {
  if (size === 8) {
    float64[0] = value;
    return bits64[0]!;
  }
  if (size === 4) return BigInt(new Uint32Array(new Float32Array([value]).buffer)[0]!);
  return undefined;
}

const held = (value: number, size: number, mame: bigint): boolean =>
  (Number.isInteger(value) && asInteger(value, size) === mame) || asFloat(value, size) === mame;

/** Ours as it is printed beside MAME's: the integer where it is one. */
const asHeld = (value: number, size: number): bigint =>
  Number.isInteger(value) ? asInteger(value, size) : asFloat(value, size) ?? asInteger(value, size);

export interface StateDifference {
  tag: string;
  name: string;
  /** The first element that differs, and how many do. */
  index: number;
  count: number;
  mame: string;
  ours: string;
}

export interface StateComparison {
  /** Members both sides hold with the same number of values. */
  compared: number;
  differences: StateDifference[];
  /** MAME's members we have no member for, or hold in another shape. */
  unmatched: number;
}

export function compareState(
  mame: ReadonlyMap<string, StateItem>,
  ours: ReadonlyMap<string, { tag: string; name: string; values: number[] }>,
): StateComparison {
  const differences: StateDifference[] = [];
  let compared = 0;
  let unmatched = 0;
  for (const [id, item] of mame) {
    const mine = ours.get(id);
    if (!mine || mine.values.length !== item.values.length) { unmatched++; continue; }
    compared++;
    let first = -1;
    let count = 0;
    for (let index = 0; index < item.values.length; index++) {
      if (held(mine.values[index]!, item.size!, item.values[index]!)) continue;
      if (first < 0) first = index;
      count++;
    }
    if (first < 0) continue;
    differences.push({
      tag: item.tag, name: item.name, index: first, count,
      mame: item.values[first]!.toString(16),
      ours: asHeld(mine.values[first]!, item.size!).toString(16),
    });
  }
  return { compared, differences, unmatched };
}

/**
 * Frame by frame: what differs at the window's first frame is standing (a
 * difference from before the window, or one of representation), and what
 * comes to differ after it is news. Answers each frame's news.
 */
export function newDifferences(frames: readonly { frame: number; comparison: StateComparison }[]):
  { standing: StateDifference[]; news: { frame: number; differences: StateDifference[] }[] } {
  const id = (difference: StateDifference) => key(difference.tag, difference.name);
  const standing = frames[0]?.comparison.differences ?? [];
  const known = new Set(standing.map(id));
  const news: { frame: number; differences: StateDifference[] }[] = [];
  for (const { frame, comparison } of frames.slice(1)) {
    const fresh = comparison.differences.filter(difference => !known.has(id(difference)));
    for (const difference of fresh) known.add(id(difference));
    if (fresh.length) news.push({ frame, differences: fresh });
  }
  return { standing, news };
}
