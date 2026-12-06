// File-scope constant aggregates, lowered to data.
//
// MAME describes some boards as tables a device walks when it starts. A
// DISCRETE sound board is `DISCRETE_SOUND_START(name) ... DISCRETE_SOUND_END`,
// which discrete.h's macros expand to `const discrete_block name[] = { ... };`,
// one brace-initialised block per node, each naming its node class through
// `&discrete_node_factory<C>::create` and its description through a pointer
// to another constant (`&qix_attn_table`). The machine config hands the table
// to the device (`DISCRETE(config, m_discrete, qix_discrete)`), so it reaches
// the generated device as configuration: the values the initialiser spells,
// named by the struct's fields, with what each pointer points at in its place.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { evalExpr, expandConstexprCalls, parseConstexprFunctions } from '../kg/parse.ts';
import { parseMameAst, splitMameArgs } from './ast.ts';
import { CPreprocessor } from './c-preprocessor.ts';
import { numericConstants, structDeclarations, type GeneratedStructField } from './device-compiler.ts';

export type AggregateValue = number | string | AggregateValue[] | { [field: string]: AggregateValue };

/** The constant aggregates one driver file declares, after its preprocessor. */
export interface DriverAggregates {
  /** Whether the file declares a constant aggregate of this name. */
  has(name: string): boolean;
  /**
   * Whether the aggregate is a class's static member, which the class's
   * methods see from any translation unit, not only the one defining it.
   */
  isMember(name: string): boolean;
  /**
   * The file's numeric constants after its preprocessor: qix_a.cpp's
   * `QIX_DAC_DATA = NODE_01` names an enumerator discrete.h only declares
   * through NODE_DEF, which the graph reads as written cannot evaluate.
   */
  readonly constants: Readonly<Record<string, number>>;
  /** Its value, or undefined with the reason in `diagnostics`. */
  lower(name: string): AggregateValue | undefined;
  readonly diagnostics: string[];
}

interface Declaration {
  type: string;
  array: boolean;
  initializer: string;
  /** Defined through its class (`tnx1_state::txt_mb7051_net_info`): a static member. */
  member: boolean;
}

/**
 * The aggregates of `file`, preprocessed with the headers `headers` allows
 * (the device's own, which define the table macros and the structs) and the
 * driver's directory, which holds its other headers.
 */
