# Paperboy (rev 3)

**Atari Games · 1984** — transpiled from the MAME driver `src/mame/atari/atarisy2.cpp` by mamekit.

![marquee](/artwork/media/marquees/paperboy.webp)

| Cover | Cabinet |
| --- | --- |
| ![flyer](/artwork/covers/paperboy.webp) | ![cabinet](/artwork/media/cabinets/paperboy.webp) |

## The machine

| CPU | Type | Clock | Mapped ranges |
| --- | --- | --- | --- |
| `maincpu` | T11 | 10.000 MHz | 24 |
| `audiocpu` | M6502 | 1.790 MHz | 17 |

- **Sound:** stream @ 0.048 MHz
- **Screen:** 512×384 @ 60.10 Hz

### ROM chips

| Region | Chip | Offset | Size | CRC |
| --- | --- | --- | --- | --- |
| `maincpu` | `cpu_l07.rv3` | 0x8000 | 0x4000 | `4024bb9b` |
| `maincpu` | `cpu_n07.rv3` | 0x8001 | 0x4000 | `0260901a` |
| `maincpu` | `cpu_f06.rv2` | 0x10000 | 0x4000 | `3fea86ac` |
| `maincpu` | `cpu_n06.rv2` | 0x10001 | 0x4000 | `711b17ba` |
| `maincpu` | `cpu_j06.rv1` | 0x30000 | 0x4000 | `a754b12d` |
| `maincpu` | `cpu_p06.rv1` | 0x30001 | 0x4000 | `89a1ff9c` |
| `maincpu` | `cpu_k06.rv1` | 0x50000 | 0x4000 | `290bb034` |
| `maincpu` | `cpu_r06.rv1` | 0x50001 | 0x4000 | `826993de` |
| `maincpu` | `cpu_l06.rv2` | 0x70000 | 0x4000 | `8a754466` |
| `maincpu` | `cpu_s06.rv2` | 0x70001 | 0x4000 | `224209f9` |
| `audiocpu` | `cpu_a02.rv3` | 0x4000 | 0x4000 | `ba251bc4` |
| `audiocpu` | `cpu_b02.rv2` | 0x8000 | 0x4000 | `e4e7a8b9` |
| `audiocpu` | `cpu_c02.rv2` | 0xc000 | 0x4000 | `d44c2aa2` |
| `tiles` | `vid_a06.rv1` | 0x0 | 0x8000 | `b32ffddf` |
| `tiles` | `vid_b06.rv1` | 0xc000 | 0x4000 | `301b849d` |
| `tiles` | `vid_c06.rv1` | 0x10000 | 0x8000 | `7bb59d68` |
| `tiles` | `vid_d06.rv1` | 0x1c000 | 0x4000 | `1a1d4ba8` |
| `sprites` | `vid_l06.rv1` | 0x0 | 0x8000 | `067ef202` |
| `sprites` | `vid_k06.rv1` | 0x8000 | 0x8000 | `76b977c4` |
| `sprites` | `vid_j06.rv1` | 0x10000 | 0x8000 | `2a3cc8d0` |
| `sprites` | `vid_h06.rv1` | 0x18000 | 0x8000 | `6763a321` |
| `sprites` | `vid_s06.rv1` | 0x20000 | 0x8000 | `0a321b7b` |
| `sprites` | `vid_p06.rv1` | 0x28000 | 0x8000 | `5bd089ee` |
| `sprites` | `vid_n06.rv1` | 0x30000 | 0x8000 | `c34a517d` |
| `sprites` | `vid_m06.rv1` | 0x38000 | 0x8000 | `df723956` |
| `chars` | `vid_t06.rv1` | 0x0 | 0x2000 | `60d7aebb` |
| `eeprom` | `paperboy-eeprom.bin` | 0x0 | 0x200 | `756b90cc` |

## Controls

