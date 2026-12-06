# Moon Cresta (Nichibutsu)

**Nichibutsu · 1980** — transpiled from the MAME driver `src/mame/galaxian/galaxian.cpp` by mamekit.

![marquee](/artwork/media/marquees/mooncrst.webp)

| Cover | Cabinet |
| --- | --- |
| ![flyer](/artwork/covers/mooncrst.webp) | ![cabinet](/artwork/media/cabinets/mooncrst.webp) |

## The machine

| CPU | Type | Clock | Mapped ranges |
| --- | --- | --- | --- |
| `maincpu` | Z80 | 3.072 MHz | 17 |

- **Sound:** stream @ 0.048 MHz
- **Screen:** 768×224 @ 60.61 Hz · rotated 90°

### ROM chips

| Region | Chip | Offset | Size | CRC |
| --- | --- | --- | --- | --- |
| `maincpu` | `mc1` | 0x0 | 0x800 | `7d954a7a` |
| `maincpu` | `mc2` | 0x800 | 0x800 | `44bb7cfa` |
| `maincpu` | `mc3` | 0x1000 | 0x800 | `9c412104` |
| `maincpu` | `mc4` | 0x1800 | 0x800 | `7e9b1ab5` |
| `maincpu` | `mc5.7r` | 0x2000 | 0x800 | `16c759af` |
| `maincpu` | `mc6.8d` | 0x2800 | 0x800 | `69bcafdb` |
| `maincpu` | `mc7.8e` | 0x3000 | 0x800 | `b50dbc46` |
| `maincpu` | `mc8` | 0x3800 | 0x800 | `18ca312b` |
| `gfx1` | `mcs_b` | 0x0 | 0x800 | `fb0f1f81` |
| `gfx1` | `mcs_d` | 0x800 | 0x800 | `13932a15` |
| `gfx1` | `mcs_a` | 0x1000 | 0x800 | `631ebb5a` |
| `gfx1` | `mcs_c` | 0x1800 | 0x800 | `24cfd145` |
| `proms` | `mmi6331.6l` | 0x0 | 0x20 | `6a0c7d87` |

## Controls

| Key | Function | Port | Bit |
| --- | --- | --- | --- |
| 5 | coin1 | `IN0` | 0x1 |
| 6 | coin2 | `IN0` | 0x2 |
| Left | joystick left | `IN0` | 0x4 |
| Right | joystick right | `IN0` | 0x8 |
| Space / X | button1 | `IN0` | 0x10 |
| 1 | start1 | `IN1` | 0x1 |
| 2 | start2 | `IN1` | 0x2 |

## DIP switches (factory defaults)

| Setting | Port | Mask | Default |
| --- | --- | --- | --- |
| Cabinet | `IN0` | 0x20 | 0x0 |
| Bonus Life | `IN1` | 0x40 | 0x0 |
| Language | `IN1` | 0x80 | 0x80 |
| Coin A | `IN2` | 0x3 | 0x0 |
| Coin B | `IN2` | 0xc | 0x0 |

## The MAME driver — the people who reverse-engineered it

- **Driver source:** `src/mame/galaxian/galaxian.cpp`
- **Written by:** Aaron Giles, Couriersud, Stephane Humbert, Robbbert
- **License:** BSD-3-Clause
- **Credited by MAMEDEV:** Robbbert (driver header); Couriersud (driver header); Aaron Giles (driver header); Stephane Humbert (driver header); ClawGrip (33 release notes); Recreativas.org (15 release notes); Steven Coomber (9 release notes); Victor Fernandez (City Game) (5 release notes); Juan Romero (4 release notes); Luis Arrufat (4 release notes); Tafoid (3 release notes); Arcadedealer aka Edgar Solé aka Dios (2 release notes); David Haywood (2 release notes); Devin Acker (2 release notes); Retromaniacs (2 release notes); Ricardo - Factory Arcade (2 release notes); Steve Coomber (2 release notes); Vas Crabb (2 release notes); AJR (1 release note); Arcade Planet (1 release note); Arnaldo Lopes (1 release note); David Bosque (1 release note); Francisco Javier Muñoz Calero (1 release note); GoldS_TCRF (1 release note); hap (1 release note); Ivan Vangelista (1 release note); Javier Alonso (1 release note); jkburks (1 release note); johnmcallister (1 release note); Jordi Tuells (1 release note); Jorge Silva (1 release note); MetalGod (1 release note); Osso (1 release note); Rubén Casaña (1 release note); scoomby (1 release note); sjy96525 (1 release note)
- **Credit source:** MAME driver header (copyright-holders) and MAMEDEV release notes, release notes 0.100–0.289
- **Commit activity:** 659 commits by 49 commit authors, 2007–2026 (git log --follow over the driver file at MAME f34f02505e32; not a statement of authorship)

