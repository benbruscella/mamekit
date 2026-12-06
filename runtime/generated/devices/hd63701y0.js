import deviceData from './hd63701y0.device.ir.json' with { type: 'json' };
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
    const __mame_table_0 = [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8];
    const __mame_table_1 = [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8];
    const __mame_table_2 = [16, 128, 1024, 4096];
    function method_execute_min_cycles(runtime) {
        const members = runtime.members;
        return ((1) >>> 0);
    }
    function method_execute_max_cycles(runtime) {
        const members = runtime.members;
        return ((12) >>> 0);
    }
    function method_execute_input_edge_triggered(runtime, inputnum) {
        const members = runtime.members;
        return (((method_m6800_cpu_device__execute_input_edge_triggered(runtime, inputnum)) || (((Number(inputnum) === Number(3)) ? 1 : 0))) ? 1 : 0);
    }
    function method_m6800_cpu_device__execute_input_edge_triggered(runtime, inputnum) {
        const members = runtime.members;
        return ((Number(inputnum) === Number(-1)) ? 1 : 0);
    }
    function method_trap(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        0;
        h_m_pc.w.l = ((((h_m_pc.w.l) - (1))) & 0xffff);
        method_take_trap(runtime);
    }
    function method_take_trap(runtime) {
        const members = runtime.members;
        method_enter_interrupt(runtime, "TRAP", 65518);
    }
    function method_enter_interrupt(runtime, message, irq_vector) {
        const members = runtime.members;
        irq_vector = ((irq_vector) & 0xffff);
        const h_m_s = members.m_s ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_x = members.m_x ?? 0;
        const h_m_d = members.m_d ?? 0;
        let cycles_to_eat = ((0) | 0);
        0;
        if ((((members.m_wai_state ?? 0)) & (8))) {
            cycles_to_eat = ((4) | 0);
            members.m_wai_state = ((((members.m_wai_state) & (-9))) & 0xff);
        }
        else {
            (__deref_enter_interrupt(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.l) ?? 0);
            h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
            (__deref_enter_interrupt(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.h) ?? 0);
            h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
            (__deref_enter_interrupt(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_x.b.l) ?? 0);
            h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
            (__deref_enter_interrupt(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_x.b.h) ?? 0);
            h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
            (__deref_enter_interrupt(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_d.b.h) ?? 0);
            h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
            (__deref_enter_interrupt(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_d.b.l) ?? 0);
            h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
            (__deref_enter_interrupt(runtime, members.m_program).write_byte?.(h_m_s.d, (members.m_cc ?? 0)) ?? 0);
            h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
            cycles_to_eat = ((12) | 0);
        }
        members.m_cc = ((((members.m_cc) | (16))) & 0xff);
        h_m_pc.d = ((method_RM16(runtime, irq_vector)) >>> 0);
        method_increment_counter(runtime, cycles_to_eat);
    }
    function __deref_enter_interrupt(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_RM16(runtime, Addr) {
        const members = runtime.members;
        let result = (((((__deref_RM16(runtime, members.m_program).read_byte?.(Addr) ?? 0)) << (8))) >>> 0);
        return ((((result) | ((__deref_RM16(runtime, members.m_program).read_byte?.(((((Addr) + (1))) & (65535))) ?? 0)))) >>> 0);
    }
    function __deref_RM16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_increment_counter(runtime, amount) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        method_m6800_cpu_device__increment_counter(runtime, amount);
        if ((members.m_t2cnt_written ?? 0)) {
            members.m_t2cnt_written = ((0) ? 1 : 0);
        }
        else {
            if (((((members.m_tcsr3 ?? 0)) >>> (4)) & 1)) {
                switch ((((members.m_tcsr3 ?? 0)) & (3))) {
                    case 0:
                        {
                            method_increment_t2cnt(runtime, amount);
                            break;
                        }
                    case 1:
                        {
                            method_increment_t2cnt(runtime, runtime.shiftRight(((amount) + (((h_m_counter.d) & (7)))), 3));
                            break;
                        }
                    case 2:
                        {
                            method_increment_t2cnt(runtime, runtime.shiftRight(((amount) + (((h_m_counter.d) & (127)))), 7));
                            break;
                        }
                    case 3:
                        {
                            break;
                        }
                }
            }
        }
        h_m_counter.d = ((((h_m_counter.d) + (amount))) >>> 0);
        if (((((((h_m_counter.d) >= ((members.m_timer_next ?? 0))) ? 1 : 0)) || (((Number((((members.m_tcsr3 ?? 0)) & (192))) === Number(192)) ? 1 : 0))) ? 1 : 0)) {
            method_check_timer_event(runtime);
        }
    }
    function method_m6800_cpu_device__increment_counter(runtime, amount) {
        const members = runtime.members;
        members.m_icount = ((((members.m_icount) - (amount))) | 0);
    }
    function method_increment_t2cnt(runtime, amount) {
        const members = runtime.members;
        let __t0;
        while ((__t0 = amount, amount = ((((amount) - (1))) | 0), __t0)) {
            if (((Number((members.m_t2cnt = ((((members.m_t2cnt) + (1))) & 0xff))) === Number((((((members.m_tconr ?? 0)) + (1))) & (255)))) ? 1 : 0)) {
                members.m_t2cnt = ((0) & 0xff);
                if (((((members.m_tcsr3 ?? 0)) >>> (3)) & 1)) {
                    if (((Number((members.m_tout3 ?? 0)) !== Number(((((members.m_tcsr3 ?? 0)) >>> (2)) & 1))) ? 1 : 0)) {
                        members.m_tout3 = ((((((members.m_tcsr3 ?? 0)) >>> (2)) & 1)) ? 1 : 0);
                        members.m_port2_written = ((1) ? 1 : 0);
                        method_write_port2(runtime);
                    }
                }
                else {
                    if (((((members.m_tcsr3 ?? 0)) >>> (2)) & 1)) {
                        members.m_tout3 = (((((members.m_tout3 ?? 0)) ? 0 : 1)) ? 1 : 0);
                        members.m_port2_written = ((1) ? 1 : 0);
                        method_write_port2(runtime);
                    }
                }
                if ((((((((members.m_rmcr ?? 0)) >>> (5)) & 1)) && ((((members.m_use_ext_serclock ?? 0)) ? 0 : 1))) ? 1 : 0)) {
                    method_sci_clock_internal(runtime, 32);
                }
                members.m_tcsr3 = ((((members.m_tcsr3) | (128))) & 0xff);
                members.m_timer_next = ((0) >>> 0);
            }
        }
    }
    function method_write_port2(runtime) {
        const members = runtime.members;
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        const h_m_port_data = members.m_port_data ?? 0;
        if ((((members.m_port2_written ?? 0)) ? 0 : 1)) {
            return;
        }
        let ddr = ((h_m_port_ddr[1]) & 0xff);
        if ((((members.m_tcsr2 ?? 0)) & (1))) {
            ddr = ((((ddr) | (2))) & 0xff);
        }
        if ((((members.m_tcsr2 ?? 0)) & (2))) {
            ddr = ((((ddr) | (32))) & 0xff);
        }
        let data = ((((((h_m_port_data[1]) & (ddr))) | (((ddr) ^ (255))))) & 0xff);
        if ((((members.m_trcsr ?? 0)) & (2))) {
            data = ((((((data) & (239))) | ((((members.m_tx ?? 0)) << (4))))) & 0xff);
            ddr = ((((ddr) | (16))) & 0xff);
        }
        if (((Number((((members.m_tcsr3 ?? 0)) & (12))) !== Number(0)) ? 1 : 0)) {
            data = ((((((data) & (191))) | ((((members.m_tout3 ?? 0)) << (6))))) & 0xff);
            ddr = ((((ddr) | (64))) & 0xff);
        }
        runtime.readIndex((members.m_out_port_func ?? 0), 1)(0, data, ddr);
    }
    function method_sci_clock_internal(runtime, divider) {
        const members = runtime.members;
        divider = ((divider) & 0xff);
        members.m_sci_clocks = ((((members.m_sci_clocks) + (1))) | 0);
        if (((((members.m_sci_clocks ?? 0)) >= (divider)) ? 1 : 0)) {
            members.m_sci_clocks = ((0) | 0);
            method_sci_tick(runtime, 0);
        }
    }
    function method_sci_tick(runtime, param) {
        const members = runtime.members;
        method_serial_transmit(runtime);
        method_serial_receive(runtime);
    }
    function method_serial_transmit(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_out_sertx_func"];
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        0;
        if ((((members.m_trcsr ?? 0)) & (2))) {
            let old_m_tx = (((members.m_tx ?? 0)) | 0);
            h_m_port_ddr[1] = ((h_m_port_ddr[1]) | (16));
            switch ((members.m_txstate ?? 0)) {
                case 0:
                    {
                        members.m_tx = ((1) | 0);
                        members.m_txbits = ((((members.m_txbits) + (1))) | 0);
                        if (((((members.m_txbits ?? 0)) === (10)) ? 1 : 0)) {
                            members.m_txstate = ((1) | 0);
                            members.m_txbits = ((0) | 0);
                        }
                        break;
                    }
                case 1:
                    {
                        switch ((members.m_txbits ?? 0)) {
                            case 0:
                                {
                                    if ((((members.m_trcsr ?? 0)) & (32))) {
                                        return;
                                    }
                                    else {
                                        members.m_tshr = (((members.m_tdr ?? 0)) & 0xff);
                                        members.m_trcsr = ((((members.m_trcsr) | (32))) & 0xff);
                                        members.m_tx = ((0) | 0);
                                        members.m_txbits = ((((members.m_txbits) + (1))) | 0);
                                        0;
                                    }
                                    break;
                                }
                            case 9:
                                {
                                    members.m_tx = ((1) | 0);
                                    method_check_irq_lines(runtime);
                                    members.m_txbits = ((0) | 0);
                                    0;
                                    break;
                                }
                            default:
                                {
                                    members.m_tx = (((((members.m_tshr ?? 0)) & (1))) | 0);
                                    members.m_tshr = ((((members.m_tshr) >>> (1))) & 0xff);
                                    0;
                                    members.m_txbits = ((((members.m_txbits) + (1))) | 0);
                                    break;
                                }
                        }
                        break;
                    }
            }
            if ((((old_m_tx) !== ((members.m_tx ?? 0))) ? 1 : 0)) {
                (__L0 ? __L0(Number(((((((members.m_tx ?? 0)) === (1)) ? 1 : 0)) ? (1) : (0)))) : typeof members.m_out_sertx_func === 'function' ? members.m_out_sertx_func(((((((members.m_tx ?? 0)) === (1)) ? 1 : 0)) ? (1) : (0))) : runtime.invoke("m_out_sertx_func", ((((((members.m_tx ?? 0)) === (1)) ? 1 : 0)) ? (1) : (0))));
            }
            members.m_port2_written = ((1) ? 1 : 0);
            method_write_port2(runtime);
        }
    }
    function method_check_irq_lines(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["standard_irq_callback"];
        const h_m_pc = members.m_pc ?? 0;
        if ((members.m_nmi_pending ?? 0)) {
            members.m_wai_state = ((((members.m_wai_state) & (-17))) & 0xff);
            members.m_nmi_pending = ((0) & 0xff);
            method_enter_interrupt(runtime, "NMI", 65532);
        }
        else {
            if (method_check_irq1_enabled(runtime)) {
                members.m_wai_state = ((((members.m_wai_state) & (-17))) & 0xff);
                if ((((((members.m_cc ?? 0)) & (16))) ? 0 : 1)) {
                    (__L0 ? __L0(0, h_m_pc.w.l) : runtime.macro("standard_irq_callback", 0, h_m_pc.w.l));
                    method_enter_interrupt(runtime, "IRQ1", 65528);
                }
            }
            else {
                method_check_irq2(runtime);
            }
        }
    }
    function method_check_irq1_enabled(runtime) {
        const members = runtime.members;
        return (((method_m6800_cpu_device__check_irq1_enabled(runtime)) && ((((members.m_ram_ctrl ?? 0)) & (1)))) ? 1 : 0);
    }
    function method_m6800_cpu_device__check_irq1_enabled(runtime) {
        const members = runtime.members;
        const h_m_irq_state = members.m_irq_state ?? 0;
        return ((Number(h_m_irq_state[0]) !== Number(0)) ? 1 : 0);
    }
    function method_check_irq2(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["standard_irq_callback"];
        const h_m_pc = members.m_pc ?? 0;
        if (((Number((((members.m_p6csr ?? 0)) & (192))) === Number(192)) ? 1 : 0)) {
            if ((((((members.m_cc ?? 0)) & (16))) ? 0 : 1)) {
                (__L0 ? __L0(2, h_m_pc.w.l) : runtime.macro("standard_irq_callback", 2, h_m_pc.w.l));
            }
            method_take_irq2(runtime, "ISI", 65528);
        }
        else {
            method_hd6301x_cpu_device__check_irq2(runtime);
        }
    }
    function method_take_irq2(runtime, message, irq_vector) {
        const members = runtime.members;
        irq_vector = ((irq_vector) & 0xffff);
        members.m_wai_state = ((((members.m_wai_state) & (-17))) & 0xff);
        if ((((((members.m_cc ?? 0)) & (16))) ? 0 : 1)) {
            method_enter_interrupt(runtime, message, irq_vector);
        }
    }
    function method_hd6301x_cpu_device__check_irq2(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["standard_irq_callback"];
        const h_m_pc = members.m_pc ?? 0;
        const h_m_irq_state = members.m_irq_state ?? 0;
        if (method_check_irq2_ici(runtime)) {
            if ((((((members.m_cc ?? 0)) & (16))) ? 0 : 1)) {
                (__L0 ? __L0(1, h_m_pc.w.l) : runtime.macro("standard_irq_callback", 1, h_m_pc.w.l));
            }
            method_take_irq2(runtime, "ICI", 65526);
        }
        else {
            if ((((method_check_irq2_oci(runtime)) || (((Number((((members.m_tcsr2 ?? 0)) & (40))) === Number(40)) ? 1 : 0))) ? 1 : 0)) {
                method_take_irq2(runtime, "OCI", 65524);
            }
            else {
                if (method_check_irq2_toi(runtime)) {
                    method_take_irq2(runtime, "TOI", 65522);
                }
                else {
                    if (((Number((((members.m_tcsr3 ?? 0)) & (192))) === Number(192)) ? 1 : 0)) {
                        method_take_irq2(runtime, "CMI", 65516);
                    }
                    else {
                        if ((((((Number(h_m_irq_state[4]) !== Number(0)) ? 1 : 0)) && ((((members.m_ram_ctrl ?? 0)) & (2)))) ? 1 : 0)) {
                            if ((((((members.m_cc ?? 0)) & (16))) ? 0 : 1)) {
                                (__L0 ? __L0(4, h_m_pc.w.l) : runtime.macro("standard_irq_callback", 4, h_m_pc.w.l));
                            }
                            method_take_irq2(runtime, "IRQ2", 65514);
                        }
                        else {
                            if (method_check_irq2_sci(runtime)) {
                                method_take_irq2(runtime, "SCI", 65520);
                            }
                        }
                    }
                }
            }
        }
    }
    function method_check_irq2_ici(runtime) {
        const members = runtime.members;
        return ((Number((((members.m_tcsr ?? 0)) & (144))) === Number(144)) ? 1 : 0);
    }
    function method_check_irq2_oci(runtime) {
        const members = runtime.members;
        return ((Number((((members.m_tcsr ?? 0)) & (72))) === Number(72)) ? 1 : 0);
    }
    function method_check_irq2_toi(runtime) {
        const members = runtime.members;
        return ((Number((((members.m_tcsr ?? 0)) & (36))) === Number(36)) ? 1 : 0);
    }
    function method_check_irq2_sci(runtime) {
        const members = runtime.members;
        return ((((((((Number((((members.m_trcsr ?? 0)) & (144))) === Number(144)) ? 1 : 0)) || (((Number((((members.m_trcsr ?? 0)) & (80))) === Number(80)) ? 1 : 0))) ? 1 : 0)) || (((Number((((members.m_trcsr ?? 0)) & (36))) === Number(36)) ? 1 : 0))) ? 1 : 0);
    }
    function method_serial_receive(runtime) {
        const members = runtime.members;
        let __t0;
        0;
        if ((((members.m_trcsr ?? 0)) & (8))) {
            if ((((members.m_trcsr ?? 0)) & (1))) {
                if (((Number(method_m6801_rx(runtime)) === Number(1)) ? 1 : 0)) {
                    members.m_rxbits = ((((members.m_rxbits) + (1))) | 0);
                    0;
                    if (((((members.m_rxbits ?? 0)) === (10)) ? 1 : 0)) {
                        0;
                        members.m_trcsr = ((((members.m_trcsr) & (-2))) & 0xff);
                        members.m_rxbits = ((0) | 0);
                    }
                }
                else {
                    0;
                    members.m_rxbits = ((0) | 0);
                }
            }
            else {
                switch ((members.m_rxbits ?? 0)) {
                    case 0:
                        {
                            if (((((__t0 = method_m6801_rx(runtime)) == null ? 0 : Number(__t0)) === 0) ? 1 : 0)) {
                                members.m_rxbits = ((((members.m_rxbits) + (1))) | 0);
                                0;
                            }
                            break;
                        }
                    case 9:
                        {
                            if (((Number(method_m6801_rx(runtime)) === Number(1)) ? 1 : 0)) {
                                0;
                                if ((((members.m_trcsr ?? 0)) & (128))) {
                                    members.m_trcsr = ((((members.m_trcsr) | (64))) & 0xff);
                                    0;
                                    method_check_irq_lines(runtime);
                                }
                                else {
                                    if ((((((members.m_trcsr ?? 0)) & (64))) ? 0 : 1)) {
                                        members.m_rdr = (((members.m_rsr ?? 0)) & 0xff);
                                        0;
                                        members.m_trcsr = ((((members.m_trcsr) | (128))) & 0xff);
                                        method_check_irq_lines(runtime);
                                    }
                                }
                            }
                            else {
                                if ((((((members.m_trcsr ?? 0)) & (64))) ? 0 : 1)) {
                                    members.m_rdr = (((members.m_rsr ?? 0)) & 0xff);
                                }
                                members.m_trcsr = ((((members.m_trcsr) | (64))) & 0xff);
                                members.m_trcsr = ((((members.m_trcsr) & (-129))) & 0xff);
                                0;
                                method_check_irq_lines(runtime);
                            }
                            members.m_rxbits = ((0) | 0);
                            break;
                        }
                    default:
                        {
                            members.m_rsr = ((((members.m_rsr) >>> (1))) & 0xff);
                            members.m_rsr = ((((members.m_rsr) | (((method_m6801_rx(runtime)) << (7))))) & 0xff);
                            0;
                            members.m_rxbits = ((((members.m_rxbits) + (1))) | 0);
                            break;
                        }
                }
            }
        }
    }
    function method_m6801_rx(runtime) {
        const members = runtime.members;
        return ((runtime.shiftRight(((runtime.readIndex((members.m_in_port_func ?? 0), 1)()) & (8)), 3)) | 0);
    }
    function method_check_timer_event(runtime) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        const h_m_output_compare = members.m_output_compare ?? 0;
        const h_m_port_data = members.m_port_data ?? 0;
        const h_m_timer_over = members.m_timer_over ?? 0;
        if ((((h_m_counter.d) >= (h_m_output_compare[0].d)) ? 1 : 0)) {
            h_m_output_compare[0].w.h = ((((h_m_output_compare[0].w.h) + (1))) & 0xffff);
            members.m_tcsr = ((((members.m_tcsr) | (64))) & 0xff);
            members.m_pending_tcsr = ((((members.m_pending_tcsr) | (64))) & 0xff);
            if ((((members.m_tcsr2 ?? 0)) & (1))) {
                h_m_port_data[1] = ((h_m_port_data[1]) & (-3));
                h_m_port_data[1] = ((h_m_port_data[1]) | ((((((members.m_tcsr ?? 0)) & (1))) << (1))));
                members.m_port2_written = ((1) ? 1 : 0);
                method_write_port2(runtime);
            }
        }
        if ((((h_m_counter.d) >= (h_m_output_compare[1].d)) ? 1 : 0)) {
            h_m_output_compare[1].w.h = ((((h_m_output_compare[1].w.h) + (1))) & 0xffff);
            members.m_tcsr2 = ((((members.m_tcsr2) | (32))) & 0xff);
            members.m_pending_tcsr2 = ((((members.m_pending_tcsr2) | (32))) & 0xff);
            if ((((members.m_tcsr2 ?? 0)) & (2))) {
                if ((((members.m_tcsr2 ?? 0)) & (4))) {
                    h_m_port_data[1] = ((h_m_port_data[1]) | (32));
                }
                else {
                    h_m_port_data[1] = ((h_m_port_data[1]) & (-33));
                }
                members.m_port2_written = ((1) ? 1 : 0);
                method_write_port2(runtime);
            }
        }
        if ((((h_m_counter.d) >= (h_m_timer_over.d)) ? 1 : 0)) {
            h_m_timer_over.w.h = ((((h_m_timer_over.w.h) + (1))) & 0xffff);
            members.m_tcsr = ((((members.m_tcsr) | (32))) & 0xff);
            members.m_pending_tcsr = ((((members.m_pending_tcsr) | (32))) & 0xff);
        }
        method_check_irq2(runtime);
        method_set_timer_event(runtime);
    }
    function method_set_timer_event(runtime) {
        const members = runtime.members;
        const h_m_output_compare = members.m_output_compare ?? 0;
        method_m6801_cpu_device__set_timer_event(runtime);
        if ((((h_m_output_compare[1].d) < ((members.m_timer_next ?? 0))) ? 1 : 0)) {
            members.m_timer_next = ((h_m_output_compare[1].d) >>> 0);
        }
    }
    function method_m6801_cpu_device__set_timer_event(runtime) {
        const members = runtime.members;
        const h_m_output_compare = members.m_output_compare ?? 0;
        const h_m_timer_over = members.m_timer_over ?? 0;
        members.m_timer_next = (((((((h_m_output_compare[0].d) < (h_m_timer_over.d)) ? 1 : 0)) ? (h_m_output_compare[0].d) : (h_m_timer_over.d))) >>> 0);
    }
    function method_nop(runtime) {
        const members = runtime.members;
    }
    function method_lsrd(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        t = ((h_m_d.w.l) & 0xffff);
        members.m_cc = ((((members.m_cc) | (((t) & (1))))) & 0xff);
        t = ((((t) >>> (1))) & 0xffff);
        if (((((t) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
        h_m_d.w.l = ((t) & 0xffff);
    }
    function method_asld(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) | 0);
        let t = ((0) & 0xffff);
        t = ((h_m_d.w.l) & 0xffff);
        r = ((((t) << (1))) | 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((t) ^ (t))) ^ (r))) ^ (((r) >> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
        h_m_d.w.l = ((r) & 0xffff);
    }
    function method_tap(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        members.m_cc = ((h_m_d.b.h) & 0xff);
        method_execute_one(runtime);
        method_check_irq_lines(runtime);
    }
    function method_execute_one(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["CALL_METHOD"];
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ppc = members.m_ppc ?? 0;
        const h_m_insn = members.m_insn ?? 0;
        const h_m_cycles = members.m_cycles ?? 0;
        (h_m_ppc.d = (h_m_pc).d);
        /* debugger_instruction_hook: no effect */
        let ireg = (((__deref_execute_one(runtime, members.m_copcodes).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        ((__method) => __method ? __method(runtime) : (__L0 ? __L0(runtime.readIndex(h_m_insn, ireg)) : runtime.macro("CALL_METHOD", runtime.readIndex(h_m_insn, ireg))))((cppMethodAt(h_m_insn, ireg) ?? __methodTable[runtime.readIndex(h_m_insn, ireg)]));
        method_increment_counter(runtime, runtime.readIndex(h_m_cycles, ireg));
    }
    function __deref_execute_one(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_tpa(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.h = (((members.m_cc ?? 0)) & 0xff);
    }
    function method_inx(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        h_m_x.w.l = ((((h_m_x.w.l) + (1))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (251))) & 0xff);
        if (((((h_m_x.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function method_dex(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        h_m_x.w.l = ((((h_m_x.w.l) - (1))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (251))) & 0xff);
        if (((((h_m_x.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function method_clv(runtime) {
        const members = runtime.members;
        members.m_cc = ((((members.m_cc) & (253))) & 0xff);
    }
    function method_sev(runtime) {
        const members = runtime.members;
        members.m_cc = ((((members.m_cc) | (2))) & 0xff);
    }
    function method_clc(runtime) {
        const members = runtime.members;
        members.m_cc = ((((members.m_cc) & (254))) & 0xff);
    }
    function method_sec(runtime) {
        const members = runtime.members;
        members.m_cc = ((((members.m_cc) | (1))) & 0xff);
    }
    function method_cli(runtime) {
        const members = runtime.members;
        let i = (((((members.m_cc ?? 0)) & (16))) & 0xff);
        members.m_cc = ((((members.m_cc) & (-17))) & 0xff);
        if (i) {
            method_execute_one(runtime);
        }
        method_check_irq_lines(runtime);
    }
    function method_sei(runtime) {
        const members = runtime.members;
        members.m_cc = ((((members.m_cc) | (16))) & 0xff);
    }
    function method_sba(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        t = ((((h_m_d.b.h) - (h_m_d.b.l))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (128)), 4)))) & 0xff);
        if (((((t) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (h_m_d.b.l))) ^ (t))) ^ (((t) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((t) & 0xff);
    }
    function method_cba(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        t = ((((h_m_d.b.h) - (h_m_d.b.l))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (128)), 4)))) & 0xff);
        if (((((t) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (h_m_d.b.l))) ^ (t))) ^ (((t) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (256)), 8)))) & 0xff);
    }
    function method_undoc1(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_x = members.m_x ?? 0;
        h_m_x.w.l = ((((h_m_x.w.l) + ((__deref_undoc1(runtime, members.m_program).read_byte?.(((h_m_s.w.l) + (1))) ?? 0)))) & 0xffff);
    }
    function __deref_undoc1(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_undoc2(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_x = members.m_x ?? 0;
        h_m_x.w.l = ((((h_m_x.w.l) + ((__deref_undoc2(runtime, members.m_program).read_byte?.(((h_m_s.w.l) + (1))) ?? 0)))) & 0xffff);
    }
    function __deref_undoc2(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_tab(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.l = ((h_m_d.b.h) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function method_tba(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.h = ((h_m_d.b.l) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function method_xgdx(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((h_m_x.w.l) & 0xffff);
        h_m_x.w.l = ((h_m_d.w.l) & 0xffff);
        h_m_d.w.l = ((t) & 0xffff);
    }
    function method_daa(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let msn = ((0) & 0xff);
        let lsn = ((0) & 0xff);
        let t = ((0) & 0xffff);
        let cf = ((0) & 0xffff);
        msn = ((((h_m_d.b.h) & (240))) & 0xff);
        lsn = ((((h_m_d.b.h) & (15))) & 0xff);
        if (((((((lsn) > (9)) ? 1 : 0)) || ((((members.m_cc ?? 0)) & (32)))) ? 1 : 0)) {
            cf = ((((cf) | (6))) & 0xffff);
        }
        if (((((((msn) > (128)) ? 1 : 0)) && ((((lsn) > (9)) ? 1 : 0))) ? 1 : 0)) {
            cf = ((((cf) | (96))) & 0xffff);
        }
        if (((((((msn) > (144)) ? 1 : 0)) || ((((members.m_cc ?? 0)) & (1)))) ? 1 : 0)) {
            cf = ((((cf) | (96))) & 0xffff);
        }
        t = ((((cf) + (h_m_d.b.h))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((t) & 0xff)) & (128)), 4)))) & 0xff);
        if (((((((t) & 0xff)) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((t) & 0xff);
    }
    function method_slp(runtime) {
        const members = runtime.members;
        members.m_wai_state = ((((members.m_wai_state) | (16))) & 0xff);
        method_check_irq_lines(runtime);
        if ((((members.m_wai_state ?? 0)) & (16))) {
            method_eat_cycles(runtime);
        }
    }
    function method_eat_cycles(runtime) {
        const members = runtime.members;
        if (((((members.m_tcsr3 ?? 0)) >>> (4)) & 1)) {
            while ((((((((members.m_icount ?? 0)) > (0)) ? 1 : 0)) && ((((members.m_wai_state ?? 0)) & (24)))) ? 1 : 0)) {
                method_increment_counter(runtime, 1);
            }
        }
        else {
            method_m6801_cpu_device__eat_cycles(runtime);
        }
    }
    function method_m6801_cpu_device__eat_cycles(runtime) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        let cycles_to_eat = ((cppMin(+((((((members.m_timer_next ?? 0)) - (h_m_counter.d))) | 0)), +((members.m_icount ?? 0)))) | 0);
        if ((((cycles_to_eat) > (0)) ? 1 : 0)) {
            method_increment_counter(runtime, cycles_to_eat);
        }
    }
    function method_aba(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        t = ((((h_m_d.b.h) + (h_m_d.b.l))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (128)), 4)))) & 0xff);
        if (((((t) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (h_m_d.b.l))) ^ (t))) ^ (((t) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.h) ^ (h_m_d.b.l))) ^ (t))) & (16))) << (1))))) & 0xff);
        h_m_d.b.h = ((t) & 0xff);
    }
    function method_bra(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bra(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if (1) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_bra(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_brn(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_brn(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
    }
    function __deref_brn(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bhi(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bhi(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if ((((((members.m_cc ?? 0)) & (5))) ? 0 : 1)) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_bhi(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bls(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bls(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if ((((members.m_cc ?? 0)) & (5))) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_bls(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bcc(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bcc(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if ((((((members.m_cc ?? 0)) & (1))) ? 0 : 1)) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_bcc(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bcs(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bcs(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if ((((members.m_cc ?? 0)) & (1))) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_bcs(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bne(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bne(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if ((((((members.m_cc ?? 0)) & (4))) ? 0 : 1)) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_bne(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_beq(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_beq(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if ((((members.m_cc ?? 0)) & (4))) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_beq(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bvc(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bvc(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if ((((((members.m_cc ?? 0)) & (2))) ? 0 : 1)) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_bvc(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bvs(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bvs(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if ((((members.m_cc ?? 0)) & (2))) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_bvs(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bpl(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bpl(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if ((((((members.m_cc ?? 0)) & (8))) ? 0 : 1)) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_bpl(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bmi(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bmi(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if ((((members.m_cc ?? 0)) & (8))) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_bmi(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bge(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bge(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if ((((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (2))) << (2))))) ? 0 : 1)) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_bge(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_blt(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_blt(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (2))) << (2))))) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_blt(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bgt(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bgt(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if (((((((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (2))) << (2))))) || ((((members.m_cc ?? 0)) & (4)))) ? 1 : 0)) ? 0 : 1)) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_bgt(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ble(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_ble(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        if (((((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (2))) << (2))))) || ((((members.m_cc ?? 0)) & (4)))) ? 1 : 0)) {
            h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
        }
    }
    function __deref_ble(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_tsx(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_x = members.m_x ?? 0;
        h_m_x.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
    }
    function method_ins(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
    }
    function method_pula(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        h_m_d.b.h = (((__deref_pula(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)) & 0xff);
    }
    function __deref_pula(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_pulb(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        h_m_d.b.l = (((__deref_pulb(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)) & 0xff);
    }
    function __deref_pulb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_des(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
    }
    function method_txs(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_s = members.m_s ?? 0;
        h_m_s.w.l = ((((h_m_x.w.l) - (1))) & 0xffff);
    }
    function method_psha(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_d = members.m_d ?? 0;
        (__deref_psha(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_d.b.h) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
    }
    function __deref_psha(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_pshb(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_d = members.m_d ?? 0;
        (__deref_pshb(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_d.b.l) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
    }
    function __deref_pshb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_pulx(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_x = members.m_x ?? 0;
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        h_m_x.d = (((((__deref_pulx(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)) << (8))) >>> 0);
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        h_m_x.d = ((((h_m_x.d) | ((__deref_pulx(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)))) >>> 0);
    }
    function __deref_pulx(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_rts(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        h_m_pc.d = (((((__deref_rts(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)) << (8))) >>> 0);
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        h_m_pc.d = ((((h_m_pc.d) | ((__deref_rts(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)))) >>> 0);
    }
    function __deref_rts(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_abx(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        const h_m_x = members.m_x ?? 0;
        h_m_x.w.l = ((((h_m_x.w.l) + (h_m_d.b.l))) & 0xffff);
    }
    function method_rti(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_d = members.m_d ?? 0;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        members.m_cc = (((__deref_rti(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)) & 0xff);
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        h_m_d.b.l = (((__deref_rti(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)) & 0xff);
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        h_m_d.b.h = (((__deref_rti(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)) & 0xff);
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        h_m_x.d = (((((__deref_rti(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)) << (8))) >>> 0);
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        h_m_x.d = ((((h_m_x.d) | ((__deref_rti(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)))) >>> 0);
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        h_m_pc.d = (((((__deref_rti(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)) << (8))) >>> 0);
        h_m_s.w.l = ((((h_m_s.w.l) + (1))) & 0xffff);
        h_m_pc.d = ((((h_m_pc.d) | ((__deref_rti(runtime, members.m_program).read_byte?.(h_m_s.d) ?? 0)))) >>> 0);
        method_check_irq_lines(runtime);
    }
    function __deref_rti(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_pshx(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_x = members.m_x ?? 0;
        (__deref_pshx(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_x.b.l) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_pshx(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_x.b.h) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
    }
    function __deref_pshx(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_mul(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        t = ((((h_m_d.b.h) * (h_m_d.b.l))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (254))) & 0xff);
        if (((t) & (128))) {
            members.m_cc = ((((members.m_cc) | (1))) & 0xff);
        }
        h_m_d.w.l = ((t) & 0xffff);
    }
    function method_wai(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_x = members.m_x ?? 0;
        const h_m_d = members.m_d ?? 0;
        members.m_wai_state = ((((members.m_wai_state) | (8))) & 0xff);
        (__deref_wai(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.l) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_wai(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.h) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_wai(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_x.b.l) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_wai(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_x.b.h) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_wai(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_d.b.h) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_wai(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_d.b.l) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_wai(runtime, members.m_program).write_byte?.(h_m_s.d, (members.m_cc ?? 0)) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        method_check_irq_lines(runtime);
        if ((((members.m_wai_state ?? 0)) & (8))) {
            method_eat_cycles(runtime);
        }
    }
    function __deref_wai(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_swi(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_x = members.m_x ?? 0;
        const h_m_d = members.m_d ?? 0;
        (__deref_swi(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.l) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_swi(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.h) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_swi(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_x.b.l) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_swi(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_x.b.h) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_swi(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_d.b.h) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_swi(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_d.b.l) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_swi(runtime, members.m_program).write_byte?.(h_m_s.d, (members.m_cc ?? 0)) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        members.m_cc = ((((members.m_cc) | (16))) & 0xff);
        h_m_pc.d = ((method_RM16(runtime, 65530)) >>> 0);
    }
    function __deref_swi(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_nega(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) & 0xffff);
        r = (((-h_m_d.b.h)) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((0) ^ (h_m_d.b.h))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function method_coma(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.h = (((~h_m_d.b.h)) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (1))) & 0xff);
    }
    function method_lsra(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((h_m_d.b.h) & (1))))) & 0xff);
        h_m_d.b.h = ((((h_m_d.b.h) >>> (1))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
    }
    function method_rora(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) & 0xff);
        r = (((((((members.m_cc ?? 0)) & (1))) << (7))) & 0xff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((h_m_d.b.h) & (1))))) & 0xff);
        r = ((((r) | (((h_m_d.b.h) >>> (1))))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
        h_m_d.b.h = ((r) & 0xff);
    }
    function method_asra(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((h_m_d.b.h) & (1))))) & 0xff);
        h_m_d.b.h = ((((h_m_d.b.h) >>> (1))) & 0xff);
        h_m_d.b.h = ((((h_m_d.b.h) | (((((h_m_d.b.h) & (64))) << (1))))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
    }
    function method_asla(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) & 0xffff);
        r = ((((h_m_d.b.h) << (1))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (h_m_d.b.h))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function method_rola(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        t = ((h_m_d.b.h) & 0xffff);
        r = (((((members.m_cc ?? 0)) & (1))) & 0xffff);
        r = ((((r) | (((t) << (1))))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((t) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function method_deca(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.h = ((((h_m_d.b.h) - (1))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | ((__mame_table_0[(((((h_m_d.b.h) & (255))) % 256) + 256) % 256] ?? 0)))) & 0xff);
    }
    function method_inca(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.h = ((((h_m_d.b.h) + (1))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | ((__mame_table_1[(((((h_m_d.b.h) & (255))) % 256) + 256) % 256] ?? 0)))) & 0xff);
    }
    function method_tsta(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function method_clra(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.h = ((0) & 0xff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (4))) & 0xff);
    }
    function method_negb(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) & 0xffff);
        r = (((-h_m_d.b.l)) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((0) ^ (h_m_d.b.l))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function method_comb(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.l = (((~h_m_d.b.l)) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (1))) & 0xff);
    }
    function method_lsrb(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((h_m_d.b.l) & (1))))) & 0xff);
        h_m_d.b.l = ((((h_m_d.b.l) >>> (1))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
    }
    function method_rorb(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) & 0xff);
        r = (((((((members.m_cc ?? 0)) & (1))) << (7))) & 0xff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((h_m_d.b.l) & (1))))) & 0xff);
        r = ((((r) | (((h_m_d.b.l) >>> (1))))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
        h_m_d.b.l = ((r) & 0xff);
    }
    function method_asrb(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((h_m_d.b.l) & (1))))) & 0xff);
        h_m_d.b.l = ((((h_m_d.b.l) >>> (1))) & 0xff);
        h_m_d.b.l = ((((h_m_d.b.l) | (((((h_m_d.b.l) & (64))) << (1))))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
    }
    function method_aslb(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) & 0xffff);
        r = ((((h_m_d.b.l) << (1))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (h_m_d.b.l))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function method_rolb(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        t = ((h_m_d.b.l) & 0xffff);
        r = (((((members.m_cc ?? 0)) & (1))) & 0xffff);
        r = ((((r) | (((t) << (1))))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((t) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function method_decb(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.l = ((((h_m_d.b.l) - (1))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | ((__mame_table_0[(((((h_m_d.b.l) & (255))) % 256) + 256) % 256] ?? 0)))) & 0xff);
    }
    function method_incb(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.l = ((((h_m_d.b.l) + (1))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | ((__mame_table_1[(((((h_m_d.b.l) & (255))) % 256) + 256) % 256] ?? 0)))) & 0xff);
    }
    function method_tstb(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function method_clrb(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.l = ((0) & 0xff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (4))) & 0xff);
    }
    function method_neg_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let r = ((0) & 0xffff);
        let t = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_neg_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_neg_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = (((-t)) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((0) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        (__deref_neg_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_neg_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_aim_ix(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_x = members.m_x ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        t = (((__deref_aim_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_aim_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = (((__deref_aim_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((r) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        (__deref_aim_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_aim_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_oim_ix(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_x = members.m_x ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        t = (((__deref_oim_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_oim_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = (((__deref_oim_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((r) | (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        (__deref_oim_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_oim_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_com_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_com_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_com_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        t = (((~t)) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (128)), 4)))) & 0xff);
        if (((((t) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (1))) & 0xff);
        (__deref_com_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, t) ?? 0);
    }
    function __deref_com_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_lsr_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_lsr_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_lsr_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((t) & (1))))) & 0xff);
        t = ((((t) >>> (1))) & 0xff);
        if (((((t) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
        (__deref_lsr_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, t) ?? 0);
    }
    function __deref_lsr_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_eim_ix(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_x = members.m_x ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        t = (((__deref_eim_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_eim_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = (((__deref_eim_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((r) ^ (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        (__deref_eim_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_eim_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ror_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_ror_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_ror_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = (((((((members.m_cc ?? 0)) & (1))) << (7))) & 0xff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((t) & (1))))) & 0xff);
        r = ((((r) | (((t) >>> (1))))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
        (__deref_ror_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_ror_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_asr_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_asr_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_asr_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((t) & (1))))) & 0xff);
        t = ((((t) >>> (1))) & 0xff);
        t = ((((t) | (((((t) & (64))) << (1))))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (128)), 4)))) & 0xff);
        if (((((t) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
        (__deref_asr_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, t) ?? 0);
    }
    function __deref_asr_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_asl_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_asl_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_asl_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((t) << (1))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((t) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        (__deref_asl_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_asl_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_rol_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_rol_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_rol_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = (((((members.m_cc ?? 0)) & (1))) & 0xffff);
        r = ((((r) | (((t) << (1))))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((t) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        (__deref_rol_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_rol_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_dec_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_dec_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_dec_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        t = ((((t) - (1))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | ((__mame_table_0[(((((t) & (255))) % 256) + 256) % 256] ?? 0)))) & 0xff);
        (__deref_dec_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, t) ?? 0);
    }
    function __deref_dec_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_tim_ix(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_x = members.m_x ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        t = (((__deref_tim_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_tim_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = (((__deref_tim_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((r) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_tim_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_inc_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_inc_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_inc_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        t = ((((t) + (1))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | ((__mame_table_1[(((((t) & (255))) % 256) + 256) % 256] ?? 0)))) & 0xff);
        (__deref_inc_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, t) ?? 0);
    }
    function __deref_inc_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_tst_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_tst_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_tst_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (128)), 4)))) & 0xff);
        if (((((t) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_tst_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_jmp_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_jmp_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_pc.w.l = ((h_m_ea.w.l) & 0xffff);
    }
    function __deref_jmp_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_clr_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_clr_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        (__deref_clr_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0);
        (__deref_clr_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, 0) ?? 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (4))) & 0xff);
    }
    function __deref_clr_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_neg_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let r = ((0) & 0xffff);
        let t = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_neg_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_neg_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_neg_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = (((-t)) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((0) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        (__deref_neg_ex(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_neg_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_aim_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        t = (((__deref_aim_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_ea.d = (((__deref_aim_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = (((__deref_aim_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((r) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        (__deref_aim_di(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_aim_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_oim_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        t = (((__deref_oim_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_ea.d = (((__deref_oim_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = (((__deref_oim_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((r) | (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        (__deref_oim_di(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_oim_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_com_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_com_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_com_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_com_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        t = (((~t)) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (128)), 4)))) & 0xff);
        if (((((t) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (1))) & 0xff);
        (__deref_com_ex(runtime, members.m_program).write_byte?.(h_m_ea.d, t) ?? 0);
    }
    function __deref_com_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_lsr_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_lsr_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_lsr_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_lsr_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((t) & (1))))) & 0xff);
        t = ((((t) >>> (1))) & 0xff);
        if (((((t) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
        (__deref_lsr_ex(runtime, members.m_program).write_byte?.(h_m_ea.d, t) ?? 0);
    }
    function __deref_lsr_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_eim_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        t = (((__deref_eim_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_ea.d = (((__deref_eim_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = (((__deref_eim_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((r) ^ (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        (__deref_eim_di(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_eim_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ror_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_ror_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_ror_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_ror_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = (((((((members.m_cc ?? 0)) & (1))) << (7))) & 0xff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((t) & (1))))) & 0xff);
        r = ((((r) | (((t) >>> (1))))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
        (__deref_ror_ex(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_ror_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_asr_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_asr_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_asr_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_asr_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((t) & (1))))) & 0xff);
        t = ((((t) >>> (1))) & 0xff);
        t = ((((t) | (((((t) & (64))) << (1))))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (128)), 4)))) & 0xff);
        if (((((t) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        if ((((((members.m_cc ?? 0)) & (8))) ^ ((((((members.m_cc ?? 0)) & (1))) << (3))))) {
            members.m_cc = ((((members.m_cc) | (2))) & 0xff);
        }
        (__deref_asr_ex(runtime, members.m_program).write_byte?.(h_m_ea.d, t) ?? 0);
    }
    function __deref_asr_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_asl_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_asl_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_asl_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_asl_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((t) << (1))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((t) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        (__deref_asl_ex(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_asl_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_rol_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_rol_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_rol_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_rol_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = (((((members.m_cc ?? 0)) & (1))) & 0xffff);
        r = ((((r) | (((t) << (1))))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((t) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        (__deref_rol_ex(runtime, members.m_program).write_byte?.(h_m_ea.d, r) ?? 0);
    }
    function __deref_rol_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_dec_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_dec_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_dec_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_dec_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        t = ((((t) - (1))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | ((__mame_table_0[(((((t) & (255))) % 256) + 256) % 256] ?? 0)))) & 0xff);
        (__deref_dec_ex(runtime, members.m_program).write_byte?.(h_m_ea.d, t) ?? 0);
    }
    function __deref_dec_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_tim_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        t = (((__deref_tim_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_ea.d = (((__deref_tim_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = (((__deref_tim_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((r) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_tim_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_inc_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_inc_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_inc_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_inc_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        t = ((((t) + (1))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | ((__mame_table_1[(((((t) & (255))) % 256) + 256) % 256] ?? 0)))) & 0xff);
        (__deref_inc_ex(runtime, members.m_program).write_byte?.(h_m_ea.d, t) ?? 0);
    }
    function __deref_inc_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_tst_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_tst_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_tst_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_tst_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((t) & (128)), 4)))) & 0xff);
        if (((((t) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_tst_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_jmp_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        h_m_ea.d = (((((((__deref_jmp_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_jmp_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        h_m_pc.w.l = ((h_m_ea.w.l) & 0xffff);
    }
    function __deref_jmp_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_clr_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        h_m_ea.d = (((((((__deref_clr_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_clr_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        (__deref_clr_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0);
        (__deref_clr_ex(runtime, members.m_program).write_byte?.(h_m_ea.d, 0) ?? 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (4))) & 0xff);
    }
    function __deref_clr_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_suba_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        t = (((__deref_suba_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = ((((h_m_d.b.h) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __deref_suba_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_cmpa_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        t = (((__deref_cmpa_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = ((((h_m_d.b.h) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
    }
    function __deref_cmpa_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sbca_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        t = (((__deref_sbca_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = ((((((h_m_d.b.h) - (t))) - ((((members.m_cc ?? 0)) & (1))))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __deref_sbca_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_subd_im(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["PAIR_VALUE"];
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) >>> 0);
        let d = ((0) >>> 0);
        let b = (__L0 ? __L0() : runtime.macro("PAIR_VALUE"));
        b.d = (((((((__deref_subd_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_subd_im(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        d = ((h_m_d.w.l) >>> 0);
        r = ((((d) - (b.d))) >>> 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((d) ^ (b.d))) ^ (r))) ^ (((r) >>> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
        h_m_d.w.l = ((r) & 0xffff);
    }
    function __deref_subd_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_anda_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_anda_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_d.b.h = ((((h_m_d.b.h) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_anda_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bita_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        t = (((__deref_bita_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = ((((h_m_d.b.h) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_bita_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_lda_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.h = (((__deref_lda_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_lda_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_eora_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_eora_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_d.b.h = ((((h_m_d.b.h) ^ (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_eora_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_adca_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        t = (((__deref_adca_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = ((__add_adca_im(runtime, ((h_m_d.b.h) + (t)), (((members.m_cc ?? 0)) & (1)))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.h) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __add_adca_im(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_adca_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ora_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_ora_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_d.b.h = ((((h_m_d.b.h) | (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ora_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_adda_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        t = (((__deref_adda_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = ((((h_m_d.b.h) + (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.h) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __deref_adda_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_cpx_im(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["PAIR_VALUE"];
        const h_m_pc = members.m_pc ?? 0;
        const h_m_x = members.m_x ?? 0;
        let r = ((0) >>> 0);
        let d = ((0) >>> 0);
        let b = (__L0 ? __L0() : runtime.macro("PAIR_VALUE"));
        b.d = (((((((__deref_cpx_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_cpx_im(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        d = ((h_m_x.w.l) >>> 0);
        r = ((((d) - (b.d))) >>> 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((d) ^ (b.d))) ^ (r))) ^ (((r) >>> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
    }
    function __deref_cpx_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bsr(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_s = members.m_s ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_bsr(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        (__deref_bsr(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.l) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_bsr(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.h) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (((((((t) & (128))) ? (((t) | (65280))) : (t))) << 16 >> 16)))) & 0xffff);
    }
    function __deref_bsr(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_lds_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_s = members.m_s ?? 0;
        h_m_s.d = (((((((__deref_lds_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_lds_im(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_s.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_s.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_lds_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_suba_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((__deref_suba_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_suba_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.h) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __deref_suba_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_cmpa_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((__deref_cmpa_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_cmpa_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.h) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
    }
    function __deref_cmpa_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sbca_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((__deref_sbca_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_sbca_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((((h_m_d.b.h) - (t))) - ((((members.m_cc ?? 0)) & (1))))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __deref_sbca_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_subd_di(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["PAIR_VALUE"];
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) >>> 0);
        let d = ((0) >>> 0);
        let b = (__L0 ? __L0() : runtime.macro("PAIR_VALUE"));
        h_m_ea.d = (((__deref_subd_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        b.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        d = ((h_m_d.w.l) >>> 0);
        r = ((((d) - (b.d))) >>> 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((d) ^ (b.d))) ^ (r))) ^ (((r) >>> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
        h_m_d.w.l = ((r) & 0xffff);
    }
    function __deref_subd_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_anda_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((__deref_anda_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_anda_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.h = ((((h_m_d.b.h) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_anda_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bita_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        h_m_ea.d = (((__deref_bita_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_bita_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((h_m_d.b.h) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_bita_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_lda_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_ea.d = (((__deref_lda_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_d.b.h = (((__deref_lda_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_lda_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sta_di(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        h_m_ea.d = (((__deref_sta_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        (__deref_sta_di(runtime, members.m_program).write_byte?.(h_m_ea.d, h_m_d.b.h) ?? 0);
    }
    function __deref_sta_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_eora_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((__deref_eora_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_eora_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.h = ((((h_m_d.b.h) ^ (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_eora_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_adca_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((__deref_adca_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_adca_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((__add_adca_di(runtime, ((h_m_d.b.h) + (t)), (((members.m_cc ?? 0)) & (1)))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.h) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __add_adca_di(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_adca_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ora_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((__deref_ora_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_ora_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.h = ((((h_m_d.b.h) | (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ora_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_adda_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((__deref_adda_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_adda_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.h) + (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.h) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __deref_adda_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_cpx_di(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["PAIR_VALUE"];
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_x = members.m_x ?? 0;
        let r = ((0) >>> 0);
        let d = ((0) >>> 0);
        let b = (__L0 ? __L0() : runtime.macro("PAIR_VALUE"));
        h_m_ea.d = (((__deref_cpx_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        b.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        d = ((h_m_x.w.l) >>> 0);
        r = ((((d) - (b.d))) >>> 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((d) ^ (b.d))) ^ (r))) ^ (((r) >>> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
    }
    function __deref_cpx_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_jsr_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_s = members.m_s ?? 0;
        h_m_ea.d = (((__deref_jsr_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        (__deref_jsr_di(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.l) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_jsr_di(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.h) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        h_m_pc.w.l = ((h_m_ea.w.l) & 0xffff);
    }
    function __deref_jsr_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_lds_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_s = members.m_s ?? 0;
        h_m_ea.d = (((__deref_lds_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_s.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_s.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_s.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_lds_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sts_di(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_s.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_s.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        h_m_ea.d = (((__deref_sts_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        method_WM16(runtime, h_m_ea.d, h_m_s);
    }
    function __deref_sts_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_WM16(runtime, Addr, p) {
        const members = runtime.members;
        const __pointee_p = __deref_WM16(runtime, p);
        (__deref_WM16(runtime, members.m_program).write_byte?.(Addr, __pointee_p.b.h) ?? 0);
        (__deref_WM16(runtime, members.m_program).write_byte?.(((((Addr) + (1))) & (65535)), __pointee_p.b.l) ?? 0);
    }
    function __deref_WM16(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_suba_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_suba_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_suba_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.h) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __deref_suba_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_cmpa_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_cmpa_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_cmpa_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.h) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
    }
    function __deref_cmpa_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sbca_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_sbca_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_sbca_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((((h_m_d.b.h) - (t))) - ((((members.m_cc ?? 0)) & (1))))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __deref_sbca_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_subd_ix(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["PAIR_VALUE"];
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) >>> 0);
        let d = ((0) >>> 0);
        let b = (__L0 ? __L0() : runtime.macro("PAIR_VALUE"));
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_subd_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        b.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        d = ((h_m_d.w.l) >>> 0);
        r = ((((d) - (b.d))) >>> 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((d) ^ (b.d))) ^ (r))) ^ (((r) >>> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
        h_m_d.w.l = ((r) & 0xffff);
    }
    function __deref_subd_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_anda_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_anda_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_anda_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.h = ((((h_m_d.b.h) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_anda_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bita_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_bita_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_bita_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((h_m_d.b.h) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_bita_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_lda_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_lda_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_d.b.h = (((__deref_lda_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_lda_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sta_ix(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_sta_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        (__deref_sta_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, h_m_d.b.h) ?? 0);
    }
    function __deref_sta_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_eora_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_eora_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_eora_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.h = ((((h_m_d.b.h) ^ (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_eora_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_adca_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_adca_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_adca_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((__add_adca_ix(runtime, ((h_m_d.b.h) + (t)), (((members.m_cc ?? 0)) & (1)))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.h) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __add_adca_ix(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_adca_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ora_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_ora_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_ora_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.h = ((((h_m_d.b.h) | (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ora_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_adda_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_adda_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_adda_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.h) + (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.h) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __deref_adda_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_cpx_ix(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["PAIR_VALUE"];
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        let r = ((0) >>> 0);
        let d = ((0) >>> 0);
        let b = (__L0 ? __L0() : runtime.macro("PAIR_VALUE"));
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_cpx_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        b.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        d = ((h_m_x.w.l) >>> 0);
        r = ((((d) - (b.d))) >>> 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((d) ^ (b.d))) ^ (r))) ^ (((r) >>> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
    }
    function __deref_cpx_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_jsr_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_s = members.m_s ?? 0;
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_jsr_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        (__deref_jsr_ix(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.l) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_jsr_ix(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.h) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        h_m_pc.w.l = ((h_m_ea.w.l) & 0xffff);
    }
    function __deref_jsr_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_lds_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_s = members.m_s ?? 0;
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_lds_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_s.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_s.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_s.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_lds_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sts_ix(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_s.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_s.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_sts_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        method_WM16(runtime, h_m_ea.d, h_m_s);
    }
    function __deref_sts_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_suba_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_suba_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_suba_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_suba_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.h) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __deref_suba_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_cmpa_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_cmpa_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_cmpa_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_cmpa_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.h) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
    }
    function __deref_cmpa_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sbca_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_sbca_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_sbca_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_sbca_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((((h_m_d.b.h) - (t))) - ((((members.m_cc ?? 0)) & (1))))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __deref_sbca_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_subd_ex(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["PAIR_VALUE"];
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) >>> 0);
        let d = ((0) >>> 0);
        let b = (__L0 ? __L0() : runtime.macro("PAIR_VALUE"));
        h_m_ea.d = (((((((__deref_subd_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_subd_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        b.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        d = ((h_m_d.w.l) >>> 0);
        r = ((((d) - (b.d))) >>> 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((d) ^ (b.d))) ^ (r))) ^ (((r) >>> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
        h_m_d.w.l = ((r) & 0xffff);
    }
    function __deref_subd_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_anda_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_anda_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_anda_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_anda_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.h = ((((h_m_d.b.h) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_anda_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bita_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_bita_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_bita_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_bita_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((h_m_d.b.h) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_bita_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_lda_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_ea.d = (((((((__deref_lda_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_lda_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        h_m_d.b.h = (((__deref_lda_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_lda_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sta_ex(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        h_m_ea.d = (((((((__deref_sta_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_sta_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        (__deref_sta_ex(runtime, members.m_program).write_byte?.(h_m_ea.d, h_m_d.b.h) ?? 0);
    }
    function __deref_sta_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_eora_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_eora_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_eora_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_eora_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.h = ((((h_m_d.b.h) ^ (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_eora_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_adca_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_adca_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_adca_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_adca_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((__add_adca_ex(runtime, ((h_m_d.b.h) + (t)), (((members.m_cc ?? 0)) & (1)))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.h) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __add_adca_ex(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_adca_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ora_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_ora_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_ora_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_ora_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.h = ((((h_m_d.b.h) | (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.h) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.h) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ora_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_adda_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_adda_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_adda_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_adda_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.h) + (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.h) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.h) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.h = ((r) & 0xff);
    }
    function __deref_adda_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_cpx_ex(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["PAIR_VALUE"];
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_x = members.m_x ?? 0;
        let r = ((0) >>> 0);
        let d = ((0) >>> 0);
        let b = (__L0 ? __L0() : runtime.macro("PAIR_VALUE"));
        h_m_ea.d = (((((((__deref_cpx_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_cpx_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        b.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        d = ((h_m_x.w.l) >>> 0);
        r = ((((d) - (b.d))) >>> 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((d) ^ (b.d))) ^ (r))) ^ (((r) >>> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
    }
    function __deref_cpx_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_jsr_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_s = members.m_s ?? 0;
        h_m_ea.d = (((((((__deref_jsr_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_jsr_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        (__deref_jsr_ex(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.l) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        (__deref_jsr_ex(runtime, members.m_program).write_byte?.(h_m_s.d, h_m_pc.b.h) ?? 0);
        h_m_s.w.l = ((((h_m_s.w.l) - (1))) & 0xffff);
        h_m_pc.w.l = ((h_m_ea.w.l) & 0xffff);
    }
    function __deref_jsr_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_lds_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_s = members.m_s ?? 0;
        h_m_ea.d = (((((((__deref_lds_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_lds_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        h_m_s.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_s.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_s.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_lds_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sts_ex(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_s.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_s.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        h_m_ea.d = (((((((__deref_sts_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_sts_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        method_WM16(runtime, h_m_ea.d, h_m_s);
    }
    function __deref_sts_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_subb_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        t = (((__deref_subb_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = ((((h_m_d.b.l) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __deref_subb_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_cmpb_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        t = (((__deref_cmpb_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = ((((h_m_d.b.l) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
    }
    function __deref_cmpb_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sbcb_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        t = (((__deref_sbcb_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = ((((((h_m_d.b.l) - (t))) - ((((members.m_cc ?? 0)) & (1))))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __deref_sbcb_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_addd_im(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["PAIR_VALUE"];
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) >>> 0);
        let d = ((0) >>> 0);
        let b = (__L0 ? __L0() : runtime.macro("PAIR_VALUE"));
        b.d = (((((((__deref_addd_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_addd_im(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        d = ((h_m_d.w.l) >>> 0);
        r = ((((d) + (b.d))) >>> 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((d) ^ (b.d))) ^ (r))) ^ (((r) >>> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
        h_m_d.w.l = ((r) & 0xffff);
    }
    function __deref_addd_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_andb_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_andb_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_d.b.l = ((((h_m_d.b.l) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_andb_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bitb_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        t = (((__deref_bitb_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = ((((h_m_d.b.l) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_bitb_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ldb_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.l = (((__deref_ldb_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ldb_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_eorb_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_eorb_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_d.b.l = ((((h_m_d.b.l) ^ (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_eorb_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_adcb_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        t = (((__deref_adcb_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = ((__add_adcb_im(runtime, ((h_m_d.b.l) + (t)), (((members.m_cc ?? 0)) & (1)))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.l) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __add_adcb_im(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_adcb_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_orb_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        t = (((__deref_orb_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_d.b.l = ((((h_m_d.b.l) | (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_orb_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_addb_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        t = (((__deref_addb_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        r = ((((h_m_d.b.l) + (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.l) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __deref_addb_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ldd_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_d.d = (((((((__deref_ldd_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_ldd_im(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_d.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ldd_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ldx_im(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_x = members.m_x ?? 0;
        h_m_x.d = (((((((__deref_ldx_im(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_ldx_im(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_x.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_x.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ldx_im(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_subb_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((__deref_subb_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_subb_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.l) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __deref_subb_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_cmpb_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((__deref_cmpb_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_cmpb_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.l) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
    }
    function __deref_cmpb_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sbcb_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((__deref_sbcb_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_sbcb_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((((h_m_d.b.l) - (t))) - ((((members.m_cc ?? 0)) & (1))))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __deref_sbcb_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_addd_di(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["PAIR_VALUE"];
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) >>> 0);
        let d = ((0) >>> 0);
        let b = (__L0 ? __L0() : runtime.macro("PAIR_VALUE"));
        h_m_ea.d = (((__deref_addd_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        b.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        d = ((h_m_d.w.l) >>> 0);
        r = ((((d) + (b.d))) >>> 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((d) ^ (b.d))) ^ (r))) ^ (((r) >>> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
        h_m_d.w.l = ((r) & 0xffff);
    }
    function __deref_addd_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_andb_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((__deref_andb_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_andb_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.l = ((((h_m_d.b.l) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_andb_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bitb_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        h_m_ea.d = (((__deref_bitb_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_bitb_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((h_m_d.b.l) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_bitb_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ldb_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_ea.d = (((__deref_ldb_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_d.b.l = (((__deref_ldb_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ldb_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_stb_di(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        h_m_ea.d = (((__deref_stb_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        (__deref_stb_di(runtime, members.m_program).write_byte?.(h_m_ea.d, h_m_d.b.l) ?? 0);
    }
    function __deref_stb_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_eorb_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((__deref_eorb_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_eorb_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.l = ((((h_m_d.b.l) ^ (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_eorb_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_adcb_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((__deref_adcb_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_adcb_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((__add_adcb_di(runtime, ((h_m_d.b.l) + (t)), (((members.m_cc ?? 0)) & (1)))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.l) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __add_adcb_di(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_adcb_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_orb_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((__deref_orb_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_orb_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.l = ((((h_m_d.b.l) | (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_orb_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_addb_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((__deref_addb_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_addb_di(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.l) + (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.l) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __deref_addb_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ldd_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_ea.d = (((__deref_ldd_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_d.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_d.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ldd_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_std_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_ea.d = (((__deref_std_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_d.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        method_WM16(runtime, h_m_ea.d, h_m_d);
    }
    function __deref_std_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ldx_di(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_x = members.m_x ?? 0;
        h_m_ea.d = (((__deref_ldx_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_x.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_x.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_x.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ldx_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_stx_di(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_x.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_x.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        h_m_ea.d = (((__deref_stx_di(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        method_WM16(runtime, h_m_ea.d, h_m_x);
    }
    function __deref_stx_di(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_subb_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_subb_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_subb_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.l) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __deref_subb_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_cmpb_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_cmpb_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_cmpb_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.l) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
    }
    function __deref_cmpb_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sbcb_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_sbcb_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_sbcb_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((((h_m_d.b.l) - (t))) - ((((members.m_cc ?? 0)) & (1))))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __deref_sbcb_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_addd_ix(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["PAIR_VALUE"];
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) >>> 0);
        let d = ((0) >>> 0);
        let b = (__L0 ? __L0() : runtime.macro("PAIR_VALUE"));
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_addd_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        b.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        d = ((h_m_d.w.l) >>> 0);
        r = ((((d) + (b.d))) >>> 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((d) ^ (b.d))) ^ (r))) ^ (((r) >>> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
        h_m_d.w.l = ((r) & 0xffff);
    }
    function __deref_addd_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_andb_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_andb_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_andb_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.l = ((((h_m_d.b.l) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_andb_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bitb_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_bitb_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_bitb_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((h_m_d.b.l) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_bitb_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ldb_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_ldb_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_d.b.l = (((__deref_ldb_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ldb_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_stb_ix(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_stb_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        (__deref_stb_ix(runtime, members.m_program).write_byte?.(h_m_ea.d, h_m_d.b.l) ?? 0);
    }
    function __deref_stb_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_eorb_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_eorb_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_eorb_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.l = ((((h_m_d.b.l) ^ (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_eorb_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_adcb_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_adcb_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_adcb_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((__add_adcb_ix(runtime, ((h_m_d.b.l) + (t)), (((members.m_cc ?? 0)) & (1)))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.l) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __add_adcb_ix(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_adcb_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_orb_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_orb_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_orb_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.l = ((((h_m_d.b.l) | (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_orb_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_addb_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_addb_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        t = (((__deref_addb_ix(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.l) + (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.l) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __deref_addb_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ldd_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_ldd_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_d.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_d.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ldd_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_std_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_std_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_d.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        method_WM16(runtime, h_m_ea.d, h_m_d);
    }
    function __deref_std_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ldx_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_ldx_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        h_m_x.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_x.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_x.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ldx_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_stx_ix(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_x.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_x.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        h_m_ea.w.l = ((((h_m_x.w.l) + ((((__deref_stx_ix(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) & 0xff)))) & 0xffff);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (1))) & 0xffff);
        method_WM16(runtime, h_m_ea.d, h_m_x);
    }
    function __deref_stx_ix(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_subb_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_subb_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_subb_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_subb_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.l) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __deref_subb_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_cmpb_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_cmpb_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_cmpb_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_cmpb_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.l) - (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
    }
    function __deref_cmpb_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_sbcb_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_sbcb_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_sbcb_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_sbcb_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((((h_m_d.b.l) - (t))) - ((((members.m_cc ?? 0)) & (1))))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __deref_sbcb_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_addd_ex(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["PAIR_VALUE"];
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let r = ((0) >>> 0);
        let d = ((0) >>> 0);
        let b = (__L0 ? __L0() : runtime.macro("PAIR_VALUE"));
        h_m_ea.d = (((((((__deref_addd_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_addd_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        b.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        d = ((h_m_d.w.l) >>> 0);
        r = ((((d) + (b.d))) >>> 0);
        members.m_cc = ((((members.m_cc) & (240))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (32768)), 12)))) & 0xff);
        if (((((r) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((d) ^ (b.d))) ^ (r))) ^ (((r) >>> (1))))) & (32768)), 14)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (65536)), 16)))) & 0xff);
        h_m_d.w.l = ((r) & 0xffff);
    }
    function __deref_addd_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_andb_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_andb_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_andb_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_andb_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.l = ((((h_m_d.b.l) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_andb_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_bitb_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        let r = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_bitb_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_bitb_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_bitb_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        r = ((((h_m_d.b.l) & (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_bitb_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ldb_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_ea.d = (((((((__deref_ldb_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_ldb_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        h_m_d.b.l = (((__deref_ldb_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ldb_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_stb_ex(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        h_m_ea.d = (((((((__deref_stb_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_stb_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        (__deref_stb_ex(runtime, members.m_program).write_byte?.(h_m_ea.d, h_m_d.b.l) ?? 0);
    }
    function __deref_stb_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_eorb_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_eorb_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_eorb_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_eorb_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.l = ((((h_m_d.b.l) ^ (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_eorb_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_adcb_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_adcb_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_adcb_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_adcb_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((__add_adcb_ex(runtime, ((h_m_d.b.l) + (t)), (((members.m_cc ?? 0)) & (1)))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.l) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __add_adcb_ex(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_adcb_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_orb_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xff);
        h_m_ea.d = (((((((__deref_orb_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_orb_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_orb_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xff);
        h_m_d.b.l = ((((h_m_d.b.l) | (t))) & 0xff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.b.l) & (128)), 4)))) & 0xff);
        if (((((h_m_d.b.l) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_orb_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_addb_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        let t = ((0) & 0xffff);
        let r = ((0) & 0xffff);
        h_m_ea.d = (((((((__deref_addb_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_addb_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        t = (((__deref_addb_ex(runtime, members.m_program).read_byte?.(h_m_ea.d) ?? 0)) & 0xffff);
        r = ((((h_m_d.b.l) + (t))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (208))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (128)), 4)))) & 0xff);
        if (((((r) & 0xff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((((((((h_m_d.b.l) ^ (t))) ^ (r))) ^ (((r) >>> (1))))) & (128)), 6)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((r) & (256)), 8)))) & 0xff);
        members.m_cc = ((((members.m_cc) | (((((((((h_m_d.b.l) ^ (t))) ^ (r))) & (16))) << (1))))) & 0xff);
        h_m_d.b.l = ((r) & 0xff);
    }
    function __deref_addb_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ldd_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_ea.d = (((((((__deref_ldd_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_ldd_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        h_m_d.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_d.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ldd_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_std_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_d = members.m_d ?? 0;
        h_m_ea.d = (((((((__deref_std_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_std_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_d.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_d.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        method_WM16(runtime, h_m_ea.d, h_m_d);
    }
    function __deref_std_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_ldx_ex(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        const h_m_x = members.m_x ?? 0;
        h_m_ea.d = (((((((__deref_ldx_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_ldx_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        h_m_x.d = ((method_RM16(runtime, h_m_ea.d)) >>> 0);
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_x.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_x.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
    }
    function __deref_ldx_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_stx_ex(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        const h_m_pc = members.m_pc ?? 0;
        const h_m_ea = members.m_ea ?? 0;
        members.m_cc = ((((members.m_cc) & (241))) & 0xff);
        members.m_cc = ((((members.m_cc) | (runtime.shiftRight(((h_m_x.w.l) & (32768)), 12)))) & 0xff);
        if (((((h_m_x.w.l) & 0xffff)) ? 0 : 1)) {
            members.m_cc = ((((members.m_cc) | (4))) & 0xff);
        }
        h_m_ea.d = (((((((__deref_stx_ex(runtime, members.m_cprogram).read_byte?.(h_m_pc.d) ?? 0)) << (8))) | ((__deref_stx_ex(runtime, members.m_cprogram).read_byte?.(((((h_m_pc.d) + (1))) & (65535))) ?? 0)))) >>> 0);
        h_m_pc.w.l = ((((h_m_pc.w.l) + (2))) & 0xffff);
        method_WM16(runtime, h_m_ea.d, h_m_x);
    }
    function __deref_stx_ex(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_execute_set_input(runtime, irqline, state) {
        const members = runtime.members;
        const h_m_irq_state = members.m_irq_state ?? 0;
        switch (irqline) {
            case 2:
                {
                    if ((((((state) ? 0 : 1)) && (h_m_irq_state[2])) ? 1 : 0)) {
                        members.m_p6csr = ((((members.m_p6csr) | (128))) & 0xff);
                        members.m_pending_isf_clear = ((0) ? 1 : 0);
                    }
                    h_m_irq_state[2] = state;
                    break;
                }
            default:
                {
                    method_m6801_cpu_device__execute_set_input(runtime, irqline, state);
                    break;
                }
        }
    }
    function method_m6801_cpu_device__execute_set_input(runtime, irqline, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["suspend"], __L1 = __l["m_standby_func"];
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        const h_m_port_data = members.m_port_data ?? 0;
        const h_m_irq_state = members.m_irq_state ?? 0;
        const h_m_counter = members.m_counter ?? 0;
        switch (irqline) {
            case 3:
                {
                    if ((((((method_standby(runtime)) ? 0 : 1)) && (((Number(state) !== Number(0)) ? 1 : 0))) ? 1 : 0)) {
                        (__L0 ? __L0(64, 1) : runtime.macro("suspend", 64, 1));
                        (__L1 ? __L1(Number(1)) : typeof members.m_standby_func === 'function' ? members.m_standby_func(1) : runtime.invoke("m_standby_func", 1));
                    }
                    break;
                }
            case 2:
                {
                    if (((((((members.m_is3_state ?? 0)) ? 0 : 1)) && (((Number(state) !== Number(0)) ? 1 : 0))) ? 1 : 0)) {
                        if (((((((members.m_port3_latched ?? 0)) ? 0 : 1)) && ((((members.m_p3csr ?? 0)) & (8)))) ? 1 : 0)) {
                            let ddr = ((((h_m_port_ddr[2]) & ((~h_m_port_ddr_override[2])))) & 0xff);
                            h_m_port_data[2] = ((((runtime.readIndex((members.m_in_port_func ?? 0), 2)()) & ((~ddr)))) | (((h_m_port_data[2]) & (ddr))));
                            members.m_port3_latched = ((1) | 0);
                            0;
                            members.m_p3csr = ((((members.m_p3csr) | (128))) & 0xff);
                        }
                        else {
                            0;
                        }
                    }
                    members.m_is3_state = ((state) | 0);
                    break;
                }
            case 1:
                {
                    if ((((state) !== (h_m_irq_state[1])) ? 1 : 0)) {
                        h_m_irq_state[1] = state;
                        if (((Number((((((members.m_tcsr ?? 0)) & (2))) ^ (((((Number(state) === Number(0)) ? 1 : 0)) ? (2) : (0))))) === Number(0)) ? 1 : 0)) {
                            return;
                        }
                        members.m_tcsr = ((((members.m_tcsr) | (128))) & 0xff);
                        members.m_pending_tcsr = ((((members.m_pending_tcsr) | (128))) & 0xff);
                        members.m_input_capture = ((h_m_counter.w.l) & 0xffff);
                    }
                    break;
                }
            default:
                {
                    method_m6800_cpu_device__execute_set_input(runtime, irqline, state);
                    break;
                }
        }
    }
    function method_standby(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["suspended"];
        return (((((__L0 ? __L0(64) : runtime.macro("suspended", 64))) ? (1) : (0))) | 0);
    }
    function method_m6800_cpu_device__execute_set_input(runtime, irqline, state) {
        const members = runtime.members;
        const h_m_irq_state = members.m_irq_state ?? 0;
        switch (irqline) {
            case -1:
                {
                    if (((((((members.m_nmi_state ?? 0)) ? 0 : 1)) && (((Number(state) !== Number(0)) ? 1 : 0))) ? 1 : 0)) {
                        members.m_nmi_pending = ((1) & 0xff);
                    }
                    members.m_nmi_state = ((state) & 0xff);
                    break;
                }
            default:
                {
                    h_m_irq_state[irqline] = state;
                    break;
                }
        }
    }
    function method_execute_run(runtime) {
        const members = runtime.members;
        method_check_irq_lines(runtime);
        method_cleanup_counters(runtime);
        do {
            if ((((members.m_wai_state ?? 0)) & (24))) {
                /* debugger_wait_hook: no effect */
                method_eat_cycles(runtime);
            }
            else {
                method_execute_one(runtime);
            }
        } while (((((members.m_icount ?? 0)) > (0)) ? 1 : 0));
    }
    function method_cleanup_counters(runtime) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        const h_m_output_compare = members.m_output_compare ?? 0;
        h_m_output_compare[1].w.h = ((((h_m_output_compare[1].w.h) - (h_m_counter.w.h))) & 0xffff);
        method_m6801_cpu_device__cleanup_counters(runtime);
    }
    function method_m6801_cpu_device__cleanup_counters(runtime) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        const h_m_output_compare = members.m_output_compare ?? 0;
        const h_m_timer_over = members.m_timer_over ?? 0;
        h_m_output_compare[0].w.h = ((((h_m_output_compare[0].w.h) - (h_m_counter.w.h))) & 0xffff);
        h_m_timer_over.w.h = ((((h_m_timer_over.w.h) - (h_m_counter.w.h))) & 0xffff);
        h_m_counter.w.h = ((0) & 0xffff);
        method_set_timer_event(runtime);
        if ((((h_m_counter.d) >= ((members.m_timer_next ?? 0))) ? 1 : 0)) {
            method_check_timer_event(runtime);
        }
    }
    function method_m6800_cpu_device__execute_min_cycles(runtime) {
        const members = runtime.members;
        return ((1) >>> 0);
    }
    function method_m6800_cpu_device__execute_max_cycles(runtime) {
        const members = runtime.members;
        return ((12) >>> 0);
    }
    function method_set_rmcr(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["cycles_to_attotime"];
        data = ((data) & 0xff);
        if (((((members.m_rmcr ?? 0)) === (data)) ? 1 : 0)) {
            return;
        }
        members.m_rmcr = ((data) & 0xff);
        switch (runtime.shiftRight((((members.m_rmcr ?? 0)) & (28)), 2)) {
            case 0:
            case 3:
            case 7:
                {
                    0;
                    method_reset_sci_timer(runtime);
                    members.m_use_ext_serclock = ((1) ? 1 : 0);
                    break;
                }
            case 1:
            case 2:
            case 4:
            case 5:
            case 6:
                {
                    if (((((members.m_rmcr ?? 0)) >>> (5)) & 1)) {
                        0;
                        method_reset_sci_timer(runtime);
                    }
                    else {
                        let divisor = (((__mame_table_2[((((((members.m_rmcr ?? 0)) & (3))) % 4) + 4) % 4] ?? 0)) | 0);
                        let period = (__L0 ? __L0(divisor) : runtime.macro("cycles_to_attotime", divisor));
                        0;
                        (__deref_set_rmcr(runtime, members.m_sci_timer).adjust?.(period, 0, period) ?? 0);
                    }
                    members.m_use_ext_serclock = ((0) ? 1 : 0);
                    break;
                }
        }
    }
    function __deref_set_rmcr(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_reset_sci_timer(runtime) {
        const members = runtime.members;
        members.m_sci_clocks = ((0) | 0);
        (__deref_reset_sci_timer(runtime, members.m_sci_timer).adjust?.(Infinity) ?? 0);
    }
    function __deref_reset_sci_timer(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_p1_ddr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        const h_m_port_data = members.m_port_data ?? 0;
        0;
        if ((((h_m_port_ddr[0]) !== (data)) ? 1 : 0)) {
            h_m_port_ddr[0] = data;
            runtime.readIndex((members.m_out_port_func ?? 0), 0)(0, ((((h_m_port_data[0]) & (h_m_port_ddr[0]))) | (((h_m_port_ddr[0]) ^ (255)))), h_m_port_ddr[0]);
        }
    }
    function method_p1_data_r(runtime) {
        const members = runtime.members;
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        const h_m_port_data = members.m_port_data ?? 0;
        let ddr = ((((h_m_port_ddr[0]) & ((~h_m_port_ddr_override[0])))) & 0xff);
        if ((((ddr) === (255)) ? 1 : 0)) {
            return ((h_m_port_data[0]) & 0xff);
        }
        else {
            return ((((((runtime.readIndex((members.m_in_port_func ?? 0), 0)()) & ((~ddr)))) | (((h_m_port_data[0]) & (ddr))))) & 0xff);
        }
    }
    function method_p1_data_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_port_data = members.m_port_data ?? 0;
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        0;
        h_m_port_data[0] = data;
        runtime.readIndex((members.m_out_port_func ?? 0), 0)(0, ((((h_m_port_data[0]) & (h_m_port_ddr[0]))) | (((h_m_port_ddr[0]) ^ (255)))), h_m_port_ddr[0]);
    }
    function method_p2_ddr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        0;
        if ((((h_m_port_ddr[1]) !== (data)) ? 1 : 0)) {
            h_m_port_ddr[1] = data;
            method_write_port2(runtime);
        }
    }
    function method_p2_data_r(runtime) {
        const members = runtime.members;
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        const h_m_port_data = members.m_port_data ?? 0;
        let ddr = ((((h_m_port_ddr[1]) & ((~h_m_port_ddr_override[1])))) & 0xff);
        if ((((ddr) === (255)) ? 1 : 0)) {
            return ((h_m_port_data[1]) & 0xff);
        }
        else {
            return ((((((runtime.readIndex((members.m_in_port_func ?? 0), 1)()) & ((~ddr)))) | (((h_m_port_data[1]) & (ddr))))) & 0xff);
        }
    }
    function method_p2_data_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_port_data = members.m_port_data ?? 0;
        0;
        h_m_port_data[1] = data;
        members.m_port2_written = ((1) ? 1 : 0);
        method_write_port2(runtime);
    }
    function method_set_os3(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_out_sc2_func"];
        0;
        (__L0 ? __L0(Number(state)) : typeof members.m_out_sc2_func === 'function' ? members.m_out_sc2_func(state) : runtime.invoke("m_out_sc2_func", state));
    }
    function method_p3_ddr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        const h_m_port_data = members.m_port_data ?? 0;
        0;
        if ((((h_m_port_ddr[2]) !== (data)) ? 1 : 0)) {
            h_m_port_ddr[2] = data;
            runtime.readIndex((members.m_out_port_func ?? 0), 2)(0, ((((h_m_port_data[2]) & (h_m_port_ddr[2]))) | (((h_m_port_ddr[2]) ^ (255)))), h_m_port_ddr[2]);
        }
    }
    function method_p3_data_r(runtime) {
        const members = runtime.members;
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        const h_m_port_data = members.m_port_data ?? 0;
        let ddr = ((((h_m_port_ddr[2]) & ((~h_m_port_ddr_override[2])))) & 0xff);
        if ((((ddr) === (255)) ? 1 : 0)) {
            return ((h_m_port_data[2]) & 0xff);
        }
        else {
            return ((((((runtime.readIndex((members.m_in_port_func ?? 0), 2)()) & ((~ddr)))) | (((h_m_port_data[2]) & (ddr))))) & 0xff);
        }
    }
    function method_p3_data_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_port_data = members.m_port_data ?? 0;
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        0;
        h_m_port_data[2] = data;
        runtime.readIndex((members.m_out_port_func ?? 0), 2)(0, ((((h_m_port_data[2]) & (h_m_port_ddr[2]))) | (((h_m_port_ddr[2]) ^ (255)))), h_m_port_ddr[2]);
    }
    function method_p3_csr_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        if (((((((members.m_p3csr ?? 0)) & (128))) && (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1))) ? 1 : 0)) {
            members.m_pending_isf_clear = ((1) ? 1 : 0);
        }
        return (((members.m_p3csr ?? 0)) & 0xff);
    }
    function method_p3_csr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        0;
        members.m_p3csr = ((data) & 0xff);
    }
    function method_p4_ddr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        const h_m_port_data = members.m_port_data ?? 0;
        0;
        if ((((h_m_port_ddr[3]) !== (data)) ? 1 : 0)) {
            h_m_port_ddr[3] = data;
            runtime.readIndex((members.m_out_port_func ?? 0), 3)(0, ((((h_m_port_data[3]) & (h_m_port_ddr[3]))) | (((h_m_port_ddr[3]) ^ (255)))), h_m_port_ddr[3]);
        }
    }
    function method_p4_data_r(runtime) {
        const members = runtime.members;
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        const h_m_port_data = members.m_port_data ?? 0;
        let ddr = ((((h_m_port_ddr[3]) & ((~h_m_port_ddr_override[3])))) & 0xff);
        if ((((ddr) === (255)) ? 1 : 0)) {
            return ((h_m_port_data[3]) & 0xff);
        }
        else {
            return ((((((runtime.readIndex((members.m_in_port_func ?? 0), 3)()) & ((~ddr)))) | (((h_m_port_data[3]) & (ddr))))) & 0xff);
        }
    }
    function method_p4_data_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_port_data = members.m_port_data ?? 0;
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        0;
        h_m_port_data[3] = data;
        runtime.readIndex((members.m_out_port_func ?? 0), 3)(0, ((((h_m_port_data[3]) & (h_m_port_ddr[3]))) | (((h_m_port_ddr[3]) ^ (255)))), h_m_port_ddr[3]);
    }
    function method_tcsr_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            members.m_pending_tcsr = ((0) & 0xff);
        }
        return (((members.m_tcsr ?? 0)) & 0xff);
    }
    function method_tcsr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        data = ((((data) & (31))) & 0xff);
        0;
        members.m_tcsr = ((((data) | ((((members.m_tcsr ?? 0)) & (224))))) & 0xff);
        members.m_pending_tcsr = ((((members.m_pending_tcsr) & ((members.m_tcsr ?? 0)))) & 0xff);
        method_check_irq2(runtime);
    }
    function method_ch_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        const h_m_counter = members.m_counter ?? 0;
        if (((((((((members.m_pending_tcsr ?? 0)) & (32))) ? 0 : 1)) && (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1))) ? 1 : 0)) {
            members.m_tcsr = ((((members.m_tcsr) & (-33))) & 0xff);
        }
        return ((h_m_counter.b.h) & 0xff);
    }
    function method_cl_r(runtime) {
        const members = runtime.members;
        const h_m_counter = members.m_counter ?? 0;
        return ((h_m_counter.b.l) & 0xff);
    }
    function method_ch_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_counter = members.m_counter ?? 0;
        const h_m_timer_over = members.m_timer_over ?? 0;
        0;
        members.m_latch09 = ((((data) & (255))) & 0xff);
        h_m_counter.w.l = ((65528) & 0xffff);
        h_m_timer_over.w.h = ((h_m_counter.w.h) & 0xffff);
        method_modified_counters(runtime);
    }
    function method_modified_counters(runtime) {
        const members = runtime.members;
        const h_m_output_compare = members.m_output_compare ?? 0;
        const h_m_counter = members.m_counter ?? 0;
        h_m_output_compare[0].w.h = (((((((h_m_output_compare[0].w.l) >= (h_m_counter.w.l)) ? 1 : 0)) ? (h_m_counter.w.h) : (((h_m_counter.w.h) + (1))))) & 0xffff);
        h_m_output_compare[1].w.h = (((((((h_m_output_compare[1].w.l) >= (h_m_counter.w.l)) ? 1 : 0)) ? (h_m_counter.w.h) : (((h_m_counter.w.h) + (1))))) & 0xffff);
        method_set_timer_event(runtime);
    }
    function method_cl_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_counter = members.m_counter ?? 0;
        const h_m_timer_over = members.m_timer_over ?? 0;
        0;
        h_m_counter.w.l = (((((((members.m_latch09 ?? 0)) << (8))) | (((data) & (255))))) & 0xffff);
        h_m_timer_over.w.h = ((h_m_counter.w.h) & 0xffff);
        method_modified_counters(runtime);
    }
    function method_ocrh_r(runtime) {
        const members = runtime.members;
        const h_m_output_compare = members.m_output_compare ?? 0;
        return ((h_m_output_compare[0].b.h) & 0xff);
    }
    function method_ocrl_r(runtime) {
        const members = runtime.members;
        const h_m_output_compare = members.m_output_compare ?? 0;
        return ((h_m_output_compare[0].b.l) & 0xff);
    }
    function method_ocrh_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_output_compare = members.m_output_compare ?? 0;
        0;
        if ((((((members.m_pending_tcsr ?? 0)) & (64))) ? 0 : 1)) {
            members.m_tcsr = ((((members.m_tcsr) & (-65))) & 0xff);
        }
        if ((((h_m_output_compare[0].b.h) !== (data)) ? 1 : 0)) {
            h_m_output_compare[0].b.h = ((data) & 0xff);
            method_modified_counters(runtime);
        }
    }
    function method_ocrl_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_output_compare = members.m_output_compare ?? 0;
        0;
        if ((((((members.m_pending_tcsr ?? 0)) & (64))) ? 0 : 1)) {
            members.m_tcsr = ((((members.m_tcsr) & (-65))) & 0xff);
        }
        if ((((h_m_output_compare[0].b.l) !== (data)) ? 1 : 0)) {
            h_m_output_compare[0].b.l = ((data) & 0xff);
            method_modified_counters(runtime);
        }
    }
    function method_icrh_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        if (((((((((members.m_pending_tcsr ?? 0)) & (128))) ? 0 : 1)) && (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1))) ? 1 : 0)) {
            members.m_tcsr = ((((members.m_tcsr) & (-129))) & 0xff);
        }
        return (((((((members.m_input_capture ?? 0)) >>> (8))) & (255))) & 0xff);
    }
    function method_icrl_r(runtime) {
        const members = runtime.members;
        return (((((((members.m_input_capture ?? 0)) >>> (0))) & (255))) & 0xff);
    }
    function method_sci_rmcr_r(runtime) {
        const members = runtime.members;
        return (((members.m_rmcr ?? 0)) & 0xff);
    }
    function method_sci_rmcr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        0;
        method_set_rmcr(runtime, data);
    }
    function method_sci_trcsr_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            if ((((members.m_trcsr ?? 0)) & (32))) {
                members.m_trcsr_read_tdre = ((1) | 0);
            }
            if ((((members.m_trcsr ?? 0)) & (64))) {
                members.m_trcsr_read_orfe = ((1) | 0);
            }
            if ((((members.m_trcsr ?? 0)) & (128))) {
                members.m_trcsr_read_rdrf = ((1) | 0);
            }
        }
        return (((members.m_trcsr ?? 0)) & 0xff);
    }
    function method_sci_trcsr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        0;
        if ((((((data) & (2))) && ((((((members.m_trcsr ?? 0)) & (2))) ? 0 : 1))) ? 1 : 0)) {
            members.m_txstate = ((0) | 0);
            members.m_txbits = ((0) | 0);
            members.m_tx = ((1) | 0);
        }
        if ((((((data) & (8))) && ((((((members.m_trcsr ?? 0)) & (8))) ? 0 : 1))) ? 1 : 0)) {
            members.m_rxbits = ((0) | 0);
        }
        members.m_trcsr = (((((((members.m_trcsr ?? 0)) & (224))) | (((data) & (31))))) & 0xff);
    }
    function method_sci_rdr_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            if ((members.m_trcsr_read_orfe ?? 0)) {
                0;
                members.m_trcsr_read_orfe = ((0) | 0);
                members.m_trcsr = ((((members.m_trcsr) & (-65))) & 0xff);
            }
            if ((members.m_trcsr_read_rdrf ?? 0)) {
                0;
                members.m_trcsr_read_rdrf = ((0) | 0);
                members.m_trcsr = ((((members.m_trcsr) & (-129))) & 0xff);
            }
        }
        return (((members.m_rdr ?? 0)) & 0xff);
    }
    function method_sci_tdr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        0;
        if ((members.m_trcsr_read_tdre ?? 0)) {
            members.m_trcsr_read_tdre = ((0) | 0);
            members.m_trcsr = ((((members.m_trcsr) & (-33))) & 0xff);
        }
        members.m_tdr = ((data) & 0xff);
    }
    function method_rcr_r(runtime) {
        const members = runtime.members;
        return (((members.m_ram_ctrl ?? 0)) & 0xff);
    }
    function method_rcr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_hd6301x_cpu_device__rcr_w(runtime, data);
        if ((((~data)) & (32))) {
            method_execute_set_input(runtime, 3, 1);
        }
    }
    function method_hd6301x_cpu_device__rcr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_m6801_cpu_device__rcr_w(runtime, data);
        method_check_irq_lines(runtime);
    }
    function method_m6801_cpu_device__rcr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        0;
        members.m_ram_ctrl = ((data) & 0xff);
    }
    function method_ff_r(runtime) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_in_p1_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_in_p1_cb(runtime, runtime.readIndex((members.m_in_port_func ?? 0), 0)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_port_func ?? 0), 0), "bind"));
    }
    function __deref_in_p1_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_out_p1_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_p1_cb(runtime, runtime.readIndex((members.m_out_port_func ?? 0), 0)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_port_func ?? 0), 0), "bind"));
    }
    function __deref_out_p1_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_in_p2_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_in_p2_cb(runtime, runtime.readIndex((members.m_in_port_func ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_port_func ?? 0), 1), "bind"));
    }
    function __deref_in_p2_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_out_p2_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_p2_cb(runtime, runtime.readIndex((members.m_out_port_func ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_port_func ?? 0), 1), "bind"));
    }
    function __deref_out_p2_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_in_p3_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_in_p3_cb(runtime, runtime.readIndex((members.m_in_port_func ?? 0), 2)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_port_func ?? 0), 2), "bind"));
    }
    function __deref_in_p3_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_out_p3_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_p3_cb(runtime, runtime.readIndex((members.m_out_port_func ?? 0), 2)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_port_func ?? 0), 2), "bind"));
    }
    function __deref_out_p3_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_in_p4_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_in_p4_cb(runtime, runtime.readIndex((members.m_in_port_func ?? 0), 3)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_port_func ?? 0), 3), "bind"));
    }
    function __deref_in_p4_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_out_p4_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_p4_cb(runtime, runtime.readIndex((members.m_out_port_func ?? 0), 3)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_port_func ?? 0), 3), "bind"));
    }
    function __deref_out_p4_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_in_p1_override_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        h_m_port_ddr_override[0] = mask;
    }
    function method_in_p2_override_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        h_m_port_ddr_override[1] = mask;
    }
    function method_in_p3_override_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        h_m_port_ddr_override[2] = mask;
    }
    function method_in_p4_override_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        h_m_port_ddr_override[3] = mask;
    }
    function method_out_sc2_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_sc2_cb(runtime, members.m_out_sc2_func), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_sc2_func, "bind"));
    }
    function __deref_out_sc2_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_out_ser_tx_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_ser_tx_cb(runtime, members.m_out_sertx_func), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_sertx_func, "bind"));
    }
    function __deref_out_ser_tx_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_nvram_set_battery(runtime, state) {
        const members = runtime.members;
        members.m_nvram_battery = ((((state) ? 1 : 0)) ? 1 : 0);
    }
    function method_nvram_set_default_value(runtime, val) {
        const members = runtime.members;
        val = ((val) & 0xff);
        members.m_nvram_defval = ((val) & 0xff);
    }
    function method_standby_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_standby_cb(runtime, members.m_standby_func), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_standby_func, "bind"));
    }
    function __deref_standby_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_execute_clocks_to_cycles(runtime, clocks) {
        const members = runtime.members;
        return runtime.wide("/", runtime.wide("-", runtime.wide("+", clocks, 4), 1), 4);
    }
    function method_execute_cycles_to_clocks(runtime, cycles) {
        const members = runtime.members;
        return runtime.wide("*", cycles, 4);
    }
    function method_m6801_cpu_device__in_p1_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_m6801_cpu_device__in_p1_cb(runtime, runtime.readIndex((members.m_in_port_func ?? 0), 0)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_port_func ?? 0), 0), "bind"));
    }
    function __deref_m6801_cpu_device__in_p1_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_m6801_cpu_device__out_p1_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_m6801_cpu_device__out_p1_cb(runtime, runtime.readIndex((members.m_out_port_func ?? 0), 0)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_port_func ?? 0), 0), "bind"));
    }
    function __deref_m6801_cpu_device__out_p1_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_m6801_cpu_device__in_p2_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_m6801_cpu_device__in_p2_cb(runtime, runtime.readIndex((members.m_in_port_func ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_port_func ?? 0), 1), "bind"));
    }
    function __deref_m6801_cpu_device__in_p2_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_m6801_cpu_device__out_p2_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_m6801_cpu_device__out_p2_cb(runtime, runtime.readIndex((members.m_out_port_func ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_port_func ?? 0), 1), "bind"));
    }
    function __deref_m6801_cpu_device__out_p2_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_m6801_cpu_device__in_p3_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_m6801_cpu_device__in_p3_cb(runtime, runtime.readIndex((members.m_in_port_func ?? 0), 2)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_port_func ?? 0), 2), "bind"));
    }
    function __deref_m6801_cpu_device__in_p3_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_m6801_cpu_device__out_p3_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_m6801_cpu_device__out_p3_cb(runtime, runtime.readIndex((members.m_out_port_func ?? 0), 2)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_port_func ?? 0), 2), "bind"));
    }
    function __deref_m6801_cpu_device__out_p3_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_m6801_cpu_device__in_p4_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_m6801_cpu_device__in_p4_cb(runtime, runtime.readIndex((members.m_in_port_func ?? 0), 3)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_port_func ?? 0), 3), "bind"));
    }
    function __deref_m6801_cpu_device__in_p4_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_m6801_cpu_device__out_p4_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_m6801_cpu_device__out_p4_cb(runtime, runtime.readIndex((members.m_out_port_func ?? 0), 3)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_port_func ?? 0), 3), "bind"));
    }
    function __deref_m6801_cpu_device__out_p4_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_m6801_cpu_device__in_p1_override_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        h_m_port_ddr_override[0] = mask;
    }
    function method_m6801_cpu_device__in_p2_override_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        h_m_port_ddr_override[1] = mask;
    }
    function method_m6801_cpu_device__in_p3_override_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        h_m_port_ddr_override[2] = mask;
    }
    function method_m6801_cpu_device__in_p4_override_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        h_m_port_ddr_override[3] = mask;
    }
    function method_m6801_cpu_device__out_sc2_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_m6801_cpu_device__out_sc2_cb(runtime, members.m_out_sc2_func), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_sc2_func, "bind"));
    }
    function __deref_m6801_cpu_device__out_sc2_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_m6801_cpu_device__out_ser_tx_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_m6801_cpu_device__out_ser_tx_cb(runtime, members.m_out_sertx_func), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_out_sertx_func, "bind"));
    }
    function __deref_m6801_cpu_device__out_ser_tx_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_m6801_cpu_device__nvram_set_battery(runtime, state) {
        const members = runtime.members;
        members.m_nvram_battery = ((((state) ? 1 : 0)) ? 1 : 0);
    }
    function method_m6801_cpu_device__nvram_set_default_value(runtime, val) {
        const members = runtime.members;
        val = ((val) & 0xff);
        members.m_nvram_defval = ((val) & 0xff);
    }
    function method_m6801_cpu_device__standby_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_m6801_cpu_device__standby_cb(runtime, members.m_standby_func), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_standby_func, "bind"));
    }
    function __deref_m6801_cpu_device__standby_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_m6801_cpu_device__standby(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["suspended"];
        return (((((__L0 ? __L0(64) : runtime.macro("suspended", 64))) ? (1) : (0))) | 0);
    }
    function method_m6801_cpu_device__execute_clocks_to_cycles(runtime, clocks) {
        const members = runtime.members;
        return runtime.wide("/", runtime.wide("-", runtime.wide("+", clocks, 4), 1), 4);
    }
    function method_m6801_cpu_device__execute_cycles_to_clocks(runtime, cycles) {
        const members = runtime.members;
        return runtime.wide("*", cycles, 4);
    }
    function method_m6801_cpu_device__execute_input_edge_triggered(runtime, inputnum) {
        const members = runtime.members;
        return (((method_m6800_cpu_device__execute_input_edge_triggered(runtime, inputnum)) || (((Number(inputnum) === Number(3)) ? 1 : 0))) ? 1 : 0);
    }
    function method_m6801_cpu_device__set_rmcr(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["cycles_to_attotime"];
        data = ((data) & 0xff);
        if (((((members.m_rmcr ?? 0)) === (data)) ? 1 : 0)) {
            return;
        }
        members.m_rmcr = ((data) & 0xff);
        switch (runtime.shiftRight((((members.m_rmcr ?? 0)) & (12)), 2)) {
            case 0:
                {
                    0;
                    method_reset_sci_timer(runtime);
                    members.m_use_ext_serclock = ((0) ? 1 : 0);
                    break;
                }
            case 3:
                {
                    0;
                    method_reset_sci_timer(runtime);
                    members.m_use_ext_serclock = ((1) ? 1 : 0);
                    break;
                }
            case 1:
            case 2:
                {
                    let divisor = (((__mame_table_2[((((((members.m_rmcr ?? 0)) & (3))) % 4) + 4) % 4] ?? 0)) | 0);
                    let period = (__L0 ? __L0(divisor) : runtime.macro("cycles_to_attotime", divisor));
                    0;
                    (__deref_m6801_cpu_device__set_rmcr(runtime, members.m_sci_timer).adjust?.(period, 0, period) ?? 0);
                    members.m_use_ext_serclock = ((0) ? 1 : 0);
                    break;
                }
        }
    }
    function __deref_m6801_cpu_device__set_rmcr(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_p2_ddr_2bit_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["hd6301_cpu_device::p2_ddr_w"];
        data = ((data) & 0xff);
        (__L0 ? __L0((((((((data) >>> (1)) & 1)) ? (254) : (0))) | (((data) & (1))))) : runtime.macro("hd6301_cpu_device::p2_ddr_w", (((((((data) >>> (1)) & 1)) ? (254) : (0))) | (((data) & (1))))));
    }
    function method_p3_ddr_1bit_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["hd6301_cpu_device::p3_ddr_w"];
        data = ((data) & 0xff);
        (__L0 ? __L0((((((data) >>> (0)) & 1)) ? (255) : (0))) : runtime.macro("hd6301_cpu_device::p3_ddr_w", (((((data) >>> (0)) & 1)) ? (255) : (0))));
    }
    function method_m6801_cpu_device__p3_data_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        const h_m_port_ddr_override = members.m_port_ddr_override ?? 0;
        const h_m_port_data = members.m_port_data ?? 0;
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            if ((members.m_pending_isf_clear ?? 0)) {
                0;
                members.m_p3csr = ((((members.m_p3csr) & (-129))) & 0xff);
                members.m_pending_isf_clear = ((0) ? 1 : 0);
            }
            if ((((((members.m_p3csr ?? 0)) & (16))) ? 0 : 1)) {
                method_set_os3(runtime, 1);
            }
        }
        let data = ((0) & 0xff);
        let ddr = ((((h_m_port_ddr[2]) & ((~h_m_port_ddr_override[2])))) & 0xff);
        if (((((((members.m_p3csr ?? 0)) & (8))) || ((((ddr) === (255)) ? 1 : 0))) ? 1 : 0)) {
            data = ((h_m_port_data[2]) & 0xff);
        }
        else {
            data = ((((((runtime.readIndex((members.m_in_port_func ?? 0), 2)()) & ((~ddr)))) | (((h_m_port_data[2]) & (ddr))))) & 0xff);
        }
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            members.m_port3_latched = ((0) | 0);
            if ((((((members.m_p3csr ?? 0)) & (16))) ? 0 : 1)) {
                method_set_os3(runtime, 0);
            }
        }
        return ((data) & 0xff);
    }
    function method_m6801_cpu_device__p3_data_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_port_data = members.m_port_data ?? 0;
        const h_m_port_ddr = members.m_port_ddr ?? 0;
        0;
        if ((members.m_pending_isf_clear ?? 0)) {
            0;
            members.m_p3csr = ((((members.m_p3csr) & (-129))) & 0xff);
            members.m_pending_isf_clear = ((0) ? 1 : 0);
        }
        if ((((members.m_p3csr ?? 0)) & (16))) {
            method_set_os3(runtime, 1);
        }
        h_m_port_data[2] = data;
        runtime.readIndex((members.m_out_port_func ?? 0), 2)(0, ((((h_m_port_data[2]) & (h_m_port_ddr[2]))) | (((h_m_port_ddr[2]) ^ (255)))), h_m_port_ddr[2]);
        if ((((members.m_p3csr ?? 0)) & (16))) {
            method_set_os3(runtime, 0);
        }
    }
    function method_p5_data_r(runtime) {
        const members = runtime.members;
        const h_m_portx_ddr = members.m_portx_ddr ?? 0;
        const h_m_portx_ddr_override = members.m_portx_ddr_override ?? 0;
        const h_m_portx_data = members.m_portx_data ?? 0;
        const h_m_irq_state = members.m_irq_state ?? 0;
        let ddr = ((((h_m_portx_ddr[0]) & ((~h_m_portx_ddr_override[0])))) & 0xff);
        if ((((ddr) === (255)) ? 1 : 0)) {
            return ((h_m_portx_data[0]) & 0xff);
        }
        else {
            let data = ((method_hd6301x_cpu_device__p5_data_r(runtime)) & 0xff);
            if (h_m_irq_state[2]) {
                data = ((((data) | (16))) & 0xff);
            }
            return ((((((data) & ((~ddr)))) | (((h_m_portx_data[0]) & (ddr))))) & 0xff);
        }
    }
    function method_hd6301x_cpu_device__p5_data_r(runtime) {
        const members = runtime.members;
        const h_m_irq_state = members.m_irq_state ?? 0;
        let data = ((runtime.readIndex((members.m_in_portx_func ?? 0), 0)()) & 0xff);
        if (h_m_irq_state[0]) {
            data = ((((data) & (254))) & 0xff);
        }
        if (h_m_irq_state[4]) {
            data = ((((data) & (253))) & 0xff);
        }
        return ((data) & 0xff);
    }
    function method_p6_ddr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_portx_ddr = members.m_portx_ddr ?? 0;
        const h_m_portx_data = members.m_portx_data ?? 0;
        0;
        if ((((h_m_portx_ddr[1]) !== (data)) ? 1 : 0)) {
            h_m_portx_ddr[1] = data;
            runtime.readIndex((members.m_out_portx_func ?? 0), 1)(0, ((((h_m_portx_data[1]) & (h_m_portx_ddr[1]))) | (((h_m_portx_ddr[1]) ^ (255)))), h_m_portx_ddr[1]);
        }
    }
    function method_p6_data_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            method_clear_pending_isf(runtime);
        }
        return ((method_hd6301x_cpu_device__p6_data_r(runtime)) & 0xff);
    }
    function method_clear_pending_isf(runtime) {
        const members = runtime.members;
        if ((members.m_pending_isf_clear ?? 0)) {
            members.m_p6csr = ((((members.m_p6csr) & (127))) & 0xff);
            members.m_pending_isf_clear = ((0) ? 1 : 0);
        }
    }
    function method_hd6301x_cpu_device__p6_data_r(runtime) {
        const members = runtime.members;
        const h_m_portx_ddr = members.m_portx_ddr ?? 0;
        const h_m_portx_ddr_override = members.m_portx_ddr_override ?? 0;
        const h_m_portx_data = members.m_portx_data ?? 0;
        let ddr = ((((h_m_portx_ddr[1]) & ((~h_m_portx_ddr_override[1])))) & 0xff);
        if ((((ddr) === (255)) ? 1 : 0)) {
            return ((h_m_portx_data[1]) & 0xff);
        }
        else {
            return ((((((runtime.readIndex((members.m_in_portx_func ?? 0), 1)()) & ((~ddr)))) | (((h_m_portx_data[1]) & (ddr))))) & 0xff);
        }
    }
    function method_p6_data_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_clear_pending_isf(runtime);
        method_hd6301x_cpu_device__p6_data_w(runtime, data);
    }
    function method_hd6301x_cpu_device__p6_data_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_portx_data = members.m_portx_data ?? 0;
        const h_m_portx_ddr = members.m_portx_ddr ?? 0;
        0;
        h_m_portx_data[1] = data;
        runtime.readIndex((members.m_out_portx_func ?? 0), 1)(0, ((((h_m_portx_data[1]) & (h_m_portx_ddr[1]))) | (((h_m_portx_ddr[1]) ^ (255)))), h_m_portx_ddr[1]);
    }
    function method_p7_data_r(runtime) {
        const members = runtime.members;
        const h_m_portx_data = members.m_portx_data ?? 0;
        return ((((224) | (h_m_portx_data[2]))) & 0xff);
    }
    function method_p7_data_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_portx_data = members.m_portx_data ?? 0;
        data = ((((data) & (31))) & 0xff);
        0;
        h_m_portx_data[2] = data;
        runtime.readIndex((members.m_out_portx_func ?? 0), 2)(0, h_m_portx_data[2], 31);
    }
    function method_tcsr2_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            members.m_pending_tcsr = ((((members.m_pending_tcsr) & (-193))) & 0xff);
            members.m_pending_tcsr2 = ((0) & 0xff);
        }
        return (((((((members.m_tcsr2 ?? 0)) | ((((members.m_tcsr ?? 0)) & (192))))) | (16))) & 0xff);
    }
    function method_tcsr2_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        0;
        data = ((((data) & (15))) & 0xff);
        members.m_tcsr2 = ((((data) | ((((members.m_tcsr2 ?? 0)) & (32))))) & 0xff);
        members.m_pending_tcsr2 = ((((members.m_pending_tcsr2) & ((members.m_tcsr2 ?? 0)))) & 0xff);
        method_check_irq2(runtime);
    }
    function method_ocr2h_r(runtime) {
        const members = runtime.members;
        const h_m_output_compare = members.m_output_compare ?? 0;
        return ((h_m_output_compare[1].b.h) & 0xff);
    }
    function method_ocr2l_r(runtime) {
        const members = runtime.members;
        const h_m_output_compare = members.m_output_compare ?? 0;
        return ((h_m_output_compare[1].b.l) & 0xff);
    }
    function method_ocr2h_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_output_compare = members.m_output_compare ?? 0;
        0;
        if ((((((members.m_pending_tcsr2 ?? 0)) & (32))) ? 0 : 1)) {
            members.m_tcsr2 = ((((members.m_tcsr2) & (-33))) & 0xff);
        }
        if ((((h_m_output_compare[1].b.h) !== (data)) ? 1 : 0)) {
            h_m_output_compare[1].b.h = ((data) & 0xff);
            method_modified_counters(runtime);
        }
    }
    function method_ocr2l_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_output_compare = members.m_output_compare ?? 0;
        0;
        if ((((((members.m_pending_tcsr2 ?? 0)) & (32))) ? 0 : 1)) {
            members.m_tcsr2 = ((((members.m_tcsr2) & (-33))) & 0xff);
        }
        if ((((h_m_output_compare[1].b.l) !== (data)) ? 1 : 0)) {
            h_m_output_compare[1].b.l = ((data) & 0xff);
            method_modified_counters(runtime);
        }
    }
    function method_t2cnt_r(runtime) {
        const members = runtime.members;
        return (((members.m_t2cnt ?? 0)) & 0xff);
    }
    function method_t2cnt_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_t2cnt = ((data) & 0xff);
        members.m_t2cnt_written = ((1) ? 1 : 0);
    }
    function method_tconr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_tconr = ((data) & 0xff);
    }
    function method_tcsr3_r(runtime) {
        const members = runtime.members;
        return (((members.m_tcsr3 ?? 0)) & 0xff);
    }
    function method_tcsr3_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let tout3_last_enable = ((((Number((((members.m_tcsr3 ?? 0)) & (12))) !== Number(0)) ? 1 : 0)) & 0xff);
        members.m_tcsr3 = ((((data) & (((95) | ((((members.m_tcsr3 ?? 0)) & (128))))))) & 0xff);
        if (((((members.m_tout3 ?? 0)) && ((((((data) >>> (4)) & 1)) ? 0 : 1))) ? 1 : 0)) {
            members.m_tout3 = ((0) ? 1 : 0);
            method_write_port2(runtime);
        }
        else {
            if (((tout3_last_enable) ? (((Number(((data) & (12))) === Number(0)) ? 1 : 0)) : (((Number(((data) & (12))) !== Number(0)) ? 1 : 0)))) {
                members.m_port2_written = ((1) ? 1 : 0);
                method_write_port2(runtime);
            }
        }
        method_check_irq2(runtime);
    }
    function method_m6801_cpu_device__rcr_r(runtime) {
        const members = runtime.members;
        return (((((members.m_ram_ctrl ?? 0)) | (63))) & 0xff);
    }
    function method_in_p5_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_in_p5_cb(runtime, runtime.readIndex((members.m_in_portx_func ?? 0), 0)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_portx_func ?? 0), 0), "bind"));
    }
    function __deref_in_p5_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_out_p5_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_p5_cb(runtime, runtime.readIndex((members.m_out_portx_func ?? 0), 0)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_portx_func ?? 0), 0), "bind"));
    }
    function __deref_out_p5_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_in_p6_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_in_p6_cb(runtime, runtime.readIndex((members.m_in_portx_func ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_portx_func ?? 0), 1), "bind"));
    }
    function __deref_in_p6_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_out_p6_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_p6_cb(runtime, runtime.readIndex((members.m_out_portx_func ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_portx_func ?? 0), 1), "bind"));
    }
    function __deref_out_p6_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_out_p7_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_out_p7_cb(runtime, runtime.readIndex((members.m_out_portx_func ?? 0), 2)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_portx_func ?? 0), 2), "bind"));
    }
    function __deref_out_p7_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_in_p5_override_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        const h_m_portx_ddr_override = members.m_portx_ddr_override ?? 0;
        h_m_portx_ddr_override[0] = mask;
    }
    function method_in_p6_override_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        const h_m_portx_ddr_override = members.m_portx_ddr_override ?? 0;
        h_m_portx_ddr_override[1] = mask;
    }
    function method_hd6301x_cpu_device__in_p5_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_hd6301x_cpu_device__in_p5_cb(runtime, runtime.readIndex((members.m_in_portx_func ?? 0), 0)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_portx_func ?? 0), 0), "bind"));
    }
    function __deref_hd6301x_cpu_device__in_p5_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_hd6301x_cpu_device__out_p5_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_hd6301x_cpu_device__out_p5_cb(runtime, runtime.readIndex((members.m_out_portx_func ?? 0), 0)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_portx_func ?? 0), 0), "bind"));
    }
    function __deref_hd6301x_cpu_device__out_p5_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_hd6301x_cpu_device__in_p6_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_hd6301x_cpu_device__in_p6_cb(runtime, runtime.readIndex((members.m_in_portx_func ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_in_portx_func ?? 0), 1), "bind"));
    }
    function __deref_hd6301x_cpu_device__in_p6_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_hd6301x_cpu_device__out_p6_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_hd6301x_cpu_device__out_p6_cb(runtime, runtime.readIndex((members.m_out_portx_func ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_portx_func ?? 0), 1), "bind"));
    }
    function __deref_hd6301x_cpu_device__out_p6_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_hd6301x_cpu_device__out_p7_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_hd6301x_cpu_device__out_p7_cb(runtime, runtime.readIndex((members.m_out_portx_func ?? 0), 2)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_out_portx_func ?? 0), 2), "bind"));
    }
    function __deref_hd6301x_cpu_device__out_p7_cb(runtime, p) {
        if (p !== null && typeof p === 'object') {
            if (p.generatedPointer === true) {
                if (p.target === undefined) {
                    const read = p.source[p.offset];
                    if (read !== undefined && read !== null)
                        return read;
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
    function method_hd6301x_cpu_device__in_p5_override_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        const h_m_portx_ddr_override = members.m_portx_ddr_override ?? 0;
        h_m_portx_ddr_override[0] = mask;
    }
    function method_hd6301x_cpu_device__in_p6_override_mask(runtime, mask) {
        const members = runtime.members;
        mask = ((mask) & 0xff);
        const h_m_portx_ddr_override = members.m_portx_ddr_override ?? 0;
        h_m_portx_ddr_override[1] = mask;
    }
    function method_p1_ddr_1bit_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["hd6301_cpu_device::p1_ddr_w"];
        data = ((data) & 0xff);
        (__L0 ? __L0((((((data) >>> (0)) & 1)) ? (255) : (0))) : runtime.macro("hd6301_cpu_device::p1_ddr_w", (((((data) >>> (0)) & 1)) ? (255) : (0))));
    }
    function method_p5_ddr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_portx_ddr = members.m_portx_ddr ?? 0;
        const h_m_portx_data = members.m_portx_data ?? 0;
        0;
        if ((((h_m_portx_ddr[0]) !== (data)) ? 1 : 0)) {
            h_m_portx_ddr[0] = data;
            runtime.readIndex((members.m_out_portx_func ?? 0), 0)(0, ((((h_m_portx_data[0]) & (h_m_portx_ddr[0]))) | (((h_m_portx_ddr[0]) ^ (255)))), h_m_portx_ddr[0]);
        }
    }
    function method_p5_data_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_portx_data = members.m_portx_data ?? 0;
        const h_m_portx_ddr = members.m_portx_ddr ?? 0;
        0;
        h_m_portx_data[0] = data;
        runtime.readIndex((members.m_out_portx_func ?? 0), 0)(0, ((((h_m_portx_data[0]) & (h_m_portx_ddr[0]))) | (((h_m_portx_ddr[0]) ^ (255)))), h_m_portx_ddr[0]);
    }
    function method_p6_csr_r(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
        if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
            members.m_pending_isf_clear = ((1) ? 1 : 0);
        }
        return (((((members.m_p6csr ?? 0)) | (7))) & 0xff);
    }
    function method_p6_csr_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        0;
        members.m_p6csr = (((((((members.m_p6csr ?? 0)) & (128))) | (((data) & (127))))) & 0xff);
        method_check_irq2(runtime);
    }
    function method_hd6301x_cpu_device__rcr_r(runtime) {
        const members = runtime.members;
        return (((((members.m_ram_ctrl ?? 0)) | (48))) & 0xff);
    }
    function method___state_read_0(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        return h_m_d.b.h;
    }
    function method___state_write_0(runtime, value) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.h = ((value) & 0xff);
    }
    function method___state_read_1(runtime) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        return h_m_d.b.l;
    }
    function method___state_write_1(runtime, value) {
        const members = runtime.members;
        const h_m_d = members.m_d ?? 0;
        h_m_d.b.l = ((value) & 0xff);
    }
    function method___state_read_2(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        return h_m_pc.w.l;
    }
    function method___state_write_2(runtime, value) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        h_m_pc.w.l = ((value) & 0xffff);
    }
    function method___state_read_3(runtime) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        return h_m_s.w.l;
    }
    function method___state_write_3(runtime, value) {
        const members = runtime.members;
        const h_m_s = members.m_s ?? 0;
        h_m_s.w.l = ((value) & 0xffff);
    }
    function method___state_read_4(runtime) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        return h_m_x.w.l;
    }
    function method___state_write_4(runtime, value) {
        const members = runtime.members;
        const h_m_x = members.m_x ?? 0;
        h_m_x.w.l = ((value) & 0xffff);
    }
    function method___state_read_5(runtime) {
        const members = runtime.members;
        return (members.m_cc ?? 0);
    }
    function method___state_write_5(runtime, value) {
        const members = runtime.members;
        members.m_cc = ((value) & 0xff);
    }
    function method___state_read_6(runtime) {
        const members = runtime.members;
        return (members.m_wai_state ?? 0);
    }
    function method___state_write_6(runtime, value) {
        const members = runtime.members;
        members.m_wai_state = ((value) & 0xff);
    }
    function method___state_read_7(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        return h_m_pc.w.l;
    }
    function method___state_write_7(runtime, value) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        h_m_pc.w.l = ((value) & 0xffff);
    }
    function method___state_read_8(runtime) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        return h_m_pc.w.l;
    }
    function method___state_write_8(runtime, value) {
        const members = runtime.members;
        const h_m_pc = members.m_pc ?? 0;
        h_m_pc.w.l = ((value) & 0xffff);
    }
    function method___state_read_9(runtime) {
        const members = runtime.members;
        return (members.m_cc ?? 0);
    }
    function method___state_write_9(runtime, value) {
        const members = runtime.members;
        members.m_cc = ((value) & 0xff);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "execute_min_cycles": method_execute_min_cycles,
        "execute_max_cycles": method_execute_max_cycles,
        "execute_input_edge_triggered": method_execute_input_edge_triggered,
        "m6800_cpu_device::execute_input_edge_triggered": method_m6800_cpu_device__execute_input_edge_triggered,
        "trap": method_trap,
        "take_trap": method_take_trap,
        "enter_interrupt": method_enter_interrupt,
        "RM16": method_RM16,
        "increment_counter": method_increment_counter,
        "m6800_cpu_device::increment_counter": method_m6800_cpu_device__increment_counter,
        "increment_t2cnt": method_increment_t2cnt,
        "write_port2": method_write_port2,
        "sci_clock_internal": method_sci_clock_internal,
        "sci_tick": method_sci_tick,
        "serial_transmit": method_serial_transmit,
        "check_irq_lines": method_check_irq_lines,
        "check_irq1_enabled": method_check_irq1_enabled,
        "m6800_cpu_device::check_irq1_enabled": method_m6800_cpu_device__check_irq1_enabled,
        "check_irq2": method_check_irq2,
        "take_irq2": method_take_irq2,
        "hd6301x_cpu_device::check_irq2": method_hd6301x_cpu_device__check_irq2,
        "check_irq2_ici": method_check_irq2_ici,
        "check_irq2_oci": method_check_irq2_oci,
        "check_irq2_toi": method_check_irq2_toi,
        "check_irq2_sci": method_check_irq2_sci,
        "serial_receive": method_serial_receive,
        "m6801_rx": method_m6801_rx,
        "check_timer_event": method_check_timer_event,
        "set_timer_event": method_set_timer_event,
        "m6801_cpu_device::set_timer_event": method_m6801_cpu_device__set_timer_event,
        "nop": method_nop,
        "lsrd": method_lsrd,
        "asld": method_asld,
        "tap": method_tap,
        "execute_one": method_execute_one,
        "tpa": method_tpa,
        "inx": method_inx,
        "dex": method_dex,
        "clv": method_clv,
        "sev": method_sev,
        "clc": method_clc,
        "sec": method_sec,
        "cli": method_cli,
        "sei": method_sei,
        "sba": method_sba,
        "cba": method_cba,
        "undoc1": method_undoc1,
        "undoc2": method_undoc2,
        "tab": method_tab,
        "tba": method_tba,
        "xgdx": method_xgdx,
        "daa": method_daa,
        "slp": method_slp,
        "eat_cycles": method_eat_cycles,
        "m6801_cpu_device::eat_cycles": method_m6801_cpu_device__eat_cycles,
        "aba": method_aba,
        "bra": method_bra,
        "brn": method_brn,
        "bhi": method_bhi,
        "bls": method_bls,
        "bcc": method_bcc,
        "bcs": method_bcs,
        "bne": method_bne,
        "beq": method_beq,
        "bvc": method_bvc,
        "bvs": method_bvs,
        "bpl": method_bpl,
        "bmi": method_bmi,
        "bge": method_bge,
        "blt": method_blt,
        "bgt": method_bgt,
        "ble": method_ble,
        "tsx": method_tsx,
        "ins": method_ins,
        "pula": method_pula,
        "pulb": method_pulb,
        "des": method_des,
        "txs": method_txs,
        "psha": method_psha,
        "pshb": method_pshb,
        "pulx": method_pulx,
        "rts": method_rts,
        "abx": method_abx,
        "rti": method_rti,
        "pshx": method_pshx,
        "mul": method_mul,
        "wai": method_wai,
        "swi": method_swi,
        "nega": method_nega,
        "coma": method_coma,
        "lsra": method_lsra,
        "rora": method_rora,
        "asra": method_asra,
        "asla": method_asla,
        "rola": method_rola,
        "deca": method_deca,
        "inca": method_inca,
        "tsta": method_tsta,
        "clra": method_clra,
        "negb": method_negb,
        "comb": method_comb,
        "lsrb": method_lsrb,
        "rorb": method_rorb,
        "asrb": method_asrb,
        "aslb": method_aslb,
        "rolb": method_rolb,
        "decb": method_decb,
        "incb": method_incb,
        "tstb": method_tstb,
        "clrb": method_clrb,
        "neg_ix": method_neg_ix,
        "aim_ix": method_aim_ix,
        "oim_ix": method_oim_ix,
        "com_ix": method_com_ix,
        "lsr_ix": method_lsr_ix,
        "eim_ix": method_eim_ix,
        "ror_ix": method_ror_ix,
        "asr_ix": method_asr_ix,
        "asl_ix": method_asl_ix,
        "rol_ix": method_rol_ix,
        "dec_ix": method_dec_ix,
        "tim_ix": method_tim_ix,
        "inc_ix": method_inc_ix,
        "tst_ix": method_tst_ix,
        "jmp_ix": method_jmp_ix,
        "clr_ix": method_clr_ix,
        "neg_ex": method_neg_ex,
        "aim_di": method_aim_di,
        "oim_di": method_oim_di,
        "com_ex": method_com_ex,
        "lsr_ex": method_lsr_ex,
        "eim_di": method_eim_di,
        "ror_ex": method_ror_ex,
        "asr_ex": method_asr_ex,
        "asl_ex": method_asl_ex,
        "rol_ex": method_rol_ex,
        "dec_ex": method_dec_ex,
        "tim_di": method_tim_di,
        "inc_ex": method_inc_ex,
        "tst_ex": method_tst_ex,
        "jmp_ex": method_jmp_ex,
        "clr_ex": method_clr_ex,
        "suba_im": method_suba_im,
        "cmpa_im": method_cmpa_im,
        "sbca_im": method_sbca_im,
        "subd_im": method_subd_im,
        "anda_im": method_anda_im,
        "bita_im": method_bita_im,
        "lda_im": method_lda_im,
        "eora_im": method_eora_im,
        "adca_im": method_adca_im,
        "ora_im": method_ora_im,
        "adda_im": method_adda_im,
        "cpx_im": method_cpx_im,
        "bsr": method_bsr,
        "lds_im": method_lds_im,
        "suba_di": method_suba_di,
        "cmpa_di": method_cmpa_di,
        "sbca_di": method_sbca_di,
        "subd_di": method_subd_di,
        "anda_di": method_anda_di,
        "bita_di": method_bita_di,
        "lda_di": method_lda_di,
        "sta_di": method_sta_di,
        "eora_di": method_eora_di,
        "adca_di": method_adca_di,
        "ora_di": method_ora_di,
        "adda_di": method_adda_di,
        "cpx_di": method_cpx_di,
        "jsr_di": method_jsr_di,
        "lds_di": method_lds_di,
        "sts_di": method_sts_di,
        "WM16": method_WM16,
        "suba_ix": method_suba_ix,
        "cmpa_ix": method_cmpa_ix,
        "sbca_ix": method_sbca_ix,
        "subd_ix": method_subd_ix,
        "anda_ix": method_anda_ix,
        "bita_ix": method_bita_ix,
        "lda_ix": method_lda_ix,
        "sta_ix": method_sta_ix,
        "eora_ix": method_eora_ix,
        "adca_ix": method_adca_ix,
        "ora_ix": method_ora_ix,
        "adda_ix": method_adda_ix,
        "cpx_ix": method_cpx_ix,
        "jsr_ix": method_jsr_ix,
        "lds_ix": method_lds_ix,
        "sts_ix": method_sts_ix,
        "suba_ex": method_suba_ex,
        "cmpa_ex": method_cmpa_ex,
        "sbca_ex": method_sbca_ex,
        "subd_ex": method_subd_ex,
        "anda_ex": method_anda_ex,
        "bita_ex": method_bita_ex,
        "lda_ex": method_lda_ex,
        "sta_ex": method_sta_ex,
        "eora_ex": method_eora_ex,
        "adca_ex": method_adca_ex,
        "ora_ex": method_ora_ex,
        "adda_ex": method_adda_ex,
        "cpx_ex": method_cpx_ex,
        "jsr_ex": method_jsr_ex,
        "lds_ex": method_lds_ex,
        "sts_ex": method_sts_ex,
        "subb_im": method_subb_im,
        "cmpb_im": method_cmpb_im,
        "sbcb_im": method_sbcb_im,
        "addd_im": method_addd_im,
        "andb_im": method_andb_im,
        "bitb_im": method_bitb_im,
        "ldb_im": method_ldb_im,
        "eorb_im": method_eorb_im,
        "adcb_im": method_adcb_im,
        "orb_im": method_orb_im,
        "addb_im": method_addb_im,
        "ldd_im": method_ldd_im,
        "ldx_im": method_ldx_im,
        "subb_di": method_subb_di,
        "cmpb_di": method_cmpb_di,
        "sbcb_di": method_sbcb_di,
        "addd_di": method_addd_di,
        "andb_di": method_andb_di,
        "bitb_di": method_bitb_di,
        "ldb_di": method_ldb_di,
        "stb_di": method_stb_di,
        "eorb_di": method_eorb_di,
        "adcb_di": method_adcb_di,
        "orb_di": method_orb_di,
        "addb_di": method_addb_di,
        "ldd_di": method_ldd_di,
        "std_di": method_std_di,
        "ldx_di": method_ldx_di,
        "stx_di": method_stx_di,
        "subb_ix": method_subb_ix,
        "cmpb_ix": method_cmpb_ix,
        "sbcb_ix": method_sbcb_ix,
        "addd_ix": method_addd_ix,
        "andb_ix": method_andb_ix,
        "bitb_ix": method_bitb_ix,
        "ldb_ix": method_ldb_ix,
        "stb_ix": method_stb_ix,
        "eorb_ix": method_eorb_ix,
        "adcb_ix": method_adcb_ix,
        "orb_ix": method_orb_ix,
        "addb_ix": method_addb_ix,
        "ldd_ix": method_ldd_ix,
        "std_ix": method_std_ix,
        "ldx_ix": method_ldx_ix,
        "stx_ix": method_stx_ix,
        "subb_ex": method_subb_ex,
        "cmpb_ex": method_cmpb_ex,
        "sbcb_ex": method_sbcb_ex,
        "addd_ex": method_addd_ex,
        "andb_ex": method_andb_ex,
        "bitb_ex": method_bitb_ex,
        "ldb_ex": method_ldb_ex,
        "stb_ex": method_stb_ex,
        "eorb_ex": method_eorb_ex,
        "adcb_ex": method_adcb_ex,
        "orb_ex": method_orb_ex,
        "addb_ex": method_addb_ex,
        "ldd_ex": method_ldd_ex,
        "std_ex": method_std_ex,
        "ldx_ex": method_ldx_ex,
        "stx_ex": method_stx_ex,
        "execute_set_input": method_execute_set_input,
        "m6801_cpu_device::execute_set_input": method_m6801_cpu_device__execute_set_input,
        "standby": method_standby,
        "m6800_cpu_device::execute_set_input": method_m6800_cpu_device__execute_set_input,
        "execute_run": method_execute_run,
        "cleanup_counters": method_cleanup_counters,
        "m6801_cpu_device::cleanup_counters": method_m6801_cpu_device__cleanup_counters,
        "m6800_cpu_device::execute_min_cycles": method_m6800_cpu_device__execute_min_cycles,
        "m6800_cpu_device::execute_max_cycles": method_m6800_cpu_device__execute_max_cycles,
        "set_rmcr": method_set_rmcr,
        "reset_sci_timer": method_reset_sci_timer,
        "p1_ddr_w": method_p1_ddr_w,
        "p1_data_r": method_p1_data_r,
        "p1_data_w": method_p1_data_w,
        "p2_ddr_w": method_p2_ddr_w,
        "p2_data_r": method_p2_data_r,
        "p2_data_w": method_p2_data_w,
        "set_os3": method_set_os3,
        "p3_ddr_w": method_p3_ddr_w,
        "p3_data_r": method_p3_data_r,
        "p3_data_w": method_p3_data_w,
        "p3_csr_r": method_p3_csr_r,
        "p3_csr_w": method_p3_csr_w,
        "p4_ddr_w": method_p4_ddr_w,
        "p4_data_r": method_p4_data_r,
        "p4_data_w": method_p4_data_w,
        "tcsr_r": method_tcsr_r,
        "tcsr_w": method_tcsr_w,
        "ch_r": method_ch_r,
        "cl_r": method_cl_r,
        "ch_w": method_ch_w,
        "modified_counters": method_modified_counters,
        "cl_w": method_cl_w,
        "ocrh_r": method_ocrh_r,
        "ocrl_r": method_ocrl_r,
        "ocrh_w": method_ocrh_w,
        "ocrl_w": method_ocrl_w,
        "icrh_r": method_icrh_r,
        "icrl_r": method_icrl_r,
        "sci_rmcr_r": method_sci_rmcr_r,
        "sci_rmcr_w": method_sci_rmcr_w,
        "sci_trcsr_r": method_sci_trcsr_r,
        "sci_trcsr_w": method_sci_trcsr_w,
        "sci_rdr_r": method_sci_rdr_r,
        "sci_tdr_w": method_sci_tdr_w,
        "rcr_r": method_rcr_r,
        "rcr_w": method_rcr_w,
        "hd6301x_cpu_device::rcr_w": method_hd6301x_cpu_device__rcr_w,
        "m6801_cpu_device::rcr_w": method_m6801_cpu_device__rcr_w,
        "ff_r": method_ff_r,
        "in_p1_cb": method_in_p1_cb,
        "out_p1_cb": method_out_p1_cb,
        "in_p2_cb": method_in_p2_cb,
        "out_p2_cb": method_out_p2_cb,
        "in_p3_cb": method_in_p3_cb,
        "out_p3_cb": method_out_p3_cb,
        "in_p4_cb": method_in_p4_cb,
        "out_p4_cb": method_out_p4_cb,
        "in_p1_override_mask": method_in_p1_override_mask,
        "in_p2_override_mask": method_in_p2_override_mask,
        "in_p3_override_mask": method_in_p3_override_mask,
        "in_p4_override_mask": method_in_p4_override_mask,
        "out_sc2_cb": method_out_sc2_cb,
        "out_ser_tx_cb": method_out_ser_tx_cb,
        "nvram_set_battery": method_nvram_set_battery,
        "nvram_set_default_value": method_nvram_set_default_value,
        "standby_cb": method_standby_cb,
        "execute_clocks_to_cycles": method_execute_clocks_to_cycles,
        "execute_cycles_to_clocks": method_execute_cycles_to_clocks,
        "m6801_cpu_device::in_p1_cb": method_m6801_cpu_device__in_p1_cb,
        "m6801_cpu_device::out_p1_cb": method_m6801_cpu_device__out_p1_cb,
        "m6801_cpu_device::in_p2_cb": method_m6801_cpu_device__in_p2_cb,
        "m6801_cpu_device::out_p2_cb": method_m6801_cpu_device__out_p2_cb,
        "m6801_cpu_device::in_p3_cb": method_m6801_cpu_device__in_p3_cb,
        "m6801_cpu_device::out_p3_cb": method_m6801_cpu_device__out_p3_cb,
        "m6801_cpu_device::in_p4_cb": method_m6801_cpu_device__in_p4_cb,
        "m6801_cpu_device::out_p4_cb": method_m6801_cpu_device__out_p4_cb,
        "m6801_cpu_device::in_p1_override_mask": method_m6801_cpu_device__in_p1_override_mask,
        "m6801_cpu_device::in_p2_override_mask": method_m6801_cpu_device__in_p2_override_mask,
        "m6801_cpu_device::in_p3_override_mask": method_m6801_cpu_device__in_p3_override_mask,
        "m6801_cpu_device::in_p4_override_mask": method_m6801_cpu_device__in_p4_override_mask,
        "m6801_cpu_device::out_sc2_cb": method_m6801_cpu_device__out_sc2_cb,
        "m6801_cpu_device::out_ser_tx_cb": method_m6801_cpu_device__out_ser_tx_cb,
        "m6801_cpu_device::nvram_set_battery": method_m6801_cpu_device__nvram_set_battery,
        "m6801_cpu_device::nvram_set_default_value": method_m6801_cpu_device__nvram_set_default_value,
        "m6801_cpu_device::standby_cb": method_m6801_cpu_device__standby_cb,
        "m6801_cpu_device::standby": method_m6801_cpu_device__standby,
        "m6801_cpu_device::execute_clocks_to_cycles": method_m6801_cpu_device__execute_clocks_to_cycles,
        "m6801_cpu_device::execute_cycles_to_clocks": method_m6801_cpu_device__execute_cycles_to_clocks,
        "m6801_cpu_device::execute_input_edge_triggered": method_m6801_cpu_device__execute_input_edge_triggered,
        "m6801_cpu_device::set_rmcr": method_m6801_cpu_device__set_rmcr,
        "p2_ddr_2bit_w": method_p2_ddr_2bit_w,
        "p3_ddr_1bit_w": method_p3_ddr_1bit_w,
        "m6801_cpu_device::p3_data_r": method_m6801_cpu_device__p3_data_r,
        "m6801_cpu_device::p3_data_w": method_m6801_cpu_device__p3_data_w,
        "p5_data_r": method_p5_data_r,
        "hd6301x_cpu_device::p5_data_r": method_hd6301x_cpu_device__p5_data_r,
        "p6_ddr_w": method_p6_ddr_w,
        "p6_data_r": method_p6_data_r,
        "clear_pending_isf": method_clear_pending_isf,
        "hd6301x_cpu_device::p6_data_r": method_hd6301x_cpu_device__p6_data_r,
        "p6_data_w": method_p6_data_w,
        "hd6301x_cpu_device::p6_data_w": method_hd6301x_cpu_device__p6_data_w,
        "p7_data_r": method_p7_data_r,
        "p7_data_w": method_p7_data_w,
        "tcsr2_r": method_tcsr2_r,
        "tcsr2_w": method_tcsr2_w,
        "ocr2h_r": method_ocr2h_r,
        "ocr2l_r": method_ocr2l_r,
        "ocr2h_w": method_ocr2h_w,
        "ocr2l_w": method_ocr2l_w,
        "t2cnt_r": method_t2cnt_r,
        "t2cnt_w": method_t2cnt_w,
        "tconr_w": method_tconr_w,
        "tcsr3_r": method_tcsr3_r,
        "tcsr3_w": method_tcsr3_w,
        "m6801_cpu_device::rcr_r": method_m6801_cpu_device__rcr_r,
        "in_p5_cb": method_in_p5_cb,
        "out_p5_cb": method_out_p5_cb,
        "in_p6_cb": method_in_p6_cb,
        "out_p6_cb": method_out_p6_cb,
        "out_p7_cb": method_out_p7_cb,
        "in_p5_override_mask": method_in_p5_override_mask,
        "in_p6_override_mask": method_in_p6_override_mask,
        "hd6301x_cpu_device::in_p5_cb": method_hd6301x_cpu_device__in_p5_cb,
        "hd6301x_cpu_device::out_p5_cb": method_hd6301x_cpu_device__out_p5_cb,
        "hd6301x_cpu_device::in_p6_cb": method_hd6301x_cpu_device__in_p6_cb,
        "hd6301x_cpu_device::out_p6_cb": method_hd6301x_cpu_device__out_p6_cb,
        "hd6301x_cpu_device::out_p7_cb": method_hd6301x_cpu_device__out_p7_cb,
        "hd6301x_cpu_device::in_p5_override_mask": method_hd6301x_cpu_device__in_p5_override_mask,
        "hd6301x_cpu_device::in_p6_override_mask": method_hd6301x_cpu_device__in_p6_override_mask,
        "p1_ddr_1bit_w": method_p1_ddr_1bit_w,
        "p5_ddr_w": method_p5_ddr_w,
        "p5_data_w": method_p5_data_w,
        "p6_csr_r": method_p6_csr_r,
        "p6_csr_w": method_p6_csr_w,
        "hd6301x_cpu_device::rcr_r": method_hd6301x_cpu_device__rcr_r,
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
        "__state_write_9": method___state_write_9
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["CALL_METHOD", "PAIR_VALUE", "cycles_to_attotime", "hd6301_cpu_device::p1_ddr_w", "hd6301_cpu_device::p2_ddr_w", "hd6301_cpu_device::p3_ddr_w", "m_out_sc2_func", "m_out_sertx_func", "m_standby_func", "machine", "machine().side_effects_disabled", "standard_irq_callback", "suspend", "suspended"];
export const device = definition;
export default device;
