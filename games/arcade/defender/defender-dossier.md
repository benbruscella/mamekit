# Defender (Red label)

**Williams · 1980** — transpiled from the MAME driver `src/mame/williams/williams.cpp` by mamekit.

![marquee](/artwork/media/marquees/defender.webp)

| Cover | Cabinet |
| --- | --- |
| ![flyer](/artwork/covers/defender.webp) | ![cabinet](/artwork/media/cabinets/defender.webp) |

## The machine

| CPU | Type | Clock | Mapped ranges |
| --- | --- | --- | --- |
| `maincpu` | MC6809E | 1.000 MHz | 11 |
| `soundcpu` | M6808 | 3.580 MHz | 3 |

- **Sound:** stream @ 0.048 MHz
- **Screen:** 292×240 @ 60.10 Hz

### ROM chips

| Region | Chip | Offset | Size | CRC |
| --- | --- | --- | --- | --- |
| `maincpu` | `defend.1` | 0x0 | 0x800 | `c3e52d7e` |
| `maincpu` | `defend.4` | 0x800 | 0x800 | `9a72348b` |
| `maincpu` | `defend.2` | 0x1000 | 0x1000 | `89b75984` |
| `maincpu` | `defend.3` | 0x2000 | 0x1000 | `94f51e9b` |
| `banked` | `defend.9` | 0x0 | 0x800 | `6870e8a5` |
| `banked` | `defend.12` | 0x800 | 0x800 | `f1f88938` |
| `banked` | `defend.8` | 0x1000 | 0x800 | `b649e306` |
| `banked` | `defend.11` | 0x1800 | 0x800 | `9deaf6d9` |
| `banked` | `defend.7` | 0x2000 | 0x800 | `339e092e` |
| `banked` | `defend.10` | 0x2800 | 0x800 | `a543b167` |
| `banked` | `defend.6` | 0x6000 | 0x800 | `65f4efd1` |
| `soundcpu` | `video_sound_rom_1.ic12` | 0xf800 | 0x800 | `fefd5b48` |
| `proms` | `decoder.2` | 0x0 | 0x200 | `8dd98da5` |
| `proms` | `decoder.3` | 0x200 | 0x200 | `c3f45f70` |

## Controls

| Key | Function | Port | Bit |
| --- | --- | --- | --- |
| X / Space | fire | `IN0` | 0x1 |
| Z | thrust | `IN0` | 0x2 |
| S | smart bomb | `IN0` | 0x4 |
| A | hyperspace | `IN0` | 0x8 |
| 2 | start2 | `IN0` | 0x10 |
| 1 | start1 | `IN0` | 0x20 |
| C | reverse | `IN0` | 0x40 |
| Down | joystick down | `IN0` | 0x80 |
| Up | joystick up | `IN1` | 0x1 |
| 9 | auto up / manual down | `IN2` | 0x1 |
| F2 | advance | `IN2` | 0x2 |
| F3 | high score reset | `IN2` | 0x8 |
| 5 | coin1 | `IN2` | 0x10 |
| 6 | coin2 | `IN2` | 0x20 |

## The MAME driver — the people who reverse-engineered it

- **Driver source:** `src/mame/williams/williams.cpp`
- **Written by:** Aaron Giles
- **License:** BSD-3-Clause
- **Credited by MAMEDEV:** Aaron Giles (driver header); Robbbert (machine); ClawGrip (3 release notes); MajorHavocOnKLOV (2 release notes); Recreativas.org (2 release notes); Asociación Retroclub (1 release note); cam900 (1 release note); hap (1 release note); Ivan Vangelista (1 release note); Juan Romero (1 release note); M.A.S.H. (1 release note); O. Galibert (1 release note); SynaMax (1 release note)
- **Credit source:** MAME driver header (copyright-holders) and MAMEDEV release notes, release notes 0.100–0.289
- **Commit activity:** 291 commits by 42 commit authors, 2007–2026 (git log --follow over the driver file at MAME f34f02505e32; not a statement of authorship)

