// Driver-init lowering of last resort: keep MAME's init function as a program.
//
// Most driver inits say something small and declarative — patch one byte, swap
// a data line, walk a region through a bitswap — and `parseInitRomTransforms`
// recovers exactly that as data, which is the preferred form because data is
// inspectable. Ms. Pac-Man's does not: init_mspacman builds a whole second
// 64K bank out of address-scrambled, bit-permuted copies of the Pac-Man ROMs
// and then stitches forty eight-byte patches into it. There is no shape to
// extract; the shape *is* the code.
//
// So preserve the code. The init body is lowered to the same handler IR every
// other MAME method uses, and the runtime executes it over the assembled ROM
// regions. Nothing game-specific is emitted, and nothing here knows what
// "mspacman" is.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { BoardSourceRef, GeneratedHandlerProgram } from '../ir/board.ts';
import { unboundIdentifiers, walkExpressions } from '../ir/walk.ts';
import { MameAstIndex, parseMameAst } from './ast.ts';
import { compileMameHandler } from './handler-ir.ts';

export interface GeneratedInitProgramFunction {
  method: string;
  parameters: string;
  program: GeneratedHandlerProgram;
}

export interface GeneratedInitProgram {
  kind: 'init-program';
  method: string;
  parameters: string;
  program: GeneratedHandlerProgram;
  /** Same-class helpers the init calls, lowered with it. */
  helpers: GeneratedInitProgramFunction[];
  source?: BoardSourceRef;
}

/**
 * Names the runtime supplies while an init program runs. Anything else the
 * program reads would silently evaluate to zero, so an init that reaches for
 * one is refused rather than lowered into a plausible-looking wrong ROM.
 */
const INIT_ENVIRONMENT = new Set([
  'memregion', 'membank', 'base', 'bytes', 'configure_entries', 'configure_entry',
  'set_entry', 'machine', 'memcpy', 'memmove', 'memset',
]);

