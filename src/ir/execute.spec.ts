import assert from 'node:assert/strict';
import { compileMameHandler } from '../mame/handler-ir.ts';
import { normalizeMameExecutionSource } from '../mame/execution-source.ts';
import {
  applyGeneratedMacro,
  compileGeneratedMachineHandler,
  copyGeneratedBytes,
  executeGeneratedHandler,
  executeGeneratedMachineDelegate,
  executeGeneratedMachineProgram,
  executeGeneratedProgram,
  GENERATED_STRUCT,
  generatedVectorMethod,
  noteCallLinksChanged,
  prepareGeneratedMachinePositional,
  prepareGeneratedMachineRead,
  prepareGeneratedMachineWrite,
  REFERENCE_PARAMETERS,
  resizeGeneratedContainer,
} from './execute.ts';
import type { BoardIr, GeneratedHandler, GeneratedHandlerProgram } from './board.ts';

// The interpreter's breadth is covered where its output is compared against the
// compiler that produced it (src/runtime/generated-handler.spec.ts and the
// device/cpu specs). This spec pins the contract src/ir owns: one interpreter,
// shared by the knowledge-graph builder at generation time and the browser at
// run time, that refuses to execute a program the compiler could not lower.

let passed = 0;
const check = (name: string, run: () => void): void => { run(); passed++; void name; };

check('palNbit repeats the bits as palexpand does, rather than scaling by 255', () => {
  assert.equal(applyGeneratedMacro('pal5bit', [7]), 57);
  assert.equal(applyGeneratedMacro('pal5bit', [24]), 198);
  assert.equal(applyGeneratedMacro('pal5bit', [31]), 255);
  assert.equal(applyGeneratedMacro('pal4bit', [0x1a]), 0xaa);
  assert.equal(applyGeneratedMacro('pal1bit', [1]), 255);
});

const program = (operations: GeneratedHandlerProgram['operations']): GeneratedHandlerProgram =>
  ({ operations, diagnostics: [] });

check('a returned expression comes back as a number', () => {
  assert.equal(
    executeGeneratedHandler(
      program([{ op: 'return', value: { kind: 'number', value: 0x2a } }]),
      {},
    ),
    0x2a,
  );
});

check('rgb_t preserves both RGB and ARGB constructor ordering', () => {
  const rgb = compileGeneratedMachineHandler(
    { handlers: [], devices: [] } as unknown as BoardIr,
    {
      id: 'handler:fixture.rgb', ownerClass: 'fixture', method: 'rgb',
      parameters: '', program: compileMameHandler('return rgb_t(0x34, 0x56, 0x78);'),
    },
    {},
  );
  const argb = compileGeneratedMachineHandler(
    { handlers: [], devices: [] } as unknown as BoardIr,
    {
      id: 'handler:fixture.argb', ownerClass: 'fixture', method: 'argb',
      parameters: '', program: compileMameHandler('return rgb_t(0x12, 0x34, 0x56, 0x78);'),
    },
    {},
  );
  assert.equal(rgb?.({}), 0xff785634);
  assert.equal(argb?.({}), 0x12785634);
});

check('handler arguments are readable as locals', () => {
  assert.equal(
    executeGeneratedHandler(
      program([{ op: 'return', value: { kind: 'identifier', name: 'data' } }]),
      {},
      { data: 7 },
    ),
    7,
  );
});

check('straight-line machine handlers compile to equivalent cached closures', () => {
  const handler: GeneratedHandler = {
    id: 'handler:fixture_state.consume_r',
    ownerClass: 'fixture_state',
    method: 'consume_r',
    parameters: '',
    program: program([
      {
        op: 'if',
        condition: {
          kind: 'binary', operator: '>',
          left: { kind: 'identifier', name: 'm_accum' },
          right: { kind: 'number', value: 0 },
        },
        then: [{
          op: 'assign', target: { kind: 'identifier', name: 'm_accum' },
          operator: '-=', value: { kind: 'number', value: 1 },
        }],
      },
      { op: 'return', value: { kind: 'identifier', name: 'm_accum' } },
    ]),
  };
  const state = { m_accum: 2 };
  const compiled = compileGeneratedMachineHandler(
    { handlers: [handler], devices: [] } as unknown as BoardIr,
    handler,
    {
      members: state,
      getters: { m_accum: () => state.m_accum },
      setters: { m_accum: value => { state.m_accum = value; } },
    },
  );
  assert.ok(compiled);
  assert.equal(compiled({}), 1);
  assert.equal(compiled({}), 0);
});

check('compiled handlers observe driver members created after compilation', () => {
  const handler: GeneratedHandler = {
    id: 'handler:fixture_state.accumulate_r',
    ownerClass: 'fixture_state',
    method: 'accumulate_r',
    parameters: '',
    program: program([
      {
        op: 'assign', target: { kind: 'identifier', name: 'm_accum' },
        operator: '+=', value: { kind: 'number', value: 1 },
      },
      { op: 'return', value: { kind: 'identifier', name: 'm_accum' } },
    ]),
  };
  const state: Record<string, unknown> = {};
  const compiled = compileGeneratedMachineHandler(
    { handlers: [handler], devices: [] } as unknown as BoardIr,
    handler,
    { members: state },
  );
  assert.ok(compiled);
  assert.equal(compiled({}), 1);
  assert.equal(compiled({}), 2);
});