## The story

Arcade Video game published 46 years ago:

Moon Cresta (c) 1980 Nichibutsu

Moon Cresta is a single screen shoot-em-up with the player controlling an armed ship that moves horizontally along the bottom of the screen and must use their ship to destroy waves of attacking aliens. 

The player begins the game with a small ship armed with a single laser cannon. Upon successful completion of the first four waves of alien attacks, the player's ship will be able to dock with the next 'stage' of fighter ship, although the docking procedure must be completed within a set time. This larger, two-stage ship has increased fire power (three lasers).

After successfully clearing a further two alien waves and surviving a meteor shower, the two-stage ship will be able to dock with the third and final piece, giving the player the largest and most powerful ship, which is now armed with five lasers. Bonus points are awarded depending on how quickly the docking procedures are completed.

If the multi-stage ship is hit, the player continues with whatever stages remain. If players achieve a score of 30,000, they are awarded a free game and their score continues to accumulate.

Upon completion of the first eight screens, the player's ship will revert back to its small, single-stage incarnation and the game begins again with an increased level of difficulty.

### Technical
Model MCA-5001 (Upright)

Main CPU : Zilog Z80 (@ 3.072 Mhz)
Sound Chips : Tone generator & discrete circuits

Screen orientation : Vertical
Video resolution : 224 x 256 pixels
Screen refresh : 60.61 Hz
Palette colors : 98

Players : 2
Control : 2-way joystick (RIGHT and LEFT)
Buttons : 1 (FIRE/THRUST)

### Trivia
Moon Cresta was released on June 1, 1980 in Japan.

Marcus McHaffie holds the official record for this game with 153,490 points.

### Scoring
Scoring in this game is relatively simple. Each alien (except meteors and arrows) come in two different colors for each screen.
Eyes (Break in half) : 50 points
Eyes (Destroy other half) : 100 points
Flies : 30 points
Birds : 60 points
Fireballs : 200 points
Arrow Ships : 100 points

Docking is a big way to increase your score. You get the time remaining from 30 seconds multiplied by 100 for your docking bonus.

### Tips and tricks
* When you start the game, all three stages of your ship will come from the bottom of the screen. After going halfway up, the ship on top separates from the other 2 and it settles onto the bottom of the screen ready for battle.

* Remember, you can only keep one set of shots in the 'air' at one time. This means you need to plan your shots out so you don't end up with a lot of misses when the aliens decided to come after your ship.

* In the later screens, the aliens start moving much quicker and you have to be on your toes to keep up with them and avoid being taken out.

* Although the aliens do not fire, they still can cause a lot of hate and discontent by their wild maneuvering. There is no real safe place on the screen from the aliens since they go into the lower corners of the screen, reappear from the bottom after they have apparently 'left' the screen, or just appear right above your ship.

* In the earlier waves, you have to split apart 2 eyes before the rest automatically split and come after your ship. In the later screens, the eyes automatically split upon entering the screen. That means eight instead of four aliens you have to deal with.

* If you manage to dock all three ships together, you will have a lot of firepower (5 shots at once) to send out. Here are some ways, unfortunately, you can lose ships and what ships are lost :
1) Besides the aliens, docking is the second way people lose a lot of ships. The only ship destroyed is the ship attempting to dock.
2) If an alien hits any part of your ships (if all stages are joined), only the stage hit is lost. This can create an amusing circumstance if you lose stage II and you only have stages I and III to fight with.

