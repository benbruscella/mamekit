// Domain parsers for the MAME macro DSLs. These are deliberately NOT a C++ AST:
// the machine description lives in highly regular declarative macros
// (ROM_START, address_map, INPUT_PORTS_START, gfx_layout, machine_config,
// GAME) that targeted parsers extract with full fidelity.

// ---------------------------------------------------------------------------
// small helpers
// ---------------------------------------------------------------------------

/** Strip // and /* *​/ comments while preserving string and character literals. */
export function stripComments(src: string): string {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '"') {
      const end = findStringEnd(src, i);
      out += src.slice(i, end + 1);
      i = end + 1;
    } else if (c === "'" && !(
      /[0-9a-fA-F]/.test(src[i - 1] ?? '') && /[0-9a-fA-F]/.test(src[i + 1] ?? '')
    )) {
      // A keyboard PORT_CHAR('"') must not open a string spanning the rest
      // of the driver. Apostrophes within numeric literals are separators.
      const start = i++;
      while (i < src.length) {
        if (src[i] === '\\') i += 2;
        else if (src[i++] === "'") break;
      }
      out += src.slice(start, i);
    } else if (c === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
    } else if (c === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++;
      i += 2;
      out += ' ';
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

/**
 * `#if <integer literal>` blocks resolved as the preprocessor resolves them,
 * with `#elif <literal>`, `#else` and `#endif`. A drop-in alternative left
 * in a config (`#if 1 ... #else config.set_perfect_quantum(...) #endif` in
 * the Spectrum's) otherwise reads as both branches, and the directive glues
 * itself to the next statement. Dropped lines stay as blank lines so source
 * lines keep their numbers; a condition that is not a literal is left alone.
 *
 * A name the file itself `#define`s to an integer literal above the test is
 * that literal: the Bandai Datach's `#if TEST_EEPROM` blocks, under
 * `#define TEST_EEPROM 0`, are switched off, and read as live they left two
 * of its handlers unparseable. MAME often parenthesises the literal, as the
 * AY-3-8910's `#define ENABLE_REGISTER_TEST (0)` does around its register
 * test in `address_w` and `data_w`.
 *
 * A header's include guard (`#ifndef X` then `#define X`) is always entered,
 * so a define inside it is certain too, and `defined` carries the names on to
 * the files read after it: ymfm switches its wave-file logging off as
 * `#define YMFM_DEBUG_LOG_WAVFILES (0)` in ymfm_fm.h and tests it, as
 * `#if (YMFM_DEBUG_LOG_WAVFILES)`, in ymfm_fm.ipp as well.
 */
export function resolveLiteralConditionals(
  src: string,
  defined = new Map<string, string>(),
  /**
   * Names the translation unit only ever `#undef`s, never defines: an
   * `#ifdef` of one is dead and an `#ifndef` live. tms5220.h opens with
   * `#undef TMS5220_PERFECT_INTERPOLATION_HACK`, and read as two live
   * branches its `int16_t m_current_energy` was declared again as int32_t.
   */
  undefinedNames: ReadonlySet<string> = new Set(),
): string {
  const lines = src.split('\n');
  // Each open block: whether it is a literal one we resolve, whether its
  // current branch is live, and whether some earlier branch already was.
  const stack: { literal: boolean; live: boolean; taken: boolean; guard?: boolean }[] = [];
  const outerLive = () => stack.every(block => !block.literal || block.live);
  const guard = /^\s*#\s*ifndef\s+(\w+)\s*$/m.exec(src);
  const guarded = guard && new RegExp(`^\\s*#\\s*ifndef\\s+${guard[1]}\\s*\\n\\s*#\\s*define\\s+${guard[1]}\\s*$`, 'm').test(src)
    ? guard[1] : undefined;
  return lines.map(line => {
    const define = /^\s*#\s*define\s+(\w+)\s+\(?\s*(\d+)\s*\)?\s*(?:\/\/.*|\/\*.*\*\/\s*)?$/.exec(line);
    // Only where the preprocessor is sure to see it: under `#ifdef X` a
    // define is one of two alternatives.
    const certain = stack.every(block => block.literal && block.live);
    if (define && certain) defined.set(define[1]!, define[2]!);
    // A define with no value is still a define, for `#ifdef`.
    const bare = /^\s*#\s*define\s+(\w+)\s*(?:\/\/.*|\/\*.*\*\/\s*)?$/.exec(line);
    if (bare && certain && !defined.has(bare[1]!)) defined.set(bare[1]!, '');
    const undef = /^\s*#\s*undef\s+(\w+)/.exec(line);
    if (undef) defined.delete(undef[1]!);
    const directive = /^\s*#\s*(if|ifdef|ifndef|elif|else|endif)\b\s*(.*)$/.exec(line);
    if (!directive) return outerLive() ? line : '';
    const [, keyword, written = ''] = directive;
    const rest = written.replace(/\/\/.*$/, '').trim();
    const name = /^\(?\s*(\w+)\s*\)?$/.exec(rest)?.[1] ?? rest;
    const literal = /^\(?\s*(\d+)\s*\)?\s*$/.exec(defined.get(name) ?? rest);
    if (keyword === 'if' || keyword === 'ifdef' || keyword === 'ifndef') {
      // The guard is resolved like a literal, but its line stays.
      if (keyword === 'ifndef' && rest === guarded && !stack.length) {
        stack.push({ literal: true, live: true, taken: true, guard: true });
        return line;
      }
      // `#ifdef X` is decided when X is certainly defined (an unconditional
      // `#define` seen before it, as tms5220.cpp's `#define FAST_START_HACK 1`
      // before its `#ifdef FAST_START_HACK`) or certainly not (undefinedNames).
      const known = keyword !== 'if' && /^\w+$/.test(rest) && (defined.has(rest) || undefinedNames.has(rest));
      const isLiteral = (keyword === 'if' && Boolean(literal)) || known;
      const present = defined.has(rest);
      const live = known
        ? (keyword === 'ifdef' ? present : !present)
        : isLiteral ? Number(literal![1]) !== 0 : true;
      const printed = outerLive();
      stack.push({ literal: isLiteral, live, taken: live });
      return isLiteral || !printed ? '' : line;
    }
    const block = stack[stack.length - 1];
    if (!block?.literal) {
      if (keyword === 'endif') stack.pop();
      return outerLive() ? line : '';
    }
    if (keyword === 'endif') {
      return stack.pop()!.guard ? line : '';
    }
    if (keyword === 'else') {
      block.live = !block.taken;
      block.taken = true;
    } else if (literal) {
      block.live = !block.taken && Number(literal[1]) !== 0;
      block.taken ||= block.live;
    } else {
      // `#elif NAME` after a literal branch: cannot be decided, so it is
      // live only when nothing before it was.
      block.live = !block.taken;
      block.taken = true;
    }
    return '';
  }).join('\n');
}

function findStringEnd(src: string, start: number): number {
  for (let i = start + 1; i < src.length; i++) {
    if (src[i] === '\\') i++;
    else if (src[i] === '"') return i;
  }
  return src.length - 1;
}

/** Split on top-level commas (ignoring commas inside (), {}, "" ). */
export function splitArgs(s: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"') {
      const end = findStringEnd(s, i);
      cur += s.slice(i, end + 1);
      i = end;
    } else if (c === '(' || c === '{' || c === '[') {
      depth++;
      cur += c;
    } else if (c === ')' || c === '}' || c === ']') {
      depth--;
      cur += c;
    } else if (c === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else {
      cur += c;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

/** Find the matching close paren for the open paren at src[open]. */
/**
 * The `PORT_*` modifiers trailing a field macro, with balanced arguments.
 *
 * A modifier's argument can nest -- Defender's turn-around button is
 * `PORT_NAME(DEF_STR( Reverse ))` -- and a naive `\([^)]*\)` stops at the inner
 * close, so every later modifier match fails and the input falls back to its
 * raw IPT_ constant. Balance instead, and skip hits swallowed by an earlier
 * modifier's arguments.
 */
function trailingModifiers(trailing: string): string[] {
  const mods: string[] = [];
  let consumed = 0;
  for (const hit of trailing.matchAll(/PORT_\w+/g)) {
    const start = hit.index ?? 0;
    if (start < consumed) continue;
    const after = start + hit[0].length;
    const end = trailing[after] === '(' ? matchParen(trailing, after) : -1;
    mods.push(end < 0 ? hit[0] : trailing.slice(start, end + 1));
    consumed = end < 0 ? after : end + 1;
  }
  return mods;
}

export function matchParen(src: string, open: number): number {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (c === '"') i = findStringEnd(src, i);
    else if (c === "'" && !(/[0-9a-fA-F]/.test(src[i - 1] ?? '') && /[0-9a-fA-F]/.test(src[i + 1] ?? ''))) {
      // A character literal, as stripComments reads one: the C64's
      // `PORT_CHAR('"')` and `PORT_CHAR('(')` are a quote and a parenthesis
      // that open nothing. Read as code, the key lost every PORT_CHAR after
      // its first. Apostrophes inside numeric literals are separators.
      for (i++; i < src.length && src[i] !== "'"; i++) if (src[i] === '\\') i++;
    } else if (c === '(') depth++;
    else if (c === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** Extract the body of `void cls::name(argtype &x) { ... }`. */
function extractFunctionBody(src: string, headerRe: RegExp): { cls: string; name: string; body: string }[] {
  const results: { cls: string; name: string; body: string }[] = [];
  let m: RegExpExecArray | null;
  while ((m = headerRe.exec(src)) !== null) {
    const braceStart = src.indexOf('{', m.index + m[0].length - 1);
    if (braceStart < 0) continue;
    let depth = 0;
    let end = -1;
    for (let i = braceStart; i < src.length; i++) {
      const c = src[i];
      if (c === '"') i = findStringEnd(src, i);
      else if (c === '{') depth++;
      else if (c === '}') {
        depth--;
        if (depth === 0) { end = i; break; }
      }
    }
    if (end < 0) continue;
    results.push({ cls: m[1], name: m[2], body: src.slice(braceStart + 1, end) });
  }
  return results;
}

/**
 * ioport.h's polarity words, which are ordinary ioport_value constants: an
 * all-ones default and an all-zeroes one. PORT_DIPUNUSED_DIPLOC's second
 * argument is a switch value, and namco/galaga.cpp writes IP_ACTIVE_LOW there
 * where konami writes the mask.
 */
const IP_ACTIVE = { IP_ACTIVE_HIGH: 0x00000000, IP_ACTIVE_LOW: 0xffffffff };

/** A `constexpr` function whose body is one `return`: its parameters and that expression. */
export interface ConstexprFunction {
  params: string[];
  body: string;
}

/**
 * The `constexpr` functions in `src` that return one expression, by name:
 * rescap.h's `constexpr double RES_K(double res) { return res * 1e3; }`, which
 * a machine config hands a device as `set_output_rc(RES_K(10), CAP_U(0.1), 5.0)`.
 */
export function parseConstexprFunctions(src: string): Record<string, ConstexprFunction> {
  const out: Record<string, ConstexprFunction> = {};
  const re = /\bconstexpr\s+(?:inline\s+)?[\w:]+\s+(\w+)\s*\(([^()]*)\)\s*(?:noexcept\s*)?\{\s*return\s+([^;{}]+);\s*\}/g;
  for (const match of stripComments(src).matchAll(re)) {
    const params = match[2]!.trim()
      ? splitArgs(match[2]!).map(param => /(\w+)\s*(?:=[^,]*)?$/.exec(param.trim())?.[1] ?? '')
      : [];
    if (params.some(param => !param)) continue;
    out[match[1]!] = { params, body: match[3]!.trim() };
  }
  return out;
}

/**
 * Replace each call to one of `functions` in `expr` with its return
 * expression, the arguments substituted for the parameters, so evalExpr can
 * evaluate it. Calls to anything else are left as they are.
 */
export function expandConstexprCalls(expr: string, functions: Record<string, ConstexprFunction>): string {
  const names = Object.keys(functions);
  if (!names.length) return expr;
  const call = new RegExp(`\\b(${names.join('|')})\\s*\\(`, 'g');
  let s = expr;
  // Bounded, so a function that names itself cannot expand forever.
  for (let round = 0; round < 16; round++) {
    call.lastIndex = 0;
    const match = call.exec(s);
    if (!match) return s;
    const open = match.index + match[0].length - 1;
    let depth = 0;
    let close = open;
    for (; close < s.length; close++) {
      if (s[close] === '(') depth++;
      else if (s[close] === ')' && --depth === 0) break;
    }
    if (close >= s.length) return s;
    const fn = functions[match[1]!]!;
    const args = splitArgs(s.slice(open + 1, close));
    if (args.length !== fn.params.length) return s;
    const body = fn.params.reduce((text, param, index) =>
      text.replace(new RegExp(`\\b${param}\\b`, 'g'), `(${args[index]})`), fn.body);
    s = `${s.slice(0, match.index)}(${body})${s.slice(close + 1)}`;
  }
  return s;
}

/**
 * Evaluate a MAME clock/size arithmetic expression to a number.
 * Handles: hex/dec literals, digit separators (18'432'000), XTAL(n),
 * named constants supplied by the caller, arithmetic and bitwise operators,
 * and parens.
 * Returns null if the expression contains anything else.
 */
export function evalExpr(expr: string, consts: Record<string, number> = {}): number | null {
  let s = expr.replace(/'/g, '');
  // frequency user-defined literals: 18.432_MHz_XTAL, 32.768_kHz_XTAL, 100_Hz_XTAL
  s = s.replace(/([0-9]+(?:\.[0-9]+)?)_MHz_XTAL/g, (_, n) => String(Math.round(Number(n) * 1e6)));
  s = s.replace(/([0-9]+(?:\.[0-9]+)?)_kHz_XTAL/g, (_, n) => String(Math.round(Number(n) * 1e3)));
  s = s.replace(/([0-9]+(?:\.[0-9]+)?)_Hz_XTAL/g, (_, n) => String(Math.round(Number(n))));
  s = s.replace(/XTAL\s*\(\s*([0-9]+)\s*\)/g, '$1');
  // endianness.h's NATIVE_ENDIAN_VALUE_LE_BE(le, be) is the little-endian
  // value on this host, as MAME's LSB_FIRST build has it: the 8086's byte
  // registers are `AL = NATIVE_ENDIAN_VALUE_LE_BE(0x0, 0x1)`.
  s = s.replace(/\bNATIVE_ENDIAN_VALUE_LE_BE\s*\(\s*([^,()]+?)\s*,\s*([^,()]+?)\s*\)/g, '($1)');
  // coretmpl.h's `util::make_bitmask<T>(n)`: the low n bits set, or all of T's
  // once n reaches its width. The TMS320C10's address mask is
  // `make_bitmask<uint32_t>(HighBits)`; unread it was 0, and every table read,
  // computed call and stack push it masks went to address 0.
  s = s.replace(/(?:\butil::)?\bmake_bitmask\s*<\s*([\w\s]+?)\s*>\s*\(([^()]*)\)/g, (whole, type: string, argument: string) => {
    const n = evalExpr(argument, consts);
    if (n === null || !Number.isInteger(n) || n < 0) return whole;
    const width = /64/.test(type) ? 64 : /16/.test(type) ? 16 : /8\b|char/.test(type) ? 8 : 32;
    return String(n >= width ? 2 ** width - 1 : 2 ** n - 1);
  });
  // Qualified names first: substituting a leaf (`SSSD`) inside its own
  // qualified spelling (`floppy_image::SSSD`) left `floppy_image::1146311507`,
  // which evaluates to nothing.
  if (s.includes('::')) {
    for (const [name, val] of Object.entries(consts)) {
      if (name.includes('::')) s = s.replace(new RegExp(`\\b${name}\\b`, 'g'), String(val));
    }
    // A scoped enumerator no table holds by its qualified name is its leaf:
    // Phoenix's `set_subtype(tms36xx_device::subtype::MM6221AA)`.
    s = s.replace(/\b(?:\w+::)+(\w+)\b/g, (whole, leaf: string) => consts[leaf] !== undefined ? leaf : whole);
  }
  for (const [name, val] of Object.entries(consts)) {
    s = s.replace(new RegExp(`\\b${name}\\b`, 'g'), String(val));
  }
  // An integer literal's suffix is its type, not its value: the 6805's
  // vector mask is `(1U << addr_width) - 1`.
  s = s.replace(/\b(0[xX][0-9a-fA-F]+|\d+)(?:[uU][lL]{0,2}|[lL]{1,2}[uU]?)\b/g, '$1');
  // So is a float literal's: flt_vol.cpp's constructor sets `m_gain(1.0f)`,
  // which unread was 0, and Berzerk's speech went through a filter at gain 0.
  // Only a whole decimal literal: inside hex, `0x8e7f` is popeye's dmasource
  // end, not `8e7` with a suffix.
  s = s.replace(/(?<![\w.])(\d+\.\d*|\.\d+|\d+(?=[eE]))((?:[eE][+-]?\d+)?)[fF]\b/g, '$1$2');
  // An unsigned functional cast keeps its width: the AND-gate input merger
  // hands its base `~u32(0)` as both its initial state and its XOR mask.
  for (let cast; (cast = /\b(?:u(8|16|32)|uint(8|16|32)_t)\s*\(/.exec(s));) {
    const open = cast.index + cast[0].length - 1;
    let depth = 0;
    let close = open;
    for (; close < s.length; close++) {
      if (s[close] === '(') depth++;
      else if (s[close] === ')' && --depth === 0) break;
    }
    if (close >= s.length) return null;
    const bits = Number(cast[1] ?? cast[2]);
    const inner = s.slice(open + 1, close);
    s = s.slice(0, cast.index) +
      (bits === 32 ? `(${inner})` : `((${inner}) & ${(2 ** bits) - 1})`) +
      s.slice(close + 1);
  }
  if (!/^[\s0-9a-fA-FxX+\-*/().<>&|^?:=!~]*$/.test(s)) return null;
  // recursive-descent evaluation, no eval()
  let pos = 0;
  const peek = () => { while (pos < s.length && /\s/.test(s[pos])) pos++; return s[pos]; };
  function parsePrimary(): number | null {
    const c = peek();
    if (c === '(') {
      pos++;
      const v = parseConditional();
      if (peek() !== ')') return null;
      pos++;
      return v;
    }
    if (c === '-') { pos++; const v = parsePrimary(); return v === null ? null : -v; }
    // C's logical and bitwise not: the AY-3-8910's constructor picks its
    // resistor table with `(!(feature & PSG_HAS_EXPANDED_MODE)) && ...`.
    if (c === '!' && s[pos + 1] !== '=') { pos++; const v = parsePrimary(); return v === null ? null : Number(!v); }
    if (c === '~') { pos++; const v = parsePrimary(); return v === null ? null : (~v) >>> 0; }
    // A float may carry an exponent: rescap.h's RES_K returns `res * 1e3`.
    const m = /^(0[xX][0-9a-fA-F]+|[0-9]+(?:\.[0-9]*)?(?:[eE][+-]?[0-9]+)?)/.exec(s.slice(pos));
    if (!m) return null;
    pos += m[0].length;
    // A C octal literal: a leading zero and octal digits only. DEC's T11 is
    // an octal machine, and Atari System 2 writes its whole main map that way
    // (`map(0100000, 0177777).rom()`); read as decimal, the ROM sat at
    // 100000-177777 and the slapstic's range was not a mask.
    if (/^0[0-7]+$/.test(m[0])) return parseInt(m[0], 8);
    return Number(m[0]);
  }
  function parseMulDiv(): number | null {
    let v = parsePrimary();
    if (v === null) return null;
    for (;;) {
      const c = peek();
      if (c === '*' || c === '/') {
        pos++;
        const r = parsePrimary();
        if (r === null) return null;
        v = c === '*' ? v * r : v / r;
      } else return v;
    }
  }
  function parseAddSub(): number | null {
    let v = parseMulDiv();
    if (v === null) return null;
    for (;;) {
      const c = peek();
      if (c === '+' || c === '-') {
        pos++;
        const r = parseMulDiv();
        if (r === null) return null;
        v = c === '+' ? v + r : v - r;
      } else return v;
    }
  }
  function parseShift(): number | null {
    let v = parseAddSub();
    if (v === null) return null;
    for (;;) {
      peek();
      const operator = s.slice(pos, pos + 2);
      if (operator !== '<<' && operator !== '>>') return v;
      pos += 2;
      const r = parseAddSub();
      if (r === null) return null;
      v = operator === '<<' ? v << r : v >> r;
    }
  }
  // C's relational and equality operators, answering 1 or 0.
  function parseRelational(): number | null {
    let v = parseShift();
    if (v === null) return null;
    for (;;) {
      peek();
      const operator = /^(<=|>=|<(?!<)|>(?!>))/.exec(s.slice(pos))?.[1];
      if (!operator) return v;
      pos += operator.length;
      const r = parseShift();
      if (r === null) return null;
      v = Number(operator === '<=' ? v <= r : operator === '>=' ? v >= r : operator === '<' ? v < r : v > r);
    }
  }
  function parseEquality(): number | null {
    let v = parseRelational();
    if (v === null) return null;
    for (;;) {
      peek();
      const operator = s.slice(pos, pos + 2);
      if (operator !== '==' && operator !== '!=') return v;
      pos += 2;
      const r = parseRelational();
      if (r === null) return null;
      v = Number(operator === '==' ? v === r : v !== r);
    }
  }
  function parseBitAnd(): number | null {
    let v = parseEquality();
    if (v === null) return null;
    while (peek() === '&' && s[pos + 1] !== '&') {
      pos++;
      const r = parseEquality();
      if (r === null) return null;
      v = (v & r) >>> 0;
    }
    return v;
  }
  function parseXor(): number | null {
    let v = parseBitAnd();
    if (v === null) return null;
    while (peek() === '^') {
      pos++;
      const r = parseBitAnd();
      if (r === null) return null;
      v = (v ^ r) >>> 0;
    }
    return v;
  }
  function parseBitOr(): number | null {
    let v = parseXor();
    if (v === null) return null;
    while (peek() === '|' && s[pos + 1] !== '|') {
      pos++;
      const r = parseXor();
      if (r === null) return null;
      v = (v | r) >>> 0;
    }
    return v;
  }
  function parseLogicalAnd(): number | null {
    let v = parseBitOr();
    if (v === null) return null;
    while (peek() === '&' && s[pos + 1] === '&') {
      pos += 2;
      const r = parseBitOr();
      if (r === null) return null;
      v = Number(Boolean(v) && Boolean(r));
    }
    return v;
  }
  function parseLogicalOr(): number | null {
    let v = parseLogicalAnd();
    if (v === null) return null;
    while (peek() === '|' && s[pos + 1] === '|') {
      pos += 2;
      const r = parseLogicalAnd();
      if (r === null) return null;
      v = Number(Boolean(v) || Boolean(r));
    }
    return v;
  }
  function parseConditional(): number | null {
    const condition = parseLogicalOr();
    if (condition === null) return null;
    if (peek() !== '?') return condition;
    pos++;
    const whenTrue = parseConditional();
    if (whenTrue === null || peek() !== ':') return null;
    pos++;
    const whenFalse = parseConditional();
    if (whenFalse === null) return null;
    return condition ? whenTrue : whenFalse;
  }
  const v = parseConditional();
  peek();
  return pos >= s.length && v !== null && Number.isFinite(v) ? v : null;
}

/**
 * Collect numeric constants: `#define NAME (expr)` plus the modern
 * `static constexpr XTAL NAME(expr);` / `static constexpr int NAME = expr;`
 * forms (the galaxian driver uses the latter exclusively).
 * `seed` supplies constants from other files (device headers define clocks
 * like NTSC_APU_CLOCK in terms of their own XTALs); later files win.
 */
/**
 * Resolve unscoped C/C++ enum entries used by driver/device headers.
 * A seed supplies values from included headers and earlier extraction passes.
 */
export function parseEnumConstants(
  src: string,
  seed: Record<string, number> = {},
): Record<string, number> {
  const resolved = { ...seed };
  for (const match of stripComments(src).matchAll(
    /\benum(?:\s+class)?(?:\s+\w+)?(?:\s*:\s*[^{]+)?\s*\{([\s\S]*?)\}\s*;/g,
  )) {
    let next = 0;
    let validNext = true;
    for (const rawEntry of splitArgs(match[1]!)) {
      const parsed = /^(\w+)(?:\s*=\s*([\s\S]+))?$/.exec(rawEntry.trim());
      if (!parsed) continue;
      if (parsed[2]) {
        const value = evalExpr(parsed[2], resolved);
        if (value === null) {
          validNext = false;
          continue;
        }
        next = value;
        validNext = true;
      }
      if (!validNext) continue;
      resolved[parsed[1]!] = next++;
    }
  }
  return resolved;
}

export function parseDefines(src: string, seed: Record<string, number> = {}): Record<string, number> {
  const out: Record<string, number> = { ...seed };
  // `static const <type> NAME = expr;` is the older spelling of the same
  // declaration and MAME still uses it for class-scoped constants
  // (atarimo.h's PRIORITY_SHIFT/PRIORITY_MASK). A non-numeric initialiser
  // simply does not evaluate and is skipped, as with every other form here.
  // The define's whitespace is horizontal only: with `\s`, a header's empty
  // include guard (`#define MAME_EMU_DIGFX_H`) took the next line as its
  // value, and the first constant after every guard was lost.
  const re = /^#define[ \t]+(\w+)[ \t]+(.+)$|(?:static\s+)?(?:constexpr|const)\s+(?:XTAL|int|unsigned|double|u?int\d+_t|[us](?:8|16|32|64))\s+(\w+)\s*(?:\(([^;]*)\)|=\s*([^;]*))\s*;/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const name = m[1] ?? m[3];
    const expr = (m[2] ?? m[4] ?? m[5] ?? '').trim();
    if (!name || !expr) continue;
    // One declaration may carry several declarators:
    // `static inline constexpr u16 HTOTAL = 384, HBSTART = 256, HBEND = 0;`
    const [first = '', ...rest] = m[5] !== undefined ? splitArgs(expr) : [expr];
    const declarators: [string, string][] = [[name, first]];
    for (const declarator of rest) {
      const next = /^(\w+)\s*=\s*([\s\S]+)$/.exec(declarator.trim());
      if (next) declarators.push([next[1]!, next[2]!]);
    }
    for (const [declared, value] of declarators) {
      const v = evalExpr(value.trim(), out);
      if (v !== null) out[declared] = v;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// GAME( year, name, parent, machine, input, class, init, monitor, company, fullname, flags )
// CONS/SYST/COMP( year, name, parent, compat, machine, input, class, init, company, fullname, flags )
//   — the SYST family has a COMPAT field where GAME has none, and no MONITOR
//     (orientation is hardcoded ROT0 in gamedrv.h).
// ---------------------------------------------------------------------------

export type GameKind = 'arcade' | 'console' | 'system' | 'computer';

export interface GameDef {
  year: string; name: string; parent: string; machine: string; input: string;
  cls: string; init: string; monitor: string; company: string; fullname: string; flags: string;
  kind: GameKind;
  /** software-compatibility group short-name (CONS/SYST/COMP arg 4); '0' when absent */
  compat: string;
}

const GAME_MACRO_KINDS: Record<string, GameKind> = {
  GAME: 'arcade', GAMEX: 'arcade', GAMEL: 'arcade',
  CONS: 'console', SYST: 'system', COMP: 'computer',
};

export function parseGames(src: string): GameDef[] {
  const out: GameDef[] = [];
  const re = /^\s*(GAME[XL]?|CONS|SYST|COMP)\s*\(/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const kind = GAME_MACRO_KINDS[m[1]];
    const open = src.indexOf('(', m.index);
    const close = matchParen(src, open);
    if (close < 0) continue;
    const args = splitArgs(src.slice(open + 1, close)).map(unquote);
    if (args.length < 10) continue;
    if (kind === 'arcade') {
      out.push({
        year: args[0], name: args[1], parent: args[2], machine: args[3], input: args[4],
        cls: args[5], init: args[6], monitor: args[7], company: args[8], fullname: args[9],
        flags: args.slice(10).join(', '),
        kind, compat: '0',
      });
    } else {
      out.push({
        year: args[0], name: args[1], parent: args[2], compat: args[3],
        machine: args[4], input: args[5], cls: args[6], init: args[7],
        monitor: 'ROT0', company: args[8], fullname: args[9],
        flags: args.slice(10).join(', '),
        kind,
      });
    }
  }
  return out;
}

function unquote(s: string): string {
  const t = s.trim();
  if (t.startsWith('"') && t.endsWith('"')) return t.slice(1, -1);
  return t;
}

// ---------------------------------------------------------------------------
// ROM_START(name) ... ROM_END
// ---------------------------------------------------------------------------

export interface RomLoad {
  file: string; offset: number; size: number; crc: string; sha1: string; reloadOffsets: number[];
  /**
   * Additional destination slices read from later in the same physical ROM.
   * MAME advances the file cursor through ROM_CONTINUE and ROM_IGNORE; Zig
   * Zag uses that to put the first half of each chip in gfx1 and the second
   * half in gfx2.
   */
  continueSegments: { offset: number; size: number; fileOffset: number }[];
  /**
   * Bytes of the physical chip MAME reads past without storing (ROM_IGNORE).
   * Nothing in the machine needs them, but they are part of the chip's shape:
   * without them the file's declared length cannot be reconciled with MAME's
   * own, which is what `-listxml` states and the fact audit compares.
   */
  ignoredBytes?: number;
  /**
   * MAME's own dump status for this chip. `nodump` means no copy of the part
   * exists anywhere (rocnrope's h100.6g PAL: "Schematics obfuscated"), so no
   * ROM set can supply it and MAME leaves the region erased. `baddump` means
   * the bytes are known-imperfect but usable. Without this, an undumped chip
   * is indistinguishable from a ROM set that is simply incomplete.
   */
  status?: 'nodump' | 'baddump';
  /** Bytes copied per group before skipping destination lanes (ROMX_LOAD). */
  groupSize?: number;
  /** Destination bytes skipped after each copied group. */
  skip?: number;
  /** Reverse byte order inside each group (ROM_LOAD16_WORD_SWAP). */
  reverse?: boolean;
  /** Merge each source byte's low nibble into this destination bit position. */
  nibbleShift?: 0 | 4;
}
export interface RomRegionDef {
  tag: string; size: number; flags: string; loads: RomLoad[];
  fills: { offset: number; size: number; value: number }[];
}
export interface RomSetDef { name: string; regions: RomRegionDef[]; }

function maskDisabledIfZero(source: string): string {
  const stack: { parent: boolean; condition: boolean }[] = [];
  let active = true;
  return source.split(/(\n)/).map(part => {
    if (part === '\n') return part;
    const directive = /^\s*#\s*(if|else|endif)\b\s*(.*)$/.exec(part);
    if (directive?.[1] === 'if') {
      const condition = directive[2]!.trim() !== '0';
      stack.push({ parent: active, condition });
      active = active && condition;
    } else if (directive?.[1] === 'else') {
      const frame = stack.at(-1);
      if (frame) active = frame.parent && !frame.condition;
    } else if (directive?.[1] === 'endif') {
      active = stack.pop()?.parent ?? true;
    }
    return active && !directive ? part : ' '.repeat(part.length);
  }).join('');
}

/** Expand source-local helper macros that emit ROM_REGION/ROM_LOAD statements. */
function expandRomMacros(source: string, initial: string): string {
  const macros = new Map<string, { parameters?: string[]; body: string }>();
  const definitions = /^[ \t]*#define\s+(\w+)(?:\(([^)]*)\))?[ \t]+((?:[^\n]*\\\r?\n)*[^\n]*)/gm;
  for (const match of source.matchAll(definitions)) {
    const body = match[3]!.replace(/\\\r?\n/g, '\n').trim();
    if (!/\bROM_[A-Z0-9_]+\b/.test(body)) continue;
    macros.set(match[1]!, {
      ...(match[2] !== undefined
        ? { parameters: match[2].split(',').map(parameter => parameter.trim()) }
        : {}),
      body,
    });
  }
  let expanded = initial;
  for (let pass = 0; pass < 12; pass++) {
    const before = expanded;
    for (const [name, macro] of macros) {
      if (!macro.parameters) {
        expanded = expanded.replace(new RegExp(`\\b${name}\\b`, 'g'), macro.body);
        continue;
      }
      const pattern = new RegExp(`\\b${name}\\s*\\(`, 'g');
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(expanded)) !== null) {
        const open = expanded.indexOf('(', match.index + name.length);
        const close = matchParen(expanded, open);
        if (close < 0) break;
        const args = splitArgs(expanded.slice(open + 1, close));
        let body = macro.body;
        macro.parameters.forEach((parameter, index) => {
          body = body.replace(new RegExp(`\\b${parameter}\\b`, 'g'), args[index] ?? '');
        });
        expanded = expanded.slice(0, match.index) + body + expanded.slice(close + 1);
        pattern.lastIndex = match.index + body.length;
      }
    }
    if (expanded === before) break;
  }
  return expanded;
}

export function parseRomSets(
  src: string,
  consts: Record<string, number> = parseDefines(src),
  strings = parseTextMacros(src).strings,
): RomSetDef[] {
  const out: RomSetDef[] = [];
  const re = /ROM_START\s*\(\s*(\w+)\s*\)([\s\S]*?)ROM_END/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const set: RomSetDef = { name: m[1], regions: [] };
    const body = maskDisabledIfZero(expandRomMacros(src, m[2]));
    const defaultName = /\bROM_DEFAULT_BIOS\s*\(\s*"([^"]+)"\s*\)/.exec(body)?.[1];
    const selectedBios = defaultName === undefined ? 0 : [...body.matchAll(
      /\bROM_SYSTEM_BIOS\s*\(\s*([^,]+),\s*"([^"]+)"/g,
    )].find(entry => entry[2] === defaultName)?.[1];
    if (selectedBios === undefined) throw new Error(`${set.name}: unknown default BIOS ${defaultName}`);
    const defaultIndex = typeof selectedBios === 'number' ? selectedBios : evalExpr(selectedBios, consts);
    if (defaultIndex === null || defaultIndex === undefined) throw new Error(`${set.name}: cannot evaluate default BIOS index`);
    const stmtRe = /(ROM_REGION(?:16_BE|16_LE|32_BE|32_LE|64_BE|64_LE)?|ROM_LOAD(?:16_BYTE|16_WORD(?:_SWAP)?|32_BYTE|32_WORD(?:_SWAP)?|64_BYTE|64_WORD(?:_SWAP)?|_NIB_(?:LOW|HIGH))?|ROMX_LOAD|ROM_RELOAD|ROM_CONTINUE|ROM_IGNORE|ROM_FILL)\s*\(/g;
    let sm: RegExpExecArray | null;
    let region: RomRegionDef | null = null;
    let lastLoad: RomLoad | null = null;
    let fileOffset = 0;
    while ((sm = stmtRe.exec(body)) !== null) {
      const open = body.indexOf('(', sm.index + sm[1].length - 1);
      const close = matchParen(body, open);
      if (close < 0) continue;
      const args = splitArgs(body.slice(open + 1, close));
      const statement = sm[1]!;
      if (statement.startsWith('ROM_REGION')) {
          // romentry.h's ROM_REGION16_BE(length, tag, flags) is ROM_REGION
          // with ROMREGION_16BIT | ROMREGION_BE added to the flags.
          const sized = /^ROM_REGION(16|32|64)_(LE|BE)$/.exec(statement);
          const flags = args[2] ?? '';
          region = {
            size: evalExpr(args[0], consts) ?? 0,
            tag: strings[args[1].trim()] ?? unquote(args[1]),
            flags: sized ? `${flags} | ROMREGION_${sized[1]}BIT | ROMREGION_${sized[2]}` : flags,
            loads: [],
            fills: [],
          };
          set.regions.push(region);
          lastLoad = null;
          fileOffset = 0;
      } else if (statement.startsWith('ROM_LOAD') || statement === 'ROMX_LOAD') {
          if (!region) break;
          const flags = statement === 'ROMX_LOAD'
            ? args.slice(3).join(' | ')
            : args[3] ?? '';
          // ROM_SYSTEM_BIOS index zero is MAME's default unless a machine
          // declares another default. Loading every selectable BIOS in source
          // order would overwrite the real default with the final alternative.
          const bios = /ROM_BIOS\(\s*([^)]+)\s*\)/.exec(flags);
          if (bios && (evalExpr(bios[1]!, consts) ?? 0) !== defaultIndex) {
            lastLoad = null;
            fileOffset = 0;
            continue;
          }
          const crc = /CRC\(([0-9a-fA-F]+)\)/.exec(flags);
          const sha1 = /SHA1\(([0-9a-fA-F]+)\)/.exec(flags);
          lastLoad = {
            file: unquote(args[0]),
            offset: evalExpr(args[1], consts) ?? 0,
            size: evalExpr(args[2], consts) ?? 0,
            crc: crc ? crc[1] : '',
            sha1: sha1 ? sha1[1] : '',
            reloadOffsets: [],
            continueSegments: [],
            ...(/\bNO_DUMP\b/.test(flags)
              ? { status: 'nodump' as const }
              : /\bBAD_DUMP\b/.test(flags)
                ? { status: 'baddump' as const }
                : {}),
          };
          const loadFlags = statement === 'ROMX_LOAD' ? flags : statement;
          const groupSize = /(?:GROUPWORD|(?:16|32|64)_WORD)/.test(loadFlags) ? 2 : 1;
          const skip = statement.includes('16_BYTE') ? 1
            : statement.includes('32_BYTE') ? 3
              : statement.includes('32_WORD') ? 2
                : statement.includes('64_BYTE') ? 7
                  : statement.includes('64_WORD') ? 6
                    : Number(/ROM_SKIP\(\s*(\d+)\s*\)/.exec(loadFlags)?.[1] ?? 0);
          const reverse = /WORD_SWAP|ROM_REVERSE/.test(loadFlags);
          if (groupSize !== 1) lastLoad.groupSize = groupSize;
          if (skip) lastLoad.skip = skip;
          if (reverse) lastLoad.reverse = true;
          if (statement.endsWith('_NIB_LOW')) lastLoad.nibbleShift = 0;
          if (statement.endsWith('_NIB_HIGH')) lastLoad.nibbleShift = 4;
          region.loads.push(lastLoad);
          fileOffset = lastLoad.size;
      } else if (statement === 'ROM_RELOAD') {
          if (lastLoad) lastLoad.reloadOffsets.push(evalExpr(args[0], consts) ?? 0);
      } else if (statement === 'ROM_CONTINUE') {
          if (!lastLoad) break;
          const size = evalExpr(args[1], consts) ?? 0;
          lastLoad.continueSegments.push({
            offset: evalExpr(args[0], consts) ?? 0,
            size,
            fileOffset,
          });
          fileOffset += size;
      } else if (statement === 'ROM_IGNORE') {
          const ignored = evalExpr(args[0], consts) ?? 0;
          fileOffset += ignored;
          if (lastLoad) lastLoad.ignoredBytes = (lastLoad.ignoredBytes ?? 0) + ignored;
      } else if (statement === 'ROM_FILL') {
          if (!region) break;
          region.fills.push({
            offset: evalExpr(args[0], consts) ?? 0,
            size: evalExpr(args[1], consts) ?? 0,
            value: evalExpr(args[2], consts) ?? 0,
          });
      }
    }
    out.push(set);
  }
  const aliases = [...src.matchAll(/^\s*#define\s+rom_(\w+)\s+rom_(\w+)\s*$/gm)];
  for (let pass = 0; pass < aliases.length; pass++) {
    let added = false;
    for (const [, name, original] of aliases) {
      if (out.some(set => set.name === name)) continue;
      const target = out.find(set => set.name === original);
      if (!target) continue;
      out.push({ ...structuredClone(target), name: name! });
      added = true;
    }
    if (!added) break;
  }
  return out;
}

// ---------------------------------------------------------------------------
// address maps: void cls::name(address_map &map) { map(a,b).ram().w(FUNC(x))...; }
// ---------------------------------------------------------------------------

export interface HandlerRef {
  /** driver-state method, or device method */
  method: string;
  /** device class (e.g. namco_06xx_device) when the handler lives on a device */
  deviceClass?: string;
  /** device reference: member (m_foo) or "tag" it was attached to in the map */
  deviceRef?: string;
  /** MAME inline map lambda (lw8/lr8) lowered as a generated handler. */
  inlineParameters?: string;
  inlineBody?: string;
}

export interface AddressRangeDef {
  start: number; end: number; mirror?: number;
  rom?: boolean; ram?: boolean; readonly?: boolean; writeonly?: boolean;
  nopw?: boolean; nopr?: boolean;
  read?: HandlerRef; write?: HandlerRef;
  /** input-port tag from .portr("IN0") / .portw(...) */
  portRead?: string; portWrite?: string;
  /** memory-bank name from .bankr(m_foo) / .bankr("foo") (m_ prefix stripped) */
  bankRead?: string; bankWrite?: string;
  /** Explicit ROM region and byte offset from .region("tag", offset). */
  region?: string; regionOffset?: number;
  share?: string;
  /**
   * `.umask16(0xff00)` and friends: the data lines this range's handler is
   * actually wired to. A narrower-than-bus device only answers on those lanes,
   * and MAME shifts the byte down to the handler's own width.
   */
  umask?: number;
  /** Entry-qualified memory_view mapping, e.g. m_rom_view[0](...). */
  viewTag?: string;
  viewEntry?: number;
  /**
   * `map(...).m("riot", FUNC(mos6532_device::io_map))`: the window is filled by
   * a whole address map the device declares for itself, not by one handler.
   * The map lives in the device's own source, so build.ts expands this into
   * ordinary ranges once it can read that file. An empty `ref` names one of
   * the owning class's own maps instead.
   */
  deviceMap?: { ref: string; className: string; method: string };
  raw: string;
}

export interface AddressMapDef {
  cls: string; name: string; ranges: AddressRangeDef[];
  /** helper maps composed in via `other_map(map);` calls, in statement order */
  calls: string[];
  globalMask?: number;
  unmapHigh?: boolean;
}

export function parseAddressMaps(src: string): AddressMapDef[] {
  const fns = extractFunctionBody(
    src,
    /void\s+(\w+)::(\w+)\(address_map\s*&\s*map(?:\s*,[^)]*)?\)/g,
  );
  return fns.map(({ cls, name, body }) => {
    const ranges: AddressRangeDef[] = [];
    const calls: string[] = [];
    let globalMask: number | undefined;
    let unmapHigh: boolean | undefined;
    for (const stmt of splitStatements(body)) {
      const s = stmt.trim();
      // composition: galaxian_map(address_map &map) { galaxian_map_base(map); ... }
      const call = /^(?:(\w+)::)?(\w+)\(\s*map(?:\s*,[\s\S]*)?\)$/.exec(s);
      if (call) {
        calls.push(call[1] ? `${call[1]}::${call[2]}` : call[2]!);
        continue;
      }
      const mapProp = /^map\.(\w+)\s*\(([^)]*)\)$/.exec(s);
      if (mapProp) {
        if (mapProp[1] === 'global_mask') globalMask = evalExpr(mapProp[2]) ?? undefined;
        if (mapProp[1] === 'unmap_value_high') unmapHigh = true;
        continue;
      }
      const viewCall = /^(m_\w+)\s*\[\s*(\d+)\s*\]\s*\(/.exec(s);
      if (!s.startsWith('map(') && !viewCall) continue;
      const open = s.indexOf('(');
      const close = matchParen(s, open);
      const [startS, endS] = splitArgs(s.slice(open + 1, close));
      const range: AddressRangeDef = {
        start: evalExpr(startS) ?? 0,
        end: evalExpr(endS) ?? 0,
        raw: s,
      };
      if (viewCall) {
        range.viewTag = viewCall[1];
        range.viewEntry = Number(viewCall[2]);
      }
      for (const { method, args } of parseChain(s.slice(close + 1))) {
        switch (method) {
          case 'rom': range.rom = true; break;
          case 'ram': range.ram = true; break;
          case 'readonly': range.readonly = true; break;
          case 'writeonly': range.writeonly = true; break;
          case 'nopw': range.nopw = true; break;
          case 'nopr': range.nopr = true; break;
          case 'mirror': range.mirror = evalExpr(args[0]) ?? undefined; break;
          case 'umask16': case 'umask32': case 'umask64':
            range.umask = evalExpr(args[0]) ?? undefined;
            break;
          // member-ref shares (.share(m_fgvideoram)) normalize to the tag MAME
          // derives from the member name (strip m_)
          case 'share': range.share = unquote(args[0]).replace(/^m_/, ''); break;
          case 'portr': range.portRead = unquote(args[0]); break;
          case 'portw': range.portWrite = unquote(args[0]); break;
          case 'bankr': range.bankRead = unquote(args[0]).replace(/^m_/, ''); break;
          case 'bankw': range.bankWrite = unquote(args[0]).replace(/^m_/, ''); break;
          case 'bankrw': {
            const bank = unquote(args[0]).replace(/^m_/, '');
            range.bankRead = bank;
            range.bankWrite = bank;
            break;
          }
          case 'region':
            range.region = unquote(args[0]);
            range.regionOffset = evalExpr(args[1] ?? '0') ?? 0;
            break;
          // A device's own address map installed into this window.
          case 'm': {
            const func = /FUNC\(\s*(\w+)::(\w+)\s*\)/.exec(args.join(','));
            const ref = args.find(argument => !argument.includes('FUNC('));
            // Without a device argument the window holds one of the owner's
            // own maps: Bomb Jack's `map(0x8000, 0xbfff).m(FUNC(program_map))`.
            if (func) {
              range.deviceMap = {
                ref: ref ? unquote(ref.trim()) : '',
                className: func[1]!,
                method: func[2]!,
              };
            }
            break;
          }
          case 'r': range.read = parseHandlerArgs(args); break;
          case 'w': range.write = parseHandlerArgs(args); break;
          case 'lr8': range.read = parseInlineHandler(args, name, range, 'lr8'); break;
          case 'lw8': range.write = parseInlineHandler(args, name, range, 'lw8'); break;
          case 'rw': {
            // rw(readFunc, writeFunc) or rw(dev, readFunc, writeFunc)
            if (args.length === 2) {
              range.read = parseHandlerArgs([args[0]]);
              range.write = parseHandlerArgs([args[1]]);
            } else {
              range.read = parseHandlerArgs([args[0], args[1]]);
              range.write = parseHandlerArgs([args[0], args[2]]);
            }
            break;
          }
          default: break;
        }
      }
      ranges.push(range);
    }
    return { cls, name, ranges, calls, globalMask, unmapHigh };
  });
}

function parseInlineHandler(
  args: string[],
  mapName: string,
  range: AddressRangeDef,
  kind: 'lr8' | 'lw8',
): HandlerRef | undefined {
  const source = args.join(',').trim().replace(/^NAME\s*\(/, '').replace(/\)\s*$/, '');
  const match = /\[[^\]]*\]\s*\(([^)]*)\)\s*\{([\s\S]*)\}\s*$/.exec(source);
  if (!match) return undefined;
  return {
    method: `__inline_${mapName}_${range.start.toString(16)}_${kind}`,
    inlineParameters: match[1].trim(),
    inlineBody: match[2].trim(),
  };
}

function splitStatements(body: string): string[] {
  const stmts: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === '"') {
      const end = findStringEnd(body, i);
      cur += body.slice(i, end + 1);
      i = end;
    } else if (c === '(') { depth++; cur += c; }
    else if (c === ')') { depth--; cur += c; }
    else if (c === ';' && depth === 0) { stmts.push(cur.trim()); cur = ''; }
    else if (
      c === '\n' &&
      depth === 0 &&
      /^\s*MCFG_[A-Z0-9_]+\s*\([\s\S]*\)\s*$/.test(cur)
    ) {
      stmts.push(cur.trim());
      cur = '';
    }
    else cur += c;
  }
  if (cur.trim()) stmts.push(cur.trim());
  return stmts;
}

/** Parse a `.m1(args).m2(args)...` chain. */
/**
 * One `add_route(output, target, gain[, input])`. A quoted target is a
 * speaker or mixer by tag. `*this` routes a sub-device into the device that
 * owns it (the Williams ADPCM board mixes its YM2151, DAC and OKI into itself);
 * '^' names that owner. `DEVICE_SELF_OWNER` goes one further, to the owner's
 * owner: a Spectrum 128 AY card routes its chip to the AY slot that holds it,
 * and the slot to the speakers. '^^' names that one.
 */
function parseAudioRoute(
  args: readonly string[],
  consts: Record<string, number>,
  raw: string,
  /**
   * The tag a finder names, where the config's class declares it: Sounds
   * Good's `m_dac->add_route(ALL_OUTPUTS, m_dac_filter[0], 1.0)` chains its
   * DAC through three biquads by finder, and dropped, the DAC reached nothing.
   */
  finderTag?: (member: string) => string | undefined,
): NonNullable<DeviceDef['audioRoutes']>[number] | undefined {
  const [output = '', target = '', gain = '', input = ''] = args;
  const parsedGain = evalExpr(gain, consts);
  const parsedInput = input ? evalExpr(input, consts) : null;
  const owned = /^\*\s*this$/.test(target.trim());
  const ownerOwned = target.trim() === 'DEVICE_SELF_OWNER';
  const finder = /^m_\w+(?:\s*\[\s*\d+\s*\])?$/.test(target.trim())
    ? finderTag?.(target.trim().replace(/\s+/g, ''))
    : undefined;
  if ((!target.trim().startsWith('"') && !owned && !ownerOwned && finder === undefined) || parsedGain === null) return undefined;
  return {
    output: output.trim(),
    target: owned ? '^' : ownerOwned ? '^^' : finder ?? unquote(target),
    gain: parsedGain,
    ...(parsedInput !== null ? { input: parsedInput } : {}),
    raw,
  };
}

/** Every `add_route` on a device statement such as `m_ay0->add_route(...).add_route(...)`. */
export function statementAudioRoutes(
  statement: string,
  consts: Record<string, number>,
  finderTag?: (member: string) => string | undefined,
): NonNullable<DeviceDef['audioRoutes']> {
  const at = statement.indexOf('add_route');
  if (at < 0) return [];
  return parseChain(`.${statement.slice(at)}`)
    .filter(chain => chain.method === 'add_route')
    .flatMap(chain => parseAudioRoute(chain.args, consts, statement, finderTag) ?? []);
}

/**
 * The samples a `samples_device::set_samples_names(names)` call loads, read
 * from the array's declaration:
 *
 *   static const char *const zaxxon_sample_names[] = { "*zaxxon", "03", ..., nullptr };
 *
 * A leading `*` entry is no sample but the set the rest are filed under:
 * MAME's altbasename, which -listxml prints as `sampleof`.
 */
export function parseSampleNames(src: string, array: string): { set?: string; names: string[] } | undefined {
  const declaration = new RegExp(
    `\\bconst\\s+char\\s*\\*\\s*const\\s+${array}\\s*\\[\\s*\\]\\s*=\\s*\\{([^}]*)\\}`,
  ).exec(stripComments(src));
  if (!declaration) return undefined;
  const entries = [...declaration[1]!.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(match => match[1]!);
  const set = entries[0]?.startsWith('*') ? entries.shift()!.slice(1) : undefined;
  return { ...(set ? { set } : {}), names: entries };
}

function parseChain(s: string): { method: string; args: string[] }[] {
  const out: { method: string; args: string[] }[] = [];
  let i = 0;
  while (i < s.length) {
    const m = /^\s*\.\s*(\w+)\s*\(/.exec(s.slice(i));
    if (!m) break;
    const open = i + m[0].length - 1;
    const close = matchParen(s, open);
    if (close < 0) break;
    const inner = s.slice(open + 1, close);
    out.push({ method: m[1], args: inner.trim() ? splitArgs(inner) : [] });
    i = close + 1;
  }
  return out;
}

/** args like [FUNC(cls::meth)] or [m_dev, FUNC(dev_class::meth)] or ["tag", FUNC(...)];
 *  templated members (FUNC(m52_state::bgxpos_w<0>)) become method "bgxpos_w_0" */
function parseHandlerArgs(args: string[]): HandlerRef | undefined {
  const funcArg = args.find(a => a.includes('FUNC('));
  if (!funcArg) return undefined;
  const fm = /FUNC\(\s*(?:(\w+)::)?(\w+(?:<[^>]+>)?)\s*\)/.exec(funcArg);
  if (!fm) return undefined;
  const ref: HandlerRef = { method: normalizeTemplatedMethod(fm[2]) };
  if (fm[1]) ref.deviceClass = fm[1];
  const devArg = args.find(a => !a.includes('FUNC('));
  if (devArg) ref.deviceRef = unquote(devArg.trim());
  return ref;
}

/**
 * MAME writes a handler's non-type template argument in whichever radix reads
 * best at the call site: `bgxpos_w<0>` beside `mspacman_disable_decode_r<0x3ff0>`.
 * Normalize a numeric argument to decimal so one specialization has one name and
 * every downstream `_<n>` rule -- source specialization, read/write classification,
 * codegen -- stays a single rule instead of one per radix.
 */
export function normalizeTemplatedMethod(method: string): string {
  return method.replace(/<([^>]+)>/, (_match, argument: string) => {
    const numeric = /^-?(?:0[xX][0-9a-fA-F]+|\d+)$/.exec(argument.trim());
    return numeric
      ? `_${Number(numeric[0])}`
      : `_${argument.replace(/[^A-Za-z0-9_]+/g, '_')}`;
  });
}

// ---------------------------------------------------------------------------
// machine_config functions
// ---------------------------------------------------------------------------

export interface DeviceDef {
  /** device macro type: Z80, LS259, NAMCO_51XX, SCREEN, PALETTE, ... */
  type: string;
  /** resolved tag ("maincpu", "misclatch", ...) */
  tag: string;
  clock: number | null;
  clockExpr?: string;
  /** AS_PROGRAM etc -> address map function name */
  addrMaps: Record<string, string>;
  /** screen raw params if this is a screen with set_raw */
  screenRaw?: { pixclock: number; htotal: number; hbend: number; hbstart: number; vtotal: number; vbend: number; vbstart: number };
  /**
   * The unevaluated `set_raw` arguments.
   *
   * A machine config shared by several games can clock its screen from a state
   * member the game's own class fixes (a2600.cpp drives the raster from
   * `m_xtal`), and that member has no one value at this layer. Keeping the
   * source expressions lets the per-game generator resolve them; without them
   * the pixel clock silently became zero.
   */
  screenRawExpr?: string[];
  /** screen params from the set_refresh_hz/set_size/set_visarea style (consoles: nes.cpp) */
  screenRefreshHz?: number;
  screenSize?: { w: number; h: number };
  screenVisarea?: { x0: number; x1: number; y0: number; y1: number };
  /** VIDEO_UPDATE_* flags passed to screen_device::set_video_attributes. */
  screenVideoAttributes?: string[];
  /** Sound output routes declared with add_route(output, target, gain). */
  audioRoutes?: {
    output: string;
    target: string;
    gain: number;
    input?: number;
    raw: string;
  }[];
  /** A SAMPLES device's set_samples_names array (see parseSampleNames). */
  samples?: { set?: string; names: string[] };
  /** slot devices: NES_CONTROL_PORT(config, m_ctrl1, nes_control_port1_devices, "joypad") */
  slotOptions?: string;
  slotDefault?: string;
  /**
   * A default card named by a string constant of the slot's bus rather than
   * quoted: `SMS_CONTROL_PORT(..., sms_control_port_devices,
   * SMS_CTRL_OPTION_JOYPAD)`, where controllers.cpp defines it as "mspad".
   * The graph resolves it against the bus sources into slotDefault.
   */
  slotDefaultName?: string;
  /**
   * The address a bus slot is configured at, written before its options
   * table: `CBM_IEC_SLOT(config, "iec8", 8, cbm_iec_devices, "c1541")` is
   * the drive a C64 calls device 8.
   */
  slotAddress?: number;
  /** every raw config statement that mentioned this device (for the generator + human) */
  config: string[];
  /** GFXDECODE(config, ..., gfx_name) reference */
  gfxDecodeName?: string;
  /** name of local C++ variable that aliases this device inside the config fn */
  localVar?: string;
}

export interface SoftwareListDef {
  /** config tag, e.g. "cart_list" */
  tag: string;
  /** hash/<name>.xml list name from set_original/set_compatible */
  name: string;
  status: 'original' | 'compatible';
  /** set_filter argument, e.g. "!EXP" */
  filter?: string;
}

export interface MachineConfigDef {
  cls: string; name: string;
  devices: DeviceDef[];
  /** SOFTWARE_LIST(config, ...) declarations (consoles/computers) */
  softwareLists: SoftwareListDef[];
  /** calls to other config helpers on the same class, e.g. galagab() calls galaga() */
  calls: string[];
  /**
   * How many of this config's own devices were declared before each call in
   * `calls`. MAME composes a machine in statement order — Rampage's mono_sg
   * calls its base first and then adds a sound board, while Qix's qix_base
   * creates its main CPU first and calls qix_video last — and the order
   * decides which CPU the frame schedule treats as the primary one.
   */
  callOrders: number[];
  /**
   * statements addressing a device instantiated in a CALLED config
   * (invaders(config) calls mw8080bw_root(config) then does
   * m_maincpu->set_addrmap(AS_IO, ...)) — resolved to the owning device at
   * graph-build time
   */
  patches: { tag: string; addrMaps: Record<string, string>; raw: string }[];
  /** remove_addrmap calls applied to devices inherited from a called config. */
  removedAddrMaps: { tag: string; space: string; raw: string }[];
  /**
   * Devices explicitly removed from a called/base machine configuration.
   * `ownEarlier` marks a removal of a device this config had itself declared
   * before the call; one it declares after (the Mark III removes the Master
   * System's "slot" and adds its own under the tag) stays.
   */
  removedDevices: { tag: string; raw: string; ownEarlier?: true }[];
  /**
   * Driver members the config sets as plain constants (`m_is_mark_iii = true;`),
   * in statement order. MAME runs the config at construction, so each is the
   * member's value before machine_start; a config called first and overridden
   * after (the Mark III calls sms1_ntsc, which sets m_has_bios_full = true,
   * then sets it false) is composed base first.
   */
  memberAssignments?: { member: string; value: number; raw: string }[];
  /**
   * Configuration applied to a device instantiated by a called base config.
   * Kept separate from address-map and gfx-decode patches because these
   * setters change the effective device itself (clock, screen timing and
   * callbacks).
   */
  devicePatches: {
    tag: string;
    config: string[];
    /** Device macro passed config.replace(), e.g. SEGA_315_5098. */
    replacementType?: string;
    clock?: number;
    screenRaw?: DeviceDef['screenRaw'];
    /** A replaced slot's option table and default card ('' for none). */
    slotOptions?: string;
    slotDefault?: string;
    /** `reset_routes` and `add_route` on the patched device, in order. */
    routeEdits?: ('reset' | NonNullable<DeviceDef['audioRoutes']>[number])[];
  }[];
  /** set_info(...) changes to a GFXDECODE device instantiated by a called config. */
  gfxDecodePatches: { tag: string; name: string; raw: string }[];
  raw: string;
}

export interface MemoryBankDef {
  member: string;
  tag: string;
  startEntry: number;
  entries: number;
  region?: string;
  /** Array/member storage allocated by the driver rather than a ROM region. */
  entryMember?: string;
  /** A RAM device whose `pointer()` storage the entries index (`m_ram->pointer()`). */
  device?: string;
  offset: number;
  stride: number;
  /** Entry selects base + ((entry << shift) & region-derived mask). */
  dynamicShift?: number;
  /** Entry the same source function selects after configuring the bank. */
  initialEntry?: number;
  raw: string;
}

export interface InstalledHandlerDef {
  space: string;
  /** `install_ram` installs storage, with no handler (className/method empty). */
  kind: 'read' | 'write' | 'ram';
  /**
   * The storage an `install_ram` hands the space: a RAM device's bytes from an
   * offset on (`m_ram->pointer() + 0x1b00`).
   */
  storage?: { member: string; offset: number };
  /**
   * The expression the space was taken from, when it names one
   * (`m_adpcm_sound->get_cpu()` in `m_adpcm_sound->get_cpu()->space(AS_PROGRAM)`).
   */
  target?: string;
  start: number;
  end: number;
  mirror?: number;
  className: string;
  method: string;
  /** MAME `memory_view` member this install belongs to, if any. */
  viewTag?: string;
  /** The view entry the install was made through (`m_view[0]` is entry 0). */
  viewEntry?: number;
}

/**
 * Whether the statement at `index` is one of several alternatives the running
 * machine chooses between: inside a `switch` (a case), an `else`, or an `if`
 * that has an `else`. A plain guard (`if (m_cartslot && m_cartslot->m_cart)`
 * around the NES's installs) is not a choice and stays static.
 */
function installIsConditional(body: string, index: number): boolean {
  const blank = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, m => ' '.repeat(m.length)).replace(/\/\/[^\n]*/g, m => ' '.repeat(m.length));
  const full = blank(body);
  const text = full.slice(0, index);
  // The block opened at `open` chooses: a switch body, an else, or an if
  // whose closing brace an `else` follows.
  const chooses = (open: number): boolean => {
    const trimmed = text.slice(Math.max(0, open - 400), open).trimEnd();
    if (/\belse$/.test(trimmed)) return true;
    if (!trimmed.endsWith(')')) return false;
    let depth = 0;
    let keyword = '';
    for (let at = trimmed.length - 1; at >= 0; at--) {
      if (trimmed[at] === ')') depth++;
      else if (trimmed[at] === '(' && --depth === 0) { keyword = /\b(if|while|for|switch)\s*$/.exec(trimmed.slice(0, at))?.[1] ?? ''; break; }
    }
    if (keyword === 'switch') return true;
    if (keyword !== 'if') return false;
    let level = 0;
    for (let at = open; at < full.length; at++) {
      if (full[at] === '{') level++;
      else if (full[at] === '}' && --level === 0) return /^\s*else\b/.test(full.slice(at + 1));
    }
    return false;
  };
  const stack: boolean[] = [];
  for (let at = 0; at < text.length; at++) {
    if (text[at] === '{') stack.push(chooses(at));
    else if (text[at] === '}') stack.pop();
  }
  if (stack.some(Boolean)) return true;
  const statementStart = Math.max(text.lastIndexOf(';'), text.lastIndexOf('{'), text.lastIndexOf('}')) + 1;
  return /^(?:else\b|case\b|default\s*:)/.test(text.slice(statementStart).trimStart());
}

/**
 * Address-space handlers installed by a selected driver-init method.
 *
 * These are executable map overrides, not ordinary calls: MAME installs them
 * after machine construction, so generation appends them after the static map
 * and lets the bus's normal last-range-wins semantics apply.
 */
export function parseInstalledHandlers(
  body: string,
  consts: Record<string, number>,
): InstalledHandlerDef[] {
  const installed: InstalledHandlerDef[] = [];
  const spaces = new Map<string, string>();
  for (const declaration of body.matchAll(
    /\baddress_space\s*&\s*(\w+)\s*\([^;]*?(?:->|\.)\s*space\s*\(\s*(AS_\w+)\s*\)\s*\)\s*;/g,
  )) spaces.set(declaration[1]!, declaration[2]!);
  // `space.install_view(start, end, m_view)` declares a MAME memory_view over a
  // window of the space. Its entries are then populated through `m_view[n]`,
  // so the view's own space is what those installs decode into.
  const views = new Map<string, string>();
  for (const declaration of body.matchAll(
    /\b(?:space\s*\(\s*(AS_\w+)\s*\)|(\w+))\s*\.\s*install_view\s*\([^;]*?,\s*(\w+)\s*\)\s*;/g,
  )) {
    const space = declaration[1] ?? spaces.get(declaration[2]!);
    if (space) views.set(declaration[3]!, space);
  }
  const pattern =
    /\b(?:space\s*\(\s*(AS_\w+)\s*\)|(\w+)\s*\[\s*(\d+)\s*\]|(\w+))\s*\.\s*install_(read_handler|write_handler|ram)\s*\(/g;
  // `<target>->space(AS_...)`: the device chain the space belongs to.
  const targetOf = (index: number): string | undefined => {
    const statementStart = Math.max(
      body.lastIndexOf(';', index), body.lastIndexOf('{', index), body.lastIndexOf('}', index),
    ) + 1;
    const statement = body.slice(statementStart, index)
      .replace(/\/\*[\s\S]*?\*\//g, ' ')
      .replace(/\/\/[^\n]*/g, ' ');
    const chain = /([\w>\-()\s.]*?)\s*(?:->|\.)\s*$/.exec(statement)?.[1]?.replace(/\s+/g, '');
    return chain || undefined;
  };
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(body)) !== null) {
    const open = body.indexOf('(', match.index + match[0]!.lastIndexOf('install_'));
    const close = matchParen(body, open);
    if (close < 0) continue;
    // An install a condition chooses is the running machine's to make: the
    // SNES's machine_start installs the cartridge's handlers by
    // `switch (m_cartslot->get_type())`, one board's windows in each case.
    // Taken statically, every case's windows were in the map at once. The
    // board runs machine_start and installs the one the cartridge picks.
    if (installIsConditional(body, match.index)) {
      pattern.lastIndex = close + 1;
      continue;
    }
    const args = splitArgs(body.slice(open + 1, close));
    const text = body.slice(open + 1, close);
    // A delegate names its method either through FUNC() in an address map or
    // through NAME(&class::method) in a hand-built read8sm_delegate.
    const callback = /FUNC\s*\(\s*(\w+)::(\w+)\s*\)/.exec(text) ??
      /NAME\s*\(\s*&\s*(\w+)::(\w+)\s*\)/.exec(text);
    const viewTag = match[2];
    const space = match[1] ?? (viewTag ? views.get(viewTag) : spaces.get(match[4]!));
    const ram = match[5] === 'ram';
    if (!space || (!callback && !ram) || args.length < (ram ? 2 : 3)) continue;
    const target = match[1] ? targetOf(match.index) : undefined;
    const start = evalExpr(args[0]!, consts);
    const end = evalExpr(args[1]!, consts);
    if (start === null || end === null) continue;
    // The long install overload is (start, end, mask, mirror, select,
    // delegate). Preserve the mirror so dynamically installed board I/O is
    // decoded over the same address window as MAME.
    const mirror = args.length >= 6 ? evalExpr(args[3]!, consts) : null;
    const pointer = ram ? /^(m_\w+)\s*->\s*pointer\s*\(\s*\)\s*(?:\+\s*(.+))?$/.exec((args.at(-1) ?? '').trim()) : null;
    const pointerOffset = pointer ? (pointer[2] === undefined ? 0 : evalExpr(pointer[2], consts)) : null;
    installed.push({
      space,
      kind: ram ? 'ram' : match[5] === 'read_handler' ? 'read' : 'write',
      ...(target ? { target } : {}),
      start,
      end,
      ...(!ram && mirror !== null && mirror !== 0 ? { mirror } : {}),
      ...(pointer && pointerOffset !== null ? { storage: { member: pointer[1]!, offset: pointerOffset } } : {}),
      ...(viewTag ? { viewTag, viewEntry: Number(match[3]) } : {}),
      className: callback?.[1] ?? '',
      method: callback?.[2] ?? '',
    });
    pattern.lastIndex = close + 1;
  }
  return installed;
}

/**
 * Parse MAME memory_bank configuration from a machine_start body.
 *
 * A bank may be configured by several calls: `configure_entries` fills a run of
 * equally spaced entries, and `configure_entry` places one entry anywhere. Each
 * call becomes its own definition so a bank whose entries are not one
 * arithmetic run (Ghosts'n Goblins puts entry 4 outside the banked run) stays
 * source-accurate.
 */
export function parseMemoryBanks(
  body: string,
  memberTags: Record<string, string>,
  consts: Record<string, number>,
  /**
   * A device's own start routine names regions relative to itself:
   * `memregion("cpu")` inside the Williams ADPCM board is `adpcm:cpu`.
   */
  regionPrefix = '',
): MemoryBankDef[] {
  const banks: MemoryBankDef[] = [];
  // Numeric locals the calls are written in (`auto ram_entries = m_ram->size()
  // / 0x4000;` once the caller has put in the RAM's configured size), then the
  // loops they configure an array of banks in: the 128K's
  // `for (auto i = 1; i < 4; i++) m_bank_ram[i]->configure_entries(...)`.
  const written = body;
  consts = { ...consts, ...numericLocals(body, consts) };
  body = unrollLiteralLoops(body, consts);
  const call =
    /(?:\b(m_\w+(?:\s*\[\s*\d+\s*\])?)|membank\(\s*"([^"]+)"\s*\))\s*->\s*(configure_entries|configure_entry|set_base)\s*\(/g;
  let match: RegExpExecArray | null;
  while ((match = call.exec(body)) !== null) {
    const open = body.indexOf('(', match.index + match[0]!.lastIndexOf(match[3]!));
    const close = matchParen(body, open);
    if (close < 0) continue;
    const plural = match[3] === 'configure_entries';
    // `set_base(ptr)` is a bank with the one entry it points at.
    const rawArgs = splitArgs(body.slice(open + 1, close));
    const args = match[3] === 'set_base' ? ['0', ...rawArgs] : rawArgs;
    if (args.length !== (plural ? 4 : 2)) continue;
    // A pointer local is reassigned between uses (`rom = memregion("oki")
    // ->base();` after the CPU banks), so an alias is whatever it last held.
    const regionAliases = Object.fromEntries(Object.entries(
      pointerRegionAliases(body.slice(0, match.index)),
    ).map(([name, region]) => [name, deviceRegion(region, regionPrefix)]));
    let source = regionPointer(
      args[plural ? 2 : 1]!,
      regionAliases,
      memberTags,
      consts,
    );
    if (source && regionPrefix && /\bmemregion\(/.test(args[plural ? 2 : 1]!)) {
      source = { ...source, region: deviceRegion(source.region, regionPrefix) };
    }
    // Neo Geo's audio main bank deliberately spans two ROM regions: entry 0
    // is the SM1 audio BIOS when present, entry 1 is the cartridge M1 ROM.
    // A conditional pointer expression otherwise resolves through its `ROM`
    // fallback and silently starts the Z80 on the wrong firmware.
    if (/m_region_audiobios[^?]*\?[^:]*m_region_audiobios\s*->\s*base\s*\(\s*\)/
      .test(args[plural ? 2 : 1]!)) {
      source = { region: 'audiobios', offset: 0 };
    }
    const owned = /^(m_\w+(?:\s*\[\s*(\d+)\s*\])?)(?:\.get\(\))?$/.exec(
      args[plural ? 2 : 1]!.trim(),
    );
    // A RAM device's storage: `m_ram->pointer()`, entries over its bytes.
    const devicePointer = /^(m_\w+)\s*->\s*pointer\s*\(\s*\)\s*(?:\+\s*(.+))?$/.exec(
      args[plural ? 2 : 1]!.trim(),
    );
    const device = devicePointer && memberTags[devicePointer[1]!]
      ? { tag: memberTags[devicePointer[1]!]!.replace(/^:/, ''), offset: evalExpr(devicePointer[2] ?? '0', consts) }
      : undefined;
    const startEntry = evalExpr(args[0]!, consts);
    const entries = plural ? evalExpr(args[1]!, consts) : 1;
    const stride = plural ? evalExpr(args[3]!, consts) : 0;
    if ((!source && !owned && !device) || startEntry === null || entries === null || stride === null) continue;
    if (device && device.offset === null) continue;
    const member = match[1]?.replace(/\s+/g, '') ?? match[2]!;
    const tag = match[2] ?? memberTags[member] ?? member.replace(/^m_/, '');
    // A bank that powers on anywhere but its first configured entry says so in
    // the same function: `membank("bank1")->set_entry(1)`. Without it Ms.
    // Pac-Man boots into the plain Pac-Man half of its ROM.
    const selected = new RegExp(
      String.raw`(?:\b${member.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}` +
      String.raw`|membank\(\s*"${tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\s*\))` +
      String.raw`\s*->\s*set_entry\s*\(`,
    ).exec(body);
    const selectedOpen = selected ? selected.index + selected[0].length - 1 : -1;
    const selectedClose = selected ? matchParen(body, selectedOpen) : -1;
    const initialEntry = selectedClose > 0
      ? evalExpr(body.slice(selectedOpen + 1, selectedClose), consts)
      : null;
    banks.push({
      member,
      tag,
      startEntry,
      entries,
      ...(initialEntry === null ? {} : { initialEntry }),
      ...(source ? { region: source.region, offset: source.offset } : device ? {
        device: device.tag,
        offset: device.offset!,
      } : {
        entryMember: owned![1]!.replace(/\s+/g, ''),
        offset: Number(owned![2] ?? 0),
      }),
      stride,
      raw: body.slice(match.index, close + 1).trim(),
    });
    call.lastIndex = close + 1;
  }
  if (/m_bank_audio_cart\s*\[\s*region\s*\]\s*->\s*configure_entry\s*\(\s*bank\s*,\s*&ROM\s*\[\s*bank_address\s*\]\s*\)/.test(written)) {
    for (const [tag, shift] of [
      ['audio_f000', 11], ['audio_e000', 12], ['audio_c000', 13], ['audio_8000', 14],
    ] as const) {
      banks.push({
        member: tag,
        tag,
        startEntry: 0,
        entries: 256,
        region: pointerRegionAliases(written).ROM ?? 'cslot1:audiocpu',
        offset: 0x10000,
        stride: 0,
        dynamicShift: shift,
        raw: 'm_bank_audio_cart[region]->configure_entry(bank, &ROM[bank_address])',
      });
    }
  }
  return banks;
}

/**
 * A function's scalar locals whose initializers fold to a number:
 * `auto ram_entries = 131072 / 0x4000;`. Later ones may use earlier ones.
 */
function numericLocals(body: string, consts: Record<string, number>): Record<string, number> {
  const locals: Record<string, number> = {};
  const declaration =
    /\b(?:const\s+)?(?:auto|int|unsigned(?:\s+int)?|u8|u16|u32|uint8_t|uint16_t|uint32_t|size_t|offs_t)\s+(\w+)\s*=\s*([^;{}]+);/g;
  for (const match of body.matchAll(declaration)) {
    const value = evalExpr(match[2]!, { ...consts, ...locals });
    if (value !== null) locals[match[1]!] = value;
  }
  return locals;
}

/**
 * Unroll `for (auto i = a; i < b; i++) statement` loops whose bounds fold to
 * numbers, so each iteration's calls read as the literal ones they are.
 */
function unrollLiteralLoops(body: string, consts: Record<string, number>): string {
  const loop =
    /\bfor\s*\(\s*(?:auto|int|unsigned(?:\s+int)?|u8|u32|size_t)\s+(\w+)\s*=\s*([^;]+);\s*(\w+)\s*(<=|<)\s*([^;]+);\s*(?:\+\+\s*(\w+)|(\w+)\s*\+\+)\s*\)/g;
  let out = '';
  let last = 0;
  for (const match of body.matchAll(loop)) {
    const variable = match[1]!;
    if (match[3] !== variable || (match[6] ?? match[7]) !== variable || match.index < last) continue;
    const from = evalExpr(match[2]!, consts);
    const bound = evalExpr(match[5]!, consts);
    if (from === null || bound === null) continue;
    const to = match[4] === '<=' ? bound + 1 : bound;
    if (to - from > 64) continue;
    let start = match.index + match[0].length;
    while (/\s/.test(body[start] ?? '')) start++;
    let end: number;
    let statement: string;
    if (body[start] === '{') {
      const inner = braceBody(body, start);
      if (inner === undefined) continue;
      statement = inner;
      end = start + inner.length + 2;
    } else {
      end = body.indexOf(';', start);
      if (end < 0) continue;
      statement = body.slice(start, ++end);
    }
    const name = new RegExp(`\\b${variable}\\b`, 'g');
    const unrolled = Array.from({ length: Math.max(0, to - from) }, (_, index) =>
      statement.replace(name, String(from + index))).join('\n');
    out += body.slice(last, match.index) + unrolled;
    last = end;
  }
  return out + body.slice(last);
}

/** Local pointers aliasing a region base: `uint8_t *rombase = memregion(...)`. */
/** A region a device names relative to itself; a leading `:` is absolute. */
function deviceRegion(region: string, prefix: string): string {
  if (region.startsWith(':')) return region.slice(1);
  return prefix ? `${prefix}:${region}` : region;
}

function pointerRegionAliases(body: string): Record<string, string> {
  const aliases: Record<string, string> = {};
  const re =
    /\b(?:(?:const\s+)?(?:uint8_t|u8|char)\s*\*\s*)?(\w+)\s*=\s*memregion\(\s*"([^"]+)"\s*\)\s*->\s*base\(\)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(body)) !== null) aliases[match[1]!] = match[2]!;
  // A region object rather than its bytes, read through `->base()` (keyed
  // with the arrow so a bare use of the name never resolves to it).
  for (const region of body.matchAll(/\bmemory_region\s*\*\s*(\w+)\s*=\s*memregion\(\s*"([^"]+)"\s*\)/g)) {
    aliases[`${region[1]}->`] = region[2]!;
  }
  const audio = /\b(?:uint8_t|u8)\s*\*\s*(\w+)\s*=\s*[^;]*\bget_audio_base\s*\(\s*\)[^;]*;/.exec(body);
  if (audio) aliases[audio[1]!] = 'cslot1:audiocpu';
  const program = /\b(?:uint8_t|u8)\s*\*\s*(\w+)\s*=\s*[^;]*\bget_rom_base\s*\(\s*\)[^;]*;/.exec(body);
  if (program) aliases[program[1]!] = 'cslot1:maincpu';
  return aliases;
}

/**
 * Resolve a bank base expression to a region and byte offset. MAME writes these
 * as `memregion("r")->base() + n`, `&alias[n]` or `alias + n`.
 */
function regionPointer(
  expression: string,
  aliases: Record<string, string>,
  memberTags: Record<string, string>,
  consts: Record<string, number>,
): { region: string; offset: number } | undefined {
  const text = expression.trim();
  const conditionalAlias = /:\s*(\w+)\s*\)?$/.exec(text);
  if (conditionalAlias && aliases[conditionalAlias[1]!]) {
    return { region: aliases[conditionalAlias[1]!]!, offset: 0 };
  }
  const direct = /^memregion\(\s*"([^"]+)"\s*\)\s*->\s*base\(\)\s*(?:\+\s*(.+))?$/.exec(text);
  if (direct) {
    const offset = evalExpr(direct[2] ?? '0', consts);
    return offset === null ? undefined : { region: direct[1]!, offset };
  }
  const member = /^(m_\w+)\s*->\s*base\(\)\s*(?:\+\s*(.+))?$/.exec(text);
  // `memory_region *rom = memregion("maincpu");` then `rom->base() + 0x10000`.
  const regionLocal = /^(\w+)\s*->\s*base\(\)\s*(?:\+\s*(.+))?$/.exec(text);
  if (regionLocal && aliases[`${regionLocal[1]}->`]) {
    const offset = evalExpr(regionLocal[2] ?? '0', consts);
    return offset === null ? undefined : { region: aliases[`${regionLocal[1]}->`]!, offset };
  }
  if (member && memberTags[member[1]!]) {
    const offset = evalExpr(member[2] ?? '0', consts);
    return offset === null
      ? undefined
      : { region: memberTags[member[1]!]!.replace(/^:/, ''), offset };
  }
  const indexed = /^&\s*(\w+)\s*\[\s*(.+?)\s*\]$/.exec(text);
  if (indexed && aliases[indexed[1]!]) {
    const offset = evalExpr(indexed[2]!, consts);
    return offset === null ? undefined : { region: aliases[indexed[1]!]!, offset };
  }
  const added = /^(\w+)\s*(?:\+\s*(.+))?$/.exec(text);
  if (added && aliases[added[1]!]) {
    const offset = evalExpr(added[2] ?? '0', consts);
    return offset === null ? undefined : { region: aliases[added[1]!]!, offset };
  }
  return undefined;
}

/**
 * Parse `m_foo(*this, "tag")` from state-class constructor initializer lists.
 *
 * MAME's array finders take a printf format and a starting index instead —
 * `m_ym(*this, "ym%u", 1)` names the devices `ym1` and `ym2`. Those elements are
 * referenced as `m_ym[0]`/`m_ym[1]` in the machine config while the address map
 * uses the formatted tags, so both spellings are recorded here.
 */
export function parseMemberTags(src: string, strings = parseTextMacros(src).strings): Record<string, string> {
  const out: Record<string, string> = {};
  const counts = arrayFinderCounts(src);
  // Finder arrays built in braces, one per outer element:
  // `m_filter{{*this, "filter.0.%u", 0U}, {*this, "filter.1.%u", 0U}}`.
  for (const braced of src.matchAll(/\bm_(\w+)\s*\{((?:\s*\{\s*\*this\s*,[^{}]*\}\s*,?)+)\s*\}/g)) {
    const member = `m_${braced[1]}`;
    const count = counts[member];
    [...braced[2]!.matchAll(/\{\s*\*this\s*,\s*("[^"]+"|\w+)\s*(?:,\s*('?[\w']+'?)\s*)?\}/g)].forEach((inner, outer) => {
      const format = inner[1]!.startsWith('"') ? unquote(inner[1]!) : strings[inner[1]!];
      if (format === undefined) return;
      if (inner[2] === undefined || !/%[-0-9.]*[a-z]/i.test(format) || !count) {
        out[`${member}[${outer}]`] = format;
        return;
      }
      for (let index = 0; index < count; index++) out[`${member}[${outer}][${index}]`] = formatFinderTag(format, inner[2]!, index);
    });
  }
  const re = /m_(\w+)\(\*this,\s*("[^"]+"|\w+)(?:\s*,\s*('?[\w']+'?)\s*)?\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const member = `m_${m[1]}`;
    const format = m[2].startsWith('"') ? unquote(m[2]) : strings[m[2]];
    if (format === undefined) continue;
    const start = m[3];
    out[member] = format;
    if (start === undefined || !/%[-0-9.]*[a-z]/i.test(format)) continue;
    const count = counts[member];
    if (!count) continue;
    for (let index = 0; index < count; index++) {
      out[`${member}[${index}]`] = formatFinderTag(format, start, index);
    }
  }
  return out;
}

/**
 * The same finder tags, qualified by the class whose constructor binds them
 * (`c1541_device_base::m_maincpu` -> `ucd5`).
 *
 * Two classes composed into one machine may give one member name two tags: a
 * C64's `m_maincpu` is its 6510 ("u7") and the 1541 it hosts calls its own
 * 6502 `m_maincpu` too ("ucd5"). A config resolves its finders against its
 * own class first, so neither steals the other's device.
 */
export function parseClassMemberTags(src: string, strings = parseTextMacros(src).strings): Record<string, string> {
  const out: Record<string, string> = {};
  // Both spellings of the parameter: Taito's 68705 interfaces write
  // `machine_config const &mconfig`, and missing them credited the interface's
  // own `m_mcu(*this, "mcu")` to the driver class, whose `m_mcu` is "bmcu".
  const constructors = [...src.matchAll(/\b(\w+)(?:::\1)?\s*\(\s*(?:const\s+machine_config|machine_config\s+const)\s*&/g)]
    .map(match => ({ index: match.index!, cls: match[1]! }));
  const re = /m_(\w+)\(\*this,\s*("[^"]+"|\w+\s*"[^"]*"|\w+)(?:\s*,\s*('?[\w']+'?)\s*)?\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    // A tag macro pasted to a literal names a device under another one: the
    // 1541's `m_floppy(*this, C64H156_TAG":0:525ssqd")`.
    const pasted = /^(\w+)\s*"([^"]*)"$/.exec(m[2]);
    const format = pasted
      ? (strings[pasted[1]!] !== undefined ? `${strings[pasted[1]!]}${pasted[2]}` : undefined)
      : m[2].startsWith('"') ? unquote(m[2]) : strings[m[2]];
    if (format === undefined || m[3] !== undefined) continue;
    let owner: string | undefined;
    for (const constructor of constructors) {
      if (constructor.index > m.index) break;
      owner = constructor.cls;
    }
    if (owner) out[`${owner}::m_${m[1]}`] = format;
  }
  return out;
}

/**
 * Element count of each finder-array declaration. Device arrays use
 * `<Type, N>`, while memory-bank arrays use `<N>`.
 */
/**
 * Names declared by `GFXDECODE_START(<name>)` in the parsed source.
 *
 * Memoised per source string: the device loop asks once per instantiation and
 * a combined driver source is megabytes long.
 */
let gfxDecodeTableNameSource: string | undefined;
let gfxDecodeTableNameSet = new Set<string>();

function gfxDecodeTableNames(src: string): Set<string> {
  if (gfxDecodeTableNameSource === src) return gfxDecodeTableNameSet;
  const names = new Set<string>();
  for (const match of src.matchAll(/\bGFXDECODE_START\s*\(\s*(\w+)\s*\)/g)) {
    names.add(match[1]!);
  }
  gfxDecodeTableNameSource = src;
  gfxDecodeTableNameSet = names;
  return names;
}

function arrayFinderCounts(src: string): Record<string, number> {
  const counts: Record<string, number> = {};
  // An array of finder arrays counts its inner dimension: timeplt_a.h's
  // `required_device_array<filter_rc_device, 3> m_filter[2];`.
  const re = /\b(?:required|optional)_\w*array\s*<([^<>]*)>\s+(m_\w+)\s*(?:\[\s*\d+\s*\])?\s*;/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const args = splitArgs(m[1]!);
    const count = Number(args.at(-1)?.replace(/[uUlL]+$/g, ''));
    if (Number.isFinite(count)) counts[m[2]!] = count;
  }
  return counts;
}

/** MAME formats array-finder tags with string_format(format, start + index). */
function formatFinderTag(format: string, start: string, index: number): string {
  const character = /^'(.)'$/.exec(start);
  return format.replace(/%[-0-9.]*([a-z])/i, (_match, conversion: string) => {
    if (conversion === 'c' || character) {
      const base = character
        ? character[1].charCodeAt(0)
        : Number(start.replace(/[uUlL]+$/g, ''));
      return String.fromCharCode(base + index);
    }
    return String(Number(start.replace(/[uUlL]+$/g, '')) + index);
  });
}

const DEVICE_MACRO_RE = /^(?:[\w]+\s+)?(?:&?\s*(\w+)\s*\(\s*)?([A-Z_][A-Z0-9_]{1,})\s*\(\s*config\s*,\s*([^,)]+)\s*(?:,\s*([^;]+?))?\)\s*\)?/;

