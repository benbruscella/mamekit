import assert from 'node:assert/strict';
import { compileDriverInitProgram } from './driver-init-compiler.ts';

const mameSrc = process.env.MAME_SRC ?? '../mame';

// init_mspacman is the shape that motivated an executable init: it builds a
// second 64K bank from address-scrambled, bit-permuted copies of the Pac-Man
// ROMs, then calls a helper that stitches forty eight-byte patches into it.
const mspacman = compileDriverInitProgram(
  mameSrc,
  'src/mame/pacman/pacman.cpp',
  'pacman_state',
  'init_mspacman',
);
assert.ok(mspacman, 'init_mspacman must lower to an executable init program');
assert.equal(mspacman.kind, 'init-program');
assert.equal(mspacman.source?.file, 'src/mame/pacman/pacman.cpp');
assert.deepEqual(
  mspacman.helpers.map(helper => helper.method),
  ['mspacman_install_patches'],
  'a helper the init calls must be lowered with it',
);
assert.deepEqual(mspacman.program.diagnostics, []);
assert.ok(mspacman.helpers.every(helper => !helper.program.diagnostics.length));

// init_mooncrst hands its program region to a helper that writes through a
// pointer parameter (`decode_mooncrst(int length, uint8_t *dest)`), and first
// calls `common_init`, which picks the video extensions and writes no ROM:
// that set-up belongs to the video compiler and is left out of the program.
const mooncrst = compileDriverInitProgram(
  mameSrc,
  'src/mame/galaxian/galaxian.cpp',
  'galaxian_state',
  'init_mooncrst',
);
assert.ok(mooncrst, 'init_mooncrst must lower to an executable init program');
assert.deepEqual(mooncrst.helpers.map(helper => helper.method), ['decode_mooncrst']);
assert.deepEqual(
  mooncrst.program.operations.map(operation =>
    operation.op === 'call' && operation.expression.kind === 'call' &&
    operation.expression.callee.kind === 'identifier'
      ? operation.expression.callee.name
      : operation.op),
  ['decode_mooncrst'],
);

// An init that only picks video extensions writes no ROM.
assert.equal(
  compileDriverInitProgram(mameSrc, 'src/mame/galaxian/galaxian.cpp', 'galaxian_state', 'init_mooncrsu'),
  undefined,
);

// An init that only configures banks is not ROM assembly work. Banks are
// lowered declaratively from the same function, so replaying the init here
// would configure them twice.
assert.equal(
  compileDriverInitProgram(mameSrc, 'src/mame/capcom/1942.cpp', '_1942_state', 'driver_init'),
  undefined,
);

// A machine with no init has nothing to preserve.
assert.equal(
  compileDriverInitProgram(mameSrc, 'src/mame/pacman/pacman.cpp', 'pacman_state', 'empty_init'),
  undefined,
);

// init_paperboy mirrors its 16K program ROMs with memcpy, then does machine
// work beside it (`m_pedal_count = 0`, `m_tms5220->rsq_w(1)`). Region
// assembly keeps the region statements and leaves the machine work to the
// init's start handler (kg/build.ts initMachineStatements).
const paperboy = compileDriverInitProgram(
  mameSrc,
  'src/mame/atari/atarisy2.cpp',
  'atarisy2_state',
  'init_paperboy',
);
assert.ok(paperboy, 'init_paperboy must lower to an init program');
const paperboyText = JSON.stringify(paperboy.program.operations);
assert.match(paperboyText, /"name":"memcpy"/);
assert.doesNotMatch(paperboyText, /"name":"m_\w+"/, 'machine work is not region assembly');

console.log('driver-init-compiler.spec: Ms. Pac-Man, Moon Cresta and Paperboy init programs passed');
