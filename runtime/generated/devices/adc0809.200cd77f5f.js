import deviceData from './adc0809.device.ir.json' with { type: 'json' };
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
    function method_data_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_eoc_ff_cb"];
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            if (0) {
                0;
            }
            (__L2 ? __L2(Number(0)) : typeof members.m_eoc_ff_cb === 'function' ? members.m_eoc_ff_cb(0) : runtime.invoke("m_eoc_ff_cb", 0));
        }
        return (((members.m_sar ?? 0)) & 0xff);
    }
    function method_address_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_address = ((((data) & (7))) | 0);
    }
    function method_start_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["clock"], __L1 = __l["attotime::from_hz"];
        const h_m_cycle_timer = members.m_cycle_timer ?? 0;
        if (((((members.m_start ?? 0)) === (state)) ? 1 : 0)) {
            return;
        }
        if ((((state) && ((((members.m_start ?? 0)) ? 0 : 1))) ? 1 : 0)) {
            members.m_state = 1;
            (__deref_start_w(runtime, h_m_cycle_timer).adjust?.((__L1 ? __L1((__L0 ? __L0() : runtime.macro("clock"))) : runtime.macro("attotime::from_hz", (__L0 ? __L0() : runtime.macro("clock"))))) ?? 0);
        }
        else {
            if ((((((state) ? 0 : 1)) && ((members.m_start ?? 0))) ? 1 : 0)) {
                (__deref_start_w(runtime, h_m_cycle_timer).adjust?.((__L1 ? __L1((__L0 ? __L0() : runtime.macro("clock"))) : runtime.macro("attotime::from_hz", (__L0 ? __L0() : runtime.macro("clock"))))) ?? 0);
            }
        }
        members.m_start = ((state) | 0);
    }
    function __deref_start_w(runtime, p) {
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
    function method_eoc_r(runtime) {
        const members = runtime.members;
        return (((members.m_eoc ?? 0)) | 0);
    }
    function method_address_offset_start_w(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        if (0) {
            0;
        }
        method_start_w(runtime, 1);
        method_address_w(runtime, offset);
        method_start_w(runtime, 0);
    }
    function method_address_data_start_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        if (0) {
            0;
        }
        method_start_w(runtime, 1);
        method_address_w(runtime, data);
        method_start_w(runtime, 0);
    }
    function method_update_state(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_eoc_cb"], __L1 = __l["clock"], __L2 = __l["attotime::from_ticks"], __L3 = __l["attotime::from_hz"], __L4 = __l["m_eoc_ff_cb"];
        const h_m_cycle_timer = members.m_cycle_timer ?? 0;
        switch ((members.m_state ?? 0)) {
            case 0:
                {
                    (__deref_update_state(runtime, h_m_cycle_timer).adjust?.(Infinity) ?? 0);
                    return;
                }
            case 2:
                {
                    members.m_state = 3;
                    members.m_sar = ((runtime.readIndex((members.m_in_cb ?? 0), (members.m_address ?? 0))(0)) & 0xff);
                    members.m_eoc = ((0) ? 1 : 0);
                    (__L0 ? __L0(Number((members.m_eoc ?? 0))) : typeof members.m_eoc_cb === 'function' ? members.m_eoc_cb((members.m_eoc ?? 0)) : runtime.invoke("m_eoc_cb", (members.m_eoc ?? 0)));
                    (__deref_update_state(runtime, h_m_cycle_timer).adjust?.((__L2 ? __L2(64, (__L1 ? __L1() : runtime.macro("clock"))) : runtime.macro("attotime::from_ticks", 64, (__L1 ? __L1() : runtime.macro("clock"))))) ?? 0);
                    return;
                }
            case 1:
                {
                    members.m_state = 2;
                    (__deref_update_state(runtime, h_m_cycle_timer).adjust?.((__L3 ? __L3((__L1 ? __L1() : runtime.macro("clock"))) : runtime.macro("attotime::from_hz", (__L1 ? __L1() : runtime.macro("clock"))))) ?? 0);
                    return;
                }
            case 3:
                {
                    members.m_state = 0;
                    let start_sar = (((members.m_sar ?? 0)) & 0xff);
                    members.m_sar = ((runtime.readIndex((members.m_in_cb ?? 0), (members.m_address ?? 0))(0)) & 0xff);
                    members.m_eoc = ((1) ? 1 : 0);
                    (__L0 ? __L0(Number((members.m_eoc ?? 0))) : typeof members.m_eoc_cb === 'function' ? members.m_eoc_cb((members.m_eoc ?? 0)) : runtime.invoke("m_eoc_cb", (members.m_eoc ?? 0)));
                    (__L4 ? __L4(Number(1)) : typeof members.m_eoc_ff_cb === 'function' ? members.m_eoc_ff_cb(1) : runtime.invoke("m_eoc_ff_cb", 1));
                    if (0) {
                        0;
                    }
                    if (((((members.m_sar ?? 0)) !== (start_sar)) ? 1 : 0)) {
                        0;
                    }
                    (__deref_update_state(runtime, h_m_cycle_timer).adjust?.(Infinity) ?? 0);
                    break;
                }
        }
    }
    function __deref_update_state(runtime, p) {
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
    function method_eoc_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_eoc_callback(runtime, members.m_eoc_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_eoc_cb, "bind"));
    }
    function __deref_eoc_callback(runtime, p) {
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
    function method_eoc_ff_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_eoc_ff_callback(runtime, members.m_eoc_ff_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_eoc_ff_cb, "bind"));
    }
    function __deref_eoc_ff_callback(runtime, p) {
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
    function method_in_callback_0(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_in_callback_0(runtime, runtime.readIndex((members.m_in_cb ?? 0), 0)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_cb ?? 0), 0), "bind"));
    }
    function __deref_in_callback_0(runtime, p) {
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
    function method_in_callback_1(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_in_callback_1(runtime, runtime.readIndex((members.m_in_cb ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_cb ?? 0), 1), "bind"));
    }
    function __deref_in_callback_1(runtime, p) {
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
    function method_in_callback_2(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_in_callback_2(runtime, runtime.readIndex((members.m_in_cb ?? 0), 2)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_cb ?? 0), 2), "bind"));
    }
    function __deref_in_callback_2(runtime, p) {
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
    function method_in_callback_3(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_in_callback_3(runtime, runtime.readIndex((members.m_in_cb ?? 0), 3)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_cb ?? 0), 3), "bind"));
    }
    function __deref_in_callback_3(runtime, p) {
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
    function method_adc0808_device__eoc_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_adc0808_device__eoc_callback(runtime, members.m_eoc_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_eoc_cb, "bind"));
    }
    function __deref_adc0808_device__eoc_callback(runtime, p) {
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
    function method_adc0808_device__eoc_ff_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_adc0808_device__eoc_ff_callback(runtime, members.m_eoc_ff_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_eoc_ff_cb, "bind"));
    }
    function __deref_adc0808_device__eoc_ff_callback(runtime, p) {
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
    function method_adc0808_device__in_callback_0(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_adc0808_device__in_callback_0(runtime, runtime.readIndex((members.m_in_cb ?? 0), 0)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_cb ?? 0), 0), "bind"));
    }
    function __deref_adc0808_device__in_callback_0(runtime, p) {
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
    function method_adc0808_device__in_callback_1(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_adc0808_device__in_callback_1(runtime, runtime.readIndex((members.m_in_cb ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_cb ?? 0), 1), "bind"));
    }
    function __deref_adc0808_device__in_callback_1(runtime, p) {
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
    function method_adc0808_device__in_callback_2(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_adc0808_device__in_callback_2(runtime, runtime.readIndex((members.m_in_cb ?? 0), 2)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_cb ?? 0), 2), "bind"));
    }
    function __deref_adc0808_device__in_callback_2(runtime, p) {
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
    function method_adc0808_device__in_callback_3(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_adc0808_device__in_callback_3(runtime, runtime.readIndex((members.m_in_cb ?? 0), 3)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_cb ?? 0), 3), "bind"));
    }
    function __deref_adc0808_device__in_callback_3(runtime, p) {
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
        "data_r": method_data_r,
        "address_w": method_address_w,
        "start_w": method_start_w,
        "eoc_r": method_eoc_r,
        "address_offset_start_w": method_address_offset_start_w,
        "address_data_start_w": method_address_data_start_w,
        "update_state": method_update_state,
        "eoc_callback": method_eoc_callback,
        "eoc_ff_callback": method_eoc_ff_callback,
        "in_callback_0": method_in_callback_0,
        "in_callback_1": method_in_callback_1,
        "in_callback_2": method_in_callback_2,
        "in_callback_3": method_in_callback_3,
        "adc0808_device::eoc_callback": method_adc0808_device__eoc_callback,
        "adc0808_device::eoc_ff_callback": method_adc0808_device__eoc_ff_callback,
        "adc0808_device::in_callback_0": method_adc0808_device__in_callback_0,
        "adc0808_device::in_callback_1": method_adc0808_device__in_callback_1,
        "adc0808_device::in_callback_2": method_adc0808_device__in_callback_2,
        "adc0808_device::in_callback_3": method_adc0808_device__in_callback_3
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["attotime::from_hz", "attotime::from_ticks", "clock", "m_eoc_cb", "m_eoc_ff_cb", "machine", "machine().side_effects_disabled"];
export const device = definition;
export default device;