/** The text between a brace at `open` and its partner, or undefined. */
function braceBody(text: string, open: number): string | undefined {
  let depth = 0;
  for (let index = open; index < text.length; index++) {
    if (text[index] === '{') depth++;
    else if (text[index] === '}' && --depth === 0) return text.slice(open + 1, index);
  }
  return undefined;
}

/**
 * `rectangle cls::fn() { return { l, r, t, b }; }` for `fn` on `cls` or the
 * nearest base that defines it: a rectangle the driver computes in a member
 * at configuration time (the Spectrum's `get_screen_area`).
 */
function memberRectangle(src: string, cls: string, fn: string): string[] | undefined {
  for (let owner: string | undefined = cls, depth = 0; owner && depth < 8; depth++) {
    const definition = new RegExp(`\\brectangle\\s+${owner}::${fn}\\s*\\(\\s*\\)\\s*\\{\\s*return\\s*\\{`).exec(src);
    if (definition) {
      const inner = braceBody(src, definition.index + definition[0].length - 1);
      const parts = inner === undefined ? [] : splitArgs(inner).map(part => part.trim());
      return parts.length === 4 ? parts : undefined;
    }
    owner = new RegExp(`\\bclass\\s+${owner}\\s*(?:final\\s*)?:\\s*public\\s+(\\w+)`).exec(src)?.[1];
  }
  return undefined;
}

