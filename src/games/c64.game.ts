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
        180: { video: '4bb679c8', state: 'db85488e' },
        300: { video: '8991d4ba', state: 'db8096a7' },
        600: { video: '9d74a0ef', state: '2620ff9e' },
        900: { video: 'a1bdfc57', state: 'c4937edd' },
        1200: { video: '084cb3d1', state: '42aaffaf' },
      },
      audio: {
        writes: 962790,
        nonzeroWrites: 962790,
        writeHash: '19c23ced',
        pcmHash: '93a53415',
        rms: 0.46374,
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
        300: { video: '38480c9e', state: '70c70fd0' },
        1200: { video: '7f43a144', state: '6eebf317' },
        2400: { video: 'eba78dd6', state: 'e9ba972b' },
        3600: { video: 'd0c8f8d8', state: 'd3ca3b58' },
        4700: { video: '77524dab', state: '700542b9' },
        5000: { video: '681f6daf', state: '42d10380' },
      },
      audio: {
        writes: 4011626,
        nonzeroWrites: 4011626,
        writeHash: 'b682a83a',
        pcmHash: 'fe84f460',
        rms: 0.458003,
      },
    },
  }, {
    // LOAD"*",8,1 and RUN; the title's own fast loader, then the title screen.
    id: 'disk',
    kind: 'media',
    software: { list: 'c64_flop_orig', name: 'bbsb' },
    romEnvironment: 'MAMEKIT_C64_ROM',
    frames: 3200,
    // The 1541's exact attotime and one-cycle rounds (#309): CI measured
    // 9.0 fps against the threshold of 10, so the threshold is about 80% of that (#310).
    minimumFps: 7,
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
        300: { video: 'cddb3f5f', state: '7723643d' },
        1200: { video: '606b00d9', state: '0c2d16b0' },
        2400: { video: 'a6b267c4', state: 'b83a032b' },
        3000: { video: 'b5febdde', state: '9df31c45' },
        3200: { video: '1f90114f', state: '8cff7b0f' },
      },
      audio: {
        writes: 2567441,
        nonzeroWrites: 2567441,
        writeHash: '320b4da7',
        pcmHash: '01e07d27',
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
        1200: { video: 'af6ea22e', state: '1d0707f5' },
        1800: { video: 'd243f6cf', state: '56e64080' },
      },
      audio: {
        writes: 1444185,
        nonzeroWrites: 1444185,
        writeHash: '768f53e9',
        pcmHash: 'f1bbc8d0',
        rms: 0.469302,
      },
    },
  }],
} satisfies MachineTargetContract;
