import { deviceAliases, soundTags, } from "../sound-runtime.js";
import { STREAM_AUDIO_RATE, streamRouteGains } from "./definition.js";
import { LOFI_INTERPOLATION } from "./lofi-interpolation.js";
import { GeneratedNetlistSolver } from "./netlist-solver.js";
import { countStreamUpdate } from "../../ir/work-count.js";
/**
 * How many samples the mix waits for between the board's frame ends. A
 * device renders whenever it updates itself (a write updates its stream
 * first), so a later mix renders the same samples; rendering them a few at a
 * time each CPU slice paid DISCRETE's per-update task setup fifteen thousand
 * times a second.
 */
const MIX_BATCH = 256;
/** A stall must not become an unbounded catch-up burst. */
const MAX_SAMPLES_PER_UPDATE = 4096;
const sideWeight = (gains, output) => typeof gains === 'number' ? gains : gains[output] ?? 0;
/**
 * A device's routes into one side, as `streamRouteGains` sums them for the
 * mono mix: by output when any route names one, else one gain for all.
 */
export function stereoSideGains(routes, side) {
    if (!routes.some(route => route.channel >= 0))
        return routes.reduce((sum, route) => sum + (route.stereo?.[side] ?? 0), 0);
    const gains = [];
    for (const route of routes)
        if (route.channel >= 0)
            gains[route.channel] = (gains[route.channel] ?? 0) + (route.stereo?.[side] ?? 0);
    return Array.from(gains, gain => gain ?? 0);
}
/**
 * Each side as a multiple of the device's own mono contribution, when its
 * gains are: a chip routed wholly to one side, or to the centre, or every
 * output panned alike -- most stereo boards. Its sides are then its mono
 * samples scaled, with no second resampling. Undefined when outputs pan
 * apart (a DISCRETE table with one output per side).
 */
export function proportionalSides(source) {
    if (!source.stereo)
        return undefined;
    const lengths = [source.outputGains?.length ?? 0, ...source.stereo.map(gains => typeof gains === 'number' ? 0 : gains.length)];
    // One past the longest table: where a by-output table has stopped and a
    // gain for every output has not.
    const outputs = Math.max(1, ...lengths) + 1;
    const ratios = [];
    for (const side of [0, 1]) {
        let ratio;
        for (let output = 0; output < outputs; output++) {
            const mono = source.gain * (source.outputGains ? source.outputGains[output] ?? 0 : 1);
            const weight = sideWeight(source.stereo[side], output);
            if (mono === 0) {
                if (weight !== 0)
                    return undefined;
                continue;
            }
            const next = weight / mono;
            if (ratio === undefined)
                ratio = next;
            else if (Math.abs(ratio - next) > 1e-12 * Math.max(1, Math.abs(ratio)))
                return undefined;
        }
        ratios.push(ratio ?? 0);
    }
    return [ratios[0], ratios[1]];
}
/** One side of what a device rendered: its outputs summed at that side's gains. */
function sideMix(lanes, gains, count, scale) {
    const out = new Float64Array(count);
    lanes.forEach((values, output) => {
        const weight = sideWeight(gains, output) * scale;
        if (weight && values)
            for (let index = 0; index < count; index++)
                out[index] += values[index] * weight;
    });
    return out;
}
/** MAME's ALL_OUTPUTS, as `set_output_gain` takes it. */
const ALL_OUTPUTS = 65535;
/** How much of a stream's past is kept to interpolate through a rate change. */
const RATE_CHANGE_HISTORY = 64;
/**
 * How far past RATE_CHANGE_HISTORY a history may run before its front is
 * dropped. Every read goes through its base, so when the front goes changes
 * nothing read; dropped at every update, a 1.5 MHz DAC's history shifted
 * three hundred samples a time, nine hundred times a frame (Taito SJ).
 */
const HISTORY_TRIM_BATCH = 1024;
/**
 * `audio_resampler_lofi::apply`, for `count` speaker samples from `start`: MAME
 * derives the source position from the absolute output index, two source
 * samples behind, and steps a 24-bit phase from there.
 */
