# Street Fighter II: The World Warrior (World 910522)

**Capcom · 1991** — transpiled from the MAME driver `src/mame/capcom/cps1.cpp` by mamekit.

![marquee](/artwork/media/marquees/sf2.webp)

| Cover | Cabinet |
| --- | --- |
| ![flyer](/artwork/covers/sf2.webp) | ![cabinet](/artwork/media/cabinets/sf2.webp) |

## The machine

| CPU | Type | Clock | Mapped ranges |
| --- | --- | --- | --- |
| `maincpu` | M68000 | 10.000 MHz | 11 |
| `audiocpu` | Z80 | 3.580 MHz | 9 |

- **Sound:** stream @ 0.048 MHz
- **Screen:** 384×224 @ 59.64 Hz

### ROM chips

| Region | Chip | Offset | Size | CRC |
| --- | --- | --- | --- | --- |
| `maincpu` | `sf2e_30g.11e` | 0x0 | 0x20000 | `fe39ee33` |
| `maincpu` | `sf2e_37g.11f` | 0x1 | 0x20000 | `fb92cd74` |
| `maincpu` | `sf2e_31g.12e` | 0x40000 | 0x20000 | `69a0a301` |
| `maincpu` | `sf2e_38g.12f` | 0x40001 | 0x20000 | `5e22db70` |
| `maincpu` | `sf2e_28g.9e` | 0x80000 | 0x20000 | `8bf9f1e5` |
| `maincpu` | `sf2e_35g.9f` | 0x80001 | 0x20000 | `626ef934` |
| `maincpu` | `sf2_29b.10e` | 0xc0000 | 0x20000 | `bb4af315` |
| `maincpu` | `sf2_36b.10f` | 0xc0001 | 0x20000 | `c02a13eb` |
| `gfx` | `sf2-5m.4a` | 0x0 | 0x80000 | `22c9cc8e` |
| `gfx` | `sf2-7m.6a` | 0x2 | 0x80000 | `57213be8` |
| `gfx` | `sf2-1m.3a` | 0x4 | 0x80000 | `ba529b4f` |
| `gfx` | `sf2-3m.5a` | 0x6 | 0x80000 | `4b1b33a8` |
| `gfx` | `sf2-6m.4c` | 0x200000 | 0x80000 | `2c7e2229` |
| `gfx` | `sf2-8m.6c` | 0x200002 | 0x80000 | `b5548f17` |
| `gfx` | `sf2-2m.3c` | 0x200004 | 0x80000 | `14b84312` |
| `gfx` | `sf2-4m.5c` | 0x200006 | 0x80000 | `5e9cd89a` |
| `gfx` | `sf2-13m.4d` | 0x400000 | 0x80000 | `994bfa58` |
| `gfx` | `sf2-15m.6d` | 0x400002 | 0x80000 | `3e66ad9d` |
| `gfx` | `sf2-9m.3d` | 0x400004 | 0x80000 | `c1befaa8` |
| `gfx` | `sf2-11m.5d` | 0x400006 | 0x80000 | `0627c831` |
| `audiocpu` | `sf2_9.12a` | 0x0 | 0x8000 | `a4823a1b` |
| `oki` | `sf2_18.11c` | 0x0 | 0x20000 | `7f162009` |
| `oki` | `sf2_19.12c` | 0x20000 | 0x20000 | `beade53f` |
| `aboardplds` | `buf1` | 0x0 | 0x117 | `eb122de7` |
| `aboardplds` | `ioa1` | 0x0 | 0x117 | `59c7ee3b` |
| `aboardplds` | `prg1` | 0x0 | 0x117 | `f1129744` |
| `aboardplds` | `rom1` | 0x0 | 0x117 | `41dc73b9` |
| `aboardplds` | `sou1` | 0x0 | 0x117 | `84f4b2fe` |
| `bboardplds` | `stf29.1a` | 0x0 | 0x117 | `043309c5` |
| `bboardplds` | `iob1.11d` | 0x0 | 0x117 | `3abc0700` |
| `cboardplds` | `c632.ic1` | 0x0 | 0x117 | `0fbd9270` |

## Controls

