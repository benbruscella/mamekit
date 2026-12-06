import type { MachineTargetContract } from "./types.ts";

export const altbeast = {
  "target": {
    "game": "altbeast",
    "category": "arcade",
    "driver": "src/mame/sega/segas16b.cpp",
    "machine": {
      "className": "segas16b_state",
      "name": "system16b_i8751"
    },
    "screen": {
      "width": 320,
      "height": 224
    },
    "soundKind": "stream",
    "media": [
      {
        "kind": "romset",
        "status": "candidate"
      }
    ]
  },
  "scenarios": [
    {
      "id": "gameplay",
      "kind": "gameplay",
      "romEnvironment": "MAMEKIT_ALTBEAST_ROM",
      "frames": 2400,
      "minimumFps": 10,
      "checkpoints": [
        1,
        60,
        300,
        600,
        900,
        1200,
        1500,
        1800,
        2100,
        2400
      ],
      "actions": [
        { "atFrame": 300, "code": "Digit5", "heldFrames": 10, "releasedFrames": 20 },
        { "atFrame": 360, "code": "Digit1", "heldFrames": 10, "releasedFrames": 20 },
        { "atFrame": 1100, "code": "ArrowRight", "heldFrames": 300, "releasedFrames": 20 },
        { "atFrame": 1450, "code": "Space", "heldFrames": 10, "releasedFrames": 20 },
        { "atFrame": 1500, "code": "KeyZ", "heldFrames": 10, "releasedFrames": 20 },
        { "atFrame": 1550, "code": "KeyC", "heldFrames": 10, "releasedFrames": 20 },
        { "atFrame": 1600, "code": "ArrowRight", "heldFrames": 240, "releasedFrames": 20 },
        { "atFrame": 1880, "code": "Space", "heldFrames": 10, "releasedFrames": 20 },
        { "atFrame": 1930, "code": "KeyZ", "heldFrames": 10, "releasedFrames": 20 },
        { "atFrame": 1980, "code": "ArrowRight", "heldFrames": 200, "releasedFrames": 20 },
        { "atFrame": 2220, "code": "KeyC", "heldFrames": 10, "releasedFrames": 20 },
        { "atFrame": 2270, "code": "Space", "heldFrames": 10, "releasedFrames": 20 }
      ],
      golden: {
        regions: {
          maincpu: 'e6eb4bfc',
          mcu: '8101925f',
          plds: '26719fc7',
          soundcpu: '45b478a0',
          sprites: 'c91dbf8a',
          tiles: '5207744d',
        },
        checkpoints: {
          1: { video: '2aa9b3cc', state: '88ba272d' },
          60: { video: 'caed2519', state: 'c071bc10' },
          300: { video: 'b4d07074', state: '49f30df5' },
          600: { video: '065c3235', state: 'ea8b9ad1' },
          900: { video: '7c3a31b2', state: 'f9d22f82' },
          1200: { video: '4501dd38', state: '6a257035' },
          1500: { video: '52509aee', state: '767ee34d' },
          1800: { video: 'bdbd19f0', state: '6ae53a9a' },
          2100: { video: '0c8d3878', state: '4d483fe3' },
          2400: { video: '291db60b', state: '8b31786f' },
        },
        audio: {
          writes: 1918261,
          nonzeroWrites: 1918261,
          writeHash: '3ffb44c9',
          pcmHash: '9af9ab2e',
          rms: 0.061099,
        },
      }
    }
  ]
} satisfies MachineTargetContract;