check('68000 physical IPL line aliases retain their interrupt levels', () => {
  assert.equal(
    executeGeneratedHandler(
      program([{ op: 'return', value: { kind: 'identifier', name: 'M68K_IRQ_IPL1' } }]),
      {},
    ),
    1,
  );
});

check('scoped device constants resolve through source-derived leaf names', () => {
  assert.equal(
    executeGeneratedHandler(
      program([{
        op: 'return',
        value: { kind: 'identifier', name: 'z8002_device::NVI_LINE' },
      }]),
      { constants: { NVI_LINE: 0 } },
    ),
    0,
  );
});

check('runtime-indexed finder arrays invoke their live target', () => {
  let line = -1;
  executeGeneratedHandler(
    program([{
      op: 'call',
      expression: {
        kind: 'call',
        callee: {
          kind: 'member',
          object: {
            kind: 'index',
            object: { kind: 'identifier', name: 'm_subcpu' },
            index: { kind: 'identifier', name: 'Which' },
          },
          property: 'set_input_line',
        },
        args: [{ kind: 'number', value: 0 }, { kind: 'number', value: 1 }],
      },
    }]),
    {
      constants: { Which: 1 },
      members: {
        m_subcpu: [
          { set_input_line: () => {} },
          { set_input_line: (value: number) => { line = value; } },
        ],
      },
    },
  );
  assert.equal(line, 0);
});

check('members are read and written through the bindings', () => {
  const members: Record<string, unknown> = { m_irq_mask: 0 };
  executeGeneratedHandler(
    program([{
      op: 'assign',
      target: { kind: 'identifier', name: 'm_irq_mask' },
      operator: '=',
      value: { kind: 'identifier', name: 'state' },
    }]),
    { members },
    { state: 1 },
  );
  assert.equal(members.m_irq_mask, 1);
});

check('source member arrays are zero-initialized lazily on indexed writes', () => {
  const members: Record<string, unknown> = {};
  executeGeneratedHandler(
    program([{
      op: 'assign',
      target: {
        kind: 'index',
        object: { kind: 'identifier', name: 'm_data' },
        index: { kind: 'number', value: 2 },
      },
      operator: '=',
      value: { kind: 'number', value: 0x5a },
    }]),
    { members },
  );
  assert.equal((members.m_data as number[])[0] ?? 0, 0);
  assert.equal((members.m_data as number[])[2], 0x5a);
});

check('nested source member arrays are materialized on indexed writes', () => {
  const members: Record<string, unknown> = {};
  executeGeneratedHandler(
    program([{
      op: 'assign',
      target: {
        kind: 'index',
        object: {
          kind: 'index',
          object: { kind: 'identifier', name: 'm_duty_cycle' },
          index: { kind: 'number', value: 1 },
        },
        index: { kind: 'number', value: 2 },
      },
      operator: '=',
      value: { kind: 'number', value: 7 },
    }]),
    { members },
  );
  assert.equal((members.m_duty_cycle as number[][])[1]![2], 7);
});

check('device finders with get/set methods remain pointer-like objects', () => {
  const device = { get: () => 0, set: (_name: string, _value: number) => {} };
  assert.equal(
    executeGeneratedHandler(
      program([{
        op: 'return',
        value: {
          kind: 'binary',
          operator: '!=',
          left: { kind: 'identifier', name: 'm_device' },
          right: { kind: 'number', value: 0 },
        },
      }]),
      { members: { m_device: device } },
    ),
    1,
  );
});

check('a program that falls off the end returns nothing', () => {
  assert.deepEqual(executeGeneratedProgram(program([]), {}), { returned: false });
});

check('membank finder calls retain their string tag', () => {
  let selected = -1;
  executeGeneratedHandler(
    program([{
      op: 'call',
      expression: {
        kind: 'call',
        callee: {
          kind: 'member',
          object: {
            kind: 'call',
            callee: { kind: 'identifier', name: 'membank' },
            args: [{ kind: 'string', value: 'bank1' }],
          },
          property: 'set_entry',
        },
        args: [{ kind: 'number', value: 2 }],
      },
    }]),
    { calls: { 'bank1.set_entry': value => { selected = value; } } },
  );
  assert.equal(selected, 2);
});

check('64-bit function-style casts preserve timer divisors', () => {
  assert.equal(
    executeGeneratedHandler(
      program([{
        op: 'return',
        value: {
          kind: 'binary',
          operator: '%',
          left: { kind: 'number', value: 302_464 },
          right: {
            kind: 'call',
            callee: { kind: 'identifier', name: 'uint64_t' },
            args: [{ kind: 'number', value: 40_960 }],
          },
        },
      }]),
      {},
    ),
    15_744,
  );
});

check('direct-initialized bitmap references preserve their runtime object', () => {
  const bitmap = { 'pix=': () => {} };
  assert.deepEqual(
    executeGeneratedProgram(
      program([{
        op: 'return',
        value: {
          kind: 'call',
          callee: { kind: 'identifier', name: 'bitmap_ind16' },
          args: [{
            kind: 'call',
            callee: { kind: 'identifier', name: 'auto' },
            args: [{ kind: 'identifier', name: 'bitmap' }],
          }],
        },
      }]),
      {},
      { bitmap },
    ),
    { returned: true, value: bitmap },
  );
});

