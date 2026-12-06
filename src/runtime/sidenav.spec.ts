import assert from 'node:assert/strict';
import { navMachines } from './sidenav.ts';

// The nav lists what the manifest holds: machines with rooms, a machine's
// regional versions as one entry, arcade games not at all.
assert.deepEqual(navMachines([
  { game: 'pacman', fullname: 'Pac-Man (Midway)' },
  { game: 'nes', kind: 'console', fullname: 'Nintendo Entertainment System / Famicom (NTSC)' },
  { game: 'c64p', kind: 'computer', fullname: 'Commodore 64 (PAL)', cloneof: 'c64' },
  { game: 'c64', kind: 'computer', fullname: 'Commodore 64 (NTSC)' },
  { game: 'spec128', kind: 'computer', fullname: 'ZX Spectrum 128', cloneof: 'spectrum' },
]), [
  { game: 'c64', title: 'Commodore 64', section: 'computers' },
  { game: 'nes', title: 'Nintendo Entertainment System', section: 'consoles' },
  { game: 'spec128', title: 'ZX Spectrum 128', section: 'computers' },
]);
assert.deepEqual(navMachines([]), []);

console.log('sidenav.spec: machines from the manifest passed');
