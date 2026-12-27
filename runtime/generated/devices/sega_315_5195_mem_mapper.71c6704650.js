import deviceData from './sega_315_5195_mem_mapper.device.ir.json' with { type: 'json' };
const definition = deviceData;
let __alloc_0, __alloc_1;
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
    const __mame_table_0 = [65535, 131071, 524287, 2097151];
    function method_open_bus_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_cpu.pc"];
        const h_m_cpu = members.m_cpu ?? 0;
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            if ((members.m_open_bus_recurse ?? 0)) {
                return ((65535) & 0xffff);
            }
            members.m_open_bus_recurse = ((1) ? 1 : 0);
            let result = (((__deref_open_bus_r(runtime, members.m_space).read_word?.((__L2 ? __L2() : ((h_m_cpu)?.pc?.() ?? 0))) ?? 0)) & 0xffff);
            members.m_open_bus_recurse = ((0) ? 1 : 0);
            return ((result) & 0xffff);
        }
        return ((65535) & 0xffff);
    }
    function __deref_open_bus_r(runtime, p) {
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
    function method_write(runtime, offset, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_reset"], __L1 = __l["m_cpu.set_input_line"];
        data = ((data) & 0xff);
        const h_m_regs = members.m_regs ?? 0;
        const h_m_cpu = members.m_cpu ?? 0;
        offset = ((offset) & (31));
        0;
        let oldval = ((h_m_regs[offset]) & 0xff);
        h_m_regs[offset] = data;
        switch (offset) {
            case 2:
                {
                    if (((((oldval) ^ (h_m_regs[offset]))) & (3))) {
                        (__L0 ? __L0(Number((((((((h_m_regs[offset]) & (3))) === (3)) ? 1 : 0)) ? (1) : (0)))) : typeof members.m_reset === 'function' ? members.m_reset((((((((h_m_regs[offset]) & (3))) === (3)) ? 1 : 0)) ? (1) : (0))) : runtime.invoke("m_reset", (((((((h_m_regs[offset]) & (3))) === (3)) ? 1 : 0)) ? (1) : (0))));
                    }
                    break;
                }
            case 3:
                {
                    runtime.synchronize("write_to_sound", data);
                    break;
                }
            case 4:
                {
                    if ((((((h_m_regs[offset]) & (7))) !== (7)) ? 1 : 0)) {
                        for (let irqnum = ((0) | 0); (((irqnum) < (8)) ? 1 : 0); irqnum = ((((irqnum) + (1))) | 0)) {
                            (__L1 ? __L1(irqnum, (((((irqnum) === ((((~h_m_regs[offset])) & (7)))) ? 1 : 0)) ? (2) : (0))) : ((h_m_cpu)?.set_input_line?.(irqnum, (((((irqnum) === ((((~h_m_regs[offset])) & (7)))) ? 1 : 0)) ? (2) : (0))) ?? 0));
                        }
                    }
                    break;
                }
            case 5:
                {
                    if ((((data) === (1)) ? 1 : 0)) {
                        let addr = ((((((h_m_regs[10]) << (17))) | (((h_m_regs[11]) << (9))))) | (((h_m_regs[12]) << (1))));
                        (__deref_write(runtime, members.m_space).write_word?.(addr, ((((h_m_regs[0]) << (8))) | (h_m_regs[1]))) ?? 0);
                    }
                    else {
                        if ((((data) === (2)) ? 1 : 0)) {
                            let addr = ((((((h_m_regs[7]) << (17))) | (((h_m_regs[8]) << (9))))) | (((h_m_regs[9]) << (1))));
                            let result = (((__deref_write(runtime, members.m_space).read_word?.(addr) ?? 0)) & 0xffff);
                            h_m_regs[0] = ((result) >>> (8));
                            h_m_regs[1] = result;
                        }
                    }
                    break;
                }
            case 7:
            case 8:
            case 9:
                {
                    break;
                }
            case 10:
            case 11:
            case 12:
                {
                    break;
                }
            case 16:
            case 17:
            case 18:
            case 19:
            case 20:
            case 21:
            case 22:
            case 23:
            case 24:
            case 25:
            case 26:
            case 27:
            case 28:
            case 29:
            case 30:
            case 31:
                {
                    if ((((oldval) !== (data)) ? 1 : 0)) {
                        runtime.invoke("update_mapping");
                    }
                    break;
                }
            default:
                {
                    0;
                    break;
                }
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
    function method_read(runtime, space, offset) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_mcu_int_callback"];
        let __t0;
        const h_m_regs = members.m_regs ?? 0;
        offset = ((offset) & (31));
        switch (offset) {
            case 0:
            case 1:
                {
                    return ((h_m_regs[offset]) & 0xff);
                }
            case 2:
                {
                    return (((((((((h_m_regs[2]) & (3))) === (3)) ? 1 : 0)) ? (0) : (15))) & 0xff);
                }
            case 3:
                {
                    if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                        (__L2 ? __L2(Number(0)) : typeof members.m_mcu_int_callback === 'function' ? members.m_mcu_int_callback(0) : runtime.invoke("m_mcu_int_callback", 0));
                    }
                    return (((members.m_from_sound ?? 0)) & 0xff);
                }
            default:
                {
                    0;
                    break;
                }
        }
        return ((((((Number((__t0 = __deref_read(runtime, space), typeof __t0.data_width === 'function' ? __t0.data_width() : typeof __t0.data_width === 'number' || typeof __t0.data_width === 'boolean' ? __t0.data_width : runtime.container(space, "data_width"))) === Number(8)) ? 1 : 0)) ? (255) : (method_open_bus_r(runtime)))) & 0xff);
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
    function method_map_as_rom(runtime, offset, length, mirror, bank_name, decrypted_bank_name, rgnoffset, whandler) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["STRUCT_OF"], __L1 = __l["whandler.isnull"];
        let __t0, __t1, __t2, __t3, __t4;
        const h_m_cpuregion = members.m_cpuregion ?? 0;
        const h_m_decryption_banks = members.m_decryption_banks ?? 0;
        const h_m_banks = members.m_banks ?? 0;
        let info = (__L0 ? __L0("region_info") : runtime.macro("STRUCT_OF", "region_info"));
        method_compute_region(runtime, info, (members.m_curregion ?? 0), length, mirror, offset);
        0;
        let romsize = runtime.container(h_m_cpuregion, "bytes");
        if ((((rgnoffset) < (romsize)) ? 1 : 0)) {
            let romend = info.end;
            if ((((((((((rgnoffset) + (romend))) + (1))) - (info.start))) >= (romsize)) ? 1 : 0)) {
                romend = ((((((romsize) - (1))) - (rgnoffset))) + (info.start));
            }
            let memptr = __addr_map_as_rom(runtime, (__t0 = __deref_map_as_rom(runtime, h_m_cpuregion), typeof __t0.base === 'function' ? __t0.base() : typeof __t0.base === 'number' || typeof __t0.base === 'boolean' ? __t0.base : runtime.container(h_m_cpuregion, "base")), rgnoffset);
            ((__t2 = h_m_banks[(members.m_curregion ?? 0)], __t3 = __t2.$d?.set) ? (__t3(__t2.$c, info.start, romend, rgnoffset, memptr, (__t1 = __deref_map_as_rom(runtime, h_m_decryption_banks[(members.m_curregion ?? 0)]), typeof __t1.target === 'function' ? (__t1.target() ?? 0) : runtime.container(h_m_decryption_banks[(members.m_curregion ?? 0)], "target"))) ?? 0) : (__t2.set?.(info.start, romend, rgnoffset, memptr, (__t1 = __deref_map_as_rom(runtime, h_m_decryption_banks[(members.m_curregion ?? 0)]), typeof __t1.target === 'function' ? (__t1.target() ?? 0) : runtime.container(h_m_decryption_banks[(members.m_curregion ?? 0)], "target"))) ?? 0));
            (__deref_map_as_rom(runtime, members.m_space).install_rom?.(info.start, romend, info.mirror, memptr) ?? 0);
            if ((members.m_decrypted_space ?? 0)) {
                (__deref_map_as_rom(runtime, members.m_decrypted_space).install_read_bank?.(info.start, romend, info.mirror, (__t4 = __deref_map_as_rom(runtime, h_m_decryption_banks[(members.m_curregion ?? 0)]), typeof __t4.target === 'function' ? (__t4.target() ?? 0) : runtime.container(h_m_decryption_banks[(members.m_curregion ?? 0)], "target"))) ?? 0);
            }
        }
        if ((((__L1 ? __L1() : typeof (whandler)?.isnull === 'function' ? (whandler).isnull() : (whandler) == null || (whandler) === 0 ? 1 : ((__L1 ?? globalThis.mamekitMissingCall?.("whandler.isnull"))?.() ?? 0))) ? 0 : 1)) {
            (__deref_map_as_rom(runtime, members.m_space).install_write_handler?.(info.start, info.end, 0, info.mirror, 0, whandler) ?? 0);
        }
        else {
            (__deref_map_as_rom(runtime, members.m_space).unmap_write?.(info.start, ((info.end) | (info.mirror))) ?? 0);
        }
    }
    function __addr_map_as_rom(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function __deref_map_as_rom(runtime, p) {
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
    function method_compute_region(runtime, info, index, length, mirror, offset = 0) {
        const members = runtime.members;
        index = ((index) & 0xff);
        const h_m_regs = members.m_regs ?? 0;
        info.size_mask = ((__mame_table_0[((((h_m_regs[((16) + (((2) * (index))))]) & (3))) & 3)]) >>> 0);
        info.base = ((((((h_m_regs[((17) + (((2) * (index))))]) << (16))) & ((~info.size_mask)))) >>> 0);
        info.mirror = ((((mirror) & (info.size_mask))) >>> 0);
        info.start = ((((info.base) + (((offset) & (info.size_mask))))) >>> 0);
        info.end = ((__add_compute_region(runtime, info.start, cppMin(+(((length) - (1))), +(info.size_mask)))) >>> 0);
    }
    function __add_compute_region(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function method_map_as_ram(runtime, offset, length, mirror, bank_share_name, whandler) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["STRUCT_OF"], __L1 = __l["owner"], __L2 = __l["owner().memshare"], __L3 = __l["whandler.isnull"];
        let __t0, __t1, __t2;
        const h_m_banks = members.m_banks ?? 0;
        let info = (__L0 ? __L0("region_info") : runtime.macro("STRUCT_OF", "region_info"));
        method_compute_region(runtime, info, (members.m_curregion ?? 0), length, mirror, offset);
        0;
        (__deref_map_as_ram(runtime, members.m_space).install_ram?.(info.start, info.end, info.mirror, (__t0 = __deref_map_as_ram(runtime, ((__L2 ?? globalThis.mamekitMissingCall?.("owner().memshare"))?.(bank_share_name) ?? 0)), typeof __t0.ptr === 'function' ? (__t0.ptr() ?? 0) : runtime.container(((__L2 ?? globalThis.mamekitMissingCall?.("owner().memshare"))?.(bank_share_name) ?? 0), "ptr"))) ?? 0);
        if ((((__L3 ? __L3() : typeof (whandler)?.isnull === 'function' ? (whandler).isnull() : (whandler) == null || (whandler) === 0 ? 1 : ((__L3 ?? globalThis.mamekitMissingCall?.("whandler.isnull"))?.() ?? 0))) ? 0 : 1)) {
            (__deref_map_as_ram(runtime, members.m_space).install_write_handler?.(info.start, info.end, 0, info.mirror, 0, whandler) ?? 0);
        }
        ((__t1 = h_m_banks[(members.m_curregion ?? 0)], __t2 = __t1.$d?.clear) ? (__t2(__t1.$c) ?? 0) : (__t1.clear?.() ?? 0));
    }
    function __deref_map_as_ram(runtime, p) {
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
    function method_map_as_handler(runtime, offset, length, mirror, rhandler, whandler) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["STRUCT_OF"], __L1 = __l["rhandler.isnull"], __L2 = __l["whandler.isnull"];
        let __t0, __t1;
        const h_m_banks = members.m_banks ?? 0;
        let info = (__L0 ? __L0("region_info") : runtime.macro("STRUCT_OF", "region_info"));
        method_compute_region(runtime, info, (members.m_curregion ?? 0), length, mirror, offset);
        0;
        if ((((__L1 ? __L1() : typeof (rhandler)?.isnull === 'function' ? (rhandler).isnull() : (rhandler) == null || (rhandler) === 0 ? 1 : ((__L1 ?? globalThis.mamekitMissingCall?.("rhandler.isnull"))?.() ?? 0))) ? 0 : 1)) {
            (__deref_map_as_handler(runtime, members.m_space).install_read_handler?.(info.start, info.end, 0, info.mirror, 0, rhandler) ?? 0);
        }
        if ((((__L2 ? __L2() : typeof (whandler)?.isnull === 'function' ? (whandler).isnull() : (whandler) == null || (whandler) === 0 ? 1 : ((__L2 ?? globalThis.mamekitMissingCall?.("whandler.isnull"))?.() ?? 0))) ? 0 : 1)) {
            (__deref_map_as_handler(runtime, members.m_space).install_write_handler?.(info.start, info.end, 0, info.mirror, 0, whandler) ?? 0);
        }
        ((__t0 = h_m_banks[(members.m_curregion ?? 0)], __t1 = __t0.$d?.clear) ? (__t1(__t0.$c) ?? 0) : (__t0.clear?.() ?? 0));
    }
    function __deref_map_as_handler(runtime, p) {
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
    function method_pwrite(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        runtime.synchronize("write_from_sound", data);
    }
    function method_write_to_sound(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_pbf_callback"];
        members.m_to_sound = ((param) & 0xff);
        (__L0 ? __L0(Number(1)) : typeof members.m_pbf_callback === 'function' ? members.m_pbf_callback(1) : runtime.invoke("m_pbf_callback", 1));
    }
    function method_write_from_sound(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_mcu_int_callback"];
        members.m_from_sound = ((param) & 0xff);
        (__L0 ? __L0(Number(1)) : typeof members.m_mcu_int_callback === 'function' ? members.m_mcu_int_callback(1) : runtime.invoke("m_mcu_int_callback", 1));
    }
    function method_pbf(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_pbf(runtime, members.m_pbf_callback), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_pbf_callback, "bind"));
    }
    function __deref_pbf(runtime, p) {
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
    function method_mcu_int(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_mcu_int(runtime, members.m_mcu_int_callback), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_mcu_int_callback, "bind"));
    }
    function __deref_mcu_int(runtime, p) {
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
    function method_sega_315_5195_mapper_device__pbf(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_sega_315_5195_mapper_device__pbf(runtime, members.m_pbf_callback), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_pbf_callback, "bind"));
    }
    function __deref_sega_315_5195_mapper_device__pbf(runtime, p) {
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
    function method_sega_315_5195_mapper_device__mcu_int(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_sega_315_5195_mapper_device__mcu_int(runtime, members.m_mcu_int_callback), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_mcu_int_callback, "bind"));
    }
    function __deref_sega_315_5195_mapper_device__mcu_int(runtime, p) {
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
        "open_bus_r": method_open_bus_r,
        "write": method_write,
        "read": method_read,
        "map_as_rom": method_map_as_rom,
        "compute_region": method_compute_region,
        "map_as_ram": method_map_as_ram,
        "map_as_handler": method_map_as_handler,
        "pwrite": method_pwrite,
        "write_to_sound": method_write_to_sound,
        "write_from_sound": method_write_from_sound,
        "pbf": method_pbf,
        "mcu_int": method_mcu_int,
        "sega_315_5195_mapper_device::pbf": method_sega_315_5195_mapper_device__pbf,
        "sega_315_5195_mapper_device::mcu_int": method_sega_315_5195_mapper_device__mcu_int
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["STRUCT_OF", "m_cpu.pc", "m_cpu.set_input_line", "m_mcu_int_callback", "m_pbf_callback", "m_reset", "machine", "machine().side_effects_disabled", "owner", "owner().memshare", "rhandler.isnull", "whandler.isnull"];
__alloc_0 = definition.allocations["decrypt_bank"].compiledMethods = (() => {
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
    function method_set_decrypt__fd1089_base_device(runtime, fd1089) {
        const members = runtime.members;
        let __t0, __t1;
        members.m_fd1089 = fd1089;
        (__t1 = members.m_fd1094_cache, __alloc_1.reset(__t1.$c) ?? 0);
    }
    function method_set_decrypt__fd1094_device(runtime, fd1094) {
        const members = runtime.members;
        let __t0;
        members.m_fd1094_cache = runtime.invoke("new::fd1094_decryption_cache", __deref_set_decrypt__fd1094_device(runtime, fd1094));
        members.m_fd1089 = 0;
        (__t0 = (members.m_fd1089_decrypted), typeof __t0.clear === 'function' ? __t0.clear() : typeof __t0.clear === 'number' || typeof __t0.clear === 'boolean' ? __t0.clear : runtime.container(members.m_fd1089_decrypted, "clear"));
    }
    function __deref_set_decrypt__fd1094_device(runtime, p) {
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
    function method_set(runtime, start, end, rgnoffs, src, bank) {
        const members = runtime.members;
        let __t0, __t1, __t2, __t3;
        if (((((((members.m_fd1089 ?? 0)) ? 0 : 1)) && (((((__t0 = (members.m_fd1094_cache ?? 0)) == null ? 0 : Number(__t0)) === 0) ? 1 : 0))) ? 1 : 0)) {
            return;
        }
        if (((((((((((((start) === ((members.m_start ?? 0))) ? 1 : 0)) && ((((end) === ((members.m_end ?? 0))) ? 1 : 0))) ? 1 : 0)) && ((((rgnoffs) === ((members.m_rgnoffs ?? 0))) ? 1 : 0))) ? 1 : 0)) && ((runtime.same(src, (members.m_srcptr ?? 0)) ? 1 : 0))) ? 1 : 0)) {
            return;
        }
        method_reset(runtime);
        members.m_start = start;
        members.m_end = end;
        members.m_rgnoffs = rgnoffs;
        members.m_srcptr = runtime.byteView(src);
        if (((((__t1 = (members.m_fd1094_cache ?? 0)) == null ? 0 : Number(__t1)) !== 0) ? 1 : 0)) {
            (__t3 = members.m_fd1094_cache, __alloc_1.configure(__t3.$c, (members.m_start ?? 0), (((((members.m_end ?? 0)) + (1))) - ((members.m_start ?? 0))), (members.m_rgnoffs ?? 0)) ?? 0);
        }
        method_update(runtime, bank);
    }
    function method_reset(runtime) {
        const members = runtime.members;
        let __t0, __t1, __t2, __t3;
        (__t0 = (members.m_fd1089_decrypted), typeof __t0.clear === 'function' ? __t0.clear() : typeof __t0.clear === 'number' || typeof __t0.clear === 'boolean' ? __t0.clear : runtime.container(members.m_fd1089_decrypted, "clear"));
        if (((((__t1 = (members.m_fd1094_cache ?? 0)) == null ? 0 : Number(__t1)) !== 0) ? 1 : 0)) {
            (__t3 = members.m_fd1094_cache, __alloc_1.reset(__t3.$c) ?? 0);
        }
    }
    function method_update(runtime, bank) {
        const members = runtime.members;
        let __t0, __t1, __t2, __t3, __t4;
        if ((((members.m_srcptr ?? 0)) ? 0 : 1)) {
            return;
        }
        if ((((members.m_fd1089 ?? 0)) ? 1 : 0)) {
            (members.m_fd1089_decrypted = runtime.resize(members.m_fd1089_decrypted, runtime.divide((((((members.m_end ?? 0)) + (1))) - ((members.m_start ?? 0))), 2)));
            (__deref_update(runtime, members.m_fd1089).decrypt?.((members.m_start ?? 0), (((((members.m_end ?? 0)) + (1))) - ((members.m_start ?? 0))), (members.m_rgnoffs ?? 0), __addr_update(runtime, (members.m_fd1089_decrypted ?? 0), 0), runtime.packedView((members.m_srcptr ?? 0), false)) ?? 0);
            (__deref_update(runtime, bank).set_base?.(__addr_update(runtime, (members.m_fd1089_decrypted ?? 0), 0)) ?? 0);
        }
        if (((((__t0 = (members.m_fd1094_cache ?? 0)) == null ? 0 : Number(__t0)) !== 0) ? 1 : 0)) {
            (__deref_update(runtime, bank).set_base?.((__t4 = members.m_fd1094_cache, __alloc_1.decrypted_opcodes(__t4.$c, (__t2 = __deref_update(runtime, (__t1 = (members.m_fd1094_cache).$members, (__t1.m_fd1094))), typeof __t2.state === 'function' ? (__t2.state() ?? 0) : runtime.container((__t1 = (members.m_fd1094_cache).$members, (__t1.m_fd1094)), "state"))) ?? 0)) ?? 0);
        }
    }
    function __addr_update(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function __deref_update(runtime, p) {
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
    function method_clear(runtime) {
        const members = runtime.members;
        members.m_start = 0;
        members.m_end = -1;
        members.m_rgnoffs = 0;
        members.m_srcptr = 0;
    }
    function method_sega_315_5195_mapper_device__decrypt_bank__clear(runtime) {
        const members = runtime.members;
        members.m_start = 0;
        members.m_end = -1;
        members.m_rgnoffs = 0;
        members.m_srcptr = 0;
    }
    function method_sega_315_5195_mapper_device__decrypt_bank__reset(runtime) {
        const members = runtime.members;
        let __t0, __t1, __t2, __t3;
        (__t0 = (members.m_fd1089_decrypted), typeof __t0.clear === 'function' ? __t0.clear() : typeof __t0.clear === 'number' || typeof __t0.clear === 'boolean' ? __t0.clear : runtime.container(members.m_fd1089_decrypted, "clear"));
        if (((((__t1 = (members.m_fd1094_cache ?? 0)) == null ? 0 : Number(__t1)) !== 0) ? 1 : 0)) {
            (__t3 = members.m_fd1094_cache, __alloc_1.reset(__t3.$c) ?? 0);
        }
    }
    function method___construct(runtime) {
        const members = runtime.members;
        members.m_start = 0;
        members.m_end = 0;
        members.m_rgnoffs = -1;
        members.m_srcptr = 0;
        members.m_fd1089 = 0;
        method_reset(runtime);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "set_decrypt__fd1089_base_device": method_set_decrypt__fd1089_base_device,
        "set_decrypt__fd1094_device": method_set_decrypt__fd1094_device,
        "set": method_set,
        "reset": method_reset,
        "update": method_update,
        "clear": method_clear,
        "sega_315_5195_mapper_device::decrypt_bank::clear": method_sega_315_5195_mapper_device__decrypt_bank__clear,
        "sega_315_5195_mapper_device::decrypt_bank::reset": method_sega_315_5195_mapper_device__decrypt_bank__reset,
        "__construct": method___construct
    };
    return __methodTable;
})();
__alloc_1 = definition.allocations["decrypt_bank"].allocations["fd1094_decryption_cache"].compiledMethods = (() => {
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
    function method_fd1094(runtime) {
        const members = runtime.members;
        return (members.m_fd1094 ?? 0);
    }
    function method_reset(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_decrypted_opcodes = members.m_decrypted_opcodes ?? 0;
        for (let __range0 = h_m_decrypted_opcodes, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
            const __range0_item = runtime.readIndex(__range0, __range0_index);
            (__t0 = __deref_reset(runtime, __range0_item), typeof __t0.clear === 'function' ? (__t0.clear() ?? 0) : runtime.container(__range0_item, "clear"));
        }
    }
    function __deref_reset(runtime, p) {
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
    function method_configure(runtime, baseaddress, size, rgnoffset) {
        const members = runtime.members;
        if (((((((((((members.m_baseaddress ?? 0)) !== (baseaddress)) ? 1 : 0)) || (((((members.m_size ?? 0)) !== (size)) ? 1 : 0))) ? 1 : 0)) || (((((members.m_rgnoffset ?? 0)) !== (rgnoffset)) ? 1 : 0))) ? 1 : 0)) {
            members.m_baseaddress = ((baseaddress) >>> 0);
            members.m_size = ((size) >>> 0);
            members.m_rgnoffset = ((rgnoffset) >>> 0);
            method_reset(runtime);
        }
    }
    function method_decrypted_opcodes(runtime, state) {
        const members = runtime.members;
        state = ((state) & 0xff);
        const h_m_decrypted_opcodes = members.m_decrypted_opcodes ?? 0;
        if (((((h_m_decrypted_opcodes[state]).length === 0 ? 1 : 0)) ? 0 : 1)) {
            return __addr_decrypted_opcodes(runtime, h_m_decrypted_opcodes[state], 0);
        }
        runtime.resize(h_m_decrypted_opcodes[state], 1048576);
        cppMemset(runtime, __addr_decrypted_opcodes(runtime, h_m_decrypted_opcodes[state], 0), 0, 2097152);
        (__deref_decrypted_opcodes(runtime, members.m_fd1094).decrypt?.((members.m_baseaddress ?? 0), (members.m_size ?? 0), (members.m_rgnoffset ?? 0), __addr_decrypted_opcodes(runtime, h_m_decrypted_opcodes[state], 0), state) ?? 0);
        return __addr_decrypted_opcodes(runtime, h_m_decrypted_opcodes[state], 0);
    }
    function __addr_decrypted_opcodes(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function __deref_decrypted_opcodes(runtime, p) {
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
    function method_fd1094_decryption_cache__fd1094(runtime) {
        const members = runtime.members;
        return (members.m_fd1094 ?? 0);
    }
    function method_fd1094_(runtime, __assigned) {
        const members = runtime.members;
        members.m_fd1094 = __assigned;
        return (members.m_fd1094 ?? 0);
    }
    function method_fd1094_decryption_cache__fd1094_(runtime, __assigned) {
        const members = runtime.members;
        members.m_fd1094 = __assigned;
        return (members.m_fd1094 ?? 0);
    }
    function method___construct(runtime, fd1094) {
        const members = runtime.members;
        members.m_fd1094 = fd1094;
        members.m_baseaddress = ((0) >>> 0);
        members.m_size = ((0) >>> 0);
        members.m_rgnoffset = ((0) >>> 0);
        method_reset(runtime);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "fd1094": method_fd1094,
        "reset": method_reset,
        "configure": method_configure,
        "decrypted_opcodes": method_decrypted_opcodes,
        "fd1094_decryption_cache::fd1094": method_fd1094_decryption_cache__fd1094,
        "fd1094=": method_fd1094_,
        "fd1094_decryption_cache::fd1094=": method_fd1094_decryption_cache__fd1094_,
        "__construct": method___construct
    };
    return __methodTable;
})();
export const device = definition;
export default device;
