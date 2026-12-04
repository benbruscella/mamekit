import type { MachineTargetContract } from '../types.ts';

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
        "status": "candidate"
      },
      {
        "kind": "cartridge",
        "status": "candidate",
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
      ]
    }
  ]
} satisfies MachineTargetContract;
