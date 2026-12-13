// One sound stream of MAME's against the same stream of ours, sample by
// sample: each device's own output at its own rate, before anything mixes or
// resamples it. MAME's side is the instrumented build's MAMEKIT_STREAMS
// files (docs/MAME.md); ours is the harness's MAMEKIT_STREAM_SAMPLES.
//
// A stream that is the same samples is the same chip, whatever the mix does
// later; the first that is not is where a sound difference starts.

/** `_timeplt_audio_filter.0.0.3.0.f32`: the device's tag as a file name, MAME's stream id, the output. */
export function parseMameStreamFile(file: string): { device: string; stream: number; output: number } | undefined {
  const match = /^_?(.+)\.([^.]+)\.(\d+)\.f32$/.exec(file);
  return match ? { device: match[1]!, stream: Number(match[2]), output: Number(match[3]) } : undefined;
}

/**
 * The name each of MAME's stream files goes by in ours, `<device>.<output>`.
 * MAME's stream id counts every stream the machine allocated. Ours names a
 * device's lone stream by the device alone, and each stream of a device
 * with several `<device>~<n>`, n its place in the device's allocation order.
 * A device's streams have ids in that same order, so n is the id's rank
 * among the device's own.
 */
export function ourStreamKeys(mameFiles: readonly string[]): Map<string, string> {
  const ids = new Map<string, Set<number>>();
  for (const file of mameFiles) {
    const parsed = parseMameStreamFile(file);
    if (parsed) ids.set(parsed.device, (ids.get(parsed.device) ?? new Set()).add(parsed.stream));
  }
  const keys = new Map<string, string>();
  for (const file of mameFiles) {
    const parsed = parseMameStreamFile(file);
    if (!parsed) continue;
    const own = [...ids.get(parsed.device)!].sort((a, b) => a - b);
    const device = own.length > 1 ? `${parsed.device}~${own.indexOf(parsed.stream)}` : parsed.device;
    keys.set(file, `${device}.${parsed.output}`);
  }
  return keys;
}

/** `timeplt_audio_filter.0.0.0.f32`, or `<device>~<n>.<output>.f32` for one of a device's several streams: ours has no stream id. */
export function parseOurStreamFile(file: string): { device: string; output: number } | undefined {
  const match = /^(.+)\.(\d+)\.f32$/.exec(file);
  return match ? { device: match[1]!, output: Number(match[2]) } : undefined;
}

export interface StreamComparison {
  /** Samples both sides have. */
  compared: number;
  /** 1, or the scale that maps ours onto MAME's where ours is plainly MAME's in other units (40 dB better than as it stands). */
  gain: number;
  /** RMS of MAME's samples, and of what is left of them once ours, at that gain, is taken away, in dB below it. */
  rms: number;
  residualDb: number;
  /** The first sample more than `tolerance` of MAME's peak away, at that gain; undefined when none is. */
  first?: { index: number; seconds: number; mame: number; ours: number };
  /** How many samples one side has more than the other at the end. */
  lengths: [number, number];
}

/**
 * `tolerance` is a fraction of MAME's peak: float rounding between a C++
 * float stream and a JS double one is far under a millionth of it.
 */
export function compareStreams(mame: Float32Array, ours: Float32Array, rate: number, tolerance = 1e-4): StreamComparison {
  const compared = Math.min(mame.length, ours.length);
  let cross = 0;
  let own = 0;
  let energy = 0;
  let peak = 0;
  for (let index = 0; index < compared; index++) {
    const a = mame[index]!;
    const b = ours[index]!;
    cross += a * b;
    own += b * b;
    energy += a * a;
    if (Math.abs(a) > peak) peak = Math.abs(a);
  }
  // The streams are compared as they stand. Only where one is plainly the
  // other at another scale (a device whose samples we keep in other units)
  // is the scale taken out: a fit that merely lowers the residual a little
  // would call the first sample different and hide where they really part.
  const fitted = own > 0 ? cross / own : 1;
  const left = (scale: number): number => {
    let sum = 0;
    for (let index = 0; index < compared; index++) {
      const difference = mame[index]! - ours[index]! * scale;
      sum += difference * difference;
    }
    return sum;
  };
  const gain = left(fitted) * 1e4 < left(1) ? fitted : 1;
  let residual = 0;
  let first: StreamComparison['first'];
  for (let index = 0; index < compared; index++) {
    const difference = mame[index]! - ours[index]! * gain;
    residual += difference * difference;
    if (!first && Math.abs(difference) > tolerance * (peak || 1)) {
      first = { index, seconds: index / rate, mame: mame[index]!, ours: ours[index]! * gain };
    }
  }
  const rms = Math.sqrt(energy / Math.max(1, compared));
  const remaining = Math.sqrt(residual / Math.max(1, compared));
  return {
    compared, gain, rms,
    residualDb: rms > 0 && remaining > 0 ? 20 * Math.log10(remaining / rms) : remaining > 0 ? Infinity : -Infinity,
    ...(first ? { first } : {}),
    lengths: [mame.length, ours.length],
  };
}