check('std::copy_n copies between source memory containers', () => {
  const source = Uint8Array.of(4, 5, 6, 7);
  const destination = new Array(4).fill(0);
  executeGeneratedHandler(
    program([
      {
        op: 'assign',
        target: { kind: 'identifier', name: 'cursor' },
        operator: '=',
        value: {
          kind: 'call',
          callee: { kind: 'identifier', name: 'std::copy_n' },
          args: [
            { kind: 'identifier', name: 'source' },
            { kind: 'number', value: 3 },
            { kind: 'identifier', name: 'destination' },
          ],
        },
      },
      {
        op: 'assign',
        target: {
          kind: 'unary',
          operator: '*',
          operand: { kind: 'identifier', name: 'cursor' },
        },
        operator: '=',
        value: { kind: 'number', value: 9 },
      },
    ]),
    {},
    { source, destination, cursor: 0 },
  );
  assert.deepEqual(destination, [4, 5, 6, 9]);
});

check('direct device macros preserve C short casts', () => {
  assert.equal(applyGeneratedMacro('short', [0xff80]), -128);
  assert.equal(applyGeneratedMacro('short', [0x0261]), 0x0261);
});

check('finite hardware initialization loops may exceed 65536 iterations', () => {
  assert.equal(
    executeGeneratedHandler(
      program([
        {
          op: 'for',
          initialize: [{
            op: 'declare',
            name: 'i',
            valueType: 'int',
            value: { kind: 'number', value: 0 },
          }],
          condition: {
            kind: 'binary',
            operator: '<',
            left: { kind: 'identifier', name: 'i' },
            right: { kind: 'number', value: 131_071 },
          },
          iterate: [{
            op: 'assign',
            target: { kind: 'identifier', name: 'i' },
            operator: '+=',
            value: { kind: 'number', value: 1 },
          }],
          body: [],
        },
        { op: 'return', value: { kind: 'identifier', name: 'i' } },
      ]),
      {},
    ),
    131_071,
  );
});

// MAME spells every framework read as a call. The runtime models some of those
// surfaces as data — a generated pixmap's extent is a field — so the value has
// to decide. Returning 0 for the data spelling turned `pixmap.width() - 1`
// into an all-ones mask and let Zaxxon's background sample past every row.
check('a zero-argument call on a scalar member is that member', () => {
  assert.equal(
    executeGeneratedHandler(
      program([{
        op: 'return',
        value: {
          kind: 'binary',
          operator: '-',
          left: {
            kind: 'call',
            callee: {
              kind: 'member',
              object: { kind: 'identifier', name: 'pixmap' },
              property: 'width',
            },
            args: [],
          },
          right: { kind: 'number', value: 1 },
        },
      }]),
      { members: { pixmap: { width: 256, height: (): number => 4096 } } },
    ),
    255,
  );
});

// The method spelling of the same accessor keeps working, and a call with
// arguments is still a call: neither may be answered with a stored value.
check('a callable member is still called', () => {
  const bindings = { members: { pixmap: { width: 256, height: (): number => 4096 } } };
  assert.equal(
    executeGeneratedHandler(
      program([{
        op: 'return',
        value: {
          kind: 'call',
          callee: {
            kind: 'member',
            object: { kind: 'identifier', name: 'pixmap' },
            property: 'height',
          },
          args: [],
        },
      }]),
      bindings,
    ),
    4096,
  );
  assert.equal(
    executeGeneratedHandler(
      program([{
        op: 'return',
        value: {
          kind: 'call',
          callee: {
            kind: 'member',
            object: { kind: 'identifier', name: 'pixmap' },
            property: 'width',
          },
          args: [{ kind: 'number', value: 1 }],
        },
      }]),
      bindings,
    ),
    0,
  );
});

// A program with diagnostics never lowered cleanly. Running it anyway would
// execute a partial translation of the MAME source.
check('a program with compiler diagnostics refuses to run', () => {
  assert.throws(
    () => executeGeneratedProgram({ operations: [], diagnostics: ['unsupported syntax'] }, {}),
    /cannot execute handler with compiler diagnostics: unsupported syntax/,
  );
});

// C++ pointer arithmetic on a bare memory container. MAME walks a PROM this
// way (`color_prom += 0x40`); combining it as a number turned the local into a
// scalar and every later read through it returned zero.
check('advancing a pointer local keeps addressing its memory', () => {
  const program = compileMameHandler(`
    const uint8_t *rom = memregion("proms")->base();
    rom += 0x40;
    return rom[1];
  `);
  assert.deepEqual(program.diagnostics, []);
  const bytes = Uint8Array.from({ length: 0x80 }, (_unused, index) => index);
  assert.equal(
    executeGeneratedProgram(program, {
      referenceCalls: { memregion: () => ({ base: () => bytes, bytes: () => bytes.length }) },
    }).value,
    0x41,
  );
});

