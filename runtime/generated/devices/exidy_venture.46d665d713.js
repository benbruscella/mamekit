import deviceData from './exidy_venture.device.ir.json' with { type: 'json' };
const definition = deviceData;
definition.compiledMethods = (() => {
    const cppMin = (a, b) => (b < a ? b : a);
    const cppMax = (a, b) => (a < b ? b : a);
    // An aggregate initializer's struct, marked as one (execute.ts's
    // isGeneratedStruct) through its prototype: like generatedStruct's
    // non-enumerable marker, field walks and spreads never see it, and a
    // literal with a prototype costs nothing next to defineProperty.
    const cppStructPrototype = { [Symbol.for('mamekit.struct')]: true };
    // CALL_METHOD through a table of method names: each entry's emitted method,
    // resolved once and again only if that entry's name changes (see the
    // CALL_METHOD emission). The last table is held, as a core keeps one until
    // its mode changes.
    const cppDispatch = new WeakMap();
    let cppLastTable, cppLastEntry;
    const cppMethodAt = (table, index) => {
        if (!Array.isArray(table))
            return undefined;
        let entry = table === cppLastTable ? cppLastEntry : undefined;
        if (!entry) {
            entry = cppDispatch.get(table);
            if (!entry)
                cppDispatch.set(table, entry = { names: new Array(table.length), methods: new Array(table.length) });
            cppLastTable = table;
            cppLastEntry = entry;
        }
        const name = table[index];
        if (entry.names[index] === name && name !== undefined)
            return entry.methods[index];
        entry.names[index] = name;
        return entry.methods[index] = typeof name === 'string' ? __methodTable[name] : undefined;
    };
    // execute.ts's clearGeneratedStruct, field names read once per struct.
    const cppUnionElements = Symbol.for('mamekit.unionElements');
    // A union field's pointer carries its lane on its path (execute.ts
    // UNION_LANE): the TMS34010's `int32_t *rd = &AREG(n)`, once an instruction.
    const cppUnionLane = Symbol.for('mamekit.unionLane');
    const cppBigEndianWords = Symbol.for('mamekit.bigEndianWords');
    const cppStructKeys = new WeakMap();
    const cppClearStruct = (target, value) => {
        let keys = cppStructKeys.get(target);
        if (!keys)
            cppStructKeys.set(target, keys = Object.keys(target));
        for (let index = 0; index < keys.length; index++) {
            const key = keys[index];
            const field = target[key];
            if (ArrayBuffer.isView(field) || Array.isArray(field))
                field.fill(value);
            else if (field && typeof field === 'object')
                cppClearStruct(field, value);
            else
                target[key] = value;
        }
    };
    // memset: typed memory fills in place; a plain array of numbers is set
    // element by element (as the interpreter's fillGeneratedMemory writes it,
    // count elements from 0); an array holding structs, or a pointer into a
    // plain array, goes to the interpreter's rule, which clears each struct.
    const cppMemset = (runtime, target, value, count) => {
        const bytes = Number(count);
        if (Array.isArray(target)) {
            for (let index = 0; index < bytes; index++) {
                const element = target[index];
                if (element !== null && typeof element === 'object') {
                    // A struct element is cleared field by field (cppClearStruct);
                    // anything else array-like takes the interpreter's rule.
                    if (ArrayBuffer.isView(element) || Array.isArray(element) || element[cppUnionElements] === true) {
                        return runtime.macro("memset", target, value, bytes);
                    }
                    cppClearStruct(element, value);
                    continue;
                }
                target[index] = value;
            }
            return target;
        }
        if (Array.isArray(target?.source))
            return runtime.macro("memset", target, value, bytes);
        if (target?.generatedPointer) {
            const width = target.source.BYTES_PER_ELEMENT ?? 1;
            target.source.fill(value, target.offset, target.offset + Math.ceil(bytes / width));
            return target;
        }
        target.fill(value, 0, bytes);
        return target;
    };
    // A 64-bit local held as two unsigned 32-bit halves (splitWideLocals):
    // the halves of any value, and unsigned 64-bit shifts of a pair, exactly as
    // execute.ts's wide operators answer them (a shift of 64 or more is 0).
    const cppLo64 = (v) => typeof v === 'bigint' ? Number(BigInt.asUintN(32, v)) : (Number(v) >>> 0);
    const cppHi64 = (v) => typeof v === 'bigint' ? Number(BigInt.asUintN(32, v >> 32n)) : (Math.floor(Number(v) / 4294967296) >>> 0);
    const cppShl64Lo = (lo, hi, s) => s < 0 ? cppShr64Lo(lo, hi, -s) : s === 0 ? lo : s < 32 ? (lo << s) >>> 0 : 0;
    const cppShl64Hi = (lo, hi, s) => s < 0 ? cppShr64Hi(lo, hi, -s) : s === 0 ? hi : s < 32 ? ((hi << s) | (lo >>> (32 - s))) >>> 0 : s < 64 ? (lo << (s - 32)) >>> 0 : 0;
    const cppShr64Lo = (lo, hi, s) => s < 0 ? cppShl64Lo(lo, hi, -s) : s === 0 ? lo : s < 32 ? ((lo >>> s) | (hi << (32 - s))) >>> 0 : s < 64 ? hi >>> (s - 32) : 0;
    const cppShr64Hi = (lo, hi, s) => s < 0 ? cppShl64Hi(lo, hi, -s) : s === 0 ? hi : s < 32 ? hi >>> s : 0;
    const cppStringText = (value) => typeof value === 'string' ? value
        : typeof value === 'number' || typeof value === 'boolean' ? String(Number(value))
            : value === undefined || value === null ? '' : String(value);
    function method_sh6840_apply_clock(runtime, t, clocks) {
        const members = runtime.members;
        let __t0;
        if (((__deref_sh6840_apply_clock(runtime, t).cr) & (4))) {
            while (((Number(clocks) > Number(__deref_sh6840_apply_clock(runtime, t).counter.b.l)) ? 1 : 0)) {
                clocks = ((((clocks) - (__add_sh6840_apply_clock(runtime, __deref_sh6840_apply_clock(runtime, t).counter.b.l, 1)))) | 0);
                __deref_sh6840_apply_clock(runtime, t).counter.b.l = __deref_sh6840_apply_clock(runtime, t).timer;
                if ((((__t0 = __deref_sh6840_apply_clock(runtime, t).counter.b.h, __deref_sh6840_apply_clock(runtime, t).counter.b.h = runtime.subtract(__deref_sh6840_apply_clock(runtime, t).counter.b.h, 1), __t0)) ? 0 : 1)) {
                    __deref_sh6840_apply_clock(runtime, t).state = 0;
                    __deref_sh6840_apply_clock(runtime, t).counter.w = __deref_sh6840_apply_clock(runtime, t).timer;
                }
                else {
                    if (((__deref_sh6840_apply_clock(runtime, t).counter.b.h) ? 0 : 1)) {
                        __deref_sh6840_apply_clock(runtime, t).state = 1;
                        __deref_sh6840_apply_clock(runtime, t).clocks = __add_sh6840_apply_clock(runtime, __deref_sh6840_apply_clock(runtime, t).clocks, 1);
                    }
                }
            }
            __deref_sh6840_apply_clock(runtime, t).counter.b.l = runtime.subtract(__deref_sh6840_apply_clock(runtime, t).counter.b.l, clocks);
        }
        else {
            while (((Number(clocks) > Number(__deref_sh6840_apply_clock(runtime, t).counter.w)) ? 1 : 0)) {
                clocks = ((((clocks) - (__add_sh6840_apply_clock(runtime, __deref_sh6840_apply_clock(runtime, t).counter.w, 1)))) | 0);
                __deref_sh6840_apply_clock(runtime, t).state = ((__deref_sh6840_apply_clock(runtime, t).state) ^ (1));
                __deref_sh6840_apply_clock(runtime, t).clocks = __add_sh6840_apply_clock(runtime, __deref_sh6840_apply_clock(runtime, t).clocks, __deref_sh6840_apply_clock(runtime, t).state);
                __deref_sh6840_apply_clock(runtime, t).counter.w = __deref_sh6840_apply_clock(runtime, t).timer;
            }
            __deref_sh6840_apply_clock(runtime, t).counter.w = runtime.subtract(__deref_sh6840_apply_clock(runtime, t).counter.w, clocks);
        }
    }
    function __add_sh6840_apply_clock(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_sh6840_apply_clock(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_sh6840_update_noise(runtime, clocks) {
        const members = runtime.members;
        let newxor = ((0) >>> 0);
        let noise_clocks = ((0) | 0);
        for (let i = ((0) | 0); (((i) < (clocks)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            newxor = ((__shr_sh6840_update_noise(runtime, (((members.m_sh6840_LFSR_3 ?? 0)) ^ ((members.m_sh6840_LFSR_2 ?? 0))), 31)) >>> 0);
            members.m_sh6840_LFSR_3 = ((((members.m_sh6840_LFSR_3) << (1))) >>> 0);
            members.m_sh6840_LFSR_3 = ((((members.m_sh6840_LFSR_3) | ((((members.m_sh6840_LFSR_2 ?? 0)) >>> (31))))) >>> 0);
            members.m_sh6840_LFSR_2 = ((((members.m_sh6840_LFSR_2) << (1))) >>> 0);
            members.m_sh6840_LFSR_2 = ((((members.m_sh6840_LFSR_2) | ((((members.m_sh6840_LFSR_1 ?? 0)) >>> (31))))) >>> 0);
            members.m_sh6840_LFSR_1 = ((((members.m_sh6840_LFSR_1) << (1))) >>> 0);
            members.m_sh6840_LFSR_1 = ((((members.m_sh6840_LFSR_1) | ((((members.m_sh6840_LFSR_0 ?? 0)) >>> (31))))) >>> 0);
            members.m_sh6840_LFSR_0 = ((((members.m_sh6840_LFSR_0) << (1))) >>> 0);
            members.m_sh6840_LFSR_0 = ((((members.m_sh6840_LFSR_0) | (((newxor) ^ ((members.m_sh6840_LFSR_oldxor ?? 0)))))) >>> 0);
            members.m_sh6840_LFSR_oldxor = ((newxor) & 0xff);
            if (((((((members.m_sh6840_LFSR_2 ?? 0)) & (3))) === (1)) ? 1 : 0)) {
                noise_clocks = ((((noise_clocks) + (1))) | 0);
            }
        }
        return ((noise_clocks) | 0);
    }
    function __shr_sh6840_update_noise(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number') {
            if (a < 0)
                return a >> b;
            if (a <= 0xffffffff)
                return a >>> b;
            return Math.floor(a / 2 ** b);
        }
        return runtime.shiftRight(a, b);
    }
    function method_device_start(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["NAME"], __L1 = __l["save_item"], __L2 = __l["m_pit.write_gate0"], __L3 = __l["m_pit.write_gate1"], __L4 = __l["m_pit.write_gate2"];
        const h_m_pit = members.m_pit ?? 0;
        runtime.invoke("exidy_sound_device::device_start");
        (__L1 ? __L1((__L0 ? __L0((members.m_pit_out ?? 0)) : runtime.macro("NAME", (members.m_pit_out ?? 0)))) : runtime.macro("save_item", (__L0 ? __L0((members.m_pit_out ?? 0)) : runtime.macro("NAME", (members.m_pit_out ?? 0)))));
        members.m_pit_out = ((0) & 0xff);
        (__L2 ? __L2(1) : ((h_m_pit)?.write_gate0?.(1) ?? 0));
        (__L3 ? __L3(1) : ((h_m_pit)?.write_gate1?.(1) ?? 0));
        (__L4 ? __L4(1) : ((h_m_pit)?.write_gate2?.(1) ?? 0));
    }
    function method_device_reset(runtime) {
        const members = runtime.members;
        const h_m_sh6840_timer = members.m_sh6840_timer ?? 0;
        const h_m_sh6840_volume = members.m_sh6840_volume ?? 0;
        for (let __range0 = h_m_sh6840_timer, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
            const __range0_item = runtime.readIndex(__range0, __range0_index);
            __range0_item.cr = 0;
            __range0_item.state = 0;
            __range0_item.leftovers = 0;
            __range0_item.timer = 0;
            __range0_item.clocks = 0;
            __range0_item.counter.w = 0;
        }
        members.m_sh6840_MSB_latch = ((0) & 0xff);
        members.m_sh6840_LSB_latch = ((0) & 0xff);
        h_m_sh6840_volume[0] = 0;
        h_m_sh6840_volume[1] = 0;
        h_m_sh6840_volume[2] = 0;
        members.m_sh6840_clock_count = ((0) >>> 0);
        members.m_sfxctrl = ((0) & 0xff);
        members.m_sh6840_LFSR_oldxor = ((0) & 0xff);
        members.m_sh6840_LFSR_0 = ((4294967295) >>> 0);
        members.m_sh6840_LFSR_1 = ((4294967295) >>> 0);
        members.m_sh6840_LFSR_2 = ((4294967295) >>> 0);
        members.m_sh6840_LFSR_3 = ((4294967295) >>> 0);
    }
    function method_sound_stream_update(runtime, stream) {
        const members = runtime.members;
        let __t0;
        const h_m_sh6840_timer = members.m_sh6840_timer ?? 0;
        const h_m_sh6840_volume = members.m_sh6840_volume ?? 0;
        let sh6840_timer = h_m_sh6840_timer;
        let sh6840_timer$s = undefined, sh6840_timer$o = 0;
        if (ArrayBuffer.isView(sh6840_timer) || Array.isArray(sh6840_timer))
            sh6840_timer$s = sh6840_timer;
        else if (sh6840_timer !== null && typeof sh6840_timer === 'object' && sh6840_timer.generatedPointer === true && sh6840_timer.path === undefined && sh6840_timer.target === undefined && (ArrayBuffer.isView(sh6840_timer.source) || Array.isArray(sh6840_timer.source))) {
            sh6840_timer$s = sh6840_timer.source;
            sh6840_timer$o = sh6840_timer.offset;
        }
        let noisy = ((((((((((((sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (0)] ?? 0) : runtime.readIndex(sh6840_timer, 0)).cr) & ((sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (1)] ?? 0) : runtime.readIndex(sh6840_timer, 1)).cr))) & ((sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (2)] ?? 0) : runtime.readIndex(sh6840_timer, 2)).cr))) & (2))) === (0)) ? 1 : 0)) ? 1 : 0);
        for (let sampindex = ((0) | 0); ((Number(sampindex) < Number((__t0 = __deref_sound_stream_update(runtime, stream), typeof __t0.samples === 'function' ? __t0.samples() : typeof __t0.samples === 'number' || typeof __t0.samples === 'boolean' ? __t0.samples : runtime.container(stream, "samples")))) ? 1 : 0); sampindex = ((((sampindex) + (1))) | 0)) {
            let t = 0;
            let __pointee_t = __deref_sound_stream_update(runtime, t);
            let clocks = ((0) | 0);
            let sample = ((0) | 0);
            members.m_sh6840_clock_count = ((((members.m_sh6840_clock_count) + ((members.m_sh6840_clocks_per_sample ?? 0)))) >>> 0);
            let clocks_this_sample = (((((members.m_sh6840_clock_count ?? 0)) >>> (24))) | 0);
            members.m_sh6840_clock_count = ((((members.m_sh6840_clock_count) & (16777215))) >>> 0);
            if (((((((sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (0)] ?? 0) : runtime.readIndex(sh6840_timer, 0)).cr) & (1))) === (0)) ? 1 : 0)) {
                let noise_clocks_this_sample = ((0) | 0);
                let chan0_clocks = ((0) >>> 0);
                if ((((noisy) && ((((((members.m_sfxctrl ?? 0)) & (1))) ? 0 : 1))) ? 1 : 0)) {
                    noise_clocks_this_sample = ((method_sh6840_update_noise(runtime, clocks_this_sample)) | 0);
                }
                t = __addr_sound_stream_update(runtime, sh6840_timer, 0);
                __pointee_t = __deref_sound_stream_update(runtime, t);
                chan0_clocks = ((__pointee_t.clocks) >>> 0);
                clocks = ((((((__pointee_t.cr) & (2))) ? (clocks_this_sample) : (noise_clocks_this_sample))) | 0);
                method_sh6840_apply_clock(runtime, t, clocks);
                if (((((((__pointee_t.state) && ((((((members.m_sfxctrl ?? 0)) & (2))) ? 0 : 1))) ? 1 : 0)) && (((__pointee_t.cr) & (128)))) ? 1 : 0)) {
                    sample = ((((sample) + (h_m_sh6840_volume[0]))) | 0);
                }
                if ((((noisy) && ((((members.m_sfxctrl ?? 0)) & (1)))) ? 1 : 0)) {
                    noise_clocks_this_sample = ((method_sh6840_update_noise(runtime, ((__pointee_t.clocks) - (chan0_clocks)))) | 0);
                }
                t = __addr_sound_stream_update(runtime, sh6840_timer, 1);
                __pointee_t = __deref_sound_stream_update(runtime, t);
                clocks = ((((((__pointee_t.cr) & (2))) ? (clocks_this_sample) : (noise_clocks_this_sample))) | 0);
                method_sh6840_apply_clock(runtime, t, clocks);
                if ((((__pointee_t.state) && (((__pointee_t.cr) & (128)))) ? 1 : 0)) {
                    sample = ((((sample) + (h_m_sh6840_volume[1]))) | 0);
                }
                t = __addr_sound_stream_update(runtime, sh6840_timer, 2);
                __pointee_t = __deref_sound_stream_update(runtime, t);
                clocks = ((((((__pointee_t.cr) & (2))) ? (clocks_this_sample) : (noise_clocks_this_sample))) | 0);
                if (((__pointee_t.cr) & (1))) {
                    clocks = ((((clocks) + (__pointee_t.leftovers))) | 0);
                    __pointee_t.leftovers = ((((clocks) % (8))) & 0xff);
                    clocks = ((((clocks) / (8))) | 0);
                }
                method_sh6840_apply_clock(runtime, t, clocks);
                if ((((__pointee_t.state) && (((__pointee_t.cr) & (128)))) ? 1 : 0)) {
                    sample = ((((sample) + (h_m_sh6840_volume[2]))) | 0);
                }
            }
            sample = ((((sample) + (method_generate_music_sample(runtime)))) | 0);
            (__deref_sound_stream_update(runtime, stream).put_int?.(0, sampindex, sample, 32768) ?? 0);
        }
    }
    function __addr_sound_stream_update(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function __deref_sound_stream_update(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_generate_music_sample(runtime) {
        const members = runtime.members;
        let sample = ((0) | 0);
        if (((((members.m_pit_out ?? 0)) >>> (0)) & 1)) {
            sample = ((((sample) + (5461.166666666667))) | 0);
        }
        if (((((members.m_pit_out ?? 0)) >>> (1)) & 1)) {
            sample = ((((sample) + (5461.166666666667))) | 0);
        }
        if (((((members.m_pit_out ?? 0)) >>> (2)) & 1)) {
            sample = ((((sample) + (5461.166666666667))) | 0);
        }
        return ((sample) | 0);
    }
    function method_sh6840_r(runtime, offset) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        let __t0;
        const h_m_sh6840_timer = members.m_sh6840_timer ?? 0;
        (__t0 = __deref_sh6840_r(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
        switch (offset) {
            case 0:
                {
                    return ((0) & 0xff);
                }
            case 1:
                {
                    0;
                    return ((0) & 0xff);
                }
            case 2:
            case 4:
            case 6:
                {
                    if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                        members.m_sh6840_LSB_latch = ((h_m_sh6840_timer[((((offset) >>> (1))) - (1))].counter.b.l) & 0xff);
                    }
                    return ((h_m_sh6840_timer[((((offset) >>> (1))) - (1))].counter.b.h) & 0xff);
                }
            default:
                {
                    return (((members.m_sh6840_LSB_latch ?? 0)) & 0xff);
                }
        }
    }
    function __deref_sh6840_r(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_sh6840_w(runtime, offset, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["fatalerror"];
        let __t0;
        data = ((data) & 0xff);
        const h_m_sh6840_timer = members.m_sh6840_timer ?? 0;
        let sh6840_timer = h_m_sh6840_timer;
        let sh6840_timer$s = undefined, sh6840_timer$o = 0;
        if (ArrayBuffer.isView(sh6840_timer) || Array.isArray(sh6840_timer))
            sh6840_timer$s = sh6840_timer;
        else if (sh6840_timer !== null && typeof sh6840_timer === 'object' && sh6840_timer.generatedPointer === true && sh6840_timer.path === undefined && sh6840_timer.target === undefined && (ArrayBuffer.isView(sh6840_timer.source) || Array.isArray(sh6840_timer.source))) {
            sh6840_timer$s = sh6840_timer.source;
            sh6840_timer$o = sh6840_timer.offset;
        }
        (__t0 = __deref_sh6840_w(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
        switch (offset) {
            case 0:
                {
                    if ((((sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (1)] ?? 0) : runtime.readIndex(sh6840_timer, 1)).cr) & (1))) {
                        (sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (0)] ?? 0) : runtime.readIndex(sh6840_timer, 0)).cr = data;
                    }
                    else {
                        (sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (2)] ?? 0) : runtime.readIndex(sh6840_timer, 2)).cr = data;
                    }
                    if ((((((((data) >>> (3))) & (5))) !== (0)) ? 1 : 0)) {
                        (__L0 ? __L0("exidy_sh6840_w - channel %d configured for mode %d\n", (((((sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (1)] ?? 0) : runtime.readIndex(sh6840_timer, 1)).cr) & (1))) ? (0) : (2)), ((((data) >>> (3))) & (7))) : runtime.macro("fatalerror", "exidy_sh6840_w - channel %d configured for mode %d\n", (((((sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (1)] ?? 0) : runtime.readIndex(sh6840_timer, 1)).cr) & (1))) ? (0) : (2)), ((((data) >>> (3))) & (7))));
                    }
                    break;
                }
            case 1:
                {
                    (sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (1)] ?? 0) : runtime.readIndex(sh6840_timer, 1)).cr = data;
                    if ((((((((data) >>> (3))) & (5))) !== (0)) ? 1 : 0)) {
                        (__L0 ? __L0("exidy_sh6840_w - channel 1 configured for mode %d\n", ((((data) >>> (3))) & (7))) : runtime.macro("fatalerror", "exidy_sh6840_w - channel 1 configured for mode %d\n", ((((data) >>> (3))) & (7))));
                    }
                    break;
                }
            case 2:
            case 4:
            case 6:
                {
                    members.m_sh6840_MSB_latch = ((data) & 0xff);
                    break;
                }
            case 3:
            case 5:
            case 7:
                {
                    let ch = ((runtime.divide(((offset) - (3)), 2)) | 0);
                    (sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (ch)] ?? 0) : runtime.readIndex(sh6840_timer, ch)).timer = (((((members.m_sh6840_MSB_latch ?? 0)) << (8))) | (((data) & (255))));
                    if ((((((sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (ch)] ?? 0) : runtime.readIndex(sh6840_timer, ch)).cr) & (16))) ? 0 : 1)) {
                        (sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (ch)] ?? 0) : runtime.readIndex(sh6840_timer, ch)).counter.w = (sh6840_timer$s !== undefined ? (sh6840_timer$s[sh6840_timer$o + (ch)] ?? 0) : runtime.readIndex(sh6840_timer, ch)).timer;
                    }
                    break;
                }
        }
    }
    function __deref_sh6840_w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_sfxctrl_w(runtime, offset, data) {
        const members = runtime.members;
        let __t0;
        data = ((data) & 0xff);
        const h_m_sh6840_volume = members.m_sh6840_volume ?? 0;
        (__t0 = __deref_sfxctrl_w(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
        switch (offset) {
            case 0:
                {
                    members.m_sfxctrl = ((data) & 0xff);
                    break;
                }
            case 1:
            case 2:
            case 3:
                {
                    h_m_sh6840_volume[((offset) - (1))] = runtime.divide(((((data) & (7))) * (5461.166666666667)), 7);
                    break;
                }
        }
    }
    function __deref_sfxctrl_w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_exidy_sound_device__generate_music_sample(runtime) {
        const members = runtime.members;
        return ((0) | 0);
    }
    function method_sh8253_w(runtime, offset, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pit.write"];
        let __t0;
        data = ((data) & 0xff);
        const h_m_pit = members.m_pit ?? 0;
        (__t0 = __deref_sh8253_w(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
        (__L0 ? __L0(offset, data) : ((h_m_pit)?.write?.(offset, data) ?? 0));
    }
    function __deref_sh8253_w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pit_out_0(runtime, state) {
        const members = runtime.members;
        let __t0;
        (__t0 = __deref_pit_out_0(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
        if (state) {
            members.m_pit_out = ((((members.m_pit_out) | (((((1) & 0xff)) << (0))))) & 0xff);
        }
        else {
            members.m_pit_out = ((((members.m_pit_out) & ((~((((1) & 0xff)) << (0)))))) & 0xff);
        }
    }
    function __deref_pit_out_0(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pit_out_1(runtime, state) {
        const members = runtime.members;
        let __t0;
        (__t0 = __deref_pit_out_1(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
        if (state) {
            members.m_pit_out = ((((members.m_pit_out) | (((((1) & 0xff)) << (1))))) & 0xff);
        }
        else {
            members.m_pit_out = ((((members.m_pit_out) & ((~((((1) & 0xff)) << (1)))))) & 0xff);
        }
    }
    function __deref_pit_out_1(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pit_out_2(runtime, state) {
        const members = runtime.members;
        let __t0;
        (__t0 = __deref_pit_out_2(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
        if (state) {
            members.m_pit_out = ((((members.m_pit_out) | (((((1) & 0xff)) << (2))))) & 0xff);
        }
        else {
            members.m_pit_out = ((((members.m_pit_out) & ((~((((1) & 0xff)) << (2)))))) & 0xff);
        }
    }
    function __deref_pit_out_2(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_filter_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        0;
    }
    function method_pa_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pa_callback(runtime, members.m_pa_callback), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_pa_callback, "bind"));
    }
    function __deref_pa_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pb_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pb_callback(runtime, members.m_pb_callback), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_pb_callback, "bind"));
    }
    function __deref_pb_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_ca2_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_ca2_callback(runtime, members.m_ca2_callback), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_ca2_callback, "bind"));
    }
    function __deref_ca2_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_cb2_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_cb2_callback(runtime, members.m_cb2_callback), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_cb2_callback, "bind"));
    }
    function __deref_cb2_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pa_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pia.porta_w"];
        data = ((data) & 0xff);
        const h_m_pia = members.m_pia ?? 0;
        (__L0 ? __L0(data) : ((h_m_pia)?.porta_w?.(data) ?? 0));
    }
    function method_pb_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pia.portb_w"];
        data = ((data) & 0xff);
        const h_m_pia = members.m_pia ?? 0;
        (__L0 ? __L0(data) : ((h_m_pia)?.portb_w?.(data) ?? 0));
    }
    function method_ca_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pia.ca1_w"];
        const h_m_pia = members.m_pia ?? 0;
        (__L0 ? __L0(state) : ((h_m_pia)?.ca1_w?.(state) ?? 0));
    }
    function method_cb_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pia.cb1_w"];
        const h_m_pia = members.m_pia ?? 0;
        (__L0 ? __L0(state) : ((h_m_pia)?.cb1_w?.(state) ?? 0));
    }
    function method_pia_pa_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pa_callback"];
        data = ((data) & 0xff);
        (__L0 ? __L0(Number(data)) : typeof members.m_pa_callback === 'function' ? members.m_pa_callback(data) : runtime.invoke("m_pa_callback", data));
    }
    function method_pia_pb_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pb_callback"];
        data = ((data) & 0xff);
        (__L0 ? __L0(Number(data)) : typeof members.m_pb_callback === 'function' ? members.m_pb_callback(data) : runtime.invoke("m_pb_callback", data));
    }
    function method_pia_ca2_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_ca2_callback"];
        (__L0 ? __L0(Number(state)) : typeof members.m_ca2_callback === 'function' ? members.m_ca2_callback(state) : runtime.invoke("m_ca2_callback", state));
    }
    function method_pia_cb2_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_cb2_callback"];
        (__L0 ? __L0(Number(state)) : typeof members.m_cb2_callback === 'function' ? members.m_cb2_callback(state) : runtime.invoke("m_cb2_callback", state));
    }
    function method_venture_sound_device__pa_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_venture_sound_device__pa_callback(runtime, members.m_pa_callback), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_pa_callback, "bind"));
    }
    function __deref_venture_sound_device__pa_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_venture_sound_device__pb_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_venture_sound_device__pb_callback(runtime, members.m_pb_callback), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_pb_callback, "bind"));
    }
    function __deref_venture_sound_device__pb_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_venture_sound_device__ca2_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_venture_sound_device__ca2_callback(runtime, members.m_ca2_callback), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_ca2_callback, "bind"));
    }
    function __deref_venture_sound_device__ca2_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_venture_sound_device__cb2_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_venture_sound_device__cb2_callback(runtime, members.m_cb2_callback), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_cb2_callback, "bind"));
    }
    function __deref_venture_sound_device__cb2_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_venture_sound_device__pa_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pia.porta_w"];
        data = ((data) & 0xff);
        const h_m_pia = members.m_pia ?? 0;
        (__L0 ? __L0(data) : ((h_m_pia)?.porta_w?.(data) ?? 0));
    }
    function method_venture_sound_device__pb_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pia.portb_w"];
        data = ((data) & 0xff);
        const h_m_pia = members.m_pia ?? 0;
        (__L0 ? __L0(data) : ((h_m_pia)?.portb_w?.(data) ?? 0));
    }
    function method_venture_sound_device__ca_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pia.ca1_w"];
        const h_m_pia = members.m_pia ?? 0;
        (__L0 ? __L0(state) : ((h_m_pia)?.ca1_w?.(state) ?? 0));
    }
    function method_venture_sound_device__cb_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pia.cb1_w"];
        const h_m_pia = members.m_pia ?? 0;
        (__L0 ? __L0(state) : ((h_m_pia)?.cb1_w?.(state) ?? 0));
    }
    function method_venture_sound_device__pia_pa_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pa_callback"];
        data = ((data) & 0xff);
        (__L0 ? __L0(Number(data)) : typeof members.m_pa_callback === 'function' ? members.m_pa_callback(data) : runtime.invoke("m_pa_callback", data));
    }
    function method_venture_sound_device__pia_pb_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pb_callback"];
        data = ((data) & 0xff);
        (__L0 ? __L0(Number(data)) : typeof members.m_pb_callback === 'function' ? members.m_pb_callback(data) : runtime.invoke("m_pb_callback", data));
    }
    function method_venture_sound_device__pia_ca2_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_ca2_callback"];
        (__L0 ? __L0(Number(state)) : typeof members.m_ca2_callback === 'function' ? members.m_ca2_callback(state) : runtime.invoke("m_ca2_callback", state));
    }
    function method_venture_sound_device__pia_cb2_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_cb2_callback"];
        (__L0 ? __L0(Number(state)) : typeof members.m_cb2_callback === 'function' ? members.m_cb2_callback(state) : runtime.invoke("m_cb2_callback", state));
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "sh6840_apply_clock": method_sh6840_apply_clock,
        "sh6840_update_noise": method_sh6840_update_noise,
        "device_start": method_device_start,
        "device_reset": method_device_reset,
        "sound_stream_update": method_sound_stream_update,
        "generate_music_sample": method_generate_music_sample,
        "sh6840_r": method_sh6840_r,
        "sh6840_w": method_sh6840_w,
        "sfxctrl_w": method_sfxctrl_w,
        "exidy_sound_device::generate_music_sample": method_exidy_sound_device__generate_music_sample,
        "sh8253_w": method_sh8253_w,
        "pit_out_0": method_pit_out_0,
        "pit_out_1": method_pit_out_1,
        "pit_out_2": method_pit_out_2,
        "filter_w": method_filter_w,
        "pa_callback": method_pa_callback,
        "pb_callback": method_pb_callback,
        "ca2_callback": method_ca2_callback,
        "cb2_callback": method_cb2_callback,
        "pa_w": method_pa_w,
        "pb_w": method_pb_w,
        "ca_w": method_ca_w,
        "cb_w": method_cb_w,
        "pia_pa_w": method_pia_pa_w,
        "pia_pb_w": method_pia_pb_w,
        "pia_ca2_w": method_pia_ca2_w,
        "pia_cb2_w": method_pia_cb2_w,
        "venture_sound_device::pa_callback": method_venture_sound_device__pa_callback,
        "venture_sound_device::pb_callback": method_venture_sound_device__pb_callback,
        "venture_sound_device::ca2_callback": method_venture_sound_device__ca2_callback,
        "venture_sound_device::cb2_callback": method_venture_sound_device__cb2_callback,
        "venture_sound_device::pa_w": method_venture_sound_device__pa_w,
        "venture_sound_device::pb_w": method_venture_sound_device__pb_w,
        "venture_sound_device::ca_w": method_venture_sound_device__ca_w,
        "venture_sound_device::cb_w": method_venture_sound_device__cb_w,
        "venture_sound_device::pia_pa_w": method_venture_sound_device__pia_pa_w,
        "venture_sound_device::pia_pb_w": method_venture_sound_device__pia_pb_w,
        "venture_sound_device::pia_ca2_w": method_venture_sound_device__pia_ca2_w,
        "venture_sound_device::pia_cb2_w": method_venture_sound_device__pia_cb2_w
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["NAME", "fatalerror", "m_ca2_callback", "m_cb2_callback", "m_pa_callback", "m_pb_callback", "m_pia.ca1_w", "m_pia.cb1_w", "m_pia.porta_w", "m_pia.portb_w", "m_pit.write", "m_pit.write_gate0", "m_pit.write_gate1", "m_pit.write_gate2", "machine", "machine().side_effects_disabled", "save_item"];
definition.children[0].definition.compiledMethods = (() => {
    const cppMin = (a, b) => (b < a ? b : a);
    const cppMax = (a, b) => (a < b ? b : a);
    // An aggregate initializer's struct, marked as one (execute.ts's
    // isGeneratedStruct) through its prototype: like generatedStruct's
    // non-enumerable marker, field walks and spreads never see it, and a
    // literal with a prototype costs nothing next to defineProperty.
    const cppStructPrototype = { [Symbol.for('mamekit.struct')]: true };
    // CALL_METHOD through a table of method names: each entry's emitted method,
    // resolved once and again only if that entry's name changes (see the
    // CALL_METHOD emission). The last table is held, as a core keeps one until
    // its mode changes.
    const cppDispatch = new WeakMap();
    let cppLastTable, cppLastEntry;
    const cppMethodAt = (table, index) => {
        if (!Array.isArray(table))
            return undefined;
        let entry = table === cppLastTable ? cppLastEntry : undefined;
        if (!entry) {
            entry = cppDispatch.get(table);
            if (!entry)
                cppDispatch.set(table, entry = { names: new Array(table.length), methods: new Array(table.length) });
            cppLastTable = table;
            cppLastEntry = entry;
        }
        const name = table[index];
        if (entry.names[index] === name && name !== undefined)
            return entry.methods[index];
        entry.names[index] = name;
        return entry.methods[index] = typeof name === 'string' ? __methodTable[name] : undefined;
    };
    // execute.ts's clearGeneratedStruct, field names read once per struct.
    const cppUnionElements = Symbol.for('mamekit.unionElements');
    // A union field's pointer carries its lane on its path (execute.ts
    // UNION_LANE): the TMS34010's `int32_t *rd = &AREG(n)`, once an instruction.
    const cppUnionLane = Symbol.for('mamekit.unionLane');
    const cppBigEndianWords = Symbol.for('mamekit.bigEndianWords');
    const cppStructKeys = new WeakMap();
    const cppClearStruct = (target, value) => {
        let keys = cppStructKeys.get(target);
        if (!keys)
            cppStructKeys.set(target, keys = Object.keys(target));
        for (let index = 0; index < keys.length; index++) {
            const key = keys[index];
            const field = target[key];
            if (ArrayBuffer.isView(field) || Array.isArray(field))
                field.fill(value);
            else if (field && typeof field === 'object')
                cppClearStruct(field, value);
            else
                target[key] = value;
        }
    };
    // memset: typed memory fills in place; a plain array of numbers is set
    // element by element (as the interpreter's fillGeneratedMemory writes it,
    // count elements from 0); an array holding structs, or a pointer into a
    // plain array, goes to the interpreter's rule, which clears each struct.
    const cppMemset = (runtime, target, value, count) => {
        const bytes = Number(count);
        if (Array.isArray(target)) {
            for (let index = 0; index < bytes; index++) {
                const element = target[index];
                if (element !== null && typeof element === 'object') {
                    // A struct element is cleared field by field (cppClearStruct);
                    // anything else array-like takes the interpreter's rule.
                    if (ArrayBuffer.isView(element) || Array.isArray(element) || element[cppUnionElements] === true) {
                        return runtime.macro("memset", target, value, bytes);
                    }
                    cppClearStruct(element, value);
                    continue;
                }
                target[index] = value;
            }
            return target;
        }
        if (Array.isArray(target?.source))
            return runtime.macro("memset", target, value, bytes);
        if (target?.generatedPointer) {
            const width = target.source.BYTES_PER_ELEMENT ?? 1;
            target.source.fill(value, target.offset, target.offset + Math.ceil(bytes / width));
            return target;
        }
        target.fill(value, 0, bytes);
        return target;
    };
    // A 64-bit local held as two unsigned 32-bit halves (splitWideLocals):
    // the halves of any value, and unsigned 64-bit shifts of a pair, exactly as
    // execute.ts's wide operators answer them (a shift of 64 or more is 0).
    const cppLo64 = (v) => typeof v === 'bigint' ? Number(BigInt.asUintN(32, v)) : (Number(v) >>> 0);
    const cppHi64 = (v) => typeof v === 'bigint' ? Number(BigInt.asUintN(32, v >> 32n)) : (Math.floor(Number(v) / 4294967296) >>> 0);
    const cppShl64Lo = (lo, hi, s) => s < 0 ? cppShr64Lo(lo, hi, -s) : s === 0 ? lo : s < 32 ? (lo << s) >>> 0 : 0;
    const cppShl64Hi = (lo, hi, s) => s < 0 ? cppShr64Hi(lo, hi, -s) : s === 0 ? hi : s < 32 ? ((hi << s) | (lo >>> (32 - s))) >>> 0 : s < 64 ? (lo << (s - 32)) >>> 0 : 0;
    const cppShr64Lo = (lo, hi, s) => s < 0 ? cppShl64Lo(lo, hi, -s) : s === 0 ? lo : s < 32 ? ((lo >>> s) | (hi << (32 - s))) >>> 0 : s < 64 ? hi >>> (s - 32) : 0;
    const cppShr64Hi = (lo, hi, s) => s < 0 ? cppShl64Hi(lo, hi, -s) : s === 0 ? hi : s < 32 ? hi >>> s : 0;
    const cppStringText = (value) => typeof value === 'string' ? value
        : typeof value === 'number' || typeof value === 'boolean' ? String(Number(value))
            : value === undefined || value === null ? '' : String(value);
    const __mame_table_0 = [0, 3, 6, 10];
    function method_timer_start(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().time"], __L2 = __l["clock"], __L3 = __l["attotime::from_ticks"];
        data = ((data) & 0xff);
        const h_m_timer = members.m_timer ?? 0;
        members.m_timerstate = ((0) & 0xff);
        let curtime = ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0);
        let target = __add_timer_start(runtime, __add_timer_start(runtime, (typeof curtime === 'number' ? runtime.attotime(curtime, "as_ticks", (__L2 ? __L2() : runtime.macro("clock"))) : (__deref_timer_start(runtime, curtime).as_ticks?.((__L2 ? __L2() : runtime.macro("clock"))) ?? 0)), 1), ((data) << ((members.m_timershift ?? 0))));
        (__deref_timer_start(runtime, h_m_timer).adjust?.(runtime.subtract((__L3 ? __L3(target, (__L2 ? __L2() : runtime.macro("clock"))) : runtime.macro("attotime::from_ticks", target, (__L2 ? __L2() : runtime.macro("clock")))), curtime)) ?? 0);
    }
    function __add_timer_start(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_timer_start(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pa_w(runtime, offset, data, mem_mask = 255) {
        const members = runtime.members;
        data = ((data) & 0xff);
        mem_mask = ((mem_mask) & 0xff);
        0;
        members.m_pa_in = (((((((members.m_pa_in ?? 0)) & ((~mem_mask)))) | (((data) & (mem_mask))))) & 0xff);
        method_edge_detect(runtime);
    }
    function method_edge_detect(runtime) {
        const members = runtime.members;
        let data = (((((((members.m_pa_out ?? 0)) & ((members.m_pa_ddr ?? 0)))) | ((((members.m_pa_in ?? 0)) & ((~(members.m_pa_ddr ?? 0))))))) & 0xff);
        let state = (((((data) >>> (7)) & 1)) | 0);
        if ((((((((((members.m_pa7 ?? 0)) ^ (state))) && ((((((members.m_pa7_dir ?? 0)) ^ (state))) ? 0 : 1))) ? 1 : 0)) && ((((members.m_irq_edge ?? 0)) ? 0 : 1))) ? 1 : 0)) {
            0;
            members.m_irq_edge = ((1) ? 1 : 0);
            method_update_irq(runtime);
        }
        members.m_pa7 = ((state) | 0);
    }
    function method_update_irq(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_irq_cb"];
        let state = ((0) | 0);
        if (((((members.m_ie_timer ?? 0)) && ((members.m_irq_timer ?? 0))) ? 1 : 0)) {
            state = ((1) | 0);
        }
        if (((((members.m_ie_edge ?? 0)) && ((members.m_irq_edge ?? 0))) ? 1 : 0)) {
            state = ((1) | 0);
        }
        (__L0 ? __L0(Number(state)) : typeof members.m_irq_cb === 'function' ? members.m_irq_cb(state) : runtime.invoke("m_irq_cb", state));
    }
    function method_pb_w(runtime, offset, data, mem_mask = 255) {
        const members = runtime.members;
        data = ((data) & 0xff);
        mem_mask = ((mem_mask) & 0xff);
        0;
        members.m_pb_in = (((((((members.m_pb_in ?? 0)) & ((~mem_mask)))) | (((data) & (mem_mask))))) & 0xff);
    }
    function method_pa_data_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_in8_pa_cb"];
        let __t0, __t1;
        let $in = ((0) & 0xff);
        if ((__t0 = __deref_pa_data_r(runtime, members.m_in8_pa_cb), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_in8_pa_cb, "isunset"))) {
            for (let i = ((0) | 0); (((i) < (8)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                $in = (((($in) | ((((((__t1 = __deref_pa_data_r(runtime, runtime.readIndex((members.m_in_pa_cb ?? 0), i)), typeof __t1.isunset === 'function' ? (__t1.isunset() ?? 0) : runtime.container(runtime.readIndex((members.m_in_pa_cb ?? 0), i), "isunset"))) ? (((((members.m_pa_in ?? 0)) >>> (i)) & 1)) : (runtime.readIndex((members.m_in_pa_cb ?? 0), i)()))) << (i))))) & 0xff);
            }
        }
        else {
            $in = (((__L0 ? __L0() : typeof members.m_in8_pa_cb === 'function' ? members.m_in8_pa_cb() : runtime.invoke("m_in8_pa_cb"))) & 0xff);
        }
        let data = (((((((members.m_pa_out ?? 0)) & ((members.m_pa_ddr ?? 0)))) | ((($in) & ((~(members.m_pa_ddr ?? 0))))))) & 0xff);
        0;
        return ((data) & 0xff);
    }
    function __deref_pa_data_r(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pa_data_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_pa_out = ((data) & 0xff);
        0;
        method_update_pa(runtime);
        method_edge_detect(runtime);
    }
    function method_update_pa(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_out8_pa_cb"];
        let __t0;
        let data = (((((((members.m_pa_out ?? 0)) & ((members.m_pa_ddr ?? 0)))) | ((((members.m_pa_ddr ?? 0)) ^ (255))))) & 0xff);
        if ((__t0 = __deref_update_pa(runtime, members.m_out8_pa_cb), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_out8_pa_cb, "isunset"))) {
            for (let i = ((0) | 0); (((i) < (8)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                runtime.readIndex((members.m_out_pa_cb ?? 0), i)((((data) >>> (i)) & 1));
            }
        }
        else {
            (__L0 ? __L0(Number(data)) : typeof members.m_out8_pa_cb === 'function' ? members.m_out8_pa_cb(data) : runtime.invoke("m_out8_pa_cb", data));
        }
    }
    function __deref_update_pa(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pa_ddr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_pa_ddr = ((data) & 0xff);
        0;
        method_update_pa(runtime);
        method_edge_detect(runtime);
    }
    function method_pb_data_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_in8_pb_cb"];
        let __t0, __t1;
        let $in = ((0) & 0xff);
        if ((__t0 = __deref_pb_data_r(runtime, members.m_in8_pb_cb), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_in8_pb_cb, "isunset"))) {
            for (let i = ((0) | 0); (((i) < (8)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                $in = (((($in) | ((((((__t1 = __deref_pb_data_r(runtime, runtime.readIndex((members.m_in_pb_cb ?? 0), i)), typeof __t1.isunset === 'function' ? (__t1.isunset() ?? 0) : runtime.container(runtime.readIndex((members.m_in_pb_cb ?? 0), i), "isunset"))) ? (((((members.m_pb_in ?? 0)) >>> (i)) & 1)) : (runtime.readIndex((members.m_in_pb_cb ?? 0), i)()))) << (i))))) & 0xff);
            }
        }
        else {
            $in = (((__L0 ? __L0() : typeof members.m_in8_pb_cb === 'function' ? members.m_in8_pb_cb() : runtime.invoke("m_in8_pb_cb"))) & 0xff);
        }
        let data = (((((((members.m_pb_out ?? 0)) & ((members.m_pb_ddr ?? 0)))) | ((($in) & ((~(members.m_pb_ddr ?? 0))))))) & 0xff);
        0;
        return ((data) & 0xff);
    }
    function __deref_pb_data_r(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pb_data_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_pb_out = ((data) & 0xff);
        0;
        method_update_pb(runtime);
    }
    function method_update_pb(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_out8_pb_cb"];
        let __t0;
        let data = (((((((members.m_pb_out ?? 0)) & ((members.m_pb_ddr ?? 0)))) | ((((members.m_pb_ddr ?? 0)) ^ (255))))) & 0xff);
        if ((__t0 = __deref_update_pb(runtime, members.m_out8_pb_cb), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_out8_pb_cb, "isunset"))) {
            for (let i = ((0) | 0); (((i) < (8)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                runtime.readIndex((members.m_out_pb_cb ?? 0), i)((((data) >>> (i)) & 1));
            }
        }
        else {
            (__L0 ? __L0(Number(data)) : typeof members.m_out8_pb_cb === 'function' ? members.m_out8_pb_cb(data) : runtime.invoke("m_out8_pb_cb", data));
        }
    }
    function __deref_update_pb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pb_ddr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_pb_ddr = ((data) & 0xff);
        0;
        method_update_pb(runtime);
    }
    function method_timer_off_r(runtime) {
        const members = runtime.members;
        return ((method_timer_r(runtime, 0)) & 0xff);
    }
    function method_timer_r(runtime, ie) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["machine().time"], __L3 = __l["clock"], __L4 = __l["attotime::from_hz"];
        let data = ((method_get_timer(runtime)) & 0xff);
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            if (runtime.attotimeBinary("<", (members.m_timeout ?? 0), runtime.subtract(((__L2 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0), (__L4 ? __L4(((2) * ((__L3 ? __L3() : runtime.macro("clock"))))) : runtime.macro("attotime::from_hz", ((2) * ((__L3 ? __L3() : runtime.macro("clock"))))))))) {
                members.m_irq_timer = ((0) ? 1 : 0);
                if (((((members.m_timerstate ?? 0)) === (1)) ? 1 : 0)) {
                    method_timer_start(runtime, data);
                }
            }
            members.m_ie_timer = ((ie) ? 1 : 0);
            method_update_irq(runtime);
            0;
        }
        return ((data) & 0xff);
    }
    function method_get_timer(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["clock"];
        let __t0;
        const h_m_timer = members.m_timer ?? 0;
        let shift = ((((((((members.m_timerstate ?? 0)) === (0)) ? 1 : 0)) ? ((members.m_timershift ?? 0)) : (0))) & 0xff);
        let remain = (typeof (__t0 = __deref_get_timer(runtime, h_m_timer), typeof __t0.remaining === 'function' ? __t0.remaining() : typeof __t0.remaining === 'number' || typeof __t0.remaining === 'boolean' ? __t0.remaining : runtime.container(h_m_timer, "remaining")) === 'number' ? runtime.attotime((__t0 = __deref_get_timer(runtime, h_m_timer), typeof __t0.remaining === 'function' ? __t0.remaining() : typeof __t0.remaining === 'number' || typeof __t0.remaining === 'boolean' ? __t0.remaining : runtime.container(h_m_timer, "remaining")), "as_ticks", (__L0 ? __L0() : runtime.macro("clock"))) : (__deref_get_timer(runtime, (__t0 = __deref_get_timer(runtime, h_m_timer), typeof __t0.remaining === 'function' ? __t0.remaining() : typeof __t0.remaining === 'number' || typeof __t0.remaining === 'boolean' ? __t0.remaining : runtime.container(h_m_timer, "remaining"))).as_ticks?.((__L0 ? __L0() : runtime.macro("clock"))) ?? 0));
        let val = ((runtime.low32(runtime.wide(">>", remain, shift, true))) & 0xff);
        return ((((runtime.wide("&", remain, ((((1) << (shift))) - (1)), true)) ? (val) : (((val) - (1))))) & 0xff);
    }
    function __deref_get_timer(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_timer_on_r(runtime) {
        const members = runtime.members;
        return ((method_timer_r(runtime, 1)) & 0xff);
    }
    function method_irq_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        let data = ((method_get_irq_flags(runtime)) & 0xff);
        if ((((((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) && ((members.m_irq_edge ?? 0))) ? 1 : 0)) {
            members.m_irq_edge = ((0) ? 1 : 0);
            method_update_irq(runtime);
        }
        return ((data) & 0xff);
    }
    function method_get_irq_flags(runtime) {
        const members = runtime.members;
        let data = ((0) & 0xff);
        if ((members.m_irq_timer ?? 0)) {
            data = ((((data) | (128))) & 0xff);
        }
        if ((members.m_irq_edge ?? 0)) {
            data = ((((data) | (64))) & 0xff);
        }
        return ((data) & 0xff);
    }
    function method_timer_off_w(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_timer_w(runtime, offset, data, 0);
    }
    function method_timer_w(runtime, offset, data, ie) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_timershift = ((__mame_table_0[((((offset) & (3))) & 3)]) & 0xff);
        method_timer_start(runtime, data);
        members.m_irq_timer = ((0) ? 1 : 0);
        members.m_ie_timer = ((ie) ? 1 : 0);
        method_update_irq(runtime);
        0;
    }
    function method_timer_on_w(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_timer_w(runtime, offset, data, 1);
    }
    function method_edge_w(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_pa7_dir = (((((offset) >>> (0)) & 1)) | 0);
        members.m_ie_edge = (((((((offset) >>> (1)) & 1)) ? 1 : 0)) ? 1 : 0);
        method_update_irq(runtime);
        0;
    }
    function method_timer_end(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().time"], __L2 = __l["clock"], __L3 = __l["attotime::from_ticks"];
        const h_m_timer = members.m_timer ?? 0;
        if (((((members.m_timerstate ?? 0)) === (0)) ? 1 : 0)) {
            members.m_timeout = ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0);
            members.m_irq_timer = ((1) ? 1 : 0);
            method_update_irq(runtime);
        }
        members.m_timerstate = ((1) & 0xff);
        (__deref_timer_end(runtime, h_m_timer).adjust?.((__L3 ? __L3(256, (__L2 ? __L2() : runtime.macro("clock"))) : runtime.macro("attotime::from_ticks", 256, (__L2 ? __L2() : runtime.macro("clock"))))) ?? 0);
    }
    function __deref_timer_end(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_mos6530_device_base__pa_rd_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_mos6530_device_base__pa_rd_callback(runtime, members.m_in8_pa_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in8_pa_cb, "bind"));
    }
    function __deref_mos6530_device_base__pa_rd_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_mos6530_device_base__pa_wr_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_mos6530_device_base__pa_wr_callback(runtime, members.m_out8_pa_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out8_pa_cb, "bind"));
    }
    function __deref_mos6530_device_base__pa_wr_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_mos6530_device_base__pb_rd_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_mos6530_device_base__pb_rd_callback(runtime, members.m_in8_pb_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in8_pb_cb, "bind"));
    }
    function __deref_mos6530_device_base__pb_rd_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_mos6530_device_base__pb_wr_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_mos6530_device_base__pb_wr_callback(runtime, members.m_out8_pb_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out8_pb_cb, "bind"));
    }
    function __deref_mos6530_device_base__pb_wr_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_irq_wr_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_irq_wr_callback(runtime, members.m_irq_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_irq_cb, "bind"));
    }
    function __deref_irq_wr_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_rom_r(runtime, offset) {
        const members = runtime.members;
        const h_m_rom = members.m_rom ?? 0;
        return ((runtime.readIndex(h_m_rom, offset)) & 0xff);
    }
    function method_ram_r(runtime, offset) {
        const members = runtime.members;
        return ((runtime.readIndex((members.m_ram ?? 0), offset)) & 0xff);
    }
    function method_ram_w(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        runtime.writeIndex(runtime.writableMember("m_ram"), offset, data);
    }
    function method_pa_ddr_r(runtime) {
        const members = runtime.members;
        return (((members.m_pa_ddr ?? 0)) & 0xff);
    }
    function method_pb_ddr_r(runtime) {
        const members = runtime.members;
        return (((members.m_pb_ddr ?? 0)) & 0xff);
    }
    function method_mos6530_device_base__irq_wr_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_mos6530_device_base__irq_wr_callback(runtime, members.m_irq_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_irq_cb, "bind"));
    }
    function __deref_mos6530_device_base__irq_wr_callback(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_mos6530_device_base__rom_r(runtime, offset) {
        const members = runtime.members;
        const h_m_rom = members.m_rom ?? 0;
        return ((runtime.readIndex(h_m_rom, offset)) & 0xff);
    }
    function method_mos6530_device_base__ram_r(runtime, offset) {
        const members = runtime.members;
        return ((runtime.readIndex((members.m_ram ?? 0), offset)) & 0xff);
    }
    function method_mos6530_device_base__ram_w(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        runtime.writeIndex(runtime.writableMember("m_ram"), offset, data);
    }
    function method_mos6530_device_base__pa_ddr_r(runtime) {
        const members = runtime.members;
        return (((members.m_pa_ddr ?? 0)) & 0xff);
    }
    function method_mos6530_device_base__pb_ddr_r(runtime) {
        const members = runtime.members;
        return (((members.m_pb_ddr ?? 0)) & 0xff);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "timer_start": method_timer_start,
        "pa_w": method_pa_w,
        "edge_detect": method_edge_detect,
        "update_irq": method_update_irq,
        "pb_w": method_pb_w,
        "pa_data_r": method_pa_data_r,
        "pa_data_w": method_pa_data_w,
        "update_pa": method_update_pa,
        "pa_ddr_w": method_pa_ddr_w,
        "pb_data_r": method_pb_data_r,
        "pb_data_w": method_pb_data_w,
        "update_pb": method_update_pb,
        "pb_ddr_w": method_pb_ddr_w,
        "timer_off_r": method_timer_off_r,
        "timer_r": method_timer_r,
        "get_timer": method_get_timer,
        "timer_on_r": method_timer_on_r,
        "irq_r": method_irq_r,
        "get_irq_flags": method_get_irq_flags,
        "timer_off_w": method_timer_off_w,
        "timer_w": method_timer_w,
        "timer_on_w": method_timer_on_w,
        "edge_w": method_edge_w,
        "timer_end": method_timer_end,
        "mos6530_device_base::pa_rd_callback": method_mos6530_device_base__pa_rd_callback,
        "mos6530_device_base::pa_wr_callback": method_mos6530_device_base__pa_wr_callback,
        "mos6530_device_base::pb_rd_callback": method_mos6530_device_base__pb_rd_callback,
        "mos6530_device_base::pb_wr_callback": method_mos6530_device_base__pb_wr_callback,
        "irq_wr_callback": method_irq_wr_callback,
        "rom_r": method_rom_r,
        "ram_r": method_ram_r,
        "ram_w": method_ram_w,
        "pa_ddr_r": method_pa_ddr_r,
        "pb_ddr_r": method_pb_ddr_r,
        "mos6530_device_base::irq_wr_callback": method_mos6530_device_base__irq_wr_callback,
        "mos6530_device_base::rom_r": method_mos6530_device_base__rom_r,
        "mos6530_device_base::ram_r": method_mos6530_device_base__ram_r,
        "mos6530_device_base::ram_w": method_mos6530_device_base__ram_w,
        "mos6530_device_base::pa_ddr_r": method_mos6530_device_base__pa_ddr_r,
        "mos6530_device_base::pb_ddr_r": method_mos6530_device_base__pb_ddr_r
    };
    return __methodTable;
})();
definition.children[0].definition.compiledMethodLinks = ["attotime::from_hz", "attotime::from_ticks", "clock", "m_in8_pa_cb", "m_in8_pb_cb", "m_irq_cb", "m_out8_pa_cb", "m_out8_pb_cb", "machine", "machine().side_effects_disabled", "machine().time"];
definition.children[1].definition.compiledMethods = (() => {
    const cppMin = (a, b) => (b < a ? b : a);
    const cppMax = (a, b) => (a < b ? b : a);
    // An aggregate initializer's struct, marked as one (execute.ts's
    // isGeneratedStruct) through its prototype: like generatedStruct's
    // non-enumerable marker, field walks and spreads never see it, and a
    // literal with a prototype costs nothing next to defineProperty.
    const cppStructPrototype = { [Symbol.for('mamekit.struct')]: true };
    // CALL_METHOD through a table of method names: each entry's emitted method,
    // resolved once and again only if that entry's name changes (see the
    // CALL_METHOD emission). The last table is held, as a core keeps one until
    // its mode changes.
    const cppDispatch = new WeakMap();
    let cppLastTable, cppLastEntry;
    const cppMethodAt = (table, index) => {
        if (!Array.isArray(table))
            return undefined;
        let entry = table === cppLastTable ? cppLastEntry : undefined;
        if (!entry) {
            entry = cppDispatch.get(table);
            if (!entry)
                cppDispatch.set(table, entry = { names: new Array(table.length), methods: new Array(table.length) });
            cppLastTable = table;
            cppLastEntry = entry;
        }
        const name = table[index];
        if (entry.names[index] === name && name !== undefined)
            return entry.methods[index];
        entry.names[index] = name;
        return entry.methods[index] = typeof name === 'string' ? __methodTable[name] : undefined;
    };
    // execute.ts's clearGeneratedStruct, field names read once per struct.
    const cppUnionElements = Symbol.for('mamekit.unionElements');
    // A union field's pointer carries its lane on its path (execute.ts
    // UNION_LANE): the TMS34010's `int32_t *rd = &AREG(n)`, once an instruction.
    const cppUnionLane = Symbol.for('mamekit.unionLane');
    const cppBigEndianWords = Symbol.for('mamekit.bigEndianWords');
    const cppStructKeys = new WeakMap();
    const cppClearStruct = (target, value) => {
        let keys = cppStructKeys.get(target);
        if (!keys)
            cppStructKeys.set(target, keys = Object.keys(target));
        for (let index = 0; index < keys.length; index++) {
            const key = keys[index];
            const field = target[key];
            if (ArrayBuffer.isView(field) || Array.isArray(field))
                field.fill(value);
            else if (field && typeof field === 'object')
                cppClearStruct(field, value);
            else
                target[key] = value;
        }
    };
    // memset: typed memory fills in place; a plain array of numbers is set
    // element by element (as the interpreter's fillGeneratedMemory writes it,
    // count elements from 0); an array holding structs, or a pointer into a
    // plain array, goes to the interpreter's rule, which clears each struct.
    const cppMemset = (runtime, target, value, count) => {
        const bytes = Number(count);
        if (Array.isArray(target)) {
            for (let index = 0; index < bytes; index++) {
                const element = target[index];
                if (element !== null && typeof element === 'object') {
                    // A struct element is cleared field by field (cppClearStruct);
                    // anything else array-like takes the interpreter's rule.
                    if (ArrayBuffer.isView(element) || Array.isArray(element) || element[cppUnionElements] === true) {
                        return runtime.macro("memset", target, value, bytes);
                    }
                    cppClearStruct(element, value);
                    continue;
                }
                target[index] = value;
            }
            return target;
        }
        if (Array.isArray(target?.source))
            return runtime.macro("memset", target, value, bytes);
        if (target?.generatedPointer) {
            const width = target.source.BYTES_PER_ELEMENT ?? 1;
            target.source.fill(value, target.offset, target.offset + Math.ceil(bytes / width));
            return target;
        }
        target.fill(value, 0, bytes);
        return target;
    };
    // A 64-bit local held as two unsigned 32-bit halves (splitWideLocals):
    // the halves of any value, and unsigned 64-bit shifts of a pair, exactly as
    // execute.ts's wide operators answer them (a shift of 64 or more is 0).
    const cppLo64 = (v) => typeof v === 'bigint' ? Number(BigInt.asUintN(32, v)) : (Number(v) >>> 0);
    const cppHi64 = (v) => typeof v === 'bigint' ? Number(BigInt.asUintN(32, v >> 32n)) : (Math.floor(Number(v) / 4294967296) >>> 0);
    const cppShl64Lo = (lo, hi, s) => s < 0 ? cppShr64Lo(lo, hi, -s) : s === 0 ? lo : s < 32 ? (lo << s) >>> 0 : 0;
    const cppShl64Hi = (lo, hi, s) => s < 0 ? cppShr64Hi(lo, hi, -s) : s === 0 ? hi : s < 32 ? ((hi << s) | (lo >>> (32 - s))) >>> 0 : s < 64 ? (lo << (s - 32)) >>> 0 : 0;
    const cppShr64Lo = (lo, hi, s) => s < 0 ? cppShl64Lo(lo, hi, -s) : s === 0 ? lo : s < 32 ? ((lo >>> s) | (hi << (32 - s))) >>> 0 : s < 64 ? hi >>> (s - 32) : 0;
    const cppShr64Hi = (lo, hi, s) => s < 0 ? cppShl64Hi(lo, hi, -s) : s === 0 ? hi : s < 32 ? hi >>> s : 0;
    const cppStringText = (value) => typeof value === 'string' ? value
        : typeof value === 'number' || typeof value === 'boolean' ? String(Number(value))
            : value === undefined || value === null ? '' : String(value);
    function method_port_a_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        let ret = ((method_get_in_a_value(runtime)) & 0xff);
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            members.m_irq_a1 = ((0) ? 1 : 0);
            members.m_irq_a2 = ((0) ? 1 : 0);
            method_update_interrupts(runtime);
            if ((((method_c2_output(runtime, (members.m_ctl_a ?? 0))) && (method_c2_strobe_mode(runtime, (members.m_ctl_a ?? 0)))) ? 1 : 0)) {
                if ((members.m_out_ca2 ?? 0)) {
                    method_set_out_ca2(runtime, 0);
                }
                if (method_strobe_e_reset(runtime, (members.m_ctl_a ?? 0))) {
                    method_set_out_ca2(runtime, 1);
                }
            }
            0;
        }
        return ((ret) & 0xff);
    }
    function method_get_in_a_value(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_in_a_handler"], __L1 = __l["machine"], __L2 = __l["machine().side_effects_disabled"];
        let __t0;
        let port_a_data = ((0) & 0xff);
        let ret = ((0) & 0xff);
        if ((((__t0 = __deref_get_in_a_value(runtime, members.m_in_a_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_in_a_handler, "isunset"))) ? 0 : 1)) {
            port_a_data = (((__L0 ? __L0(Number(0)) : typeof members.m_in_a_handler === 'function' ? members.m_in_a_handler(0) : runtime.invoke("m_in_a_handler", 0))) & 0xff);
        }
        else {
            if ((members.m_in_a_pushed ?? 0)) {
                port_a_data = (((members.m_in_a ?? 0)) & 0xff);
            }
            else {
                port_a_data = ((255) & 0xff);
                if ((((((((((members.m_logged_port_a_not_connected ?? 0)) ? 0 : 1)) && (((((members.m_ddr_a ?? 0)) !== (255)) ? 1 : 0))) ? 1 : 0)) && (((((__L2 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1))) ? 1 : 0)) {
                    0;
                    members.m_logged_port_a_not_connected = ((1) ? 1 : 0);
                }
            }
        }
        ret = (((((((((~(members.m_ddr_a ?? 0))) & (port_a_data))) | ((((((members.m_ddr_a ?? 0)) & ((members.m_out_a ?? 0)))) & ((~(members.m_a_input_overrides_output_mask ?? 0))))))) | ((((((members.m_ddr_a ?? 0)) & (port_a_data))) & ((members.m_a_input_overrides_output_mask ?? 0)))))) & 0xff);
        return ((ret) & 0xff);
    }
    function __deref_get_in_a_value(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_update_interrupts(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_irqa_handler"], __L1 = __l["m_irqb_handler"];
        let new_state = (((((((((members.m_irq_a1 ?? 0)) && (method_irq1_enabled(runtime, (members.m_ctl_a ?? 0)))) ? 1 : 0)) || (((((members.m_irq_a2 ?? 0)) && (method_irq2_enabled(runtime, (members.m_ctl_a ?? 0)))) ? 1 : 0))) ? 1 : 0)) | 0);
        if ((((new_state) !== ((members.m_irq_a_state ?? 0))) ? 1 : 0)) {
            members.m_irq_a_state = ((new_state) & 0xff);
            (__L0 ? __L0(Number((((members.m_irq_a_state ?? 0)) ? (1) : (0)))) : typeof members.m_irqa_handler === 'function' ? members.m_irqa_handler((((members.m_irq_a_state ?? 0)) ? (1) : (0))) : runtime.invoke("m_irqa_handler", (((members.m_irq_a_state ?? 0)) ? (1) : (0))));
        }
        new_state = (((((((((members.m_irq_b1 ?? 0)) && (method_irq1_enabled(runtime, (members.m_ctl_b ?? 0)))) ? 1 : 0)) || (((((members.m_irq_b2 ?? 0)) && (method_irq2_enabled(runtime, (members.m_ctl_b ?? 0)))) ? 1 : 0))) ? 1 : 0)) | 0);
        if ((((new_state) !== ((members.m_irq_b_state ?? 0))) ? 1 : 0)) {
            members.m_irq_b_state = ((new_state) & 0xff);
            (__L1 ? __L1(Number((((members.m_irq_b_state ?? 0)) ? (1) : (0)))) : typeof members.m_irqb_handler === 'function' ? members.m_irqb_handler((((members.m_irq_b_state ?? 0)) ? (1) : (0))) : runtime.invoke("m_irqb_handler", (((members.m_irq_b_state ?? 0)) ? (1) : (0))));
        }
    }
    function method_irq1_enabled(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((c) >>> (0)) & 1)) ? 1 : 0);
    }
    function method_irq2_enabled(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((c) >>> (3)) & 1)) ? 1 : 0);
    }
    function method_c2_output(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((c) >>> (5)) & 1)) ? 1 : 0);
    }
    function method_c2_strobe_mode(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((((c) >>> (4)) & 1)) ? 1 : 0)) ? 0 : 1);
    }
    function method_set_out_ca2(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_ca2_handler"];
        let __t0;
        members.m_out_ca2 = ((data) & 0xff);
        if ((((__t0 = __deref_set_out_ca2(runtime, members.m_ca2_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_ca2_handler, "isunset"))) ? 0 : 1)) {
            (__L0 ? __L0(Number((members.m_out_ca2 ?? 0))) : typeof members.m_ca2_handler === 'function' ? members.m_ca2_handler((members.m_out_ca2 ?? 0)) : runtime.invoke("m_ca2_handler", (members.m_out_ca2 ?? 0)));
        }
        else {
            if ((members.m_out_ca2_needs_pulled ?? 0)) {
                0;
            }
            members.m_out_ca2_needs_pulled = ((1) ? 1 : 0);
        }
    }
    function __deref_set_out_ca2(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_strobe_e_reset(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((c) >>> (3)) & 1)) ? 1 : 0);
    }
    function method_ddr_a_r(runtime) {
        const members = runtime.members;
        let ret = (((members.m_ddr_a ?? 0)) & 0xff);
        0;
        return ((ret) & 0xff);
    }
    function method_port_b_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        let ret = ((method_get_in_b_value(runtime)) & 0xff);
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            if ((((((((members.m_irq_b1 ?? 0)) && (method_c2_strobe_mode(runtime, (members.m_ctl_b ?? 0)))) ? 1 : 0)) && (method_strobe_c1_reset(runtime, (members.m_ctl_b ?? 0)))) ? 1 : 0)) {
                method_set_out_cb2(runtime, 1);
            }
            members.m_irq_b1 = ((0) ? 1 : 0);
            members.m_irq_b2 = ((0) ? 1 : 0);
            method_update_interrupts(runtime);
            0;
        }
        return ((ret) & 0xff);
    }
    function method_get_in_b_value(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_in_b_handler"], __L1 = __l["machine"], __L2 = __l["machine().side_effects_disabled"];
        let __t0;
        let ret = ((0) & 0xff);
        if (((((members.m_ddr_b ?? 0)) === (255)) ? 1 : 0)) {
            ret = (((members.m_out_b ?? 0)) & 0xff);
        }
        else {
            let port_b_data = ((0) & 0xff);
            if ((((__t0 = __deref_get_in_b_value(runtime, members.m_in_b_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_in_b_handler, "isunset"))) ? 0 : 1)) {
                port_b_data = (((__L0 ? __L0(Number(0)) : typeof members.m_in_b_handler === 'function' ? members.m_in_b_handler(0) : runtime.invoke("m_in_b_handler", 0))) & 0xff);
            }
            else {
                if ((members.m_in_b_pushed ?? 0)) {
                    port_b_data = (((members.m_in_b ?? 0)) & 0xff);
                }
                else {
                    if ((((((((((members.m_logged_port_b_not_connected ?? 0)) ? 0 : 1)) && (((((members.m_ddr_b ?? 0)) !== (255)) ? 1 : 0))) ? 1 : 0)) && (((((__L2 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1))) ? 1 : 0)) {
                        0;
                        members.m_logged_port_b_not_connected = ((1) ? 1 : 0);
                    }
                    port_b_data = ((0) & 0xff);
                }
            }
            ret = (((((((members.m_out_b ?? 0)) & ((members.m_ddr_b ?? 0)))) | (((port_b_data) & ((~(members.m_ddr_b ?? 0))))))) & 0xff);
        }
        return ((ret) & 0xff);
    }
    function __deref_get_in_b_value(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_strobe_c1_reset(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((((c) >>> (3)) & 1)) ? 1 : 0)) ? 0 : 1);
    }
    function method_set_out_cb2(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_cb2_handler"];
        let __t0;
        let z = (((((method_c2_output(runtime, (members.m_ctl_b ?? 0))) ? 0 : 1))) | 0);
        if (((((((data) !== ((members.m_out_cb2 ?? 0))) ? 1 : 0)) || ((((z) !== ((members.m_last_out_cb2_z ?? 0))) ? 1 : 0))) ? 1 : 0)) {
            members.m_out_cb2 = ((data) & 0xff);
            members.m_last_out_cb2_z = ((z) & 0xff);
            if ((((__t0 = __deref_set_out_cb2(runtime, members.m_cb2_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_cb2_handler, "isunset"))) ? 0 : 1)) {
                (__L0 ? __L0(Number((members.m_out_cb2 ?? 0))) : typeof members.m_cb2_handler === 'function' ? members.m_cb2_handler((members.m_out_cb2 ?? 0)) : runtime.invoke("m_cb2_handler", (members.m_out_cb2 ?? 0)));
            }
            else {
                if ((members.m_out_cb2_needs_pulled ?? 0)) {
                    0;
                }
                members.m_out_cb2_needs_pulled = ((1) ? 1 : 0);
            }
        }
    }
    function __deref_set_out_cb2(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_cb2_output_z(runtime) {
        const members = runtime.members;
        return ((method_c2_output(runtime, (members.m_ctl_b ?? 0))) ? 0 : 1);
    }
    function method_ddr_b_r(runtime) {
        const members = runtime.members;
        let ret = (((members.m_ddr_b ?? 0)) & 0xff);
        0;
        return ((ret) & 0xff);
    }
    function method_control_a_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_in_ca1_handler"], __L3 = __l["m_in_ca2_handler"];
        let __t0, __t1;
        let ret = ((0) & 0xff);
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            if ((((__t0 = __deref_control_a_r(runtime, members.m_in_ca1_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_in_ca1_handler, "isunset"))) ? 0 : 1)) {
                method_ca1_w(runtime, (__L2 ? __L2() : typeof members.m_in_ca1_handler === 'function' ? members.m_in_ca1_handler() : runtime.invoke("m_in_ca1_handler")));
            }
            else {
                if (((((((members.m_logged_ca1_not_connected ?? 0)) ? 0 : 1)) && ((((members.m_in_ca1_pushed ?? 0)) ? 0 : 1))) ? 1 : 0)) {
                    0;
                    members.m_logged_ca1_not_connected = ((1) ? 1 : 0);
                }
            }
            if ((((__t1 = __deref_control_a_r(runtime, members.m_in_ca2_handler), typeof __t1.isunset === 'function' ? __t1.isunset() : typeof __t1.isunset === 'number' || typeof __t1.isunset === 'boolean' ? __t1.isunset : runtime.container(members.m_in_ca2_handler, "isunset"))) ? 0 : 1)) {
                method_ca2_w(runtime, (__L3 ? __L3() : typeof members.m_in_ca2_handler === 'function' ? members.m_in_ca2_handler() : runtime.invoke("m_in_ca2_handler")));
            }
            else {
                if ((((((((((members.m_logged_ca2_not_connected ?? 0)) ? 0 : 1)) && (method_c2_input(runtime, (members.m_ctl_a ?? 0)))) ? 1 : 0)) && ((((members.m_in_ca2_pushed ?? 0)) ? 0 : 1))) ? 1 : 0)) {
                    0;
                    members.m_logged_ca2_not_connected = ((1) ? 1 : 0);
                }
            }
        }
        ret = (((members.m_ctl_a ?? 0)) & 0xff);
        if ((members.m_irq_a1 ?? 0)) {
            ret = ((((ret) | (128))) & 0xff);
        }
        if (((((members.m_irq_a2 ?? 0)) && (method_c2_input(runtime, (members.m_ctl_a ?? 0)))) ? 1 : 0)) {
            ret = ((((ret) | (64))) & 0xff);
        }
        0;
        return ((ret) & 0xff);
    }
    function __deref_control_a_r(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_ca1_w(runtime, state) {
        const members = runtime.members;
        0;
        if ((((((((members.m_in_ca1 ?? 0)) !== (state)) ? 1 : 0)) && (((((((state) && (method_c1_low_to_high(runtime, (members.m_ctl_a ?? 0)))) ? 1 : 0)) || ((((((state) ? 0 : 1)) && (method_c1_high_to_low(runtime, (members.m_ctl_a ?? 0)))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
            0;
            members.m_irq_a1 = ((1) ? 1 : 0);
            method_update_interrupts(runtime);
            if ((((((((((method_c2_output(runtime, (members.m_ctl_a ?? 0))) && (method_c2_strobe_mode(runtime, (members.m_ctl_a ?? 0)))) ? 1 : 0)) && (method_strobe_c1_reset(runtime, (members.m_ctl_a ?? 0)))) ? 1 : 0)) && ((((members.m_out_ca2 ?? 0)) ? 0 : 1))) ? 1 : 0)) {
                method_set_out_ca2(runtime, 1);
            }
        }
        members.m_in_ca1 = ((state) & 0xff);
        members.m_in_ca1_pushed = ((1) ? 1 : 0);
    }
    function method_c1_low_to_high(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((c) >>> (1)) & 1)) ? 1 : 0);
    }
    function method_c1_high_to_low(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((((c) >>> (1)) & 1)) ? 1 : 0)) ? 0 : 1);
    }
    function method_ca2_w(runtime, state) {
        const members = runtime.members;
        0;
        if (((((((method_c2_input(runtime, (members.m_ctl_a ?? 0))) && (((((members.m_in_ca2 ?? 0)) !== (state)) ? 1 : 0))) ? 1 : 0)) && (((((((state) && (method_c2_low_to_high(runtime, (members.m_ctl_a ?? 0)))) ? 1 : 0)) || ((((((state) ? 0 : 1)) && (method_c2_high_to_low(runtime, (members.m_ctl_a ?? 0)))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
            0;
            members.m_irq_a2 = ((1) ? 1 : 0);
            method_update_interrupts(runtime);
        }
        members.m_in_ca2 = ((state) & 0xff);
        members.m_in_ca2_pushed = ((1) ? 1 : 0);
    }
    function method_c2_input(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((((c) >>> (5)) & 1)) ? 1 : 0)) ? 0 : 1);
    }
    function method_c2_low_to_high(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((c) >>> (4)) & 1)) ? 1 : 0);
    }
    function method_c2_high_to_low(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((((c) >>> (4)) & 1)) ? 1 : 0)) ? 0 : 1);
    }
    function method_control_b_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_in_cb1_handler"];
        let __t0;
        let ret = ((0) & 0xff);
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            if ((((__t0 = __deref_control_b_r(runtime, members.m_in_cb1_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_in_cb1_handler, "isunset"))) ? 0 : 1)) {
                method_cb1_w(runtime, (__L2 ? __L2() : typeof members.m_in_cb1_handler === 'function' ? members.m_in_cb1_handler() : runtime.invoke("m_in_cb1_handler")));
            }
            else {
                if (((((((members.m_logged_cb1_not_connected ?? 0)) ? 0 : 1)) && ((((members.m_in_cb1_pushed ?? 0)) ? 0 : 1))) ? 1 : 0)) {
                    0;
                    members.m_logged_cb1_not_connected = ((1) ? 1 : 0);
                }
            }
            if ((((((((((members.m_logged_cb2_not_connected ?? 0)) ? 0 : 1)) && (method_c2_input(runtime, (members.m_ctl_b ?? 0)))) ? 1 : 0)) && ((((members.m_in_cb2_pushed ?? 0)) ? 0 : 1))) ? 1 : 0)) {
                0;
                members.m_logged_cb2_not_connected = ((1) ? 1 : 0);
            }
        }
        ret = (((members.m_ctl_b ?? 0)) & 0xff);
        if ((members.m_irq_b1 ?? 0)) {
            ret = ((((ret) | (128))) & 0xff);
        }
        if (((((members.m_irq_b2 ?? 0)) && (method_c2_input(runtime, (members.m_ctl_b ?? 0)))) ? 1 : 0)) {
            ret = ((((ret) | (64))) & 0xff);
        }
        0;
        return ((ret) & 0xff);
    }
    function __deref_control_b_r(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_cb1_w(runtime, state) {
        const members = runtime.members;
        0;
        if ((((((((members.m_in_cb1 ?? 0)) !== (state)) ? 1 : 0)) && (((((((state) && (method_c1_low_to_high(runtime, (members.m_ctl_b ?? 0)))) ? 1 : 0)) || ((((((state) ? 0 : 1)) && (method_c1_high_to_low(runtime, (members.m_ctl_b ?? 0)))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
            0;
            members.m_irq_b1 = ((1) ? 1 : 0);
            method_update_interrupts(runtime);
        }
        members.m_in_cb1 = ((state) & 0xff);
        members.m_in_cb1_pushed = ((1) ? 1 : 0);
    }
    function method_read(runtime, offset) {
        const members = runtime.members;
        let ret = ((0) & 0xff);
        switch (((offset) & (3))) {
            default:
                {
                    ret = ((((method_output_selected(runtime, (members.m_ctl_a ?? 0))) ? (method_port_a_r(runtime)) : (method_ddr_a_r(runtime)))) & 0xff);
                    break;
                }
            case 1:
                {
                    ret = ((method_control_a_r(runtime)) & 0xff);
                    break;
                }
            case 2:
                {
                    ret = ((((method_output_selected(runtime, (members.m_ctl_b ?? 0))) ? (method_port_b_r(runtime)) : (method_ddr_b_r(runtime)))) & 0xff);
                    break;
                }
            case 3:
                {
                    ret = ((method_control_b_r(runtime)) & 0xff);
                    break;
                }
        }
        return ((ret) & 0xff);
    }
    function method_output_selected(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((c) >>> (2)) & 1)) ? 1 : 0);
    }
    function method_port_a_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_out_a = ((data) & 0xff);
        0;
        method_send_to_out_a_func(runtime, "port A write");
    }
    function method_send_to_out_a_func(runtime, message) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_out_a_handler"];
        let __t0;
        let data = ((method_get_out_a_value(runtime)) & 0xff);
        0;
        if ((((__t0 = __deref_send_to_out_a_func(runtime, members.m_out_a_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_out_a_handler, "isunset"))) ? 0 : 1)) {
            (__L0 ? __L0(Number(0), Number(data)) : typeof members.m_out_a_handler === 'function' ? members.m_out_a_handler(0, data) : runtime.invoke("m_out_a_handler", 0, data));
        }
        else {
            if ((members.m_out_a_needs_pulled ?? 0)) {
                0;
            }
            members.m_out_a_needs_pulled = ((1) ? 1 : 0);
        }
    }
    function __deref_send_to_out_a_func(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_get_out_a_value(runtime) {
        const members = runtime.members;
        let ret = ((0) & 0xff);
        if (((((members.m_ddr_a ?? 0)) === (255)) ? 1 : 0)) {
            ret = (((members.m_out_a ?? 0)) & 0xff);
        }
        else {
            ret = (((((((members.m_out_a ?? 0)) & ((members.m_ddr_a ?? 0)))) | (((method_get_in_a_value(runtime)) & ((~(members.m_ddr_a ?? 0))))))) & 0xff);
        }
        return ((ret) & 0xff);
    }
    function method_ddr_a_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        0;
        if (((((members.m_ddr_a ?? 0)) !== (data)) ? 1 : 0)) {
            members.m_ddr_a = ((data) & 0xff);
            members.m_logged_port_a_not_connected = ((0) ? 1 : 0);
            method_send_to_out_a_func(runtime, "port A write due to DDR change");
        }
    }
    function method_port_b_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_out_b = ((data) & 0xff);
        method_send_to_out_b_func(runtime, "port B write");
        if (method_c2_strobe_mode(runtime, (members.m_ctl_b ?? 0))) {
            method_set_out_cb2(runtime, 0);
            if (method_strobe_e_reset(runtime, (members.m_ctl_b ?? 0))) {
                method_set_out_cb2(runtime, 1);
            }
        }
    }
    function method_send_to_out_b_func(runtime, message) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_out_b_handler"];
        let __t0;
        let data = ((method_get_out_b_value(runtime)) & 0xff);
        0;
        if ((((__t0 = __deref_send_to_out_b_func(runtime, members.m_out_b_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_out_b_handler, "isunset"))) ? 0 : 1)) {
            (__L0 ? __L0(Number(0), Number(data), Number((members.m_ddr_b ?? 0))) : typeof members.m_out_b_handler === 'function' ? members.m_out_b_handler(0, data, (members.m_ddr_b ?? 0)) : runtime.invoke("m_out_b_handler", 0, data, (members.m_ddr_b ?? 0)));
        }
        else {
            if ((members.m_out_b_needs_pulled ?? 0)) {
                0;
            }
            members.m_out_b_needs_pulled = ((1) ? 1 : 0);
        }
    }
    function __deref_send_to_out_b_func(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_get_out_b_value(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_ts_b_handler"];
        let __t0;
        let ret = (((((members.m_out_b ?? 0)) & ((members.m_ddr_b ?? 0)))) & 0xff);
        if ((((((((members.m_ddr_b ?? 0)) !== (255)) ? 1 : 0)) && ((((__t0 = __deref_get_out_b_value(runtime, members.m_ts_b_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_ts_b_handler, "isunset"))) ? 0 : 1))) ? 1 : 0)) {
            ret = ((((ret) | ((((__L0 ? __L0() : typeof members.m_ts_b_handler === 'function' ? members.m_ts_b_handler() : runtime.invoke("m_ts_b_handler"))) & ((~(members.m_ddr_b ?? 0))))))) & 0xff);
        }
        return ((ret) & 0xff);
    }
    function __deref_get_out_b_value(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_ddr_b_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        0;
        if (((((members.m_ddr_b ?? 0)) !== (data)) ? 1 : 0)) {
            members.m_ddr_b = ((data) & 0xff);
            members.m_logged_port_b_not_connected = ((0) ? 1 : 0);
            method_send_to_out_b_func(runtime, "port B write due to DDR change");
        }
    }
    function method_control_a_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_ca2_handler"];
        let __t0;
        data = ((data) & 0xff);
        data = ((((data) & (63))) & 0xff);
        0;
        0;
        0;
        0;
        let ca2_was_output = ((method_c2_output(runtime, (members.m_ctl_a ?? 0))) ? 1 : 0);
        members.m_ctl_a = ((data) & 0xff);
        if (method_c2_output(runtime, (members.m_ctl_a ?? 0))) {
            if (method_c2_set_mode(runtime, (members.m_ctl_a ?? 0))) {
                let set = ((method_c2_set(runtime, (members.m_ctl_a ?? 0))) ? 1 : 0);
                0;
                if ((((((ca2_was_output) ? 0 : 1)) || (((Number((members.m_out_ca2 ?? 0)) !== Number(set)) ? 1 : 0))) ? 1 : 0)) {
                    method_set_out_ca2(runtime, set);
                }
            }
            else {
                0;
                if ((((((ca2_was_output) ? 0 : 1)) || ((((members.m_out_ca2 ?? 0)) ? 0 : 1))) ? 1 : 0)) {
                    method_set_out_ca2(runtime, 1);
                }
            }
        }
        else {
            if (ca2_was_output) {
                0;
                if ((((__t0 = __deref_control_a_w(runtime, members.m_ca2_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_ca2_handler, "isunset"))) ? 0 : 1)) {
                    (__L0 ? __L0(Number(1)) : typeof members.m_ca2_handler === 'function' ? members.m_ca2_handler(1) : runtime.invoke("m_ca2_handler", 1));
                }
            }
        }
        method_update_interrupts(runtime);
    }
    function __deref_control_a_w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_c2_set_mode(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((c) >>> (4)) & 1)) ? 1 : 0);
    }
    function method_c2_set(runtime, c) {
        const members = runtime.members;
        c = ((c) & 0xff);
        return (((((c) >>> (3)) & 1)) ? 1 : 0);
    }
    function method_control_b_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        data = ((((data) & (63))) & 0xff);
        0;
        0;
        0;
        0;
        members.m_ctl_b = ((data) & 0xff);
        let temp = ((0) ? 1 : 0);
        if (method_c2_set_mode(runtime, (members.m_ctl_b ?? 0))) {
            temp = ((method_c2_set(runtime, (members.m_ctl_b ?? 0))) ? 1 : 0);
            0;
        }
        else {
            0;
            temp = ((1) ? 1 : 0);
        }
        method_set_out_cb2(runtime, temp);
        method_update_interrupts(runtime);
    }
    function method_write(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        switch (((offset) & (3))) {
            default:
                {
                    if (method_output_selected(runtime, (members.m_ctl_a ?? 0))) {
                        method_port_a_w(runtime, data);
                    }
                    else {
                        method_ddr_a_w(runtime, data);
                    }
                    break;
                }
            case 1:
                {
                    method_control_a_w(runtime, data);
                    break;
                }
            case 2:
                {
                    if (method_output_selected(runtime, (members.m_ctl_b ?? 0))) {
                        method_port_b_w(runtime, data);
                    }
                    else {
                        method_ddr_b_w(runtime, data);
                    }
                    break;
                }
            case 3:
                {
                    method_control_b_w(runtime, data);
                    break;
                }
        }
    }
    function method_set_a_input(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["emu_fatalerror"], __L1 = __l["__throw"];
        let __t0;
        data = ((data) & 0xff);
        if ((((__t0 = __deref_set_a_input(runtime, members.m_in_a_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_in_a_handler, "isunset"))) ? 0 : 1)) {
            (__L1 ? __L1((__L0 ? __L0("pia6821_device::set_a_input() called when m_in_a_handler set") : runtime.macro("emu_fatalerror", "pia6821_device::set_a_input() called when m_in_a_handler set"))) : runtime.macro("__throw", (__L0 ? __L0("pia6821_device::set_a_input() called when m_in_a_handler set") : runtime.macro("emu_fatalerror", "pia6821_device::set_a_input() called when m_in_a_handler set"))));
        }
        0;
        members.m_in_a = ((data) & 0xff);
        members.m_in_a_pushed = ((1) ? 1 : 0);
    }
    function __deref_set_a_input(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__set_a_input(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["emu_fatalerror"], __L1 = __l["__throw"];
        let __t0;
        data = ((data) & 0xff);
        if ((((__t0 = __deref_pia6821_device__set_a_input(runtime, members.m_in_a_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_in_a_handler, "isunset"))) ? 0 : 1)) {
            (__L1 ? __L1((__L0 ? __L0("pia6821_device::set_a_input() called when m_in_a_handler set") : runtime.macro("emu_fatalerror", "pia6821_device::set_a_input() called when m_in_a_handler set"))) : runtime.macro("__throw", (__L0 ? __L0("pia6821_device::set_a_input() called when m_in_a_handler set") : runtime.macro("emu_fatalerror", "pia6821_device::set_a_input() called when m_in_a_handler set"))));
        }
        0;
        members.m_in_a = ((data) & 0xff);
        members.m_in_a_pushed = ((1) ? 1 : 0);
    }
    function __deref_pia6821_device__set_a_input(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_porta_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_set_a_input(runtime, data);
    }
    function method_portb_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["emu_fatalerror"], __L1 = __l["__throw"];
        let __t0;
        data = ((data) & 0xff);
        if ((((__t0 = __deref_portb_w(runtime, members.m_in_b_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_in_b_handler, "isunset"))) ? 0 : 1)) {
            (__L1 ? __L1((__L0 ? __L0("pia6821_device::portb_w() called when in_b_func implemented") : runtime.macro("emu_fatalerror", "pia6821_device::portb_w() called when in_b_func implemented"))) : runtime.macro("__throw", (__L0 ? __L0("pia6821_device::portb_w() called when in_b_func implemented") : runtime.macro("emu_fatalerror", "pia6821_device::portb_w() called when in_b_func implemented"))));
        }
        0;
        members.m_in_b = ((data) & 0xff);
        members.m_in_b_pushed = ((1) ? 1 : 0);
    }
    function __deref_portb_w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__portb_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["emu_fatalerror"], __L1 = __l["__throw"];
        let __t0;
        data = ((data) & 0xff);
        if ((((__t0 = __deref_pia6821_device__portb_w(runtime, members.m_in_b_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_in_b_handler, "isunset"))) ? 0 : 1)) {
            (__L1 ? __L1((__L0 ? __L0("pia6821_device::portb_w() called when in_b_func implemented") : runtime.macro("emu_fatalerror", "pia6821_device::portb_w() called when in_b_func implemented"))) : runtime.macro("__throw", (__L0 ? __L0("pia6821_device::portb_w() called when in_b_func implemented") : runtime.macro("emu_fatalerror", "pia6821_device::portb_w() called when in_b_func implemented"))));
        }
        0;
        members.m_in_b = ((data) & 0xff);
        members.m_in_b_pushed = ((1) ? 1 : 0);
    }
    function __deref_pia6821_device__portb_w(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_cb2_w(runtime, state) {
        const members = runtime.members;
        0;
        if (((((((method_c2_input(runtime, (members.m_ctl_b ?? 0))) && (((((members.m_in_cb2 ?? 0)) !== (state)) ? 1 : 0))) ? 1 : 0)) && (((((((state) && (method_c2_low_to_high(runtime, (members.m_ctl_b ?? 0)))) ? 1 : 0)) || ((((((state) ? 0 : 1)) && (method_c2_high_to_low(runtime, (members.m_ctl_b ?? 0)))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
            0;
            members.m_irq_b2 = ((1) ? 1 : 0);
            method_update_interrupts(runtime);
        }
        members.m_in_cb2 = ((state) & 0xff);
        members.m_in_cb2_pushed = ((1) ? 1 : 0);
    }
    function method_readpa_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_readpa_handler(runtime, members.m_in_a_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_a_handler, "bind"));
    }
    function __deref_readpa_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_readpb_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_readpb_handler(runtime, members.m_in_b_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_b_handler, "bind"));
    }
    function __deref_readpb_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_readca1_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_readca1_handler(runtime, members.m_in_ca1_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_ca1_handler, "bind"));
    }
    function __deref_readca1_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_readca2_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_readca2_handler(runtime, members.m_in_ca2_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_ca2_handler, "bind"));
    }
    function __deref_readca2_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_readcb1_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_readcb1_handler(runtime, members.m_in_cb1_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_cb1_handler, "bind"));
    }
    function __deref_readcb1_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_writepa_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_writepa_handler(runtime, members.m_out_a_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_a_handler, "bind"));
    }
    function __deref_writepa_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_writepb_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_writepb_handler(runtime, members.m_out_b_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_b_handler, "bind"));
    }
    function __deref_writepb_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_tspb_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_tspb_handler(runtime, members.m_ts_b_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_ts_b_handler, "bind"));
    }
    function __deref_tspb_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_ca2_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_ca2_handler(runtime, members.m_ca2_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_ca2_handler, "bind"));
    }
    function __deref_ca2_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_cb2_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_cb2_handler(runtime, members.m_cb2_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_cb2_handler, "bind"));
    }
    function __deref_cb2_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_irqa_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_irqa_handler(runtime, members.m_irqa_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_irqa_handler, "bind"));
    }
    function __deref_irqa_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_irqb_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_irqb_handler(runtime, members.m_irqb_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_irqb_handler, "bind"));
    }
    function __deref_irqb_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_read_alt(runtime, offset) {
        const members = runtime.members;
        return ((method_read(runtime, ((((((offset) << (1))) & (2))) | (((((offset) >>> (1))) & (1)))))) & 0xff);
    }
    function method_write_alt(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_write(runtime, ((((((offset) << (1))) & (2))) | (((((offset) >>> (1))) & (1)))), data);
    }
    function method_port_b_z_mask(runtime) {
        const members = runtime.members;
        return (((~(members.m_ddr_b ?? 0))) & 0xff);
    }
    function method_set_port_a_input_overrides_output_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        members.m_a_input_overrides_output_mask = ((mask) & 0xff);
    }
    function method_pa0_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 0, state);
    }
    function method_write_porta_line(runtime, line, state) {
        const members = runtime.members;
        let mask = ((((1) << (line))) & 0xff);
        if (state) {
            method_set_a_input(runtime, (((members.m_in_a ?? 0)) | (mask)));
        }
        else {
            method_set_a_input(runtime, (((members.m_in_a ?? 0)) & ((~mask))));
        }
    }
    function method_pa1_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 1, state);
    }
    function method_pa2_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 2, state);
    }
    function method_pa3_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 3, state);
    }
    function method_pa4_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 4, state);
    }
    function method_pa5_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 5, state);
    }
    function method_pa6_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 6, state);
    }
    function method_pa7_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 7, state);
    }
    function method_pb0_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 0, state);
    }
    function method_write_portb_line(runtime, line, state) {
        const members = runtime.members;
        let mask = ((((1) << (line))) & 0xff);
        if (state) {
            method_portb_w(runtime, (((members.m_in_b ?? 0)) | (mask)));
        }
        else {
            method_portb_w(runtime, (((members.m_in_b ?? 0)) & ((~mask))));
        }
    }
    function method_pb1_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 1, state);
    }
    function method_pb2_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 2, state);
    }
    function method_pb3_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 3, state);
    }
    function method_pb4_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 4, state);
    }
    function method_pb5_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 5, state);
    }
    function method_pb6_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 6, state);
    }
    function method_pb7_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 7, state);
    }
    function method_irq_a_state(runtime) {
        const members = runtime.members;
        return (((members.m_irq_a_state ?? 0)) | 0);
    }
    function method_irq_b_state(runtime) {
        const members = runtime.members;
        return (((members.m_irq_b_state ?? 0)) | 0);
    }
    function method_pia6821_device__readpa_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pia6821_device__readpa_handler(runtime, members.m_in_a_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_a_handler, "bind"));
    }
    function __deref_pia6821_device__readpa_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__readpb_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pia6821_device__readpb_handler(runtime, members.m_in_b_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_b_handler, "bind"));
    }
    function __deref_pia6821_device__readpb_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__readca1_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pia6821_device__readca1_handler(runtime, members.m_in_ca1_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_ca1_handler, "bind"));
    }
    function __deref_pia6821_device__readca1_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__readca2_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pia6821_device__readca2_handler(runtime, members.m_in_ca2_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_ca2_handler, "bind"));
    }
    function __deref_pia6821_device__readca2_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__readcb1_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pia6821_device__readcb1_handler(runtime, members.m_in_cb1_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_cb1_handler, "bind"));
    }
    function __deref_pia6821_device__readcb1_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__writepa_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pia6821_device__writepa_handler(runtime, members.m_out_a_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_a_handler, "bind"));
    }
    function __deref_pia6821_device__writepa_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__writepb_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pia6821_device__writepb_handler(runtime, members.m_out_b_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_b_handler, "bind"));
    }
    function __deref_pia6821_device__writepb_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__tspb_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pia6821_device__tspb_handler(runtime, members.m_ts_b_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_ts_b_handler, "bind"));
    }
    function __deref_pia6821_device__tspb_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__ca2_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pia6821_device__ca2_handler(runtime, members.m_ca2_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_ca2_handler, "bind"));
    }
    function __deref_pia6821_device__ca2_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__cb2_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pia6821_device__cb2_handler(runtime, members.m_cb2_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_cb2_handler, "bind"));
    }
    function __deref_pia6821_device__cb2_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__irqa_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pia6821_device__irqa_handler(runtime, members.m_irqa_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_irqa_handler, "bind"));
    }
    function __deref_pia6821_device__irqa_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__irqb_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pia6821_device__irqb_handler(runtime, members.m_irqb_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_irqb_handler, "bind"));
    }
    function __deref_pia6821_device__irqb_handler(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pia6821_device__read_alt(runtime, offset) {
        const members = runtime.members;
        return ((method_read(runtime, ((((((offset) << (1))) & (2))) | (((((offset) >>> (1))) & (1)))))) & 0xff);
    }
    function method_pia6821_device__write_alt(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_write(runtime, ((((((offset) << (1))) & (2))) | (((((offset) >>> (1))) & (1)))), data);
    }
    function method_pia6821_device__port_b_z_mask(runtime) {
        const members = runtime.members;
        return (((~(members.m_ddr_b ?? 0))) & 0xff);
    }
    function method_pia6821_device__set_port_a_input_overrides_output_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        members.m_a_input_overrides_output_mask = ((mask) & 0xff);
    }
    function method_pia6821_device__pa0_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 0, state);
    }
    function method_pia6821_device__pa1_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 1, state);
    }
    function method_pia6821_device__pa2_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 2, state);
    }
    function method_pia6821_device__pa3_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 3, state);
    }
    function method_pia6821_device__pa4_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 4, state);
    }
    function method_pia6821_device__pa5_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 5, state);
    }
    function method_pia6821_device__pa6_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 6, state);
    }
    function method_pia6821_device__pa7_w(runtime, state) {
        const members = runtime.members;
        method_write_porta_line(runtime, 7, state);
    }
    function method_pia6821_device__pb0_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 0, state);
    }
    function method_pia6821_device__pb1_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 1, state);
    }
    function method_pia6821_device__pb2_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 2, state);
    }
    function method_pia6821_device__pb3_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 3, state);
    }
    function method_pia6821_device__pb4_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 4, state);
    }
    function method_pia6821_device__pb5_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 5, state);
    }
    function method_pia6821_device__pb6_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 6, state);
    }
    function method_pia6821_device__pb7_w(runtime, state) {
        const members = runtime.members;
        method_write_portb_line(runtime, 7, state);
    }
    function method_pia6821_device__irq_a_state(runtime) {
        const members = runtime.members;
        return (((members.m_irq_a_state ?? 0)) | 0);
    }
    function method_pia6821_device__irq_b_state(runtime) {
        const members = runtime.members;
        return (((members.m_irq_b_state ?? 0)) | 0);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "port_a_r": method_port_a_r,
        "get_in_a_value": method_get_in_a_value,
        "update_interrupts": method_update_interrupts,
        "irq1_enabled": method_irq1_enabled,
        "irq2_enabled": method_irq2_enabled,
        "c2_output": method_c2_output,
        "c2_strobe_mode": method_c2_strobe_mode,
        "set_out_ca2": method_set_out_ca2,
        "strobe_e_reset": method_strobe_e_reset,
        "ddr_a_r": method_ddr_a_r,
        "port_b_r": method_port_b_r,
        "get_in_b_value": method_get_in_b_value,
        "strobe_c1_reset": method_strobe_c1_reset,
        "set_out_cb2": method_set_out_cb2,
        "cb2_output_z": method_cb2_output_z,
        "ddr_b_r": method_ddr_b_r,
        "control_a_r": method_control_a_r,
        "ca1_w": method_ca1_w,
        "c1_low_to_high": method_c1_low_to_high,
        "c1_high_to_low": method_c1_high_to_low,
        "ca2_w": method_ca2_w,
        "c2_input": method_c2_input,
        "c2_low_to_high": method_c2_low_to_high,
        "c2_high_to_low": method_c2_high_to_low,
        "control_b_r": method_control_b_r,
        "cb1_w": method_cb1_w,
        "read": method_read,
        "output_selected": method_output_selected,
        "port_a_w": method_port_a_w,
        "send_to_out_a_func": method_send_to_out_a_func,
        "get_out_a_value": method_get_out_a_value,
        "ddr_a_w": method_ddr_a_w,
        "port_b_w": method_port_b_w,
        "send_to_out_b_func": method_send_to_out_b_func,
        "get_out_b_value": method_get_out_b_value,
        "ddr_b_w": method_ddr_b_w,
        "control_a_w": method_control_a_w,
        "c2_set_mode": method_c2_set_mode,
        "c2_set": method_c2_set,
        "control_b_w": method_control_b_w,
        "write": method_write,
        "set_a_input": method_set_a_input,
        "pia6821_device::set_a_input": method_pia6821_device__set_a_input,
        "porta_w": method_porta_w,
        "portb_w": method_portb_w,
        "pia6821_device::portb_w": method_pia6821_device__portb_w,
        "cb2_w": method_cb2_w,
        "readpa_handler": method_readpa_handler,
        "readpb_handler": method_readpb_handler,
        "readca1_handler": method_readca1_handler,
        "readca2_handler": method_readca2_handler,
        "readcb1_handler": method_readcb1_handler,
        "writepa_handler": method_writepa_handler,
        "writepb_handler": method_writepb_handler,
        "tspb_handler": method_tspb_handler,
        "ca2_handler": method_ca2_handler,
        "cb2_handler": method_cb2_handler,
        "irqa_handler": method_irqa_handler,
        "irqb_handler": method_irqb_handler,
        "read_alt": method_read_alt,
        "write_alt": method_write_alt,
        "port_b_z_mask": method_port_b_z_mask,
        "set_port_a_input_overrides_output_mask": method_set_port_a_input_overrides_output_mask,
        "pa0_w": method_pa0_w,
        "write_porta_line": method_write_porta_line,
        "pa1_w": method_pa1_w,
        "pa2_w": method_pa2_w,
        "pa3_w": method_pa3_w,
        "pa4_w": method_pa4_w,
        "pa5_w": method_pa5_w,
        "pa6_w": method_pa6_w,
        "pa7_w": method_pa7_w,
        "pb0_w": method_pb0_w,
        "write_portb_line": method_write_portb_line,
        "pb1_w": method_pb1_w,
        "pb2_w": method_pb2_w,
        "pb3_w": method_pb3_w,
        "pb4_w": method_pb4_w,
        "pb5_w": method_pb5_w,
        "pb6_w": method_pb6_w,
        "pb7_w": method_pb7_w,
        "irq_a_state": method_irq_a_state,
        "irq_b_state": method_irq_b_state,
        "pia6821_device::readpa_handler": method_pia6821_device__readpa_handler,
        "pia6821_device::readpb_handler": method_pia6821_device__readpb_handler,
        "pia6821_device::readca1_handler": method_pia6821_device__readca1_handler,
        "pia6821_device::readca2_handler": method_pia6821_device__readca2_handler,
        "pia6821_device::readcb1_handler": method_pia6821_device__readcb1_handler,
        "pia6821_device::writepa_handler": method_pia6821_device__writepa_handler,
        "pia6821_device::writepb_handler": method_pia6821_device__writepb_handler,
        "pia6821_device::tspb_handler": method_pia6821_device__tspb_handler,
        "pia6821_device::ca2_handler": method_pia6821_device__ca2_handler,
        "pia6821_device::cb2_handler": method_pia6821_device__cb2_handler,
        "pia6821_device::irqa_handler": method_pia6821_device__irqa_handler,
        "pia6821_device::irqb_handler": method_pia6821_device__irqb_handler,
        "pia6821_device::read_alt": method_pia6821_device__read_alt,
        "pia6821_device::write_alt": method_pia6821_device__write_alt,
        "pia6821_device::port_b_z_mask": method_pia6821_device__port_b_z_mask,
        "pia6821_device::set_port_a_input_overrides_output_mask": method_pia6821_device__set_port_a_input_overrides_output_mask,
        "pia6821_device::pa0_w": method_pia6821_device__pa0_w,
        "pia6821_device::pa1_w": method_pia6821_device__pa1_w,
        "pia6821_device::pa2_w": method_pia6821_device__pa2_w,
        "pia6821_device::pa3_w": method_pia6821_device__pa3_w,
        "pia6821_device::pa4_w": method_pia6821_device__pa4_w,
        "pia6821_device::pa5_w": method_pia6821_device__pa5_w,
        "pia6821_device::pa6_w": method_pia6821_device__pa6_w,
        "pia6821_device::pa7_w": method_pia6821_device__pa7_w,
        "pia6821_device::pb0_w": method_pia6821_device__pb0_w,
        "pia6821_device::pb1_w": method_pia6821_device__pb1_w,
        "pia6821_device::pb2_w": method_pia6821_device__pb2_w,
        "pia6821_device::pb3_w": method_pia6821_device__pb3_w,
        "pia6821_device::pb4_w": method_pia6821_device__pb4_w,
        "pia6821_device::pb5_w": method_pia6821_device__pb5_w,
        "pia6821_device::pb6_w": method_pia6821_device__pb6_w,
        "pia6821_device::pb7_w": method_pia6821_device__pb7_w,
        "pia6821_device::irq_a_state": method_pia6821_device__irq_a_state,
        "pia6821_device::irq_b_state": method_pia6821_device__irq_b_state
    };
    return __methodTable;
})();
definition.children[1].definition.compiledMethodLinks = ["__throw", "emu_fatalerror", "m_ca2_handler", "m_cb2_handler", "m_in_a_handler", "m_in_b_handler", "m_in_ca1_handler", "m_in_ca2_handler", "m_in_cb1_handler", "m_irqa_handler", "m_irqb_handler", "m_out_a_handler", "m_out_b_handler", "m_ts_b_handler", "machine", "machine().side_effects_disabled"];
definition.children[2].definition.compiledMethods = (() => {
    const cppMin = (a, b) => (b < a ? b : a);
    const cppMax = (a, b) => (a < b ? b : a);
    // An aggregate initializer's struct, marked as one (execute.ts's
    // isGeneratedStruct) through its prototype: like generatedStruct's
    // non-enumerable marker, field walks and spreads never see it, and a
    // literal with a prototype costs nothing next to defineProperty.
    const cppStructPrototype = { [Symbol.for('mamekit.struct')]: true };
    // CALL_METHOD through a table of method names: each entry's emitted method,
    // resolved once and again only if that entry's name changes (see the
    // CALL_METHOD emission). The last table is held, as a core keeps one until
    // its mode changes.
    const cppDispatch = new WeakMap();
    let cppLastTable, cppLastEntry;
    const cppMethodAt = (table, index) => {
        if (!Array.isArray(table))
            return undefined;
        let entry = table === cppLastTable ? cppLastEntry : undefined;
        if (!entry) {
            entry = cppDispatch.get(table);
            if (!entry)
                cppDispatch.set(table, entry = { names: new Array(table.length), methods: new Array(table.length) });
            cppLastTable = table;
            cppLastEntry = entry;
        }
        const name = table[index];
        if (entry.names[index] === name && name !== undefined)
            return entry.methods[index];
        entry.names[index] = name;
        return entry.methods[index] = typeof name === 'string' ? __methodTable[name] : undefined;
    };
    // execute.ts's clearGeneratedStruct, field names read once per struct.
    const cppUnionElements = Symbol.for('mamekit.unionElements');
    // A union field's pointer carries its lane on its path (execute.ts
    // UNION_LANE): the TMS34010's `int32_t *rd = &AREG(n)`, once an instruction.
    const cppUnionLane = Symbol.for('mamekit.unionLane');
    const cppBigEndianWords = Symbol.for('mamekit.bigEndianWords');
    const cppStructKeys = new WeakMap();
    const cppClearStruct = (target, value) => {
        let keys = cppStructKeys.get(target);
        if (!keys)
            cppStructKeys.set(target, keys = Object.keys(target));
        for (let index = 0; index < keys.length; index++) {
            const key = keys[index];
            const field = target[key];
            if (ArrayBuffer.isView(field) || Array.isArray(field))
                field.fill(value);
            else if (field && typeof field === 'object')
                cppClearStruct(field, value);
            else
                target[key] = value;
        }
    };
    // memset: typed memory fills in place; a plain array of numbers is set
    // element by element (as the interpreter's fillGeneratedMemory writes it,
    // count elements from 0); an array holding structs, or a pointer into a
    // plain array, goes to the interpreter's rule, which clears each struct.
    const cppMemset = (runtime, target, value, count) => {
        const bytes = Number(count);
        if (Array.isArray(target)) {
            for (let index = 0; index < bytes; index++) {
                const element = target[index];
                if (element !== null && typeof element === 'object') {
                    // A struct element is cleared field by field (cppClearStruct);
                    // anything else array-like takes the interpreter's rule.
                    if (ArrayBuffer.isView(element) || Array.isArray(element) || element[cppUnionElements] === true) {
                        return runtime.macro("memset", target, value, bytes);
                    }
                    cppClearStruct(element, value);
                    continue;
                }
                target[index] = value;
            }
            return target;
        }
        if (Array.isArray(target?.source))
            return runtime.macro("memset", target, value, bytes);
        if (target?.generatedPointer) {
            const width = target.source.BYTES_PER_ELEMENT ?? 1;
            target.source.fill(value, target.offset, target.offset + Math.ceil(bytes / width));
            return target;
        }
        target.fill(value, 0, bytes);
        return target;
    };
    // A 64-bit local held as two unsigned 32-bit halves (splitWideLocals):
    // the halves of any value, and unsigned 64-bit shifts of a pair, exactly as
    // execute.ts's wide operators answer them (a shift of 64 or more is 0).
    const cppLo64 = (v) => typeof v === 'bigint' ? Number(BigInt.asUintN(32, v)) : (Number(v) >>> 0);
    const cppHi64 = (v) => typeof v === 'bigint' ? Number(BigInt.asUintN(32, v >> 32n)) : (Math.floor(Number(v) / 4294967296) >>> 0);
    const cppShl64Lo = (lo, hi, s) => s < 0 ? cppShr64Lo(lo, hi, -s) : s === 0 ? lo : s < 32 ? (lo << s) >>> 0 : 0;
    const cppShl64Hi = (lo, hi, s) => s < 0 ? cppShr64Hi(lo, hi, -s) : s === 0 ? hi : s < 32 ? ((hi << s) | (lo >>> (32 - s))) >>> 0 : s < 64 ? (lo << (s - 32)) >>> 0 : 0;
    const cppShr64Lo = (lo, hi, s) => s < 0 ? cppShl64Lo(lo, hi, -s) : s === 0 ? lo : s < 32 ? ((lo >>> s) | (hi << (32 - s))) >>> 0 : s < 64 ? hi >>> (s - 32) : 0;
    const cppShr64Hi = (lo, hi, s) => s < 0 ? cppShl64Hi(lo, hi, -s) : s === 0 ? hi : s < 32 ? hi >>> s : 0;
    const cppStringText = (value) => typeof value === 'string' ? value
        : typeof value === 'number' || typeof value === 'boolean' ? String(Number(value))
            : value === undefined || value === null ? '' : String(value);
    function method_read(runtime, offset) {
        const members = runtime.members;
        let __t0;
        const h_m_counter = members.m_counter ?? 0;
        offset = ((offset) & (3));
        0;
        if ((((offset) === (3)) ? 1 : 0)) {
            return ((0) & 0xff);
        }
        else {
            return (((__t0 = __deref_read(runtime, h_m_counter[offset]), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container(h_m_counter[offset], "read"))) & 0xff);
        }
    }
    function __deref_read(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_readback_command(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_write(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_counter = members.m_counter ?? 0;
        offset = ((offset) & (3));
        0;
        if ((((offset) === (3)) ? 1 : 0)) {
            let timer = ((((((data) >>> (6))) & (3))) | 0);
            if ((((timer) === (3)) ? 1 : 0)) {
                method_readback_command(runtime, data);
            }
            else {
                (__deref_write(runtime, h_m_counter[timer]).control_w?.(data) ?? 0);
            }
        }
        else {
            (__deref_write(runtime, h_m_counter[offset]).count_w?.(data) ?? 0);
        }
    }
    function __deref_write(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_write_gate0(runtime, state) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        (__deref_write_gate0(runtime, h_m_counter[0]).gate_w?.(state) ?? 0);
    }
    function __deref_write_gate0(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_write_gate1(runtime, state) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        (__deref_write_gate1(runtime, h_m_counter[1]).gate_w?.(state) ?? 0);
    }
    function __deref_write_gate1(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_write_gate2(runtime, state) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        (__deref_write_gate2(runtime, h_m_counter[2]).gate_w?.(state) ?? 0);
    }
    function __deref_write_gate2(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_write_clk0(runtime, state) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        (__deref_write_clk0(runtime, h_m_counter[0]).set_clock_signal?.(state) ?? 0);
    }
    function __deref_write_clk0(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_write_clk1(runtime, state) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        (__deref_write_clk1(runtime, h_m_counter[1]).set_clock_signal?.(state) ?? 0);
    }
    function __deref_write_clk1(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_write_clk2(runtime, state) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        (__deref_write_clk2(runtime, h_m_counter[2]).set_clock_signal?.(state) ?? 0);
    }
    function __deref_write_clk2(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pit8253_device__write_gate0(runtime, state) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        (__deref_pit8253_device__write_gate0(runtime, h_m_counter[0]).gate_w?.(state) ?? 0);
    }
    function __deref_pit8253_device__write_gate0(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pit8253_device__write_gate1(runtime, state) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        (__deref_pit8253_device__write_gate1(runtime, h_m_counter[1]).gate_w?.(state) ?? 0);
    }
    function __deref_pit8253_device__write_gate1(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pit8253_device__write_gate2(runtime, state) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        (__deref_pit8253_device__write_gate2(runtime, h_m_counter[2]).gate_w?.(state) ?? 0);
    }
    function __deref_pit8253_device__write_gate2(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pit8253_device__write_clk0(runtime, state) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        (__deref_pit8253_device__write_clk0(runtime, h_m_counter[0]).set_clock_signal?.(state) ?? 0);
    }
    function __deref_pit8253_device__write_clk0(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pit8253_device__write_clk1(runtime, state) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        (__deref_pit8253_device__write_clk1(runtime, h_m_counter[1]).set_clock_signal?.(state) ?? 0);
    }
    function __deref_pit8253_device__write_clk1(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_pit8253_device__write_clk2(runtime, state) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        (__deref_pit8253_device__write_clk2(runtime, h_m_counter[2]).set_clock_signal?.(state) ?? 0);
    }
    function __deref_pit8253_device__write_clk2(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read": method_read,
        "readback_command": method_readback_command,
        "write": method_write,
        "write_gate0": method_write_gate0,
        "write_gate1": method_write_gate1,
        "write_gate2": method_write_gate2,
        "write_clk0": method_write_clk0,
        "write_clk1": method_write_clk1,
        "write_clk2": method_write_clk2,
        "pit8253_device::write_gate0": method_pit8253_device__write_gate0,
        "pit8253_device::write_gate1": method_pit8253_device__write_gate1,
        "pit8253_device::write_gate2": method_pit8253_device__write_gate2,
        "pit8253_device::write_clk0": method_pit8253_device__write_clk0,
        "pit8253_device::write_clk1": method_pit8253_device__write_clk1,
        "pit8253_device::write_clk2": method_pit8253_device__write_clk2
    };
    return __methodTable;
})();
definition.children[2].definition.children[0].definition.compiledMethods = (() => {
    const cppMin = (a, b) => (b < a ? b : a);
    const cppMax = (a, b) => (a < b ? b : a);
    // An aggregate initializer's struct, marked as one (execute.ts's
    // isGeneratedStruct) through its prototype: like generatedStruct's
    // non-enumerable marker, field walks and spreads never see it, and a
    // literal with a prototype costs nothing next to defineProperty.
    const cppStructPrototype = { [Symbol.for('mamekit.struct')]: true };
    // CALL_METHOD through a table of method names: each entry's emitted method,
    // resolved once and again only if that entry's name changes (see the
    // CALL_METHOD emission). The last table is held, as a core keeps one until
    // its mode changes.
    const cppDispatch = new WeakMap();
    let cppLastTable, cppLastEntry;
    const cppMethodAt = (table, index) => {
        if (!Array.isArray(table))
            return undefined;
        let entry = table === cppLastTable ? cppLastEntry : undefined;
        if (!entry) {
            entry = cppDispatch.get(table);
            if (!entry)
                cppDispatch.set(table, entry = { names: new Array(table.length), methods: new Array(table.length) });
            cppLastTable = table;
            cppLastEntry = entry;
        }
        const name = table[index];
        if (entry.names[index] === name && name !== undefined)
            return entry.methods[index];
        entry.names[index] = name;
        return entry.methods[index] = typeof name === 'string' ? __methodTable[name] : undefined;
    };
    // execute.ts's clearGeneratedStruct, field names read once per struct.
    const cppUnionElements = Symbol.for('mamekit.unionElements');
    // A union field's pointer carries its lane on its path (execute.ts
    // UNION_LANE): the TMS34010's `int32_t *rd = &AREG(n)`, once an instruction.
    const cppUnionLane = Symbol.for('mamekit.unionLane');
    const cppBigEndianWords = Symbol.for('mamekit.bigEndianWords');
    const cppStructKeys = new WeakMap();
    const cppClearStruct = (target, value) => {
        let keys = cppStructKeys.get(target);
        if (!keys)
            cppStructKeys.set(target, keys = Object.keys(target));
        for (let index = 0; index < keys.length; index++) {
            const key = keys[index];
            const field = target[key];
            if (ArrayBuffer.isView(field) || Array.isArray(field))
                field.fill(value);
            else if (field && typeof field === 'object')
                cppClearStruct(field, value);
            else
                target[key] = value;
        }
    };
    // memset: typed memory fills in place; a plain array of numbers is set
    // element by element (as the interpreter's fillGeneratedMemory writes it,
    // count elements from 0); an array holding structs, or a pointer into a
    // plain array, goes to the interpreter's rule, which clears each struct.
    const cppMemset = (runtime, target, value, count) => {
        const bytes = Number(count);
        if (Array.isArray(target)) {
            for (let index = 0; index < bytes; index++) {
                const element = target[index];
                if (element !== null && typeof element === 'object') {
                    // A struct element is cleared field by field (cppClearStruct);
                    // anything else array-like takes the interpreter's rule.
                    if (ArrayBuffer.isView(element) || Array.isArray(element) || element[cppUnionElements] === true) {
                        return runtime.macro("memset", target, value, bytes);
                    }
                    cppClearStruct(element, value);
                    continue;
                }
                target[index] = value;
            }
            return target;
        }
        if (Array.isArray(target?.source))
            return runtime.macro("memset", target, value, bytes);
        if (target?.generatedPointer) {
            const width = target.source.BYTES_PER_ELEMENT ?? 1;
            target.source.fill(value, target.offset, target.offset + Math.ceil(bytes / width));
            return target;
        }
        target.fill(value, 0, bytes);
        return target;
    };
    // A 64-bit local held as two unsigned 32-bit halves (splitWideLocals):
    // the halves of any value, and unsigned 64-bit shifts of a pair, exactly as
    // execute.ts's wide operators answer them (a shift of 64 or more is 0).
    const cppLo64 = (v) => typeof v === 'bigint' ? Number(BigInt.asUintN(32, v)) : (Number(v) >>> 0);
    const cppHi64 = (v) => typeof v === 'bigint' ? Number(BigInt.asUintN(32, v >> 32n)) : (Math.floor(Number(v) / 4294967296) >>> 0);
    const cppShl64Lo = (lo, hi, s) => s < 0 ? cppShr64Lo(lo, hi, -s) : s === 0 ? lo : s < 32 ? (lo << s) >>> 0 : 0;
    const cppShl64Hi = (lo, hi, s) => s < 0 ? cppShr64Hi(lo, hi, -s) : s === 0 ? hi : s < 32 ? ((hi << s) | (lo >>> (32 - s))) >>> 0 : s < 64 ? (lo << (s - 32)) >>> 0 : 0;
    const cppShr64Lo = (lo, hi, s) => s < 0 ? cppShl64Lo(lo, hi, -s) : s === 0 ? lo : s < 32 ? ((lo >>> s) | (hi << (32 - s))) >>> 0 : s < 64 ? hi >>> (s - 32) : 0;
    const cppShr64Hi = (lo, hi, s) => s < 0 ? cppShl64Hi(lo, hi, -s) : s === 0 ? hi : s < 32 ? hi >>> s : 0;
    const cppStringText = (value) => typeof value === 'string' ? value
        : typeof value === 'number' || typeof value === 'boolean' ? String(Number(value))
            : value === undefined || value === null ? '' : String(value);
    function method_simulate(runtime, elapsed_cycles) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["owner"], __L1 = __l["downcast"];
        let adjusted_value = ((0) >>> 0);
        let bcd = (((((((members.m_control ?? 0)) >>> (0))) & (1))) | 0);
        let mode = (((((((members.m_control ?? 0)) >>> (1))) & ((((((members.m_control ?? 0)) & (4))) ? (3) : (7))))) | 0);
        if ((((members.__static_simulate_CYCLES_NEVER__initialised ?? 0)) ? 0 : 1)) {
            members.__static_simulate_CYCLES_NEVER = 4294967295;
            members.__static_simulate_CYCLES_NEVER__initialised = 1;
        }
        let cycles_to_output = ((0) >>> 0);
        0;
        switch (mode) {
            case 0:
                {
                    if (((((members.m_phase ?? 0)) === (0)) ? 1 : 0)) {
                        cycles_to_output = (((members.__static_simulate_CYCLES_NEVER ?? 0)) >>> 0);
                    }
                    else {
                        if ((((runtime.wide(">=", elapsed_cycles, 0, true)) && (((((members.m_phase ?? 0)) === (1)) ? 1 : 0))) ? 1 : 0)) {
                            if (runtime.wide(">", elapsed_cycles, 0, true)) {
                                elapsed_cycles = runtime.wide("-", elapsed_cycles, 1);
                                members.m_phase = ((2) | 0);
                            }
                            method_load_counter_value(runtime);
                        }
                        if (((((members.m_gate ?? 0)) === (0)) ? 1 : 0)) {
                            cycles_to_output = (((members.__static_simulate_CYCLES_NEVER ?? 0)) >>> 0);
                        }
                        else {
                            if (((((members.m_phase ?? 0)) === (2)) ? 1 : 0)) {
                                adjusted_value = ((method_adjusted_count(runtime)) >>> 0);
                                if (runtime.wide(">=", elapsed_cycles, ((adjusted_value) >>> 0), true)) {
                                    elapsed_cycles = runtime.wide("-", elapsed_cycles, adjusted_value);
                                    members.m_phase = ((3) | 0);
                                    members.m_value = ((0) & 0xffff);
                                    method_set_output(runtime, 1);
                                }
                            }
                            method_decrease_counter_value(runtime, elapsed_cycles);
                            switch ((members.m_phase ?? 0)) {
                                case 1:
                                    {
                                        cycles_to_output = ((1) >>> 0);
                                        break;
                                    }
                                case 2:
                                    {
                                        cycles_to_output = ((method_adjusted_count(runtime)) >>> 0);
                                        break;
                                    }
                                case 3:
                                    {
                                        cycles_to_output = ((method_adjusted_count(runtime)) >>> 0);
                                        break;
                                    }
                            }
                        }
                    }
                    break;
                }
            case 1:
                {
                    if ((((runtime.wide(">=", elapsed_cycles, 0, true)) && (((((members.m_phase ?? 0)) === (1)) ? 1 : 0))) ? 1 : 0)) {
                        if (runtime.wide(">", elapsed_cycles, 0, true)) {
                            elapsed_cycles = runtime.wide("-", elapsed_cycles, 1);
                            members.m_phase = ((2) | 0);
                        }
                        method_load_counter_value(runtime);
                        method_set_output(runtime, 0);
                    }
                    if (((((members.m_phase ?? 0)) === (2)) ? 1 : 0)) {
                        adjusted_value = ((method_adjusted_count(runtime)) >>> 0);
                        if (runtime.wide(">=", elapsed_cycles, ((adjusted_value) >>> 0), true)) {
                            members.m_phase = ((3) | 0);
                            method_set_output(runtime, 1);
                        }
                    }
                    method_decrease_counter_value(runtime, elapsed_cycles);
                    switch ((members.m_phase ?? 0)) {
                        case 1:
                            {
                                cycles_to_output = ((1) >>> 0);
                                break;
                            }
                        case 2:
                            {
                                cycles_to_output = ((method_adjusted_count(runtime)) >>> 0);
                                break;
                            }
                        default:
                            {
                                cycles_to_output = (((members.__static_simulate_CYCLES_NEVER ?? 0)) >>> 0);
                                break;
                            }
                    }
                    break;
                }
            case 2:
                {
                    if ((((((((members.m_gate ?? 0)) === (0)) ? 1 : 0)) || (((((members.m_phase ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) {
                        method_set_output(runtime, 1);
                        cycles_to_output = (((members.__static_simulate_CYCLES_NEVER ?? 0)) >>> 0);
                    }
                    else {
                        if ((((runtime.wide(">=", elapsed_cycles, 0, true)) && (((((members.m_phase ?? 0)) === (1)) ? 1 : 0))) ? 1 : 0)) {
                            if (runtime.wide(">", elapsed_cycles, 0, true)) {
                                elapsed_cycles = runtime.wide("-", elapsed_cycles, 1);
                                members.m_phase = ((2) | 0);
                            }
                            method_load_counter_value(runtime);
                        }
                        adjusted_value = ((method_adjusted_count(runtime)) >>> 0);
                        do {
                            if (((((members.m_phase ?? 0)) === (2)) ? 1 : 0)) {
                                if (runtime.wide(">=", runtime.wide("+", elapsed_cycles, 1, true), ((adjusted_value) >>> 0), true)) {
                                    members.m_phase = ((3) | 0);
                                    method_set_output(runtime, 0);
                                }
                            }
                            if ((((runtime.wide(">=", elapsed_cycles, ((adjusted_value) >>> 0), true)) && (((((members.m_phase ?? 0)) === (3)) ? 1 : 0))) ? 1 : 0)) {
                                elapsed_cycles = runtime.wide("-", elapsed_cycles, adjusted_value);
                                members.m_phase = ((2) | 0);
                                method_load_counter_value(runtime);
                                adjusted_value = ((method_adjusted_count(runtime)) >>> 0);
                                method_set_output(runtime, 1);
                            }
                        } while (runtime.wide(">=", elapsed_cycles, ((adjusted_value) >>> 0), true));
                        method_decrease_counter_value(runtime, elapsed_cycles);
                        switch ((members.m_phase ?? 0)) {
                            case 1:
                                {
                                    cycles_to_output = ((1) >>> 0);
                                    break;
                                }
                            default:
                                {
                                    cycles_to_output = ((((((((members.m_value ?? 0)) === (1)) ? 1 : 0)) ? (1) : (((method_adjusted_count(runtime)) - (1))))) >>> 0);
                                    break;
                                }
                        }
                    }
                    break;
                }
            case 3:
                {
                    if ((((((((members.m_gate ?? 0)) === (0)) ? 1 : 0)) || (((((members.m_phase ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) {
                        method_set_output(runtime, 1);
                        cycles_to_output = (((members.__static_simulate_CYCLES_NEVER ?? 0)) >>> 0);
                        if (((Number((__L1 ? __L1((__L0 ? __L0() : runtime.macro("owner"))) : runtime.macro("downcast", (__L0 ? __L0() : runtime.macro("owner")))).m_type) === Number(2)) ? 1 : 0)) {
                            method_load_counter_value(runtime);
                        }
                    }
                    else {
                        if ((((runtime.wide(">=", elapsed_cycles, 0, true)) && (((((members.m_phase ?? 0)) === (1)) ? 1 : 0))) ? 1 : 0)) {
                            if (runtime.wide(">", elapsed_cycles, 0, true)) {
                                elapsed_cycles = runtime.wide("-", elapsed_cycles, 1);
                                members.m_phase = ((2) | 0);
                            }
                            method_load_counter_value(runtime);
                        }
                        if (runtime.wide(">", elapsed_cycles, 0, true)) {
                            adjusted_value = ((method_adjusted_count(runtime)) >>> 0);
                            do {
                                if ((((((((members.m_phase ?? 0)) === (2)) ? 1 : 0)) && (runtime.wide(">=", elapsed_cycles, __shr_simulate(runtime, ((adjusted_value) + (1)), 1), true))) ? 1 : 0)) {
                                    elapsed_cycles = runtime.wide("-", elapsed_cycles, __shr_simulate(runtime, ((adjusted_value) + (1)), 1));
                                    members.m_phase = ((3) | 0);
                                    method_load_counter_value(runtime);
                                    adjusted_value = ((method_adjusted_count(runtime)) >>> 0);
                                    method_set_output(runtime, 0);
                                }
                                if ((((((((members.m_phase ?? 0)) === (3)) ? 1 : 0)) && (runtime.wide(">=", elapsed_cycles, ((adjusted_value) >>> (1)), true))) ? 1 : 0)) {
                                    elapsed_cycles = runtime.wide("-", elapsed_cycles, ((adjusted_value) >>> (1)));
                                    members.m_phase = ((2) | 0);
                                    method_load_counter_value(runtime);
                                    adjusted_value = ((method_adjusted_count(runtime)) >>> 0);
                                    method_set_output(runtime, 1);
                                }
                            } while (((((((((((members.m_phase ?? 0)) === (2)) ? 1 : 0)) && (runtime.wide(">=", elapsed_cycles, __shr_simulate(runtime, ((adjusted_value) + (1)), 1), true))) ? 1 : 0)) || ((((((((members.m_phase ?? 0)) === (3)) ? 1 : 0)) && (runtime.wide(">=", elapsed_cycles, ((adjusted_value) >>> (1)), true))) ? 1 : 0))) ? 1 : 0));
                            method_decrease_counter_value(runtime, runtime.wide("*", elapsed_cycles, 2, true));
                            switch ((members.m_phase ?? 0)) {
                                case 1:
                                    {
                                        cycles_to_output = ((1) >>> 0);
                                        break;
                                    }
                                case 2:
                                    {
                                        cycles_to_output = ((__shr_simulate(runtime, ((method_adjusted_count(runtime)) + (1)), 1)) >>> 0);
                                        break;
                                    }
                                case 3:
                                    {
                                        cycles_to_output = ((((method_adjusted_count(runtime)) >>> (1))) >>> 0);
                                        break;
                                    }
                            }
                        }
                    }
                    break;
                }
            case 4:
            case 5:
                {
                    if ((((((((members.m_gate ?? 0)) === (0)) ? 1 : 0)) && ((((mode) === (4)) ? 1 : 0))) ? 1 : 0)) {
                        cycles_to_output = (((members.__static_simulate_CYCLES_NEVER ?? 0)) >>> 0);
                    }
                    else {
                        if ((((runtime.wide(">=", elapsed_cycles, 0, true)) && (((((members.m_phase ?? 0)) === (1)) ? 1 : 0))) ? 1 : 0)) {
                            if (runtime.wide(">", elapsed_cycles, 0, true)) {
                                elapsed_cycles = runtime.wide("-", elapsed_cycles, 1);
                                members.m_phase = ((2) | 0);
                            }
                            method_load_counter_value(runtime);
                        }
                        if ((((((((members.m_value ?? 0)) === (0)) ? 1 : 0)) && (((((members.m_phase ?? 0)) === (2)) ? 1 : 0))) ? 1 : 0)) {
                            adjusted_value = ((0) >>> 0);
                        }
                        else {
                            adjusted_value = ((method_adjusted_count(runtime)) >>> 0);
                        }
                        if ((((((((members.m_phase ?? 0)) === (2)) ? 1 : 0)) && (runtime.wide(">=", elapsed_cycles, ((adjusted_value) >>> 0), true))) ? 1 : 0)) {
                            elapsed_cycles = runtime.wide("-", elapsed_cycles, adjusted_value);
                            members.m_phase = ((3) | 0);
                            members.m_value = ((0) & 0xffff);
                            method_set_output(runtime, 0);
                        }
                        if ((((runtime.wide(">", elapsed_cycles, 0, true)) && (((((members.m_phase ?? 0)) === (3)) ? 1 : 0))) ? 1 : 0)) {
                            elapsed_cycles = runtime.wide("-", elapsed_cycles, 1);
                            members.m_phase = ((0) | 0);
                            method_decrease_counter_value(runtime, 1);
                            method_set_output(runtime, 1);
                        }
                        method_decrease_counter_value(runtime, elapsed_cycles);
                        switch ((members.m_phase ?? 0)) {
                            case 1:
                                {
                                    cycles_to_output = ((1) >>> 0);
                                    break;
                                }
                            case 2:
                                {
                                    cycles_to_output = ((method_adjusted_count(runtime)) >>> 0);
                                    break;
                                }
                            case 3:
                                {
                                    cycles_to_output = ((1) >>> 0);
                                    break;
                                }
                        }
                    }
                    break;
                }
        }
        if (((((((cycles_to_output) === ((members.__static_simulate_CYCLES_NEVER ?? 0))) ? 1 : 0)) || (((((members.m_clockin ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) {
            method_adjust_timer(runtime, Infinity);
        }
        else {
            method_adjust_timer(runtime, runtime.attotimeBinary("+", (members.m_last_updated ?? 0), runtime.attotimeBinary("*", cycles_to_output, (members.m_clock_period ?? 0))));
        }
        0;
    }
    function __shr_simulate(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number') {
            if (a < 0)
                return a >> b;
            if (a <= 0xffffffff)
                return a >>> b;
            return Math.floor(a / 2 ** b);
        }
        return runtime.shiftRight(a, b);
    }
    function method_load_counter_value(runtime) {
        const members = runtime.members;
        members.m_value = (((members.m_count ?? 0)) & 0xffff);
        members.m_null_count = ((0) | 0);
    }
    function method_adjusted_count(runtime) {
        const members = runtime.members;
        let val = (((members.m_value ?? 0)) & 0xffff);
        if ((((((((members.m_control ?? 0)) >>> (0))) & (1))) ? 0 : 1)) {
            return (((((((val) === (0)) ? 1 : 0)) ? (65536) : (val))) >>> 0);
        }
        else {
            if ((((val) === (0)) ? 1 : 0)) {
                return ((10000) >>> 0);
            }
        }
        return ((((((((((((((val) >>> (12))) & (15))) * (1000))) + (((((((val) >>> (8))) & (15))) * (100))))) + (((((((val) >>> (4))) & (15))) * (10))))) + (((val) & (15))))) >>> 0);
    }
    function method_set_output(runtime, output) {
        const members = runtime.members;
        if ((((output) !== ((members.m_output ?? 0))) ? 1 : 0)) {
            members.m_output = ((output) | 0);
            method_flush_output(runtime);
        }
    }
    function method_flush_output(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["owner"], __L1 = __l["downcast"];
        let __t0;
        const h_m_index = members.m_index ?? 0;
        let new_output = (((members.m_output ?? 0)) | 0);
        if (((((members.m_clockin ?? 0)) === (0)) ? 1 : 0)) {
            let mode = (((((((members.m_control ?? 0)) >>> (1))) & ((((((members.m_control ?? 0)) & (4))) ? (3) : (7))))) | 0);
            if ((((((((((mode) === (2)) ? 1 : 0)) || ((((mode) === (3)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_gate_input ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) {
                new_output = ((1) | 0);
            }
        }
        if ((((new_output) !== ((members.m_output_pin ?? 0))) ? 1 : 0)) {
            0;
            members.m_output_pin = ((new_output) | 0);
            (__t0 = (__L1 ? __L1((__L0 ? __L0() : runtime.macro("owner"))) : runtime.macro("downcast", (__L0 ? __L0() : runtime.macro("owner")))).m_out_handler, __t0 !== null && typeof __t0 === 'object' && __t0.generatedPointer === true && __t0.path === undefined && __t0.target === undefined && (ArrayBuffer.isView(__t0.source) || Array.isArray(__t0.source)) ? (__t0.source[__t0.offset + (h_m_index)] ?? 0) : ArrayBuffer.isView(__t0) ? (__t0[h_m_index] ?? 0) : runtime.readIndex(__t0, h_m_index))(new_output);
        }
    }
    function method_decrease_counter_value(runtime, cycles) {
        const members = runtime.members;
        if (((((((((members.m_control ?? 0)) >>> (0))) & (1))) === (0)) ? 1 : 0)) {
            members.m_value = ((((members.m_value) - (runtime.wide("&", cycles, 65535, true)))) & 0xffff);
            return;
        }
        let units = (((((members.m_value ?? 0)) & (15))) & 0xff);
        let tens = (((((((members.m_value ?? 0)) >>> (4))) & (15))) & 0xff);
        let hundreds = (((((((members.m_value ?? 0)) >>> (8))) & (15))) & 0xff);
        let thousands = (((((((members.m_value ?? 0)) >>> (12))) & (15))) & 0xff);
        if (runtime.wide("<=", cycles, ((units) & 0xff), true)) {
            units = ((((units) - (cycles))) & 0xff);
        }
        else {
            cycles = runtime.wide("-", cycles, units);
            units = ((runtime.low32(runtime.wide("%", runtime.wide("-", 10, runtime.wide("%", cycles, 10, true), true), 10, true))) & 0xff);
            cycles = runtime.wide("/", runtime.wide("+", cycles, 9, true), 10, true);
            if (runtime.wide("<=", cycles, ((tens) & 0xff), true)) {
                tens = ((((tens) - (cycles))) & 0xff);
            }
            else {
                cycles = runtime.wide("-", cycles, tens);
                tens = ((runtime.low32(runtime.wide("%", runtime.wide("-", 10, runtime.wide("%", cycles, 10, true), true), 10, true))) & 0xff);
                cycles = runtime.wide("/", runtime.wide("+", cycles, 9, true), 10, true);
                if (runtime.wide("<=", cycles, ((hundreds) & 0xff), true)) {
                    hundreds = ((((hundreds) - (cycles))) & 0xff);
                }
                else {
                    cycles = runtime.wide("-", cycles, hundreds);
                    hundreds = ((runtime.low32(runtime.wide("%", runtime.wide("-", 10, runtime.wide("%", cycles, 10, true), true), 10, true))) & 0xff);
                    cycles = runtime.wide("/", runtime.wide("+", cycles, 9, true), 10, true);
                    thousands = ((runtime.low32(runtime.wide("%", runtime.wide("-", ((10) + (thousands)), runtime.wide("%", cycles, 10, true), true), 10, true))) & 0xff);
                }
            }
        }
        members.m_value = ((((((((((thousands) << (12))) | (((hundreds) << (8))))) | (((tens) << (4))))) | (units))) & 0xffff);
    }
    function method_adjust_timer(runtime, target) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().time"];
        const h_m_update_timer = members.m_update_timer ?? 0;
        members.m_next_update = target;
        (__deref_adjust_timer(runtime, h_m_update_timer).adjust?.(runtime.attotimeBinary("-", target, ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0))) ?? 0);
    }
    function __deref_adjust_timer(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
                    // A union field's: its lane, as dereferenceGeneratedFast reads it.
                    const lane = p.path === undefined ? undefined : p.path[cppUnionLane];
                    if (lane && p.offset === 0)
                        return lane.lane[lane.index];
                }
            }
            else if (ArrayBuffer.isView(p)) {
                // A share finder is its memory, and dereferenced is its first element.
                return p[0] ?? 0;
            }
            else if (!Array.isArray(p)) {
                return p;
            }
        }
        return runtime.dereference(p);
    }
    function method_update(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().time"];
        let __t0, __t1;
        let now = ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0);
        let elapsed_cycles = 0;
        if (((((members.m_clockin ?? 0)) !== (0)) ? 1 : 0)) {
            if (runtime.attotimeBinary(">", now, (members.m_last_updated ?? 0))) {
                let elapsed_time = runtime.attotimeBinary("-", now, (members.m_last_updated ?? 0));
                if (((((__t0 = runtime.attotimeField((members.m_clock_period ?? 0), "m_seconds")) == null ? 0 : Number(__t0)) !== 0) ? 1 : 0)) {
                    while (runtime.attotimeBinary(">=", elapsed_time, (members.m_clock_period ?? 0))) {
                        elapsed_cycles = runtime.wide("+", elapsed_cycles, 1);
                        elapsed_time = runtime.attotimeBinary("-", elapsed_time, (members.m_clock_period ?? 0));
                    }
                }
                else {
                    elapsed_cycles = runtime.wide("/", runtime.attotimeField(elapsed_time, "m_attoseconds"), runtime.attotimeField((members.m_clock_period ?? 0), "m_attoseconds"), true);
                    if (((((__t1 = runtime.attotimeField(elapsed_time, "m_seconds")) == null ? 0 : Number(__t1)) !== 0) ? 1 : 0)) {
                        elapsed_time = runtime.withAttotimeField(elapsed_time, "m_attoseconds", runtime.wide("-", runtime.attotimeField(elapsed_time, "m_attoseconds"), runtime.wide("*", elapsed_cycles, runtime.attotimeField((members.m_clock_period ?? 0), "m_attoseconds"), true)));
                        let cycles_per_second = runtime.wide("/", 1000000000000000000, runtime.attotimeField((members.m_clock_period ?? 0), "m_attoseconds"), true);
                        elapsed_cycles = runtime.wide("+", elapsed_cycles, runtime.wide("*", cycles_per_second, runtime.attotimeField(elapsed_time, "m_seconds"), true));
                        let remainder_per_second = runtime.wide("-", 1000000000000000000, runtime.wide("*", cycles_per_second, runtime.attotimeField((members.m_clock_period ?? 0), "m_attoseconds"), true), true);
                        elapsed_time = runtime.withAttotimeField(elapsed_time, "m_attoseconds", runtime.wide("+", runtime.attotimeField(elapsed_time, "m_attoseconds"), runtime.wide("*", runtime.attotimeField(elapsed_time, "m_seconds"), remainder_per_second, true)));
                        elapsed_cycles = runtime.wide("+", elapsed_cycles, runtime.wide("/", runtime.attotimeField(elapsed_time, "m_attoseconds"), runtime.attotimeField((members.m_clock_period ?? 0), "m_attoseconds"), true));
                    }
                }
                0;
                members.m_last_updated = runtime.attotimeBinary("+", (members.m_last_updated ?? 0), runtime.attotimeBinary("*", elapsed_cycles, (members.m_clock_period ?? 0)));
            }
        }
        else {
            members.m_last_updated = now;
        }
        if (runtime.wide(">", elapsed_cycles, 0, true)) {
            method_simulate(runtime, elapsed_cycles);
        }
        else {
            if (((((members.m_clockin ?? 0)) !== (0)) ? 1 : 0)) {
                method_adjust_timer(runtime, runtime.attotimeBinary("+", (members.m_last_updated ?? 0), (members.m_clock_period ?? 0)));
            }
        }
    }
    function method_read(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        let data = ((0) & 0xff);
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            method_update(runtime);
        }
        if ((members.m_latched_status ?? 0)) {
            data = (((members.m_status ?? 0)) & 0xff);
            if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                members.m_latched_status = ((0) | 0);
            }
        }
        else {
            if (((((members.m_latched_count ?? 0)) !== (0)) ? 1 : 0)) {
                data = (((((((members.m_latch ?? 0)) >>> ((((members.m_rmsb ?? 0)) ? (8) : (0))))) & (255))) & 0xff);
                if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                    members.m_rmsb = (((((members.m_rmsb ?? 0)) ? 0 : 1)) ? 1 : 0);
                    members.m_latched_count = ((((members.m_latched_count) - (1))) | 0);
                }
            }
            else {
                let value = ((method_masked_value(runtime)) & 0xffff);
                switch ((((((members.m_control ?? 0)) >>> (4))) & (3))) {
                    default:
                        {
                            data = ((0) & 0xff);
                            break;
                        }
                    case 1:
                        {
                            data = ((((((value) >>> (0))) & (255))) & 0xff);
                            break;
                        }
                    case 2:
                        {
                            data = ((((((value) >>> (8))) & (255))) & 0xff);
                            break;
                        }
                    case 3:
                        {
                            if ((members.m_wmsb ?? 0)) {
                                data = (((~(members.m_lowcount ?? 0))) & 0xff);
                            }
                            else {
                                data = ((((value) >>> ((((members.m_rmsb ?? 0)) ? (8) : (0))))) & 0xff);
                            }
                            if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                                members.m_rmsb = (((((members.m_rmsb ?? 0)) ? 0 : 1)) ? 1 : 0);
                            }
                            break;
                        }
                }
            }
        }
        0;
        return ((data) & 0xff);
    }
    function method_masked_value(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["owner"], __L1 = __l["downcast"];
        if ((((((Number((((((members.m_control ?? 0)) >>> (1))) & ((((((members.m_control ?? 0)) & (4))) ? (3) : (7))))) === Number(3)) ? 1 : 0)) && (((Number((__L1 ? __L1((__L0 ? __L0() : runtime.macro("owner"))) : runtime.macro("downcast", (__L0 ? __L0() : runtime.macro("owner")))).m_type) !== Number(2)) ? 1 : 0))) ? 1 : 0)) {
            return (((((members.m_value ?? 0)) & (65534))) & 0xffff);
        }
        return (((members.m_value ?? 0)) & 0xffff);
    }
    function method_update_tick(runtime, param) {
        const members = runtime.members;
        method_update(runtime);
    }
    function method_control_w_deferred(runtime, param) {
        const members = runtime.members;
        method_update(runtime);
        let data = ((((param) & 0xff)) & 0xff);
        if ((((((((data) >>> (4))) & (3))) === (0)) ? 1 : 0)) {
            0;
            method_readback(runtime, 1);
        }
        else {
            0;
            members.m_control = ((((data) & (63))) & 0xff);
            members.m_null_count = ((1) | 0);
            members.m_wmsb = (((members.m_rmsb = ((0) ? 1 : 0))) ? 1 : 0);
            members.m_phase = ((0) | 0);
            method_set_output(runtime, (((((((members.m_control ?? 0)) >>> (1))) & ((((((members.m_control ?? 0)) & (4))) ? (3) : (7))))) ? (1) : (0)));
        }
    }
    function method_readback(runtime, command) {
        const members = runtime.members;
        method_update(runtime);
        if ((((((command) & (1))) === (0)) ? 1 : 0)) {
            if ((((members.m_latched_status ?? 0)) ? 0 : 1)) {
                members.m_status = (((((((((members.m_control ?? 0)) & (63))) | (((((((members.m_output ?? 0)) !== (0)) ? 1 : 0)) ? (128) : (0))))) | ((((members.m_null_count ?? 0)) ? (64) : (0))))) & 0xff);
                members.m_latched_status = ((1) | 0);
            }
        }
        if (((((((((command) & (2))) === (0)) ? 1 : 0)) && ((((members.m_rmsb ?? 0)) ? 0 : 1))) ? 1 : 0)) {
            if (((((members.m_latched_count ?? 0)) === (0)) ? 1 : 0)) {
                let value = ((method_masked_value(runtime)) & 0xffff);
                switch ((((((members.m_control ?? 0)) >>> (4))) & (3))) {
                    case 0:
                        {
                            break;
                        }
                    case 1:
                        {
                            members.m_latch = ((((((((value) << (8))) & (65280))) | (((value) & (255))))) & 0xffff);
                            members.m_latched_count = ((1) | 0);
                            break;
                        }
                    case 2:
                        {
                            members.m_latch = ((((((value) & (65280))) | (((((value) >>> (8))) & (255))))) & 0xffff);
                            members.m_latched_count = ((1) | 0);
                            break;
                        }
                    case 3:
                        {
                            members.m_latch = ((value) & 0xffff);
                            members.m_latched_count = ((2) | 0);
                            break;
                        }
                }
            }
        }
    }
    function method_count_w_deferred(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().time"];
        method_update(runtime);
        let data = ((((param) & 0xff)) & 0xff);
        let middle_of_a_cycle = (((((runtime.attotimeBinary(">", ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0), (members.m_last_updated ?? 0))) && (((((members.m_clockin ?? 0)) !== (0)) ? 1 : 0))) ? 1 : 0)) ? 1 : 0);
        switch ((((((members.m_control ?? 0)) >>> (4))) & (3))) {
            case 0:
                {
                    break;
                }
            case 1:
                {
                    if (middle_of_a_cycle) {
                        members.m_last_updated = runtime.attotimeBinary("+", (members.m_last_updated ?? 0), (members.m_clock_period ?? 0));
                    }
                    method_load_count(runtime, data);
                    if (((((members.m_clockin ?? 0)) !== (0)) ? 1 : 0)) {
                        method_simulate(runtime, 0);
                    }
                    if (((Number((((((members.m_control ?? 0)) >>> (1))) & ((((((members.m_control ?? 0)) & (4))) ? (3) : (7))))) === Number(0)) ? 1 : 0)) {
                        method_set_output(runtime, 0);
                    }
                    break;
                }
            case 2:
                {
                    if (middle_of_a_cycle) {
                        members.m_last_updated = runtime.attotimeBinary("+", (members.m_last_updated ?? 0), (members.m_clock_period ?? 0));
                    }
                    method_load_count(runtime, ((data) << (8)));
                    if (((((members.m_clockin ?? 0)) !== (0)) ? 1 : 0)) {
                        method_simulate(runtime, 0);
                    }
                    if (((Number((((((members.m_control ?? 0)) >>> (1))) & ((((((members.m_control ?? 0)) & (4))) ? (3) : (7))))) === Number(0)) ? 1 : 0)) {
                        method_set_output(runtime, 0);
                    }
                    break;
                }
            case 3:
                {
                    if ((members.m_wmsb ?? 0)) {
                        if (middle_of_a_cycle) {
                            members.m_last_updated = runtime.attotimeBinary("+", (members.m_last_updated ?? 0), (members.m_clock_period ?? 0));
                        }
                        method_load_count(runtime, (((members.m_lowcount ?? 0)) | (((data) << (8)))));
                        if (((((members.m_clockin ?? 0)) !== (0)) ? 1 : 0)) {
                            method_simulate(runtime, 0);
                        }
                    }
                    else {
                        members.m_lowcount = ((data) & 0xff);
                        if (((Number((((((members.m_control ?? 0)) >>> (1))) & ((((((members.m_control ?? 0)) & (4))) ? (3) : (7))))) === Number(0)) ? 1 : 0)) {
                            members.m_phase = ((0) | 0);
                            method_set_output(runtime, 0);
                        }
                    }
                    members.m_wmsb = (((((members.m_wmsb ?? 0)) ? 0 : 1)) ? 1 : 0);
                    break;
                }
        }
    }
    function method_load_count(runtime, newcount) {
        const members = runtime.members;
        newcount = ((newcount) & 0xffff);
        let mode = (((((((members.m_control ?? 0)) >>> (1))) & ((((((members.m_control ?? 0)) & (4))) ? (3) : (7))))) | 0);
        0;
        if ((((newcount) === (1)) ? 1 : 0)) {
            if ((((mode) === (2)) ? 1 : 0)) {
                newcount = ((2) & 0xffff);
            }
            if ((((mode) === (3)) ? 1 : 0)) {
                newcount = ((0) & 0xffff);
            }
        }
        members.m_count = ((newcount) & 0xffff);
        if (((((((mode) === (2)) ? 1 : 0)) || ((((mode) === (3)) ? 1 : 0))) ? 1 : 0)) {
            if (((((members.m_phase ?? 0)) === (0)) ? 1 : 0)) {
                members.m_phase = ((1) | 0);
            }
        }
        else {
            if (((((((mode) === (0)) ? 1 : 0)) || ((((mode) === (4)) ? 1 : 0))) ? 1 : 0)) {
                members.m_phase = ((1) | 0);
            }
        }
    }
    function method_gate_w_deferred(runtime, param) {
        const members = runtime.members;
        method_update(runtime);
        let state = ((param) | 0);
        0;
        if ((((state) !== ((members.m_gate_input ?? 0))) ? 1 : 0)) {
            method_update(runtime);
            members.m_gate_input = ((state) | 0);
            if (((((members.m_clockin ?? 0)) !== (0)) ? 1 : 0)) {
                members.m_gate = ((state) | 0);
            }
            if (((((((state) !== (0)) ? 1 : 0)) && (method_edge_sensitive_gate(runtime))) ? 1 : 0)) {
                if (((((members.m_clockin ?? 0)) !== (0)) ? 1 : 0)) {
                    members.m_phase = ((1) | 0);
                }
                else {
                    members.m_gate_rose = ((1) | 0);
                }
            }
            if (((((members.m_clockin ?? 0)) === (0)) ? 1 : 0)) {
                method_flush_output(runtime);
            }
            method_update(runtime);
        }
    }
    function method_edge_sensitive_gate(runtime) {
        const members = runtime.members;
        let mode = (((((((members.m_control ?? 0)) >>> (1))) & ((((((members.m_control ?? 0)) & (4))) ? (3) : (7))))) | 0);
        return ((((((((((((mode) === (1)) ? 1 : 0)) || ((((mode) === (2)) ? 1 : 0))) ? 1 : 0)) || (((((((mode) === (3)) ? 1 : 0)) && (((((members.m_clockin ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) || ((((mode) === (5)) ? 1 : 0))) ? 1 : 0);
    }
    function method_set_clock_signal_deferred(runtime, param) {
        const members = runtime.members;
        let state = ((param) | 0);
        0;
        if (((((((members.m_clock_signal ?? 0)) ? 0 : 1)) && (state)) ? 1 : 0)) {
            members.m_gate = (((members.m_gate_input ?? 0)) | 0);
            if ((members.m_gate_rose ?? 0)) {
                if (method_edge_sensitive_gate(runtime)) {
                    members.m_phase = ((1) | 0);
                }
                members.m_gate_rose = ((0) | 0);
            }
        }
        if (((((members.m_clock_signal ?? 0)) && (((state) ? 0 : 1))) ? 1 : 0)) {
            method_simulate(runtime, 1);
        }
        members.m_clock_signal = ((state) | 0);
    }
    function method_control_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        runtime.synchronize("control_w_deferred", data);
    }
    function method_count_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        runtime.synchronize("count_w_deferred", data);
    }
    function method_gate_w(runtime, state) {
        const members = runtime.members;
        runtime.synchronize("gate_w_deferred", state);
    }
    function method_set_clock_signal(runtime, state) {
        const members = runtime.members;
        runtime.synchronize("set_clock_signal_deferred", state);
    }
    function method_pit_counter_device__control_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        runtime.synchronize("control_w_deferred", data);
    }
    function method_pit_counter_device__count_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        runtime.synchronize("count_w_deferred", data);
    }
    function method_pit_counter_device__gate_w(runtime, state) {
        const members = runtime.members;
        runtime.synchronize("gate_w_deferred", state);
    }
    function method_pit_counter_device__set_clock_signal(runtime, state) {
        const members = runtime.members;
        runtime.synchronize("set_clock_signal_deferred", state);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "simulate": method_simulate,
        "load_counter_value": method_load_counter_value,
        "adjusted_count": method_adjusted_count,
        "set_output": method_set_output,
        "flush_output": method_flush_output,
        "decrease_counter_value": method_decrease_counter_value,
        "adjust_timer": method_adjust_timer,
        "update": method_update,
        "read": method_read,
        "masked_value": method_masked_value,
        "update_tick": method_update_tick,
        "control_w_deferred": method_control_w_deferred,
        "readback": method_readback,
        "count_w_deferred": method_count_w_deferred,
        "load_count": method_load_count,
        "gate_w_deferred": method_gate_w_deferred,
        "edge_sensitive_gate": method_edge_sensitive_gate,
        "set_clock_signal_deferred": method_set_clock_signal_deferred,
        "control_w": method_control_w,
        "count_w": method_count_w,
        "gate_w": method_gate_w,
        "set_clock_signal": method_set_clock_signal,
        "pit_counter_device::control_w": method_pit_counter_device__control_w,
        "pit_counter_device::count_w": method_pit_counter_device__count_w,
        "pit_counter_device::gate_w": method_pit_counter_device__gate_w,
        "pit_counter_device::set_clock_signal": method_pit_counter_device__set_clock_signal
    };
    return __methodTable;
})();
definition.children[2].definition.children[0].definition.compiledMethodLinks = ["downcast", "machine", "machine().side_effects_disabled", "machine().time", "owner"];
export const device = definition;
export default device;