| Key | Function | Port | Bit |
| --- | --- | --- | --- |
| 5 | coin1 | `IN0` | 0x1 |
| 6 | coin2 | `IN0` | 0x2 |
| 9 | service1 | `IN0` | 0x4 |
| 1 | start1 | `IN0` | 0x10 |
| 2 | start2 | `IN0` | 0x20 |
| Right | joystick right | `IN1` | 0x1 |
| Left | joystick left | `IN1` | 0x2 |
| Down | joystick down | `IN1` | 0x4 |
| Up | joystick up | `IN1` | 0x8 |
| A / Space | p1 jab punch | `IN1` | 0x10 |
| S | p1 strong punch | `IN1` | 0x20 |
| D | p1 fierce punch | `IN1` | 0x40 |
| Z | p1 short kick | `IN2` | 0x1 |
| X | p1 forward kick | `IN2` | 0x2 |
| C | p1 roundhouse kick | `IN2` | 0x4 |

## DIP switches (factory defaults)

| Setting | Port | Mask | Default |
| --- | --- | --- | --- |
| Service Mode | `IN0` | 0x40 | 0x40 |
| Coin A | `DSWA` | 0x7 | 0x7 |
| Coin B | `DSWA` | 0x38 | 0x38 |
| 2 Coins to Start, 1 to Continue | `DSWA` | 0x40 | 0x40 |
| Unused | `DSWA` | 0x80 | 0x80 |
| Difficulty | `DSWB` | 0x7 | 0x4 |
| Unused | `DSWB` | 0x8 | 0x8 |
| Unused | `DSWB` | 0x10 | 0x10 |
| Unused | `DSWB` | 0x20 | 0x20 |
| Unused | `DSWB` | 0x40 | 0x40 |
| Unused | `DSWB` | 0x80 | 0x80 |
| Unused | `DSWC` | 0x1 | 0x1 |
| Unused | `DSWC` | 0x2 | 0x2 |
| Free Play | `DSWC` | 0x4 | 0x4 |
| Freeze | `DSWC` | 0x8 | 0x8 |
| Flip Screen | `DSWC` | 0x10 | 0x10 |
| Demo Sounds | `DSWC` | 0x20 | 0x0 |
| Allow Continue | `DSWC` | 0x40 | 0x0 |
| Game Mode | `DSWC` | 0x80 | 0x80 |

## The MAME driver — the people who reverse-engineered it

- **Driver source:** `src/mame/capcom/cps1.cpp`
- **Written by:** Paul Leaman
- **License:** BSD-3-Clause
- **Credited by MAMEDEV:** Paul Leaman (driver header); TwistedTom (5 release notes); darq (3 release notes); Osso (3 release notes); Robbbert (3 release notes); Tafoid (3 release notes); Abadede (2 release notes); BarbuDreadMon (1 release note); cam900 (1 release note); David Silva (1 release note); geforcefly (1 release note); gmx (1 release note); hap (1 release note); Ivan Vangelista (1 release note); Janniz (1 release note); Sergio Galiano (1 release note); Sonikos (1 release note); The Dumping Union (1 release note); Vas Crabb (1 release note)
- **Credit source:** MAME driver header (copyright-holders) and MAMEDEV release notes, release notes 0.100–0.289
- **Commit activity:** 594 commits by 51 commit authors, 2007–2026 (git log --follow over the driver file at MAME f34f02505e32; not a statement of authorship)

## The story

Arcade Video game published 35 years ago:

Street Fighter II - The World Warrior (c) 1991 Capcom Company, Limited. 

Re-release/Updated hardware. For more information about the game itself, please see the original Japanese release entry; "Street Fighter II - The World Warrior [B-Board 90629B]".

### Technical
Runs on the "CP System" hardware.
B-Board #: 90629B-3

### Contribute
Edit this entry: https://www.arcade-history.com/game/69759/?o=2

*Story courtesy of Gaming History (arcade-history.com).*

---

*Generated by [mamekit](https://github.com/benbruscella/mamekit) from the knowledge graph of MAME driver `cps1`. Play it at [../../../app/arcade/sf2/](../../../app/arcade/sf2/) or [explore the knowledge graph](viewer.html).*
