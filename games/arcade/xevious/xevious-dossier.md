# Xevious (Namco)

**Namco · 1982** — transpiled from the MAME driver `src/mame/namco/galaga.cpp` by mamekit.

![marquee](/artwork/media/marquees/xevious.webp)

| Cover | Cabinet |
| --- | --- |
| ![flyer](/artwork/covers/xevious.webp) | ![cabinet](/artwork/media/cabinets/xevious.webp) |

## The machine

| CPU | Type | Clock | Mapped ranges |
| --- | --- | --- | --- |
| `maincpu` | Z80 | 3.072 MHz | 17 |
| `sub` | Z80 | 3.072 MHz | 17 |
| `sub2` | Z80 | 3.072 MHz | 17 |

- **Sound:** stream @ 0.048 MHz
- **Screen:** 288×224 @ 60.61 Hz · rotated 90°

### ROM chips

| Region | Chip | Offset | Size | CRC |
| --- | --- | --- | --- | --- |
| `maincpu` | `xvi_1.3p` | 0x0 | 0x1000 | `09964dda` |
| `maincpu` | `xvi_2.3m` | 0x1000 | 0x1000 | `60ecce84` |
| `maincpu` | `xvi_3.2m` | 0x2000 | 0x1000 | `79754b7d` |
| `maincpu` | `xvi_4.2l` | 0x3000 | 0x1000 | `c7d4bbf0` |
| `sub` | `xvi_5.3f` | 0x0 | 0x1000 | `c85b703f` |
| `sub` | `xvi_6.3j` | 0x1000 | 0x1000 | `e18cdaad` |
| `sub2` | `xvi_7.2c` | 0x0 | 0x1000 | `dd35cf1c` |
| `gfx1` | `xvi_12.3b` | 0x0 | 0x1000 | `088c8b26` |
| `gfx2` | `xvi_13.3c` | 0x0 | 0x1000 | `de60ba25` |
| `gfx2` | `xvi_14.3d` | 0x1000 | 0x1000 | `535cdbbc` |
| `gfx3` | `xvi_15.4m` | 0x0 | 0x2000 | `dc2c0ecb` |
| `gfx3` | `xvi_17.4p` | 0x2000 | 0x2000 | `dfb587ce` |
| `gfx3` | `xvi_16.4n` | 0x4000 | 0x1000 | `605ca889` |
| `gfx3` | `xvi_18.4r` | 0x5000 | 0x2000 | `02417d19` |
| `gfx4` | `xvi_9.2a` | 0x0 | 0x1000 | `57ed9879` |
| `gfx4` | `xvi_10.2b` | 0x1000 | 0x2000 | `ae3ba9e5` |
| `gfx4` | `xvi_11.2c` | 0x3000 | 0x1000 | `31e244dd` |
| `proms` | `xvi-8.6a` | 0x0 | 0x100 | `5cc2727f` |
| `proms` | `xvi-9.6d` | 0x100 | 0x100 | `5c8796cc` |
| `proms` | `xvi-10.6e` | 0x200 | 0x100 | `3cb60975` |
| `proms` | `xvi-7.4h` | 0x300 | 0x200 | `22d98032` |
| `proms` | `xvi-6.4f` | 0x500 | 0x200 | `3a7599f0` |
| `proms` | `xvi-4.3l` | 0x700 | 0x200 | `fd8b9d91` |
| `proms` | `xvi-5.3m` | 0x900 | 0x200 | `bf906d82` |
| `pals_vidbd` | `xvi-3.1f` | 0x0 | 0x117 | `9192d57a` |
| `namco` | `xvi-2.7n` | 0x0 | 0x100 | `550f06bc` |
| `namco` | `xvi-1.5n` | 0x100 | 0x100 | `77245b66` |
| `50xx:mcu` | `50xx.bin` | 0x0 | 0x800 | `a0acbaf7` |
| `51xx:mcu` | `51xx.bin` | 0x0 | 0x400 | `c2f57ef8` |
| `54xx:mcu` | `54xx.bin` | 0x0 | 0x400 | `ee7357e0` |

## Controls