export function compileDriverInitProgram(
  mameSrc: string,
  driverFile: string,
  className: string,
  initName: string,
): GeneratedInitProgram | undefined {
  if (!initName || initName === 'empty_init') return undefined;
  const directory = dirname(driverFile);
  const stem = driverFile.replace(/\.cpp$/, '');
  const files = [driverFile, `${stem}.h`, join(directory, `${stem.split('/').at(-1)}.h`)]
    .filter((file, index, all) => all.indexOf(file) === index)
    .filter(file => existsSync(join(mameSrc, file)));
  if (!files.length) return undefined;
  const ast = new MameAstIndex(parseMameAst(files.map(file => ({
    file,
    source: readFileSync(join(mameSrc, file), 'utf8'),
  }))));
  const init = ast.findFunctionInHierarchy(className, initName);
  if (!init) return undefined;
  // Only inits that rewrite ROM belong to region assembly. Bank configuration,
  // member defaults and installed handlers are already lowered elsewhere, and
  // replaying them here would run them twice. The write may sit in a helper
  // the init hands a region to (`decode_mooncrst(0x4000,
  // memregion("maincpu")->base())` writes through its `uint8_t *dest`).
  const writesRom = new Map<string, boolean>();
  const romWork = (name: string, body: string, parameters: string): boolean => {
    const known = writesRom.get(name);
    if (known !== undefined) return known;
    writesRom.set(name, false);
    const result = writesRegionBytes(body, parameters) ||
      [...body.matchAll(/\b(\w+)\s*\(/g)].some(([, callee]) => {
        if (callee === name || INIT_ENVIRONMENT.has(callee!)) return false;
        const helper = ast.findFunctionInHierarchy(className, callee!);
        return Boolean(helper && romWork(callee!, helper.body, helper.parameters ?? ''));
      });
    writesRom.set(name, result);
    return result;
  };
  if (!romWork(initName, init.body, init.parameters ?? '')) return undefined;

  // A call statement into a class method that writes no ROM is machine set-up
  // (Galaxian's `common_init` picks the video extensions), lowered by its own
  // compiler; it is not part of region assembly, so it is left out here. So
  // is a statement naming a driver member: Paperboy's init_paperboy mirrors
  // its 16K program ROMs, then zeroes m_pedal_count and ties the TMS5220's
  // /RS, which are machine work, not region assembly's to run.
  const romOnly = (lowered: GeneratedHandlerProgram): GeneratedHandlerProgram => ({
    ...lowered,
    operations: lowered.operations.filter(operation => {
      if (namesDriverMember(operation)) return false;
      if (operation.op !== 'call' || operation.expression.kind !== 'call') return true;
      const callee = operation.expression.callee;
      if (callee.kind !== 'identifier' || INIT_ENVIRONMENT.has(callee.name)) return true;
      const helper = ast.findFunctionInHierarchy(className, callee.name);
      return !helper || romWork(callee.name, helper.body, helper.parameters ?? '');
    }),
  });

  const program = romOnly(compileMameHandler(init.body));
  if (program.diagnostics.length) return undefined;

  const helpers: GeneratedInitProgramFunction[] = [];
  const pending = [program];
  const seen = new Set<string>([initName]);
  while (pending.length) {
    for (const name of calledNames(pending.shift()!)) {
      if (seen.has(name) || INIT_ENVIRONMENT.has(name)) continue;
      const helper = ast.findFunctionInHierarchy(className, name);
      if (!helper) continue;
      seen.add(name);
      const compiled = romOnly(compileMameHandler(helper.body));
      if (compiled.diagnostics.length) return undefined;
      helpers.push({
        method: name,
        parameters: (helper.parameters ?? '').trim(),
        program: compiled,
      });
      pending.push(compiled);
    }
  }

  const known = new Set([...seen, ...INIT_ENVIRONMENT]);
  const entry: GeneratedInitProgramFunction = {
    method: initName,
    parameters: (init.parameters ?? '').trim(),
    program,
  };
  const unresolved = [entry, ...helpers]
    .some(lowered => unresolvedNames(lowered.program, lowered.parameters, known).length);
  if (unresolved) return undefined;

  return {
    kind: 'init-program',
    ...entry,
    helpers,
    source: {
      file: init.span.file,
      line: init.span.line,
      ...(init.span.column === undefined ? {} : { column: init.span.column }),
    },
  };
}

/** A driver member anywhere in the statement, a call's object included. */
function namesDriverMember(operation: GeneratedHandlerProgram['operations'][number]): boolean {
  return /"name":"m_\w+"/.test(JSON.stringify(operation));
}

/**
 * `ROM[i] = ...` through a local bound to a ROM region's base pointer, or
 * through a byte or word pointer parameter the caller hands a region to.
 */
function writesRegionBytes(body: string, parameters = ''): boolean {
  const aliases = new Set<string>();
  for (const match of body.matchAll(
    /\b(?:uint8_t|u8|uint16_t|u16)\s*\*\s*(\w+)\s*=\s*(?:&\s*)?memregion\s*\(/g,
  )) aliases.add(match[1]!);
  for (const match of parameters.matchAll(
    /\b(?:uint8_t|u8|uint16_t|u16)\s*\*\s*(\w+)\s*(?:,|$)/g,
  )) aliases.add(match[1]!);
  // `memcpy(&ROM[i + 0x8000], &ROM[i], 0x8000)` writes as surely as `ROM[i] =`.
  return [...aliases].some(alias =>
    new RegExp(`\\b${alias}\\s*\\[[^\\]]*\\]\\s*=[^=]`).test(body) ||
    new RegExp(`\\bmem(?:cpy|move|set)\\s*\\(\\s*(?:&\\s*)?${alias}\\b`).test(body));
}

function calledNames(program: GeneratedHandlerProgram): string[] {
  const names: string[] = [];
  walkExpressions(program.operations, expression => {
    if (expression.kind !== 'call') return;
    const callee = expression.callee;
    if (callee.kind === 'identifier') names.push(callee.name);
    else if (callee.kind === 'member') names.push(callee.property);
  });
  return names;
}

/**
 * Identifiers the program reads that are neither its own locals, its
 * parameters, nor part of the init environment. A driver state member is the
 * common case: it means the init is doing machine work, not ROM work.
 */
function unresolvedNames(
  program: GeneratedHandlerProgram,
  parameters: string,
  known: ReadonlySet<string>,
): string[] {
  const declared = parameters
    .split(',')
    // `const uint8_t convtable[32][4]` is named before its dimensions.
    .map(parameter => /(\w+)\s*(?:\[[^\]]*\]\s*)*$/.exec(parameter.trim())?.[1])
    .filter((name): name is string => Boolean(name));
  return unboundIdentifiers(program, declared, known);
}
