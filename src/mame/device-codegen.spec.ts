import assert from 'node:assert/strict';
import {
  dereferenceGeneratedValue,
  executeGeneratedProgram,
  generatedAdd,
  generatedContainerAccessor,
  generatedStringCall,
  generatedVectorMethod,
  generatedPackedView,
  generatedPointerStore,
} from '../ir/execute.ts';
import type { GeneratedDeviceDefinition } from './device-compiler.ts';
import { generatedDeviceMethodsSource } from './device-codegen.ts';
import { normalizeMameExecutionSource } from './execution-source.ts';
import { compileMameHandler } from './handler-ir.ts';

const definition: GeneratedDeviceDefinition = {
  schemaVersion: 1,
  type: 'TEST_DEVICE',
  className: 'test_device',
  hierarchy: ['test_device'],
  sourceFiles: ['src/devices/test.cpp'],
  constants: { LIMIT: 4 },
  members: [
    { name: 'm_total', valueType: 'uint16_t', bits: 16, initial: 0 },
    { name: 'm_budget', valueType: 'int', bits: 32, signed: true, initial: 0 },
  ],
  callbacks: [],
  timers: [],
  methods: [
    {
      name: 'step',
      parameters: 'uint16_t value',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: {
        diagnostics: [],
        operations: [{
          op: 'return',
          value: {
            kind: 'binary',
            operator: '+',
            left: { kind: 'identifier', name: 'value' },
            right: { kind: 'number', value: 1 },
          },
        }],
      },
    },
    {
      name: 'render',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 2 },
      program: {
        diagnostics: [],
        operations: [{
          op: 'for',
          initialize: [{
            op: 'declare',
            name: 'y',
            valueType: 'int',
            value: { kind: 'number', value: 0 },
          }],
          condition: {
            kind: 'binary',
            operator: '<',
            left: { kind: 'identifier', name: 'y' },
            right: { kind: 'identifier', name: 'LIMIT' },
          },
          iterate: [{
            op: 'assign',
            target: { kind: 'identifier', name: 'y' },
            operator: '+=',
            value: { kind: 'number', value: 1 },
          }],
          body: [{
            op: 'for',
            initialize: [{
              op: 'declare',
              name: 'x',
              valueType: 'int',
              value: { kind: 'number', value: 0 },
            }],
            condition: {
              kind: 'binary',
              operator: '<',
              left: { kind: 'identifier', name: 'x' },
              right: { kind: 'identifier', name: 'LIMIT' },
            },
            iterate: [{
              op: 'assign',
              target: { kind: 'identifier', name: 'x' },
              operator: '+=',
              value: { kind: 'number', value: 1 },
            }],
            body: [{
              op: 'assign',
              target: { kind: 'identifier', name: 'm_total' },
              operator: '+=',
              value: {
                kind: 'call',
                callee: { kind: 'identifier', name: 'step' },
                args: [{ kind: 'identifier', name: 'x' }],
              },
            }, {
              op: 'assign',
              target: { kind: 'identifier', name: 'm_budget' },
              operator: '-=',
              value: { kind: 'number', value: 1 },
            }],
          }],
        }],
      },
    },
    {
      name: 'cold_path',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 3 },
      program: {
        diagnostics: [],
        operations: [{
          op: 'assign',
          target: { kind: 'identifier', name: 'm_total' },
          operator: '=',
          value: { kind: 'number', value: 0 },
        }],
      },
    },
  ],
  summary: { methods: 3, compiledMethods: 3, diagnostics: 0 },
};

const emitted = generatedDeviceMethodsSource(definition);
assert.deepEqual(emitted.methods.sort(), ['render', 'step']);
assert.doesNotMatch(emitted.source, /method_cold_path/);
// MAME's inline header accessors are emitted although nothing local calls
// them: another device does, on every access (the MMC5 reads its PPU's
// get_draw_phase on each CHR fetch). A no-parameter statement that is not a
// return is no getter, and stays interpreted.
const accessorEmitted = generatedDeviceMethodsSource({
  ...definition,
  methods: [...definition.methods, {
    name: 'get_total',
    parameters: '',
    source: { file: 'src/devices/test.h', line: 4 },
    program: { diagnostics: [], operations: [{ op: 'return', value: { kind: 'identifier', name: 'm_total' } }] },
  }, {
    name: 'set_total',
    parameters: 'u8 val',
    source: { file: 'src/devices/test.h', line: 5 },
    program: { diagnostics: [], operations: [{
      op: 'assign', target: { kind: 'identifier', name: 'm_total' }, operator: '=', value: { kind: 'identifier', name: 'val' },
    }] },
  }],
} as never);
assert.deepEqual(accessorEmitted.methods.sort(), ['get_total', 'render', 'set_total', 'step']);
const timerEmitted = generatedDeviceMethodsSource({
  ...definition,
  timers: [{ member: 'm_timer', callback: 'cold_path' }],
});
assert.ok(
  timerEmitted.methods.includes('cold_path'),
  'source-declared timer callbacks must compile even when they contain no loop',
);
const callbackEmitted = generatedDeviceMethodsSource({
  ...definition,
  callbacks: [{
    member: 'm_out_de_cb',
    signal: 'out_de_callback',
    slots: 1,
    initial: 0,
  }],
  hotMethods: ['emit_display_enable'],
  methods: [{
    name: 'emit_display_enable',
    parameters: 'int state',
    source: { file: 'src/devices/test.cpp', line: 4 },
    program: compileMameHandler('m_out_de_cb(state);'),
  }],
});
assert.match(
  callbackEmitted.source,
  /runtime\.invoke\("m_out_de_cb", state\)/,
  'compiled device callback members must dispatch through the runtime member emitter',
);

const methods = Function(`return ${emitted.source}`)() as Record<
  string,
  (runtime: { members: Record<string, unknown> }) => unknown
>;
const runtime = { members: { m_total: 0, m_budget: 0 } };
methods.render!(runtime);
assert.equal(runtime.members.m_total, 40);
assert.equal(runtime.members.m_budget, -16);

const reservedLocal = generatedDeviceMethodsSource({
  ...definition,
  hotMethods: ['reserved_local'],
  methods: [{
    name: 'reserved_local',
    parameters: '',
    source: { file: 'src/devices/test.cpp', line: 5 },
    program: compileMameHandler('uint8_t in = 3; in |= 4; return in;'),
  }],
});
assert.match(reservedLocal.source, /let \$in =/);
assert.equal(
  (Function(`return ${reservedLocal.source}`)() as Record<string, (runtime: unknown) => number>)
    .reserved_local!({ members: {} }),
  7,
);

const unsafeDefinition: GeneratedDeviceDefinition = {
  ...definition,
  delegates: { set_callback: 'm_callback' },
  members: [
    ...definition.members,
    { name: 'm_latch', valueType: 'latch_delegate', initial: 0 },
    { name: 'm_pixels', valueType: 'std::array<u32, 4>', values: [0, 0, 0, 0] },
  ],
  methods: [
    {
      name: 'mutate',
      parameters: 'uint8_t &value',
      source: { file: 'src/devices/test.cpp', line: 4 },
      program: compileMameHandler('value = 7;'),
    },
    {
      name: 'render_with_reference',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 5 },
      program: compileMameHandler(`
        for (int y = 0; y < 2; y++)
          for (int x = 0; x < 2; x++)
            mutate(m_total);
      `),
    },
    {
      name: 'render_with_delegate',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 6 },
      program: compileMameHandler(`
        for (int y = 0; y < 2; y++)
          for (int x = 0; x < 2; x++)
        if (!m_latch.isnull()) m_latch(x);
      `),
    },
    {
      name: 'render_with_mutating_delegate',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 7 },
      program: compileMameHandler(`
        for (int y = 0; y < 2; y++)
          for (int x = 0; x < 2; x++)
            m_callback(m_total);
      `),
    },
    {
      name: 'write_pixel',
      parameters: 'u32 *&dest',
      source: { file: 'src/devices/test.cpp', line: 7 },
      program: compileMameHandler('*dest = 9; dest += 1;'),
    },
    {
      name: 'render_with_pointer',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 8 },
      program: compileMameHandler(`
        u32 *dest = &m_pixels[0];
        for (int y = 0; y < 2; y++)
          for (int x = 0; x < 2; x++)
            write_pixel(dest);
      `),
    },
  ],
};
const unsafeEmitted = generatedDeviceMethodsSource(unsafeDefinition);
assert.deepEqual(
  unsafeEmitted.methods.sort(),
  [
    'mutate',
    'render_with_delegate',
    'render_with_mutating_delegate',
    'render_with_pointer',
    'render_with_reference',
    'write_pixel',
  ],
  'direct codegen must include reference and delegate method closures safely',
);
const optimized = Function(`return ${unsafeEmitted.source}`)() as Record<
  string,
  (runtime: {
    members: Record<string, unknown>;
    calls: Record<string, (...args: unknown[]) => unknown>;
    invoke(name: string, ...args: unknown[]): unknown;
  }) => unknown