| Key | Function | Port | Bit |
| --- | --- | --- | --- |
| Up | joystick up | `IN0` | 0x1 |
| Right | joystick right | `IN0` | 0x2 |
| Down | joystick down | `IN0` | 0x4 |
| Left | joystick left | `IN0` | 0x8 |
| Space / X | button1 | `IN1` | 0x1 |
| 1 | start1 | `IN1` | 0x4 |
| 2 | start2 | `IN1` | 0x8 |
| 5 | coin1 | `IN1` | 0x10 |
| 6 | coin2 | `IN1` | 0x20 |
| 9 | service1 | `IN1` | 0x40 |
| Z | button2 | `DSWB` | 0x1 |

## DIP switches (factory defaults)

| Setting | Port | Mask | Default |
| --- | --- | --- | --- |
| Service Mode | `IN1` | 0x80 | 0x80 |
| Coin A | `DSWA` | 0x3 | 0x3 |
| Bonus Life | `DSWA` | 0x1c | 0x1c |
| Lives | `DSWA` | 0x60 | 0x60 |
| Cabinet | `DSWA` | 0x80 | 0x80 |
| Flags Award Bonus Life | `DSWB` | 0x2 | 0x2 |
| Coin B | `DSWB` | 0xc | 0xc |
| Difficulty | `DSWB` | 0x60 | 0x60 |
| Freeze | `DSWB` | 0x80 | 0x80 |

## The MAME driver — the people who reverse-engineered it

- **Driver source:** `src/mame/namco/galaga.cpp`
- **Written by:** Nicola Salmoria
- **License:** BSD-3-Clause
- **Credited by MAMEDEV:** Nicola Salmoria (driver header); hackbar (4 release notes); hap (4 release notes); AJR (1 release note); Alex Jackson (1 release note); ClawGrip (1 release note); neSneSgB (1 release note); Osso (1 release note); Recreativas.org (1 release note); s.ronco (1 release note); Xavier Panadero (1 release note)
- **Credit source:** MAME driver header (copyright-holders) and MAMEDEV release notes, release notes 0.100–0.289
- **Commit activity:** 283 commits by 37 commit authors, 2007–2026 (git log --follow over the driver file at MAME f34f02505e32; not a statement of authorship)

## The story

Arcade Video game published 44 years ago:

Xevious (c) 1982 Namco.

Xevious (pronounced 'zeevious') is a vertically-scrolling shoot-em-up in which the player pilots the heavily-armed 'Solvalou' combat ship and must destroy the evil Xevious forces trying to take over the planet. The Solvalou is equipped with two weapon systems; the forwards-firing "air zapper" for shooting air-based enemies and 'blaster bombs', for destroying ground-based enemies. To enable accurate targetting of the air-to-ground blaster bombs, a white and blue targeting indicator is situated in front of the Solvalou. This flashes when an enemy is in its sights.

Enemy craft appear in a number of different guises; from the standard variety that arrive in large numbers but shoot slow-moving projectiles, to exploding black spheres that shoot projectiles at high speed. There are also rotating shields that cannot be destroyed and must be carefully avoided. Ground enemies are a combination of both stationary bases and moving vehicles, most of which fire slow-moving projectiles. A gigantic, floating fortress called 'Andor Genesis' appears in certain areas; this is defeated by knocking out its core. 

Xevious is divided into 16 different areas, each separated by an area of forest. If the player dies before less than 70% of an area has been completed, play restarts at the beginning of the same area; should a life be lost AFTER 70% of an area has been completed, however, play restarts at the beginning of the next area. After Area 16 has been completed, the game loops back to Area 7.

The game becomes progressively more difficult as the player becomes more skilled - once the player does well at destroying a certain enemy type, a more advanced enemy type will replace it. This can be reverted by destroying flashing-red 'Zolback' radars found on the ground, which will cause the more advanced enemies to be replaced with weaker ones.

### Cast of characters
AIR UNITS : 
These are the air units you will encounter during the game. A players skill will determine what air units they may face. 
* Andor Genesis (mother ship) - the large ship in Areas 4, 9, and 14. 
* Bacura (resistor shield) - the large rotating floating walls which are indestructible. 
* Brag Zakato (energy blaster) - medium black ball, with a red dot, that explode and send several shots at your Solvalou. 
* Bragza (crystal) - the crystal core of the Andor Genesis mother ship which escapes upon its destruction. 
* Garu Zakato (energy bombarder) - large black ball that explode sending out a multitude of shots in all directions. 
* Giddo Spario (energy blast) - small, white crystal-like projectiles that come in diagonally at your Solvalou. 
* Jara (spinner) - looks like a UFO with a spinning gear in the middle. 
* Kapi (deflector) - flat-looking fighter with two front projections that flies in, fires multiple shots, then escapes quickly. 
* Sheonite (escort) - small spinning diamond-shaped craft which escort your Solvalou for a bit and fly off. 
* Terrazi (destructor) - flat looking, diamond shaped fighter that flies in, fires multiple shots, then escapes quickly. 
* Torkan (scout ship) - ridged fighter that flies in, fires one shot, then escapes quickly. 
* Toroid (fleet) - ring-shaped fighter which is traditionally the first enemy you encounter. 
* Zakato (energy launcher) - small black ball that explodes sending a single shot at your Solvalou. 
* Zoshi (death squad) - the round spinning fighter which can sometimes attack from behind. 