| Key | Function | Port | Bit |
| --- | --- | --- | --- |
| Z | button2 | `IN0` | 0x40 |
| Space / X | button1 | `IN0` | 0x80 |
| 9 | service1 | `IN1` | 0x20 |
| 5 | coin1 | `IN1` | 0x40 |
| 6 | coin2 | `IN1` | 0x80 |
| Left | ad stick x left | `ADC0` | 0xff |
| Right | ad stick x right | `ADC0` | 0xff |
| Up | ad stick y up | `ADC1` | 0xff |
| Down | ad stick y down | `ADC1` | 0xff |

## DIP switches (factory defaults)

| Setting | Port | Mask | Default |
| --- | --- | --- | --- |
| Service Mode | `IN0` | 0x8000 | 0x8000 |
| Coinage | `DSW0` | 0x3 | 0x0 |
| Right Coin | `DSW0` | 0xc | 0x0 |
| Left Coin | `DSW0` | 0x10 | 0x0 |
| Bonus Coins | `DSW0` | 0xe0 | 0x0 |
| Difficulty | `DSW1` | 0x3 | 0x0 |
| Bonus Life | `DSW1` | 0xc | 0x0 |
| Lives | `DSW1` | 0x30 | 0x0 |
| Unused | `DSW1` | 0x40 | 0x40 |
| Unused | `DSW1` | 0x80 | 0x80 |

## The MAME driver — the people who reverse-engineered it

- **Driver source:** `src/mame/atari/atarisy2.cpp`
- **Written by:** Aaron Giles
- **License:** BSD-3-Clause
- **Credited by MAMEDEV:** Aaron Giles (driver header); Alex Jackson (3 release notes); hap (1 release note); Osso (1 release note)
- **Credit source:** MAME driver header (copyright-holders) and MAMEDEV release notes, release notes 0.100–0.289
- **Commit activity:** 252 commits by 32 commit authors, 2007–2026 (git log --follow over the driver file at MAME f34f02505e32; not a statement of authorship)

## The story

Arcade Video game published 41 years ago:

Paperboy (c) 1985 Atari Games.

Paperboy is a one or two-player game in which the objective is to deliver Newspapers to the Paperboy's customers from Monday through to Sunday. 

Each game begins with ten customers and ten non-customers. Paperboy's customers live in the brightly coloured houses, while non-customers live in dark coloured houses. To deliver to a customer, the player must throw a paper either into the customer's mailbox, or onto their front porch. Failure to deliver a paper to a customer results in the loss of that customer for the next day. Any damage done to a customer's property also results in the loss of that customer. Losing all ten of Paperboy's customers will get him fired and the game is over. However, on any day in which all customers have their papers successfully delivered, one of the non-customers will re-subscribe.

Non-customers' houses and yards are loaded with targets at which to throw your extra papers (windows, lamps, statues, etc.). Hitting these targets earns points for the "Breakage Bonus", which is displayed at the top center of the screen. The total Breakage Bonus is awarded to the player at the end of each day (or at the end of the game-whichever comes first). 

If Paperboy loses a customer, that customer's house will be dark coloured the next day. As a non-subscriber, this house now presents more targets at which to throw newspapers for building up the Breakage Bonus. At the start of each day, a map of Paperboy's route is displayed to indicate subscriber and non-subscriber houses. This helps to remind players of what customers they may have lost on the previous day and the location of remaining customers. 

Paperboy can carry a maximum of ten papers at a time, but can restock his supply by riding over paper bundles placed here and there on his route. A paper supply indicator is displayed underneath the player's score. 

While making his deliveries, Paperboy must avoid collisions with all stationary objects and other characters moving about the neighborhood. To avoid collisions, Paperboy can ride his bike anywhere - on the sidewalk, in the street, or into front yards. A collision with anything results in the loss of a life. 

In addition to the obstacles, non-subscribers are hostile towards Paperboy and will attack him and try to knock him down. If Paperboy damages a subscriber's property, that character may also attack. So the more customers that are lost, the more hostile the neighborhood becomes toward Paperboy. 

