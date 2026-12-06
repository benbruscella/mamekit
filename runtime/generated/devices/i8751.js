import deviceData from './i8751.device.ir.json' with { type: 'json' };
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
    const __mame_table_0 = [1, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 2, 4, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
    const __mame_table_1 = [0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0];
    function method_psw_r(runtime) {
        const members = runtime.members;
        return (((members.m_psw ?? 0)) & 0xff);
    }
    function method_psw_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_psw = (((((((members.m_psw ?? 0)) & (1))) | (((data) & (254))))) & 0xff);
    }
    function method_acc_r(runtime) {
        const members = runtime.members;
        return (((members.m_acc ?? 0)) & 0xff);
    }
    function method_b_r(runtime) {
        const members = runtime.members;
        return (((members.m_b ?? 0)) & 0xff);
    }
    function method_b_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_b = ((data) & 0xff);
    }
    function method_sp_r(runtime) {
        const members = runtime.members;
        return (((members.m_sp ?? 0)) & 0xff);
    }
    function method_sp_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_sp = ((data) & 0xff);
    }
    function method_dptr_r(runtime, offset) {
        const members = runtime.members;
        return (((((members.m_dptr ?? 0)) >>> (((offset) * (8))))) & 0xff);
    }
    function method_dptr_w(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_dptr = (((((((members.m_dptr ?? 0)) & ((~((255) << (((offset) * (8)))))))) | (((data) << (((offset) * (8))))))) & 0xffff);
    }
    function method_pcon_r(runtime) {
        const members = runtime.members;
        return (((members.m_pcon ?? 0)) & 0xff);
    }
    function method_pcon_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_pcon = ((data) & 0xff);
    }
    function method_tcon_r(runtime) {
        const members = runtime.members;
        return (((members.m_tcon ?? 0)) & 0xff);
    }
    function method_tcon_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_tcon = ((data) & 0xff);
    }
    function method_tmod_r(runtime) {
        const members = runtime.members;
        return (((members.m_tmod ?? 0)) & 0xff);
    }
    function method_tmod_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_tmod = ((data) & 0xff);
    }
    function method_scon_r(runtime) {
        const members = runtime.members;
        return (((members.m_scon ?? 0)) & 0xff);
    }
    function method_scon_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_uart = members.m_uart ?? 0;
        let old = (((members.m_scon ?? 0)) & 0xff);
        members.m_scon = ((data) & 0xff);
        if (((((((((old) >>> (4)) & 1)) ? 0 : 1)) && (((((members.m_scon ?? 0)) >>> (4)) & 1))) ? 1 : 0)) {
            0;
            if (((((((members.m_scon ?? 0)) >>> (6)) & ((1 << (2)) - 1))) ? 0 : 1)) {
                0;
            }
            h_m_uart.rxbit = ((0) & 0xff);
        }
    }
    function method_sbuf_r(runtime) {
        const members = runtime.members;
        return (((members.m_sbuf ?? 0)) & 0xff);
    }
    function method_sbuf_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_uart = members.m_uart ?? 0;
        members.m_sbuf = ((data) & 0xff);
        0;
        h_m_uart.data_out = (((members.m_sbuf ?? 0)) & 0xff);
        h_m_uart.txbit = ((2) & 0xff);
    }
    function method_ie_r(runtime) {
        const members = runtime.members;
        return (((members.m_ie ?? 0)) & 0xff);
    }
    function method_ie_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_ie = ((data) & 0xff);
    }
    function method_ip_r(runtime) {
        const members = runtime.members;
        return (((members.m_ip ?? 0)) & 0xff);
    }
    function method_ip_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_ip = ((data) & 0xff);
        method_update_irq_prio(runtime);
    }
    function method_update_irq_prio(runtime) {
        const members = runtime.members;
        const h_m_irq_prio = members.m_irq_prio ?? 0;
        for (let i = ((0) | 0); (((i) < (8)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            h_m_irq_prio[i] = (((((((members.m_ip ?? 0)) >>> (i))) & (1))) | ((((((((members.m_iph ?? 0)) >>> (i))) & (1))) << (1))));
        }
    }
    function method_p0_r(runtime) {
        const members = runtime.members;
        const h_m_forced_inputs = members.m_forced_inputs ?? 0;
        return (((((members.m_rwm ?? 0)) ? ((members.m_p0 ?? 0)) : ((((((members.m_p0 ?? 0)) | (h_m_forced_inputs[0]))) & (runtime.readIndex((members.m_port_in_cb ?? 0), 0)()))))) & 0xff);
    }
    function method_p0_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_p0 = ((data) & 0xff);
        runtime.readIndex((members.m_port_out_cb ?? 0), 0)((members.m_p0 ?? 0));
    }
    function method_p1_r(runtime) {
        const members = runtime.members;
        const h_m_forced_inputs = members.m_forced_inputs ?? 0;
        return (((((members.m_rwm ?? 0)) ? ((members.m_p1 ?? 0)) : ((((((members.m_p1 ?? 0)) | (h_m_forced_inputs[1]))) & (runtime.readIndex((members.m_port_in_cb ?? 0), 1)()))))) & 0xff);
    }
    function method_p1_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_p1 = ((data) & 0xff);
        runtime.readIndex((members.m_port_out_cb ?? 0), 1)((members.m_p1 ?? 0));
    }
    function method_p2_r(runtime) {
        const members = runtime.members;
        const h_m_forced_inputs = members.m_forced_inputs ?? 0;
        return (((((members.m_rwm ?? 0)) ? ((members.m_p2 ?? 0)) : ((((((members.m_p2 ?? 0)) | (h_m_forced_inputs[2]))) & (runtime.readIndex((members.m_port_in_cb ?? 0), 2)()))))) & 0xff);
    }
    function method_p2_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_p2 = ((data) & 0xff);
        runtime.readIndex((members.m_port_out_cb ?? 0), 2)((members.m_p2 ?? 0));
    }
    function method_p3_r(runtime) {
        const members = runtime.members;
        const h_m_forced_inputs = members.m_forced_inputs ?? 0;
        return (((((members.m_rwm ?? 0)) ? ((members.m_p3 ?? 0)) : ((((((((((members.m_p3 ?? 0)) | (h_m_forced_inputs[3]))) & (runtime.readIndex((members.m_port_in_cb ?? 0), 3)()))) & ((~((((((members.m_last_line_state ?? 0)) >>> (0)) & 1)) ? (4) : (0)))))) & ((~((((((members.m_last_line_state ?? 0)) >>> (1)) & 1)) ? (8) : (0)))))))) & 0xff);
    }
    function method_p3_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_uart = members.m_uart ?? 0;
        members.m_p3 = ((data) & 0xff);
        if (((h_m_uart.txd) ? 0 : 1)) {
            runtime.readIndex((members.m_port_out_cb ?? 0), 3)((((members.m_p3 ?? 0)) & (-3)));
        }
        else {
            runtime.readIndex((members.m_port_out_cb ?? 0), 3)((members.m_p3 ?? 0));
        }
    }
    function method_tl0_r(runtime) {
        const members = runtime.members;
        return (((members.m_tl0 ?? 0)) & 0xff);
    }
    function method_tl0_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_tl0 = ((data) & 0xff);
    }
    function method_tl1_r(runtime) {
        const members = runtime.members;
        return (((members.m_tl1 ?? 0)) & 0xff);
    }
    function method_tl1_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_tl1 = ((data) & 0xff);
    }
    function method_th0_r(runtime) {
        const members = runtime.members;
        return (((members.m_th0 ?? 0)) & 0xff);
    }
    function method_th0_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_th0 = ((data) & 0xff);
    }
    function method_th1_r(runtime) {
        const members = runtime.members;
        return (((members.m_th1 ?? 0)) & 0xff);
    }
    function method_th1_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_th1 = ((data) & 0xff);
    }
    function method_external_ram_iaddr(runtime, offset, mem_mask) {
        const members = runtime.members;
        if ((((mem_mask) === (255)) ? 1 : 0)) {
            return ((((((offset) & (255))) | ((((members.m_p2 ?? 0)) << (8))))) >>> 0);
        }
        return ((offset) >>> 0);
    }
    function method_transmit(runtime, state) {
        const members = runtime.members;
        const h_m_uart = members.m_uart ?? 0;
        if ((((h_m_uart.txd) !== (state)) ? 1 : 0)) {
            h_m_uart.txd = ((state) & 0xff);
            if (((((members.m_p3 ?? 0)) >>> (1)) & 1)) {
                if (state) {
                    runtime.readIndex((members.m_port_out_cb ?? 0), 3)((members.m_p3 ?? 0));
                }
                else {
                    runtime.readIndex((members.m_port_out_cb ?? 0), 3)((((members.m_p3 ?? 0)) & (-3)));
                }
            }
        }
    }
    function method_handle_8bit_uart_clock(runtime, source) {
        const members = runtime.members;
        const h_m_uart = members.m_uart ?? 0;
        if ((((source) === (1)) ? 1 : 0)) {
            h_m_uart.tx_clk = ((((h_m_uart.tx_clk) + (((h_m_uart.smod_div) ? 0 : 1)))) | 0);
            h_m_uart.rx_clk = ((((h_m_uart.rx_clk) + (((h_m_uart.smod_div) ? 0 : 1)))) | 0);
        }
    }
    function method_check_irqs(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["standard_irq_callback"];
        const h_m_num_interrupts = members.m_num_interrupts ?? 0;
        const h_m_irq_prio = members.m_irq_prio ?? 0;
        let ints = ((((((((((((((members.m_tcon ?? 0)) >>> (1)) & 1)) | (((((((members.m_tcon ?? 0)) >>> (5)) & 1)) << (1))))) | (((((((members.m_tcon ?? 0)) >>> (3)) & 1)) << (2))))) | (((((((members.m_tcon ?? 0)) >>> (7)) & 1)) << (3))))) | (((((((((members.m_scon ?? 0)) >>> (0)) & 1)) | (((((members.m_scon ?? 0)) >>> (1)) & 1)))) << (4))))) & 0xff);
        let int_vec = ((0) & 0xff);
        let priority_request = ((-1) | 0);
        let int_mask = ((((((((members.m_ie ?? 0)) >>> (7)) & 1)) ? ((members.m_ie ?? 0)) : (0))) & 0xff);
        let __inline0_int_mask = ((int_mask) & 0xff);
        ints = ((((ints) & (__inline0_int_mask))) & 0xff);
        if (((ints) ? 0 : 1)) {
            return;
        }
        if (method_manage_idle_on_interrupt(runtime, ints)) {
            return;
        }
        for (let i = ((0) | 0); (((i) < (h_m_num_interrupts)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            if (((ints) & (((1) << (i))))) {
                if ((((h_m_irq_prio[i]) > (priority_request)) ? 1 : 0)) {
                    priority_request = ((h_m_irq_prio[i]) | 0);
                    int_vec = ((((((i) << (3))) | (3))) & 0xff);
                }
            }
        }
        0;
        if (((((members.m_irq_active ?? 0)) && ((((priority_request) <= ((members.m_cur_irq_prio ?? 0))) ? 1 : 0))) ? 1 : 0)) {
            0;
            return;
        }
        if (((Number(int_vec) === Number(3)) ? 1 : 0)) {
            if ((((((((members.m_last_op ?? 0)) === (32)) ? 1 : 0)) && (((((members.m_last_bit ?? 0)) === (178)) ? 1 : 0))) ? 1 : 0)) {
                members.m_pc = (((((members.m_ppc ?? 0)) + (3))) & 0xffff);
            }
            (__L0 ? __L0(0, (members.m_pc ?? 0)) : runtime.macro("standard_irq_callback", 0, (members.m_pc ?? 0)));
        }
        else {
            if (((Number(int_vec) === Number(19)) ? 1 : 0)) {
                if ((((((((members.m_last_op ?? 0)) === (32)) ? 1 : 0)) && (((((members.m_last_bit ?? 0)) === (179)) ? 1 : 0))) ? 1 : 0)) {
                    members.m_pc = (((((members.m_ppc ?? 0)) + (3))) & 0xffff);
                }
                (__L0 ? __L0(1, (members.m_pc ?? 0)) : runtime.macro("standard_irq_callback", 1, (members.m_pc ?? 0)));
            }
        }
        method_push_pc(runtime);
        members.m_pc = ((int_vec) & 0xffff);
        members.m_inst_cycles = ((((members.m_inst_cycles) + (2))) | 0);
        members.m_cur_irq_prio = ((priority_request) | 0);
        members.m_irq_active = ((((members.m_irq_active) | (((1) << (priority_request))))) & 0xff);
        0;
        switch (int_vec) {
            case 3:
                {
                    if (((((members.m_tcon ?? 0)) >>> (0)) & 1)) {
                        method_set_ie0(runtime, 0);
                    }
                    break;
                }
            case 11:
                {
                    method_set_tf0(runtime, 0);
                    break;
                }
            case 19:
                {
                    if (((((members.m_tcon ?? 0)) >>> (2)) & 1)) {
                        method_set_ie1(runtime, 0);
                    }
                    break;
                }
            case 27:
                {
                    method_set_tf1(runtime, 0);
                    break;
                }
            case 35:
                {
                    break;
                }
            case 43:
                {
                    break;
                }
        }
    }
    function method_manage_idle_on_interrupt(runtime, ints) {
        const members = runtime.members;
        ints = ((ints) & 0xff);
        return 0;
    }
    function method_push_pc(runtime) {
        const members = runtime.members;
        (__deref_push_pc(runtime, members.m_idata).write_byte?.((members.m_sp = ((((members.m_sp) + (1))) & 0xff)), (members.m_pc ?? 0)) ?? 0);
        (__deref_push_pc(runtime, members.m_idata).write_byte?.((members.m_sp = ((((members.m_sp) + (1))) & 0xff)), (((members.m_pc ?? 0)) >>> (8))) ?? 0);
    }
    function __deref_push_pc(runtime, p) {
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
    function method_set_ie0(runtime, state) {
        const members = runtime.members;
        let __inline12_state = ((state) ? 1 : 0);
        if (__inline12_state) {
            members.m_tcon = ((((members.m_tcon) | (2))) & 0xff);
        }
        else {
            members.m_tcon = ((((members.m_tcon) & (-3))) & 0xff);
        }
    }
    function method_set_tf0(runtime, state) {
        const members = runtime.members;
        let __inline8_state = ((state) ? 1 : 0);
        if (__inline8_state) {
            members.m_tcon = ((((members.m_tcon) | (32))) & 0xff);
        }
        else {
            members.m_tcon = ((((members.m_tcon) & (-33))) & 0xff);
        }
    }
    function method_set_ie1(runtime, state) {
        const members = runtime.members;
        let __inline10_state = ((state) ? 1 : 0);
        if (__inline10_state) {
            members.m_tcon = ((((members.m_tcon) | (8))) & 0xff);
        }
        else {
            members.m_tcon = ((((members.m_tcon) & (-9))) & 0xff);
        }
    }
    function method_set_tf1(runtime, state) {
        const members = runtime.members;
        let __inline6_state = ((state) ? 1 : 0);
        if (__inline6_state) {
            members.m_tcon = ((((members.m_tcon) | (128))) & 0xff);
        }
        else {
            members.m_tcon = ((((members.m_tcon) & (-129))) & 0xff);
        }
    }
    function method_execute_set_input(runtime, irqline, state) {
        const members = runtime.members;
        let new_state = (((((((members.m_last_line_state ?? 0)) & ((~((1) << (irqline)))))) | (((((Number(state) !== Number(0)) ? 1 : 0)) << (irqline))))) >>> 0);
        let tr_state = (((((~(members.m_last_line_state ?? 0))) & (new_state))) >>> 0);
        method_handle_irq(runtime, irqline, state, new_state, tr_state);
        members.m_last_line_state = ((new_state) >>> 0);
    }
    function method_handle_irq(runtime, irqline, state, new_state, tr_state) {
        const members = runtime.members;
        switch (irqline) {
            case 0:
                {
                    if (((Number(state) !== Number(0)) ? 1 : 0)) {
                        if (((((members.m_tcon ?? 0)) >>> (0)) & 1)) {
                            if ((((tr_state) >>> (0)) & 1)) {
                                method_set_ie0(runtime, 1);
                            }
                        }
                        else {
                            method_set_ie0(runtime, 1);
                        }
                    }
                    else {
                        if (((((((members.m_tcon ?? 0)) >>> (0)) & 1)) ? 0 : 1)) {
                            method_set_ie0(runtime, 0);
                        }
                    }
                    break;
                }
            case 1:
                {
                    if (((Number(state) !== Number(0)) ? 1 : 0)) {
                        if (((((members.m_tcon ?? 0)) >>> (2)) & 1)) {
                            if ((((tr_state) >>> (1)) & 1)) {
                                method_set_ie1(runtime, 1);
                            }
                        }
                        else {
                            method_set_ie1(runtime, 1);
                        }
                    }
                    else {
                        if (((((((members.m_tcon ?? 0)) >>> (2)) & 1)) ? 0 : 1)) {
                            method_set_ie1(runtime, 0);
                        }
                    }
                    break;
                }
            case 2:
                {
                    if (((((((tr_state) >>> (2)) & 1)) && (((((members.m_tcon ?? 0)) >>> (4)) & 1))) ? 1 : 0)) {
                        members.m_t0_cnt = ((((members.m_t0_cnt) + (1))) | 0);
                    }
                    break;
                }
            case 3:
                {
                    if (((((((tr_state) >>> (3)) & 1)) && (((((members.m_tcon ?? 0)) >>> (6)) & 1))) ? 1 : 0)) {
                        members.m_t1_cnt = ((((members.m_t1_cnt) + (1))) | 0);
                    }
                    break;
                }
        }
    }
    function method_execute_run(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_has_pd = members.m_has_pd ?? 0;
        do {
            method_check_irqs(runtime);
            if ((((h_m_has_pd) && (((((members.m_pcon ?? 0)) >>> (1)) & 1))) ? 1 : 0)) {
                /* debugger_wait_hook: no effect */
                members.m_icount = ((0) | 0);
                return;
            }
            if (((((((((h_m_has_pd) && (((((members.m_pcon ?? 0)) >>> (0)) & 1))) ? 1 : 0)) && (((((((members.m_pcon ?? 0)) >>> (1)) & 1)) ? 0 : 1))) ? 1 : 0)) ? 0 : 1)) {
                members.m_ppc = (((members.m_pc ?? 0)) & 0xffff);
                /* debugger_instruction_hook: no effect */
                let op = (((__deref_execute_run(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
                members.m_inst_cycles = ((((members.m_inst_cycles) + ((__mame_table_0[((op) & 255)] ?? 0)))) | 0);
                method_execute_op(runtime, op);
            }
            else {
                members.m_inst_cycles = ((((members.m_inst_cycles) + (1))) | 0);
            }
            method_burn_cycles(runtime, (members.m_inst_cycles ?? 0));
            method_handle_ta_window(runtime);
            members.m_inst_cycles = ((0) | 0);
        } while (((((members.m_icount ?? 0)) > (0)) ? 1 : 0));
    }
    function __deref_execute_run(runtime, p) {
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
    function method_execute_op(runtime, op) {
        const members = runtime.members;
        op = ((op) & 0xff);
        members.m_last_op = ((op) & 0xff);
        switch (op) {
            case 0:
                {
                    method_nop(runtime, op);
                    break;
                }
            case 1:
                {
                    method_ajmp(runtime, op);
                    break;
                }
            case 2:
                {
                    method_ljmp(runtime, op);
                    break;
                }
            case 3:
                {
                    method_rr_a(runtime, op);
                    break;
                }
            case 4:
                {
                    method_inc_a(runtime, op);
                    break;
                }
            case 5:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_inc_mem(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 6:
            case 7:
                {
                    method_inc_ir(runtime, ((op) & (1)));
                    break;
                }
            case 8:
            case 9:
            case 10:
            case 11:
            case 12:
            case 13:
            case 14:
            case 15:
                {
                    method_inc_r(runtime, ((op) & (7)));
                    break;
                }
            case 16:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_jbc(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 17:
                {
                    method_acall(runtime, op);
                    break;
                }
            case 18:
                {
                    method_lcall(runtime, op);
                    break;
                }
            case 19:
                {
                    method_rrc_a(runtime, op);
                    break;
                }
            case 20:
                {
                    method_dec_a(runtime, op);
                    break;
                }
            case 21:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_dec_mem(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 22:
            case 23:
                {
                    method_dec_ir(runtime, ((op) & (1)));
                    break;
                }
            case 24:
            case 25:
            case 26:
            case 27:
            case 28:
            case 29:
            case 30:
            case 31:
                {
                    method_dec_r(runtime, ((op) & (7)));
                    break;
                }
            case 32:
                {
                    method_jb(runtime, op);
                    break;
                }
            case 33:
                {
                    method_ajmp(runtime, op);
                    break;
                }
            case 34:
                {
                    method_ret(runtime, op);
                    break;
                }
            case 35:
                {
                    method_rl_a(runtime, op);
                    break;
                }
            case 36:
                {
                    method_add_a_byte(runtime, op);
                    break;
                }
            case 37:
                {
                    method_add_a_mem(runtime, op);
                    break;
                }
            case 38:
            case 39:
                {
                    method_add_a_ir(runtime, ((op) & (1)));
                    break;
                }
            case 40:
            case 41:
            case 42:
            case 43:
            case 44:
            case 45:
            case 46:
            case 47:
                {
                    method_add_a_r(runtime, ((op) & (7)));
                    break;
                }
            case 48:
                {
                    method_jnb(runtime, op);
                    break;
                }
            case 49:
                {
                    method_acall(runtime, op);
                    break;
                }
            case 50:
                {
                    method_reti(runtime, op);
                    break;
                }
            case 51:
                {
                    method_rlc_a(runtime, op);
                    break;
                }
            case 52:
                {
                    method_addc_a_byte(runtime, op);
                    break;
                }
            case 53:
                {
                    method_addc_a_mem(runtime, op);
                    break;
                }
            case 54:
            case 55:
                {
                    method_addc_a_ir(runtime, ((op) & (1)));
                    break;
                }
            case 56:
            case 57:
            case 58:
            case 59:
            case 60:
            case 61:
            case 62:
            case 63:
                {
                    method_addc_a_r(runtime, ((op) & (7)));
                    break;
                }
            case 64:
                {
                    method_jc(runtime, op);
                    break;
                }
            case 65:
                {
                    method_ajmp(runtime, op);
                    break;
                }
            case 66:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_orl_mem_a(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 67:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_orl_mem_byte(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 68:
                {
                    method_orl_a_byte(runtime, op);
                    break;
                }
            case 69:
                {
                    method_orl_a_mem(runtime, op);
                    break;
                }
            case 70:
            case 71:
                {
                    method_orl_a_ir(runtime, ((op) & (1)));
                    break;
                }
            case 72:
            case 73:
            case 74:
            case 75:
            case 76:
            case 77:
            case 78:
            case 79:
                {
                    method_orl_a_r(runtime, ((op) & (7)));
                    break;
                }
            case 80:
                {
                    method_jnc(runtime, op);
                    break;
                }
            case 81:
                {
                    method_acall(runtime, op);
                    break;
                }
            case 82:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_anl_mem_a(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 83:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_anl_mem_byte(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 84:
                {
                    method_anl_a_byte(runtime, op);
                    break;
                }
            case 85:
                {
                    method_anl_a_mem(runtime, op);
                    break;
                }
            case 86:
            case 87:
                {
                    method_anl_a_ir(runtime, ((op) & (1)));
                    break;
                }
            case 88:
            case 89:
            case 90:
            case 91:
            case 92:
            case 93:
            case 94:
            case 95:
                {
                    method_anl_a_r(runtime, ((op) & (7)));
                    break;
                }
            case 96:
                {
                    method_jz(runtime, op);
                    break;
                }
            case 97:
                {
                    method_ajmp(runtime, op);
                    break;
                }
            case 98:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_xrl_mem_a(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 99:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_xrl_mem_byte(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 100:
                {
                    method_xrl_a_byte(runtime, op);
                    break;
                }
            case 101:
                {
                    method_xrl_a_mem(runtime, op);
                    break;
                }
            case 102:
            case 103:
                {
                    method_xrl_a_ir(runtime, ((op) & (1)));
                    break;
                }
            case 104:
            case 105:
            case 106:
            case 107:
            case 108:
            case 109:
            case 110:
            case 111:
                {
                    method_xrl_a_r(runtime, ((op) & (7)));
                    break;
                }
            case 112:
                {
                    method_jnz(runtime, op);
                    break;
                }
            case 113:
                {
                    method_acall(runtime, op);
                    break;
                }
            case 114:
                {
                    method_orl_c_bitaddr(runtime, op);
                    break;
                }
            case 115:
                {
                    method_jmp_iadptr(runtime, op);
                    break;
                }
            case 116:
                {
                    method_mov_a_byte(runtime, op);
                    break;
                }
            case 117:
                {
                    method_mov_mem_byte(runtime, op);
                    break;
                }
            case 118:
            case 119:
                {
                    method_mov_ir_byte(runtime, ((op) & (1)));
                    break;
                }
            case 120:
            case 121:
            case 122:
            case 123:
            case 124:
            case 125:
            case 126:
            case 127:
                {
                    method_mov_r_byte(runtime, ((op) & (7)));
                    break;
                }
            case 128:
                {
                    method_sjmp(runtime, op);
                    break;
                }
            case 129:
                {
                    method_ajmp(runtime, op);
                    break;
                }
            case 130:
                {
                    method_anl_c_bitaddr(runtime, op);
                    break;
                }
            case 131:
                {
                    method_movc_a_iapc(runtime, op);
                    break;
                }
            case 132:
                {
                    method_div_ab(runtime, op);
                    break;
                }
            case 133:
                {
                    method_mov_mem_mem(runtime, op);
                    break;
                }
            case 134:
            case 135:
                {
                    method_mov_mem_ir(runtime, ((op) & (1)));
                    break;
                }
            case 136:
            case 137:
            case 138:
            case 139:
            case 140:
            case 141:
            case 142:
            case 143:
                {
                    method_mov_mem_r(runtime, ((op) & (7)));
                    break;
                }
            case 144:
                {
                    method_mov_dptr_byte(runtime, op);
                    break;
                }
            case 145:
                {
                    method_acall(runtime, op);
                    break;
                }
            case 146:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_mov_bitaddr_c(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 147:
                {
                    method_movc_a_iadptr(runtime, op);
                    break;
                }
            case 148:
                {
                    method_subb_a_byte(runtime, op);
                    break;
                }
            case 149:
                {
                    method_subb_a_mem(runtime, op);
                    break;
                }
            case 150:
            case 151:
                {
                    method_subb_a_ir(runtime, ((op) & (1)));
                    break;
                }
            case 152:
            case 153:
            case 154:
            case 155:
            case 156:
            case 157:
            case 158:
            case 159:
                {
                    method_subb_a_r(runtime, ((op) & (7)));
                    break;
                }
            case 160:
                {
                    method_orl_c_nbitaddr(runtime, op);
                    break;
                }
            case 161:
                {
                    method_ajmp(runtime, op);
                    break;
                }
            case 162:
                {
                    method_mov_c_bitaddr(runtime, op);
                    break;
                }
            case 163:
                {
                    method_inc_dptr(runtime, op);
                    break;
                }
            case 164:
                {
                    method_mul_ab(runtime, op);
                    break;
                }
            case 165:
                {
                    method_illegal(runtime, op);
                    break;
                }
            case 166:
            case 167:
                {
                    method_mov_ir_mem(runtime, ((op) & (1)));
                    break;
                }
            case 168:
            case 169:
            case 170:
            case 171:
            case 172:
            case 173:
            case 174:
            case 175:
                {
                    method_mov_r_mem(runtime, ((op) & (7)));
                    break;
                }
            case 176:
                {
                    method_anl_c_nbitaddr(runtime, op);
                    break;
                }
            case 177:
                {
                    method_acall(runtime, op);
                    break;
                }
            case 178:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_cpl_bitaddr(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 179:
                {
                    method_cpl_c(runtime, op);
                    break;
                }
            case 180:
                {
                    method_cjne_a_byte(runtime, op);
                    break;
                }
            case 181:
                {
                    method_cjne_a_mem(runtime, op);
                    break;
                }
            case 182:
            case 183:
                {
                    method_cjne_ir_byte(runtime, ((op) & (1)));
                    break;
                }
            case 184:
            case 185:
            case 186:
            case 187:
            case 188:
            case 189:
            case 190:
            case 191:
                {
                    method_cjne_r_byte(runtime, ((op) & (7)));
                    break;
                }
            case 192:
                {
                    method_push(runtime, op);
                    break;
                }
            case 193:
                {
                    method_ajmp(runtime, op);
                    break;
                }
            case 194:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_clr_bitaddr(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 195:
                {
                    method_clr_c(runtime, op);
                    break;
                }
            case 196:
                {
                    method_swap_a(runtime, op);
                    break;
                }
            case 197:
                {
                    method_xch_a_mem(runtime, op);
                    break;
                }
            case 198:
            case 199:
                {
                    method_xch_a_ir(runtime, ((op) & (1)));
                    break;
                }
            case 200:
            case 201:
            case 202:
            case 203:
            case 204:
            case 205:
            case 206:
            case 207:
                {
                    method_xch_a_r(runtime, ((op) & (7)));
                    break;
                }
            case 208:
                {
                    method_pop(runtime, op);
                    break;
                }
            case 209:
                {
                    method_acall(runtime, op);
                    break;
                }
            case 210:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_setb_bitaddr(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 211:
                {
                    method_setb_c(runtime, op);
                    break;
                }
            case 212:
                {
                    method_da_a(runtime, op);
                    break;
                }
            case 213:
                {
                    members.m_rwm = ((1) & 0xff);
                    method_djnz_mem(runtime, op);
                    members.m_rwm = ((0) & 0xff);
                    break;
                }
            case 214:
            case 215:
                {
                    method_xchd_a_ir(runtime, ((op) & (1)));
                    break;
                }
            case 216:
            case 217:
            case 218:
            case 219:
            case 220:
            case 221:
            case 222:
            case 223:
                {
                    method_djnz_r(runtime, ((op) & (7)));
                    break;
                }
            case 224:
                {
                    method_movx_a_idptr(runtime, op);
                    break;
                }
            case 225:
                {
                    method_ajmp(runtime, op);
                    break;
                }
            case 226:
            case 227:
                {
                    method_movx_a_ir(runtime, ((op) & (1)));
                    break;
                }
            case 228:
                {
                    method_clr_a(runtime, op);
                    break;
                }
            case 229:
                {
                    method_mov_a_mem(runtime, op);
                    break;
                }
            case 230:
            case 231:
                {
                    method_mov_a_ir(runtime, ((op) & (1)));
                    break;
                }
            case 232:
            case 233:
            case 234:
            case 235:
            case 236:
            case 237:
            case 238:
            case 239:
                {
                    method_mov_a_r(runtime, ((op) & (7)));
                    break;
                }
            case 240:
                {
                    method_movx_idptr_a(runtime, op);
                    break;
                }
            case 241:
                {
                    method_acall(runtime, op);
                    break;
                }
            case 242:
            case 243:
                {
                    method_movx_ir_a(runtime, ((op) & (1)));
                    break;
                }
            case 244:
                {
                    method_cpl_a(runtime, op);
                    break;
                }
            case 245:
                {
                    method_mov_mem_a(runtime, op);
                    break;
                }
            case 246:
            case 247:
                {
                    method_mov_ir_a(runtime, ((op) & (1)));
                    break;
                }
            case 248:
            case 249:
            case 250:
            case 251:
            case 252:
            case 253:
            case 254:
            case 255:
                {
                    method_mov_r_a(runtime, ((op) & (7)));
                    break;
                }
            default:
                {
                    method_illegal(runtime, op);
                }
        }
    }
    function method_nop(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
    }
    function method_ajmp(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_ajmp(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        members.m_pc = (((((((((members.m_pc ?? 0)) & (63488))) | (((((r) & (224))) << (3))))) | (addr))) & 0xffff);
    }
    function __deref_ajmp(runtime, p) {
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
    function method_ljmp(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let addr_hi = ((0) & 0xff);
        let addr_lo = ((0) & 0xff);
        addr_hi = (((__deref_ljmp(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        addr_lo = (((__deref_ljmp(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) & 0xff);
        members.m_pc = ((((((((addr_hi) << (8))) | (addr_lo))) & 0xffff)) & 0xffff);
    }
    function __deref_ljmp(runtime, p) {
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
    function method_rr_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let carry = (((((((members.m_acc ?? 0)) & (1))) << (7))) & 0xff);
        let data = (((((((members.m_acc ?? 0)) >>> (1))) & (127))) & 0xff);
        method_acc_w(runtime, ((data) | (carry)));
    }
    function method_acc_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_acc = ((data) & 0xff);
        members.m_psw = (((((((members.m_psw ?? 0)) & (254))) | ((__mame_table_1[(((members.m_acc ?? 0)) & 255)] ?? 0)))) & 0xff);
    }
    function method_inc_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) + (1)));
    }
    function method_inc_mem(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_inc_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        method_write_direct(runtime, addr, ((data) + (1)));
    }
    function __deref_inc_mem(runtime, p) {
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
    function method_read_direct(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        return (((((((r) < (128)) ? 1 : 0)) ? ((__deref_read_direct(runtime, members.m_idata).read_byte?.(r) ?? 0)) : ((__deref_read_direct(runtime, members.m_sfr).read_byte?.(r) ?? 0)))) & 0xff);
    }
    function __deref_read_direct(runtime, p) {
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
    function method_write_direct(runtime, r, data) {
        const members = runtime.members;
        r = ((r) & 0xff);
        data = ((data) & 0xff);
        if ((((r) < (128)) ? 1 : 0)) {
            (__deref_write_direct(runtime, members.m_idata).write_byte?.(r, data) ?? 0);
        }
        else {
            (__deref_write_direct(runtime, members.m_sfr).write_byte?.(r, data) ?? 0);
        }
    }
    function __deref_write_direct(runtime, p) {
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
    function method_inc_ir(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = (((__deref_inc_ir(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0)) & 0xff);
        (__deref_inc_ir(runtime, members.m_idata).write_byte?.(method_r_reg(runtime, r), ((data) + (1))) ?? 0);
    }
    function __deref_inc_ir(runtime, p) {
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
    function method_r_reg(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        return ((runtime.readIndex((members.m_internal_ram ?? 0), ((r) | ((((members.m_psw ?? 0)) & (24)))))) & 0xff);
    }
    function method_inc_r(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = ((method_r_reg(runtime, r)) & 0xff);
        method_set_reg(runtime, r, ((data) + (1)));
    }
    function method_set_reg(runtime, r, v) {
        const members = runtime.members;
        r = ((r) & 0xff);
        v = ((v) & 0xff);
        runtime.writeIndex(runtime.writableMember("m_internal_ram"), ((r) | ((((members.m_psw ?? 0)) & (24)))), v);
    }
    function method_jbc(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let addr = (((__deref_jbc(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let rel_addr = (((__deref_jbc(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) << 24 >> 24);
        if (method_bit_address_r(runtime, addr)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
            method_bit_address_w(runtime, addr, 0);
        }
    }
    function __deref_jbc(runtime, p) {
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
    function method_bit_address_r(runtime, offset) {
        const members = runtime.members;
        offset = ((offset) & 0xff);
        let word = ((0) & 0xff);
        let mask = ((0) & 0xff);
        let bit_pos = ((0) | 0);
        let distance = ((0) | 0);
        members.m_last_bit = ((offset) & 0xff);
        if ((((offset) < (128)) ? 1 : 0)) {
            distance = ((1) | 0);
            word = ((__add_bit_address_r(runtime, ((runtime.shiftRight(((offset) & (120)), 3)) * (distance)), 32)) & 0xff);
            bit_pos = ((((offset) & (7))) | 0);
            mask = ((((1) << (bit_pos))) & 0xff);
            return ((runtime.shiftRight((((__deref_bit_address_r(runtime, members.m_idata).read_byte?.(word) ?? 0)) & (mask)), bit_pos)) & 0xff);
        }
        else {
            distance = ((8) | 0);
            word = ((__add_bit_address_r(runtime, ((runtime.shiftRight(((offset) & (120)), 3)) * (distance)), 128)) & 0xff);
            bit_pos = ((((offset) & (7))) | 0);
            mask = ((((1) << (bit_pos))) & 0xff);
            return ((runtime.shiftRight((((__deref_bit_address_r(runtime, members.m_sfr).read_byte?.(word) ?? 0)) & (mask)), bit_pos)) & 0xff);
        }
    }
    function __add_bit_address_r(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_bit_address_r(runtime, p) {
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
    function method_bit_address_w(runtime, offset, bit) {
        const members = runtime.members;
        offset = ((offset) & 0xff);
        bit = ((bit) & 0xff);
        let word = ((0) | 0);
        let mask = ((0) & 0xff);
        let bit_pos = ((0) | 0);
        let result = ((0) & 0xff);
        let distance = ((0) | 0);
        if ((((offset) < (128)) ? 1 : 0)) {
            distance = ((1) | 0);
            word = ((__add_bit_address_w(runtime, ((runtime.shiftRight(((offset) & (120)), 3)) * (distance)), 32)) | 0);
            bit_pos = ((((offset) & (7))) | 0);
            bit = ((((((bit) & (1))) << (bit_pos))) & 0xff);
            mask = (((((~((1) << (bit_pos)))) & (255))) & 0xff);
            result = (((((__deref_bit_address_w(runtime, members.m_idata).read_byte?.(word) ?? 0)) & (mask))) & 0xff);
            result = ((((result) | (bit))) & 0xff);
            (__deref_bit_address_w(runtime, members.m_idata).write_byte?.(word, result) ?? 0);
        }
        else {
            distance = ((8) | 0);
            word = ((__add_bit_address_w(runtime, ((runtime.shiftRight(((offset) & (120)), 3)) * (distance)), 128)) | 0);
            bit_pos = ((((offset) & (7))) | 0);
            bit = ((((((bit) & (1))) << (bit_pos))) & 0xff);
            mask = (((((~((1) << (bit_pos)))) & (255))) & 0xff);
            result = (((((__deref_bit_address_w(runtime, members.m_sfr).read_byte?.(word) ?? 0)) & (mask))) & 0xff);
            result = ((((result) | (bit))) & 0xff);
            (__deref_bit_address_w(runtime, members.m_sfr).write_byte?.(word, result) ?? 0);
        }
    }
    function __add_bit_address_w(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_bit_address_w(runtime, p) {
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
    function method_acall(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_acall(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_push_pc(runtime);
        members.m_pc = (((((((((members.m_pc ?? 0)) & (63488))) | (((((r) & (224))) << (3))))) | (addr))) & 0xffff);
    }
    function __deref_acall(runtime, p) {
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
    function method_lcall(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let addr_hi = ((0) & 0xff);
        let addr_lo = ((0) & 0xff);
        addr_hi = (((__deref_lcall(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        addr_lo = (((__deref_lcall(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) & 0xff);
        method_push_pc(runtime);
        members.m_pc = ((((((((addr_hi) << (8))) | (addr_lo))) & 0xffff)) & 0xffff);
    }
    function __deref_lcall(runtime, p) {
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
    function method_rrc_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let carry = (((((members.m_acc ?? 0)) & (1))) & 0xff);
        let data = (((((((((members.m_acc ?? 0)) >>> (1))) & (127))) | (((((((members.m_psw ?? 0)) >>> (7)) & 1)) << (7))))) & 0xff);
        method_acc_w(runtime, data);
        method_set_cy(runtime, carry);
    }
    function method_set_cy(runtime, state) {
        const members = runtime.members;
        let __inline1_state = ((state) ? 1 : 0);
        if (__inline1_state) {
            members.m_psw = ((((members.m_psw) | (128))) & 0xff);
        }
        else {
            members.m_psw = ((((members.m_psw) & (-129))) & 0xff);
        }
    }
    function method_dec_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) - (1)));
    }
    function method_dec_mem(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_dec_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        method_write_direct(runtime, addr, ((data) - (1)));
    }
    function __deref_dec_mem(runtime, p) {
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
    function method_dec_ir(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = (((__deref_dec_ir(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0)) & 0xff);
        (__deref_dec_ir(runtime, members.m_idata).write_byte?.(method_r_reg(runtime, r), ((data) - (1))) ?? 0);
    }
    function __deref_dec_ir(runtime, p) {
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
    function method_dec_r(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        method_set_reg(runtime, r, runtime.subtract(method_r_reg(runtime, r), 1));
    }
    function method_jb(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let addr = (((__deref_jb(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let rel_addr = (((__deref_jb(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) << 24 >> 24);
        if (method_bit_address_r(runtime, addr)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
        }
    }
    function __deref_jb(runtime, p) {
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
    function method_ret(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        method_pop_pc(runtime);
    }
    function method_pop_pc(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        members.m_pc = (((((__deref_pop_pc(runtime, members.m_idata).read_byte?.((__t0 = (members.m_sp ?? 0), members.m_sp = ((((members.m_sp) - (1))) & 0xff), __t0)) ?? 0)) << (8))) & 0xffff);
        members.m_pc = (((((members.m_pc ?? 0)) | ((__deref_pop_pc(runtime, members.m_idata).read_byte?.((__t1 = (members.m_sp ?? 0), members.m_sp = ((((members.m_sp) - (1))) & 0xff), __t1)) ?? 0)))) & 0xffff);
    }
    function __deref_pop_pc(runtime, p) {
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
    function method_rl_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let carry = ((runtime.shiftRight((((members.m_acc ?? 0)) & (128)), 7)) & 0xff);
        let data = (((((((members.m_acc ?? 0)) << (1))) & (254))) & 0xff);
        method_acc_w(runtime, ((data) | (carry)));
    }
    function method_add_a_byte(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let data = (((__deref_add_a_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let result = (((((members.m_acc ?? 0)) + (data))) & 0xff);
        method_do_add_flags(runtime, (members.m_acc ?? 0), data, 0);
        method_acc_w(runtime, result);
    }
    function __deref_add_a_byte(runtime, p) {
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
    function method_do_add_flags(runtime, a, data, c) {
        const members = runtime.members;
        a = ((a) & 0xff);
        data = ((data) & 0xff);
        c = ((c) & 0xff);
        let result = ((((((a) + (data))) + (c))) & 0xffff);
        let result1 = ((((((((a) << 24 >> 24)) + (((data) << 24 >> 24)))) + (c))) << 16 >> 16);
        members.m_psw = (((((((members.m_psw ?? 0)) & (127))) | (runtime.shiftRight(((result) & (256)), 1)))) & 0xff);
        result = ((((__add_do_add_flags(runtime, ((a) & (15)), ((data) & (15)))) + (c))) & 0xffff);
        method_set_ac(runtime, runtime.shiftRight(((result) & (16)), 4));
        method_set_ov(runtime, (((((Number(result1) < Number(-128)) ? 1 : 0)) || ((((result1) > (127)) ? 1 : 0))) ? 1 : 0));
    }
    function __add_do_add_flags(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function method_set_ac(runtime, state) {
        const members = runtime.members;
        let __inline2_state = ((state) ? 1 : 0);
        if (__inline2_state) {
            members.m_psw = ((((members.m_psw) | (64))) & 0xff);
        }
        else {
            members.m_psw = ((((members.m_psw) & (-65))) & 0xff);
        }
    }
    function method_set_ov(runtime, state) {
        const members = runtime.members;
        let __inline4_state = ((state) ? 1 : 0);
        if (__inline4_state) {
            members.m_psw = ((((members.m_psw) | (4))) & 0xff);
        }
        else {
            members.m_psw = ((((members.m_psw) & (-5))) & 0xff);
        }
    }
    function method_add_a_mem(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_add_a_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        let result = (((((members.m_acc ?? 0)) + (data))) & 0xff);
        method_do_add_flags(runtime, (members.m_acc ?? 0), data, 0);
        method_acc_w(runtime, result);
    }
    function __deref_add_a_mem(runtime, p) {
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
    function method_add_a_ir(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = (((__deref_add_a_ir(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0)) & 0xff);
        let result = (((((members.m_acc ?? 0)) + (data))) & 0xff);
        method_do_add_flags(runtime, (members.m_acc ?? 0), data, 0);
        method_acc_w(runtime, result);
    }
    function __deref_add_a_ir(runtime, p) {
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
    function method_add_a_r(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = ((method_r_reg(runtime, r)) & 0xff);
        let result = (((((members.m_acc ?? 0)) + (data))) & 0xff);
        method_do_add_flags(runtime, (members.m_acc ?? 0), data, 0);
        method_acc_w(runtime, result);
    }
    function method_jnb(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let addr = (((__deref_jnb(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let rel_addr = (((__deref_jnb(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) << 24 >> 24);
        if (((method_bit_address_r(runtime, addr)) ? 0 : 1)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
        }
    }
    function __deref_jnb(runtime, p) {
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
    function method_reti(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        method_pop_pc(runtime);
        method_clear_current_irq(runtime);
    }
    function method_clear_current_irq(runtime) {
        const members = runtime.members;
        if (((((members.m_cur_irq_prio ?? 0)) >= (0)) ? 1 : 0)) {
            members.m_irq_active = ((((members.m_irq_active) & ((~((1) << ((members.m_cur_irq_prio ?? 0))))))) & 0xff);
        }
        if ((((members.m_irq_active ?? 0)) & (4))) {
            members.m_cur_irq_prio = ((2) | 0);
        }
        else {
            if ((((members.m_irq_active ?? 0)) & (2))) {
                members.m_cur_irq_prio = ((1) | 0);
            }
            else {
                if ((((members.m_irq_active ?? 0)) & (1))) {
                    members.m_cur_irq_prio = ((0) | 0);
                }
                else {
                    members.m_cur_irq_prio = ((-1) | 0);
                }
            }
        }
        0;
    }
    function method_rlc_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let carry = ((runtime.shiftRight((((members.m_acc ?? 0)) & (128)), 7)) & 0xff);
        let data = (((((((((members.m_acc ?? 0)) << (1))) & (254))) | (((((members.m_psw ?? 0)) >>> (7)) & 1)))) & 0xff);
        method_acc_w(runtime, data);
        method_set_cy(runtime, carry);
    }
    function method_addc_a_byte(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let data = (((__deref_addc_a_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let result = ((__add_addc_a_byte(runtime, (((members.m_acc ?? 0)) + (data)), ((((members.m_psw ?? 0)) >>> (7)) & 1))) & 0xff);
        method_do_add_flags(runtime, (members.m_acc ?? 0), data, ((((members.m_psw ?? 0)) >>> (7)) & 1));
        method_acc_w(runtime, result);
    }
    function __add_addc_a_byte(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_addc_a_byte(runtime, p) {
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
    function method_addc_a_mem(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_addc_a_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        let result = ((__add_addc_a_mem(runtime, (((members.m_acc ?? 0)) + (data)), ((((members.m_psw ?? 0)) >>> (7)) & 1))) & 0xff);
        method_do_add_flags(runtime, (members.m_acc ?? 0), data, ((((members.m_psw ?? 0)) >>> (7)) & 1));
        method_acc_w(runtime, result);
    }
    function __add_addc_a_mem(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_addc_a_mem(runtime, p) {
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
    function method_addc_a_ir(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = (((__deref_addc_a_ir(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0)) & 0xff);
        let result = ((__add_addc_a_ir(runtime, (((members.m_acc ?? 0)) + (data)), ((((members.m_psw ?? 0)) >>> (7)) & 1))) & 0xff);
        method_do_add_flags(runtime, (members.m_acc ?? 0), data, ((((members.m_psw ?? 0)) >>> (7)) & 1));
        method_acc_w(runtime, result);
    }
    function __add_addc_a_ir(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_addc_a_ir(runtime, p) {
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
    function method_addc_a_r(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = ((method_r_reg(runtime, r)) & 0xff);
        let result = ((__add_addc_a_r(runtime, (((members.m_acc ?? 0)) + (data)), ((((members.m_psw ?? 0)) >>> (7)) & 1))) & 0xff);
        method_do_add_flags(runtime, (members.m_acc ?? 0), data, ((((members.m_psw ?? 0)) >>> (7)) & 1));
        method_acc_w(runtime, result);
    }
    function __add_addc_a_r(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function method_jc(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let rel_addr = (((__deref_jc(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) << 24 >> 24);
        if (((((members.m_psw ?? 0)) >>> (7)) & 1)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
        }
    }
    function __deref_jc(runtime, p) {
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
    function method_orl_mem_a(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_orl_mem_a(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        method_write_direct(runtime, addr, ((data) | ((members.m_acc ?? 0))));
    }
    function __deref_orl_mem_a(runtime, p) {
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
    function method_orl_mem_byte(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let addr = (((__deref_orl_mem_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = (((__deref_orl_mem_byte(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) & 0xff);
        let srcdata = ((method_read_direct(runtime, addr)) & 0xff);
        method_write_direct(runtime, addr, ((srcdata) | (data)));
    }
    function __deref_orl_mem_byte(runtime, p) {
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
    function method_orl_a_byte(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let data = (((__deref_orl_a_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) | (data)));
    }
    function __deref_orl_a_byte(runtime, p) {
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
    function method_orl_a_mem(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_orl_a_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) | (data)));
    }
    function __deref_orl_a_mem(runtime, p) {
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
    function method_orl_a_ir(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = (((__deref_orl_a_ir(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0)) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) | (data)));
    }
    function __deref_orl_a_ir(runtime, p) {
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
    function method_orl_a_r(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = ((method_r_reg(runtime, r)) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) | (data)));
    }
    function method_jnc(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let rel_addr = (((__deref_jnc(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) << 24 >> 24);
        if (((((((members.m_psw ?? 0)) >>> (7)) & 1)) ? 0 : 1)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
        }
    }
    function __deref_jnc(runtime, p) {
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
    function method_anl_mem_a(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_anl_mem_a(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        method_write_direct(runtime, addr, ((data) & ((members.m_acc ?? 0))));
    }
    function __deref_anl_mem_a(runtime, p) {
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
    function method_anl_mem_byte(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let addr = (((__deref_anl_mem_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = (((__deref_anl_mem_byte(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) & 0xff);
        let srcdata = ((method_read_direct(runtime, addr)) & 0xff);
        method_write_direct(runtime, addr, ((srcdata) & (data)));
    }
    function __deref_anl_mem_byte(runtime, p) {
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
    function method_anl_a_byte(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let data = (((__deref_anl_a_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) & (data)));
    }
    function __deref_anl_a_byte(runtime, p) {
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
    function method_anl_a_mem(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_anl_a_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) & (data)));
    }
    function __deref_anl_a_mem(runtime, p) {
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
    function method_anl_a_ir(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = (((__deref_anl_a_ir(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0)) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) & (data)));
    }
    function __deref_anl_a_ir(runtime, p) {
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
    function method_anl_a_r(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = ((method_r_reg(runtime, r)) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) & (data)));
    }
    function method_jz(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let rel_addr = (((__deref_jz(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) << 24 >> 24);
        if (((((members.m_acc ?? 0)) === (0)) ? 1 : 0)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
        }
    }
    function __deref_jz(runtime, p) {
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
    function method_xrl_mem_a(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_xrl_mem_a(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        method_write_direct(runtime, addr, ((data) ^ ((members.m_acc ?? 0))));
    }
    function __deref_xrl_mem_a(runtime, p) {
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
    function method_xrl_mem_byte(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let addr = (((__deref_xrl_mem_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = (((__deref_xrl_mem_byte(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) & 0xff);
        let srcdata = ((method_read_direct(runtime, addr)) & 0xff);
        method_write_direct(runtime, addr, ((srcdata) ^ (data)));
    }
    function __deref_xrl_mem_byte(runtime, p) {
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
    function method_xrl_a_byte(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let data = (((__deref_xrl_a_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) ^ (data)));
    }
    function __deref_xrl_a_byte(runtime, p) {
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
    function method_xrl_a_mem(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_xrl_a_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) ^ (data)));
    }
    function __deref_xrl_a_mem(runtime, p) {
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
    function method_xrl_a_ir(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = (((__deref_xrl_a_ir(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0)) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) ^ (data)));
    }
    function __deref_xrl_a_ir(runtime, p) {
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
    function method_xrl_a_r(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = ((method_r_reg(runtime, r)) & 0xff);
        method_acc_w(runtime, (((members.m_acc ?? 0)) ^ (data)));
    }
    function method_jnz(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let rel_addr = (((__deref_jnz(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) << 24 >> 24);
        if (((((members.m_acc ?? 0)) !== (0)) ? 1 : 0)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
        }
    }
    function __deref_jnz(runtime, p) {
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
    function method_orl_c_bitaddr(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_orl_c_bitaddr(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let bit = ((method_bit_address_r(runtime, addr)) & 0xff);
        members.m_psw = ((((members.m_psw) | (((bit) << (7))))) & 0xff);
    }
    function __deref_orl_c_bitaddr(runtime, p) {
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
    function method_jmp_iadptr(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        members.m_pc = (((((members.m_acc ?? 0)) + ((members.m_dptr ?? 0)))) & 0xffff);
    }
    function method_mov_a_byte(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let data = (((__deref_mov_a_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_acc_w(runtime, data);
    }
    function __deref_mov_a_byte(runtime, p) {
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
    function method_mov_mem_byte(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let addr = (((__deref_mov_mem_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = (((__deref_mov_mem_byte(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) & 0xff);
        method_write_direct(runtime, addr, data);
    }
    function __deref_mov_mem_byte(runtime, p) {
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
    function method_mov_ir_byte(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let data = (((__deref_mov_ir_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        (__deref_mov_ir_byte(runtime, members.m_idata).write_byte?.(method_r_reg(runtime, r), data) ?? 0);
    }
    function __deref_mov_ir_byte(runtime, p) {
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
    function method_mov_r_byte(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let data = (((__deref_mov_r_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_set_reg(runtime, r, data);
    }
    function __deref_mov_r_byte(runtime, p) {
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
    function method_sjmp(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let rel_addr = (((__deref_sjmp(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) << 24 >> 24);
        members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
    }
    function __deref_sjmp(runtime, p) {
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
    function method_anl_c_bitaddr(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_anl_c_bitaddr(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let bit = ((method_bit_address_r(runtime, addr)) & 0xff);
        members.m_psw = ((((members.m_psw) & (((((bit) << (7))) | (127))))) & 0xff);
    }
    function __deref_anl_c_bitaddr(runtime, p) {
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
    function method_movc_a_iapc(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = ((0) & 0xff);
        data = (((__deref_movc_a_iapc(runtime, members.m_program).read_byte?.((((members.m_acc ?? 0)) + ((members.m_pc ?? 0)))) ?? 0)) & 0xff);
        method_acc_w(runtime, data);
    }
    function __deref_movc_a_iapc(runtime, p) {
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
    function method_div_ab(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        if (((((members.m_b ?? 0)) === (0)) ? 1 : 0)) {
            method_set_ov(runtime, 1);
        }
        else {
            let a = ((runtime.divide((members.m_acc ?? 0), (members.m_b ?? 0))) & 0xff);
            let b = (((((members.m_acc ?? 0)) % ((members.m_b ?? 0)))) & 0xff);
            method_acc_w(runtime, a);
            members.m_b = ((b) & 0xff);
            method_set_ov(runtime, 0);
        }
        members.m_psw = ((((members.m_psw) & (127))) & 0xff);
    }
    function method_mov_mem_mem(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let src = ((0) & 0xff);
        let dst = ((0) & 0xff);
        src = (((__deref_mov_mem_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        dst = (((__deref_mov_mem_mem(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) & 0xff);
        method_write_direct(runtime, dst, method_read_direct(runtime, src));
    }
    function __deref_mov_mem_mem(runtime, p) {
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
    function method_mov_mem_ir(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_mov_mem_ir(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_write_direct(runtime, addr, (__deref_mov_mem_ir(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0));
    }
    function __deref_mov_mem_ir(runtime, p) {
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
    function method_mov_mem_r(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_mov_mem_r(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_write_direct(runtime, addr, method_r_reg(runtime, r));
    }
    function __deref_mov_mem_r(runtime, p) {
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
    function method_mov_dptr_byte(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let data_hi = ((0) & 0xff);
        let data_lo = ((0) & 0xff);
        data_hi = (((__deref_mov_dptr_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        data_lo = (((__deref_mov_dptr_byte(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) & 0xff);
        members.m_dptr = ((((((data_hi) << (8))) | (data_lo))) & 0xffff);
    }
    function __deref_mov_dptr_byte(runtime, p) {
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
    function method_mov_bitaddr_c(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_mov_bitaddr_c(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_bit_address_w(runtime, addr, ((((members.m_psw ?? 0)) >>> (7)) & 1));
    }
    function __deref_mov_bitaddr_c(runtime, p) {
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
    function method_movc_a_iadptr(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = (((__deref_movc_a_iadptr(runtime, members.m_program).read_byte?.((((members.m_acc ?? 0)) + ((members.m_dptr ?? 0)))) ?? 0)) & 0xff);
        method_acc_w(runtime, data);
    }
    function __deref_movc_a_iadptr(runtime, p) {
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
    function method_subb_a_byte(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let data = (((__deref_subb_a_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let result = ((runtime.subtract((((members.m_acc ?? 0)) - (data)), ((((members.m_psw ?? 0)) >>> (7)) & 1))) & 0xff);
        method_do_sub_flags(runtime, (members.m_acc ?? 0), data, ((((members.m_psw ?? 0)) >>> (7)) & 1));
        method_acc_w(runtime, result);
    }
    function __deref_subb_a_byte(runtime, p) {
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
    function method_do_sub_flags(runtime, a, data, c) {
        const members = runtime.members;
        a = ((a) & 0xff);
        data = ((data) & 0xff);
        c = ((c) & 0xff);
        let result = ((((a) - (((data) + (c))))) & 0xffff);
        let result1 = ((((((a) << 24 >> 24)) - (((((data) + (c))) << 24 >> 24)))) << 16 >> 16);
        members.m_psw = (((((((members.m_psw ?? 0)) & (127))) | (runtime.shiftRight(((result) & (256)), 1)))) & 0xff);
        result = ((((((a) & (15))) - (((((data) & (15))) + (c))))) & 0xffff);
        method_set_ac(runtime, runtime.shiftRight(((result) & (16)), 4));
        method_set_ov(runtime, (((((Number(result1) < Number(-128)) ? 1 : 0)) || ((((result1) > (127)) ? 1 : 0))) ? 1 : 0));
    }
    function method_subb_a_mem(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_subb_a_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        let result = ((runtime.subtract((((members.m_acc ?? 0)) - (data)), ((((members.m_psw ?? 0)) >>> (7)) & 1))) & 0xff);
        method_do_sub_flags(runtime, (members.m_acc ?? 0), data, ((((members.m_psw ?? 0)) >>> (7)) & 1));
        method_acc_w(runtime, result);
    }
    function __deref_subb_a_mem(runtime, p) {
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
    function method_subb_a_ir(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = (((__deref_subb_a_ir(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0)) & 0xff);
        let result = ((runtime.subtract((((members.m_acc ?? 0)) - (data)), ((((members.m_psw ?? 0)) >>> (7)) & 1))) & 0xff);
        method_do_sub_flags(runtime, (members.m_acc ?? 0), data, ((((members.m_psw ?? 0)) >>> (7)) & 1));
        method_acc_w(runtime, result);
    }
    function __deref_subb_a_ir(runtime, p) {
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
    function method_subb_a_r(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = ((method_r_reg(runtime, r)) & 0xff);
        let result = ((runtime.subtract((((members.m_acc ?? 0)) - (data)), ((((members.m_psw ?? 0)) >>> (7)) & 1))) & 0xff);
        method_do_sub_flags(runtime, (members.m_acc ?? 0), data, ((((members.m_psw ?? 0)) >>> (7)) & 1));
        method_acc_w(runtime, result);
    }
    function method_orl_c_nbitaddr(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_orl_c_nbitaddr(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let bit = ((method_bit_address_r(runtime, addr)) & 0xff);
        bit = (((((~bit)) & (1))) & 0xff);
        members.m_psw = ((((members.m_psw) | (((bit) << (7))))) & 0xff);
    }
    function __deref_orl_c_nbitaddr(runtime, p) {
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
    function method_mov_c_bitaddr(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_mov_c_bitaddr(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_set_cy(runtime, method_bit_address_r(runtime, addr));
    }
    function __deref_mov_c_bitaddr(runtime, p) {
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
    function method_inc_dptr(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        members.m_dptr = ((((members.m_dptr) + (1))) & 0xffff);
    }
    function method_mul_ab(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let result = (((((members.m_acc ?? 0)) * ((members.m_b ?? 0)))) & 0xffff);
        members.m_b = ((((runtime.shiftRight(((result) & (65280)), 8)) & 0xff)) & 0xff);
        method_acc_w(runtime, ((((result) & (255))) & 0xff));
        method_set_ov(runtime, runtime.shiftRight(((result) & (256)), 8));
        members.m_psw = ((((members.m_psw) & (127))) & 0xff);
    }
    function method_illegal(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        0;
    }
    function method_mov_ir_mem(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_mov_ir_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        (__deref_mov_ir_mem(runtime, members.m_idata).write_byte?.(method_r_reg(runtime, r), method_read_direct(runtime, addr)) ?? 0);
    }
    function __deref_mov_ir_mem(runtime, p) {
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
    function method_mov_r_mem(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_mov_r_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_set_reg(runtime, r, method_read_direct(runtime, addr));
    }
    function __deref_mov_r_mem(runtime, p) {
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
    function method_anl_c_nbitaddr(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_anl_c_nbitaddr(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let bit = ((method_bit_address_r(runtime, addr)) & 0xff);
        bit = (((((~bit)) & (1))) & 0xff);
        members.m_psw = ((((members.m_psw) & (((((bit) << (7))) | (127))))) & 0xff);
    }
    function __deref_anl_c_nbitaddr(runtime, p) {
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
    function method_cpl_bitaddr(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_cpl_bitaddr(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = (((((~method_bit_address_r(runtime, addr))) & (1))) & 0xff);
        method_bit_address_w(runtime, addr, data);
    }
    function __deref_cpl_bitaddr(runtime, p) {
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
    function method_cpl_c(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        members.m_psw = ((((members.m_psw) ^ (128))) & 0xff);
    }
    function method_cjne_a_byte(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let data = (((__deref_cjne_a_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let rel_addr = (((__deref_cjne_a_byte(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) << 24 >> 24);
        if (((((members.m_acc ?? 0)) !== (data)) ? 1 : 0)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
        }
        method_set_cy(runtime, ((((members.m_acc ?? 0)) < (data)) ? 1 : 0));
    }
    function __deref_cjne_a_byte(runtime, p) {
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
    function method_cjne_a_mem(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let addr = (((__deref_cjne_a_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let rel_addr = (((__deref_cjne_a_mem(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) << 24 >> 24);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        if (((((members.m_acc ?? 0)) !== (data)) ? 1 : 0)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
        }
        method_set_cy(runtime, ((((members.m_acc ?? 0)) < (data)) ? 1 : 0));
    }
    function __deref_cjne_a_mem(runtime, p) {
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
    function method_cjne_ir_byte(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let data = (((__deref_cjne_ir_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let rel_addr = (((__deref_cjne_ir_byte(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) << 24 >> 24);
        let srcdata = (((__deref_cjne_ir_byte(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0)) & 0xff);
        if ((((srcdata) !== (data)) ? 1 : 0)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
        }
        method_set_cy(runtime, (((srcdata) < (data)) ? 1 : 0));
    }
    function __deref_cjne_ir_byte(runtime, p) {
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
    function method_cjne_r_byte(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let data = (((__deref_cjne_r_byte(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let rel_addr = (((__deref_cjne_r_byte(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) << 24 >> 24);
        let srcdata = ((method_r_reg(runtime, r)) & 0xff);
        if ((((srcdata) !== (data)) ? 1 : 0)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
        }
        method_set_cy(runtime, (((srcdata) < (data)) ? 1 : 0));
    }
    function __deref_cjne_r_byte(runtime, p) {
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
    function method_push(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_push(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        members.m_sp = ((((members.m_sp) + (1))) & 0xff);
        (__deref_push(runtime, members.m_idata).write_byte?.((members.m_sp ?? 0), method_read_direct(runtime, addr)) ?? 0);
    }
    function __deref_push(runtime, p) {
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
    function method_clr_bitaddr(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_clr_bitaddr(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_bit_address_w(runtime, addr, 0);
    }
    function __deref_clr_bitaddr(runtime, p) {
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
    function method_clr_c(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        members.m_psw = ((((members.m_psw) & (127))) & 0xff);
    }
    function method_swap_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let a_nib_lo = ((0) & 0xff);
        let a_nib_hi = ((0) & 0xff);
        a_nib_hi = (((((((members.m_acc ?? 0)) & (15))) << (4))) & 0xff);
        a_nib_lo = ((runtime.shiftRight((((members.m_acc ?? 0)) & (240)), 4)) & 0xff);
        method_acc_w(runtime, ((a_nib_hi) | (a_nib_lo)));
    }
    function method_xch_a_mem(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_xch_a_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let data = ((method_read_direct(runtime, addr)) & 0xff);
        let oldacc = (((members.m_acc ?? 0)) & 0xff);
        method_acc_w(runtime, data);
        method_write_direct(runtime, addr, oldacc);
    }
    function __deref_xch_a_mem(runtime, p) {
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
    function method_xch_a_ir(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = (((__deref_xch_a_ir(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0)) & 0xff);
        let oldacc = (((members.m_acc ?? 0)) & 0xff);
        method_acc_w(runtime, data);
        (__deref_xch_a_ir(runtime, members.m_idata).write_byte?.(method_r_reg(runtime, r), oldacc) ?? 0);
    }
    function __deref_xch_a_ir(runtime, p) {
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
    function method_xch_a_r(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = ((method_r_reg(runtime, r)) & 0xff);
        let oldacc = (((members.m_acc ?? 0)) & 0xff);
        method_acc_w(runtime, data);
        method_set_reg(runtime, r, oldacc);
    }
    function method_pop(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_pop(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_write_direct(runtime, addr, (__deref_pop(runtime, members.m_idata).read_byte?.((members.m_sp ?? 0)) ?? 0));
        members.m_sp = ((((members.m_sp) - (1))) & 0xff);
    }
    function __deref_pop(runtime, p) {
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
    function method_setb_bitaddr(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_setb_bitaddr(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_bit_address_w(runtime, addr, 1);
    }
    function __deref_setb_bitaddr(runtime, p) {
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
    function method_setb_c(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        members.m_psw = ((((members.m_psw) | (128))) & 0xff);
    }
    function method_da_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let new_acc = (((((members.m_acc ?? 0)) & (255))) & 0xffff);
        if ((((((((members.m_psw ?? 0)) >>> (6)) & 1)) || (((Number(((new_acc) & (15))) > Number(9)) ? 1 : 0))) ? 1 : 0)) {
            new_acc = ((((new_acc) + (6))) & 0xffff);
        }
        if (((((((((((members.m_psw ?? 0)) >>> (7)) & 1)) || (((Number(((new_acc) & (240))) > Number(144)) ? 1 : 0))) ? 1 : 0)) || (((new_acc) & (-256)))) ? 1 : 0)) {
            new_acc = ((((new_acc) + (96))) & 0xffff);
        }
        method_acc_w(runtime, ((new_acc) & (255)));
        if (((new_acc) & (-256))) {
            members.m_psw = ((((members.m_psw) | (128))) & 0xff);
        }
    }
    function method_djnz_mem(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let addr = (((__deref_djnz_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        let rel_addr = (((__deref_djnz_mem(runtime, members.m_program).read_byte?.((__t1 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t1)) ?? 0)) << 24 >> 24);
        let data = ((runtime.subtract(method_read_direct(runtime, addr), 1)) & 0xff);
        method_write_direct(runtime, addr, data);
        if ((((data) !== (0)) ? 1 : 0)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
        }
    }
    function __deref_djnz_mem(runtime, p) {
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
    function method_xchd_a_ir(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let acc = (((members.m_acc ?? 0)) & 0xff);
        let ir_data = (((__deref_xchd_a_ir(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0)) & 0xff);
        method_acc_w(runtime, ((((acc) & (240))) | (((ir_data) & (15)))));
        (__deref_xchd_a_ir(runtime, members.m_idata).write_byte?.(method_r_reg(runtime, r), ((((ir_data) & (240))) | (((acc) & (15))))) ?? 0);
    }
    function __deref_xchd_a_ir(runtime, p) {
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
    function method_djnz_r(runtime, r) {
        const members = runtime.members;
        let __t0, __t1;
        r = ((r) & 0xff);
        let rel_addr = (((__deref_djnz_r(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) << 24 >> 24);
        method_set_reg(runtime, r, runtime.subtract(method_r_reg(runtime, r), 1));
        if (((((__t1 = method_r_reg(runtime, r)) == null ? 0 : Number(__t1)) !== 0) ? 1 : 0)) {
            members.m_pc = (((((members.m_pc ?? 0)) + (rel_addr))) & 0xffff);
        }
    }
    function __deref_djnz_r(runtime, p) {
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
    function method_movx_a_idptr(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let addr = ((method_external_ram_iaddr(runtime, (members.m_dptr ?? 0), 65535)) >>> 0);
        let byte = (((__deref_movx_a_idptr(runtime, members.m_xdata).read_byte?.(addr) ?? 0)) & 0xff);
        method_acc_w(runtime, byte);
    }
    function __deref_movx_a_idptr(runtime, p) {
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
    function method_movx_a_ir(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let addr = ((method_external_ram_iaddr(runtime, method_r_reg(runtime, r), 255)) >>> 0);
        let byte = (((__deref_movx_a_ir(runtime, members.m_xdata).read_byte?.(addr) ?? 0)) & 0xff);
        method_acc_w(runtime, byte);
    }
    function __deref_movx_a_ir(runtime, p) {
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
    function method_clr_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        method_acc_w(runtime, 0);
    }
    function method_mov_a_mem(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_mov_a_mem(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_acc_w(runtime, method_read_direct(runtime, addr));
    }
    function __deref_mov_a_mem(runtime, p) {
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
    function method_mov_a_ir(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        method_acc_w(runtime, (__deref_mov_a_ir(runtime, members.m_idata).read_byte?.(method_r_reg(runtime, r)) ?? 0));
    }
    function __deref_mov_a_ir(runtime, p) {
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
    function method_mov_a_r(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        method_acc_w(runtime, method_r_reg(runtime, r));
    }
    function method_movx_idptr_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let addr = ((method_external_ram_iaddr(runtime, (members.m_dptr ?? 0), 65535)) >>> 0);
        (__deref_movx_idptr_a(runtime, members.m_xdata).write_byte?.(addr, (members.m_acc ?? 0)) ?? 0);
    }
    function __deref_movx_idptr_a(runtime, p) {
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
    function method_movx_ir_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let addr = ((method_external_ram_iaddr(runtime, method_r_reg(runtime, r), 255)) >>> 0);
        (__deref_movx_ir_a(runtime, members.m_xdata).write_byte?.(addr, (members.m_acc ?? 0)) ?? 0);
    }
    function __deref_movx_ir_a(runtime, p) {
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
    function method_cpl_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        let data = (((((~(members.m_acc ?? 0))) & (255))) & 0xff);
        method_acc_w(runtime, data);
    }
    function method_mov_mem_a(runtime, r) {
        const members = runtime.members;
        let __t0;
        r = ((r) & 0xff);
        let addr = (((__deref_mov_mem_a(runtime, members.m_program).read_byte?.((__t0 = (members.m_pc ?? 0), members.m_pc = ((((members.m_pc) + (1))) & 0xffff), __t0)) ?? 0)) & 0xff);
        method_write_direct(runtime, addr, (members.m_acc ?? 0));
    }
    function __deref_mov_mem_a(runtime, p) {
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
    function method_mov_ir_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        (__deref_mov_ir_a(runtime, members.m_idata).write_byte?.(method_r_reg(runtime, r), (members.m_acc ?? 0)) ?? 0);
    }
    function __deref_mov_ir_a(runtime, p) {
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
    function method_mov_r_a(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        method_set_reg(runtime, r, (members.m_acc ?? 0));
    }
    function method_burn_cycles(runtime, cycles) {
        const members = runtime.members;
        let __t0;
        while ((__t0 = cycles, cycles = ((((cycles) - (1))) | 0), __t0)) {
            members.m_icount = ((((members.m_icount) - (1))) | 0);
            method_update_timer_t0(runtime, 1);
            method_update_timer_t1(runtime, 1);
            method_update_timer_t2(runtime, 1);
            method_transmit_receive(runtime, 0);
        }
    }
    function method_update_timer_t0(runtime, cycles) {
        const members = runtime.members;
        let mode = ((((((((((members.m_tmod ?? 0)) >>> (1)) & 1)) << (1))) | (((((members.m_tmod ?? 0)) >>> (0)) & 1)))) | 0);
        let count = ((0) >>> 0);
        if (((((members.m_tcon ?? 0)) >>> (4)) & 1)) {
            let delta = ((((((((members.m_tmod ?? 0)) >>> (2)) & 1)) ? ((members.m_t0_cnt ?? 0)) : (cycles))) >>> 0);
            members.m_t0_cnt = ((0) | 0);
            if ((((((((members.m_tmod ?? 0)) >>> (3)) & 1)) && (((((((members.m_tcon ?? 0)) >>> (1)) & 1)) ? 0 : 1))) ? 1 : 0)) {
                delta = ((0) >>> 0);
            }
            switch (mode) {
                case 0:
                    {
                        count = (((((((members.m_th0 ?? 0)) << (5))) | ((((members.m_tl0 ?? 0)) & (31))))) >>> 0);
                        count = ((((count) + (delta))) >>> 0);
                        if (((count) & (4294959104))) {
                            method_set_tf0(runtime, 1);
                        }
                        members.m_th0 = ((((((count) >>> (5))) & (255))) & 0xff);
                        members.m_tl0 = ((((count) & (31))) & 0xff);
                        break;
                    }
                case 1:
                    {
                        count = (((((((members.m_th0 ?? 0)) << (8))) | ((members.m_tl0 ?? 0)))) >>> 0);
                        count = ((((count) + (delta))) >>> 0);
                        if (((count) & (4294901760))) {
                            method_set_tf0(runtime, 1);
                        }
                        members.m_th0 = ((((((count) >>> (8))) & (255))) & 0xff);
                        members.m_tl0 = ((((count) & (255))) & 0xff);
                        break;
                    }
                case 2:
                    {
                        count = (((((((members.m_tl0 ?? 0)) >>> 0)) + (delta))) >>> 0);
                        if (((count) & (4294967040))) {
                            method_set_tf0(runtime, 1);
                            count = ((((count) + ((members.m_th0 ?? 0)))) >>> 0);
                        }
                        members.m_tl0 = ((((count) & (255))) & 0xff);
                        break;
                    }
                case 3:
                    {
                        count = (((((((members.m_tl0 ?? 0)) >>> 0)) + (delta))) >>> 0);
                        if (((count) & (4294967040))) {
                            method_set_tf0(runtime, 1);
                        }
                        members.m_tl0 = ((((count) & (255))) & 0xff);
                        break;
                    }
            }
        }
        if (((((members.m_tcon ?? 0)) >>> (6)) & 1)) {
            switch (mode) {
                case 3:
                    {
                        count = (((((((members.m_th0 ?? 0)) >>> 0)) + (cycles))) >>> 0);
                        if (((count) & (4294967040))) {
                            method_set_tf1(runtime, 1);
                        }
                        members.m_th0 = ((((count) & (255))) & 0xff);
                        break;
                    }
            }
        }
    }
    function method_update_timer_t1(runtime, cycles) {
        const members = runtime.members;
        let mode = ((((((((((members.m_tmod ?? 0)) >>> (5)) & 1)) << (1))) | (((((members.m_tmod ?? 0)) >>> (4)) & 1)))) & 0xff);
        let mode_0 = ((((((((((members.m_tmod ?? 0)) >>> (1)) & 1)) << (1))) | (((((members.m_tmod ?? 0)) >>> (0)) & 1)))) & 0xff);
        let count = ((0) >>> 0);
        if ((((mode_0) !== (3)) ? 1 : 0)) {
            if (((((members.m_tcon ?? 0)) >>> (6)) & 1)) {
                let overflow = ((0) >>> 0);
                let delta = ((((((((members.m_tmod ?? 0)) >>> (6)) & 1)) ? ((members.m_t1_cnt ?? 0)) : (cycles))) >>> 0);
                members.m_t1_cnt = ((0) | 0);
                if ((((((((members.m_tmod ?? 0)) >>> (7)) & 1)) && (((((((members.m_tcon ?? 0)) >>> (3)) & 1)) ? 0 : 1))) ? 1 : 0)) {
                    delta = ((0) >>> 0);
                }
                switch (mode) {
                    case 0:
                        {
                            count = (((((((members.m_th1 ?? 0)) << (5))) | ((((members.m_tl1 ?? 0)) & (31))))) >>> 0);
                            count = ((((count) + (delta))) >>> 0);
                            overflow = ((((count) & (4294959104))) >>> 0);
                            members.m_th1 = ((((((count) >>> (5))) & (255))) & 0xff);
                            members.m_tl1 = ((((count) & (31))) & 0xff);
                            break;
                        }
                    case 1:
                        {
                            count = (((((((members.m_th1 ?? 0)) << (8))) | ((members.m_tl1 ?? 0)))) >>> 0);
                            count = ((((count) + (delta))) >>> 0);
                            overflow = ((((count) & (4294901760))) >>> 0);
                            members.m_th1 = ((((((count) >>> (8))) & (255))) & 0xff);
                            members.m_tl1 = ((((count) & (255))) & 0xff);
                            break;
                        }
                    case 2:
                        {
                            count = (((((((members.m_tl1 ?? 0)) >>> 0)) + (delta))) >>> 0);
                            overflow = ((((count) & (4294967040))) >>> 0);
                            if (overflow) {
                                count = ((((count) + ((members.m_th1 ?? 0)))) >>> 0);
                            }
                            members.m_tl1 = ((((count) & (255))) & 0xff);
                            break;
                        }
                    case 3:
                        {
                            break;
                        }
                }
                if (overflow) {
                    method_set_tf1(runtime, 1);
                    method_transmit_receive(runtime, 1);
                }
            }
        }
        else {
            let overflow = ((0) >>> 0);
            let delta = ((cycles) >>> 0);
            members.m_t1_cnt = ((0) | 0);
            switch (mode) {
                case 0:
                    {
                        count = (((((((members.m_th1 ?? 0)) << (5))) | ((((members.m_tl1 ?? 0)) & (31))))) >>> 0);
                        count = ((((count) + (delta))) >>> 0);
                        overflow = ((((count) & (4294959104))) >>> 0);
                        members.m_th1 = ((((((count) >>> (5))) & (255))) & 0xff);
                        members.m_tl1 = ((((count) & (31))) & 0xff);
                        break;
                    }
                case 1:
                    {
                        count = (((((((members.m_th1 ?? 0)) << (8))) | ((members.m_tl1 ?? 0)))) >>> 0);
                        count = ((((count) + (delta))) >>> 0);
                        overflow = ((((count) & (4294901760))) >>> 0);
                        members.m_th1 = ((((((count) >>> (8))) & (255))) & 0xff);
                        members.m_tl1 = ((((count) & (255))) & 0xff);
                        break;
                    }
                case 2:
                    {
                        count = (((((((members.m_tl1 ?? 0)) >>> 0)) + (delta))) >>> 0);
                        overflow = ((((count) & (4294967040))) >>> 0);
                        if (overflow) {
                            count = ((((count) + ((members.m_th1 ?? 0)))) >>> 0);
                        }
                        members.m_tl1 = ((((count) & (255))) & 0xff);
                        break;
                    }
                case 3:
                    {
                        break;
                    }
            }
            if (overflow) {
                method_transmit_receive(runtime, 1);
            }
        }
    }
    function method_transmit_receive(runtime, source) {
        const members = runtime.members;
        const h_m_uart = members.m_uart ?? 0;
        let mode = ((((((((((members.m_scon ?? 0)) >>> (7)) & 1)) << (1))) | (((((members.m_scon ?? 0)) >>> (6)) & 1)))) | 0);
        if ((((source) === (1)) ? 1 : 0)) {
            h_m_uart.smod_div = ((((((h_m_uart.smod_div) + (1))) & (((((((members.m_pcon ?? 0)) >>> (7)) & 1)) ? 0 : 1)))) | 0);
        }
        switch (mode) {
            case 0:
                {
                    if ((((source) === (0)) ? 1 : 0)) {
                        switch (h_m_uart.txbit) {
                            case 0:
                                {
                                    break;
                                }
                            case 2:
                                {
                                    members.m_p3 = ((((members.m_p3) | (3))) & 0xff);
                                    runtime.readIndex((members.m_port_out_cb ?? 0), 3)((members.m_p3 ?? 0));
                                    h_m_uart.txbit = ((3) & 0xff);
                                    break;
                                }
                            case 3:
                            case 4:
                            case 5:
                            case 6:
                            case 7:
                            case 8:
                            case 9:
                            case 10:
                                {
                                    members.m_p3 = ((((members.m_p3) & (-4))) & 0xff);
                                    if ((((h_m_uart.data_out) >>> (((h_m_uart.txbit) - (3)))) & 1)) {
                                        members.m_p3 = ((((members.m_p3) | (1))) & 0xff);
                                    }
                                    runtime.readIndex((members.m_port_out_cb ?? 0), 3)((members.m_p3 ?? 0));
                                    if (((Number(h_m_uart.txbit) === Number(10)) ? 1 : 0)) {
                                        method_set_ti(runtime, 1);
                                        h_m_uart.txbit = ((12) & 0xff);
                                    }
                                    else {
                                        h_m_uart.txbit = ((((h_m_uart.txbit) + (1))) & 0xff);
                                    }
                                    break;
                                }
                            case 12:
                                {
                                    members.m_p3 = ((((members.m_p3) | (3))) & 0xff);
                                    runtime.readIndex((members.m_port_out_cb ?? 0), 3)((members.m_p3 ?? 0));
                                    h_m_uart.txbit = ((0) & 0xff);
                                    break;
                                }
                        }
                    }
                    return;
                }
            case 1:
            case 3:
                {
                    method_handle_8bit_uart_clock(runtime, source);
                    break;
                }
            case 2:
                {
                    h_m_uart.rx_clk = ((((h_m_uart.rx_clk) + ((((((source) === (0)) ? 1 : 0)) ? (((((((members.m_pcon ?? 0)) >>> (7)) & 1)) ? (6) : (3))) : (0))))) | 0);
                    h_m_uart.tx_clk = ((((h_m_uart.tx_clk) + ((((((source) === (0)) ? 1 : 0)) ? (((((((members.m_pcon ?? 0)) >>> (7)) & 1)) ? (6) : (3))) : (0))))) | 0);
                    break;
                }
        }
        if ((((h_m_uart.tx_clk) >= (16)) ? 1 : 0)) {
            h_m_uart.tx_clk = ((((h_m_uart.tx_clk) & (15))) | 0);
            switch (h_m_uart.txbit) {
                case 0:
                    {
                        method_transmit(runtime, 1);
                        break;
                    }
                case 2:
                    {
                        0;
                        method_transmit(runtime, 0);
                        h_m_uart.txbit = ((3) & 0xff);
                        break;
                    }
                case 3:
                case 4:
                case 5:
                case 6:
                case 7:
                case 8:
                case 9:
                case 10:
                    {
                        0;
                        method_transmit(runtime, (((h_m_uart.data_out) >>> (((h_m_uart.txbit) - (3)))) & 1));
                        if (((((((mode) === (1)) ? 1 : 0)) && (((Number(h_m_uart.txbit) === Number(10)) ? 1 : 0))) ? 1 : 0)) {
                            h_m_uart.txbit = ((12) & 0xff);
                        }
                        else {
                            h_m_uart.txbit = ((((h_m_uart.txbit) + (1))) & 0xff);
                        }
                        break;
                    }
                case 11:
                    {
                        0;
                        method_transmit(runtime, ((((members.m_scon ?? 0)) >>> (3)) & 1));
                        h_m_uart.txbit = ((12) & 0xff);
                        break;
                    }
                case 12:
                    {
                        0;
                        method_transmit(runtime, 1);
                        method_set_ti(runtime, 1);
                        h_m_uart.txbit = ((0) & 0xff);
                        break;
                    }
            }
        }
        if (((((((h_m_uart.rx_clk) >= (16)) ? 1 : 0)) || (((Number(h_m_uart.rxbit) < Number(2)) ? 1 : 0))) ? 1 : 0)) {
            h_m_uart.rx_clk = ((((h_m_uart.rx_clk) & (15))) | 0);
            if (((((members.m_scon ?? 0)) >>> (4)) & 1)) {
                let data = (((((runtime.readIndex((members.m_port_in_cb ?? 0), 3)()) >>> (0)) & 1)) | 0);
                switch (h_m_uart.rxbit) {
                    case 0:
                        {
                            if (data) {
                                h_m_uart.rxbit = ((1) & 0xff);
                            }
                            break;
                        }
                    case 1:
                        {
                            if (((data) ? 0 : 1)) {
                                0;
                                h_m_uart.rxbit = ((2) & 0xff);
                                h_m_uart.rx_clk = ((8) | 0);
                            }
                            break;
                        }
                    case 2:
                        {
                            if (((data) ? 0 : 1)) {
                                0;
                                h_m_uart.data_in = ((0) & 0xff);
                                h_m_uart.rxbit = ((3) & 0xff);
                            }
                            else {
                                h_m_uart.rxbit = ((1) & 0xff);
                            }
                            break;
                        }
                    case 3:
                    case 4:
                    case 5:
                    case 6:
                    case 7:
                    case 8:
                    case 9:
                    case 10:
                        {
                            0;
                            if (data) {
                                h_m_uart.data_in = ((((h_m_uart.data_in) | (((1) << (((h_m_uart.rxbit) - (3))))))) & 0xff);
                            }
                            if (((((((mode) === (1)) ? 1 : 0)) && (((Number(h_m_uart.rxbit) === Number(10)) ? 1 : 0))) ? 1 : 0)) {
                                h_m_uart.rxbit = ((12) & 0xff);
                            }
                            else {
                                h_m_uart.rxbit = ((((h_m_uart.rxbit) + (1))) & 0xff);
                            }
                            break;
                        }
                    case 11:
                        {
                            0;
                            h_m_uart.rxb8 = ((data) & 0xff);
                            h_m_uart.rxbit = ((12) & 0xff);
                            break;
                        }
                    case 12:
                        {
                            if (((((((members.m_scon ?? 0)) >>> (0)) & 1)) ? 0 : 1)) {
                                switch (mode) {
                                    case 1:
                                        {
                                            0;
                                            members.m_sbuf = ((h_m_uart.data_in) & 0xff);
                                            if (((((((members.m_scon ?? 0)) >>> (5)) & 1)) ? 0 : 1)) {
                                                method_set_rb8(runtime, data);
                                                method_set_ri(runtime, 1);
                                            }
                                            else {
                                                if (data) {
                                                    method_set_ri(runtime, 1);
                                                }
                                            }
                                            break;
                                        }
                                    case 2:
                                    case 3:
                                        {
                                            0;
                                            members.m_sbuf = ((h_m_uart.data_in) & 0xff);
                                            method_set_rb8(runtime, h_m_uart.rxb8);
                                            if ((((((((((members.m_scon ?? 0)) >>> (5)) & 1)) ? 0 : 1)) || (((((members.m_scon ?? 0)) >>> (2)) & 1))) ? 1 : 0)) {
                                                method_set_ri(runtime, 1);
                                            }
                                            break;
                                        }
                                }
                            }
                            else {
                                0;
                            }
                            if (data) {
                                h_m_uart.rxbit = ((1) & 0xff);
                            }
                            else {
                                h_m_uart.rxbit = ((0) & 0xff);
                            }
                            break;
                        }
                }
            }
        }
    }
    function method_set_ti(runtime, state) {
        const members = runtime.members;
        let __inline15_state = ((state) ? 1 : 0);
        if (__inline15_state) {
            members.m_scon = ((((members.m_scon) | (2))) & 0xff);
        }
        else {
            members.m_scon = ((((members.m_scon) & (-3))) & 0xff);
        }
    }
    function method_set_rb8(runtime, state) {
        const members = runtime.members;
        let __inline14_state = ((state) ? 1 : 0);
        if (__inline14_state) {
            members.m_scon = ((((members.m_scon) | (4))) & 0xff);
        }
        else {
            members.m_scon = ((((members.m_scon) & (-5))) & 0xff);
        }
    }
    function method_set_ri(runtime, state) {
        const members = runtime.members;
        let __inline16_state = ((state) ? 1 : 0);
        if (__inline16_state) {
            members.m_scon = ((((members.m_scon) | (1))) & 0xff);
        }
        else {
            members.m_scon = ((((members.m_scon) & (-2))) & 0xff);
        }
    }
    function method_update_timer_t2(runtime, cycles) {
        const members = runtime.members;
    }
    function method_handle_ta_window(runtime) {
        const members = runtime.members;
    }
    function method_port_in_cb_1(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_port_in_cb_1(runtime, runtime.readIndex((members.m_port_in_cb ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_port_in_cb ?? 0), 1), "bind"));
    }
    function __deref_port_in_cb_1(runtime, p) {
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
    function method_port_out_cb_1(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_port_out_cb_1(runtime, runtime.readIndex((members.m_port_out_cb ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_port_out_cb ?? 0), 1), "bind"));
    }
    function __deref_port_out_cb_1(runtime, p) {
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
        return runtime.wide("/", runtime.wide("-", runtime.wide("+", clocks, 12), 1), 12);
    }
    function method_execute_cycles_to_clocks(runtime, cycles) {
        const members = runtime.members;
        return runtime.wide("*", cycles, 12);
    }
    function method_execute_min_cycles(runtime) {
        const members = runtime.members;
        return ((1) >>> 0);
    }
    function method_execute_max_cycles(runtime) {
        const members = runtime.members;
        return ((6) >>> 0);
    }
    function method_set_rs(runtime, state) {
        const members = runtime.members;
        state = ((state) & 0xff);
        members.m_psw = (((((((members.m_psw ?? 0)) & (-25))) | (((state) << (3))))) & 0xff);
    }
    function method_mcs51_cpu_device__port_in_cb_1(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_mcs51_cpu_device__port_in_cb_1(runtime, runtime.readIndex((members.m_port_in_cb ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_port_in_cb ?? 0), 1), "bind"));
    }
    function __deref_mcs51_cpu_device__port_in_cb_1(runtime, p) {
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
    function method_mcs51_cpu_device__port_out_cb_1(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_mcs51_cpu_device__port_out_cb_1(runtime, runtime.readIndex((members.m_port_out_cb ?? 0), 1)), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(runtime.readIndex((members.m_port_out_cb ?? 0), 1), "bind"));
    }
    function __deref_mcs51_cpu_device__port_out_cb_1(runtime, p) {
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
    function method_mcs51_cpu_device__execute_clocks_to_cycles(runtime, clocks) {
        const members = runtime.members;
        return runtime.wide("/", runtime.wide("-", runtime.wide("+", clocks, 12), 1), 12);
    }
    function method_mcs51_cpu_device__execute_cycles_to_clocks(runtime, cycles) {
        const members = runtime.members;
        return runtime.wide("*", cycles, 12);
    }
    function method_mcs51_cpu_device__execute_min_cycles(runtime) {
        const members = runtime.members;
        return ((1) >>> 0);
    }
    function method_mcs51_cpu_device__execute_max_cycles(runtime) {
        const members = runtime.members;
        return ((6) >>> 0);
    }
    function method_mcs51_cpu_device__read_direct(runtime, r) {
        const members = runtime.members;
        r = ((r) & 0xff);
        return (((((((r) < (128)) ? 1 : 0)) ? ((__deref_mcs51_cpu_device__read_direct(runtime, members.m_idata).read_byte?.(r) ?? 0)) : ((__deref_mcs51_cpu_device__read_direct(runtime, members.m_sfr).read_byte?.(r) ?? 0)))) & 0xff);
    }
    function __deref_mcs51_cpu_device__read_direct(runtime, p) {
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
    function method_mcs51_cpu_device__set_rs(runtime, state) {
        const members = runtime.members;
        state = ((state) & 0xff);
        members.m_psw = (((((((members.m_psw ?? 0)) & (-25))) | (((state) << (3))))) & 0xff);
    }
    function method___state_read_0(runtime) {
        const members = runtime.members;
        return (members.m_pc ?? 0);
    }
    function method___state_write_0(runtime, value) {
        const members = runtime.members;
        members.m_pc = ((value) & 0xffff);
    }
    function method___state_read_1(runtime) {
        const members = runtime.members;
        return (members.m_sp ?? 0);
    }
    function method___state_write_1(runtime, value) {
        const members = runtime.members;
        members.m_sp = ((value) & 0xff);
    }
    function method___state_read_2(runtime) {
        const members = runtime.members;
        return (members.m_psw ?? 0);
    }
    function method___state_write_2(runtime, value) {
        const members = runtime.members;
        members.m_psw = ((value) & 0xff);
    }
    function method___state_read_3(runtime) {
        const members = runtime.members;
        return (members.m_acc ?? 0);
    }
    function method___state_write_3(runtime, value) {
        const members = runtime.members;
        members.m_acc = ((value) & 0xff);
    }
    function method___state_read_4(runtime) {
        const members = runtime.members;
        return (members.m_b ?? 0);
    }
    function method___state_write_4(runtime, value) {
        const members = runtime.members;
        members.m_b = ((value) & 0xff);
    }
    function method___state_read_5(runtime) {
        const members = runtime.members;
        return (members.m_dptr ?? 0);
    }
    function method___state_write_5(runtime, value) {
        const members = runtime.members;
        members.m_dptr = ((value) & 0xffff);
    }
    function method___state_read_6(runtime) {
        const members = runtime.members;
        return (members.m_ie ?? 0);
    }
    function method___state_write_6(runtime, value) {
        const members = runtime.members;
        members.m_ie = ((value) & 0xff);
    }
    function method___state_read_7(runtime) {
        const members = runtime.members;
        return (members.m_ip ?? 0);
    }
    function method___state_write_7(runtime, value) {
        const members = runtime.members;
        members.m_ip = ((value) & 0xff);
    }
    function method___state_read_8(runtime) {
        const members = runtime.members;
        return (members.m_tcon ?? 0);
    }
    function method___state_write_8(runtime, value) {
        const members = runtime.members;
        members.m_tcon = ((value) & 0xff);
    }
    function method___state_read_9(runtime) {
        const members = runtime.members;
        return (members.m_tmod ?? 0);
    }
    function method___state_write_9(runtime, value) {
        const members = runtime.members;
        members.m_tmod = ((value) & 0xff);
    }
    function method___state_read_10(runtime) {
        const members = runtime.members;
        return (members.m_tl0 ?? 0);
    }
    function method___state_write_10(runtime, value) {
        const members = runtime.members;
        members.m_tl0 = ((value) & 0xff);
    }
    function method___state_read_11(runtime) {
        const members = runtime.members;
        return (members.m_th0 ?? 0);
    }
    function method___state_write_11(runtime, value) {
        const members = runtime.members;
        members.m_th0 = ((value) & 0xff);
    }
    function method___state_read_12(runtime) {
        const members = runtime.members;
        return (members.m_tl1 ?? 0);
    }
    function method___state_write_12(runtime, value) {
        const members = runtime.members;
        members.m_tl1 = ((value) & 0xff);
    }
    function method___state_read_13(runtime) {
        const members = runtime.members;
        return (members.m_th1 ?? 0);
    }
    function method___state_write_13(runtime, value) {
        const members = runtime.members;
        members.m_th1 = ((value) & 0xff);
    }
    function method___state_read_14(runtime) {
        const members = runtime.members;
        return (members.m_pc ?? 0);
    }
    function method___state_write_14(runtime, value) {
        const members = runtime.members;
        members.m_pc = ((value) & 0xffff);
    }
    function method___state_read_15(runtime) {
        const members = runtime.members;
        return (members.m_pc ?? 0);
    }
    function method___state_write_15(runtime, value) {
        const members = runtime.members;
        members.m_pc = ((value) & 0xffff);
    }
    function method___state_read_16(runtime) {
        const members = runtime.members;
        return (members.m_rtemp ?? 0);
    }
    function method___state_write_16(runtime, value) {
        const members = runtime.members;
        members.m_rtemp = ((value) & 0xff);
    }
    function method_device_start__lambda1(runtime, p) {
        const members = runtime.members;
        method_p0_w(runtime, p);
    }
    function method_device_start__lambda3(runtime, p) {
        const members = runtime.members;
        method_p1_w(runtime, p);
    }
    function method_device_start__lambda5(runtime, p) {
        const members = runtime.members;
        method_p2_w(runtime, p);
    }
    function method_device_start__lambda7(runtime, p) {
        const members = runtime.members;
        method_p3_w(runtime, p);
    }
    function method_device_start__lambda8(runtime) {
        const members = runtime.members;
        return method_r_reg(runtime, 0);
    }
    function method_device_start__lambda9(runtime, r) {
        const members = runtime.members;
        method_set_reg(runtime, 0, r);
    }
    function method_device_start__lambda10(runtime) {
        const members = runtime.members;
        return method_r_reg(runtime, 1);
    }
    function method_device_start__lambda11(runtime, r) {
        const members = runtime.members;
        method_set_reg(runtime, 1, r);
    }
    function method_device_start__lambda12(runtime) {
        const members = runtime.members;
        return method_r_reg(runtime, 2);
    }
    function method_device_start__lambda13(runtime, r) {
        const members = runtime.members;
        method_set_reg(runtime, 2, r);
    }
    function method_device_start__lambda14(runtime) {
        const members = runtime.members;
        return method_r_reg(runtime, 3);
    }
    function method_device_start__lambda15(runtime, r) {
        const members = runtime.members;
        method_set_reg(runtime, 3, r);
    }
    function method_device_start__lambda16(runtime) {
        const members = runtime.members;
        return method_r_reg(runtime, 4);
    }
    function method_device_start__lambda17(runtime, r) {
        const members = runtime.members;
        method_set_reg(runtime, 4, r);
    }
    function method_device_start__lambda18(runtime) {
        const members = runtime.members;
        return method_r_reg(runtime, 5);
    }
    function method_device_start__lambda19(runtime, r) {
        const members = runtime.members;
        method_set_reg(runtime, 5, r);
    }
    function method_device_start__lambda20(runtime) {
        const members = runtime.members;
        return method_r_reg(runtime, 6);
    }
    function method_device_start__lambda21(runtime, r) {
        const members = runtime.members;
        method_set_reg(runtime, 6, r);
    }
    function method_device_start__lambda22(runtime) {
        const members = runtime.members;
        return method_r_reg(runtime, 7);
    }
    function method_device_start__lambda23(runtime, r) {
        const members = runtime.members;
        method_set_reg(runtime, 7, r);
    }
    function method_device_start__lambda24(runtime) {
        const members = runtime.members;
        return runtime.shiftRight((((members.m_psw ?? 0)) & (24)), 3);
    }
    function method_device_start__lambda25(runtime, rb) {
        const members = runtime.members;
        method_set_rs(runtime, rb);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "psw_r": method_psw_r,
        "psw_w": method_psw_w,
        "acc_r": method_acc_r,
        "b_r": method_b_r,
        "b_w": method_b_w,
        "sp_r": method_sp_r,
        "sp_w": method_sp_w,
        "dptr_r": method_dptr_r,
        "dptr_w": method_dptr_w,
        "pcon_r": method_pcon_r,
        "pcon_w": method_pcon_w,
        "tcon_r": method_tcon_r,
        "tcon_w": method_tcon_w,
        "tmod_r": method_tmod_r,
        "tmod_w": method_tmod_w,
        "scon_r": method_scon_r,
        "scon_w": method_scon_w,
        "sbuf_r": method_sbuf_r,
        "sbuf_w": method_sbuf_w,
        "ie_r": method_ie_r,
        "ie_w": method_ie_w,
        "ip_r": method_ip_r,
        "ip_w": method_ip_w,
        "update_irq_prio": method_update_irq_prio,
        "p0_r": method_p0_r,
        "p0_w": method_p0_w,
        "p1_r": method_p1_r,
        "p1_w": method_p1_w,
        "p2_r": method_p2_r,
        "p2_w": method_p2_w,
        "p3_r": method_p3_r,
        "p3_w": method_p3_w,
        "tl0_r": method_tl0_r,
        "tl0_w": method_tl0_w,
        "tl1_r": method_tl1_r,
        "tl1_w": method_tl1_w,
        "th0_r": method_th0_r,
        "th0_w": method_th0_w,
        "th1_r": method_th1_r,
        "th1_w": method_th1_w,
        "external_ram_iaddr": method_external_ram_iaddr,
        "transmit": method_transmit,
        "handle_8bit_uart_clock": method_handle_8bit_uart_clock,
        "check_irqs": method_check_irqs,
        "manage_idle_on_interrupt": method_manage_idle_on_interrupt,
        "push_pc": method_push_pc,
        "set_ie0": method_set_ie0,
        "set_tf0": method_set_tf0,
        "set_ie1": method_set_ie1,
        "set_tf1": method_set_tf1,
        "execute_set_input": method_execute_set_input,
        "handle_irq": method_handle_irq,
        "execute_run": method_execute_run,
        "execute_op": method_execute_op,
        "nop": method_nop,
        "ajmp": method_ajmp,
        "ljmp": method_ljmp,
        "rr_a": method_rr_a,
        "acc_w": method_acc_w,
        "inc_a": method_inc_a,
        "inc_mem": method_inc_mem,
        "read_direct": method_read_direct,
        "write_direct": method_write_direct,
        "inc_ir": method_inc_ir,
        "r_reg": method_r_reg,
        "inc_r": method_inc_r,
        "set_reg": method_set_reg,
        "jbc": method_jbc,
        "bit_address_r": method_bit_address_r,
        "bit_address_w": method_bit_address_w,
        "acall": method_acall,
        "lcall": method_lcall,
        "rrc_a": method_rrc_a,
        "set_cy": method_set_cy,
        "dec_a": method_dec_a,
        "dec_mem": method_dec_mem,
        "dec_ir": method_dec_ir,
        "dec_r": method_dec_r,
        "jb": method_jb,
        "ret": method_ret,
        "pop_pc": method_pop_pc,
        "rl_a": method_rl_a,
        "add_a_byte": method_add_a_byte,
        "do_add_flags": method_do_add_flags,
        "set_ac": method_set_ac,
        "set_ov": method_set_ov,
        "add_a_mem": method_add_a_mem,
        "add_a_ir": method_add_a_ir,
        "add_a_r": method_add_a_r,
        "jnb": method_jnb,
        "reti": method_reti,
        "clear_current_irq": method_clear_current_irq,
        "rlc_a": method_rlc_a,
        "addc_a_byte": method_addc_a_byte,
        "addc_a_mem": method_addc_a_mem,
        "addc_a_ir": method_addc_a_ir,
        "addc_a_r": method_addc_a_r,
        "jc": method_jc,
        "orl_mem_a": method_orl_mem_a,
        "orl_mem_byte": method_orl_mem_byte,
        "orl_a_byte": method_orl_a_byte,
        "orl_a_mem": method_orl_a_mem,
        "orl_a_ir": method_orl_a_ir,
        "orl_a_r": method_orl_a_r,
        "jnc": method_jnc,
        "anl_mem_a": method_anl_mem_a,
        "anl_mem_byte": method_anl_mem_byte,
        "anl_a_byte": method_anl_a_byte,
        "anl_a_mem": method_anl_a_mem,
        "anl_a_ir": method_anl_a_ir,
        "anl_a_r": method_anl_a_r,
        "jz": method_jz,
        "xrl_mem_a": method_xrl_mem_a,
        "xrl_mem_byte": method_xrl_mem_byte,
        "xrl_a_byte": method_xrl_a_byte,
        "xrl_a_mem": method_xrl_a_mem,
        "xrl_a_ir": method_xrl_a_ir,
        "xrl_a_r": method_xrl_a_r,
        "jnz": method_jnz,
        "orl_c_bitaddr": method_orl_c_bitaddr,
        "jmp_iadptr": method_jmp_iadptr,
        "mov_a_byte": method_mov_a_byte,
        "mov_mem_byte": method_mov_mem_byte,
        "mov_ir_byte": method_mov_ir_byte,
        "mov_r_byte": method_mov_r_byte,
        "sjmp": method_sjmp,
        "anl_c_bitaddr": method_anl_c_bitaddr,
        "movc_a_iapc": method_movc_a_iapc,
        "div_ab": method_div_ab,
        "mov_mem_mem": method_mov_mem_mem,
        "mov_mem_ir": method_mov_mem_ir,
        "mov_mem_r": method_mov_mem_r,
        "mov_dptr_byte": method_mov_dptr_byte,
        "mov_bitaddr_c": method_mov_bitaddr_c,
        "movc_a_iadptr": method_movc_a_iadptr,
        "subb_a_byte": method_subb_a_byte,
        "do_sub_flags": method_do_sub_flags,
        "subb_a_mem": method_subb_a_mem,
        "subb_a_ir": method_subb_a_ir,
        "subb_a_r": method_subb_a_r,
        "orl_c_nbitaddr": method_orl_c_nbitaddr,
        "mov_c_bitaddr": method_mov_c_bitaddr,
        "inc_dptr": method_inc_dptr,
        "mul_ab": method_mul_ab,
        "illegal": method_illegal,
        "mov_ir_mem": method_mov_ir_mem,
        "mov_r_mem": method_mov_r_mem,
        "anl_c_nbitaddr": method_anl_c_nbitaddr,
        "cpl_bitaddr": method_cpl_bitaddr,
        "cpl_c": method_cpl_c,
        "cjne_a_byte": method_cjne_a_byte,
        "cjne_a_mem": method_cjne_a_mem,
        "cjne_ir_byte": method_cjne_ir_byte,
        "cjne_r_byte": method_cjne_r_byte,
        "push": method_push,
        "clr_bitaddr": method_clr_bitaddr,
        "clr_c": method_clr_c,
        "swap_a": method_swap_a,
        "xch_a_mem": method_xch_a_mem,
        "xch_a_ir": method_xch_a_ir,
        "xch_a_r": method_xch_a_r,
        "pop": method_pop,
        "setb_bitaddr": method_setb_bitaddr,
        "setb_c": method_setb_c,
        "da_a": method_da_a,
        "djnz_mem": method_djnz_mem,
        "xchd_a_ir": method_xchd_a_ir,
        "djnz_r": method_djnz_r,
        "movx_a_idptr": method_movx_a_idptr,
        "movx_a_ir": method_movx_a_ir,
        "clr_a": method_clr_a,
        "mov_a_mem": method_mov_a_mem,
        "mov_a_ir": method_mov_a_ir,
        "mov_a_r": method_mov_a_r,
        "movx_idptr_a": method_movx_idptr_a,
        "movx_ir_a": method_movx_ir_a,
        "cpl_a": method_cpl_a,
        "mov_mem_a": method_mov_mem_a,
        "mov_ir_a": method_mov_ir_a,
        "mov_r_a": method_mov_r_a,
        "burn_cycles": method_burn_cycles,
        "update_timer_t0": method_update_timer_t0,
        "update_timer_t1": method_update_timer_t1,
        "transmit_receive": method_transmit_receive,
        "set_ti": method_set_ti,
        "set_rb8": method_set_rb8,
        "set_ri": method_set_ri,
        "update_timer_t2": method_update_timer_t2,
        "handle_ta_window": method_handle_ta_window,
        "port_in_cb_1": method_port_in_cb_1,
        "port_out_cb_1": method_port_out_cb_1,
        "execute_clocks_to_cycles": method_execute_clocks_to_cycles,
        "execute_cycles_to_clocks": method_execute_cycles_to_clocks,
        "execute_min_cycles": method_execute_min_cycles,
        "execute_max_cycles": method_execute_max_cycles,
        "set_rs": method_set_rs,
        "mcs51_cpu_device::port_in_cb_1": method_mcs51_cpu_device__port_in_cb_1,
        "mcs51_cpu_device::port_out_cb_1": method_mcs51_cpu_device__port_out_cb_1,
        "mcs51_cpu_device::execute_clocks_to_cycles": method_mcs51_cpu_device__execute_clocks_to_cycles,
        "mcs51_cpu_device::execute_cycles_to_clocks": method_mcs51_cpu_device__execute_cycles_to_clocks,
        "mcs51_cpu_device::execute_min_cycles": method_mcs51_cpu_device__execute_min_cycles,
        "mcs51_cpu_device::execute_max_cycles": method_mcs51_cpu_device__execute_max_cycles,
        "mcs51_cpu_device::read_direct": method_mcs51_cpu_device__read_direct,
        "mcs51_cpu_device::set_rs": method_mcs51_cpu_device__set_rs,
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
        "__state_write_15": method___state_write_15,
        "__state_read_16": method___state_read_16,
        "__state_write_16": method___state_write_16,
        "device_start__lambda1": method_device_start__lambda1,
        "device_start__lambda3": method_device_start__lambda3,
        "device_start__lambda5": method_device_start__lambda5,
        "device_start__lambda7": method_device_start__lambda7,
        "device_start__lambda8": method_device_start__lambda8,
        "device_start__lambda9": method_device_start__lambda9,
        "device_start__lambda10": method_device_start__lambda10,
        "device_start__lambda11": method_device_start__lambda11,
        "device_start__lambda12": method_device_start__lambda12,
        "device_start__lambda13": method_device_start__lambda13,
        "device_start__lambda14": method_device_start__lambda14,
        "device_start__lambda15": method_device_start__lambda15,
        "device_start__lambda16": method_device_start__lambda16,
        "device_start__lambda17": method_device_start__lambda17,
        "device_start__lambda18": method_device_start__lambda18,
        "device_start__lambda19": method_device_start__lambda19,
        "device_start__lambda20": method_device_start__lambda20,
        "device_start__lambda21": method_device_start__lambda21,
        "device_start__lambda22": method_device_start__lambda22,
        "device_start__lambda23": method_device_start__lambda23,
        "device_start__lambda24": method_device_start__lambda24,
        "device_start__lambda25": method_device_start__lambda25
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["standard_irq_callback"];
export const device = definition;
export default device;
