import type { MachineTargetContract } from "./types.ts";

export const scobra = {
  "target": {
    "game": "scobra",
    "category": "arcade",
    "driver": "src/mame/galaxian/galaxian.cpp",
    "machine": {
      "className": "galaxian_state",
      "name": "scobra"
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
      "romEnvironment": "MAMEKIT_SCOBRA_ROM",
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
        { "atFrame": 600, "code": "Space", "heldFrames": 20, "releasedFrames": 10 },
        { "atFrame": 640, "code": "KeyZ", "heldFrames": 20, "releasedFrames": 10 },
        { "atFrame": 680, "code": "ArrowRight", "heldFrames": 60, "releasedFrames": 20 },
        { "atFrame": 780, "code": "ArrowUp", "heldFrames": 30, "releasedFrames": 20 },
        { "atFrame": 860, "code": "Space", "heldFrames": 30, "releasedFrames": 20 }
      ],
      golden: {
        regions: {
          audiocpu: '4b483aa4',
          gfx1: '2beadcb6',
          maincpu: 'e30f4fb0',
          proms: '9b87f90d',
        },
        checkpoints: {
          1: { video: '674bbdc4', state: '09192497' },
          60: { video: '5d8ccb1c', state: '17ec79ff' },
          180: { video: 'b6b78c04', state: 'ae2a3b92' },
          300: { video: 'afb0367a', state: '55acdfa7' },
          600: { video: '86348941', state: 'a36ce2a2' },
          900: { video: '3b342c96', state: 'f73939a3' },
          1200: { video: 'e76aa5bc', state: '57852390' },
        },
        audio: {
          writes: 949441,
          nonzeroWrites: 949441,
          writeHash: '8287e522',
          pcmHash: 'd5f2b3cc',
          rms: 0.121205,
        },
      }
    }
  ]
} satisfies MachineTargetContract;