## The story

Arcade Video game published 46 years ago:

Defender (c) 1980 Williams.

Defender is a legendary sideways-scrolling shoot-em-up - the very first of its genre - in which the aim is to pilot a laser-firing spaceship and protect humanoids stranded on the planet's surface from swarms of alien abductors.

A long-range scanner at the top of the screen shows the positions of both the humanoids and the attacking aliens. The ideal strategy is to shoot down the alien ships before they reach the humanoids. If a humanoid is captured, the alien abductor can still be destroyed, but the player must then catch the falling humanoid and return it to the safety of the planet's surface before it falls to its death.

If an alien is allowed to carry its victim to the very top of the screen, the humanoid will mutate, becoming a permanent part of the alien that captured it. This new and deadly mutation will then immediately join in the alien attack.

The challenge becomes more intense as action progresses. Fighter ships and their mines will soon join the abductors. There are also mother ships that must be destroyed; these are particularly difficult as a direct hit smashes the mother ship into a swarming mass of mini-ships that must also be wiped out. Throughout the entire mission, the player must act quickly or face possible destruction by the cosmic baiter, a fast and dangerous enemy.

Players have two escape options to use as a last resort. The first is the 'smart bomb', which destroys all on-screen enemies. The second option is 'hyperspace', which randomly teleports the player's ship to another part of the level. This is highly risky as it may place the player's ship in a position more dangerous than the one it left.

If all humanoids are successfully abducted, the planet will explode in a blinding flash and the waves remaining until the next planet is reached take place in outer space, and consist solely of destroying enemy waves.

### Technical
Board Number : D75 (top), D71F (A) 
Prom Stickers : DF 

Main CPU : Motorola M6809 (@ 1 Mhz) 
Sound CPU : M6808 (@ 894.75 Khz) 
Sound Chips : DAC 

Players : 2 
Control : 2-way joystick (vertical) 
Buttons : 5 
= > THRUST, FIRE, REVERSE, SMART BOMB, HYPERSPACE

### Trivia
According to Defender development lead Eugene Jarvis: The game was shown at AMOA Chicago October 31, 1980 and released a week or two later on November 15, 1980.

Along with Namco's seminal "Pac-Man", Defender shares the title of 'Highest Grossing Video Game of All Time' and to date has earned more than one billion dollars. It's interesting to note that when the now-legendary shoot-em-up was first shown at a 1981 Chicago arcade machine trade show, it was deemed to be a flop due to its high level of difficulty. Arcade industry insiders confidently predicted that both Defender and Pac-Man would be commercial flops and that Namco's "Rally-X" would be the next major arcade success. 

Defender's attract mode for the game was programmed in just five hours. 

Defender was noted for both its superb sound and visual effects and, moreover, for its extremely demanding gameplay. This didn't, however, stop players from accumulating millions of points when playing the game. Just minutes after the opening of the AMOA - an arcade industry trade show - Eugene Jarvis and his team - Defender's creators - were burning new ROMs for the game's display due to the fact they plugged the first burn into the board BACKWARDS and fried them. Due to the intimidating controls, hardly anyone at the show played the game and there were even rumours circulating suggesting that both Pac-Man and Defender would flop and that Namco's Rally-X would be the next big hit. Not only did Defender have the highest number of controls (five buttons, in addition to a two-way joystick) but it was also the first video game to feature an artificial 'world', in that game events occurred OUTSIDE the on-screen viewing area presented to the player. 

Chris Hoffman holds the official record for this game on 'Marathon' settings with 79,976,975 points on January 1, 1984. 
Bill Jones holds the official record for this game on 'Tournament' settings with 543,950 points on August 15, 2008. 

Some bootlegs of this game are known as "Star Trek 1981", "Defence Command", "Defense Command", "Zero" (Jeutel), and "Tornado" (Jeutel). 

Defender inspired a catchy hit song by Buckner and Garcia called 'Defender' released on the 'Pac-Man Fever' album. 