/**
 * A rectangle expression's four edges (min_x, max_x, min_y, max_y), with
 * `fn().left()`-style reads of a member rectangle folded to its edges.
 */
function rectangleEdges(expr: string, body: string, cls: string, src: string): string[] | undefined {
  const id = expr.trim();
  let parts: string[] | undefined;
  const local = /^\w+$/.test(id)
    ? new RegExp(`\\brectangle\\s+${id}\\s*=?\\s*\\{`).exec(body)
    : null;
  if (local) {
    const inner = braceBody(body, local.index + local[0].length - 1);
    parts = inner === undefined ? undefined : splitArgs(inner).map(part => part.trim());
  } else {
    const call = /^(\w+)\s*\(\s*\)$/.exec(id);
    parts = call ? memberRectangle(src, cls, call[1]!) : undefined;
  }
  if (parts?.length !== 4) return undefined;
  const edge = { left: 0, right: 1, top: 2, bottom: 3 } as const;
  return parts.map(part => part.replace(
    /\b(\w+)\s*\(\s*\)\s*\.\s*(left|right|top|bottom|width|height)\s*\(\s*\)/g,
    (whole, fn: string, accessor: string) => {
      const member = memberRectangle(src, cls, fn);
      if (!member) return whole;
      if (accessor === 'width') return `((${member[1]}) - (${member[0]}) + 1)`;
      if (accessor === 'height') return `((${member[3]}) - (${member[2]}) + 1)`;
      return `(${member[edge[accessor as keyof typeof edge]]})`;
    }));
}