// A local array is only a byte array when the source says so. The declared
// element type has to reach the allocation, or wider values are silently
// clamped as they are stored.
check('a local array is allocated at its declared element width', () => {
  const program = compileMameHandler(`
    rgb_t pens[2];
    pens[0] = 0xff804020;
    return pens[0];
  `);
  assert.deepEqual(program.diagnostics, []);
  assert.equal(executeGeneratedProgram(program, {}).value, 0xff804020);
});

// MAME's Game Boy PPU interleaves two 8-bit tile planes into a 16-bit shift
// register with three chained 64-bit multiplies. Every constant in it is wider
// than a double can hold, so computing it in floating point produced zero for
// every pixel and drew a blank screen.
check('a 64-bit literal promotes its expression to exact arithmetic', () => {
  const program = compileMameHandler(`
    uint8_t plane0 = 0xf0;
    uint8_t plane1 = 0x3c;
    return (((((plane0 * 0x0101010101010101U) & 0x8040201008040201U)
        * 0x0102040810204081U) >> 49) & 0x5555)
      | (((((plane1 * 0x0101010101010101U) & 0x8040201008040201U)
        * 0x0102040810204081U) >> 48) & 0xAAAA);
  `);
  assert.deepEqual(program.diagnostics, []);
  // The reference answer, computed the way C does it.
  const interleave = (plane0: bigint, plane1: bigint): number => Number(
    ((((plane0 * 0x0101010101010101n) & 0x8040201008040201n)
      * 0x0102040810204081n) >> 49n) & 0x5555n |
    ((((plane1 * 0x0101010101010101n) & 0x8040201008040201n)
      * 0x0102040810204081n) >> 48n) & 0xAAAAn,
  );
  assert.equal(executeGeneratedProgram(program, {}).value, interleave(0xf0n, 0x3cn));
});

check('a wide literal narrows back to a number once the result fits', () => {
  const program = compileMameHandler('return (0x0101010101010101U & 0xff) + 1;');
  assert.deepEqual(program.diagnostics, []);
  const value = executeGeneratedProgram(program, {}).value;
  assert.equal(typeof value, 'number');
  assert.equal(value, 2);
});

// The prepared entry points a bus or a signal calls an emitted handler through
// hand it its arguments directly, and must mean what the general dispatch
// means: the same runtime, links refreshed when a binding changes.
check('prepared reads, writes and positional calls agree with the general dispatch', () => {
  const read: GeneratedHandler = {
    id: 'handler:read', ownerClass: 'test_state', method: 'read', parameters: 'offs_t offset',
    program: compileMameHandler('return m_ram[offset] + m_bias->get();'),
  };
  const write: GeneratedHandler = {
    id: 'handler:write', ownerClass: 'test_state', method: 'write', parameters: 'offs_t offset, uint8_t data',
    program: compileMameHandler('m_ram[offset] = data;'),
  };
  const line: GeneratedHandler = {
    id: 'handler:line', ownerClass: 'test_state', method: 'line_w', parameters: 'int state',
    program: compileMameHandler('m_latched = state;'),
  };
  const machine = {
    handlers: [read, write, line],
    compiledHandlerLinks: ['m_bias.get'],
    compiledHandlers: {
      'test_state.read': (runtime: { members: { m_ram: Uint8Array }; links?: Record<string, () => number> }, offset: number) =>
        runtime.members.m_ram[offset]! + runtime.links!['m_bias.get']!(),
      'test_state.write': (runtime: { members: { m_ram: Uint8Array } }, offset: number, data: number) => {
        runtime.members.m_ram[offset] = data;
      },
      'test_state.line_w': (runtime: { members: Record<string, unknown> }, state: number) => {
        runtime.members.m_latched = state;
      },
    },
  } as unknown as BoardIr;
  const members: Record<string, unknown> = { m_ram: new Uint8Array(4), m_latched: 0 };
  const calls: Record<string, () => number> = { 'm_bias.get': () => 10 };
  const bindings = { members, calls };
  const prepared = prepareGeneratedMachineRead(machine, read, bindings);
  prepareGeneratedMachineWrite(machine, write, bindings)!(2, 5);
  assert.equal(prepared(2), 15);
  assert.equal(prepared(2), executeGeneratedMachineProgram(machine, read, bindings, { offset: 2 }).value);
  calls['m_bias.get'] = () => 20;
  noteCallLinksChanged();
  assert.equal(prepared(2), 25, 'a rebound call is seen by an entry point prepared before it');
  prepareGeneratedMachinePositional(machine, line, bindings)!([1]);
  assert.equal(members.m_latched, 1);
  assert.equal(prepareGeneratedMachinePositional({ ...machine, compiledHandlers: {} } as BoardIr, line, bindings), undefined,
    'a handler with no emitted body has no positional form');
});

// The runtime emitted board code reads its members and links from has no
// palette of its own: every read is a fresh scratch array, as it always was.
check('a board handler runtime palette is a fresh scratch array per read', () => {
  const pen: GeneratedHandler = {
    id: 'handler:pen', ownerClass: 'test_state', method: 'pen', parameters: '',
    program: compileMameHandler('return 0;'),
  };
  let seen: unknown[] = [];
  const machine = {
    handlers: [pen],
    compiledHandlers: {
      'test_state.pen': (runtime: { palette: number[] }) => {
        runtime.palette[0] = 7;
        seen = [runtime.palette[0], runtime.palette === runtime.palette];
        return 0;
      },
    },
  } as unknown as BoardIr;
  executeGeneratedMachineProgram(machine, pen, { members: {}, calls: {} }, {});
  assert.deepEqual(seen, [undefined, false]);
});