A Defender unit appears in the 1983 movie 'Terms of Endearment', in the 1983 movie 'Joysticks' and in the 1983 movie 'Koyaanisqatsi - Life out of Balance'. 

The official video of the 1982 pop song "Herbergsvater", by Joachim Witt, begins by featuring a Defender unit and contains long scenes of Defender gameplay.

A mini Defender unit appears in the 1983 music video 'Almost Over You' by Sheena Easton. 

MB (Milton Bradley) released a board game based on this video game (same name) in 1983: win the most points by using your Defender ships to protect Humanoids from waves of aliens. A set of chance cards will bring the different aliens (Bombers, Landers and Humanoids) into play. Movement is determined with a spinner. Players can move their defenders and aliens.

### Updates
Defender ROM sets were distinguished by early and later editions. The early edition supported only upright cabinets. In 1981 Williams released a cocktail cabinet version which necessitated extra code to flip the video display and to support a second set of game controls. The editions had some minor differences in the game's attract mode: The early edition gave an erroneous point value of '100' for alien landers; this was corrected to '150' in the later edition. Also, the high score value for player PGD was '14185' in the early edition and '14285' in the later edition. 

Early edition ROM sets : 
* Defender (White Label) 
* Defender (Green Label) 
* Defender (Blue Label) 

Later edition ROM sets : 
* Defender (Red Label)

### Scoring
Lander : 150 points.
Mutant : 150 points.
Baiter : 200 points.
Bomber : 250 points.
Pod : 1,000 points.
Swarmer : 150 points.
Completely destroying a pod with a smart bomb : 1,150, 1,300, 1,450, 1,600, 1,750, 1,900, or 2,050 points. 
(The chances that a bombed pod will score 1,150, 1,300, or 1,450 points are 1/256 each.)

Getting hit by an enemy bullet : 25 points.

Saving a humanoid from a Lander : 500 points.
Depositing a humanoid into the ground : 500 points.
Humanoid landing into the ground safely on his own : 250 points.

Bonus at the end of each wave
Wave 1 : Humanoids Left X 100.
Wave 2 : Humanoids Left X 200.
Wave 3 : Humanoids Left X 300.
Wave 4 : Humanoids Left X 400.
Wave 5 and above : Humanoids Left X 500.

### Tips and tricks
* The enemies that initially appear in each wave are : 
Wave 1 : 15 Landers 
Wave 2 : 20 Landers, 3 Bombers, and 1 Pod 
Wave 3 : 20 Landers, 4 Bombers, and 3 Pods 
Waves 4 and up : 20 Landers, 5 Bombers, and 4 Pods 

* Avoid using hyperspace unless you are about to die. Fighting off attacks, regardless of the number of enemies, will make you a better Defender player. 

* Baiters can usually be overcome by hitting the reverse button twice quickly. They will fly past you and be in range for your fire power. Do NOT try to outrun them as baiters are faster than your ship. 

* Swarmers are easy to defeat. You can hit reverse as soon as they fly past you and fly behind them. They cannot shoot backwards so you can blast away at will. 

* Shooting a Pod will release between 1 and 7 Swarmers. The chances that it will try to release 1, 2, or 3 Swarmers is 1/256 for each. Also, the maximum number of Swarmers allowed in the game is 20. So, for example, if there are 18 Swarmers in the game and a Pod is hit, it can only release a maximum of 2 Swarmers. 

* At higher levels, you will need to play God and even sacrifice some Humanoids (by killing them yourself) to preserve the rest of the planet's population. The planet is too large for you protect and you are sparing the Humanoids from a fate worst than death (mutation). Do not worry, these Humanoids reproduce quickly and overpopulation has always been a constant problem. The planet will be fully populated at the start of every fifth attack wave (configurable). 