export function driverAggregates(
  mameSrc: string,
  file: string,
  headers: (file: string) => boolean,
): DriverAggregates {
  const own = dirname(file);
  const preprocessor = new CPreprocessor({
    read: (path, from) => {
      for (const full of [join(dirname(from), path), join(mameSrc, 'src/devices', path), join(mameSrc, 'src/mame', path), join(mameSrc, 'src/emu', path)]) {
        const candidate = relative(mameSrc, full);
        if (!existsSync(full) || !/\.(?:h|hxx|ipp)$/.test(candidate)) continue;
        if (dirname(candidate) !== own && !headers(candidate)) continue;
        return { path: full, source: readFileSync(full, 'utf8') };
      }
      return undefined;
    },
  });
  const text = preprocessor.run(join(mameSrc, file), readFileSync(join(mameSrc, file), 'utf8'));
  const declarations = aggregateDeclarations(text);
  const constants = numericConstants(text);
  // A `#define` is gone once the preprocessor has run, and a driver names its
  // nodes that way: asteroid_a.cpp's `#define ASTEROID_SAUCER_SND_EN NODE_01`,
  // which a latch wires to `write_line<ASTEROID_SAUCER_SND_EN>`.
  const macroValues = (): void => {
    for (const name of preprocessor.objectMacros()) {
      if (constants[name] !== undefined || !/^[A-Z_][A-Z0-9_]*$/.test(name)) continue;
      const value = numeric(preprocessor.expand(name));
      if (value !== undefined) constants[name] = value;
    }
  };
  const structs = structDeclarations([{ file, source: text }], constants);
  // A struct declared inside a class is named through it:
  // `discrete_dss_inverter_osc_node::description`.
  for (const declaration of parseMameAst([{ file, source: text }]).units.flatMap(unit => unit.classes)) {
    if (!/\bstruct\s+\w+\s*\{/.test(declaration.body)) continue;
    for (const [name, fields] of structDeclarations([{ file, source: declaration.body }], constants)) {
      structs.set(`${declaration.name}::${name}`, fields);
    }
  }
  const diagnostics: string[] = [];
  const lowered = new Map<string, AggregateValue | undefined>();
  const resolving = new Set<string>();

  // rescap.h's RES_K and CAP_U are constexpr functions, not macros.
  const functions = parseConstexprFunctions(text);
  const numeric = (expression: string): number | undefined => {
    // An XTAL's arithmetic is its frequency: `(XTAL(61'440'000) / 5).dvalue()`.
    // A literal may lead with its point: phoenix's `CAP_U(.001)`.
    // A class's enumerator spelled through its class is the enumerator:
    // `discrete_dss_inverter_osc_node::IS_TYPE1`.
    // An rgb_t is the packed word the interpreter makes of palette.h's
    // constexpr constructors (execute.ts), in the host framebuffer's byte
    // order -- alpha, blue, green, red from the top: vicdual's pens_from_color_prom
    // is a table of `rgb_t(0x00, 0xff, 0x00)` and `rgb_t::black()`, and
    // unlowered every Sega VIC Dual colour screen drew nothing but black.
    const packed = expression
      .replace(/\brgb_t\s*::\s*black\s*\(\s*\)/g, 'rgb_t(0, 0, 0)')
      .replace(/\brgb_t\s*::\s*white\s*\(\s*\)/g, 'rgb_t(255, 255, 255)')
      .replace(/\brgb_t\s*\(([^()]*)\)/g, (whole, inner: string) => {
        const channels = inner.split(',').map(channel => channel.trim());
        const [a, r, g, b] = channels.length === 3 ? ['255', ...channels] : channels;
        return channels.length === 3 || channels.length === 4
          ? `((((${a}) & 255) * 16777216) + (((${b}) & 255) * 65536) + (((${g}) & 255) * 256) + ((${r}) & 255))`
          : whole;
      });
    const unqualified = packed.replace(/\b\w+::([A-Z_][A-Z0-9_]*)\b/g, (whole, name: string) => constants[name] !== undefined ? name : whole);
    let substituted = expandConstexprCalls(unqualified.replace(/\.\s*d?value\s*\(\s*\)/g, '').replace(/(?<![\w.])\.(?=\d)/g, '0.'), functions)
      // An integral cast truncates: `static_cast<int>(RES_K(1.5))`, `int(x)`.
      .replace(/\bstatic_cast\s*<\s*(?:unsigned\s+)?(?:int|long|u?int(?:8|16|32|64)_t|[us](?:8|16|32))\s*>\s*\(/g, 'int(')
      .replace(/\bstatic_cast\s*<[^<>]*>/g, '')
      .replace(/(?<![\w:.])[A-Za-z_]\w*(?![\w:])/g, token =>
        token === 'true' ? '1' : token === 'false' || token === 'nullptr' || token === 'NULL' ? '0'
          : constants[token] !== undefined ? String(constants[token]) : token);
    // Innermost first: the last cast to open is inside any before it.
    for (let cast; (cast = [...substituted.matchAll(/\bint\s*\(/g)].at(-1));) {
      const open = cast.index + cast[0].length - 1;
      let close = open;
      for (let depth = 0; close < substituted.length; close++) {
        if (substituted[close] === '(') depth++;
        else if (substituted[close] === ')' && --depth === 0) break;
      }
      const inner = evalExpr(substituted.slice(open + 1, close), {});
      if (inner === null) return undefined;
      substituted = `${substituted.slice(0, cast.index)}(${Math.trunc(inner)})${substituted.slice(close + 1)}`;
    }
    const value = evalExpr(substituted, {});
    return value !== null && Number.isFinite(value) ? value : undefined;
  };

  const scalar = (raw: string, where: string): AggregateValue | undefined => {
    // A C cast changes nothing a table holds: `(const void *)name` is name.
    const text = raw.trim().replace(/^\(\s*(?:const\s+)?[\w:]+\s*\*+\s*\)\s*/, '');
    const strings = [...text.matchAll(/"((?:[^"\\]|\\.)*)"/g)];
    if (strings.length && text.replace(/"(?:[^"\\]|\\.)*"/g, '').trim() === '') {
      return strings.map(match => JSON.parse(`"${match[1]}"`) as string).join('');
    }
    // A function a field points at, named as the class template instance
    // spells it: `&discrete_node_factory< discrete_dst_rcfilter_node >::create`.
    // Only with `&` or template arguments: `Class::NAME` alone is a constant.
    const function_ = /^&?\s*([\w:]+(?:\s*<[^;{}]*>)?\s*::\s*\w+)$/.exec(text);
    if (function_ && (text.startsWith('&') || function_[1]!.includes('<')) && !declarations.has(function_[1]!)) {
      return function_[1]!.replace(/\s+/g, '');
    }
    // Parenthesized as a macro writes it: discrete.h's DISCRETE_IMPORT is
    // `&(INFO)`, and Moon Cresta's network imports Galaxian's that way.
    const reference = /^&?\s*(\w+)$/.exec(text) ?? /^&\s*\(\s*(\w+)\s*\)$/.exec(text);
    if (reference && declarations.has(reference[1]!)) return lower(reference[1]!);
    const value = numeric(text);
    if (value === undefined) diagnostics.push(`${where}: cannot evaluate ${text}`);
    return value;
  };

  const shaped = (raw: string, type: string | undefined, length: number | undefined, where: string): AggregateValue | undefined => {
    const text = raw.trim();
    if (length !== undefined) {
      const items = text.startsWith('{') ? braceItems(text) : [text];
      return Array.from({ length }, (_unused, index) => items[index] === undefined
        ? zero(type)
        : shaped(items[index]!, type, undefined, `${where}[${index}]`) ?? 0);
    }
    // An rgb_t element is one packed word however it is spelled. A braced
    // list names a constructor by its arity -- `{ 0x00, 0x00, 0xbf }` is
    // rgb_t(r, g, b), four items rgb_t(a, r, g, b) -- and a single value is
    // rgb_t(u32), MAME's 0xAARRGGBB. Left as rows, the Spectrum's
    // `constexpr rgb_t spectrum_pens[16]` reached set_pen_colors as sixteen
    // arrays and every pen became colour 0.
    if (type?.replace(/\bconst\b/g, '').trim() === 'rgb_t') {
      const items = text.startsWith('{') ? braceItems(text) : [text];
      if (items.length === 3 || items.length === 4) return scalar(`rgb_t(${items.join(', ')})`, where);
      if (items.length === 1 && !/\brgb_t\b/.test(items[0]!)) {
        const word = scalar(items[0]!, where);
        return typeof word === 'number'
          ? (((word & 0xff00ff00) >>> 0) + ((word & 0xff) * 65536) + ((word >>> 16) & 0xff))
          : word;
      }
    }
    const fields = type ? structs.get(type.replace(/\bconst\b|\*/g, '').trim()) : undefined;
    if (fields && text.startsWith('{')) return record(braceItems(text), fields, where);
    if (text.startsWith('{')) {
      const items = braceItems(text);
      return items.length === 1 ? shaped(items[0]!, type, undefined, where) : items.map((item, index) => shaped(item, type, undefined, `${where}[${index}]`) ?? 0);
    }
    return scalar(text, where);
  };

  const zero = (type: string | undefined): AggregateValue => {
    const fields = type ? structs.get(type) : undefined;
    return fields ? record([], fields, '') : 0;
  };

  const record = (items: string[], fields: GeneratedStructField[], where: string): AggregateValue => {
    const value: Record<string, AggregateValue> = {};
    fields.forEach((field, index) => {
      const item = items[index];
      const type = field.fields ? undefined : field.valueType;
      if (field.fields) {
        value[field.name] = item === undefined ? record([], field.fields, '') : record(braceItems(item), field.fields, `${where}.${field.name}`);
        return;
      }
      value[field.name] = item === undefined ? (field.length ? Array(field.length).fill(zero(type)) : zero(type))
        : shaped(item, type, field.length, `${where}.${field.name}`) ?? 0;
    });
    return value;
  };

  const lower = (name: string): AggregateValue | undefined => {
    if (lowered.has(name)) return lowered.get(name);
    const declaration = declarations.get(name);
    if (!declaration) return undefined;
    if (resolving.has(name)) {
      diagnostics.push(`${name}: refers to itself`);
      return undefined;
    }
    resolving.add(name);
    const before = diagnostics.length;
    const value = declaration.array
      ? braceItems(declaration.initializer).map((item, index) => shaped(item, declaration.type, undefined, `${name}[${index}]`) ?? 0)
      : shaped(declaration.initializer, declaration.type, undefined, name);
    resolving.delete(name);
    const result = diagnostics.length > before ? undefined : value;
    lowered.set(name, result);
    return result;
  };

  macroValues();
  return { has: name => declarations.has(name), isMember: name => Boolean(declarations.get(name)?.member), lower, diagnostics, constants };
}

/** File-scope `const T name[] = { ... };` and `const T name = { ... };`. */
function aggregateDeclarations(text: string): Map<string, Declaration> {
  const declarations = new Map<string, Declaration>();
  const fileScope = fileScopeOffsets(text);
  // `const T name`, or `T const name` as mw8080bw_a.cpp spells its descriptors.
  // A class's static member is defined the same way, through its class
  // (`const res_net_info tnx1_state::txt_mb7051_net_info = { ... }`), and its
  // methods name it unqualified.
  const opener = /(?:^|[;}\n])\s*(?:static\s+)?(?:(?:const|constexpr)\s+)*(?:struct\s+)?([\w:]+)\s+(?:const\s+)?((?:\w+::)*)(\w+)\s*(\[[^\]]*\])?\s*=\s*\{/g;
  for (let match; (match = opener.exec(text));) {
    const open = match.index + match[0].length - 1;
    const close = matchingBrace(text, open);
    if (close < 0) continue;
    // A file's own tables only: not a class member's initialiser (midtunit's
    // `m_nbajam_prot_queue[5] = { ... }`) nor a function's local.
    if (!fileScope(match.index + match[0].length - match[0].trimStart().length)) {
      opener.lastIndex = close + 1;
      continue;
    }
    declarations.set(match[3]!, { type: match[1]!, array: Boolean(match[4]), initializer: text.slice(open, close + 1), member: Boolean(match[2]) });
    opener.lastIndex = close + 1;
  }
  return declarations;
}