// MAME's CBM quickload reads its file through device_image_interface: the
// load address into a scalar's own bytes, the program into a vector, a header
// into a char buffer, and answers std::pair<error, message> -- which a
// delegate hands back whole, for `auto [err, message]` to unpack.
check('a file read fills a scalar, a vector and a buffer, and a pair comes back whole', () => {
  const file = (bytes: number[]) => {
    const data = new Uint8Array(bytes);
    let position = 0;
    return {
      length: () => data.length,
      fread: (buffer: unknown, length: number) => {
        const count = Math.min(length, data.length - position);
        copyGeneratedBytes(buffer, data.subarray(position, position + count), count);
        position += count;
        return count;
      },
    };
  };
  const load: GeneratedHandler = {
    id: 'handler:.load', ownerClass: '', method: 'load', parameters: 'device_image_interface &image',
    // Normalised as the graph builder normalises a handler body.
    program: compileMameHandler(normalizeMameExecutionSource(`
      char magic[2];
      std::vector<uint8_t> data;
      uint16_t address = 0;
      int size = image.length();
      if (image.fread(magic, sizeof(magic)) != sizeof(magic))
        return std::make_pair(image_error::UNSPECIFIED, std::string());
      if (memcmp(magic, "OK", sizeof(magic)))
        return std::make_pair(image_error::INVALIDIMAGE, std::string());
      image.fread(&address, 2);
      address = little_endianize_int16(address);
      size -= 4;
      data.resize(size);
      image.fread(&data[0], size);
      return std::make_pair(address, data[size - 1]);
    `)),
  };
  const machine = { handlers: [load] } as unknown as BoardIr;
  const run = (bytes: number[]) =>
    executeGeneratedMachineDelegate(machine, load, { members: {}, calls: {} }, { image: file(bytes) });
  assert.deepEqual(run([0x4f, 0x4b, 0x01, 0x08, 0xaa, 0xbb, 0xcc]), [0x0801, 0xcc],
    'both bytes of the address land, little-endian, and the vector holds the rest');
  assert.deepEqual(run([0x4e, 0x4f, 0x01, 0x08]), [3, ''], 'image_error::INVALIDIMAGE is 3');
  assert.deepEqual(run([0x4f]), [8, ''], 'a short read is image_error::UNSPECIFIED');
});

check('a struct, or a value never set, behind an address is not overwritten as a scalar', () => {
  const struct = { a: 1, b: 2 };
  const untouched = (held: unknown) => ({ generatedPointer: true, target: { get: () => held, set: () => { throw new Error('written'); } }, offset: 0 });
  copyGeneratedBytes(untouched(struct), new Uint8Array([9, 9]), 2);
  copyGeneratedBytes(untouched(undefined), new Uint8Array([9, 9]), 2);
  assert.deepEqual(struct, { a: 1, b: 2 });
});

// A C string is a pointer, so no string is nullptr -- the C64 cartridge
// feature "0" included -- and atol reads it as C does.
check('a string is never nullptr, and atol reads one', () => {
  const run = (source: string) => executeGeneratedProgram(compileMameHandler(source), {
    members: {},
    referenceCalls: { get_feature: (name: unknown) => name === 'exrom' ? '0' : 0 },
    callParameters: { get_feature: ['std::string_view feature_name'] },
  }, {}).value;
  assert.equal(run('return get_feature("exrom") != nullptr;'), 1);
  assert.equal(run('return get_feature("game") != nullptr;'), 0);
  assert.equal(run('return atol(get_feature("exrom")) + atol("12");'), 12);
});

// std::vector's insert and erase take iterators -- positions in the vector --
// and an array has neither method: the floppy drive's every track write was
// optional-chained into nothing, so each 1541 write failed its verify.
check('std::vector insert and erase work at iterators', () => {
  const run = (source: string) => executeGeneratedProgram(
    compileMameHandler(normalizeMameExecutionSource(source)), { members: {} }, {}).value;
  assert.equal(run(`
    std::vector<int> v;
    v.push_back(1); v.push_back(2); v.push_back(4);
    v.insert(v.begin() + 2, 3);
    v.erase(v.begin());
    v.erase(v.end() - 1);
    return v[0] * 10 + v[1] + v.size() * 100;`), 223);
  const track = [1, 2, 3, 4, 5];
  generatedVectorMethod(track, 'erase', { generatedPointer: true, source: track, offset: 1 },
    { generatedPointer: true, source: track, offset: 3 });
  assert.deepEqual(track, [1, 4, 5]);
  assert.throws(() => generatedVectorMethod(track, 'erase', [9]), /does not point into the vector/);
  assert.equal(generatedVectorMethod({ erase: (value: number) => value * 2 }, 'erase', 4), 8,
    'anything else keeps its own method');
});