/** netlist time's resolution (nl_config.h INTERNAL_RES): ticks of 100 ps. */
const NETLIST_TICKS = 1e10;
/** sound_manager::STREAMS_UPDATE_FREQUENCY: how often MAME updates every stream. */
const STREAMS_UPDATE_FREQUENCY = 50;
/** The netlist time a sample of `rate` starts at (sound_stream::sample_to_time, in whole ticks). */
function netlistSampleTick(sample, rate) {
    const part = (sample % rate) * NETLIST_TICKS;
    return Math.floor(sample / rate) * NETLIST_TICKS + (part - part % rate) / rate;
}
function resampleChannel(channel, start, count, gain, output) {
    const { f0, f1 } = LOFI_INTERPOLATION;
    const fs = Math.max(1, channel.rate);
    const ft = STREAM_AUDIO_RATE;
    const divide = fs <= ft ? 1 : 1 + Math.floor(fs / ft);
    const step = Math.floor(Math.floor(fs * 0x1000000 / ft) / divide);
    const seconds = Math.floor(start / ft);
    const position = Math.floor((start % ft) * fs * 0x1000 / ft);
    let source = Math.floor(position / 0x1000) + fs * seconds;
    let phase = position % 0x1000;
    if (divide > 1) {
        const delta = source % divide;
        phase = Math.floor((phase + delta * 0x1000) / divide);
        source -= delta;
    }
    source -= 4 * divide;
    phase *= 0x1000;
    // A block of `divide` source samples, averaged. A chip at 1.5 MHz reads 33
    // of them per speaker sample, so the in-range block (all but the first few
    // and any not yet written) is summed without a per-sample bounds check;
    // outside the history a sample is silence, as it always was.
    const history = channel.history;
    const length = history.length;
    const read = () => {
        let sum = 0;
        let at = source - channel.base;
        source += divide;
        const end = at + divide;
        if (at >= 0 && end <= length) {
            for (; at < end; at++)
                sum += history[at];
        }
        else {
            for (; at < end; at++)
                if (at >= 0 && at < length)
                    sum += history[at] ?? 0;
        }
        return sum / divide;
    };
    let s0 = read();
    let s1 = read();
    let s2 = read();
    let s3 = read();
    for (let index = 0; index < count; index++) {
        const cphase = phase >>> 12;
        output.push(gain * (-s0 * f0[0x1000 - cphase] + s1 * f1[0x1000 - cphase] + s2 * f1[cphase] - s3 * f0[cphase]));
        phase += step;
        if (phase >= 0x1000000) {
            phase -= 0x1000000;
            s0 = s1;
            s1 = s2;
            s2 = s3;
            s3 = read();
        }
    }
}
export function createStreamMixer(context, allSources, emit, netlist) {
    if (!context.time || !context.bindDeviceCall)
        throw new Error('stream sound requires scheduler and stream services');
    const time = context.time;
    // A device that feeds the netlist is rendered by the netlist alone, at its
    // native rate: MAME never resamples what a NETLIST_STREAM_INPUT takes, and
    // rendering it twice would run the chip twice.
    const netlistFeeders = new Set(netlist?.feeds.map(feed => feed.tag) ?? []);
    const sources = allSources.filter(source => !netlistFeeders.has(source.tag));
    const driver = context.board.execution.cpus[0]?.tag;
    const last = context.board.execution.cpus[context.board.execution.cpus.length - 1]?.tag;
    // Per ticking processor: the cycles it must still run before a batch can
    // be due, and the mix position that count was taken against (a reset or a
    // loaded state moves it, and the count is then void).
    const tickState = (tag) => {
        const cpu = context.board.execution.cpus.find(candidate => candidate.tag === tag);
        return { clock: Math.max(1, cpu?.cycleClock ?? cpu?.clock ?? 1), cycles: 0, emitted: -1 };
    };
    const driverTick = tickState(driver);
    const lastTick = last === driver ? driverTick : tickState(last);
    // `outputGain` is the device's set_output_gain, over its routed gain.
    const streams = sources.map(source => {
        const ratio = proportionalSides(source);
        // Sides kept apart only when they are not the mono samples scaled.
        const apart = Boolean(source.stereo) && !ratio;
        return {
            ...source, ratio, outputGain: 1, rendered: 0, native: 0, pending: [],
            // What a stream routed into another renders before its speaker gain, from
            // absolute sample `rawBase`, kept until every reader has passed it.
            feeds: sources.some(other => other.inputs?.some(input => input.tag === source.tag)), raw: [], rawBase: 0,
            // Set once the device takes a stream below the speaker's rate.
            resampled: false, channels: [],
            // A chip rendering above the speaker's rate, kept at its own rate for
            // MAME's resampler (see render): its absolute index and recent samples.
            // `outputs`: the same by output, for a device that reads this one's
            // stream, which takes each output through the resampler on its own.
            lofi: { base: 0, rate: 0, history: [], sides: apart ? [[], []] : undefined, outputs: [] },
            // Native samples a write rendered past the last speaker sample (see
            // renderAhead), mixed and by output, the next speaker samples' first.
            lead: { mixed: [], lanes: [] },
            // What it rendered at its own rate, by output from absolute sample
            // `base`, for a device reading it at that same rate (see `sameRate`),
            // kept until every such reader has passed it.
            same: { base: 0, lanes: [], length: 0, passed: new Map() },
            // A stream MAME's update timer alone brings up to date (see
            // `streamsUpdate`): how far it has been updated, and what that made,
            // from speaker sample `base` on.
            late: { updated: 0, base: 0, samples: [] },
            // On a stereo board, what it gave the left and the right.
            sides: apart ? [[], []] : undefined,
        };
    });
    const stereo = sources.some(source => source.stereo);
    const state = { emitted: 0, streams };
    // The devices an acceptance gate watches, each reported as it renders.
    const observed = streams.filter(stream => context.observeStreams?.includes(stream.tag));
    // MAME's `sound_stream` surface, one output, over `due` samples at `rate`.
    const byTag = new Map(streams.map(stream => [stream.tag, stream]));
    const readersOf = new Map(streams.map(stream => [stream.tag,
        streams.filter(other => other !== stream && other.inputs?.some(input => input.tag === stream.tag)).map(other => other.tag)]));
    // A device reading a stream that runs at its own rate takes its samples
    // as they are: sound_stream::do_update resamples only where the rates
    // differ. Taito SJ's volume DISCRETE is clocked at dac.cpp's 1,536,000 Hz
    // for that reason, and is the DAC's two rails sample for sample.
    const sameRate = (feeder, reader) => {
        const rate = context.deviceStreamRate?.(reader) ?? 0;
        return rate > STREAM_AUDIO_RATE && context.deviceStreamRate?.(feeder) === rate ? rate : 0;
    };
    const EMPTY_READERS = [];
    const ZERO_READER = () => () => 0;
    const streamSurface = (frame) => {
        const lane = (channel) => {
            const idx = Number(channel) || 0;
            let existing = frame.lanes[idx];
            if (existing)
                return existing;
            let buf = frame.scratchLanes[idx];
            if (!buf || buf.length < frame.due) {
                buf = new Float64Array(Math.max(frame.due, 64));
                frame.scratchLanes[idx] = buf;
            }
            else {
                buf.fill(0, 0, frame.due);
            }
            frame.lanes[idx] = buf;
            return buf;
        };
        const put = (channel, index, value) => {
            const at = Number(index);
            if (at >= 0 && at < frame.due)
                (frame.lanes[Number(channel) || 0] ?? lane(channel))[at] = Number(value);
            return 0;
        };
        // sound_stream::add: the Namco WSG sums its voices into one output.
        const add = (channel, index, value) => {
            const at = Number(index);
            if (at >= 0 && at < frame.due)
                lane(channel)[at] += Number(value);
            return 0;
        };
        return {
            samples: () => frame.due,
            sample_rate: () => frame.rate,
            // As many as the device allocated (a YM2203's four: ymfm renders only
            // `output_count()` of them, so an ALL_OUTPUTS route that answered one
            // heard the FM and none of the SSG), or as many as its routes name.
            output_count: () => surfaces(frame.tag)[0]?.outputs ?? Math.max(1, frame.outputGains?.length ?? 1),
            input_count: () => frame.inputs?.length ?? 0,
            get: (input, index) => (frame.readers[Number(input)] ??= frame.reader(Number(input)))(Number(index)),
            put,
            put_clamp: (channel, index, value, clamp = 1) => put(channel, index, Math.max(-Number(clamp), Math.min(Number(clamp), Number(value)))),
            add,
            // sound.h takes `s32 sample, s32 max`: a float argument is truncated on
            // the way in. The OKIM6295 passes `clock(nibble) * m_volume`, and kept
            // whole, every volume below 0 dB played a fraction louder (#349).
            add_int: (channel, index, value, max) => add(channel, index, (Number(max) | 0) ? (Number(value) | 0) / (Number(max) | 0) : 0),
            put_int: (channel, index, value, max) => put(channel, index, (Number(max) | 0) ? (Number(value) | 0) / (Number(max) | 0) : 0),
            put_int_clamp: (channel, index, value, max) => {
                const limit = Number(max) | 0;
                return put(channel, index, limit ? Math.max(-limit, Math.min(limit - 1, Number(value) | 0)) / limit : 0);
            },
            fill: (channel, value, start = 0, count = frame.due - Number(start)) => void lane(channel).fill(Number(value), Number(start), Number(start) + Number(count)),
        };
    };
    const updateFrames = new Map();
    const update = (tag, due, rate, outputGains, inputs, start = 0) => {
        // One lane per output: put() sets a sample of its own output, and the
        // speaker sums the outputs routed to it, each at its route's gain.
        // Skip input-routing setup when the device has no routed stream inputs.
        let direct;
        let readers = EMPTY_READERS;
        let reader = ZERO_READER;
        if (inputs && inputs.length > 0) {
            const byInput = [];
            for (const source of inputs)
                (byInput[source.input] ??= []).push(source);
            direct = new Set(inputs.filter(source => rate > STREAM_AUDIO_RATE && sameRate(source.tag, tag) === rate).map(source => source.tag));
            readers = [];
            reader = (input) => {
                const reads = [];
                for (const source of byInput[input] ?? []) {
                    const feeder = byTag.get(source.tag);
                    if (!feeder)
                        continue;
                    const gain = source.gain;
                    if (direct.has(source.tag)) {
                        const offset = start - feeder.same.base;
                        if (source.output >= 0) {
                            const kept = feeder.same.lanes[source.output];
                            reads.push((sum, index) => sum + (kept?.[offset + index] ?? 0) * gain);
                        }
                        else {
                            const all = feeder.same.lanes;
                            reads.push((sum, index) => {
                                for (const kept of all)
                                    sum += (kept?.[offset + index] ?? 0) * gain;
                                return sum;
                            });
                        }
                        continue;
                    }
                    const at = (index) => Math.floor((start + index) * STREAM_AUDIO_RATE / rate) - feeder.rawBase;
                    if (source.output >= 0) {
                        const kept = feeder.raw[source.output];
                        reads.push((sum, index) => sum + (kept?.[at(index)] ?? 0) * gain);
                    }
                    else {
                        const all = feeder.raw;
                        reads.push((sum, index) => {
                            const position = at(index);
                            for (const kept of all)
                                sum += (kept?.[position] ?? 0) * gain;
                            return sum;
                        });
                    }
                }
                if (reads.length === 0)
                    return () => 0;
                if (reads.length === 1) {
                    const only = reads[0];
                    return index => only(0, index);
                }
                return index => {
                    let sum = 0;
                    for (const read of reads)
                        sum = read(sum, index);
                    return sum;
                };
            };
        }
        let held = updateFrames.get(tag);
        if (!held || held.frame.busy) {
            const frame = {
                tag, due, rate, lanes: [], scratchLanes: [], scratchMixed: new Float64Array(64),
                readers, reader, busy: false,
            };
            const fresh = { frame, surface: streamSurface(frame) };
            if (!held)
                updateFrames.set(tag, fresh);
            held = fresh;
        }
        const frame = held.frame;
        const lanes = frame.lanes;
        lanes.length = 0;
        frame.due = due;
        frame.rate = rate;
        frame.outputGains = outputGains;
        frame.inputs = inputs;
        frame.readers = readers;
        frame.reader = reader;
        frame.busy = true;
        countStreamUpdate(tag, due);
        try {
            context.callDevice(tag, 'sound_stream_update', held.surface);
        }
        finally {
            frame.busy = false;
        }
        // Every sample a device's stream made, at its own rate and before
        // anything mixes or resamples it: what MAME's instrumented build writes
        // per stream, for `mamekit levels --chips` to set beside it.
        if (context.streamSamples && due > 0)
            context.streamSamples(tag, rate, lanes, due);
        // Kept at its own rate for the readers that run at it, and dropped once
        // each has read past.
        const self = byTag.get(tag);
        const tagReaders = readersOf.get(tag);
        if (self && due > 0 && tagReaders && tagReaders.length > 0 && tagReaders.some(r => sameRate(tag, r) === rate)) {
            const same = self.same;
            if (!same.length || same.base + same.length !== start) {
                same.base = start;
                same.length = 0;
                same.lanes.length = 0;
            }
            for (let output = 0; output < Math.max(lanes.length, same.lanes.length); output++) {
                const kept = same.lanes[output] ??= [];
                while (kept.length < same.length)
                    kept.push(0);
                const values = lanes[output];
                for (let at = 0; at < due; at++)
                    kept.push(values?.[at] ?? 0);
            }
            same.length += due;
        }
        if (direct && direct.size > 0) {
            for (const feederTag of direct) {
                const same = byTag.get(feederTag).same;
                same.passed.set(tag, start + due);
                let passed = Infinity;
                for (const r of readersOf.get(feederTag) ?? []) {
                    if (sameRate(feederTag, r) === rate)
                        passed = Math.min(passed, same.passed.get(r) ?? 0);
                }
                const drop = Math.min(same.length, passed - same.base);
                // Every read is from `same.base`, so the front can wait for a batch;
                // read to the end, the lanes are simply emptied.
                if (drop > 0 && drop === same.length) {
                    for (const kept of same.lanes)
                        if (kept)
                            kept.length = 0;
                    same.base += drop;
                    same.length = 0;
                }
                else if (drop >= HISTORY_TRIM_BATCH) {
                    for (const kept of same.lanes)
                        kept?.splice(0, drop);
                    same.base += drop;
                    same.length -= drop;
                }
            }
        }
        if (!outputGains && lanes.length <= 1) {
            let mixed = lanes[0];
            if (!mixed) {
                if (frame.scratchMixed.length < due)
                    frame.scratchMixed = new Float64Array(Math.max(due, 64));
                else
                    frame.scratchMixed.fill(0, 0, due);
                mixed = frame.scratchMixed;
            }
            return { mixed, lanes, count: due };
        }
        if (frame.scratchMixed.length < due)
            frame.scratchMixed = new Float64Array(Math.max(due, 64));
        else
            frame.scratchMixed.fill(0, 0, due);
        const samples = frame.scratchMixed;
        for (let channel = 0; channel < lanes.length; channel++) {
            const values = lanes[channel];
            if (!values)
                continue;
            const gain = outputGains ? outputGains[channel] ?? 0 : 1;
            if (gain)
                for (let index = 0; index < due; index++)
                    samples[index] += values[index] * gain;
        }
        return { mixed: samples, lanes, count: due };
    };
    // What a feeder rendered, kept by output for the devices reading it.
    // An output the device left unwritten this time is silence there.
    const keep = (stream, lanes, count) => {
        const length = stream.rendered - stream.rawBase;
        for (let output = 0; output < Math.max(lanes.length, stream.raw.length); output++) {
            const kept = stream.raw[output] ??= [];
            while (kept.length < length)
                kept.push(0);
            const values = lanes[output];
            if (values)
                for (let index = 0; index < count; index++)
                    kept.push(values[index] * stream.outputGain);
            else
                for (let index = 0; index < count; index++)
                    kept.push(0);
        }
    };
    const surfaces = (tag) => context.deviceStreams?.(tag) ?? [];
    // A device with several streams, or one that moved its stream below the
    // speaker's rate, renders each at its own rate through the resampler. Every
    // other stream keeps the plain path below.
    const channelsOf = (stream) => {
        const allocated = surfaces(stream.tag);
        // A stream below the speaker's rate from the start (an OKIM6295 at
        // clock/132, the TIA at its clock) is resampled to it as MAME's mixer
        // does, not rendered a sample per speaker sample: that played the OKI
        // six times too fast.
        const slow = allocated.length === 1 && allocated[0].rate > 0 && allocated[0].rate < STREAM_AUDIO_RATE;
        if (allocated.length < 2 && !stream.resampled && !slow)
            return undefined;
        while (stream.channels.length < allocated.length) {
            const rate = allocated[stream.channels.length].rate;
            // Updated through the current sample, as a stream that starts here has
            // been. One sample short, a sample started in this same instant ran it at
            // the old rate and held a fractional position for the rest of its length.
            const written = Math.floor(time() * rate) + 1;
            stream.channels.push({
                rate, outputGain: 1, written, base: written, history: [], rendered: stream.rendered, pending: [],
                ...(stream.sides ? { sides: [{ history: [], pending: [] }, { history: [], pending: [] }] } : {}),
            });
        }
        return stream.channels;
    };
    // sound_stream::update: every source sample up to and including the current one.
    const updateChannel = (stream, index, last) => {
        const channel = stream.channels[index];
        const due = Math.min(MAX_SAMPLES_PER_UPDATE, last - channel.written + 1);
        if (due <= 0)
            return;
        if (last - channel.written + 1 > due) {
            // A stall: what it skipped is silence, not a burst to catch up on.
            channel.history.length = 0;
            for (const side of channel.sides ?? [])
                side.history.length = 0;
            channel.written = last - due + 1;
            channel.base = channel.written;
        }
        const surface = surfaces(stream.tag)[index];
        const from = channel.history.length;
        channel.history.length = from + due;
        channel.history.fill(0, from);
        // One lane per output, then summed at each output's route gain, as the
        // speaker-rate path does: a YM2203 at 20.8 kHz writes three SSG outputs
        // and its FM, routed at 0.4 and 0.2. Written into one slot, each output
        // overwrote the last and none had its own gain.
        const lanes = [];
        const lane = (output) => lanes[Number(output) || 0] ??= new Float64Array(due);
        surface.samples = () => due;
        surface.put = (output, at, value) => {
            if (at >= 0 && at < due)
                lane(output)[Number(at)] = Number(value);
            return 0;
        };
        surface.add = (output, at, value) => {
            if (at >= 0 && at < due)
                lane(output)[Number(at)] += Number(value);
            return 0;
        };
        countStreamUpdate(stream.tag, due);
        context.callDevice(stream.tag, 'sound_stream_update', surface);
        // Its own samples at its own rate, as the speaker-rate path hands them on
        // (`mamekit levels --chips`): an OKIM6295 at clock/132 renders only here.
        // One of a device's several streams is `<tag>~<n>`, n its place in the
        // device's allocation order, as `ourStreamKeys` pairs it with MAME's.
        // MAME's file begins at sample 0. This channel began at `written` (one
        // past the sample of its first update), so what lies before is silence,
        // written first: without it every sample sat that far early in the file.
        if (context.streamSamples) {
            const name = surfaces(stream.tag).length > 1 ? `${stream.tag}~${index}` : stream.tag;
            if (!channel.recorded) {
                channel.recorded = true;
                if (channel.written > 0)
                    context.streamSamples(name, channel.rate, [], channel.written);
            }
            context.streamSamples(name, channel.rate, lanes, due);
        }
        lanes.forEach((values, output) => {
            const weight = (stream.outputGains ? stream.outputGains[output] ?? 0 : 1) * channel.outputGain;
            if (weight)
                for (let at = 0; at < due; at++)
                    channel.history[from + at] += values[at] * weight;
        });
        channel.sides?.forEach((side, index) => {
            side.history.length = from;
            for (const value of sideMix(lanes, stream.stereo[index], due, channel.outputGain))
                side.history.push(value);
        });
        if (stream.feeds) {
            channel.lanes ??= [];
            for (let output = 0; output < Math.max(lanes.length, channel.lanes.length); output++) {
                const kept = channel.lanes[output] ??= [];
                kept.length = Math.min(kept.length, from);
                while (kept.length < from)
                    kept.push(0);
                const values = lanes[output];
                for (let at = 0; at < due; at++)
                    kept.push((values?.[at] ?? 0) * channel.outputGain);
            }
        }
        channel.written += due;
    };
    const renderChannels = (stream, channels, target) => {
        // A stream routed into another device is read by output at the speaker's
        // rate, before its speaker gain, as the other two paths keep it. Never
        // kept here, Berzerk's S14001A (at 20-35 kHz) fed its FILTER_VOLUME
        // nothing, and the speech was silent.
        const fed = [];
        let firstOutput = 0;
        for (const [index, channel] of channels.entries()) {
            updateChannel(stream, index, Math.floor((target - 1) * channel.rate / STREAM_AUDIO_RATE));
            const outputs = surfaces(stream.tag)[index]?.outputs ?? 1;
            const count = target - channel.rendered;
            if (count <= 0) {
                firstOutput += outputs;
                continue;
            }
            resampleChannel(channel, channel.rendered, count, stream.gain, channel.pending);
            for (const side of channel.sides ?? [])
                resampleChannel({ ...channel, history: side.history }, channel.rendered, count, 1, side.pending);
            if (stream.feeds && target > stream.rendered) {
                const shift = channel.rendered - stream.rendered;
                channel.lanes?.forEach((history, output) => {
                    const out = [];
                    resampleChannel({ ...channel, history, pending: out }, channel.rendered, count, 1, out);
                    const lane = fed[firstOutput + output] ??= new Float64Array(target - stream.rendered);
                    out.forEach((value, at) => { if (shift + at >= 0 && shift + at < lane.length)
                        lane[shift + at] += value; });
                });
            }
            firstOutput += outputs;
            channel.rendered = target;
            // Nothing behind the resampler's window is read again.
            const keep = Math.floor(target * channel.rate / STREAM_AUDIO_RATE) - 8 - channel.base;
            if (keep > RATE_CHANGE_HISTORY) {
                channel.history.splice(0, keep - RATE_CHANGE_HISTORY);
                for (const lane of channel.lanes ?? [])
                    lane.splice(0, keep - RATE_CHANGE_HISTORY);
                for (const side of channel.sides ?? [])
                    side.history.splice(0, keep - RATE_CHANGE_HISTORY);
                channel.base += keep - RATE_CHANGE_HISTORY;
            }
        }
        if (stream.feeds && target > stream.rendered)
            keep(stream, fed, target - stream.rendered);
        for (let index = stream.rendered; index < target; index++) {
            let sum = 0;
            for (const channel of channels)
                sum += channel.pending[index - stream.rendered] ?? 0;
            stream.pending.push(sum);
        }
        stream.sides?.forEach((pending, index) => {
            for (let at = stream.rendered; at < target; at++) {
                let sum = 0;
                for (const channel of channels)
                    sum += channel.sides?.[index]?.pending[at - stream.rendered] ?? 0;
                pending.push(sum);
            }
            for (const channel of channels)
                channel.sides?.[index]?.pending.splice(0, target - stream.rendered);
        });
        for (const channel of channels)
            channel.pending.splice(0, target - stream.rendered);
        stream.rendered = Math.max(stream.rendered, target);
    };
    /** Renders a native-rate chip on to native sample `end`, kept as lead. */
    const renderNative = (stream, end, native) => {
        if (end <= stream.native)
            return;
        const { mixed, lanes, count } = update(stream.tag, end - stream.native, native, stream.outputGains, stream.inputs, stream.native);
        const lead = stream.lead;
        const behind = lead.mixed.length;
        for (let index = 0; index < count; index++)
            lead.mixed.push(mixed[index]);
        for (let output = 0; output < lanes.length; output++) {
            const values = lanes[output];
            if (!values)
                continue;
            const kept = lead.lanes[output] ??= [];
            while (kept.length < behind)
                kept.push(0);
            for (let index = 0; index < count; index++)
                kept.push(values[index]);
        }
        for (const kept of lead.lanes)
            while (kept && kept.length < lead.mixed.length)
                kept.push(0);
        stream.native = end;
    };
    /**
     * A native-rate chip's samples from where the speaker last took them up to
     * `end`: those a write rendered ahead first (renderAhead), then new ones.
     */
    const takeNative = (stream, end, native) => {
        const lead = stream.lead;
        if (!lead.mixed.length) {
            const fresh = update(stream.tag, Math.max(0, end - stream.native), native, stream.outputGains, stream.inputs, stream.native);
            stream.native = Math.max(stream.native, end);
            return fresh;
        }
        renderNative(stream, end, native);
        const count = Math.max(0, end - (stream.native - lead.mixed.length));
        // Usually all of it: read straight from lead and clear once consumed,
        // without allocating a Float64Array copy per lane.
        if (count >= lead.mixed.length) {
            return {
                mixed: lead.mixed,
                lanes: lead.lanes,
                count: lead.mixed.length,
                clearLead: () => {
                    lead.mixed.length = 0;
                    for (let output = 0; output < lead.lanes.length; output++) {
                        const kept = lead.lanes[output];
                        if (kept)
                            kept.length = 0;
                    }
                },
            };
        }
        const take = (kept) => kept ? Float64Array.from(kept.splice(0, count)) : new Float64Array(count);
        return { mixed: take(lead.mixed), lanes: lead.lanes.map(take), count };
    };
    /**
     * `sound_stream::update()` before a register write: the chip renders
     * through the write's own sample, `floor(now * rate)` inclusive, as MAME's
     * does. The speaker-rate catch-up alone stopped at the last speaker sample,
     * up to 1/48000 s short. ymfm reads how far its stream has rendered when a
     * timer is loaded (timer B's `m_total_clocks & 15`), so one FM sample short
     * Bubble Bobble's YM2203 armed its timer 72 clocks long and the sound CPU
     * took its IRQ 24 us after MAME's (#278). A chip reading feeders kept at
     * the speaker's rate still stops at the speaker sample; one whose feeders
     * all run at its own rate renders them through the same sample first.
     * At time zero MAME updates nothing (`machine().time().is_zero()`): a
     * write during power-on would render a DISCRETE device before its tasks
     * are set up, and Asteroids' never finished.
     */
    const renderAhead = (stream) => {
        if (!(time() > 0))
            return;
        const rate = context.deviceStreamRate?.(stream.tag) ?? 0;
        if (rate <= STREAM_AUDIO_RATE) {
            render(stream, now() + 1);
            return;
        }
        render(stream, now());
        if (stream.lofi.rate !== rate)
            return;
        const end = Math.floor(time() * rate) + 1;
        // Its feeders first, where they run at its rate and read nothing
        // themselves; any other feeder is kept at the speaker's rate.
        const feeders = (stream.inputs ?? []).map(input => byTag.get(input.tag));
        if (feeders.some(feeder => !feeder || feeder.inputs?.length || feeder.lofi.rate !== rate || sameRate(feeder.tag, stream.tag) !== rate))
            return;
        for (const feeder of feeders)
            renderNative(feeder, end, rate);
        renderNative(stream, end, rate);
    };
    /**
     * A stream whose content is what machine time says at the update (a
     * cassette's tape, read from `get_position()` on), on a board whose
     * scheduler runs MAME's sound update timer. Nothing else updates such a
     * stream in MAME, so it is updated there and only there: each 1/50 s of it
     * is made at that period's end, with the device as it then stands, and is
     * heard one period on, where MAME's own mix puts it out. Rendered whenever
     * the mix ran, the Spectrum's tape was read from wherever the tape stood at
     * each mix, and its loading sound was not MAME's from the first sample.
     */
    const onUpdate = (stream) => !stream.inputs?.length && !stream.feeds && !stream.sides && context.deviceStreamOnUpdate?.(stream.tag) === true &&
        !((context.deviceStreamRate?.(stream.tag) ?? 0) > STREAM_AUDIO_RATE) && !channelsOf(stream);
    const streamsUpdate = (count, hz) => {
        const period = Math.floor(STREAM_AUDIO_RATE / hz);
        // Through the sample the update falls in, as every stream update is.
        const end = Math.floor(count * STREAM_AUDIO_RATE / hz) + 1;
        for (const stream of streams) {
            if (!onUpdate(stream))
                continue;
            const late = stream.late;
            // A loaded state, or the first update after one, starts a period back.
            if (end - late.updated > 2 * period || end < late.updated)
                late.updated = end - period;
            const due = end - late.updated;
            if (due <= 0)
                continue;
            const { mixed, count: dueCount } = update(stream.tag, due, STREAM_AUDIO_RATE, stream.outputGains, undefined, late.updated);
            if (!late.samples.length)
                late.base = Math.max(late.updated + period, stream.rendered);
            const gain = stream.gain * stream.outputGain;
            for (let index = 0; index < dueCount; index++)
                late.samples.push(mixed[index] * gain);
            late.updated = end;
        }
    };
    const render = (stream, target) => {
        if (!Number.isFinite(target))
            return;
        // What a device reads from its inputs must exist before it renders.
        for (const input of stream.inputs ?? []) {
            const feeder = byTag.get(input.tag);
            if (feeder && feeder !== stream)
                render(feeder, target);
        }
        const channels = channelsOf(stream);
        if (channels) {
            if (target > stream.rendered)
                renderChannels(stream, channels, target);
            return;
        }
        if (onUpdate(stream)) {
            const late = stream.late;
            for (; stream.rendered < target; stream.rendered++) {
                if (stream.rendered < late.base || !late.samples.length) {
                    stream.pending.push(0);
                    continue;
                }
                stream.pending.push(late.samples.shift());
                late.base++;
            }
            return;
        }
        // A chip that allocated its stream at its own rate -- an NES cartridge's
        // VRC6 at its 1.79 MHz clock, stepping the chip once a sample -- renders
        // at that rate and reaches the speaker, or a device reading it, through
        // MAME's resampler. A device at machine().sample_rate() renders as is.
        const rate = context.deviceStreamRate?.(stream.tag) ?? 0;
        const native = rate > STREAM_AUDIO_RATE ? rate : 0;
        // The resampler reads absolute source indices, which hold at one rate: a
        // chip that changed its own (set_sample_rate) starts its history again.
        if (native && stream.lofi.rate !== native) {
            if (stream.lofi.rate)
                stream.native = Math.floor(stream.rendered * native / STREAM_AUDIO_RATE);
            stream.lead.mixed.length = 0;
            stream.lead.lanes.length = 0;
            stream.lofi.rate = native;
            stream.lofi.history.length = 0;
            for (const side of stream.lofi.sides ?? [])
                side.length = 0;
            for (const output of stream.lofi.outputs)
                output.length = 0;
        }
        while (stream.rendered < target) {
            const due = Math.min(MAX_SAMPLES_PER_UPDATE, target - stream.rendered);
            if (!native) {
                const gain = stream.gain * stream.outputGain;
                const { mixed, lanes, count: dueCount } = update(stream.tag, due, STREAM_AUDIO_RATE, stream.outputGains, stream.inputs, stream.rendered);
                for (let index = 0; index < dueCount; index++)
                    stream.pending.push(mixed[index] * gain);
                stream.sides?.forEach((pending, side) => {
                    const sideValues = sideMix(lanes, stream.stereo[side], dueCount, stream.outputGain);
                    for (let index = 0; index < dueCount; index++)
                        pending.push(sideValues[index]);
                });
                if (stream.feeds)
                    keep(stream, lanes, dueCount);
                stream.rendered += due;
                continue;
            }
            const end = Math.floor((stream.rendered + due) * native / STREAM_AUDIO_RATE);
            const start = stream.native - stream.lead.mixed.length;
            const { mixed, lanes, count: nativeCount, clearLead } = takeNative(stream, end, native);
            // To the speaker through MAME's own resampler (audio_resampler_lofi,
            // its default): blocks of 1 + fs/ft native samples averaged, then cubic
            // interpolation, which rolls the top octave off. A plain mean of each
            // output's span left an AY at 187.5 kHz up to 6.7 dB brighter than
            // MAME above 12 kHz (Mat Mania).
            const lofi = stream.lofi;
            if (!lofi.history.length)
                lofi.base = start;
            const outGain = stream.outputGain;
            for (let index = 0; index < nativeCount; index++)
                lofi.history.push(mixed[index] * outGain);
            resampleChannel({ rate: native, outputGain: 1, written: end, base: lofi.base, history: lofi.history, rendered: stream.rendered, pending: stream.pending }, stream.rendered, due, stream.gain, stream.pending);
            lofi.sides?.forEach((history, side) => {
                const sideValues = sideMix(lanes, stream.stereo[side], nativeCount, outGain);
                for (let index = 0; index < nativeCount; index++)
                    history.push(sideValues[index]);
                resampleChannel({ rate: native, outputGain: 1, written: end, base: lofi.base, history, rendered: stream.rendered, pending: stream.sides[side] }, stream.rendered, due, 1, stream.sides[side]);
            });
            // Nothing behind the resampler's window is read again.
            const behind = end - 8 * (2 + Math.floor(native / STREAM_AUDIO_RATE)) - lofi.base;
            // A device reading this stream takes it through the same resampler,
            // an output at a time (sound_stream::do_update's `r.m_resampler->apply`
            // into the reader's input buffer). Given each output's span's mean
            // instead, Time Pilot's six RC filters heard their AYs 23 to 32 dB off
            // MAME's from the first sample, with every chip's own stream the same
            // (#309: `mamekit levels --chips`).
            let fed;
            if (stream.feeds) {
                fed = [];
                const count = Math.max(lanes.length, lofi.outputs.length);
                for (let output = 0; output < count; output++) {
                    const history = lofi.outputs[output] ??= [];
                    // An output first written late starts level with the others.
                    while (history.length < lofi.history.length - nativeCount)
                        history.push(0);
                    const values = lanes[output];
                    for (let at = 0; at < nativeCount; at++)
                        history.push(values?.[at] ?? 0);
                    const resampled = [];
                    resampleChannel({ rate: native, outputGain: 1, written: end, base: lofi.base, history, rendered: stream.rendered, pending: resampled }, stream.rendered, due, 1, resampled);
                    fed[output] = Float64Array.from(resampled);
                }
            }
            clearLead?.();
            if (behind > RATE_CHANGE_HISTORY + HISTORY_TRIM_BATCH) {
                lofi.history.splice(0, behind - RATE_CHANGE_HISTORY);
                for (const side of lofi.sides ?? [])
                    side.splice(0, behind - RATE_CHANGE_HISTORY);
                for (const output of lofi.outputs)
                    output.splice(0, behind - RATE_CHANGE_HISTORY);
                lofi.base += behind - RATE_CHANGE_HISTORY;
            }
            if (fed)
                keep(stream, fed, due);
            stream.rendered += due;
        }
    };
    const now = () => Math.floor(time() * STREAM_AUDIO_RATE);
    // The netlist: each feeder renders at its own rate through the same stream
    // surface, every sample lands in the solver at its own time, earliest
    // first across the feeders, and the netlist is read once a speaker sample.
    // The netlist is a stream at its own rate: sampled once a sample of that
    // rate, and brought to the speaker through MAME's resampler like any other
    // stream above the speaker's rate. Sampled at the speaker's rate instead,
    // 1942's netlist (93,750 Hz) kept every level but lost the edges between
    // its samples, and the onsets of its notes with them (#309).
    const netlistRate = netlist?.rate && netlist.rate > 0 ? netlist.rate : STREAM_AUDIO_RATE;
    const netlistGain = netlist?.solver.outputGain ?? 1;
    // Host-side per-chip studio mixer (never saved; zero cost unless opened or tweaked).
    const SCOPE_LEN = 128;
    const deviceLabel = (tag, fallbackKind) => {
        const dev = context.board.devices?.find(candidate => candidate.tag === tag);
        return dev?.type ? `${tag} (${dev.type})` : fallbackKind ? `${tag} (${fallbackKind})` : tag;
    };
    const makeChannel = (id, kind, rate, routedGain) => ({
        id,
        label: deviceLabel(id, kind === 'netlist' ? 'NETLIST' : undefined),
        kind,
        rate,
        routedGain,
        muted: false,
        solo: false,
        gain: 1,
        peak: 0,
        rms: 0,
        scope: new Float32Array(SCOPE_LEN),
        scopePos: 0,
        sumSq: 0,
        sampleCount: 0,
    });
    const streamChannels = streams.map(stream => makeChannel(stream.tag, 'stream', context.deviceStreamRate?.(stream.tag) || STREAM_AUDIO_RATE, stream.gain));
    const netlistChannel = netlist ? makeChannel(netlist.tag ?? 'netlist', 'netlist', netlistRate, netlistGain) : undefined;
    const feederChannels = new Map();
    for (const tag of netlistFeeders) {
        const routeGain = netlist?.feeds.filter(f => f.tag === tag).reduce((sum, f) => sum + f.gain, 0) ?? 1;
        feederChannels.set(tag, makeChannel(tag, 'feeder', context.deviceStreamRate?.(tag) || STREAM_AUDIO_RATE, routeGain));
    }
    const allChannels = [
        ...streamChannels,
        ...(netlistChannel ? [netlistChannel] : []),
        ...feederChannels.values(),
    ];
    let mixerActive = false;
    let meteringActive = false;
    let anySolo = false;
    const refreshMixerFlags = () => {
        anySolo = allChannels.some(ch => ch.solo);
        mixerActive = anySolo || allChannels.some(ch => ch.muted || ch.gain !== 1);
    };
    const channelGain = (ch) => {
        if (!ch)
            return 1;
        if (ch.muted)
            return 0;
        if (anySolo && !ch.solo) {
            // Soloing a feeder into the netlist still needs the netlist output open so the feeder is heard.
            if (ch.kind === 'netlist' && [...feederChannels.values()].some(f => f.solo))
                return ch.gain;
            return 0;
        }
        return ch.gain;
    };
    const pushChannelSample = (ch, value) => {
        if (!ch)
            return;
        const abs = Math.abs(value);
        if (abs > ch.peak)
            ch.peak = abs;
        ch.sumSq += value * value;
        ch.sampleCount++;
        ch.scope[ch.scopePos] = value;
        ch.scopePos = (ch.scopePos + 1) & (SCOPE_LEN - 1);
    };
    const updateChannelMeters = (ch, pending, count) => {
        let peak = 0;
        let sumSq = 0;
        const step = Math.max(1, Math.floor(count / SCOPE_LEN));
        for (let i = 0; i < count; i++) {
            const s = pending[i] ?? 0;
            const a = Math.abs(s);
            if (a > peak)
                peak = a;
            sumSq += s * s;
            if (i % step === 0) {
                ch.scope[ch.scopePos] = s;
                ch.scopePos = (ch.scopePos + 1) & (SCOPE_LEN - 1);
            }
        }
        ch.peak = Math.max(peak, ch.peak * 0.72);
        ch.rms = count > 0 ? Math.sqrt(sumSq / count) : ch.rms * 0.72;
    };
    const flushFeederMeters = () => {
        for (const ch of feederChannels.values()) {
            if (ch.sampleCount > 0) {
                ch.rms = Math.sqrt(ch.sumSq / ch.sampleCount);
                ch.sumSq = 0;
                ch.sampleCount = 0;
            }
            else {
                ch.peak *= 0.72;
                ch.rms *= 0.72;
            }
        }
    };
    const mixerControl = {
        channels: () => allChannels,
        setMuted: (id, muted) => {
            const ch = allChannels.find(c => c.id === id);
            if (!ch)
                return;
            ch.muted = muted;
            refreshMixerFlags();
        },
        setSolo: (id, solo) => {
            const ch = allChannels.find(c => c.id === id);
            if (!ch)
                return;
            ch.solo = solo;
            refreshMixerFlags();
        },
        setGain: (id, gain) => {
            const ch = allChannels.find(c => c.id === id);
            if (!ch)
                return;
            ch.gain = Math.max(0, Math.min(2, Number.isFinite(gain) ? gain : 1));
            refreshMixerFlags();
        },
        resetMixer: () => {
            for (const ch of allChannels) {
                ch.muted = false;
                ch.solo = false;
                ch.gain = 1;
            }
            refreshMixerFlags();
        },
        setMetering: active => {
            meteringActive = active;
            if (!active) {
                for (const ch of allChannels) {
                    ch.peak = 0;
                    ch.rms = 0;
                    ch.sumSq = 0;
                    ch.sampleCount = 0;
                }
            }
        },
        ...(netlist ? {
            netlist: {
                inspect: () => netlist.solver.inspect(),
                setComponentScale: (id, scale) => netlist.solver.setComponentScale(id, scale),
                resetComponents: () => netlist.solver.resetComponents(),
            },
        } : {}),
    };
    const netlistNode = netlist ? {
        pending: [],
        rendered: 0,
        // Its own samples so far, and the recent ones the resampler reads.
        native: 0,
        base: 0,
        history: [],
        // MAME's update blocks (renderNetlist): how many have ended, the first
        // sample of the one in progress, and the netlist time the last ended at.
        blocks: 0,
        first: 0,
        since: 0,
        // A driver write into the netlist updates its stream there and then
        // (update_to_current_time): the block in progress ends at the write's
        // sample, not at the next 50 Hz update. That sample, and the write's time.
        cut: undefined,
        cutTime: 0,
        // When each feeder's next tick was queued (feeder.queued): the netlist's
        // queue runs the last queued first among ticks due at the same time.
        queued: 0,
        feeders: [...netlistFeeders].map(tag => ({
            tag,
            routes: netlist.feeds.filter(feed => feed.tag === tag),
            // At reset the inputs' first ticks are queued in their channels' order.
            queued: Math.min(...netlist.feeds.filter(feed => feed.tag === tag).map(feed => feed.input)) - netlist.feeds.length,
            native: 0,
            lanes: [],
            start: 0,
            next: 0,
            // nld_sound_in's clock: the netlist time of its next tick, how many it
            // has had this block, and the block's first sample.
            fire: Math.floor(NETLIST_TICKS / netlistRate),
            pos: 0,
            from: 0,
            observed: context.observeStreams?.includes(tag) ?? false,
            level: 0,
            // What a write rendered past the last speaker sample (renderFeederAhead),
            // by output: the next chunk's first samples.
            lead: [],
        })),
    } : undefined;
    /** The netlist's own samples on to `nativeEnd` (exclusive), at its rate. */
    const renderNetlistNative = (nativeEnd) => {
        if (!netlistNode || !netlist)
            return;
        while (netlistNode.native < nativeEnd) {
            const chunkEnd = Math.min(nativeEnd, netlistNode.native + MAX_SAMPLES_PER_UPDATE);
            const nativeDue = chunkEnd - netlistNode.native;
            const end = chunkEnd / netlistRate;
            // The block the chunk ends in: its inputs are handed over through the
            // sample its update falls in (`handed` in tick), so they are rendered
            // through that sample, inclusive.
            let chunkBlock = netlistNode.blocks;
            while (Math.floor((chunkBlock + 1) * netlistRate / STREAMS_UPDATE_FREQUENCY) < chunkEnd - 1)
                chunkBlock++;
            // A write's cut is in the block in progress, which the counter reaches
            // only as the loop passes the last block's end: a cut just past one had
            // the next block's whole inputs rendered, 2,788 of Scramble's AY samples
            // ahead of the sound CPU.
            const chunkCut = netlistNode.cut !== undefined && chunkEnd - 1 <= netlistNode.cut;
            for (const feeder of netlistNode.feeders) {
                const rate = context.deviceStreamRate?.(feeder.tag) || STREAM_AUDIO_RATE;
                const handedThrough = chunkCut
                    ? Math.floor(netlistNode.cutTime * rate)
                    : Math.floor((chunkBlock + 1) * rate / STREAMS_UPDATE_FREQUENCY);
                const last = Math.max(Math.floor(end * rate), handedThrough + 1);
                const due = Math.max(0, last - feeder.native);
                // What a write already rendered comes first; the rest is rendered now.
                const ahead = Math.min(due, feeder.lead[0]?.length ?? 0);
                const { lanes: rest, count: restCount } = due > ahead
                    ? update(feeder.tag, due - ahead, rate, undefined, undefined, feeder.native + (feeder.lead[0]?.length ?? 0))
                    : { lanes: [], count: 0 };
                const lanes = [];
                for (let output = 0; output < Math.max(rest.length, feeder.lead.length); output++) {
                    const lane = lanes[output] = new Float64Array(due);
                    const led = feeder.lead[output];
                    for (let at = 0; at < ahead; at++)
                        lane[at] = led?.[at] ?? 0;
                    if (rest[output] && restCount > 0)
                        lane.set(rest[output].subarray(0, restCount), ahead);
                }
                for (const led of feeder.lead)
                    led.splice(0, ahead);
                feeder.lanes = lanes;
                feeder.start = feeder.native;
                feeder.next = feeder.native;
                feeder.native = last;
            }
            // MAME's netlist sound device, as it is written (netlist.cpp):
            //  - The device is updated STREAMS_UPDATE_FREQUENCY times a second, and
            //    each update is a block: the netlist runs to the start of the
            //    block's last sample.
            //  - An input's samples are handed over a block at a time and taken one
            //    a tick of a clock in the netlist (nld_sound_in), which starts one
            //    netlist sample in, ticks at the feeder's period from then on, and
            //    starts each block at the block's first sample. So in the first
            //    block a feeder's sample lands most of a netlist sample late, and
            //    from the second at its own start; a tick with no sample left sets
            //    nothing.
            //  - An output sample is what the output last changed to before the
            //    sample's end in the first block and before its start afterwards
            //    (netlist_mame_stream_output_device::process counts from the last
            //    block's end, zero at first); a block's last sample is the output
            //    as the netlist stopped.
            // Netlist time is whole ticks of 100 ps, so which of two things at the
            // same instant comes first is MAME's own answer. Frogger's power-on
            // swing is the first input sample landing at one netlist sample, read
            // a nanosecond after its solve: taken at the feeder's own first sample
            // it was a sample early, and read a period on it had decayed 2%.
            const perSample = Math.floor(NETLIST_TICKS / netlistRate);
            // Every tick due before `until` (or at it), earliest first.
            const tick = (until, inclusive) => {
                for (;;) {
                    let earliest;
                    // Among ticks due at the same time, the netlist's queue
                    // (timed_queue_linear::push) runs the one queued last: a new entry
                    // moves only past entries due earlier. Altered Beast's UPD7759 and
                    // YM2151 inputs tick together every 200 us, and which went first
                    // decided whether the speech current's change_state solve saw the
                    // YM's rails before or after their new samples.
                    for (const feeder of netlistNode.feeders) {
                        if ((inclusive ? feeder.fire <= until : feeder.fire < until) &&
                            (!earliest || feeder.fire < earliest.fire || (feeder.fire === earliest.fire && feeder.queued > earliest.queued)))
                            earliest = feeder;
                    }
                    if (!earliest)
                        return;
                    const rate = context.deviceStreamRate?.(earliest.tag) || STREAM_AUDIO_RATE;
                    const taken = earliest.from + earliest.pos;
                    const offset = taken - earliest.start;
                    // Within what the block was handed, and rendered: a tick past it sets nothing.
                    const handed = netlistNode.cut !== undefined && netlistNode.cut < Math.floor((netlistNode.blocks + 1) * netlistRate / STREAMS_UPDATE_FREQUENCY)
                        ? Math.floor(netlistNode.cutTime * rate)
                        : Math.floor((netlistNode.blocks + 1) * rate / STREAMS_UPDATE_FREQUENCY);
                    if (taken <= handed && offset >= 0 && taken < earliest.native) {
                        const when = earliest.fire / NETLIST_TICKS;
                        for (const route of earliest.routes) {
                            let value = 0;
                            if (route.output >= 0)
                                value = earliest.lanes[route.output]?.[offset] ?? 0;
                            else
                                for (const lane of earliest.lanes)
                                    value += lane?.[offset] ?? 0;
                            const feederGain = mixerActive ? channelGain(feederChannels.get(earliest.tag)) : 1;
                            netlist.solver.set(route.input, value * route.gain * feederGain, when);
                        }
                        if (earliest.observed) {
                            let value = 0;
                            for (const lane of earliest.lanes)
                                value += lane?.[offset] ?? 0;
                            earliest.level = value;
                        }
                        if (meteringActive) {
                            let value = 0;
                            for (const lane of earliest.lanes)
                                value += lane?.[offset] ?? 0;
                            pushChannelSample(feederChannels.get(earliest.tag), value);
                        }
                    }
                    earliest.pos++;
                    earliest.fire += Math.floor(NETLIST_TICKS / rate);
                    earliest.queued = ++netlistNode.queued;
                }
            };
            const made = new Float64Array(nativeDue);
            // The block in progress ends at the next 50 Hz update, or sooner at a
            // driver write's sample.
            const blockLast = () => {
                const periodic = Math.floor((netlistNode.blocks + 1) * netlistRate / STREAMS_UPDATE_FREQUENCY);
                return netlistNode.cut !== undefined ? Math.min(netlistNode.cut, periodic) : periodic;
            };
            const closeBlock = (last) => {
                const periodic = Math.floor((netlistNode.blocks + 1) * netlistRate / STREAMS_UPDATE_FREQUENCY);
                netlistNode.since = netlistSampleTick(last, netlistRate);
                netlistNode.first = last + 1;
                // The next block's inputs start where the update that ended this
                // one left each input stream: at a 50 Hz update, counted in whole
                // periods (in doubles, `blocks / 50 * rate` can fall a hair under
                // the sample it is and floor one short); at a write, its time.
                const periodicEnd = last === periodic;
                const cutTime = netlistNode.cutTime;
                if (periodicEnd) {
                    netlistNode.blocks++;
                    if (netlistNode.cut === last)
                        netlistNode.cut = undefined;
                }
                else {
                    netlistNode.cut = undefined;
                }
                for (const feeder of netlistNode.feeders) {
                    const rate = context.deviceStreamRate?.(feeder.tag) || STREAM_AUDIO_RATE;
                    feeder.from = (periodicEnd
                        ? Math.floor(netlistNode.blocks * rate / STREAMS_UPDATE_FREQUENCY)
                        : Math.floor(cutTime * rate)) + 1;
                    feeder.pos = 0;
                }
            };
            for (let index = 0; index < nativeDue; index++) {
                const sample = netlistNode.native + index;
                let last = blockLast();
                while (sample > last) {
                    closeBlock(last);
                    last = blockLast();
                }
                const closing = sample === last;
                // The sample holds what changed before its limit, counted in whole
                // (cut short) sample periods from the last block's end, and nothing
                // after the netlist stopped: the start of the block's last sample.
                const target = netlistSampleTick(last, netlistRate);
                const limit = Math.min(netlistNode.since + (sample - netlistNode.first + 1) * perSample, target + 1);
                tick(limit, false);
                // A solve's output reaches the stream a quantum after the solve
                // (analog_output_t::push), so the sample holds the solves up to two
                // ticks before its limit.
                // With a tick of 1942's AY landing 11 ticks before the limit (once
                // every 0.85 s, as the input clock's truncated period drifts round),
                // its solve a nanosecond on is exactly that one tick too late, and
                // MAME's block goes out on the previous input sample.
                made[index] = netlist.solver.read((limit - 1.5) / NETLIST_TICKS);
                // A tick up to the very end of a block is still that block's.
                if (closing)
                    tick(target, true);
                // A gate on a feeder (kungfum's MSM5205s into its netlist) watches
                // what it holds at each speaker sample, as a stream's is watched:
                // every native sample of a 384 kHz chip was millions of writes.
                for (const feeder of netlistNode.feeders) {
                    if (feeder.observed)
                        context.soundWrite(0, feeder.level, context.fraction(), `${feeder.tag}.stream`);
                }
                // Reset the output buffer immediately at the end of the block
                // (netlist_mame_stream_output_device::buffer_reset), before any
                // subsequent driver write can overwrite netlistNode.cut.
                if (closing)
                    closeBlock(last);
            }
            // A block's last ticks run past what it was handed (they set nothing),
            // but the next block starts again from just after its own start: what
            // they passed over is that block's first input (kungfum's AY, one
            // period late at 20.18 s), so it stays.
            for (const feeder of netlistNode.feeders) {
                const rate = context.deviceStreamRate?.(feeder.tag) || STREAM_AUDIO_RATE;
                const periodic = Math.floor((netlistNode.blocks + 1) * netlistRate / STREAMS_UPDATE_FREQUENCY);
                const nextFrom = (netlistNode.cut !== undefined && netlistNode.cut < periodic
                    ? Math.floor(netlistNode.cutTime * rate)
                    : Math.floor((netlistNode.blocks + 1) * rate / STREAMS_UPDATE_FREQUENCY)) + 1;
                feeder.next = Math.min(feeder.native, Math.max(feeder.start, Math.min(feeder.from + feeder.pos, nextFrom)));
            }
            // The netlist's own output, a stream like any other to a run that watches them.
            if (context.streamSamples && netlist.tag && nativeDue > 0)
                context.streamSamples(netlist.tag, netlistRate, [made], nativeDue);
            // Its route to the speaker scales it in the mix, after the stream.
            if (!netlistNode.history.length)
                netlistNode.base = netlistNode.native;
            for (const sample of made)
                netlistNode.history.push(sample * netlistGain);
            netlistNode.native = chunkEnd;
            // What a feeder rendered and the netlist has not yet taken (its last
            // sample or two begin at or after the netlist's last) waits for the
            // next chunk, ahead of whatever a write renders then. The rest is
            // scratch: a save must not carry a buffer whose length is only how far
            // this chunk happened to reach.
            for (const feeder of netlistNode.feeders) {
                const unread = feeder.native - feeder.next;
                if (unread > 0) {
                    const from = feeder.next - feeder.start;
                    const outputs = Math.max(feeder.lanes.length, feeder.lead.length);
                    for (let output = 0; output < outputs; output++) {
                        const lane = feeder.lanes[output];
                        const kept = Array.from({ length: unread }, (_unused, at) => lane?.[from + at] ?? 0);
                        feeder.lead[output] = [...kept, ...(feeder.lead[output] ?? [])];
                    }
                    feeder.native = feeder.next;
                }
                feeder.lanes = [];
            }
        }
    };
    /** The netlist on to speaker sample `target`: rendered at its own rate, then to the speaker's. */
    const renderNetlist = (target) => {
        if (!netlistNode || !netlist)
            return;
        // MAME updates the netlist's stream at its 50 Hz update and at a driver
        // write into it, never between: a block is run whole, its inputs rendered
        // through its end. Run to wherever the mix stood, a block ended there, and
        // each input tick past the inputs rendered so far set nothing: Altered
        // Beast's YM2151 (62.5 kHz) lost a sample at every chunk end, 16,000 a
        // second, and its mixer netlist drifted 25 dB below MAME's signal. So the
        // netlist runs through the blocks done by `target` (or a write's cut, run
        // by netlistWrite), and the mix waits for it, as MAME's speaker does.
        // Block k ends with sample floor((k + 1) * rate / 50); before the first
        // ends there is nothing to run. Let through, sample 0 alone ran block 0's
        // inputs to its end at power-on, and Scramble's AYs played 1,333 samples
        // made before the sound CPU's first writes, a tone off from MAME's ever after.
        const blocksDone = Math.floor(target * STREAMS_UPDATE_FREQUENCY / STREAM_AUDIO_RATE);
        const nativeDone = Math.max(netlistNode.native, blocksDone > 0 ? Math.floor(blocksDone * netlistRate / STREAMS_UPDATE_FREQUENCY) + 1 : 0);
        while (netlistNode.rendered < target) {
            // Its own samples due by the end of these speaker samples, as far as
            // the blocks done reach.
            const nativeEnd = Math.min(nativeDone, Math.floor((netlistNode.rendered + Math.min(MAX_SAMPLES_PER_UPDATE, target - netlistNode.rendered)) * netlistRate / STREAM_AUDIO_RATE));
            renderNetlistNative(nativeEnd);
            const count = Math.min(MAX_SAMPLES_PER_UPDATE, target - netlistNode.rendered, Math.floor(netlistNode.native * STREAM_AUDIO_RATE / netlistRate) - netlistNode.rendered);
            if (count <= 0)
                return;
            const written = netlistNode.native;
            if (netlistRate === STREAM_AUDIO_RATE) {
                const from = netlistNode.rendered - netlistNode.base;
                for (let at = 0; at < count; at++)
                    netlistNode.pending.push(netlistNode.history[from + at] ?? 0);
                const used = netlistNode.rendered + count - netlistNode.base;
                netlistNode.history.splice(0, used);
                netlistNode.base += used;
            }
            else {
                resampleChannel({ rate: netlistRate, outputGain: 1, written, base: netlistNode.base, history: netlistNode.history,
                    rendered: netlistNode.rendered, pending: netlistNode.pending }, netlistNode.rendered, count, 1, netlistNode.pending);
                // Nothing behind the resampler's window is read again.
                const behind = nativeEnd - 8 * (2 + Math.floor(netlistRate / STREAM_AUDIO_RATE)) - netlistNode.base;
                if (behind > RATE_CHANGE_HISTORY) {
                    netlistNode.history.splice(0, behind - RATE_CHANGE_HISTORY);
                    netlistNode.base += behind - RATE_CHANGE_HISTORY;
                }
            }
            netlistNode.rendered += count;
        }
    };
    /**
     * A driver write into the netlist (a NETLIST_LOGIC_INPUT or INT_INPUT) at
     * `seconds`: MAME's sync callback updates the netlist's stream first,
     * through the sample the write falls in (sound_stream::update, "hence the
     * +1"), which ends the block in progress there, and then runs the netlist
     * to the write. At time zero nothing is updated.
     */
    const netlistWrite = (seconds) => {
        if (!netlistNode || !netlist)
            return;
        renderNetlist(Math.floor(seconds * STREAM_AUDIO_RATE));
        if (!(seconds > 0))
            return;
        const sample = Math.floor(seconds * netlistRate);
        if (sample < netlistNode.native || sample < netlistNode.first)
            return;
        netlistNode.cut = sample;
        netlistNode.cutTime = seconds;
        renderNetlistNative(sample + 1);
    };
    // A save takes the netlist's node voltages and its feeders' positions too.
    if (netlistNode && netlist)
        Object.assign(state, { netlist: netlistNode, solver: netlist.solver });
    for (const feeder of netlistNode?.feeders ?? []) {
        // A feeder updates its stream before every write (an AY's register), as
        // MAME's does: the netlist catches up to now first, and then the feeder
        // itself to the sample the write falls in (sound_stream::update renders
        // through the current sample, "hence the +1"), at its own rate. Brought
        // only to the last speaker sample, a write took effect up to four of an
        // AY's samples early: 1942's tones started on another phase from MAME's.
        context.bindDeviceCall(feeder.tag, 'stream.update', () => {
            renderNetlist(now());
            const rate = context.deviceStreamRate?.(feeder.tag) || STREAM_AUDIO_RATE;
            const have = feeder.native + (feeder.lead[0]?.length ?? 0);
            const due = Math.floor(time() * rate) + 1 - have;
            if (due > 0) {
                const { lanes } = update(feeder.tag, due, rate, undefined, undefined, have);
                const outputs = Math.max(lanes.length, feeder.lead.length, 1);
                for (let output = 0; output < outputs; output++) {
                    const led = feeder.lead[output] ??= new Array(have - feeder.native).fill(0);
                    const lane = lanes[output];
                    for (let at = 0; at < due; at++)
                        led.push(lane?.[at] ?? 0);
                }
            }
            return 0;
        });
        context.bindDeviceCall(feeder.tag, 'stream.end_time', () => (netlistNode?.rendered ?? 0) / STREAM_AUDIO_RATE);
        context.bindDeviceCall(feeder.tag, 'stream.sample_rate', () => context.deviceStreamRate?.(feeder.tag) || STREAM_AUDIO_RATE);
    }
    for (const stream of streams) {
        const streamIndex = (surface) => surfaces(stream.tag).indexOf(surface);
        context.bindDeviceCall(stream.tag, 'stream.update', (surface) => {
            const channels = channelsOf(stream);
            const index = streamIndex(surface);
            if (!channels || index < 0) {
                renderAhead(stream);
                return 0;
            }
            updateChannel(stream, index, Math.floor(time() * channels[index].rate));
            return 0;
        });
        context.bindDeviceCall(stream.tag, 'stream.end_time', () => stream.rendered / STREAM_AUDIO_RATE);
        context.bindDeviceCall(stream.tag, 'stream.sample_rate', (surface) => {
            const channels = channelsOf(stream);
            const index = streamIndex(surface);
            return channels && index >= 0 ? channels[index].rate : STREAM_AUDIO_RATE;
        });
        // output_buffer_flat::resample: what the stream has rendered is kept,
        // interpolated to the new rate, with the same absolute time behind it.
        context.bindDeviceCall(stream.tag, 'stream.rate_changing', (surface, next) => {
            if (next < STREAM_AUDIO_RATE)
                stream.resampled = true;
            const channels = channelsOf(stream);
            const index = streamIndex(surface);
            if (!channels || index < 0)
                return 0;
            const channel = channels[index];
            updateChannel(stream, index, Math.floor(time() * channel.rate));
            const written = Math.floor(time() * next);
            const interpolated = (past) => Array.from({ length: Math.min(written, RATE_CHANGE_HISTORY) }, (_unused, at) => {
                const position = (written - Math.min(written, RATE_CHANGE_HISTORY) + at) * channel.rate / next - channel.base;
                const whole = Math.floor(position);
                const near = past[whole] ?? 0;
                return near + (position - whole) * ((past[whole + 1] ?? 0) - near);
            });
            const history = interpolated(channel.history);
            for (const side of channel.sides ?? [])
                side.history = interpolated(side.history);
            channel.rate = next;
            channel.history = history;
            channel.written = written;
            channel.base = written - history.length;
            return 0;
        });
        // device_sound_interface::set_output_gain, which samples_device's own
        // set_volume calls with its channel number.
        // sound_stream::set_output_gain: a gain that does not change updates
        // nothing. Taito SJ's bankswitch_w sets every chip's gain on each bank
        // switch, from the main CPU, which runs its slice of the round first:
        // rendered up to its time each call, Jungle King's DAC stream stood up
        // to 7.7 ms past the sound CPU, whose samples for that stretch then all
        // landed where the stream ended (#292).
        const setOutputGain = (output = 0, gain = 1) => {
            const channels = channelsOf(stream);
            if (!channels) {
                if (Number(gain) === stream.outputGain)
                    return 0;
                render(stream, now());
                stream.outputGain = Number(gain);
                return 0;
            }
            channels.forEach((channel, index) => {
                if (Number(output) !== ALL_OUTPUTS && Number(output) !== index)
                    return;
                if (Number(gain) === channel.outputGain)
                    return;
                updateChannel(stream, index, Math.floor(time() * channel.rate));
                channel.outputGain = Number(gain);
            });
            return 0;
        };
        context.bindDeviceCall(stream.tag, 'set_output_gain', setOutputGain);
        // device_sound_interface::set_output_gain. A board's mixer sets it
        // (Gauntlet's mixer_w on its POKEY); what is already rendered keeps the
        // gain it had, as MAME updates the stream first.
        for (const alias of deviceAliases(context.board, stream.tag)) {
            context.calls[`${alias}.set_output_gain`] = setOutputGain;
        }
    }
    // A device the round runs after the CPUs has not reached their time yet;
    // what it renders past where it stands would miss the writes still to come.
    // Nor has a processor that runs after the first: the mix reaches only as
    // far as every one of them has run. The first runs its whole slice of the
    // round before the next starts, so a mix up to its time rendered Juno
    // First's DAC before the i8039 had written the samples for that stretch.
    const reached = () => streams.reduce((target, stream) => {
        const seconds = context.deviceTime?.(stream.tag);
        return seconds === undefined ? target : Math.min(target, Math.floor(seconds * STREAM_AUDIO_RATE));
    }, Math.min(now(), Math.floor((context.settledTime?.() ?? Infinity) * STREAM_AUDIO_RATE)));
    const mix = () => {
        let target = reached();
        if (target <= state.emitted)
            return;
        // The netlist first: the mix goes only as far as its blocks are done.
        if (netlistNode) {
            renderNetlist(target);
            target = Math.min(target, netlistNode.rendered);
            if (target <= state.emitted)
                return;
        }
        for (const stream of streams)
            render(stream, target);
        const frac = context.fraction();
        const muted = context.systemMuted?.() ?? false;
        for (const stream of observed) {
            for (let index = 0; index < target - state.emitted; index++) {
                context.soundWrite(0, stream.pending[index] ?? 0, frac, `${stream.tag}.stream`);
            }
        }
        const count = target - state.emitted;
        if (meteringActive) {
            for (let i = 0; i < streams.length; i++)
                updateChannelMeters(streamChannels[i], streams[i].pending, count);
            if (netlistNode && netlistChannel)
                updateChannelMeters(netlistChannel, netlistNode.pending, count);
            flushFeederMeters();
        }
        if (!mixerActive) {
            for (let index = 0; index < count; index++) {
                let sum = 0;
                for (const stream of streams)
                    sum += stream.pending[index] ?? 0;
                const centre = netlistNode ? netlistNode.pending[index] ?? 0 : 0;
                sum += centre;
                // MAME's speaker stage clamps the summed mix to 16 bits (sound.cpp), on
                // the raw sum, DC and all: boards that sum past full scale clip as
                // MAME's do (bankp's three SN76489As).
                if (!stereo) {
                    emit(muted ? 0 : Math.max(-1, Math.min(1, sum)), frac);
                    continue;
                }
                // A netlist's one output, and a device on no side, are in the centre.
                let left = centre;
                let right = centre;
                for (const stream of streams) {
                    if (stream.ratio) {
                        const mono = stream.pending[index] ?? 0;
                        left += mono * stream.ratio[0];
                        right += mono * stream.ratio[1];
                    }
                    else if (stream.sides) {
                        left += stream.sides[0][index] ?? 0;
                        right += stream.sides[1][index] ?? 0;
                    }
                    else {
                        left += stream.pending[index] ?? 0;
                        right += stream.pending[index] ?? 0;
                    }
                }
                // Each side clips on its own, as MAME's host mix adds every speaker
                // channel into its host channel with a clamp (sound.cpp); the mono is
                // what those two sides play, not a third mix clipped where neither is.
                const playedLeft = Math.max(-1, Math.min(1, left));
                const playedRight = Math.max(-1, Math.min(1, right));
                if (muted)
                    emit(0, frac, 0, 0);
                else
                    emit((playedLeft + playedRight) / 2, frac, playedLeft, playedRight);
            }
        }
        else {
            const streamGains = streamChannels.map(ch => channelGain(ch));
            const nlGain = channelGain(netlistChannel);
            for (let index = 0; index < count; index++) {
                let sum = 0;
                for (let s = 0; s < streams.length; s++) {
                    const g = streamGains[s];
                    if (g !== 0)
                        sum += (streams[s].pending[index] ?? 0) * g;
                }
                const centre = netlistNode && nlGain !== 0 ? (netlistNode.pending[index] ?? 0) * nlGain : 0;
                sum += centre;
                if (!stereo) {
                    emit(muted ? 0 : Math.max(-1, Math.min(1, sum)), frac);
                    continue;
                }
                let left = centre;
                let right = centre;
                for (let s = 0; s < streams.length; s++) {
                    const g = streamGains[s];
                    if (g === 0)
                        continue;
                    const stream = streams[s];
                    if (stream.ratio) {
                        const mono = (stream.pending[index] ?? 0) * g;
                        left += mono * stream.ratio[0];
                        right += mono * stream.ratio[1];
                    }
                    else if (stream.sides) {
                        left += (stream.sides[0][index] ?? 0) * g;
                        right += (stream.sides[1][index] ?? 0) * g;
                    }
                    else {
                        const mono = (stream.pending[index] ?? 0) * g;
                        left += mono;
                        right += mono;
                    }
                }
                const playedLeft = Math.max(-1, Math.min(1, left));
                const playedRight = Math.max(-1, Math.min(1, right));
                if (muted)
                    emit(0, frac, 0, 0);
                else
                    emit((playedLeft + playedRight) / 2, frac, playedLeft, playedRight);
            }
        }
        for (const stream of streams) {
            stream.pending.splice(0, target - state.emitted);
            for (const side of stream.sides ?? [])
                side.splice(0, target - state.emitted);
        }
        netlistNode?.pending.splice(0, target - state.emitted);
        state.emitted = target;
        // A feeder's samples are read again only by readers that have not passed them.
        for (const stream of streams) {
            if (!stream.feeds)
                continue;
            const read = streams.reduce((least, reader) => reader.inputs?.some(input => input.tag === stream.tag) ? Math.min(least, reader.rendered) : least, stream.rendered);
            if (read <= stream.rawBase)
                continue;
            for (const lane of stream.raw)
                lane?.splice(0, read - stream.rawBase);
            stream.rawBase = read;
        }
    };
    return {
        state,
        // A soft reset resets the devices; the machine's time carries on
        // (GeneratedBoard.reset), and so do MAME's streams, which are positions
        // on that time. Started again from sample zero here, the next render
        // caught up from zero to now: the whole of the machine's uptime rendered
        // again, and everything after a reset played that much late (Qix resets
        // 2.7 s in, and its sound was 2.7 s behind MAME's from there, #309).
        reset: () => {
            driverTick.emitted = lastTick.emitted = -1;
            for (const stream of streams)
                stream.outputGain = 1;
        },
        // After the first processor's slice, and after the last one's, which is
        // where a round of several processors has all of them at its end.
        tickCpu: (cpu, cycles) => {
            const tick = cpu === driver ? driverTick : cpu === last ? lastTick : undefined;
            if (!tick)
                return;
            // A perfect-quantum board ticks here once an instruction. The mix
            // reaches no further than this processor has run, so until it has run
            // the cycles a batch takes there is nothing to ask: asking anyway, the
            // question (every processor's time, every stream's) was a tenth of
            // Qix's frame and a fifth of the NES's.
            if (tick.emitted === state.emitted && (tick.cycles -= cycles) > 0)
                return;
            if (reached() - state.emitted >= MIX_BATCH)
                mix();
            tick.emitted = state.emitted;
            // `now` counts this slice only as far as its core reported (a
            // perfect-quantum slice reports its one-cycle target, whatever the
            // instruction took), so the slice's own cycles come off the count:
            // the next ask is never later than the tick the batch falls due on.
            // At the rate its cycles run now: Missile Command stretches its 6502's
            // clock line by line, and counted at the configured rate the slower
            // cycles ran past the batch.
            const clock = Math.max(1, context.cpuCycleClock?.(cpu) ?? tick.clock);
            tick.cycles = Math.floor(((state.emitted + MIX_BATCH) / STREAM_AUDIO_RATE - time()) * clock) - cycles - 1;
        },
        cpuTimeMoved: cpu => {
            if (cpu === driver)
                driverTick.emitted = -1;
            if (cpu === last)
                lastTick.emitted = -1;
        },
        endFrame: mix,
        streamsUpdate,
        renderTo: netlistWrite,
        mixer: mixerControl,
    };
}
/** Sound kind `stream`: the streams are the whole mix, played by the shared stream worklet. */
export function installStreamAudioRuntime(context) {
    const { sound } = context;
    const tags = soundTags(sound);
    const netlistTag = sound.netlist ? sound.netlistTag : undefined;
    const stereo = (sound.routes ?? []).some(route => route.stereo);
    const sources = tags.map((tag, chip) => {
        // A route into another of the streams (POKEY into Battlezone's DISCRETE)
        // is that device's input, not the speaker's; one into the netlist is the
        // netlist's.
        const routes = (sound.routes ?? []).filter(route => route.chip === chip && !tags.includes(route.target) && route.target !== netlistTag);
        const inputs = (sound.routes ?? []).filter(route => route.target === tag && tags[route.chip] !== undefined)
            .map(route => ({ tag: tags[route.chip], output: route.channel, input: route.targetInput ?? 0, gain: route.gain }));
        const source = routes.length
            ? { tag, ...streamRouteGains(routes) }
            : { tag, gain: sound.routes?.some(route => route.chip === chip) ? 0 : 1 };
        // On a stereo board every device has its sides; one routed to no
        // speaker is silent on both, as it is in the mono mix.
        if (stereo)
            source.stereo = routes.length
                ? [stereoSideGains(routes, 0), stereoSideGains(routes, 1)]
                : [source.gain, source.gain];
        return inputs.length ? { ...source, inputs } : source;
    });
    // A slot card's own chips (an NES cartridge's VRC6), at their routes' gains.
    for (const descendant of context.streamDescendants?.() ?? []) {
        if (!sources.some(source => source.tag === descendant.tag)) {
            sources.push({ tag: descendant.tag, gain: descendant.gain, ...(stereo ? { stereo: [descendant.gain, descendant.gain] } : {}) });
        }
    }
    const netlist = sound.netlist && netlistTag ? {
        solver: new GeneratedNetlistSolver(sound.netlist, sound.netlistRate && sound.netlistRate > 0 ? sound.netlistRate : STREAM_AUDIO_RATE, context.netlistSolves),
        tag: netlistTag,
        ...(sound.netlistRate ? { rate: sound.netlistRate } : {}),
        feeds: (sound.routes ?? []).filter(route => route.target === netlistTag && tags[route.chip] !== undefined)
            .map(route => ({ tag: tags[route.chip], output: route.channel, input: route.targetInput ?? 0, gain: route.gain })),
    } : undefined;
    const mixer = createStreamMixer(context, sources, (sample, frac, left, right) => (left === undefined
        ? context.soundWrite(0, sample, frac, 'stream.pcm')
        : context.soundWrite(0, sample, frac, 'stream.pcm', left, right)), netlist);
    // The lines a driver writes into the netlist (`NETLIST_LOGIC_INPUT`), each
    // landing once the netlist has caught up to the write's time. A finder is
    // live once it is bound, which is what `if (m_audio_BD)` asks.
    (sound.netlistLogicInputs ?? []).forEach((input, index) => {
        const send = (value) => {
            if (netlist?.solver.writeUnchanged(index, value))
                return 0;
            const seconds = context.time?.() ?? 0;
            mixer.renderTo?.(seconds);
            netlist?.solver.writeLogic(index, value, seconds);
            return 0;
        };
        const device = {
            write: (data) => send((data >> input.shift) & 1),
            write_line: (data) => send(data ? 1 : 0),
        };
        for (const alias of [input.deviceTag, ...input.members]) {
            context.calls[`${alias}.write`] = device.write;
            context.calls[`${alias}.write_line`] = device.write_line;
            const element = /^(\w+)\[(\d+)\]$/.exec(alias);
            if (element)
                (context.state[element[1]] ??= [])[Number(element[2])] = device;
            else
                context.state[alias] = device;
        }
    });
    // The numbers a driver writes into the netlist (`NETLIST_INT_INPUT`, Mario's
    // `m_audio_dac->write(data)`), landing as the logic lines do.
    (sound.netlistParamInputs ?? []).forEach((input, index) => {
        const device = {
            write: (data) => {
                const value = ((data >>> input.shift) & input.mask) >>> 0;
                if (netlist?.solver.writeUnchanged(index, value, true))
                    return 0;
                const seconds = context.time?.() ?? 0;
                mixer.renderTo?.(seconds);
                netlist?.solver.writeParam(index, value, seconds);
                return 0;
            },
        };
        for (const alias of [input.deviceTag, ...input.members]) {
            context.calls[`${alias}.write`] = device.write;
            const element = /^(\w+)\[(\d+)\]$/.exec(alias);
            if (element)
                (context.state[element[1]] ??= [])[Number(element[2])] = device;
            else
                context.state[alias] = device;
        }
    });
    for (const finder of sound.netlistFinders ?? []) {
        const element = /^(\w+)\[(\d+)\]$/.exec(finder);
        if (element)
            (context.state[element[1]] ??= [])[Number(element[2])] ??= 1;
        else
            context.state[finder] ??= 1;
    }
    return mixer;
}
