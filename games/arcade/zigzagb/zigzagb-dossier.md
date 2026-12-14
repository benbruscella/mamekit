# Zig Zag (bootleg Dig Dug conversion on Galaxian hardware, set 1)

**bootleg (LAX) · 1982** — transpiled from the MAME driver `src/mame/galaxian/galaxian.cpp` by mamekit.

![marquee](/artwork/media/marquees/zigzagb.webp)

| Cover | Cabinet |
| --- | --- |
| ![flyer](/artwork/covers/zigzagb.webp) | ![cabinet](/artwork/media/cabinets/zigzagb.webp) |

## The machine

| CPU | Type | Clock | Mapped ranges |
| --- | --- | --- | --- |
| `maincpu` | Z80 | 3.072 MHz | 18 |

- **Sound:** stream @ 0.048 MHz
- **Screen:** 768×224 @ 60.61 Hz · rotated 90°

### ROM chips

| Region | Chip | Offset | Size | CRC |
| --- | --- | --- | --- | --- |
| `maincpu` | `zz_d1.7l` | 0x0 | 0x1000 | `8cc08d81` |
| `maincpu` | `zz_d2.7k` | 0x1000 | 0x1000 | `326d8d45` |
| `maincpu` | `zz_d4.7f` | 0x2000 | 0x1000 | `a94ed92a` |
| `maincpu` | `zz_d3.7h` | 0x3000 | 0x1000 | `ce5e7a00` |
| `gfx1` | `zz_6.1h` | 0x0 | 0x800 | `780c162a` |
| `gfx1` | `zz_5.1k` | 0x800 | 0x800 | `f3cdfec5` |
| `gfx2` | `zz_6.1h` | 0x0 | 0x800 | `780c162a` |
| `gfx2` | `zz_5.1k` | 0x800 | 0x800 | `f3cdfec5` |
| `proms` | `zzbpr_e9.bin` | 0x0 | 0x20 | `aa486dd0` |

## Controls

| Key | Function | Port | Bit |
| --- | --- | --- | --- |
| 5 | coin1 | `IN0` | 0x1 |
| Left | joystick left | `IN0` | 0x4 |
| Right | joystick right | `IN0` | 0x8 |
| Space / X | button1 | `IN0` | 0x10 |
| Up | joystick up | `IN0` | 0x20 |
| Down | joystick down | `IN0` | 0x40 |
| 1 | start1 | `IN1` | 0x1 |
| 2 | start2 | `IN1` | 0x2 |

## DIP switches (factory defaults)

| Setting | Port | Mask | Default |
| --- | --- | --- | --- |
| Coinage | `IN1` | 0xc0 | 0x0 |
| Lives | `IN2` | 0x1 | 0x0 |
| Cabinet | `IN2` | 0x2 | 0x2 |
| Bonus Life | `IN2` | 0xc | 0x0 |

## The MAME driver — the people who reverse-engineered it

- **Driver source:** `src/mame/galaxian/galaxian.cpp`
- **Written by:** Aaron Giles, Couriersud, Stephane Humbert, Robbbert
- **License:** BSD-3-Clause
- **Credited by MAMEDEV:** Robbbert (driver header); Aaron Giles (driver header); Couriersud (driver header); Stephane Humbert (driver header); ClawGrip (33 release notes); Recreativas.org (15 release notes); Steven Coomber (9 release notes); Victor Fernandez (City Game) (5 release notes); Juan Romero (4 release notes); Luis Arrufat (4 release notes); Tafoid (3 release notes); AJR (2 release notes); Arcadedealer aka Edgar Solé aka Dios (2 release notes); David Haywood (2 release notes); Devin Acker (2 release notes); Retromaniacs (2 release notes); Ricardo - Factory Arcade (2 release notes); Steve Coomber (2 release notes); Vas Crabb (2 release notes); Arcade Planet (1 release note); Arnaldo Lopes (1 release note); David Bosque (1 release note); Francisco Javier Muñoz Calero (1 release note); GoldS_TCRF (1 release note); hap (1 release note); Ivan Vangelista (1 release note); Javier Alonso (1 release note); jkburks (1 release note); johnmcallister (1 release note); Jordi Tuells (1 release note); Jorge Silva (1 release note); MetalGod (1 release note); Osso (1 release note); Rubén Casaña (1 release note); scoomby (1 release note); sjy96525 (1 release note)
- **Credit source:** MAME driver header (copyright-holders) and MAMEDEV release notes, release notes 0.100–0.289
- **Commit activity:** 659 commits by 49 commit authors, 2007–2026 (git log --follow over the driver file at MAME f34f02505e32; not a statement of authorship)

## The story

Zig Zag is a 1982 unlicensed reworking of Namco's Dig Dug, credited on screen
to LAX. This set is not merely a renamed Dig Dug ROM: it was rewritten for a
modified Moon Cresta/Galaxian-style board with one Z80 and one AY-8910.

The rules changed with the hardware. The pump is gone, enemies are defeated at
close range, and a temporary pickaxe power-up speeds digging. Community
catalogs also record the missing vegetable bonuses and a round-99 overflow or
kill screen. The result is recognisably inspired by Dig Dug but behaves like
its own compact conversion.

### Hardware and copy protection
MAME models two 4 KiB program windows. Zig Zag can exchange the second and
third program ROMs while running; the MAME driver explicitly describes this as
copy protection. It is bank switching, not encrypted Z80 opcodes.

The graphics packaging is unusual too. Each physical graphics ROM contains two
halves. MAME selects one half for characters and continues into the other half
for sprites, then uses the Pac-Man-bootleg graphics decode rather than the base
Galaxian table. The board also has two sprite generators.

### Surviving hardware and art
Zig Zag appears to have circulated as a pirate conversion kit rather than a
standardised dedicated cabinet. That is why no verified factory flyer or
cabinet design is known. Surviving cabinets should be described as conversions,
not as proof of an original production cabinet.

A surviving instruction card is preserved in the official MAME artwork
archive. The archive credits TheGuru for scanning the card and Mr. Do for
cleaning it and producing the MAME layout.

A documented PCB repair found a board whose video side largely follows
Galaxian while the other half is substantially redesigned. The repairer found
no complete schematic set, which helps explain why preservation depends on
MAME source, surviving boards, photographs and community catalogs.

### Sources
MAME 0.288 source: src/mame/galaxian/galaxian.cpp, galaxian.h and galaxian_v.cpp
LaunchBox Games Database: https://gamesdb.launchbox-app.com/games/details/133522-zig-zag
Museum of the Game, Dig Dug: https://www.arcade-museum.com/Videogame/dig-dug
Jalmis Zig Zag PCB repair log: https://wp.jalmis.se/category/arcade-games/zig-zag/
progetto-SNAPS cabinet and artwork catalogs: https://www.progettosnaps.net/
MAME artwork archive (TheGuru / Mr. Do): https://archive.org/download/artwork_202505/zigzagb.zip
Gaming History: https://www.arcade-history.com/?id=3252

*Curated from the preservation sources cited in the story.*

---

*Generated by [mamekit](https://github.com/benbruscella/mamekit) from the knowledge graph of MAME driver `galaxian`. Play it at [../../../app/arcade/zigzagb/](../../../app/arcade/zigzagb/) or [explore the knowledge graph](viewer.html).*