// A std::string is its text, not a number, and its methods answer over it.
// vcs_slot.cpp names its region `std::string(tag()).append(...).c_str()`,
// a temporary with nowhere to store the new text but the answer.
check('std::string is text, and append changes it', () => {
  const regions: unknown[] = [];
  const run = (source: string) => executeGeneratedProgram(
    compileMameHandler(normalizeMameExecutionSource(source)), {
      members: { m_tag: ':slot' },
      referenceCalls: { tag: () => ':slot', region: name => { regions.push(name); return 0; } },
      callParameters: { region: ['std::string_view name'] },
    }).value;
  assert.equal(run('std::string text; return text.empty() * 10 + text.size();'), 10);
  assert.equal(run('std::string text(m_tag); text.append(":rom"); return text.length();'), 9);
  run('region(std::string(tag()).append(":cart:rom").c_str());');
  assert.deepEqual(regions, [':slot:cart:rom']);
});

// The 6805's device_reset clears its IRQ lines with std::fill over
// std::begin/std::end, and its device_start sizes the cycle range with
// std::min_element/std::max_element. All four answered 0 (#178).
check('std::fill and min/max_element over array iterators', () => {
  const members = { m_irq_state: [1, 1, 0], m_cycles: [5, 2, 9, 2] };
  executeGeneratedProgram(compileMameHandler(normalizeMameExecutionSource(`
    std::fill(std::begin(m_irq_state), std::end(m_irq_state), 0);
    m_min = *std::min_element(std::begin(m_cycles), std::end(m_cycles));
    m_max = *std::max_element(std::begin(m_cycles), std::end(m_cycles));`)), { members } as never);
  assert.deepEqual(members.m_irq_state, [0, 0, 0]);
  assert.equal((members as Record<string, unknown>).m_min, 2);
  assert.equal((members as Record<string, unknown>).m_max, 9);
});

// The Game Boy cartridge slot checksums its ROM at reset with std::accumulate
// over a pointer range, from the header's own sum.
check('std::accumulate sums a pointer range from its initial value', () => {
  const members = { m_rom: [1, 2, 3, 250], m_sum: 0 };
  executeGeneratedProgram(compileMameHandler(normalizeMameExecutionSource(`
    u8 const *const data = &m_rom[0];
    m_sum = std::accumulate(&data[0], &data[4], 10);`)), { members } as never);
  assert.equal(members.m_sum, 266);
});

// The MBC3 latches its real-time clock by copying one register row over
// another with std::copy; unresolved, the call stopped the cartridge's load.
check('std::copy copies one array row into another', () => {
  const members = { m_rtc_regs: [[1, 2, 3], [0, 0, 0]] };
  executeGeneratedProgram(compileMameHandler(normalizeMameExecutionSource(`
    std::copy(std::begin(m_rtc_regs[0]), std::end(m_rtc_regs[0]), std::begin(m_rtc_regs[1]));`)), { members } as never);
  assert.deepEqual(members.m_rtc_regs[1], [1, 2, 3]);
});

// An MBC1 looks a cartridge's title up in its table of known multi-game
// collections with std::find_if over the rows and std::equal against the
// header (mbc.cpp's is_collection). Unresolved, the search answered nothing,
// which is not the table's end: every title read as found (#294).
check('std::find_if with a lambda and std::equal over rows', () => {
  const run = (title: number[]) => {
    const members = { m_rom: title, m_found: -1 };
    executeGeneratedProgram(compileMameHandler(normalizeMameExecutionSource(`
      static constexpr u8 KNOWN[][3] = { { 1, 2, 3 }, { 4, 5, 6 } };
      u8 const *const rombase = &m_rom[0];
      auto const known(std::find_if(std::begin(KNOWN), std::end(KNOWN),
        [rombase] (auto const &name) { return std::equal(std::begin(name), std::end(name), &rombase[1]); }));
      m_found = (std::end(KNOWN) != known) ? 1 : 0;`)), { members } as never);
    return members.m_found;
  };
  assert.equal(run([9, 4, 5, 6]), 1, 'the second row matches the title');
  assert.equal(run([9, 4, 5, 7]), 0, 'no row matches: the search answers its end');
});

// The floppy drive's call_load spells it `std::strcmp`, and an unknown macro
// answered 0: equal, so a list's write_protected "false" protected the disk.
check('std::strcmp compares like strcmp', () => {
  assert.equal(applyGeneratedMacro('std::strcmp', ['true', 'true']), 0);
  assert.notEqual(applyGeneratedMacro('std::strcmp', ['false', 'true']), 0);
});

// A floating-point array keeps fractions: the AY-3-8910's mixer levels are
// all under 1.0, and as bytes every one of them was 0.
check('ALLOCF allocates a floating-point array', () => {
  const table = applyGeneratedMacro('ALLOCF', [4]) as Float64Array;
  table[1] = 0.25;
  assert.ok(table instanceof Float64Array);
  assert.equal(table[1], 0.25);
});

// The NES loader reads a number from a feature with `sscanf("%u%*c")` and
// tests that one value was stored.
check('sscanf stores through its pointers and counts them', () => {
  let stored = 0;
  const target = { generatedPointer: true, target: { get: () => stored, set: (value: unknown) => { stored = Number(value); } }, offset: 0 };
  assert.equal(applyGeneratedMacro('sscanf', ['512K', '%u%*c', target]), 1);
  assert.equal(stored, 512);
  assert.equal(applyGeneratedMacro('sscanf', ['K', '%u%*c', target]), 0);
  assert.equal(applyGeneratedMacro('sscanf', ['', '%u', target]), -1);
});

