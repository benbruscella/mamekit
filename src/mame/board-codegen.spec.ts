// Emitted board-handler JavaScript must mean exactly what the interpreter
// means. The interpreter is the semantic reference; codegen is an optimisation
// that has to prove it agrees, so every case here runs one lowered program both
// ways and compares the observable result and the state left behind.

import assert from 'node:assert/strict';
import { executeGeneratedMachineProgram, type GeneratedHandlerBindings } from '../ir/execute.ts';
import { compileMameHandler } from '../mame/handler-ir.ts';
import type { BoardIr, GeneratedHandler } from '../ir/board.ts';
import { generatedBoardHandlersSource } from './board-codegen.ts';

function board(handlers: GeneratedHandler[], shares: string[] = []): BoardIr {
  return {
    schemaVersion: 4,
    game: 'test',
    family: 'test',
    driverFile: 'src/mame/test/test.cpp',
    callbacks: [],
    connections: [],
    execution: {
      cpus: [{
        tag: 'maincpu',
        type: 'Z80',
        clock: 4_000_000,
        ranges: shares.map((share, index) => ({
          start: index * 0x100,
          end: index * 0x100 + 0xff,
          kind: 'ram' as const,
          share,
        })),
      }],
      screen: { width: 8, height: 8, vtotal: 8, refresh: 60 },
      frameEvents: [],
    },
    handlers,
  } as unknown as BoardIr;
}

function handler(
  method: string,
  parameters: string,
  body: string,
  ownerClass = 'test_state',
): GeneratedHandler {
  const program = compileMameHandler(body);
  assert.deepEqual(program.diagnostics, [], `${method}: ${program.diagnostics.join('; ')}`);
  return {
    id: `handler:${method}`,
    ownerClass,
    method,
    parameters,
    program,
    source: { file: 'src/mame/test/test.cpp', line: 1 },
  };
}

/** Run one handler through the interpreter and through emitted code. */
function bothWays(
  machine: BoardIr,
  target: GeneratedHandler,
  makeBindings: () => GeneratedHandlerBindings,
  args: Record<string, unknown> = {},
): { interpreted: unknown; compiled: unknown; states: [unknown, unknown] } {
  const emitted = generatedBoardHandlersSource(machine);
  assert.ok(
    emitted.handlers.includes(`${target.ownerClass}.${target.method}`),
    `${target.method} was not selected for codegen (got ${emitted.handlers.join(', ') || 'none'})`,
  );

  const interpretedBindings = makeBindings();
  const interpreted = executeGeneratedMachineProgram(
    { ...machine, compiledHandlers: undefined },
    target,
    interpretedBindings,
    args,
  ).value;

  const compiledHandlers = (0, eval)(`(${emitted.source})`) as BoardIr['compiledHandlers'];
  const compiledBindings = makeBindings();
  const compiled = executeGeneratedMachineProgram(
    { ...machine, compiledHandlers, compiledHandlerLinks: emitted.links },
    target,
    compiledBindings,
    args,
  ).value;

  return {
    interpreted,
    compiled,
    states: [interpretedBindings.members, compiledBindings.members],
  };
}

// A nested loop over shared memory: the shape that makes a renderer expensive,
// and the reason this emitter exists at all.
{
  const fill = handler(
    'fill_rows',
    'int rows',
    `for (int y = 0; y < rows; y++)
       for (int x = 0; x < 8; x++)
         m_videoram[y * 8 + x] = (y * 8 + x) & 0xff;`,
  );
  const machine = board([fill], ['videoram']);
  const makeBindings = (): GeneratedHandlerBindings => ({
    members: { m_videoram: new Uint8Array(64) },
    calls: {},
  });
  const { states } = bothWays(machine, fill, makeBindings, { rows: 8 });
  const [interpreted, compiled] = states as [
    { m_videoram: Uint8Array },
    { m_videoram: Uint8Array },
  ];
  assert.deepEqual([...compiled.m_videoram], [...interpreted.m_videoram]);
  assert.equal(compiled.m_videoram[63], 63);
}