/**
 * A config-time rectangle expression as its four edges (min_x, max_x, min_y,
 * max_y), evaluated: `get_screen_area()`, or a `rectangle` local of the
 * config body. Undefined when it is not one.
 */
export function evaluateRectangle(
  expr: string,
  body: string,
  cls: string,
  src: string,
  consts: Record<string, number>,
): [number, number, number, number] | undefined {
  const edges = rectangleEdges(expr, body, cls, src);
  const values = edges?.map(edge => evalExpr(edge, consts));
  return values && values.every((value): value is number => value !== null)
    ? values as [number, number, number, number]
    : undefined;
}

/**
 * MAME's `set_raw(xtal, htotal, vtotal, rectangle visarea)` is
 * `set_raw(xtal, htotal, visarea.left(), visarea.right() + 1, vtotal,
 * visarea.top(), visarea.bottom() + 1)`; any other argument list is returned
 * as it was.
 */
function expandRectangleSetRaw(args: string[], body: string, cls: string, src: string): string[] {
  if (args.length !== 4) return args;
  const edges = rectangleEdges(args[3]!, body, cls, src);
  if (!edges) return args;
  return [args[0]!, args[1]!, edges[0]!, `(${edges[1]}) + 1`, args[2]!, edges[2]!, `(${edges[3]}) + 1`]
    .map(value => value.trim());
}

