import deviceData from './pia6821.device.ir.json' with { type: 'json' };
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
definition.compiledMethodLinks = ["__throw", "emu_fatalerror", "m_ca2_handler", "m_cb2_handler", "m_in_a_handler", "m_in_b_handler", "m_in_ca1_handler", "m_in_ca2_handler", "m_in_cb1_handler", "m_irqa_handler", "m_irqb_handler", "m_out_a_handler", "m_out_b_handler", "m_ts_b_handler", "machine", "machine().side_effects_disabled"];
export const device = definition;
export default device;
