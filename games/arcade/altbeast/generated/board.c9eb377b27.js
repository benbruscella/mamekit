// GENERATED executable machine composition from src/mame/sega/segas16b.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'altbeast');
// Direct JavaScript for handlers whose IR shape shows nested hot loops. The
// interpreter remains the semantic reference; these are checked against it by
// src/gen/emit-handler-codegen.spec.ts.
defined.compiledHandlers = {
    ...(() => {
        const methods = (() => {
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
            function method_standard_io_r(runtime, space, offset, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"], __L1 = __l["m_mapper.found"], __L2 = __l["m_mapper.open_bus_r"];
                let __t0, __t1, __t2, __t3;
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((offset) & (8191));
                switch (((offset) & (6144))) {
                    case 2048:
                        {
                            let sysports = ["SERVICE", "P1", "UNUSED", "P2"];
                            return (__t0 = __deref_standard_io_r(runtime, (__L0 ? __L0((sysports[((offset) & (3))] ?? 0)) : runtime.macro("ioport", (sysports[((offset) & (3))] ?? 0)))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0((sysports[((offset) & (3))] ?? 0)) : runtime.macro("ioport", (sysports[((offset) & (3))] ?? 0))), "read"));
                        }
                    case 4096:
                        {
                            return (__t1 = __deref_standard_io_r(runtime, (__L0 ? __L0(((((offset) & (1))) ? ("DSW1") : ("DSW2"))) : runtime.macro("ioport", ((((offset) & (1))) ? ("DSW1") : ("DSW2"))))), typeof __t1.read === 'function' ? (__t1.read() ?? 0) : runtime.container((__L0 ? __L0(((((offset) & (1))) ? ("DSW1") : ("DSW2"))) : runtime.macro("ioport", ((((offset) & (1))) ? ("DSW1") : ("DSW2")))), "read"));
                        }
                }
                0;
                return (((__L1 ?? runtime.memberCall(members.m_mapper, "found", 0, undefined))()) ? ((__L2 ?? runtime.memberCall(members.m_mapper, "open_bus_r", 0, undefined))()) : (65535));
            }
            function __deref_standard_io_r(runtime, p) {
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
            function method_standard_io_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_segaic16vid.tilemap_set_flip"], __L1 = __l["m_sprites.found"], __L2 = __l["m_sprites.set_flip"], __L3 = __l["m_segaic16vid.set_display_enable"];
                let __t0;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_disable_screen_blanking = members.m_disable_screen_blanking ?? runtime.member("m_disable_screen_blanking");
                offset = ((offset) & (8191));
                switch (((offset) & (6144))) {
                    case 0:
                        {
                            (__L0 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_set_flip", 0, undefined))(0, ((data) & (64)));
                            if ((__L1 ?? runtime.memberCall(members.m_sprites, "found", 0, undefined))()) {
                                (__L2 ?? runtime.memberCall(members.m_sprites, "set_flip", 0, undefined))(((data) & (64)));
                            }
                            if (((h_m_disable_screen_blanking) ? 0 : 1)) {
                                (__L3 ?? runtime.memberCall(members.m_segaic16vid, "set_display_enable", 0, undefined))(((data) & (32)));
                            }
                            runtime.writeIndex(runtime.writableMember("m_lamps"), 1, (((data) >>> (3)) & 1));
                            runtime.writeIndex(runtime.writableMember("m_lamps"), 0, (((data) >>> (2)) & 1));
                            /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                            /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                            return;
                        }
                }
                0;
            }
            function method_read(runtime, space, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_mcu_int_callback"], __L3 = __l["space.data_width"], __L4 = __l["data_width"];
                let __t0;
                offset = ((offset) & (31));
                switch (offset) {
                    case 0:
                    case 1:
                        {
                            return runtime.readIndex((members.m_regs ?? runtime.member("m_regs")), offset);
                        }
                    case 2:
                        {
                            return (((((((runtime.readIndex((members.m_regs ?? runtime.member("m_regs")), 2)) & (3))) === (3)) ? 1 : 0)) ? (0) : (15));
                        }
                    case 3:
                        {
                            if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                                (__L2 ? __L2(0) : runtime.macro("m_mcu_int_callback", 0));
                            }
                            return (members.m_from_sound ?? runtime.member("m_from_sound"));
                        }
                    default:
                        {
                            0;
                            break;
                        }
                }
                return ((((Number((__L3 ?? runtime.memberCall(space, "data_width", 0, __L4))()) === Number(8)) ? 1 : 0)) ? (255) : (runtime.invoke("open_bus_r")));
            }
            function method_rom_5704_bank_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_segaic16vid.tilemap_set_bank"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                if ((((mem_mask) & 0x00ff) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_set_bank", 0, undefined))(0, ((offset) & (1)), ((data) & (7)));
                }
            }
            function method_upd7759_status_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_upd7759.busy_r"];
                let __t0;
                return (((__L0 ?? runtime.memberCall(members.m_upd7759, "busy_r", 0, undefined))()) << (7));
            }
            function method_palette_init(runtime) {
                const members = runtime.members;
                let resistances_normal = new Int32Array([3900, 2000, 1000, 500, 250, 0]);
                let weights_normal = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](6) : new Uint8Array(Math.max(0, Number(6)))));
                (runtime.overrides["compute_resistor_weights"] ? runtime.overrides["compute_resistor_weights"](0, 255, (-1), 6, resistances_normal, weights_normal, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0) : method_compute_resistor_weights(runtime, 0, 255, (-1), 6, resistances_normal, weights_normal, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0));
                let resistances_sh = new Int32Array([3900, 2000, 1000, 500, 250, 470]);
                let weights_sh = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](6) : new Uint8Array(Math.max(0, Number(6)))));
                (runtime.overrides["compute_resistor_weights"] ? runtime.overrides["compute_resistor_weights"](0, 255, (-1), 6, resistances_sh, weights_sh, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0) : method_compute_resistor_weights(runtime, 0, 255, (-1), 6, resistances_sh, weights_sh, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0));
                for (let value = ((0) | 0); (((value) < (32)) ? 1 : 0); value = ((((value) + (1))) | 0)) {
                    let i4 = ((((((value) >> (4))) & (1))) & 0xff);
                    let i3 = ((((((value) >> (3))) & (1))) & 0xff);
                    let i2 = ((((((value) >> (2))) & (1))) & 0xff);
                    let i1 = ((((((value) >> (1))) & (1))) & 0xff);
                    let i0 = ((((((value) >> (0))) & (1))) & 0xff);
                    runtime.writeIndex(runtime.writableMember("m_palette_normal"), value, (runtime.overrides["combine_weights__int__6"] ? runtime.overrides["combine_weights__int__6"](weights_normal, i0, i1, i2, i3, i4, 0) : method_combine_weights__int__6(runtime, weights_normal, i0, i1, i2, i3, i4, 0)));
                    runtime.writeIndex(runtime.writableMember("m_palette_shadow"), value, (runtime.overrides["combine_weights__int__6"] ? runtime.overrides["combine_weights__int__6"](weights_sh, i0, i1, i2, i3, i4, 0) : method_combine_weights__int__6(runtime, weights_sh, i0, i1, i2, i3, i4, 0)));
                    runtime.writeIndex(runtime.writableMember("m_palette_hilight"), value, (runtime.overrides["combine_weights__int__6"] ? runtime.overrides["combine_weights__int__6"](weights_sh, i0, i1, i2, i3, i4, 1) : method_combine_weights__int__6(runtime, weights_sh, i0, i1, i2, i3, i4, 1)));
                }
            }
            function method_compute_resistor_weights(runtime, minval, maxval, scaler, count_1, resistances_1, weights_1, pulldown_1, pullup_1, count_2, resistances_2, weights_2, pulldown_2, pullup_2, count_3, resistances_3, weights_3, pulldown_3, pullup_3) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["fatalerror"], __L1 = __l["std::clamp"];
                let rescount = new Int32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let r = Array.from({ length: Math.max(0, Math.trunc(Number(3))) }, () => new Float64Array(new Uint8Array(Math.max(0, Math.trunc(Number(18))))));
                let w = Array.from({ length: Math.max(0, Math.trunc(Number(3))) }, () => new Float64Array(new Uint8Array(Math.max(0, Math.trunc(Number(18))))));
                let ws = Array.from({ length: Math.max(0, Math.trunc(Number(3))) }, () => new Float64Array(new Uint8Array(Math.max(0, Math.trunc(Number(18))))));
                let r_pd = new Int32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let r_pu = new Int32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let max_out = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let out = new Array(Math.max(0, Math.trunc(Number(3)))).fill(0);
                let networks_no = ((0) | 0);
                for (let n = ((0) | 0); (((n) < (3)) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                    let count = ((0) | 0);
                    let pd = ((0) | 0);
                    let pu = ((0) | 0);
                    let resistances = 0;
                    let resistances$s = undefined, resistances$o = 0;
                    let weights = 0;
                    switch (n) {
                        case 0:
                            {
                                count = ((count_1) | 0);
                                resistances = resistances_1;
                                resistances$s = undefined;
                                resistances$o = 0;
                                if (ArrayBuffer.isView(resistances) || Array.isArray(resistances))
                                    resistances$s = resistances;
                                else if (resistances !== null && typeof resistances === 'object' && resistances.generatedPointer === true && resistances.path === undefined && resistances.target === undefined && (ArrayBuffer.isView(resistances.source) || Array.isArray(resistances.source))) {
                                    resistances$s = resistances.source;
                                    resistances$o = resistances.offset;
                                }
                                weights = weights_1;
                                pd = ((pulldown_1) | 0);
                                pu = ((pullup_1) | 0);
                                break;
                            }
                        case 1:
                            {
                                count = ((count_2) | 0);
                                resistances = resistances_2;
                                resistances$s = undefined;
                                resistances$o = 0;
                                if (ArrayBuffer.isView(resistances) || Array.isArray(resistances))
                                    resistances$s = resistances;
                                else if (resistances !== null && typeof resistances === 'object' && resistances.generatedPointer === true && resistances.path === undefined && resistances.target === undefined && (ArrayBuffer.isView(resistances.source) || Array.isArray(resistances.source))) {
                                    resistances$s = resistances.source;
                                    resistances$o = resistances.offset;
                                }
                                weights = weights_2;
                                pd = ((pulldown_2) | 0);
                                pu = ((pullup_2) | 0);
                                break;
                            }
                        default:
                            {
                                count = ((count_3) | 0);
                                resistances = resistances_3;
                                resistances$s = undefined;
                                resistances$o = 0;
                                if (ArrayBuffer.isView(resistances) || Array.isArray(resistances))
                                    resistances$s = resistances;
                                else if (resistances !== null && typeof resistances === 'object' && resistances.generatedPointer === true && resistances.path === undefined && resistances.target === undefined && (ArrayBuffer.isView(resistances.source) || Array.isArray(resistances.source))) {
                                    resistances$s = resistances.source;
                                    resistances$o = resistances.offset;
                                }
                                weights = weights_3;
                                pd = ((pulldown_3) | 0);
                                pu = ((pullup_3) | 0);
                                break;
                            }
                    }
                    if ((((count) > (18)) ? 1 : 0)) {
                        (__L0 ? __L0("compute_resistor_weights(): too many resistors in net #%i. The maximum allowed is %i, the number requested was: %i\n", n, 18, count) : runtime.macro("fatalerror", "compute_resistor_weights(): too many resistors in net #%i. The maximum allowed is %i, the number requested was: %i\n", n, 18, count));
                    }
                    if ((((count) > (0)) ? 1 : 0)) {
                        rescount[networks_no] = count;
                        for (let i = ((0) | 0); (((i) < (count)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                            runtime.writeIndex((r[networks_no] ?? 0), i, ((1) * ((resistances$s !== undefined ? (resistances$s[resistances$o + (i)] ?? 0) : runtime.readIndex(resistances, i)))));
                        }
                        out[networks_no] = weights;
                        r_pd[networks_no] = pd;
                        r_pu[networks_no] = pu;
                        networks_no = ((((networks_no) + (1))) | 0);
                    }
                }
                if ((((networks_no) < (1)) ? 1 : 0)) {
                    (__L0 ? __L0("compute_resistor_weights(): no input data\n") : runtime.macro("fatalerror", "compute_resistor_weights(): no input data\n"));
                }
                for (let i = ((0) | 0); (((i) < (networks_no)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let R0 = 0;
                    let R1 = 0;
                    let Vout = 0;
                    let dst = 0;
                    for (let n = ((0) | 0); (((n) < ((rescount[i] ?? 0))) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                        R0 = ((((((r_pd[i] ?? 0)) === (0)) ? 1 : 0)) ? (((1) / (1000000000000))) : (((1) / ((r_pd[i] ?? 0)))));
                        R1 = ((((((r_pu[i] ?? 0)) === (0)) ? 1 : 0)) ? (((1) / (1000000000000))) : (((1) / ((r_pu[i] ?? 0)))));
                        for (let j = ((0) | 0); (((j) < ((rescount[i] ?? 0))) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                            if ((((j) === (n)) ? 1 : 0)) {
                                if (((Number(runtime.readIndex((r[i] ?? 0), j)) !== Number(0)) ? 1 : 0)) {
                                    R1 = ((R1) + (((1) / (runtime.readIndex((r[i] ?? 0), j)))));
                                }
                            }
                            else {
                                if (((Number(runtime.readIndex((r[i] ?? 0), j)) !== Number(0)) ? 1 : 0)) {
                                    R0 = ((R0) + (((1) / (runtime.readIndex((r[i] ?? 0), j)))));
                                }
                            }
                        }
                        R0 = ((1) / (R0));
                        R1 = ((1) / (R1));
                        Vout = ((((((((maxval) - (minval))) * (R0))) / (((R1) + (R0))))) + (minval));
                        dst = (__L1 ? __L1(Vout, minval, maxval) : runtime.macro("std::clamp", Vout, minval, maxval));
                        runtime.writeIndex((w[i] ?? 0), n, dst);
                    }
                }
                let j = ((0) | 0);
                let max = 0;
                for (let i = ((0) | 0); (((i) < (networks_no)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let sum = 0;
                    for (let n = ((0) | 0); (((n) < ((rescount[i] ?? 0))) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                        sum = ((sum) + (runtime.readIndex((w[i] ?? 0), n)));
                    }
                    max_out[i] = sum;
                    if ((((max) < (sum)) ? 1 : 0)) {
                        max = sum;
                        j = ((i) | 0);
                    }
                }
                let scale = 0;
                if ((((scaler) < (0)) ? 1 : 0)) {
                    scale = ((maxval) / ((max_out[j] ?? 0)));
                }
                else {
                    scale = scaler;
                }
                for (let i = ((0) | 0); (((i) < (networks_no)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    for (let n = ((0) | 0); (((n) < ((rescount[i] ?? 0))) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                        runtime.writeIndex((ws[i] ?? 0), n, ((runtime.readIndex((w[i] ?? 0), n)) * (scale)));
                        runtime.writeIndex((out[i] ?? 0), n, runtime.readIndex((ws[i] ?? 0), n));
                    }
                }
                if (0) {
                    /* osd_printf_info: no effect */
                    /* osd_printf_info: no effect */
                    for (let i = ((0) | 0); (((i) < (networks_no)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        let sum = 0;
                        /* osd_printf_info: no effect */
                        if (((((r_pu[i] ?? 0)) !== (0)) ? 1 : 0)) {
                            /* osd_printf_info: no effect */
                        }
                        if (((((r_pd[i] ?? 0)) !== (0)) ? 1 : 0)) {
                            /* osd_printf_info: no effect */
                        }
                        /* osd_printf_info: no effect */
                        for (let n = ((0) | 0); (((n) < ((rescount[i] ?? 0))) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                            /* osd_printf_info: no effect */
                            sum = ((sum) + (runtime.readIndex((ws[i] ?? 0), n)));
                        }
                        /* osd_printf_info: no effect */
                    }
                }
                return scale;
            }
            function method_combine_weights__int__6(runtime, tab, w_0, w_1, w_2, w_3, w_4, w_5) {
                const members = runtime.members;
                return ((__add_combine_weights__int__6(runtime, (runtime.overrides["emu_detail__combine_weights__0__5"] ? runtime.overrides["emu_detail__combine_weights__0__5"](tab, w_0, w_1, w_2, w_3, w_4, w_5) : method_emu_detail__combine_weights__0__5(runtime, tab, w_0, w_1, w_2, w_3, w_4, w_5)), 0.5)) | 0);
            }
            function __add_combine_weights__int__6(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__0__5(runtime, tab, w0, w_0, w_1, w_2, w_3, w_4) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__0__5(runtime, ((runtime.readIndex(tab, 0)) * (w0)), (runtime.overrides["emu_detail__combine_weights__1__4"] ? runtime.overrides["emu_detail__combine_weights__1__4"](tab, w_0, w_1, w_2, w_3, w_4) : method_emu_detail__combine_weights__1__4(runtime, tab, w_0, w_1, w_2, w_3, w_4)));
            }
            function __add_emu_detail__combine_weights__0__5(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__1__4(runtime, tab, w0, w_0, w_1, w_2, w_3) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__1__4(runtime, ((runtime.readIndex(tab, 1)) * (w0)), (runtime.overrides["emu_detail__combine_weights__2__3"] ? runtime.overrides["emu_detail__combine_weights__2__3"](tab, w_0, w_1, w_2, w_3) : method_emu_detail__combine_weights__2__3(runtime, tab, w_0, w_1, w_2, w_3)));
            }
            function __add_emu_detail__combine_weights__1__4(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__2__3(runtime, tab, w0, w_0, w_1, w_2) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__2__3(runtime, ((runtime.readIndex(tab, 2)) * (w0)), (runtime.overrides["emu_detail__combine_weights__3__2"] ? runtime.overrides["emu_detail__combine_weights__3__2"](tab, w_0, w_1, w_2) : method_emu_detail__combine_weights__3__2(runtime, tab, w_0, w_1, w_2)));
            }
            function __add_emu_detail__combine_weights__2__3(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__3__2(runtime, tab, w0, w_0, w_1) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__3__2(runtime, ((runtime.readIndex(tab, 3)) * (w0)), (runtime.overrides["emu_detail__combine_weights__4__1"] ? runtime.overrides["emu_detail__combine_weights__4__1"](tab, w_0, w_1) : method_emu_detail__combine_weights__4__1(runtime, tab, w_0, w_1)));
            }
            function __add_emu_detail__combine_weights__3__2(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__4__1(runtime, tab, w0, w_0) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__4__1(runtime, ((runtime.readIndex(tab, 4)) * (w0)), (runtime.overrides["emu_detail__combine_weights__5__0"] ? runtime.overrides["emu_detail__combine_weights__5__0"](tab, w_0) : method_emu_detail__combine_weights__5__0(runtime, tab, w_0)));
            }
            function __add_emu_detail__combine_weights__4__1(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__5__0(runtime, tab, w) {
                const members = runtime.members;
                return ((runtime.readIndex(tab, 5)) * (w));
            }
            function method_tileram_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_segaic16vid.tileram_w"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                (__L0 ?? runtime.memberCall(members.m_segaic16vid, "tileram_w", 0, undefined))(offset, data, mem_mask);
            }
            function method_textram_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_segaic16vid.textram_w"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                (__L0 ?? runtime.memberCall(members.m_segaic16vid, "textram_w", 0, undefined))(offset, data, mem_mask);
            }
            function method_unknown_rgn2_r(runtime, space, offset, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cmptimer_2.read"], __L1 = __l["read"];
                mem_mask = ((mem_mask) & 0xffff);
                0;
                return (__L0 ?? runtime.memberCall(members.m_cmptimer_2, "read", 0, __L1))(offset);
            }
            function method_unknown_rgn2_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cmptimer_2.write"], __L1 = __l["write"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                0;
                (__L0 ?? runtime.memberCall(members.m_cmptimer_2, "write", 0, __L1))(offset, data, mem_mask);
            }
            function method_atomicp_sound_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ym2413.write"], __L1 = __l["write"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                (__L0 ?? runtime.memberCall(members.m_ym2413, "write", 0, __L1))(offset, ((data) >>> (8)));
            }
            function method_rom_5797_bank_math_r(runtime, space, offset, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_multiplier.read"], __L1 = __l["read"], __L2 = __l["m_cmptimer_1.read"], __L3 = __l["m_mapper.open_bus_r"];
                let __t0;
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((offset) & (8191));
                switch (((offset) & (6144))) {
                    case 0:
                        {
                            return (__L0 ?? runtime.memberCall(members.m_multiplier, "read", 0, __L1))(offset);
                        }
                    case 2048:
                        {
                            return (__L2 ?? runtime.memberCall(members.m_cmptimer_1, "read", 0, __L1))(offset);
                        }
                }
                return (__L3 ?? runtime.memberCall(members.m_mapper, "open_bus_r", 0, undefined))();
            }
            function method_rom_5797_bank_math_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_multiplier.write"], __L1 = __l["write"], __L2 = __l["m_cmptimer_1.write"], __L3 = __l["m_segaic16vid.tilemap_set_bank"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((offset) & (8191));
                switch (((offset) & (6144))) {
                    case 0:
                        {
                            (__L0 ?? runtime.memberCall(members.m_multiplier, "write", 0, __L1))(offset, data, mem_mask);
                            break;
                        }
                    case 2048:
                        {
                            (__L2 ?? runtime.memberCall(members.m_cmptimer_1, "write", 0, __L1))(offset, data, mem_mask);
                            break;
                        }
                    case 4096:
                        {
                            if ((((mem_mask) & 0x00ff) ? 1 : 0)) {
                                (__L3 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_set_bank", 0, undefined))(0, ((offset) & (1)), ((data) & (7)));
                            }
                            break;
                        }
                }
            }
            function method_screen_update(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_palette.black_pen"], __L1 = __l["bitmap.fill"], __L2 = __l["fill"], __L3 = __l["m_sprites.found"], __L4 = __l["m_sprites.draw_async"], __L5 = __l["screen.priority"], __L6 = __l["priority"], __L7 = __l["m_segaic16vid.tilemap_draw"], __L8 = __l["m_sprites.bitmap"], __L9 = __l["m_sprites.iterate_dirty_rects"];
                let __t0, __t1, __t2, __t3, __t4;
                const h_m_segaic16vid = members.m_segaic16vid ?? runtime.member("m_segaic16vid");
                const h_m_sprites = members.m_sprites ?? runtime.member("m_sprites");
                const h_m_spritepalbase = members.m_spritepalbase ?? runtime.member("m_spritepalbase");
                if (((__deref_screen_update(runtime, h_m_segaic16vid).m_display_enable) ? 0 : 1)) {
                    (__L1 ?? runtime.memberCall(bitmap, "fill", 0, __L2))((__L0 ?? runtime.memberCall(members.m_palette, "black_pen", 0, undefined))(), cliprect);
                    return 0;
                }
                if ((__L3 ?? runtime.memberCall(members.m_sprites, "found", 0, undefined))()) {
                    (__L4 ?? runtime.memberCall(members.m_sprites, "draw_async", 0, undefined))(cliprect);
                }
                runtime.memberCall((__L5 ?? runtime.memberCall(screen, "priority", 0, __L6))(), "fill", 0, undefined)(0, cliprect);
                (__L7 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_draw", 0, undefined))(screen, bitmap, cliprect, 0, 1, 128, 0);
                (__L7 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_draw", 0, undefined))(screen, bitmap, cliprect, 0, 1, 129, 0);
                (__L7 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_draw", 0, undefined))(screen, bitmap, cliprect, 0, 1, 0, 1);
                (__L7 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_draw", 0, undefined))(screen, bitmap, cliprect, 0, 1, 1, 2);
                (__L7 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_draw", 0, undefined))(screen, bitmap, cliprect, 0, 0, 0, 2);
                (__L7 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_draw", 0, undefined))(screen, bitmap, cliprect, 0, 0, 1, 4);
                (__L7 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_draw", 0, undefined))(screen, bitmap, cliprect, 0, 2, 0, 4);
                (__L7 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_draw", 0, undefined))(screen, bitmap, cliprect, 0, 2, 1, 8);
                if (((h_m_sprites) ? 0 : 1)) {
                    return 0;
                }
                let sprites = (__L8 ?? runtime.memberCall(members.m_sprites, "bitmap", 0, undefined))();
                (__L9 ?? runtime.memberCall(members.m_sprites, "iterate_dirty_rects", 0, undefined))(cliprect, ((rect) => {
                    for (let y = ((rect.min_y) | 0); ((Number(y) <= Number(rect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                        let dest = bitmap["pix&"](y);
                        let src = sprites["pix&"](y);
                        let pri = (__l["screen.priority"] ?? runtime.memberCall(screen, "priority", 0, __l["priority"]))()["pix&"](y);
                        for (let x = ((rect.min_x) | 0); ((Number(x) <= Number(rect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                            let pix = ((runtime.readIndex(src, x)) & 0xffff);
                            if ((((pix) !== (65535)) ? 1 : 0)) {
                                let priority = ((((((pix) >>> (10))) & (3))) | 0);
                                if (((Number(((1) << (priority))) > Number(runtime.readIndex(pri, x))) ? 1 : 0)) {
                                    if ((((((pix) & (1008))) === (1008)) ? 1 : 0)) {
                                        runtime.writeIndex(dest, x, ((runtime.readIndex(dest, x)) + ((members.m_palette_entries ?? runtime.member("m_palette_entries")))));
                                    }
                                    else {
                                        runtime.writeIndex(dest, x, ((h_m_spritepalbase) | (((pix) & (1023)))));
                                    }
                                }
                            }
                        }
                    }
                }));
                return 0;
            }
            function __deref_screen_update(runtime, p) {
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
            function method_upd7759_generate_nmi(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_soundcpu.pulse_input_line"];
                if (state) {
                    (__L0 ?? runtime.memberCall(members.m_soundcpu, "pulse_input_line", 0, undefined))(-1, 0);
                }
            }
            function method_i8751_main_cpu_vblank(runtime, device) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_i8751_vblank_hook.isnull"], __L1 = __l["m_i8751_vblank_hook"];
                if ((((__L0 ? __L0() : typeof ((members.m_i8751_vblank_hook ?? runtime.member("m_i8751_vblank_hook")))?.isnull === 'function' ? ((members.m_i8751_vblank_hook ?? runtime.member("m_i8751_vblank_hook"))).isnull() : ((members.m_i8751_vblank_hook ?? runtime.member("m_i8751_vblank_hook"))) == null || ((members.m_i8751_vblank_hook ?? runtime.member("m_i8751_vblank_hook"))) === 0 ? 1 : ((__L0 ?? globalThis.mamekitMissingCall?.("m_i8751_vblank_hook.isnull"))?.() ?? 0))) ? 0 : 1)) {
                    (__L1 ? __L1() : runtime.macro("m_i8751_vblank_hook"));
                }
            }
            function method_spin_68k_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.cycles_to_attotime"], __L1 = __l["m_maincpu.spin_until_time"];
                data = ((data) & 0xff);
                (__L1 ?? runtime.memberCall(members.m_maincpu, "spin_until_time", 0, undefined))((__L0 ?? runtime.memberCall(members.m_maincpu, "cycles_to_attotime", 0, undefined))(20000));
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "standard_io_r": method_standard_io_r,
                "standard_io_w": method_standard_io_w,
                "read": method_read,
                "rom_5704_bank_w": method_rom_5704_bank_w,
                "upd7759_status_r": method_upd7759_status_r,
                "palette_init": method_palette_init,
                "compute_resistor_weights": method_compute_resistor_weights,
                "combine_weights__int__6": method_combine_weights__int__6,
                "emu_detail__combine_weights__0__5": method_emu_detail__combine_weights__0__5,
                "emu_detail__combine_weights__1__4": method_emu_detail__combine_weights__1__4,
                "emu_detail__combine_weights__2__3": method_emu_detail__combine_weights__2__3,
                "emu_detail__combine_weights__3__2": method_emu_detail__combine_weights__3__2,
                "emu_detail__combine_weights__4__1": method_emu_detail__combine_weights__4__1,
                "emu_detail__combine_weights__5__0": method_emu_detail__combine_weights__5__0,
                "tileram_w": method_tileram_w,
                "textram_w": method_textram_w,
                "unknown_rgn2_r": method_unknown_rgn2_r,
                "unknown_rgn2_w": method_unknown_rgn2_w,
                "atomicp_sound_w": method_atomicp_sound_w,
                "rom_5797_bank_math_r": method_rom_5797_bank_math_r,
                "rom_5797_bank_math_w": method_rom_5797_bank_math_w,
                "screen_update": method_screen_update,
                "upd7759_generate_nmi": method_upd7759_generate_nmi,
                "i8751_main_cpu_vblank": method_i8751_main_cpu_vblank,
                "spin_68k_w": method_spin_68k_w
            };
            return __methodTable;
        })();
        return {
            "segas16b_state.standard_io_r": methods["standard_io_r"],
            "segas16b_state.standard_io_w": methods["standard_io_w"],
            "segas16b_state.rom_5704_bank_w": methods["rom_5704_bank_w"],
            "segas16b_state.upd7759_status_r": methods["upd7759_status_r"],
            "segas16b_state.compute_resistor_weights": methods["compute_resistor_weights"],
            "segas16b_state.combine_weights__int__6": methods["combine_weights__int__6"],
            "segas16b_state.emu_detail__combine_weights__0__5": methods["emu_detail__combine_weights__0__5"],
            "segas16b_state.emu_detail__combine_weights__1__4": methods["emu_detail__combine_weights__1__4"],
            "segas16b_state.emu_detail__combine_weights__2__3": methods["emu_detail__combine_weights__2__3"],
            "segas16b_state.emu_detail__combine_weights__3__2": methods["emu_detail__combine_weights__3__2"],
            "segas16b_state.emu_detail__combine_weights__4__1": methods["emu_detail__combine_weights__4__1"],
            "segas16b_state.emu_detail__combine_weights__5__0": methods["emu_detail__combine_weights__5__0"],
            "segas16b_state.tileram_w": methods["tileram_w"],
            "segas16b_state.textram_w": methods["textram_w"],
            "segas16b_state.unknown_rgn2_r": methods["unknown_rgn2_r"],
            "segas16b_state.unknown_rgn2_w": methods["unknown_rgn2_w"],
            "segas16b_state.atomicp_sound_w": methods["atomicp_sound_w"],
            "segas16b_state.rom_5797_bank_math_r": methods["rom_5797_bank_math_r"],
            "segas16b_state.rom_5797_bank_math_w": methods["rom_5797_bank_math_w"],
            "segas16b_state.screen_update": methods["screen_update"],
            "segas16b_state.upd7759_generate_nmi": methods["upd7759_generate_nmi"],
            "segas16b_state.i8751_main_cpu_vblank": methods["i8751_main_cpu_vblank"],
            "segas16b_state.spin_68k_w": methods["spin_68k_w"],
        };
    })(),
    ...(() => {
        const methods = (() => {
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
            function method_standard_io_r(runtime, space, offset, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"], __L1 = __l["m_mapper.found"], __L2 = __l["m_mapper.open_bus_r"];
                let __t0, __t1, __t2, __t3;
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((offset) & (8191));
                switch (((offset) & (6144))) {
                    case 2048:
                        {
                            let sysports = ["SERVICE", "P1", "UNUSED", "P2"];
                            return (__t0 = __deref_standard_io_r(runtime, (__L0 ? __L0((sysports[((offset) & (3))] ?? 0)) : runtime.macro("ioport", (sysports[((offset) & (3))] ?? 0)))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0((sysports[((offset) & (3))] ?? 0)) : runtime.macro("ioport", (sysports[((offset) & (3))] ?? 0))), "read"));
                        }
                    case 4096:
                        {
                            return (__t1 = __deref_standard_io_r(runtime, (__L0 ? __L0(((((offset) & (1))) ? ("DSW1") : ("DSW2"))) : runtime.macro("ioport", ((((offset) & (1))) ? ("DSW1") : ("DSW2"))))), typeof __t1.read === 'function' ? (__t1.read() ?? 0) : runtime.container((__L0 ? __L0(((((offset) & (1))) ? ("DSW1") : ("DSW2"))) : runtime.macro("ioport", ((((offset) & (1))) ? ("DSW1") : ("DSW2")))), "read"));
                        }
                }
                0;
                return (((__L1 ?? runtime.memberCall(members.m_mapper, "found", 0, undefined))()) ? ((__L2 ?? runtime.memberCall(members.m_mapper, "open_bus_r", 0, undefined))()) : (65535));
            }
            function __deref_standard_io_r(runtime, p) {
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
            function method_standard_io_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_segaic16vid.tilemap_set_flip"], __L1 = __l["m_sprites.found"], __L2 = __l["m_sprites.set_flip"], __L3 = __l["m_segaic16vid.set_display_enable"];
                let __t0;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_disable_screen_blanking = members.m_disable_screen_blanking ?? runtime.member("m_disable_screen_blanking");
                offset = ((offset) & (8191));
                switch (((offset) & (6144))) {
                    case 0:
                        {
                            (__L0 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_set_flip", 0, undefined))(0, ((data) & (64)));
                            if ((__L1 ?? runtime.memberCall(members.m_sprites, "found", 0, undefined))()) {
                                (__L2 ?? runtime.memberCall(members.m_sprites, "set_flip", 0, undefined))(((data) & (64)));
                            }
                            if (((h_m_disable_screen_blanking) ? 0 : 1)) {
                                (__L3 ?? runtime.memberCall(members.m_segaic16vid, "set_display_enable", 0, undefined))(((data) & (32)));
                            }
                            runtime.writeIndex(runtime.writableMember("m_lamps"), 1, (((data) >>> (3)) & 1));
                            runtime.writeIndex(runtime.writableMember("m_lamps"), 0, (((data) >>> (2)) & 1));
                            /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                            /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                            return;
                        }
                }
                0;
            }
            function method_read(runtime, space, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_mcu_int_callback"], __L3 = __l["space.data_width"], __L4 = __l["data_width"];
                let __t0;
                offset = ((offset) & (31));
                switch (offset) {
                    case 0:
                    case 1:
                        {
                            return runtime.readIndex((members.m_regs ?? runtime.member("m_regs")), offset);
                        }
                    case 2:
                        {
                            return (((((((runtime.readIndex((members.m_regs ?? runtime.member("m_regs")), 2)) & (3))) === (3)) ? 1 : 0)) ? (0) : (15));
                        }
                    case 3:
                        {
                            if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                                (__L2 ? __L2(0) : runtime.macro("m_mcu_int_callback", 0));
                            }
                            return (members.m_from_sound ?? runtime.member("m_from_sound"));
                        }
                    default:
                        {
                            0;
                            break;
                        }
                }
                return ((((Number((__L3 ?? runtime.memberCall(space, "data_width", 0, __L4))()) === Number(8)) ? 1 : 0)) ? (255) : (runtime.invoke("open_bus_r")));
            }
            function method_rom_5704_bank_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_segaic16vid.tilemap_set_bank"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                if ((((mem_mask) & 0x00ff) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_set_bank", 0, undefined))(0, ((offset) & (1)), ((data) & (7)));
                }
            }
            function method_upd7759_status_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_upd7759.busy_r"];
                let __t0;
                return (((__L0 ?? runtime.memberCall(members.m_upd7759, "busy_r", 0, undefined))()) << (7));
            }
            function method_palette_init(runtime) {
                const members = runtime.members;
                let resistances_normal = new Int32Array([3900, 2000, 1000, 500, 250, 0]);
                let weights_normal = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](6) : new Uint8Array(Math.max(0, Number(6)))));
                (runtime.overrides["compute_resistor_weights"] ? runtime.overrides["compute_resistor_weights"](0, 255, (-1), 6, resistances_normal, weights_normal, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0) : method_compute_resistor_weights(runtime, 0, 255, (-1), 6, resistances_normal, weights_normal, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0));
                let resistances_sh = new Int32Array([3900, 2000, 1000, 500, 250, 470]);
                let weights_sh = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](6) : new Uint8Array(Math.max(0, Number(6)))));
                (runtime.overrides["compute_resistor_weights"] ? runtime.overrides["compute_resistor_weights"](0, 255, (-1), 6, resistances_sh, weights_sh, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0) : method_compute_resistor_weights(runtime, 0, 255, (-1), 6, resistances_sh, weights_sh, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0));
                for (let value = ((0) | 0); (((value) < (32)) ? 1 : 0); value = ((((value) + (1))) | 0)) {
                    let i4 = ((((((value) >> (4))) & (1))) & 0xff);
                    let i3 = ((((((value) >> (3))) & (1))) & 0xff);
                    let i2 = ((((((value) >> (2))) & (1))) & 0xff);
                    let i1 = ((((((value) >> (1))) & (1))) & 0xff);
                    let i0 = ((((((value) >> (0))) & (1))) & 0xff);
                    runtime.writeIndex(runtime.writableMember("m_palette_normal"), value, (runtime.overrides["combine_weights__int__6"] ? runtime.overrides["combine_weights__int__6"](weights_normal, i0, i1, i2, i3, i4, 0) : method_combine_weights__int__6(runtime, weights_normal, i0, i1, i2, i3, i4, 0)));
                    runtime.writeIndex(runtime.writableMember("m_palette_shadow"), value, (runtime.overrides["combine_weights__int__6"] ? runtime.overrides["combine_weights__int__6"](weights_sh, i0, i1, i2, i3, i4, 0) : method_combine_weights__int__6(runtime, weights_sh, i0, i1, i2, i3, i4, 0)));
                    runtime.writeIndex(runtime.writableMember("m_palette_hilight"), value, (runtime.overrides["combine_weights__int__6"] ? runtime.overrides["combine_weights__int__6"](weights_sh, i0, i1, i2, i3, i4, 1) : method_combine_weights__int__6(runtime, weights_sh, i0, i1, i2, i3, i4, 1)));
                }
            }
            function method_compute_resistor_weights(runtime, minval, maxval, scaler, count_1, resistances_1, weights_1, pulldown_1, pullup_1, count_2, resistances_2, weights_2, pulldown_2, pullup_2, count_3, resistances_3, weights_3, pulldown_3, pullup_3) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["fatalerror"], __L1 = __l["std::clamp"];
                let rescount = new Int32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let r = Array.from({ length: Math.max(0, Math.trunc(Number(3))) }, () => new Float64Array(new Uint8Array(Math.max(0, Math.trunc(Number(18))))));
                let w = Array.from({ length: Math.max(0, Math.trunc(Number(3))) }, () => new Float64Array(new Uint8Array(Math.max(0, Math.trunc(Number(18))))));
                let ws = Array.from({ length: Math.max(0, Math.trunc(Number(3))) }, () => new Float64Array(new Uint8Array(Math.max(0, Math.trunc(Number(18))))));
                let r_pd = new Int32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let r_pu = new Int32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let max_out = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let out = new Array(Math.max(0, Math.trunc(Number(3)))).fill(0);
                let networks_no = ((0) | 0);
                for (let n = ((0) | 0); (((n) < (3)) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                    let count = ((0) | 0);
                    let pd = ((0) | 0);
                    let pu = ((0) | 0);
                    let resistances = 0;
                    let resistances$s = undefined, resistances$o = 0;
                    let weights = 0;
                    switch (n) {
                        case 0:
                            {
                                count = ((count_1) | 0);
                                resistances = resistances_1;
                                resistances$s = undefined;
                                resistances$o = 0;
                                if (ArrayBuffer.isView(resistances) || Array.isArray(resistances))
                                    resistances$s = resistances;
                                else if (resistances !== null && typeof resistances === 'object' && resistances.generatedPointer === true && resistances.path === undefined && resistances.target === undefined && (ArrayBuffer.isView(resistances.source) || Array.isArray(resistances.source))) {
                                    resistances$s = resistances.source;
                                    resistances$o = resistances.offset;
                                }
                                weights = weights_1;
                                pd = ((pulldown_1) | 0);
                                pu = ((pullup_1) | 0);
                                break;
                            }
                        case 1:
                            {
                                count = ((count_2) | 0);
                                resistances = resistances_2;
                                resistances$s = undefined;
                                resistances$o = 0;
                                if (ArrayBuffer.isView(resistances) || Array.isArray(resistances))
                                    resistances$s = resistances;
                                else if (resistances !== null && typeof resistances === 'object' && resistances.generatedPointer === true && resistances.path === undefined && resistances.target === undefined && (ArrayBuffer.isView(resistances.source) || Array.isArray(resistances.source))) {
                                    resistances$s = resistances.source;
                                    resistances$o = resistances.offset;
                                }
                                weights = weights_2;
                                pd = ((pulldown_2) | 0);
                                pu = ((pullup_2) | 0);
                                break;
                            }
                        default:
                            {
                                count = ((count_3) | 0);
                                resistances = resistances_3;
                                resistances$s = undefined;
                                resistances$o = 0;
                                if (ArrayBuffer.isView(resistances) || Array.isArray(resistances))
                                    resistances$s = resistances;
                                else if (resistances !== null && typeof resistances === 'object' && resistances.generatedPointer === true && resistances.path === undefined && resistances.target === undefined && (ArrayBuffer.isView(resistances.source) || Array.isArray(resistances.source))) {
                                    resistances$s = resistances.source;
                                    resistances$o = resistances.offset;
                                }
                                weights = weights_3;
                                pd = ((pulldown_3) | 0);
                                pu = ((pullup_3) | 0);
                                break;
                            }
                    }
                    if ((((count) > (18)) ? 1 : 0)) {
                        (__L0 ? __L0("compute_resistor_weights(): too many resistors in net #%i. The maximum allowed is %i, the number requested was: %i\n", n, 18, count) : runtime.macro("fatalerror", "compute_resistor_weights(): too many resistors in net #%i. The maximum allowed is %i, the number requested was: %i\n", n, 18, count));
                    }
                    if ((((count) > (0)) ? 1 : 0)) {
                        rescount[networks_no] = count;
                        for (let i = ((0) | 0); (((i) < (count)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                            runtime.writeIndex((r[networks_no] ?? 0), i, ((1) * ((resistances$s !== undefined ? (resistances$s[resistances$o + (i)] ?? 0) : runtime.readIndex(resistances, i)))));
                        }
                        out[networks_no] = weights;
                        r_pd[networks_no] = pd;
                        r_pu[networks_no] = pu;
                        networks_no = ((((networks_no) + (1))) | 0);
                    }
                }
                if ((((networks_no) < (1)) ? 1 : 0)) {
                    (__L0 ? __L0("compute_resistor_weights(): no input data\n") : runtime.macro("fatalerror", "compute_resistor_weights(): no input data\n"));
                }
                for (let i = ((0) | 0); (((i) < (networks_no)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let R0 = 0;
                    let R1 = 0;
                    let Vout = 0;
                    let dst = 0;
                    for (let n = ((0) | 0); (((n) < ((rescount[i] ?? 0))) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                        R0 = ((((((r_pd[i] ?? 0)) === (0)) ? 1 : 0)) ? (((1) / (1000000000000))) : (((1) / ((r_pd[i] ?? 0)))));
                        R1 = ((((((r_pu[i] ?? 0)) === (0)) ? 1 : 0)) ? (((1) / (1000000000000))) : (((1) / ((r_pu[i] ?? 0)))));
                        for (let j = ((0) | 0); (((j) < ((rescount[i] ?? 0))) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                            if ((((j) === (n)) ? 1 : 0)) {
                                if (((Number(runtime.readIndex((r[i] ?? 0), j)) !== Number(0)) ? 1 : 0)) {
                                    R1 = ((R1) + (((1) / (runtime.readIndex((r[i] ?? 0), j)))));
                                }
                            }
                            else {
                                if (((Number(runtime.readIndex((r[i] ?? 0), j)) !== Number(0)) ? 1 : 0)) {
                                    R0 = ((R0) + (((1) / (runtime.readIndex((r[i] ?? 0), j)))));
                                }
                            }
                        }
                        R0 = ((1) / (R0));
                        R1 = ((1) / (R1));
                        Vout = ((((((((maxval) - (minval))) * (R0))) / (((R1) + (R0))))) + (minval));
                        dst = (__L1 ? __L1(Vout, minval, maxval) : runtime.macro("std::clamp", Vout, minval, maxval));
                        runtime.writeIndex((w[i] ?? 0), n, dst);
                    }
                }
                let j = ((0) | 0);
                let max = 0;
                for (let i = ((0) | 0); (((i) < (networks_no)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let sum = 0;
                    for (let n = ((0) | 0); (((n) < ((rescount[i] ?? 0))) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                        sum = ((sum) + (runtime.readIndex((w[i] ?? 0), n)));
                    }
                    max_out[i] = sum;
                    if ((((max) < (sum)) ? 1 : 0)) {
                        max = sum;
                        j = ((i) | 0);
                    }
                }
                let scale = 0;
                if ((((scaler) < (0)) ? 1 : 0)) {
                    scale = ((maxval) / ((max_out[j] ?? 0)));
                }
                else {
                    scale = scaler;
                }
                for (let i = ((0) | 0); (((i) < (networks_no)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    for (let n = ((0) | 0); (((n) < ((rescount[i] ?? 0))) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                        runtime.writeIndex((ws[i] ?? 0), n, ((runtime.readIndex((w[i] ?? 0), n)) * (scale)));
                        runtime.writeIndex((out[i] ?? 0), n, runtime.readIndex((ws[i] ?? 0), n));
                    }
                }
                if (0) {
                    /* osd_printf_info: no effect */
                    /* osd_printf_info: no effect */
                    for (let i = ((0) | 0); (((i) < (networks_no)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        let sum = 0;
                        /* osd_printf_info: no effect */
                        if (((((r_pu[i] ?? 0)) !== (0)) ? 1 : 0)) {
                            /* osd_printf_info: no effect */
                        }
                        if (((((r_pd[i] ?? 0)) !== (0)) ? 1 : 0)) {
                            /* osd_printf_info: no effect */
                        }
                        /* osd_printf_info: no effect */
                        for (let n = ((0) | 0); (((n) < ((rescount[i] ?? 0))) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                            /* osd_printf_info: no effect */
                            sum = ((sum) + (runtime.readIndex((ws[i] ?? 0), n)));
                        }
                        /* osd_printf_info: no effect */
                    }
                }
                return scale;
            }
            function method_combine_weights__int__6(runtime, tab, w_0, w_1, w_2, w_3, w_4, w_5) {
                const members = runtime.members;
                return ((__add_combine_weights__int__6(runtime, (runtime.overrides["emu_detail__combine_weights__0__5"] ? runtime.overrides["emu_detail__combine_weights__0__5"](tab, w_0, w_1, w_2, w_3, w_4, w_5) : method_emu_detail__combine_weights__0__5(runtime, tab, w_0, w_1, w_2, w_3, w_4, w_5)), 0.5)) | 0);
            }
            function __add_combine_weights__int__6(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__0__5(runtime, tab, w0, w_0, w_1, w_2, w_3, w_4) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__0__5(runtime, ((runtime.readIndex(tab, 0)) * (w0)), (runtime.overrides["emu_detail__combine_weights__1__4"] ? runtime.overrides["emu_detail__combine_weights__1__4"](tab, w_0, w_1, w_2, w_3, w_4) : method_emu_detail__combine_weights__1__4(runtime, tab, w_0, w_1, w_2, w_3, w_4)));
            }
            function __add_emu_detail__combine_weights__0__5(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__1__4(runtime, tab, w0, w_0, w_1, w_2, w_3) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__1__4(runtime, ((runtime.readIndex(tab, 1)) * (w0)), (runtime.overrides["emu_detail__combine_weights__2__3"] ? runtime.overrides["emu_detail__combine_weights__2__3"](tab, w_0, w_1, w_2, w_3) : method_emu_detail__combine_weights__2__3(runtime, tab, w_0, w_1, w_2, w_3)));
            }
            function __add_emu_detail__combine_weights__1__4(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__2__3(runtime, tab, w0, w_0, w_1, w_2) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__2__3(runtime, ((runtime.readIndex(tab, 2)) * (w0)), (runtime.overrides["emu_detail__combine_weights__3__2"] ? runtime.overrides["emu_detail__combine_weights__3__2"](tab, w_0, w_1, w_2) : method_emu_detail__combine_weights__3__2(runtime, tab, w_0, w_1, w_2)));
            }
            function __add_emu_detail__combine_weights__2__3(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__3__2(runtime, tab, w0, w_0, w_1) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__3__2(runtime, ((runtime.readIndex(tab, 3)) * (w0)), (runtime.overrides["emu_detail__combine_weights__4__1"] ? runtime.overrides["emu_detail__combine_weights__4__1"](tab, w_0, w_1) : method_emu_detail__combine_weights__4__1(runtime, tab, w_0, w_1)));
            }
            function __add_emu_detail__combine_weights__3__2(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__4__1(runtime, tab, w0, w_0) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__4__1(runtime, ((runtime.readIndex(tab, 4)) * (w0)), (runtime.overrides["emu_detail__combine_weights__5__0"] ? runtime.overrides["emu_detail__combine_weights__5__0"](tab, w_0) : method_emu_detail__combine_weights__5__0(runtime, tab, w_0)));
            }
            function __add_emu_detail__combine_weights__4__1(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__5__0(runtime, tab, w) {
                const members = runtime.members;
                return ((runtime.readIndex(tab, 5)) * (w));
            }
            function method_tileram_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_segaic16vid.tileram_w"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                (__L0 ?? runtime.memberCall(members.m_segaic16vid, "tileram_w", 0, undefined))(offset, data, mem_mask);
            }
            function method_textram_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_segaic16vid.textram_w"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                (__L0 ?? runtime.memberCall(members.m_segaic16vid, "textram_w", 0, undefined))(offset, data, mem_mask);
            }
            function method_unknown_rgn2_r(runtime, space, offset, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cmptimer_2.read"], __L1 = __l["read"];
                mem_mask = ((mem_mask) & 0xffff);
                0;
                return (__L0 ?? runtime.memberCall(members.m_cmptimer_2, "read", 0, __L1))(offset);
            }
            function method_unknown_rgn2_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cmptimer_2.write"], __L1 = __l["write"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                0;
                (__L0 ?? runtime.memberCall(members.m_cmptimer_2, "write", 0, __L1))(offset, data, mem_mask);
            }
            function method_atomicp_sound_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ym2413.write"], __L1 = __l["write"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                (__L0 ?? runtime.memberCall(members.m_ym2413, "write", 0, __L1))(offset, ((data) >>> (8)));
            }
            function method_rom_5797_bank_math_r(runtime, space, offset, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_multiplier.read"], __L1 = __l["read"], __L2 = __l["m_cmptimer_1.read"], __L3 = __l["m_mapper.open_bus_r"];
                let __t0;
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((offset) & (8191));
                switch (((offset) & (6144))) {
                    case 0:
                        {
                            return (__L0 ?? runtime.memberCall(members.m_multiplier, "read", 0, __L1))(offset);
                        }
                    case 2048:
                        {
                            return (__L2 ?? runtime.memberCall(members.m_cmptimer_1, "read", 0, __L1))(offset);
                        }
                }
                return (__L3 ?? runtime.memberCall(members.m_mapper, "open_bus_r", 0, undefined))();
            }
            function method_rom_5797_bank_math_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_multiplier.write"], __L1 = __l["write"], __L2 = __l["m_cmptimer_1.write"], __L3 = __l["m_segaic16vid.tilemap_set_bank"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((offset) & (8191));
                switch (((offset) & (6144))) {
                    case 0:
                        {
                            (__L0 ?? runtime.memberCall(members.m_multiplier, "write", 0, __L1))(offset, data, mem_mask);
                            break;
                        }
                    case 2048:
                        {
                            (__L2 ?? runtime.memberCall(members.m_cmptimer_1, "write", 0, __L1))(offset, data, mem_mask);
                            break;
                        }
                    case 4096:
                        {
                            if ((((mem_mask) & 0x00ff) ? 1 : 0)) {
                                (__L3 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_set_bank", 0, undefined))(0, ((offset) & (1)), ((data) & (7)));
                            }
                            break;
                        }
                }
            }
            function method_upd7759_generate_nmi(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_soundcpu.pulse_input_line"];
                if (state) {
                    (__L0 ?? runtime.memberCall(members.m_soundcpu, "pulse_input_line", 0, undefined))(-1, 0);
                }
            }
            function method_spin_68k_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.cycles_to_attotime"], __L1 = __l["m_maincpu.spin_until_time"];
                data = ((data) & 0xff);
                (__L1 ?? runtime.memberCall(members.m_maincpu, "spin_until_time", 0, undefined))((__L0 ?? runtime.memberCall(members.m_maincpu, "cycles_to_attotime", 0, undefined))(20000));
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "standard_io_r": method_standard_io_r,
                "standard_io_w": method_standard_io_w,
                "read": method_read,
                "rom_5704_bank_w": method_rom_5704_bank_w,
                "upd7759_status_r": method_upd7759_status_r,
                "palette_init": method_palette_init,
                "compute_resistor_weights": method_compute_resistor_weights,
                "combine_weights__int__6": method_combine_weights__int__6,
                "emu_detail__combine_weights__0__5": method_emu_detail__combine_weights__0__5,
                "emu_detail__combine_weights__1__4": method_emu_detail__combine_weights__1__4,
                "emu_detail__combine_weights__2__3": method_emu_detail__combine_weights__2__3,
                "emu_detail__combine_weights__3__2": method_emu_detail__combine_weights__3__2,
                "emu_detail__combine_weights__4__1": method_emu_detail__combine_weights__4__1,
                "emu_detail__combine_weights__5__0": method_emu_detail__combine_weights__5__0,
                "tileram_w": method_tileram_w,
                "textram_w": method_textram_w,
                "unknown_rgn2_r": method_unknown_rgn2_r,
                "unknown_rgn2_w": method_unknown_rgn2_w,
                "atomicp_sound_w": method_atomicp_sound_w,
                "rom_5797_bank_math_r": method_rom_5797_bank_math_r,
                "rom_5797_bank_math_w": method_rom_5797_bank_math_w,
                "upd7759_generate_nmi": method_upd7759_generate_nmi,
                "spin_68k_w": method_spin_68k_w
            };
            return __methodTable;
        })();
        return {
            "sega_315_5195_mapper_device.read": methods["read"],
        };
    })(),
    ...(() => {
        const methods = (() => {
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
            function method_standard_io_r(runtime, space, offset, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"], __L1 = __l["m_mapper.found"], __L2 = __l["m_mapper.open_bus_r"];
                let __t0, __t1, __t2, __t3;
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((offset) & (8191));
                switch (((offset) & (6144))) {
                    case 2048:
                        {
                            let sysports = ["SERVICE", "P1", "UNUSED", "P2"];
                            return (__t0 = __deref_standard_io_r(runtime, (__L0 ? __L0((sysports[((offset) & (3))] ?? 0)) : runtime.macro("ioport", (sysports[((offset) & (3))] ?? 0)))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0((sysports[((offset) & (3))] ?? 0)) : runtime.macro("ioport", (sysports[((offset) & (3))] ?? 0))), "read"));
                        }
                    case 4096:
                        {
                            return (__t1 = __deref_standard_io_r(runtime, (__L0 ? __L0(((((offset) & (1))) ? ("DSW1") : ("DSW2"))) : runtime.macro("ioport", ((((offset) & (1))) ? ("DSW1") : ("DSW2"))))), typeof __t1.read === 'function' ? (__t1.read() ?? 0) : runtime.container((__L0 ? __L0(((((offset) & (1))) ? ("DSW1") : ("DSW2"))) : runtime.macro("ioport", ((((offset) & (1))) ? ("DSW1") : ("DSW2")))), "read"));
                        }
                }
                0;
                return (((__L1 ?? runtime.memberCall(members.m_mapper, "found", 0, undefined))()) ? ((__L2 ?? runtime.memberCall(members.m_mapper, "open_bus_r", 0, undefined))()) : (65535));
            }
            function __deref_standard_io_r(runtime, p) {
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
            function method_standard_io_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_segaic16vid.tilemap_set_flip"], __L1 = __l["m_sprites.found"], __L2 = __l["m_sprites.set_flip"], __L3 = __l["m_segaic16vid.set_display_enable"];
                let __t0;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_disable_screen_blanking = members.m_disable_screen_blanking ?? runtime.member("m_disable_screen_blanking");
                offset = ((offset) & (8191));
                switch (((offset) & (6144))) {
                    case 0:
                        {
                            (__L0 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_set_flip", 0, undefined))(0, ((data) & (64)));
                            if ((__L1 ?? runtime.memberCall(members.m_sprites, "found", 0, undefined))()) {
                                (__L2 ?? runtime.memberCall(members.m_sprites, "set_flip", 0, undefined))(((data) & (64)));
                            }
                            if (((h_m_disable_screen_blanking) ? 0 : 1)) {
                                (__L3 ?? runtime.memberCall(members.m_segaic16vid, "set_display_enable", 0, undefined))(((data) & (32)));
                            }
                            runtime.writeIndex(runtime.writableMember("m_lamps"), 1, (((data) >>> (3)) & 1));
                            runtime.writeIndex(runtime.writableMember("m_lamps"), 0, (((data) >>> (2)) & 1));
                            /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                            /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                            return;
                        }
                }
                0;
            }
            function method_read(runtime, space, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_mcu_int_callback"], __L3 = __l["space.data_width"], __L4 = __l["data_width"];
                let __t0;
                offset = ((offset) & (31));
                switch (offset) {
                    case 0:
                    case 1:
                        {
                            return runtime.readIndex((members.m_regs ?? runtime.member("m_regs")), offset);
                        }
                    case 2:
                        {
                            return (((((((runtime.readIndex((members.m_regs ?? runtime.member("m_regs")), 2)) & (3))) === (3)) ? 1 : 0)) ? (0) : (15));
                        }
                    case 3:
                        {
                            if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                                (__L2 ? __L2(0) : runtime.macro("m_mcu_int_callback", 0));
                            }
                            return (members.m_from_sound ?? runtime.member("m_from_sound"));
                        }
                    default:
                        {
                            0;
                            break;
                        }
                }
                return ((((Number((__L3 ?? runtime.memberCall(space, "data_width", 0, __L4))()) === Number(8)) ? 1 : 0)) ? (255) : (runtime.invoke("open_bus_r")));
            }
            function method_rom_5704_bank_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_segaic16vid.tilemap_set_bank"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                if ((((mem_mask) & 0x00ff) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_set_bank", 0, undefined))(0, ((offset) & (1)), ((data) & (7)));
                }
            }
            function method_upd7759_status_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_upd7759.busy_r"];
                let __t0;
                return (((__L0 ?? runtime.memberCall(members.m_upd7759, "busy_r", 0, undefined))()) << (7));
            }
            function method_palette_init(runtime) {
                const members = runtime.members;
                let resistances_normal = new Int32Array([3900, 2000, 1000, 500, 250, 0]);
                let weights_normal = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](6) : new Uint8Array(Math.max(0, Number(6)))));
                (runtime.overrides["compute_resistor_weights"] ? runtime.overrides["compute_resistor_weights"](0, 255, (-1), 6, resistances_normal, weights_normal, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0) : method_compute_resistor_weights(runtime, 0, 255, (-1), 6, resistances_normal, weights_normal, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0));
                let resistances_sh = new Int32Array([3900, 2000, 1000, 500, 250, 470]);
                let weights_sh = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](6) : new Uint8Array(Math.max(0, Number(6)))));
                (runtime.overrides["compute_resistor_weights"] ? runtime.overrides["compute_resistor_weights"](0, 255, (-1), 6, resistances_sh, weights_sh, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0) : method_compute_resistor_weights(runtime, 0, 255, (-1), 6, resistances_sh, weights_sh, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0));
                for (let value = ((0) | 0); (((value) < (32)) ? 1 : 0); value = ((((value) + (1))) | 0)) {
                    let i4 = ((((((value) >> (4))) & (1))) & 0xff);
                    let i3 = ((((((value) >> (3))) & (1))) & 0xff);
                    let i2 = ((((((value) >> (2))) & (1))) & 0xff);
                    let i1 = ((((((value) >> (1))) & (1))) & 0xff);
                    let i0 = ((((((value) >> (0))) & (1))) & 0xff);
                    runtime.writeIndex(runtime.writableMember("m_palette_normal"), value, (runtime.overrides["combine_weights__int__6"] ? runtime.overrides["combine_weights__int__6"](weights_normal, i0, i1, i2, i3, i4, 0) : method_combine_weights__int__6(runtime, weights_normal, i0, i1, i2, i3, i4, 0)));
                    runtime.writeIndex(runtime.writableMember("m_palette_shadow"), value, (runtime.overrides["combine_weights__int__6"] ? runtime.overrides["combine_weights__int__6"](weights_sh, i0, i1, i2, i3, i4, 0) : method_combine_weights__int__6(runtime, weights_sh, i0, i1, i2, i3, i4, 0)));
                    runtime.writeIndex(runtime.writableMember("m_palette_hilight"), value, (runtime.overrides["combine_weights__int__6"] ? runtime.overrides["combine_weights__int__6"](weights_sh, i0, i1, i2, i3, i4, 1) : method_combine_weights__int__6(runtime, weights_sh, i0, i1, i2, i3, i4, 1)));
                }
            }
            function method_compute_resistor_weights(runtime, minval, maxval, scaler, count_1, resistances_1, weights_1, pulldown_1, pullup_1, count_2, resistances_2, weights_2, pulldown_2, pullup_2, count_3, resistances_3, weights_3, pulldown_3, pullup_3) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["fatalerror"], __L1 = __l["std::clamp"];
                let rescount = new Int32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let r = Array.from({ length: Math.max(0, Math.trunc(Number(3))) }, () => new Float64Array(new Uint8Array(Math.max(0, Math.trunc(Number(18))))));
                let w = Array.from({ length: Math.max(0, Math.trunc(Number(3))) }, () => new Float64Array(new Uint8Array(Math.max(0, Math.trunc(Number(18))))));
                let ws = Array.from({ length: Math.max(0, Math.trunc(Number(3))) }, () => new Float64Array(new Uint8Array(Math.max(0, Math.trunc(Number(18))))));
                let r_pd = new Int32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let r_pu = new Int32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let max_out = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let out = new Array(Math.max(0, Math.trunc(Number(3)))).fill(0);
                let networks_no = ((0) | 0);
                for (let n = ((0) | 0); (((n) < (3)) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                    let count = ((0) | 0);
                    let pd = ((0) | 0);
                    let pu = ((0) | 0);
                    let resistances = 0;
                    let resistances$s = undefined, resistances$o = 0;
                    let weights = 0;
                    switch (n) {
                        case 0:
                            {
                                count = ((count_1) | 0);
                                resistances = resistances_1;
                                resistances$s = undefined;
                                resistances$o = 0;
                                if (ArrayBuffer.isView(resistances) || Array.isArray(resistances))
                                    resistances$s = resistances;
                                else if (resistances !== null && typeof resistances === 'object' && resistances.generatedPointer === true && resistances.path === undefined && resistances.target === undefined && (ArrayBuffer.isView(resistances.source) || Array.isArray(resistances.source))) {
                                    resistances$s = resistances.source;
                                    resistances$o = resistances.offset;
                                }
                                weights = weights_1;
                                pd = ((pulldown_1) | 0);
                                pu = ((pullup_1) | 0);
                                break;
                            }
                        case 1:
                            {
                                count = ((count_2) | 0);
                                resistances = resistances_2;
                                resistances$s = undefined;
                                resistances$o = 0;
                                if (ArrayBuffer.isView(resistances) || Array.isArray(resistances))
                                    resistances$s = resistances;
                                else if (resistances !== null && typeof resistances === 'object' && resistances.generatedPointer === true && resistances.path === undefined && resistances.target === undefined && (ArrayBuffer.isView(resistances.source) || Array.isArray(resistances.source))) {
                                    resistances$s = resistances.source;
                                    resistances$o = resistances.offset;
                                }
                                weights = weights_2;
                                pd = ((pulldown_2) | 0);
                                pu = ((pullup_2) | 0);
                                break;
                            }
                        default:
                            {
                                count = ((count_3) | 0);
                                resistances = resistances_3;
                                resistances$s = undefined;
                                resistances$o = 0;
                                if (ArrayBuffer.isView(resistances) || Array.isArray(resistances))
                                    resistances$s = resistances;
                                else if (resistances !== null && typeof resistances === 'object' && resistances.generatedPointer === true && resistances.path === undefined && resistances.target === undefined && (ArrayBuffer.isView(resistances.source) || Array.isArray(resistances.source))) {
                                    resistances$s = resistances.source;
                                    resistances$o = resistances.offset;
                                }
                                weights = weights_3;
                                pd = ((pulldown_3) | 0);
                                pu = ((pullup_3) | 0);
                                break;
                            }
                    }
                    if ((((count) > (18)) ? 1 : 0)) {
                        (__L0 ? __L0("compute_resistor_weights(): too many resistors in net #%i. The maximum allowed is %i, the number requested was: %i\n", n, 18, count) : runtime.macro("fatalerror", "compute_resistor_weights(): too many resistors in net #%i. The maximum allowed is %i, the number requested was: %i\n", n, 18, count));
                    }
                    if ((((count) > (0)) ? 1 : 0)) {
                        rescount[networks_no] = count;
                        for (let i = ((0) | 0); (((i) < (count)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                            runtime.writeIndex((r[networks_no] ?? 0), i, ((1) * ((resistances$s !== undefined ? (resistances$s[resistances$o + (i)] ?? 0) : runtime.readIndex(resistances, i)))));
                        }
                        out[networks_no] = weights;
                        r_pd[networks_no] = pd;
                        r_pu[networks_no] = pu;
                        networks_no = ((((networks_no) + (1))) | 0);
                    }
                }
                if ((((networks_no) < (1)) ? 1 : 0)) {
                    (__L0 ? __L0("compute_resistor_weights(): no input data\n") : runtime.macro("fatalerror", "compute_resistor_weights(): no input data\n"));
                }
                for (let i = ((0) | 0); (((i) < (networks_no)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let R0 = 0;
                    let R1 = 0;
                    let Vout = 0;
                    let dst = 0;
                    for (let n = ((0) | 0); (((n) < ((rescount[i] ?? 0))) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                        R0 = ((((((r_pd[i] ?? 0)) === (0)) ? 1 : 0)) ? (((1) / (1000000000000))) : (((1) / ((r_pd[i] ?? 0)))));
                        R1 = ((((((r_pu[i] ?? 0)) === (0)) ? 1 : 0)) ? (((1) / (1000000000000))) : (((1) / ((r_pu[i] ?? 0)))));
                        for (let j = ((0) | 0); (((j) < ((rescount[i] ?? 0))) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                            if ((((j) === (n)) ? 1 : 0)) {
                                if (((Number(runtime.readIndex((r[i] ?? 0), j)) !== Number(0)) ? 1 : 0)) {
                                    R1 = ((R1) + (((1) / (runtime.readIndex((r[i] ?? 0), j)))));
                                }
                            }
                            else {
                                if (((Number(runtime.readIndex((r[i] ?? 0), j)) !== Number(0)) ? 1 : 0)) {
                                    R0 = ((R0) + (((1) / (runtime.readIndex((r[i] ?? 0), j)))));
                                }
                            }
                        }
                        R0 = ((1) / (R0));
                        R1 = ((1) / (R1));
                        Vout = ((((((((maxval) - (minval))) * (R0))) / (((R1) + (R0))))) + (minval));
                        dst = (__L1 ? __L1(Vout, minval, maxval) : runtime.macro("std::clamp", Vout, minval, maxval));
                        runtime.writeIndex((w[i] ?? 0), n, dst);
                    }
                }
                let j = ((0) | 0);
                let max = 0;
                for (let i = ((0) | 0); (((i) < (networks_no)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let sum = 0;
                    for (let n = ((0) | 0); (((n) < ((rescount[i] ?? 0))) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                        sum = ((sum) + (runtime.readIndex((w[i] ?? 0), n)));
                    }
                    max_out[i] = sum;
                    if ((((max) < (sum)) ? 1 : 0)) {
                        max = sum;
                        j = ((i) | 0);
                    }
                }
                let scale = 0;
                if ((((scaler) < (0)) ? 1 : 0)) {
                    scale = ((maxval) / ((max_out[j] ?? 0)));
                }
                else {
                    scale = scaler;
                }
                for (let i = ((0) | 0); (((i) < (networks_no)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    for (let n = ((0) | 0); (((n) < ((rescount[i] ?? 0))) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                        runtime.writeIndex((ws[i] ?? 0), n, ((runtime.readIndex((w[i] ?? 0), n)) * (scale)));
                        runtime.writeIndex((out[i] ?? 0), n, runtime.readIndex((ws[i] ?? 0), n));
                    }
                }
                if (0) {
                    /* osd_printf_info: no effect */
                    /* osd_printf_info: no effect */
                    for (let i = ((0) | 0); (((i) < (networks_no)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        let sum = 0;
                        /* osd_printf_info: no effect */
                        if (((((r_pu[i] ?? 0)) !== (0)) ? 1 : 0)) {
                            /* osd_printf_info: no effect */
                        }
                        if (((((r_pd[i] ?? 0)) !== (0)) ? 1 : 0)) {
                            /* osd_printf_info: no effect */
                        }
                        /* osd_printf_info: no effect */
                        for (let n = ((0) | 0); (((n) < ((rescount[i] ?? 0))) ? 1 : 0); n = ((((n) + (1))) | 0)) {
                            /* osd_printf_info: no effect */
                            sum = ((sum) + (runtime.readIndex((ws[i] ?? 0), n)));
                        }
                        /* osd_printf_info: no effect */
                    }
                }
                return scale;
            }
            function method_combine_weights__int__6(runtime, tab, w_0, w_1, w_2, w_3, w_4, w_5) {
                const members = runtime.members;
                return ((__add_combine_weights__int__6(runtime, (runtime.overrides["emu_detail__combine_weights__0__5"] ? runtime.overrides["emu_detail__combine_weights__0__5"](tab, w_0, w_1, w_2, w_3, w_4, w_5) : method_emu_detail__combine_weights__0__5(runtime, tab, w_0, w_1, w_2, w_3, w_4, w_5)), 0.5)) | 0);
            }
            function __add_combine_weights__int__6(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__0__5(runtime, tab, w0, w_0, w_1, w_2, w_3, w_4) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__0__5(runtime, ((runtime.readIndex(tab, 0)) * (w0)), (runtime.overrides["emu_detail__combine_weights__1__4"] ? runtime.overrides["emu_detail__combine_weights__1__4"](tab, w_0, w_1, w_2, w_3, w_4) : method_emu_detail__combine_weights__1__4(runtime, tab, w_0, w_1, w_2, w_3, w_4)));
            }
            function __add_emu_detail__combine_weights__0__5(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__1__4(runtime, tab, w0, w_0, w_1, w_2, w_3) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__1__4(runtime, ((runtime.readIndex(tab, 1)) * (w0)), (runtime.overrides["emu_detail__combine_weights__2__3"] ? runtime.overrides["emu_detail__combine_weights__2__3"](tab, w_0, w_1, w_2, w_3) : method_emu_detail__combine_weights__2__3(runtime, tab, w_0, w_1, w_2, w_3)));
            }
            function __add_emu_detail__combine_weights__1__4(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__2__3(runtime, tab, w0, w_0, w_1, w_2) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__2__3(runtime, ((runtime.readIndex(tab, 2)) * (w0)), (runtime.overrides["emu_detail__combine_weights__3__2"] ? runtime.overrides["emu_detail__combine_weights__3__2"](tab, w_0, w_1, w_2) : method_emu_detail__combine_weights__3__2(runtime, tab, w_0, w_1, w_2)));
            }
            function __add_emu_detail__combine_weights__2__3(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__3__2(runtime, tab, w0, w_0, w_1) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__3__2(runtime, ((runtime.readIndex(tab, 3)) * (w0)), (runtime.overrides["emu_detail__combine_weights__4__1"] ? runtime.overrides["emu_detail__combine_weights__4__1"](tab, w_0, w_1) : method_emu_detail__combine_weights__4__1(runtime, tab, w_0, w_1)));
            }
            function __add_emu_detail__combine_weights__3__2(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__4__1(runtime, tab, w0, w_0) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__4__1(runtime, ((runtime.readIndex(tab, 4)) * (w0)), (runtime.overrides["emu_detail__combine_weights__5__0"] ? runtime.overrides["emu_detail__combine_weights__5__0"](tab, w_0) : method_emu_detail__combine_weights__5__0(runtime, tab, w_0)));
            }
            function __add_emu_detail__combine_weights__4__1(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__5__0(runtime, tab, w) {
                const members = runtime.members;
                return ((runtime.readIndex(tab, 5)) * (w));
            }
            function method_tileram_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_segaic16vid.tileram_w"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                (__L0 ?? runtime.memberCall(members.m_segaic16vid, "tileram_w", 0, undefined))(offset, data, mem_mask);
            }
            function method_textram_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_segaic16vid.textram_w"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                (__L0 ?? runtime.memberCall(members.m_segaic16vid, "textram_w", 0, undefined))(offset, data, mem_mask);
            }
            function method_unknown_rgn2_r(runtime, space, offset, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cmptimer_2.read"], __L1 = __l["read"];
                mem_mask = ((mem_mask) & 0xffff);
                0;
                return (__L0 ?? runtime.memberCall(members.m_cmptimer_2, "read", 0, __L1))(offset);
            }
            function method_unknown_rgn2_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cmptimer_2.write"], __L1 = __l["write"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                0;
                (__L0 ?? runtime.memberCall(members.m_cmptimer_2, "write", 0, __L1))(offset, data, mem_mask);
            }
            function method_atomicp_sound_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ym2413.write"], __L1 = __l["write"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                (__L0 ?? runtime.memberCall(members.m_ym2413, "write", 0, __L1))(offset, ((data) >>> (8)));
            }
            function method_rom_5797_bank_math_r(runtime, space, offset, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_multiplier.read"], __L1 = __l["read"], __L2 = __l["m_cmptimer_1.read"], __L3 = __l["m_mapper.open_bus_r"];
                let __t0;
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((offset) & (8191));
                switch (((offset) & (6144))) {
                    case 0:
                        {
                            return (__L0 ?? runtime.memberCall(members.m_multiplier, "read", 0, __L1))(offset);
                        }
                    case 2048:
                        {
                            return (__L2 ?? runtime.memberCall(members.m_cmptimer_1, "read", 0, __L1))(offset);
                        }
                }
                return (__L3 ?? runtime.memberCall(members.m_mapper, "open_bus_r", 0, undefined))();
            }
            function method_rom_5797_bank_math_w(runtime, space, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_multiplier.write"], __L1 = __l["write"], __L2 = __l["m_cmptimer_1.write"], __L3 = __l["m_segaic16vid.tilemap_set_bank"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((offset) & (8191));
                switch (((offset) & (6144))) {
                    case 0:
                        {
                            (__L0 ?? runtime.memberCall(members.m_multiplier, "write", 0, __L1))(offset, data, mem_mask);
                            break;
                        }
                    case 2048:
                        {
                            (__L2 ?? runtime.memberCall(members.m_cmptimer_1, "write", 0, __L1))(offset, data, mem_mask);
                            break;
                        }
                    case 4096:
                        {
                            if ((((mem_mask) & 0x00ff) ? 1 : 0)) {
                                (__L3 ?? runtime.memberCall(members.m_segaic16vid, "tilemap_set_bank", 0, undefined))(0, ((offset) & (1)), ((data) & (7)));
                            }
                            break;
                        }
                }
            }
            function method_upd7759_generate_nmi(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_soundcpu.pulse_input_line"];
                if (state) {
                    (__L0 ?? runtime.memberCall(members.m_soundcpu, "pulse_input_line", 0, undefined))(-1, 0);
                }
            }
            function method_spin_68k_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.cycles_to_attotime"], __L1 = __l["m_maincpu.spin_until_time"];
                data = ((data) & 0xff);
                (__L1 ?? runtime.memberCall(members.m_maincpu, "spin_until_time", 0, undefined))((__L0 ?? runtime.memberCall(members.m_maincpu, "cycles_to_attotime", 0, undefined))(20000));
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "standard_io_r": method_standard_io_r,
                "standard_io_w": method_standard_io_w,
                "read": method_read,
                "rom_5704_bank_w": method_rom_5704_bank_w,
                "upd7759_status_r": method_upd7759_status_r,
                "palette_init": method_palette_init,
                "compute_resistor_weights": method_compute_resistor_weights,
                "combine_weights__int__6": method_combine_weights__int__6,
                "emu_detail__combine_weights__0__5": method_emu_detail__combine_weights__0__5,
                "emu_detail__combine_weights__1__4": method_emu_detail__combine_weights__1__4,
                "emu_detail__combine_weights__2__3": method_emu_detail__combine_weights__2__3,
                "emu_detail__combine_weights__3__2": method_emu_detail__combine_weights__3__2,
                "emu_detail__combine_weights__4__1": method_emu_detail__combine_weights__4__1,
                "emu_detail__combine_weights__5__0": method_emu_detail__combine_weights__5__0,
                "tileram_w": method_tileram_w,
                "textram_w": method_textram_w,
                "unknown_rgn2_r": method_unknown_rgn2_r,
                "unknown_rgn2_w": method_unknown_rgn2_w,
                "atomicp_sound_w": method_atomicp_sound_w,
                "rom_5797_bank_math_r": method_rom_5797_bank_math_r,
                "rom_5797_bank_math_w": method_rom_5797_bank_math_w,
                "upd7759_generate_nmi": method_upd7759_generate_nmi,
                "spin_68k_w": method_spin_68k_w
            };
            return __methodTable;
        })();
        return {
            "sega_16bit_common_base.palette_init": methods["palette_init"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["bitmap.fill", "data_width", "fatalerror", "fill", "ioport", "m_cmptimer_1.read", "m_cmptimer_1.write", "m_cmptimer_2.read", "m_cmptimer_2.write", "m_i8751_vblank_hook", "m_i8751_vblank_hook.isnull", "m_maincpu.cycles_to_attotime", "m_maincpu.spin_until_time", "m_mapper.found", "m_mapper.open_bus_r", "m_mcu_int_callback", "m_multiplier.read", "m_multiplier.write", "m_palette.black_pen", "m_segaic16vid.set_display_enable", "m_segaic16vid.textram_w", "m_segaic16vid.tilemap_draw", "m_segaic16vid.tilemap_set_bank", "m_segaic16vid.tilemap_set_flip", "m_segaic16vid.tileram_w", "m_soundcpu.pulse_input_line", "m_sprites.bitmap", "m_sprites.draw_async", "m_sprites.found", "m_sprites.iterate_dirty_rects", "m_sprites.set_flip", "m_upd7759.busy_r", "m_ym2413.write", "machine", "machine().side_effects_disabled", "priority", "read", "screen.priority", "space.data_width", "std::clamp", "write"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