/**
 * A core's named map setters, read from its header: MAME's Z80 spells
 * `set_memory_map`, `set_m1_map` and `set_io_map` as one-line forwarders,
 * `template <typename... T> void set_m1_map(T &&... args) { set_addrmap(AS_OPCODES, std::forward<T>(args)...); }`.
 */
export function parseAddrMapForwarders(src: string): Record<string, string> {
  const forwarders: Record<string, string> = {};
  for (const match of stripComments(src).matchAll(
    /template\s*<\s*typename\s*\.\.\.\s*(\w+)\s*>\s*void\s+(\w+)\s*\(\s*\1\s*&&\s*\.\.\.\s*(\w+)\s*\)\s*\{\s*set_addrmap\s*\(\s*(AS_\w+)\s*,\s*std::forward\s*<\s*\1\s*>\s*\(\s*\3\s*\)\s*\.\.\.\s*\)\s*;\s*\}/g,
  )) forwarders[match[2]!] ??= match[4]!;
  return forwarders;
}

/** A forwarder call, spelled as the `set_addrmap` it forwards to. */
export function expandAddrMapForwarders(
  statement: string,
  forwarders: Readonly<Record<string, string>>,
): string {
  const names = Object.keys(forwarders);
  if (!names.length) return statement;
  return statement.replace(
    new RegExp(`(->|\\.)\\s*(${names.join('|')})\\s*\\(`, 'g'),
    (_, access: string, name: string) => `${access}set_addrmap(${forwarders[name]}, `,
  );
}

