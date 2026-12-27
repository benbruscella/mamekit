import deviceData from './_5a22.device.ir.json' with { type: 'json' };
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
    const __mame_table_0 = ["g65816i_get_reg_M0X0", "g65816i_get_reg_M0X1", "g65816i_get_reg_M1X0", "g65816i_get_reg_M1X1", "g65816i_get_reg_E"];
    const __mame_table_1 = ["g65816i_set_reg_M0X0", "g65816i_set_reg_M0X1", "g65816i_set_reg_M1X0", "g65816i_set_reg_M1X1", "g65816i_set_reg_E"];
    const __mame_table_2 = ["g65816i_set_line_M0X0", "g65816i_set_line_M0X1", "g65816i_set_line_M1X0", "g65816i_set_line_M1X1", "g65816i_set_line_E"];
    const __mame_table_3 = ["g65816i_execute_M0X0", "g65816i_execute_M0X1", "g65816i_execute_M1X0", "g65816i_execute_M1X1", "g65816i_execute_E"];
    function method_g65816i_jump_16(runtime, address) {
        const members = runtime.members;
        members.m_pc = ((((address) & (65535))) & 0xffff);
    }
    function method_g65816i_branch_8(runtime, offset) {
        const members = runtime.members;
        if ((members.m_flag_e ?? 0)) {
            let old_pc = (members.m_pc ?? 0);
            members.m_pc = (((((((members.m_pc ?? 0)) + (((((offset) & (255))) << 24 >> 24)))) & (65535))) & 0xffff);
            if ((((((members.m_pc ?? 0)) ^ (old_pc))) & (65280))) {
                members.m_ICount = ((((members.m_ICount) - (((1) * ((members.m_divider ?? 0)))))) | 0);
            }
        }
        else {
            members.m_pc = (((((((members.m_pc ?? 0)) + (((((offset) & (255))) << 24 >> 24)))) & (65535))) & 0xffff);
        }
    }
    function method_g65816i_branch_16(runtime, offset) {
        const members = runtime.members;
        members.m_pc = (((((((members.m_pc ?? 0)) + (offset))) & (65535))) & 0xffff);
    }
    function method_g65816i_get_reg_p(runtime) {
        const members = runtime.members;
        return (((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
    }
    function method_execute_run(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        let clocks = (((members.m_ICount ?? 0)) | 0);
        members.m_ICount = ((((clocks) - (((__method) => __method ? __method(runtime, (members.m_ICount ?? 0)) : (__L0 ? __L0((members.m_execute ?? 0), (members.m_ICount ?? 0)) : runtime.macro("CALL_METHOD", (members.m_execute ?? 0), (members.m_ICount ?? 0))))(__methodTable[(members.m_execute ?? 0)])))) | 0);
    }
    function method_g65816_get_pc(runtime) {
        const members = runtime.members;
        return (((((members.m_pb ?? 0)) | ((members.m_pc ?? 0)))) >>> 0);
    }
    function method_g65816_get_sp(runtime) {
        const members = runtime.members;
        return (members.m_s ?? 0);
    }
    function method_g65816_set_sp(runtime, val) {
        const members = runtime.members;
        members.m_s = (((((members.m_flag_e ?? 0)) ? (((((val) & (255))) | (256))) : (((val) & (65535))))) & 0xffff);
    }
    function method_execute_set_input(runtime, line, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        ((__method) => __method ? __method(runtime, line, state) : (__L0 ? __L0((members.m_set_line ?? 0), line, state) : runtime.macro("CALL_METHOD", (members.m_set_line ?? 0), line, state)))(__methodTable[(members.m_set_line ?? 0)]);
    }
    function method_get_m_flag(runtime) {
        const members = runtime.members;
        return (members.m_flag_m ?? 0);
    }
    function method_get_x_flag(runtime) {
        const members = runtime.members;
        return (members.m_flag_x ?? 0);
    }
    function method_g65816_restore_state(runtime) {
        const members = runtime.members;
        method_g65816i_set_execution_mode(runtime, (((((members.m_flag_m ?? 0)) >>> (4))) | ((((members.m_flag_x ?? 0)) >>> (4)))));
    }
    function method_g65816i_set_execution_mode(runtime, mode) {
        const members = runtime.members;
        const h_g65816i_opcodes_M0X0 = members.g65816i_opcodes_M0X0 ?? 0;
        const h_g65816i_opcodes_M0X1 = members.g65816i_opcodes_M0X1 ?? 0;
        const h_g65816i_opcodes_M1X0 = members.g65816i_opcodes_M1X0 ?? 0;
        const h_g65816i_opcodes_M1X1 = members.g65816i_opcodes_M1X1 ?? 0;
        const h_g65816i_opcodes_E = members.g65816i_opcodes_E ?? 0;
        switch (mode) {
            case 0:
                {
                    members.m_opcodes = h_g65816i_opcodes_M0X0;
                    break;
                }
            case 1:
                {
                    members.m_opcodes = h_g65816i_opcodes_M0X1;
                    break;
                }
            case 2:
                {
                    members.m_opcodes = h_g65816i_opcodes_M1X0;
                    break;
                }
            case 3:
                {
                    members.m_opcodes = h_g65816i_opcodes_M1X1;
                    break;
                }
            case 4:
                {
                    members.m_opcodes = h_g65816i_opcodes_E;
                    break;
                }
        }
        members.m_get_reg = (__mame_table_0[(((mode) % 5) + 5) % 5] ?? 0);
        members.m_set_reg = (__mame_table_1[(((mode) % 5) + 5) % 5] ?? 0);
        members.m_set_line = (__mame_table_2[(((mode) % 5) + 5) % 5] ?? 0);
        members.m_execute = (__mame_table_3[(((mode) % 5) + 5) % 5] ?? 0);
    }
    function method_g65816_device__state_export(runtime, entry) {
        const members = runtime.members;
        let __t0;
        switch ((__t0 = __deref_g65816_device__state_export(runtime, entry), typeof __t0.index === 'function' ? __t0.index() : typeof __t0.index === 'number' || typeof __t0.index === 'boolean' ? __t0.index : runtime.container(entry, "index"))) {
            case -1:
            case -2:
            case 1:
                {
                    members.m_debugger_temp = ((((((((members.m_pb ?? 0)) | ((members.m_pc ?? 0)))) >>> 0))) >>> 0);
                    break;
                }
            case 7:
                {
                    members.m_debugger_temp = (((((members.m_pb ?? 0)) >>> (16))) >>> 0);
                    break;
                }
            case 8:
                {
                    members.m_debugger_temp = (((((members.m_db ?? 0)) >>> (16))) >>> 0);
                    break;
                }
            case 3:
                {
                    members.m_debugger_temp = (((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
                    break;
                }
            case 4:
                {
                    members.m_debugger_temp = (((((members.m_a ?? 0)) | ((members.m_b ?? 0)))) >>> 0);
                    break;
                }
        }
    }
    function __deref_g65816_device__state_export(runtime, p) {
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
    function method_wdm_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_wdm_handler(runtime, members.m_wdm_w), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_wdm_w, "bind"));
    }
    function __deref_wdm_handler(runtime, p) {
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
    function method_execute_min_cycles(runtime) {
        const members = runtime.members;
        return ((1) >>> 0);
    }
    function method_execute_max_cycles(runtime) {
        const members = runtime.members;
        return ((20) >>> 0);
    }
    function method_g65816i_00_M0X0(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
        method_g65816i_interrupt_software(runtime, 65510);
    }
    function method_g65816i_interrupt_software(runtime, vector) {
        const members = runtime.members;
        if ((members.m_flag_e ?? 0)) {
            members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_push_16(runtime, (members.m_pc ?? 0));
            method_g65816i_push_8(runtime, ((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0)));
            members.m_flag_d = ((0) >>> 0);
            method_g65816i_set_flag_i(runtime, 4);
            members.m_pb = ((0) >>> 0);
            method_g65816i_jump_16(runtime, method_g65816i_read_16_immediate(runtime, vector));
        }
        else {
            members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_push_8(runtime, (((members.m_pb ?? 0)) >>> (16)));
            method_g65816i_push_16(runtime, (members.m_pc ?? 0));
            method_g65816i_push_8(runtime, ((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0)));
            members.m_flag_d = ((0) >>> 0);
            method_g65816i_set_flag_i(runtime, 4);
            members.m_pb = ((0) >>> 0);
            method_g65816i_jump_16(runtime, method_g65816i_read_16_immediate(runtime, vector));
        }
    }
    function method_g65816i_push_16(runtime, value) {
        const members = runtime.members;
        method_g65816i_push_8(runtime, ((value) >>> (8)));
        method_g65816i_push_8(runtime, ((value) & (255)));
    }
    function method_g65816i_push_8(runtime, value) {
        const members = runtime.members;
        method_g65816i_write_8_normal(runtime, (members.m_s ?? 0), value);
        if ((members.m_flag_e ?? 0)) {
            members.m_s = (((((((((members.m_s ?? 0)) - (1))) & (255))) | (256))) & 0xffff);
        }
        else {
            members.m_s = (((((((members.m_s ?? 0)) - (1))) & (65535))) & 0xffff);
        }
    }
    function method_g65816i_write_8_normal(runtime, address, value) {
        const members = runtime.members;
        address = ((address) & (16777215));
        members.m_ICount = ((((members.m_ICount) - (method_bus_5A22_cycle_burst(runtime, address)))) | 0);
        ((members.m_data).write_byte?.(address, ((value) & (255))) ?? 0);
    }
    function method_bus_5A22_cycle_burst(runtime, addr) {
        const members = runtime.members;
        const h_m_cpu_type = members.m_cpu_type ?? 0;
        if ((((h_m_cpu_type) !== (2)) ? 1 : 0)) {
            return ((0) | 0);
        }
        if (((addr) & (4227072))) {
            if (((addr) & (8388608))) {
                return (((((((members.m_fastROM ?? 0)) & (1))) ? (0) : (2))) | 0);
            }
            return ((2) | 0);
        }
        if (((((addr) + (24576))) & (16384))) {
            return ((2) | 0);
        }
        if (((((addr) - (16384))) & (32256))) {
            return ((0) | 0);
        }
        return ((6) | 0);
    }
    function method_g65816i_set_flag_i(runtime, value) {
        const members = runtime.members;
        value = ((value) & (4));
        if (((((((members.m_flag_i ?? 0)) ? 0 : 1)) || (value)) ? 1 : 0)) {
            members.m_flag_i = ((value) >>> 0);
            return;
        }
        members.m_flag_i = ((value) >>> 0);
    }
    function method_g65816i_read_16_immediate(runtime, address) {
        const members = runtime.members;
        return ((((method_g65816i_read_8_immediate(runtime, address)) | (((method_g65816i_read_8_immediate(runtime, ((address) + (1)))) << (8))))) >>> 0);
    }
    function method_g65816i_read_8_immediate(runtime, address) {
        const members = runtime.members;
        address = ((address) & (16777215));
        members.m_ICount = ((((members.m_ICount) - (method_bus_5A22_cycle_burst(runtime, address)))) | 0);
        return ((((members.m_program).read_byte?.(address) ?? 0)) >>> 0);
    }
    function method_g65816i_01_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_read_16_normal(runtime, address) {
        const members = runtime.members;
        return ((((method_g65816i_read_8_normal(runtime, address)) | (((method_g65816i_read_8_normal(runtime, ((address) + (1)))) << (8))))) >>> 0);
    }
    function method_g65816i_read_8_normal(runtime, address) {
        const members = runtime.members;
        address = ((address) & (16777215));
        members.m_ICount = ((((members.m_ICount) - (method_bus_5A22_cycle_burst(runtime, address)))) | 0);
        return ((((members.m_data).read_byte?.(address) ?? 0)) >>> 0);
    }
    function method_EA_DXI(runtime) {
        const members = runtime.members;
        return (((((members.m_db ?? 0)) | (method_g65816i_read_16_direct_x(runtime, method_EA_DX(runtime))))) >>> 0);
    }
    function method_g65816i_read_16_direct_x(runtime, address) {
        const members = runtime.members;
        if (((((members.m_flag_e ?? 0)) && ((((members.m_d ?? 0)) & (255)))) ? 1 : 0)) {
            let lo = ((method_g65816i_read_8_direct(runtime, address)) & 0xff);
            let hi = ((method_g65816i_read_8_direct(runtime, ((((address) & (16776960))) | (((((address) + (1))) & (255)))))) & 0xff);
            return ((((lo) | (((hi) << (8))))) >>> 0);
        }
        else {
            return ((method_g65816i_read_16_direct(runtime, address)) >>> 0);
        }
    }
    function method_g65816i_read_8_direct(runtime, address) {
        const members = runtime.members;
        if (((((members.m_flag_e ?? 0)) && ((((((members.m_d ?? 0)) & (255))) ? 0 : 1))) ? 1 : 0)) {
            address = (((members.m_d ?? 0)) | (((address) & (255))));
            members.m_ICount = ((((members.m_ICount) - (method_bus_5A22_cycle_burst(runtime, address)))) | 0);
        }
        else {
            address = ((address) & (16777215));
            members.m_ICount = ((((members.m_ICount) - (method_bus_5A22_cycle_burst(runtime, address)))) | 0);
        }
        return ((((members.m_data).read_byte?.(address) ?? 0)) >>> 0);
    }
    function method_g65816i_read_16_direct(runtime, address) {
        const members = runtime.members;
        return ((((method_g65816i_read_8_direct(runtime, address)) | (((method_g65816i_read_8_direct(runtime, ((address) + (1)))) << (8))))) >>> 0);
    }
    function method_EA_DX(runtime) {
        const members = runtime.members;
        return (((((((((members.m_d ?? 0)) + (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) + ((members.m_x ?? 0)))) & (65535))) >>> 0);
    }
    function method_EA_IMM8(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
        return (((((members.m_pb ?? 0)) | ((((((members.m_pc ?? 0)) - (1))) & (65535))))) >>> 0);
    }
    function method_g65816i_02_M0X0(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
        method_g65816i_interrupt_software(runtime, 65508);
    }
    function method_g65816i_03_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_EA_S(runtime) {
        const members = runtime.members;
        return (((((((members.m_s ?? 0)) + (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) & (65535))) >>> 0);
    }
    function method_g65816i_04_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) | ((members.m_a ?? 0))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_EA_D(runtime) {
        const members = runtime.members;
        if ((((members.m_d ?? 0)) & (255))) {
            members.m_ICount = ((((members.m_ICount) - (((1) * ((members.m_divider ?? 0)))))) | 0);
        }
        return (((((((members.m_d ?? 0)) + (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) & (65535))) >>> 0);
    }
    function method_g65816i_write_16_direct(runtime, address, value) {
        const members = runtime.members;
        method_g65816i_write_8_direct(runtime, address, ((value) & (255)));
        method_g65816i_write_8_direct(runtime, ((address) + (1)), ((value) >>> (8)));
    }
    function method_g65816i_write_8_direct(runtime, address, value) {
        const members = runtime.members;
        if (((((members.m_flag_e ?? 0)) && ((((((members.m_d ?? 0)) & (255))) ? 0 : 1))) ? 1 : 0)) {
            address = (((members.m_d ?? 0)) | (((address) & (255))));
            members.m_ICount = ((((members.m_ICount) - (method_bus_5A22_cycle_burst(runtime, address)))) | 0);
        }
        else {
            address = ((address) & (16777215));
            members.m_ICount = ((((members.m_ICount) - (method_bus_5A22_cycle_burst(runtime, address)))) | 0);
        }
        ((members.m_data).write_byte?.(address, ((value) & (255))) ?? 0);
    }
    function method_g65816i_05_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_06_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_07_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_EA_DLI(runtime) {
        const members = runtime.members;
        return ((method_g65816i_read_24_normal(runtime, method_EA_D(runtime))) >>> 0);
    }
    function method_g65816i_read_24_normal(runtime, address) {
        const members = runtime.members;
        return ((((((method_g65816i_read_8_normal(runtime, address)) | (((method_g65816i_read_8_normal(runtime, ((address) + (1)))) << (8))))) | (((method_g65816i_read_8_normal(runtime, ((address) + (2)))) << (16))))) >>> 0);
    }
    function method_g65816i_08_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, ((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0)));
    }
    function method_g65816i_09_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_EA_IMM16(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (2))) & 0xffff);
        return (((((members.m_pb ?? 0)) | ((((((members.m_pc ?? 0)) - (2))) & (65535))))) >>> 0);
    }
    function method_g65816i_0a_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (1))) >>> 0);
        members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_0b_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, (members.m_d ?? 0));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_push_16_native(runtime, value) {
        const members = runtime.members;
        method_g65816i_push_8_native(runtime, ((value) >>> (8)));
        method_g65816i_push_8_native(runtime, ((value) & (255)));
    }
    function method_g65816i_push_8_native(runtime, value) {
        const members = runtime.members;
        method_g65816i_write_8_normal(runtime, (members.m_s ?? 0), value);
        members.m_s = (((((((members.m_s ?? 0)) - (1))) & (65535))) & 0xffff);
    }
    function method_g65816i_update_reg_s(runtime) {
        const members = runtime.members;
        if ((members.m_flag_e ?? 0)) {
            members.m_s = (((((((members.m_s ?? 0)) & (255))) | (256))) & 0xffff);
        }
    }
    function method_g65816i_0c_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) | ((members.m_a ?? 0))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_EA_A(runtime) {
        const members = runtime.members;
        return (((((members.m_db ?? 0)) | (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0);
    }
    function method_g65816i_write_16_normal(runtime, address, value) {
        const members = runtime.members;
        method_g65816i_write_8_normal(runtime, address, ((value) & (255)));
        method_g65816i_write_8_normal(runtime, ((address) + (1)), ((value) >>> (8)));
    }
    function method_g65816i_0d_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_0e_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_0f_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_EA_AL(runtime) {
        const members = runtime.members;
        return ((method_g65816i_read_24_immediate(runtime, method_EA_IMM24(runtime))) >>> 0);
    }
    function method_g65816i_read_24_immediate(runtime, address) {
        const members = runtime.members;
        return ((((((method_g65816i_read_8_immediate(runtime, address)) | (((method_g65816i_read_8_immediate(runtime, ((address) + (1)))) << (8))))) | (((method_g65816i_read_8_immediate(runtime, ((address) + (2)))) << (16))))) >>> 0);
    }
    function method_EA_IMM24(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (3))) & 0xffff);
        return (((((members.m_pb ?? 0)) | ((((((members.m_pc ?? 0)) - (3))) & (65535))))) >>> 0);
    }
    function method_g65816i_10_M0X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_n ?? 0)) & (128))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_11_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_EA_DIY(runtime) {
        const members = runtime.members;
        let tmp = (((members.m_db ?? 0)) | (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))));
        if (((((tmp) ^ (((tmp) + ((members.m_y ?? 0)))))) & (65280))) {
            members.m_ICount = ((((members.m_ICount) - (((1) * ((members.m_divider ?? 0)))))) | 0);
        }
        return ((((tmp) + ((members.m_y ?? 0)))) >>> 0);
    }
    function method_g65816i_12_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_EA_DI(runtime) {
        const members = runtime.members;
        return (((((members.m_db ?? 0)) | (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0);
    }
    function method_g65816i_13_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_EA_SIY(runtime) {
        const members = runtime.members;
        return ((((((method_g65816i_read_16_normal(runtime, (((members.m_s ?? 0)) + (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime)))))) | ((members.m_db ?? 0)))) + ((members.m_y ?? 0)))) >>> 0);
    }
    function method_g65816i_14_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) & ((~(members.m_a ?? 0)))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_15_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_16_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_17_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_EA_DLIY(runtime) {
        const members = runtime.members;
        return ((((method_g65816i_read_24_normal(runtime, method_EA_D(runtime))) + ((members.m_y ?? 0)))) >>> 0);
    }
    function method_g65816i_18_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = ((0) >>> 0);
    }
    function method_g65816i_19_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_EA_AY(runtime) {
        const members = runtime.members;
        let tmp = method_EA_A(runtime);
        if (((((tmp) ^ (((tmp) + ((members.m_y ?? 0)))))) & (65280))) {
            members.m_ICount = ((((members.m_ICount) - (((1) * ((members.m_divider ?? 0)))))) | 0);
        }
        return ((((tmp) + ((members.m_y ?? 0)))) >>> 0);
    }
    function method_g65816i_1a_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((((((members.m_a ?? 0)) + (1))) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_1b_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_s = (((((members.m_a ?? 0)) | ((members.m_b ?? 0)))) & 0xffff);
    }
    function method_g65816i_1c_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) & ((~(members.m_a ?? 0)))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_1d_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_EA_AX(runtime) {
        const members = runtime.members;
        let tmp = method_EA_A(runtime);
        if (((((tmp) ^ (((tmp) + ((members.m_x ?? 0)))))) & (65280))) {
            members.m_ICount = ((((members.m_ICount) - (((1) * ((members.m_divider ?? 0)))))) | 0);
        }
        return ((((tmp) + ((members.m_x ?? 0)))) >>> 0);
    }
    function method_g65816i_1e_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((9) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_1f_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_EA_ALX(runtime) {
        const members = runtime.members;
        return ((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0);
    }
    function method_g65816i_20_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        method_g65816i_push_16(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_jump_16(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_21_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_22_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AL(runtime)) >>> 0);
        method_g65816i_push_8_native(runtime, (((members.m_pb ?? 0)) >>> (16)));
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_update_reg_s(runtime);
        method_g65816i_jump_24(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_jump_24(runtime, address) {
        const members = runtime.members;
        members.m_pb = ((((address) & (16711680))) >>> 0);
        members.m_pc = ((((address) & (65535))) & 0xffff);
    }
    function method_g65816i_23_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_24_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_16_direct(runtime, method_EA_D(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_n = (((((members.m_flag_n ?? 0)) >>> (8))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_25_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_26_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_27_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_28_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, method_g65816i_pull_8(runtime));
    }
    function method_g65816i_set_reg_p(runtime, value) {
        const members = runtime.members;
        if ((members.m_flag_e ?? 0)) {
            members.m_flag_n = ((value) >>> 0);
            members.m_flag_v = ((((value) << (1))) >>> 0);
            members.m_flag_d = ((((value) & (8))) >>> 0);
            members.m_flag_z = ((((((value) & (2))) ? 0 : 1)) >>> 0);
            members.m_flag_c = ((((value) << (8))) >>> 0);
            method_g65816i_set_flag_i(runtime, value);
        }
        else {
            members.m_flag_n = ((value) >>> 0);
            members.m_flag_v = ((((value) << (1))) >>> 0);
            members.m_flag_d = ((((value) & (8))) >>> 0);
            members.m_flag_z = ((((((value) & (2))) ? 0 : 1)) >>> 0);
            members.m_flag_c = ((((value) << (8))) >>> 0);
            method_g65816i_set_flag_mx(runtime, value);
            method_g65816i_set_flag_i(runtime, value);
        }
    }
    function method_g65816i_set_flag_mx(runtime, value) {
        const members = runtime.members;
        if ((members.m_flag_m ?? 0)) {
            if (((((value) & (32))) ? 0 : 1)) {
                members.m_a = ((((members.m_a) | ((members.m_b ?? 0)))) >>> 0);
                members.m_b = ((0) >>> 0);
                members.m_flag_m = ((0) >>> 0);
            }
        }
        else {
            if (((value) & (32))) {
                members.m_b = (((((members.m_a ?? 0)) & (65280))) >>> 0);
                members.m_a = (((((members.m_a ?? 0)) & (255))) >>> 0);
                members.m_flag_m = ((32) >>> 0);
            }
        }
        if ((members.m_flag_x ?? 0)) {
            if (((((value) & (16))) ? 0 : 1)) {
                members.m_flag_x = ((0) >>> 0);
            }
        }
        else {
            if (((value) & (16))) {
                members.m_x = (((((members.m_x ?? 0)) & (255))) >>> 0);
                members.m_y = (((((members.m_y ?? 0)) & (255))) >>> 0);
                members.m_flag_x = ((16) >>> 0);
            }
        }
        method_g65816i_set_execution_mode(runtime, (((((members.m_flag_m ?? 0)) >>> (4))) | ((((members.m_flag_x ?? 0)) >>> (4)))));
    }
    function method_g65816i_pull_8(runtime) {
        const members = runtime.members;
        if ((members.m_flag_e ?? 0)) {
            members.m_s = (((((((((members.m_s ?? 0)) + (1))) & (255))) | (256))) & 0xffff);
        }
        else {
            members.m_s = (((((((members.m_s ?? 0)) + (1))) & (65535))) & 0xffff);
        }
        return ((method_g65816i_read_8_normal(runtime, (members.m_s ?? 0))) >>> 0);
    }
    function method_g65816i_29_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_2a_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((((members.m_a ?? 0)) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_2b_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d = ((method_g65816i_pull_16_native(runtime)) >>> 0))) >>> 0);
        method_g65816i_update_reg_s(runtime);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_pull_16_native(runtime) {
        const members = runtime.members;
        let res = method_g65816i_pull_8_native(runtime);
        return ((((res) | (((method_g65816i_pull_8_native(runtime)) << (8))))) >>> 0);
    }
    function method_g65816i_pull_8_native(runtime) {
        const members = runtime.members;
        members.m_s = (((((((members.m_s ?? 0)) + (1))) & (65535))) & 0xffff);
        return ((method_g65816i_read_8_normal(runtime, (members.m_s ?? 0))) >>> 0);
    }
    function method_g65816i_2c_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_16_normal(runtime, method_EA_A(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_n = (((((members.m_flag_n ?? 0)) >>> (8))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_2d_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_2e_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_2f_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_30_M0X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_n ?? 0)) & (128))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_31_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_32_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_33_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_34_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_n = (((((members.m_flag_n ?? 0)) >>> (8))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_35_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_36_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_37_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_38_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = ((256) >>> 0);
    }
    function method_g65816i_39_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_3a_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((((((members.m_a ?? 0)) - (1))) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_3b_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((members.m_s ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_3c_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_n = (((((members.m_flag_n ?? 0)) >>> (8))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_3d_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_3e_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((9) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_3f_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_40_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, method_g65816i_pull_8(runtime));
        method_g65816i_jump_16(runtime, method_g65816i_pull_16(runtime));
        members.m_pb = ((((method_g65816i_pull_8(runtime)) << (16))) >>> 0);
    }
    function method_g65816i_pull_16(runtime) {
        const members = runtime.members;
        let res = method_g65816i_pull_8(runtime);
        return ((((res) | (((method_g65816i_pull_8(runtime)) << (8))))) >>> 0);
    }
    function method_g65816i_41_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_42_M0X0(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_wdm_w"];
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        (__L0 ? __L0(Number((members.m_source ?? 0))) : typeof members.m_wdm_w === 'function' ? members.m_wdm_w((members.m_source ?? 0)) : runtime.invoke("m_wdm_w", (members.m_source ?? 0)));
    }
    function method_g65816i_43_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_44_M0X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_source = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_db = (((members.m_destination ?? 0)) >>> 0);
        members.m_a = ((((members.m_a) | ((members.m_b ?? 0)))) >>> 0);
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((members.m_destination ?? 0)) | ((members.m_y ?? 0))), method_g65816i_read_8_normal(runtime, (((members.m_source ?? 0)) | ((members.m_x ?? 0)))));
        members.m_x = (((((((members.m_x ?? 0)) - (1))) & (65535))) >>> 0);
        members.m_y = (((((((members.m_y ?? 0)) - (1))) & (65535))) >>> 0);
        members.m_a = ((((members.m_a) - (1))) >>> 0);
        if (((((((members.m_a ?? 0)) & (65535))) !== (65535)) ? 1 : 0)) {
            members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
        }
    }
    function method_g65816i_45_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_46_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_47_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_48_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16(runtime, (members.m_a ?? 0));
    }
    function method_g65816i_49_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_4a_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) >>> (1))) >>> 0))) >>> 0);
    }
    function method_g65816i_4b_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (((members.m_pb ?? 0)) >>> (16)));
    }
    function method_g65816i_4c_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_EA_A(runtime));
    }
    function method_g65816i_4d_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_4e_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_4f_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_50_M0X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_v ?? 0)) & (128))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_51_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_52_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_53_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_54_M0X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_source = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_db = (((members.m_destination ?? 0)) >>> 0);
        members.m_a = ((((members.m_a) | ((members.m_b ?? 0)))) >>> 0);
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((members.m_destination ?? 0)) | ((members.m_y ?? 0))), method_g65816i_read_8_normal(runtime, (((members.m_source ?? 0)) | ((members.m_x ?? 0)))));
        members.m_x = (((((((members.m_x ?? 0)) + (1))) & (65535))) >>> 0);
        members.m_y = (((((((members.m_y ?? 0)) + (1))) & (65535))) >>> 0);
        members.m_a = ((((members.m_a) - (1))) >>> 0);
        if (((((((members.m_a ?? 0)) & (65535))) !== (65535)) ? 1 : 0)) {
            members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
        }
    }
    function method_g65816i_55_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_56_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_57_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_58_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_flag_i(runtime, 0);
    }
    function method_g65816i_59_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_5a_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16(runtime, (members.m_y ?? 0));
    }
    function method_g65816i_5b_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d = (((members.m_a ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_5c_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_EA_AL(runtime));
    }
    function method_g65816i_5d_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_5e_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((9) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_5f_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_60_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, ((method_g65816i_pull_16(runtime)) + (1)));
    }
    function method_g65816i_61_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_62_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0);
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) + ((members.m_source ?? 0))));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_63_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_S(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_64_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_D(runtime), 0);
    }
    function method_g65816i_65_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_direct(runtime, method_EA_D(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_66_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) | ((((((members.m_flag_c ?? 0)) << (8))) & (65536))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_67_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_68_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_pull_16(runtime)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_69_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_6a_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_a = ((((members.m_a) | ((((((members.m_flag_c ?? 0)) << (8))) & (65536))))) >>> 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) >>> (1))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_6b_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_g65816i_pull_24_native(runtime));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_pull_24_native(runtime) {
        const members = runtime.members;
        let res = method_g65816i_pull_8_native(runtime);
        res = ((res) | (((method_g65816i_pull_8_native(runtime)) << (8))));
        return ((((((((res) + (1))) & (65535))) | (((method_g65816i_pull_8_native(runtime)) << (16))))) >>> 0);
    }
    function method_g65816i_6c_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_EA_AI(runtime));
    }
    function method_EA_AI(runtime) {
        const members = runtime.members;
        return ((method_g65816i_read_16_normal(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime)))) >>> 0);
    }
    function method_g65816i_6d_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_A(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_6e_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) | ((((((members.m_flag_c ?? 0)) << (8))) & (65536))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_6f_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_70_M0X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_v ?? 0)) & (128))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_71_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_72_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_73_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_74_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_DX(runtime), 0);
    }
    function method_g65816i_75_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_76_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) | ((((((members.m_flag_c ?? 0)) << (8))) & (65536))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_77_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_78_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_flag_i(runtime, 4);
    }
    function method_g65816i_79_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_7a_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = ((method_g65816i_pull_16(runtime)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_7b_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((members.m_d ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_7c_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_g65816i_read_16_immediate(runtime, (((members.m_pb ?? 0)) | (((((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) + ((members.m_x ?? 0)))) & (65535))))));
    }
    function method_g65816i_7d_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_7e_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((9) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) | ((((((members.m_flag_c ?? 0)) << (8))) & (65536))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_7f_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_80_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_branch_8(runtime, method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime)));
    }
    function method_g65816i_81_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_DXI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_82_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_branch_16(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime)));
    }
    function method_g65816i_83_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_S(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_84_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_D(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_85_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_D(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_86_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_D(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_87_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_DLI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_88_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((((((members.m_y ?? 0)) - (1))) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_89_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((((members.m_a ?? 0)) & (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0);
    }
    function method_g65816i_8a_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((members.m_x ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_8b_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (((members.m_db ?? 0)) >>> (16)));
    }
    function method_g65816i_8c_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_A(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_8d_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_A(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_8e_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_A(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_8f_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_AL(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_90_M0X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_c ?? 0)) & (256))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_91_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_DIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_92_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_DI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_93_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_SIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_94_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_DX(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_95_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_DX(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_96_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_DY(runtime), (members.m_x ?? 0));
    }
    function method_EA_DY(runtime) {
        const members = runtime.members;
        return (((((((((members.m_d ?? 0)) + (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) + ((members.m_y ?? 0)))) & (65535))) >>> 0);
    }
    function method_g65816i_97_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_DLIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_98_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((members.m_y ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_99_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_AY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_9a_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_s = (((members.m_x ?? 0)) & 0xffff);
    }
    function method_g65816i_9b_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((members.m_x ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_9c_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_A(runtime), 0);
    }
    function method_g65816i_9d_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_AX(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_9e_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_AX(runtime), 0);
    }
    function method_g65816i_9f_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)), (members.m_a ?? 0));
    }
    function method_g65816i_a0_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a1_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a2_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a3_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_S(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a4_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = ((method_g65816i_read_16_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a5_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a6_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = ((method_g65816i_read_16_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a7_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a8_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((members.m_a ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a9_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_aa_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((members.m_a ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_ab_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = ((method_g65816i_pull_8_native(runtime)) >>> 0))) >>> 0);
        method_g65816i_update_reg_s(runtime);
        members.m_db = (((((members.m_flag_z ?? 0)) << (16))) >>> 0);
    }
    function method_g65816i_ac_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = ((method_g65816i_read_16_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_ad_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_ae_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = ((method_g65816i_read_16_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_af_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b0_M0X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_c ?? 0)) & (256))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_b1_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b2_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b3_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b4_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = ((method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b5_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b6_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = ((method_g65816i_read_16_direct(runtime, method_EA_DY(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b7_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b8_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_v = ((0) >>> 0);
    }
    function method_g65816i_b9_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_ba_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((members.m_s ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_bb_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((members.m_y ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_bc_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = ((method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_bd_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_be_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = ((method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_bf_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_c0_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_c1_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_c2_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) & ((~method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))));
    }
    function method_g65816i_c3_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_S(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_c4_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_c5_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_c6_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) - (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_c7_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_c8_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((((((members.m_y ?? 0)) + (1))) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_c9_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_ca_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((((((members.m_x ?? 0)) - (1))) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_cb_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((0) | 0);
        members.m_stopped = ((((members.m_stopped) | (1))) >>> 0);
    }
    function method_g65816i_cc_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_cd_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_ce_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) - (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_cf_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_d0_M0X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((members.m_flag_z ?? 0)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_d1_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_d2_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_d3_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_d4_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, (((members.m_db ?? 0)) | (method_g65816i_read_16_normal(runtime, method_EA_D(runtime)))));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_d5_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_d6_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) - (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_d7_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_d8_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_d = ((0) >>> 0);
    }
    function method_g65816i_d9_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_da_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16(runtime, (members.m_x ?? 0));
    }
    function method_g65816i_db_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((0) | 0);
        members.m_stopped = ((((members.m_stopped) | (2))) >>> 0);
    }
    function method_g65816i_dc_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_g65816i_read_24_normal(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))));
    }
    function method_g65816i_dd_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_de_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((9) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) - (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_df_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_e0_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_e1_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_e2_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) | (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime)))));
    }
    function method_g65816i_e3_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_S(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_e4_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_e5_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_direct(runtime, method_EA_D(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_e6_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) + (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_e7_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_e8_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((((((members.m_x ?? 0)) + (1))) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_e9_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_ea_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_eb_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
        members.m_a = (((((((((members.m_a ?? 0)) << (8))) & (65535))) | ((members.m_flag_z ?? 0)))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_ec_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_ed_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_A(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_ee_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) + (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_ef_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_f0_M0X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_z ?? 0)) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_f1_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_f2_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_f3_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_f4_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime)));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_f5_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_f6_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) + (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_f7_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_f8_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_d = ((8) >>> 0);
    }
    function method_g65816i_f9_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_fa_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = ((method_g65816i_pull_16(runtime)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_fb_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) >>> 0);
        members.m_flag_c = (((((members.m_flag_e ?? 0)) << (8))) >>> 0);
        method_g65816i_set_flag_e(runtime, (members.m_source ?? 0));
    }
    function method_g65816i_set_flag_e(runtime, value) {
        const members = runtime.members;
        if ((members.m_flag_e ?? 0)) {
            if (((value) ? 0 : 1)) {
                members.m_flag_e = ((0) >>> 0);
                method_g65816i_set_execution_mode(runtime, 3);
            }
        }
        else {
            if (value) {
                if ((((members.m_flag_m ?? 0)) ? 0 : 1)) {
                    members.m_b = (((((members.m_a ?? 0)) & (65280))) >>> 0);
                    members.m_a = ((((members.m_a) & (255))) >>> 0);
                    members.m_flag_m = ((32) >>> 0);
                }
                if ((((members.m_flag_x ?? 0)) ? 0 : 1)) {
                    members.m_x = (((((members.m_x ?? 0)) & (255))) >>> 0);
                    members.m_y = (((((members.m_y ?? 0)) & (255))) >>> 0);
                    members.m_flag_x = ((16) >>> 0);
                }
                members.m_s = (((((((members.m_s ?? 0)) & (255))) | (256))) & 0xffff);
                members.m_flag_e = ((1) >>> 0);
                method_g65816i_set_execution_mode(runtime, 4);
            }
        }
    }
    function method_g65816i_fc_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_g65816i_read_16_immediate(runtime, (((members.m_pb ?? 0)) | (((((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) + ((members.m_x ?? 0)))) & (65535)))))) >>> 0);
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_update_reg_s(runtime);
        method_g65816i_jump_16(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_fd_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_fe_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((9) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) + (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_ff_M0X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_set_line_M0X0(runtime, line, state) {
        const members = runtime.members;
        switch (line) {
            case 0:
                {
                    switch (state) {
                        case 0:
                            {
                                members.m_line_irq = ((0) >>> 0);
                                return;
                            }
                        case 1:
                        case 2:
                            {
                                members.m_line_irq = ((1) >>> 0);
                            }
                    }
                    if ((members.m_flag_i ?? 0)) {
                        if ((((members.m_stopped ?? 0)) & (1))) {
                            members.m_stopped = ((((members.m_stopped) & (-2))) >>> 0);
                        }
                    }
                    return;
                }
            case 1:
                {
                    if ((((state) === (0)) ? 1 : 0)) {
                        members.m_line_nmi = ((0) >>> 0);
                        return;
                    }
                    if ((((members.m_line_nmi ?? 0)) ? 0 : 1)) {
                        members.m_line_nmi = ((1) >>> 0);
                        members.m_stopped = ((((members.m_stopped) & (-2))) >>> 0);
                        if ((((members.m_stopped ?? 0)) ? 0 : 1)) {
                            method_g65816i_interrupt_nmi(runtime);
                        }
                    }
                    return;
                }
            case 3:
                {
                    members.m_flag_v = ((128) >>> 0);
                    break;
                }
            case 5:
            case 2:
            case 4:
                {
                    return;
                }
        }
    }
    function method_g65816i_interrupt_nmi(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["standard_irq_callback"];
        (__L0 ? __L0(1, ((((((members.m_pb ?? 0)) | ((members.m_pc ?? 0)))) >>> 0))) : runtime.macro("standard_irq_callback", 1, ((((((members.m_pb ?? 0)) | ((members.m_pc ?? 0)))) >>> 0))));
        if ((members.m_flag_e ?? 0)) {
            members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_push_16(runtime, (members.m_pc ?? 0));
            method_g65816i_push_8(runtime, ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) & (-17)));
            members.m_flag_d = ((0) >>> 0);
            members.m_pb = ((0) >>> 0);
            method_g65816i_jump_16(runtime, method_g65816i_read_16_vector(runtime, (((members.m_flag_e ?? 0)) ? (65530) : (65514))));
        }
        else {
            members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_push_8(runtime, (((members.m_pb ?? 0)) >>> (16)));
            method_g65816i_push_16(runtime, (members.m_pc ?? 0));
            method_g65816i_push_8(runtime, ((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0)));
            members.m_flag_d = ((0) >>> 0);
            members.m_pb = ((0) >>> 0);
            method_g65816i_jump_16(runtime, method_g65816i_read_16_vector(runtime, (((members.m_flag_e ?? 0)) ? (65530) : (65514))));
        }
    }
    function method_g65816i_read_16_vector(runtime, address) {
        const members = runtime.members;
        return ((((method_g65816i_read_8_vector(runtime, address)) | (((method_g65816i_read_8_vector(runtime, ((address) + (1)))) << (8))))) >>> 0);
    }
    function method_g65816i_read_8_vector(runtime, address) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["has_space"], __L1 = __l["space"];
        members.m_ICount = ((((members.m_ICount) - (method_bus_5A22_cycle_burst(runtime, address)))) | 0);
        if ((__L0 ? __L0(4) : runtime.macro("has_space", 4))) {
            return (((((__L1 ? __L1(4) : runtime.macro("space", 4))).read_byte?.(((address) & (31))) ?? 0)) >>> 0);
        }
        else {
            return ((((members.m_program).read_byte?.(address) ?? 0)) >>> 0);
        }
    }
    function method_g65816i_get_reg_M0X0(runtime, regnum) {
        const members = runtime.members;
        switch (regnum) {
            case 4:
                {
                    return (((((members.m_b ?? 0)) | ((members.m_a ?? 0)))) >>> 0);
                }
            case 5:
                {
                    return (((members.m_x ?? 0)) >>> 0);
                }
            case 6:
                {
                    return (((members.m_y ?? 0)) >>> 0);
                }
            case 2:
                {
                    return (((members.m_s ?? 0)) >>> 0);
                }
            case -1:
                {
                    return (((members.m_pc ?? 0)) >>> 0);
                }
            case 1:
                {
                    return (((members.m_pc ?? 0)) >>> 0);
                }
            case 7:
                {
                    return (((((members.m_pb ?? 0)) >>> (16))) >>> 0);
                }
            case 8:
                {
                    return (((((members.m_db ?? 0)) >>> (16))) >>> 0);
                }
            case 9:
                {
                    return (((members.m_d ?? 0)) >>> 0);
                }
            case 3:
                {
                    return ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) >>> 0);
                }
            case 11:
                {
                    return (((members.m_line_nmi ?? 0)) >>> 0);
                }
            case 12:
                {
                    return (((members.m_line_irq ?? 0)) >>> 0);
                }
            case -2:
                {
                    return (((members.m_ppc ?? 0)) >>> 0);
                }
            case 13:
                {
                    return (((members.m_fastROM ?? 0)) >>> 0);
                }
        }
        return ((0) >>> 0);
    }
    function method_g65816i_set_reg_M0X0(runtime, regnum, val) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        switch (regnum) {
            case -1:
            case 1:
                {
                    members.m_pc = ((((val) & (65535))) & 0xffff);
                    break;
                }
            case 2:
                {
                    members.m_s = ((((val) & (65535))) & 0xffff);
                    break;
                }
            case 3:
                {
                    method_g65816i_set_reg_p(runtime, val);
                    break;
                }
            case 4:
                {
                    members.m_a = ((((val) & (65535))) >>> 0);
                    break;
                }
            case 5:
                {
                    members.m_x = ((((val) & (65535))) >>> 0);
                    break;
                }
            case 6:
                {
                    members.m_y = ((((val) & (65535))) >>> 0);
                    break;
                }
            case 8:
                {
                    members.m_db = ((((val) & (255))) >>> 0);
                    break;
                }
            case 7:
                {
                    members.m_pb = ((((val) & (255))) >>> 0);
                    break;
                }
            case 11:
                {
                    ((__method) => __method ? __method(runtime, 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : (__L0 ? __L0((members.m_set_line ?? 0), 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : runtime.macro("CALL_METHOD", (members.m_set_line ?? 0), 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1)))))(__methodTable[(members.m_set_line ?? 0)]);
                    break;
                }
            case 12:
                {
                    ((__method) => __method ? __method(runtime, 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : (__L0 ? __L0((members.m_set_line ?? 0), 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : runtime.macro("CALL_METHOD", (members.m_set_line ?? 0), 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1)))))(__methodTable[(members.m_set_line ?? 0)]);
                    break;
                }
            case 13:
                {
                    members.m_fastROM = ((val) >>> 0);
                    break;
                }
        }
    }
    function method_g65816i_execute_M0X0(runtime, clocks) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        method_g65816i_check_maskable_interrupt(runtime);
        if ((members.m_stopped ?? 0)) {
            /* debugger_wait_hook: no effect */
        }
        else {
            members.m_ICount = ((clocks) | 0);
            do {
                method_g65816i_check_maskable_interrupt(runtime);
                members.m_ppc = (((members.m_pc ?? 0)) & 0xffff);
                /* debugger_instruction_hook: no effect */
                members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
                members.m_ir = ((method_g65816i_read_8_opcode(runtime, (((members.m_pb ?? 0)) | ((members.m_ppc ?? 0))))) >>> 0);
                ((__method) => __method ? __method(runtime) : (__L0 ? __L0(runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0))) : runtime.macro("CALL_METHOD", runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0)))))((cppMethodAt((members.m_opcodes ?? 0), (members.m_ir ?? 0)) ?? __methodTable[runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0))]));
            } while ((((((((members.m_ICount ?? 0)) > (0)) ? 1 : 0)) && (((((((((((members.m_flag_e ?? 0)) === (0)) ? 1 : 0)) && (((((members.m_flag_m ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_flag_x ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0));
            return ((((clocks) - ((members.m_ICount ?? 0)))) | 0);
        }
        return ((clocks) | 0);
    }
    function method_g65816i_check_maskable_interrupt(runtime) {
        const members = runtime.members;
        if ((((((((((((members.m_stopped ?? 0)) & (2))) ? 0 : 1)) && ((members.m_line_irq ?? 0))) ? 1 : 0)) && ((((members.m_flag_i ?? 0)) ? 0 : 1))) ? 1 : 0)) {
            method_g65816i_interrupt_hardware(runtime, (((members.m_flag_e ?? 0)) ? (65534) : (65518)));
            members.m_stopped = ((((members.m_stopped) & (-2))) >>> 0);
        }
    }
    function method_g65816i_interrupt_hardware(runtime, vector) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["standard_irq_callback"];
        (__L0 ? __L0(0, ((((((members.m_pb ?? 0)) | ((members.m_pc ?? 0)))) >>> 0))) : runtime.macro("standard_irq_callback", 0, ((((((members.m_pb ?? 0)) | ((members.m_pc ?? 0)))) >>> 0))));
        if ((members.m_flag_e ?? 0)) {
            members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_push_16(runtime, (members.m_pc ?? 0));
            method_g65816i_push_8(runtime, ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) & (-17)));
            members.m_flag_d = ((0) >>> 0);
            method_g65816i_set_flag_i(runtime, 4);
            members.m_pb = ((0) >>> 0);
            method_g65816i_jump_16(runtime, method_g65816i_read_16_vector(runtime, vector));
        }
        else {
            members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_push_8(runtime, (((members.m_pb ?? 0)) >>> (16)));
            method_g65816i_push_16(runtime, (members.m_pc ?? 0));
            method_g65816i_push_8(runtime, ((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0)));
            members.m_flag_d = ((0) >>> 0);
            method_g65816i_set_flag_i(runtime, 4);
            members.m_pb = ((0) >>> 0);
            method_g65816i_jump_16(runtime, method_g65816i_read_16_vector(runtime, vector));
        }
    }
    function method_g65816i_read_8_opcode(runtime, address) {
        const members = runtime.members;
        address = ((address) & (16777215));
        members.m_ICount = ((((members.m_ICount) - (method_bus_5A22_cycle_burst(runtime, address)))) | 0);
        return ((((members.m_opcode).read_byte?.(address) ?? 0)) >>> 0);
    }
    function method_g65816_device__wdm_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_g65816_device__wdm_handler(runtime, members.m_wdm_w), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_wdm_w, "bind"));
    }
    function __deref_g65816_device__wdm_handler(runtime, p) {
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
    function method_g65816_device__execute_min_cycles(runtime) {
        const members = runtime.members;
        return ((1) >>> 0);
    }
    function method_g65816_device__execute_max_cycles(runtime) {
        const members = runtime.members;
        return ((20) >>> 0);
    }
    function method_g65816i_00_M0X1(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
        method_g65816i_interrupt_software(runtime, 65510);
    }
    function method_g65816i_01_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_02_M0X1(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
        method_g65816i_interrupt_software(runtime, 65508);
    }
    function method_g65816i_03_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_04_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) | ((members.m_a ?? 0))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_05_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_06_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_07_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_08_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, ((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0)));
    }
    function method_g65816i_09_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_0a_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (1))) >>> 0);
        members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_0b_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, (members.m_d ?? 0));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_0c_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) | ((members.m_a ?? 0))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_0d_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_0e_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_0f_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_10_M0X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_n ?? 0)) & (128))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_11_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_12_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_13_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_14_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) & ((~(members.m_a ?? 0)))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_15_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_16_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_17_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_18_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = ((0) >>> 0);
    }
    function method_g65816i_19_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_1a_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((((((members.m_a ?? 0)) + (1))) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_1b_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_s = (((((members.m_a ?? 0)) | ((members.m_b ?? 0)))) & 0xffff);
    }
    function method_g65816i_1c_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) & ((~(members.m_a ?? 0)))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_1d_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_1e_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((9) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_1f_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_20_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        method_g65816i_push_16(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_jump_16(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_21_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_22_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AL(runtime)) >>> 0);
        method_g65816i_push_8_native(runtime, (((members.m_pb ?? 0)) >>> (16)));
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_update_reg_s(runtime);
        method_g65816i_jump_24(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_23_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_24_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_16_direct(runtime, method_EA_D(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_n = (((((members.m_flag_n ?? 0)) >>> (8))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_25_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_26_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_27_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_28_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, method_g65816i_pull_8(runtime));
    }
    function method_g65816i_29_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_2a_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((((members.m_a ?? 0)) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_2b_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d = ((method_g65816i_pull_16_native(runtime)) >>> 0))) >>> 0);
        method_g65816i_update_reg_s(runtime);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_2c_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_16_normal(runtime, method_EA_A(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_n = (((((members.m_flag_n ?? 0)) >>> (8))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_2d_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_2e_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_2f_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_30_M0X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_n ?? 0)) & (128))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_31_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_32_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_33_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_34_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_n = (((((members.m_flag_n ?? 0)) >>> (8))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_35_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_36_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_37_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_38_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = ((256) >>> 0);
    }
    function method_g65816i_39_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_3a_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((((((members.m_a ?? 0)) - (1))) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_3b_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((members.m_s ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_3c_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_n = (((((members.m_flag_n ?? 0)) >>> (8))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_3d_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_3e_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((9) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_3f_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_40_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, method_g65816i_pull_8(runtime));
        method_g65816i_jump_16(runtime, method_g65816i_pull_16(runtime));
        members.m_pb = ((((method_g65816i_pull_8(runtime)) << (16))) >>> 0);
    }
    function method_g65816i_41_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_42_M0X1(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_wdm_w"];
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        (__L0 ? __L0(Number((members.m_source ?? 0))) : typeof members.m_wdm_w === 'function' ? members.m_wdm_w((members.m_source ?? 0)) : runtime.invoke("m_wdm_w", (members.m_source ?? 0)));
    }
    function method_g65816i_43_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_44_M0X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_source = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_db = (((members.m_destination ?? 0)) >>> 0);
        members.m_a = ((((members.m_a) | ((members.m_b ?? 0)))) >>> 0);
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((members.m_destination ?? 0)) | ((members.m_y ?? 0))), method_g65816i_read_8_normal(runtime, (((members.m_source ?? 0)) | ((members.m_x ?? 0)))));
        members.m_x = (((((((members.m_x ?? 0)) - (1))) & (255))) >>> 0);
        members.m_y = (((((((members.m_y ?? 0)) - (1))) & (255))) >>> 0);
        members.m_a = ((((members.m_a) - (1))) >>> 0);
        if (((((((members.m_a ?? 0)) & (65535))) !== (65535)) ? 1 : 0)) {
            members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
        }
    }
    function method_g65816i_45_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_46_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_47_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_48_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16(runtime, (members.m_a ?? 0));
    }
    function method_g65816i_49_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_4a_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) >>> (1))) >>> 0))) >>> 0);
    }
    function method_g65816i_4b_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (((members.m_pb ?? 0)) >>> (16)));
    }
    function method_g65816i_4c_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_EA_A(runtime));
    }
    function method_g65816i_4d_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_4e_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_4f_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_50_M0X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_v ?? 0)) & (128))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_51_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_52_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_53_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_54_M0X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_source = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_db = (((members.m_destination ?? 0)) >>> 0);
        members.m_a = ((((members.m_a) | ((members.m_b ?? 0)))) >>> 0);
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((members.m_destination ?? 0)) | ((members.m_y ?? 0))), method_g65816i_read_8_normal(runtime, (((members.m_source ?? 0)) | ((members.m_x ?? 0)))));
        members.m_x = (((((((members.m_x ?? 0)) + (1))) & (255))) >>> 0);
        members.m_y = (((((((members.m_y ?? 0)) + (1))) & (255))) >>> 0);
        members.m_a = ((((members.m_a) - (1))) >>> 0);
        if (((((((members.m_a ?? 0)) & (65535))) !== (65535)) ? 1 : 0)) {
            members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
        }
    }
    function method_g65816i_55_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_56_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_57_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_58_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_flag_i(runtime, 0);
    }
    function method_g65816i_59_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_5a_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (members.m_y ?? 0));
    }
    function method_g65816i_5b_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d = (((members.m_a ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_5c_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_EA_AL(runtime));
    }
    function method_g65816i_5d_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_5e_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((9) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_5f_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_60_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, ((method_g65816i_pull_16(runtime)) + (1)));
    }
    function method_g65816i_61_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_62_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0);
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) + ((members.m_source ?? 0))));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_63_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_S(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_64_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_D(runtime), 0);
    }
    function method_g65816i_65_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_direct(runtime, method_EA_D(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_66_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) | ((((((members.m_flag_c ?? 0)) << (8))) & (65536))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_67_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_68_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_pull_16(runtime)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_69_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_6a_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_a = ((((members.m_a) | ((((((members.m_flag_c ?? 0)) << (8))) & (65536))))) >>> 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) >>> (1))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_6b_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_g65816i_pull_24_native(runtime));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_6c_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_EA_AI(runtime));
    }
    function method_g65816i_6d_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_A(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_6e_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) | ((((((members.m_flag_c ?? 0)) << (8))) & (65536))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_6f_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_70_M0X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_v ?? 0)) & (128))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_71_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_72_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_73_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_74_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_DX(runtime), 0);
    }
    function method_g65816i_75_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_76_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) | ((((((members.m_flag_c ?? 0)) << (8))) & (65536))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_77_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_78_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_flag_i(runtime, 4);
    }
    function method_g65816i_79_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_7a_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_pull_8(runtime)) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_7b_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((members.m_d ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_7c_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_g65816i_read_16_immediate(runtime, (((members.m_pb ?? 0)) | (((((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) + ((members.m_x ?? 0)))) & (65535))))));
    }
    function method_g65816i_7d_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_7e_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((9) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) | ((((((members.m_flag_c ?? 0)) << (8))) & (65536))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_7f_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) > (2559)) ? 1 : 0)) {
                result = ((((result) + (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) > (40959)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) + (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_80_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_branch_8(runtime, method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime)));
    }
    function method_g65816i_81_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_DXI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_82_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_branch_16(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime)));
    }
    function method_g65816i_83_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_S(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_84_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_D(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_85_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_D(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_86_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_D(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_87_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_DLI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_88_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = (((((((members.m_y ?? 0)) - (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_89_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((((members.m_a ?? 0)) & (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0);
    }
    function method_g65816i_8a_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((members.m_x ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_8b_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (((members.m_db ?? 0)) >>> (16)));
    }
    function method_g65816i_8c_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_A(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_8d_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_A(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_8e_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_A(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_8f_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_AL(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_90_M0X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_c ?? 0)) & (256))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_91_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_DIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_92_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_DI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_93_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_SIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_94_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_DX(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_95_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_DX(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_96_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_DY(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_97_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_DLIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_98_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((members.m_y ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_99_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_AY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_9a_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_s = (((members.m_x ?? 0)) & 0xffff);
    }
    function method_g65816i_9b_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((members.m_x ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_9c_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_A(runtime), 0);
    }
    function method_g65816i_9d_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_AX(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_9e_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_AX(runtime), 0);
    }
    function method_g65816i_9f_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)), (members.m_a ?? 0));
    }
    function method_g65816i_a0_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a1_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a2_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a3_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_S(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a4_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a5_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a6_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a7_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a8_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((((members.m_a ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_a9_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_aa_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((((members.m_a ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_ab_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = ((method_g65816i_pull_8_native(runtime)) >>> 0))) >>> 0);
        method_g65816i_update_reg_s(runtime);
        members.m_db = (((((members.m_flag_z ?? 0)) << (16))) >>> 0);
    }
    function method_g65816i_ac_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_ad_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_ae_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_af_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b0_M0X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_c ?? 0)) & (256))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_b1_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b2_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b3_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b4_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b5_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b6_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_direct(runtime, method_EA_DY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b7_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b8_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_v = ((0) >>> 0);
    }
    function method_g65816i_b9_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_ba_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((((members.m_s ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_bb_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((members.m_y ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_bc_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_bd_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_be_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_bf_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = ((method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_c0_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c1_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_c2_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) & ((~method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))));
    }
    function method_g65816i_c3_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_S(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_c4_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c5_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_c6_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) - (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_c7_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_c8_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = (((((((members.m_y ?? 0)) + (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_c9_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_ca_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = (((((((members.m_x ?? 0)) - (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_cb_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((0) | 0);
        members.m_stopped = ((((members.m_stopped) | (1))) >>> 0);
    }
    function method_g65816i_cc_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_cd_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_ce_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) - (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_cf_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_d0_M0X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((members.m_flag_z ?? 0)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_d1_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_d2_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_d3_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_d4_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, (((members.m_db ?? 0)) | (method_g65816i_read_16_normal(runtime, method_EA_D(runtime)))));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_d5_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_d6_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) - (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_d7_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_d8_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_d = ((0) >>> 0);
    }
    function method_g65816i_d9_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_da_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (members.m_x ?? 0));
    }
    function method_g65816i_db_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((0) | 0);
        members.m_stopped = ((((members.m_stopped) | (2))) >>> 0);
    }
    function method_g65816i_dc_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_g65816i_read_24_normal(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))));
    }
    function method_g65816i_dd_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_de_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((9) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) - (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_df_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_e0_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_e1_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DXI(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_e2_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) | (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime)))));
    }
    function method_g65816i_e3_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_S(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_e4_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_e5_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_direct(runtime, method_EA_D(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_e6_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) + (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_e7_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DLI(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_e8_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = (((((((members.m_x ?? 0)) + (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_e9_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_ea_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_eb_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
        members.m_a = (((((((((members.m_a ?? 0)) << (8))) & (65535))) | ((members.m_flag_z ?? 0)))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_ec_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_ed_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_A(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_ee_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) + (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_ef_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_AL(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_f0_M0X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_z ?? 0)) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_f1_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DIY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_f2_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DI(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_f3_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_SIY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_f4_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime)));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_f5_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_f6_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_direct(runtime, (members.m_destination ?? 0))) + (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_f7_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_DLIY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_f8_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_d = ((8) >>> 0);
    }
    function method_g65816i_f9_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_fa_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_pull_8(runtime)) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_fb_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) >>> 0);
        members.m_flag_c = (((((members.m_flag_e ?? 0)) << (8))) >>> 0);
        method_g65816i_set_flag_e(runtime, (members.m_source ?? 0));
    }
    function method_g65816i_fc_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_g65816i_read_16_immediate(runtime, (((members.m_pb ?? 0)) | (((((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) + ((members.m_x ?? 0)))) & (65535)))))) >>> 0);
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_update_reg_s(runtime);
        method_g65816i_jump_16(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_fd_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_fe_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((9) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_z = ((((((method_g65816i_read_16_normal(runtime, (members.m_destination ?? 0))) + (1))) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        method_g65816i_write_16_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_ff_M0X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0);
        let result = ((0) | 0);
        let r0 = ((0) | 0);
        let r1 = ((0) | 0);
        let carry = ((0) | 0);
        r0 = (((members.m_a ?? 0)) | 0);
        r1 = (((members.m_source ?? 0)) | 0);
        r1 = ((((r1) ^ (65535))) | 0);
        carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            result = ((((((r0) + (r1))) + (carry))) | 0);
        }
        else {
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            carry = (((((result) > (255)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (3840))) + (((r1) & (3840))))) + (((carry) << (8))))) + (((result) & (255))))) | 0);
            if ((((result) <= (4095)) ? 1 : 0)) {
                result = ((((result) - (1536))) | 0);
            }
            carry = (((((result) > (4095)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (61440))) + (((r1) & (61440))))) + (((carry) << (12))))) + (((result) & (4095))))) | 0);
        }
        members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (32768))) >>> 0);
        members.m_flag_v = ((((members.m_flag_v) >>> (8))) >>> 0);
        if (((((members.m_flag_d ?? 0)) && ((((result) <= (65535)) ? 1 : 0))) ? 1 : 0)) {
            result = ((((result) - (24576))) | 0);
        }
        members.m_flag_c = (((((((result) > (65535)) ? 1 : 0)) ? (256) : (0))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((result) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_a ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_set_line_M0X1(runtime, line, state) {
        const members = runtime.members;
        switch (line) {
            case 0:
                {
                    switch (state) {
                        case 0:
                            {
                                members.m_line_irq = ((0) >>> 0);
                                return;
                            }
                        case 1:
                        case 2:
                            {
                                members.m_line_irq = ((1) >>> 0);
                            }
                    }
                    if ((members.m_flag_i ?? 0)) {
                        if ((((members.m_stopped ?? 0)) & (1))) {
                            members.m_stopped = ((((members.m_stopped) & (-2))) >>> 0);
                        }
                    }
                    return;
                }
            case 1:
                {
                    if ((((state) === (0)) ? 1 : 0)) {
                        members.m_line_nmi = ((0) >>> 0);
                        return;
                    }
                    if ((((members.m_line_nmi ?? 0)) ? 0 : 1)) {
                        members.m_line_nmi = ((1) >>> 0);
                        members.m_stopped = ((((members.m_stopped) & (-2))) >>> 0);
                        if ((((members.m_stopped ?? 0)) ? 0 : 1)) {
                            method_g65816i_interrupt_nmi(runtime);
                        }
                    }
                    return;
                }
            case 3:
                {
                    members.m_flag_v = ((128) >>> 0);
                    break;
                }
            case 5:
            case 2:
            case 4:
                {
                    return;
                }
        }
    }
    function method_g65816i_get_reg_M0X1(runtime, regnum) {
        const members = runtime.members;
        switch (regnum) {
            case 4:
                {
                    return (((((members.m_b ?? 0)) | ((members.m_a ?? 0)))) >>> 0);
                }
            case 5:
                {
                    return (((members.m_x ?? 0)) >>> 0);
                }
            case 6:
                {
                    return (((members.m_y ?? 0)) >>> 0);
                }
            case 2:
                {
                    return (((members.m_s ?? 0)) >>> 0);
                }
            case -1:
                {
                    return (((members.m_pc ?? 0)) >>> 0);
                }
            case 1:
                {
                    return (((members.m_pc ?? 0)) >>> 0);
                }
            case 7:
                {
                    return (((((members.m_pb ?? 0)) >>> (16))) >>> 0);
                }
            case 8:
                {
                    return (((((members.m_db ?? 0)) >>> (16))) >>> 0);
                }
            case 9:
                {
                    return (((members.m_d ?? 0)) >>> 0);
                }
            case 3:
                {
                    return ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) >>> 0);
                }
            case 11:
                {
                    return (((members.m_line_nmi ?? 0)) >>> 0);
                }
            case 12:
                {
                    return (((members.m_line_irq ?? 0)) >>> 0);
                }
            case -2:
                {
                    return (((members.m_ppc ?? 0)) >>> 0);
                }
            case 13:
                {
                    return (((members.m_fastROM ?? 0)) >>> 0);
                }
        }
        return ((0) >>> 0);
    }
    function method_g65816i_set_reg_M0X1(runtime, regnum, val) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        switch (regnum) {
            case -1:
            case 1:
                {
                    members.m_pc = ((((val) & (65535))) & 0xffff);
                    break;
                }
            case 2:
                {
                    members.m_s = ((((val) & (65535))) & 0xffff);
                    break;
                }
            case 3:
                {
                    method_g65816i_set_reg_p(runtime, val);
                    break;
                }
            case 4:
                {
                    members.m_a = ((((val) & (65535))) >>> 0);
                    break;
                }
            case 5:
                {
                    members.m_x = ((((val) & (255))) >>> 0);
                    break;
                }
            case 6:
                {
                    members.m_y = ((((val) & (255))) >>> 0);
                    break;
                }
            case 8:
                {
                    members.m_db = ((((val) & (255))) >>> 0);
                    break;
                }
            case 7:
                {
                    members.m_pb = ((((val) & (255))) >>> 0);
                    break;
                }
            case 11:
                {
                    ((__method) => __method ? __method(runtime, 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : (__L0 ? __L0((members.m_set_line ?? 0), 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : runtime.macro("CALL_METHOD", (members.m_set_line ?? 0), 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1)))))(__methodTable[(members.m_set_line ?? 0)]);
                    break;
                }
            case 12:
                {
                    ((__method) => __method ? __method(runtime, 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : (__L0 ? __L0((members.m_set_line ?? 0), 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : runtime.macro("CALL_METHOD", (members.m_set_line ?? 0), 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1)))))(__methodTable[(members.m_set_line ?? 0)]);
                    break;
                }
            case 13:
                {
                    members.m_fastROM = ((val) >>> 0);
                    break;
                }
        }
    }
    function method_g65816i_execute_M0X1(runtime, clocks) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        method_g65816i_check_maskable_interrupt(runtime);
        if ((members.m_stopped ?? 0)) {
            /* debugger_wait_hook: no effect */
        }
        else {
            members.m_ICount = ((clocks) | 0);
            do {
                method_g65816i_check_maskable_interrupt(runtime);
                members.m_ppc = (((members.m_pc ?? 0)) & 0xffff);
                /* debugger_instruction_hook: no effect */
                members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
                members.m_ir = ((method_g65816i_read_8_opcode(runtime, (((members.m_pb ?? 0)) | ((members.m_ppc ?? 0))))) >>> 0);
                ((__method) => __method ? __method(runtime) : (__L0 ? __L0(runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0))) : runtime.macro("CALL_METHOD", runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0)))))((cppMethodAt((members.m_opcodes ?? 0), (members.m_ir ?? 0)) ?? __methodTable[runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0))]));
            } while ((((((((members.m_ICount ?? 0)) > (0)) ? 1 : 0)) && (((((((((((members.m_flag_e ?? 0)) === (0)) ? 1 : 0)) && (((((members.m_flag_m ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_flag_x ?? 0)) === (16)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0));
            return ((((clocks) - ((members.m_ICount ?? 0)))) | 0);
        }
        return ((clocks) | 0);
    }
    function method_g65816i_00_M1X0(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
        method_g65816i_interrupt_software(runtime, 65510);
    }
    function method_g65816i_01_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_02_M1X0(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
        method_g65816i_interrupt_software(runtime, 65508);
    }
    function method_g65816i_03_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_04_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) | ((members.m_a ?? 0))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_05_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_06_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_07_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_08_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, ((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0)));
    }
    function method_g65816i_09_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_0a_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_0b_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, (members.m_d ?? 0));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_0c_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) | ((members.m_a ?? 0))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_0d_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_0e_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_0f_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_10_M1X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_n ?? 0)) & (128))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_11_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_12_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_13_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_14_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) & ((~(members.m_a ?? 0)))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_15_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_16_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_17_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_18_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = ((0) >>> 0);
    }
    function method_g65816i_19_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_1a_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((((members.m_a ?? 0)) + (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_1b_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_s = (((((members.m_a ?? 0)) | ((members.m_b ?? 0)))) & 0xffff);
    }
    function method_g65816i_1c_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) & ((~(members.m_a ?? 0)))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_1d_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_1e_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_1f_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_20_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        method_g65816i_push_16(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_jump_16(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_21_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_22_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AL(runtime)) >>> 0);
        method_g65816i_push_8_native(runtime, (((members.m_pb ?? 0)) >>> (16)));
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_update_reg_s(runtime);
        method_g65816i_jump_24(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_23_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_24_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_25_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_26_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_27_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_28_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, method_g65816i_pull_8(runtime));
    }
    function method_g65816i_29_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_2a_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((((members.m_a ?? 0)) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_2b_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d = ((method_g65816i_pull_16_native(runtime)) >>> 0))) >>> 0);
        method_g65816i_update_reg_s(runtime);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_2c_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_2d_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_2e_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_2f_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_30_M1X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_n ?? 0)) & (128))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_31_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_32_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_33_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_34_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_35_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_36_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_37_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_38_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = ((256) >>> 0);
    }
    function method_g65816i_39_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_3a_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((((members.m_a ?? 0)) - (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_3b_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_s ?? 0)) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        members.m_a = (((((members.m_s ?? 0)) & (255))) >>> 0);
        members.m_b = (((((members.m_s ?? 0)) & (65280))) >>> 0);
    }
    function method_g65816i_3c_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_3d_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_3e_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_3f_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_40_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, method_g65816i_pull_8(runtime));
        method_g65816i_jump_16(runtime, method_g65816i_pull_16(runtime));
        members.m_pb = ((((method_g65816i_pull_8(runtime)) << (16))) >>> 0);
    }
    function method_g65816i_41_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_42_M1X0(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_wdm_w"];
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        (__L0 ? __L0(Number((members.m_source ?? 0))) : typeof members.m_wdm_w === 'function' ? members.m_wdm_w((members.m_source ?? 0)) : runtime.invoke("m_wdm_w", (members.m_source ?? 0)));
    }
    function method_g65816i_43_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_44_M1X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_source = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_db = (((members.m_destination ?? 0)) >>> 0);
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((members.m_destination ?? 0)) | ((members.m_y ?? 0))), method_g65816i_read_8_normal(runtime, (((members.m_source ?? 0)) | ((members.m_x ?? 0)))));
        members.m_x = (((((((members.m_x ?? 0)) - (1))) & (65535))) >>> 0);
        members.m_y = (((((((members.m_y ?? 0)) - (1))) & (65535))) >>> 0);
        members.m_a = ((((members.m_a) - (1))) >>> 0);
        members.m_a = ((((members.m_a) & (255))) >>> 0);
        if (((((((members.m_a ?? 0)) & (255))) !== (255)) ? 1 : 0)) {
            members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
        }
        else {
            members.m_b = ((((members.m_b) - (256))) >>> 0);
            members.m_b = ((((members.m_b) & (65280))) >>> 0);
            if (((((((members.m_b ?? 0)) & (65280))) !== (65280)) ? 1 : 0)) {
                members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
            }
        }
    }
    function method_g65816i_45_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_46_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_47_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_48_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (members.m_a ?? 0));
    }
    function method_g65816i_49_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_4a_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) >>> (1))) >>> 0))) >>> 0);
    }
    function method_g65816i_4b_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (((members.m_pb ?? 0)) >>> (16)));
    }
    function method_g65816i_4c_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_EA_A(runtime));
    }
    function method_g65816i_4d_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_4e_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_4f_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_50_M1X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_v ?? 0)) & (128))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_51_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_52_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_53_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_54_M1X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_source = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_db = (((members.m_destination ?? 0)) >>> 0);
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((members.m_destination ?? 0)) | ((members.m_y ?? 0))), method_g65816i_read_8_normal(runtime, (((members.m_source ?? 0)) | ((members.m_x ?? 0)))));
        members.m_x = (((((((members.m_x ?? 0)) + (1))) & (65535))) >>> 0);
        members.m_y = (((((((members.m_y ?? 0)) + (1))) & (65535))) >>> 0);
        members.m_a = ((((members.m_a) - (1))) >>> 0);
        members.m_a = ((((members.m_a) & (255))) >>> 0);
        if (((((((members.m_a ?? 0)) & (255))) !== (255)) ? 1 : 0)) {
            members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
        }
        else {
            members.m_b = ((((members.m_b) - (256))) >>> 0);
            members.m_b = ((((members.m_b) & (65280))) >>> 0);
            if (((((((members.m_b ?? 0)) & (65280))) !== (65280)) ? 1 : 0)) {
                members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
            }
        }
    }
    function method_g65816i_55_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_56_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_57_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_58_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_flag_i(runtime, 0);
    }
    function method_g65816i_59_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_5a_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16(runtime, (members.m_y ?? 0));
    }
    function method_g65816i_5b_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d = (((((members.m_a ?? 0)) | ((members.m_b ?? 0)))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_5c_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_EA_AL(runtime));
    }
    function method_g65816i_5d_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_5e_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_5f_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_60_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, ((method_g65816i_pull_16(runtime)) + (1)));
    }
    function method_g65816i_61_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_62_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0);
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) + ((members.m_source ?? 0))));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_63_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_S(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_64_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_D(runtime), 0);
    }
    function method_g65816i_65_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_66_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_67_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_68_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_pull_8(runtime)) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_69_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_6a_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_a = ((((members.m_a) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) >>> (1))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_6b_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_g65816i_pull_24_native(runtime));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_6c_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_EA_AI(runtime));
    }
    function method_g65816i_6d_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_6e_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_6f_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_70_M1X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_v ?? 0)) & (128))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_71_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_72_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_73_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_74_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_DX(runtime), 0);
    }
    function method_g65816i_75_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_76_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_77_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_78_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_flag_i(runtime, 4);
    }
    function method_g65816i_79_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_7a_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = ((method_g65816i_pull_16(runtime)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_7b_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d ?? 0)) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        members.m_a = (((((members.m_d ?? 0)) & (255))) >>> 0);
        members.m_b = (((((members.m_d ?? 0)) & (65280))) >>> 0);
    }
    function method_g65816i_7c_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_g65816i_read_16_immediate(runtime, (((members.m_pb ?? 0)) | (((((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) + ((members.m_x ?? 0)))) & (65535))))));
    }
    function method_g65816i_7d_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_7e_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_7f_M1X0(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_80_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_branch_8(runtime, method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime)));
    }
    function method_g65816i_81_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DXI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_82_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_branch_16(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime)));
    }
    function method_g65816i_83_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_S(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_84_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_D(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_85_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_D(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_86_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_D(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_87_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DLI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_88_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((((((members.m_y ?? 0)) - (1))) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_89_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((((members.m_a ?? 0)) & (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0);
    }
    function method_g65816i_8a_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((((members.m_x ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_8b_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (((members.m_db ?? 0)) >>> (16)));
    }
    function method_g65816i_8c_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_A(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_8d_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_A(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_8e_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_normal(runtime, method_EA_A(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_8f_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_AL(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_90_M1X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_c ?? 0)) & (256))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_91_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_92_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_93_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_SIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_94_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_DX(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_95_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_DX(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_96_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_16_direct(runtime, method_EA_DY(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_97_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DLIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_98_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((((members.m_y ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_99_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_AY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_9a_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_s = (((members.m_x ?? 0)) & 0xffff);
    }
    function method_g65816i_9b_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((members.m_x ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_9c_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_A(runtime), 0);
    }
    function method_g65816i_9d_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_AX(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_9e_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_AX(runtime), 0);
    }
    function method_g65816i_9f_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)), (members.m_a ?? 0));
    }
    function method_g65816i_a0_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a1_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a2_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a3_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_S(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a4_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = ((method_g65816i_read_16_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a5_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a6_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = ((method_g65816i_read_16_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a7_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a8_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((((members.m_b ?? 0)) | ((members.m_a ?? 0)))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_a9_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_aa_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((((members.m_b ?? 0)) | ((members.m_a ?? 0)))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_ab_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = ((method_g65816i_pull_8_native(runtime)) >>> 0))) >>> 0);
        method_g65816i_update_reg_s(runtime);
        members.m_db = (((((members.m_flag_z ?? 0)) << (16))) >>> 0);
    }
    function method_g65816i_ac_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = ((method_g65816i_read_16_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_ad_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_ae_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = ((method_g65816i_read_16_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_af_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b0_M1X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_c ?? 0)) & (256))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_b1_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b2_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b3_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b4_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = ((method_g65816i_read_16_direct(runtime, method_EA_DX(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b5_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b6_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = ((method_g65816i_read_16_direct(runtime, method_EA_DY(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_b7_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b8_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_v = ((0) >>> 0);
    }
    function method_g65816i_b9_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_ba_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((members.m_s ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_bb_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((members.m_y ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_bc_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = ((method_g65816i_read_16_normal(runtime, method_EA_AX(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_bd_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_be_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = ((method_g65816i_read_16_normal(runtime, method_EA_AY(runtime))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_bf_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_c0_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_c1_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c2_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) & ((~method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))));
    }
    function method_g65816i_c3_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_S(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c4_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_c5_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c6_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) - (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_c7_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c8_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((((((members.m_y ?? 0)) + (1))) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_y ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_c9_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_ca_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((((((members.m_x ?? 0)) - (1))) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_cb_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((0) | 0);
        members.m_stopped = ((((members.m_stopped) | (1))) >>> 0);
    }
    function method_g65816i_cc_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_cd_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_ce_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) - (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_cf_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d0_M1X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((members.m_flag_z ?? 0)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_d1_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d2_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d3_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d4_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, (((members.m_db ?? 0)) | (method_g65816i_read_16_normal(runtime, method_EA_D(runtime)))));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_d5_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d6_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) - (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_d7_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d8_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_d = ((0) >>> 0);
    }
    function method_g65816i_d9_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_da_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16(runtime, (members.m_x ?? 0));
    }
    function method_g65816i_db_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((0) | 0);
        members.m_stopped = ((((members.m_stopped) | (2))) >>> 0);
    }
    function method_g65816i_dc_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_g65816i_read_24_normal(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))));
    }
    function method_g65816i_dd_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_de_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) - (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_df_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_e0_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_e1_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_e2_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) | (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime)))));
    }
    function method_g65816i_e3_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_S(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_e4_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_16_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_e5_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_e6_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) + (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_e7_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_e8_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((((((members.m_x ?? 0)) + (1))) & (65535))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_x ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_e9_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_ea_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_eb_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((((members.m_b ?? 0)) >>> (8))) >>> 0);
        members.m_b = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_a = (((members.m_flag_z ?? 0)) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_ec_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_16_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_z = (((((members.m_flag_c ?? 0)) & (65535))) >>> 0);
        members.m_flag_n = (((((members.m_flag_c ?? 0)) >>> (8))) >>> 0);
        members.m_flag_c = (((~(((members.m_flag_c ?? 0)) >>> (8)))) >>> 0);
    }
    function method_g65816i_ed_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_ee_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) + (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_ef_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f0_M1X0(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_z ?? 0)) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_f1_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f2_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f3_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f4_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime)));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_f5_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f6_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) + (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_f7_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f8_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_d = ((8) >>> 0);
    }
    function method_g65816i_f9_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_fa_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = ((method_g65816i_pull_16(runtime)) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_fb_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) >>> 0);
        members.m_flag_c = (((((members.m_flag_e ?? 0)) << (8))) >>> 0);
        method_g65816i_set_flag_e(runtime, (members.m_source ?? 0));
    }
    function method_g65816i_fc_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_g65816i_read_16_immediate(runtime, (((members.m_pb ?? 0)) | (((((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) + ((members.m_x ?? 0)))) & (65535)))))) >>> 0);
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_update_reg_s(runtime);
        method_g65816i_jump_16(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_fd_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_fe_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) + (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_ff_M1X0(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_set_line_M1X0(runtime, line, state) {
        const members = runtime.members;
        switch (line) {
            case 0:
                {
                    switch (state) {
                        case 0:
                            {
                                members.m_line_irq = ((0) >>> 0);
                                return;
                            }
                        case 1:
                        case 2:
                            {
                                members.m_line_irq = ((1) >>> 0);
                            }
                    }
                    if ((members.m_flag_i ?? 0)) {
                        if ((((members.m_stopped ?? 0)) & (1))) {
                            members.m_stopped = ((((members.m_stopped) & (-2))) >>> 0);
                        }
                    }
                    return;
                }
            case 1:
                {
                    if ((((state) === (0)) ? 1 : 0)) {
                        members.m_line_nmi = ((0) >>> 0);
                        return;
                    }
                    if ((((members.m_line_nmi ?? 0)) ? 0 : 1)) {
                        members.m_line_nmi = ((1) >>> 0);
                        members.m_stopped = ((((members.m_stopped) & (-2))) >>> 0);
                        if ((((members.m_stopped ?? 0)) ? 0 : 1)) {
                            method_g65816i_interrupt_nmi(runtime);
                        }
                    }
                    return;
                }
            case 3:
                {
                    members.m_flag_v = ((128) >>> 0);
                    break;
                }
            case 5:
            case 2:
            case 4:
                {
                    return;
                }
        }
    }
    function method_g65816i_get_reg_M1X0(runtime, regnum) {
        const members = runtime.members;
        switch (regnum) {
            case 4:
                {
                    return (((((members.m_b ?? 0)) | ((members.m_a ?? 0)))) >>> 0);
                }
            case 5:
                {
                    return (((members.m_x ?? 0)) >>> 0);
                }
            case 6:
                {
                    return (((members.m_y ?? 0)) >>> 0);
                }
            case 2:
                {
                    return (((members.m_s ?? 0)) >>> 0);
                }
            case -1:
                {
                    return (((members.m_pc ?? 0)) >>> 0);
                }
            case 1:
                {
                    return (((members.m_pc ?? 0)) >>> 0);
                }
            case 7:
                {
                    return (((((members.m_pb ?? 0)) >>> (16))) >>> 0);
                }
            case 8:
                {
                    return (((((members.m_db ?? 0)) >>> (16))) >>> 0);
                }
            case 9:
                {
                    return (((members.m_d ?? 0)) >>> 0);
                }
            case 3:
                {
                    return ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) >>> 0);
                }
            case 11:
                {
                    return (((members.m_line_nmi ?? 0)) >>> 0);
                }
            case 12:
                {
                    return (((members.m_line_irq ?? 0)) >>> 0);
                }
            case -2:
                {
                    return (((members.m_ppc ?? 0)) >>> 0);
                }
            case 13:
                {
                    return (((members.m_fastROM ?? 0)) >>> 0);
                }
        }
        return ((0) >>> 0);
    }
    function method_g65816i_set_reg_M1X0(runtime, regnum, val) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        switch (regnum) {
            case -1:
            case 1:
                {
                    members.m_pc = ((((val) & (65535))) & 0xffff);
                    break;
                }
            case 2:
                {
                    members.m_s = ((((val) & (65535))) & 0xffff);
                    break;
                }
            case 3:
                {
                    method_g65816i_set_reg_p(runtime, val);
                    break;
                }
            case 4:
                {
                    members.m_a = ((((val) & (255))) >>> 0);
                    members.m_b = ((((val) & (65280))) >>> 0);
                    break;
                }
            case 5:
                {
                    members.m_x = ((((val) & (65535))) >>> 0);
                    break;
                }
            case 6:
                {
                    members.m_y = ((((val) & (65535))) >>> 0);
                    break;
                }
            case 8:
                {
                    members.m_db = ((((val) & (255))) >>> 0);
                    break;
                }
            case 7:
                {
                    members.m_pb = ((((val) & (255))) >>> 0);
                    break;
                }
            case 11:
                {
                    ((__method) => __method ? __method(runtime, 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : (__L0 ? __L0((members.m_set_line ?? 0), 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : runtime.macro("CALL_METHOD", (members.m_set_line ?? 0), 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1)))))(__methodTable[(members.m_set_line ?? 0)]);
                    break;
                }
            case 12:
                {
                    ((__method) => __method ? __method(runtime, 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : (__L0 ? __L0((members.m_set_line ?? 0), 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : runtime.macro("CALL_METHOD", (members.m_set_line ?? 0), 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1)))))(__methodTable[(members.m_set_line ?? 0)]);
                    break;
                }
            case 13:
                {
                    members.m_fastROM = ((val) >>> 0);
                    break;
                }
        }
    }
    function method_g65816i_execute_M1X0(runtime, clocks) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        method_g65816i_check_maskable_interrupt(runtime);
        if ((members.m_stopped ?? 0)) {
            /* debugger_wait_hook: no effect */
        }
        else {
            members.m_ICount = ((clocks) | 0);
            do {
                method_g65816i_check_maskable_interrupt(runtime);
                members.m_ppc = (((members.m_pc ?? 0)) & 0xffff);
                /* debugger_instruction_hook: no effect */
                members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
                members.m_ir = ((method_g65816i_read_8_opcode(runtime, (((members.m_pb ?? 0)) | ((members.m_ppc ?? 0))))) >>> 0);
                ((__method) => __method ? __method(runtime) : (__L0 ? __L0(runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0))) : runtime.macro("CALL_METHOD", runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0)))))((cppMethodAt((members.m_opcodes ?? 0), (members.m_ir ?? 0)) ?? __methodTable[runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0))]));
            } while ((((((((members.m_ICount ?? 0)) > (0)) ? 1 : 0)) && (((((((((((members.m_flag_e ?? 0)) === (0)) ? 1 : 0)) && (((((members.m_flag_m ?? 0)) === (32)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_flag_x ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0));
            return ((((clocks) - ((members.m_ICount ?? 0)))) | 0);
        }
        return ((clocks) | 0);
    }
    function method_g65816i_00_M1X1(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
        method_g65816i_interrupt_software(runtime, 65510);
    }
    function method_g65816i_01_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_02_M1X1(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
        method_g65816i_interrupt_software(runtime, 65508);
    }
    function method_g65816i_03_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_04_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) | ((members.m_a ?? 0))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_05_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_06_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_07_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_08_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, ((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0)));
    }
    function method_g65816i_09_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_0a_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_0b_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, (members.m_d ?? 0));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_0c_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) | ((members.m_a ?? 0))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_0d_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_0e_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_0f_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_10_M1X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_n ?? 0)) & (128))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_11_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_12_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_13_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_14_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) & ((~(members.m_a ?? 0)))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_15_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_16_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_17_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_18_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = ((0) >>> 0);
    }
    function method_g65816i_19_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_1a_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((((members.m_a ?? 0)) + (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_1b_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_s = (((((members.m_a ?? 0)) | ((members.m_b ?? 0)))) & 0xffff);
    }
    function method_g65816i_1c_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) & ((~(members.m_a ?? 0)))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_1d_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_1e_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_1f_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_20_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        method_g65816i_push_16(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_jump_16(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_21_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_22_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AL(runtime)) >>> 0);
        method_g65816i_push_8_native(runtime, (((members.m_pb ?? 0)) >>> (16)));
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_update_reg_s(runtime);
        method_g65816i_jump_24(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_23_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_24_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_25_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_26_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_27_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_28_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, method_g65816i_pull_8(runtime));
    }
    function method_g65816i_29_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_2a_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((((members.m_a ?? 0)) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_2b_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d = ((method_g65816i_pull_16_native(runtime)) >>> 0))) >>> 0);
        method_g65816i_update_reg_s(runtime);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_2c_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_2d_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_2e_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_2f_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_30_M1X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_n ?? 0)) & (128))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_31_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_32_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_33_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_34_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_35_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_36_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_37_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_38_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = ((256) >>> 0);
    }
    function method_g65816i_39_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_3a_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((((members.m_a ?? 0)) - (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_3b_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_s ?? 0)) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        members.m_a = (((((members.m_s ?? 0)) & (255))) >>> 0);
        members.m_b = (((((members.m_s ?? 0)) & (65280))) >>> 0);
    }
    function method_g65816i_3c_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_3d_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_3e_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_3f_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_40_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, method_g65816i_pull_8(runtime));
        method_g65816i_jump_16(runtime, method_g65816i_pull_16(runtime));
        members.m_pb = ((((method_g65816i_pull_8(runtime)) << (16))) >>> 0);
    }
    function method_g65816i_41_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_42_M1X1(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_wdm_w"];
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        (__L0 ? __L0(Number((members.m_source ?? 0))) : typeof members.m_wdm_w === 'function' ? members.m_wdm_w((members.m_source ?? 0)) : runtime.invoke("m_wdm_w", (members.m_source ?? 0)));
    }
    function method_g65816i_43_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_44_M1X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_source = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_db = (((members.m_destination ?? 0)) >>> 0);
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((members.m_destination ?? 0)) | ((members.m_y ?? 0))), method_g65816i_read_8_normal(runtime, (((members.m_source ?? 0)) | ((members.m_x ?? 0)))));
        members.m_x = (((((((members.m_x ?? 0)) - (1))) & (255))) >>> 0);
        members.m_y = (((((((members.m_y ?? 0)) - (1))) & (255))) >>> 0);
        members.m_a = ((((members.m_a) - (1))) >>> 0);
        members.m_a = ((((members.m_a) & (255))) >>> 0);
        if (((((((members.m_a ?? 0)) & (255))) !== (255)) ? 1 : 0)) {
            members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
        }
        else {
            members.m_b = ((((members.m_b) - (256))) >>> 0);
            members.m_b = ((((members.m_b) & (65280))) >>> 0);
            if (((((((members.m_b ?? 0)) & (65280))) !== (65280)) ? 1 : 0)) {
                members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
            }
        }
    }
    function method_g65816i_45_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_46_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_47_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_48_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (members.m_a ?? 0));
    }
    function method_g65816i_49_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_4a_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) >>> (1))) >>> 0))) >>> 0);
    }
    function method_g65816i_4b_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (((members.m_pb ?? 0)) >>> (16)));
    }
    function method_g65816i_4c_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_EA_A(runtime));
    }
    function method_g65816i_4d_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_4e_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_4f_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_50_M1X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_v ?? 0)) & (128))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_51_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_52_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_53_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_54_M1X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_source = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_db = (((members.m_destination ?? 0)) >>> 0);
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((members.m_destination ?? 0)) | ((members.m_y ?? 0))), method_g65816i_read_8_normal(runtime, (((members.m_source ?? 0)) | ((members.m_x ?? 0)))));
        members.m_x = (((((((members.m_x ?? 0)) + (1))) & (255))) >>> 0);
        members.m_y = (((((((members.m_y ?? 0)) + (1))) & (255))) >>> 0);
        members.m_a = ((((members.m_a) - (1))) >>> 0);
        members.m_a = ((((members.m_a) & (255))) >>> 0);
        if (((((((members.m_a ?? 0)) & (255))) !== (255)) ? 1 : 0)) {
            members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
        }
        else {
            members.m_b = ((((members.m_b) - (256))) >>> 0);
            members.m_b = ((((members.m_b) & (65280))) >>> 0);
            if (((((((members.m_b ?? 0)) & (65280))) !== (65280)) ? 1 : 0)) {
                members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
            }
        }
    }
    function method_g65816i_55_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_56_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_57_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_58_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_flag_i(runtime, 0);
    }
    function method_g65816i_59_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_5a_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (members.m_y ?? 0));
    }
    function method_g65816i_5b_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d = (((((members.m_a ?? 0)) | ((members.m_b ?? 0)))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_5c_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_EA_AL(runtime));
    }
    function method_g65816i_5d_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_5e_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_5f_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_60_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, ((method_g65816i_pull_16(runtime)) + (1)));
    }
    function method_g65816i_61_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_62_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0);
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) + ((members.m_source ?? 0))));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_63_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_S(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_64_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_D(runtime), 0);
    }
    function method_g65816i_65_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_66_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_67_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_68_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_pull_8(runtime)) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_69_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_6a_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_a = ((((members.m_a) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) >>> (1))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_6b_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_g65816i_pull_24_native(runtime));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_6c_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_EA_AI(runtime));
    }
    function method_g65816i_6d_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_6e_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_6f_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_70_M1X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_v ?? 0)) & (128))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_71_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_72_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_73_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_74_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_DX(runtime), 0);
    }
    function method_g65816i_75_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_76_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_77_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_78_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_flag_i(runtime, 4);
    }
    function method_g65816i_79_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_7a_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_pull_8(runtime)) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_7b_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d ?? 0)) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        members.m_a = (((((members.m_d ?? 0)) & (255))) >>> 0);
        members.m_b = (((((members.m_d ?? 0)) & (65280))) >>> 0);
    }
    function method_g65816i_7c_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_g65816i_read_16_immediate(runtime, (((members.m_pb ?? 0)) | (((((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) + ((members.m_x ?? 0)))) & (65535))))));
    }
    function method_g65816i_7d_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_7e_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_7f_M1X1(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_80_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_branch_8(runtime, method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime)));
    }
    function method_g65816i_81_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DXI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_82_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_branch_16(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime)));
    }
    function method_g65816i_83_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_S(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_84_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_D(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_85_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_D(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_86_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_D(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_87_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DLI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_88_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = (((((((members.m_y ?? 0)) - (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_89_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((((members.m_a ?? 0)) & (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0);
    }
    function method_g65816i_8a_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((((members.m_x ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_8b_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (((members.m_db ?? 0)) >>> (16)));
    }
    function method_g65816i_8c_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_A(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_8d_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_A(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_8e_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_A(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_8f_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_AL(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_90_M1X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_c ?? 0)) & (256))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_91_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_92_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_93_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_SIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_94_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_DX(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_95_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_DX(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_96_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_DY(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_97_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DLIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_98_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((((members.m_y ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_99_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_AY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_9a_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_s = (((members.m_x ?? 0)) & 0xffff);
    }
    function method_g65816i_9b_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((members.m_x ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_9c_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_A(runtime), 0);
    }
    function method_g65816i_9d_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_AX(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_9e_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_AX(runtime), 0);
    }
    function method_g65816i_9f_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)), (members.m_a ?? 0));
    }
    function method_g65816i_a0_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a1_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a2_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a3_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_S(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a4_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a5_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a6_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a7_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a8_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((members.m_a ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_a9_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_aa_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((members.m_a ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_ab_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = ((method_g65816i_pull_8_native(runtime)) >>> 0))) >>> 0);
        method_g65816i_update_reg_s(runtime);
        members.m_db = (((((members.m_flag_z ?? 0)) << (16))) >>> 0);
    }
    function method_g65816i_ac_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_ad_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_ae_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_af_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b0_M1X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_c ?? 0)) & (256))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_b1_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b2_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b3_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b4_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b5_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b6_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_direct(runtime, method_EA_DY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b7_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b8_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_v = ((0) >>> 0);
    }
    function method_g65816i_b9_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_ba_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((((members.m_s ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_bb_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((members.m_y ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_bc_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_bd_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_be_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_bf_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_c0_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c1_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c2_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) & ((~method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))));
    }
    function method_g65816i_c3_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_S(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c4_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c5_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c6_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) - (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_c7_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c8_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = (((((((members.m_y ?? 0)) + (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_c9_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_ca_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = (((((((members.m_x ?? 0)) - (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_cb_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((0) | 0);
        members.m_stopped = ((((members.m_stopped) | (1))) >>> 0);
    }
    function method_g65816i_cc_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_cd_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_ce_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) - (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_cf_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d0_M1X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((members.m_flag_z ?? 0)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_d1_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d2_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d3_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d4_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, (((members.m_db ?? 0)) | (method_g65816i_read_16_normal(runtime, method_EA_D(runtime)))));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_d5_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d6_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) - (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_d7_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d8_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_d = ((0) >>> 0);
    }
    function method_g65816i_d9_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_da_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (members.m_x ?? 0));
    }
    function method_g65816i_db_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((0) | 0);
        members.m_stopped = ((((members.m_stopped) | (2))) >>> 0);
    }
    function method_g65816i_dc_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_g65816i_read_24_normal(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))));
    }
    function method_g65816i_dd_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_de_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) - (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_df_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_e0_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_e1_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_e2_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) | (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime)))));
    }
    function method_g65816i_e3_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_S(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_e4_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_e5_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_e6_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) + (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_e7_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_e8_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = (((((((members.m_x ?? 0)) + (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_e9_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_ea_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_eb_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((((members.m_b ?? 0)) >>> (8))) >>> 0);
        members.m_b = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_a = (((members.m_flag_z ?? 0)) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_ec_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_ed_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_ee_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) + (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_ef_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f0_M1X1(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_z ?? 0)) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_f1_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f2_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f3_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f4_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime)));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_f5_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f6_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) + (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_f7_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f8_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_d = ((8) >>> 0);
    }
    function method_g65816i_f9_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_fa_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_pull_8(runtime)) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_fb_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) >>> 0);
        members.m_flag_c = (((((members.m_flag_e ?? 0)) << (8))) >>> 0);
        method_g65816i_set_flag_e(runtime, (members.m_source ?? 0));
    }
    function method_g65816i_fc_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_g65816i_read_16_immediate(runtime, (((members.m_pb ?? 0)) | (((((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) + ((members.m_x ?? 0)))) & (65535)))))) >>> 0);
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_update_reg_s(runtime);
        method_g65816i_jump_16(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_fd_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_fe_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) + (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_ff_M1X1(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_set_line_M1X1(runtime, line, state) {
        const members = runtime.members;
        switch (line) {
            case 0:
                {
                    switch (state) {
                        case 0:
                            {
                                members.m_line_irq = ((0) >>> 0);
                                return;
                            }
                        case 1:
                        case 2:
                            {
                                members.m_line_irq = ((1) >>> 0);
                            }
                    }
                    if ((members.m_flag_i ?? 0)) {
                        if ((((members.m_stopped ?? 0)) & (1))) {
                            members.m_stopped = ((((members.m_stopped) & (-2))) >>> 0);
                        }
                    }
                    return;
                }
            case 1:
                {
                    if ((((state) === (0)) ? 1 : 0)) {
                        members.m_line_nmi = ((0) >>> 0);
                        return;
                    }
                    if ((((members.m_line_nmi ?? 0)) ? 0 : 1)) {
                        members.m_line_nmi = ((1) >>> 0);
                        members.m_stopped = ((((members.m_stopped) & (-2))) >>> 0);
                        if ((((members.m_stopped ?? 0)) ? 0 : 1)) {
                            method_g65816i_interrupt_nmi(runtime);
                        }
                    }
                    return;
                }
            case 3:
                {
                    members.m_flag_v = ((128) >>> 0);
                    break;
                }
            case 5:
            case 2:
            case 4:
                {
                    return;
                }
        }
    }
    function method_g65816i_get_reg_M1X1(runtime, regnum) {
        const members = runtime.members;
        switch (regnum) {
            case 4:
                {
                    return (((((members.m_b ?? 0)) | ((members.m_a ?? 0)))) >>> 0);
                }
            case 5:
                {
                    return (((members.m_x ?? 0)) >>> 0);
                }
            case 6:
                {
                    return (((members.m_y ?? 0)) >>> 0);
                }
            case 2:
                {
                    return (((members.m_s ?? 0)) >>> 0);
                }
            case -1:
                {
                    return (((members.m_pc ?? 0)) >>> 0);
                }
            case 1:
                {
                    return (((members.m_pc ?? 0)) >>> 0);
                }
            case 7:
                {
                    return (((((members.m_pb ?? 0)) >>> (16))) >>> 0);
                }
            case 8:
                {
                    return (((((members.m_db ?? 0)) >>> (16))) >>> 0);
                }
            case 9:
                {
                    return (((members.m_d ?? 0)) >>> 0);
                }
            case 3:
                {
                    return ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) >>> 0);
                }
            case 11:
                {
                    return (((members.m_line_nmi ?? 0)) >>> 0);
                }
            case 12:
                {
                    return (((members.m_line_irq ?? 0)) >>> 0);
                }
            case -2:
                {
                    return (((members.m_ppc ?? 0)) >>> 0);
                }
            case 13:
                {
                    return (((members.m_fastROM ?? 0)) >>> 0);
                }
        }
        return ((0) >>> 0);
    }
    function method_g65816i_set_reg_M1X1(runtime, regnum, val) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        switch (regnum) {
            case -1:
            case 1:
                {
                    members.m_pc = ((((val) & (65535))) & 0xffff);
                    break;
                }
            case 2:
                {
                    members.m_s = ((((val) & (65535))) & 0xffff);
                    break;
                }
            case 3:
                {
                    method_g65816i_set_reg_p(runtime, val);
                    break;
                }
            case 4:
                {
                    members.m_a = ((((val) & (255))) >>> 0);
                    members.m_b = ((((val) & (65280))) >>> 0);
                    break;
                }
            case 5:
                {
                    members.m_x = ((((val) & (255))) >>> 0);
                    break;
                }
            case 6:
                {
                    members.m_y = ((((val) & (255))) >>> 0);
                    break;
                }
            case 8:
                {
                    members.m_db = ((((val) & (255))) >>> 0);
                    break;
                }
            case 7:
                {
                    members.m_pb = ((((val) & (255))) >>> 0);
                    break;
                }
            case 11:
                {
                    ((__method) => __method ? __method(runtime, 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : (__L0 ? __L0((members.m_set_line ?? 0), 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : runtime.macro("CALL_METHOD", (members.m_set_line ?? 0), 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1)))))(__methodTable[(members.m_set_line ?? 0)]);
                    break;
                }
            case 12:
                {
                    ((__method) => __method ? __method(runtime, 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : (__L0 ? __L0((members.m_set_line ?? 0), 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : runtime.macro("CALL_METHOD", (members.m_set_line ?? 0), 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1)))))(__methodTable[(members.m_set_line ?? 0)]);
                    break;
                }
            case 13:
                {
                    members.m_fastROM = ((val) >>> 0);
                    break;
                }
        }
    }
    function method_g65816i_execute_M1X1(runtime, clocks) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        method_g65816i_check_maskable_interrupt(runtime);
        if ((members.m_stopped ?? 0)) {
            /* debugger_wait_hook: no effect */
        }
        else {
            members.m_ICount = ((clocks) | 0);
            do {
                method_g65816i_check_maskable_interrupt(runtime);
                members.m_ppc = (((members.m_pc ?? 0)) & 0xffff);
                /* debugger_instruction_hook: no effect */
                members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
                members.m_ir = ((method_g65816i_read_8_opcode(runtime, (((members.m_pb ?? 0)) | ((members.m_ppc ?? 0))))) >>> 0);
                ((__method) => __method ? __method(runtime) : (__L0 ? __L0(runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0))) : runtime.macro("CALL_METHOD", runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0)))))((cppMethodAt((members.m_opcodes ?? 0), (members.m_ir ?? 0)) ?? __methodTable[runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0))]));
            } while ((((((((members.m_ICount ?? 0)) > (0)) ? 1 : 0)) && (((((((((((members.m_flag_e ?? 0)) === (0)) ? 1 : 0)) && (((((members.m_flag_m ?? 0)) === (32)) ? 1 : 0))) ? 1 : 0)) && (((((members.m_flag_x ?? 0)) === (16)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0));
            return ((((clocks) - ((members.m_ICount ?? 0)))) | 0);
        }
        return ((clocks) | 0);
    }
    function method_g65816i_00_E(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
        method_g65816i_interrupt_software(runtime, 65534);
    }
    function method_g65816i_01_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_02_E(runtime) {
        const members = runtime.members;
        members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
        method_g65816i_interrupt_software(runtime, 65524);
    }
    function method_g65816i_03_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_04_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) | ((members.m_a ?? 0))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_05_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_06_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_07_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_08_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, ((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0)));
    }
    function method_g65816i_09_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_0a_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_0b_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, (members.m_d ?? 0));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_0c_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) | ((members.m_a ?? 0))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_0d_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_0e_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_0f_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_10_E(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_n ?? 0)) & (128))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_11_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_12_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_13_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_14_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) & ((~(members.m_a ?? 0)))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_15_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_16_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_17_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_18_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = ((0) >>> 0);
    }
    function method_g65816i_19_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_1a_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((((members.m_a ?? 0)) + (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_1b_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_s = (((((((members.m_a ?? 0)) & (255))) | (256))) & 0xffff);
    }
    function method_g65816i_1c_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (((members.m_flag_z ?? 0)) & ((~(members.m_a ?? 0)))));
        members.m_flag_z = ((((members.m_flag_z) & ((members.m_a ?? 0)))) >>> 0);
    }
    function method_g65816i_1d_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_1e_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_c = ((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) << (1))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_1f_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) | (method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_20_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        method_g65816i_push_16(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_jump_16(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_21_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_22_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AL(runtime)) >>> 0);
        method_g65816i_push_8_native(runtime, (((members.m_pb ?? 0)) >>> (16)));
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_update_reg_s(runtime);
        method_g65816i_jump_24(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_23_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_24_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_25_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_26_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_27_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_28_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, method_g65816i_pull_8(runtime));
    }
    function method_g65816i_29_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_2a_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((((members.m_a ?? 0)) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_2b_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d = ((method_g65816i_pull_16_native(runtime)) >>> 0))) >>> 0);
        method_g65816i_update_reg_s(runtime);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_2c_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_2d_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_2e_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_2f_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_30_E(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_n ?? 0)) & (128))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_31_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_32_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_33_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_34_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_35_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_36_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_37_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_38_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = ((256) >>> 0);
    }
    function method_g65816i_39_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_3a_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((((members.m_a ?? 0)) - (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_3b_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_s ?? 0)) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        members.m_a = (((((members.m_s ?? 0)) & (255))) >>> 0);
        members.m_b = (((((members.m_s ?? 0)) & (65280))) >>> 0);
    }
    function method_g65816i_3c_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0);
        members.m_flag_z = (((((members.m_flag_n ?? 0)) & ((members.m_a ?? 0)))) >>> 0);
        members.m_flag_v = (((((members.m_flag_n ?? 0)) << (1))) >>> 0);
    }
    function method_g65816i_3d_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_3e_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_c = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) << (1))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_3f_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) & (method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_40_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, method_g65816i_pull_8(runtime));
        method_g65816i_jump_16(runtime, method_g65816i_pull_16(runtime));
    }
    function method_g65816i_41_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_42_E(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_wdm_w"];
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        (__L0 ? __L0(Number((members.m_source ?? 0))) : typeof members.m_wdm_w === 'function' ? members.m_wdm_w((members.m_source ?? 0)) : runtime.invoke("m_wdm_w", (members.m_source ?? 0)));
    }
    function method_g65816i_43_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_S(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_44_E(runtime) {
        const members = runtime.members;
        members.m_destination = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_source = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_db = (((members.m_destination ?? 0)) >>> 0);
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((members.m_destination ?? 0)) | ((members.m_y ?? 0))), method_g65816i_read_8_normal(runtime, (((members.m_source ?? 0)) | ((members.m_x ?? 0)))));
        members.m_x = (((((((members.m_x ?? 0)) - (1))) & (255))) >>> 0);
        members.m_y = (((((((members.m_y ?? 0)) - (1))) & (255))) >>> 0);
        members.m_a = ((((members.m_a) - (1))) >>> 0);
        members.m_a = ((((members.m_a) & (255))) >>> 0);
        if (((((((members.m_a ?? 0)) & (255))) !== (255)) ? 1 : 0)) {
            members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
        }
        else {
            members.m_b = ((((members.m_b) - (256))) >>> 0);
            members.m_b = ((((members.m_b) & (65280))) >>> 0);
            if (((((((members.m_b ?? 0)) & (65280))) !== (65280)) ? 1 : 0)) {
                members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
            }
        }
    }
    function method_g65816i_45_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_46_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_47_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_48_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (members.m_a ?? 0));
    }
    function method_g65816i_49_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_4a_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_flag_z = (((members.m_a = ((((members.m_a) >>> (1))) >>> 0))) >>> 0);
    }
    function method_g65816i_4b_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (((members.m_pb ?? 0)) >>> (16)));
    }
    function method_g65816i_4c_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_EA_A(runtime));
    }
    function method_g65816i_4d_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_4e_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_4f_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_50_E(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_v ?? 0)) & (128))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_51_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_52_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_53_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_54_E(runtime) {
        const members = runtime.members;
        members.m_destination = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_source = ((((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) << (16))) >>> 0);
        members.m_db = (((members.m_destination ?? 0)) >>> 0);
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((members.m_destination ?? 0)) | ((members.m_y ?? 0))), method_g65816i_read_8_normal(runtime, (((members.m_source ?? 0)) | ((members.m_x ?? 0)))));
        members.m_x = (((((((members.m_x ?? 0)) + (1))) & (255))) >>> 0);
        members.m_y = (((((((members.m_y ?? 0)) + (1))) & (255))) >>> 0);
        members.m_a = ((((members.m_a) - (1))) >>> 0);
        members.m_a = ((((members.m_a) & (255))) >>> 0);
        if (((((((members.m_a ?? 0)) & (255))) !== (255)) ? 1 : 0)) {
            members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
        }
        else {
            members.m_b = ((((members.m_b) - (256))) >>> 0);
            members.m_b = ((((members.m_b) & (65280))) >>> 0);
            if (((((((members.m_b ?? 0)) & (65280))) !== (65280)) ? 1 : 0)) {
                members.m_pc = ((((members.m_pc) - (3))) & 0xffff);
            }
        }
    }
    function method_g65816i_55_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_56_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_57_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_58_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_flag_i(runtime, 0);
    }
    function method_g65816i_59_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_5a_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (members.m_y ?? 0));
    }
    function method_g65816i_5b_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d = (((((members.m_a ?? 0)) | ((members.m_b ?? 0)))) >>> 0))) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
    }
    function method_g65816i_5c_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_EA_AL(runtime));
    }
    function method_g65816i_5d_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_5e_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_n = ((0) >>> 0);
        members.m_flag_z = ((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_5f_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) ^ (method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_60_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, ((method_g65816i_pull_16(runtime)) + (1)));
    }
    function method_g65816i_61_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_62_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) >>> 0);
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) + ((members.m_source ?? 0))));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_63_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_S(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_64_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_D(runtime), 0);
    }
    function method_g65816i_65_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_66_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_67_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_68_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_pull_8(runtime)) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_69_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_6a_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_a = ((((members.m_a) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((members.m_a) >>> (1))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_6b_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_g65816i_pull_24_native(runtime));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_6c_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_EA_AI(runtime));
    }
    function method_g65816i_6d_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_6e_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_6f_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_70_E(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_v ?? 0)) & (128))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_71_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_72_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_73_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_74_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_DX(runtime), 0);
    }
    function method_g65816i_75_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_76_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_77_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_78_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_flag_i(runtime, 4);
    }
    function method_g65816i_79_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_7a_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_pull_8(runtime)) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_7b_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_d ?? 0)) >>> 0);
        members.m_flag_n = (((((members.m_flag_z ?? 0)) >>> (8))) >>> 0);
        members.m_a = (((((members.m_d ?? 0)) & (255))) >>> 0);
        members.m_b = (((((members.m_d ?? 0)) & (65280))) >>> 0);
    }
    function method_g65816i_7c_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_16(runtime, method_g65816i_read_16_immediate(runtime, (((members.m_pb ?? 0)) | (((((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) + ((members.m_x ?? 0)))) & (65535))))));
    }
    function method_g65816i_7d_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_7e_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_z = ((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) | ((((members.m_flag_c ?? 0)) & (256))))) >>> 0);
        members.m_flag_c = (((((members.m_flag_z ?? 0)) << (8))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((members.m_flag_z) >>> (1))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_7f_E(runtime) {
        const members = runtime.members;
        let tmp16 = 0;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0);
        if ((members.m_flag_d ?? 0)) {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) > (9)) ? 1 : 0)) {
                result = ((((result) + (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ ((members.m_source ?? 0))))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) > (159)) ? 1 : 0)) {
                result = ((((result) + (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
        else {
            members.m_flag_c = (((tmp16 = (((((members.m_a ?? 0)) + ((members.m_source ?? 0)))) + ((((((members.m_flag_c ?? 0)) >>> (8))) & (1)))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_flag_c ?? 0)))) & ((((members.m_a ?? 0)) ^ ((members.m_flag_c ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((((tmp16) & (255))) >>> 0))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_80_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_branch_8(runtime, method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime)));
    }
    function method_g65816i_81_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DXI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_82_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_branch_16(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime)));
    }
    function method_g65816i_83_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_S(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_84_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_D(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_85_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_D(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_86_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_D(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_87_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DLI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_88_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = (((((((members.m_y ?? 0)) - (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_89_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((((members.m_a ?? 0)) & (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0);
    }
    function method_g65816i_8a_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((((members.m_x ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_8b_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (((members.m_db ?? 0)) >>> (16)));
    }
    function method_g65816i_8c_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_A(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_8d_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_A(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_8e_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_A(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_8f_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_AL(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_90_E(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((((members.m_flag_c ?? 0)) & (256))) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_91_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_92_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DI(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_93_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_SIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_94_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_DX(runtime), (members.m_y ?? 0));
    }
    function method_g65816i_95_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_DX(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_96_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_direct(runtime, method_EA_DY(runtime), (members.m_x ?? 0));
    }
    function method_g65816i_97_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_DLIY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_98_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_a = (((((members.m_y ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_99_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_AY(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_9a_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_s = (((((((members.m_x ?? 0)) & (255))) | (256))) & 0xffff);
    }
    function method_g65816i_9b_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((members.m_x ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_9c_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_A(runtime), 0);
    }
    function method_g65816i_9d_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_AX(runtime), (members.m_a ?? 0));
    }
    function method_g65816i_9e_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, method_EA_AX(runtime), 0);
    }
    function method_g65816i_9f_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_write_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)), (members.m_a ?? 0));
    }
    function method_g65816i_a0_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a1_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a2_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a3_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_S(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a4_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a5_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a6_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a7_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_a8_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_y = (((members.m_a ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_a9_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_aa_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((members.m_a ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_ab_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = ((method_g65816i_pull_8_native(runtime)) >>> 0))) >>> 0);
        method_g65816i_update_reg_s(runtime);
        members.m_db = (((((members.m_flag_z ?? 0)) << (16))) >>> 0);
    }
    function method_g65816i_ac_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_ad_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_ae_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_af_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b0_E(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_c ?? 0)) & (256))) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_b1_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b2_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b3_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b4_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b5_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b6_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_direct(runtime, method_EA_DY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b7_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_b8_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_v = ((0) >>> 0);
    }
    function method_g65816i_b9_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_ba_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((((members.m_s ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_bb_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((members.m_x = (((members.m_y ?? 0)) >>> 0))) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_bc_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_bd_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_be_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_bf_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_a = ((method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_c0_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c1_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c2_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) & ((~method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))));
    }
    function method_g65816i_c3_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_S(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c4_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c5_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c6_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) - (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_c7_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_c8_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_y = (((((((members.m_y ?? 0)) + (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_c9_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_ca_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = (((((((members.m_x ?? 0)) - (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_cb_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((0) | 0);
        members.m_stopped = ((((members.m_stopped) | (1))) >>> 0);
    }
    function method_g65816i_cc_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_y ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_cd_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_ce_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) - (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_cf_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d0_E(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((members.m_flag_z ?? 0)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_d1_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d2_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d3_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d4_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, (((members.m_db ?? 0)) | (method_g65816i_read_16_normal(runtime, method_EA_D(runtime)))));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_d5_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d6_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) - (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_d7_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_d8_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_d = ((0) >>> 0);
    }
    function method_g65816i_d9_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_da_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_8(runtime, (members.m_x ?? 0));
    }
    function method_g65816i_db_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((0) | 0);
        members.m_stopped = ((((members.m_stopped) | (2))) >>> 0);
    }
    function method_g65816i_dc_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_jump_24(runtime, method_g65816i_read_24_normal(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))));
    }
    function method_g65816i_dd_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_de_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) - (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_df_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_a ?? 0)) - (method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_e0_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_e1_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DXI(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_e2_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_set_reg_p(runtime, ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) | (method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime)))));
    }
    function method_g65816i_e3_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_S(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_e4_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_8_direct(runtime, method_EA_D(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_e5_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_direct(runtime, method_EA_D(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_e6_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_D(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) + (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_e7_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DLI(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_e8_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = (((((((members.m_x ?? 0)) + (1))) & (255))) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_e9_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_ea_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_eb_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_z = (((((members.m_b ?? 0)) >>> (8))) >>> 0);
        members.m_b = (((((members.m_a ?? 0)) << (8))) >>> 0);
        members.m_a = (((members.m_flag_z ?? 0)) >>> 0);
        members.m_flag_n = (((members.m_flag_z ?? 0)) >>> 0);
    }
    function method_g65816i_ec_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_c = (((((members.m_x ?? 0)) - (method_g65816i_read_8_normal(runtime, method_EA_A(runtime))))) >>> 0);
        members.m_flag_n = (((members.m_flag_z = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0);
        members.m_flag_c = ((((members.m_flag_c) ^ (256))) >>> 0);
    }
    function method_g65816i_ed_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_A(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_ee_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_A(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) + (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_ef_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AL(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f0_E(runtime) {
        const members = runtime.members;
        members.m_destination = ((method_g65816i_read_8_immediate(runtime, method_EA_IMM8(runtime))) >>> 0);
        if ((((members.m_flag_z ?? 0)) ? 0 : 1)) {
            members.m_ICount = ((((members.m_ICount) - (((3) * ((members.m_divider ?? 0)))))) | 0);
            method_g65816i_branch_8(runtime, (members.m_destination ?? 0));
            return;
        }
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
    }
    function method_g65816i_f1_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DIY(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f2_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DI(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f3_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_SIY(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f4_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        method_g65816i_push_16_native(runtime, method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime)));
        method_g65816i_update_reg_s(runtime);
    }
    function method_g65816i_f5_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_direct(runtime, method_EA_DX(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f6_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_DX(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_direct(runtime, (members.m_destination ?? 0))) + (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_direct(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_f7_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((6) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_DLIY(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_f8_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_d = ((8) >>> 0);
    }
    function method_g65816i_f9_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AY(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_fa_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_flag_n = (((members.m_flag_z = (((members.m_x = ((method_g65816i_pull_8(runtime)) >>> 0))) >>> 0))) >>> 0);
    }
    function method_g65816i_fb_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((2) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) >>> 0);
        members.m_flag_c = (((((members.m_flag_e ?? 0)) << (8))) >>> 0);
        method_g65816i_set_flag_e(runtime, (members.m_source ?? 0));
    }
    function method_g65816i_fc_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((8) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_g65816i_read_16_immediate(runtime, (((members.m_pb ?? 0)) | (((((method_g65816i_read_16_immediate(runtime, method_EA_IMM16(runtime))) + ((members.m_x ?? 0)))) & (65535)))))) >>> 0);
        method_g65816i_push_16_native(runtime, (((members.m_pc ?? 0)) - (1)));
        method_g65816i_update_reg_s(runtime);
        method_g65816i_jump_16(runtime, (members.m_destination ?? 0));
    }
    function method_g65816i_fd_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((4) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, method_EA_AX(runtime))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_fe_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((7) * ((members.m_divider ?? 0)))))) | 0);
        members.m_destination = ((method_EA_AX(runtime)) >>> 0);
        members.m_flag_n = (((members.m_flag_z = ((((((method_g65816i_read_8_normal(runtime, (members.m_destination ?? 0))) + (1))) & (255))) >>> 0))) >>> 0);
        method_g65816i_write_8_normal(runtime, (members.m_destination ?? 0), (members.m_flag_z ?? 0));
    }
    function method_g65816i_ff_E(runtime) {
        const members = runtime.members;
        members.m_ICount = ((((members.m_ICount) - (((5) * ((members.m_divider ?? 0)))))) | 0);
        members.m_source = ((method_g65816i_read_8_normal(runtime, (((((method_EA_AL(runtime)) + ((members.m_x ?? 0)))) >>> 0)))) >>> 0);
        if ((((members.m_flag_d ?? 0)) ? 0 : 1)) {
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            members.m_flag_c = (((((((members.m_a ?? 0)) - ((members.m_source ?? 0)))) - ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0);
            members.m_flag_v = (((((((members.m_source ?? 0)) ^ ((members.m_a ?? 0)))) & ((((members.m_flag_c ?? 0)) ^ ((members.m_a ?? 0)))))) >>> 0);
            members.m_flag_n = (((members.m_flag_z = (((members.m_a = (((((members.m_flag_c ?? 0)) & (255))) >>> 0))) >>> 0))) >>> 0);
            members.m_flag_c = (((~(members.m_flag_c ?? 0))) >>> 0);
            return;
        }
        else {
            let result = ((0) | 0);
            let r0 = ((0) | 0);
            let r1 = ((0) | 0);
            let carry = ((0) | 0);
            r0 = (((members.m_a ?? 0)) | 0);
            r1 = (((members.m_source ?? 0)) | 0);
            r1 = ((((r1) ^ (255))) | 0);
            carry = (((((((members.m_flag_c ?? 0)) >>> (8))) & (1))) | 0);
            result = ((((((((r0) & (15))) + (((r1) & (15))))) + (((carry) << (0))))) | 0);
            if ((((result) <= (15)) ? 1 : 0)) {
                result = ((((result) - (6))) | 0);
            }
            carry = (((((result) > (15)) ? 1 : 0)) | 0);
            result = ((((((((((r0) & (240))) + (((r1) & (240))))) + (((carry) << (4))))) + (((result) & (15))))) | 0);
            members.m_flag_v = (((((((~((r0) ^ (r1)))) & (((r0) ^ (result))))) & (128))) >>> 0);
            if ((((result) <= (255)) ? 1 : 0)) {
                result = ((((result) - (96))) | 0);
            }
            members.m_flag_c = (((((((result) > (255)) ? 1 : 0)) ? (256) : (0))) >>> 0);
            members.m_flag_n = ((((result) & (128))) >>> 0);
            members.m_flag_z = (((members.m_a = ((((result) & (255))) >>> 0))) >>> 0);
        }
    }
    function method_g65816i_set_line_E(runtime, line, state) {
        const members = runtime.members;
        switch (line) {
            case 0:
                {
                    switch (state) {
                        case 0:
                            {
                                members.m_line_irq = ((0) >>> 0);
                                return;
                            }
                        case 1:
                        case 2:
                            {
                                members.m_line_irq = ((1) >>> 0);
                            }
                    }
                    if ((members.m_flag_i ?? 0)) {
                        if ((((members.m_stopped ?? 0)) & (1))) {
                            members.m_stopped = ((((members.m_stopped) & (-2))) >>> 0);
                        }
                    }
                    return;
                }
            case 1:
                {
                    if ((((state) === (0)) ? 1 : 0)) {
                        members.m_line_nmi = ((0) >>> 0);
                        return;
                    }
                    if ((((members.m_line_nmi ?? 0)) ? 0 : 1)) {
                        members.m_line_nmi = ((1) >>> 0);
                        members.m_stopped = ((((members.m_stopped) & (-2))) >>> 0);
                        if ((((members.m_stopped ?? 0)) ? 0 : 1)) {
                            method_g65816i_interrupt_nmi(runtime);
                        }
                    }
                    return;
                }
            case 3:
                {
                    members.m_flag_v = ((128) >>> 0);
                    break;
                }
            case 5:
            case 2:
            case 4:
                {
                    return;
                }
        }
    }
    function method_g65816i_get_reg_E(runtime, regnum) {
        const members = runtime.members;
        switch (regnum) {
            case 4:
                {
                    return (((((members.m_b ?? 0)) | ((members.m_a ?? 0)))) >>> 0);
                }
            case 5:
                {
                    return (((members.m_x ?? 0)) >>> 0);
                }
            case 6:
                {
                    return (((members.m_y ?? 0)) >>> 0);
                }
            case 2:
                {
                    return (((members.m_s ?? 0)) >>> 0);
                }
            case -1:
                {
                    return (((members.m_pc ?? 0)) >>> 0);
                }
            case 1:
                {
                    return (((members.m_pc ?? 0)) >>> 0);
                }
            case 7:
                {
                    return (((((members.m_pb ?? 0)) >>> (16))) >>> 0);
                }
            case 8:
                {
                    return (((((members.m_db ?? 0)) >>> (16))) >>> 0);
                }
            case 9:
                {
                    return (((members.m_d ?? 0)) >>> 0);
                }
            case 3:
                {
                    return ((((((((((((((((((((((members.m_flag_n ?? 0)) & (128))) | ((((((members.m_flag_v ?? 0)) >>> (1))) & (64))))) | ((members.m_flag_m ?? 0)))) | ((members.m_flag_x ?? 0)))) | ((members.m_flag_d ?? 0)))) | ((members.m_flag_i ?? 0)))) | ((((((members.m_flag_z ?? 0)) ? 0 : 1)) << (1))))) | ((((((members.m_flag_c ?? 0)) >>> (8))) & (1))))) >>> 0))) >>> 0);
                }
            case 11:
                {
                    return (((members.m_line_nmi ?? 0)) >>> 0);
                }
            case 12:
                {
                    return (((members.m_line_irq ?? 0)) >>> 0);
                }
            case -2:
                {
                    return (((members.m_ppc ?? 0)) >>> 0);
                }
            case 13:
                {
                    return (((members.m_fastROM ?? 0)) >>> 0);
                }
        }
        return ((0) >>> 0);
    }
    function method_g65816i_set_reg_E(runtime, regnum, val) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        switch (regnum) {
            case -1:
            case 1:
                {
                    members.m_pc = ((((val) & (65535))) & 0xffff);
                    break;
                }
            case 2:
                {
                    members.m_s = ((((((val) & (255))) | (256))) & 0xffff);
                    break;
                }
            case 3:
                {
                    method_g65816i_set_reg_p(runtime, val);
                    break;
                }
            case 4:
                {
                    members.m_a = ((((val) & (255))) >>> 0);
                    members.m_b = ((((val) & (65280))) >>> 0);
                    break;
                }
            case 5:
                {
                    members.m_x = ((((val) & (255))) >>> 0);
                    break;
                }
            case 6:
                {
                    members.m_y = ((((val) & (255))) >>> 0);
                    break;
                }
            case 8:
                {
                    members.m_db = ((((val) & (255))) >>> 0);
                    break;
                }
            case 7:
                {
                    members.m_pb = ((((val) & (255))) >>> 0);
                    break;
                }
            case 11:
                {
                    ((__method) => __method ? __method(runtime, 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : (__L0 ? __L0((members.m_set_line ?? 0), 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : runtime.macro("CALL_METHOD", (members.m_set_line ?? 0), 1, (((((val) === (0)) ? 1 : 0)) ? (0) : (1)))))(__methodTable[(members.m_set_line ?? 0)]);
                    break;
                }
            case 12:
                {
                    ((__method) => __method ? __method(runtime, 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : (__L0 ? __L0((members.m_set_line ?? 0), 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1))) : runtime.macro("CALL_METHOD", (members.m_set_line ?? 0), 0, (((((val) === (0)) ? 1 : 0)) ? (0) : (1)))))(__methodTable[(members.m_set_line ?? 0)]);
                    break;
                }
            case 13:
                {
                    members.m_fastROM = ((val) >>> 0);
                    break;
                }
        }
    }
    function method_g65816i_execute_E(runtime, clocks) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        method_g65816i_check_maskable_interrupt(runtime);
        if ((members.m_stopped ?? 0)) {
            /* debugger_wait_hook: no effect */
        }
        else {
            members.m_ICount = ((clocks) | 0);
            do {
                method_g65816i_check_maskable_interrupt(runtime);
                members.m_ppc = (((members.m_pc ?? 0)) & 0xffff);
                /* debugger_instruction_hook: no effect */
                members.m_pc = ((((members.m_pc) + (1))) & 0xffff);
                members.m_ir = ((method_g65816i_read_8_opcode(runtime, (((members.m_pb ?? 0)) | ((members.m_ppc ?? 0))))) >>> 0);
                ((__method) => __method ? __method(runtime) : (__L0 ? __L0(runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0))) : runtime.macro("CALL_METHOD", runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0)))))((cppMethodAt((members.m_opcodes ?? 0), (members.m_ir ?? 0)) ?? __methodTable[runtime.readIndex((members.m_opcodes ?? 0), (members.m_ir ?? 0))]));
            } while ((((((((members.m_ICount ?? 0)) > (0)) ? 1 : 0)) && (((((members.m_flag_e ?? 0)) === (1)) ? 1 : 0))) ? 1 : 0));
            return ((((clocks) - ((members.m_ICount ?? 0)))) | 0);
        }
        return ((clocks) | 0);
    }
    function method_wrmpya_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_wrmpya = ((data) & 0xff);
    }
    function method_wrmpyb_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_wrmpyb = ((data) & 0xff);
        members.m_rdmpy = (((((members.m_wrmpya ?? 0)) * ((members.m_wrmpyb ?? 0)))) & 0xffff);
    }
    function method_wrdivl_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_wrdiv = ((((data) | ((((members.m_wrdiv ?? 0)) & (65280))))) & 0xffff);
    }
    function method_wrdivh_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_wrdiv = ((((((data) << (8))) | ((((members.m_wrdiv ?? 0)) & (255))))) & 0xffff);
    }
    function method_wrdvdd_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let quotient = ((0) & 0xffff);
        let remainder = ((0) & 0xffff);
        members.m_dvdd = ((data) & 0xff);
        quotient = ((((((((members.m_dvdd ?? 0)) === (0)) ? 1 : 0)) ? (65535) : (runtime.divide((members.m_wrdiv ?? 0), (members.m_dvdd ?? 0))))) & 0xffff);
        remainder = ((((((((members.m_dvdd ?? 0)) === (0)) ? 1 : 0)) ? (12) : ((((members.m_wrdiv ?? 0)) % ((members.m_dvdd ?? 0)))))) & 0xffff);
        members.m_rddiv = ((quotient) & 0xffff);
        members.m_rdmpy = ((remainder) & 0xffff);
    }
    function method_memsel_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_fastROM = ((((data) & (1))) >>> 0);
    }
    function method_rddivl_r(runtime) {
        const members = runtime.members;
        return (((((members.m_rddiv ?? 0)) & (255))) & 0xff);
    }
    function method_rddivh_r(runtime) {
        const members = runtime.members;
        return (((((members.m_rddiv ?? 0)) >>> (8))) & 0xff);
    }
    function method_rdmpyl_r(runtime) {
        const members = runtime.members;
        return (((((members.m_rdmpy ?? 0)) & (255))) & 0xff);
    }
    function method_rdmpyh_r(runtime) {
        const members = runtime.members;
        return (((((members.m_rdmpy ?? 0)) >>> (8))) & 0xff);
    }
    function method___state_read_0(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_0(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    function method___state_read_1(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_1(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    function method___state_read_2(runtime) {
        const members = runtime.members;
        return (members.m_s ?? 0);
    }
    function method___state_write_2(runtime, value) {
        const members = runtime.members;
        members.m_s = ((value) & 0xffff);
    }
    function method___state_read_3(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_3(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    function method___state_read_4(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_4(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    function method___state_read_5(runtime) {
        const members = runtime.members;
        return (members.m_x ?? 0);
    }
    function method___state_write_5(runtime, value) {
        const members = runtime.members;
        members.m_x = ((value) >>> 0);
    }
    function method___state_read_6(runtime) {
        const members = runtime.members;
        return (members.m_y ?? 0);
    }
    function method___state_write_6(runtime, value) {
        const members = runtime.members;
        members.m_y = ((value) >>> 0);
    }
    function method___state_read_7(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_7(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    function method___state_read_8(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_8(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    function method___state_read_9(runtime) {
        const members = runtime.members;
        return (members.m_d ?? 0);
    }
    function method___state_write_9(runtime, value) {
        const members = runtime.members;
        members.m_d = ((value) >>> 0);
    }
    function method___state_read_10(runtime) {
        const members = runtime.members;
        return (members.m_flag_e ?? 0);
    }
    function method___state_write_10(runtime, value) {
        const members = runtime.members;
        members.m_flag_e = ((value) >>> 0);
    }
    function method___state_read_11(runtime) {
        const members = runtime.members;
        return (members.m_line_nmi ?? 0);
    }
    function method___state_write_11(runtime, value) {
        const members = runtime.members;
        members.m_line_nmi = ((value) >>> 0);
    }
    function method___state_read_12(runtime) {
        const members = runtime.members;
        return (members.m_line_irq ?? 0);
    }
    function method___state_write_12(runtime, value) {
        const members = runtime.members;
        members.m_line_irq = ((value) >>> 0);
    }
    function method___state_read_13(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_13(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    function method___state_read_14(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_14(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    function method___state_read_15(runtime) {
        const members = runtime.members;
        return (members.m_debugger_temp ?? 0);
    }
    function method___state_write_15(runtime, value) {
        const members = runtime.members;
        members.m_debugger_temp = ((value) >>> 0);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "g65816i_jump_16": method_g65816i_jump_16,
        "g65816i_branch_8": method_g65816i_branch_8,
        "g65816i_branch_16": method_g65816i_branch_16,
        "g65816i_get_reg_p": method_g65816i_get_reg_p,
        "execute_run": method_execute_run,
        "g65816_get_pc": method_g65816_get_pc,
        "g65816_get_sp": method_g65816_get_sp,
        "g65816_set_sp": method_g65816_set_sp,
        "execute_set_input": method_execute_set_input,
        "get_m_flag": method_get_m_flag,
        "get_x_flag": method_get_x_flag,
        "g65816_restore_state": method_g65816_restore_state,
        "g65816i_set_execution_mode": method_g65816i_set_execution_mode,
        "g65816_device::state_export": method_g65816_device__state_export,
        "wdm_handler": method_wdm_handler,
        "execute_min_cycles": method_execute_min_cycles,
        "execute_max_cycles": method_execute_max_cycles,
        "g65816i_00_M0X0": method_g65816i_00_M0X0,
        "g65816i_interrupt_software": method_g65816i_interrupt_software,
        "g65816i_push_16": method_g65816i_push_16,
        "g65816i_push_8": method_g65816i_push_8,
        "g65816i_write_8_normal": method_g65816i_write_8_normal,
        "bus_5A22_cycle_burst": method_bus_5A22_cycle_burst,
        "g65816i_set_flag_i": method_g65816i_set_flag_i,
        "g65816i_read_16_immediate": method_g65816i_read_16_immediate,
        "g65816i_read_8_immediate": method_g65816i_read_8_immediate,
        "g65816i_01_M0X0": method_g65816i_01_M0X0,
        "g65816i_read_16_normal": method_g65816i_read_16_normal,
        "g65816i_read_8_normal": method_g65816i_read_8_normal,
        "EA_DXI": method_EA_DXI,
        "g65816i_read_16_direct_x": method_g65816i_read_16_direct_x,
        "g65816i_read_8_direct": method_g65816i_read_8_direct,
        "g65816i_read_16_direct": method_g65816i_read_16_direct,
        "EA_DX": method_EA_DX,
        "EA_IMM8": method_EA_IMM8,
        "g65816i_02_M0X0": method_g65816i_02_M0X0,
        "g65816i_03_M0X0": method_g65816i_03_M0X0,
        "EA_S": method_EA_S,
        "g65816i_04_M0X0": method_g65816i_04_M0X0,
        "EA_D": method_EA_D,
        "g65816i_write_16_direct": method_g65816i_write_16_direct,
        "g65816i_write_8_direct": method_g65816i_write_8_direct,
        "g65816i_05_M0X0": method_g65816i_05_M0X0,
        "g65816i_06_M0X0": method_g65816i_06_M0X0,
        "g65816i_07_M0X0": method_g65816i_07_M0X0,
        "EA_DLI": method_EA_DLI,
        "g65816i_read_24_normal": method_g65816i_read_24_normal,
        "g65816i_08_M0X0": method_g65816i_08_M0X0,
        "g65816i_09_M0X0": method_g65816i_09_M0X0,
        "EA_IMM16": method_EA_IMM16,
        "g65816i_0a_M0X0": method_g65816i_0a_M0X0,
        "g65816i_0b_M0X0": method_g65816i_0b_M0X0,
        "g65816i_push_16_native": method_g65816i_push_16_native,
        "g65816i_push_8_native": method_g65816i_push_8_native,
        "g65816i_update_reg_s": method_g65816i_update_reg_s,
        "g65816i_0c_M0X0": method_g65816i_0c_M0X0,
        "EA_A": method_EA_A,
        "g65816i_write_16_normal": method_g65816i_write_16_normal,
        "g65816i_0d_M0X0": method_g65816i_0d_M0X0,
        "g65816i_0e_M0X0": method_g65816i_0e_M0X0,
        "g65816i_0f_M0X0": method_g65816i_0f_M0X0,
        "EA_AL": method_EA_AL,
        "g65816i_read_24_immediate": method_g65816i_read_24_immediate,
        "EA_IMM24": method_EA_IMM24,
        "g65816i_10_M0X0": method_g65816i_10_M0X0,
        "g65816i_11_M0X0": method_g65816i_11_M0X0,
        "EA_DIY": method_EA_DIY,
        "g65816i_12_M0X0": method_g65816i_12_M0X0,
        "EA_DI": method_EA_DI,
        "g65816i_13_M0X0": method_g65816i_13_M0X0,
        "EA_SIY": method_EA_SIY,
        "g65816i_14_M0X0": method_g65816i_14_M0X0,
        "g65816i_15_M0X0": method_g65816i_15_M0X0,
        "g65816i_16_M0X0": method_g65816i_16_M0X0,
        "g65816i_17_M0X0": method_g65816i_17_M0X0,
        "EA_DLIY": method_EA_DLIY,
        "g65816i_18_M0X0": method_g65816i_18_M0X0,
        "g65816i_19_M0X0": method_g65816i_19_M0X0,
        "EA_AY": method_EA_AY,
        "g65816i_1a_M0X0": method_g65816i_1a_M0X0,
        "g65816i_1b_M0X0": method_g65816i_1b_M0X0,
        "g65816i_1c_M0X0": method_g65816i_1c_M0X0,
        "g65816i_1d_M0X0": method_g65816i_1d_M0X0,
        "EA_AX": method_EA_AX,
        "g65816i_1e_M0X0": method_g65816i_1e_M0X0,
        "g65816i_1f_M0X0": method_g65816i_1f_M0X0,
        "EA_ALX": method_EA_ALX,
        "g65816i_20_M0X0": method_g65816i_20_M0X0,
        "g65816i_21_M0X0": method_g65816i_21_M0X0,
        "g65816i_22_M0X0": method_g65816i_22_M0X0,
        "g65816i_jump_24": method_g65816i_jump_24,
        "g65816i_23_M0X0": method_g65816i_23_M0X0,
        "g65816i_24_M0X0": method_g65816i_24_M0X0,
        "g65816i_25_M0X0": method_g65816i_25_M0X0,
        "g65816i_26_M0X0": method_g65816i_26_M0X0,
        "g65816i_27_M0X0": method_g65816i_27_M0X0,
        "g65816i_28_M0X0": method_g65816i_28_M0X0,
        "g65816i_set_reg_p": method_g65816i_set_reg_p,
        "g65816i_set_flag_mx": method_g65816i_set_flag_mx,
        "g65816i_pull_8": method_g65816i_pull_8,
        "g65816i_29_M0X0": method_g65816i_29_M0X0,
        "g65816i_2a_M0X0": method_g65816i_2a_M0X0,
        "g65816i_2b_M0X0": method_g65816i_2b_M0X0,
        "g65816i_pull_16_native": method_g65816i_pull_16_native,
        "g65816i_pull_8_native": method_g65816i_pull_8_native,
        "g65816i_2c_M0X0": method_g65816i_2c_M0X0,
        "g65816i_2d_M0X0": method_g65816i_2d_M0X0,
        "g65816i_2e_M0X0": method_g65816i_2e_M0X0,
        "g65816i_2f_M0X0": method_g65816i_2f_M0X0,
        "g65816i_30_M0X0": method_g65816i_30_M0X0,
        "g65816i_31_M0X0": method_g65816i_31_M0X0,
        "g65816i_32_M0X0": method_g65816i_32_M0X0,
        "g65816i_33_M0X0": method_g65816i_33_M0X0,
        "g65816i_34_M0X0": method_g65816i_34_M0X0,
        "g65816i_35_M0X0": method_g65816i_35_M0X0,
        "g65816i_36_M0X0": method_g65816i_36_M0X0,
        "g65816i_37_M0X0": method_g65816i_37_M0X0,
        "g65816i_38_M0X0": method_g65816i_38_M0X0,
        "g65816i_39_M0X0": method_g65816i_39_M0X0,
        "g65816i_3a_M0X0": method_g65816i_3a_M0X0,
        "g65816i_3b_M0X0": method_g65816i_3b_M0X0,
        "g65816i_3c_M0X0": method_g65816i_3c_M0X0,
        "g65816i_3d_M0X0": method_g65816i_3d_M0X0,
        "g65816i_3e_M0X0": method_g65816i_3e_M0X0,
        "g65816i_3f_M0X0": method_g65816i_3f_M0X0,
        "g65816i_40_M0X0": method_g65816i_40_M0X0,
        "g65816i_pull_16": method_g65816i_pull_16,
        "g65816i_41_M0X0": method_g65816i_41_M0X0,
        "g65816i_42_M0X0": method_g65816i_42_M0X0,
        "g65816i_43_M0X0": method_g65816i_43_M0X0,
        "g65816i_44_M0X0": method_g65816i_44_M0X0,
        "g65816i_45_M0X0": method_g65816i_45_M0X0,
        "g65816i_46_M0X0": method_g65816i_46_M0X0,
        "g65816i_47_M0X0": method_g65816i_47_M0X0,
        "g65816i_48_M0X0": method_g65816i_48_M0X0,
        "g65816i_49_M0X0": method_g65816i_49_M0X0,
        "g65816i_4a_M0X0": method_g65816i_4a_M0X0,
        "g65816i_4b_M0X0": method_g65816i_4b_M0X0,
        "g65816i_4c_M0X0": method_g65816i_4c_M0X0,
        "g65816i_4d_M0X0": method_g65816i_4d_M0X0,
        "g65816i_4e_M0X0": method_g65816i_4e_M0X0,
        "g65816i_4f_M0X0": method_g65816i_4f_M0X0,
        "g65816i_50_M0X0": method_g65816i_50_M0X0,
        "g65816i_51_M0X0": method_g65816i_51_M0X0,
        "g65816i_52_M0X0": method_g65816i_52_M0X0,
        "g65816i_53_M0X0": method_g65816i_53_M0X0,
        "g65816i_54_M0X0": method_g65816i_54_M0X0,
        "g65816i_55_M0X0": method_g65816i_55_M0X0,
        "g65816i_56_M0X0": method_g65816i_56_M0X0,
        "g65816i_57_M0X0": method_g65816i_57_M0X0,
        "g65816i_58_M0X0": method_g65816i_58_M0X0,
        "g65816i_59_M0X0": method_g65816i_59_M0X0,
        "g65816i_5a_M0X0": method_g65816i_5a_M0X0,
        "g65816i_5b_M0X0": method_g65816i_5b_M0X0,
        "g65816i_5c_M0X0": method_g65816i_5c_M0X0,
        "g65816i_5d_M0X0": method_g65816i_5d_M0X0,
        "g65816i_5e_M0X0": method_g65816i_5e_M0X0,
        "g65816i_5f_M0X0": method_g65816i_5f_M0X0,
        "g65816i_60_M0X0": method_g65816i_60_M0X0,
        "g65816i_61_M0X0": method_g65816i_61_M0X0,
        "g65816i_62_M0X0": method_g65816i_62_M0X0,
        "g65816i_63_M0X0": method_g65816i_63_M0X0,
        "g65816i_64_M0X0": method_g65816i_64_M0X0,
        "g65816i_65_M0X0": method_g65816i_65_M0X0,
        "g65816i_66_M0X0": method_g65816i_66_M0X0,
        "g65816i_67_M0X0": method_g65816i_67_M0X0,
        "g65816i_68_M0X0": method_g65816i_68_M0X0,
        "g65816i_69_M0X0": method_g65816i_69_M0X0,
        "g65816i_6a_M0X0": method_g65816i_6a_M0X0,
        "g65816i_6b_M0X0": method_g65816i_6b_M0X0,
        "g65816i_pull_24_native": method_g65816i_pull_24_native,
        "g65816i_6c_M0X0": method_g65816i_6c_M0X0,
        "EA_AI": method_EA_AI,
        "g65816i_6d_M0X0": method_g65816i_6d_M0X0,
        "g65816i_6e_M0X0": method_g65816i_6e_M0X0,
        "g65816i_6f_M0X0": method_g65816i_6f_M0X0,
        "g65816i_70_M0X0": method_g65816i_70_M0X0,
        "g65816i_71_M0X0": method_g65816i_71_M0X0,
        "g65816i_72_M0X0": method_g65816i_72_M0X0,
        "g65816i_73_M0X0": method_g65816i_73_M0X0,
        "g65816i_74_M0X0": method_g65816i_74_M0X0,
        "g65816i_75_M0X0": method_g65816i_75_M0X0,
        "g65816i_76_M0X0": method_g65816i_76_M0X0,
        "g65816i_77_M0X0": method_g65816i_77_M0X0,
        "g65816i_78_M0X0": method_g65816i_78_M0X0,
        "g65816i_79_M0X0": method_g65816i_79_M0X0,
        "g65816i_7a_M0X0": method_g65816i_7a_M0X0,
        "g65816i_7b_M0X0": method_g65816i_7b_M0X0,
        "g65816i_7c_M0X0": method_g65816i_7c_M0X0,
        "g65816i_7d_M0X0": method_g65816i_7d_M0X0,
        "g65816i_7e_M0X0": method_g65816i_7e_M0X0,
        "g65816i_7f_M0X0": method_g65816i_7f_M0X0,
        "g65816i_80_M0X0": method_g65816i_80_M0X0,
        "g65816i_81_M0X0": method_g65816i_81_M0X0,
        "g65816i_82_M0X0": method_g65816i_82_M0X0,
        "g65816i_83_M0X0": method_g65816i_83_M0X0,
        "g65816i_84_M0X0": method_g65816i_84_M0X0,
        "g65816i_85_M0X0": method_g65816i_85_M0X0,
        "g65816i_86_M0X0": method_g65816i_86_M0X0,
        "g65816i_87_M0X0": method_g65816i_87_M0X0,
        "g65816i_88_M0X0": method_g65816i_88_M0X0,
        "g65816i_89_M0X0": method_g65816i_89_M0X0,
        "g65816i_8a_M0X0": method_g65816i_8a_M0X0,
        "g65816i_8b_M0X0": method_g65816i_8b_M0X0,
        "g65816i_8c_M0X0": method_g65816i_8c_M0X0,
        "g65816i_8d_M0X0": method_g65816i_8d_M0X0,
        "g65816i_8e_M0X0": method_g65816i_8e_M0X0,
        "g65816i_8f_M0X0": method_g65816i_8f_M0X0,
        "g65816i_90_M0X0": method_g65816i_90_M0X0,
        "g65816i_91_M0X0": method_g65816i_91_M0X0,
        "g65816i_92_M0X0": method_g65816i_92_M0X0,
        "g65816i_93_M0X0": method_g65816i_93_M0X0,
        "g65816i_94_M0X0": method_g65816i_94_M0X0,
        "g65816i_95_M0X0": method_g65816i_95_M0X0,
        "g65816i_96_M0X0": method_g65816i_96_M0X0,
        "EA_DY": method_EA_DY,
        "g65816i_97_M0X0": method_g65816i_97_M0X0,
        "g65816i_98_M0X0": method_g65816i_98_M0X0,
        "g65816i_99_M0X0": method_g65816i_99_M0X0,
        "g65816i_9a_M0X0": method_g65816i_9a_M0X0,
        "g65816i_9b_M0X0": method_g65816i_9b_M0X0,
        "g65816i_9c_M0X0": method_g65816i_9c_M0X0,
        "g65816i_9d_M0X0": method_g65816i_9d_M0X0,
        "g65816i_9e_M0X0": method_g65816i_9e_M0X0,
        "g65816i_9f_M0X0": method_g65816i_9f_M0X0,
        "g65816i_a0_M0X0": method_g65816i_a0_M0X0,
        "g65816i_a1_M0X0": method_g65816i_a1_M0X0,
        "g65816i_a2_M0X0": method_g65816i_a2_M0X0,
        "g65816i_a3_M0X0": method_g65816i_a3_M0X0,
        "g65816i_a4_M0X0": method_g65816i_a4_M0X0,
        "g65816i_a5_M0X0": method_g65816i_a5_M0X0,
        "g65816i_a6_M0X0": method_g65816i_a6_M0X0,
        "g65816i_a7_M0X0": method_g65816i_a7_M0X0,
        "g65816i_a8_M0X0": method_g65816i_a8_M0X0,
        "g65816i_a9_M0X0": method_g65816i_a9_M0X0,
        "g65816i_aa_M0X0": method_g65816i_aa_M0X0,
        "g65816i_ab_M0X0": method_g65816i_ab_M0X0,
        "g65816i_ac_M0X0": method_g65816i_ac_M0X0,
        "g65816i_ad_M0X0": method_g65816i_ad_M0X0,
        "g65816i_ae_M0X0": method_g65816i_ae_M0X0,
        "g65816i_af_M0X0": method_g65816i_af_M0X0,
        "g65816i_b0_M0X0": method_g65816i_b0_M0X0,
        "g65816i_b1_M0X0": method_g65816i_b1_M0X0,
        "g65816i_b2_M0X0": method_g65816i_b2_M0X0,
        "g65816i_b3_M0X0": method_g65816i_b3_M0X0,
        "g65816i_b4_M0X0": method_g65816i_b4_M0X0,
        "g65816i_b5_M0X0": method_g65816i_b5_M0X0,
        "g65816i_b6_M0X0": method_g65816i_b6_M0X0,
        "g65816i_b7_M0X0": method_g65816i_b7_M0X0,
        "g65816i_b8_M0X0": method_g65816i_b8_M0X0,
        "g65816i_b9_M0X0": method_g65816i_b9_M0X0,
        "g65816i_ba_M0X0": method_g65816i_ba_M0X0,
        "g65816i_bb_M0X0": method_g65816i_bb_M0X0,
        "g65816i_bc_M0X0": method_g65816i_bc_M0X0,
        "g65816i_bd_M0X0": method_g65816i_bd_M0X0,
        "g65816i_be_M0X0": method_g65816i_be_M0X0,
        "g65816i_bf_M0X0": method_g65816i_bf_M0X0,
        "g65816i_c0_M0X0": method_g65816i_c0_M0X0,
        "g65816i_c1_M0X0": method_g65816i_c1_M0X0,
        "g65816i_c2_M0X0": method_g65816i_c2_M0X0,
        "g65816i_c3_M0X0": method_g65816i_c3_M0X0,
        "g65816i_c4_M0X0": method_g65816i_c4_M0X0,
        "g65816i_c5_M0X0": method_g65816i_c5_M0X0,
        "g65816i_c6_M0X0": method_g65816i_c6_M0X0,
        "g65816i_c7_M0X0": method_g65816i_c7_M0X0,
        "g65816i_c8_M0X0": method_g65816i_c8_M0X0,
        "g65816i_c9_M0X0": method_g65816i_c9_M0X0,
        "g65816i_ca_M0X0": method_g65816i_ca_M0X0,
        "g65816i_cb_M0X0": method_g65816i_cb_M0X0,
        "g65816i_cc_M0X0": method_g65816i_cc_M0X0,
        "g65816i_cd_M0X0": method_g65816i_cd_M0X0,
        "g65816i_ce_M0X0": method_g65816i_ce_M0X0,
        "g65816i_cf_M0X0": method_g65816i_cf_M0X0,
        "g65816i_d0_M0X0": method_g65816i_d0_M0X0,
        "g65816i_d1_M0X0": method_g65816i_d1_M0X0,
        "g65816i_d2_M0X0": method_g65816i_d2_M0X0,
        "g65816i_d3_M0X0": method_g65816i_d3_M0X0,
        "g65816i_d4_M0X0": method_g65816i_d4_M0X0,
        "g65816i_d5_M0X0": method_g65816i_d5_M0X0,
        "g65816i_d6_M0X0": method_g65816i_d6_M0X0,
        "g65816i_d7_M0X0": method_g65816i_d7_M0X0,
        "g65816i_d8_M0X0": method_g65816i_d8_M0X0,
        "g65816i_d9_M0X0": method_g65816i_d9_M0X0,
        "g65816i_da_M0X0": method_g65816i_da_M0X0,
        "g65816i_db_M0X0": method_g65816i_db_M0X0,
        "g65816i_dc_M0X0": method_g65816i_dc_M0X0,
        "g65816i_dd_M0X0": method_g65816i_dd_M0X0,
        "g65816i_de_M0X0": method_g65816i_de_M0X0,
        "g65816i_df_M0X0": method_g65816i_df_M0X0,
        "g65816i_e0_M0X0": method_g65816i_e0_M0X0,
        "g65816i_e1_M0X0": method_g65816i_e1_M0X0,
        "g65816i_e2_M0X0": method_g65816i_e2_M0X0,
        "g65816i_e3_M0X0": method_g65816i_e3_M0X0,
        "g65816i_e4_M0X0": method_g65816i_e4_M0X0,
        "g65816i_e5_M0X0": method_g65816i_e5_M0X0,
        "g65816i_e6_M0X0": method_g65816i_e6_M0X0,
        "g65816i_e7_M0X0": method_g65816i_e7_M0X0,
        "g65816i_e8_M0X0": method_g65816i_e8_M0X0,
        "g65816i_e9_M0X0": method_g65816i_e9_M0X0,
        "g65816i_ea_M0X0": method_g65816i_ea_M0X0,
        "g65816i_eb_M0X0": method_g65816i_eb_M0X0,
        "g65816i_ec_M0X0": method_g65816i_ec_M0X0,
        "g65816i_ed_M0X0": method_g65816i_ed_M0X0,
        "g65816i_ee_M0X0": method_g65816i_ee_M0X0,
        "g65816i_ef_M0X0": method_g65816i_ef_M0X0,
        "g65816i_f0_M0X0": method_g65816i_f0_M0X0,
        "g65816i_f1_M0X0": method_g65816i_f1_M0X0,
        "g65816i_f2_M0X0": method_g65816i_f2_M0X0,
        "g65816i_f3_M0X0": method_g65816i_f3_M0X0,
        "g65816i_f4_M0X0": method_g65816i_f4_M0X0,
        "g65816i_f5_M0X0": method_g65816i_f5_M0X0,
        "g65816i_f6_M0X0": method_g65816i_f6_M0X0,
        "g65816i_f7_M0X0": method_g65816i_f7_M0X0,
        "g65816i_f8_M0X0": method_g65816i_f8_M0X0,
        "g65816i_f9_M0X0": method_g65816i_f9_M0X0,
        "g65816i_fa_M0X0": method_g65816i_fa_M0X0,
        "g65816i_fb_M0X0": method_g65816i_fb_M0X0,
        "g65816i_set_flag_e": method_g65816i_set_flag_e,
        "g65816i_fc_M0X0": method_g65816i_fc_M0X0,
        "g65816i_fd_M0X0": method_g65816i_fd_M0X0,
        "g65816i_fe_M0X0": method_g65816i_fe_M0X0,
        "g65816i_ff_M0X0": method_g65816i_ff_M0X0,
        "g65816i_set_line_M0X0": method_g65816i_set_line_M0X0,
        "g65816i_interrupt_nmi": method_g65816i_interrupt_nmi,
        "g65816i_read_16_vector": method_g65816i_read_16_vector,
        "g65816i_read_8_vector": method_g65816i_read_8_vector,
        "g65816i_get_reg_M0X0": method_g65816i_get_reg_M0X0,
        "g65816i_set_reg_M0X0": method_g65816i_set_reg_M0X0,
        "g65816i_execute_M0X0": method_g65816i_execute_M0X0,
        "g65816i_check_maskable_interrupt": method_g65816i_check_maskable_interrupt,
        "g65816i_interrupt_hardware": method_g65816i_interrupt_hardware,
        "g65816i_read_8_opcode": method_g65816i_read_8_opcode,
        "g65816_device::wdm_handler": method_g65816_device__wdm_handler,
        "g65816_device::execute_min_cycles": method_g65816_device__execute_min_cycles,
        "g65816_device::execute_max_cycles": method_g65816_device__execute_max_cycles,
        "g65816i_00_M0X1": method_g65816i_00_M0X1,
        "g65816i_01_M0X1": method_g65816i_01_M0X1,
        "g65816i_02_M0X1": method_g65816i_02_M0X1,
        "g65816i_03_M0X1": method_g65816i_03_M0X1,
        "g65816i_04_M0X1": method_g65816i_04_M0X1,
        "g65816i_05_M0X1": method_g65816i_05_M0X1,
        "g65816i_06_M0X1": method_g65816i_06_M0X1,
        "g65816i_07_M0X1": method_g65816i_07_M0X1,
        "g65816i_08_M0X1": method_g65816i_08_M0X1,
        "g65816i_09_M0X1": method_g65816i_09_M0X1,
        "g65816i_0a_M0X1": method_g65816i_0a_M0X1,
        "g65816i_0b_M0X1": method_g65816i_0b_M0X1,
        "g65816i_0c_M0X1": method_g65816i_0c_M0X1,
        "g65816i_0d_M0X1": method_g65816i_0d_M0X1,
        "g65816i_0e_M0X1": method_g65816i_0e_M0X1,
        "g65816i_0f_M0X1": method_g65816i_0f_M0X1,
        "g65816i_10_M0X1": method_g65816i_10_M0X1,
        "g65816i_11_M0X1": method_g65816i_11_M0X1,
        "g65816i_12_M0X1": method_g65816i_12_M0X1,
        "g65816i_13_M0X1": method_g65816i_13_M0X1,
        "g65816i_14_M0X1": method_g65816i_14_M0X1,
        "g65816i_15_M0X1": method_g65816i_15_M0X1,
        "g65816i_16_M0X1": method_g65816i_16_M0X1,
        "g65816i_17_M0X1": method_g65816i_17_M0X1,
        "g65816i_18_M0X1": method_g65816i_18_M0X1,
        "g65816i_19_M0X1": method_g65816i_19_M0X1,
        "g65816i_1a_M0X1": method_g65816i_1a_M0X1,
        "g65816i_1b_M0X1": method_g65816i_1b_M0X1,
        "g65816i_1c_M0X1": method_g65816i_1c_M0X1,
        "g65816i_1d_M0X1": method_g65816i_1d_M0X1,
        "g65816i_1e_M0X1": method_g65816i_1e_M0X1,
        "g65816i_1f_M0X1": method_g65816i_1f_M0X1,
        "g65816i_20_M0X1": method_g65816i_20_M0X1,
        "g65816i_21_M0X1": method_g65816i_21_M0X1,
        "g65816i_22_M0X1": method_g65816i_22_M0X1,
        "g65816i_23_M0X1": method_g65816i_23_M0X1,
        "g65816i_24_M0X1": method_g65816i_24_M0X1,
        "g65816i_25_M0X1": method_g65816i_25_M0X1,
        "g65816i_26_M0X1": method_g65816i_26_M0X1,
        "g65816i_27_M0X1": method_g65816i_27_M0X1,
        "g65816i_28_M0X1": method_g65816i_28_M0X1,
        "g65816i_29_M0X1": method_g65816i_29_M0X1,
        "g65816i_2a_M0X1": method_g65816i_2a_M0X1,
        "g65816i_2b_M0X1": method_g65816i_2b_M0X1,
        "g65816i_2c_M0X1": method_g65816i_2c_M0X1,
        "g65816i_2d_M0X1": method_g65816i_2d_M0X1,
        "g65816i_2e_M0X1": method_g65816i_2e_M0X1,
        "g65816i_2f_M0X1": method_g65816i_2f_M0X1,
        "g65816i_30_M0X1": method_g65816i_30_M0X1,
        "g65816i_31_M0X1": method_g65816i_31_M0X1,
        "g65816i_32_M0X1": method_g65816i_32_M0X1,
        "g65816i_33_M0X1": method_g65816i_33_M0X1,
        "g65816i_34_M0X1": method_g65816i_34_M0X1,
        "g65816i_35_M0X1": method_g65816i_35_M0X1,
        "g65816i_36_M0X1": method_g65816i_36_M0X1,
        "g65816i_37_M0X1": method_g65816i_37_M0X1,
        "g65816i_38_M0X1": method_g65816i_38_M0X1,
        "g65816i_39_M0X1": method_g65816i_39_M0X1,
        "g65816i_3a_M0X1": method_g65816i_3a_M0X1,
        "g65816i_3b_M0X1": method_g65816i_3b_M0X1,
        "g65816i_3c_M0X1": method_g65816i_3c_M0X1,
        "g65816i_3d_M0X1": method_g65816i_3d_M0X1,
        "g65816i_3e_M0X1": method_g65816i_3e_M0X1,
        "g65816i_3f_M0X1": method_g65816i_3f_M0X1,
        "g65816i_40_M0X1": method_g65816i_40_M0X1,
        "g65816i_41_M0X1": method_g65816i_41_M0X1,
        "g65816i_42_M0X1": method_g65816i_42_M0X1,
        "g65816i_43_M0X1": method_g65816i_43_M0X1,
        "g65816i_44_M0X1": method_g65816i_44_M0X1,
        "g65816i_45_M0X1": method_g65816i_45_M0X1,
        "g65816i_46_M0X1": method_g65816i_46_M0X1,
        "g65816i_47_M0X1": method_g65816i_47_M0X1,
        "g65816i_48_M0X1": method_g65816i_48_M0X1,
        "g65816i_49_M0X1": method_g65816i_49_M0X1,
        "g65816i_4a_M0X1": method_g65816i_4a_M0X1,
        "g65816i_4b_M0X1": method_g65816i_4b_M0X1,
        "g65816i_4c_M0X1": method_g65816i_4c_M0X1,
        "g65816i_4d_M0X1": method_g65816i_4d_M0X1,
        "g65816i_4e_M0X1": method_g65816i_4e_M0X1,
        "g65816i_4f_M0X1": method_g65816i_4f_M0X1,
        "g65816i_50_M0X1": method_g65816i_50_M0X1,
        "g65816i_51_M0X1": method_g65816i_51_M0X1,
        "g65816i_52_M0X1": method_g65816i_52_M0X1,
        "g65816i_53_M0X1": method_g65816i_53_M0X1,
        "g65816i_54_M0X1": method_g65816i_54_M0X1,
        "g65816i_55_M0X1": method_g65816i_55_M0X1,
        "g65816i_56_M0X1": method_g65816i_56_M0X1,
        "g65816i_57_M0X1": method_g65816i_57_M0X1,
        "g65816i_58_M0X1": method_g65816i_58_M0X1,
        "g65816i_59_M0X1": method_g65816i_59_M0X1,
        "g65816i_5a_M0X1": method_g65816i_5a_M0X1,
        "g65816i_5b_M0X1": method_g65816i_5b_M0X1,
        "g65816i_5c_M0X1": method_g65816i_5c_M0X1,
        "g65816i_5d_M0X1": method_g65816i_5d_M0X1,
        "g65816i_5e_M0X1": method_g65816i_5e_M0X1,
        "g65816i_5f_M0X1": method_g65816i_5f_M0X1,
        "g65816i_60_M0X1": method_g65816i_60_M0X1,
        "g65816i_61_M0X1": method_g65816i_61_M0X1,
        "g65816i_62_M0X1": method_g65816i_62_M0X1,
        "g65816i_63_M0X1": method_g65816i_63_M0X1,
        "g65816i_64_M0X1": method_g65816i_64_M0X1,
        "g65816i_65_M0X1": method_g65816i_65_M0X1,
        "g65816i_66_M0X1": method_g65816i_66_M0X1,
        "g65816i_67_M0X1": method_g65816i_67_M0X1,
        "g65816i_68_M0X1": method_g65816i_68_M0X1,
        "g65816i_69_M0X1": method_g65816i_69_M0X1,
        "g65816i_6a_M0X1": method_g65816i_6a_M0X1,
        "g65816i_6b_M0X1": method_g65816i_6b_M0X1,
        "g65816i_6c_M0X1": method_g65816i_6c_M0X1,
        "g65816i_6d_M0X1": method_g65816i_6d_M0X1,
        "g65816i_6e_M0X1": method_g65816i_6e_M0X1,
        "g65816i_6f_M0X1": method_g65816i_6f_M0X1,
        "g65816i_70_M0X1": method_g65816i_70_M0X1,
        "g65816i_71_M0X1": method_g65816i_71_M0X1,
        "g65816i_72_M0X1": method_g65816i_72_M0X1,
        "g65816i_73_M0X1": method_g65816i_73_M0X1,
        "g65816i_74_M0X1": method_g65816i_74_M0X1,
        "g65816i_75_M0X1": method_g65816i_75_M0X1,
        "g65816i_76_M0X1": method_g65816i_76_M0X1,
        "g65816i_77_M0X1": method_g65816i_77_M0X1,
        "g65816i_78_M0X1": method_g65816i_78_M0X1,
        "g65816i_79_M0X1": method_g65816i_79_M0X1,
        "g65816i_7a_M0X1": method_g65816i_7a_M0X1,
        "g65816i_7b_M0X1": method_g65816i_7b_M0X1,
        "g65816i_7c_M0X1": method_g65816i_7c_M0X1,
        "g65816i_7d_M0X1": method_g65816i_7d_M0X1,
        "g65816i_7e_M0X1": method_g65816i_7e_M0X1,
        "g65816i_7f_M0X1": method_g65816i_7f_M0X1,
        "g65816i_80_M0X1": method_g65816i_80_M0X1,
        "g65816i_81_M0X1": method_g65816i_81_M0X1,
        "g65816i_82_M0X1": method_g65816i_82_M0X1,
        "g65816i_83_M0X1": method_g65816i_83_M0X1,
        "g65816i_84_M0X1": method_g65816i_84_M0X1,
        "g65816i_85_M0X1": method_g65816i_85_M0X1,
        "g65816i_86_M0X1": method_g65816i_86_M0X1,
        "g65816i_87_M0X1": method_g65816i_87_M0X1,
        "g65816i_88_M0X1": method_g65816i_88_M0X1,
        "g65816i_89_M0X1": method_g65816i_89_M0X1,
        "g65816i_8a_M0X1": method_g65816i_8a_M0X1,
        "g65816i_8b_M0X1": method_g65816i_8b_M0X1,
        "g65816i_8c_M0X1": method_g65816i_8c_M0X1,
        "g65816i_8d_M0X1": method_g65816i_8d_M0X1,
        "g65816i_8e_M0X1": method_g65816i_8e_M0X1,
        "g65816i_8f_M0X1": method_g65816i_8f_M0X1,
        "g65816i_90_M0X1": method_g65816i_90_M0X1,
        "g65816i_91_M0X1": method_g65816i_91_M0X1,
        "g65816i_92_M0X1": method_g65816i_92_M0X1,
        "g65816i_93_M0X1": method_g65816i_93_M0X1,
        "g65816i_94_M0X1": method_g65816i_94_M0X1,
        "g65816i_95_M0X1": method_g65816i_95_M0X1,
        "g65816i_96_M0X1": method_g65816i_96_M0X1,
        "g65816i_97_M0X1": method_g65816i_97_M0X1,
        "g65816i_98_M0X1": method_g65816i_98_M0X1,
        "g65816i_99_M0X1": method_g65816i_99_M0X1,
        "g65816i_9a_M0X1": method_g65816i_9a_M0X1,
        "g65816i_9b_M0X1": method_g65816i_9b_M0X1,
        "g65816i_9c_M0X1": method_g65816i_9c_M0X1,
        "g65816i_9d_M0X1": method_g65816i_9d_M0X1,
        "g65816i_9e_M0X1": method_g65816i_9e_M0X1,
        "g65816i_9f_M0X1": method_g65816i_9f_M0X1,
        "g65816i_a0_M0X1": method_g65816i_a0_M0X1,
        "g65816i_a1_M0X1": method_g65816i_a1_M0X1,
        "g65816i_a2_M0X1": method_g65816i_a2_M0X1,
        "g65816i_a3_M0X1": method_g65816i_a3_M0X1,
        "g65816i_a4_M0X1": method_g65816i_a4_M0X1,
        "g65816i_a5_M0X1": method_g65816i_a5_M0X1,
        "g65816i_a6_M0X1": method_g65816i_a6_M0X1,
        "g65816i_a7_M0X1": method_g65816i_a7_M0X1,
        "g65816i_a8_M0X1": method_g65816i_a8_M0X1,
        "g65816i_a9_M0X1": method_g65816i_a9_M0X1,
        "g65816i_aa_M0X1": method_g65816i_aa_M0X1,
        "g65816i_ab_M0X1": method_g65816i_ab_M0X1,
        "g65816i_ac_M0X1": method_g65816i_ac_M0X1,
        "g65816i_ad_M0X1": method_g65816i_ad_M0X1,
        "g65816i_ae_M0X1": method_g65816i_ae_M0X1,
        "g65816i_af_M0X1": method_g65816i_af_M0X1,
        "g65816i_b0_M0X1": method_g65816i_b0_M0X1,
        "g65816i_b1_M0X1": method_g65816i_b1_M0X1,
        "g65816i_b2_M0X1": method_g65816i_b2_M0X1,
        "g65816i_b3_M0X1": method_g65816i_b3_M0X1,
        "g65816i_b4_M0X1": method_g65816i_b4_M0X1,
        "g65816i_b5_M0X1": method_g65816i_b5_M0X1,
        "g65816i_b6_M0X1": method_g65816i_b6_M0X1,
        "g65816i_b7_M0X1": method_g65816i_b7_M0X1,
        "g65816i_b8_M0X1": method_g65816i_b8_M0X1,
        "g65816i_b9_M0X1": method_g65816i_b9_M0X1,
        "g65816i_ba_M0X1": method_g65816i_ba_M0X1,
        "g65816i_bb_M0X1": method_g65816i_bb_M0X1,
        "g65816i_bc_M0X1": method_g65816i_bc_M0X1,
        "g65816i_bd_M0X1": method_g65816i_bd_M0X1,
        "g65816i_be_M0X1": method_g65816i_be_M0X1,
        "g65816i_bf_M0X1": method_g65816i_bf_M0X1,
        "g65816i_c0_M0X1": method_g65816i_c0_M0X1,
        "g65816i_c1_M0X1": method_g65816i_c1_M0X1,
        "g65816i_c2_M0X1": method_g65816i_c2_M0X1,
        "g65816i_c3_M0X1": method_g65816i_c3_M0X1,
        "g65816i_c4_M0X1": method_g65816i_c4_M0X1,
        "g65816i_c5_M0X1": method_g65816i_c5_M0X1,
        "g65816i_c6_M0X1": method_g65816i_c6_M0X1,
        "g65816i_c7_M0X1": method_g65816i_c7_M0X1,
        "g65816i_c8_M0X1": method_g65816i_c8_M0X1,
        "g65816i_c9_M0X1": method_g65816i_c9_M0X1,
        "g65816i_ca_M0X1": method_g65816i_ca_M0X1,
        "g65816i_cb_M0X1": method_g65816i_cb_M0X1,
        "g65816i_cc_M0X1": method_g65816i_cc_M0X1,
        "g65816i_cd_M0X1": method_g65816i_cd_M0X1,
        "g65816i_ce_M0X1": method_g65816i_ce_M0X1,
        "g65816i_cf_M0X1": method_g65816i_cf_M0X1,
        "g65816i_d0_M0X1": method_g65816i_d0_M0X1,
        "g65816i_d1_M0X1": method_g65816i_d1_M0X1,
        "g65816i_d2_M0X1": method_g65816i_d2_M0X1,
        "g65816i_d3_M0X1": method_g65816i_d3_M0X1,
        "g65816i_d4_M0X1": method_g65816i_d4_M0X1,
        "g65816i_d5_M0X1": method_g65816i_d5_M0X1,
        "g65816i_d6_M0X1": method_g65816i_d6_M0X1,
        "g65816i_d7_M0X1": method_g65816i_d7_M0X1,
        "g65816i_d8_M0X1": method_g65816i_d8_M0X1,
        "g65816i_d9_M0X1": method_g65816i_d9_M0X1,
        "g65816i_da_M0X1": method_g65816i_da_M0X1,
        "g65816i_db_M0X1": method_g65816i_db_M0X1,
        "g65816i_dc_M0X1": method_g65816i_dc_M0X1,
        "g65816i_dd_M0X1": method_g65816i_dd_M0X1,
        "g65816i_de_M0X1": method_g65816i_de_M0X1,
        "g65816i_df_M0X1": method_g65816i_df_M0X1,
        "g65816i_e0_M0X1": method_g65816i_e0_M0X1,
        "g65816i_e1_M0X1": method_g65816i_e1_M0X1,
        "g65816i_e2_M0X1": method_g65816i_e2_M0X1,
        "g65816i_e3_M0X1": method_g65816i_e3_M0X1,
        "g65816i_e4_M0X1": method_g65816i_e4_M0X1,
        "g65816i_e5_M0X1": method_g65816i_e5_M0X1,
        "g65816i_e6_M0X1": method_g65816i_e6_M0X1,
        "g65816i_e7_M0X1": method_g65816i_e7_M0X1,
        "g65816i_e8_M0X1": method_g65816i_e8_M0X1,
        "g65816i_e9_M0X1": method_g65816i_e9_M0X1,
        "g65816i_ea_M0X1": method_g65816i_ea_M0X1,
        "g65816i_eb_M0X1": method_g65816i_eb_M0X1,
        "g65816i_ec_M0X1": method_g65816i_ec_M0X1,
        "g65816i_ed_M0X1": method_g65816i_ed_M0X1,
        "g65816i_ee_M0X1": method_g65816i_ee_M0X1,
        "g65816i_ef_M0X1": method_g65816i_ef_M0X1,
        "g65816i_f0_M0X1": method_g65816i_f0_M0X1,
        "g65816i_f1_M0X1": method_g65816i_f1_M0X1,
        "g65816i_f2_M0X1": method_g65816i_f2_M0X1,
        "g65816i_f3_M0X1": method_g65816i_f3_M0X1,
        "g65816i_f4_M0X1": method_g65816i_f4_M0X1,
        "g65816i_f5_M0X1": method_g65816i_f5_M0X1,
        "g65816i_f6_M0X1": method_g65816i_f6_M0X1,
        "g65816i_f7_M0X1": method_g65816i_f7_M0X1,
        "g65816i_f8_M0X1": method_g65816i_f8_M0X1,
        "g65816i_f9_M0X1": method_g65816i_f9_M0X1,
        "g65816i_fa_M0X1": method_g65816i_fa_M0X1,
        "g65816i_fb_M0X1": method_g65816i_fb_M0X1,
        "g65816i_fc_M0X1": method_g65816i_fc_M0X1,
        "g65816i_fd_M0X1": method_g65816i_fd_M0X1,
        "g65816i_fe_M0X1": method_g65816i_fe_M0X1,
        "g65816i_ff_M0X1": method_g65816i_ff_M0X1,
        "g65816i_set_line_M0X1": method_g65816i_set_line_M0X1,
        "g65816i_get_reg_M0X1": method_g65816i_get_reg_M0X1,
        "g65816i_set_reg_M0X1": method_g65816i_set_reg_M0X1,
        "g65816i_execute_M0X1": method_g65816i_execute_M0X1,
        "g65816i_00_M1X0": method_g65816i_00_M1X0,
        "g65816i_01_M1X0": method_g65816i_01_M1X0,
        "g65816i_02_M1X0": method_g65816i_02_M1X0,
        "g65816i_03_M1X0": method_g65816i_03_M1X0,
        "g65816i_04_M1X0": method_g65816i_04_M1X0,
        "g65816i_05_M1X0": method_g65816i_05_M1X0,
        "g65816i_06_M1X0": method_g65816i_06_M1X0,
        "g65816i_07_M1X0": method_g65816i_07_M1X0,
        "g65816i_08_M1X0": method_g65816i_08_M1X0,
        "g65816i_09_M1X0": method_g65816i_09_M1X0,
        "g65816i_0a_M1X0": method_g65816i_0a_M1X0,
        "g65816i_0b_M1X0": method_g65816i_0b_M1X0,
        "g65816i_0c_M1X0": method_g65816i_0c_M1X0,
        "g65816i_0d_M1X0": method_g65816i_0d_M1X0,
        "g65816i_0e_M1X0": method_g65816i_0e_M1X0,
        "g65816i_0f_M1X0": method_g65816i_0f_M1X0,
        "g65816i_10_M1X0": method_g65816i_10_M1X0,
        "g65816i_11_M1X0": method_g65816i_11_M1X0,
        "g65816i_12_M1X0": method_g65816i_12_M1X0,
        "g65816i_13_M1X0": method_g65816i_13_M1X0,
        "g65816i_14_M1X0": method_g65816i_14_M1X0,
        "g65816i_15_M1X0": method_g65816i_15_M1X0,
        "g65816i_16_M1X0": method_g65816i_16_M1X0,
        "g65816i_17_M1X0": method_g65816i_17_M1X0,
        "g65816i_18_M1X0": method_g65816i_18_M1X0,
        "g65816i_19_M1X0": method_g65816i_19_M1X0,
        "g65816i_1a_M1X0": method_g65816i_1a_M1X0,
        "g65816i_1b_M1X0": method_g65816i_1b_M1X0,
        "g65816i_1c_M1X0": method_g65816i_1c_M1X0,
        "g65816i_1d_M1X0": method_g65816i_1d_M1X0,
        "g65816i_1e_M1X0": method_g65816i_1e_M1X0,
        "g65816i_1f_M1X0": method_g65816i_1f_M1X0,
        "g65816i_20_M1X0": method_g65816i_20_M1X0,
        "g65816i_21_M1X0": method_g65816i_21_M1X0,
        "g65816i_22_M1X0": method_g65816i_22_M1X0,
        "g65816i_23_M1X0": method_g65816i_23_M1X0,
        "g65816i_24_M1X0": method_g65816i_24_M1X0,
        "g65816i_25_M1X0": method_g65816i_25_M1X0,
        "g65816i_26_M1X0": method_g65816i_26_M1X0,
        "g65816i_27_M1X0": method_g65816i_27_M1X0,
        "g65816i_28_M1X0": method_g65816i_28_M1X0,
        "g65816i_29_M1X0": method_g65816i_29_M1X0,
        "g65816i_2a_M1X0": method_g65816i_2a_M1X0,
        "g65816i_2b_M1X0": method_g65816i_2b_M1X0,
        "g65816i_2c_M1X0": method_g65816i_2c_M1X0,
        "g65816i_2d_M1X0": method_g65816i_2d_M1X0,
        "g65816i_2e_M1X0": method_g65816i_2e_M1X0,
        "g65816i_2f_M1X0": method_g65816i_2f_M1X0,
        "g65816i_30_M1X0": method_g65816i_30_M1X0,
        "g65816i_31_M1X0": method_g65816i_31_M1X0,
        "g65816i_32_M1X0": method_g65816i_32_M1X0,
        "g65816i_33_M1X0": method_g65816i_33_M1X0,
        "g65816i_34_M1X0": method_g65816i_34_M1X0,
        "g65816i_35_M1X0": method_g65816i_35_M1X0,
        "g65816i_36_M1X0": method_g65816i_36_M1X0,
        "g65816i_37_M1X0": method_g65816i_37_M1X0,
        "g65816i_38_M1X0": method_g65816i_38_M1X0,
        "g65816i_39_M1X0": method_g65816i_39_M1X0,
        "g65816i_3a_M1X0": method_g65816i_3a_M1X0,
        "g65816i_3b_M1X0": method_g65816i_3b_M1X0,
        "g65816i_3c_M1X0": method_g65816i_3c_M1X0,
        "g65816i_3d_M1X0": method_g65816i_3d_M1X0,
        "g65816i_3e_M1X0": method_g65816i_3e_M1X0,
        "g65816i_3f_M1X0": method_g65816i_3f_M1X0,
        "g65816i_40_M1X0": method_g65816i_40_M1X0,
        "g65816i_41_M1X0": method_g65816i_41_M1X0,
        "g65816i_42_M1X0": method_g65816i_42_M1X0,
        "g65816i_43_M1X0": method_g65816i_43_M1X0,
        "g65816i_44_M1X0": method_g65816i_44_M1X0,
        "g65816i_45_M1X0": method_g65816i_45_M1X0,
        "g65816i_46_M1X0": method_g65816i_46_M1X0,
        "g65816i_47_M1X0": method_g65816i_47_M1X0,
        "g65816i_48_M1X0": method_g65816i_48_M1X0,
        "g65816i_49_M1X0": method_g65816i_49_M1X0,
        "g65816i_4a_M1X0": method_g65816i_4a_M1X0,
        "g65816i_4b_M1X0": method_g65816i_4b_M1X0,
        "g65816i_4c_M1X0": method_g65816i_4c_M1X0,
        "g65816i_4d_M1X0": method_g65816i_4d_M1X0,
        "g65816i_4e_M1X0": method_g65816i_4e_M1X0,
        "g65816i_4f_M1X0": method_g65816i_4f_M1X0,
        "g65816i_50_M1X0": method_g65816i_50_M1X0,
        "g65816i_51_M1X0": method_g65816i_51_M1X0,
        "g65816i_52_M1X0": method_g65816i_52_M1X0,
        "g65816i_53_M1X0": method_g65816i_53_M1X0,
        "g65816i_54_M1X0": method_g65816i_54_M1X0,
        "g65816i_55_M1X0": method_g65816i_55_M1X0,
        "g65816i_56_M1X0": method_g65816i_56_M1X0,
        "g65816i_57_M1X0": method_g65816i_57_M1X0,
        "g65816i_58_M1X0": method_g65816i_58_M1X0,
        "g65816i_59_M1X0": method_g65816i_59_M1X0,
        "g65816i_5a_M1X0": method_g65816i_5a_M1X0,
        "g65816i_5b_M1X0": method_g65816i_5b_M1X0,
        "g65816i_5c_M1X0": method_g65816i_5c_M1X0,
        "g65816i_5d_M1X0": method_g65816i_5d_M1X0,
        "g65816i_5e_M1X0": method_g65816i_5e_M1X0,
        "g65816i_5f_M1X0": method_g65816i_5f_M1X0,
        "g65816i_60_M1X0": method_g65816i_60_M1X0,
        "g65816i_61_M1X0": method_g65816i_61_M1X0,
        "g65816i_62_M1X0": method_g65816i_62_M1X0,
        "g65816i_63_M1X0": method_g65816i_63_M1X0,
        "g65816i_64_M1X0": method_g65816i_64_M1X0,
        "g65816i_65_M1X0": method_g65816i_65_M1X0,
        "g65816i_66_M1X0": method_g65816i_66_M1X0,
        "g65816i_67_M1X0": method_g65816i_67_M1X0,
        "g65816i_68_M1X0": method_g65816i_68_M1X0,
        "g65816i_69_M1X0": method_g65816i_69_M1X0,
        "g65816i_6a_M1X0": method_g65816i_6a_M1X0,
        "g65816i_6b_M1X0": method_g65816i_6b_M1X0,
        "g65816i_6c_M1X0": method_g65816i_6c_M1X0,
        "g65816i_6d_M1X0": method_g65816i_6d_M1X0,
        "g65816i_6e_M1X0": method_g65816i_6e_M1X0,
        "g65816i_6f_M1X0": method_g65816i_6f_M1X0,
        "g65816i_70_M1X0": method_g65816i_70_M1X0,
        "g65816i_71_M1X0": method_g65816i_71_M1X0,
        "g65816i_72_M1X0": method_g65816i_72_M1X0,
        "g65816i_73_M1X0": method_g65816i_73_M1X0,
        "g65816i_74_M1X0": method_g65816i_74_M1X0,
        "g65816i_75_M1X0": method_g65816i_75_M1X0,
        "g65816i_76_M1X0": method_g65816i_76_M1X0,
        "g65816i_77_M1X0": method_g65816i_77_M1X0,
        "g65816i_78_M1X0": method_g65816i_78_M1X0,
        "g65816i_79_M1X0": method_g65816i_79_M1X0,
        "g65816i_7a_M1X0": method_g65816i_7a_M1X0,
        "g65816i_7b_M1X0": method_g65816i_7b_M1X0,
        "g65816i_7c_M1X0": method_g65816i_7c_M1X0,
        "g65816i_7d_M1X0": method_g65816i_7d_M1X0,
        "g65816i_7e_M1X0": method_g65816i_7e_M1X0,
        "g65816i_7f_M1X0": method_g65816i_7f_M1X0,
        "g65816i_80_M1X0": method_g65816i_80_M1X0,
        "g65816i_81_M1X0": method_g65816i_81_M1X0,
        "g65816i_82_M1X0": method_g65816i_82_M1X0,
        "g65816i_83_M1X0": method_g65816i_83_M1X0,
        "g65816i_84_M1X0": method_g65816i_84_M1X0,
        "g65816i_85_M1X0": method_g65816i_85_M1X0,
        "g65816i_86_M1X0": method_g65816i_86_M1X0,
        "g65816i_87_M1X0": method_g65816i_87_M1X0,
        "g65816i_88_M1X0": method_g65816i_88_M1X0,
        "g65816i_89_M1X0": method_g65816i_89_M1X0,
        "g65816i_8a_M1X0": method_g65816i_8a_M1X0,
        "g65816i_8b_M1X0": method_g65816i_8b_M1X0,
        "g65816i_8c_M1X0": method_g65816i_8c_M1X0,
        "g65816i_8d_M1X0": method_g65816i_8d_M1X0,
        "g65816i_8e_M1X0": method_g65816i_8e_M1X0,
        "g65816i_8f_M1X0": method_g65816i_8f_M1X0,
        "g65816i_90_M1X0": method_g65816i_90_M1X0,
        "g65816i_91_M1X0": method_g65816i_91_M1X0,
        "g65816i_92_M1X0": method_g65816i_92_M1X0,
        "g65816i_93_M1X0": method_g65816i_93_M1X0,
        "g65816i_94_M1X0": method_g65816i_94_M1X0,
        "g65816i_95_M1X0": method_g65816i_95_M1X0,
        "g65816i_96_M1X0": method_g65816i_96_M1X0,
        "g65816i_97_M1X0": method_g65816i_97_M1X0,
        "g65816i_98_M1X0": method_g65816i_98_M1X0,
        "g65816i_99_M1X0": method_g65816i_99_M1X0,
        "g65816i_9a_M1X0": method_g65816i_9a_M1X0,
        "g65816i_9b_M1X0": method_g65816i_9b_M1X0,
        "g65816i_9c_M1X0": method_g65816i_9c_M1X0,
        "g65816i_9d_M1X0": method_g65816i_9d_M1X0,
        "g65816i_9e_M1X0": method_g65816i_9e_M1X0,
        "g65816i_9f_M1X0": method_g65816i_9f_M1X0,
        "g65816i_a0_M1X0": method_g65816i_a0_M1X0,
        "g65816i_a1_M1X0": method_g65816i_a1_M1X0,
        "g65816i_a2_M1X0": method_g65816i_a2_M1X0,
        "g65816i_a3_M1X0": method_g65816i_a3_M1X0,
        "g65816i_a4_M1X0": method_g65816i_a4_M1X0,
        "g65816i_a5_M1X0": method_g65816i_a5_M1X0,
        "g65816i_a6_M1X0": method_g65816i_a6_M1X0,
        "g65816i_a7_M1X0": method_g65816i_a7_M1X0,
        "g65816i_a8_M1X0": method_g65816i_a8_M1X0,
        "g65816i_a9_M1X0": method_g65816i_a9_M1X0,
        "g65816i_aa_M1X0": method_g65816i_aa_M1X0,
        "g65816i_ab_M1X0": method_g65816i_ab_M1X0,
        "g65816i_ac_M1X0": method_g65816i_ac_M1X0,
        "g65816i_ad_M1X0": method_g65816i_ad_M1X0,
        "g65816i_ae_M1X0": method_g65816i_ae_M1X0,
        "g65816i_af_M1X0": method_g65816i_af_M1X0,
        "g65816i_b0_M1X0": method_g65816i_b0_M1X0,
        "g65816i_b1_M1X0": method_g65816i_b1_M1X0,
        "g65816i_b2_M1X0": method_g65816i_b2_M1X0,
        "g65816i_b3_M1X0": method_g65816i_b3_M1X0,
        "g65816i_b4_M1X0": method_g65816i_b4_M1X0,
        "g65816i_b5_M1X0": method_g65816i_b5_M1X0,
        "g65816i_b6_M1X0": method_g65816i_b6_M1X0,
        "g65816i_b7_M1X0": method_g65816i_b7_M1X0,
        "g65816i_b8_M1X0": method_g65816i_b8_M1X0,
        "g65816i_b9_M1X0": method_g65816i_b9_M1X0,
        "g65816i_ba_M1X0": method_g65816i_ba_M1X0,
        "g65816i_bb_M1X0": method_g65816i_bb_M1X0,
        "g65816i_bc_M1X0": method_g65816i_bc_M1X0,
        "g65816i_bd_M1X0": method_g65816i_bd_M1X0,
        "g65816i_be_M1X0": method_g65816i_be_M1X0,
        "g65816i_bf_M1X0": method_g65816i_bf_M1X0,
        "g65816i_c0_M1X0": method_g65816i_c0_M1X0,
        "g65816i_c1_M1X0": method_g65816i_c1_M1X0,
        "g65816i_c2_M1X0": method_g65816i_c2_M1X0,
        "g65816i_c3_M1X0": method_g65816i_c3_M1X0,
        "g65816i_c4_M1X0": method_g65816i_c4_M1X0,
        "g65816i_c5_M1X0": method_g65816i_c5_M1X0,
        "g65816i_c6_M1X0": method_g65816i_c6_M1X0,
        "g65816i_c7_M1X0": method_g65816i_c7_M1X0,
        "g65816i_c8_M1X0": method_g65816i_c8_M1X0,
        "g65816i_c9_M1X0": method_g65816i_c9_M1X0,
        "g65816i_ca_M1X0": method_g65816i_ca_M1X0,
        "g65816i_cb_M1X0": method_g65816i_cb_M1X0,
        "g65816i_cc_M1X0": method_g65816i_cc_M1X0,
        "g65816i_cd_M1X0": method_g65816i_cd_M1X0,
        "g65816i_ce_M1X0": method_g65816i_ce_M1X0,
        "g65816i_cf_M1X0": method_g65816i_cf_M1X0,
        "g65816i_d0_M1X0": method_g65816i_d0_M1X0,
        "g65816i_d1_M1X0": method_g65816i_d1_M1X0,
        "g65816i_d2_M1X0": method_g65816i_d2_M1X0,
        "g65816i_d3_M1X0": method_g65816i_d3_M1X0,
        "g65816i_d4_M1X0": method_g65816i_d4_M1X0,
        "g65816i_d5_M1X0": method_g65816i_d5_M1X0,
        "g65816i_d6_M1X0": method_g65816i_d6_M1X0,
        "g65816i_d7_M1X0": method_g65816i_d7_M1X0,
        "g65816i_d8_M1X0": method_g65816i_d8_M1X0,
        "g65816i_d9_M1X0": method_g65816i_d9_M1X0,
        "g65816i_da_M1X0": method_g65816i_da_M1X0,
        "g65816i_db_M1X0": method_g65816i_db_M1X0,
        "g65816i_dc_M1X0": method_g65816i_dc_M1X0,
        "g65816i_dd_M1X0": method_g65816i_dd_M1X0,
        "g65816i_de_M1X0": method_g65816i_de_M1X0,
        "g65816i_df_M1X0": method_g65816i_df_M1X0,
        "g65816i_e0_M1X0": method_g65816i_e0_M1X0,
        "g65816i_e1_M1X0": method_g65816i_e1_M1X0,
        "g65816i_e2_M1X0": method_g65816i_e2_M1X0,
        "g65816i_e3_M1X0": method_g65816i_e3_M1X0,
        "g65816i_e4_M1X0": method_g65816i_e4_M1X0,
        "g65816i_e5_M1X0": method_g65816i_e5_M1X0,
        "g65816i_e6_M1X0": method_g65816i_e6_M1X0,
        "g65816i_e7_M1X0": method_g65816i_e7_M1X0,
        "g65816i_e8_M1X0": method_g65816i_e8_M1X0,
        "g65816i_e9_M1X0": method_g65816i_e9_M1X0,
        "g65816i_ea_M1X0": method_g65816i_ea_M1X0,
        "g65816i_eb_M1X0": method_g65816i_eb_M1X0,
        "g65816i_ec_M1X0": method_g65816i_ec_M1X0,
        "g65816i_ed_M1X0": method_g65816i_ed_M1X0,
        "g65816i_ee_M1X0": method_g65816i_ee_M1X0,
        "g65816i_ef_M1X0": method_g65816i_ef_M1X0,
        "g65816i_f0_M1X0": method_g65816i_f0_M1X0,
        "g65816i_f1_M1X0": method_g65816i_f1_M1X0,
        "g65816i_f2_M1X0": method_g65816i_f2_M1X0,
        "g65816i_f3_M1X0": method_g65816i_f3_M1X0,
        "g65816i_f4_M1X0": method_g65816i_f4_M1X0,
        "g65816i_f5_M1X0": method_g65816i_f5_M1X0,
        "g65816i_f6_M1X0": method_g65816i_f6_M1X0,
        "g65816i_f7_M1X0": method_g65816i_f7_M1X0,
        "g65816i_f8_M1X0": method_g65816i_f8_M1X0,
        "g65816i_f9_M1X0": method_g65816i_f9_M1X0,
        "g65816i_fa_M1X0": method_g65816i_fa_M1X0,
        "g65816i_fb_M1X0": method_g65816i_fb_M1X0,
        "g65816i_fc_M1X0": method_g65816i_fc_M1X0,
        "g65816i_fd_M1X0": method_g65816i_fd_M1X0,
        "g65816i_fe_M1X0": method_g65816i_fe_M1X0,
        "g65816i_ff_M1X0": method_g65816i_ff_M1X0,
        "g65816i_set_line_M1X0": method_g65816i_set_line_M1X0,
        "g65816i_get_reg_M1X0": method_g65816i_get_reg_M1X0,
        "g65816i_set_reg_M1X0": method_g65816i_set_reg_M1X0,
        "g65816i_execute_M1X0": method_g65816i_execute_M1X0,
        "g65816i_00_M1X1": method_g65816i_00_M1X1,
        "g65816i_01_M1X1": method_g65816i_01_M1X1,
        "g65816i_02_M1X1": method_g65816i_02_M1X1,
        "g65816i_03_M1X1": method_g65816i_03_M1X1,
        "g65816i_04_M1X1": method_g65816i_04_M1X1,
        "g65816i_05_M1X1": method_g65816i_05_M1X1,
        "g65816i_06_M1X1": method_g65816i_06_M1X1,
        "g65816i_07_M1X1": method_g65816i_07_M1X1,
        "g65816i_08_M1X1": method_g65816i_08_M1X1,
        "g65816i_09_M1X1": method_g65816i_09_M1X1,
        "g65816i_0a_M1X1": method_g65816i_0a_M1X1,
        "g65816i_0b_M1X1": method_g65816i_0b_M1X1,
        "g65816i_0c_M1X1": method_g65816i_0c_M1X1,
        "g65816i_0d_M1X1": method_g65816i_0d_M1X1,
        "g65816i_0e_M1X1": method_g65816i_0e_M1X1,
        "g65816i_0f_M1X1": method_g65816i_0f_M1X1,
        "g65816i_10_M1X1": method_g65816i_10_M1X1,
        "g65816i_11_M1X1": method_g65816i_11_M1X1,
        "g65816i_12_M1X1": method_g65816i_12_M1X1,
        "g65816i_13_M1X1": method_g65816i_13_M1X1,
        "g65816i_14_M1X1": method_g65816i_14_M1X1,
        "g65816i_15_M1X1": method_g65816i_15_M1X1,
        "g65816i_16_M1X1": method_g65816i_16_M1X1,
        "g65816i_17_M1X1": method_g65816i_17_M1X1,
        "g65816i_18_M1X1": method_g65816i_18_M1X1,
        "g65816i_19_M1X1": method_g65816i_19_M1X1,
        "g65816i_1a_M1X1": method_g65816i_1a_M1X1,
        "g65816i_1b_M1X1": method_g65816i_1b_M1X1,
        "g65816i_1c_M1X1": method_g65816i_1c_M1X1,
        "g65816i_1d_M1X1": method_g65816i_1d_M1X1,
        "g65816i_1e_M1X1": method_g65816i_1e_M1X1,
        "g65816i_1f_M1X1": method_g65816i_1f_M1X1,
        "g65816i_20_M1X1": method_g65816i_20_M1X1,
        "g65816i_21_M1X1": method_g65816i_21_M1X1,
        "g65816i_22_M1X1": method_g65816i_22_M1X1,
        "g65816i_23_M1X1": method_g65816i_23_M1X1,
        "g65816i_24_M1X1": method_g65816i_24_M1X1,
        "g65816i_25_M1X1": method_g65816i_25_M1X1,
        "g65816i_26_M1X1": method_g65816i_26_M1X1,
        "g65816i_27_M1X1": method_g65816i_27_M1X1,
        "g65816i_28_M1X1": method_g65816i_28_M1X1,
        "g65816i_29_M1X1": method_g65816i_29_M1X1,
        "g65816i_2a_M1X1": method_g65816i_2a_M1X1,
        "g65816i_2b_M1X1": method_g65816i_2b_M1X1,
        "g65816i_2c_M1X1": method_g65816i_2c_M1X1,
        "g65816i_2d_M1X1": method_g65816i_2d_M1X1,
        "g65816i_2e_M1X1": method_g65816i_2e_M1X1,
        "g65816i_2f_M1X1": method_g65816i_2f_M1X1,
        "g65816i_30_M1X1": method_g65816i_30_M1X1,
        "g65816i_31_M1X1": method_g65816i_31_M1X1,
        "g65816i_32_M1X1": method_g65816i_32_M1X1,
        "g65816i_33_M1X1": method_g65816i_33_M1X1,
        "g65816i_34_M1X1": method_g65816i_34_M1X1,
        "g65816i_35_M1X1": method_g65816i_35_M1X1,
        "g65816i_36_M1X1": method_g65816i_36_M1X1,
        "g65816i_37_M1X1": method_g65816i_37_M1X1,
        "g65816i_38_M1X1": method_g65816i_38_M1X1,
        "g65816i_39_M1X1": method_g65816i_39_M1X1,
        "g65816i_3a_M1X1": method_g65816i_3a_M1X1,
        "g65816i_3b_M1X1": method_g65816i_3b_M1X1,
        "g65816i_3c_M1X1": method_g65816i_3c_M1X1,
        "g65816i_3d_M1X1": method_g65816i_3d_M1X1,
        "g65816i_3e_M1X1": method_g65816i_3e_M1X1,
        "g65816i_3f_M1X1": method_g65816i_3f_M1X1,
        "g65816i_40_M1X1": method_g65816i_40_M1X1,
        "g65816i_41_M1X1": method_g65816i_41_M1X1,
        "g65816i_42_M1X1": method_g65816i_42_M1X1,
        "g65816i_43_M1X1": method_g65816i_43_M1X1,
        "g65816i_44_M1X1": method_g65816i_44_M1X1,
        "g65816i_45_M1X1": method_g65816i_45_M1X1,
        "g65816i_46_M1X1": method_g65816i_46_M1X1,
        "g65816i_47_M1X1": method_g65816i_47_M1X1,
        "g65816i_48_M1X1": method_g65816i_48_M1X1,
        "g65816i_49_M1X1": method_g65816i_49_M1X1,
        "g65816i_4a_M1X1": method_g65816i_4a_M1X1,
        "g65816i_4b_M1X1": method_g65816i_4b_M1X1,
        "g65816i_4c_M1X1": method_g65816i_4c_M1X1,
        "g65816i_4d_M1X1": method_g65816i_4d_M1X1,
        "g65816i_4e_M1X1": method_g65816i_4e_M1X1,
        "g65816i_4f_M1X1": method_g65816i_4f_M1X1,
        "g65816i_50_M1X1": method_g65816i_50_M1X1,
        "g65816i_51_M1X1": method_g65816i_51_M1X1,
        "g65816i_52_M1X1": method_g65816i_52_M1X1,
        "g65816i_53_M1X1": method_g65816i_53_M1X1,
        "g65816i_54_M1X1": method_g65816i_54_M1X1,
        "g65816i_55_M1X1": method_g65816i_55_M1X1,
        "g65816i_56_M1X1": method_g65816i_56_M1X1,
        "g65816i_57_M1X1": method_g65816i_57_M1X1,
        "g65816i_58_M1X1": method_g65816i_58_M1X1,
        "g65816i_59_M1X1": method_g65816i_59_M1X1,
        "g65816i_5a_M1X1": method_g65816i_5a_M1X1,
        "g65816i_5b_M1X1": method_g65816i_5b_M1X1,
        "g65816i_5c_M1X1": method_g65816i_5c_M1X1,
        "g65816i_5d_M1X1": method_g65816i_5d_M1X1,
        "g65816i_5e_M1X1": method_g65816i_5e_M1X1,
        "g65816i_5f_M1X1": method_g65816i_5f_M1X1,
        "g65816i_60_M1X1": method_g65816i_60_M1X1,
        "g65816i_61_M1X1": method_g65816i_61_M1X1,
        "g65816i_62_M1X1": method_g65816i_62_M1X1,
        "g65816i_63_M1X1": method_g65816i_63_M1X1,
        "g65816i_64_M1X1": method_g65816i_64_M1X1,
        "g65816i_65_M1X1": method_g65816i_65_M1X1,
        "g65816i_66_M1X1": method_g65816i_66_M1X1,
        "g65816i_67_M1X1": method_g65816i_67_M1X1,
        "g65816i_68_M1X1": method_g65816i_68_M1X1,
        "g65816i_69_M1X1": method_g65816i_69_M1X1,
        "g65816i_6a_M1X1": method_g65816i_6a_M1X1,
        "g65816i_6b_M1X1": method_g65816i_6b_M1X1,
        "g65816i_6c_M1X1": method_g65816i_6c_M1X1,
        "g65816i_6d_M1X1": method_g65816i_6d_M1X1,
        "g65816i_6e_M1X1": method_g65816i_6e_M1X1,
        "g65816i_6f_M1X1": method_g65816i_6f_M1X1,
        "g65816i_70_M1X1": method_g65816i_70_M1X1,
        "g65816i_71_M1X1": method_g65816i_71_M1X1,
        "g65816i_72_M1X1": method_g65816i_72_M1X1,
        "g65816i_73_M1X1": method_g65816i_73_M1X1,
        "g65816i_74_M1X1": method_g65816i_74_M1X1,
        "g65816i_75_M1X1": method_g65816i_75_M1X1,
        "g65816i_76_M1X1": method_g65816i_76_M1X1,
        "g65816i_77_M1X1": method_g65816i_77_M1X1,
        "g65816i_78_M1X1": method_g65816i_78_M1X1,
        "g65816i_79_M1X1": method_g65816i_79_M1X1,
        "g65816i_7a_M1X1": method_g65816i_7a_M1X1,
        "g65816i_7b_M1X1": method_g65816i_7b_M1X1,
        "g65816i_7c_M1X1": method_g65816i_7c_M1X1,
        "g65816i_7d_M1X1": method_g65816i_7d_M1X1,
        "g65816i_7e_M1X1": method_g65816i_7e_M1X1,
        "g65816i_7f_M1X1": method_g65816i_7f_M1X1,
        "g65816i_80_M1X1": method_g65816i_80_M1X1,
        "g65816i_81_M1X1": method_g65816i_81_M1X1,
        "g65816i_82_M1X1": method_g65816i_82_M1X1,
        "g65816i_83_M1X1": method_g65816i_83_M1X1,
        "g65816i_84_M1X1": method_g65816i_84_M1X1,
        "g65816i_85_M1X1": method_g65816i_85_M1X1,
        "g65816i_86_M1X1": method_g65816i_86_M1X1,
        "g65816i_87_M1X1": method_g65816i_87_M1X1,
        "g65816i_88_M1X1": method_g65816i_88_M1X1,
        "g65816i_89_M1X1": method_g65816i_89_M1X1,
        "g65816i_8a_M1X1": method_g65816i_8a_M1X1,
        "g65816i_8b_M1X1": method_g65816i_8b_M1X1,
        "g65816i_8c_M1X1": method_g65816i_8c_M1X1,
        "g65816i_8d_M1X1": method_g65816i_8d_M1X1,
        "g65816i_8e_M1X1": method_g65816i_8e_M1X1,
        "g65816i_8f_M1X1": method_g65816i_8f_M1X1,
        "g65816i_90_M1X1": method_g65816i_90_M1X1,
        "g65816i_91_M1X1": method_g65816i_91_M1X1,
        "g65816i_92_M1X1": method_g65816i_92_M1X1,
        "g65816i_93_M1X1": method_g65816i_93_M1X1,
        "g65816i_94_M1X1": method_g65816i_94_M1X1,
        "g65816i_95_M1X1": method_g65816i_95_M1X1,
        "g65816i_96_M1X1": method_g65816i_96_M1X1,
        "g65816i_97_M1X1": method_g65816i_97_M1X1,
        "g65816i_98_M1X1": method_g65816i_98_M1X1,
        "g65816i_99_M1X1": method_g65816i_99_M1X1,
        "g65816i_9a_M1X1": method_g65816i_9a_M1X1,
        "g65816i_9b_M1X1": method_g65816i_9b_M1X1,
        "g65816i_9c_M1X1": method_g65816i_9c_M1X1,
        "g65816i_9d_M1X1": method_g65816i_9d_M1X1,
        "g65816i_9e_M1X1": method_g65816i_9e_M1X1,
        "g65816i_9f_M1X1": method_g65816i_9f_M1X1,
        "g65816i_a0_M1X1": method_g65816i_a0_M1X1,
        "g65816i_a1_M1X1": method_g65816i_a1_M1X1,
        "g65816i_a2_M1X1": method_g65816i_a2_M1X1,
        "g65816i_a3_M1X1": method_g65816i_a3_M1X1,
        "g65816i_a4_M1X1": method_g65816i_a4_M1X1,
        "g65816i_a5_M1X1": method_g65816i_a5_M1X1,
        "g65816i_a6_M1X1": method_g65816i_a6_M1X1,
        "g65816i_a7_M1X1": method_g65816i_a7_M1X1,
        "g65816i_a8_M1X1": method_g65816i_a8_M1X1,
        "g65816i_a9_M1X1": method_g65816i_a9_M1X1,
        "g65816i_aa_M1X1": method_g65816i_aa_M1X1,
        "g65816i_ab_M1X1": method_g65816i_ab_M1X1,
        "g65816i_ac_M1X1": method_g65816i_ac_M1X1,
        "g65816i_ad_M1X1": method_g65816i_ad_M1X1,
        "g65816i_ae_M1X1": method_g65816i_ae_M1X1,
        "g65816i_af_M1X1": method_g65816i_af_M1X1,
        "g65816i_b0_M1X1": method_g65816i_b0_M1X1,
        "g65816i_b1_M1X1": method_g65816i_b1_M1X1,
        "g65816i_b2_M1X1": method_g65816i_b2_M1X1,
        "g65816i_b3_M1X1": method_g65816i_b3_M1X1,
        "g65816i_b4_M1X1": method_g65816i_b4_M1X1,
        "g65816i_b5_M1X1": method_g65816i_b5_M1X1,
        "g65816i_b6_M1X1": method_g65816i_b6_M1X1,
        "g65816i_b7_M1X1": method_g65816i_b7_M1X1,
        "g65816i_b8_M1X1": method_g65816i_b8_M1X1,
        "g65816i_b9_M1X1": method_g65816i_b9_M1X1,
        "g65816i_ba_M1X1": method_g65816i_ba_M1X1,
        "g65816i_bb_M1X1": method_g65816i_bb_M1X1,
        "g65816i_bc_M1X1": method_g65816i_bc_M1X1,
        "g65816i_bd_M1X1": method_g65816i_bd_M1X1,
        "g65816i_be_M1X1": method_g65816i_be_M1X1,
        "g65816i_bf_M1X1": method_g65816i_bf_M1X1,
        "g65816i_c0_M1X1": method_g65816i_c0_M1X1,
        "g65816i_c1_M1X1": method_g65816i_c1_M1X1,
        "g65816i_c2_M1X1": method_g65816i_c2_M1X1,
        "g65816i_c3_M1X1": method_g65816i_c3_M1X1,
        "g65816i_c4_M1X1": method_g65816i_c4_M1X1,
        "g65816i_c5_M1X1": method_g65816i_c5_M1X1,
        "g65816i_c6_M1X1": method_g65816i_c6_M1X1,
        "g65816i_c7_M1X1": method_g65816i_c7_M1X1,
        "g65816i_c8_M1X1": method_g65816i_c8_M1X1,
        "g65816i_c9_M1X1": method_g65816i_c9_M1X1,
        "g65816i_ca_M1X1": method_g65816i_ca_M1X1,
        "g65816i_cb_M1X1": method_g65816i_cb_M1X1,
        "g65816i_cc_M1X1": method_g65816i_cc_M1X1,
        "g65816i_cd_M1X1": method_g65816i_cd_M1X1,
        "g65816i_ce_M1X1": method_g65816i_ce_M1X1,
        "g65816i_cf_M1X1": method_g65816i_cf_M1X1,
        "g65816i_d0_M1X1": method_g65816i_d0_M1X1,
        "g65816i_d1_M1X1": method_g65816i_d1_M1X1,
        "g65816i_d2_M1X1": method_g65816i_d2_M1X1,
        "g65816i_d3_M1X1": method_g65816i_d3_M1X1,
        "g65816i_d4_M1X1": method_g65816i_d4_M1X1,
        "g65816i_d5_M1X1": method_g65816i_d5_M1X1,
        "g65816i_d6_M1X1": method_g65816i_d6_M1X1,
        "g65816i_d7_M1X1": method_g65816i_d7_M1X1,
        "g65816i_d8_M1X1": method_g65816i_d8_M1X1,
        "g65816i_d9_M1X1": method_g65816i_d9_M1X1,
        "g65816i_da_M1X1": method_g65816i_da_M1X1,
        "g65816i_db_M1X1": method_g65816i_db_M1X1,
        "g65816i_dc_M1X1": method_g65816i_dc_M1X1,
        "g65816i_dd_M1X1": method_g65816i_dd_M1X1,
        "g65816i_de_M1X1": method_g65816i_de_M1X1,
        "g65816i_df_M1X1": method_g65816i_df_M1X1,
        "g65816i_e0_M1X1": method_g65816i_e0_M1X1,
        "g65816i_e1_M1X1": method_g65816i_e1_M1X1,
        "g65816i_e2_M1X1": method_g65816i_e2_M1X1,
        "g65816i_e3_M1X1": method_g65816i_e3_M1X1,
        "g65816i_e4_M1X1": method_g65816i_e4_M1X1,
        "g65816i_e5_M1X1": method_g65816i_e5_M1X1,
        "g65816i_e6_M1X1": method_g65816i_e6_M1X1,
        "g65816i_e7_M1X1": method_g65816i_e7_M1X1,
        "g65816i_e8_M1X1": method_g65816i_e8_M1X1,
        "g65816i_e9_M1X1": method_g65816i_e9_M1X1,
        "g65816i_ea_M1X1": method_g65816i_ea_M1X1,
        "g65816i_eb_M1X1": method_g65816i_eb_M1X1,
        "g65816i_ec_M1X1": method_g65816i_ec_M1X1,
        "g65816i_ed_M1X1": method_g65816i_ed_M1X1,
        "g65816i_ee_M1X1": method_g65816i_ee_M1X1,
        "g65816i_ef_M1X1": method_g65816i_ef_M1X1,
        "g65816i_f0_M1X1": method_g65816i_f0_M1X1,
        "g65816i_f1_M1X1": method_g65816i_f1_M1X1,
        "g65816i_f2_M1X1": method_g65816i_f2_M1X1,
        "g65816i_f3_M1X1": method_g65816i_f3_M1X1,
        "g65816i_f4_M1X1": method_g65816i_f4_M1X1,
        "g65816i_f5_M1X1": method_g65816i_f5_M1X1,
        "g65816i_f6_M1X1": method_g65816i_f6_M1X1,
        "g65816i_f7_M1X1": method_g65816i_f7_M1X1,
        "g65816i_f8_M1X1": method_g65816i_f8_M1X1,
        "g65816i_f9_M1X1": method_g65816i_f9_M1X1,
        "g65816i_fa_M1X1": method_g65816i_fa_M1X1,
        "g65816i_fb_M1X1": method_g65816i_fb_M1X1,
        "g65816i_fc_M1X1": method_g65816i_fc_M1X1,
        "g65816i_fd_M1X1": method_g65816i_fd_M1X1,
        "g65816i_fe_M1X1": method_g65816i_fe_M1X1,
        "g65816i_ff_M1X1": method_g65816i_ff_M1X1,
        "g65816i_set_line_M1X1": method_g65816i_set_line_M1X1,
        "g65816i_get_reg_M1X1": method_g65816i_get_reg_M1X1,
        "g65816i_set_reg_M1X1": method_g65816i_set_reg_M1X1,
        "g65816i_execute_M1X1": method_g65816i_execute_M1X1,
        "g65816i_00_E": method_g65816i_00_E,
        "g65816i_01_E": method_g65816i_01_E,
        "g65816i_02_E": method_g65816i_02_E,
        "g65816i_03_E": method_g65816i_03_E,
        "g65816i_04_E": method_g65816i_04_E,
        "g65816i_05_E": method_g65816i_05_E,
        "g65816i_06_E": method_g65816i_06_E,
        "g65816i_07_E": method_g65816i_07_E,
        "g65816i_08_E": method_g65816i_08_E,
        "g65816i_09_E": method_g65816i_09_E,
        "g65816i_0a_E": method_g65816i_0a_E,
        "g65816i_0b_E": method_g65816i_0b_E,
        "g65816i_0c_E": method_g65816i_0c_E,
        "g65816i_0d_E": method_g65816i_0d_E,
        "g65816i_0e_E": method_g65816i_0e_E,
        "g65816i_0f_E": method_g65816i_0f_E,
        "g65816i_10_E": method_g65816i_10_E,
        "g65816i_11_E": method_g65816i_11_E,
        "g65816i_12_E": method_g65816i_12_E,
        "g65816i_13_E": method_g65816i_13_E,
        "g65816i_14_E": method_g65816i_14_E,
        "g65816i_15_E": method_g65816i_15_E,
        "g65816i_16_E": method_g65816i_16_E,
        "g65816i_17_E": method_g65816i_17_E,
        "g65816i_18_E": method_g65816i_18_E,
        "g65816i_19_E": method_g65816i_19_E,
        "g65816i_1a_E": method_g65816i_1a_E,
        "g65816i_1b_E": method_g65816i_1b_E,
        "g65816i_1c_E": method_g65816i_1c_E,
        "g65816i_1d_E": method_g65816i_1d_E,
        "g65816i_1e_E": method_g65816i_1e_E,
        "g65816i_1f_E": method_g65816i_1f_E,
        "g65816i_20_E": method_g65816i_20_E,
        "g65816i_21_E": method_g65816i_21_E,
        "g65816i_22_E": method_g65816i_22_E,
        "g65816i_23_E": method_g65816i_23_E,
        "g65816i_24_E": method_g65816i_24_E,
        "g65816i_25_E": method_g65816i_25_E,
        "g65816i_26_E": method_g65816i_26_E,
        "g65816i_27_E": method_g65816i_27_E,
        "g65816i_28_E": method_g65816i_28_E,
        "g65816i_29_E": method_g65816i_29_E,
        "g65816i_2a_E": method_g65816i_2a_E,
        "g65816i_2b_E": method_g65816i_2b_E,
        "g65816i_2c_E": method_g65816i_2c_E,
        "g65816i_2d_E": method_g65816i_2d_E,
        "g65816i_2e_E": method_g65816i_2e_E,
        "g65816i_2f_E": method_g65816i_2f_E,
        "g65816i_30_E": method_g65816i_30_E,
        "g65816i_31_E": method_g65816i_31_E,
        "g65816i_32_E": method_g65816i_32_E,
        "g65816i_33_E": method_g65816i_33_E,
        "g65816i_34_E": method_g65816i_34_E,
        "g65816i_35_E": method_g65816i_35_E,
        "g65816i_36_E": method_g65816i_36_E,
        "g65816i_37_E": method_g65816i_37_E,
        "g65816i_38_E": method_g65816i_38_E,
        "g65816i_39_E": method_g65816i_39_E,
        "g65816i_3a_E": method_g65816i_3a_E,
        "g65816i_3b_E": method_g65816i_3b_E,
        "g65816i_3c_E": method_g65816i_3c_E,
        "g65816i_3d_E": method_g65816i_3d_E,
        "g65816i_3e_E": method_g65816i_3e_E,
        "g65816i_3f_E": method_g65816i_3f_E,
        "g65816i_40_E": method_g65816i_40_E,
        "g65816i_41_E": method_g65816i_41_E,
        "g65816i_42_E": method_g65816i_42_E,
        "g65816i_43_E": method_g65816i_43_E,
        "g65816i_44_E": method_g65816i_44_E,
        "g65816i_45_E": method_g65816i_45_E,
        "g65816i_46_E": method_g65816i_46_E,
        "g65816i_47_E": method_g65816i_47_E,
        "g65816i_48_E": method_g65816i_48_E,
        "g65816i_49_E": method_g65816i_49_E,
        "g65816i_4a_E": method_g65816i_4a_E,
        "g65816i_4b_E": method_g65816i_4b_E,
        "g65816i_4c_E": method_g65816i_4c_E,
        "g65816i_4d_E": method_g65816i_4d_E,
        "g65816i_4e_E": method_g65816i_4e_E,
        "g65816i_4f_E": method_g65816i_4f_E,
        "g65816i_50_E": method_g65816i_50_E,
        "g65816i_51_E": method_g65816i_51_E,
        "g65816i_52_E": method_g65816i_52_E,
        "g65816i_53_E": method_g65816i_53_E,
        "g65816i_54_E": method_g65816i_54_E,
        "g65816i_55_E": method_g65816i_55_E,
        "g65816i_56_E": method_g65816i_56_E,
        "g65816i_57_E": method_g65816i_57_E,
        "g65816i_58_E": method_g65816i_58_E,
        "g65816i_59_E": method_g65816i_59_E,
        "g65816i_5a_E": method_g65816i_5a_E,
        "g65816i_5b_E": method_g65816i_5b_E,
        "g65816i_5c_E": method_g65816i_5c_E,
        "g65816i_5d_E": method_g65816i_5d_E,
        "g65816i_5e_E": method_g65816i_5e_E,
        "g65816i_5f_E": method_g65816i_5f_E,
        "g65816i_60_E": method_g65816i_60_E,
        "g65816i_61_E": method_g65816i_61_E,
        "g65816i_62_E": method_g65816i_62_E,
        "g65816i_63_E": method_g65816i_63_E,
        "g65816i_64_E": method_g65816i_64_E,
        "g65816i_65_E": method_g65816i_65_E,
        "g65816i_66_E": method_g65816i_66_E,
        "g65816i_67_E": method_g65816i_67_E,
        "g65816i_68_E": method_g65816i_68_E,
        "g65816i_69_E": method_g65816i_69_E,
        "g65816i_6a_E": method_g65816i_6a_E,
        "g65816i_6b_E": method_g65816i_6b_E,
        "g65816i_6c_E": method_g65816i_6c_E,
        "g65816i_6d_E": method_g65816i_6d_E,
        "g65816i_6e_E": method_g65816i_6e_E,
        "g65816i_6f_E": method_g65816i_6f_E,
        "g65816i_70_E": method_g65816i_70_E,
        "g65816i_71_E": method_g65816i_71_E,
        "g65816i_72_E": method_g65816i_72_E,
        "g65816i_73_E": method_g65816i_73_E,
        "g65816i_74_E": method_g65816i_74_E,
        "g65816i_75_E": method_g65816i_75_E,
        "g65816i_76_E": method_g65816i_76_E,
        "g65816i_77_E": method_g65816i_77_E,
        "g65816i_78_E": method_g65816i_78_E,
        "g65816i_79_E": method_g65816i_79_E,
        "g65816i_7a_E": method_g65816i_7a_E,
        "g65816i_7b_E": method_g65816i_7b_E,
        "g65816i_7c_E": method_g65816i_7c_E,
        "g65816i_7d_E": method_g65816i_7d_E,
        "g65816i_7e_E": method_g65816i_7e_E,
        "g65816i_7f_E": method_g65816i_7f_E,
        "g65816i_80_E": method_g65816i_80_E,
        "g65816i_81_E": method_g65816i_81_E,
        "g65816i_82_E": method_g65816i_82_E,
        "g65816i_83_E": method_g65816i_83_E,
        "g65816i_84_E": method_g65816i_84_E,
        "g65816i_85_E": method_g65816i_85_E,
        "g65816i_86_E": method_g65816i_86_E,
        "g65816i_87_E": method_g65816i_87_E,
        "g65816i_88_E": method_g65816i_88_E,
        "g65816i_89_E": method_g65816i_89_E,
        "g65816i_8a_E": method_g65816i_8a_E,
        "g65816i_8b_E": method_g65816i_8b_E,
        "g65816i_8c_E": method_g65816i_8c_E,
        "g65816i_8d_E": method_g65816i_8d_E,
        "g65816i_8e_E": method_g65816i_8e_E,
        "g65816i_8f_E": method_g65816i_8f_E,
        "g65816i_90_E": method_g65816i_90_E,
        "g65816i_91_E": method_g65816i_91_E,
        "g65816i_92_E": method_g65816i_92_E,
        "g65816i_93_E": method_g65816i_93_E,
        "g65816i_94_E": method_g65816i_94_E,
        "g65816i_95_E": method_g65816i_95_E,
        "g65816i_96_E": method_g65816i_96_E,
        "g65816i_97_E": method_g65816i_97_E,
        "g65816i_98_E": method_g65816i_98_E,
        "g65816i_99_E": method_g65816i_99_E,
        "g65816i_9a_E": method_g65816i_9a_E,
        "g65816i_9b_E": method_g65816i_9b_E,
        "g65816i_9c_E": method_g65816i_9c_E,
        "g65816i_9d_E": method_g65816i_9d_E,
        "g65816i_9e_E": method_g65816i_9e_E,
        "g65816i_9f_E": method_g65816i_9f_E,
        "g65816i_a0_E": method_g65816i_a0_E,
        "g65816i_a1_E": method_g65816i_a1_E,
        "g65816i_a2_E": method_g65816i_a2_E,
        "g65816i_a3_E": method_g65816i_a3_E,
        "g65816i_a4_E": method_g65816i_a4_E,
        "g65816i_a5_E": method_g65816i_a5_E,
        "g65816i_a6_E": method_g65816i_a6_E,
        "g65816i_a7_E": method_g65816i_a7_E,
        "g65816i_a8_E": method_g65816i_a8_E,
        "g65816i_a9_E": method_g65816i_a9_E,
        "g65816i_aa_E": method_g65816i_aa_E,
        "g65816i_ab_E": method_g65816i_ab_E,
        "g65816i_ac_E": method_g65816i_ac_E,
        "g65816i_ad_E": method_g65816i_ad_E,
        "g65816i_ae_E": method_g65816i_ae_E,
        "g65816i_af_E": method_g65816i_af_E,
        "g65816i_b0_E": method_g65816i_b0_E,
        "g65816i_b1_E": method_g65816i_b1_E,
        "g65816i_b2_E": method_g65816i_b2_E,
        "g65816i_b3_E": method_g65816i_b3_E,
        "g65816i_b4_E": method_g65816i_b4_E,
        "g65816i_b5_E": method_g65816i_b5_E,
        "g65816i_b6_E": method_g65816i_b6_E,
        "g65816i_b7_E": method_g65816i_b7_E,
        "g65816i_b8_E": method_g65816i_b8_E,
        "g65816i_b9_E": method_g65816i_b9_E,
        "g65816i_ba_E": method_g65816i_ba_E,
        "g65816i_bb_E": method_g65816i_bb_E,
        "g65816i_bc_E": method_g65816i_bc_E,
        "g65816i_bd_E": method_g65816i_bd_E,
        "g65816i_be_E": method_g65816i_be_E,
        "g65816i_bf_E": method_g65816i_bf_E,
        "g65816i_c0_E": method_g65816i_c0_E,
        "g65816i_c1_E": method_g65816i_c1_E,
        "g65816i_c2_E": method_g65816i_c2_E,
        "g65816i_c3_E": method_g65816i_c3_E,
        "g65816i_c4_E": method_g65816i_c4_E,
        "g65816i_c5_E": method_g65816i_c5_E,
        "g65816i_c6_E": method_g65816i_c6_E,
        "g65816i_c7_E": method_g65816i_c7_E,
        "g65816i_c8_E": method_g65816i_c8_E,
        "g65816i_c9_E": method_g65816i_c9_E,
        "g65816i_ca_E": method_g65816i_ca_E,
        "g65816i_cb_E": method_g65816i_cb_E,
        "g65816i_cc_E": method_g65816i_cc_E,
        "g65816i_cd_E": method_g65816i_cd_E,
        "g65816i_ce_E": method_g65816i_ce_E,
        "g65816i_cf_E": method_g65816i_cf_E,
        "g65816i_d0_E": method_g65816i_d0_E,
        "g65816i_d1_E": method_g65816i_d1_E,
        "g65816i_d2_E": method_g65816i_d2_E,
        "g65816i_d3_E": method_g65816i_d3_E,
        "g65816i_d4_E": method_g65816i_d4_E,
        "g65816i_d5_E": method_g65816i_d5_E,
        "g65816i_d6_E": method_g65816i_d6_E,
        "g65816i_d7_E": method_g65816i_d7_E,
        "g65816i_d8_E": method_g65816i_d8_E,
        "g65816i_d9_E": method_g65816i_d9_E,
        "g65816i_da_E": method_g65816i_da_E,
        "g65816i_db_E": method_g65816i_db_E,
        "g65816i_dc_E": method_g65816i_dc_E,
        "g65816i_dd_E": method_g65816i_dd_E,
        "g65816i_de_E": method_g65816i_de_E,
        "g65816i_df_E": method_g65816i_df_E,
        "g65816i_e0_E": method_g65816i_e0_E,
        "g65816i_e1_E": method_g65816i_e1_E,
        "g65816i_e2_E": method_g65816i_e2_E,
        "g65816i_e3_E": method_g65816i_e3_E,
        "g65816i_e4_E": method_g65816i_e4_E,
        "g65816i_e5_E": method_g65816i_e5_E,
        "g65816i_e6_E": method_g65816i_e6_E,
        "g65816i_e7_E": method_g65816i_e7_E,
        "g65816i_e8_E": method_g65816i_e8_E,
        "g65816i_e9_E": method_g65816i_e9_E,
        "g65816i_ea_E": method_g65816i_ea_E,
        "g65816i_eb_E": method_g65816i_eb_E,
        "g65816i_ec_E": method_g65816i_ec_E,
        "g65816i_ed_E": method_g65816i_ed_E,
        "g65816i_ee_E": method_g65816i_ee_E,
        "g65816i_ef_E": method_g65816i_ef_E,
        "g65816i_f0_E": method_g65816i_f0_E,
        "g65816i_f1_E": method_g65816i_f1_E,
        "g65816i_f2_E": method_g65816i_f2_E,
        "g65816i_f3_E": method_g65816i_f3_E,
        "g65816i_f4_E": method_g65816i_f4_E,
        "g65816i_f5_E": method_g65816i_f5_E,
        "g65816i_f6_E": method_g65816i_f6_E,
        "g65816i_f7_E": method_g65816i_f7_E,
        "g65816i_f8_E": method_g65816i_f8_E,
        "g65816i_f9_E": method_g65816i_f9_E,
        "g65816i_fa_E": method_g65816i_fa_E,
        "g65816i_fb_E": method_g65816i_fb_E,
        "g65816i_fc_E": method_g65816i_fc_E,
        "g65816i_fd_E": method_g65816i_fd_E,
        "g65816i_fe_E": method_g65816i_fe_E,
        "g65816i_ff_E": method_g65816i_ff_E,
        "g65816i_set_line_E": method_g65816i_set_line_E,
        "g65816i_get_reg_E": method_g65816i_get_reg_E,
        "g65816i_set_reg_E": method_g65816i_set_reg_E,
        "g65816i_execute_E": method_g65816i_execute_E,
        "wrmpya_w": method_wrmpya_w,
        "wrmpyb_w": method_wrmpyb_w,
        "wrdivl_w": method_wrdivl_w,
        "wrdivh_w": method_wrdivh_w,
        "wrdvdd_w": method_wrdvdd_w,
        "memsel_w": method_memsel_w,
        "rddivl_r": method_rddivl_r,
        "rddivh_r": method_rddivh_r,
        "rdmpyl_r": method_rdmpyl_r,
        "rdmpyh_r": method_rdmpyh_r,
        "__state_read_0": method___state_read_0,
        "__state_write_0": method___state_write_0,
        "__state_read_1": method___state_read_1,
        "__state_write_1": method___state_write_1,
        "__state_read_2": method___state_read_2,
        "__state_write_2": method___state_write_2,
        "__state_read_3": method___state_read_3,
        "__state_write_3": method___state_write_3,
        "__state_read_4": method___state_read_4,
        "__state_write_4": method___state_write_4,
        "__state_read_5": method___state_read_5,
        "__state_write_5": method___state_write_5,
        "__state_read_6": method___state_read_6,
        "__state_write_6": method___state_write_6,
        "__state_read_7": method___state_read_7,
        "__state_write_7": method___state_write_7,
        "__state_read_8": method___state_read_8,
        "__state_write_8": method___state_write_8,
        "__state_read_9": method___state_read_9,
        "__state_write_9": method___state_write_9,
        "__state_read_10": method___state_read_10,
        "__state_write_10": method___state_write_10,
        "__state_read_11": method___state_read_11,
        "__state_write_11": method___state_write_11,
        "__state_read_12": method___state_read_12,
        "__state_write_12": method___state_write_12,
        "__state_read_13": method___state_read_13,
        "__state_write_13": method___state_write_13,
        "__state_read_14": method___state_read_14,
        "__state_write_14": method___state_write_14,
        "__state_read_15": method___state_read_15,
        "__state_write_15": method___state_write_15
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["CALL_METHOD", "has_space", "m_wdm_w", "space", "standard_irq_callback"];
export const device = definition;
export default device;
