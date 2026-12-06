import type { MachineTargetContract } from "./types.ts";

export const paperboy = {
  "target": {
    "game": "paperboy",
    "category": "arcade",
    "driver": "src/mame/atari/atarisy2.cpp",
    "machine": {
      "className": "atarisy2_state",
      "name": "paperboy"
    },
    "screen": {
      "width": 512,
      "height": 384
    },
    "soundKind": "stream",
    // Bounded closure gaps covered by this target's real-ROM acceptance: the
    // TILEMAP devices, and the alpha tilemap's write16 handler, are built by
    // the video compiler from their machine config line, as on Gauntlet and
    // Marble Madness.
    "runtimeCoverage": {
      "generationGaps": [
        "alpha:TILEMAP",
        "playfield:TILEMAP"
      ],
      "handlerGaps": [
        "alpha.write16"
      ]
    },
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
      "romEnvironment": "MAMEKIT_PAPERBOY_ROM",
      "frames": 2400,
      "minimumFps": 10,
      "checkpoints": [1, 60, 300, 600, 900, 1200, 1500, 1800, 2100, 2400],
      "actions": [
        { "atFrame": 600, "code": "Digit5", "heldFrames": 10, "releasedFrames": 50 },
        // Paperboy has no start button: a throw button starts the game,
        // and again picks the street.
        { "atFrame": 700, "code": "Space", "heldFrames": 10, "releasedFrames": 50 },
        { "atFrame": 900, "code": "Space", "heldFrames": 10, "releasedFrames": 50 },
        // The handlebars are an analog stick: left/right steers, up/down
        // pedals faster or brakes.
        { "atFrame": 1200, "code": "ArrowLeft", "heldFrames": 40, "releasedFrames": 20 },
        { "atFrame": 1350, "code": "Space", "heldFrames": 10, "releasedFrames": 30 },
        { "atFrame": 1500, "code": "ArrowUp", "heldFrames": 90, "releasedFrames": 20 },
        { "atFrame": 1700, "code": "ArrowRight", "heldFrames": 40, "releasedFrames": 20 },
        { "atFrame": 1850, "code": "Space", "heldFrames": 10, "releasedFrames": 30 },
        { "atFrame": 2000, "code": "ArrowDown", "heldFrames": 60, "releasedFrames": 20 },
        { "atFrame": 2200, "code": "Space", "heldFrames": 10, "releasedFrames": 30 }
      ],
      golden: {
        regions: {
          audiocpu: 'c463bd10',
          chars: '60d7aebb',
          eeprom: '756b90cc',
          maincpu: '32152786',
          sprites: '4a35f833',
          tiles: '820c5e83',
        },
        checkpoints: {
          1: { video: '64b17e76', state: '3bc37802' },
          60: { video: '64b17e76', state: '4906f31f' },
          300: { video: '34c0d80d', state: 'e4165bfb' },
          600: { video: 'f4d34d97', state: '6fa0759b' },
          900: { video: 'b11c1377', state: '1f6e6abf' },
          1200: { video: '1753ff3f', state: 'b63bbc32' },
          1500: { video: '38495b10', state: 'f19fc0eb' },
          1800: { video: '778dfc4e', state: 'b96e82b0' },
          2100: { video: 'bbdd0a64', state: '5779111d' },
          2400: { video: '876d7179', state: 'b271e2ce' },
        },
        audio: {
          writes: 1916932,
          nonzeroWrites: 1915321,
          writeHash: '9c3d0a70',
          pcmHash: '423e3e28',
          rms: 0.031256,
        },
      }
    }
  ]
} satisfies MachineTargetContract;
