import type { MachineTargetContract } from '../types.ts';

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
      ]
    }
  ]
} satisfies MachineTargetContract;
