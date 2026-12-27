import deviceData from './z80pio.device.ir.json' with { type: 'json' };
const definition = deviceData;
let __alloc_0;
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
    function method_z80daisy_irq_ack(runtime) {
        const members = runtime.members;
        const h_m_port = members.m_port ?? 0;
        for (let index = ((0) | 0); (((index) < (2)) ? 1 : 0); index = ((((index) + (1))) | 0)) {
            let port = h_m_port[index];
            if (port.m_ip) {
                if (0) {
                    0;
                }
                port.m_ip = 0;
                port.m_ius = 1;
                method_check_interrupts(runtime);
                return ((port.m_vector) | 0);
            }
        }
        return ((0) | 0);
    }
    function method_check_interrupts(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_out_int_cb"];
        const h_m_port = members.m_port ?? 0;
        let state = ((0) | 0);
        let ius = (((((h_m_port[0].$members.m_ius) || (h_m_port[1].$members.m_ius)) ? 1 : 0)) ? 1 : 0);
        for (let index = ((0) | 0); (((index) < (2)) ? 1 : 0); index = ((((index) + (1))) | 0)) {
            if (0) {
                0;
            }
            if (((((((((ius) ? 0 : 1)) && (h_m_port[index].$members.m_ie)) ? 1 : 0)) && (h_m_port[index].$members.m_ip)) ? 1 : 0)) {
                state = ((1) | 0);
            }
        }
        if (0) {
            0;
        }
        (__L0 ? __L0(Number(state)) : typeof members.m_out_int_cb === 'function' ? members.m_out_int_cb(state) : runtime.invoke("m_out_int_cb", state));
    }
    function method_z80daisy_irq_reti(runtime) {
        const members = runtime.members;
        const h_m_port = members.m_port ?? 0;
        for (let index = ((0) | 0); (((index) < (2)) ? 1 : 0); index = ((((index) + (1))) | 0)) {
            let port = h_m_port[index];
            if (port.m_ius) {
                if (0) {
                    0;
                }
                port.m_ius = 0;
                method_check_interrupts(runtime);
                return;
            }
        }
    }
    function method_read(runtime, offset) {
        const members = runtime.members;
        let index = (((((offset) >>> (0)) & 1)) | 0);
        return (((((((offset) >>> (1)) & 1)) ? (method_control_read(runtime)) : (method_data_read(runtime, index)))) & 0xff);
    }
    function method_control_read(runtime) {
        const members = runtime.members;
        const h_m_port = members.m_port ?? 0;
        return ((((((h_m_port[0].$members.m_icw) & (192))) | (__shr_control_read(runtime, h_m_port[1].$members.m_icw, 4)))) & 0xff);
    }
    function __shr_control_read(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number') {
            if (a < 0)
                return a >> b;
            if (a <= 0xffffffff)
                return a >>> b;
            return Math.floor(a / 2 ** b);
        }
        return runtime.shiftRight(a, b);
    }
    function method_data_read(runtime, offset) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_port = members.m_port ?? 0;
        return ((((__t0 = h_m_port[((offset) & (1))], __t1 = __t0.$d?.data_read) ? (__t1(__t0.$c) ?? 0) : (__t0.data_read?.() ?? 0))) & 0xff);
    }
    function method_write(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let index = (((((offset) >>> (0)) & 1)) | 0);
        if ((((offset) >>> (1)) & 1)) {
            method_control_write(runtime, index, data);
        }
        else {
            method_data_write(runtime, index, data);
        }
    }
    function method_control_write(runtime, offset, data) {
        const members = runtime.members;
        let __t0, __t1;
        data = ((data) & 0xff);
        const h_m_port = members.m_port ?? 0;
        ((__t0 = h_m_port[((offset) & (1))], __t1 = __t0.$d?.control_write) ? (__t1(__t0.$c, data) ?? 0) : (__t0.control_write?.(data) ?? 0));
    }
    function method_data_write(runtime, offset, data) {
        const members = runtime.members;
        let __t0, __t1;
        data = ((data) & 0xff);
        const h_m_port = members.m_port ?? 0;
        ((__t0 = h_m_port[((offset) & (1))], __t1 = __t0.$d?.data_write) ? (__t1(__t0.$c, data) ?? 0) : (__t0.data_write?.(data) ?? 0));
    }
    function method_read_alt(runtime, offset) {
        const members = runtime.members;
        let index = (((((offset) >>> (1)) & 1)) | 0);
        return (((((((offset) >>> (0)) & 1)) ? (method_control_read(runtime)) : (method_data_read(runtime, index)))) & 0xff);
    }
    function method_write_alt(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let index = (((((offset) >>> (1)) & 1)) | 0);
        if ((((offset) >>> (0)) & 1)) {
            method_control_write(runtime, index, data);
        }
        else {
            method_data_write(runtime, index, data);
        }
    }
    function method_out_int_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_int_callback(runtime, members.m_out_int_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_int_cb, "bind"));
    }
    function __deref_out_int_callback(runtime, p) {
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
    function method_in_pa_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_in_pa_callback(runtime, members.m_in_pa_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_pa_cb, "bind"));
    }
    function __deref_in_pa_callback(runtime, p) {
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
    function method_out_pa_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_pa_callback(runtime, members.m_out_pa_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_pa_cb, "bind"));
    }
    function __deref_out_pa_callback(runtime, p) {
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
    function method_out_ardy_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_ardy_callback(runtime, members.m_out_ardy_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_ardy_cb, "bind"));
    }
    function __deref_out_ardy_callback(runtime, p) {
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
    function method_in_pb_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_in_pb_callback(runtime, members.m_in_pb_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_pb_cb, "bind"));
    }
    function __deref_in_pb_callback(runtime, p) {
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
    function method_out_pb_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_pb_callback(runtime, members.m_out_pb_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_pb_cb, "bind"));
    }
    function __deref_out_pb_callback(runtime, p) {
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
    function method_out_brdy_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_brdy_callback(runtime, members.m_out_brdy_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_brdy_cb, "bind"));
    }
    function __deref_out_brdy_callback(runtime, p) {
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
    function method_rdy(runtime, which) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_port = members.m_port ?? 0;
        return ((((__t0 = h_m_port[which], __t1 = __t0.$d?.rdy) ? (__t1(__t0.$c) ?? 0) : (__t0.rdy?.() ?? 0))) | 0);
    }
    function method_rdy_a(runtime) {
        const members = runtime.members;
        return ((method_rdy(runtime, 0)) | 0);
    }
    function method_rdy_b(runtime) {
        const members = runtime.members;
        return ((method_rdy(runtime, 1)) | 0);
    }
    function method_strobe_a(runtime, state) {
        const members = runtime.members;
        method_strobe(runtime, 0, state);
    }
    function method_strobe(runtime, which, state) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_port = members.m_port ?? 0;
        ((__t0 = h_m_port[which], __t1 = __t0.$d?.strobe) ? (__t1(__t0.$c, state) ?? 0) : (__t0.strobe?.(state) ?? 0));
    }
    function method_strobe_b(runtime, state) {
        const members = runtime.members;
        method_strobe(runtime, 1, state);
    }
    function method_control_a_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_control_write(runtime, 0, data);
    }
    function method_control_b_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_control_write(runtime, 1, data);
    }
    function method_data_a_read(runtime) {
        const members = runtime.members;
        return ((method_data_read(runtime, 0)) & 0xff);
    }
    function method_data_b_read(runtime) {
        const members = runtime.members;
        return ((method_data_read(runtime, 1)) & 0xff);
    }
    function method_data_a_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_data_write(runtime, 0, data);
    }
    function method_data_b_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_data_write(runtime, 1, data);
    }
    function method_port_read(runtime, offset) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_port = members.m_port ?? 0;
        return ((((__t0 = h_m_port[((offset) & (1))], __t1 = __t0.$d?.read) ? (__t1(__t0.$c) ?? 0) : (__t0.read?.() ?? 0))) & 0xff);
    }
    function method_port_a_read(runtime) {
        const members = runtime.members;
        return ((method_port_read(runtime, 0)) & 0xff);
    }
    function method_port_b_read(runtime) {
        const members = runtime.members;
        return ((method_port_read(runtime, 1)) & 0xff);
    }
    function method_port_a_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_port_write__2(runtime, 0, data);
    }
    function method_port_write__2(runtime, offset, data) {
        const members = runtime.members;
        let __t0, __t1;
        data = ((data) & 0xff);
        const h_m_port = members.m_port ?? 0;
        ((__t0 = h_m_port[((offset) & (1))], __t1 = __t0.$d?.write) ? (__t1(__t0.$c, data) ?? 0) : (__t0.write?.(data) ?? 0));
    }
    function method_port_b_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_port_write__2(runtime, 1, data);
    }
    function method_pa0_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 0, state);
    }
    function method_port_write__3(runtime, offset, bit, state) {
        const members = runtime.members;
        const h_m_port = members.m_port ?? 0;
        method_port_write__2(runtime, offset, ((((h_m_port[((offset) & (1))].$members.m_input) & ((~((1) << (bit)))))) | (((state) << (bit)))));
    }
    function method_pa1_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 1, state);
    }
    function method_pa2_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 2, state);
    }
    function method_pa3_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 3, state);
    }
    function method_pa4_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 4, state);
    }
    function method_pa5_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 5, state);
    }
    function method_pa6_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 6, state);
    }
    function method_pa7_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 7, state);
    }
    function method_pb0_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 0, state);
    }
    function method_pb1_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 1, state);
    }
    function method_pb2_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 2, state);
    }
    function method_pb3_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 3, state);
    }
    function method_pb4_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 4, state);
    }
    function method_pb5_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 5, state);
    }
    function method_pb6_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 6, state);
    }
    function method_pb7_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 7, state);
    }
    function method_z80pio_device__out_int_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_z80pio_device__out_int_callback(runtime, members.m_out_int_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_int_cb, "bind"));
    }
    function __deref_z80pio_device__out_int_callback(runtime, p) {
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
    function method_z80pio_device__in_pa_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_z80pio_device__in_pa_callback(runtime, members.m_in_pa_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_pa_cb, "bind"));
    }
    function __deref_z80pio_device__in_pa_callback(runtime, p) {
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
    function method_z80pio_device__out_pa_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_z80pio_device__out_pa_callback(runtime, members.m_out_pa_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_pa_cb, "bind"));
    }
    function __deref_z80pio_device__out_pa_callback(runtime, p) {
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
    function method_z80pio_device__out_ardy_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_z80pio_device__out_ardy_callback(runtime, members.m_out_ardy_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_ardy_cb, "bind"));
    }
    function __deref_z80pio_device__out_ardy_callback(runtime, p) {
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
    function method_z80pio_device__in_pb_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_z80pio_device__in_pb_callback(runtime, members.m_in_pb_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_in_pb_cb, "bind"));
    }
    function __deref_z80pio_device__in_pb_callback(runtime, p) {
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
    function method_z80pio_device__out_pb_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_z80pio_device__out_pb_callback(runtime, members.m_out_pb_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_pb_cb, "bind"));
    }
    function __deref_z80pio_device__out_pb_callback(runtime, p) {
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
    function method_z80pio_device__out_brdy_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_z80pio_device__out_brdy_callback(runtime, members.m_out_brdy_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_brdy_cb, "bind"));
    }
    function __deref_z80pio_device__out_brdy_callback(runtime, p) {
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
    function method_z80pio_device__rdy(runtime, which) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_port = members.m_port ?? 0;
        return ((((__t0 = h_m_port[which], __t1 = __t0.$d?.rdy) ? (__t1(__t0.$c) ?? 0) : (__t0.rdy?.() ?? 0))) | 0);
    }
    function method_z80pio_device__rdy_a(runtime) {
        const members = runtime.members;
        return ((method_rdy(runtime, 0)) | 0);
    }
    function method_z80pio_device__rdy_b(runtime) {
        const members = runtime.members;
        return ((method_rdy(runtime, 1)) | 0);
    }
    function method_z80pio_device__strobe_a(runtime, state) {
        const members = runtime.members;
        method_strobe(runtime, 0, state);
    }
    function method_z80pio_device__strobe_b(runtime, state) {
        const members = runtime.members;
        method_strobe(runtime, 1, state);
    }
    function method_z80pio_device__control_write(runtime, offset, data) {
        const members = runtime.members;
        let __t0, __t1;
        data = ((data) & 0xff);
        const h_m_port = members.m_port ?? 0;
        ((__t0 = h_m_port[((offset) & (1))], __t1 = __t0.$d?.control_write) ? (__t1(__t0.$c, data) ?? 0) : (__t0.control_write?.(data) ?? 0));
    }
    function method_z80pio_device__control_a_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_control_write(runtime, 0, data);
    }
    function method_z80pio_device__control_b_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_control_write(runtime, 1, data);
    }
    function method_z80pio_device__data_read(runtime, offset) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_port = members.m_port ?? 0;
        return ((((__t0 = h_m_port[((offset) & (1))], __t1 = __t0.$d?.data_read) ? (__t1(__t0.$c) ?? 0) : (__t0.data_read?.() ?? 0))) & 0xff);
    }
    function method_z80pio_device__data_write(runtime, offset, data) {
        const members = runtime.members;
        let __t0, __t1;
        data = ((data) & 0xff);
        const h_m_port = members.m_port ?? 0;
        ((__t0 = h_m_port[((offset) & (1))], __t1 = __t0.$d?.data_write) ? (__t1(__t0.$c, data) ?? 0) : (__t0.data_write?.(data) ?? 0));
    }
    function method_z80pio_device__data_a_read(runtime) {
        const members = runtime.members;
        return ((method_data_read(runtime, 0)) & 0xff);
    }
    function method_z80pio_device__data_b_read(runtime) {
        const members = runtime.members;
        return ((method_data_read(runtime, 1)) & 0xff);
    }
    function method_z80pio_device__data_a_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_data_write(runtime, 0, data);
    }
    function method_z80pio_device__data_b_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_data_write(runtime, 1, data);
    }
    function method_z80pio_device__port_read(runtime, offset) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_port = members.m_port ?? 0;
        return ((((__t0 = h_m_port[((offset) & (1))], __t1 = __t0.$d?.read) ? (__t1(__t0.$c) ?? 0) : (__t0.read?.() ?? 0))) & 0xff);
    }
    function method_z80pio_device__port_write(runtime, offset, data) {
        const members = runtime.members;
        let __t0, __t1;
        data = ((data) & 0xff);
        const h_m_port = members.m_port ?? 0;
        ((__t0 = h_m_port[((offset) & (1))], __t1 = __t0.$d?.write) ? (__t1(__t0.$c, data) ?? 0) : (__t0.write?.(data) ?? 0));
    }
    function method_z80pio_device__port_a_read(runtime) {
        const members = runtime.members;
        return ((method_port_read(runtime, 0)) & 0xff);
    }
    function method_z80pio_device__port_b_read(runtime) {
        const members = runtime.members;
        return ((method_port_read(runtime, 1)) & 0xff);
    }
    function method_z80pio_device__port_a_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_port_write__2(runtime, 0, data);
    }
    function method_z80pio_device__port_b_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_port_write__2(runtime, 1, data);
    }
    function method_z80pio_device__pa0_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 0, state);
    }
    function method_z80pio_device__pa1_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 1, state);
    }
    function method_z80pio_device__pa2_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 2, state);
    }
    function method_z80pio_device__pa3_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 3, state);
    }
    function method_z80pio_device__pa4_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 4, state);
    }
    function method_z80pio_device__pa5_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 5, state);
    }
    function method_z80pio_device__pa6_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 6, state);
    }
    function method_z80pio_device__pa7_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 0, 7, state);
    }
    function method_z80pio_device__pb0_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 0, state);
    }
    function method_z80pio_device__pb1_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 1, state);
    }
    function method_z80pio_device__pb2_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 2, state);
    }
    function method_z80pio_device__pb3_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 3, state);
    }
    function method_z80pio_device__pb4_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 4, state);
    }
    function method_z80pio_device__pb5_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 5, state);
    }
    function method_z80pio_device__pb6_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 6, state);
    }
    function method_z80pio_device__pb7_w(runtime, state) {
        const members = runtime.members;
        method_port_write__3(runtime, 1, 7, state);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "z80daisy_irq_ack": method_z80daisy_irq_ack,
        "check_interrupts": method_check_interrupts,
        "z80daisy_irq_reti": method_z80daisy_irq_reti,
        "read": method_read,
        "control_read": method_control_read,
        "data_read": method_data_read,
        "write": method_write,
        "control_write": method_control_write,
        "data_write": method_data_write,
        "read_alt": method_read_alt,
        "write_alt": method_write_alt,
        "out_int_callback": method_out_int_callback,
        "in_pa_callback": method_in_pa_callback,
        "out_pa_callback": method_out_pa_callback,
        "out_ardy_callback": method_out_ardy_callback,
        "in_pb_callback": method_in_pb_callback,
        "out_pb_callback": method_out_pb_callback,
        "out_brdy_callback": method_out_brdy_callback,
        "rdy": method_rdy,
        "rdy_a": method_rdy_a,
        "rdy_b": method_rdy_b,
        "strobe_a": method_strobe_a,
        "strobe": method_strobe,
        "strobe_b": method_strobe_b,
        "control_a_write": method_control_a_write,
        "control_b_write": method_control_b_write,
        "data_a_read": method_data_a_read,
        "data_b_read": method_data_b_read,
        "data_a_write": method_data_a_write,
        "data_b_write": method_data_b_write,
        "port_read": method_port_read,
        "port_a_read": method_port_a_read,
        "port_b_read": method_port_b_read,
        "port_a_write": method_port_a_write,
        "port_write__2": method_port_write__2,
        "port_b_write": method_port_b_write,
        "pa0_w": method_pa0_w,
        "port_write__3": method_port_write__3,
        "pa1_w": method_pa1_w,
        "pa2_w": method_pa2_w,
        "pa3_w": method_pa3_w,
        "pa4_w": method_pa4_w,
        "pa5_w": method_pa5_w,
        "pa6_w": method_pa6_w,
        "pa7_w": method_pa7_w,
        "pb0_w": method_pb0_w,
        "pb1_w": method_pb1_w,
        "pb2_w": method_pb2_w,
        "pb3_w": method_pb3_w,
        "pb4_w": method_pb4_w,
        "pb5_w": method_pb5_w,
        "pb6_w": method_pb6_w,
        "pb7_w": method_pb7_w,
        "z80pio_device::out_int_callback": method_z80pio_device__out_int_callback,
        "z80pio_device::in_pa_callback": method_z80pio_device__in_pa_callback,
        "z80pio_device::out_pa_callback": method_z80pio_device__out_pa_callback,
        "z80pio_device::out_ardy_callback": method_z80pio_device__out_ardy_callback,
        "z80pio_device::in_pb_callback": method_z80pio_device__in_pb_callback,
        "z80pio_device::out_pb_callback": method_z80pio_device__out_pb_callback,
        "z80pio_device::out_brdy_callback": method_z80pio_device__out_brdy_callback,
        "z80pio_device::rdy": method_z80pio_device__rdy,
        "z80pio_device::rdy_a": method_z80pio_device__rdy_a,
        "z80pio_device::rdy_b": method_z80pio_device__rdy_b,
        "z80pio_device::strobe_a": method_z80pio_device__strobe_a,
        "z80pio_device::strobe_b": method_z80pio_device__strobe_b,
        "z80pio_device::control_write": method_z80pio_device__control_write,
        "z80pio_device::control_a_write": method_z80pio_device__control_a_write,
        "z80pio_device::control_b_write": method_z80pio_device__control_b_write,
        "z80pio_device::data_read": method_z80pio_device__data_read,
        "z80pio_device::data_write": method_z80pio_device__data_write,
        "z80pio_device::data_a_read": method_z80pio_device__data_a_read,
        "z80pio_device::data_b_read": method_z80pio_device__data_b_read,
        "z80pio_device::data_a_write": method_z80pio_device__data_a_write,
        "z80pio_device::data_b_write": method_z80pio_device__data_b_write,
        "z80pio_device::port_read": method_z80pio_device__port_read,
        "z80pio_device::port_write": method_z80pio_device__port_write,
        "z80pio_device::port_a_read": method_z80pio_device__port_a_read,
        "z80pio_device::port_b_read": method_z80pio_device__port_b_read,
        "z80pio_device::port_a_write": method_z80pio_device__port_a_write,
        "z80pio_device::port_b_write": method_z80pio_device__port_b_write,
        "z80pio_device::pa0_w": method_z80pio_device__pa0_w,
        "z80pio_device::pa1_w": method_z80pio_device__pa1_w,
        "z80pio_device::pa2_w": method_z80pio_device__pa2_w,
        "z80pio_device::pa3_w": method_z80pio_device__pa3_w,
        "z80pio_device::pa4_w": method_z80pio_device__pa4_w,
        "z80pio_device::pa5_w": method_z80pio_device__pa5_w,
        "z80pio_device::pa6_w": method_z80pio_device__pa6_w,
        "z80pio_device::pa7_w": method_z80pio_device__pa7_w,
        "z80pio_device::pb0_w": method_z80pio_device__pb0_w,
        "z80pio_device::pb1_w": method_z80pio_device__pb1_w,
        "z80pio_device::pb2_w": method_z80pio_device__pb2_w,
        "z80pio_device::pb3_w": method_z80pio_device__pb3_w,
        "z80pio_device::pb4_w": method_z80pio_device__pb4_w,
        "z80pio_device::pb5_w": method_z80pio_device__pb5_w,
        "z80pio_device::pb6_w": method_z80pio_device__pb6_w,
        "z80pio_device::pb7_w": method_z80pio_device__pb7_w
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["m_out_int_cb"];
__alloc_0 = definition.allocations["pio_port"].compiledMethods = (() => {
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
    function method_start(runtime, device, index) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["NAME"];
        members.m_device = device;
        members.m_index = ((index) | 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_mode ?? 0)) : runtime.macro("NAME", (members.m_mode ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_next_control_word ?? 0)) : runtime.macro("NAME", (members.m_next_control_word ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_input ?? 0)) : runtime.macro("NAME", (members.m_input ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_output ?? 0)) : runtime.macro("NAME", (members.m_output ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_ior ?? 0)) : runtime.macro("NAME", (members.m_ior ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_rdy ?? 0)) : runtime.macro("NAME", (members.m_rdy ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_stb ?? 0)) : runtime.macro("NAME", (members.m_stb ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_ie ?? 0)) : runtime.macro("NAME", (members.m_ie ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_ip ?? 0)) : runtime.macro("NAME", (members.m_ip ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_ius ?? 0)) : runtime.macro("NAME", (members.m_ius ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_icw ?? 0)) : runtime.macro("NAME", (members.m_icw ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_vector ?? 0)) : runtime.macro("NAME", (members.m_vector ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_mask ?? 0)) : runtime.macro("NAME", (members.m_mask ?? 0))), (members.m_index ?? 0)) ?? 0);
        (__deref_start(runtime, members.m_device).save_item?.((__L0 ? __L0((members.m_match ?? 0)) : runtime.macro("NAME", (members.m_match ?? 0))), (members.m_index ?? 0)) ?? 0);
    }
    function __deref_start(runtime, p) {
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
    function method_reset(runtime) {
        const members = runtime.members;
        method_set_mode(runtime, 1);
        members.m_icw = ((((members.m_icw) & (-129))) & 0xff);
        members.m_ie = ((0) ? 1 : 0);
        members.m_ip = ((0) ? 1 : 0);
        members.m_ius = ((0) ? 1 : 0);
        members.m_match = ((0) ? 1 : 0);
        members.m_ior = ((0) & 0xff);
        members.m_mask = ((255) & 0xff);
        members.m_output = ((0) & 0xff);
        method_set_rdy(runtime, 0);
    }
    function method_set_mode(runtime, mode) {
        const members = runtime.members;
        let __t0;
        switch (mode) {
            case 0:
                {
                    if (0) {
                        0;
                    }
                    if (((((members.m_index ?? 0)) === (0)) ? 1 : 0)) {
                        (__deref_set_mode(runtime, members.m_device).m_out_pa_cb?.(0, (members.m_output ?? 0)) ?? 0);
                    }
                    else {
                        (__deref_set_mode(runtime, members.m_device).m_out_pb_cb?.(0, (members.m_output ?? 0)) ?? 0);
                    }
                    method_set_rdy(runtime, 1);
                    members.m_mode = ((mode) | 0);
                    break;
                }
            case 1:
                {
                    if (0) {
                        0;
                    }
                    members.m_mode = ((mode) | 0);
                    break;
                }
            case 2:
                {
                    if (((((members.m_index ?? 0)) === (1)) ? 1 : 0)) {
                        0;
                    }
                    else {
                        if (0) {
                            0;
                        }
                        members.m_mode = ((mode) | 0);
                    }
                    break;
                }
            case 3:
                {
                    if (0) {
                        0;
                    }
                    if ((((((((members.m_index ?? 0)) === (0)) ? 1 : 0)) || (((Number((__t0 = (members.m_device ?? 0).m_port, __t0 !== null && typeof __t0 === 'object' && __t0.generatedPointer === true && __t0.path === undefined && __t0.target === undefined && (ArrayBuffer.isView(__t0.source) || Array.isArray(__t0.source)) ? (__t0.source[__t0.offset + (0)] ?? 0) : ArrayBuffer.isView(__t0) ? (__t0[0] ?? 0) : runtime.readIndex(__t0, 0)).m_mode) !== Number(2)) ? 1 : 0))) ? 1 : 0)) {
                        method_set_rdy(runtime, 0);
                    }
                    members.m_ie = ((0) ? 1 : 0);
                    method_check_interrupts(runtime);
                    members.m_match = ((0) ? 1 : 0);
                    members.m_next_control_word = ((1) | 0);
                    members.m_mode = ((mode) | 0);
                    break;
                }
        }
    }
    function __deref_set_mode(runtime, p) {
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
    function method_set_rdy(runtime, state) {
        const members = runtime.members;
        if (((Number((members.m_rdy ?? 0)) === Number(state)) ? 1 : 0)) {
            return;
        }
        if (0) {
            0;
        }
        members.m_rdy = ((state) ? 1 : 0);
        if (((((members.m_index ?? 0)) === (0)) ? 1 : 0)) {
            (__deref_set_rdy(runtime, members.m_device).m_out_ardy_cb?.(state) ?? 0);
        }
        else {
            (__deref_set_rdy(runtime, members.m_device).m_out_brdy_cb?.(state) ?? 0);
        }
    }
    function __deref_set_rdy(runtime, p) {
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
    function method_check_interrupts(runtime) {
        const members = runtime.members;
        let __t0;
        (__t0 = __deref_check_interrupts(runtime, members.m_device), typeof __t0.check_interrupts === 'function' ? __t0.check_interrupts() : typeof __t0.check_interrupts === 'number' || typeof __t0.check_interrupts === 'boolean' ? __t0.check_interrupts : runtime.container(members.m_device, "check_interrupts"));
    }
    function __deref_check_interrupts(runtime, p) {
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
    function method_trigger_interrupt(runtime) {
        const members = runtime.members;
        members.m_ip = ((1) ? 1 : 0);
        if (0) {
            0;
        }
        method_check_interrupts(runtime);
    }
    function method_strobe(runtime, state) {
        const members = runtime.members;
        let __t0, __t1;
        if (0) {
            0;
        }
        if (((Number((__t0 = (members.m_device ?? 0).m_port, __t0 !== null && typeof __t0 === 'object' && __t0.generatedPointer === true && __t0.path === undefined && __t0.target === undefined && (ArrayBuffer.isView(__t0.source) || Array.isArray(__t0.source)) ? (__t0.source[__t0.offset + (0)] ?? 0) : ArrayBuffer.isView(__t0) ? (__t0[0] ?? 0) : runtime.readIndex(__t0, 0)).m_mode) === Number(2)) ? 1 : 0)) {
            if ((members.m_rdy ?? 0)) {
                if (((((members.m_stb ?? 0)) && (((state) ? 0 : 1))) ? 1 : 0)) {
                    if (((((members.m_index ?? 0)) === (0)) ? 1 : 0)) {
                        (__deref_strobe(runtime, members.m_device).m_out_pa_cb?.(0, (members.m_output ?? 0)) ?? 0);
                    }
                    else {
                        (__t1 = (members.m_device ?? 0).m_port, __t1 !== null && typeof __t1 === 'object' && __t1.generatedPointer === true && __t1.path === undefined && __t1.target === undefined && (ArrayBuffer.isView(__t1.source) || Array.isArray(__t1.source)) ? (__t1.source[__t1.offset + (0)] ?? 0) : ArrayBuffer.isView(__t1) ? (__t1[0] ?? 0) : runtime.readIndex(__t1, 0)).m_input = (__deref_strobe(runtime, members.m_device).m_in_pa_cb?.(0) ?? 0);
                    }
                }
                else {
                    if (((((((members.m_stb ?? 0)) ? 0 : 1)) && (state)) ? 1 : 0)) {
                        method_trigger_interrupt(runtime);
                        method_set_rdy(runtime, 0);
                    }
                }
            }
        }
        else {
            switch ((members.m_mode ?? 0)) {
                case 0:
                    {
                        if ((members.m_rdy ?? 0)) {
                            if (((((((members.m_stb ?? 0)) ? 0 : 1)) && (state)) ? 1 : 0)) {
                                method_trigger_interrupt(runtime);
                                method_set_rdy(runtime, 0);
                            }
                        }
                        break;
                    }
                case 1:
                    {
                        if (((state) ? 0 : 1)) {
                            if (((((members.m_index ?? 0)) === (0)) ? 1 : 0)) {
                                members.m_input = (((__deref_strobe(runtime, members.m_device).m_in_pa_cb?.(0) ?? 0)) & 0xff);
                            }
                            else {
                                members.m_input = (((__deref_strobe(runtime, members.m_device).m_in_pb_cb?.(0) ?? 0)) & 0xff);
                            }
                        }
                        else {
                            if (((((((members.m_stb ?? 0)) ? 0 : 1)) && (state)) ? 1 : 0)) {
                                method_trigger_interrupt(runtime);
                                method_set_rdy(runtime, 0);
                            }
                        }
                        break;
                    }
            }
        }
        members.m_stb = ((state) ? 1 : 0);
    }
    function __deref_strobe(runtime, p) {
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
    function method_read(runtime) {
        const members = runtime.members;
        let data = ((255) & 0xff);
        switch ((members.m_mode ?? 0)) {
            case 0:
                {
                    data = (((members.m_output ?? 0)) & 0xff);
                    break;
                }
            case 2:
                {
                    if (((((members.m_index ?? 0)) === (0)) ? 1 : 0)) {
                        data = (((members.m_output ?? 0)) & 0xff);
                    }
                    break;
                }
            case 3:
                {
                    data = (((((members.m_ior ?? 0)) | ((((members.m_output ?? 0)) & ((((members.m_ior ?? 0)) ^ (255))))))) & 0xff);
                    break;
                }
        }
        return ((data) & 0xff);
    }
    function method_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        if (((((members.m_mode ?? 0)) === (3)) ? 1 : 0)) {
            members.m_input = ((data) & 0xff);
            let data__1 = (((((((members.m_input ?? 0)) & ((members.m_ior ?? 0)))) | ((((members.m_output ?? 0)) & ((~(members.m_ior ?? 0))))))) & 0xff);
            let mask = (((~(members.m_mask ?? 0))) & 0xff);
            let match = ((0) ? 1 : 0);
            data__1 = ((((data__1) & (mask))) & 0xff);
            switch ((((members.m_icw ?? 0)) & (96))) {
                case 0:
                    {
                        match = (((((data__1) !== (mask)) ? 1 : 0)) ? 1 : 0);
                        break;
                    }
                case 32:
                    {
                        match = (((((data__1) !== (0)) ? 1 : 0)) ? 1 : 0);
                        break;
                    }
                case 64:
                    {
                        match = (((((data__1) === (0)) ? 1 : 0)) ? 1 : 0);
                        break;
                    }
                case 96:
                    {
                        match = (((((data__1) === (mask)) ? 1 : 0)) ? 1 : 0);
                        break;
                    }
            }
            if ((((((((((members.m_match ?? 0)) ? 0 : 1)) && (match)) ? 1 : 0)) && ((((members.m_ius ?? 0)) ? 0 : 1))) ? 1 : 0)) {
                members.m_ip = ((1) ? 1 : 0);
                if (0) {
                    0;
                }
            }
            members.m_match = ((match) ? 1 : 0);
            method_check_interrupts(runtime);
        }
    }
    function method_control_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        switch ((members.m_next_control_word ?? 0)) {
            case 0:
                {
                    if ((((((data) >>> (0)) & 1)) ? 0 : 1)) {
                        members.m_vector = ((data) & 0xff);
                        if (0) {
                            0;
                        }
                    }
                    else {
                        switch (((data) & (15))) {
                            case 15:
                                {
                                    method_set_mode(runtime, ((data) >>> (6)));
                                    break;
                                }
                            case 7:
                                {
                                    members.m_icw = ((data) & 0xff);
                                    if (0) {
                                        0;
                                        0;
                                        0;
                                        0;
                                    }
                                    if ((((members.m_icw ?? 0)) & (16))) {
                                        members.m_ie = ((0) ? 1 : 0);
                                        members.m_ip = ((0) ? 1 : 0);
                                        method_check_interrupts(runtime);
                                        members.m_match = ((0) ? 1 : 0);
                                        members.m_next_control_word = ((2) | 0);
                                    }
                                    else {
                                        members.m_ie = ((((((((members.m_icw ?? 0)) >>> (7)) & 1)) ? (1) : (0))) ? 1 : 0);
                                        method_check_interrupts(runtime);
                                    }
                                    break;
                                }
                            case 3:
                                {
                                    members.m_icw = ((((((data) & (128))) | ((((members.m_icw ?? 0)) & (127))))) & 0xff);
                                    if (0) {
                                        0;
                                    }
                                    members.m_ie = ((((((((members.m_icw ?? 0)) >>> (7)) & 1)) ? (1) : (0))) ? 1 : 0);
                                    method_check_interrupts(runtime);
                                    break;
                                }
                            default:
                                {
                                    0;
                                }
                        }
                    }
                    break;
                }
            case 1:
                {
                    members.m_ior = ((data) & 0xff);
                    if (0) {
                        0;
                    }
                    members.m_ie = ((((((((members.m_icw ?? 0)) >>> (7)) & 1)) ? (1) : (0))) ? 1 : 0);
                    method_check_interrupts(runtime);
                    members.m_next_control_word = ((0) | 0);
                    break;
                }
            case 2:
                {
                    members.m_mask = ((data) & 0xff);
                    if (0) {
                        0;
                    }
                    members.m_ie = ((((((((members.m_icw ?? 0)) >>> (7)) & 1)) ? (1) : (0))) ? 1 : 0);
                    method_check_interrupts(runtime);
                    members.m_next_control_word = ((0) | 0);
                    break;
                }
        }
    }
    function method_data_read(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        let data = ((0) & 0xff);
        switch ((members.m_mode ?? 0)) {
            case 0:
                {
                    data = (((members.m_output ?? 0)) & 0xff);
                    break;
                }
            case 1:
                {
                    if ((((members.m_stb ?? 0)) ? 0 : 1)) {
                        if (((((members.m_index ?? 0)) === (0)) ? 1 : 0)) {
                            members.m_input = (((__deref_data_read(runtime, members.m_device).m_in_pa_cb?.(0) ?? 0)) & 0xff);
                        }
                        else {
                            members.m_input = (((__deref_data_read(runtime, members.m_device).m_in_pb_cb?.(0) ?? 0)) & 0xff);
                        }
                        if (0) {
                            0;
                        }
                    }
                    data = (((members.m_input ?? 0)) & 0xff);
                    method_set_rdy(runtime, 0);
                    method_set_rdy(runtime, 1);
                    break;
                }
            case 2:
                {
                    data = (((members.m_input ?? 0)) & 0xff);
                    (__deref_data_read(runtime, (__t0 = (members.m_device ?? 0).m_port, __t0 !== null && typeof __t0 === 'object' && __t0.generatedPointer === true && __t0.path === undefined && __t0.target === undefined && (ArrayBuffer.isView(__t0.source) || Array.isArray(__t0.source)) ? (__t0.source[__t0.offset + (1)] ?? 0) : ArrayBuffer.isView(__t0) ? (__t0[1] ?? 0) : runtime.readIndex(__t0, 1))).set_rdy?.(0) ?? 0);
                    (__deref_data_read(runtime, (__t1 = (members.m_device ?? 0).m_port, __t1 !== null && typeof __t1 === 'object' && __t1.generatedPointer === true && __t1.path === undefined && __t1.target === undefined && (ArrayBuffer.isView(__t1.source) || Array.isArray(__t1.source)) ? (__t1.source[__t1.offset + (1)] ?? 0) : ArrayBuffer.isView(__t1) ? (__t1[1] ?? 0) : runtime.readIndex(__t1, 1))).set_rdy?.(1) ?? 0);
                    break;
                }
            case 3:
                {
                    if (((((members.m_index ?? 0)) === (0)) ? 1 : 0)) {
                        members.m_input = (((__deref_data_read(runtime, members.m_device).m_in_pa_cb?.(0) ?? 0)) & 0xff);
                    }
                    else {
                        members.m_input = (((__deref_data_read(runtime, members.m_device).m_in_pb_cb?.(0) ?? 0)) & 0xff);
                    }
                    if (0) {
                        0;
                    }
                    data = (((((((members.m_input ?? 0)) & ((members.m_ior ?? 0)))) | ((((members.m_output ?? 0)) & ((((members.m_ior ?? 0)) ^ (255))))))) & 0xff);
                    break;
                }
        }
        return ((data) & 0xff);
    }
    function __deref_data_read(runtime, p) {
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
    function method_data_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        switch ((members.m_mode ?? 0)) {
            case 0:
                {
                    method_set_rdy(runtime, 0);
                    members.m_output = ((data) & 0xff);
                    if (0) {
                        0;
                    }
                    if (((((members.m_index ?? 0)) === (0)) ? 1 : 0)) {
                        (__deref_data_write(runtime, members.m_device).m_out_pa_cb?.(0, (members.m_output ?? 0)) ?? 0);
                    }
                    else {
                        (__deref_data_write(runtime, members.m_device).m_out_pb_cb?.(0, (members.m_output ?? 0)) ?? 0);
                    }
                    method_set_rdy(runtime, 1);
                    break;
                }
            case 1:
                {
                    members.m_output = ((data) & 0xff);
                    break;
                }
            case 2:
                {
                    method_set_rdy(runtime, 0);
                    members.m_output = ((data) & 0xff);
                    if ((((members.m_stb ?? 0)) ? 0 : 1)) {
                        if (0) {
                            0;
                        }
                        if (((((members.m_index ?? 0)) === (0)) ? 1 : 0)) {
                            (__deref_data_write(runtime, members.m_device).m_out_pa_cb?.(0, data) ?? 0);
                        }
                        else {
                            (__deref_data_write(runtime, members.m_device).m_out_pb_cb?.(0, data) ?? 0);
                        }
                    }
                    method_set_rdy(runtime, 1);
                    break;
                }
            case 3:
                {
                    members.m_output = ((data) & 0xff);
                    if (0) {
                        0;
                    }
                    if (((((members.m_index ?? 0)) === (0)) ? 1 : 0)) {
                        (__deref_data_write(runtime, members.m_device).m_out_pa_cb?.(0, (((members.m_ior ?? 0)) | ((((members.m_output ?? 0)) & ((((members.m_ior ?? 0)) ^ (255))))))) ?? 0);
                    }
                    else {
                        (__deref_data_write(runtime, members.m_device).m_out_pb_cb?.(0, (((members.m_ior ?? 0)) | ((((members.m_output ?? 0)) & ((((members.m_ior ?? 0)) ^ (255))))))) ?? 0);
                    }
                    break;
                }
        }
    }
    function __deref_data_write(runtime, p) {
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
    function method_rdy(runtime) {
        const members = runtime.members;
        return (((members.m_rdy ?? 0)) | 0);
    }
    function method_z80pio_device__pio_port__rdy(runtime) {
        const members = runtime.members;
        return (((members.m_rdy ?? 0)) | 0);
    }
    function method_z80pio_device__pio_port__check_interrupts(runtime) {
        const members = runtime.members;
        let __t0;
        (__t0 = __deref_z80pio_device__pio_port__check_interrupts(runtime, members.m_device), typeof __t0.check_interrupts === 'function' ? __t0.check_interrupts() : typeof __t0.check_interrupts === 'number' || typeof __t0.check_interrupts === 'boolean' ? __t0.check_interrupts : runtime.container(members.m_device, "check_interrupts"));
    }
    function __deref_z80pio_device__pio_port__check_interrupts(runtime, p) {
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
    function method___construct(runtime) {
        const members = runtime.members;
        members.m_device = 0;
        members.m_index = ((0) | 0);
        members.m_mode = ((0) | 0);
        members.m_next_control_word = ((0) | 0);
        members.m_input = ((0) & 0xff);
        members.m_output = ((0) & 0xff);
        members.m_ior = ((0) & 0xff);
        members.m_rdy = ((0) ? 1 : 0);
        members.m_stb = ((0) ? 1 : 0);
        members.m_ie = ((0) ? 1 : 0);
        members.m_ip = ((0) ? 1 : 0);
        members.m_ius = ((0) ? 1 : 0);
        members.m_icw = ((0) & 0xff);
        members.m_vector = ((0) & 0xff);
        members.m_mask = ((0) & 0xff);
        members.m_match = ((0) ? 1 : 0);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "start": method_start,
        "reset": method_reset,
        "set_mode": method_set_mode,
        "set_rdy": method_set_rdy,
        "check_interrupts": method_check_interrupts,
        "trigger_interrupt": method_trigger_interrupt,
        "strobe": method_strobe,
        "read": method_read,
        "write": method_write,
        "control_write": method_control_write,
        "data_read": method_data_read,
        "data_write": method_data_write,
        "rdy": method_rdy,
        "z80pio_device::pio_port::rdy": method_z80pio_device__pio_port__rdy,
        "z80pio_device::pio_port::check_interrupts": method_z80pio_device__pio_port__check_interrupts,
        "__construct": method___construct
    };
    return __methodTable;
})();
definition.allocations["pio_port"].compiledMethodLinks = ["NAME"];
export const device = definition;
export default device;
