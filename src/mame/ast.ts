/**
 * A small, source-preserving AST for the C++ dialect used by MAME drivers.
 *
 * This is intentionally MAME-specific. It recognizes the constructs mamekit
 * compiles: macro invocations, class member functions, statements, and fluent
 * call chains. Unknown C++ remains source text with a span instead of being
 * guessed at or discarded.
 */

import { instantiateVariadicTemplates } from './variadic-template.ts';

export interface SourceSpan {
  file: string;
  start: number;
  end: number;
  line: number;
  column: number;
  endLine: number;
  endColumn: number;
}

export interface MameCall {
  name: string;
  args: string[];
  templateArgs: string[];
  operator: '' | '.' | '->';
  span: SourceSpan;
}

export interface MameStatement {
  kind: 'statement';
  text: string;
  calls: MameCall[];
  span: SourceSpan;
}

export interface MameFunction {
  kind: 'function';
  className: string;
  name: string;
  /** Function-template parameters declared immediately before this definition. */
  templateParameters?: string[];
  /**
   * The declared return type, storage keywords dropped (`rectangle`), for a
   * definition written out in full. A braced `return { ... };` is a list
   * initialisation of this type.
   */
  returnType?: string;
  /**
   * A definition inside its class body declared to return an lvalue
   * reference (`u16 &REG(unsigned m, unsigned s)`). Those definitions carry
   * no `returnType`, and this is the one fact about it a caller needs.
   */
  returnsReference?: true;
  /**
   * The type a definition inside its class body is declared to return
   * (`inline double input(int n)`), kept apart from `returnType`: it tells a
   * caller the call's arithmetic, a DISCRETE node's `input(n) / input(m)`
   * being a double division.
   */
  inlineReturnType?: string;
  /** A file-scope function's enclosing namespace (`emu::detail`). */
  namespace?: string;
  /**
   * A file-scope function template's parameter list as written
   * (`typename T = int, typename U, std::size_t N, typename... V`).
   */
  template?: string;
  parameters: string;
  body: string;
  statements: MameStatement[];
  span: SourceSpan;
  bodySpan: SourceSpan;
}

export interface MameMacro {
  kind: 'macro';
  name: string;
  args: string[];
  text: string;
  span: SourceSpan;
}

export interface MameClass {
  kind: 'class';
  name: string;
  /** Base class names with any template argument list stripped. */
  bases: string[];
  /** Template arguments this class supplies to a template base, by base name. */
  baseTemplateArguments?: Record<string, string[]>;
  /** Template parameter names when this class is itself a template. */
  templateParameters?: string[];
  body: string;
  span: SourceSpan;
  bodySpan: SourceSpan;
}

export interface MameTranslationUnit {
  file: string;
  source: string;
  masked: string;
  macros: MameMacro[];
  classes: MameClass[];
  functions: MameFunction[];
}

export interface MameAst {
  units: MameTranslationUnit[];
}

const MASKED = new Map<string, string>();

/**
 * Replace comments with spaces while preserving byte offsets and newlines.
 * Kept for the last few large sources: the parser masks the same whole file
 * once per function and call chain it reads from it.
 */
export function maskComments(source: string): string {
  const cached = MASKED.get(source);
  if (cached !== undefined) return cached;
  const masked = maskCommentsOnce(source);
  if (source.length > 4096) {
    if (MASKED.size >= 8) MASKED.delete(MASKED.keys().next().value!);
    MASKED.set(source, masked);
  }
  return masked;
}

function maskCommentsOnce(source: string): string {
  const chars = [...source];
  let i = 0;
  while (i < chars.length) {
    const numericSeparator = chars[i] === "'" &&
      /[0-9A-Fa-f]/.test(chars[i - 1] ?? '') &&
      /[0-9A-Fa-f]/.test(chars[i + 1] ?? '');
    if (numericSeparator) {
      i++;
      continue;
    }
    if (chars[i] === '"' || chars[i] === "'") {
      const quote = chars[i++];
      while (i < chars.length) {
        if (chars[i] === '\\') i += 2;
        else if (chars[i++] === quote) break;
      }
      continue;
    }
    if (chars[i] === '/' && chars[i + 1] === '/') {
      chars[i++] = ' ';
      chars[i++] = ' ';
      while (i < chars.length && chars[i] !== '\n') chars[i++] = ' ';
      continue;
    }
    if (chars[i] === '/' && chars[i + 1] === '*') {
      chars[i++] = ' ';
      chars[i++] = ' ';
      while (i < chars.length) {
        if (chars[i] === '*' && chars[i + 1] === '/') {
          chars[i++] = ' ';
          chars[i++] = ' ';
          break;
        }
        if (chars[i] !== '\n' && chars[i] !== '\r') chars[i] = ' ';
        i++;
      }
      continue;
    }
    i++;
  }
  return chars.join('');
}

/**
 * Statement heads that look exactly like a function definition once the
 * leading type run is allowed to be anything: `else if (x) {`, `do { ... }`.
 */
const CONTROL_KEYWORDS = new Set([
  'if', 'else', 'for', 'while', 'switch', 'do', 'catch', 'return', 'sizeof', 'namespace',
]);

/**
 * The units last parsed, by file and source. A device compiles each class it
 * nests (DISCRETE has one per node type) against the same sources, and the
 * function scan below re-ran on every one: a third of DISCRETE's compile
 * (#265). Callers rewrite what they are given (variadic templates, overload
 * names), so each gets its own copy.
 */
const PARSED = new Map<string, Map<string, MameTranslationUnit>>();
let parsedCount = 0;

export function parseMameSource(file: string, source: string): MameTranslationUnit {
  let byFile = PARSED.get(file);
  let unit = byFile?.get(source);
  if (!unit) {
    unit = parseMameSourceOnce(file, source);
    // Bounded by count, not file: one compile reads a few dozen files, some
    // in two or three spellings (preprocessed, specialised).
    if (parsedCount >= 512) {
      PARSED.clear();
      parsedCount = 0;
      byFile = undefined;
    }
    if (!byFile) PARSED.set(file, byFile = new Map());
    byFile.set(source, unit);
    parsedCount++;
  }
  return structuredClone(unit);
}

