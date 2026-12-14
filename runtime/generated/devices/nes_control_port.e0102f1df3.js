import deviceData from './nes_control_port.device.ir.json' with { type: 'json' };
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
    function method_read_exp(runtime, offset) {
        const members = runtime.members;
        let __t0, __t1;
        let data = ((0) & 0xff);
        if ((members.m_device ?? 0)) {
            data = ((((__t0 = members.m_device, __t1 = __t0.$d?.read_exp) ? (__t1(__t0.$c, offset) ?? 0) : (__t0.read_exp?.(offset) ?? 0))) & 0xff);
        }
        return ((data) & 0xff);
    }
    function method_write(runtime, data) {
        const members = runtime.members;
        let __t0, __t1;
        data = ((data) & 0xff);
        if ((members.m_device ?? 0)) {
            ((__t0 = members.m_device, __t1 = __t0.$d?.write) ? (__t1(__t0.$c, data) ?? 0) : (__t0.write?.(data) ?? 0));
        }
    }
    function method_set_screen_tag(runtime, tag) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["std::forward"], __L1 = __l["m_screen.set_tag"];
        const h_m_screen = members.m_screen ?? 0;
        (__L1 ? __L1((__L0 ? __L0(tag) : runtime.macro("std::forward", tag))) : ((h_m_screen)?.set_tag?.((__L0 ? __L0(tag) : runtime.macro("std::forward", tag))) ?? 0));
    }
    function method_nes_control_port_device__set_screen_tag(runtime, tag) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["std::forward"], __L1 = __l["m_screen.set_tag"];
        const h_m_screen = members.m_screen ?? 0;
        (__L1 ? __L1((__L0 ? __L0(tag) : runtime.macro("std::forward", tag))) : ((h_m_screen)?.set_tag?.((__L0 ? __L0(tag) : runtime.macro("std::forward", tag))) ?? 0));
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_exp": method_read_exp,
        "write": method_write,
        "set_screen_tag": method_set_screen_tag,
        "nes_control_port_device::set_screen_tag": method_nes_control_port_device__set_screen_tag
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["m_screen.set_tag", "std::forward"];
definition.slot.options["joypad"].compiledMethods = (() => {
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
    function method_read_bit2(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_read_bit34(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_read_exp(runtime, offset) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        if (method_write_strobe(runtime, data)) {
            method_set_latch(runtime);
        }
    }
    function method_write_strobe(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let prev = (((members.m_strobe ?? 0)) & 0xff);
        members.m_strobe = ((((data) & (1))) & 0xff);
        return (((prev) && ((((members.m_strobe ?? 0)) ? 0 : 1))) ? 1 : 0);
    }
    function method_set_latch(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_joypad = members.m_joypad ?? 0;
        members.m_latch = (((__t0 = __deref_set_latch(runtime, h_m_joypad), typeof __t0.read === 'function' ? __t0.read() : typeof __t0.read === 'number' || typeof __t0.read === 'boolean' ? __t0.read : runtime.container(h_m_joypad, "read"))) >>> 0);
    }
    function __deref_set_latch(runtime, p) {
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
    function method_device_nes_control_port_interface__read_bit0(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__read_bit2(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__read_bit34(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__read_exp(runtime, offset) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_nes_control_port_interface__write_strobe(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let prev = (((members.m_strobe ?? 0)) & 0xff);
        members.m_strobe = ((((data) & (1))) & 0xff);
        return (((prev) && ((((members.m_strobe ?? 0)) ? 0 : 1))) ? 1 : 0);
    }
    function method_arcstick_daisy(runtime, device) {
        const members = runtime.members;
        (__deref_arcstick_daisy(runtime, device).option_add?.("arcstick", 3335044666) ?? 0);
    }
    function __deref_arcstick_daisy(runtime, p) {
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
        "read_bit2": method_read_bit2,
        "read_bit34": method_read_bit34,
        "read_exp": method_read_exp,
        "write": method_write,
        "write_strobe": method_write_strobe,
        "set_latch": method_set_latch,
        "device_nes_control_port_interface::read_bit0": method_device_nes_control_port_interface__read_bit0,
        "device_nes_control_port_interface::read_bit2": method_device_nes_control_port_interface__read_bit2,
        "device_nes_control_port_interface::read_bit34": method_device_nes_control_port_interface__read_bit34,
        "device_nes_control_port_interface::read_exp": method_device_nes_control_port_interface__read_exp,
        "device_nes_control_port_interface::write": method_device_nes_control_port_interface__write,
        "device_nes_control_port_interface::write_strobe": method_device_nes_control_port_interface__write_strobe,
        "arcstick_daisy": method_arcstick_daisy
    };
    return __methodTable;
})();
definition.slot.options["zapper"].compiledMethods = (() => {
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
    function method_read_bit0(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_read_bit2(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_read_exp(runtime, offset) {
        const members = runtime.members;
        let ret = ((0) & 0xff);
        if ((((offset) === (1)) ? 1 : 0)) {
            ret = (((((0) & 0xff))) & 0xff);
        }
        return ((ret) & 0xff);
    }
    function method_device_nes_control_port_interface__read_bit34(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_write_strobe(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let prev = (((members.m_strobe ?? 0)) & 0xff);
        members.m_strobe = ((((data) & (1))) & 0xff);
        return (((prev) && ((((members.m_strobe ?? 0)) ? 0 : 1))) ? 1 : 0);
    }
    function method_device_nes_control_port_interface__read_bit0(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__read_bit2(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__read_exp(runtime, offset) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_nes_control_port_interface__write_strobe(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let prev = (((members.m_strobe ?? 0)) & 0xff);
        members.m_strobe = ((((data) & (1))) & 0xff);
        return (((prev) && ((((members.m_strobe ?? 0)) ? 0 : 1))) ? 1 : 0);
    }
    function method_trigger(runtime, field, param, oldval, newval) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["attotime::from_msec"];
        const h_m_trigger = members.m_trigger ?? 0;
        if (newval) {
            (__deref_trigger(runtime, h_m_trigger).adjust?.((__L0 ? __L0(50) : runtime.macro("attotime::from_msec", 50))) ?? 0);
        }
    }
    function __deref_trigger(runtime, p) {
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
        "read_bit0": method_read_bit0,
        "read_bit2": method_read_bit2,
        "read_exp": method_read_exp,
        "device_nes_control_port_interface::read_bit34": method_device_nes_control_port_interface__read_bit34,
        "write": method_write,
        "write_strobe": method_write_strobe,
        "device_nes_control_port_interface::read_bit0": method_device_nes_control_port_interface__read_bit0,
        "device_nes_control_port_interface::read_bit2": method_device_nes_control_port_interface__read_bit2,
        "device_nes_control_port_interface::read_exp": method_device_nes_control_port_interface__read_exp,
        "device_nes_control_port_interface::write": method_device_nes_control_port_interface__write,
        "device_nes_control_port_interface::write_strobe": method_device_nes_control_port_interface__write_strobe,
        "trigger": method_trigger
    };
    return __methodTable;
})();
definition.slot.options["zapper"].compiledMethodLinks = ["attotime::from_msec"];
definition.slot.options["zapper"].children[0].definition.compiledMethods = (() => {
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
    function method_detect_light(runtime, x, y) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.hpos"], __L2 = __l["m_screen.vblank"], __L3 = __l["m_screen.update_now"], __L4 = __l["m_screen.pixel"];
        const h_m_screen = members.m_screen ?? 0;
        let vpos = (((__L0 ? __L0() : ((h_m_screen)?.vpos?.() ?? 0))) | 0);
        let hpos = (((__L1 ? __L1() : ((h_m_screen)?.hpos?.() ?? 0))) | 0);
        if ((((__L2 ? __L2() : ((h_m_screen)?.vblank?.() ?? 0))) ? 0 : 1)) {
            if (((((((vpos) > (((y) - (5)))) ? 1 : 0)) || (((((((vpos) === (((y) - (5)))) ? 1 : 0)) && ((((hpos) >= (((x) - (5)))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                (__L3 ? __L3() : ((h_m_screen)?.update_now?.() ?? 0));
            }
        }
        let sum = ((0) | 0);
        let scanned = ((0) | 0);
        for (let i = ((((x) - (5))) | 0); (((i) <= (((x) + (5)))) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            for (let j = ((((y) - (5))) | 0); (((j) <= (((y) + (5)))) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                if ((((((((((x) - (i))) * (((x) - (i))))) + (((((y) - (j))) * (((y) - (j))))))) <= (25)) ? 1 : 0)) {
                    let pix = (__L4 ? __L4(i, j) : ((h_m_screen)?.pixel?.(i, j) ?? 0));
                    if ((((((((((j) <= (vpos)) ? 1 : 0)) && ((((j) > (((vpos) - (22)))) ? 1 : 0))) ? 1 : 0)) && (((((((j) !== (vpos)) ? 1 : 0)) || ((((i) <= (hpos)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                        sum = ((((sum) + (__add_detect_light(runtime, __add_detect_light(runtime, (typeof pix === 'number' ? ((pix) >>> 0) & 0xff : (__deref_detect_light(runtime, pix).r?.() ?? 0)), (typeof pix === 'number' ? ((pix) >>> 8) & 0xff : (__deref_detect_light(runtime, pix).g?.() ?? 0))), (typeof pix === 'number' ? ((pix) >>> 16) & 0xff : (__deref_detect_light(runtime, pix).b?.() ?? 0)))))) | 0);
                    }
                    scanned = ((((scanned) + (1))) | 0);
                }
            }
        }
        return (((sum) >= (((192) * (scanned)))) ? 1 : 0);
    }
    function __add_detect_light(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_detect_light(runtime, p) {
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
    function method_set_screen_tag(runtime, tag) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["std::forward"], __L1 = __l["m_screen.set_tag"];
        const h_m_screen = members.m_screen ?? 0;
        (__L1 ? __L1((__L0 ? __L0(tag) : runtime.macro("std::forward", tag))) : ((h_m_screen)?.set_tag?.((__L0 ? __L0(tag) : runtime.macro("std::forward", tag))) ?? 0));
    }
    function method_nes_zapper_sensor_device__set_screen_tag(runtime, tag) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["std::forward"], __L1 = __l["m_screen.set_tag"];
        const h_m_screen = members.m_screen ?? 0;
        (__L1 ? __L1((__L0 ? __L0(tag) : runtime.macro("std::forward", tag))) : ((h_m_screen)?.set_tag?.((__L0 ? __L0(tag) : runtime.macro("std::forward", tag))) ?? 0));
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "detect_light": method_detect_light,
        "set_screen_tag": method_set_screen_tag,
        "nes_zapper_sensor_device::set_screen_tag": method_nes_zapper_sensor_device__set_screen_tag
    };
    return __methodTable;
})();
definition.slot.options["zapper"].children[0].definition.compiledMethodLinks = ["m_screen.hpos", "m_screen.pixel", "m_screen.set_tag", "m_screen.update_now", "m_screen.vblank", "m_screen.vpos", "std::forward"];
definition.slot.options["vaus"].compiledMethods = (() => {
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
    function method_read_bit0(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_read_bit2(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_read_exp(runtime, offset) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_write(runtime, data) {
        const members = runtime.members;
        let __t0;
        data = ((data) & 0xff);
        const h_m_paddle = members.m_paddle ?? 0;
        if (method_write_strobe(runtime, data)) {
            members.m_latch = (((~(__t0 = __deref_write(runtime, h_m_paddle), typeof __t0.read === 'function' ? __t0.read() : typeof __t0.read === 'number' || typeof __t0.read === 'boolean' ? __t0.read : runtime.container(h_m_paddle, "read")))) & 0xffff);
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
    function method_write_strobe(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let prev = (((members.m_strobe ?? 0)) & 0xff);
        members.m_strobe = ((((data) & (1))) & 0xff);
        return (((prev) && ((((members.m_strobe ?? 0)) ? 0 : 1))) ? 1 : 0);
    }
    function method_device_nes_control_port_interface__read_bit0(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__read_bit2(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__read_bit34(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__read_exp(runtime, offset) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_nes_control_port_interface__write_strobe(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let prev = (((members.m_strobe ?? 0)) & 0xff);
        members.m_strobe = ((((data) & (1))) & 0xff);
        return (((prev) && ((((members.m_strobe ?? 0)) ? 0 : 1))) ? 1 : 0);
    }
    function method_vausfc_daisy(runtime, device) {
        const members = runtime.members;
        (__deref_vausfc_daisy(runtime, device).option_add?.("vaus", 4208811008) ?? 0);
    }
    function __deref_vausfc_daisy(runtime, p) {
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
        "read_bit0": method_read_bit0,
        "read_bit2": method_read_bit2,
        "read_exp": method_read_exp,
        "write": method_write,
        "write_strobe": method_write_strobe,
        "device_nes_control_port_interface::read_bit0": method_device_nes_control_port_interface__read_bit0,
        "device_nes_control_port_interface::read_bit2": method_device_nes_control_port_interface__read_bit2,
        "device_nes_control_port_interface::read_bit34": method_device_nes_control_port_interface__read_bit34,
        "device_nes_control_port_interface::read_exp": method_device_nes_control_port_interface__read_exp,
        "device_nes_control_port_interface::write": method_device_nes_control_port_interface__write,
        "device_nes_control_port_interface::write_strobe": method_device_nes_control_port_interface__write_strobe,
        "vausfc_daisy": method_vausfc_daisy
    };
    return __methodTable;
})();
definition.slot.options["powerpad"].compiledMethods = (() => {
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
    function method_read_bit0(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_read_bit2(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_read_exp(runtime, offset) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_write(runtime, data) {
        const members = runtime.members;
        let __t0;
        data = ((data) & 0xff);
        const h_m_ipt = members.m_ipt ?? 0;
        const h_m_latch = members.m_latch ?? 0;
        if (method_write_strobe(runtime, data)) {
            for (let i = ((0) | 0); (((i) < (2)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                h_m_latch[i] = (__t0 = __deref_write(runtime, h_m_ipt[i]), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container(h_m_ipt[i], "read"));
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
    function method_write_strobe(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let prev = (((members.m_strobe ?? 0)) & 0xff);
        members.m_strobe = ((((data) & (1))) & 0xff);
        return (((prev) && ((((members.m_strobe ?? 0)) ? 0 : 1))) ? 1 : 0);
    }
    function method_device_nes_control_port_interface__read_bit0(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__read_bit2(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__read_bit34(runtime) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__read_exp(runtime, offset) {
        const members = runtime.members;
        return ((0) & 0xff);
    }
    function method_device_nes_control_port_interface__write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_nes_control_port_interface__write_strobe(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let prev = (((members.m_strobe ?? 0)) & 0xff);
        members.m_strobe = ((((data) & (1))) & 0xff);
        return (((prev) && ((((members.m_strobe ?? 0)) ? 0 : 1))) ? 1 : 0);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_bit0": method_read_bit0,
        "read_bit2": method_read_bit2,
        "read_exp": method_read_exp,
        "write": method_write,
        "write_strobe": method_write_strobe,
        "device_nes_control_port_interface::read_bit0": method_device_nes_control_port_interface__read_bit0,
        "device_nes_control_port_interface::read_bit2": method_device_nes_control_port_interface__read_bit2,
        "device_nes_control_port_interface::read_bit34": method_device_nes_control_port_interface__read_bit34,
        "device_nes_control_port_interface::read_exp": method_device_nes_control_port_interface__read_exp,
        "device_nes_control_port_interface::write": method_device_nes_control_port_interface__write,
        "device_nes_control_port_interface::write_strobe": method_device_nes_control_port_interface__write_strobe
    };
    return __methodTable;
})();
export const device = definition;
export default device;