/**
 * Whether an offset is at file scope: outside every brace but a namespace's,
 * which MAME drivers wrap their tables in (`namespace { ... }`).
 */
function fileScopeOffsets(text: string): (offset: number) => boolean {
  const depth = new Uint16Array(text.length + 1);
  const scopes: boolean[] = [];
  let level = 0;
  for (let index = 0; index < text.length; index++) {
    const character = text[index];
    if (character === '"' || character === "'") {
      const quote = character;
      for (depth[index] = level, index++; index < text.length && text[index] !== quote; index++) {
        depth[index] = level;
        if (text[index] === '\\') depth[++index] = level;
      }
    } else if (character === '{') {
      const opensNamespace = /\bnamespace\b[\w:\s]*$/.test(text.slice(Math.max(0, index - 128), index));
      scopes.push(!opensNamespace);
      if (!opensNamespace) level++;
    } else if (character === '}') {
      if (scopes.pop()) level--;
    }
    depth[index] = level;
  }
  return offset => depth[offset] === 0;
}

/** The comma-separated items of `{ ... }`, a trailing comma allowed. */
function braceItems(text: string): string[] {
  const inner = text.trim().replace(/^\{/, '').replace(/\}$/, '');
  return splitMameArgs(inner).map(item => item.trim()).filter(item => item !== '');
}