>;
// `readIndex`/`writeIndex` carry the host's pointer semantics, which is how
// emitted code stores through a dereference: a generated pointer writes at
// source[offset + index], and plain memory writes at the index itself.
const indexed = {
  pointerStore(pointer: unknown, value: unknown): unknown {
    const p = pointer as { generatedPointer?: true; source?: unknown[]; offset?: number };
    if (p?.generatedPointer) p.source![p.offset!] = value;
    else if (pointer && typeof pointer === 'object') (pointer as Record<number, unknown>)[0] = value;
    return value;
  },
  readIndex(value: unknown, index: number): unknown {
    const pointer = value as { generatedPointer?: true; source?: unknown[]; offset?: number };
    if (pointer?.generatedPointer) return pointer.source![pointer.offset! + index];
    return (value as Record<number, unknown>)?.[index];
  },
  writeIndex(value: unknown, index: number, next: unknown): unknown {
    const pointer = value as { generatedPointer?: true; source?: unknown[]; offset?: number };
    if (pointer?.generatedPointer) pointer.source![pointer.offset! + index] = next;
    else if (value && typeof value === 'object') (value as Record<number, unknown>)[index] = next;
    return next;
  },
};
const optimizedRuntime = {
  members: { m_total: 0, m_budget: 0, m_latch: 0, m_pixels: [0, 0, 0, 0] },
  calls: {
    'm_latch.isnull': () => 1,
    m_callback: (value: unknown) => {
      const reference = value as {
        generatedLValue?: true;
        set(next: number): void;
      };
      assert.equal(reference.generatedLValue, true);
      reference.set(13);
    },
  },
  ...indexed,
  invoke(name: string): unknown {
    throw new Error(`unexpected optimized runtime call ${name}`);
  },
};
optimized.render_with_reference!(optimizedRuntime);
assert.equal(
  optimizedRuntime.members.m_total,
  7,
  'compiled C++ reference parameters must write back to their caller',
);
optimized.render_with_delegate!(optimizedRuntime);
optimized.render_with_mutating_delegate!(optimizedRuntime);
assert.equal(
  optimizedRuntime.members.m_total,
  13,
  'compiled device delegates must write mutable references back to the renderer',
);
optimized.render_with_pointer!(optimizedRuntime);
assert.deepEqual(
  optimizedRuntime.members.m_pixels,
  [9, 9, 9, 9],
  'compiled pointer references must preserve dereference and pointer arithmetic',
);

const pointerAdditionDefinition: GeneratedDeviceDefinition = {
  ...definition,
  hotMethods: ['read_remapped'],
  members: [
    ...definition.members,
    { name: 'm_bytes', valueType: 'std::array<uint8_t, 4>', values: [3, 5, 7, 9] },
  ],
  methods: [{
    name: 'read_remapped',
    parameters: '',
    source: { file: 'src/devices/test.cpp', line: 9 },
    program: compileMameHandler(`
      auto base_ptr = &m_bytes[0];
      uint8_t *page_ptr = base_ptr + 2;
      return page_ptr[0];
    `),
  }],
};
const pointerAdditionEmitted = generatedDeviceMethodsSource(pointerAdditionDefinition);
assert.match(
  pointerAdditionEmitted.source,
  /(?:runtime\.addressOf\(|__addr_\w+\(runtime, )base_ptr, 2\)/,
  'compiled C++ pointer addition must create an offset memory view',
);
const pointerAdditionMethods = Function(
  `return ${pointerAdditionEmitted.source}`,
)() as Record<string, (runtime: {
  members: Record<string, unknown>;
  addressOf(value: unknown, index: number): unknown;
  readIndex(value: unknown, index: number): unknown;
}) => unknown>;
const pointerAdditionRuntime = {
  members: { m_total: 0, m_budget: 0, m_bytes: [3, 5, 7, 9] },
  addressOf(value: unknown, index: number) {
    const pointer = value as { generatedPointer?: boolean; source?: number[]; offset?: number };
    return pointer.generatedPointer
      ? { generatedPointer: true, source: pointer.source!, offset: pointer.offset! + index }
      : { generatedPointer: true, source: value as number[], offset: index };
  },
  readIndex(value: unknown, index: number) {
    const pointer = value as { generatedPointer?: boolean; source?: number[]; offset?: number };
    return pointer.generatedPointer
      ? pointer.source![pointer.offset! + index]
      : (value as number[])[index];
  },
};
assert.equal(
  pointerAdditionMethods.read_remapped!(pointerAdditionRuntime),
  7,
  'compiled pointer addition must retain the original memory and offset',
);

// A C++ switch scopes each case; JavaScript scopes the whole statement. MAME
// declares a working local per arm as a matter of course -- the TMS9928A has
// `addr`, `fg` and `bg` in several of its display-mode arms -- so without a
// block per case the emitted method redeclares them and does not parse.
{
  const switchScopes: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['pick'],
    methods: [{
      name: 'pick',
      parameters: 'uint8_t mode',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler(`
        switch (mode)
        {
        case 0:
          {
            uint16_t addr = 1;
            m_total = addr;
            break;
          }
        case 1:
          {
            uint16_t addr = 2;
            m_total = addr;
            break;
          }
        }
      `),
    }],
  };
  const emitted = generatedDeviceMethodsSource(switchScopes);
  assert.ok(emitted.methods.includes('pick'), 'the switch method must be emitted');
  // The proof is that it parses and runs at all: a redeclared `let` is a
  // SyntaxError, which Function() raises here exactly as tsc does in a build.
  const built = new Function(`return ${emitted.source}`)() as
    Record<string, (runtime: unknown, mode: number) => unknown>;
  for (const [mode, expected] of [[0, 1], [1, 2]] as const) {
    const runtime = { members: { m_total: 0 } };
    built.pick!(runtime, mode);
    assert.equal(runtime.members.m_total, expected, `case ${mode} keeps its own local`);
  }
}

// A member holding a C++ pointer is a generated pointer at run time, not the
// object it points at. The interpreter dereferences before it looks for the
// method; emitted code that did not found no `read_byte` on the wrapper, took
// its `?? 0` fallback, and read the TMS9928A's whole display memory as zero.
{
  const pointerCalls: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['fetch'],
    members: [{ name: 'm_space', valueType: 'address_space*', bits: 32 }],
    methods: [{
      name: 'fetch',
      parameters: 'uint16_t addr',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler('return m_space->read_byte(addr);'),
    }],
  };
  const emitted = generatedDeviceMethodsSource(pointerCalls);
  assert.ok(emitted.methods.includes('fetch'));
  const built = new Function(`return ${emitted.source}`)() as
    Record<string, (runtime: unknown, addr: number) => unknown>;
  const space = { read_byte: (address: number) => 0x40 + address };
  const runtime = {
    members: { m_space: { generatedPointer: true, source: [space], offset: 0 } },
    dereference: (value: unknown) => {
      const pointer = value as { generatedPointer?: boolean; source?: unknown[]; offset?: number };
      return pointer?.generatedPointer ? pointer.source![pointer.offset!] : value;
    },
  };
  assert.equal(built.fetch!(runtime, 2), 0x42,
    'a member call must reach through the pointer, as the interpreter does');
}

// A framework service chained on a call -- `screen().vpos()` -- has no target
// device to resolve, so it used to disqualify a method from codegen entirely.
// That left the TMS9928A's per-scanline renderer interpreted and the
// ColecoVision at 17 fps; the runtime binds these chains for every device.
{
  const hostService: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['line'],
    methods: [{
      name: 'line',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler('m_total = screen().vpos() * 2;'),
    }],
  };
  const emitted = generatedDeviceMethodsSource(hostService);
  assert.ok(
    emitted.methods.includes('line'),
    'a method calling a bound framework service must still compile',
  );
  // Host calls are read from the per-runtime links table, which the module
  // declares so the runtime can resolve it once; a runtime without one still
  // works through the calls dictionary.
  assert.match(emitted.source, /const __l = runtime\.links \?\? runtime\.calls;/);
  assert.match(emitted.source, /__l\["screen\(\)\.vpos"\]/);
  assert.deepEqual(emitted.links, ['screen', 'screen().vpos'], 'the chained service and its method both resolve through the table');
  const built = new Function(`return ${emitted.source}`)() as
    Record<string, (runtime: unknown) => unknown>;
  const runtime = { members: { m_total: 0 }, calls: { 'screen().vpos': () => 21 } };
  built.line!(runtime);
  assert.equal(runtime.members.m_total, 42);
}