function parseMameSourceOnce(file: string, source: string): MameTranslationUnit {
  // A call operator is the method `__call`, which a call on the object
  // lowers to: the slapstic's address predicate is `bool operator()(offs_t a)`.
  // Respelled in place, so every offset into the masked text still holds.
  const masked = maskComments(source)
    .replace(/\boperator\s*\(\s*\)(\s*)\(/g, call => `${'__call'.padEnd(call.length - 1)}(`);
  const lineStarts = buildLineStarts(source);
  const span = (start: number, end: number) => makeSpan(file, lineStarts, start, end);

  const functions: MameFunction[] = [];
  const occupied: [number, number][] = [];
  // `const noexcept` too: the 6805's `execute_cycles_to_clocks` is defined
  // that way, and skipping it lost the core's divide-by-four clock. The class
  // may be padded to align a column of definitions: the slapstic defines its
  // states' `state_id()` as `atari_slapstic_device::idle              ::state_id()`.
  const functionRe =
    /(?:^|\n)\s*(?:[\w:<>,~*&]+\s+)+(?:[*&]+\s*)?(\w+(?:::\w+)*)(?:\s*<[^<>();{}]*>)?[^\S\n]*::(\w+)\s*\(([^;{}]*)\)\s*(?:(?:const|noexcept)\s*)*\{/g;
  let fm: RegExpExecArray | null;
  while ((fm = functionRe.exec(masked)) !== null) {
    const braceStart = masked.indexOf('{', fm.index + fm[0].length - 1);
    const braceEnd = matchPair(masked, braceStart, '{', '}');
    if (braceEnd < 0) continue;
    const qualifiedName = masked.slice(fm.index, braceStart)
      .search(new RegExp(`\\b${fm[1]}\\b`)) + fm.index;
    const lineStart = masked.lastIndexOf('\n', qualifiedName) + 1;
    const start = lineStart + (masked.slice(lineStart, qualifiedName).search(/\S/) < 0
      ? masked.slice(lineStart, qualifiedName).length
      : masked.slice(lineStart, qualifiedName).search(/\S/));
    const bodyStart = braceStart + 1;
    const body = source.slice(bodyStart, braceEnd);
    const templateParameters = functionTemplateParameters(masked, fm.index, fm[1]!);
    // `template <u8 Bank> u8 cls::fn` on one line: the header is not the type.
    const returnType = masked.slice(start, qualifiedName)
      .replace(/^\s*template\s*<[^<>]*>/, ' ')
      .replace(/\b(?:virtual|static|inline|constexpr|ATTR_COLD|ATTR_HOT)\b/g, ' ')
      .replace(/\s+/g, ' ').trim();
    functions.push({
      kind: 'function',
      className: fm[1],
      name: fm[2],
      ...(templateParameters.length ? { templateParameters } : {}),
      ...(returnType && returnType !== 'void' ? { returnType } : {}),
      // A comment beside a parameter is not one: the Votrax's filter builders
      // note each capacitor (`double c1t, // Unswitched cap, input, top`), and
      // split on its commas the comment became three more parameters.
      parameters: source.slice(
        masked.indexOf('(', fm.index),
        matchPair(masked, masked.indexOf('(', fm.index), '(', ')') + 1,
      ).slice(1, -1).replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' '),
      body,
      statements: parseStatements(file, source, masked, bodyStart, braceEnd, lineStarts),
      span: span(start, braceEnd + 1),
      bodySpan: span(bodyStart, braceEnd),
    });
    occupied.push([start, braceEnd + 1]);
    functionRe.lastIndex = braceEnd + 1;
  }

  const memberMacroRe =
    /\b(INTERRUPT_GEN_MEMBER|TIMER_CALLBACK_MEMBER|TIMER_DEVICE_CALLBACK_MEMBER|IRQ_CALLBACK_MEMBER|TILEMAP_MAPPER_MEMBER|TILE_GET_INFO_MEMBER|K051960_CB_MEMBER|K052109_CB_MEMBER|K053246_CB_MEMBER|QUICKLOAD_LOAD_MEMBER|SNAPSHOT_LOAD_MEMBER|DEVICE_IMAGE_LOAD_MEMBER|DEVICE_IMAGE_UNLOAD_MEMBER|INPUT_CHANGED_MEMBER|MC6845_RECONFIGURE|MC6845_BEGIN_UPDATE|MC6845_UPDATE_ROW|MC6845_END_UPDATE|MC6845_ON_UPDATE_ADDR_CHANGED)\s*\(\s*(\w+)::(\w+)\s*\)\s*\{/g;
  while ((fm = memberMacroRe.exec(masked)) !== null) {
    const braceStart = masked.indexOf('{', fm.index + fm[0].length - 1);
    const braceEnd = matchPair(masked, braceStart, '{', '}');
    if (braceEnd < 0) continue;
    const bodyStart = braceStart + 1;
    // A member-macro definition can itself be a template. MAME writes
    // `template <unsigned A, unsigned... B> TIMER_CALLBACK_MEMBER(...)`, and
    // without its parameter list the method was emitted with the parameter
    // still spelled `A` -- Sinistar's sound command went to `m_pia[A]`, which
    // resolves to nothing, so its sound board was never addressed.
    const macroTemplate = memberMacroTemplateParameters(masked, fm.index);
    functions.push({
      kind: 'function',
      className: fm[2],
      name: fm[3],
      parameters: memberMacroParameters(fm[1]),
      ...(macroTemplate.length ? { templateParameters: macroTemplate } : {}),
      body: source.slice(bodyStart, braceEnd),
      statements: parseStatements(file, source, masked, bodyStart, braceEnd, lineStarts),
      span: span(fm.index, braceEnd + 1),
      bodySpan: span(bodyStart, braceEnd),
    });
    occupied.push([fm.index, braceEnd + 1]);
    memberMacroRe.lastIndex = braceEnd + 1;
  }

  const videoStartRe =
    /\bVIDEO_START_MEMBER\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)\s*\{/g;
  while ((fm = videoStartRe.exec(masked)) !== null) {
    const braceStart = masked.indexOf('{', fm.index + fm[0].length - 1);
    const braceEnd = matchPair(masked, braceStart, '{', '}');
    if (braceEnd < 0) continue;
    const bodyStart = braceStart + 1;
    const rawBody = source.slice(bodyStart, braceEnd);
    // VIDEO_START_CALL_MEMBER(x) runs another of the class's video starts,
    // which this parser names video_start_x: call it as that method (Donkey
    // Kong's video_start_dkong starts with dkong_base's). The same length, so
    // every line and column stays where the source has it.
    const calls = /\bVIDEO_START_CALL_MEMBER\s*\(\s*(\w+)\s*\)/g;
    const body = calls.test(rawBody)
      ? rawBody.replace(calls, (whole, name: string) => `video_start_${name}()`.padEnd(whole.length, ' '))
      : undefined;
    functions.push({
      kind: 'function',
      className: fm[1],
      name: `video_start_${fm[2]}`,
      parameters: '',
      body: body ?? rawBody,
      statements: body === undefined
        ? parseStatements(file, source, masked, bodyStart, braceEnd, lineStarts)
        : parseStatements(file, body, maskComments(body), 0, body.length, buildLineStarts(body)),
      span: span(fm.index, braceEnd + 1),
      bodySpan: span(bodyStart, braceEnd),
    });
    occupied.push([fm.index, braceEnd + 1]);
    videoStartRe.lastIndex = braceEnd + 1;
  }

  // MAME's legacy lifecycle overrides are function definitions hidden behind
  // macros. Give them stable names so extraction can select the override that
  // belongs to a machine config and compile it like any other driver method.
  // MACHINE_RESET_CALL_MEMBER(common) runs the class's machine_reset_common,
  // so it is that call, the same length, as VIDEO_START_CALL_MEMBER is above:
  // a machine's lifecycle lists only the override it runs.
  const lifecycleRe =
    /\bMACHINE_(START|RESET)_MEMBER\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)\s*\{/g;
  while ((fm = lifecycleRe.exec(masked)) !== null) {
    const braceStart = masked.indexOf('{', fm.index + fm[0].length - 1);
    const braceEnd = matchPair(masked, braceStart, '{', '}');
    if (braceEnd < 0) continue;
    const bodyStart = braceStart + 1;
    const kind = fm[1]!.toLowerCase();
    const rawBody = source.slice(bodyStart, braceEnd);
    const body = rawBody.replace(
      new RegExp(`\\bMACHINE_${fm[1]}_CALL_MEMBER\\s*\\(\\s*(\\w+)\\s*\\)`, 'g'),
      (whole, name: string) => `machine_${kind}_${name}()`.padEnd(whole.length, ' '),
    );
    functions.push({
      kind: 'function',
      className: fm[2]!,
      name: `machine_${kind}_${fm[3]}`,
      parameters: '',
      body,
      statements: parseStatements(
        file,
        body,
        maskComments(body),
        0,
        body.length,
        buildLineStarts(body),
      ),
      span: span(fm.index, braceEnd + 1),
      bodySpan: span(bodyStart, braceEnd),
    });
    occupied.push([fm.index, braceEnd + 1]);
    lifecycleRe.lastIndex = braceEnd + 1;
  }

  const classes: MameClass[] = [];
  // MAME decorates some declarations between `class` and the actual name
  // (`class ATTR_COLD upd775x_device : ...`).  Treat those export/attribute
  // markers as declaration syntax, not as the class identifier, or the base
  // disappears from every derived device's executable hierarchy.
  // A nested type may be defined out of its class, qualified
  // (`struct floppy_image_device::fs_enum : public ... {`). Read as a bare
  // name, that definition was a second `floppy_image_device` and replaced the
  // real one, members and all.
  const classRe = /\b(?:class|struct)\s+(?:ATTR_\w+\s+)*((?:\w+::)*\w+)\s*(?::(?!:)\s*([^;{]+))?\{/g;
  let cm: RegExpExecArray | null;
  while ((cm = classRe.exec(masked)) !== null) {
    const braceStart = masked.indexOf('{', cm.index + cm[0].length - 1);
    const braceEnd = matchPair(masked, braceStart, '{', '}');
    if (braceEnd < 0) continue;
    // MAME device families are sometimes templates instantiated per data width
    // (buffered_spriteram_device<u8> and kin). Keep the base name and record
    // the arguments so the instantiated width stays source-derived.
    const bases: string[] = [];
    const baseTemplateArguments: Record<string, string[]> = {};
    for (const raw of splitMameArgs(cm[2] ?? '')) {
      const base = raw.replace(/\b(public|protected|private|virtual)\b/g, '').trim();
      const templated = /^(\w+(?:::\w+)*)\s*<([^<>]*)>$/.exec(base);
      const name = (templated?.[1] ?? base).split('::').at(-1)!;
      if (!/^\w+$/.test(name)) continue;
      bases.push(name);
      if (templated) {
        baseTemplateArguments[name] = splitMameArgs(templated[2]!)
          .map(argument => argument.trim())
          .filter(Boolean);
      }
    }
    const templateParameters = classTemplateParameters(masked, cm.index);
    const owner = classes.filter(candidate => candidate.bodySpan.start <= cm!.index && candidate.bodySpan.end > braceEnd).at(-1);
    const declaration: MameClass = {
      kind: 'class',
      name: owner ? `${owner.name}::${cm[1]}` : cm[1],
      bases,
      ...(Object.keys(baseTemplateArguments).length ? { baseTemplateArguments } : {}),
      ...(templateParameters.length ? { templateParameters } : {}),
      body: source.slice(braceStart + 1, braceEnd),
      span: span(cm.index, braceEnd + 1),
      bodySpan: span(braceStart + 1, braceEnd),
    };
    classes.push(declaration);

    // Small accessors are commonly defined directly in MAME device headers
    // (for example K005849 scroll RAM). They are executable source just like
    // out-of-class definitions, so retain them in the same function AST.
    const bodyStart = braceStart + 1;
    const bodyMasked = masked.slice(bodyStart, braceEnd);
    // Trailing specifiers, in any order and any number: MAME writes
    // `override ATTR_COLD`, `const noexcept override`, `final` and plain
    // `const`. Accepting only `const` made every method spelled the other ways
    // invisible -- which is how a Game Boy MBC lost `load()`, the one method
    // that installs the cartridge into the CPU's space.
    const inlineRe = /(?:^|[;:]\s*|\n\s*)(?:virtual\s+|inline\s+|static\s+|constexpr\s+)*(?:[\w:<>,~*&]+\s+)+(?:[*&]+\s*)?(\w+)\s*\(([^;{}]*)\)\s*(?:(?:const|noexcept|override|final|ATTR_\w+)\s*)*\{/g;
    let im: RegExpExecArray | null;
    while ((im = inlineRe.exec(bodyMasked)) !== null) {
      const localBrace = bodyMasked.indexOf('{', im.index + im[0].length - 1);
      if (localBrace < 0 || braceDepth(bodyMasked, localBrace) !== 0) continue;
      const localEnd = matchPair(bodyMasked, localBrace, '{', '}');
      if (localEnd < 0) continue;
      const absoluteBrace = bodyStart + localBrace;
      const absoluteEnd = bodyStart + localEnd;
      const inlineStart = bodyStart + im.index + (im[0].startsWith('\n') ? 1 : 0);
      // A member template declared inside the class body. MAME's shared bus
      // interfaces put their address-decode helpers here
      // (`template <unsigned Shift, typename T> static void
      // install_non_power_of_two(...)`), and without the parameter names the
      // specializer cannot tell a compile-time constant from a type.
      // The template header is inside the match, not before it: the type-word
      // run that leads a member declaration happily absorbs
      // `template <unsigned Shift, typename T>` on its way to the name.
      const templateParameters = im[0].includes('template')
        ? templateParameterNames(/template\s*<([^<>]*)>/.exec(im[0])?.[1] ?? '')
        : classTemplateParameters(bodyMasked, im.index);
      const head = im[0].slice(0, im[0].search(new RegExp(`\\b${im[1]}\\s*\\(`)));
      functions.push({
        kind: 'function',
        className: declaration.name,
        name: im[1]!,
        ...(templateParameters.length ? { templateParameters } : {}),
        ...(/(?:^|[^&])&\s*$/.test(head) ? { returnsReference: true } : {}),
        ...((() => {
          const declared = head.replace(/template\s*<[^<>]*>/g, ' ')
            .replace(/\b(?:inline|static|virtual|constexpr|explicit|friend|const|ATTR_COLD)\b/g, ' ').replace(/\s+/g, ' ').trim();
          return declared && declared !== 'void' ? { inlineReturnType: declared } : {};
        })()),
        parameters: source.slice(
          masked.indexOf('(', bodyStart + im.index),
          matchPair(masked, masked.indexOf('(', bodyStart + im.index), '(', ')') + 1,
        ).slice(1, -1),
        body: source.slice(absoluteBrace + 1, absoluteEnd),
        statements: parseStatements(
          file,
          source,
          masked,
          absoluteBrace + 1,
          absoluteEnd,
          lineStarts,
        ),
        span: span(inlineStart, absoluteEnd + 1),
        bodySpan: span(absoluteBrace + 1, absoluteEnd),
      });
      occupied.push([inlineStart, absoluteEnd + 1]);
      inlineRe.lastIndex = localEnd + 1;
    }
    // Continue inside this declaration so nested helper classes retain their
    // own qualified ownership, instead of leaking fields into the device.
    classRe.lastIndex = braceStart + 1;
  }

  // File-scope helper functions. A MAME device source factors small pieces of
  // behaviour out of its class -- gb.cpp writes
  // `constexpr s32 convert_output(s32 sample)` and every Game Boy channel
  // renders its level through it. These belong to no class, so the member
  // passes above never see them, and a call to an unknown function answers
  // zero: the Game Boy mixed four channels of silence however loud the game
  // set the envelopes.
  //
  // Recognized conservatively: a definition starting in column 0, outside
  // every class body and every function already parsed. Anything indented is
  // a member, a nested declaration or a control-flow brace.
  // The type run stays on the name's own line and the parameter list admits no
  // nested parentheses: both keep the match from spanning unrelated source.
  // Greedy across newlines it read `ROM_END` as the return type of the
  // `DEFINE_DEVICE_TYPE(...)` below it and ran the parameter list on through
  // the following constructor's initialiser list -- which buried both macros,
  // and with them the whole Namco 54xx device type.
  const freeFunctionRe =
    /(?:^|\n)((?:[\w:<>,~*&]+[^\S\n]+)+(?:[*&]+[^\S\n]*)?)(\w+)[^\S\n]*\(((?:[^;{}()]|\([^;{}()]*\))*)\)\s*(?:(?:const|noexcept)\s*)*\{/g;
  const classBodies = classes.map(declaration =>
    [declaration.bodySpan.start, declaration.bodySpan.end] as [number, number]);
  // `namespace emu::detail { ... }`, outermost first, for the functions inside.
  const namespaces = [...masked.matchAll(/\bnamespace\s+([\w:]+)\s*\{/g)].map(match => {
    const open = match.index! + match[0].length - 1;
    return { name: match[1]!, open, close: matchPair(masked, open, '{', '}') };
  }).filter(block => block.close > block.open);
  let ff: RegExpExecArray | null;
  while ((ff = freeFunctionRe.exec(masked)) !== null) {
    const start = ff.index + (ff[0].startsWith('\n') ? 1 : 0);
    if (occupied.some(([from, to]) => start >= from && start < to)) continue;
    if (classBodies.some(([from, to]) => start >= from && start < to)) continue;
    // A leading type run that itself ends in `::` is an out-of-class member
    // definition whose class match failed, not a free function.
    if (/::\s*$/.test(ff[1]!)) continue;
    if (CONTROL_KEYWORDS.has(ff[2]!)) continue;
    const braceStart = masked.indexOf('{', ff.index + ff[0].length - 1);
    const braceEnd = matchPair(masked, braceStart, '{', '}');
    if (braceEnd < 0) continue;
    const bodyStart = braceStart + 1;
    const namespace = namespaces
      .filter(block => start > block.open && start < block.close)
      .map(block => block.name)
      .join('::');
    const template = /\btemplate\s*<([^;{}]*)>\s*$/.exec(masked.slice(Math.max(0, start - 512), start))?.[1]?.trim();
    functions.push({
      kind: 'function',
      className: '',
      name: ff[2]!,
      ...(namespace ? { namespace } : {}),
      ...(template !== undefined ? { template } : {}),
      parameters: source.slice(
        masked.indexOf('(', ff.index),
        matchPair(masked, masked.indexOf('(', ff.index), '(', ')') + 1,
      ).slice(1, -1),
      body: source.slice(bodyStart, braceEnd),
      statements: parseStatements(file, source, masked, bodyStart, braceEnd, lineStarts),
      span: span(start, braceEnd + 1),
      bodySpan: span(bodyStart, braceEnd),
    });
    occupied.push([start, braceEnd + 1]);
    freeFunctionRe.lastIndex = braceEnd + 1;
  }

  const macros: MameMacro[] = [];
  const macroRe = /\b([A-Z][A-Z0-9_]+)\s*\(/g;
  let mm: RegExpExecArray | null;
  while ((mm = macroRe.exec(masked)) !== null) {
    if (occupied.some(([start, end]) => mm!.index >= start && mm!.index < end)) {
      continue;
    }
    const open = masked.indexOf('(', mm.index + mm[1].length);
    const close = matchPair(masked, open, '(', ')');
    if (close < 0) continue;
    macros.push({
      kind: 'macro',
      name: mm[1],
      args: splitMameArgs(source.slice(open + 1, close)),
      text: source.slice(mm.index, close + 1),
      span: span(mm.index, close + 1),
    });
    macroRe.lastIndex = close + 1;
  }

  // MACHINE_START_CALL_MEMBER(x) and MACHINE_RESET_CALL_MEMBER(x) may sit in
  // any method, not only another lifecycle override: CPS1's video_start runs
  // `MACHINE_RESET_CALL_MEMBER(cps)`, which picks the game's config row. Each
  // is that call, the same length, wherever it is written.
  for (const fn of functions) {
    if (!/_CALL_MEMBER\b/.test(fn.body)) continue;
    fn.body = fn.body.replace(/\b(MACHINE|VIDEO)_(START|RESET)_CALL_MEMBER\s*\(\s*(\w+)\s*\)/g,
      (whole, owner: string, kind: string, name: string) =>
        `${owner.toLowerCase()}_${kind.toLowerCase()}_${name}()`.padEnd(whole.length, ' '));
  }
  return { file, source, masked, macros, classes, functions };
}

function braceDepth(source: string, end: number): number {
  let depth = 0;
  for (let index = 0; index < end; index++) {
    if (source[index] === '{') depth++;
    else if (source[index] === '}') depth--;
  }
  return depth;
}

/** `template <typename Type>` immediately preceding a class declaration. */
function classTemplateParameters(masked: string, classIndex: number): string[] {
  const preceding = masked.slice(Math.max(0, classIndex - 200), classIndex);
  const match = /template\s*<([^<>]*)>\s*$/.exec(preceding);
  if (!match) return [];
  return templateParameterNames(match[1]!);
}

/** The declared names in a `template <...>` parameter list. */
function templateParameterNames(list: string): string[] {
  return splitMameArgs(list)
    .map(parameter => /(\w+)\s*$/.exec(parameter.trim())?.[1] ?? '')
    .filter(Boolean);
}

/**
 * Template parameters belonging to an out-of-class member definition.
 *
 * A preceding template declaration may instead specialize the class itself
 * (`template<typename T> void device<T>::method()`); in that form the class
 * qualifier contains `<...>` and the parameters are handled by the class
 * hierarchy specializer rather than being mistaken for method parameters.
 */
function functionTemplateParameters(
  masked: string,
  functionIndex: number,
  className: string,
): string[] {
  const header = masked.slice(functionIndex, masked.indexOf('{', functionIndex));
  const escapedClass = className.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (new RegExp(`\\b${escapedClass}\\s*<`).test(header)) {
    // A member template of a class template, defined out of line under two
    // heads: the class's, then its own (`template<typename OutputType, ...>
    // template<int Multiplier> void ssg_resampler<...>::resample_n_1(...)`).
    // The second head is the method's.
    const qualifier = header.search(new RegExp(`\\b${escapedClass}\\s*<`));
    const heads = /template\s*<([^<>]*)>\s*template\s*<([^<>]*)>/.exec(header.slice(0, qualifier)) ??
      /template\s*<([^<>]*)>\s*template\s*<([^<>]*)>\s*(?:[\w:<>,*&\s]*?)$/.exec(
        masked.slice(Math.max(0, functionIndex - 2048), functionIndex));
    return heads ? splitMameArgs(heads[2]!).flatMap(parameter => {
      const name = /([A-Za-z_]\w*)\s*(?:=.*)?$/.exec(parameter.trim())?.[1];
      return name ? [name] : [];
    }) : [];
  }
  // A template parameter type can itself be scoped through the owner class
  // (`device::op_type_t Zero`). The member qualifier is the final occurrence
  // before the method name; selecting the first truncates the template list.
  const classMatches = [...header.matchAll(new RegExp(`\\b${escapedClass}\\s*::`, 'g'))];
  const classIndex = classMatches.at(-1)?.index ?? -1;
  if (classIndex < 0) return [];
  const match = /template\s*<([^<>]*)>[\s\S]*$/.exec(header.slice(0, classIndex)) ??
    /template\s*<([^<>]*)>\s*$/.exec(
      masked.slice(Math.max(0, functionIndex - 2048), functionIndex),
    );
  if (!match) return [];
  return splitMameArgs(match[1]!).flatMap(parameter => {
    const name = /([A-Za-z_]\w*)\s*(?:=.*)?$/.exec(parameter.trim())?.[1];
    return name ? [name] : [];
  });
}


/**
 * Template parameters on a member-macro definition, ignoring any variadic
 * pack.
 *
 * MAME spells the Williams sound-command callback
 * `template <unsigned A, unsigned... B> TIMER_CALLBACK_MEMBER(...)`, and only
 * the leading non-pack parameters are ever supplied by the call sites the
 * compiler specializes (`deferred_snd_cmd_w<2>`). A pack is reported as no
 * parameter at all, which is what an empty pack is.
 */
function memberMacroTemplateParameters(masked: string, macroIndex: number): string[] {
  const before = masked.slice(Math.max(0, macroIndex - 512), macroIndex);
  const match = /template\s*<([^<>]*)>\s*$/.exec(before);
  if (!match) return [];
  return splitMameArgs(match[1]!).flatMap(parameter => {
    const text = parameter.trim();
    if (text.includes('...')) return [];
    const name = /([A-Za-z_]\w*)\s*(?:=.*)?$/.exec(text)?.[1];
    return name ? [name] : [];
  });
}

export function memberMacroParameters(name: string): string {
  if (name === 'INTERRUPT_GEN_MEMBER') return 'device_t &device';
  if (name === 'IRQ_CALLBACK_MEMBER') return 'int irqline';
  if (name === 'TILEMAP_MAPPER_MEMBER') {
    return 'u32 col, u32 row, u32 num_cols, u32 num_rows';
  }
  if (name === 'TILE_GET_INFO_MEMBER') {
    return 'tilemap_t &tilemap, tile_data &tileinfo, tilemap_memory_index tile_index';
  }
  if (name === 'K051960_CB_MEMBER') {
    return 'int &code, int &color, int &priority, bool &shadow';
  }
  if (name === 'K052109_CB_MEMBER') {
    return 'int layer, int bank, int &code, int &color, int &flags, int &priority';
  }
  if (name === 'K053246_CB_MEMBER') {
    return 'int &code, int &color, int &priority_mask';
  }
  // An image device's load hooks (snapquik.h, diimage.h): the device itself,
  // whose file the hook reads.
  if (name === 'QUICKLOAD_LOAD_MEMBER' || name === 'SNAPSHOT_LOAD_MEMBER') return 'snapshot_image_device &image';
  if (name === 'DEVICE_IMAGE_LOAD_MEMBER' || name === 'DEVICE_IMAGE_UNLOAD_MEMBER') return 'device_image_interface &image';
  // A port field's PORT_CHANGED_MEMBER: the NES Zapper arms its trigger timer
  // here, and reads the timer rather than the button.
  // mc6845.h's delegate signatures: the CRTC calls these for each frame and
  // each raster row, and the driver's row callback draws the picture.
  if (name === 'MC6845_RECONFIGURE') {
    return 'int width, int height, const rectangle &visarea, attoseconds_t frame_period';
  }
  if (name === 'MC6845_BEGIN_UPDATE' || name === 'MC6845_END_UPDATE') {
    return 'bitmap_rgb32 &bitmap, const rectangle &cliprect';
  }
  if (name === 'MC6845_UPDATE_ROW') {
    return 'bitmap_rgb32 &bitmap, const rectangle &cliprect, uint16_t ma, uint8_t ra, ' +
      'uint16_t y, uint8_t x_count, int8_t cursor_x, int de, int hbp, int vbp';
  }
  if (name === 'MC6845_ON_UPDATE_ADDR_CHANGED') return 'int address, int strobe';
  if (name === 'INPUT_CHANGED_MEMBER') return 'ioport_field &field, u32 param, ioport_value oldval, ioport_value newval';
  return 'int param';
}

export function parseMameAst(files: { file: string; source: string }[]): MameAst {
  const units = files.map(({ file, source }) => parseMameSource(file, source));
  instantiateVariadicTemplates(units);
  return { units };
}

export function parseCallChain(
  file: string,
  text: string,
  absoluteStart = 0,
  fullSource = text,
): MameCall[] {
  const masked = maskComments(text);
  const lineStarts = buildLineStarts(fullSource);
  const calls: MameCall[] = [];
  let i = 0;

  while (i < masked.length) {
    while (i < masked.length && /\s/.test(masked[i])) i++;
    let operator: MameCall['operator'] = '';
    if (masked.startsWith('->', i)) { operator = '->'; i += 2; }
    else if (masked[i] === '.') { operator = '.'; i++; }
    else if (calls.length) { i++; continue; }

    while (i < masked.length && /\s/.test(masked[i])) i++;
    const nameMatch = /^[A-Za-z_]\w*/.exec(masked.slice(i));
    if (!nameMatch) { i++; continue; }
    const nameStart = i;
    const name = nameMatch[0];
    i += name.length;
    while (i < masked.length && /\s/.test(masked[i])) i++;

    const templateArgs: string[] = [];
    if (masked[i] === '<') {
      const templateEnd = matchPair(masked, i, '<', '>');
      if (templateEnd < 0) { i++; continue; }
      templateArgs.push(...splitMameArgs(text.slice(i + 1, templateEnd)));
      i = templateEnd + 1;
      while (i < masked.length && /\s/.test(masked[i])) i++;
    }
    if (masked[i] !== '(') {
      if (!calls.length) continue;
      break;
    }
    const close = matchPair(masked, i, '(', ')');
    if (close < 0) break;
    calls.push({
      name,
      args: splitMameArgs(text.slice(i + 1, close)),
      templateArgs,
      operator,
      span: makeSpan(file, lineStarts, absoluteStart + nameStart, absoluteStart + close + 1),
    });
    i = close + 1;
  }
  return calls;
}

/** Out-of-line constructors retain member initializers separately from their body. */
export function parseMameConstructors(file: string, source: string): (MameFunction & { initializers: { name: string; args: string[] }[] })[] {
  const masked = maskComments(source);
  const lineStarts = buildLineStarts(source);
  const result: (MameFunction & { initializers: { name: string; args: string[] }[] })[] = [];
  // A class template's constructor is spelled with its parameters:
  // `fm_operator<RegisterType>::fm_operator(...)`.
  const pattern = /\b(\w+(?:::\w+)*)(?:<[\w\s,]*>)?::(\w+)\s*\(/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(masked))) {
    if (match[1]!.split('::').at(-1) !== match[2]) continue;
    const open = masked.indexOf('(', match.index);
    const close = matchPair(masked, open, '(', ')');
    if (close < 0) continue;
    let cursor = close + 1;
    while (/\s/.test(masked[cursor] ?? '') && cursor < masked.length) cursor++;
    const initializers: { name: string; args: string[] }[] = [];
    if (masked[cursor] === ':') {
      cursor++;
      while (cursor < masked.length) {
        const init = /^\s*([\w:]+)\s*([({])/.exec(masked.slice(cursor));
        if (!init) break;
        const start = cursor + init[0].length - 1;
        const end = matchPair(masked, start, init[2]!, init[2] === '(' ? ')' : '}');
        if (end < 0) break;
        initializers.push({ name: init[1]!, args: splitMameArgs(source.slice(start + 1, end)) });
        cursor = end + 1;
        while (/\s/.test(masked[cursor] ?? '') && cursor < masked.length) cursor++;
        if (masked[cursor] !== ',') break;
        cursor++;
      }
    }
    if (masked[cursor] !== '{') continue;
    const end = matchPair(masked, cursor, '{', '}');
    if (end < 0) continue;
    // Reuse the AST's source-span calculation through a source-preserving
    // statement parse; constructor text and offsets remain those of MAME.
    const span = (start: number, stop: number): SourceSpan => {
      const before = source.slice(0, start).split('\n');
      const through = source.slice(0, stop).split('\n');
      return { file, start, end: stop, line: before.length, column: before.at(-1)!.length + 1,
        endLine: through.length, endColumn: through.at(-1)!.length + 1 };
    };
    result.push({ kind: 'function', className: match[1]!, name: match[2]!,
      parameters: source.slice(open + 1, close), initializers,
      body: source.slice(cursor + 1, end),
      statements: parseStatements(file, source, masked, cursor + 1, end, lineStarts),
      span: span(match.index, end + 1), bodySpan: span(cursor + 1, end) });
    pattern.lastIndex = end + 1;
  }
  return result;
}

export class MameAstIndex {
  readonly ast: MameAst;

  constructor(ast: MameAst) {
    this.ast = ast;
  }

  findMacro(name: string, argIndex?: number, argValue?: string): MameMacro | undefined {
    for (const unit of this.ast.units) {
      for (const macro of unit.macros) {
        if (macro.name !== name) continue;
        if (argIndex === undefined || normalizeArg(macro.args[argIndex] ?? '') === normalizeArg(argValue ?? '')) {
          return macro;
        }
      }
    }
    return undefined;
  }

  findAnyMacro(names: string[], argIndex: number, argValue: string): MameMacro | undefined {
    for (const name of names) {
      const found = this.findMacro(name, argIndex, argValue);
      if (found) return found;
    }
    return undefined;
  }

  findFunction(className: string, name: string): MameFunction | undefined {
    for (const unit of this.ast.units) {
      const found = unit.functions.find(fn => fn.className === className && fn.name === name);
      if (found) return found;
    }
    return undefined;
  }

  /**
   * The overloads of `name` declared by the nearest class in `className`'s
   * hierarchy that declares it, when there is more than one. A board handler
   * is keyed by name, so each overload is its own handler, `name__aN` by its
   * parameter count (overloadedName): taitosj's copy_layer has a five- and a
   * six-parameter form, and keyed by name only one of them existed.
   */
  overloadsInHierarchy(className: string, name: string): MameFunction[] {
    const visited = new Set<string>();
    const find = (candidate: string): MameFunction[] => {
      if (visited.has(candidate)) return [];
      visited.add(candidate);
      const own = this.ast.units.flatMap(unit => unit.functions)
        .filter(fn => fn.className === candidate && fn.name === name);
      if (own.length) return own;
      const declaration = this.ast.units.flatMap(unit => unit.classes).find(cls => cls.name === candidate);
      for (const base of declaration?.bases ?? []) {
        const inherited = find(base.split('::').at(-1)!);
        if (inherited.length) return inherited;
      }
      return [];
    };
    const found = find(className);
    return new Set(found.map(functionArity)).size > 1 ? found : [];
  }

  /** Find a method only when its declaring class is unambiguous in the AST. */
  findUniqueFunction(name: string): MameFunction | undefined {
    const matches = this.ast.units
      .flatMap(unit => unit.functions)
      .filter(fn => fn.name === name);
    return matches.length === 1 ? matches[0] : undefined;
  }

  /**
   * Every class deriving from `className` that redefines `name`, i.e. the
   * candidate targets of a virtual call made on a `className` reference.
   *
   * MAME drivers lean on this constantly: popeye's tnx1_state::screen_update
   * calls draw_background(), and which of the three implementations runs is
   * decided by the driver class the GAME macro selected, not by the class the
   * caller happens to be written in.
   */
  overridesOf(className: string, name: string): MameFunction[] {
    return this.ast.units
      .flatMap(unit => unit.classes)
      .filter(declaration =>
        declaration.name !== className && this.derivesFrom(declaration.name, className))
      .map(declaration => this.findFunction(declaration.name, name))
      .filter((fn): fn is MameFunction => Boolean(fn));
  }

  /** Whether `className` is `base` or inherits from it, transitively. */
  derivesFrom(className: string, base: string, seen = new Set<string>()): boolean {
    if (className === base) return true;
    if (seen.has(className)) return false;
    seen.add(className);
    const declaration = this.ast.units
      .flatMap(unit => unit.classes)
      .find(cls => cls.name === className);
    return (declaration?.bases ?? [])
      .some(parent => this.derivesFrom(parent.split('::').at(-1)!, base, seen));
  }

  /**
   * MAME virtual dispatch: the implementation an object of dynamic type
   * `dynamicClass` runs for a call written against `staticClass`.
   *
   * An override that chains to its base (tpp2_state::screen_vblank calls
   * tnx1_state::screen_vblank) needs both bodies live at once, which the
   * generated call graph cannot express yet, so those keep the base body.
   */
  findDispatchedFunction(
    dynamicClass: string | undefined,
    staticClass: string,
    name: string,
  ): MameFunction | undefined {
    const base = this.findFunctionInHierarchy(staticClass, name);
    if (!dynamicClass || !base || !this.derivesFrom(dynamicClass, base.className)) return base;
    const dispatched = this.findFunctionInHierarchy(dynamicClass, name);
    if (!dispatched || dispatched === base) return base;
    return new RegExp(`\\w+::${name}\\s*\\(`).test(dispatched.body) ? base : dispatched;
  }

  /**
   * The device class a `required_device<T> m_x` / `optional_device<T> m_x`
   * finder declares, looked up through `className`'s hierarchy.
   */
  finderClass(className: string, member: string): string | undefined {
    const visited = new Set<string>();
    const pattern = new RegExp(
      `\\b(?:required|optional)_device\\s*<\\s*([\\w:]+)\\s*>\\s*${member}\\s*[;{]`,
    );
    const find = (candidate: string): string | undefined => {
      if (visited.has(candidate)) return undefined;
      visited.add(candidate);
      const declaration = this.ast.units
        .flatMap(unit => unit.classes)
        .find(cls => cls.name === candidate);
      const own = declaration ? pattern.exec(declaration.body)?.[1] : undefined;
      if (own) return own.split('::').at(-1);
      for (const base of declaration?.bases ?? []) {
        const inherited = find(base.split('::').at(-1)!);
        if (inherited) return inherited;
      }
      return undefined;
    };
    return find(className);
  }

  findFunctionInHierarchy(className: string, name: string): MameFunction | undefined {
    const visited = new Set<string>();
    const find = (candidate: string): MameFunction | undefined => {
      if (visited.has(candidate)) return undefined;
      visited.add(candidate);
      const own = this.findFunction(candidate, name);
      if (own) return own;
      const declaration = this.ast.units
        .flatMap(unit => unit.classes)
        .find(cls => cls.name === candidate);
      for (const base of declaration?.bases ?? []) {
        const inherited = find(base.split('::').at(-1)!);
        if (inherited) return inherited;
      }
      return undefined;
    };
    return find(className);
  }

  findStatement(text: string, within?: MameFunction): MameStatement | undefined {
    const wanted = normalizeSource(text);
    const functions = within ? [within] : this.ast.units.flatMap(unit => unit.functions);
    return functions.flatMap(fn => fn.statements).find(stmt => normalizeSource(stmt.text) === wanted);
  }
}

export function spanProps(span: SourceSpan | undefined): Record<string, string | number> {
  return span ? {
    sourceFile: span.file,
    sourceLine: span.line,
    sourceColumn: span.column,
    sourceEndLine: span.endLine,
  } : {};
}

function parseStatements(
  file: string,
  source: string,
  masked: string,
  start: number,
  end: number,
  lineStarts: number[],
): MameStatement[] {
  const statements: MameStatement[] = [];
  let statementStart = start;
  let parenDepth = 0;
  let braceDepth = 0;
  let bracketDepth = 0;

  for (let i = start; i < end; i++) {
    const c = masked[i];
    if (c === '(') parenDepth++;
    else if (c === ')') parenDepth--;
    else if (c === '{') braceDepth++;
    else if (c === '}') braceDepth--;
    else if (c === '[') bracketDepth++;
    else if (c === ']') bracketDepth--;
    else if (c === ';' && parenDepth === 0 && braceDepth === 0 && bracketDepth === 0) {
      const maskedStatement = masked.slice(statementStart, i);
      const leading = maskedStatement.search(/\S/);
      if (leading >= 0) {
        const absoluteStart = statementStart + leading;
        const raw = source.slice(absoluteStart, i).trim();
        statements.push({
          kind: 'statement',
          text: raw,
          calls: parseCallChain(file, raw, absoluteStart, source),
          span: makeSpan(file, lineStarts, absoluteStart, i + 1),
        });
      }
      statementStart = i + 1;
    }
  }
  return statements;
}

function matchPair(source: string, open: number, left: string, right: string): number {
  if (open < 0 || source[open] !== left) return -1;
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    const c = source[i];
    // Apostrophes between digits are C++ numeric separators (`640'000`), not
    // character literals. Treating one as an opening quote skips the rest of
    // a class declaration and can erase an entire device base class.
    const numericSeparator = c === "'" &&
      /[0-9A-Fa-f]/.test(source[i - 1] ?? '') &&
      /[0-9A-Fa-f]/.test(source[i + 1] ?? '');
    if (c === '"' || (c === "'" && !numericSeparator)) {
      const quote = c;
      for (i++; i < source.length; i++) {
        if (source[i] === '\\') i++;
        else if (source[i] === quote) break;
      }
    } else if (c === left) depth++;
    else if (c === right && --depth === 0) return i;
  }
  return -1;
}

/** A function's parameter count, `(void)` and `()` both none. */
export function functionArity(fn: { parameters: string }): number {
  const parameters = fn.parameters.trim();
  return parameters === '' || parameters === 'void' ? 0 : splitMameArgs(parameters).length;
}

/** The handler name of one overload: `copy_layer__a6`. */
export function overloadedName(name: string, arity: number): string {
  return `${name}__a${arity}`;
}

/** `copy_layer__a6` back to its name and arity. */
export function parseOverloadedName(method: string): { name: string; arity: number } | undefined {
  const match = /^(\w+?)__a(\d+)$/.exec(method);
  return match ? { name: match[1]!, arity: Number(match[2]) } : undefined;
}

/**
 * Calls to an overloaded method of `className`, renamed to the overload their
 * argument count selects. A member call (`x.f(`, `x->f(`) or a qualified one
 * is another object's, and is left alone.
 */
export function lowerOverloadedCalls(body: string, ast: MameAstIndex, className: string): string {
  let out = '';
  let last = 0;
  for (const match of body.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)) {
    const before = match.index ? body[match.index - 1] : '';
    if (before === '.' || before === '>' || before === ':') continue;
    const overloads = ast.overloadsInHierarchy(className, match[1]!);
    if (!overloads.length) continue;
    const open = match.index! + match[0].length - 1;
    let close = open;
    for (let depth = 0; close < body.length; close++) {
      if (body[close] === '(') depth++;
      else if (body[close] === ')' && --depth === 0) break;
    }
    const inner = body.slice(open + 1, close).trim();
    const arity = inner === '' ? 0 : splitMameArgs(inner).length;
    if (!overloads.some(fn => functionArity(fn) === arity)) continue;
    out += body.slice(last, match.index) + overloadedName(match[1]!, arity) + body.slice(match.index! + match[1]!.length, open);
    last = open;
  }
  return out + body.slice(last);
}

export function splitMameArgs(source: string): string[] {
  const args: string[] = [];
  let current = '';
  const closing: string[] = [];
  const pairs: Record<string, string> = { '(': ')', '{': '}', '[': ']', '<': '>' };

  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (c === '"' || c === "'") {
      const quote = c;
      current += c;
      for (i++; i < source.length; i++) {
        current += source[i];
        if (source[i] === '\\') current += source[++i] ?? '';
        else if (source[i] === quote) break;
      }
    } else if (source.startsWith('<<', i)) {
      current += '<<';
      i++;
    } else if (source.startsWith('>>', i) && closing.at(-1) !== '>') {
      current += '>>';
      i++;
    } else if (pairs[c]) {
      closing.push(pairs[c]);
      current += c;
    } else if (closing.at(-1) === c) {
      closing.pop();
      current += c;
    } else if (c === ',' && !closing.length) {
      args.push(current.trim());
      current = '';
    } else {
      current += c;
    }
  }
  if (current.trim()) args.push(current.trim());
  return args;
}

/**
 * The few sources line starts were last built for. parseCallChain is handed
 * the whole file each time it reads one call chain from it, and rebuilt per
 * chain the line index was nine tenths of compiling the 6502 (958 methods).
 */
const LINE_STARTS = new Map<string, number[]>();

function buildLineStarts(source: string): number[] {
  const cached = LINE_STARTS.get(source);
  if (cached) return cached;
  const starts = [0];
  for (let i = 0; i < source.length; i++) if (source[i] === '\n') starts.push(i + 1);
  if (source.length > 4096) {
    if (LINE_STARTS.size >= 8) LINE_STARTS.delete(LINE_STARTS.keys().next().value!);
    LINE_STARTS.set(source, starts);
  }
  return starts;
}

function makeSpan(file: string, lineStarts: number[], start: number, end: number): SourceSpan {
  const startPos = offsetPosition(lineStarts, start);
  const endPos = offsetPosition(lineStarts, Math.max(start, end - 1));
  return {
    file,
    start,
    end,
    line: startPos.line,
    column: startPos.column,
    endLine: endPos.line,
    endColumn: endPos.column,
  };
}

function offsetPosition(lineStarts: number[], offset: number): { line: number; column: number } {
  let low = 0;
  let high = lineStarts.length;
  while (low + 1 < high) {
    const mid = (low + high) >>> 1;
    if (lineStarts[mid] <= offset) low = mid;
    else high = mid;
  }
  return { line: low + 1, column: offset - lineStarts[low] + 1 };
}

function normalizeArg(value: string): string {
  const trimmed = value.trim();
  return trimmed.startsWith('"') && trimmed.endsWith('"') ? trimmed.slice(1, -1) : trimmed;
}

function normalizeSource(value: string): string {
  return value
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\s*(->|::|[<>()=,.;{}])\s*/g, '$1');
}
