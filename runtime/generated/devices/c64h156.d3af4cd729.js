import deviceData from './c64h156.device.ir.json' with { type: 'json' };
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
    function struct_copy_live_info(t, s) {
        if (t === s || !t || !s || typeof s !== 'object')
            return s;
        if (s.tm !== undefined)
            t.tm = s.tm;
        if (s.state !== undefined)
            t.state = s.state;
        if (s.next_state !== undefined)
            t.next_state = s.next_state;
        if (s.sync !== undefined)
            t.sync = s.sync;
        if (s.byte !== undefined)
            t.byte = s.byte;
        if (s.ds !== undefined)
            t.ds = s.ds;
        if (s.oe !== undefined)
            t.oe = s.oe;
        if (s.soe !== undefined)
            t.soe = s.soe;
        if (s.accl !== undefined)
            t.accl = s.accl;
        if (s.accl_yb !== undefined)
            t.accl_yb = s.accl_yb;
        if (s.edge !== undefined)
            t.edge = s.edge;
        if (s.shift_reg !== undefined)
            t.shift_reg = s.shift_reg;
        if (s.cycle_counter !== undefined)
            t.cycle_counter = s.cycle_counter;
        if (s.cell_counter !== undefined)
            t.cell_counter = s.cell_counter;
        if (s.bit_counter !== undefined)
            t.bit_counter = s.bit_counter;
        if (s.zero_counter !== undefined)
            t.zero_counter = s.zero_counter;
        if (s.cycles_until_random_flux !== undefined)
            t.cycles_until_random_flux = s.cycles_until_random_flux;
        if (s.yb !== undefined)
            t.yb = s.yb;
        if (s.shift_reg_write !== undefined)
            t.shift_reg_write = s.shift_reg_write;
        if (s.write_start_time !== undefined)
            t.write_start_time = s.write_start_time;
        {
            const into = t.write_buffer, from = s.write_buffer;
            if ((Array.isArray(into) || ArrayBuffer.isView(into)) && (Array.isArray(from) || ArrayBuffer.isView(from))) {
                const a = into, b = from;
                for (let i = 0; i < a.length && i < b.length; i++)
                    a[i] = b[i];
            }
            else if (from !== undefined)
                t.write_buffer = from;
        }
        if (s.write_position !== undefined)
            t.write_position = s.write_position;
        return t;
    }
    function method_live_delay(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().time"];
        const h_cur_live = members.cur_live ?? 0;
        const h_t_gen = members.t_gen ?? 0;
        h_cur_live.next_state = ((state) | 0);
        if (runtime.attotimeBinary("!=", h_cur_live.tm, ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0))) {
            (__deref_live_delay(runtime, h_t_gen).adjust?.(runtime.attotimeBinary("-", h_cur_live.tm, ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0))) ?? 0);
        }
        else {
            method_live_sync(runtime);
        }
    }
    function __deref_live_delay(runtime, p) {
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
    function method_live_sync(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().time"];
        const h_cur_live = members.cur_live ?? 0;
        if ((((typeof h_cur_live.tm === 'number' ? ((h_cur_live.tm) === Infinity ? 1 : 0) : (__deref_live_sync(runtime, h_cur_live.tm).is_never?.() ?? 0))) ? 0 : 1)) {
            if (runtime.attotimeBinary(">", h_cur_live.tm, ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0))) {
                method_rollback(runtime);
                method_live_run(runtime, ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0));
                method_commit(runtime, h_cur_live.tm);
            }
            else {
                method_commit(runtime, h_cur_live.tm);
                if ((((h_cur_live.next_state) !== (-1)) ? 1 : 0)) {
                    h_cur_live.state = ((h_cur_live.next_state) | 0);
                    h_cur_live.next_state = ((-1) | 0);
                }
                if ((((h_cur_live.state) === (0)) ? 1 : 0)) {
                    method_stop_writing(runtime, h_cur_live.tm);
                    h_cur_live.tm = Infinity;
                }
            }
            h_cur_live.next_state = ((-1) | 0);
            method_checkpoint(runtime);
        }
    }
    function __deref_live_sync(runtime, p) {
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
    function method_rollback(runtime) {
        const members = runtime.members;
        const h_checkpoint_live = members.checkpoint_live ?? 0;
        const h_cur_live = members.cur_live ?? 0;
        struct_copy_live_info(members.cur_live, h_checkpoint_live);
        method_get_next_edge(runtime, h_cur_live.tm);
    }
    function method_get_next_edge(runtime, when) {
        const members = runtime.members;
        const h_cur_live = members.cur_live ?? 0;
        h_cur_live.edge = (__deref_get_next_edge(runtime, members.m_floppy).get_next_transition?.(when) ?? 0);
    }
    function __deref_get_next_edge(runtime, p) {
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
    function method_live_run(runtime, limit = Infinity) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_write_sync"], __L1 = __l["m_write_byte"];
        const h_cur_live = members.cur_live ?? 0;
        if (((((((h_cur_live.state) === (0)) ? 1 : 0)) || ((((h_cur_live.next_state) !== (-1)) ? 1 : 0))) ? 1 : 0)) {
            return;
        }
        for (; 1;) {
            switch (h_cur_live.state) {
                case 1:
                    {
                        let syncpoint = ((0) ? 1 : 0);
                        if (runtime.attotimeBinary(">", h_cur_live.tm, limit)) {
                            return;
                        }
                        let bit = ((method_get_next_bit(runtime, h_cur_live.tm, limit)) | 0);
                        if ((((bit) < (0)) ? 1 : 0)) {
                            return;
                        }
                        let cell_counter = ((h_cur_live.cell_counter) | 0);
                        if (bit) {
                            h_cur_live.cycle_counter = ((h_cur_live.ds) | 0);
                            h_cur_live.cell_counter = ((0) | 0);
                        }
                        else {
                            h_cur_live.cycle_counter = ((((h_cur_live.cycle_counter) + (1))) | 0);
                            if ((((h_cur_live.cycle_counter) === (16)) ? 1 : 0)) {
                                h_cur_live.cycle_counter = ((h_cur_live.ds) | 0);
                                h_cur_live.cell_counter = ((((h_cur_live.cell_counter) + (1))) | 0);
                                h_cur_live.cell_counter = ((((h_cur_live.cell_counter) & (15))) | 0);
                            }
                            if (((((((((cell_counter) >>> (1)) & 1)) ? 0 : 1)) && ((((h_cur_live.cell_counter) >>> (1)) & 1))) ? 1 : 0)) {
                                h_cur_live.shift_reg = ((((h_cur_live.shift_reg) << (1))) & 0xffff);
                                h_cur_live.shift_reg = ((((h_cur_live.shift_reg) | (((((((((h_cur_live.cell_counter) >>> (3)) & 1)) || ((((h_cur_live.cell_counter) >>> (2)) & 1))) ? 1 : 0)) ? 0 : 1)))) & 0xffff);
                                h_cur_live.shift_reg = ((((h_cur_live.shift_reg) & (1023))) & 0xffff);
                                0;
                                syncpoint = ((1) ? 1 : 0);
                            }
                            if ((((((((((cell_counter) >>> (1)) & 1)) && ((((((h_cur_live.cell_counter) >>> (1)) & 1)) ? 0 : 1))) ? 1 : 0)) && (((h_cur_live.oe) ? 0 : 1))) ? 1 : 0)) {
                                method_write_next_bit(runtime, (((h_cur_live.shift_reg_write) >>> (7)) & 1), limit);
                            }
                            let sync = ((((((((((h_cur_live.shift_reg) === (1023)) ? 1 : 0)) && (h_cur_live.oe)) ? 1 : 0)) ? 0 : 1)) | 0);
                            if (((sync) ? 0 : 1)) {
                                h_cur_live.bit_counter = ((8) | 0);
                            }
                            else {
                                if ((((((((((((cell_counter) >>> (1)) & 1)) ? 0 : 1)) && ((((h_cur_live.cell_counter) >>> (1)) & 1))) ? 1 : 0)) && (h_cur_live.sync)) ? 1 : 0)) {
                                    h_cur_live.bit_counter = ((((h_cur_live.bit_counter) + (1))) | 0);
                                    h_cur_live.bit_counter = ((((h_cur_live.bit_counter) & (15))) | 0);
                                }
                            }
                            let byte = (((((((((((((((h_cur_live.bit_counter) & (7))) === (7)) ? 1 : 0)) && (h_cur_live.soe)) ? 1 : 0)) && (((((h_cur_live.cell_counter) & (2))) ? 0 : 1))) ? 1 : 0)) ? 0 : 1)) | 0);
                            let load = ((((((((((((h_cur_live.bit_counter) & (7))) === (7)) ? 1 : 0)) && ((((((h_cur_live.cell_counter) & (3))) === (3)) ? 1 : 0))) ? 1 : 0)) ? 0 : 1)) | 0);
                            if (((load) ? 0 : 1)) {
                                if (h_cur_live.oe) {
                                    h_cur_live.shift_reg_write = ((h_cur_live.shift_reg) & 0xff);
                                    0;
                                }
                                else {
                                    h_cur_live.shift_reg_write = ((h_cur_live.yb) & 0xff);
                                    0;
                                }
                            }
                            else {
                                if (((((((((cell_counter) >>> (1)) & 1)) ? 0 : 1)) && ((((h_cur_live.cell_counter) >>> (1)) & 1))) ? 1 : 0)) {
                                    h_cur_live.shift_reg_write = ((((h_cur_live.shift_reg_write) << (1))) & 0xff);
                                    h_cur_live.shift_reg_write = ((((h_cur_live.shift_reg_write) & (255))) & 0xff);
                                    0;
                                }
                            }
                            if ((((byte) !== (h_cur_live.byte)) ? 1 : 0)) {
                                if ((((((byte) ? 0 : 1)) || (((h_cur_live.accl) ? 0 : 1))) ? 1 : 0)) {
                                    0;
                                    h_cur_live.byte = ((byte) | 0);
                                    syncpoint = ((1) ? 1 : 0);
                                }
                                if (((byte) ? 0 : 1)) {
                                    h_cur_live.accl_yb = ((((h_cur_live.shift_reg) & (255))) & 0xff);
                                }
                            }
                            if ((((sync) !== (h_cur_live.sync)) ? 1 : 0)) {
                                0;
                                h_cur_live.sync = ((sync) | 0);
                                syncpoint = ((1) ? 1 : 0);
                            }
                        }
                        if (syncpoint) {
                            method_commit(runtime, h_cur_live.tm);
                            h_cur_live.tm = runtime.attotimeBinary("+", h_cur_live.tm, (members.m_period ?? 0));
                            method_live_delay(runtime, 2);
                            return;
                        }
                        h_cur_live.tm = runtime.attotimeBinary("+", h_cur_live.tm, (members.m_period ?? 0));
                        break;
                    }
                case 2:
                    {
                        (__L0 ? __L0(Number(h_cur_live.sync)) : typeof members.m_write_sync === 'function' ? members.m_write_sync(h_cur_live.sync) : runtime.invoke("m_write_sync", h_cur_live.sync));
                        (__L1 ? __L1(Number(h_cur_live.byte)) : typeof members.m_write_byte === 'function' ? members.m_write_byte(h_cur_live.byte) : runtime.invoke("m_write_byte", h_cur_live.byte));
                        h_cur_live.state = ((1) | 0);
                        method_checkpoint(runtime);
                        break;
                    }
            }
        }
    }
    function method_get_next_bit(runtime, tm, limit) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().rand"];
        const h_cur_live = members.cur_live ?? 0;
        let bit = ((0) | 0);
        if ((((typeof h_cur_live.edge === 'number' ? ((h_cur_live.edge) === Infinity ? 1 : 0) : (__deref_get_next_bit(runtime, h_cur_live.edge).is_never?.() ?? 0))) ? 0 : 1)) {
            let next = runtime.attotimeBinary("+", tm, (members.m_period ?? 0));
            if (runtime.attotimeBinary("<", h_cur_live.edge, next)) {
                bit = ((1) | 0);
                h_cur_live.zero_counter = ((0) | 0);
                h_cur_live.cycles_until_random_flux = ((((((((__L1 ?? globalThis.mamekitMissingCall?.("machine().rand"))?.() ?? 0)) % (31))) + (289))) | 0);
                method_get_next_edge(runtime, next);
            }
        }
        if ((((h_cur_live.zero_counter) >= (h_cur_live.cycles_until_random_flux)) ? 1 : 0)) {
            h_cur_live.zero_counter = ((0) | 0);
            h_cur_live.cycles_until_random_flux = ((((((((__L1 ?? globalThis.mamekitMissingCall?.("machine().rand"))?.() ?? 0)) % (367))) + (33))) | 0);
            bit = ((1) | 0);
        }
        return (((((bit) && (h_cur_live.oe)) ? 1 : 0)) | 0);
    }
    function __deref_get_next_bit(runtime, p) {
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
    function method_write_next_bit(runtime, bit, limit) {
        const members = runtime.members;
        let __t0;
        const h_cur_live = members.cur_live ?? 0;
        if ((typeof h_cur_live.write_start_time === 'number' ? ((h_cur_live.write_start_time) === Infinity ? 1 : 0) : (__deref_write_next_bit(runtime, h_cur_live.write_start_time).is_never?.() ?? 0))) {
            h_cur_live.write_start_time = h_cur_live.tm;
            h_cur_live.write_position = ((0) | 0);
        }
        let etime = runtime.attotimeBinary("+", h_cur_live.tm, (members.m_period ?? 0));
        if (runtime.attotimeBinary(">", etime, limit)) {
            return 1;
        }
        if ((((bit) && (((Number(h_cur_live.write_position) < Number(((h_cur_live.write_buffer)?.length ?? 0))) ? 1 : 0))) ? 1 : 0)) {
            h_cur_live.write_buffer[(__t0 = h_cur_live.write_position, h_cur_live.write_position = ((((h_cur_live.write_position) + (1))) | 0), __t0)] = runtime.attotimeBinary("-", h_cur_live.tm, (members.m_period ?? 0));
        }
        0;
        return 0;
    }
    function __deref_write_next_bit(runtime, p) {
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
    function method_commit(runtime, tm, force = 0) {
        const members = runtime.members;
        const h_cur_live = members.cur_live ?? 0;
        if ((((((((typeof h_cur_live.write_start_time === 'number' ? ((h_cur_live.write_start_time) === Infinity ? 1 : 0) : (__deref_commit(runtime, h_cur_live.write_start_time).is_never?.() ?? 0))) || (runtime.attotimeBinary("==", tm, h_cur_live.write_start_time))) ? 1 : 0)) || (((h_cur_live.write_position) ? 0 : 1))) ? 1 : 0)) {
            return;
        }
        if ((((((force) ? 0 : 1)) && (((Number(h_cur_live.write_position) < Number(((h_cur_live.write_buffer)?.length ?? 0))) ? 1 : 0))) ? 1 : 0)) {
            return;
        }
        0;
        (__deref_commit(runtime, members.m_floppy).write_flux?.(h_cur_live.write_start_time, tm, h_cur_live.write_position, h_cur_live.write_buffer) ?? 0);
        h_cur_live.write_start_time = tm;
        h_cur_live.write_position = ((0) | 0);
    }
    function __deref_commit(runtime, p) {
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
    function method_checkpoint(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().time"];
        const h_cur_live = members.cur_live ?? 0;
        method_get_next_edge(runtime, ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0));
        struct_copy_live_info(members.checkpoint_live, h_cur_live);
    }
    function method_stop_writing(runtime, tm) {
        const members = runtime.members;
        const h_cur_live = members.cur_live ?? 0;
        method_commit(runtime, tm, 1);
        h_cur_live.write_start_time = Infinity;
    }
    function method_yb_r(runtime) {
        const members = runtime.members;
        const h_checkpoint_live = members.checkpoint_live ?? 0;
        if (h_checkpoint_live.accl) {
            return ((h_checkpoint_live.accl_yb) & 0xff);
        }
        else {
            return ((h_checkpoint_live.shift_reg) & 0xff);
        }
    }
    function method_yb_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_cur_live = members.cur_live ?? 0;
        if (((((members.m_yb ?? 0)) !== (data)) ? 1 : 0)) {
            method_live_sync(runtime);
            members.m_yb = (((h_cur_live.yb = ((data) & 0xff))) & 0xff);
            method_checkpoint(runtime);
            0;
            method_live_run(runtime);
        }
    }
    function method_test_w(runtime, state) {
        const members = runtime.members;
    }
    function method_accl_w(runtime, state) {
        const members = runtime.members;
        const h_cur_live = members.cur_live ?? 0;
        if (((((members.m_accl ?? 0)) !== (state)) ? 1 : 0)) {
            method_live_sync(runtime);
            members.m_accl = (((h_cur_live.accl = ((state) | 0))) | 0);
            method_checkpoint(runtime);
            0;
            method_live_run(runtime);
        }
    }
    function method_ted_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_write_byte"];
        const h_cur_live = members.cur_live ?? 0;
        if (((((members.m_ted ?? 0)) !== (state)) ? 1 : 0)) {
            method_live_sync(runtime);
            if (((((((((((members.m_ted ?? 0)) && (((state) ? 0 : 1))) ? 1 : 0)) && (h_cur_live.accl)) ? 1 : 0)) && (((h_cur_live.byte) ? 0 : 1))) ? 1 : 0)) {
                h_cur_live.byte = ((1) | 0);
                (__L0 ? __L0(Number(h_cur_live.byte)) : typeof members.m_write_byte === 'function' ? members.m_write_byte(h_cur_live.byte) : runtime.invoke("m_write_byte", h_cur_live.byte));
            }
            members.m_ted = ((state) | 0);
            method_checkpoint(runtime);
            0;
            method_live_run(runtime);
        }
    }
    function method_mtr_w(runtime, state) {
        const members = runtime.members;
        const h_cur_live = members.cur_live ?? 0;
        if (((((members.m_mtr ?? 0)) !== (state)) ? 1 : 0)) {
            method_live_sync(runtime);
            members.m_mtr = ((state) | 0);
            0;
            (__deref_mtr_w(runtime, members.m_floppy).mon_w?.(((state) ? 0 : 1)) ?? 0);
            method_checkpoint(runtime);
            if ((members.m_mtr ?? 0)) {
                if ((((h_cur_live.state) === (0)) ? 1 : 0)) {
                    method_live_start(runtime);
                }
            }
            else {
                method_live_abort(runtime);
            }
            method_live_run(runtime);
        }
    }
    function __deref_mtr_w(runtime, p) {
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
    function method_live_start(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().time"], __L2 = __l["machine().rand"];
        const h_cur_live = members.cur_live ?? 0;
        h_cur_live.tm = ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0);
        h_cur_live.state = ((1) | 0);
        h_cur_live.next_state = ((-1) | 0);
        h_cur_live.shift_reg = ((0) & 0xffff);
        h_cur_live.shift_reg_write = ((0) & 0xff);
        h_cur_live.cycle_counter = ((0) | 0);
        h_cur_live.cell_counter = ((0) | 0);
        h_cur_live.bit_counter = ((0) | 0);
        h_cur_live.ds = (((members.m_ds ?? 0)) | 0);
        h_cur_live.oe = (((members.m_oe ?? 0)) | 0);
        h_cur_live.soe = (((members.m_soe ?? 0)) | 0);
        h_cur_live.accl = (((members.m_accl ?? 0)) | 0);
        h_cur_live.zero_counter = ((0) | 0);
        h_cur_live.cycles_until_random_flux = ((((((((__L2 ?? globalThis.mamekitMissingCall?.("machine().rand"))?.() ?? 0)) % (31))) + (289))) | 0);
        struct_copy_live_info(members.checkpoint_live, h_cur_live);
        method_live_run(runtime);
    }
    function method_live_abort(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().time"];
        const h_cur_live = members.cur_live ?? 0;
        if (((((((typeof h_cur_live.tm === 'number' ? ((h_cur_live.tm) === Infinity ? 1 : 0) : (__deref_live_abort(runtime, h_cur_live.tm).is_never?.() ?? 0))) ? 0 : 1)) && (runtime.attotimeBinary(">", h_cur_live.tm, ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0)))) ? 1 : 0)) {
            method_rollback(runtime);
            method_live_run(runtime, ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0));
        }
        method_stop_writing(runtime, h_cur_live.tm);
        h_cur_live.tm = Infinity;
        h_cur_live.state = ((0) | 0);
        h_cur_live.next_state = ((-1) | 0);
        h_cur_live.write_position = ((0) | 0);
        h_cur_live.write_start_time = Infinity;
        h_cur_live.sync = ((1) | 0);
        h_cur_live.byte = ((1) | 0);
    }
    function __deref_live_abort(runtime, p) {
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
    function method_oe_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().time"];
        const h_cur_live = members.cur_live ?? 0;
        if (((((members.m_oe ?? 0)) !== (state)) ? 1 : 0)) {
            method_live_sync(runtime);
            members.m_oe = (((h_cur_live.oe = ((state) | 0))) | 0);
            if ((members.m_oe ?? 0)) {
                method_stop_writing(runtime, ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0));
            }
            else {
                method_start_writing(runtime, ((__L1 ?? globalThis.mamekitMissingCall?.("machine().time"))?.() ?? 0));
            }
            method_checkpoint(runtime);
            0;
            method_live_run(runtime);
        }
    }
    function method_start_writing(runtime, tm) {
        const members = runtime.members;
        const h_cur_live = members.cur_live ?? 0;
        h_cur_live.write_start_time = tm;
        h_cur_live.write_position = ((0) | 0);
    }
    function method_soe_w(runtime, state) {
        const members = runtime.members;
        const h_cur_live = members.cur_live ?? 0;
        if (((((members.m_soe ?? 0)) !== (state)) ? 1 : 0)) {
            method_live_sync(runtime);
            members.m_soe = (((h_cur_live.soe = ((state) | 0))) | 0);
            method_checkpoint(runtime);
            0;
            method_live_run(runtime);
        }
    }
    function method_atni_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_write_atn"];
        0;
        members.m_atni = ((state) | 0);
        (__L0 ? __L0(Number((((members.m_atni ?? 0)) ^ ((members.m_atna ?? 0))))) : typeof members.m_write_atn === 'function' ? members.m_write_atn((((members.m_atni ?? 0)) ^ ((members.m_atna ?? 0)))) : runtime.invoke("m_write_atn", (((members.m_atni ?? 0)) ^ ((members.m_atna ?? 0)))));
    }
    function method_atna_w(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_write_atn"];
        0;
        members.m_atna = ((state) | 0);
        (__L0 ? __L0(Number((((members.m_atni ?? 0)) ^ ((members.m_atna ?? 0))))) : typeof members.m_write_atn === 'function' ? members.m_write_atn((((members.m_atni ?? 0)) ^ ((members.m_atna ?? 0)))) : runtime.invoke("m_write_atn", (((members.m_atni ?? 0)) ^ ((members.m_atna ?? 0)))));
    }
    function method_set_floppy(runtime, floppy) {
        const members = runtime.members;
        members.m_floppy = floppy;
    }
    function method_update_tick(runtime, param) {
        const members = runtime.members;
        method_live_sync(runtime);
        method_live_run(runtime);
    }
    function method_atn_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_atn_callback(runtime, members.m_write_atn), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_write_atn, "bind"));
    }
    function __deref_atn_callback(runtime, p) {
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
    function method_sync_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_sync_callback(runtime, members.m_write_sync), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_write_sync, "bind"));
    }
    function __deref_sync_callback(runtime, p) {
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
    function method_byte_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_byte_callback(runtime, members.m_write_byte), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_write_byte, "bind"));
    }
    function __deref_byte_callback(runtime, p) {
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
    function method_sync_r(runtime) {
        const members = runtime.members;
        const h_checkpoint_live = members.checkpoint_live ?? 0;
        return ((h_checkpoint_live.sync) | 0);
    }
    function method_byte_r(runtime) {
        const members = runtime.members;
        const h_checkpoint_live = members.checkpoint_live ?? 0;
        return ((h_checkpoint_live.byte) | 0);
    }
    function method_atn_r(runtime) {
        const members = runtime.members;
        return (((((members.m_atni ?? 0)) ^ ((members.m_atna ?? 0)))) | 0);
    }
    function method_c64h156_device__atn_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_c64h156_device__atn_callback(runtime, members.m_write_atn), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_write_atn, "bind"));
    }
    function __deref_c64h156_device__atn_callback(runtime, p) {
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
    function method_c64h156_device__sync_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_c64h156_device__sync_callback(runtime, members.m_write_sync), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_write_sync, "bind"));
    }
    function __deref_c64h156_device__sync_callback(runtime, p) {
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
    function method_c64h156_device__byte_callback(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_c64h156_device__byte_callback(runtime, members.m_write_byte), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_write_byte, "bind"));
    }
    function __deref_c64h156_device__byte_callback(runtime, p) {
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
    function method_c64h156_device__sync_r(runtime) {
        const members = runtime.members;
        const h_checkpoint_live = members.checkpoint_live ?? 0;
        return ((h_checkpoint_live.sync) | 0);
    }
    function method_c64h156_device__byte_r(runtime) {
        const members = runtime.members;
        const h_checkpoint_live = members.checkpoint_live ?? 0;
        return ((h_checkpoint_live.byte) | 0);
    }
    function method_c64h156_device__atn_r(runtime) {
        const members = runtime.members;
        return (((((members.m_atni ?? 0)) ^ ((members.m_atna ?? 0)))) | 0);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "live_delay": method_live_delay,
        "live_sync": method_live_sync,
        "rollback": method_rollback,
        "get_next_edge": method_get_next_edge,
        "live_run": method_live_run,
        "get_next_bit": method_get_next_bit,
        "write_next_bit": method_write_next_bit,
        "commit": method_commit,
        "checkpoint": method_checkpoint,
        "stop_writing": method_stop_writing,
        "yb_r": method_yb_r,
        "yb_w": method_yb_w,
        "test_w": method_test_w,
        "accl_w": method_accl_w,
        "ted_w": method_ted_w,
        "mtr_w": method_mtr_w,
        "live_start": method_live_start,
        "live_abort": method_live_abort,
        "oe_w": method_oe_w,
        "start_writing": method_start_writing,
        "soe_w": method_soe_w,
        "atni_w": method_atni_w,
        "atna_w": method_atna_w,
        "set_floppy": method_set_floppy,
        "update_tick": method_update_tick,
        "atn_callback": method_atn_callback,
        "sync_callback": method_sync_callback,
        "byte_callback": method_byte_callback,
        "sync_r": method_sync_r,
        "byte_r": method_byte_r,
        "atn_r": method_atn_r,
        "c64h156_device::atn_callback": method_c64h156_device__atn_callback,
        "c64h156_device::sync_callback": method_c64h156_device__sync_callback,
        "c64h156_device::byte_callback": method_c64h156_device__byte_callback,
        "c64h156_device::sync_r": method_c64h156_device__sync_r,
        "c64h156_device::byte_r": method_c64h156_device__byte_r,
        "c64h156_device::atn_r": method_c64h156_device__atn_r
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["m_write_atn", "m_write_byte", "m_write_sync", "machine", "machine().rand", "machine().time"];
definition.compiledStructMethods = {
    "fs_info": (() => {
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
        function method___construct_5(runtime, manager, type, image_size, name, description) {
            const members = runtime.members;
            members.m_manager = manager;
            members.m_type = type;
            members.m_image_size = ((image_size) >>> 0);
            members.m_name = name;
            members.m_key = ((0) >>> 0);
            members.m_description = description;
        }
        function method___construct_3(runtime, name, key, description) {
            const members = runtime.members;
            members.m_manager = 0;
            members.m_type = 0;
            members.m_image_size = ((0) >>> 0);
            members.m_name = name;
            members.m_key = ((key) >>> 0);
            members.m_description = description;
        }
        function method_test_w(runtime, state) {
            const members = runtime.members;
        }
        function method_update_tick(runtime, param) {
            const members = runtime.members;
            runtime.invoke("live_sync");
            runtime.invoke("live_run");
        }
        function method_atn_callback(runtime) {
            const members = runtime.members;
            let __t0;
            return (__t0 = __deref_atn_callback(runtime, members.m_write_atn), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_write_atn, "bind"));
        }
        function __deref_atn_callback(runtime, p) {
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
        function method_sync_callback(runtime) {
            const members = runtime.members;
            let __t0;
            return (__t0 = __deref_sync_callback(runtime, members.m_write_sync), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_write_sync, "bind"));
        }
        function __deref_sync_callback(runtime, p) {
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
        function method_byte_callback(runtime) {
            const members = runtime.members;
            let __t0;
            return (__t0 = __deref_byte_callback(runtime, members.m_write_byte), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_write_byte, "bind"));
        }
        function __deref_byte_callback(runtime, p) {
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
        function method_c64h156_device__atn_callback(runtime) {
            const members = runtime.members;
            let __t0;
            return (__t0 = __deref_c64h156_device__atn_callback(runtime, members.m_write_atn), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_write_atn, "bind"));
        }
        function __deref_c64h156_device__atn_callback(runtime, p) {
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
        function method_c64h156_device__sync_callback(runtime) {
            const members = runtime.members;
            let __t0;
            return (__t0 = __deref_c64h156_device__sync_callback(runtime, members.m_write_sync), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_write_sync, "bind"));
        }
        function __deref_c64h156_device__sync_callback(runtime, p) {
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
        function method_c64h156_device__byte_callback(runtime) {
            const members = runtime.members;
            let __t0;
            return (__t0 = __deref_c64h156_device__byte_callback(runtime, members.m_write_byte), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_write_byte, "bind"));
        }
        function __deref_c64h156_device__byte_callback(runtime, p) {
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
            "__construct_5": method___construct_5,
            "__construct_3": method___construct_3,
            "test_w": method_test_w,
            "update_tick": method_update_tick,
            "atn_callback": method_atn_callback,
            "sync_callback": method_sync_callback,
            "byte_callback": method_byte_callback,
            "c64h156_device::atn_callback": method_c64h156_device__atn_callback,
            "c64h156_device::sync_callback": method_c64h156_device__sync_callback,
            "c64h156_device::byte_callback": method_c64h156_device__byte_callback
        };
        return __methodTable;
    })(),
};
export const device = definition;
export default device;