GROUND UNITS : 
These are the ground units you will encounter during the game. 
* Barra (energy station) - small pyramid-shaped buildings. 
* Boza Logram (dome network) - a structure of four Lograms surrounding a Derota. 
* Derota (defense site) - the small octagonal-shaped gun batteries that fire multiple shots at your Solvalou. 
* Domogram (rover) - looks like a mobile Logram that travels along the roads and fires shots at your Solvalou. 
* Garu Barra (energy base) - medium and large pyramid-shaped buildings. 
* Garu Derota (mega site) - the large octagonal-shaped gun batteries that fire multiple shots at your Solvalou. 
* Grobda (tank) - the tank-like vehicles that travel along the road. They can detect when your bombsight is on them and they will move out of the way. 
* Logram (sphere station) - silver circular domes that fire single shots at your Solvalou. 
* Sol (citadel) - underground structures which rise up when initially bombed. 
* Zolbak (detector dome) - domes with red squares on top and around their base.

### Technical
Game ID : XVI 

Main CPU : Zilog Z80 (x3), MB88xx 
Sound Chips : Namco 3-channel WSG, discrete circuitry (for the explosion sounds) 

Players : 2 
Control : 8-way joystick 
Buttons : 2 
= > [1] Zapper, [2] Blaster

### Trivia
Xevious was released on December 22, 1982 (Wednesday) in Japan.

Xevious is not the world's first vertically-scrolling shoot-em-up but has a huge and lasting influence on the genre.

Xevious was the first game to use pre-rendered graphics and, among its countless innovations, was also the first vertical shoot-em-up that allowed accurate targeting of both airborne and ground-based enemies. The graphics were hugely revolutionary for their time; the sprites were rendered with remarkable clarity and detail due to the game's clever use of colors and shades as well as palette-shifting. Xevious was also the first game to feature 'hidden characters', which, being hidden, are not mentioned in the game's instructions but can be revealed by performing a secret maneuver. Among these was the 'special flag', which gave the player an extra life. This feature was carried over to a number of subsequent Namco games. 

While Xevious enjoyed limited popularity in North America, the game was a huge cult hit in Japan, and to this day is considered one of the greatest video games of all time. Popular Japanese musicians, Haruomi Hosono (Yellow Magic Orchestra) and Kuwata Keisuke (Southern All Stars) were known to be fans of the game, and the former produced an album of music from Namco video games, with Xevious as its centerpiece. A follow-up 12-inch single featured in its liner notes an entire science-fiction short story by Endoh, set in the world of Xevious, with even included a rudimentary fictional language. 

At one point in the game, the Solvalou flies over the Nazca lines. The Nazca Lines are geoglyphs (drawings on the ground) located in the Nazca Desert; a high, arid plateau that stretches 37 miles between the towns of Nazca and Palpa, situated in the Pampa region. They were created during the Nazca occupation of the area, between 200 BC and 600 AD. 

The graphic ROMs contain several additional enemies which don't actually appear in gameplay including a silver-grey Galaxian flagship. These enemies do appear in the game-play of "Super Xevious" which uses the same graphics data as Xevious. 

The highest score possible is 9,999,990, at which point the game terminates abnormally and resets. Some time before this score is reached, the game starts to award extra ships on every blaster shot fired. 

Marco Borroni holds the official record for this game with 7,009,560 points (!) on August 16, 1984. 

The background is actually one large 1024x2048 image. Each of the 16 game areas is a 224x2048 strip starting at a different horizontal offset in the image.

### Updates
* The high-score names are ten characters long on the Namco versions, but only three characters long on the Atari versions. 