* Don't worry if you lose Stage I early in the game. One has to be very skilled to fight four screens with Stage I. Stage II is the best stage to fight with. It is a small target plus it has enough firepower to defend itself. Stage III on the other hand, is just a lumbering junkyard. The lasers are too spread out to do much good plus there is a very wide-open area in the middle for aliens to hit.

* The bird stages present the most challenge of the aliens. They appear and disappear at will. Sometimes they will appear right next to your ship so on these stages, be extra alert. If you see one disappear and don't hear the familiar bird chirp of it reappearing, assume it is on the screen somewhere still.

* The best place to 'hide' during the fireball stage is in the lower right corner. The fireballs will not hit your ship in this corner. You can do hit and runs by moving your ship out, shooting at a fireball, then going back to the corner again.

* During the arrow screen, the aliens will hover around the top, then turn into arrows and attempt to ram your ship. In the later screens, they won't even hover but just try to ram your ship.

* Your goal is to make it to 30,000 points so you can have a fresh ship waiting in case you lose all the stages of your present ship.

* Docking isn't that hard to do. After finishing off a wave just before the docking stage, try to center your ship on the screen. That way, all you have to do is move that ship left or right to successfully dock. You want to avoid using the thrusters unless your ship is in extreme peril. The docking bonus can be the most amount of points you score in the game. If you happen to miss a dock, then you will continue the next set of screens with the ship that failed to dock.

### Staff
Moon Cresta was developed by game developer company Jorudan.

Designed & programmed by : Shigeki Fujiwara

### Ports
* CONSOLES:
[JP] Nintendo Super Famicom (may.26, 1995) "Nichibutsu Arcade Classics [Model SHVC-AACJ-JPN]" 
[JP] Sony PlayStation (dec.29, 1995) "Nichibutsu Arcade Classics [Model SLPS-00184]"
[JP] Sony PS2 (jul.21, 2005) "Moon Cresta [Oretachi Geasen Zoku] [Model SLPM-62645]" 
Nintendo Wii [Virtual Console Arcade] [JP] (mar.9, 2010) 
[JP] Sony PS4 [PSN] (aug.26, 2014) "Arcade Archives - Moon Cresta [Model CUSA-00649]" 
Sony PlayStation 4 [PSN] [US] (may.29, 2015) "Arcade Archives - Moon Cresta [Model CUSA-00982]" 
Sony PlayStation 4 [PSN] [AS] (june.12, 2015) "Arcade Archives - Moon Cresta" 
Sony PlayStation 4 [PSN] [EU] [AU] (sept.29, 2015) "Arcade Archives - Moon Cresta [Model CUSA-02669]" 
Sony PlayStation 4 [PSN] [KO] (nov.13, 2015) "Arcade Archives - Moon Cresta [Model CUSA-00649]" 

* COMPUTERS:
Microtan 65 [EU] (1985)
[EU] Sinclair ZX Spectrum (1985)
[US] Commodore C64 [EU] (1985)
BBC B [EU] (1985)
[EU] Amstrad CPC (1986) 
[EU] Commodore C64 (1992) "Classic Arcadia 3"
[EU] Sinclair ZX Spectrum (1992) "Classic Arcadia 3" 
[JP] Sharp X68000 (nov.20, 1992) "Moon Cresta + Terra Cresta [Model DP-3205023]"

### Series
1. Moon Cresta (1980)
2. Terra Cresta (1985)
3. Dangar - Ufo Robo (1986)
4. Terra Force (1987)
5. Terra Cresta II - Mandoraa no Gyakushuu (1992, NEC PC Engine)

### Contribute
Edit this entry: https://www.arcade-history.com/game/1667/?o=2

*Story courtesy of Gaming History (arcade-history.com).*

---

*Generated by [mamekit](https://github.com/benbruscella/mamekit) from the knowledge graph of MAME driver `galaxian`. Play it at [../../../app/arcade/mooncrst/](../../../app/arcade/mooncrst/) or [explore the knowledge graph](viewer.html).*
