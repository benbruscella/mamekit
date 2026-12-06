import type { MachineTargetContract } from "./types.ts";

/**
 * The Sega Mark III (MAME's `sg1000m3`, the 315-5124 VDP): the Master System's
 * Japanese forerunner, in sms.cpp beside it. It has no BIOS, so it runs any
 * cartridge it is handed, where the export Master System II's BIOS declines a
 * cartridge without the `TMR SEGA` header and runs its built-in Alex Kidd.
 * That makes it the machine the Korean and unlicensed boards of the Master
 * System's list are checked on (#172).
 *
 * Checked against MAME 0.289 with `mamekit against sg1000m3 --survey`: one
 * title per board, ten boards (`seojin` included), 0 px at frame 1500. It took
 * the slot it re-adds after `config.device_remove("slot")`, the flags its
 * config sets (`m_is_mark_iii = true`), `sms1_state::machine_reset()` as the
 * sms_state method it inherits, and `memregion("user1")` answering nullptr.
 */
export const sg1000m3 = {
  "target": {
    "game": "sg1000m3",
    "category": "consoles",
    "driver": "src/mame/sega/sms.cpp",
    "machine": {
      "className": "sg1000m3_state",
      "name": "sg1000m3"
    },
    "screen": {
      "width": 268,
      "height": 224
    },
    "soundKind": "stream",
    "media": [
      {
        "kind": "cartridge",
        "status": "accepted",
        "softwareLists": ["sms"]
      }
    ]
  },
  "scenarios": [
    {
      "id": "nemesis",
      "kind": "gameplay",
      "cartridge": "nemesis",
      "romEnvironment": "MAMEKIT_SG1000M3_ROM",
      "frames": 1500,
      "minimumFps": 10,
      "checkpoints": [
        1,
        300,
        600,
        900,
        1200,
        1500
      ],
      "actions": [
        { "atFrame": 299, "code": "Space", "heldFrames": 6, "releasedFrames": 0 },
        { "atFrame": 599, "code": "Space", "heldFrames": 6, "releasedFrames": 0 },
        { "atFrame": 899, "code": "Space", "heldFrames": 6, "releasedFrames": 0 },
        { "atFrame": 1199, "code": "Space", "heldFrames": 6, "releasedFrames": 0 }
      ],
      golden: {
        regions: {
          maincpu: 'ab54d286',
          'slot:cart:rom': 'e316c06d',
          'slot:rom': 'e316c06d',
        },
        checkpoints: {
          1: { video: 'cb42e157', state: '6eb75d3c' },
          300: { video: 'cb42e157', state: '7fdf0c4a' },
          600: { video: 'cb42e157', state: 'fc1b8c27' },
          900: { video: 'e74c735c', state: '97ad73e7' },
          1200: { video: 'cb42e157', state: 'b4021fe1' },
          1500: { video: 'bc21e1ba', state: 'bb06c72b' },
        },
        audio: {
          writes: 1201547,
          nonzeroWrites: 435096,
          writeHash: '56743d71',
          pcmHash: '3e02b2ac',
          rms: 0.119773,
        },
      }
    }
  ]
} satisfies MachineTargetContract;