* The Zapper and Blaster buttons were reversed between the Japanese and American versions.

### Scoring
Scoring in this game is relatively complicated due to all the different units. 

AIR UNITS 
Andor Genesis : 1,000-4,000 points 
Brag Zakato : 500 points 
Garu Zakato : 1,000 points 
Giddo Spario : 10 points 
Jarra : 70-100 points 
Kapi : 300 points 
Terrazi : 700 points 
Torkan : 50 points 
Toroid : 30 points 
Zakato : 50 points 
Zoshi : 100 points 

GROUND UNITS 
Barra : 100 points 
Boza Logram : 2,000 points 
Derota : 1,000 points 
Domogram : 800 points 
Garu Barra : 300 points 
Garu Derota : 2,000 points 
Grobda : 400 points 
Logram : 300 points 
Zolbak : 200 points 

Specials (see Tips and Tricks below for how to get them) 
Flag : 1,000 points for uncovering it, bonus Solvalou for flying over it 
Sol Citadel : 2,000 points for making it surface; 2,000 points for destroying it

### Tips and tricks
When you start the game, your Solvalou will be at the bottom of the screen. Keep in mind, this is a scrolling game. This means you can go no faster then the top and no slower then the bottom of the screen. You can, however, vary your speed in-between by pushing the joystick up and down. The biggest key in getting through this game is learning how to use the joystick to speed up and slow down because you will sometimes be put into some very tight areas that will require precision joystick control.

* One interesting aspect of this game is the fact if you are too successful against a particular kind of enemy, the game will adjust itself to send different enemies until you have difficulty dealing with them.

* Make sure you know what you will be encountering in each area.

* If you hold down the fire and bomb buttons, you will constantly be doing both at a slower rate. This is great when you are in the thick of things with both air and ground targets swarming the area.

* Speaking of bombs, your Solvalou is equipped with smart bombs (so to speak). They are launch and forget weapons. When you 'paint' the target with your bomb-sight and launch your bomb, it will hit that target even when you have already flown over it. There are a couple of strategies to make your bombing runs more effective :
1) When you have targets close together (usually bomb batteries are arranged this way), put a bomb between them. You will have a very good chance of taking out both batteries with one hit since you can only have one bomb on the screen at a time.
2) For moving targets (such as Grobdas), anticipate the targets direction and 'lead' it a little. This basically means putting the bomb at the point where the target will run into it.
3) Your bomb-sight will turn red whenever any target is 'sighted', even if the target is hidden like Sol Citadels and flags.

* Keep away from the corners. These can become death traps real quickly if you are swamped by enemies.

* Since you have free reign of most of the screen to move around, make sure you use all that room for maneuvering. Enemy fighters have a nasty habit of either shooting from behind your fighter or re-entering the screen from random sides. It also is handy when you are dodging a heavy volume of enemy fire.

* Make sure when you are maneuvering around the Bacuras, you always leave yourself a clear 'out'.  What I mean by this is there another direction to escape instead of having to move along with the Bacuras. An occasional enemy likes to put up shots at your fighter since it is very difficult to maneuver around the rolling plates.

* The Andor Genesis Motherships are pretty easy to destroy if you work quickly. Most of the time, Zakatos and Brag Zakatos precede the arrival of the Andor Genesis Mothership. Blast these out of the sky and avoid the shrapnel. When the Andor Genesis Mothership appears, lead the target a little and quickly move up and plant your bomb at the point the center of the ship will be. The less time you waste taking on this ship, the better.

* Secret Message : The designer of Xevious has included a trick for generating his name right at the beginning of the game. When Solvalou appears, move to the right edge of the screen, wait a few seconds and drop a single bomb as soon as the music changes (after the long note). The message 'Namco ORIGINAL Program by EVEZOO' will appear on the screen.

* THE FLAGS : There are four flags hidden throughout the game. These flags occur in areas 1, 3, 5, and 6. All flags are along a horizontal line across the terrain. The only way to uncover a flag is to bomb it so you will have to lay a string of bombs along the entire horizontal line. This basically means moving up quickly, dealing with enemies quickly, and dropping your bombs quickly. Once a flag is uncovered, you must fly over it to get the benefits from it.

FLAG 1 : The first flag is located in the first river you encounter after you start the game. Look for the three Grobdas in a row. Just above them is a river that cuts horizontally across the terrain. Just bomb the river from left to right and around the bank closest to you. The flag should appear.