// The NES loader matches `mmc1_type` by prefix: "MMC1B3" is an MMC1B.
check('strncmp compares a prefix', () => {
  assert.equal(applyGeneratedMacro('strncmp', ['MMC1B3', 'MMC1B', 5]), 0);
  assert.notEqual(applyGeneratedMacro('strncmp', ['MMC1A', 'MMC1B', 5]), 0);
  assert.notEqual(applyGeneratedMacro('strncmp', ['MMC1', 'MMC1B', 5]), 0);
});

// A TZX block reads its 3-byte length through a pointer into the tape
// (`get_u24le(&cur_block[16])`); read as a bare array it was 0, and Elite's
// 48K tape stopped after its BASIC loader.
check('multibyte loads read through a pointer', () => {
  const tape = new Uint8Array([0, 0, 0x02, 0x1c, 0x00, 0x11]);
  const at = (offset: number) => ({ generatedPointer: true, source: tape, offset });
  assert.equal(applyGeneratedMacro('get_u24le', [at(2)]), 0x1c02);
  assert.equal(applyGeneratedMacro('get_u24le', [at(3)]), 0x11001c);
  assert.equal(applyGeneratedMacro('get_u16le', [at(2)]), 0x1c02);
  assert.equal(applyGeneratedMacro('get_u24le', [[1, 2, 3]]), 0x030201);
});

check('a string is a non-null const char * in a condition', () => {
  // MAME's slot code tests a software-list feature before reading it:
  // `if (get_feature("mirroring"))`, then `!strcmp(mirroring, "vertical")`.
  // Read as Number("vertical") the test was zero and every feature skipped.
  const program = compileMameHandler(`{
    if (get_feature("mirroring")) {
      const char *mirroring = get_feature("mirroring");
      if (!strcmp(mirroring, "vertical")) hit(1);
    }
    if (get_feature("absent")) hit(2);
    if (get_feature("zero") && !strcmp(get_feature("zero"), "0")) hit(3);
  }`);
  const hits: unknown[] = [];
  const features: Record<string, string> = { mirroring: 'vertical', zero: '0' };
  executeGeneratedProgram(program, {
    members: {},
    referenceCalls: { get_feature: (name: unknown) => features[String(name)] ?? 0 },
    calls: { hit: (value: unknown) => { hits.push(value); } },
    callParameters: { get_feature: ['std::string_view feature_name'] },
  } as never);
  assert.deepEqual(hits, [1, 3]);
});

check('a host object writes back through the reference parameters it names', () => {
  // `hook.image_file()->length(len)`: util::core_file answers through a
  // std::uint64_t &, and read as a value the NES slot saw an empty file.
  const file = {
    length: (result: { set(value: number): void }) => { result.set(40976); return 0; },
    [REFERENCE_PARAMETERS]: { length: [0] },
  };
  const program = compileMameHandler('{ uint64_t len = 0; file.length(len); return len; }');
  const result = executeGeneratedProgram(program, { members: { file } } as never);
  assert.equal(result.value, 40976);
});

// A reference parameter bound to a call's result is that one result: ymfm
// calls `m_fm.output(output->clear(), ...)`, and passed as an l-value that
// re-ran clear() on every read of the parameter, only the last channel was
// heard. Storage the source names still writes back.
check('a reference bound to a call evaluates the call once', () => {
  let clears = 0;
  const target = { data: 0, [REFERENCE_PARAMETERS]: { add: [0] },
    add(output: { data: number }) { output.data += 1; output.data += 1; } };
  const cleared = { data: 5 };
  const result = executeGeneratedProgram(compileMameHandler(normalizeMameExecutionSource(
    'm_target.add(clear_it()); return 0;')), {
    members: { m_target: target },
    calls: { clear_it: () => { clears++; cleared.data = 0; return cleared; } },
  } as never);
  assert.equal(result.value, 0);
  assert.equal(clears, 1);
  assert.equal(cleared.data, 2);
});

// `->` on a struct array reaches its first struct, as C decays the array to a
// pointer; a property the array has itself (a range-for's `length`) is still
// the array's.
check('member access decays a struct array to its first struct', () => {
  const items = [{ value: 0 }, { value: 0 }];
  Object.defineProperty(items[0], GENERATED_STRUCT, { value: true });
  const result = executeGeneratedProgram(compileMameHandler(normalizeMameExecutionSource(
    'items->value = 7; return items.length;')), { members: { items } } as never);
  assert.equal(items[0]!.value, 7);
  assert.equal(result.value, 2);
});