At the end of each delivery day, players have a chance to sharpen their skills by guiding Paperboy through the Paperboy Training Grounds. This obstacle course is filled with various targets at which to throw newspaper, as well as ramp jumps to be negotiated. This is a bonus round and no lives are lost for failing to reach the finish line.

### Technical
Game ID : 136034

Runs on the "Atari System 2" hardware.

Players: 2
Control: Bicycle handlebars
Buttons: 2 (one on each side of the handlebars, for throwing papers)

### Trivia
Even if the title screen says 1984, Paperboy was released in April 1985.

3,442 units were produced. The selling price was $2,495.

On Monday, June 30, 1986; Mr. Mark Caesar and Mr. Robin Hallingstad filed a suit against Atari Games Corp. for $1 million plus profits alleging that the company stole the idea for a video game that was marketed by the name of PAPERBOY. The boys had submitted to Atari a detailed proposal for a similar game in July 1983.

After a score of 10,000,000 or more is achieved, the initial in the top 10 ranking merges with the score to produce a truly impressive score display. For example, if you had top score at 10,000,000, this would appear as '110000000'.

The default high score screen of "Cyberball 2072" features names of many Atari arcade games, including PAPERBOY.

Phil Britt holds the official record for this game ('Grand Slam' score of all three streets combined) with 1,136,435 points.

The main character appears on the 2012 animation movie "Wreck-It Ralph" from Walt Disney Animation Studios.

### Tips and tricks
1) Be careful not to move too slowly - swarms of bees or nasty whirlwinds may come to push you along.
2) Develop skill in maneuvering in and out of tight situations using the handlebar control.
3) Build up your Breakage Bonus by riding over flowers in non-subscribers' yards.
4) Some players prefer to lose many of their customers so they can do more 'trashing'. Others like to try for Perfect Deliveries. See which strategy scores highest for you.
5) Try hitting characters with papers - you might be pleased with the results!
6) Dirt piles in the streets can be used for making jumps, which will also score points

### Staff
Programmer : John Salwitz
Artist : Dave Ralston
Hardware Designer : Doug Snyder
Project Coordinator : Russell Dawe (Rusty Dawe)
Technician : Linda Sinkovic
Sound Designers : Hal Canon, Earl Vickers
Mechanical Engineer : Milt Loper
Animator : Will Noble

### Ports
* CONSOLES:
[US] Atari 7800 : Unreleased prototype
[US] Nintendo NES (dec.1988) "Paperboy [Model NES-PY]" 
[EU] Sega Master System (1990) "Paperboy [Model 5008]" 
[US] Sega Master System (1990) "Paperboy [Model 5121]" 
[EU] Nintendo NES (oct.26, 1990) 
[US] Sega Genesis (1991) 
[EU] Sega Mega Drive (1991) 
[JP] Nintendo Famicom (jan.30, 1991) "Paperboy [Model ALT-7B]" 
[JP] Sega Mega Drive (june.26, 1992) "Paperboy [Model T-48043]" 
[BR] Sega Master System (1992) by Tec Toy 
[US] Sony PlayStation "Paperboy [Model SLUS-00848]" : Unreleased 
[US] Sony PlayStation (dec.31, 1997) "Arcade's Greatest Hits - The Atari Collection 2 [Model SLUS-00449]" 
[EU] Sony PlayStation (june.1998) "Arcade's Greatest Hits - The Atari Collection 2 [Model SLES-00712]" 
[US] Nintendo 64 (oct.31, 1999) "Paperboy [Model NUS-NYPE-USA]" 
[EU] Nintendo 64 (mar.2000) "Paperboy [Model NUS-NYPP-EUR]" 
[US] Sega Dreamcast (nov.15, 2001) "Midway's Greatest Arcade Hits Vol. 2 [Model T-9714N]" 
[US] Sony PS2 (nov.18, 2003) "Midway Arcade Treasures [Model SLUS-20801]" 
[US] Microsoft XBOX (nov.24, 2003) "Midway Arcade Treasures" 
[US] Nintendo GameCube (dec.18, 2003) "Midway Arcade Treasures [Model DOL-GAKE-USA]" 
[EU] Microsoft XBOX (feb.6, 2004) "Midway Arcade Treasures" 
[EU] Sony PS2 (feb.6, 2004) "Midway Arcade Treasures [Model SLES-51927]" 
[US] [EU] [JP] Microsoft XBOX 360 [XBLA] (feb.14, 2007): Retired in 2010.