FLAG 2 : After you get past the plates, look up and to the right. There is a little lake with a small river feeding into the ocean. Start in the middle of the lake and bomb toward the little river. The flag should appear around where the river dumps into the ocean.

FLAG 3 : When you cross the first ocean, you will eventually see a dock/harbor at the top. The flag is located around the horizontal line that the longest pier projecting out is part of. You will need to quickly bomb that entire length to find and get the flag before the bottom scrolls your Solvalou too far up.

FLAG 4 : You will see a big bird picture on the desert. At the lowest point of its tail-feathers (in the lower right corner), start to bomb horizontally from right to left. The flag will appear.

* Sol Citadels : These structures require you to bomb them once to cause them to surface. They look like large storage tanks or grain silos. You then need to bomb them again to destroy them. You have a potential to collect several hundred thousand points by taking out these structures. They come in groups of 1, 4, or 8. Unlike flags, these structures are always in the same place. There are six sets of Sol Citadels.

FIRST SET : One in area 2. When you see the three Grobdas in a row on the road, start laying bombs in the area around the cul-de-sac below the last tank in a right and diagonal-down point. The citadel will be even with the cul-de-sac.

SECOND SET : One in area 3. When you see the Garu Bara, go to the left of the Garu Bara and start bombing. This is also the area that the second flag can be found.

THIRD SET : Four in area 9. There is a clear area right before you tangle with the second Andor Genesis Mothership. Where the road splits around the woods, start to lay bombs a little below the bottom edge of the road that goes to the right. You should uncover four Sol Citadels.

FOURTH SET : Eight in area 13. At the point the desert ends, there is a little grass, then the air field starts. Use the birds leg as a reference and fly straight up. When the bomb-sight glows, start bombing. This will be the lower left Sol Citadel of the group which is arranged in two rows of four citadels. You will be hard pressed to get all eight citadels.

FIFTH SET : Four in area 14. After the plates roll by, look for where two roads merge into one road. At the top edge of the slanted right hand road, start dropping bombs to uncover some more citadels.

SIXTH SET : Four in area 15. Look for a forest on the left side. There will be a small clearing and then a river. Bomb the small clearing to bring the citadels up. There will be very intense ground fire in this location so be especially watchful.

### Staff
From highscore table : Masanobu Endoh (Evezoo End), Masaya Nakamura (M.Nakamura), Eirry Mou, Shin-ichiro Okamoto (S.Okamoto), Shin-ichi Kojima (S.Kojima)
Music by : Yuriko Keino

### Ports
NOTE: For ports released in North America, please see the Atari version entry.

* CONSOLES: 
[JP] Nintendo Famicom (nov.8, 1984) "Xevious [Model NXV-4900]"
[EU] Nintendo NES (oct.25, 1989) "Xevious [Model NES-XV-EEC]"
[JP] Nintendo Famicom Disk (may.18, 1990) "Xevious [Model NDS-XEV]"
[JP] NEC PC-Engine (june.29, 1990) "Xevious Fardraut Densetsu [Model NC90004]" 
[AU] Sony PlayStation (1996) "Namco Museum Vol.2 [Model SCES-00267]" 
[JP] Sony PlayStation (feb.9, 1996) "Namco Museum Vol.2 [Model SLPS-00210]" 
[EU] Sony PlayStation (nov.1996) "Namco Museum Vol.2 [Model SCES-00267]" 
[JP] Sony PlayStation (mar.28, 1997) "Xevious 3D/G+ [Model SLPS-00750]" 
[EU] Sony PlayStation (aug.1997) "Xevious 3D/G+ [Model SCES-00736]" 
[JP] Sony PS2 (jan.26, 2006) "Namco Museum Arcade Hits! [Model SLPS-25590]" 
[EU] Microsoft XBOX (mar.24, 2006) "Namco Museum - 50th Anniversary" 
[EU] Sony PS2 (mar.31, 2006) "Namco Museum - 50th Anniversary [Model SLES-53957]" 
[EU] Nintendo GameCube (may.5, 2006) "Namco Museum - 50th Anniversary [Model DOL-G5NP-EUR]" 
[EU] [AU] [JP] [KO] Microsoft XBOX 360 [XBLA] (may.23, 2007) 
[JP] Nintendo Wii (dec.6, 2007) "Minna de Asobou! Namco Carnival [Model RVL-RNWJ-JPN]" 
[EU] Nintendo Wii (apr.18, 2008) "Namco Museum Remix [Model RVL-RN2P]" 
[KO] Nintendo Wii (apr.26, 2008) "Namco Museum Remix [Model RVL-RNWK-KOR]" 
[AU] Nintendo Wii (may.1, 2008) "Namco Museum Remix [Model RVL-RN2P]" 
[JP] Sony PlayStation 3 [PSN] (jan.29, 2009) "Namco Museum.comm [Model NPJB-00012]" 
[EU] Microsoft XBOX 360 (may.15, 2009) "Namco Museum - Virtual Arcade" 
[AU] Microsoft XBOX 360 (june.4, 2009) "Namco Museum - Virtual Arcade" 
[JP] Nintendo Wii [Virtual Console Arcade] (sept.1, 2009) 
[JP] Microsoft XBOX 360 (nov.5, 2009) "Namco Museum - Virtual Arcade [Model 2RD-00001]" 
[EU] Sony PlayStation 3 [PSN] (apr.1, 2010) "Namco Museum Essentials [Model NPEB-00104]" 
[AU] Sony PlayStation 3 [PSN] (apr.1, 2010) "Namco Museum Essentials" 