// MAME's own macros must expand to the same values the interpreter computes,
// including BIT's field form and the fixed-width narrowings.
{
  const bits = handler(
    'pack_bits',
    'int seed',
    `for (int i = 0; i < 16; i++)
     {
       uint8_t v = (uint8_t)(seed + i);
       for (int j = 0; j < 4; j++)
         m_out[i * 4 + j] = BIT(v, j * 2, 2);
     }`,
  );
  const machine = board([bits], ['out']);
  const makeBindings = (): GeneratedHandlerBindings => ({
    members: { m_out: new Uint8Array(64) },
    calls: {},
  });
  const { states } = bothWays(machine, bits, makeBindings, { seed: 0x5a });
  const [interpreted, compiled] = states as [
    { m_out: Uint8Array },
    { m_out: Uint8Array },
  ];
  assert.deepEqual([...compiled.m_out], [...interpreted.m_out]);
}

// A switch inside the loop, and a host call the emitter cannot resolve
// statically: both sides must reach the same board binding the same number of
// times, because a renderer's calls are its observable behaviour.
{
  const drawn: number[] = [];
  const draw = handler(
    'draw',
    'int count',
    `for (int i = 0; i < count; i++)
     {
       int mode = i & 3;
       int value = 0;
       switch (mode)
       {
       case 0:
         value = 1;
         break;
       case 1:
         value = 2;
         break;
       default:
         value = 3;
         break;
       }
       for (int j = 0; j < 2; j++)
         plot(i, value + j);
     }`,
  );
  const machine = board([draw]);
  const makeBindings = (): GeneratedHandlerBindings => ({
    members: {},
    calls: { plot: (index: number, value: number) => { drawn.push(index, value); return 0; } },
  });
  const before = drawn.length;
  bothWays(machine, draw, makeBindings, { count: 9 });
  const half = (drawn.length - before) / 2;
  assert.ok(half > 0, 'the handler made no calls');
  assert.deepEqual(
    drawn.slice(before + half),
    drawn.slice(before, before + half),
    'emitted code called the board differently from the interpreter',
  );
}

// MAME reads every framework value through a call — `pixmap.width()` — while
// the runtime models some of those surfaces as data and others as methods.
// Both execution paths must let the value decide, or a renderer's mask comes
// out as -1 and it samples past the end of every source row (Zaxxon's
// background). This is also the case that used to keep such a handler
// interpreted, so it doubles as proof that it is now selected.
{
  const sample = handler(
    'sample_rows',
    'int rows, bitmap_ind16 &source',
    `int xmask = source.width() - 1;
     int ymask = source.height() - 1;
     for (int y = 0; y < rows; y++)
       for (int x = 0; x < 8; x++)
         m_videoram[y * 8 + x] = ((y + 6) & ymask) * 4 + ((x + 6) & xmask);`,
  );
  const machine = board([sample], ['videoram']);
  const makeBindings = (): GeneratedHandlerBindings => ({
    members: { m_videoram: new Uint8Array(64) },
    calls: {},
  });
  // `width` is a plain field and `height` a method: one object, both spellings.
  const source = { width: 4, height: (): number => 4 };
  const { states } = bothWays(machine, sample, makeBindings, { rows: 8, source });
  const [interpreted, compiled] = states as [
    { m_videoram: Uint8Array },
    { m_videoram: Uint8Array },
  ];
  assert.deepEqual([...compiled.m_videoram], [...interpreted.m_videoram]);
  // (0 + 6) & 3 == 2 on both axes, so a live mask reaches 2 * 4 + 2.
  assert.equal(compiled.m_videoram[0], 10);
}

// Selection is a property of the IR. A flat handler stays on the interpreter
// however hot it might be, so nothing gains emitted code by accident.
{
  const flat = handler('set_latch', 'uint8_t value', 'm_latch = value;');
  const emitted = generatedBoardHandlersSource(board([flat]));
  assert.deepEqual(emitted.handlers, []);
  assert.equal(emitted.source, '{}');
}

// A bus entry point is the exception, by MAME's spelling: a write handler a
// map installs without the address takes `data` alone, like the watchdog's
// `reset_w(u8 data = 0)`, and the older shape hands the space first.
{
  const latch = handler('latch_w', 'uint8_t data', 'm_latch = data;');
  const status = handler('status_r', 'address_space &space, offs_t offset', 'return m_latch & offset;');
  assert.deepEqual(generatedBoardHandlersSource(board([latch, status])).handlers.sort(),
    ['test_state.latch_w', 'test_state.status_r']);
}