export function parseMachineConfigs(
  src: string,
  memberTags: Record<string, string>,
  consts: Record<string, number>,
  helpers: readonly { className: string; name: string; parameters: string; body: string }[] = [],
  addrMapForwarders: Readonly<Record<string, string>> = {},
): MachineConfigDef[] {
  const tagConstants = parseTextMacros(src).strings;
  const fns = extractFunctionBody(src, /void\s+(\w+)::(\w+)\(machine_config\s*&\s*config\)/g);
  return fns.map(({ cls, name, body }) => {
    const cfg: MachineConfigDef = {
      cls,
      name,
      devices: [],
      softwareLists: [],
      calls: [],
      callOrders: [],
      patches: [],
      removedAddrMaps: [],
      removedDevices: [],
      devicePatches: [],
      gfxDecodePatches: [],
      raw: body.trim(),
    };
    const byRef = new Map<string, DeviceDef>(); // m_member, "tag", or localVar -> device
    const resolveTag = (ref: string): string => {
      const r = ref.trim();
      // A leading ':' is MAME's absolute-tag syntax, not part of the device
      // name or its ROM region (TRACKFLD_AUDIO exposes ":audiocpu").
      if (r.startsWith('"')) return unquote(r).replace(/^:/, '');
      // A tag macro and a literal pasted together (C64H156_TAG":0", the
      // 1541's floppy connector under its gate array).
      const pasted = /^(\w+)\s*"([^"]*)"$/.exec(r);
      if (pasted && tagConstants[pasted[1]!] !== undefined) {
        return `${tagConstants[pasted[1]!]}${pasted[2]}`.replace(/^:/, '');
      }
      return (memberTags[`${cls}::${r}`] ?? memberTags[r] ?? tagConstants[r] ?? r.replace(/^m_/, '')).replace(/^:/, '');
    };
    // Only a finder the class declares names a route target; anything else
    // stays unresolved rather than guessed from its spelling.
    const finderTag = (member: string): string | undefined => {
      const tag = memberTags[`${cls}::${member}`] ?? memberTags[member];
      return tag === undefined ? undefined : tag.replace(/^:/, '');
    };

    const expandHelper = (statement: string, depth = 0): string[] => {
      const deviceHelper = expandDeviceHelper(statement, depth);
      if (deviceHelper) return deviceHelper;
      const call = /^(?:(\w+)::)?(\w+)\s*\(\s*config\s*,([\s\S]*)\)$/.exec(statement.trim());
      // An unqualified call names a member of this class or of a base class
      // (calorie_state calls bombjack_state::bombjack_base); take it only when
      // exactly one class declares a helper of that name.
      const named = call ? helpers.filter(candidate => candidate.name === call[2] &&
        (call[1] ? candidate.className === call[1] : true)) : [];
      const helper = call && (named.find(candidate => candidate.className === cls) ??
        (named.length === 1 ? named[0] : undefined));
      if (!call || !helper) return [statement];
      if (depth >= 8) throw new Error(`recursive machine-config helper ${helper.className}::${call[2]}`);
      const parameters = splitArgs(helper.parameters).map(parameter => /([\w]+)\s*$/.exec(parameter)?.[1]);
      const args = ['config', ...splitArgs(call[3]!)];
      if (parameters.length !== args.length || parameters.some(parameter => !parameter)) {
        throw new Error(`unsupported machine-config helper arguments: ${statement}`);
      }
      const bindings = new Map(parameters.map((parameter, index) => [parameter!, args[index]!]));
      // Forwarding only changes the C++ value category, not the device tag.
      const forwarded = stripComments(helper.body).replace(/std::forward\s*<\w+>\s*\(\s*(\w+)\s*\)/g, '$1');
      const expanded = forwarded.replace(/"(?:[^"\\]|\\.)*"|\b\w+\b/g, token => bindings.get(token) ?? token);
      return splitStatements(expanded).flatMap(child => expandHelper(child, depth + 1));
    };
    // A member that configures the one device it is handed, called with that
    // device: `screen_sms_ntsc_raw_params(*m_main_scr, XTAL(10'738'635)/2)`.
    // The device parameter becomes the caller's finder (`screen.set_raw(...)`
    // reads as `m_main_scr->set_raw(...)`) and every other parameter its
    // argument, so the statements land as if the caller had written them.
    function expandDeviceHelper(statement: string, depth: number): string[] | undefined {
      const call = /^(?:(\w+)::)?(\w+)\s*\(([\s\S]*)\)$/.exec(statement.trim());
      if (!call) return undefined;
      const named = helpers.filter(candidate => candidate.name === call[2] &&
        /^\w+_device\s*&/.test(candidate.parameters) &&
        (call[1] ? candidate.className === call[1] : true));
      const helper = named.find(candidate => candidate.className === cls) ??
        (named.length === 1 ? named[0] : undefined);
      if (!helper) return undefined;
      if (depth >= 8) throw new Error(`recursive machine-config helper ${helper.className}::${call[2]}`);
      const parameters = splitArgs(helper.parameters).map(parameter => /([\w]+)\s*$/.exec(parameter)?.[1]);
      const args = splitArgs(call[3]!).map(arg => arg.trim());
      if (parameters.length !== args.length || parameters.some(parameter => !parameter)) {
        throw new Error(`unsupported machine-config helper arguments: ${statement}`);
      }
      const device = /^\*?\s*(m_\w+(?:\s*\[\s*\d+\s*\])?|"[^"]*")$/.exec(args[0]!)?.[1];
      if (!device) throw new Error(`unsupported machine-config helper device argument: ${statement}`);
      const deviceParameter = parameters[0]!;
      const bindings = new Map(parameters.slice(1).map((parameter, index) => [parameter!, `(${args[index + 1]!})`]));
      const forwarded = stripComments(helper.body).replace(/std::forward\s*<\w+>\s*\(\s*(\w+)\s*\)/g, '$1');
      const expanded = forwarded
        .replace(new RegExp(`\\b${deviceParameter}\\s*(?:\\.|->)`, 'g'), `${device}->`)
        .replace(/"(?:[^"\\]|\\.)*"|\b\w+\b/g, token => bindings.get(token) ?? token);
      return splitStatements(expanded).flatMap(child => expandHelper(child, depth + 1));
    }
    const statements = splitStatements(body).flatMap(statement => expandHelper(statement));
    // MAME occasionally instantiates a finder array in a small counted loop
    // instead of spelling out each device (Mario's four sound latches). Expand
    // those declarations into the same source forms handled below.
    for (const loop of body.matchAll(
      /for\s*\(\s*int\s+(\w+)\s*=\s*0\s*;\s*\1\s*<\s*(\d+)\s*;\s*\1\+\+\s*\)\s*([A-Z_][A-Z0-9_]{1,})\s*\(\s*config\s*,\s*(m_\w+)\s*\[\s*\1\s*\]\s*\)\s*;/g,
    )) {
      const count = Number(loop[2]);
      for (let index = 0; index < count; index++) {
        statements.push(`${loop[3]}(config, ${loop[4]}[${index}])`);
      }
    }
    // And over a finder array by reference, each element configured alike:
    // timeplt_a.cpp's `for (required_device<filter_rc_device> &filter :
    // m_filter[0]) FILTER_RC(config, filter).add_route(ALL_OUTPUTS, "mono", 1.0);`.
    // The elements are the finder tags the array's constructor names.
    for (const loop of stripComments(body).matchAll(
      /for\s*\(\s*(?:(?:required|optional)_device\s*<[^<>]*>|auto)\s*&\s*(\w+)\s*:\s*(m_\w+(?:\s*\[\s*\d+\s*\])?)\s*\)\s*([^;{}]+;)/g,
    )) {
      const array = loop[2]!.replace(/\s+/g, '');
      const elements = Object.keys(memberTags)
        .map(key => key.replace(/^\w+::/, ''))
        .filter(key => key.startsWith(`${array}[`) && /^\[\d+\]$/.test(key.slice(array.length)));
      for (const element of [...new Set(elements)].sort((a, b) => Number(/\d+(?=\]$)/.exec(a)![0]) - Number(/\d+(?=\]$)/.exec(b)![0]))) {
        statements.push(...splitStatements(loop[3]!.replace(new RegExp(`\\b${loop[1]}\\b`, 'g'), element)).flatMap(child => expandHelper(child)));
      }
    }
    for (const stmt of statements) {
      // A tag setter handed a finder takes that finder's tag, as MAME's
      // `set_tag(finder)` does: System 1's `z80.set_decrypted_tag(
      // m_decrypted_opcodes)` names the share the 315-5177 decrypts into.
      const s = expandAddrMapForwarders(stmt.trim(), addrMapForwarders)
        .replace(/(\.\s*set_\w*tag\s*\(\s*)(m_\w+)(\s*\))/, (whole, open: string, member: string, close: string) => {
          const tag = finderTag(member);
          return tag === undefined ? whole : `${open}":${tag}"${close}`;
        });
      if (!s) continue;

      // Derived configurations remove inherited devices by tag.  This must be
      // composed before executable hardware is selected; retaining the base
      // device changes nullable-finder branches in driver handlers (System 1
      // selects its PIO rather than the removed 8255, for example).
      // A driver member set to a constant, `m_has_jpn_sms_cart_slot = true`.
      const memberAssignment = /^(m_\w+)\s*=\s*([^=].*)$/.exec(s);
      if (memberAssignment) {
        const text = memberAssignment[2]!.trim();
        const value = text === 'true' ? 1 : text === 'false' ? 0 : evalExpr(text, consts);
        if (value !== null && Number.isFinite(value)) {
          (cfg.memberAssignments ??= []).push({ member: memberAssignment[1]!, value, raw: s });
          continue;
        }
      }

      const deviceRemoval = /^config\.device_remove\(\s*"([^"]+)"\s*\)$/.exec(s);
      if (deviceRemoval) {
        const tag = deviceRemoval[1]!.replace(/^:/, '');
        cfg.removedDevices.push({
          tag,
          raw: s,
          ...(cfg.devices.some(device => device.tag === tag) ? { ownEarlier: true as const } : {}),
        });
        continue;
      }

      // A derived machine config can replace a device instantiated by its
      // base config.  MAME spells this as a normal device macro whose first
      // argument is config.replace(), often wrapped in a local reference:
      //   segacrpt_z80_device &z80(SEGA_315_5098(
      //     config.replace(), m_maincpu, MASTER_CLOCK / 5));
      // It is not a second device; preserve the effective type/clock as an
      // inherited-device patch and let the per-game graph apply it.
      const replacementHead = /^(?:\w+(?:_device)?\s*&\s*(\w+)\s*\(\s*)?\b([A-Z_][A-Z0-9_]{1,})\s*\(\s*config\.replace\(\)\s*,/.exec(s);
      const replacementOpen = replacementHead ? s.indexOf('(', s.indexOf(replacementHead[2]!) + replacementHead[2]!.length - 1) : -1;
      const replacementArgs = replacementOpen >= 0
        ? splitArgs(s.slice(replacementOpen + 1, matchParen(s, replacementOpen)))
        : [];
      if (replacementHead && replacementArgs.length >= 2) {
        const [, localVar, replacementType] = replacementHead as unknown as [string, string | undefined, string];
        const refRaw = replacementArgs[1]!;
        const tag = resolveTag(refRaw);
        // `(config.replace(), m_ula)` takes no clock; a slot's options and
        // default card replace the base's, `nullptr` for an empty slot (the
        // 128K's expansion port starts with nothing in it).
        const slotOptions = replacementArgs.findIndex((value, index) => index >= 2 && /_devices$/.test(value.trim()));
        const clockRaw = slotOptions === 2 ? '' : (replacementArgs[2] ?? '');
        const clock = clockRaw ? evalExpr(clockRaw, consts) : null;
        const patch = {
          tag,
          config: [s],
          replacementType,
          ...(clock !== null ? { clock } : {}),
          ...(slotOptions >= 0 ? {
            slotOptions: replacementArgs[slotOptions]!.trim(),
            slotDefault: /^"/.test(replacementArgs[slotOptions + 1]?.trim() ?? '')
              ? unquote(replacementArgs[slotOptions + 1]!)
              : '',
          } : {}),
        };
        cfg.devicePatches.push(patch);
        // The local is only used for follow-up setters. They remain useful
        // provenance on this same patch even though no new Device is emitted.
        if (localVar) {
          byRef.set(localVar, {
            type: replacementType,
            tag,
            clock,
            ...(clock === null && clockRaw ? { clockExpr: clockRaw.trim() } : {}),
            addrMaps: {},
            config: patch.config,
            localVar,
          });
        }
        continue;
      }

      // helper/base call: galaga(config) or tpp1_state::config(config).
      const call = /^(?:(\w+)::)?(\w+)\(\s*config\s*\)$/.exec(s);
      if (call) {
        cfg.callOrders.push(cfg.devices.length);
        cfg.calls.push(call[1] ? `${call[1]}::${call[2]}` : call[2]!);
        continue;
      }

      // device instantiation, possibly wrapped: type_device &var(TYPE(config, ref[, clock]));
      const dm = DEVICE_MACRO_RE.exec(s);
      if (dm && dm[2] !== 'FUNC' && dm[2] !== 'AS_PROGRAM') {
        const [, localVar, type] = dm;
        // re-derive the args with balanced parens: the regex's lazy capture
        // truncates clocks like XTAL(3'579'545) at the inner ')'
        const open = s.indexOf('(', s.indexOf(type) + type.length - 1);
        const close = matchParen(s, open);
        const args = splitArgs(s.slice(open + 1, close)); // [config, ref, ...rest]
        // SOFTWARE_LIST(config, "cart_list").set_original("nes").set_filter("!EXP")
        // is a catalog declaration, not a device
        if (type === 'SOFTWARE_LIST') {
          const list: SoftwareListDef = { tag: unquote(args[1] ?? ''), name: '', status: 'original' };
          for (const { method, args: chainArgs } of parseChain(s.slice(close + 1))) {
            if (method === 'set_original') { list.name = unquote(chainArgs[0] ?? ''); list.status = 'original'; }
            else if (method === 'set_compatible') { list.name = unquote(chainArgs[0] ?? ''); list.status = 'compatible'; }
            else if (method === 'set_filter') list.filter = unquote(chainArgs[0] ?? '');
          }
          if (list.name) cfg.softwareLists.push(list);
          continue;
        }
        const refRaw = args[1] ?? dm[3];
        // Device macros may carry constructor configuration after the clock
        // (OKIM6295(..., clock, PIN7_HIGH)).  Only the third argument is the
        // clock expression; folding later arguments into it leaves otherwise
        // evaluable clocks unresolved.
        const clockRaw = args.length > 2 ? args[2] : undefined;
        const ref = refRaw.trim();
        const dev: DeviceDef = {
          type,
          tag: resolveTag(ref),
          clock: clockRaw ? evalExpr(clockRaw, consts) : null,
          addrMaps: {},
          config: [s],
        };
        if (clockRaw && dev.clock === null) dev.clockExpr = clockRaw.trim();
        if (localVar) { dev.localVar = localVar; byRef.set(localVar, dev); }
        byRef.set(ref, dev);
        byRef.set(dev.tag, dev);
        if (ref.startsWith('"')) byRef.set(unquote(ref), dev);
        // GFXDECODE(config, m_gfxdecode, m_palette, gfx_galaga)
        //
        // A GFXDECODE device is not the only owner of a decode table: any
        // device_gfx_interface device takes its own palette + table through
        // the same constructor shape, and MAME then answers that device's
        // gfx(n) from it rather than from the driver's m_gfxdecode
        // (TECMO_SPRITE(config, m_sprgen, m_palette, gfx_tecmo_spr) is where
        // Rygar's sprites live). Recognise the table by its declaration in
        // source instead of by device type, so the rule holds for every such
        // device without naming any of them.
        const trailing = args.length > 2 ? args[args.length - 1]?.trim() ?? '' : '';
        if (
          trailing &&
          (type === 'GFXDECODE' || gfxDecodeTableNames(src).has(trailing))
        ) {
          dev.gfxDecodeName = trailing;
        }
        // Slot device with an options table + quoted default.  Most option
        // tables use a *_devices name (NES), but MAME also uses board-specific
        // names such as neogeo_arc_edge. Verify the options argument against an
        // actual device_slot_interface function instead of relying on naming.
        //
        //   NES_CONTROL_PORT(..., nes_control_port1_devices, "joypad")
        //   NEOGEO_CTRL_EDGE_CONNECTOR(..., neogeo_arc_edge, "joy", false)
        // Bus slots may insert an address before the options table, as the
        // IEC slot does. That address is not an emulated clock frequency.
        const slotIndex = args.findIndex((argument, index) => {
          const options = argument.trim();
          const card = args[index + 1]?.trim() ?? '';
          if (index < 2 || !/^\w+$/.test(options) || !(card.startsWith('"') || (/^[A-Z][A-Z0-9_]*$/.test(card) && card !== 'NULL'))) return false;
          return /_devices$/.test(options) || new RegExp(
            `\\b(?:void\\s+)?${options}\\s*\\(\\s*device_slot_interface\\s*&`,
          ).test(src) || (index === 2 && /(?:_PORT|_CONNECTOR|_SLOT)$/.test(type));
        });
        if (slotIndex >= 0) {
          dev.slotOptions = args[slotIndex].trim();
          const card = args[slotIndex + 1]!.trim();
          if (card.startsWith('"')) dev.slotDefault = unquote(card);
          else dev.slotDefaultName = card;
          // Not a clock, but still a fact of the slot's own.
          const address = slotIndex === 3 ? evalExpr(args[2] ?? '', consts) : null;
          if (address !== null) dev.slotAddress = address;
          dev.clock = null;
          delete dev.clockExpr;
        }
        for (const chain of parseChain(s.slice(close + 1))) {
          // `ADDRESS_MAP_BANK(config, m_specmem).set_map(&spectrum_state::spectrum_map)`:
          // the bank device's one space, named on the constructor's chain.
          if (chain.method === 'set_map' && type === 'ADDRESS_MAP_BANK') {
            const map = /&\s*\w+::(\w+)/.exec(chain.args[0] ?? '');
            if (map) dev.addrMaps.AS_PROGRAM = map[1]!;
            continue;
          }
          if (chain.method !== 'add_route') continue;
          const route = parseAudioRoute(chain.args, consts, s, finderTag);
          if (route) (dev.audioRoutes ??= []).push(route);
        }
        cfg.devices.push(dev);
        continue;
      }

      // member/local/tag method calls: m_x->..., var.set_raw(...), subdevice
      // Device-array elements are referenced with a subscript, as in
      // m_ym[0]->add_route(...); the byRef lookup below rejects non-devices.
      const subdeviceCall =
        /^subdevice<[^>]+>\(\s*"([^"]+)"\s*\)\s*->\s*(\w+)(<\d+>)?\s*\(/.exec(s);
      const mc = subdeviceCall
        ? [subdeviceCall[0], `"${subdeviceCall[1]}"`, subdeviceCall[2], subdeviceCall[3]]
        : /^([\w."<>[\]]+?)\s*(?:->|\.)\s*(\w+)(<\d+>)?\s*\(/.exec(s);
      if (mc) {
        const [, refRaw, method] = mc;
        const dev = byRef.get(refRaw) ?? byRef.get(resolveTag(refRaw));
        if (method === 'remove_addrmap') {
          const open = s.indexOf('(', s.indexOf(method));
          const close = matchParen(s, open);
          const [space = ''] = splitArgs(s.slice(open + 1, close));
          if (space.trim()) {
            if (dev) delete dev.addrMaps[space.trim()];
            cfg.removedAddrMaps.push({
              tag: resolveTag(refRaw),
              space: space.trim(),
              raw: s,
            });
          }
          continue;
        }
        if (!dev && method === 'set_addrmap' && refRaw.startsWith('m_')) {
          // device lives in a CALLED config — record as a patch by tag
          const open = s.indexOf('(', s.indexOf(method));
          const close = matchParen(s, open);
          const [space, mapRef] = splitArgs(s.slice(open + 1, close));
          const mm = /&\s*\w+::(\w+)/.exec(mapRef ?? '');
          if (mm) cfg.patches.push({ tag: resolveTag(refRaw), addrMaps: { [space.trim()]: mm[1] }, raw: s });
          continue;
        }
        if (!dev && method === 'set_info' && refRaw.startsWith('m_')) {
          const open = s.indexOf('(', s.indexOf(method));
          const close = matchParen(s, open);
          const [decodeName] = splitArgs(s.slice(open + 1, close));
          if (/^\w+$/.test(decodeName?.trim() ?? '')) {
            cfg.gfxDecodePatches.push({
              tag: resolveTag(refRaw),
              name: decodeName!.trim(),
              raw: s,
            });
          }
          continue;
        }
        // `this->add_route(ALL_OUTPUTS, "mono", 0.50)` in a device's own
        // device_add_mconfig (exidy_sh8253_sound_device) configures the device
        // the config belongs to; '^self' names it for the graph builder.
        if (!dev && (refRaw.startsWith('m_') || refRaw.startsWith('"') || refRaw === 'this')) {
          const tag = refRaw === 'this' ? '^self' : resolveTag(refRaw);
          let patch = cfg.devicePatches.find(candidate => candidate.tag === tag);
          if (!patch) {
            patch = { tag, config: [] };
            cfg.devicePatches.push(patch);
          }
          patch.config.push(s);
          // A derived config rewires the base's device: Popeye's tpp2_state
          // resets the AY's route to the speaker and routes it into a netlist.
          if (method === 'reset_routes') (patch.routeEdits ??= []).push('reset');
          else if (method === 'add_route') (patch.routeEdits ??= []).push(...statementAudioRoutes(s, consts, finderTag));
          const open = s.indexOf('(', s.indexOf(method));
          const close = matchParen(s, open);
          const args = splitArgs(s.slice(open + 1, close));
          if (method === 'set_clock') {
            const clock = evalExpr(args[0] ?? '', consts);
            if (clock !== null) patch.clock = clock;
          } else if (method === 'set_raw') {
            const values = expandRectangleSetRaw(args, body, cls, src).map(value => evalExpr(value, consts));
            if (values.length >= 7 && values.every(value => value !== null)) {
              patch.screenRaw = {
                pixclock: values[0]!,
                htotal: values[1]!,
                hbend: values[2]!,
                hbstart: values[3]!,
                vtotal: values[4]!,
                vbend: values[5]!,
                vbstart: values[6]!,
              };
            }
          }
          continue;
        }
        if (dev) {
          dev.config.push(s);
          if (method === 'set_addrmap') {
            const open = s.indexOf('(', s.indexOf(method));
            const close = matchParen(s, open);
            const [space, mapRef] = splitArgs(s.slice(open + 1, close));
            const mm = /&\s*\w+::(\w+)/.exec(mapRef ?? '');
            if (mm) dev.addrMaps[space.trim()] = mm[1];
          } else if (method === 'set_map' && dev.type === 'ADDRESS_MAP_BANK') {
            // address_map_bank_device owns one AS_PROGRAM space and names its
            // map with set_map rather than set_addrmap (Missile Command routes
            // every CPU access through one).
            const open = s.indexOf('(', s.indexOf(method));
            const close = matchParen(s, open);
            const mm = /&\s*\w+::(\w+)/.exec(s.slice(open + 1, close));
            if (mm) dev.addrMaps.AS_PROGRAM = mm[1]!;
          } else if (method === 'reset_routes') {
            // device_sound_interface::reset_routes: every route so far is gone.
            dev.audioRoutes = [];
          } else if (method === 'add_route') {
            // `m_ay0->add_route(0, ...).add_route(1, ...).add_route(2, ...)`:
            // every route in the chain, not the first.
            const at = s.indexOf(method);
            for (const chain of parseChain(`.${s.slice(at)}`)) {
              if (chain.method !== 'add_route') continue;
              const route = parseAudioRoute(chain.args, consts, s, finderTag);
              if (route) (dev.audioRoutes ??= []).push(route);
            }
          } else if (method === 'set_samples_names') {
            const open = s.indexOf('(', s.indexOf(method));
            const close = matchParen(s, open);
            const samples = parseSampleNames(src, s.slice(open + 1, close).trim());
            if (samples) dev.samples = samples;
          } else if (method === 'set_clock') {
            // device_t::set_clock on a device this config made: Taito SJ's
            // DISCRETE takes no clock where it is added and is given the
            // DAC's rate on the next line.
            const open = s.indexOf('(', s.indexOf(method));
            const close = matchParen(s, open);
            const clock = evalExpr(splitArgs(s.slice(open + 1, close))[0] ?? '', consts);
            if (clock !== null) dev.clock = clock;
          } else if (method === 'set_raw') {
            const open = s.indexOf('(', s.indexOf(method));
            const close = matchParen(s, open);
            const raw = expandRectangleSetRaw(splitArgs(s.slice(open + 1, close)), body, cls, src);
            const a = raw.map(x => evalExpr(x, consts) ?? 0);
            if (a.length >= 7) {
              dev.screenRaw = { pixclock: a[0], htotal: a[1], hbend: a[2], hbstart: a[3], vtotal: a[4], vbend: a[5], vbstart: a[6] };
              dev.screenRawExpr = raw.map(value => value.trim());
              // set_raw sets m_refresh, so a rate set before it is gone; one
              // set after it stands (the Master System's helpers re-set the
              // rate to keep the remainder set_raw's u32 clock discards).
              delete dev.screenRefreshHz;
            }
          } else if (method === 'set_video_attributes') {
            const open = s.indexOf('(', s.indexOf(method));
            const close = matchParen(s, open);
            dev.screenVideoAttributes = splitArgs(s.slice(open + 1, close))
              .flatMap(value => value.split('|'))
              .map(value => value.trim())
              .filter(Boolean);
          } else if (method === 'set_refresh_hz' || method === 'set_size' || method === 'set_visarea') {
            // the console screen style (nes.cpp): no set_raw, three setters instead
            const open = s.indexOf('(', s.indexOf(method));
            const close = matchParen(s, open);
            const a = splitArgs(s.slice(open + 1, close)).map(x => evalExpr(x, consts));
            if (method === 'set_refresh_hz' && a[0] !== null) dev.screenRefreshHz = a[0];
            else if (method === 'set_size' && a.length >= 2 && a[0] !== null && a[1] !== null) {
              dev.screenSize = { w: a[0], h: a[1] };
            } else if (method === 'set_visarea' && a.length >= 4 && a.every(v => v !== null)) {
              dev.screenVisarea = { x0: a[0]!, x1: a[1]!, y0: a[2]!, y1: a[3]! };
            }
          }
          continue;
        }
      }

      // anything else that mentions a known device ref: attach as raw config
      let attached = false;
      for (const [ref, dev] of byRef) {
        if (ref && s.includes(ref)) { dev.config.push(s); attached = true; break; }
      }
      if (!attached && cfg.devices.length) {
        // keep orphan statements on the config itself via a pseudo entry later if needed
      }
    }
    return cfg;
  });
}

