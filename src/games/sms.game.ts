import type { MachineTargetContract } from "./types.ts";

/**
 * The Sega Master System II (MAME's `sms`, the 315-5246 VDP), booted through
 * its own BIOS into Alex Kidd in Miracle World, the game that BIOS has built
 * in on the later consoles.
 *
 * Checked against MAME 0.289 with `mamekit against sms alexkidd --input
 * contract` (#172): over all 1,800 frames, the work RAM is identical, the
 * pictures are exact, the inputs are read on the same frames, and the PSG's
 * stream is MAME's sample for sample. It took the joypad's ports (the control
 * port names its card by a bus constant), the VDP's line timings (a table
 * handed through its base constructor), the frame period (`set_refresh_hz`
 * after `set_raw`), and the PSG's `DERIVED_CLOCK(1, 3)`.
 */
export const sms = {
  "target": {
    "game": "sms",
    "category": "consoles",
    "driver": "src/mame/sega/sms.cpp",
    "machine": {
      "className": "sms_state",
      "name": "sms2_ntsc"
    },
    "screen": {
      "width": 268,
      "height": 224
    },
    "soundKind": "stream",
    "media": [
      {
        "kind": "bios",
        "status": "accepted"
      },
      {
        "kind": "cartridge",
        "status": "accepted",
        "softwareLists": ["sms"]
      }
    ]
  },
  "scenarios": [
    {
      "id": "alexkidd",
      "kind": "gameplay",
      "cartridge": "alexkidd",
      "romEnvironment": "MAMEKIT_SMS_ROM",
      "frames": 1800,
      "minimumFps": 10,
      "checkpoints": [
        1,
        60,
        180,
        300,
        600,
        1000,
        1400,
        1800
      ],
      "actions": [
        { "atFrame": 700, "code": "Space", "heldFrames": 10, "releasedFrames": 30 },
        { "atFrame": 1000, "code": "ArrowRight", "heldFrames": 90, "releasedFrames": 20 },
        { "atFrame": 1150, "code": "Space", "heldFrames": 20, "releasedFrames": 30 },
        { "atFrame": 1250, "code": "KeyZ", "heldFrames": 10, "releasedFrames": 30 },
        { "atFrame": 1400, "code": "ArrowLeft", "heldFrames": 40, "releasedFrames": 20 }
      ],
      golden: {
        regions: {
          maincpu: '690b37d3',
          'slot:cart:rom': 'aed9aac4',
          'slot:rom': 'aed9aac4',
          user1: 'cf4a09ea',
        },
        checkpoints: {
          1: { video: 'cb42e157', state: '0c33f771' },
          60: { video: 'cb42e157', state: '880035c0' },
          180: { video: '2ee5a8b5', state: '3baac44e' },
          300: { video: '2ee5a8b5', state: '9126ee13' },
          600: { video: '63357595', state: 'b809e2f9' },
          1000: { video: '4be97152', state: '8b82f4c4' },
          1400: { video: 'a3561b7c', state: 'e9516d3d' },
          1800: { video: 'db1ecc27', state: 'b75ad43a' },
        },
        audio: {
          writes: 1441856,
          nonzeroWrites: 798064,
          writeHash: '07c28e1f',
          pcmHash: '43ac63ac',
          rms: 0.091472,
        },
      }
    }
  ]
} satisfies MachineTargetContract;
