// GENERATED executable machine composition from src/mame/stern/berzerk.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'berzerk');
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
            const __mame_table_0 = [128, 218];
            const __mame_table_1 = [0, 1];
            const __mame_table_2 = [48, 80, 112, 144, 176, 208, 240, 240];
            const __mame_table_3 = [0, 0, 0, 0, 0, 0, 0, 1];
            function method_irq_callback(runtime, param) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"], __L1 = __l["m_screen.time_until_pos"], __L2 = __l["m_irq_timer.adjust"], __L3 = __l["adjust"];
                let irq_number = ((param) | 0);
                let next_counter = ((0) & 0xff);
                let next_v256 = ((0) & 0xff);
                let next_vpos = ((0) | 0);
                let next_irq_number = ((0) | 0);
                if ((members.m_irq_enabled ?? runtime.member("m_irq_enabled"))) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(0, 2);
                }
                next_irq_number = ((((((irq_number) + (1))) % (2))) | 0);
                next_counter = ((__mame_table_0[((next_irq_number) & 1)]) & 0xff);
                next_v256 = ((__mame_table_1[((next_irq_number) & 1)]) & 0xff);
                next_vpos = (((runtime.overrides["vsync_chain_counter_to_vpos"] ? runtime.overrides["vsync_chain_counter_to_vpos"](next_counter, next_v256) : method_vsync_chain_counter_to_vpos(runtime, next_counter, next_v256))) | 0);
                (__L2 ?? runtime.memberCall(members.m_irq_timer, "adjust", 0, __L3))((__L1 ?? runtime.memberCall(members.m_screen, "time_until_pos", 0, undefined))(next_vpos), next_irq_number);
            }
            function method_vsync_chain_counter_to_vpos(runtime, counter, v256) {
                const members = runtime.members;
                counter = ((counter) & 0xff);
                v256 = ((v256) & 0xff);
                let vpos = ((0) | 0);
                if (v256) {
                    vpos = ((((((counter) - (218))) + (256))) | 0);
                    if ((((vpos) >= (262)) ? 1 : 0)) {
                        vpos = ((((vpos) - (262))) | 0);
                    }
                }
                else {
                    vpos = ((counter) | 0);
                }
                return vpos;
            }
            function method_nmi_callback(runtime, param) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.pulse_input_line"], __L1 = __l["m_screen.time_until_pos"], __L2 = __l["m_nmi_timer.adjust"], __L3 = __l["adjust"];
                let nmi_number = ((param) | 0);
                let next_counter = ((0) & 0xff);
                let next_v256 = ((0) & 0xff);
                let next_vpos = ((0) | 0);
                let next_nmi_number = ((0) | 0);
                if ((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "pulse_input_line", 0, undefined))(-1, 0);
                }
                next_nmi_number = ((((((nmi_number) + (1))) % (8))) | 0);
                next_counter = ((__mame_table_2[((next_nmi_number) & 7)]) & 0xff);
                next_v256 = ((__mame_table_3[((next_nmi_number) & 7)]) & 0xff);
                next_vpos = (((runtime.overrides["vsync_chain_counter_to_vpos"] ? runtime.overrides["vsync_chain_counter_to_vpos"](next_counter, next_v256) : method_vsync_chain_counter_to_vpos(runtime, next_counter, next_v256))) | 0);
                (__L2 ?? runtime.memberCall(members.m_nmi_timer, "adjust", 0, __L3))((__L1 ?? runtime.memberCall(members.m_screen, "time_until_pos", 0, undefined))(next_vpos), next_nmi_number);
            }
            function method_magicram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ls181_12c.input_a_w"], __L1 = __l["m_ls181_10c.input_a_w"], __L2 = __l["m_ls181_12c.input_b_w"], __L3 = __l["m_ls181_10c.input_b_w"], __L4 = __l["m_ls181_12c.select_w"], __L5 = __l["m_ls181_10c.select_w"], __L6 = __l["m_ls181_10c.function_r"], __L7 = __l["m_ls181_12c.function_r"];
                let __t0, __t1;
                data = ((data) & 0xff);
                let alu_output = ((0) & 0xff);
                let current_video_data = ((runtime.readIndex((members.m_videoram ?? runtime.member("m_videoram")), offset)) & 0xff);
                let shift_flop_output = ((__shr_magicram_w(runtime, (((((((members.m_last_shift_data ?? runtime.member("m_last_shift_data"))) & 0xffff)) << (8))) | (data)), (((members.m_magicram_control ?? runtime.member("m_magicram_control"))) & (7)))) & 0xff);
                if ((((members.m_magicram_control ?? runtime.member("m_magicram_control"))) & (8))) {
                    shift_flop_output = ((((((shift_flop_output) >>> (0)) & 1) << 7 | (((shift_flop_output) >>> (1)) & 1) << 6 | (((shift_flop_output) >>> (2)) & 1) << 5 | (((shift_flop_output) >>> (3)) & 1) << 4 | (((shift_flop_output) >>> (4)) & 1) << 3 | (((shift_flop_output) >>> (5)) & 1) << 2 | (((shift_flop_output) >>> (6)) & 1) << 1 | (((shift_flop_output) >>> (7)) & 1) << 0)) & 0xff);
                }
                if (((shift_flop_output) & (current_video_data))) {
                    members.m_intercept = ((0) & 0xff);
                }
                (__L0 ?? runtime.memberCall(members.m_ls181_12c, "input_a_w", 0, undefined))(((shift_flop_output) >>> (0)));
                (__L1 ?? runtime.memberCall(members.m_ls181_10c, "input_a_w", 0, undefined))(((shift_flop_output) >>> (4)));
                (__L2 ?? runtime.memberCall(members.m_ls181_12c, "input_b_w", 0, undefined))(((current_video_data) >>> (0)));
                (__L3 ?? runtime.memberCall(members.m_ls181_10c, "input_b_w", 0, undefined))(((current_video_data) >>> (4)));
                (__L4 ?? runtime.memberCall(members.m_ls181_12c, "select_w", 0, undefined))(__shr_magicram_w(runtime, (members.m_magicram_control ?? runtime.member("m_magicram_control")), 4));
                (__L5 ?? runtime.memberCall(members.m_ls181_10c, "select_w", 0, undefined))(__shr_magicram_w(runtime, (members.m_magicram_control ?? runtime.member("m_magicram_control")), 4));
                alu_output = (((((((__L6 ?? runtime.memberCall(members.m_ls181_10c, "function_r", 0, undefined))()) << (4))) | ((__L7 ?? runtime.memberCall(members.m_ls181_12c, "function_r", 0, undefined))()))) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_videoram"), offset, ((alu_output) ^ (255)));
                members.m_last_shift_data = ((((data) & (127))) & 0xff);
            }
            function __shr_magicram_w(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_audio_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_s14001a.busy_r"], __L1 = __l["m_custom.sh6840_r"];
                let __t0;
                switch (offset) {
                    case 4:
                        {
                            return (((__L0 ?? runtime.memberCall(members.m_s14001a, "busy_r", 0, undefined))()) ? (0) : (64));
                        }
                    case 6:
                        {
                            0;
                            return 0;
                        }
                    default:
                        {
                            return (__L1 ?? runtime.memberCall(members.m_custom, "sh6840_r", 0, undefined))(offset);
                        }
                }
            }
            function method_audio_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_s14001a.data_w"], __L1 = __l["m_s14001a.start_w"], __L2 = __l["m_s14001a_volume.set_gain"], __L3 = __l["m_s14001a.set_unscaled_clock"], __L4 = __l["m_custom.sfxctrl_w"], __L5 = __l["m_custom.sh6840_w"];
                data = ((data) & 0xff);
                switch (offset) {
                    case 4:
                        {
                            switch (((data) >>> (6))) {
                                case 0:
                                    {
                                        (__L0 ?? runtime.memberCall(members.m_s14001a, "data_w", 0, undefined))(((data) & (63)));
                                        (__L1 ?? runtime.memberCall(members.m_s14001a, "start_w", 0, undefined))(1);
                                        (__L1 ?? runtime.memberCall(members.m_s14001a, "start_w", 0, undefined))(0);
                                        break;
                                    }
                                case 1:
                                    {
                                        (__L2 ?? runtime.memberCall(members.m_s14001a_volume, "set_gain", 0, undefined))(((((((data) >>> (3))) & (7))) / (7)));
                                        let clock_divisor = ((((16) - (((data) & (7))))) | 0);
                                        (__L3 ?? runtime.memberCall(members.m_s14001a, "set_unscaled_clock", 0, undefined))(runtime.divide(runtime.divide(2500000, clock_divisor), 8));
                                        break;
                                    }
                                default:
                                    {
                                        break;
                                    }
                            }
                            break;
                        }
                    case 6:
                        {
                            (__L4 ?? runtime.memberCall(members.m_custom, "sfxctrl_w", 0, undefined))(((data) >>> (6)), data);
                            break;
                        }
                    default:
                        {
                            (__L5 ?? runtime.memberCall(members.m_custom, "sh6840_w", 0, undefined))(offset, data);
                            break;
                        }
                }
            }
            function method_magicram_control_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_magicram_control = ((data) & 0xff);
                members.m_last_shift_data = ((0) & 0xff);
                members.m_intercept = ((1) & 0xff);
            }
            function method_nmi_enable_r(runtime) {
                const members = runtime.members;
                members.m_nmi_enabled = ((1) & 0xff);
                return 0;
            }
            function method_nmi_enable_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_nmi_enabled = ((1) & 0xff);
            }
            function method_nmi_disable_r(runtime) {
                const members = runtime.members;
                members.m_nmi_enabled = ((0) & 0xff);
                return 0;
            }
            function method_nmi_disable_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_nmi_enabled = ((0) & 0xff);
            }
            function method_intercept_v256_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"];
                let __t0;
                let counter = ((0) & 0xff);
                let v256 = ((0) & 0xff);
                (runtime.overrides["vpos_to_vsync_chain_counter"] ? runtime.overrides["vpos_to_vsync_chain_counter"]((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))(), ({ generatedPointer: true, target: ({ generatedLValue: true, get: () => counter, set: (value) => { counter = ((value) & 0xff); } }), offset: 0 }), ({ generatedPointer: true, target: ({ generatedLValue: true, get: () => v256, set: (value) => { v256 = ((value) & 0xff); } }), offset: 0 })) : method_vpos_to_vsync_chain_counter(runtime, (__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))(), ({ generatedPointer: true, target: ({ generatedLValue: true, get: () => counter, set: (value) => { counter = ((value) & 0xff); } }), offset: 0 }), ({ generatedPointer: true, target: ({ generatedLValue: true, get: () => v256, set: (value) => { v256 = ((value) & 0xff); } }), offset: 0 })));
                return (((((((members.m_intercept ?? runtime.member("m_intercept"))) ^ (1))) << (7))) | (v256));
            }
            function method_vpos_to_vsync_chain_counter(runtime, vpos, counter, v256) {
                const members = runtime.members;
                __store_vpos_to_vsync_chain_counter(runtime, v256, ((((((vpos) < (32)) ? 1 : 0)) || ((((vpos) >= (256)) ? 1 : 0))) ? 1 : 0));
                if (__deref_vpos_to_vsync_chain_counter(runtime, v256)) {
                    let temp = ((((((vpos) - (256))) + (218))) | 0);
                    if ((((temp) < (0)) ? 1 : 0)) {
                        __store_vpos_to_vsync_chain_counter(runtime, counter, ((temp) + (262)));
                    }
                    else {
                        __store_vpos_to_vsync_chain_counter(runtime, counter, temp);
                    }
                }
                else {
                    __store_vpos_to_vsync_chain_counter(runtime, counter, vpos);
                }
            }
            function __store_vpos_to_vsync_chain_counter(runtime, p, v) {
                if (typeof v === 'number' && p !== null && typeof p === 'object' && p.generatedPointer === true &&
                    p.target === undefined && p.offset === 0 && p.path !== undefined) {
                    const lane = p.path[cppUnionLane];
                    if (lane) {
                        lane.lane[lane.index] = v;
                        return v;
                    }
                }
                return runtime.pointerStore(p, v);
            }
            function __deref_vpos_to_vsync_chain_counter(runtime, p) {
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
            function method_irq_enable_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_irq_enabled = ((((data) & (1))) & 0xff);
            }
            function method_led_off_r(runtime) {
                const members = runtime.members;
                members.m_led = 0;
                return 0;
            }
            function method_led_off_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_led = 0;
            }
            function method_led_on_r(runtime) {
                const members = runtime.members;
                members.m_led = 1;
                return 0;
            }
            function method_led_on_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_led = 1;
            }
            function method_vector_r(runtime, irqline) {
                const members = runtime.members;
                return 252;
            }
            function method_screen_update(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["rgb_t::black"];
                const h_m_colorram = members.m_colorram ?? runtime.member("m_colorram");
                let pens = new Uint32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](16) : new Uint8Array(Math.max(0, Number(16)))));
                (runtime.overrides["get_pens"] ? runtime.overrides["get_pens"](pens) : method_get_pens(runtime, pens));
                for (let offs = ((0) | 0); ((Number(offs) < Number(runtime.container(members.m_videoram, "bytes"))) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                    let data = ((runtime.readIndex((members.m_videoram ?? runtime.member("m_videoram")), offs)) & 0xff);
                    let color = ((runtime.readIndex(h_m_colorram, ((((((offs) >> (2))) & (2016))) | (((offs) & (31)))))) & 0xff);
                    let y = ((((offs) >> (5))) & 0xff);
                    let x = ((((offs) << (3))) & 0xff);
                    let i = ((0) | 0);
                    for (i = ((0) | 0); (((i) < (4)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        let pen = ((((data) & (128))) ? ((pens[((color) >>> (4))] ?? 0)) : ((__L0 ? __L0() : runtime.macro("rgb_t::black"))));
                        bitmap["pix="](y, x, pen);
                        x = ((((x) + (1))) & 0xff);
                        data = ((((data) << (1))) & 0xff);
                    }
                    for (; (((i) < (8)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        let pen = ((((data) & (128))) ? ((pens[((color) & (15))] ?? 0)) : ((__L0 ? __L0() : runtime.macro("rgb_t::black"))));
                        bitmap["pix="](y, x, pen);
                        x = ((((x) + (1))) & 0xff);
                        data = ((((data) << (1))) & 0xff);
                    }
                }
                return 0;
            }
            function method_get_pens(runtime, pens) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"], __L1 = __l["rgb_t"];
                let __t0, __t1;
                let resistances_wg = new Int32Array([750, 0]);
                let resistances_el = new Int32Array([((((1) / (((((1) / (750))) + (((1) / (360))))))) | 0), 0]);
                let color_weights = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](2) : new Uint8Array(Math.max(0, Number(2)))));
                if (((((__t1 = (__t0 = __deref_get_pens(runtime, (__L0 ? __L0("MONITOR_TYPE") : runtime.macro("ioport", "MONITOR_TYPE"))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0("MONITOR_TYPE") : runtime.macro("ioport", "MONITOR_TYPE")), "read"))) == null ? 0 : Number(__t1)) === 0) ? 1 : 0)) {
                    (runtime.overrides["compute_resistor_weights"] ? runtime.overrides["compute_resistor_weights"](0, 255, (-1), 2, resistances_wg, color_weights, 0, 270, 2, resistances_wg, color_weights, 0, 270, 2, resistances_wg, color_weights, 0, 270) : method_compute_resistor_weights(runtime, 0, 255, (-1), 2, resistances_wg, color_weights, 0, 270, 2, resistances_wg, color_weights, 0, 270, 2, resistances_wg, color_weights, 0, 270));
                }
                else {
                    (runtime.overrides["compute_resistor_weights"] ? runtime.overrides["compute_resistor_weights"](0, 255, (-1), 2, resistances_el, color_weights, 0, 270, 2, resistances_el, color_weights, 0, 270, 2, resistances_el, color_weights, 0, 270) : method_compute_resistor_weights(runtime, 0, 255, (-1), 2, resistances_el, color_weights, 0, 270, 2, resistances_el, color_weights, 0, 270, 2, resistances_el, color_weights, 0, 270));
                }
                for (let color = ((0) | 0); (((color) < (16)) ? 1 : 0); color = ((((color) + (1))) | 0)) {
                    let r_bit = ((((((color) >> (0))) & (1))) & 0xff);
                    let g_bit = ((((((color) >> (1))) & (1))) & 0xff);
                    let b_bit = ((((((color) >> (2))) & (1))) & 0xff);
                    let i_bit = ((((((color) >> (3))) & (1))) & 0xff);
                    let r = (((runtime.overrides["combine_weights__int__2"] ? runtime.overrides["combine_weights__int__2"](color_weights, ((r_bit) & (i_bit)), r_bit) : method_combine_weights__int__2(runtime, color_weights, ((r_bit) & (i_bit)), r_bit))) & 0xff);
                    let g = (((runtime.overrides["combine_weights__int__2"] ? runtime.overrides["combine_weights__int__2"](color_weights, ((g_bit) & (i_bit)), g_bit) : method_combine_weights__int__2(runtime, color_weights, ((g_bit) & (i_bit)), g_bit))) & 0xff);
                    let b = (((runtime.overrides["combine_weights__int__2"] ? runtime.overrides["combine_weights__int__2"](color_weights, ((b_bit) & (i_bit)), b_bit) : method_combine_weights__int__2(runtime, color_weights, ((b_bit) & (i_bit)), b_bit))) & 0xff);
                    runtime.writeIndex(pens, color, (__L1 ? __L1(r, g, b) : runtime.macro("rgb_t", r, g, b)));
                }
            }
            function __deref_get_pens(runtime, p) {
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
            function method_combine_weights__int__2(runtime, tab, w_0, w_1) {
                const members = runtime.members;
                return ((__add_combine_weights__int__2(runtime, (runtime.overrides["emu_detail__combine_weights__0__1"] ? runtime.overrides["emu_detail__combine_weights__0__1"](tab, w_0, w_1) : method_emu_detail__combine_weights__0__1(runtime, tab, w_0, w_1)), 0.5)) | 0);
            }
            function __add_combine_weights__int__2(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__0__1(runtime, tab, w0, w_0) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__0__1(runtime, ((runtime.readIndex(tab, 0)) * (w0)), (runtime.overrides["emu_detail__combine_weights__1__0"] ? runtime.overrides["emu_detail__combine_weights__1__0"](tab, w_0) : method_emu_detail__combine_weights__1__0(runtime, tab, w_0)));
            }
            function __add_emu_detail__combine_weights__0__1(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__1__0(runtime, tab, w) {
                const members = runtime.members;
                return ((runtime.readIndex(tab, 1)) * (w));
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "irq_callback": method_irq_callback,
                "vsync_chain_counter_to_vpos": method_vsync_chain_counter_to_vpos,
                "nmi_callback": method_nmi_callback,
                "magicram_w": method_magicram_w,
                "audio_r": method_audio_r,
                "audio_w": method_audio_w,
                "magicram_control_w": method_magicram_control_w,
                "nmi_enable_r": method_nmi_enable_r,
                "nmi_enable_w": method_nmi_enable_w,
                "nmi_disable_r": method_nmi_disable_r,
                "nmi_disable_w": method_nmi_disable_w,
                "intercept_v256_r": method_intercept_v256_r,
                "vpos_to_vsync_chain_counter": method_vpos_to_vsync_chain_counter,
                "irq_enable_w": method_irq_enable_w,
                "led_off_r": method_led_off_r,
                "led_off_w": method_led_off_w,
                "led_on_r": method_led_on_r,
                "led_on_w": method_led_on_w,
                "vector_r": method_vector_r,
                "screen_update": method_screen_update,
                "get_pens": method_get_pens,
                "compute_resistor_weights": method_compute_resistor_weights,
                "combine_weights__int__2": method_combine_weights__int__2,
                "emu_detail__combine_weights__0__1": method_emu_detail__combine_weights__0__1,
                "emu_detail__combine_weights__1__0": method_emu_detail__combine_weights__1__0
            };
            return __methodTable;
        })();
        return {
            "berzerk_state.irq_callback": methods["irq_callback"],
            "berzerk_state.vsync_chain_counter_to_vpos": methods["vsync_chain_counter_to_vpos"],
            "berzerk_state.nmi_callback": methods["nmi_callback"],
            "berzerk_state.magicram_w": methods["magicram_w"],
            "berzerk_state.audio_r": methods["audio_r"],
            "berzerk_state.audio_w": methods["audio_w"],
            "berzerk_state.magicram_control_w": methods["magicram_control_w"],
            "berzerk_state.nmi_enable_r": methods["nmi_enable_r"],
            "berzerk_state.nmi_enable_w": methods["nmi_enable_w"],
            "berzerk_state.nmi_disable_r": methods["nmi_disable_r"],
            "berzerk_state.nmi_disable_w": methods["nmi_disable_w"],
            "berzerk_state.intercept_v256_r": methods["intercept_v256_r"],
            "berzerk_state.irq_enable_w": methods["irq_enable_w"],
            "berzerk_state.led_off_r": methods["led_off_r"],
            "berzerk_state.led_off_w": methods["led_off_w"],
            "berzerk_state.led_on_r": methods["led_on_r"],
            "berzerk_state.led_on_w": methods["led_on_w"],
            "berzerk_state.vector_r": methods["vector_r"],
            "berzerk_state.screen_update": methods["screen_update"],
            "berzerk_state.compute_resistor_weights": methods["compute_resistor_weights"],
            "berzerk_state.combine_weights__int__2": methods["combine_weights__int__2"],
            "berzerk_state.emu_detail__combine_weights__0__1": methods["emu_detail__combine_weights__0__1"],
            "berzerk_state.emu_detail__combine_weights__1__0": methods["emu_detail__combine_weights__1__0"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["adjust", "fatalerror", "ioport", "m_custom.sfxctrl_w", "m_custom.sh6840_r", "m_custom.sh6840_w", "m_irq_timer.adjust", "m_ls181_10c.function_r", "m_ls181_10c.input_a_w", "m_ls181_10c.input_b_w", "m_ls181_10c.select_w", "m_ls181_12c.function_r", "m_ls181_12c.input_a_w", "m_ls181_12c.input_b_w", "m_ls181_12c.select_w", "m_maincpu.pulse_input_line", "m_maincpu.set_input_line", "m_nmi_timer.adjust", "m_s14001a.busy_r", "m_s14001a.data_w", "m_s14001a.set_unscaled_clock", "m_s14001a.start_w", "m_s14001a_volume.set_gain", "m_screen.time_until_pos", "m_screen.vpos", "rgb_t", "rgb_t::black", "std::clamp"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