// ---------------------------------------------------------------------------
// input ports
// ---------------------------------------------------------------------------

export interface PortFieldDef {
  kind: 'bit' | 'dip' | 'service';
  mask: number;
  activeLow?: boolean;
  type?: string;             // IPT_JOYSTICK_LEFT, ...
  modifiers?: string[];      // PORT_2WAY, PORT_COCKTAIL, ...
  name?: string;             // dip switch name
  /** field_alloc's defval: the power-on value of the bits this field covers. */
  defaultValue?: number;
  location?: string;
  settings?: { value: number; name: string; condition?: string }[];
  /** PORT_CONFNAME: a machine configuration switch, not a DIP bank */
  config?: boolean;
}
export interface PortDef { tag: string; modify?: boolean; fields: PortFieldDef[]; }
export interface InputPortsDef { name: string; includes?: string[]; ports: PortDef[]; }

/**
 * Collect #define text macros used inside INPUT_PORTS blocks:
 * - port macros (multi-line bodies of PORT_* tokens, optionally with
 *   parameters — mw8080bw's INVADERS_CONTROL_PORT_PLAYER(player))
 * - string constants (#define INVADERS_P1_CONTROL_PORT_TAG ("CONTP1"))
 */
export interface TextMacros {
  ports: Record<string, { params: string[]; body: string }>;
  strings: Record<string, string>;
}

export function parseTextMacros(src: string): TextMacros {
  const out: TextMacros = { ports: {}, strings: {} };
  const candidates: Record<string, { params: string[]; body: string }> = {};
  const re = /^[ \t]*#define\s+(\w+)(\(([^)]*)\))?[ \t]*((?:[^\n]*\\\r?\n)*[^\n]*)/gm;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const name = m[1];
    const params = m[3] ? m[3].split(',').map(p => p.trim()).filter(Boolean) : [];
    const body = m[4].replace(/\\\r?\n/g, '\n').trim();
    const str = /^\(?\s*("(?:[^"\\]|\\.)*")\s*\)?$/.exec(body);
    if (str) out.strings[name] = str[1].slice(1, -1);
    else candidates[name] = { params, body };
  }
  // A public input macro often delegates through helpers whose own bodies do
  // not contain a PORT_* token. Konami's KONAMI8_B12_START expands through
  // KONAMI8_B12 and KONAMI8_LR_40 before it reaches KONAMI8_MULTI_8WAY, which
  // finally declares the joystick and buttons. Keeping only the outer and
  // innermost definitions drops the whole middle of that chain, leaving just
  // the start bit. Retain the complete transitive port-macro closure.
  for (const [name, macro] of Object.entries(candidates)) {
    if (/PORT_[A-Z]/.test(macro.body)) out.ports[name] = macro;
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const [name, macro] of Object.entries(candidates)) {
      if (out.ports[name]) continue;
      const reachesPortMacro = Object.keys(out.ports).some(portMacro =>
        new RegExp(`\\b${portMacro.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(macro.body)
      );
      if (!reachesPortMacro) continue;
      out.ports[name] = macro;
      changed = true;
    }
  }
  return out;
}

/** Expand port macros (with positional params) inside an INPUT_PORTS body. */
function expandPortMacros(body: string, macros: TextMacros): string {
  for (let pass = 0; pass < 5; pass++) {
    let changed = false;
    for (const [name, mac] of Object.entries(macros.ports)) {
      // args may nest one paren level: KONAMI_COINAGE_LOC(DEF_STR( 1C_1C ), ...)
      const re = new RegExp(`\\b${name}\\b(?:\\s*\\(((?:[^()]|\\([^()]*\\))*)\\))?`, 'g');
      body = body.replace(re, (whole, argsRaw: string | undefined) => {
        if (mac.params.length && argsRaw === undefined) return whole; // param macro without args: leave
        changed = true;
        let expansion = mac.body;
        if (mac.params.length) {
          const args = splitArgs(argsRaw ?? '');
          mac.params.forEach((p, i) => {
            expansion = expansion.replace(new RegExp(`\\b${p}\\b`, 'g'), args[i] ?? '');
          });
        }
        // cpp token pasting: IPT_JOYSTICK_##direction1 -> IPT_JOYSTICK_LEFT
        // (konamipt.h KONAMI8_* — junofrst lost its LEFT/RIGHT to this once)
        return expansion.replace(/\s*##\s*/g, '');
      });
    }
    if (!changed) break;
  }
  return body;
}

export function parseInputPorts(src: string, macros: TextMacros = { ports: {}, strings: {} }): InputPortsDef[] {
  const out: InputPortsDef[] = [];
  const resolveStr = (s: string): string => {
    const t = unquote(s.trim().replace(/^\(/, '').replace(/\)$/, '').trim());
    return macros.strings[t] ?? unquote(t);
  };
  const re = /INPUT_PORTS_START\(\s*(\w+)\s*\)([\s\S]*?)INPUT_PORTS_END/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const def: InputPortsDef = { name: m[1], ports: [] };
    const body = expandPortMacros(m[2], macros);
    let port: PortDef | null = null;
    let dip: PortFieldDef | null = null;
    const tokRe = /(PORT_START|PORT_MODIFY|PORT_INCLUDE|PORT_BIT|PORT_ADJUSTER|PORT_DIPNAME|PORT_DIPSETTING|PORT_SERVICE_NO_TOGGLE|PORT_SERVICE_DIPLOC|PORT_SERVICE|PORT_DIPLOCATION|PORT_DIPUNUSED_DIPLOC|PORT_DIPUNUSED|PORT_DIPUNKNOWN_DIPLOC|PORT_DIPUNKNOWN|PORT_CONDITION|PORT_CONFNAME|PORT_CONFSETTING)\s*\(/g;
    let tm: RegExpExecArray | null;
    while ((tm = tokRe.exec(body)) !== null) {
      const open = body.indexOf('(', tm.index + tm[1].length - 1);
      const close = matchParen(body, open);
      if (close < 0) continue;
      const args = splitArgs(body.slice(open + 1, close));
      const trailing = body.slice(close + 1, body.indexOf('\n', close) === -1 ? body.length : body.indexOf('\n', close));
      switch (tm[1]) {
        case 'PORT_INCLUDE':
          (def.includes ??= []).push(args[0].trim());
          break;
        case 'PORT_START': port = { tag: resolveStr(args[0]), fields: [] }; def.ports.push(port); dip = null; break;
        case 'PORT_MODIFY': port = { tag: resolveStr(args[0]), modify: true, fields: [] }; def.ports.push(port); dip = null; break;
        case 'PORT_BIT': {
          if (!port) break;
          // A modifier's argument can nest — Defender's turn-around button is
          // PORT_NAME(DEF_STR( Reverse )) — and `\([^)]*\)` stops at the inner
          // close, yielding `PORT_NAME(DEF_STR( Reverse )`. Every downstream
          // PORT_NAME match then fails and the input falls back to its raw
          // IPT_ constant, so the button reads "IPT_BUTTON5" and, worse, is
          // indistinguishable from one MAME never named. Balance instead, and
          // skip hits swallowed by an earlier modifier's arguments.
          const mods = trailingModifiers(trailing);
          // PORT_BIT's second argument is field_alloc's defval, and for a
          // digital input the polarity words say the same thing: IP_ACTIVE_LOW
          // is all-ones, so the released state is the mask. An analog field
          // spells out a real resting position instead -- Spy Hunter's wheel
          // powers on at 0x74 inside a 0x34..0xb4 travel, Sinistar's 49-way
          // stick at 0x38 -- and dropping it leaves the control jammed at one
          // end of its range from the first frame.
          const bitMask = evalExpr(args[0]) ?? 0;
          const bitDefault = evalExpr(args[1] ?? '', IP_ACTIVE);
          port.fields.push({
            kind: 'bit',
            mask: bitMask,
            activeLow: args[1].includes('LOW'),
            type: args[2].trim(),
            ...(bitDefault === null ? {} : { defaultValue: (bitDefault & bitMask) >>> 0 }),
            modifiers: mods.length ? mods : undefined,
          });
          dip = null;
          break;
        }
        // An operator's trim pot: ioport.h's `field_alloc(IPT_ADJUSTER,
        // default, 0xff)`, read through the port as its setting out of 100.
        // Donkey Kong's DISCRETE_ADJUSTMENT takes its DAC volume from VR2.
        case 'PORT_ADJUSTER': {
          if (!port) break;
          const adjusted = evalExpr(args[0] ?? '') ?? 0;
          port.fields.push({ kind: 'bit', mask: 0xff, activeLow: false, type: 'IPT_ADJUSTER', defaultValue: adjusted & 0xff });
          dip = null;
          break;
        }
        case 'PORT_SERVICE_DIPLOC': // service dip with a DIPLOC arg — same semantics
        case 'PORT_SERVICE_NO_TOGGLE':
        case 'PORT_SERVICE': {
          if (!port) break;
          const mask = evalExpr(args[0]) ?? 0;
          // PORT_SERVICE_DIPLOC supplies an explicit numeric inactive
          // default. PORT_SERVICE instead supplies IP_ACTIVE_LOW/HIGH.
          const polarity = args[1]?.trim() ?? '';
          const activeToken = /^IP_ACTIVE_(LOW|HIGH)$/.exec(polarity);
          const activeLow = activeToken
            ? activeToken[1] === 'LOW'
            : ((evalExpr(polarity) ?? 0) & mask) !== 0;
          const defaultValue = activeToken
            ? (activeLow ? mask : 0)
            : evalExpr(polarity) ?? 0;
          port.fields.push({
            kind: 'service',
            mask,
            defaultValue,
            activeLow,
          });
          dip = null;
          break;
        }
        case 'PORT_CONFNAME': // configuration switches are dip-identical in semantics
        case 'PORT_DIPNAME': {
          if (!port) break;
          // Modifiers matter here too, not just on PORT_BIT: MAME puts
          // PORT_CODE and PORT_TOGGLE on the switches a player actually
          // throws, which is how the Atari 2600's TV Type and difficulty
          // switches say they belong on the keyboard rather than in a
          // settings menu.
          const confMods = trailingModifiers(trailing);
          dip = {
            kind: 'dip',
            mask: evalExpr(args[0]) ?? 0,
            defaultValue: evalExpr(args[1]) ?? 0,
            name: defStr(args[2]),
            settings: [],
            ...(confMods.length ? { modifiers: confMods } : {}),
            // A configuration switch is the machine's setup rather than a
            // board's DIP bank: MAME lists these in its own Machine
            // Configuration menu (the C64's "Swap joystick ports").
            ...(tm[1] === 'PORT_CONFNAME' ? { config: true } : {}),
          };
          port.fields.push(dip);
          break;
        }
        case 'PORT_DIPUNUSED':
        case 'PORT_DIPUNKNOWN':
        case 'PORT_DIPUNKNOWN_DIPLOC':
        case 'PORT_DIPUNUSED_DIPLOC': {
          if (!port) break;
          // The whole family lowers to ioport_configurer::onoff_alloc, whose
          // second argument is the switch's power-on value -- not a constant
          // the reader may assume. Konami writes PORT_DIPUNUSED_DIPLOC(0x20,
          // 0x20) and Gottlieb writes (0x20, 0x00) in the same MAME tree, so
          // taking the mask as the default puts Q*bert's three unused DSW
          // lines high when the board holds them low. Namco spells the same
          // argument IP_ACTIVE_LOW, which is 0xffffffff, not a polarity flag.
          const mask = evalExpr(args[0]) ?? 0;
          const declared = evalExpr(args[1] ?? '', IP_ACTIVE);
          port.fields.push({
            kind: 'dip',
            mask,
            defaultValue: ((declared ?? 0) & mask) >>> 0,
            name: tm[1].includes('UNKNOWN') ? 'Unknown' : 'Unused',
            settings: [],
          });
          dip = null;
          break;
        }
        case 'PORT_CONFSETTING':
        case 'PORT_DIPSETTING': {
          if (!dip?.settings) break;
          const cond = /PORT_CONDITION\(([^)]*)\)/.exec(trailing);
          dip.settings.push({
            value: evalExpr(args[0]) ?? 0,
            name: defStr(args[1]),
            condition: cond ? cond[1] : undefined,
          });
          break;
        }
        case 'PORT_DIPLOCATION': {
          if (dip) dip.location = unquote(args[0]);
          break;
        }
        default: break;
      }
    }
    out.push(def);
  }
  return out;
}

function defStr(s: string): string {
  const m = /DEF_STR\(\s*(\w+)\s*\)/.exec(s);
  if (m) return m[1].replace(/_/g, ' ');
  return unquote(s);
}

// ---------------------------------------------------------------------------
// gfx layouts + GFXDECODE
// ---------------------------------------------------------------------------

export interface GfxLayoutDef {
  /**
   * As defined: a device class's layout keeps its qualifier
   * (`k052109_device::charlayout`), so it is never taken for a driver's own
   * `charlayout`.
   */
  name: string;
  width: number; height: number;
  /** number of elements, or symbolic "RGN_FRAC(a,b)" */
  total: number | string;
  planes: number;
  /** offsets in bits; symbolic strings preserved where RGN_FRAC appears */
  planeOffsets: (number | string)[];
  xOffsets: (number | string)[];
  yOffsets: (number | string)[];
  charIncrement: number;
}