// `&m_value` handed to a value method: the interpreter answers with a pointer
// whose target is the slot's get/set pair, so the callee stores through it and
// the member takes the value with its declared width. Declining it kept the
// cassette transport's `update` interpreted, two thousand calls a frame.
{
  const scalarAddress: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['sample'],
    members: [
      ...definition.members,
      { name: 'm_value', valueType: 'uint8_t', bits: 8, initial: 0 },
      { name: 'm_image', valueType: 'cassette_image::ptr', bits: 32, initial: 0 },
    ],
    methods: [{
      name: 'sample',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler('m_image->get_sample(0, 1.5, &m_value);'),
    }],
  };
  const emitted = generatedDeviceMethodsSource(scalarAddress);
  assert.ok(emitted.methods.includes('sample'), 'a scalar address-of argument compiles');
  assert.match(emitted.source, /generatedPointer: true, target: \(\{ generatedLValue: true/);
  const built = new Function(`return ${emitted.source}`)() as
    Record<string, (runtime: unknown) => unknown>;
  const stored: unknown[] = [];
  const runtime = {
    members: {
      m_value: 0,
      m_image: {
        get_sample: (_channel: number, time: number, output: { target: { set(v: number): void } }) => {
          stored.push(time);
          output.target.set(0x1ff);
          return 0;
        },
      },
    },
    calls: {},
    dereference: (value: unknown) => value,
  };
  built.sample!(runtime);
  assert.deepEqual(stored, [1.5]);
  assert.equal(runtime.members.m_value, 0xff, 'the store lands in the member at its declared width');
}

// `&p` on a local whose address is all the method uses: the CBM tape format's
// fill_wave hands `&p` to the sample writer, and declined, a tape's whole PCM
// conversion ran through the interpreter's get/set closures. A local the
// method reads again afterwards stays declined -- the Simpsons' sprite DMA
// drifted from its golden when its pointer arithmetic after the call compiled.
{
  const writer: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['fill', 'reread', 'output'],
    methods: [
      {
        name: 'output',
        parameters: 'int16_t **buffer, int length',
        source: { file: 'src/devices/test.cpp', line: 1 },
        program: compileMameHandler('for( ; length > 0; length-- ) { **buffer = 7; *buffer = *buffer + 1; }'),
      },
      {
        name: 'fill',
        parameters: 'int16_t *buffer, int length',
        source: { file: 'src/devices/test.cpp', line: 2 },
        program: compileMameHandler('int16_t *p = buffer; output(&p, length);'),
      },
      {
        name: 'reread',
        parameters: 'int16_t *buffer, int length',
        source: { file: 'src/devices/test.cpp', line: 3 },
        program: compileMameHandler('int16_t *p = buffer; output(&p, length); m_total = p[0];'),
      },
    ],
  };
  const emitted = generatedDeviceMethodsSource(writer);
  assert.ok(emitted.methods.includes('fill'), 'an address-only local compiles');
  assert.ok(!emitted.methods.includes('reread'), 'a local read again after its address is taken does not');
  const built = new Function(`return ${emitted.source}`)() as
    Record<string, (runtime: unknown, ...args: unknown[]) => unknown>;
  const samples = new Int16Array(5);
  built.fill!({
    members: { m_total: 0 },
    calls: {},
    dereference: dereferenceGeneratedValue,
    packedView: generatedPackedView,
    pointerStore: generatedPointerStore,
    add: generatedAdd,
  }, { generatedPointer: true, source: samples, offset: 1 }, 3);
  assert.deepEqual([...samples], [0, 7, 7, 7, 0], 'the callee stores through the local it was handed');
}

// A device's fixed C array is never rebound by an indexed write -- it exists
// before any method runs, and the store goes straight into it -- so its read
// is hoisted out of the loop. The VIC-II clears a 1,024-byte collision buffer
// every raster line, and re-reading the member at each store was 4% of a frame.
{
  const clearing: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['clear'],
    members: [...definition.members, { name: 'm_buffer', valueType: 'uint8_t', bits: 8, arrayLength: 16 }],
    methods: [{
      name: 'clear',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler('for (int i = 0; i < 16; i++) m_buffer[i] = 0;'),
    }],
  };
  const emitted = generatedDeviceMethodsSource(clearing);
  assert.match(emitted.source, /const h_m_buffer = members\.m_buffer \?\? 0;/);
  assert.match(emitted.source, /h_m_buffer\[i\] = 0/);
}

// A device's const scalar member is a number in emitted code, and so is any
// tree it makes with literals. The VIC-II compares its `m_variant` against
// every chip it could be; spelled out, those tests doubled its per-cycle
// method's bytecode.
{
  const variant: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['pick'],
    members: [...definition.members, { name: 'm_variant', valueType: 'const uint32_t', bits: 32, initial: 4 }],
    methods: [{
      name: 'pick',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler('m_total = (m_variant == 4 || m_variant == 5) ? LIMIT * 12 : 40;'),
    }],
  };
  const emitted = generatedDeviceMethodsSource(variant);
  assert.match(emitted.source, /members\.m_total = \(\(48\) & 0xffff\);/, emitted.source);
}

// A device answers a member it does not hold with 0 (generated-device.ts), so
// that is the emitted fallback, not a call spelled at every read.
{
  const emitted = generatedDeviceMethodsSource({
    ...definition,
    hotMethods: ['total'],
    methods: [{
      name: 'total',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler('m_total = m_total + 1; return m_total;'),
    }],
  });
  assert.match(emitted.source, /\(members\.m_total \?\? 0\)/);
  assert.doesNotMatch(emitted.source, /runtime\.member\(/);
}

// A tree of integer literals is a constant. The VIC-II's variant macros
// substitute to `((4 == 4) || (4 == 5)) ? 48 : 48` and friends, and emitting
// them as written put 464 literal comparisons in its per-cycle loop.
{
  const folded: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['fold'],
    methods: [{
      name: 'fold',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler('m_total = ((4 == 4 || 4 == 5) ? 48 : 40) + (7 & 3) + (1 << 4) + !0;'),
    }],
  };
  const emitted = generatedDeviceMethodsSource(folded);
  assert.match(emitted.source, /members\.m_total = \(\(68\) & 0xffff\);/, emitted.source);
  assert.doesNotMatch(emitted.source, /Number\(4\)/);
}

// A devcb line resolves like the interpreter's invoke: the board-bound call
// first, then the device's own emitter, then the generic invoke.
{
  const line: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['raise'],
    callbacks: [{ member: 'm_write_ba', signal: 'write_ba', kind: 'write_line' } as never],
    methods: [{
      name: 'raise',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler('m_write_ba(1);'),
    }],
  };
  const emitted = generatedDeviceMethodsSource(line);
  // The link is read once at the method's entry (linkLocals) and called through that local.
  assert.match(emitted.source, /const __L0 = __l\["m_write_ba"\];/);
  assert.match(emitted.source, /__L0 \? __L0\(Number\(1\)\) : typeof members\.m_write_ba === 'function' \? members\.m_write_ba\(1\) : runtime\.invoke\("m_write_ba", 1\)/);
  assert.deepEqual(emitted.links, ['m_write_ba']);
  // The board-bound line wins over the device's own emitter, as it does for
  // the interpreter's invoke: a soundlatch's data-pending line is wired by
  // the board, and the local emitter has no listeners.
  const built = new Function(`return ${emitted.source}`)() as Record<string, (runtime: unknown) => unknown>;
  const seen: string[] = [];
  const runtime = {
    members: { m_write_ba: () => { seen.push('member'); } },
    calls: { m_write_ba: (value: number) => { seen.push(`bound:${value}`); } },
    invoke: () => { seen.push('invoke'); },
  };
  built.raise!(runtime);
  built.raise!({ ...runtime, calls: {} });
  assert.deepEqual(seen, ['bound:1', 'member']);
}

// A chain the runtime does NOT bind still keeps its method interpreted, so the
// emitter never invents a service that would silently answer 0.
{
  const unknownService: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['odd'],
    methods: [{
      name: 'odd',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler('m_total = cassette().position();'),
    }],
  };
  assert.ok(
    !generatedDeviceMethodsSource(unknownService).methods.includes('odd'),
    'an unbound framework chain must leave the method interpreted',
  );
}

// ALLOC knows an array's length, while the declaration owns its element type.
// K051960 uses -1 in an int array as its inactive-sprite sentinel; emitting a
// Uint8Array changes that sentinel to 255 and draws every inactive sprite.
{
  const typedLocals: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['sentinel'],
    methods: [{
      name: 'sentinel',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler(`
        int sorted[2];
        sorted[0] = -1;
        sorted[1] = 300;
        return sorted[0] + sorted[1];
      `),
    }],
  };
  const emitted = generatedDeviceMethodsSource(typedLocals);
  assert.match(emitted.source, /new Int32Array\(new Uint8Array/);
  const built = new Function(`return ${emitted.source}`)() as
    Record<string, (runtime: unknown) => unknown>;
  const runtime = {
    members: {},
    add: (left: number, right: number) => left + right,
    readIndex: (memory: ArrayLike<number>, index: number) => memory[index] ?? 0,
    writeIndex: (memory: { [index: number]: number }, index: number, value: number) => {
      memory[index] = value;
      return value;
    },
  };
  assert.equal(built.sentinel!(runtime), 299,
    'direct local arrays must preserve their source-declared signed width');
}

// Empty local vectors need a real array in emitted hot handlers too. M72's
// draw_sprites pushes every sprite offset, then walks this list backwards.
{
  const vectorLocals: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['sprite_order'],
    methods: [{
      name: 'sprite_order',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler(normalizeMameExecutionSource(`
        std::vector<int> order;
        order.push_back(4);
        order.push_back(9);
        return order[1] + order.size();
      `)),
    }],
  };
  const emitted = generatedDeviceMethodsSource(vectorLocals);
  assert.match(emitted.source, /\(order\)\.push\(4\)/);
  const built = new Function(`return ${emitted.source}`)() as
    Record<string, (runtime: unknown) => unknown>;
  assert.equal(built.sprite_order!({
    members: {},
    add: (a: number, b: number) => a + b,
    dereference: dereferenceGeneratedValue,
    readIndex: (memory: ArrayLike<number>, index: number) => memory[index] ?? 0,
  }), 11);
}