// A struct assignment copies into the struct the target holds; a pointer on
// the right rebinds it. The VLM5030 aims `m_coeff = &vlm5030_coeff;` at its
// table, and read as a copy from a pointer the table stayed zero.
check('a struct copies from a struct and rebinds to a pointer', () => {
  const struct = (fields: Record<string, number>) => Object.defineProperty(fields, GENERATED_STRUCT, { value: true });
  const table = struct({ bits: 5 });
  const members = { m_coeff: struct({ bits: 0 }), m_copy: struct({ bits: 0 }), table };
  executeGeneratedProgram(compileMameHandler(normalizeMameExecutionSource(
    'm_copy = table; m_coeff = &table; return 0;')), { members } as never);
  assert.equal((members.m_copy as { bits: number }).bits, 5, 'a struct value is copied in');
  assert.notEqual(members.m_copy, table, 'and stays a struct of its own');
  assert.equal(executeGeneratedProgram(compileMameHandler(normalizeMameExecutionSource(
    'return m_coeff->bits;')), { members } as never).value, 5, 'a pointer is rebound, and reads its target');
});

// An object with a resize of its own answers it, as the interpreter has it.
// Emitted, sparse_dirty_bitmap::resize's `m_bitmap.resize(w, h)` on a
// bitmap_ind8 went through the container path and left the bitmap 0x0, so
// atarimo's dirty map had no cells and Marble Madness drew no marble (#288).
check('resize on an object calls its own resize; a container is still resized', () => {
  const calls: number[][] = [];
  const bitmap = { resize: (width: number, height: number) => { calls.push([width, height]); } };
  assert.equal(resizeGeneratedContainer(bitmap, 42, 30), bitmap, 'the object is its own result');
  assert.deepEqual(calls, [[42, 30]], 'and its resize ran with both extents');
  assert.equal((resizeGeneratedContainer(new Uint8Array(2), 5, 7) as Uint8Array).join(), '0,0,7,7,7', 'a typed array is resized and filled');
  assert.equal((resizeGeneratedContainer([1], 3) as number[]).length, 3, 'a vector grows');
});

// konami_sortlayers3 passes `std::less<U>()` to a sort that calls it, and the
// sort trades priorities with `swap`: a scalar swap trades values through
// storage, as the emitter writes it.
check('std::less is callable and swap trades scalars', () => {
  const members = { m_pri: [3, 1] };
  const result = executeGeneratedProgram(compileMameHandler(`
    auto cmp = std::less<int>();
    if (cmp(m_pri[1], m_pri[0])) { using std::swap; swap(m_pri[0], m_pri[1]); }
    auto le = std::less_equal<int>();
    return cmp(2, 2) + le(2, 2) * 10;`), { members }, {}).value;
  assert.deepEqual(members.m_pri, [1, 3]);
  assert.equal(result, 10);
});

check('a share finder holding its memory answers found(), and one with nothing behind it does not', () => {
  // Tutankham's `(effx < 192 && m_scroll.found()) ? *m_scroll : 0`: the maze
  // scrolls only where the finder says its share is mapped (Juno First has none).
  const scroll = compileMameHandler('return m_scroll.found() ? *m_scroll : 0;');
  assert.equal(executeGeneratedHandler(scroll, { members: { m_scroll: Uint8Array.of(42) } }), 42);
  assert.equal(executeGeneratedHandler(scroll, { members: { m_scroll: 0 } }), 0);
});

// Emitted code asks the macro table for `membank("tag")`, and it answers as
// the interpreter does: the tag as a reference a later ->set_entry() resolves
// (Neo Geo's init_audio keeps four of them in m_bank_audio_cart[]).
check('membank answers its tag as a reference, emitted or interpreted', () => {
  assert.deepEqual(applyGeneratedMacro('membank', ['audio_f000']), { reference: 'audio_f000' });
});

// <cfloat>'s DBL_MAX is a known constant, so DISCRETE's divider -- which
// outputs it for a divide by zero -- compiles, and both paths agree (#326).
check('DBL_MAX is the largest double', () => {
  assert.equal(executeGeneratedHandler(compileMameHandler('return DBL_MAX;'), {}), Number.MAX_VALUE);
});

// System 16B's `memory_mapper(sega_315_5195_mapper_device &mapper, int index)`
// receives the mapper's `*this` as an l-value, and `mapper.map_as_rom(...)`
// must reach the mapper itself rather than a property of the wrapper.
check('a member reached through an l-value parameter belongs to its referent', () => {
  const calls: number[] = [];
  const device = { map_as_rom: (start: number) => { calls.push(start); return 0; } };
  const mapper = { generatedLValue: true as const, get: () => device, set: () => {} };
  const result = executeGeneratedProgram(compileMameHandler(normalizeMameExecutionSource(
    'mapper.map_as_rom(0x40000); return 1;')), { members: { mapper } } as never);
  assert.equal(result.value, 1);
  assert.deepEqual(calls, [0x40000]);
});

// A function pointer field holding a function tests true, as in C++ and as
// emitted code reads it: segaic16's `if (info->reset) (*info->reset)(screen, info);`.
check('a function pointer holding a function is non-null', () => {
  const calls: unknown[][] = [];
  const entry = { reset: (...args: unknown[]) => { calls.push(args); return 0; } };
  const result = executeGeneratedProgram(compileMameHandler(normalizeMameExecutionSource(
    'struct tilemap_info *info = &m_bg_tilemap[0]; if (info->reset) (*info->reset)(7, 9); return 1;')),
  { members: { m_bg_tilemap: [entry] } } as never);
  assert.equal(result.value, 1);
  assert.deepEqual(calls, [[7, 9]]);
});

console.log(`execute.spec: ${passed} passed, 0 failed`);