function matchingBrace(text: string, open: number): number {
  let depth = 0;
  for (let index = open; index < text.length; index++) {
    const character = text[index];
    if (character === '"' || character === "'") {
      for (index++; index < text.length && text[index] !== character; index++) if (text[index] === '\\') index++;
      continue;
    }
    if (character === '{') depth++;
    else if (character === '}' && --depth === 0) return index;
  }
  return -1;
}

const DRIVER_AGGREGATES = new Map<string, DriverAggregates>();

/**
 * A table a machine config hands a device's constructor, as data. The
 * driver is read through the device's own headers: its directory's, and those
 * its header includes (discrete.h's `machine/rescap.h`, which defines RES_K).
 * Each driver is preprocessed once a process.
 */
export function deviceTable(
  mameSrc: string,
  driverFile: string,
  name: string,
  deviceSourceFile: string,
): { value: AggregateValue | undefined; diagnostics: string[]; constants: Readonly<Record<string, number>> } {
  const key = `${mameSrc}\0${driverFile}\0${deviceSourceFile}`;
  let aggregates = DRIVER_AGGREGATES.get(key);
  if (!aggregates) {
    const own = dirname(deviceSourceFile);
    const header = join(mameSrc, deviceSourceFile.replace(/\.cpp$/, '.h'));
    const included = new Set(existsSync(header)
      ? [...readFileSync(header, 'utf8').matchAll(/^\s*#\s*include\s+"([^"]+)"/gm)].map(match => join('src/devices', match[1]!))
      : []);
    aggregates = driverAggregates(mameSrc, driverFile, file => dirname(file) === own || included.has(file));
    DRIVER_AGGREGATES.set(key, aggregates);
  }
  const before = aggregates.diagnostics.length;
  const value = aggregates.lower(name);
  return { value, diagnostics: aggregates.diagnostics.slice(before), constants: aggregates.constants };
}

/**
 * The constant aggregates a driver source file declares at file scope, which
 * its own functions read: dkong_v.cpp's `static const res_net_info
 * dkong_net_info = { ... }`, handed to resnet.cpp's compute_res_net. The
 * structs come from the driver's directory and from the libraries of MAME's
 * core it includes by path (`video/resnet.h`). Each file is preprocessed once
 * a process.
 */
export function sourceFileAggregates(mameSrc: string, file: string): DriverAggregates {
  const key = `${mameSrc}\0${file}\0source`;
  let aggregates = DRIVER_AGGREGATES.get(key);
  if (!aggregates) {
    aggregates = driverAggregates(mameSrc, file, header => /^src\/emu\/\w+\/[\w.]+\.h$/.test(header));
    DRIVER_AGGREGATES.set(key, aggregates);
  }
  return aggregates;
}

/** The class-template function instances a table names (`discrete_node_factory<C>::create`). */
export function aggregateFunctionReferences(value: AggregateValue | undefined): string[] {
  const found = new Set<string>();
  const visit = (item: AggregateValue | undefined): void => {
    if (typeof item === 'string') {
      if (/^\w+<[\w:]+>::\w+$/.test(item)) found.add(item);
    } else if (Array.isArray(item)) item.forEach(visit);
    else if (item && typeof item === 'object') Object.values(item).forEach(visit);
  };
  visit(value);
  return [...found].sort();
}

/**
 * The tables a machine config hands a device: through its constructor
 * (`DISCRETE(config, m_discrete, qix_discrete)`, recorded by the graph as
 * `constructorAggregate`), or through a setter on its finder
 * (`m_discrete->set_intf(galaxian_discrete)`). A setter's identifier counts
 * only when the driver declares an aggregate of that name.
 */
export function deviceTables(
  mameSrc: string,
  props: Readonly<Record<string, unknown>>,
  deviceSourceFile: string,
): { setter: string; name: string; file?: string; value: AggregateValue | undefined; diagnostics: string[]; constants?: Readonly<Record<string, number>> }[] {
  const file = typeof props.sourceFile === 'string' ? props.sourceFile : undefined;
  if (!file) return [];
  const named: [string, string, boolean][] = [];
  if (Array.isArray(props.constructorAggregate) && props.constructorAggregate.length === 2) {
    named.push([String(props.constructorAggregate[0]), String(props.constructorAggregate[1]), true]);
  }
  const member = typeof props.member === 'string' ? props.member.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : undefined;
  // A setter the graph lowered already (`set_daisy_config`'s tags) is that.
  const lowered = new Set((Array.isArray(props.configCalls) ? props.configCalls : []).map(call => /^(\w+)\(/.exec(String(call))?.[1]));
  for (const line of member && Array.isArray(props.config) ? props.config.map(String) : []) {
    const call = new RegExp(`^\\s*${member}->(\\w+)\\(\\s*([A-Za-z_]\\w*)\\s*\\)\\s*;?\\s*$`).exec(line);
    if (call && !lowered.has(call[1])) named.push([call[1]!, call[2]!, false]);
  }
  type Table = { setter: string; name: string; file?: string; value: AggregateValue | undefined; diagnostics: string[]; constants?: Readonly<Record<string, number>> };
  return named.flatMap(([setter, qualified, required]): Table[] => {
    // `atarisy1_state::s_mob_config`: a class's own table, found where that
    // class defines it. Matched by leaf alone, Marble Madness took the first
    // Atari driver's `s_mob_config` in the directory instead of its own.
    const owner = qualified.includes('::') ? qualified.split('::').slice(0, -1).join('::') : undefined;
    const name = qualified.split('::').at(-1)!;
    // Read as written first: preprocessing a driver for every setter that
    // takes a name would cost seconds a board for nothing. The table may be
    // in another file of the driver: galaga.cpp adds the device, and
    // galaga_a.cpp holds galaga_discrete.
    const declares = (candidate: string) => {
      const path = join(mameSrc, candidate);
      if (!existsSync(path)) return false;
      const text = readFileSync(path, 'utf8');
      if (owner) return new RegExp(`\\b${owner}\\s*::\\s*${name}\\s*(?:\\[[^\\]]*\\])?\\s*=`).test(text);
      return new RegExp(`(?:\\bconst\\b[^;=(){}]*\\b${name}\\s*(?:\\[[^\\]]*\\])?\\s*=|^\\s*(?:static\\s+)?[A-Z][A-Z0-9_]*\\s*\\(\\s*${name}\\s*\\))`, 'm')
        .test(text);
    };
    const directory = dirname(file);
    const siblings = existsSync(join(mameSrc, directory))
      ? readdirSync(join(mameSrc, directory)).filter(entry => entry.endsWith('.cpp')).sort().map(entry => join(directory, entry))
      : [];
    const source = [file, ...siblings.filter(candidate => candidate !== file)].find(declares);
    if (!source) {
      return required ? [{ setter, name, value: undefined, diagnostics: [`${name} is declared in no file of ${directory}`] }] : [];
    }
    const table = deviceTable(mameSrc, source, name, deviceSourceFile);
    // A setter's name may be anything the setter takes (a sample list has
    // its own lowering), and one that does not lower is not a table.
    if (!required && table.value === undefined) return [];
    return [{ setter, name, file: source, ...table }];
  });
}
