---
name: compare-coverage-limits
description: "mamekit record/compare coverage after #309: RAM on both runs to the last frame, RAM by member name where the main CPU maps none; what a by-name row can and can't mean"
metadata:
  type: project
---

Until #309 (2026-12-01) no played run measured RAM, a 256 MB limit cut CPS-1's RAM at frame 1016 of 3600, and boards with RAM behind a handler compared none. Baselines and `compare --against` results from before then have those holes: "RAM identical" there may stop short of the frames whose pictures differ.

Since #309, in `tools/compare`:
- `ram:contract` is a sixth measure; both runs dump RAM to the last frame, compared a frame at a time.
- Where the main processor maps no RAM range (`boardRamByName`: spectrum, spec128, c64, c64p, missile, phoenix), RAM is read by member name through `oracle-items.lua`: driver members, RAM devices' `m_pointer`, unmapped shares.
- A contract run's pictures are read at the no-input run's offset; an offset is 0 unless another has more exact frames.
- Vector screens: MAME gets `-snapsize` at our size. Ours is the odd size (asteroid 1045x789); MAME's own was 640x480, the reverse of what #309's text said.

**Why:** 14.5 said "pictures differ with RAM identical" for CPS-1 when RAM had stopped before the pictures went wrong.
**How to apply:** a by-name difference can be representation, not behaviour: check ours actually uses the member (Spectrum 48K's `ram/m_pointer` stays 0xff because `init_spectrum`'s `install_ram` on `specmem` isn't applied; Missile Command's `m_videoram` is a `memory_share_creator` the compiler leaves as an unsized array, so it is listed as not compared). Never edit `oracle.lua`'s code for a new capture: add a wrapper, or every cached MAME run is invalidated. [[ram-and-pictures-303]] [[mamekit-compare-commands]]