export function parseGfxLayouts(src: string): GfxLayoutDef[] {
  const out: GfxLayoutDef[] = [];
  const extendedOffsets = new Map<string, (number | string)[]>();
  const offsetArrayRe =
    /static\s+const\s+(?:u?int32_t|uint32_t)\s+(\w+)\s*\[[^\]]+\]\s*=\s*\{([\s\S]*?)\};/g;
  for (const array of src.matchAll(offsetArrayRe)) {
    extendedOffsets.set(array[1]!, parseOffsetList(`{${array[2]}}`));
  }
  // Both `const gfx_layout x` and east-const `gfx_layout const x` (Bomb Jack).
  // A class's static layout is defined out of line under its qualified name:
  // `const gfx_layout k051960_device::spritelayout = { ... };`.
  const re = /(?:static\s+)?(?:const\s+gfx_layout|gfx_layout\s+const)\s+((?:\w+::)*\w+)\s*=\s*\{([\s\S]*?)\};/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const fields = splitArgs(m[2]);
    if (fields.length < 8) continue;
    const xOffsets = parseOffsetList(fields[5]);
    const yOffsets = parseOffsetList(fields[6]);
    const extendedX = xOffsets.length === 1 && xOffsets[0] === 'EXTENDED_XOFFS'
      ? extendedOffsets.get(fields[8]?.trim())
      : undefined;
    const extendedY = yOffsets.length === 1 && yOffsets[0] === 'EXTENDED_YOFFS'
      ? extendedOffsets.get(fields[9]?.trim())
      : undefined;
    // Symbolic offsets are data the runtime resolves; store them without
    // source spacing so `RGN_FRAC(1, 3)` and `RGN_FRAC(1,3)` are one form.
    const canonical = (offsets: (number | string)[]) =>
      offsets.map(offset => typeof offset === 'string' ? offset.replace(/\s+/g, '') : offset);
    out.push({
      name: m[1],
      width: evalExpr(fields[0]) ?? 0,
      height: evalExpr(fields[1]) ?? 0,
      total: evalExpr(fields[2]) ?? fields[2].replace(/\s+/g, ''),
      planes: evalExpr(fields[3]) ?? 0,
      planeOffsets: canonical(parseOffsetList(fields[4])),
      xOffsets: canonical(extendedX ?? xOffsets),
      yOffsets: canonical(extendedY ?? yOffsets),
      charIncrement: evalExpr(fields[7]) ?? 0,
    });
  }
  return out;
}

/** Parse `{ a, b, STEP4(x,y), ... }` into a flat offset list, expanding STEPn. */
function parseOffsetList(s: string): (number | string)[] {
  const inner = s.trim().replace(/^\{/, '').replace(/\}$/, '');
  const out: (number | string)[] = [];
  for (const part of splitArgs(inner)) {
    const step = /^STEP(\d+)\s*\(([\s\S]*)\)$/.exec(part.trim());
    if (step) {
      const n = Number(step[1]);
      const args = splitArgs(step[2]!);
      const start = evalExpr(args[0] ?? '');
      const inc = evalExpr(args[1] ?? '');
      if (start !== null && inc !== null) {
        for (let i = 0; i < n; i++) out.push(start + i * inc);
        continue;
      }
      if (args[0]?.trim().startsWith('RGN_FRAC(') && inc !== null) {
        const base = args[0].trim();
        for (let i = 0; i < n; i++) {
          const offset = i * inc;
          out.push(offset ? `${base}${offset > 0 ? '+' : ''}${offset}` : base);
        }
        continue;
      }
    }
    const v = evalExpr(part);
    out.push(v !== null ? v : part.trim());
  }
  return out;
}

export interface GfxDecodeEntryDef {
  region: string; offset: number; layout: string; colorBase: number; colorCount: number;
  /** The graphics source is a live address-map share rather than ROM. */
  ram?: boolean;
  /**
   * GFXENTRY_DEVICE: the region (or share) is the owning device's own, not
   * its owner's. `DEVICE_SELF` is then the one tagged as the device itself.
   */
  device?: boolean;
  /** GFXDECODE_SCALE render scale (galaxian renders 3x wide); 1 for plain entries */
  xscale: number; yscale: number;
}
export interface GfxDecodeDef {
  /** A device class's `GFXDECODE_MEMBER` table keeps its qualifier: `k051960_device::gfxinfo`. */
  name: string;
  entries: GfxDecodeEntryDef[];
  /** Entry macros in the table that are not lowered (GFXDECODE_REVERSEBITS, ...). */
  unsupported?: string[];
}

export function parseGfxDecodes(src: string, consts: Record<string, number> = {}): GfxDecodeDef[] {
  const out: GfxDecodeDef[] = [];
  // `GFXDECODE_MEMBER( k051960_device::gfxinfo )` is the same table as a
  // static member of a device class (digfx.h); its DECLARE_ form in the
  // class body is a declaration, not a table.
  const re = /(?<!DECLARE_)GFXDECODE_(?:START\(|MEMBER\s*\()\s*((?:\w+::)*\w+)\s*\)([\s\S]*?)GFXDECODE_END/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    const entries: GfxDecodeEntryDef[] = [];
    const unsupported: string[] = [];
    const em = m[2].matchAll(/GFXDECODE_(\w+)\s*\(\s*([^)]*)\)/g);
    for (const e of em) {
      if (!['ENTRY', 'SCALE', 'RAM', 'DEVICE', 'DEVICE_RAM'].includes(e[1]!)) {
        unsupported.push(`GFXDECODE_${e[1]}`);
        continue;
      }
      const args = splitArgs(e[2]);
      entries.push({
        region: unquote(args[0]),
        offset: evalExpr(args[1], consts) ?? 0,
        layout: args[2].trim(),
        colorBase: evalExpr(args[3], consts) ?? 0,
        colorCount: evalExpr(args[4], consts) ?? 0,
        ...(e[1] === 'RAM' || e[1] === 'DEVICE_RAM' ? { ram: true } : {}),
        ...(e[1] === 'DEVICE' || e[1] === 'DEVICE_RAM' ? { device: true } : {}),
        xscale: e[1] === 'SCALE' ? (evalExpr(args[5], consts) ?? 1) : 1,
        yscale: e[1] === 'SCALE' ? (evalExpr(args[6], consts) ?? 1) : 1,
      });
    }
    out.push({ name: m[1], entries, ...(unsupported.length ? { unsupported } : {}) });
  }
  return out;
}

// ---------------------------------------------------------------------------
// includes
// ---------------------------------------------------------------------------

export function parseIncludes(src: string): string[] {
  return [...src.matchAll(/^#include\s+"([^"]+)"/gm)].map(m => m[1]);
}

/** DECLARE_DEVICE_TYPE(IREM_M52_SOUNDC_AUDIO, m52_soundc_audio_device) -> macro name to class. */
export function parseDeviceTypeDecls(src: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of src.matchAll(/DECLARE_DEVICE_TYPE\(\s*(\w+)\s*,\s*(\w+)\s*\)/g)) out[m[1]] = m[2];
  // A device declared only in its own .cpp names its class there, often
  // inside a namespace: `DEFINE_DEVICE_TYPE_PRIVATE(AY_SLOT_AY8912,
  // device_ay_slot_interface, bus::spectrum::ay_slot::ay8912_device, ...)`.
  for (const m of src.matchAll(/DEFINE_DEVICE_TYPE_PRIVATE\(\s*(\w+)\s*,\s*\w+\s*,\s*(?:\w+::)*(\w+)\s*,/g)) out[m[1]!] = m[2]!;
  return out;
}

/**
 * Constructor default clocks from device headers:
 * `timeplt_audio_device(const machine_config &mconfig, const char *tag,
 *  device_t *owner, uint32_t clock = 14'318'181);` -> class name to Hz.
 * A device instantiated without a clock (TIMEPLT_AUDIO(config, "tag")) runs
 * at this default, and its sub-devices' DERIVED_CLOCKs hang off it.
 */
export function parseDeviceDefaultClocks(src: string): Record<string, number> {
  const out: Record<string, number> = {};
  const re = /(\w+_device)\s*\([^()]*device_t\s*\*\s*\w+\s*,\s*u?(?:int32_t|32)\s+clock\s*=\s*(?:XTAL\()?([\w']+)\)?/g;
  // upd7759.h: `uint32_t clock = STANDARD_CLOCK` names the header's own
  // `enum : u32 { STANDARD_CLOCK = 640'000 }`.
  const named = (name: string): number | undefined => {
    const m = new RegExp(`\\b${name}\\s*=\\s*([\\d']+)\\s*[,;}]`).exec(src);
    return m ? Number(m[1]!.replace(/'/g, '')) : undefined;
  };
  for (const m of src.matchAll(re)) {
    const value = /^[\d']+$/.test(m[2]!) ? Number(m[2]!.replace(/'/g, '')) : named(m[2]!);
    if (value !== undefined) out[m[1]!] = value;
  }
  return out;
}

export interface RomPatchDef { region: string; offset: number; value: number }
export type RomTransformDef =
  | {
      kind: 'conditional-byte-swap';
      region: string;
      indexMask: number;
      indexValue: number;
      displacement: number;
    }
  | {
      /** Apply MAME's bitswap<8>(byte, b7, ..., b0) over one region interval. */
      kind: 'byte-bitswap';
      region: string;
      start: number;
      end: number;
      bits: number[];
    }
  | {
      /**
       * Driver-init opcode/data split: initialize a target region from the
       * source, then substitute bytes in [start,end) through this table.
       */
      kind: 'byte-substitution';
      sourceRegion: string;
      targetRegion: string;
      start: number;
      end: number;
      table: number[];
    };

/**
 * ROM patches from driver init functions:
 * `void rocnrope_state::init_rocnrope() { memregion("maincpu")->base()[0x703d] = 0x98 ^ 0x22; }`
 * -> init function name to its byte patches.
 */
export function parseInitPatches(src: string, consts: Record<string, number> = {}): Record<string, RomPatchDef[]> {
  const out: Record<string, RomPatchDef[]> = {};
  for (const { name, body } of extractFunctionBody(src, /void\s+(\w+)::(init_\w+)\(\)/g)) {
    const patches: RomPatchDef[] = [];
    for (const m of body.matchAll(/memregion\("(\w+)"\)->base\(\)\[([^\]]+)\]\s*=\s*([^;]+);/g)) {
      const offset = evalExpr(m[2], consts);
      const value = evalExpr(m[3], consts);
      if (offset !== null && value !== null) patches.push({ region: m[1], offset, value: value & 0xff });
    }
    if (patches.length) out[name] = patches;
  }
  return out;
}

/**
 * Declarative ROM transforms from driver init functions.
 *
 * Galaga stores its second character bank in a hardware-oriented byte order.
 * MAME's init_galaga walks the gfx region and swaps `rom[i]` with `rom[i+n]`
 * for indices selected by a mask. Preserve that source operation as data so
 * every runtime applies it before graphics decoding.
 */
export function parseInitRomTransforms(
  src: string,
  consts: Record<string, number> = {},
): Record<string, RomTransformDef[]> {
  const out: Record<string, RomTransformDef[]> = {};
  const functions = extractFunctionBody(src, /void\s+(\w+)::(\w+)\(\s*\)/g);
  const functionsByOwner = new Map(
    functions.map(fn => [`${fn.cls}::${fn.name}`, fn]),
  );
  const expandBodies = (
    cls: string,
    body: string,
    visited = new Set<string>(),
  ): string[] => {
    const expanded = [body];
    for (const call of body.matchAll(/\b(\w+)\s*\(\s*\)\s*;/g)) {
      const key = `${cls}::${call[1]}`;
      if (visited.has(key)) continue;
      const dependency = functionsByOwner.get(key);
      if (!dependency) continue;
      visited.add(key);
      expanded.push(...expandBodies(cls, dependency.body, visited));
    }
    return expanded;
  };
  for (const { cls, name, body: initBody } of functions.filter(fn =>
    fn.name.startsWith('init_'))) {
    const transforms: RomTransformDef[] = [];
    for (const body of expandBodies(cls, initBody)) {
      const aliases = new Map<string, string>();
      for (const match of body.matchAll(
        /\b(?:uint8_t|u8)\s*\*\s*(\w+)\s*=\s*memregion\(\s*"([^"]+)"\s*\)\s*->\s*base\(\s*\)\s*;/g,
      )) {
        aliases.set(match[1], match[2]);
      }
      for (const [alias, region] of aliases) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const byteBitswap = new RegExp(
        String.raw`for\s*\(\s*(?:\w+\s+)?(\w+)\s*=\s*([^;]+)\s*;` +
        String.raw`\s*\1\s*<\s*([^;]+)\s*;\s*(?:\1\+\+|\+\+\1)\s*\)` +
        String.raw`\s*\{?\s*${escaped}\s*\[\s*\1\s*\]\s*=\s*bitswap\s*<\s*8\s*>\s*` +
        String.raw`\(\s*${escaped}\s*\[\s*\1\s*\]\s*,\s*([^)]+)\)\s*;`,
        'g',
      );
      for (const match of body.matchAll(byteBitswap)) {
        const start = evalExpr(match[2], consts);
        const end = evalExpr(match[3], consts);
        const bits = match[4]!.split(',').map(bit => evalExpr(bit, consts));
        if (
          start === null || end === null || start < 0 || end < start ||
          bits.length !== 8 || bits.some(bit => bit === null || bit < 0 || bit > 7) ||
          new Set(bits).size !== 8
        ) continue;
        transforms.push({
          kind: 'byte-bitswap',
          region,
          start,
          end,
          bits: bits.map(bit => bit!),
        });
      }
      const swap = new RegExp(
        String.raw`if\s*\(\s*\(\s*(\w+)\s*&\s*([^)]+?)\s*\)\s*==\s*([^)]+?)\s*\)` +
        String.raw`\s*\{[\s\S]*?\b\w+\s*=\s*${escaped}\s*\[\s*\1\s*\]\s*;` +
        String.raw`\s*${escaped}\s*\[\s*\1\s*\]\s*=\s*${escaped}\s*\[\s*\1\s*\+\s*([^\]]+?)\s*\]\s*;` +
        String.raw`\s*${escaped}\s*\[\s*\1\s*\+\s*\4\s*\]\s*=\s*\w+\s*;`,
        'g',
      );
      for (const match of body.matchAll(swap)) {
        const indexMask = evalExpr(match[2], consts);
        const indexValue = evalExpr(match[3], consts);
        const displacement = evalExpr(match[4], consts);
        if (indexMask === null || indexValue === null || displacement === null) continue;
        transforms.push({
          kind: 'conditional-byte-swap',
          region,
          indexMask,
          indexValue,
          displacement,
        });
      }

      // Commando-family encrypted opcodes use a separate AS_OPCODES share.
      // Lower the source expression to a complete byte table rather than
      // carrying C++ syntax into the runtime.
      const loop = new RegExp(
        String.raw`for\s*\(\s*int\s+(\w+)\s*=\s*([^;]+)\s*;\s*\1\s*<\s*([^;]+)\s*;` +
        String.raw`\s*(?:\1\+\+|\+\+\1)\s*\)\s*\{([\s\S]*?)\}`,
      ).exec(body);
      if (!loop) continue;
      const [indexName, startExpression, endExpression, loopBody] =
        [loop[1]!, loop[2]!, loop[3]!, loop[4]!];
      const escapedIndex = indexName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const escapedAlias = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const sourceByte = new RegExp(
        String.raw`\b(?:uint8_t|u8)\s+(\w+)\s*=\s*${escapedAlias}\s*\[\s*${escapedIndex}\s*\]\s*;`,
      ).exec(loopBody);
      if (!sourceByte) continue;
      const sourceName = sourceByte[1]!;
      const escapedSource = sourceName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const assignment = new RegExp(
        String.raw`\b(m_\w+)\s*\[\s*${escapedIndex}\s*\]\s*=\s*([^;]+)\s*;`,
      ).exec(loopBody);
      if (!assignment) continue;
      const start = evalExpr(startExpression, consts);
      const end = evalExpr(endExpression, consts);
      if (start === null || end === null || start < 0 || end < start) continue;
      const table = Array.from({ length: 256 }, (_unused, value) =>
        evalExpr(
          assignment[2]!.replace(new RegExp(`\\b${escapedSource}\\b`, 'g'), String(value)),
          consts,
        ));
      if (table.some(value => value === null)) continue;
        transforms.push({
          kind: 'byte-substitution',
          sourceRegion: region,
          targetRegion: assignment[1]!.replace(/^m_/, ''),
          start,
          end,
          table: table.map(value => value! & 0xff),
        });
      }
    }
    if (transforms.length) out[name] = transforms;
  }
  return out;
}

/**
 * Numeric members a driver state class fixes in its own constructor.
 *
 * MAME parameterizes a shared machine_config by passing a constant down the
 * state-class constructor chain: `a2600_state` hands `3.579575_MHz_XTAL` to
 * `a2600_cons_state`, which hands it to `a2600_base_state`, which stores it in
 * `m_xtal` -- and `a2600_base_ntsc` then clocks the 6507, the TIA, the RIOT and
 * the screen from it. The machine config is shared with `a2600p` and `tvboy`,
 * which pass different crystals, so the value belongs to the game's class, not
 * to the config function. It is resolved here per class and applied per game.
 *
 * Returns class name -> member -> value, following base-class constructor
 * calls with each caller's arguments bound to the base's parameter names.
 */
export function parseStateClassConstants(src: string): Record<string, Record<string, number>> {
  const constructors = new Map<string, { params: string[]; initializers: string }>();
  // `Name(<params>) : <init list> {` -- a constructor is the only member whose
  // name repeats its class and which carries an initializer list.
  for (const match of src.matchAll(
    /\b(\w+_state|\w+_base_state|\w+_cons_state)\s*\(([^)]*)\)\s*:\s*/g,
  )) {
    const cls = match[1]!;
    if (constructors.has(cls)) continue;
    const brace = src.indexOf('{', match.index + match[0].length);
    if (brace < 0) continue;
    const params = splitArgs(match[2]!)
      .map(param => /(\w+)\s*$/.exec(param.trim())?.[1] ?? '')
      .filter(Boolean);
    constructors.set(cls, {
      params,
      initializers: src.slice(match.index + match[0].length, brace),
    });
  }

  const resolve = (
    cls: string,
    bindings: Record<string, number>,
    seen: Set<string>,
  ): Record<string, number> => {
    const constructor = constructors.get(cls);
    if (!constructor || seen.has(cls)) return {};
    seen.add(cls);
    const values: Record<string, number> = {};
    // Split the initializer list on top-level commas, so a nested call's own
    // arguments stay with it.
    for (const entry of splitArgs(constructor.initializers)) {
      const call = /^\s*(\w+)\s*\(/.exec(entry);
      if (!call) continue;
      const open = entry.indexOf('(');
      const close = matchParen(entry, open);
      if (close < 0) continue;
      const name = call[1]!;
      const args = splitArgs(entry.slice(open + 1, close));
      if (constructors.has(name)) {
        const constructorParams = constructors.get(name)!.params;
        const inherited: Record<string, number> = {};
        for (const [index, argument] of args.entries()) {
          const parameter = constructorParams[index];
          if (!parameter) continue;
          const value = evalExpr(argument, bindings);
          if (value !== null) inherited[parameter] = value;
        }
        Object.assign(values, resolve(name, inherited, seen));
        continue;
      }
      if (args.length !== 1) continue;
      const value = evalExpr(args[0]!, bindings);
      if (value !== null) values[name] = value;
    }
    return values;
  };

  const out: Record<string, Record<string, number>> = {};
  for (const cls of constructors.keys()) {
    const values = resolve(cls, {}, new Set());
    if (Object.keys(values).length) out[cls] = values;
  }
  return out;
}