* HANDHELDS: 
[EU] Sony PSP (dec.9, 2005) "Namco Museum Battle Collection [Model UCES-00116]" 
[JP] Sony PSP (feb.23, 2006) "Namco Museum Vol.2 [Model ULJS-00047]" 
[EU] Nintendo DS (feb.29, 2008) "Namco Museum DS [Model NTR-YNMP-EUR]" 
[JP] Nintendo DS (oct.11, 2007) "Namco Museum DS [Model NTR-YNMJ-JPN]" 
[KO] Sony PSP (nov.8, 2007) "Namco Museum Vol.2" 
[JP] Nintendo 3DS [3DSWare] (june.7, 2011) "3D Classics: Xevious [Model CTR-SABJ-JPN]": Re-mastered version, featuring 3D effects.
[EU] Nintendo 3DS [3DSWare] (jul.21, 2011) "3D Classics: Xevious [Model CTR-SABP-EUR]": Re-mastered version, featuring 3D effects.
[AU] Nintendo 3DS [3DSWare] (jul.21, 2011) "3D Classics: Xevious [Model CTR-SABP-AUS]": Re-mastered version, featuring 3D effects.

* COMPUTERS: 
[JP] Sharp MZ2500 (1982) 
Atari 800 (1984) 
Apple II (1984) 
Tandy Color Computer (1984) "Devious" 
[JP] Fujitsu FM-7 (1984) 
[JP] NEC PC9801 (1985) by Enix Corporation 
[EU] Commodore C64 (1986) 
[EU] Amstrad CPC (1986) 
[EU] Atari ST (1987) 
[EU] Sinclair ZX Spectrum (1987) 
[JP] MSX 2 (dec.23, 1988) "Xevious Fardraut Densetsu" 
[JP] PC [MS Windows, CD-ROM] (apr.25, 1997) "Namco History Vol.1" 
[AU] PC [MS Windows, CD-ROM] (mar.27, 2006) "Namco Museum - 50th Anniversary" 
[EU] PC [MS Windows, CD-ROM] (may.19, 2006) "Namco Museum - 50th Anniversary" 
[JP] Sharp X1

* OTHERS: 
[JP] Let's! TV play classic series - Namco Nostalgia 1

### Series
1. Xevious (1982, Arcade)
2. Super Xevious (1984, Arcade)
3. Super Xevious - Gump no Nazo [Model SX-4900] (1986, Arcade)
4. Xevious - Fardraut Saga (1988, MSX2)
4. Solvalou (1991, Arcade)
5. Xevious 3D/G (1995, Arcade)
6. Xevious Arrangement (1995, Arcade): part of "Namco Classics Collection Vol.1"
7. Xevious Resurrection (2010, PS3/PSN): part of "Namco Museum.com"

### Contribute
Edit this entry: https://www.arcade-history.com/game/3217/?o=2

*Story courtesy of Gaming History (arcade-history.com).*

---

*Generated by [mamekit](https://github.com/benbruscella/mamekit) from the knowledge graph of MAME driver `galaga`. Play it at [../../../app/arcade/xevious/](../../../app/arcade/xevious/) or [explore the knowledge graph](viewer.html).*
