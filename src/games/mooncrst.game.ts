import type { MachineTargetContract } from "./types.ts";

export const mooncrst = {
  "target": {
    "game": "mooncrst",
    "category": "arcade",
    "driver": "src/mame/galaxian/galaxian.cpp",
    "machine": {
      "className": "galaxian_state",
      "name": "mooncrst"
    },
    "screen": {
      "width": 768,
      "height": 224
    },
    "soundKind": "stream",
    "media": [
      {
        "kind": "romset",
        "status": "accepted"
      }
    ]
  },
  "scenarios": [
    {
      "id": "gameplay",
      "kind": "gameplay",
      "romEnvironment": "MAMEKIT_MOONCRST_ROM",
      "frames": 1200,
      "minimumFps": 10,
      "checkpoints": [
        1,
        60,
        180,
        300,
        600,
        900,
        1200
      ],
      "actions": [
        { "atFrame": 300, "code": "Digit5", "heldFrames": 10, "releasedFrames": 20 },
        { "atFrame": 330, "code": "Digit1", "heldFrames": 10, "releasedFrames": 20 },
        { "atFrame": 560, "code": "Space", "heldFrames": 10, "releasedFrames": 10 },
        { "atFrame": 600, "code": "ArrowLeft", "heldFrames": 40, "releasedFrames": 10 },
        { "atFrame": 660, "code": "Space", "heldFrames": 10, "releasedFrames": 10 },
        { "atFrame": 700, "code": "ArrowRight", "heldFrames": 60, "releasedFrames": 10 },
        { "atFrame": 780, "code": "Space", "heldFrames": 10, "releasedFrames": 10 },
        { "atFrame": 820, "code": "Space", "heldFrames": 10, "releasedFrames": 10 },
        { "atFrame": 860, "code": "ArrowLeft", "heldFrames": 30, "releasedFrames": 10 },
        { "atFrame": 920, "code": "Space", "heldFrames": 10, "releasedFrames": 10 }
      ],
      golden: {
        regions: {
          gfx1: '1df56b99',
          maincpu: '250de142',
          proms: '6a0c7d87',
        },
        checkpoints: {
          1: { video: '6e6603f2', state: '5cbf61a9' },
          60: { video: 'e9641fa6', state: '235eb3ed' },
          180: { video: 'b41ac5fa', state: 'c96d8e4d' },
          300: { video: 'c87f5b27', state: 'e18158fe' },
          600: { video: '57526ddf', state: '904c42a1' },
          900: { video: '9f200f90', state: '8ed26d7d' },
          1200: { video: '97a93460', state: 'fb25bd41' },
        },
        audio: {
          writes: 950399,
          nonzeroWrites: 950399,
          writeHash: 'dbabd8b2',
          pcmHash: 'b4a3a509',
          rms: 0.136793,
        },
      }
    }
  ]
} satisfies MachineTargetContract;
