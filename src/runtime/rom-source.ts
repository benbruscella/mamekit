// Where the app looks for a romset or cartridge dump it does not already have.
//
// Keys mirror the local .data/roms layout exactly — "arcade/pacman.zip",
// "consoles/nes/10yard.zip" — so the bucket, the dev proxy and the disk tree
// never disagree about where a dump lives.
//
// Two sources are tried in order:
//   1. the same-origin /romsearch/ proxy (src/serve.ts), avoiding a guaranteed
//      noisy CORS failure on localhost;
//   2. the public mirror bucket directly for origins where it is allowed.
// A miss is not an error: every caller falls back to the visitor dropping their
// own legally obtained dump.

/** Bucket prefix holding the rom sets, matching BUCKET_ROOT in .data/Makefile. */
export const ROM_BUCKET_BASE = 'https://mamekit.s3.us-east-005.dream.io/roms';

/** Bucket prefix holding MAME's sample sets, matching SAMPLES_ROOT in .data/Makefile. */
export const SAMPLE_BUCKET_BASE = 'https://mamekit.s3.us-east-005.dream.io/samples';

/** Per-segment encoding: console dumps carry spaces, brackets and parentheses. */
export function encodeRomKey(key: string): string {
  return key.split('/').map(encodeURIComponent).join('/');
}

/** The sources to try for one key, in order. */
export function romSourceUrls(key: string): string[] {
  const encoded = encodeRomKey(key);
  return [`/romsearch/${encoded}`, `${ROM_BUCKET_BASE}/${encoded}`];
}

/**
 * The folder a machine's own ROM sets live in, as a key below the bucket root.
 * An arcade board's set sits at the category root ("arcade/pacman.zip"); a
 * console's or computer's BIOS sits inside the system's own folder, beside the
 * software it runs ("consoles/coleco/bios/coleco.zip",
 * "computers/c64/bios/c1541.zip"). `system` is that folder's key.
 */
export function machineSetDir(category: string, system: string): string {
  return category === 'arcade' ? category : `${system}/bios`;
}

/**
 * The folder a console's cartridges live in: the shelf of the software list
 * the machine shelves, as the library files it ("consoles/sms"). The Mark III
 * shelves the Master System's list, so its cartridges are the Master System's
 * folder; a machine with no list at hand falls back to its own name, which is
 * what every console's list was called until it.
 */
export function cartridgeShelfDir(category: string, game: string, list?: string): string {
  return `${category}/${list ?? game}`;
}

/**
 * Every key a machine's own set may be filed under, in the order to try. A
 * clone's firmware is its parent's chips under a different set name -- the
 * PAL C64 loads the NTSC machine's ROMs -- and the library files the one zip
 * under the family (computers/c64/bios/c64.zip), so that name is tried too;
 * the chips are matched by name and CRC either way. The category root is the
 * last resort: console BIOS sets sat there before issue #162.
 */
export function machineSetKeys(game: string, category: string, system?: string): string[] {
  const dir = system ? machineSetDir(category, system) : category;
  const family = system?.split('/').pop();
  return [...new Set([`${dir}/${game}.zip`, ...(family ? [`${dir}/${family}.zip`] : []), `${category}/${game}.zip`])];
}

/** Fetch bytes for a bucket key, or null when no source had it. */
export async function fetchRomBytes(key: string): Promise<Uint8Array | null> {
  for (const url of romSourceUrls(key)) {
    try {
      const res = await fetch(url);
      if (res.ok) return new Uint8Array(await res.arrayBuffer());
    } catch { /* CORS, offline or no proxy — try the next source */ }
  }
  return null;
}

/** Fetch a sample set by name from the same two kinds of source, or null. */
export async function fetchSampleSetBytes(set: string): Promise<Uint8Array | null> {
  const encoded = encodeURIComponent(`${set}.zip`);
  for (const url of [`/samplesearch/${encoded}`, `${SAMPLE_BUCKET_BASE}/${encoded}`]) {
    try {
      const res = await fetch(url);
      if (res.ok) return new Uint8Array(await res.arrayBuffer());
    } catch { /* CORS, offline or no proxy — try the next source */ }
  }
  return null;
}