// An uncomposed chip must not redirect its register writes into a same-named
// board handler. On C64 that corrupted zero-page pointers during music playback.
{
  const update = handler('update', '', `
    for (int y = 0; y < 2; y++)
      for (int x = 0; x < 2; x++) m_sound->write(x, 0x5a);
  `);
  const write = handler('write', 'int offset, int data', 'm_wrong_write = data;');
  const machine = board([update, write]);
  machine.devices = [{ id: 'device:sound', tag: 'sound', type: 'TEST_SOUND', member: 'm_sound' }];
  const result = bothWays(machine, update, () => ({ members: {} }));
  assert.deepEqual(result.states, [{}, {}],
    'interpreted and compiled hardware calls must preserve the receiver when its core is absent');
}

// A call through a member the board has not bound reaches the value, as the
// interpreter does -- a method called with its arguments, an accessor read
// whether it is a method or data -- through one runtime call rather than the
// inline ladder, which kept the C64's memory decode too large to inline.
// A binding, when there is one, still wins.
{
  const poll = handler('poll', '', `
    for (int y = 0; y < 2; y++)
      for (int x = 0; x < 2; x++)
        m_total[y * 2 + x] = m_port->read(x) + m_port->level() + m_port->width();
  `);
  const machine = board([poll], ['total']);
  machine.devices = [{ id: 'device:port', tag: 'port', type: 'TEST_PORT', member: 'm_port' }];
  const emitted = generatedBoardHandlersSource(machine);
  assert.match(emitted.source, /runtime\.memberCall\(members\.m_port, "read"/);
  const unbound = bothWays(machine, poll, () => ({
    members: {
      m_total: new Uint8Array(4),
      m_port: { read: (x: number) => x * 3, level: 5, width: () => 2 },
    },
    calls: {},
  }));
  const [interpreted, compiled] = unbound.states as [{ m_total: Uint8Array }, { m_total: Uint8Array }];
  assert.deepEqual([...compiled.m_total], [...interpreted.m_total]);
  assert.deepEqual([...compiled.m_total], [7, 10, 7, 10]);
  const bound = bothWays(machine, poll, () => ({
    members: {
      m_total: new Uint8Array(4),
      m_port: { read: () => 99, level: 5, width: () => 2 },
    },
    calls: { 'm_port.read': (x: number) => x + 100 },
  }));
  const [interpretedBound, compiledBound] = bound.states as [{ m_total: Uint8Array }, { m_total: Uint8Array }];
  assert.deepEqual([...compiledBound.m_total], [...interpretedBound.m_total]);
  assert.equal(compiledBound.m_total[1], 108, 'the board binding answers before the value');
}

// A composed card's own handlers run in the card's scope, where the bus it
// plugs into sets members none of them assign (`m_bus` in a 1541). The card's
// declared members make those names known, so its serial-port handlers
// compile and resolve them exactly as the interpreter does.
{
  const port = handler('serial_r', '', `
    int data = 0;
    for (int i = 0; i < 2; i++)
      for (int j = 0; j < 1; j++)
        data |= m_bus->data_r() << i;
    return data;
  `, 'card_device_base');
  const machine = board([port]);
  assert.deepEqual(generatedBoardHandlersSource(machine).handlers, [],
    'an undeclared member keeps the handler interpreted');
  machine.devices = [{
    id: 'device:card', tag: 'slot:card', type: 'TEST_CARD',
    classHierarchy: ['card_device', 'card_device_base'],
    cardMembers: ['m_bus'],
  }];
  const result = bothWays(machine, port, () => ({
    members: { m_bus: { data_r: () => 1 } },
    calls: {},
  }));
  assert.equal(result.compiled, result.interpreted);
  assert.equal(result.compiled, 3);
}

console.log('emit-handler-codegen.spec: emitted board handlers match the interpreter');

// A device member's own `length()` is a call on that device, never the
// handle's JS `.length`. R-Type's draw_sprites loops `i < m_spriteram->length()`
// over its BUFFERED_SPRITERAM16; emitted as `.length` on the device handle the
// bound was undefined, the loop never ran, and no sprite was ever drawn (#246).
{
  const count = handler(
    'count_sprites',
    '',
    `int n = 0;
     for (int i = 0; i < m_spriteram->length(); i += 4)
       n++;
     return n;`,
  );
  const base = board([count]);
  // Wired as the screen update, as R-Type's renderer is: an entry point.
  const machine = {
    ...base,
    execution: { ...base.execution, screenUpdate: { handler: 'test_state.count_sprites' } },
    devices: [{ id: 'device:test/spriteram', tag: 'spriteram', type: 'BUFFERED_SPRITERAM16', member: 'm_spriteram', clock: 0 }],
  } as unknown as BoardIr;
  const makeBindings = (): GeneratedHandlerBindings => ({
    members: { m_spriteram: { tag: 'spriteram' } },
    calls: { 'm_spriteram.length': () => 0x200 },
  });
  const { interpreted, compiled } = bothWays(machine, count, makeBindings);
  assert.equal(interpreted, 0x80);
  assert.equal(compiled, 0x80, "m_spriteram->length() is the device's call, not the handle's .length");
}

// A nested write into a board member nothing has written yet materialises
// every level, as the interpreter's writableIndexObject does (#310): Midway
// SSIO's `m_duty_cycle[0][1] = data >> 4` stored into a fresh 0 and was lost.
{
  const duty = handler('porta0_w', 'uint8_t data', 'm_duty_cycle[0][0] = data & 15; m_duty_cycle[0][1] = data >> 4;');
  const { states } = bothWays(board([duty]), duty, () => ({ members: {}, calls: {} }), { data: 0xa7 });
  const [interpreted, compiled] = states as [{ m_duty_cycle: number[][] }, { m_duty_cycle: number[][] }];
  assert.deepEqual(compiled.m_duty_cycle, interpreted.m_duty_cycle);
  assert.deepEqual([...compiled.m_duty_cycle[0]!], [7, 10]);
}

// A device the board composes (its class on a board device entry) compiles
// with the board's handlers; a packaged device's methods do not.
{
  const composed = handler('porta_w', 'uint8_t data', 'm_latch = data;', 'sound_board_device');
  const packaged = handler('write', 'offs_t offset, uint8_t data', 'm_latch = data;', 'chip_device');
  const machine = {
    ...board([composed, packaged]),
    devices: [{ id: 'device:sound', tag: 'sound', type: 'SOUND_BOARD', clock: 0, className: 'sound_board_device', classHierarchy: ['sound_board_device'] }],
  } as BoardIr;
  assert.deepEqual(generatedBoardHandlersSource(machine).handlers, ['sound_board_device.porta_w']);
}

// A delegate member whose target writes back through reference parameters
// keeps its caller interpreted: the interpreter passes those arguments as
// lvalues from the target's parameter list, an emitted call would pass
// values (wardner's DSP address select, #310).
{
  const caller = handler('dsp_addrsel_w', 'u16 data', 'm_host_addr_cb(data, m_seg, m_addr);', 'dsp_device');
  const plain = handler('dsp_int_w', 'int state', 'm_int = state;', 'dsp_device');
  const target = handler('host_addrsel', 'u16 data, u32 &seg, u32 &addr', 'seg = data >> 13; addr = data & 0x1fff;');
  const machine = {
    ...board([caller, plain, target]),
    devices: [{ id: 'device:dsp', tag: 'dsp', type: 'DSP', clock: 0, className: 'dsp_device', classHierarchy: ['dsp_device'] }],
    callbacks: [{ id: 'callback:dsp.host_addr', delegate: true, member: 'm_host_addr_cb', targetClass: 'test_state', targetMethod: 'host_addrsel' }],
  } as unknown as BoardIr;
  const emitted = generatedBoardHandlersSource(machine).handlers;
  assert.ok(emitted.includes('dsp_device.dsp_int_w'));
  assert.ok(!emitted.includes('dsp_device.dsp_addrsel_w'));
}

// A device's own finder reached through the device (`m_audio->m_audio_SINH`)
// is the finder the board binds, emitted as the interpreter resolves it. Read
// as a field of the device's reference it was undefined, and kungfum's
// m62_flipscreen_w dropped every write to its netlist's sound inhibit (#326).
{
  const flip = handler(
    'flipscreen_w',
    'uint8_t data',
    'if (m_audio->m_audio_SINH != nullptr) m_audio->m_audio_SINH->write((data >> 3) & 1);',
  );
  const machine = {
    ...board([flip]),
    devices: [
      { id: 'device:audio', tag: 'audio', type: 'AUDIO', clock: 0, member: 'm_audio' },
      { id: 'device:audio/sinh', tag: 'audio:sinh', type: 'NETLIST_LOGIC_INPUT', clock: 0, hostTag: 'audio', member: 'm_audio_SINH' },
    ],
  } as unknown as BoardIr;
  const writes: unknown[][] = [[], []];
  let run = 0;
  const makeBindings = (): GeneratedHandlerBindings => {
    const log = writes[run++]!;
    return { members: { m_audio_SINH: { write: (value: number) => { log.push(value); return 0; } } }, calls: {} };
  };
  bothWays(machine, flip, makeBindings, { data: 0x08 });
  assert.deepEqual(writes[0], [1], 'the interpreter writes the inhibit');
  assert.deepEqual(writes[1], writes[0], 'emitted code writes it as the interpreter does');
}

// `!= nullptr` on a value that resolves to nothing is false, as the
// interpreter reads undefined as 0: Number(undefined) is NaN, and emitted
// code took a missing finder for a present one (#326).
{
  const probe = handler(
    'probe_w',
    'uint8_t data',
    'if (m_audio->m_missing != nullptr) m_present->write(1); if (m_present != nullptr) m_present->write(2);',
  );
  const machine = {
    ...board([probe]),
    devices: [
      { id: 'device:audio', tag: 'audio', type: 'AUDIO', clock: 0, member: 'm_audio' },
      { id: 'device:present', tag: 'present', type: 'LATCH', clock: 0, member: 'm_present' },
    ],
  } as unknown as BoardIr;
  const writes: unknown[][] = [[], []];
  let run = 0;
  const makeBindings = (): GeneratedHandlerBindings => {
    const log = writes[run++]!;
    return { members: { m_audio: {}, m_present: { write: (value: number) => { log.push(value); return 0; } } }, calls: {} };
  };
  bothWays(machine, probe, makeBindings, { data: 0 });
  assert.deepEqual(writes[0], [2], 'the interpreter finds nothing there, and the present device');
  assert.deepEqual(writes[1], writes[0], 'emitted code agrees');
}

// A method whose address the driver keeps in a member is a root: Panic's
// `m_map_color = &cosmic_state::panic_map_color`, lowered to the method's
// name, is called through the member for every pixel (#326).
{
  const start = handler('video_start_panic', '', 'm_map_color = &cosmic_state::panic_map_color;');
  const mapColor = handler('panic_map_color', 'uint8_t x, uint8_t y', 'return (x ^ y) & 7;');
  const unused = handler('cosmica_map_color', 'uint8_t x, uint8_t y', 'return x & 7;');
  const emitted = generatedBoardHandlersSource(board([start, mapColor, unused])).handlers;
  assert.ok(emitted.includes('test_state.panic_map_color'), 'the stored method compiles');
  assert.ok(!emitted.includes('test_state.cosmica_map_color'), 'one no member holds does not');
}

// A call through a driver-init delegate whose target the game fixes
// (video.delegates) is emitted as a call to that target, so a target that
// writes through pointer parameters compiles with its caller and takes real
// pointers: frogger's extend_tile_info on every tile (#326).
{
  const caller = handler('bg_get_tile_info', 'int tile_index',
    'uint8_t color = tile_index & 7; uint16_t code = 5; m_extend_tile_info_ptr(&code, &color, 0, 0, 0); m_videoram[0] = color; m_videoram[1] = code;');
  const callee = handler('frogger_extend_tile_info', 'uint16_t *code, uint8_t *color, uint8_t attrib, uint8_t x, uint8_t y',
    '*color = ((*color >> 1) & 0x03) | ((*color << 2) & 0x04); *code |= 0x100;');
  const machine = {
    ...board([caller, callee], ['videoram']),
    video: { tilemaps: [{ member: 'm_bg_tilemap', tileInfo: 'test_state.bg_get_tile_info' }], delegates: { m_extend_tile_info_ptr: 'test_state.frogger_extend_tile_info' } },
  } as unknown as BoardIr;
  const emitted = generatedBoardHandlersSource(machine);
  assert.ok(emitted.handlers.includes('test_state.bg_get_tile_info'));
  const compiledHandlers = (0, eval)(`(${emitted.source})`) as BoardIr['compiledHandlers'];
  const members = { m_videoram: new Uint16Array(2) };
  executeGeneratedMachineProgram({ ...machine, compiledHandlers, compiledHandlerLinks: emitted.links }, caller, { members, calls: {} }, { tile_index: 3 });
  assert.deepEqual([...members.m_videoram], [5, 0x105], 'the target wrote through both pointers');
}

// A port's PORT_CUSTOM_MEMBER is a root: the Neo Geo's get_audio_result is
// read with every AUDIO_COIN read (#326).
{
  const custom = handler('get_audio_result', '', 'return m_videoram[0];');
  const machine = board([custom], ['videoram']);
  (machine.execution as { customs?: unknown[] }).customs = [{ port: 'AUDIO', mask: 0xff00, member: 'get_audio_result', handler: 'test_state.get_audio_result', activeLow: false }];
  assert.deepEqual(generatedBoardHandlersSource(machine).handlers, ['test_state.get_audio_result']);
}

// `draw = cliprect` into a rectangle local is a copy, as its declaration is:
// aliased, narrowing `draw` narrowed the caller's clip rectangle (Galaxian's
// background_draw_colorsplit, frogger's playfield, #326).
{
  const narrow = handler('narrow', 'rectangle &cliprect',
    'rectangle draw = cliprect; draw.max_x = 3; draw = cliprect; draw.min_x = 5; m_videoram[0] = draw.min_x;');
  const machine = board([narrow], ['videoram']);
  (machine.execution as { screenUpdate?: unknown }).screenUpdate = { handler: 'test_state.narrow' };
  const makeBindings = (): GeneratedHandlerBindings => ({ members: { m_videoram: new Uint8Array(1) }, calls: {} });
  const clip = () => ({ min_x: 0, max_x: 7, min_y: 0, max_y: 7 });
  const interpretedClip = clip();
  const compiledClip = clip();
  const emitted = generatedBoardHandlersSource(machine);
  assert.ok(emitted.handlers.includes('test_state.narrow'), `narrow was not selected (got ${emitted.handlers.join(', ')})`);
  executeGeneratedMachineProgram(machine, narrow, makeBindings(), { cliprect: interpretedClip });
  const compiledHandlers = (0, eval)(`(${emitted.source})`) as BoardIr['compiledHandlers'];
  executeGeneratedMachineProgram({ ...machine, compiledHandlers, compiledHandlerLinks: emitted.links }, narrow, makeBindings(), { cliprect: compiledClip });
  assert.deepEqual(compiledClip, interpretedClip, 'the caller keeps its rectangle');
  assert.deepEqual(compiledClip, clip());
}

// An optional_device finder the configuration builds nothing for is null, and
// a member the board knows: the Master System II's read_bus tests its absent
// card slot on every opcode fetch. Unknown, the whole method stayed
// interpreted; known, it compiles and answers what the interpreter answers.
{
  const read = handler(
    'read_bus',
    'uint16_t offset',
    `uint8_t data = 0xff;
     if (m_cardslot)
       data &= m_cardslot->read_cart(offset);
     return data;`,
  );
  const without = board([read]);
  assert.ok(!generatedBoardHandlersSource(without).handlers.includes('test_state.read_bus'),
    'an unknown finder keeps the method interpreted');
  const machine = board([read]);
  machine.execution.absentDeviceFinders = ['m_cardslot'];
  const { interpreted, compiled } = bothWays(machine, read, () => ({ members: { m_cardslot: 0 }, calls: {} }), { offset: 0x10 });
  assert.equal(compiled, interpreted);
  assert.equal(compiled, 0xff);
}
