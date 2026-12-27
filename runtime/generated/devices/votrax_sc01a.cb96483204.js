import deviceData from './votrax_sc01a.device.ir.json' with { type: 'json' };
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
    function method_write(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_ar_cb"], __L1 = __l["attotime::from_ticks"];
        let __t0, __t1, __t2;
        data = ((data) & 0xff);
        const h_m_timer = members.m_timer ?? 0;
        (__t0 = __deref_write(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
        let prev = (((members.m_phone ?? 0)) & 0xff);
        members.m_phone = ((((data) & (63))) & 0xff);
        if ((((((((members.m_phone ?? 0)) !== (prev)) ? 1 : 0)) || (((((members.m_phone ?? 0)) !== (63)) ? 1 : 0))) ? 1 : 0)) {
            0;
        }
        members.m_ar_state = ((0) ? 1 : 0);
        (__L0 ? __L0(Number((members.m_ar_state ?? 0))) : typeof members.m_ar_cb === 'function' ? members.m_ar_cb((members.m_ar_state ?? 0)) : runtime.invoke("m_ar_cb", (members.m_ar_state ?? 0)));
        if (((((typeof (__t1 = __deref_write(runtime, h_m_timer), typeof __t1.expire === 'function' ? __t1.expire() : typeof __t1.expire === 'number' || typeof __t1.expire === 'boolean' ? __t1.expire : runtime.container(h_m_timer, "expire")) === 'number' ? (((__t1 = __deref_write(runtime, h_m_timer), typeof __t1.expire === 'function' ? __t1.expire() : typeof __t1.expire === 'number' || typeof __t1.expire === 'boolean' ? __t1.expire : runtime.container(h_m_timer, "expire"))) === Infinity ? 1 : 0) : (__deref_write(runtime, (__t1 = __deref_write(runtime, h_m_timer), typeof __t1.expire === 'function' ? __t1.expire() : typeof __t1.expire === 'number' || typeof __t1.expire === 'boolean' ? __t1.expire : runtime.container(h_m_timer, "expire"))).is_never?.() ?? 0))) || (((Number((__t2 = __deref_write(runtime, h_m_timer), typeof __t2.param === 'function' ? __t2.param() : typeof __t2.param === 'number' || typeof __t2.param === 'boolean' ? __t2.param : runtime.container(h_m_timer, "param"))) !== Number(0)) ? 1 : 0))) ? 1 : 0)) {
            (__deref_write(runtime, h_m_timer).adjust?.((__L1 ? __L1(72, (members.m_mainclock ?? 0)) : runtime.macro("attotime::from_ticks", 72, (members.m_mainclock ?? 0))), 0) ?? 0);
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
    function method_inflection_w(runtime, data) {
        const members = runtime.members;
        let __t0;
        data = ((data) & 0xff);
        data = ((((data) & (3))) & 0xff);
        if (((((members.m_inflection ?? 0)) === (data)) ? 1 : 0)) {
            return;
        }
        (__t0 = __deref_inflection_w(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
        members.m_inflection = ((data) & 0xff);
    }
    function __deref_inflection_w(runtime, p) {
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
    function method_sound_stream_update(runtime, stream) {
        const members = runtime.members;
        let __t0;
        for (let i = ((0) | 0); ((Number(i) < Number((__t0 = __deref_sound_stream_update(runtime, stream), typeof __t0.samples === 'function' ? __t0.samples() : typeof __t0.samples === 'number' || typeof __t0.samples === 'boolean' ? __t0.samples : runtime.container(stream, "samples")))) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            members.m_sample_count = ((((members.m_sample_count) + (1))) >>> 0);
            if ((((members.m_sample_count ?? 0)) & (1))) {
                method_chip_update(runtime);
            }
            (__deref_sound_stream_update(runtime, stream).put?.(0, i, method_analog_calc(runtime)) ?? 0);
        }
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
    function method_chip_update(runtime) {
        const members = runtime.members;
        if (((((members.m_ticks ?? 0)) !== (16)) ? 1 : 0)) {
            members.m_phonetick = ((((members.m_phonetick) + (1))) & 0xffff);
            if (((((members.m_phonetick ?? 0)) === ((((((members.m_rom_duration ?? 0)) << (2))) | (1)))) ? 1 : 0)) {
                members.m_phonetick = ((0) & 0xffff);
                members.m_ticks = ((((members.m_ticks) + (1))) & 0xff);
                if (((((members.m_ticks ?? 0)) === ((members.m_rom_cld ?? 0))) ? 1 : 0)) {
                    members.m_cur_closure = (((members.m_rom_closure ?? 0)) ? 1 : 0);
                }
            }
        }
        members.m_update_counter = ((((members.m_update_counter) + (1))) & 0xff);
        if (((((members.m_update_counter ?? 0)) === (48)) ? 1 : 0)) {
            members.m_update_counter = ((0) & 0xff);
        }
        let tick_625 = (((((((members.m_update_counter ?? 0)) & (15))) ? 0 : 1)) ? 1 : 0);
        let tick_208 = ((((((members.m_update_counter ?? 0)) === (40)) ? 1 : 0)) ? 1 : 0);
        if ((((tick_208) && (((((((members.m_rom_pause ?? 0)) ? 0 : 1)) || (((((((members.m_filt_fa ?? 0)) || ((members.m_filt_va ?? 0))) ? 1 : 0)) ? 0 : 1))) ? 1 : 0))) ? 1 : 0)) {
            let __inline0_target = (((members.m_rom_fc ?? 0)) & 0xff);
            members.m_cur_fc = (((((((members.m_cur_fc ?? 0)) - ((((members.m_cur_fc ?? 0)) >>> (3))))) + (((__inline0_target) << (1))))) & 0xff);
            let __inline1_target = (((members.m_rom_f1 ?? 0)) & 0xff);
            members.m_cur_f1 = (((((((members.m_cur_f1 ?? 0)) - ((((members.m_cur_f1 ?? 0)) >>> (3))))) + (((__inline1_target) << (1))))) & 0xff);
            let __inline2_target = (((members.m_rom_f2 ?? 0)) & 0xff);
            members.m_cur_f2 = (((((((members.m_cur_f2 ?? 0)) - ((((members.m_cur_f2 ?? 0)) >>> (3))))) + (((__inline2_target) << (1))))) & 0xff);
            let __inline3_target = (((members.m_rom_f2q ?? 0)) & 0xff);
            members.m_cur_f2q = (((((((members.m_cur_f2q ?? 0)) - ((((members.m_cur_f2q ?? 0)) >>> (3))))) + (((__inline3_target) << (1))))) & 0xff);
            let __inline4_target = (((members.m_rom_f3 ?? 0)) & 0xff);
            members.m_cur_f3 = (((((((members.m_cur_f3 ?? 0)) - ((((members.m_cur_f3 ?? 0)) >>> (3))))) + (((__inline4_target) << (1))))) & 0xff);
            0;
        }
        if (tick_625) {
            if (((((members.m_ticks ?? 0)) >= ((members.m_rom_vd ?? 0))) ? 1 : 0)) {
                let __inline5_target = (((members.m_rom_fa ?? 0)) & 0xff);
                members.m_cur_fa = (((((((members.m_cur_fa ?? 0)) - ((((members.m_cur_fa ?? 0)) >>> (3))))) + (((__inline5_target) << (1))))) & 0xff);
            }
            if (((((members.m_ticks ?? 0)) >= ((members.m_rom_cld ?? 0))) ? 1 : 0)) {
                let __inline6_target = (((members.m_rom_va ?? 0)) & 0xff);
                members.m_cur_va = (((((((members.m_cur_va ?? 0)) - ((((members.m_cur_va ?? 0)) >>> (3))))) + (((__inline6_target) << (1))))) & 0xff);
                0;
            }
        }
        if (((((((members.m_cur_closure ?? 0)) ? 0 : 1)) && (((((members.m_filt_fa ?? 0)) || ((members.m_filt_va ?? 0))) ? 1 : 0))) ? 1 : 0)) {
            members.m_closure = ((0) & 0xff);
        }
        else {
            if (((((members.m_closure ?? 0)) !== (28)) ? 1 : 0)) {
                members.m_closure = ((((members.m_closure) + (1))) & 0xff);
            }
        }
        members.m_pitch = (((((((members.m_pitch ?? 0)) + (1))) & (255))) & 0xff);
        if (((((members.m_pitch ?? 0)) === (((((((224) ^ ((((members.m_inflection ?? 0)) << (5))))) ^ ((((members.m_filt_f1 ?? 0)) << (1))))) + (2)))) ? 1 : 0)) {
            members.m_pitch = ((0) & 0xff);
        }
        if (((((((members.m_pitch ?? 0)) & (249))) === (8)) ? 1 : 0)) {
            method_filters_commit(runtime, 0);
        }
        let inp = (((((((((((1) || ((members.m_filt_fa ?? 0))) ? 1 : 0)) && ((members.m_cur_noise ?? 0))) ? 1 : 0)) && (((((members.m_noise ?? 0)) !== (32767)) ? 1 : 0))) ? 1 : 0)) ? 1 : 0);
        members.m_noise = (((((((((members.m_noise ?? 0)) << (1))) & (32766))) | (inp))) & 0xffff);
        members.m_cur_noise = (((((((((((members.m_noise ?? 0)) >>> (14))) ^ ((((members.m_noise ?? 0)) >>> (13))))) & (1))) ? 0 : 1)) ? 1 : 0);
        0;
    }
    function method_filters_commit(runtime, force) {
        const members = runtime.members;
        const h_m_f1_a = members.m_f1_a ?? 0;
        const h_m_f1_b = members.m_f1_b ?? 0;
        const h_m_f2v_a = members.m_f2v_a ?? 0;
        const h_m_f2v_b = members.m_f2v_b ?? 0;
        const h_m_f2n_a = members.m_f2n_a ?? 0;
        const h_m_f2n_b = members.m_f2n_b ?? 0;
        const h_m_f3_a = members.m_f3_a ?? 0;
        const h_m_f3_b = members.m_f3_b ?? 0;
        const h_m_f4_a = members.m_f4_a ?? 0;
        const h_m_f4_b = members.m_f4_b ?? 0;
        const h_m_fx_a = members.m_fx_a ?? 0;
        const h_m_fx_b = members.m_fx_b ?? 0;
        const h_m_fn_a = members.m_fn_a ?? 0;
        const h_m_fn_b = members.m_fn_b ?? 0;
        members.m_filt_fa = (((((members.m_cur_fa ?? 0)) >>> (4))) & 0xff);
        members.m_filt_fc = (((((members.m_cur_fc ?? 0)) >>> (4))) & 0xff);
        members.m_filt_va = (((((members.m_cur_va ?? 0)) >>> (4))) & 0xff);
        if ((((force) || (((((members.m_filt_f1 ?? 0)) !== ((((members.m_cur_f1 ?? 0)) >>> (4)))) ? 1 : 0))) ? 1 : 0)) {
            members.m_filt_f1 = (((((members.m_cur_f1 ?? 0)) >>> (4))) & 0xff);
            method_build_standard_filter(runtime, h_m_f1_a, h_m_f1_b, 11247, 11797, 949, 52067, __add_filters_commit(runtime, 2280, method_bits_to_caps(runtime, (members.m_filt_f1 ?? 0), [2546, 4973, 9861, 19724])), 166272);
        }
        if (((((((force) || (((((members.m_filt_f2 ?? 0)) !== ((((members.m_cur_f2 ?? 0)) >>> (3)))) ? 1 : 0))) ? 1 : 0)) || (((((members.m_filt_f2q ?? 0)) !== ((((members.m_cur_f2q ?? 0)) >>> (4)))) ? 1 : 0))) ? 1 : 0)) {
            members.m_filt_f2 = (((((members.m_cur_f2 ?? 0)) >>> (3))) & 0xff);
            members.m_filt_f2q = (((((members.m_cur_f2q ?? 0)) >>> (4))) & 0xff);
            method_build_standard_filter(runtime, h_m_f2v_a, h_m_f2v_b, 24840, 29154, __add_filters_commit(runtime, 829, method_bits_to_caps(runtime, (members.m_filt_f2q ?? 0), [1390, 2965, 5875, 11297])), 38180, __add_filters_commit(runtime, 2352, method_bits_to_caps(runtime, (members.m_filt_f2 ?? 0), [833, 1663, 3164, 6327, 12654])), 34270);
            method_build_injection_filter(runtime, h_m_f2n_a, h_m_f2n_b, 29154, __add_filters_commit(runtime, 829, method_bits_to_caps(runtime, (members.m_filt_f2q ?? 0), [1390, 2965, 5875, 11297])), 38180, __add_filters_commit(runtime, 2352, method_bits_to_caps(runtime, (members.m_filt_f2 ?? 0), [833, 1663, 3164, 6327, 12654])), 34270);
        }
        if ((((force) || (((((members.m_filt_f3 ?? 0)) !== ((((members.m_cur_f3 ?? 0)) >>> (4)))) ? 1 : 0))) ? 1 : 0)) {
            members.m_filt_f3 = (((((members.m_cur_f3 ?? 0)) >>> (4))) & 0xff);
            method_build_standard_filter(runtime, h_m_f3_a, h_m_f3_b, 0, 17594, 868, 18828, __add_filters_commit(runtime, 8480, method_bits_to_caps(runtime, (members.m_filt_f3 ?? 0), [2226, 4485, 9056, 18111])), 50019);
        }
        if (force) {
            method_build_standard_filter(runtime, h_m_f4_a, h_m_f4_b, 0, 28810, 1165, 21457, 8558, 7289);
            method_build_lowpass_filter(runtime, h_m_fx_a, h_m_fx_b, 1122, 23131);
            method_build_noise_shaper_filter(runtime, h_m_fn_a, h_m_fn_b, 15500, 14854, 8450, 9523, 14083);
        }
        if ((((((((((((((members.m_filt_fa ?? 0)) | ((members.m_filt_va ?? 0)))) | ((members.m_filt_fc ?? 0)))) | ((members.m_filt_f1 ?? 0)))) | ((members.m_filt_f2 ?? 0)))) | ((members.m_filt_f2q ?? 0)))) | ((members.m_filt_f3 ?? 0)))) {
            0;
        }
    }
    function __add_filters_commit(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function method_build_standard_filter(runtime, a, b, c1t, c1b, c2t, c2b, c3, c4) {
        const members = runtime.members;
        let PI = 3.141592653589793;
        let k0 = ((c1t) / ((((members.m_cclock ?? 0)) * (c1b))));
        let k1 = ((((c4) * (c2t))) / ((((((members.m_cclock ?? 0)) * (c1b))) * (c3))));
        let k2 = ((((c4) * (c2b))) / ((((((((members.m_cclock ?? 0)) * ((members.m_cclock ?? 0)))) * (c1b))) * (c3))));
        let fpeak = ((Math.sqrt(Number(Math.abs(Number(((((k0) * (k1))) - (k2))))))) / (((((2) * (PI))) * (k2))));
        let zc = ((((((2) * (PI))) * (fpeak))) / (Math.tan(Number(((((PI) * (fpeak))) / ((members.m_sclock ?? 0)))))));
        let m0 = ((zc) * (k0));
        let m1 = ((zc) * (k1));
        let m2 = ((((zc) * (zc))) * (k2));
        runtime.writeIndex(a, 0, ((1) + (m0)));
        runtime.writeIndex(a, 1, ((3) + (m0)));
        runtime.writeIndex(a, 2, ((3) - (m0)));
        runtime.writeIndex(a, 3, ((1) - (m0)));
        runtime.writeIndex(b, 0, ((((1) + (m1))) + (m2)));
        runtime.writeIndex(b, 1, ((((3) + (m1))) - (m2)));
        runtime.writeIndex(b, 2, ((((3) - (m1))) - (m2)));
        runtime.writeIndex(b, 3, ((((1) - (m1))) + (m2)));
    }
    function method_bits_to_caps(runtime, value, caps_values) {
        const members = runtime.members;
        let total = 0;
        for (let __range0 = caps_values, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
            const __range0_item = runtime.readIndex(__range0, __range0_index);
            if (((value) & (1))) {
                total = ((total) + (__range0_item));
            }
            value = ((((value) >>> (1))) >>> 0);
        }
        return total;
    }
    function method_build_injection_filter(runtime, a, b, c1b, c2t, c2b, c3, c4) {
        const members = runtime.members;
        let k0 = (((members.m_cclock ?? 0)) * (c2t));
        let k1 = (((members.m_cclock ?? 0)) * (((((((c1b) * (c3))) / (c2t))) - (c2t))));
        let k2 = c2b;
        let zc = ((2) * ((members.m_sclock ?? 0)));
        let m = ((zc) * (k2));
        runtime.writeIndex(a, 0, ((k0) + (m)));
        runtime.writeIndex(a, 1, ((k0) - (m)));
        runtime.writeIndex(b, 0, ((k1) + (m)));
        runtime.writeIndex(b, 1, ((k1) - (m)));
    }
    function method_build_lowpass_filter(runtime, a, b, c1t, c1b) {
        const members = runtime.members;
        let PI = 3.141592653589793;
        let k = ((((c1b) / ((((members.m_cclock ?? 0)) * (c1t))))) * (((150) / (4000))));
        let fpeak = ((1) / (((((2) * (PI))) * (k))));
        let zc = ((((((2) * (PI))) * (fpeak))) / (Math.tan(Number(((((PI) * (fpeak))) / ((members.m_sclock ?? 0)))))));
        let m = ((zc) * (k));
        runtime.writeIndex(a, 0, 1);
        runtime.writeIndex(b, 0, ((1) + (m)));
        runtime.writeIndex(b, 1, ((1) - (m)));
    }
    function method_build_noise_shaper_filter(runtime, a, b, c1, c2t, c2b, c3, c4) {
        const members = runtime.members;
        let PI = 3.141592653589793;
        let k0 = ((((((c2t) * (c3))) * (c2b))) / (c4));
        let k1 = ((c2t) * ((((members.m_cclock ?? 0)) * (c2b))));
        let k2 = ((((((c1) * (c2t))) * (c3))) / ((((members.m_cclock ?? 0)) * (c4))));
        let fpeak = ((Math.sqrt(Number(((1) / (k2))))) / (((2) * (PI))));
        let zc = ((((((2) * (PI))) * (fpeak))) / (Math.tan(Number(((((PI) * (fpeak))) / ((members.m_sclock ?? 0)))))));
        let m0 = ((zc) * (k0));
        let m1 = ((zc) * (k1));
        let m2 = ((((zc) * (zc))) * (k2));
        runtime.writeIndex(a, 0, m0);
        runtime.writeIndex(a, 1, 0);
        runtime.writeIndex(a, 2, (-m0));
        runtime.writeIndex(b, 0, ((((1) + (m1))) + (m2)));
        runtime.writeIndex(b, 1, ((2) - (((2) * (m2)))));
        runtime.writeIndex(b, 2, ((((1) - (m1))) + (m2)));
    }
    function method_analog_calc(runtime) {
        const members = runtime.members;
        const h_m_voice_1 = members.m_voice_1 ?? 0;
        const h_m_voice_2 = members.m_voice_2 ?? 0;
        const h_m_f1_a = members.m_f1_a ?? 0;
        const h_m_f1_b = members.m_f1_b ?? 0;
        const h_m_voice_3 = members.m_voice_3 ?? 0;
        const h_m_f2v_a = members.m_f2v_a ?? 0;
        const h_m_f2v_b = members.m_f2v_b ?? 0;
        const h_m_noise_1 = members.m_noise_1 ?? 0;
        const h_m_noise_2 = members.m_noise_2 ?? 0;
        const h_m_fn_a = members.m_fn_a ?? 0;
        const h_m_fn_b = members.m_fn_b ?? 0;
        const h_m_noise_3 = members.m_noise_3 ?? 0;
        const h_m_noise_4 = members.m_noise_4 ?? 0;
        const h_m_f2n_a = members.m_f2n_a ?? 0;
        const h_m_f2n_b = members.m_f2n_b ?? 0;
        const h_m_vn_1 = members.m_vn_1 ?? 0;
        const h_m_vn_2 = members.m_vn_2 ?? 0;
        const h_m_f3_a = members.m_f3_a ?? 0;
        const h_m_f3_b = members.m_f3_b ?? 0;
        const h_m_vn_3 = members.m_vn_3 ?? 0;
        const h_m_vn_4 = members.m_vn_4 ?? 0;
        const h_m_f4_a = members.m_f4_a ?? 0;
        const h_m_f4_b = members.m_f4_b ?? 0;
        const h_m_vn_5 = members.m_vn_5 ?? 0;
        const h_m_vn_6 = members.m_vn_6 ?? 0;
        const h_m_fx_a = members.m_fx_a ?? 0;
        const h_m_fx_b = members.m_fx_b ?? 0;
        let v = ((((((members.m_pitch ?? 0)) >= (72)) ? 1 : 0)) ? (0) : (([0, ((-4) / (7)), ((7) / (7)), ((6) / (7)), ((5) / (7)), ((4) / (7)), ((3) / (7)), ((2) / (7)), ((1) / (7))][((((((members.m_pitch ?? 0)) >>> (3))) % 9) + 9) % 9] ?? 0)));
        v = ((((v) * ((members.m_filt_va ?? 0)))) / (15));
        method_shift_hist(runtime, v, h_m_voice_1);
        v = method_apply_filter(runtime, h_m_voice_1, h_m_voice_2, h_m_f1_a, h_m_f1_b);
        method_shift_hist(runtime, v, h_m_voice_2);
        v = method_apply_filter(runtime, h_m_voice_2, h_m_voice_3, h_m_f2v_a, h_m_f2v_b);
        method_shift_hist(runtime, v, h_m_voice_3);
        let n = ((10000) * ((((((((members.m_pitch ?? 0)) & (64))) ? ((members.m_cur_noise ?? 0)) : (0))) ? (1) : (-1))));
        n = ((((n) * ((members.m_filt_fa ?? 0)))) / (15));
        method_shift_hist(runtime, n, h_m_noise_1);
        n = method_apply_filter(runtime, h_m_noise_1, h_m_noise_2, h_m_fn_a, h_m_fn_b);
        method_shift_hist(runtime, n, h_m_noise_2);
        let n2 = ((((n) * ((members.m_filt_fc ?? 0)))) / (15));
        method_shift_hist(runtime, n2, h_m_noise_3);
        n2 = method_apply_filter(runtime, h_m_noise_3, h_m_noise_4, h_m_f2n_a, h_m_f2n_b);
        method_shift_hist(runtime, n2, h_m_noise_4);
        let vn = ((v) + (n2));
        method_shift_hist(runtime, vn, h_m_vn_1);
        vn = method_apply_filter(runtime, h_m_vn_1, h_m_vn_2, h_m_f3_a, h_m_f3_b);
        method_shift_hist(runtime, vn, h_m_vn_2);
        vn = ((vn) + (((((n) * (((5) + (((15) ^ ((members.m_filt_fc ?? 0)))))))) / (20))));
        method_shift_hist(runtime, vn, h_m_vn_3);
        vn = method_apply_filter(runtime, h_m_vn_3, h_m_vn_4, h_m_f4_a, h_m_f4_b);
        method_shift_hist(runtime, vn, h_m_vn_4);
        vn = ((((vn) * (((7) ^ ((((members.m_closure ?? 0)) >>> (2))))))) / (7));
        method_shift_hist(runtime, vn, h_m_vn_5);
        vn = method_apply_filter(runtime, h_m_vn_5, h_m_vn_6, h_m_fx_a, h_m_fx_b);
        method_shift_hist(runtime, vn, h_m_vn_6);
        return ((vn) * (0.35));
    }
    function method_shift_hist(runtime, val, hist_array) {
        const members = runtime.members;
        for (let i = ((runtime.subtract(((hist_array)?.length ?? 0), 1)) >>> 0); (((i) > (0)) ? 1 : 0); i = ((((i) - (1))) >>> 0)) {
            runtime.writeIndex(hist_array, i, runtime.readIndex(hist_array, ((i) - (1))));
        }
        runtime.writeIndex(hist_array, 0, val);
    }
    function method_apply_filter(runtime, x, y, a, b) {
        const members = runtime.members;
        let total = 0;
        for (let i = ((0) >>> 0); ((Number(i) < Number(((a)?.length ?? 0))) ? 1 : 0); i = ((((i) + (1))) >>> 0)) {
            total = ((total) + (((runtime.readIndex(x, i)) * (runtime.readIndex(a, i)))));
        }
        for (let i = ((1) >>> 0); ((Number(i) < Number(((b)?.length ?? 0))) ? 1 : 0); i = ((((i) + (1))) >>> 0)) {
            total = ((total) - (((runtime.readIndex(y, ((i) - (1)))) * (runtime.readIndex(b, i)))));
        }
        return ((total) / (runtime.readIndex(b, 0)));
    }
    function method_device_start(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["clock"], __L1 = __l["stream_alloc"], __L2 = __l["NAME"], __L3 = __l["save_item"];
        const h_m_voice_1 = members.m_voice_1 ?? 0;
        const h_m_voice_2 = members.m_voice_2 ?? 0;
        const h_m_voice_3 = members.m_voice_3 ?? 0;
        const h_m_noise_1 = members.m_noise_1 ?? 0;
        const h_m_noise_2 = members.m_noise_2 ?? 0;
        const h_m_noise_3 = members.m_noise_3 ?? 0;
        const h_m_noise_4 = members.m_noise_4 ?? 0;
        const h_m_vn_1 = members.m_vn_1 ?? 0;
        const h_m_vn_2 = members.m_vn_2 ?? 0;
        const h_m_vn_3 = members.m_vn_3 ?? 0;
        const h_m_vn_4 = members.m_vn_4 ?? 0;
        const h_m_vn_5 = members.m_vn_5 ?? 0;
        const h_m_vn_6 = members.m_vn_6 ?? 0;
        const h_m_f1_a = members.m_f1_a ?? 0;
        const h_m_f1_b = members.m_f1_b ?? 0;
        const h_m_f2v_a = members.m_f2v_a ?? 0;
        const h_m_f2v_b = members.m_f2v_b ?? 0;
        const h_m_f2n_a = members.m_f2n_a ?? 0;
        const h_m_f2n_b = members.m_f2n_b ?? 0;
        const h_m_f3_a = members.m_f3_a ?? 0;
        const h_m_f3_b = members.m_f3_b ?? 0;
        const h_m_f4_a = members.m_f4_a ?? 0;
        const h_m_f4_b = members.m_f4_b ?? 0;
        const h_m_fx_a = members.m_fx_a ?? 0;
        const h_m_fx_b = members.m_fx_b ?? 0;
        const h_m_fn_a = members.m_fn_a ?? 0;
        const h_m_fn_b = members.m_fn_b ?? 0;
        members.m_mainclock = (((__L0 ? __L0() : runtime.macro("clock"))) >>> 0);
        members.m_sclock = (((members.m_mainclock ?? 0)) / (18));
        members.m_cclock = (((members.m_mainclock ?? 0)) / (36));
        members.m_stream = (__L1 ? __L1(0, 1, (members.m_sclock ?? 0)) : runtime.macro("stream_alloc", 0, 1, (members.m_sclock ?? 0)));
        members.m_ar_state = ((1) ? 1 : 0);
        (__L3 ? __L3((__L2 ? __L2((members.m_inflection ?? 0)) : runtime.macro("NAME", (members.m_inflection ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_inflection ?? 0)) : runtime.macro("NAME", (members.m_inflection ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_phone ?? 0)) : runtime.macro("NAME", (members.m_phone ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_phone ?? 0)) : runtime.macro("NAME", (members.m_phone ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_ar_state ?? 0)) : runtime.macro("NAME", (members.m_ar_state ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_ar_state ?? 0)) : runtime.macro("NAME", (members.m_ar_state ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_rom_duration ?? 0)) : runtime.macro("NAME", (members.m_rom_duration ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_rom_duration ?? 0)) : runtime.macro("NAME", (members.m_rom_duration ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_rom_vd ?? 0)) : runtime.macro("NAME", (members.m_rom_vd ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_rom_vd ?? 0)) : runtime.macro("NAME", (members.m_rom_vd ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_rom_cld ?? 0)) : runtime.macro("NAME", (members.m_rom_cld ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_rom_cld ?? 0)) : runtime.macro("NAME", (members.m_rom_cld ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_rom_fa ?? 0)) : runtime.macro("NAME", (members.m_rom_fa ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_rom_fa ?? 0)) : runtime.macro("NAME", (members.m_rom_fa ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_rom_fc ?? 0)) : runtime.macro("NAME", (members.m_rom_fc ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_rom_fc ?? 0)) : runtime.macro("NAME", (members.m_rom_fc ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_rom_va ?? 0)) : runtime.macro("NAME", (members.m_rom_va ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_rom_va ?? 0)) : runtime.macro("NAME", (members.m_rom_va ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_rom_f1 ?? 0)) : runtime.macro("NAME", (members.m_rom_f1 ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_rom_f1 ?? 0)) : runtime.macro("NAME", (members.m_rom_f1 ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_rom_f2 ?? 0)) : runtime.macro("NAME", (members.m_rom_f2 ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_rom_f2 ?? 0)) : runtime.macro("NAME", (members.m_rom_f2 ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_rom_f2q ?? 0)) : runtime.macro("NAME", (members.m_rom_f2q ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_rom_f2q ?? 0)) : runtime.macro("NAME", (members.m_rom_f2q ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_rom_f3 ?? 0)) : runtime.macro("NAME", (members.m_rom_f3 ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_rom_f3 ?? 0)) : runtime.macro("NAME", (members.m_rom_f3 ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_rom_closure ?? 0)) : runtime.macro("NAME", (members.m_rom_closure ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_rom_closure ?? 0)) : runtime.macro("NAME", (members.m_rom_closure ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_rom_pause ?? 0)) : runtime.macro("NAME", (members.m_rom_pause ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_rom_pause ?? 0)) : runtime.macro("NAME", (members.m_rom_pause ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_cur_fa ?? 0)) : runtime.macro("NAME", (members.m_cur_fa ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_cur_fa ?? 0)) : runtime.macro("NAME", (members.m_cur_fa ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_cur_fc ?? 0)) : runtime.macro("NAME", (members.m_cur_fc ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_cur_fc ?? 0)) : runtime.macro("NAME", (members.m_cur_fc ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_cur_va ?? 0)) : runtime.macro("NAME", (members.m_cur_va ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_cur_va ?? 0)) : runtime.macro("NAME", (members.m_cur_va ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_cur_f1 ?? 0)) : runtime.macro("NAME", (members.m_cur_f1 ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_cur_f1 ?? 0)) : runtime.macro("NAME", (members.m_cur_f1 ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_cur_f2 ?? 0)) : runtime.macro("NAME", (members.m_cur_f2 ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_cur_f2 ?? 0)) : runtime.macro("NAME", (members.m_cur_f2 ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_cur_f2q ?? 0)) : runtime.macro("NAME", (members.m_cur_f2q ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_cur_f2q ?? 0)) : runtime.macro("NAME", (members.m_cur_f2q ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_cur_f3 ?? 0)) : runtime.macro("NAME", (members.m_cur_f3 ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_cur_f3 ?? 0)) : runtime.macro("NAME", (members.m_cur_f3 ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_filt_fa ?? 0)) : runtime.macro("NAME", (members.m_filt_fa ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_filt_fa ?? 0)) : runtime.macro("NAME", (members.m_filt_fa ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_filt_fc ?? 0)) : runtime.macro("NAME", (members.m_filt_fc ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_filt_fc ?? 0)) : runtime.macro("NAME", (members.m_filt_fc ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_filt_va ?? 0)) : runtime.macro("NAME", (members.m_filt_va ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_filt_va ?? 0)) : runtime.macro("NAME", (members.m_filt_va ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_filt_f1 ?? 0)) : runtime.macro("NAME", (members.m_filt_f1 ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_filt_f1 ?? 0)) : runtime.macro("NAME", (members.m_filt_f1 ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_filt_f2 ?? 0)) : runtime.macro("NAME", (members.m_filt_f2 ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_filt_f2 ?? 0)) : runtime.macro("NAME", (members.m_filt_f2 ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_filt_f2q ?? 0)) : runtime.macro("NAME", (members.m_filt_f2q ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_filt_f2q ?? 0)) : runtime.macro("NAME", (members.m_filt_f2q ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_filt_f3 ?? 0)) : runtime.macro("NAME", (members.m_filt_f3 ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_filt_f3 ?? 0)) : runtime.macro("NAME", (members.m_filt_f3 ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_phonetick ?? 0)) : runtime.macro("NAME", (members.m_phonetick ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_phonetick ?? 0)) : runtime.macro("NAME", (members.m_phonetick ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_ticks ?? 0)) : runtime.macro("NAME", (members.m_ticks ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_ticks ?? 0)) : runtime.macro("NAME", (members.m_ticks ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_pitch ?? 0)) : runtime.macro("NAME", (members.m_pitch ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_pitch ?? 0)) : runtime.macro("NAME", (members.m_pitch ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_closure ?? 0)) : runtime.macro("NAME", (members.m_closure ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_closure ?? 0)) : runtime.macro("NAME", (members.m_closure ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_update_counter ?? 0)) : runtime.macro("NAME", (members.m_update_counter ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_update_counter ?? 0)) : runtime.macro("NAME", (members.m_update_counter ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_cur_closure ?? 0)) : runtime.macro("NAME", (members.m_cur_closure ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_cur_closure ?? 0)) : runtime.macro("NAME", (members.m_cur_closure ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_noise ?? 0)) : runtime.macro("NAME", (members.m_noise ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_noise ?? 0)) : runtime.macro("NAME", (members.m_noise ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2((members.m_cur_noise ?? 0)) : runtime.macro("NAME", (members.m_cur_noise ?? 0)))) : runtime.macro("save_item", (__L2 ? __L2((members.m_cur_noise ?? 0)) : runtime.macro("NAME", (members.m_cur_noise ?? 0)))));
        (__L3 ? __L3((__L2 ? __L2(h_m_voice_1) : runtime.macro("NAME", h_m_voice_1))) : runtime.macro("save_item", (__L2 ? __L2(h_m_voice_1) : runtime.macro("NAME", h_m_voice_1))));
        (__L3 ? __L3((__L2 ? __L2(h_m_voice_2) : runtime.macro("NAME", h_m_voice_2))) : runtime.macro("save_item", (__L2 ? __L2(h_m_voice_2) : runtime.macro("NAME", h_m_voice_2))));
        (__L3 ? __L3((__L2 ? __L2(h_m_voice_3) : runtime.macro("NAME", h_m_voice_3))) : runtime.macro("save_item", (__L2 ? __L2(h_m_voice_3) : runtime.macro("NAME", h_m_voice_3))));
        (__L3 ? __L3((__L2 ? __L2(h_m_noise_1) : runtime.macro("NAME", h_m_noise_1))) : runtime.macro("save_item", (__L2 ? __L2(h_m_noise_1) : runtime.macro("NAME", h_m_noise_1))));
        (__L3 ? __L3((__L2 ? __L2(h_m_noise_2) : runtime.macro("NAME", h_m_noise_2))) : runtime.macro("save_item", (__L2 ? __L2(h_m_noise_2) : runtime.macro("NAME", h_m_noise_2))));
        (__L3 ? __L3((__L2 ? __L2(h_m_noise_3) : runtime.macro("NAME", h_m_noise_3))) : runtime.macro("save_item", (__L2 ? __L2(h_m_noise_3) : runtime.macro("NAME", h_m_noise_3))));
        (__L3 ? __L3((__L2 ? __L2(h_m_noise_4) : runtime.macro("NAME", h_m_noise_4))) : runtime.macro("save_item", (__L2 ? __L2(h_m_noise_4) : runtime.macro("NAME", h_m_noise_4))));
        (__L3 ? __L3((__L2 ? __L2(h_m_vn_1) : runtime.macro("NAME", h_m_vn_1))) : runtime.macro("save_item", (__L2 ? __L2(h_m_vn_1) : runtime.macro("NAME", h_m_vn_1))));
        (__L3 ? __L3((__L2 ? __L2(h_m_vn_2) : runtime.macro("NAME", h_m_vn_2))) : runtime.macro("save_item", (__L2 ? __L2(h_m_vn_2) : runtime.macro("NAME", h_m_vn_2))));
        (__L3 ? __L3((__L2 ? __L2(h_m_vn_3) : runtime.macro("NAME", h_m_vn_3))) : runtime.macro("save_item", (__L2 ? __L2(h_m_vn_3) : runtime.macro("NAME", h_m_vn_3))));
        (__L3 ? __L3((__L2 ? __L2(h_m_vn_4) : runtime.macro("NAME", h_m_vn_4))) : runtime.macro("save_item", (__L2 ? __L2(h_m_vn_4) : runtime.macro("NAME", h_m_vn_4))));
        (__L3 ? __L3((__L2 ? __L2(h_m_vn_5) : runtime.macro("NAME", h_m_vn_5))) : runtime.macro("save_item", (__L2 ? __L2(h_m_vn_5) : runtime.macro("NAME", h_m_vn_5))));
        (__L3 ? __L3((__L2 ? __L2(h_m_vn_6) : runtime.macro("NAME", h_m_vn_6))) : runtime.macro("save_item", (__L2 ? __L2(h_m_vn_6) : runtime.macro("NAME", h_m_vn_6))));
        (__L3 ? __L3((__L2 ? __L2(h_m_f1_a) : runtime.macro("NAME", h_m_f1_a))) : runtime.macro("save_item", (__L2 ? __L2(h_m_f1_a) : runtime.macro("NAME", h_m_f1_a))));
        (__L3 ? __L3((__L2 ? __L2(h_m_f1_b) : runtime.macro("NAME", h_m_f1_b))) : runtime.macro("save_item", (__L2 ? __L2(h_m_f1_b) : runtime.macro("NAME", h_m_f1_b))));
        (__L3 ? __L3((__L2 ? __L2(h_m_f2v_a) : runtime.macro("NAME", h_m_f2v_a))) : runtime.macro("save_item", (__L2 ? __L2(h_m_f2v_a) : runtime.macro("NAME", h_m_f2v_a))));
        (__L3 ? __L3((__L2 ? __L2(h_m_f2v_b) : runtime.macro("NAME", h_m_f2v_b))) : runtime.macro("save_item", (__L2 ? __L2(h_m_f2v_b) : runtime.macro("NAME", h_m_f2v_b))));
        (__L3 ? __L3((__L2 ? __L2(h_m_f2n_a) : runtime.macro("NAME", h_m_f2n_a))) : runtime.macro("save_item", (__L2 ? __L2(h_m_f2n_a) : runtime.macro("NAME", h_m_f2n_a))));
        (__L3 ? __L3((__L2 ? __L2(h_m_f2n_b) : runtime.macro("NAME", h_m_f2n_b))) : runtime.macro("save_item", (__L2 ? __L2(h_m_f2n_b) : runtime.macro("NAME", h_m_f2n_b))));
        (__L3 ? __L3((__L2 ? __L2(h_m_f3_a) : runtime.macro("NAME", h_m_f3_a))) : runtime.macro("save_item", (__L2 ? __L2(h_m_f3_a) : runtime.macro("NAME", h_m_f3_a))));
        (__L3 ? __L3((__L2 ? __L2(h_m_f3_b) : runtime.macro("NAME", h_m_f3_b))) : runtime.macro("save_item", (__L2 ? __L2(h_m_f3_b) : runtime.macro("NAME", h_m_f3_b))));
        (__L3 ? __L3((__L2 ? __L2(h_m_f4_a) : runtime.macro("NAME", h_m_f4_a))) : runtime.macro("save_item", (__L2 ? __L2(h_m_f4_a) : runtime.macro("NAME", h_m_f4_a))));
        (__L3 ? __L3((__L2 ? __L2(h_m_f4_b) : runtime.macro("NAME", h_m_f4_b))) : runtime.macro("save_item", (__L2 ? __L2(h_m_f4_b) : runtime.macro("NAME", h_m_f4_b))));
        (__L3 ? __L3((__L2 ? __L2(h_m_fx_a) : runtime.macro("NAME", h_m_fx_a))) : runtime.macro("save_item", (__L2 ? __L2(h_m_fx_a) : runtime.macro("NAME", h_m_fx_a))));
        (__L3 ? __L3((__L2 ? __L2(h_m_fx_b) : runtime.macro("NAME", h_m_fx_b))) : runtime.macro("save_item", (__L2 ? __L2(h_m_fx_b) : runtime.macro("NAME", h_m_fx_b))));
        (__L3 ? __L3((__L2 ? __L2(h_m_fn_a) : runtime.macro("NAME", h_m_fn_a))) : runtime.macro("save_item", (__L2 ? __L2(h_m_fn_a) : runtime.macro("NAME", h_m_fn_a))));
        (__L3 ? __L3((__L2 ? __L2(h_m_fn_b) : runtime.macro("NAME", h_m_fn_b))) : runtime.macro("save_item", (__L2 ? __L2(h_m_fn_b) : runtime.macro("NAME", h_m_fn_b))));
    }
    function method_device_reset(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_ar_cb"];
        const h_m_voice_1 = members.m_voice_1 ?? 0;
        const h_m_voice_2 = members.m_voice_2 ?? 0;
        const h_m_voice_3 = members.m_voice_3 ?? 0;
        const h_m_noise_1 = members.m_noise_1 ?? 0;
        const h_m_noise_2 = members.m_noise_2 ?? 0;
        const h_m_noise_3 = members.m_noise_3 ?? 0;
        const h_m_noise_4 = members.m_noise_4 ?? 0;
        const h_m_vn_1 = members.m_vn_1 ?? 0;
        const h_m_vn_2 = members.m_vn_2 ?? 0;
        const h_m_vn_3 = members.m_vn_3 ?? 0;
        const h_m_vn_4 = members.m_vn_4 ?? 0;
        const h_m_vn_5 = members.m_vn_5 ?? 0;
        const h_m_vn_6 = members.m_vn_6 ?? 0;
        members.m_phone = ((63) & 0xff);
        members.m_inflection = ((0) & 0xff);
        members.m_ar_state = ((1) ? 1 : 0);
        (__L0 ? __L0(Number((members.m_ar_state ?? 0))) : typeof members.m_ar_cb === 'function' ? members.m_ar_cb((members.m_ar_state ?? 0)) : runtime.invoke("m_ar_cb", (members.m_ar_state ?? 0)));
        members.m_sample_count = ((0) >>> 0);
        method_phone_commit(runtime);
        members.m_cur_fa = (((members.m_cur_fc = (((members.m_cur_va = ((0) & 0xff))) & 0xff))) & 0xff);
        members.m_cur_f1 = (((members.m_cur_f2 = (((members.m_cur_f2q = (((members.m_cur_f3 = ((0) & 0xff))) & 0xff))) & 0xff))) & 0xff);
        method_filters_commit(runtime, 1);
        members.m_pitch = ((0) & 0xff);
        members.m_closure = ((0) & 0xff);
        members.m_update_counter = ((0) & 0xff);
        members.m_cur_closure = ((1) ? 1 : 0);
        members.m_noise = ((0) & 0xffff);
        members.m_cur_noise = ((0) ? 1 : 0);
        cppMemset(runtime, h_m_voice_1, 0, 32);
        cppMemset(runtime, h_m_voice_2, 0, 32);
        cppMemset(runtime, h_m_voice_3, 0, 32);
        cppMemset(runtime, h_m_noise_1, 0, 24);
        cppMemset(runtime, h_m_noise_2, 0, 24);
        cppMemset(runtime, h_m_noise_3, 0, 16);
        cppMemset(runtime, h_m_noise_4, 0, 16);
        cppMemset(runtime, h_m_vn_1, 0, 32);
        cppMemset(runtime, h_m_vn_2, 0, 32);
        cppMemset(runtime, h_m_vn_3, 0, 32);
        cppMemset(runtime, h_m_vn_4, 0, 32);
        cppMemset(runtime, h_m_vn_5, 0, 16);
        cppMemset(runtime, h_m_vn_6, 0, 16);
    }
    function method_phone_commit(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_rom = members.m_rom ?? 0;
        members.m_phonetick = ((0) & 0xffff);
        members.m_ticks = ((0) & 0xff);
        for (let i = ((0) | 0); (((i) < (64)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            let val = runtime.readIndex(runtime.packedView((__t0 = __deref_phone_commit(runtime, h_m_rom), typeof __t0.base === 'function' ? __t0.base() : typeof __t0.base === 'number' || typeof __t0.base === 'boolean' ? __t0.base : runtime.container(h_m_rom, "base")), 'u64'), i);
            if (((Number((members.m_phone ?? 0)) === Number(runtime.wide("&", runtime.wide(">>", val, 56), 63))) ? 1 : 0)) {
                members.m_rom_f1 = ((runtime.bitswap(val, 0, 7, 14, 21)) & 0xff);
                members.m_rom_va = ((runtime.bitswap(val, 1, 8, 15, 22)) & 0xff);
                members.m_rom_f2 = ((runtime.bitswap(val, 2, 9, 16, 23)) & 0xff);
                members.m_rom_fc = ((runtime.bitswap(val, 3, 10, 17, 24)) & 0xff);
                members.m_rom_f2q = ((runtime.bitswap(val, 4, 11, 18, 25)) & 0xff);
                members.m_rom_f3 = ((runtime.bitswap(val, 5, 12, 19, 26)) & 0xff);
                members.m_rom_fa = ((runtime.bitswap(val, 6, 13, 20, 27)) & 0xff);
                members.m_rom_cld = ((runtime.bitswap(val, 34, 32, 30, 28)) & 0xff);
                members.m_rom_vd = ((runtime.bitswap(val, 35, 33, 31, 29)) & 0xff);
                members.m_rom_closure = ((runtime.bitswap(val, 36)) ? 1 : 0);
                members.m_rom_duration = ((runtime.bitswap((~val), 37, 38, 39, 40, 41, 42, 43)) & 0xff);
                members.m_rom_pause = (((((((((members.m_phone ?? 0)) === (3)) ? 1 : 0)) || (((((members.m_phone ?? 0)) === (62)) ? 1 : 0))) ? 1 : 0)) ? 1 : 0);
                0;
                if (((((members.m_rom_cld ?? 0)) === (0)) ? 1 : 0)) {
                    members.m_cur_closure = (((members.m_rom_closure ?? 0)) ? 1 : 0);
                }
                return;
            }
        }
    }
    function __deref_phone_commit(runtime, p) {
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
    function method_device_clock_changed(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["clock"], __L1 = __l["attotime::from_ticks"];
        let __t0, __t1, __t2;
        const h_m_timer = members.m_timer ?? 0;
        let newfreq = (((__L0 ? __L0() : runtime.macro("clock"))) >>> 0);
        if ((((newfreq) !== ((members.m_mainclock ?? 0))) ? 1 : 0)) {
            (__t0 = __deref_device_clock_changed(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
            if ((((typeof (__t1 = __deref_device_clock_changed(runtime, h_m_timer), typeof __t1.expire === 'function' ? __t1.expire() : typeof __t1.expire === 'number' || typeof __t1.expire === 'boolean' ? __t1.expire : runtime.container(h_m_timer, "expire")) === 'number' ? (((__t1 = __deref_device_clock_changed(runtime, h_m_timer), typeof __t1.expire === 'function' ? __t1.expire() : typeof __t1.expire === 'number' || typeof __t1.expire === 'boolean' ? __t1.expire : runtime.container(h_m_timer, "expire"))) === Infinity ? 1 : 0) : (__deref_device_clock_changed(runtime, (__t1 = __deref_device_clock_changed(runtime, h_m_timer), typeof __t1.expire === 'function' ? __t1.expire() : typeof __t1.expire === 'number' || typeof __t1.expire === 'boolean' ? __t1.expire : runtime.container(h_m_timer, "expire"))).is_never?.() ?? 0))) ? 0 : 1)) {
                let remaining = (typeof (__t2 = __deref_device_clock_changed(runtime, h_m_timer), typeof __t2.remaining === 'function' ? __t2.remaining() : typeof __t2.remaining === 'number' || typeof __t2.remaining === 'boolean' ? __t2.remaining : runtime.container(h_m_timer, "remaining")) === 'number' ? runtime.attotime((__t2 = __deref_device_clock_changed(runtime, h_m_timer), typeof __t2.remaining === 'function' ? __t2.remaining() : typeof __t2.remaining === 'number' || typeof __t2.remaining === 'boolean' ? __t2.remaining : runtime.container(h_m_timer, "remaining")), "as_ticks", (members.m_mainclock ?? 0)) : (__deref_device_clock_changed(runtime, (__t2 = __deref_device_clock_changed(runtime, h_m_timer), typeof __t2.remaining === 'function' ? __t2.remaining() : typeof __t2.remaining === 'number' || typeof __t2.remaining === 'boolean' ? __t2.remaining : runtime.container(h_m_timer, "remaining"))).as_ticks?.((members.m_mainclock ?? 0)) ?? 0));
                (__deref_device_clock_changed(runtime, h_m_timer).adjust?.((__L1 ? __L1(remaining, newfreq) : runtime.macro("attotime::from_ticks", remaining, newfreq))) ?? 0);
            }
            members.m_mainclock = ((newfreq) >>> 0);
            members.m_sclock = (((members.m_mainclock ?? 0)) / (18));
            members.m_cclock = (((members.m_mainclock ?? 0)) / (36));
            (__deref_device_clock_changed(runtime, members.m_stream).set_sample_rate?.((members.m_sclock ?? 0)) ?? 0);
            method_filters_commit(runtime, 1);
        }
    }
    function __deref_device_clock_changed(runtime, p) {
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
    function method_interpolate(runtime, reg, target) {
        const members = runtime.members;
        target = ((target) & 0xff);
        reg = ((__add_interpolate(runtime, runtime.subtract(reg, __shr_interpolate(runtime, reg, 3)), ((target) << (1)))) & 0xff);
        return reg;
    }
    function __add_interpolate(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __shr_interpolate(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number') {
            if (a < 0)
                return a >> b;
            if (a <= 0xffffffff)
                return a >>> b;
            return Math.floor(a / 2 ** b);
        }
        return runtime.shiftRight(a, b);
    }
    function method_phone_tick(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["attotime::from_ticks"], __L1 = __l["m_ar_cb"];
        let __t0;
        const h_m_timer = members.m_timer ?? 0;
        (__t0 = __deref_phone_tick(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
        switch (param) {
            case 0:
                {
                    method_phone_commit(runtime);
                    (__deref_phone_tick(runtime, h_m_timer).adjust?.((__L0 ? __L0(((((((((16) * ((((((members.m_rom_duration ?? 0)) * (4))) + (1))))) * (4))) * (9))) + (2)), (members.m_mainclock ?? 0)) : runtime.macro("attotime::from_ticks", ((((((((16) * ((((((members.m_rom_duration ?? 0)) * (4))) + (1))))) * (4))) * (9))) + (2)), (members.m_mainclock ?? 0))), 1) ?? 0);
                    break;
                }
            case 1:
                {
                    members.m_ar_state = ((1) ? 1 : 0);
                    break;
                }
        }
        (__L1 ? __L1(Number((members.m_ar_state ?? 0))) : typeof members.m_ar_cb === 'function' ? members.m_ar_cb((members.m_ar_state ?? 0)) : runtime.invoke("m_ar_cb", (members.m_ar_state ?? 0)));
    }
    function __deref_phone_tick(runtime, p) {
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
    function method_ar_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_ar_callback(runtime, members.m_ar_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_ar_cb, "bind"));
    }
    function __deref_ar_callback(runtime, p) {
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
    function method_request(runtime) {
        const members = runtime.members;
        let __t0;
        (__t0 = __deref_request(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
        return (((members.m_ar_state ?? 0)) | 0);
    }
    function __deref_request(runtime, p) {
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
    function method_votrax_sc01_device__ar_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_votrax_sc01_device__ar_callback(runtime, members.m_ar_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_ar_cb, "bind"));
    }
    function __deref_votrax_sc01_device__ar_callback(runtime, p) {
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
    function method_votrax_sc01_device__request(runtime) {
        const members = runtime.members;
        let __t0;
        (__t0 = __deref_votrax_sc01_device__request(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
        return (((members.m_ar_state ?? 0)) | 0);
    }
    function __deref_votrax_sc01_device__request(runtime, p) {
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
    function method_votrax_sc01_device__bits_to_caps(runtime, value, caps_values) {
        const members = runtime.members;
        let total = 0;
        for (let __range0 = caps_values, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
            const __range0_item = runtime.readIndex(__range0, __range0_index);
            if (((value) & (1))) {
                total = ((total) + (__range0_item));
            }
            value = ((((value) >>> (1))) >>> 0);
        }
        return total;
    }
    function method_votrax_sc01_device__shift_hist(runtime, val, hist_array) {
        const members = runtime.members;
        for (let i = ((runtime.subtract(((hist_array)?.length ?? 0), 1)) >>> 0); (((i) > (0)) ? 1 : 0); i = ((((i) - (1))) >>> 0)) {
            runtime.writeIndex(hist_array, i, runtime.readIndex(hist_array, ((i) - (1))));
        }
        runtime.writeIndex(hist_array, 0, val);
    }
    function method_votrax_sc01_device__apply_filter(runtime, x, y, a, b) {
        const members = runtime.members;
        let total = 0;
        for (let i = ((0) >>> 0); ((Number(i) < Number(((a)?.length ?? 0))) ? 1 : 0); i = ((((i) + (1))) >>> 0)) {
            total = ((total) + (((runtime.readIndex(x, i)) * (runtime.readIndex(a, i)))));
        }
        for (let i = ((1) >>> 0); ((Number(i) < Number(((b)?.length ?? 0))) ? 1 : 0); i = ((((i) + (1))) >>> 0)) {
            total = ((total) - (((runtime.readIndex(y, ((i) - (1)))) * (runtime.readIndex(b, i)))));
        }
        return ((total) / (runtime.readIndex(b, 0)));
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "write": method_write,
        "inflection_w": method_inflection_w,
        "sound_stream_update": method_sound_stream_update,
        "chip_update": method_chip_update,
        "filters_commit": method_filters_commit,
        "build_standard_filter": method_build_standard_filter,
        "bits_to_caps": method_bits_to_caps,
        "build_injection_filter": method_build_injection_filter,
        "build_lowpass_filter": method_build_lowpass_filter,
        "build_noise_shaper_filter": method_build_noise_shaper_filter,
        "analog_calc": method_analog_calc,
        "shift_hist": method_shift_hist,
        "apply_filter": method_apply_filter,
        "device_start": method_device_start,
        "device_reset": method_device_reset,
        "phone_commit": method_phone_commit,
        "device_clock_changed": method_device_clock_changed,
        "phone_tick": method_phone_tick,
        "ar_callback": method_ar_callback,
        "request": method_request,
        "votrax_sc01_device::ar_callback": method_votrax_sc01_device__ar_callback,
        "votrax_sc01_device::request": method_votrax_sc01_device__request,
        "votrax_sc01_device::bits_to_caps": method_votrax_sc01_device__bits_to_caps,
        "votrax_sc01_device::shift_hist": method_votrax_sc01_device__shift_hist,
        "votrax_sc01_device::apply_filter": method_votrax_sc01_device__apply_filter
    };
    Object.defineProperty(__methodTable, Symbol.for('mamekit.referenceMethods'), { value: {
            "interpolate": { call: method_interpolate, lvalues: [], returned: 0, arity: 2 }
        } });
    return __methodTable;
})();
definition.compiledMethodLinks = ["NAME", "attotime::from_ticks", "clock", "m_ar_cb", "save_item", "stream_alloc"];
export const device = definition;
export default device;