* The International Date Line : there are reverse lines for Swarmers and Mutants (AKA the 'International Date Line'). If this line is between you and the type of enemy in question, they will travel the opposite direction around the planet to get you (i.e. they won't cross this line to get to you). If a Mutant, say, is following you and you cross the Mutant reverse line (to the left of the big mountain) it will suddenly reverse direction and go around the other way. The same is true for the Swarmer reverse line (located approximately where your ship starts each wave). This doesn't affect Swarmers that you are following behind. If you're on one side of the line and a Pod is on the other and you shoot it open, the Swarmers will fly away from you and you can get in behind them immediately. The best use of these lines is where there are lots of Swarmers and/or Mutants that you don't want to hassle with. You stay near the line and go back and forth over it to keep the enemy on the other side of the planet. This is especially useful in space and waves that get really hairy. 

* Freeze : you can freeze a Defender machine by picking up all ten Humanoids (on any wave, but Wave 1 is your greatest chance at success), stopping all forward motion of your ship, quieting the screen down (i.e. having no enemies moving around on it) and setting all the Humanoids straight down quickly. This seems to work better were the terrain is very close to the bottom of the screen. Everything will freeze, but you can still move your ship up and down. Thrusting will break the spell, so to speak. If you do pick a spot with shallow terrain, some Humanoids will go thru the bottom of the screen and appear suspended in mid-air near the top. This trick is good to use during marathon games when you've reached Wave 256 and need a breather. 

* Some top players begin each round by shooting all the Humanoids except for one, which they pick up. The planet is too large for you protect and you are sparing the Humanoids from mutation, a fate worse than death. This keeps Mutants from developing, but it also means that the planet explodes if you lose your last Humanoid. The planet is fully repopulated at the start of every fifth attack wave (configurable). This can be considered an advanced trick. 

* Due to a bug in the algorithm that computes extra lives, every scoring activity from 990,000 to 999,975 will earn one extra ship and one extra Smart Bomb. If the player suicides on something or gets shot, one ship is lost, but one ship and one smart bomb are awarded; the net effect on the number of ships is zero. Dying on hyperspace re-entry awards nothing, because this awards no points. For winning N ships from 990,000 to 999,975, the player will have to achieve N x 10000 points after passing 1,000,000 before the game's accounting balances, and ships are awarded properly at 10,000 point intervals again. For example, if a player earns 45 extra lives during this interval, he will have to score another 450,000 points before being awarded another extra life. The player gets to keep surplus ships and bombs and can have super long turns where he may bomb two to three times per wave to get out of dangerous situations. 
* The trick is this: If the player wins 100+ ships between 990,000 and 1,000,000, this causes the game to start awarding extra lives right away again after turning the score over to zero. If the player wins 100 ships, the machine will have to wait 1,000,000 points to begin awarding ships again. However, since 1,000,000 is equivalent to zero, it awards them immediately at 1,010,000. 

* It's possible on a real Defender machine to make the screen color inverted so that all the black space is white while you are playing. It will reset itself when you die and maybe when you use hyperspace. Smart bomb flashes are cool when it's reversed. The trick was to drop a credit in right when you die and the screen flashes white. Somehow the program gets distracted (non-masked interrupt on coin drop?) and the screen stays white. 

* Defender attack waves 'roll over' at Wave 100, which is displayed, after being completed, as Wave 0. The game keeps track of the actual number of waves, even though they are not shown properly. For example, the next wave will be counted as Wave 101, even though it shows being completed as Wave 1. The game will 'roll over' again at Wave 200, which is displayed, after being completed, as Wave 0 as well. 
The next 'roll over' occurs at Wave 256. Upon completion of Wave 255, the next wave is a 'blank' wave, in which no enemies appear, and the wave immediately ends after the player’s ship appears on screen. This level is counted and displayed as Wave 0, and the player is awarded a bonus of humanoids left X 0 points (the bonus for this wave is always 0 points). The next is Wave 1, and the game now plays just as if the player had started a new game, except the player gets to keep his score and all of his bonus ships and smart bombs.

### Staff
Staff : Eugene Jarvis (DRJ), Sam Dicker (SAM), Larry DeMar (LED), Paul Dussault (PGD), (CRB), Mike Stroll (MRS), Steve Ritchie (SSR), (TMH)

### Ports
* CONSOLES:
[US] Atari 2600 (1981) "Defender [Model CX2609]" 
[US] Atari 5200 (1982) "Defender [Model CX5218]" 
[US] Entex Adventure Vision (1982) "Defender [Model 6075]" 
[EU] Emerson Arcadia (1982) "Space Squadron" 
[US] Atari XEGS 
[JP] Atari 2600 (1983) 
[US] Colecovision (1983) "Defender [Model 70002]" 
[US] Mattel Intellivision (1983) "Defender [Model 70252]" 
[US] Sega Genesis (1996) "Williams Arcade's Greatest Hits" 
[EU] Sega Mega Drive (1996) "Arcade's Greatest Hits [Model T-97126-50]" 
[US] Sega Saturn (1996) "Arcade's Greatest Hits [Model T-9703H]" 
[US] Sony PlayStation (apr.10, 1996) "Williams Arcade's Greatest Hits [Model SLUS-00201]" 
[EU] Sony PlayStation (sept.1, 1996) "Williams Arcade's Greatest Hits [Model SLES-00323]" 
[US] Nintendo SNES (oct.1996) "Williams Arcade's Greatest Hits [Model SNS-AW8E-USA]" 
[EU] Nintendo SNES (jan.8, 1997) "Williams Arcade's Greatest Hits [Model SNSP-AW8P-EUR]" 
[US] Sega Dreamcast (june.27, 2000) "Midway's Greatest Arcade Hits Vol. 1 [Model T-9713N]" 
[EU] Sega Dreamcast (jul.28, 2000) "Midway's Greatest Arcade Hits Vol. 1 [Model T-9710D-50]" 
[US] Nintendo 64 (nov.14, 2000) "Midway's Greatest Arcade Hits Vol. 1 [Model NUS-NAIE-USA]" 
[US] Sony PS2 (nov.18, 2003) "Midway Arcade Treasures [Model SLUS-20801]" 
[US] Microsoft XBOX (nov.24, 2003) "Midway Arcade Treasures" 
[US] Nintendo GameCube (dec.18, 2003) "Midway Arcade Treasures [Model DOL-GAKE-USA]" 
[EU] Microsoft XBOX (feb.6, 2004) "Midway Arcade Treasures" 
[EU] Sony PS2 (feb.6, 2004) "Midway Arcade Treasures [Model SLES-51927]" 
[US] [EU] Microsoft XBOX 360 [XBLA] (nov.15, 2006) : Retired in 2010
[US] Microsoft XBOX 360 (nov.6, 2012) "Midway Arcade Origins" 
[US] Sony PlayStation 3 (nov.6, 2012) "Midway Arcade Origins [Model BLUS-31083]" 
[EU] Microsoft XBOX 360 (nov.15, 2012) "Midway Arcade Origins" 
[EU] Sony PlayStation 3 (nov.15, 2012) "Midway Arcade Origins [Model BLES-01768]" 

* HANDHELDS: 
[EU] Nintendo Game Boy (1995) "Arcade Classic No. 4 - Defender & Joust [Model DMG-ADJP-UKV]" 
[US] Nintendo Game Boy (oct.1995) "Arcade Classic No. 4 - Defender & Joust [Model DMG-ADJE-USA]" 
[US] Nintendo Game Boy Color (mar.1999) "Arcade Hits - Joust & Defender [Model DMG-AADE-USA]" 
[EU] Nintendo Game Boy Color (apr.1999) "Arcade Hits - Joust & Defender [Model DMG-AADP-EUR]" 
[US] Nintendo Game Boy Advance (nov.22, 2001) "Midway's Greatest Arcade Hits [Model AGB-AM3E-USA]" 
[EU] Nintendo Game Boy Advance (nov.30, 2001) "Midway's Greatest Arcade Hits [Model AGB-AM3P-EUR]" 
[US] Sony PSP (dec.13, 2005) "Midway Arcade Treasures Extended Play [Model ULUS-10059]" 
[EU] Sony PSP (feb.24, 2006) "Midway Arcade Treasures Extended Play [Model ULES-00180]" 

* COMPUTERS: 
[US] Tandy Color Computer (1982) "Starfire" 
[US] Tandy Color Computer (1982) "Planet Invasion" 
[US] Tandy Color Computer (1982) "Offender" 
[US] Atari 800 (1982) "Defender [Model CXL4025]" 
[EU] BBC B (1982) by Acornsoft 
[EU] Sinclair Zx-Spectrum (1982) "Orbiter [Model 1]" by Silversoft
[US] TI99/4a (1983) "Defender [Model RX8506]" 
[EU] Commodore C64 (1983) 
[US] Commodore C64 (1983) "Defender [Model RX8508]" 
[US] PC [Booter] (1983) 
[US] Apple II (1983) 
[EU] Oric-1 (1983) "Defence Force" by Tansoft 
[US] Commodore VIC-20 (1983) 
[EU] BBC B (1983) "Super Defender" by Acornsoft 
[EU] Acorn Electron (1984) "Guardian" by Alligata 
[EU] Acorn Electron "Gauntlet" by Micropower 
[EU] BBC B (1984) "Guardian" by Alligata 
[EU] BBC B "Gauntlet" by Micropower 
[EU] Sinclair ZX-Spectrum (1984) "Starblitz" by Softek Software 
[EU] Sinclair ZX-Spectrum (1984) "Defenda" by Interstella Software 
[EU] Commodore C64 (1984) "Guardian" by Alligata 
[EU] Commodore C64 (1985) "Guardian II" by Hi-tech Software 
[EU] Amstrad CPC (1985) "Defend or Die" by Alligata 
[EU] Amstrad CPC (1985) "Gauntlet" by Micropower 
[EU] Sinclair ZX-Spectrum (1986) "Defenda" by Interstella Software : 128k version improved sound/graphics. 
[EU] Sinclair ZX-Spectrum (1990) "Guardian II" by Hi-Tech Software Ltd 'UK' 
[EU] Atari ST (1990) "Defender II" by ARC developments, Atari UK, limited 
[EU] Commodore Amiga (1990) "Defender II" by ARC developments, Atari UK, limited 
[EU] Commodore Amiga (1991) "Zeron" by Acid software 
[EU] Commodore Amiga (1994) "Defender" : Shareware 
[US] PC [MS Windows 3.1/DOS, CD-ROM] (1995) "Williams Arcade Classics" 
[US] PC [MS Windows 95/DOS, CD-ROM] (1996) "Williams Arcade Classics" 
[EU] Sam Coupe (1998) by Persona 
[US] PC [MS Windows, CD-ROM] (aug.27, 2004) "Midway Arcade Treasures" 
[EU] PC [MS Windows, CD-ROM] (nov.23, 2004) "Midway Arcade Treasures" 
[EU] Tangerine Microtan 65

* OTHERS: 
VFD handheld game (1982) by Entex 
VFD handheld game (19??) by Gakken : the screen is a little smaller than the Entex version. 
[US] Palm OS "Midway Arcade Classic" 
[US] Tiger Game.com (1997) "Williams Arcade Classics [Model 71-722]" 
[US] Mobile Phones (june.13, 2003) by THQ Wireless 
[US] Apple App Store (feb.23, 2012) "Midway Arcade [Model 476467441]"

### Series
1. Defender (1980, ARC)
2. Stargate (1981, ARC)
3. Strikeforce (1991, ARC)
4. Defender 2000 [Model J9041E] (1996, Jaguar)

### Contribute
Edit this entry: https://www.arcade-history.com/game/614/?o=2

*Story courtesy of Gaming History (arcade-history.com).*

---

*Generated by [mamekit](https://github.com/benbruscella/mamekit) from the knowledge graph of MAME driver `williams`. Play it at [../../../app/arcade/defender/](../../../app/arcade/defender/) or [explore the knowledge graph](viewer.html).*
