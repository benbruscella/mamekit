import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { artworkDir } from '../paths.ts';
import { cartArtIndex, type CartArt } from './cart-art.ts';

const projectRoot = resolve(import.meta.dirname, '../..');

// Cart-slot options (mappers/PCBs) each runtime board family implements —
// a device-library capability table like CPU_TYPES, not a game fact. The
// softlist catalog carries every cart's slot; the app greys out the rest.
// The NES is not here: its slot mounts and selects its own boards, and every
// one of MAME's that compiles is playable (src/hardware/nes/extract.ts).
export const CART_SLOT_SUPPORT: Record<string, string[]> = {
  // Every PCB src/hardware/coleco lowers from MAME's colecovision_cartridges.
  // coleco.spec.ts asserts this same set against that source list, so the two
  // cannot drift apart silently.
  coleco: [
    'standard', 'megacart', 'xin1',
    'activision', 'activision_256b', 'activision_32k',
    'sgc_1mbit', 'sgc_2mbit', 'sgc_4mbit',
  ],
  // Atari 2600 PCBs whose installer the host address space can replay. All 25
  // lower from MAME's `a2600_cart`; these are the ones whose install_* calls
  // the runtime answers, which is what makes a cartridge playable rather than
  // merely identified. Between them they cover the great majority of the
  // software list: plain 2K/4K carts alone are 1067 of its 1591 entries.
  a2600: ['a26_2k_4k', 'a26_f8', 'a26_f8sw', 'a26_f6', 'a26_f4', 'a26_fa',
    // Verified by booting a real dump of each: the picture animates and
    // keeps animating. a26_dpc is checked harder still -- Pitfall II is
    // pixel-exact against MAME across its attract.
    // a26_dc is still a black screen and stays out until it is not.
    'a26_3f', 'a26_ua', 'a26_fv', 'a26_8in1', 'a26_dpc'],
};

/**
 * Real cartridge photography for the console room, kept local and gitignored
 * (same copyright treatment as arcade flyers). The naming convention and the
 * scan itself live in gen/cart-art.ts, shared with the dev server so a running
 * server sees art added after generation.
 *
 * The index is baked into config.json because a shelf shows thousands of
 * cartridges: letting the browser probe for art it does not have would mean
 * thousands of 404s per visit on a deployed site.
 */
export function localCartArt(list: string): Record<string, CartArt> {
  return cartArtIndex(join(artworkDir(projectRoot), 'carts', list));
}

/**
 * The verified dumps the local audit filed for a console's list: software-list
 * short name -> the archive beside the manifest. The dump audit writes
 * _manifest.json beside the set's zips, recording which cartridges are
 * bit-exact matches for their list entry; only those are dumps the shelf can
 * offer (src/gen/shelf-index.ts), and a dump that matches nothing is the
 * visitor's own file to bring.
 */
export function verifiedCartDumps(setDir: string): Map<string, string> {
  const dumps = new Map<string, string>();
  const manifestPath = join(setDir, '_manifest.json');
  if (!existsSync(manifestPath)) return dumps;
  let manifest: { carts?: unknown[] };
  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as { carts?: unknown[] };
  } catch {
    console.warn(`  ! ${manifestPath} is not readable JSON — no cartridge dumps on the shelf`);
    return dumps;
  }
  for (const raw of manifest.carts ?? []) {
    const cart = raw as { file?: string; target?: string; status?: string; match?: { name?: string } };
    const file = cart.target ?? cart.file;
    if (typeof file !== 'string' || !file.toLowerCase().endsWith('.zip')) continue;
    if (cart.status === 'verified' && cart.match?.name && !dumps.has(cart.match.name)) dumps.set(cart.match.name, file);
  }
  return dumps;
}

/**
 * The `addrshift` MAME gives a CPU's program space, read from its own
 * `m_program_config("program", endianness, width, bits, shift)`. Zero when the
 * source does not state one.
 */
