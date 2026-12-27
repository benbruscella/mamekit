// GENERATED executable machine composition from src/mame/nintendo/nes.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'nes');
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
            function method_nes_in0_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ctrl1.read_bit0"], __L1 = __l["m_ctrl1.read_bit34"];
                let __t0, __t1;
                let ret = ((64) & 0xff);
                ret = ((((ret) | ((__L0 ?? runtime.memberCall(members.m_ctrl1, "read_bit0", 0, undefined))()))) & 0xff);
                ret = ((((ret) | ((__L1 ?? runtime.memberCall(members.m_ctrl1, "read_bit34", 0, undefined))()))) & 0xff);
                return ret;
            }
            function method_nes_in0_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ctrl1.write"], __L1 = __l["m_ctrl2.write"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_ctrl1, "write", 0, undefined))(data);
                (__L1 ?? runtime.memberCall(members.m_ctrl2, "write", 0, undefined))(data);
            }
            function method_nes_in1_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ctrl2.read_bit0"], __L1 = __l["m_ctrl2.read_bit34"];
                let __t0, __t1;
                let ret = ((64) & 0xff);
                ret = ((((ret) | ((__L0 ?? runtime.memberCall(members.m_ctrl2, "read_bit0", 0, undefined))()))) & 0xff);
                ret = ((((ret) | ((__L1 ?? runtime.memberCall(members.m_ctrl2, "read_bit34", 0, undefined))()))) & 0xff);
                return ret;
            }
            function method_screen_update_nes(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ppu.render"];
                (__L0 ?? runtime.memberCall(members.m_ppu, "render", 0, undefined))(bitmap, 0, 0, 0, 0, cliprect);
                return 0;
            }
            function method_screen_vblank_nes(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.exists"], __L1 = __l["m_cartslot.get_pcb_id"], __L2 = __l["m_io_disksel.read"], __L3 = __l["read"], __L4 = __l["m_disk.disk_flip_side"], __L5 = __l["disk_flip_side"], __L6 = __l["m_cartslot.disk_flip_side"];
                let __t0, __t1, __t2, __t3, __t4, __t5;
                const h_m_cartslot = members.m_cartslot ?? runtime.member("m_cartslot");
                const h_m_disk = members.m_disk ?? runtime.member("m_disk");
                if (((state) ? 0 : 1)) {
                    if ((((((((((h_m_cartslot) && ((__L0 ?? runtime.memberCall(members.m_cartslot, "exists", 0, undefined))())) ? 1 : 0)) && (((Number((__L1 ?? runtime.memberCall(members.m_cartslot, "get_pcb_id", 0, undefined))()) === Number(26)) ? 1 : 0))) ? 1 : 0)) || (h_m_disk)) ? 1 : 0)) {
                        if ((members.m_io_disksel ?? runtime.member("m_io_disksel"))) {
                            if (((((((__L2 ?? runtime.memberCall(members.m_io_disksel, "read", 0, __L3))()) & (1))) && ((((members.m_last_frame_flip ?? runtime.member("m_last_frame_flip"))) ? 0 : 1))) ? 1 : 0)) {
                                if (h_m_disk) {
                                    (__L4 ?? runtime.memberCall(members.m_disk, "disk_flip_side", 0, __L5))();
                                }
                                else {
                                    (__L6 ?? runtime.memberCall(members.m_cartslot, "disk_flip_side", 0, undefined))();
                                }
                                members.m_last_frame_flip = ((1) | 0);
                            }
                            if ((((((__L2 ?? runtime.memberCall(members.m_io_disksel, "read", 0, __L3))()) & (1))) ? 0 : 1)) {
                                members.m_last_frame_flip = ((0) | 0);
                            }
                        }
                    }
                }
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "nes_in0_r": method_nes_in0_r,
                "nes_in0_w": method_nes_in0_w,
                "nes_in1_r": method_nes_in1_r,
                "screen_update_nes": method_screen_update_nes,
                "screen_vblank_nes": method_screen_vblank_nes
            };
            return __methodTable;
        })();
        return {
            "nes_state.nes_in0_r": methods["nes_in0_r"],
            "nes_state.nes_in0_w": methods["nes_in0_w"],
            "nes_state.nes_in1_r": methods["nes_in1_r"],
            "nes_state.screen_update_nes": methods["screen_update_nes"],
            "nes_state.screen_vblank_nes": methods["screen_vblank_nes"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["disk_flip_side", "m_cartslot.disk_flip_side", "m_cartslot.exists", "m_cartslot.get_pcb_id", "m_ctrl1.read_bit0", "m_ctrl1.read_bit34", "m_ctrl1.write", "m_ctrl2.read_bit0", "m_ctrl2.read_bit34", "m_ctrl2.write", "m_disk.disk_flip_side", "m_io_disksel.read", "m_ppu.render", "read"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