// A vector's insert and erase take iterators: `track.begin() + at` added an
// array to a number, and the calls were optional-chained into nothing, so the
// floppy drive's wspan_write changed no track. A local sized at construction
// is that many elements of its own kind, not the number.
{
  const iterators: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['splice'],
    methods: [{
      name: 'splice',
      parameters: 'std::vector<uint32_t> &track, int at',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler(normalizeMameExecutionSource(`
        track.insert(track.begin() + at, 7);
        track.erase(track.begin());
        return track.size();
      `)),
    }],
  };
  const emitted = generatedDeviceMethodsSource(iterators);
  assert.match(emitted.source, /runtime\.vectorMethod\(track, "insert", (?:runtime\.addressOf\(|__addr_\w+\(runtime, )/);
  const built = new Function(`return ${emitted.source}`)() as
    Record<string, (runtime: unknown, ...args: unknown[]) => unknown>;
  const track = [1, 2, 3];
  assert.equal(built.splice!({
    members: {},
    addressOf: (value: unknown, index: number) => ({ generatedPointer: true, source: value, offset: index }),
    container: generatedContainerAccessor,
    vectorMethod: generatedVectorMethod,
    dereference: dereferenceGeneratedValue,
  }, track, 2), 3);
  assert.deepEqual(track, [2, 7, 3]);
  assert.match(normalizeMameExecutionSource('std::vector<wspan> wspans(1);'), /auto wspans = VECTOR_OF\("wspan", 1\);/);
}

// A std::string is a JS string. device_generic_cart_interface::rom_alloc
// names a cartridge's ROM region `fulltag.append(GENERIC_ROM_REGION_TAG)`:
// the declaration narrowed the text to 0 and the call answered nothing, so the
// region was "0" rather than "<slot>:cart:rom". Both paths now agree on it.
{
  const program = compileMameHandler(normalizeMameExecutionSource(`
    std::string fulltag(tag);
    fulltag.append(":cart:rom");
    device().logerror("Allocating ROM region with tag '%s'\\n", fulltag);
    return fulltag.size() + region(fulltag.c_str());
  `));
  assert.doesNotMatch(JSON.stringify(program.operations), /"device"/,
    'a log call goes with its receiver, not as device().TRACE_NOOP()');
  const strings = generatedDeviceMethodsSource({
    ...definition,
    hotMethods: ['name'],
    methods: [{ name: 'name', parameters: 'char const *tag', source: { file: 'fixture.cpp', line: 1 }, program }],
  });
  assert.match(strings.source, /runtime\.stringMethod\(fulltag, "append", ":cart:rom"\)/);
  const regions: unknown[] = [];
  const region = (name: unknown) => { regions.push(name); return 0; };
  const built = new Function(`return ${strings.source}`)();
  assert.equal(built.name({ members: {}, links: { region }, stringMethod: generatedStringCall, add: generatedAdd,
    dereference: dereferenceGeneratedValue }, ':exp:cartslot'), 22);
  assert.equal(executeGeneratedProgram(program, {
    members: { tag: ':exp:cartslot' }, referenceCalls: { region }, callParameters: { region: ['std::string_view name'] },
  }).value, 22);
  assert.deepEqual(regions, [':exp:cartslot:cart:rom', ':exp:cartslot:cart:rom']);
}

{
  const fixedArray = generatedDeviceMethodsSource({
    ...definition, members: [{ name: 'm_bytes', valueType: 'uint8_t', arrayLength: 4 }],
    hotMethods: ['access'], methods: [{
      name: 'access', parameters: '', source: { file: 'fixture.cpp', line: 1 },
      program: compileMameHandler('m_bytes[2] = 19; return m_bytes[2];'),
    }],
  });
  assert.doesNotMatch(fixedArray.source, /runtime\.(readIndex|writeIndex|writableMember)/);
  const built = new Function(`return ${fixedArray.source}`)();
  assert.equal(built.access({ members: { m_bytes: new Uint8Array(4) } }), 19);
}

{
  const nullTest = generatedDeviceMethodsSource({
    ...definition, hotMethods: ['present'], methods: [{
      name: 'present', parameters: 'uint8_t *memory', source: { file: 'fixture.cpp', line: 1 },
      program: compileMameHandler('return memory != nullptr;'),
    }],
  });
  assert.doesNotMatch(nullTest.source, /runtime\.same/);
  const built = new Function(`return ${nullTest.source}`)();
  assert.equal(built.present({ members: {} }, 0), 0);
  assert.equal(built.present({ members: {} }, new Uint8Array(0)), 1);
  assert.equal(built.present({ members: {} }, {
    generatedPointer: true, source: Uint8Array.of(0), offset: 0,
  }), 1, 'the value pointed to does not determine whether a pointer is null');
}

// An element of a std::array of pointers is a pointer: ymfm's channel tests
// `m_op[opnum] != nullptr` for each operator on every clock, and as a number
// the test stringified the operator object.
{
  const arrayNullTest = generatedDeviceMethodsSource({
    ...definition,
    members: [{ name: 'm_op', valueType: 'std::array<fm_operator<opm_registers> *, 4>', arrayLength: 4, values: [0, 0, 0, 0] }],
    hotMethods: ['count'], methods: [{
      name: 'count', parameters: '', source: { file: 'fixture.cpp', line: 1 },
      program: compileMameHandler('int n = 0; for (int i = 0; i < 4; i++) if (m_op[i] != nullptr) n++; return n;'),
    }],
  });
  assert.doesNotMatch(arrayNullTest.source, /Number\(h_m_op/);
  const built = new Function(`return ${arrayNullTest.source}`)();
  const operator = { toString: () => { throw new Error('an operator was converted to a number'); } };
  assert.equal(built.count({ members: { m_op: [operator, 0, operator, 0] } }), 2);
}

{
  const dispatch = compileMameHandler('auto sampler = &sample; return (*sampler)(7);');
  const pointers = generatedDeviceMethodsSource({
    ...definition, hotMethods: ['dispatch', 'sample'], methods: [
      { name: 'dispatch', parameters: '', source: { file: 'fixture.cpp', line: 1 }, program: dispatch },
      { name: 'sample', parameters: 'int value', source: { file: 'fixture.cpp', line: 2 },
        program: compileMameHandler('return value + 3;') },
    ],
  });
  const built = new Function(`return ${pointers.source}`)();
  assert.equal(built.dispatch({ members: {}, dereference: dereferenceGeneratedValue }), 10);
  assert.equal(executeGeneratedProgram(dispatch, {
    referenceCalls: { sample: value => Number(value) + 3 },
  }).value, 10, 'the interpreter and emitted code preserve a function pointer');
}

console.log('device-codegen.spec: IR selection, dependency closure, case scoping, host services and pointer calls passed');

{
  const tables = generatedDeviceMethodsSource({
    ...definition, hotMethods: ['fixed', 'dynamic', 'fractional'], methods: [
      { name: 'fixed', parameters: 'int index', source: { file: 'fixture.cpp', line: 1 },
        program: compileMameHandler('return TABLE(index, 11, 22, 33, 44);') },
      { name: 'dynamic', parameters: 'int index, int value', source: { file: 'fixture.cpp', line: 2 },
        program: compileMameHandler('return TABLE(index, value, 22, 33, 44);') },
      { name: 'fractional', parameters: 'double index', source: { file: 'fixture.cpp', line: 3 },
        program: compileMameHandler('return TABLE(index, 11, 22, 33, 44);') },
    ],
  });
  const built = Function(`return ${tables.source}`)();
  assert.equal(built.fixed({ members: {} }, -1), 44);
  assert.equal(built.fixed({ members: {} }, 4), 11);
  assert.equal(built.dynamic({ members: {} }, 0, 19), 19);
  assert.equal(built.dynamic({ members: {} }, 0, 27), 27);
  assert.equal(built.fractional({ members: {} }, 0.5), 0);
  assert.equal(built.fractional({ members: {} }, -1), 44);
  assert.match(tables.source, /const __mame_table_0/);
}

// Integer literal division folds as C++ truncates, so a static table of
// divided literals (ymfm's s_detune2_delta) hoists instead of being rebuilt
// with runtime divisions on every call.
{
  const divided = generatedDeviceMethodsSource({
    ...definition, hotMethods: ['delta'], methods: [
      { name: 'delta', parameters: 'int index', source: { file: 'fixture.cpp', line: 1 },
        program: compileMameHandler('static const int16_t s_delta[4] = { 0, (600*64+50)/100, (781*64+50)/100, 23 % 7 }; return s_delta[index];') },
    ],
  });
  assert.doesNotMatch(divided.source, /runtime\.divide|runtime\.modulo/);
  const built = Function(`return ${divided.source}`)();
  assert.deepEqual([0, 1, 2, 3].map(index => built.delta({ members: {} }, index)), [0, 384, 500, 2]);
}

// MAME's line handlers are entry points like bus handlers: a write-line takes
// `int state`, a read-line takes nothing and is named `*_r`. Compiling them
// exposed two gaps the interpreter never had. A finder call reaches the board's
// binding first -- the Namco 51xx's `m_cpu` is a hosted MB8843, so
// `m_cpu->set_input_line` is a binding, not a method on the object, and Dig Dug
// went silent. And `bytes()` is a size in bytes: R-Type's 16-bit sprite RAM
// answered its element count and the buffered copy lost half its sprites.
const lineEmitted = generatedDeviceMethodsSource({
  ...definition,
  members: [
    { name: 'm_cpu', valueType: 'required_device<mb88_cpu_device>' },
    { name: 'm_ram', valueType: 'required_shared_ptr<uint16_t>' },
  ],
  methods: [{
    name: 'chip_select',
    parameters: 'int state',
    source: { file: 'src/devices/test.cpp', line: 6 },
    program: compileMameHandler('m_cpu->set_input_line(0, state);'),
  }, {
    name: 'ram_bytes_r',
    parameters: '',
    source: { file: 'src/devices/test.cpp', line: 7 },
    program: compileMameHandler('return m_ram.bytes();'),
  }],
} as GeneratedDeviceDefinition);
assert.deepEqual(lineEmitted.methods.sort(), ['chip_select', 'ram_bytes_r'], 'both line shapes are entry points');
const lineMethods = Function(`return ${lineEmitted.source}`)() as Record<string, (runtime: unknown, ...args: number[]) => unknown>;
const lineCalls: number[][] = [];
lineMethods.chip_select!({
  members: { m_cpu: {} },
  links: { 'm_cpu.set_input_line': (line: number, state: number) => { lineCalls.push([line, state]); return 0; } },
}, 1);
assert.deepEqual(lineCalls, [[0, 1]], 'a finder call answers through the board binding');
assert.equal(lineMethods.ram_bytes_r!({
  members: { m_ram: new Uint16Array(8) },
  container: (value: ArrayBufferView, method: string) => method === 'bytes' ? value.byteLength : 0,
}), 16, 'bytes() counts bytes, not 16-bit elements');

// A branch under a constant condition is not part of the program: MAME's debug
// blocks (`if (LOG_DMA || DEBUG_MIDTUNIT_BLITTER)`, folded to `0 || 0`) may
// call what the emitter cannot spell. And a call to a method that stays
// interpreted only keeps its caller interpreted when the callee writes through
// a reference -- the fallback hands it values -- so the T-Unit's dma_w, which
// may call a debug PNG dump, compiles.
const branchEmitted = generatedDeviceMethodsSource({
  ...definition,
  members: [{ name: 'm_count', valueType: 'int', bits: 32, signed: true, initial: 0 }, { name: 'm_log', valueType: 'int', bits: 32, signed: true, initial: 0 }],
  methods: [{
    name: 'debug_guarded',
    parameters: 'offs_t offset, u8 data',
    source: { file: 'src/devices/test.cpp', line: 8 },
    program: compileMameHandler('if (0 || 0) { machine().input().code_pressed(KEYCODE_L); } m_count += data;'),
  }, {
    name: 'calls_value_helper',
    parameters: 'offs_t offset, u8 data',
    source: { file: 'src/devices/test.cpp', line: 9 },
    program: compileMameHandler('if (m_log) dump_png(data); m_count = data;'),
  }, {
    name: 'dump_png',
    parameters: 'int value',
    source: { file: 'src/devices/test.cpp', line: 10 },
    program: compileMameHandler('machine().input().code_pressed(value);'),
  }, {
    name: 'calls_reference_helper',
    parameters: 'offs_t offset, u8 data',
    source: { file: 'src/devices/test.cpp', line: 11 },
    program: compileMameHandler('int out = 0; fill(out); m_count = out;'),
  }, {
    name: 'fill',
    parameters: 'int &out',
    source: { file: 'src/devices/test.cpp', line: 12 },
    program: compileMameHandler('out = machine().input().code_pressed(1);'),
  }],
} as GeneratedDeviceDefinition);
assert.ok(branchEmitted.methods.includes('debug_guarded'), 'a dead debug branch does not keep its method interpreted');
assert.ok(branchEmitted.methods.includes('calls_value_helper'), 'an interpreted callee taking values is reached through the fallback');
assert.match(branchEmitted.source, /runtime\.invoke\("dump_png"/);
assert.ok(!branchEmitted.methods.includes('calls_reference_helper'), 'a callee writing through a reference keeps its caller interpreted');

// A memory finder is the pointer it holds: buffered_spriteram's
// `m_spriteram + srcoffset` (`required_shared_ptr<Type> m_spriteram`) was
// emitted as numeric `+`, which turned the Uint16Array into a string and
// copied no sprites into R-Type's buffer (#246).
{
  const finderDefinition: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['from_offset'],
    members: [
      ...definition.members,
      { name: 'm_spriteram', valueType: 'required_shared_ptr<uint16_t>' },
    ],
    methods: [{
      name: 'from_offset',
      parameters: 'uint32_t srcoffset',
      source: { file: 'src/devices/video/bufsprite.h', line: 49 },
      program: compileMameHandler('return m_spriteram + srcoffset;'),
    }],
  };
  const emitted = generatedDeviceMethodsSource(finderDefinition);
  assert.match(
    emitted.source,
    /(?:runtime\.addressOf\(|__addr_\w+\(runtime, )\w*m_spriteram\w*, srcoffset\)/,
    'a required_shared_ptr in arithmetic is a pointer, not a number',
  );
}

// A class object answers its own `resize`; only a container is resized by the
// runtime. sprite_device::draw_async's `m_dirty.resize(new_width, new_height)`
// on its sparse_dirty_bitmap was lowered as std::vector::resize, which handed
// the object back unchanged: the dirty map stayed 0x0, iterate_dirty_rects
// answered nothing, and Marble Madness's screen update merged no motion
// object, so no marble was drawn (#288).
{
  const objectDefinition: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['grow'],
    members: [
      ...definition.members,
      { name: 'm_dirty', valueType: 'sparse_dirty_bitmap', object: 'sparse_dirty_bitmap', objectType: 'sparse_dirty_bitmap' },
      { name: 'm_lookup', valueType: 'std::vector<uint8_t>' },
    ],
    methods: [{
      name: 'grow',
      parameters: 'int width, int height',
      source: { file: 'src/devices/video/sprite.h', line: 135 },
      program: compileMameHandler('m_dirty.resize(width, height); m_lookup.resize(width);'),
    }],
  } as GeneratedDeviceDefinition;
  const emitted = generatedDeviceMethodsSource(objectDefinition);
  assert.ok(emitted.methods.includes('grow'), `grow is emitted: ${JSON.stringify((emitted as { diagnostics?: unknown }).diagnostics)}`);
  const grow = (Function(`return ${emitted.source}`)() as Record<string, (runtime: unknown, ...args: number[]) => unknown>).grow!;
  const resized: number[][] = [];
  const dirty = { resize: (width: number, height: number) => { resized.push([width, height]); } };
  const members: Record<string, unknown> = { m_dirty: dirty, m_lookup: new Uint8Array(2) };
  grow({ members, resize: (container: Uint8Array, length: number) => new Uint8Array(length) }, 336, 240);
  assert.deepEqual(resized, [[336, 240]], 'an object member answers its own resize');
  assert.equal(members.m_dirty, dirty, 'the object member keeps its binding');
  assert.equal((members.m_lookup as Uint8Array).length, 336, 'a vector member is still resized by the runtime');
}

// A lambda's init-capture is evaluated where the lambda is written and is a
// local of its body (#294). Dropped, `base` read as a member nobody had: an
// MBC2 configured every ROM bank entry from nothing.
{
  const captures: GeneratedDeviceDefinition = {
    ...definition,
    hotMethods: ['sum'],
    methods: [{
      name: 'sum',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 1 },
      program: compileMameHandler(normalizeMameExecutionSource(`
        int total = 0;
        int seed = 5;
        auto add = [this, &total, base = seed * 2] (int value) { total += base + value; };
        add(1);
        add(2);
        return total;`)),
    }],
  };
  assert.deepEqual(captures.methods[0]!.program.diagnostics, []);
  const emitted = generatedDeviceMethodsSource(captures);
  assert.ok(emitted.methods.includes('sum'), 'the method must be emitted');
  assert.doesNotMatch(emitted.source, /members\.base/, 'the capture is no member');
  const built = new Function(`return ${emitted.source}`)() as Record<string, (runtime: unknown) => unknown>;
  assert.equal(built.sum!({ members: {} }), 23, 'base is seed * 2, taken once');
}

// An element's `&=` intersects when the element is a rectangle: taitosj's
// `sprite_areas[which] &= clip` (a `rectangle *` parameter) emitted as a bare
// `&` stored 0, and no sprite/layer collision was ever seen. A member array of
// unknown element type and an integer right side stays a plain AND.
{
  const indexedAnd = generatedDeviceMethodsSource({
    ...definition,
    // Declared without `bits`, as a board's driver array is to the emitter.
    members: [...definition.members, { name: 'm_regs', valueType: 'uint8_t', arrayLength: 4, initial: 0 }],
    hotMethods: ['clip_areas', 'clear_bit'],
    methods: [
      {
        name: 'clip_areas',
        parameters: 'rectangle *areas, rectangle clip',
        source: { file: 'src/devices/test.cpp', line: 8 },
        program: compileMameHandler('areas[1] &= clip;'),
      },
      {
        name: 'clear_bit',
        parameters: '',
        source: { file: 'src/devices/test.cpp', line: 9 },
        program: compileMameHandler('m_regs[2] &= ~0x40;'),
      },
    ],
  });
  assert.match(indexedAnd.source, /runtime\.andAssign\(runtime\.readIndex\(areas, 1\)/);
  assert.doesNotMatch(indexedAnd.source.slice(indexedAnd.source.indexOf('clear_bit')), /andAssign/);
  const methods = Function(`return ${indexedAnd.source}`)() as Record<string, (runtime: unknown, ...args: unknown[]) => unknown>;
  const calls: unknown[] = [];
  const area = { intersect(other: unknown) { calls.push(other); } };
  const areas = [null, area];
  const clip = { min_x: 0 };
  methods.clip_areas!({
    members: {},
    andAssign: (current: { intersect: (o: unknown) => void }, value: unknown) => { current.intersect(value); return current; },
    readIndex: (array: unknown[], index: number) => array[index],
    writeIndex: (array: unknown[], index: number, value: unknown) => { array[index] = value; },
  }, areas, clip);
  assert.deepEqual(calls, [clip]);
  assert.equal(areas[1], area);
  const regs = [0, 0, 0xff];
  methods.clear_bit!({
    members: { m_regs: regs },
    readIndex: (array: number[], index: number) => array[index],
    writeIndex: (array: number[], index: number, value: number) => { array[index] = value; },
    writableMember: () => regs,
  });
  assert.equal(regs[2], 0xbf);
}

// A screen update that colours its own pixels runs these for every one of
// them (Tutankham's, 172,032 times a frame), so each has a direct form: a
// declared integer over a whole literal divides in place, a store through a
// pointer local whose memory is known goes into that memory, and a share
// finder dereferenced is its first element.
{
  const pixelEmitted = generatedDeviceMethodsSource({
    ...definition,
    members: [{ name: 'm_scroll', valueType: 'optional_shared_ptr<uint8_t>' }],
    hotMethods: ['half', 'store', 'scroll'],
    methods: [{
      name: 'half',
      parameters: 'u8 data',
      source: { file: 'src/devices/test.cpp', line: 20 },
      program: compileMameHandler('uint8_t const effx = data; return effx / 2;'),
    }, {
      name: 'store',
      parameters: 'u32 *dst, int x, u32 color',
      source: { file: 'src/devices/test.cpp', line: 21 },
      program: compileMameHandler('u32 *const dbase = dst + x * 3; if (dbase[0] == 0) dbase[0] = color; dbase[1] = color;'),
    }, {
      name: 'scroll',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 22 },
      program: compileMameHandler('return *m_scroll;'),
    }],
  } as GeneratedDeviceDefinition);
  assert.match(pixelEmitted.source, /Math\.trunc\(\(effx\) \/ \(2\)\)/, 'a declared integer over a literal divides in place');
  assert.doesNotMatch(pixelEmitted.source, /runtime\.divide\(effx/);
  const pixelMethods = Function(`return ${pixelEmitted.source}`)() as Record<string, (runtime: unknown, ...args: unknown[]) => unknown>;
  assert.equal(pixelMethods.half!({ members: {} }, 7), 3);
  const row = new Uint32Array(8);
  const hostWrites: unknown[][] = [];
  const pixelRuntime = {
    members: {},
    readIndex: () => { throw new Error('a known pointer reads its memory itself'); },
    writeIndex: (...args: unknown[]) => { hostWrites.push(args); },
  };
  pixelMethods.store!(pixelRuntime, row, 1, 0xff112233);
  assert.deepEqual([...row], [0, 0, 0, 0xff112233, 0xff112233, 0, 0, 0], 'a number stored through a known pointer lands in its memory');
  assert.equal(hostWrites.length, 0, 'without going through the host');
  assert.equal(pixelMethods.scroll!({ members: { m_scroll: Uint8Array.of(42) }, dereference: () => { throw new Error('a share is read directly'); } }), 42);
}


// Entry points the shape rules alone miss, and what used to decline them
// (#310): a data-only write handler, the older space-first handler, a
// framework chain bound by its whole name, and an unqualified diexec.h
// constant. Each ran interpreted hundreds or thousands of times a frame.
{
  const entries = generatedDeviceMethodsSource({
    ...definition,
    methods: [
      {
        name: 'reset_w',
        parameters: 'u8 data = 0',
        source: { file: 'src/devices/test.cpp', line: 20 },
        program: compileMameHandler('m_total = data;'),
      },
      {
        name: 'status_r',
        parameters: 'address_space &space, offs_t offset',
        source: { file: 'src/devices/test.cpp', line: 21 },
        program: compileMameHandler('machine().scheduler().perfect_quantum(attotime::from_usec(10)); return m_total + offset;'),
      },
      {
        name: 'check_interrupts',
        parameters: 'int state',
        source: { file: 'src/devices/test.cpp', line: 22 },
        program: compileMameHandler('if (machine().scheduler().currently_executing()) m_total = 1; else m_total = 2;'),
      },
      {
        name: 'execute_set_input',
        parameters: 'int inputnum, int state',
        source: { file: 'src/devices/test.cpp', line: 23 },
        program: compileMameHandler('m_budget = SUSPEND_REASON_CLOCK;'),
      },
    ],
  });
  assert.deepEqual([...entries.methods].sort(), ['check_interrupts', 'execute_set_input', 'reset_w', 'status_r']);
  const entryMethods = Function(`return ${entries.source}`)() as Record<string, (runtime: unknown, ...args: unknown[]) => unknown>;
  const quanta: unknown[] = [];
  const entryRuntime = {
    members: { m_total: 0, m_budget: 0 },
    calls: {
      'machine().scheduler().currently_executing': () => 0,
      'machine().scheduler().perfect_quantum': (duration: unknown) => { quanta.push(duration); return 0; },
      'attotime::from_usec': (us: number) => us,
    },
  };
  entryMethods.check_interrupts!(entryRuntime, 1);
  assert.equal(entryRuntime.members.m_total, 2, 'the chain is called by its whole name');
  assert.equal(entryMethods.status_r!(entryRuntime, {}, 3), 5);
  assert.deepEqual(quanta, [10]);
  entryMethods.execute_set_input!(entryRuntime, 0, 1);
  assert.equal(entryRuntime.members.m_budget, 0x40);
}

// A declared signed operand of 32 bits or fewer shifts with `>>` in place
// (it is held narrowed, so in int32 range), as `>>=` already did; only an
// undeclared one asks the runtime.
{
  const shifted = generatedDeviceMethodsSource({
    ...definition,
    methods: [{
      name: 'shift_r',
      parameters: 'offs_t offset',
      source: { file: 'src/devices/test.cpp', line: 30 },
      program: compileMameHandler('int32_t v = -16; s16 w = offset; return (v >> 2) + (w >> 1) + ((offset * 2) >> 1);'),
    }],
  });
  assert.match(shifted.source, /\(\(v\) >> \(2\)\)/, 'a declared int32_t shifts in place');
  assert.match(shifted.source, /\(\(w\) >> \(1\)\)/, 'a declared s16 shifts in place');
  assert.match(shifted.source, /__shr_shift_r\(runtime, \(\(offset\) \* \(2\)\)/, 'an undeclared operand shifts through the method\'s helper');
  const shiftMethods = Function(`return ${shifted.source}`)() as Record<string, (runtime: unknown, ...args: unknown[]) => unknown>;
  // Two numbers shift in the helper, as BINARY_OPERATORS['>>'] does; anything
  // else still asks the runtime.
  const asked: unknown[] = [];
  const shiftRuntime = { members: {}, shiftRight: (a: unknown, b: number) => { asked.push(a); return Number(a) >>> b; } };
  assert.equal(shiftMethods.shift_r!(shiftRuntime, 6), -4 + 3 + 6);
  assert.deepEqual(asked, [], 'two numbers never reach the runtime');
}

// A method that writes through its references is kept out of the map an
// interpreted caller reaches, and published apart with how it takes them:
// a holder's call (ymfm's `m_regs.write(index, data, channel, opmask)`, every
// register write) hands lvalues, and generated-device.ts runs the emitted
// method when every reference arrives as one.
{
  const referenced = generatedDeviceMethodsSource({
    ...definition,
    hotMethods: ['regwrite', 'bump'],
    methods: [
      {
        name: 'regwrite',
        parameters: 'uint16_t index, uint8_t data, uint32_t &channel, uint32_t &opmask',
        source: { file: 'src/devices/test.cpp', line: 40 },
        program: compileMameHandler('m_total = data; if (index == 8) { channel = data & 7; opmask = data >> 3; return true; } return false;'),
      },
      {
        name: 'bump',
        parameters: 'uint32_t &value',
        source: { file: 'src/devices/test.cpp', line: 41 },
        program: compileMameHandler('value = value + 1;'),
      },
    ],
  });
  type Abi = { call: (runtime: unknown, ...args: unknown[]) => unknown; lvalues: number[]; returned: number; arity: number };
  const table = Function(`return ${referenced.source}`)() as Record<string | symbol, unknown>;
  assert.equal(table.regwrite, undefined, 'not in the map');
  const abi = (table[Symbol.for('mamekit.referenceMethods')] ?? {}) as Record<string, Abi>;
  assert.deepEqual([abi.regwrite?.lvalues, abi.regwrite?.returned, abi.regwrite?.arity], [[2, 3], -1, 4], 'regwrite takes channel and opmask as lvalues');
  assert.deepEqual([abi.bump?.lvalues, abi.bump?.returned, abi.bump?.arity], [[], 0, 1], 'bump takes value by value and answers it');
  let channel = 0;
  let opmask = 0;
  const lvalue = (get: () => number, set: (value: number) => void) => ({ generatedLValue: true, get, set });
  const keyed = abi.regwrite!.call({ members: { m_total: 0, m_budget: 0 } }, 8, 0x2b,
    lvalue(() => channel, value => { channel = value; }), lvalue(() => opmask, value => { opmask = value; }));
  assert.deepEqual([keyed, channel, opmask], [1, 3, 5], 'its writes land in the caller\'s storage');
  assert.equal(abi.bump!.call({ members: {} }, 41), 42);
}

// A driver latch's coin meters are declared without effect and its coin
// lockout is a bound host service, so neither keeps the handler interpreted;
// a meter whose argument has an effect of its own is still made. A read
// handler without an address, `read()`, is an entry point.
{
  const coins = generatedDeviceMethodsSource({
    ...definition,
    methods: [
      {
        name: 'control_w',
        parameters: 'uint8_t data',
        source: { file: 'src/mame/test.cpp', line: 50 },
        program: compileMameHandler('machine().bookkeeping().coin_counter_w(1, data & 0x01); machine().bookkeeping().coin_counter_w(0, BIT(data, 1)); machine().bookkeeping().coin_lockout_global_w(~data & 0x10); m_total = data;'),
      },
      {
        name: 'read',
        parameters: '',
        source: { file: 'src/devices/test.cpp', line: 51 },
        program: compileMameHandler('return m_total;'),
      },
    ],
  });
  assert.deepEqual([...coins.methods].sort(), ['control_w', 'read']);
  assert.doesNotMatch(coins.source, /coin_counter_w"\)/, 'the meter is left out, a BIT() argument included');
  const coinMethods = Function(`return ${coins.source}`)() as Record<string, (runtime: unknown, ...args: unknown[]) => unknown>;
  const lockouts: unknown[] = [];
  const coinRuntime = { members: { m_total: 0 }, calls: { 'machine().bookkeeping().coin_lockout_global_w': (on: unknown) => { lockouts.push(on); return 0; } } };
  coinMethods.control_w!(coinRuntime, 0x05);
  assert.deepEqual([coinRuntime.members.m_total, lockouts], [5, [0x10]], 'the lockout is the board\'s binding');
  assert.equal(coinMethods.read!(coinRuntime), 5);
}

// A read taking the space alone is a bus entry point: the watchdog's
// `reset_r(address_space &space)`, read hundreds of thousands of times a run
// (#326). A method of the same shape not named as a read is not.
{
  const watchdog = generatedDeviceMethodsSource({
    ...definition,
    methods: [
      {
        name: 'reset_r',
        parameters: 'address_space &space',
        source: { file: 'src/devices/test.cpp', line: 30 },
        program: compileMameHandler('m_total = m_total + 1; return 0xff;'),
      },
      {
        name: 'helper',
        parameters: 'address_space &space',
        source: { file: 'src/devices/test.cpp', line: 31 },
        program: compileMameHandler('m_total = 0; m_total = m_total + 2;'),
      },
    ],
  });
  assert.deepEqual([...watchdog.methods], ['reset_r']);
}

// A delegate nothing assigned is null: emitted code answers isnull() 1, as the
// interpreter does, with no host link for it (System 16B's
// `if (!m_i8751_vblank_hook.isnull()) m_i8751_vblank_hook();`).
{
  const nullDelegate = generatedDeviceMethodsSource({
    ...definition,
    hotMethods: ['vblank'],
    members: [...definition.members, { name: 'm_hook', valueType: 'device_delegate<void ()>', bits: 32, initial: 0 }],
    methods: [{
      name: 'vblank',
      parameters: '',
      source: { file: 'src/devices/test.cpp', line: 40 },
      program: compileMameHandler(`
        if (!m_hook.isnull()) m_total = m_total + 1;
        m_budget = m_hook.isnull();
      `),
    }],
  });
  assert.deepEqual([...nullDelegate.methods], ['vblank']);
  const methods = Function(`return ${nullDelegate.source}`)() as Record<string, (runtime: unknown) => unknown>;
  for (const unset of [0, undefined, null]) {
    const runtime = {
      members: { m_total: 0, m_budget: 0, m_hook: unset } as Record<string, unknown>,
      calls: {},
      member: () => 0,
      invoke: (name: string) => { throw new Error(`unexpected call ${name}`); },
    };
    methods.vblank!(runtime);
    assert.equal(runtime.members.m_budget, 1, `an unset delegate (${String(unset)}) is null`);
    assert.equal(runtime.members.m_total, 0, 'a null delegate is not called');
  }
}
// A memory region's base() is a byte pointer: `m_region->base() + offset` is
// address arithmetic, never a string concatenation of the region's bytes.
{
  const based = generatedDeviceMethodsSource({
    ...definition,
    hotMethods: ['install'],
    members: [...definition.members, { name: 'm_region', valueType: 'required_memory_region', bits: 32, initial: 0 }],
    methods: [{
      name: 'install',
      parameters: 'int offset',
      source: { file: 'src/devices/test.cpp', line: 50 },
      program: compileMameHandler('take(m_region->base() + offset);'),
    }],
  });
  assert.ok(based.methods.includes('install'));
  const methods = Function(`return ${based.source}`)() as Record<string, (runtime: unknown, offset: number) => unknown>;
  const bytes = new Uint8Array([1, 2, 3, 4]);
  let taken: unknown;
  methods.install!({
    members: { m_region: { base: () => bytes } },
    calls: { take: (pointer: unknown) => { taken = pointer; } },
    member: () => 0,
  }, 2);
  assert.deepEqual(taken, { generatedPointer: true, source: bytes, offset: 2 },
    'base() + offset is a pointer into the region');
}
console.log('device-codegen.spec: an unset delegate answers isnull() in emitted code');

// A method whose body is one `return` over its integer parameters, the
// class's members and other such methods is emitted in place at its callers:
// ymfm's register accessors over `byte()` over `bitfield()`. Each argument is
// evaluated once and in order, narrowed as the callee's entry narrows it.
{
  const inlined = generatedDeviceMethodsSource({
    ...definition,
    members: [{ name: 'm_regdata', valueType: 'uint8_t', bits: 8, arrayLength: 4, values: [0, 0, 0, 0] }],
    hotMethods: ['bitfield', 'byte', 'narrow', 'read'], methods: [
      { name: 'bitfield', parameters: 'uint32_t value, int start, int length = 1', source: { file: 'fixture.cpp', line: 1 },
        program: compileMameHandler('return (value >> start) & ((1 << length) - 1);') },
      { name: 'byte', parameters: 'uint32_t offset, uint32_t start, uint32_t count', source: { file: 'fixture.cpp', line: 2 },
        program: compileMameHandler('return bitfield(m_regdata[offset], start, count);') },
      { name: 'narrow', parameters: 'uint8_t value', source: { file: 'fixture.cpp', line: 3 },
        program: compileMameHandler('return value + 1;') },
      { name: 'read', parameters: 'uint32_t which', source: { file: 'fixture.cpp', line: 4 },
        program: compileMameHandler('return byte(which++, 4, 4) + bitfield(which, 1) * 16 + narrow(0x1ff) * 256;') },
    ],
  });
  const read = /function method_read\([\s\S]*?\n  }/.exec(inlined.source)![0];
  assert.doesNotMatch(read, /method_(?:byte|bitfield|narrow)\(/, 'every call in read() is emitted in place');
  const built = new Function(`return ${inlined.source}`)();
  // byte(1, 4, 4) of 0xa5 is 0xa; bitfield(2, 1) is (2 >> 1) & 1 = 1; narrow(0x1ff) is 0xff + 1.
  assert.equal(built.read({ members: { m_regdata: Uint8Array.of(0, 0xa5, 0, 0) } }, 1), 0xa + 16 + 0x100 * 256);
}

// A call on an object of a plain C++ class goes straight to the method the
// object publishes (generated-device.ts DIRECT_METHODS), with its context,
// and through the object's own method when it publishes none.
{
  const direct = generatedDeviceMethodsSource({
    ...definition,
    members: [{ name: 'm_op', valueType: 'fm_operator *', objectType: 'fm_operator' }],
    hotMethods: ['tick'], methods: [{
      name: 'tick', parameters: 'int value', source: { file: 'fixture.cpp', line: 1 },
      program: compileMameHandler('return m_op->clock(value);'),
    }],
  });
  assert.match(direct.source, /\.\$d\?\.clock/);
  const built = new Function(`return ${direct.source}`)();
  const published = { $d: { clock: (context: { base: number }, value: number) => context.base + value }, $c: { base: 10 }, clock: () => -1 };
  assert.equal(built.tick({ members: { m_op: published } }, 3), 13);
  assert.equal(built.tick({ members: { m_op: { clock: (value: number) => value * 2 } } }, 3), 6);
}

// Constant folding in pure inlined calls, function-pointer dispatch hoisting,
// field-pointer scalar replacement, direct memory_access calls, trampoline
// switch folding, and __builtin_clz -> Math.clz32.
{
  const optimized = generatedDeviceMethodsSource({
    ...definition,
    structs: {
      m_regs: [{ name: '', union: true, fields: [{ name: 'reg', bits: 32, signed: true }] }],
    },
    members: [
      { name: 'm_regs', valueType: 'm_regs', arrayLength: 4, fields: [{ name: '', union: true, fields: [{ name: 'reg', bits: 32, signed: true }] }] },
      { name: 'm_cache', valueType: 'memory_access<32, 1, 3, ENDIANNESS_LITTLE>::cache' },
    ],
    hotMethods: ['op0', 'op1', 'dispatch', 'fp_inc', 'fetch', 'trampoline', 'clz', 'walk_chain'],
    methods: [
      { name: 'op0', parameters: 'int x', source: { file: 'fixture.cpp', line: 1 }, program: compileMameHandler('return x + 10;') },
      { name: 'op1', parameters: 'int x', source: { file: 'fixture.cpp', line: 2 }, program: compileMameHandler('return x + 20;') },
      { name: 'dispatch', parameters: 'int op', source: { file: 'fixture.cpp', line: 3 },
        program: compileMameHandler('return CALL_METHOD(TABLE(op & 1, "op0", "op1"), op);') },
      { name: 'fp_inc', parameters: 'int i', source: { file: 'fixture.cpp', line: 4 },
        program: compileMameHandler('int32_t *rd = &m_regs[i].reg; *rd = *rd - 32; return *rd;') },
      { name: 'fetch', parameters: 'uint32_t pc', source: { file: 'fixture.cpp', line: 5 },
        program: compileMameHandler('return m_cache.read_word(pc);') },
      { name: 'trampoline', parameters: 'int state', source: { file: 'fixture.cpp', line: 6 },
        program: compileMameHandler('while (1) { switch (state) { case 0: state = 10; continue; case 1: state = 11; continue; case 10: return 100; case 11: return 200; default: return -1; } }') },
      { name: 'clz', parameters: 'uint32_t v', source: { file: 'fixture.cpp', line: 7 },
        program: compileMameHandler('return __builtin_clz(v);') },
      { name: 'walk_chain', parameters: '', source: { file: 'fixture.cpp', line: 8 },
        program: compileMameHandler('int n = 0; for (uint8_t *p = m_regs; p; p = p->next) n++; return n;') },
    ],
  });
  assert.match(optimized.source, /__mame_dispatch_/, 'CALL_METHOD(TABLE(...)) hoists a dispatch array');
  const fpSrc = /function method_fp_inc\([\s\S]*?\n  }/.exec(optimized.source)![0];
  assert.doesNotMatch(fpSrc, /fieldAddress|runtime\.subtract/, 'non-escaping &m_regs[i].reg uses field-pointer alias and direct integer subtraction');
  const fetchSrc = /function method_fetch\([\s\S]*?\n  }/.exec(optimized.source)![0];
  assert.doesNotMatch(fetchSrc, /__deref_/, 'memory_access::cache skips dereference wrapper');
  const trampSrc = /function method_trampoline\([\s\S]*?\n  }/.exec(optimized.source)![0];
  assert.match(trampSrc, /case 0:\s*\n\s*case 10:/, 'while(1) switch trampoline cases fold onto target cases');
  const clzSrc = /function method_clz\([\s\S]*?\n  }/.exec(optimized.source)![0];
  assert.match(clzSrc, /Math\.clz32/, '__builtin_clz emits Math.clz32');
  const walkSrc = /function method_walk_chain\([\s\S]*?\n  }/.exec(optimized.source)![0];
  assert.doesNotMatch(walkSrc, /p\$s/, 'for-header pointer locals never emit multi-statement unpacking');
  const built = new Function(`return ${optimized.source}`)();
  assert.equal(built.dispatch({ members: {} }, 0), 10);
  assert.equal(built.dispatch({ members: {} }, 1), 21);
  const regs = [{ reg: 100 }, { reg: 64 }, { reg: 0 }, { reg: 0 }];
  assert.equal(built.fp_inc({ members: { m_regs: regs } }, 1), 32);
  assert.equal(regs[1]!.reg, 32);
  assert.equal(built.fetch({ members: { m_cache: { read_word: (pc: number) => pc + 7 } } }, 0x10), 0x17);
  assert.equal(built.trampoline({ members: {} }, 0), 100);
  assert.equal(built.trampoline({ members: {} }, 1), 200);
  assert.equal(built.trampoline({ members: {} }, 99), -1);
  assert.equal(built.clz({ members: {} }, 0x00100000), 11);

  // Regression tests for P2 review findings:
  // 1) Inlining an unsigned parameter called with -1 must keep logical `>>>`.
  // 2) Switch trampoline folding must not drop observable member state writes.
  const guarded = generatedDeviceMethodsSource({
    ...definition,
    members: [{ name: 'm_state', valueType: 'int', bits: 32, initial: 0 }],
    hotMethods: ['ushr1', 'call_ushr1', 'member_switch'],
    methods: [
      { name: 'ushr1', parameters: 'uint32_t value', source: { file: 'fixture.cpp', line: 10 },
        program: compileMameHandler('return value >> 1;') },
      { name: 'call_ushr1', parameters: '', source: { file: 'fixture.cpp', line: 11 },
        program: compileMameHandler('return ushr1(-1);') },
      { name: 'member_switch', parameters: '', source: { file: 'fixture.cpp', line: 12 },
        program: compileMameHandler('while (1) { switch (m_state) { case 0: m_state = 10; continue; case 10: return 100; default: return -1; } }') },
    ],
  });
  const builtGuarded = new Function(`return ${guarded.source}`)();
  assert.equal(builtGuarded.call_ushr1({ members: {} }), 2147483647, 'inlining preserves unsigned parameter shift on -1');
  const stateMembers = { m_state: 0 };
  assert.equal(builtGuarded.member_switch({ members: stateMembers }), 100);
  assert.equal(stateMembers.m_state, 10, 'switch folding never drops observable member state assignments');

  // 3) Adding a typed scalar return to an untyped pointer-returning getter
  // (`spriteram() + spriteram_elements()`) must stay pointer arithmetic, never JS `+`.
  const ptrAdd = generatedDeviceMethodsSource({
    ...definition,
    members: [
      { name: 'm_spriteram', valueType: 'required_shared_ptr<uint16_t>' },
      { name: 'm_count', valueType: 'uint32_t', bits: 32, initial: 4 },
    ],
    hotMethods: ['spriteram', 'spriteram_elements', 'end_ptr'],
    methods: [
      { name: 'spriteram', parameters: '', source: { file: 'fixture.cpp', line: 20 },
        program: compileMameHandler('return m_spriteram;') },
      { name: 'spriteram_elements', parameters: '', returnWidth: 32, source: { file: 'fixture.cpp', line: 21 },
        program: compileMameHandler('return m_count;') },
      { name: 'end_ptr', parameters: '', source: { file: 'fixture.cpp', line: 22 },
        program: compileMameHandler('return spriteram() + spriteram_elements();') },
    ],
  });
  const builtPtrAdd = new Function(`return ${ptrAdd.source}`)();
  const ram = new Uint16Array(8);
  const end = builtPtrAdd.end_ptr({
    members: { m_spriteram: ram, m_count: 4 },
    addressOf: (source: unknown, offset: number) => ({ generatedPointer: true, source, offset }),
  });
  assert.deepEqual(end, { generatedPointer: true, source: ram, offset: 4 }, 'pointer getter + typed u32 call stays pointer arithmetic');

  // 4) Chained pointer arithmetic starting from an untyped pointer call
  // (`m_palette->pens() + m_bank + (m_shadow ? 8192 : 0)`) must keep both
  // additions as pointer arithmetic instead of concatenating the pointer object.
  const chainedPtr = generatedDeviceMethodsSource({
    ...definition,
    members: [
      { name: 'm_palette', valueType: 'required_device<palette_device>' },
      { name: 'm_bank', valueType: 'uint32_t', bits: 32, initial: 4096 },
      { name: 'm_shadow', valueType: 'bool', bits: 1, initial: 0 },
    ],
    hotMethods: ['pen_base'],
    methods: [
      { name: 'pen_base', parameters: '', source: { file: 'fixture.cpp', line: 30 },
        program: compileMameHandler('return m_palette->pens() + m_bank + (m_shadow ? 8192 : 0);') },
    ],
  });
  const builtChained = new Function(`return ${chainedPtr.source}`)();
  const pens = new Uint32Array(16384);
  const basePtr = builtChained.pen_base({
    members: { m_palette: { pens: () => pens }, m_bank: 4096, m_shadow: 1 },
    links: { 'm_palette.pens': () => pens },
    add: generatedAdd,
  });
  assert.deepEqual(basePtr, { generatedPointer: true, source: pens, offset: 12288 }, 'chained untyped pointer + offset + ternary stays pointer arithmetic');

  // 5) A scalar member initialized only in __construct and mutated through a
  // mutable C++ reference parameter (`step_lfsr(m_lfsr)`) must not be hoisted
  // as a stale constant inside the reference lvalue getter.
  const refMember = generatedDeviceMethodsSource({
    ...definition,
    members: [
      { name: 'm_lfsr', valueType: 'uint32_t', bits: 32, initial: 1 },
    ],
    hotMethods: ['__construct', 'step_lfsr', 'clock_lfsr'],
    methods: [
      { name: '__construct', parameters: '', source: { file: 'fixture.cpp', line: 40 },
        program: compileMameHandler('m_lfsr = 1;') },
      { name: 'step_lfsr', parameters: 'uint32_t &lfsr', source: { file: 'fixture.cpp', line: 41 },
        program: compileMameHandler('lfsr = lfsr << 1; lfsr = lfsr | 1; return lfsr;') },
      { name: 'clock_lfsr', parameters: '', source: { file: 'fixture.cpp', line: 42 },
        program: compileMameHandler('return step_lfsr(m_lfsr);') },
    ],
  });
  assert.doesNotMatch(refMember.source, /h_m_lfsr/, 'reference-mutated member must not be hoisted');
  const builtRef = new Function(`return ${refMember.source}`)();
  const lfsrState = { m_lfsr: 1 };
  assert.equal(builtRef.clock_lfsr({ members: lfsrState }), 3);
  assert.equal(lfsrState.m_lfsr, 3);
  assert.equal(builtRef.clock_lfsr({ members: lfsrState }), 7);
  assert.equal(lfsrState.m_lfsr, 7);
}
