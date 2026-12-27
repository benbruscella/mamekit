# Teenage Mutant Ninja Turtles (World 4 Players, version X)

**Konami · 1989** — transpiled from the MAME driver `src/mame/konami/tmnt.cpp` by mamekit.

![marquee](/artwork/media/marquees/tmnt.webp)

| Cover | Cabinet |
| --- | --- |
| ![flyer](/artwork/covers/tmnt.webp) | ![cabinet](/artwork/media/cabinets/tmnt.webp) |

## The machine

| CPU | Type | Clock | Mapped ranges |
| --- | --- | --- | --- |
| `maincpu` | M68000 | 8.000 MHz | 16 |
| `audiocpu` | Z80 | 3.580 MHz | 9 |

- **Sound:** stream @ 0.048 MHz
- **Screen:** 320×224 @ 59.19 Hz

### ROM chips

| Region | Chip | Offset | Size | CRC |
| --- | --- | --- | --- | --- |
| `maincpu` | `963-x23.j17` | 0x0 | 0x20000 | `a9549004` |
| `maincpu` | `963-x24.k17` | 0x1 | 0x20000 | `e5cc9067` |
| `maincpu` | `963-x21.j15` | 0x40000 | 0x10000 | `5789cf92` |
| `maincpu` | `963-x22.k15` | 0x40001 | 0x10000 | `0a74e277` |
| `audiocpu` | `963e20.g13` | 0x0 | 0x8000 | `1692a6d6` |
| `k052109` | `963a28.h27` | 0x0 | 0x80000 | `db4769a8` |
| `k052109` | `963a29.k27` | 0x2 | 0x80000 | `8069cd2e` |
| `k051960` | `963a17.h4` | 0x0 | 0x80000 | `b5239a44` |
| `k051960` | `963a15.k4` | 0x2 | 0x80000 | `1f324eed` |
| `k051960` | `963a18.h6` | 0x100000 | 0x80000 | `dd51adef` |
| `k051960` | `963a16.k6` | 0x100002 | 0x80000 | `d4bd9984` |
| `proms` | `963a30.g7` | 0x0 | 0x100 | `abd82680` |
| `proms` | `963a31.g19` | 0x100 | 0x100 | `f8004a1c` |
| `k007232` | `963a26.c13` | 0x0 | 0x20000 | `e2ac3063` |
| `upd` | `963a27.d18` | 0x0 | 0x20000 | `2dfd674b` |
| `title` | `963a25.d5` | 0x0 | 0x80000 | `fca078c7` |

## Controls

| Key | Function | Port | Bit |
| --- | --- | --- | --- |
| 5 | coin1 | `COINS` | 0x1 |
| 6 | coin2 | `COINS` | 0x2 |
| 9 | service1 | `COINS` | 0x10 |
| 8 | service2 | `COINS` | 0x20 |
| 7 | service3 | `COINS` | 0x40 |
| 0 | service4 | `COINS` | 0x80 |
| Left | joystick left | `P1` | 0x1 |
| Right | joystick right | `P1` | 0x2 |
| Up | joystick up | `P1` | 0x4 |
| Down | joystick down | `P1` | 0x8 |
| Space / X | button1 | `P1` | 0x10 |
| Z | button2 | `P1` | 0x20 |

## DIP switches (factory defaults)

| Setting | Port | Mask | Default |
| --- | --- | --- | --- |
| Coinage | `DSW1` | 0xf | 0xf |
| Unused | `DSW1` | 0x10 | 0x10 |
| Unused | `DSW1` | 0x20 | 0x20 |
| Unused | `DSW1` | 0x40 | 0x40 |
| Unused | `DSW1` | 0x80 | 0x80 |
| Lives | `DSW2` | 0x3 | 0x2 |
| Unused | `DSW2` | 0x4 | 0x4 |
| Unused | `DSW2` | 0x8 | 0x8 |
| Unused | `DSW2` | 0x10 | 0x10 |
| Difficulty | `DSW2` | 0x60 | 0x40 |
| Demo Sounds | `DSW2` | 0x80 | 0x0 |
| Flip Screen | `DSW3` | 0x1 | 0x1 |
| Unused | `DSW3` | 0x2 | 0x2 |
| Service Mode | `DSW3` | 0x4 | 0x4 |
| Unused | `DSW3` | 0x8 | 0x8 |

## The MAME driver — the people who reverse-engineered it

- **Driver source:** `src/mame/konami/tmnt.cpp`
- **Written by:** Nicola Salmoria
- **License:** BSD-3-Clause
- **Credited by MAMEDEV:** Nicola Salmoria (driver header); Aaron Giles (2 release notes); Alex Jackson (1 release note); Angelo Salese (1 release note); sjy96525 (1 release note); Tafoid (1 release note)
- **Credit source:** MAME driver header (copyright-holders) and MAMEDEV release notes, release notes 0.100–0.289
- **Commit activity:** 353 commits by 42 commit authors, 2007–2026 (git log --follow over the driver file at MAME f34f02505e32; not a statement of authorship)

## The story

Arcade Video game published 37 years ago:

Teenage Mutant Ninja Turtles (c) 1989 Konami.

Export release. Game developed in Japan. For more information about the game itself please see the original Japanese release entry; "Teenage Mutant Ninja Turtles - Super Kame Ninja [Model GX963]".

### Technical
Game ID: GX963

Players: 4
Control: 8-way joystick
Buttons: 2 (JUMP, ATTACK)

### Trivia
Teenage Mutant Ninja Turtles was released in October 1989.

The US and European releases of the game had an exploit involving an enemy's projectiles, attacking them would make farming for points very easy, so the Japanese release removed any points given from attacking a projectile.

### Staff
Cabinet Graphic Design: Don Marshall

### Ports
The Famicom/NES port of the game was changed to accommodate for the console's limitations and other minor changes. Two extra stages were added. Another minor change is Raphael's special attack matched every other turtle.

* CONSOLES:
[US] Nintendo NES (dec.1990) "Teenage Mutant Ninja Turtles II - The Arcade Game [Model NES-2N-USA]" 
[JP] Nintendo Famicom (dec.7, 1990) "Teenage Mutant Ninja Turtles [Model RC853]" 
[US] Nintendo GameCube (oct.19, 2004) "Teenage Mutant Ninja Turtles II - Battle Nexus [Model DOL-GNIE-USA]" : as a bonus game
[US] [JP] Microsoft XBOX 360 [XBLA] (mar.14, 2007) 

* COMPUTERS:
Atari ST (1991) "Teenage Mutant Ninja Turtles 2" 
[US] PC [MS-DOS] (1992) "Teenage Mutant Ninja Turtles - The Arcade Game"

### Series
1. Teenage Mutant Ninja Turtles (1989)
2. Teenage Mutant Ninja Turtles - Turtles in Time (1991)

### Contribute
Edit this entry: https://www.arcade-history.com/game/2854/?o=2

*Story courtesy of Gaming History (arcade-history.com).*

---

*Generated by [mamekit](https://github.com/benbruscella/mamekit) from the knowledge graph of MAME driver `tmnt`. Play it at [../../../app/arcade/tmnt/](../../../app/arcade/tmnt/) or [explore the knowledge graph](viewer.html).*