* HANDHELDS: 
[US] Atari Lynx (1990) "Paperboy [Model PA2041]" 
[EU] Nintendo Game Boy (1990) "Paperboy [Model DMG-MP-EUR]" 
[UK] Nintendo Game Boy (1990) "Paperboy [Model DMG-MP-UKV]" 
[US] Nintendo Game Boy (jul.1990) "Paperboy [Model DMG-MP-USA]" 
[US] [EU] Sega Game Gear (1992)
[EU] Nintendo Game Boy Color (1999) "Paperboy [Model CGB-AYPP-EUR]" 
[US] Nintendo Game Boy Color (1999) "Paperboy [Model CGB-AYPE-USA]" 
[US] Nintendo GBA (aug.21, 2005) "2 Games in One! Paperboy + Rampage [Model AGB-B6BE-USA]" 
[EU] Nintendo GBA (sept.16, 2005) "2 Games in One! Paperboy + Rampage [Model AGB-B6BP]" 
[US] Sony PSP (dec.13, 2005) "Midway Arcade Treasures Extended Play [Model ULUS-10059]" 
[EU] Sony PSP (feb.24, 2006) "Midway Arcade Treasures Extended Play [Model ULES-00180]" 

* COMPUTERS:
[EU] BBC Micro (1984) 
[US] Tandy Color Computer (1985) "Paper Route" 
[US]Commodore 16 (1986)
[EU] Sinclair ZX Spectrum (1986)
[US] [EU] Commodore C64 (1986)
[EU] Amstrad CPC (1986) by Elite Systems
[US] PC [MS-DOS, 5.25"] (1988)
Apple IIGS (1988)
[US] Atari ST (1988) 
[EU] Amstrad CPC (1989) "12 Top Amstrad Hits" 
[EU] Commodore Amiga (1989) 
[US] PC [MS Windows, CD-ROM] (jan.1, 1999) "Arcade's Greatest Hits - The Atari Collection 2" 
[US] PC [MS Windows, CD-ROM] (aug.27, 2004) "Midway Arcade Treasures" 
[EU] PC [MS Windows, CD-ROM] (nov.23, 2004) "Midway Arcade Treasures" 

* OTHERS:
[US] Tiger Handheld LCD Game (1988) 
[US] Mobile Phones (june.11, 2006) 
[US] BlackBerry (nov.30, 2009) "Paperboy [Model 4704]" 
[US] Apple iPhone/iPod (dec.18, 2009) "Paperboy [Model 339779244]" 
[US] Apple iPhone/iPod (jan.27, 2010) "Paperboy ES [Model 351632756]" 
[US] Apple iPhone/iPod (feb.3, 2010) "Paperboy Classic [Model 345105800]" 
[US] Apple iPhone/iPod (nov.4, 2010) "Paperboy: Special Delivery [Model 388964792]"

### Series
1. Paperboy (1984)
2. Paperboy II (1992, Sega Genesis)
3. Paperboy (1999, Nintendo 64)

### Contribute
Edit this entry: https://www.arcade-history.com/game/1935/?o=2

*Story courtesy of Gaming History (arcade-history.com).*

---

*Generated by [mamekit](https://github.com/benbruscella/mamekit) from the knowledge graph of MAME driver `atarisy2`. Play it at [../../../app/arcade/paperboy/](../../../app/arcade/paperboy/) or [explore the knowledge graph](viewer.html).*
