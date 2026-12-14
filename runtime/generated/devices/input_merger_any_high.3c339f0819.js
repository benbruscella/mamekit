import deviceData from './input_merger_any_high.device.ir.json' with { type: 'json' };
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
    function method_update_state(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_output_handler"];
        if ((((((((members.m_state ?? 0)) >>> (((param) >> (1)))) & 1)) !== ((((param) >>> (0)) & 1))) ? 1 : 0)) {
            0;
            members.m_state = ((((members.m_state) ^ (((((1) >>> 0)) << (((param) >> (1))))))) >>> 0);
            (__L0 ? __L0(Number((((((members.m_state ?? 0)) ^ (0))) ? (1) : (0)))) : typeof members.m_output_handler === 'function' ? members.m_output_handler((((((members.m_state ?? 0)) ^ (0))) ? (1) : (0))) : runtime.invoke("m_output_handler", (((((members.m_state ?? 0)) ^ (0))) ? (1) : (0))));
        }
    }
    function method_output_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_output_handler(runtime, members.m_output_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_output_handler, "bind"));
    }
    function __deref_output_handler(runtime, p) {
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
    function method_in_w_0(runtime, state) {
        const members = runtime.members;
        runtime.synchronize("update_state", ((0) | (((state) ? (1) : (0)))));
    }
    function method_in_w_1(runtime, state) {
        const members = runtime.members;
        runtime.synchronize("update_state", ((2) | (((state) ? (1) : (0)))));
    }
    function method_in_w_2(runtime, state) {
        const members = runtime.members;
        runtime.synchronize("update_state", ((4) | (((state) ? (1) : (0)))));
    }
    function method_in_set_0(runtime, data = 0) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_in_w_0(runtime, 1);
    }
    function method_in_clear_0(runtime, data = 0) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_in_w_0(runtime, 0);
    }
    function method_input_merger_device__output_handler(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_input_merger_device__output_handler(runtime, members.m_output_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_output_handler, "bind"));
    }
    function __deref_input_merger_device__output_handler(runtime, p) {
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
    function method_input_merger_device__in_w_0(runtime, state) {
        const members = runtime.members;
        runtime.synchronize("update_state", ((0) | (((state) ? (1) : (0)))));
    }
    function method_input_merger_device__in_w_1(runtime, state) {
        const members = runtime.members;
        runtime.synchronize("update_state", ((2) | (((state) ? (1) : (0)))));
    }
    function method_input_merger_device__in_w_2(runtime, state) {
        const members = runtime.members;
        runtime.synchronize("update_state", ((4) | (((state) ? (1) : (0)))));
    }
    function method_input_merger_device__in_set_0(runtime, data = 0) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_in_w_0(runtime, 1);
    }
    function method_input_merger_device__in_clear_0(runtime, data = 0) {
        const members = runtime.members;
        data = ((data) & 0xff);
        method_in_w_0(runtime, 0);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "update_state": method_update_state,
        "output_handler": method_output_handler,
        "in_w_0": method_in_w_0,
        "in_w_1": method_in_w_1,
        "in_w_2": method_in_w_2,
        "in_set_0": method_in_set_0,
        "in_clear_0": method_in_clear_0,
        "input_merger_device::output_handler": method_input_merger_device__output_handler,
        "input_merger_device::in_w_0": method_input_merger_device__in_w_0,
        "input_merger_device::in_w_1": method_input_merger_device__in_w_1,
        "input_merger_device::in_w_2": method_input_merger_device__in_w_2,
        "input_merger_device::in_set_0": method_input_merger_device__in_set_0,
        "input_merger_device::in_clear_0": method_input_merger_device__in_clear_0
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["m_output_handler"];
export const device = definition;
export default device;
