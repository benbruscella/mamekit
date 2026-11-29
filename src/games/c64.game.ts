import type { MachineTargetContract } from './types.ts';

/**
 * The NTSC Commodore 64, accepted the way the PAL one is (c64p.game.ts): at
 * BASIC, and against the same tape and disk started the way the software
 * room's Play starts them. Both titles were made for PAL and both run on
 * MAME 0.289's NTSC machine -- Crazy Comets' title by frame 5000, Bounty
 * Bob's by 3200 -- so the scenarios check the NTSC machine's own clocks
 * (a 6567 VIC-II, 1.023 MHz, 263 lines of 65 cycles) through the same loads.
 */
export const c64 = {
  target: {
    game: 'c64',
    category: 'computers',
    driver: 'src/mame/commodore/c64.cpp',
    machine: { className: 'c64_state', name: 'ntsc' },
    screen: { width: 418, height: 235 },
    soundKind: 'stream',
    media: [
      { kind: 'bios', status: 'accepted' },
      { kind: 'cartridge', status: 'accepted', softwareLists: ['c64_cart', 'vic10'] },
      // The quickload is the PAL machine's (c64p.game.ts): the one title in
      // MAME's list is PAL only, so this machine has no shelf to accept it
      // against, though it quickloads a dropped .prg the same way.
      { kind: 'quickload', status: 'candidate', softwareLists: ['c64_quik'] },
      { kind: 'cassette', status: 'accepted', softwareLists: ['c64_cass'] },
      { kind: 'floppy', status: 'accepted', softwareLists: ['c64_flop_orig', 'c64_flop_misc'] },
    ],
  },
  scenarios: [{
    // BASIC through the natural keyboard: a held SID note, then the 10 PRINT maze.
    id: 'basic',
    kind: 'keyboard',
    romEnvironment: 'MAMEKIT_C64_ROM',
    frames: 1200,
    minimumFps: 10,
    checkpoints: [1, 60, 180, 300, 600, 900, 1200],
    actions: [{
      atFrame: 150,
      text: 'POKE54296,15:POKE54278,240:POKE54273,30:POKE54276,17{ENTER}' +
        '10 PRINTCHR$(205.5+RND(1));:GOTO10{ENTER}RUN{ENTER}',
    }],
    golden: {
      regions: {
        basic: 'f833d117',
        charom: 'ec4272ee',
        'iec8:c1541:ucd5': '2abdc483',
        kernal: 'dbe3e7c7',
        u17: '54c89351',
      },
      checkpoints: {
        1: { video: '8ca0e53c', state: '80fb623e' },
        60: { video: 'f53f93ca', state: 'faba29ce' },
        180: { video: '4bb679c8', state: 'bb633aaa' },
        300: { video: '8991d4ba', state: 'e2941c57' },
        600: { video: '9d74a0ef', state: '07bfd0c6' },
        900: { video: 'a1bdfc57', state: '46693285' },
        1200: { video: '084cb3d1', state: '42aaffaf' },
      },
      audio: {
        writes: 962790,
        nonzeroWrites: 962790,
        writeHash: '038c36f5',
        pcmHash: '16c6a866',
        rms: 0.463745,
      },
    },
  }, {
    // LOAD and RUN typed at PRESS PLAY ON TAPE, PLAY, the KERNAL load, then
    // the title and its music, as on MAME's NTSC machine.
    id: 'tape',
    kind: 'media',
    software: { list: 'c64_cass', name: 'crazycom' },
    romEnvironment: 'MAMEKIT_C64_ROM',
    frames: 5000,
    minimumFps: 10,
    checkpoints: [1, 300, 1200, 2400, 3600, 4700, 5000],
    actions: [],
    golden: {
      regions: {
        basic: 'f833d117',
        charom: 'ec4272ee',
        kernal: 'dbe3e7c7',
        u17: '54c89351',
      },
      checkpoints: {
        1: { video: '8ca0e53c', state: 'ff487201' },
        300: { video: '38480c9e', state: '46ac6688' },
        1200: { video: '7f43a144', state: '6eebf317' },
        2400: { video: '35d66d10', state: 'e9ba972b' },
        3600: { video: 'c615f0a1', state: 'd3ca3b58' },
        4700: { video: '2783451f', state: 'b3bc0c96' },
        5000: { video: '24c570e6', state: '1b3c4d6f' },
      },
      audio: {
        writes: 4011626,
        nonzeroWrites: 4011626,
        writeHash: '19a56d75',
        pcmHash: 'fa341695',
        rms: 0.457995,
      },
    },
  }, {
    // LOAD"*",8,1 and RUN; the title's own fast loader, then the title screen.
    id: 'disk',
    kind: 'media',
    software: { list: 'c64_flop_orig', name: 'bbsb' },
    romEnvironment: 'MAMEKIT_C64_ROM',
    frames: 3200,
    minimumFps: 10,
    checkpoints: [1, 300, 1200, 2400, 3000, 3200],
    actions: [],
    golden: {
      regions: {
        basic: 'f833d117',
        charom: 'ec4272ee',
        'iec8:c1541:ucd5': '2abdc483',
        kernal: 'dbe3e7c7',
        u17: '54c89351',
      },
      checkpoints: {
        1: { video: '8ca0e53c', state: '80fb623e' },
        300: { video: 'cddb3f5f', state: '09720637' },
        1200: { video: '606b00d9', state: '5a7fd2a4' },
        2400: { video: 'a6b267c4', state: 'b67f2197' },
        3000: { video: 'b5febdde', state: '0f42413d' },
        3200: { video: '1f90114f', state: '223ab8c7' },
      },
      audio: {
        writes: 2567441,
        nonzeroWrites: 2567441,
        writeHash: 'b958bb7a',
        pcmHash: 'c7782c8b',
        rms: 0.49341,
      },
    },
  }, {
    // Atarisoft's Pac-Man, a standard 8K cartridge: its title, then F1 into a
    // game. The menu is MAME 0.289's pixel for pixel on the NTSC machine.
    id: 'cartridge',
    kind: 'media',
    software: { list: 'c64_cart', name: 'pacman' },
    romEnvironment: 'MAMEKIT_C64_ROM',
    frames: 1800,
    minimumFps: 10,
    checkpoints: [1, 300, 900, 1200, 1800],
    actions: [{ atFrame: 900, text: '{F1}' }],
    golden: {
      regions: {
        basic: 'f833d117',
        charom: 'ec4272ee',
        'exp:roml': 'f665ecc0',
        kernal: 'dbe3e7c7',
        u17: '54c89351',
      },
      checkpoints: {
        1: { video: '8ca0e53c', state: 'd2e9eb37' },
        300: { video: '2887b870', state: 'aae5fc1c' },
        900: { video: '5d4c18b8', state: 'aab219e8' },
        1200: { video: 'af6ea22e', state: '2f3e9a27' },
        1800: { video: 'd243f6cf', state: '56e64080' },
      },
      audio: {
        writes: 1444185,
        nonzeroWrites: 1444185,
        writeHash: '919ca69a',
        pcmHash: 'bfe5ab7d',
        rms: 0.469304,
      },
    },
  }],
} satisfies MachineTargetContract;
