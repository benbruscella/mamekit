// GENERATED executable machine composition from src/mame/sega/sms.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'sg1000m3');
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
            function method_write_cart(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.write_cart"], __L1 = __l["write_cart"], __L2 = __l["m_cardslot.write_cart"], __L3 = __l["m_smsexpslot.write"], __L4 = __l["write"];
                data = ((data) & 0xff);
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                    (__L0 ?? runtime.memberCall(members.m_cartslot, "write_cart", 0, __L1))(offset, data);
                }
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                    (__L2 ?? runtime.memberCall(members.m_cardslot, "write_cart", 0, undefined))(offset, data);
                }
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                    (__L3 ?? runtime.memberCall(members.m_smsexpslot, "write", 0, __L4))(offset, data);
                }
            }
            function method_read_0000(runtime, offset) {
                const members = runtime.members;
                if ((((offset) < (1024)) ? 1 : 0)) {
                    return (runtime.overrides["read_bus"] ? runtime.overrides["read_bus"](3, 0, offset) : method_read_bus(runtime, 3, 0, offset));
                }
                else {
                    return (runtime.overrides["read_bus"] ? runtime.overrides["read_bus"](0, 0, offset) : method_read_bus(runtime, 0, 0, offset));
                }
            }
            function method_read_bus(runtime, page, base_addr, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.read_cart"], __L1 = __l["read_cart"], __L2 = __l["m_cardslot.read_cart"], __L3 = __l["m_smsexpslot.read"], __L4 = __l["read"], __L5 = __l["m_region_maincpu.base"], __L6 = __l["base"];
                let __t0;
                base_addr = ((base_addr) & 0xffff);
                offset = ((offset) & 0xffff);
                const h_m_is_gamegear = members.m_is_gamegear ?? runtime.member("m_is_gamegear");
                if (h_m_is_gamegear) {
                    if (((((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (8))) && (((Number(page) === Number(3)) ? 1 : 0))) ? 1 : 0)) {
                        return runtime.readIndex((members.m_BIOS ?? runtime.member("m_BIOS")), ((((runtime.readIndex((members.m_bios_page ?? runtime.member("m_bios_page")), page)) * (16384))) + (((offset) & (16383)))));
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                        return (__L0 ?? runtime.memberCall(members.m_cartslot, "read_cart", 0, __L1))(((base_addr) + (offset)));
                    }
                }
                else {
                    if (((Number((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) !== Number(0)) ? 1 : 0)) {
                        let data = ((255) & 0xff);
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (8))) {
                            data = ((((data) & (runtime.readIndex((members.m_BIOS ?? runtime.member("m_BIOS")), ((((runtime.readIndex((members.m_bios_page ?? runtime.member("m_bios_page")), page)) * (16384))) + (((offset) & (16383)))))))) & 0xff);
                        }
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                            data = ((((data) & ((__L0 ?? runtime.memberCall(members.m_cartslot, "read_cart", 0, __L1))(((base_addr) + (offset)))))) & 0xff);
                        }
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                            data = ((((data) & ((__L2 ?? runtime.memberCall(members.m_cardslot, "read_cart", 0, undefined))(((base_addr) + (offset)))))) & 0xff);
                        }
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                            data = ((((data) & ((__L3 ?? runtime.memberCall(members.m_smsexpslot, "read", 0, __L4))(((base_addr) + (offset)))))) & 0xff);
                        }
                        return data;
                    }
                }
                return runtime.readIndex((__L5 ?? runtime.memberCall(members.m_region_maincpu, "base", 0, __L6))(), offset);
            }
            function method_read_4000(runtime, offset) {
                const members = runtime.members;
                return (runtime.overrides["read_bus"] ? runtime.overrides["read_bus"](1, 16384, offset) : method_read_bus(runtime, 1, 16384, offset));
            }
            function method_read_8000(runtime, offset) {
                const members = runtime.members;
                return (runtime.overrides["read_bus"] ? runtime.overrides["read_bus"](2, 32768, offset) : method_read_bus(runtime, 2, 32768, offset));
            }
            function method_read_ram(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.read_ram"], __L1 = __l["read_ram"], __L2 = __l["m_cardslot.read_ram"], __L3 = __l["m_smsexpslot.read_ram"];
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (16))) {
                    let data = ((255) & 0xff);
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                        data = ((((data) & ((__L0 ?? runtime.memberCall(members.m_cartslot, "read_ram", 0, __L1))(offset)))) & 0xff);
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                        data = ((((data) & ((__L2 ?? runtime.memberCall(members.m_cardslot, "read_ram", 0, undefined))(offset)))) & 0xff);
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                        data = ((((data) & ((__L3 ?? runtime.memberCall(members.m_smsexpslot, "read_ram", 0, __L1))(offset)))) & 0xff);
                    }
                    return data;
                }
                else {
                    return runtime.readIndex((members.m_mainram ?? runtime.member("m_mainram")), ((offset) & (8191)));
                }
            }
            function method_write_ram(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.write_ram"], __L1 = __l["write_ram"], __L2 = __l["m_cardslot.write_ram"], __L3 = __l["m_smsexpslot.write_ram"];
                data = ((data) & 0xff);
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (16))) {
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                        (__L0 ?? runtime.memberCall(members.m_cartslot, "write_ram", 0, __L1))(offset, data);
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                        (__L2 ?? runtime.memberCall(members.m_cardslot, "write_ram", 0, undefined))(offset, data);
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                        (__L3 ?? runtime.memberCall(members.m_smsexpslot, "write_ram", 0, __L1))(offset, data);
                    }
                }
                else {
                    runtime.writeIndex(runtime.writableMember("m_mainram"), ((offset) & (8191)), data);
                }
            }
            function method_sscope_r(runtime, offset) {
                const members = runtime.members;
                return (runtime.overrides["read_ram"] ? runtime.overrides["read_ram"](((16376) + (offset))) : method_read_ram(runtime, ((16376) + (offset))));
            }
            function method_sscope_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_scope.read"], __L1 = __l["read"], __L2 = __l["m_main_scr.vpos"], __L3 = __l["m_main_scr.height"];
                let __t0, __t1, __t2;
                data = ((data) & 0xff);
                (runtime.overrides["write_ram"] ? runtime.overrides["write_ram"](((16376) + (offset)), data) : method_write_ram(runtime, ((16376) + (offset)), data));
                let sscope = (((__L0 ?? runtime.memberCall(members.m_port_scope, "read", 0, __L1))()) | 0);
                if (sscope) {
                    members.m_sscope_state = ((data) & 0xff);
                    if (((Number((__L2 ?? runtime.memberCall(members.m_main_scr, "vpos", 0, undefined))()) < Number(__shr_sscope_w(runtime, (__L3 ?? runtime.memberCall(members.m_main_scr, "height", 0, undefined))(), 1))) ? 1 : 0)) {
                        members.m_frame_sscope_state = (((members.m_sscope_state ?? runtime.member("m_sscope_state"))) & 0xff);
                    }
                }
            }
            function __shr_sscope_w(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_sms_mapper_r(runtime, offset) {
                const members = runtime.members;
                return (runtime.overrides["read_ram"] ? runtime.overrides["read_ram"](((16380) + (offset))) : method_read_ram(runtime, ((16380) + (offset))));
            }
            function method_sms_mapper_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.write_mapper"], __L1 = __l["write_mapper"], __L2 = __l["m_cardslot.write_mapper"], __L3 = __l["m_smsexpslot.write_mapper"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_mapper"), offset, data);
                (runtime.overrides["write_ram"] ? runtime.overrides["write_ram"](((16380) + (offset)), data) : method_write_ram(runtime, ((16380) + (offset)), data));
                switch (offset) {
                    case 0:
                        {
                            if ((((((((data) & (8))) ? 0 : 1)) && ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (8)))) ? 1 : 0)) {
                                if (((((((members.m_has_bios_0400 ?? runtime.member("m_has_bios_0400"))) ? 0 : 1)) && ((((members.m_has_bios_2000 ?? runtime.member("m_has_bios_2000"))) ? 0 : 1))) ? 1 : 0)) {
                                    runtime.writeIndex(runtime.writableMember("m_bios_page"), 2, runtime.readIndex((members.m_mapper ?? runtime.member("m_mapper")), 3));
                                }
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                                (__L0 ?? runtime.memberCall(members.m_cartslot, "write_mapper", 0, __L1))(offset, data);
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                                (__L2 ?? runtime.memberCall(members.m_cardslot, "write_mapper", 0, undefined))(offset, data);
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                                (__L3 ?? runtime.memberCall(members.m_smsexpslot, "write_mapper", 0, __L1))(offset, data);
                            }
                            break;
                        }
                    case 1:
                    case 2:
                    case 3:
                        {
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (8))) {
                                if (((((((members.m_has_bios_0400 ?? runtime.member("m_has_bios_0400"))) ? 0 : 1)) && ((((members.m_has_bios_2000 ?? runtime.member("m_has_bios_2000"))) ? 0 : 1))) ? 1 : 0)) {
                                    runtime.writeIndex(runtime.writableMember("m_bios_page"), ((offset) - (1)), ((data) & ((((members.m_bios_page_count ?? runtime.member("m_bios_page_count"))) - (1)))));
                                }
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                                (__L0 ?? runtime.memberCall(members.m_cartslot, "write_mapper", 0, __L1))(offset, data);
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                                (__L2 ?? runtime.memberCall(members.m_cardslot, "write_mapper", 0, undefined))(offset, data);
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                                (__L3 ?? runtime.memberCall(members.m_smsexpslot, "write_mapper", 0, __L1))(offset, data);
                            }
                            break;
                        }
                }
            }
            function method_sms_count_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_vdp.hcount_read"], __L1 = __l["m_vdp.vcount_read"];
                let __t0, __t1;
                if (((offset) & (1))) {
                    return (__L0 ?? runtime.memberCall(members.m_vdp, "hcount_read", 0, undefined))();
                }
                else {
                    return (__L1 ?? runtime.memberCall(members.m_vdp, "vcount_read", 0, undefined))();
                }
            }
            function method_sg1000m3_peripheral_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sgexpslot.is_readable"], __L1 = __l["m_sgexpslot.read"];
                let joy_ports_disabled = (((__L0 ?? runtime.memberCall(members.m_sgexpslot, "is_readable", 0, undefined))(offset)) ? 1 : 0);
                if (joy_ports_disabled) {
                    return (__L1 ?? runtime.memberCall(members.m_sgexpslot, "read", 0, undefined))(offset);
                }
                else {
                    (runtime.overrides["sms_get_inputs"] ? runtime.overrides["sms_get_inputs"]() : method_sms_get_inputs(runtime));
                    if (((offset) & (1))) {
                        return (members.m_port_dd_reg ?? runtime.member("m_port_dd_reg"));
                    }
                    else {
                        return (members.m_port_dc_reg ?? runtime.member("m_port_dc_reg"));
                    }
                }
            }
            function method_sms_get_inputs(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_ctrl1.in_r"], __L1 = __l["m_port_ctrl2.in_r"];
                let __t0, __t1;
                members.m_port_dc_reg = ((255) & 0xff);
                members.m_port_dd_reg = ((255) & 0xff);
                members.m_port_dc_reg = ((((members.m_port_dc_reg) & (((-64) | ((__L0 ?? runtime.memberCall(members.m_port_ctrl1, "in_r", 0, undefined))()))))) & 0xff);
                let data2 = (((__L1 ?? runtime.memberCall(members.m_port_ctrl2, "in_r", 0, undefined))()) & 0xff);
                members.m_port_dc_reg = ((((members.m_port_dc_reg) & (((-193) | (((data2) << (6))))))) & 0xff);
                members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-16) | (((data2) >>> (2))))))) & 0xff);
                members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-65) | ((((members.m_ctrl1_th_state ?? runtime.member("m_ctrl1_th_state"))) << (6))))))) & 0xff);
                members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-129) | ((((members.m_ctrl2_th_state ?? runtime.member("m_ctrl2_th_state"))) << (7))))))) & 0xff);
            }
            function method_sg1000m3_peripheral_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sgexpslot.is_writeable"], __L1 = __l["m_sgexpslot.write"];
                data = ((data) & 0xff);
                let joy_ports_disabled = (((__L0 ?? runtime.memberCall(members.m_sgexpslot, "is_writeable", 0, undefined))(offset)) ? 1 : 0);
                if (joy_ports_disabled) {
                    (__L1 ?? runtime.memberCall(members.m_sgexpslot, "write", 0, undefined))(offset, data);
                }
            }
            function method_sms_mem_control_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_mem_ctrl_reg = ((data) & 0xff);
                0;
                (runtime.overrides["setup_media_slots"] ? runtime.overrides["setup_media_slots"]() : method_setup_media_slots(runtime));
            }
            function method_setup_media_slots(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.get_type"], __L1 = __l["get_type"], __L2 = __l["m_cartslot.get_lphaser_xoffs"], __L3 = __l["get_lphaser_xoffs"], __L4 = __l["m_cardslot.get_lphaser_xoffs"], __L5 = __l["m_smsexpslot.get_lphaser_xoffs"];
                let __t0, __t1, __t2, __t3, __t4, __t5, __t6, __t7;
                const h_m_is_mark_iii = members.m_is_mark_iii ?? runtime.member("m_is_mark_iii");
                const h_m_has_jpn_sms_cart_slot = members.m_has_jpn_sms_cart_slot ?? runtime.member("m_has_jpn_sms_cart_slot");
                (runtime.overrides["setup_enabled_slots"] ? runtime.overrides["setup_enabled_slots"]() : method_setup_enabled_slots(runtime));
                if (((Number((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) === Number(0)) ? 1 : 0)) {
                    return;
                }
                if ((((((h_m_is_mark_iii) ? 0 : 1)) && ((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (16)))) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (16))) & 0xff);
                }
                else {
                    if ((((h_m_has_jpn_sms_cart_slot) && ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4)))) ? 1 : 0)) {
                        if (((((((((((((((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(13)) ? 1 : 0)) || (((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(14)) ? 1 : 0))) ? 1 : 0)) || (((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(15)) ? 1 : 0))) ? 1 : 0)) || (((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(16)) ? 1 : 0))) ? 1 : 0)) || (((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(17)) ? 1 : 0))) ? 1 : 0)) {
                            members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (16))) & 0xff);
                        }
                    }
                }
                if (((h_m_is_mark_iii) ? 0 : 1)) {
                    members.m_lphaser_x_offs = ((-1) | 0);
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                        members.m_lphaser_x_offs = (((__L2 ?? runtime.memberCall(members.m_cartslot, "get_lphaser_xoffs", 0, __L3))()) | 0);
                    }
                    else {
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                            members.m_lphaser_x_offs = (((__L4 ?? runtime.memberCall(members.m_cardslot, "get_lphaser_xoffs", 0, undefined))()) | 0);
                        }
                        else {
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                                members.m_lphaser_x_offs = (((__L5 ?? runtime.memberCall(members.m_smsexpslot, "get_lphaser_xoffs", 0, __L3))()) | 0);
                            }
                        }
                    }
                    if (((Number((members.m_lphaser_x_offs ?? runtime.member("m_lphaser_x_offs"))) === Number(-1)) ? 1 : 0)) {
                        members.m_lphaser_x_offs = ((19) | 0);
                    }
                }
            }
            function method_setup_enabled_slots(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.exists"], __L1 = __l["exists"], __L2 = __l["m_cardslot.exists"], __L3 = __l["m_smsexpslot.device_present"], __L4 = __l["device_present"];
                let __t0, __t1, __t2, __t3, __t4;
                const h_m_is_mark_iii = members.m_is_mark_iii ?? runtime.member("m_is_mark_iii");
                const h_m_cardslot = members.m_cardslot ?? runtime.member("m_cardslot");
                const h_m_smsexpslot = members.m_smsexpslot ?? runtime.member("m_smsexpslot");
                const h_m_is_gamegear = members.m_is_gamegear ?? runtime.member("m_is_gamegear");
                members.m_mem_device_enabled = ((0) & 0xff);
                if (h_m_is_mark_iii) {
                    if (((((members.m_cartslot ?? runtime.member("m_cartslot"))) && ((__L0 ?? runtime.memberCall(members.m_cartslot, "exists", 0, __L1))())) ? 1 : 0)) {
                        members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (4))) & 0xff);
                        0;
                    }
                    else {
                        if ((((h_m_cardslot) && ((__L2 ?? runtime.memberCall(members.m_cardslot, "exists", 0, undefined))())) ? 1 : 0)) {
                            members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (2))) & 0xff);
                            0;
                        }
                    }
                    return;
                }
                if ((((((((((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (128))) ? 0 : 1)) && (h_m_smsexpslot)) ? 1 : 0)) && ((__L3 ?? runtime.memberCall(members.m_smsexpslot, "device_present", 0, __L4))())) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (1))) & 0xff);
                    0;
                }
                if ((((((((((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (32))) ? 0 : 1)) && (h_m_cardslot)) ? 1 : 0)) && ((__L2 ?? runtime.memberCall(members.m_cardslot, "exists", 0, undefined))())) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (2))) & 0xff);
                    0;
                }
                if ((((((((((h_m_is_gamegear) || ((((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (64))) ? 0 : 1))) ? 1 : 0)) && ((members.m_cartslot ?? runtime.member("m_cartslot")))) ? 1 : 0)) && ((__L0 ?? runtime.memberCall(members.m_cartslot, "exists", 0, __L1))())) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (4))) & 0xff);
                    0;
                }
                if (((((((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (8))) ? 0 : 1)) && ((members.m_BIOS ?? runtime.member("m_BIOS")))) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (8))) & 0xff);
                    0;
                }
            }
            function method_sms_io_control_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_ctrl1.out_w"], __L1 = __l["m_port_ctrl2.out_w"], __L2 = __l["m_vdp.hcount_latch"];
                let __t0;
                data = ((data) & 0xff);
                let latch_hcount = ((0) ? 1 : 0);
                if ((((((data) & (51))) !== ((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (51)))) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_port_ctrl1, "out_w", 0, undefined))((((((((((data) >>> (4)) & ((1 << (2)) - 1))) | ((((data) >>> (0)) & ((1 << (2)) - 1))))) << (5))) | (31)), ((((((~data)) >>> (0)) & ((1 << (2)) - 1))) << (5)));
                }
                if (((((((((data) & (2))) && ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (34))) ? 0 : 1))) ? 1 : 0)) && ((members.m_ctrl1_th_state ?? runtime.member("m_ctrl1_th_state")))) ? 1 : 0)) {
                    latch_hcount = ((1) ? 1 : 0);
                }
                if ((((((data) & (204))) !== ((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (204)))) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_port_ctrl2, "out_w", 0, undefined))((((((((((data) >>> (6)) & ((1 << (2)) - 1))) | ((((data) >>> (2)) & ((1 << (2)) - 1))))) << (5))) | (31)), ((((((~data)) >>> (2)) & ((1 << (2)) - 1))) << (5)));
                }
                if (((((((((data) & (8))) && ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (136))) ? 0 : 1))) ? 1 : 0)) && ((members.m_ctrl2_th_state ?? runtime.member("m_ctrl2_th_state")))) ? 1 : 0)) {
                    latch_hcount = ((1) ? 1 : 0);
                }
                if (latch_hcount) {
                    (__L2 ?? runtime.memberCall(members.m_vdp, "hcount_latch", 0, undefined))();
                }
                members.m_io_ctrl_reg = ((data) & 0xff);
            }
            function method_sms_input_port_dc_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_rapid.found"], __L1 = __l["found"];
                let __t0;
                if ((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (4))) {
                    return 255;
                }
                (runtime.overrides["sms_get_inputs"] ? runtime.overrides["sms_get_inputs"]() : method_sms_get_inputs(runtime));
                if ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (1))) ? 0 : 1)) {
                    members.m_port_dc_reg = ((((members.m_port_dc_reg) & (((-33) | ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (16))) << (1))))))) & 0xff);
                }
                if ((__L0 ?? runtime.memberCall(members.m_port_rapid, "found", 0, __L1))()) {
                    if ((((members.m_rapid_mode ?? runtime.member("m_rapid_mode"))) & (1))) {
                        members.m_port_dc_reg = ((((members.m_port_dc_reg) | ((((members.m_rapid_read_state ?? runtime.member("m_rapid_read_state"))) & (16))))) & 0xff);
                    }
                    if ((((members.m_rapid_mode ?? runtime.member("m_rapid_mode"))) & (2))) {
                        members.m_port_dc_reg = ((((members.m_port_dc_reg) | ((((members.m_rapid_read_state ?? runtime.member("m_rapid_read_state"))) & (32))))) & 0xff);
                    }
                }
                return (members.m_port_dc_reg ?? runtime.member("m_port_dc_reg"));
            }
            function method_sms_input_port_dd_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_reset.found"], __L1 = __l["found"], __L2 = __l["m_port_reset.read"], __L3 = __l["read"], __L4 = __l["m_vdp.hcount_latched"], __L5 = __l["m_port_rapid.found"];
                let __t0, __t1, __t2, __t3, __t4;
                const h_m_ioctrl_region_is_japan = members.m_ioctrl_region_is_japan ?? runtime.member("m_ioctrl_region_is_japan");
                if ((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (4))) {
                    return 255;
                }
                (runtime.overrides["sms_get_inputs"] ? runtime.overrides["sms_get_inputs"]() : method_sms_get_inputs(runtime));
                if ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (4))) ? 0 : 1)) {
                    members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-9) | ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (64))) >>> (3))))))) & 0xff);
                }
                if ((__L0 ?? runtime.memberCall(members.m_port_reset, "found", 0, __L1))()) {
                    members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-17) | ((((((__L2 ?? runtime.memberCall(members.m_port_reset, "read", 0, __L3))()) & (1))) << (4))))))) & 0xff);
                }
                if ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (2))) ? 0 : 1)) {
                    members.m_port_dd_reg = ((((members.m_port_dd_reg) & (-65))) & 0xff);
                    if (((h_m_ioctrl_region_is_japan) ? 0 : 1)) {
                        members.m_port_dd_reg = ((((members.m_port_dd_reg) | ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (32))) << (1))))) & 0xff);
                    }
                }
                else {
                    if ((members.m_ctrl1_th_latch ?? runtime.member("m_ctrl1_th_latch"))) {
                        if ((__L4 ?? runtime.memberCall(members.m_vdp, "hcount_latched", 0, undefined))()) {
                            members.m_port_dd_reg = ((((members.m_port_dd_reg) & (-65))) & 0xff);
                        }
                        members.m_ctrl1_th_latch = ((0) & 0xff);
                    }
                }
                if ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (8))) ? 0 : 1)) {
                    members.m_port_dd_reg = ((((members.m_port_dd_reg) & (-129))) & 0xff);
                    if (((h_m_ioctrl_region_is_japan) ? 0 : 1)) {
                        members.m_port_dd_reg = ((((members.m_port_dd_reg) | ((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (128))))) & 0xff);
                    }
                }
                else {
                    if ((members.m_ctrl2_th_latch ?? runtime.member("m_ctrl2_th_latch"))) {
                        if ((__L4 ?? runtime.memberCall(members.m_vdp, "hcount_latched", 0, undefined))()) {
                            members.m_port_dd_reg = ((((members.m_port_dd_reg) & (-129))) & 0xff);
                        }
                        members.m_ctrl2_th_latch = ((0) & 0xff);
                    }
                }
                if ((__L5 ?? runtime.memberCall(members.m_port_rapid, "found", 0, __L1))()) {
                    if ((((members.m_rapid_mode ?? runtime.member("m_rapid_mode"))) & (4))) {
                        members.m_port_dd_reg = ((((members.m_port_dd_reg) | ((((members.m_rapid_read_state ?? runtime.member("m_rapid_read_state"))) & (4))))) & 0xff);
                    }
                    if ((((members.m_rapid_mode ?? runtime.member("m_rapid_mode"))) & (8))) {
                        members.m_port_dd_reg = ((((members.m_port_dd_reg) | ((((members.m_rapid_read_state ?? runtime.member("m_rapid_read_state"))) & (8))))) & 0xff);
                    }
                }
                return (members.m_port_dd_reg ?? runtime.member("m_port_dd_reg"));
            }
            function method_smsj_set_audio_control(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_vdp.set_output_gain"], __L1 = __l["m_ym.set_output_gain"], __L2 = __l["set_output_gain"];
                let __t0;
                data = ((data) & 0xff);
                members.m_smsj_audio_control = ((((data) & (3))) & 0xff);
                if ((((((((__t0 = (members.m_smsj_audio_control ?? runtime.member("m_smsj_audio_control"))) == null ? 0 : Number(__t0)) === 0) ? 1 : 0)) || (((Number((members.m_smsj_audio_control ?? runtime.member("m_smsj_audio_control"))) === Number(3)) ? 1 : 0))) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_vdp, "set_output_gain", 0, undefined))(65535, 1);
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_vdp, "set_output_gain", 0, undefined))(65535, 0);
                }
                if ((((((Number((members.m_smsj_audio_control ?? runtime.member("m_smsj_audio_control"))) === Number(1)) ? 1 : 0)) || (((Number((members.m_smsj_audio_control ?? runtime.member("m_smsj_audio_control"))) === Number(3)) ? 1 : 0))) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_ym, "set_output_gain", 0, __L2))(65535, 1);
                }
                else {
                    (__L1 ?? runtime.memberCall(members.m_ym, "set_output_gain", 0, __L2))(65535, 0);
                }
            }
            function method_screen_update_sms(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_vdp.screen_update"];
                (__L0 ?? runtime.memberCall(members.m_vdp, "screen_update", 0, undefined))(screen, bitmap, cliprect);
                return 0;
            }
            function method_sscope_vblank(runtime, state) {
                const members = runtime.members;
                if (((state) ? 0 : 1)) {
                    members.m_frame_sscope_state = (((members.m_sscope_state ?? runtime.member("m_sscope_state"))) & 0xff);
                }
            }
            function method_screen_update_left(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_scope.read"], __L1 = __l["read"], __L2 = __l["m_vdp.screen_update"], __L3 = __l["m_port_scope_binocular.read"], __L4 = __l["copybitmap"], __L5 = __l["rgb_t::black"], __L6 = __l["bitmap.fill"], __L7 = __l["fill"];
                let __t0, __t1, __t2;
                const h_m_prevleft_bitmap = members.m_prevleft_bitmap ?? runtime.member("m_prevleft_bitmap");
                let sscope = (((__L0 ?? runtime.memberCall(members.m_port_scope, "read", 0, __L1))()) & 0xff);
                if ((((sscope) && (((((members.m_frame_sscope_state ?? runtime.member("m_frame_sscope_state"))) >>> (0)) & 1))) ? 1 : 0)) {
                    (__L2 ?? runtime.memberCall(members.m_vdp, "screen_update", 0, undefined))(screen, bitmap, cliprect);
                    if (((((__L3 ?? runtime.memberCall(members.m_port_scope_binocular, "read", 0, __L1))()) >>> (0)) & 1)) {
                        (__L4 ? __L4(h_m_prevleft_bitmap, bitmap, 0, 0, 0, 0, cliprect) : runtime.macro("copybitmap", h_m_prevleft_bitmap, bitmap, 0, 0, 0, 0, cliprect));
                    }
                }
                else {
                    if ((((sscope) && (((((__L3 ?? runtime.memberCall(members.m_port_scope_binocular, "read", 0, __L1))()) >>> (0)) & 1))) ? 1 : 0)) {
                        (__L4 ? __L4(bitmap, h_m_prevleft_bitmap, 0, 0, 0, 0, cliprect) : runtime.macro("copybitmap", bitmap, h_m_prevleft_bitmap, 0, 0, 0, 0, cliprect));
                        return 0;
                    }
                    (__L6 ?? runtime.memberCall(bitmap, "fill", 0, __L7))((__L5 ? __L5() : runtime.macro("rgb_t::black")), cliprect);
                }
                return 0;
            }
            function method_screen_update_right(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_scope.read"], __L1 = __l["read"], __L2 = __l["m_vdp.screen_update"], __L3 = __l["m_port_scope_binocular.read"], __L4 = __l["copybitmap"], __L5 = __l["rgb_t::black"], __L6 = __l["bitmap.fill"], __L7 = __l["fill"];
                let __t0, __t1, __t2;
                const h_m_prevright_bitmap = members.m_prevright_bitmap ?? runtime.member("m_prevright_bitmap");
                let sscope = (((__L0 ?? runtime.memberCall(members.m_port_scope, "read", 0, __L1))()) & 0xff);
                if ((((sscope) && (((((((members.m_frame_sscope_state ?? runtime.member("m_frame_sscope_state"))) >>> (0)) & 1)) ? 0 : 1))) ? 1 : 0)) {
                    (__L2 ?? runtime.memberCall(members.m_vdp, "screen_update", 0, undefined))(screen, bitmap, cliprect);
                    if (((((__L3 ?? runtime.memberCall(members.m_port_scope_binocular, "read", 0, __L1))()) >>> (1)) & 1)) {
                        (__L4 ? __L4(h_m_prevright_bitmap, bitmap, 0, 0, 0, 0, cliprect) : runtime.macro("copybitmap", h_m_prevright_bitmap, bitmap, 0, 0, 0, 0, cliprect));
                    }
                }
                else {
                    if ((((sscope) && (((((__L3 ?? runtime.memberCall(members.m_port_scope_binocular, "read", 0, __L1))()) >>> (1)) & 1))) ? 1 : 0)) {
                        (__L4 ? __L4(bitmap, h_m_prevright_bitmap, 0, 0, 0, 0, cliprect) : runtime.macro("copybitmap", bitmap, h_m_prevright_bitmap, 0, 0, 0, 0, cliprect));
                        return 0;
                    }
                    (__L6 ?? runtime.memberCall(bitmap, "fill", 0, __L7))((__L5 ? __L5() : runtime.macro("rgb_t::black")), cliprect);
                }
                return 0;
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "write_cart": method_write_cart,
                "read_0000": method_read_0000,
                "read_bus": method_read_bus,
                "read_4000": method_read_4000,
                "read_8000": method_read_8000,
                "read_ram": method_read_ram,
                "write_ram": method_write_ram,
                "sscope_r": method_sscope_r,
                "sscope_w": method_sscope_w,
                "sms_mapper_r": method_sms_mapper_r,
                "sms_mapper_w": method_sms_mapper_w,
                "sms_count_r": method_sms_count_r,
                "sg1000m3_peripheral_r": method_sg1000m3_peripheral_r,
                "sms_get_inputs": method_sms_get_inputs,
                "sg1000m3_peripheral_w": method_sg1000m3_peripheral_w,
                "sms_mem_control_w": method_sms_mem_control_w,
                "setup_media_slots": method_setup_media_slots,
                "setup_enabled_slots": method_setup_enabled_slots,
                "sms_io_control_w": method_sms_io_control_w,
                "sms_input_port_dc_r": method_sms_input_port_dc_r,
                "sms_input_port_dd_r": method_sms_input_port_dd_r,
                "smsj_set_audio_control": method_smsj_set_audio_control,
                "screen_update_sms": method_screen_update_sms,
                "sscope_vblank": method_sscope_vblank,
                "screen_update_left": method_screen_update_left,
                "screen_update_right": method_screen_update_right
            };
            return __methodTable;
        })();
        return {
            "sms1_state.write_cart": methods["write_cart"],
            "sms1_state.read_0000": methods["read_0000"],
            "sms1_state.read_4000": methods["read_4000"],
            "sms1_state.read_8000": methods["read_8000"],
            "sms1_state.read_ram": methods["read_ram"],
            "sms1_state.write_ram": methods["write_ram"],
            "sms1_state.sscope_r": methods["sscope_r"],
            "sms1_state.sscope_w": methods["sscope_w"],
            "sms1_state.sms_mapper_r": methods["sms_mapper_r"],
            "sms1_state.sms_mapper_w": methods["sms_mapper_w"],
            "sms1_state.screen_update_sms": methods["screen_update_sms"],
            "sms1_state.sscope_vblank": methods["sscope_vblank"],
            "sms1_state.screen_update_left": methods["screen_update_left"],
            "sms1_state.screen_update_right": methods["screen_update_right"],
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
            function method_write_cart(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.write_cart"], __L1 = __l["write_cart"], __L2 = __l["m_cardslot.write_cart"], __L3 = __l["m_smsexpslot.write"], __L4 = __l["write"];
                data = ((data) & 0xff);
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                    (__L0 ?? runtime.memberCall(members.m_cartslot, "write_cart", 0, __L1))(offset, data);
                }
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                    (__L2 ?? runtime.memberCall(members.m_cardslot, "write_cart", 0, undefined))(offset, data);
                }
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                    (__L3 ?? runtime.memberCall(members.m_smsexpslot, "write", 0, __L4))(offset, data);
                }
            }
            function method_read_0000(runtime, offset) {
                const members = runtime.members;
                if ((((offset) < (1024)) ? 1 : 0)) {
                    return (runtime.overrides["read_bus"] ? runtime.overrides["read_bus"](3, 0, offset) : method_read_bus(runtime, 3, 0, offset));
                }
                else {
                    return (runtime.overrides["read_bus"] ? runtime.overrides["read_bus"](0, 0, offset) : method_read_bus(runtime, 0, 0, offset));
                }
            }
            function method_read_bus(runtime, page, base_addr, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.read_cart"], __L1 = __l["read_cart"], __L2 = __l["m_cardslot.read_cart"], __L3 = __l["m_smsexpslot.read"], __L4 = __l["read"], __L5 = __l["m_region_maincpu.base"], __L6 = __l["base"];
                let __t0;
                base_addr = ((base_addr) & 0xffff);
                offset = ((offset) & 0xffff);
                const h_m_is_gamegear = members.m_is_gamegear ?? runtime.member("m_is_gamegear");
                if (h_m_is_gamegear) {
                    if (((((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (8))) && (((Number(page) === Number(3)) ? 1 : 0))) ? 1 : 0)) {
                        return runtime.readIndex((members.m_BIOS ?? runtime.member("m_BIOS")), ((((runtime.readIndex((members.m_bios_page ?? runtime.member("m_bios_page")), page)) * (16384))) + (((offset) & (16383)))));
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                        return (__L0 ?? runtime.memberCall(members.m_cartslot, "read_cart", 0, __L1))(((base_addr) + (offset)));
                    }
                }
                else {
                    if (((Number((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) !== Number(0)) ? 1 : 0)) {
                        let data = ((255) & 0xff);
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (8))) {
                            data = ((((data) & (runtime.readIndex((members.m_BIOS ?? runtime.member("m_BIOS")), ((((runtime.readIndex((members.m_bios_page ?? runtime.member("m_bios_page")), page)) * (16384))) + (((offset) & (16383)))))))) & 0xff);
                        }
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                            data = ((((data) & ((__L0 ?? runtime.memberCall(members.m_cartslot, "read_cart", 0, __L1))(((base_addr) + (offset)))))) & 0xff);
                        }
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                            data = ((((data) & ((__L2 ?? runtime.memberCall(members.m_cardslot, "read_cart", 0, undefined))(((base_addr) + (offset)))))) & 0xff);
                        }
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                            data = ((((data) & ((__L3 ?? runtime.memberCall(members.m_smsexpslot, "read", 0, __L4))(((base_addr) + (offset)))))) & 0xff);
                        }
                        return data;
                    }
                }
                return runtime.readIndex((__L5 ?? runtime.memberCall(members.m_region_maincpu, "base", 0, __L6))(), offset);
            }
            function method_read_4000(runtime, offset) {
                const members = runtime.members;
                return (runtime.overrides["read_bus"] ? runtime.overrides["read_bus"](1, 16384, offset) : method_read_bus(runtime, 1, 16384, offset));
            }
            function method_read_8000(runtime, offset) {
                const members = runtime.members;
                return (runtime.overrides["read_bus"] ? runtime.overrides["read_bus"](2, 32768, offset) : method_read_bus(runtime, 2, 32768, offset));
            }
            function method_read_ram(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.read_ram"], __L1 = __l["read_ram"], __L2 = __l["m_cardslot.read_ram"], __L3 = __l["m_smsexpslot.read_ram"];
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (16))) {
                    let data = ((255) & 0xff);
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                        data = ((((data) & ((__L0 ?? runtime.memberCall(members.m_cartslot, "read_ram", 0, __L1))(offset)))) & 0xff);
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                        data = ((((data) & ((__L2 ?? runtime.memberCall(members.m_cardslot, "read_ram", 0, undefined))(offset)))) & 0xff);
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                        data = ((((data) & ((__L3 ?? runtime.memberCall(members.m_smsexpslot, "read_ram", 0, __L1))(offset)))) & 0xff);
                    }
                    return data;
                }
                else {
                    return runtime.readIndex((members.m_mainram ?? runtime.member("m_mainram")), ((offset) & (8191)));
                }
            }
            function method_write_ram(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.write_ram"], __L1 = __l["write_ram"], __L2 = __l["m_cardslot.write_ram"], __L3 = __l["m_smsexpslot.write_ram"];
                data = ((data) & 0xff);
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (16))) {
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                        (__L0 ?? runtime.memberCall(members.m_cartslot, "write_ram", 0, __L1))(offset, data);
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                        (__L2 ?? runtime.memberCall(members.m_cardslot, "write_ram", 0, undefined))(offset, data);
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                        (__L3 ?? runtime.memberCall(members.m_smsexpslot, "write_ram", 0, __L1))(offset, data);
                    }
                }
                else {
                    runtime.writeIndex(runtime.writableMember("m_mainram"), ((offset) & (8191)), data);
                }
            }
            function method_sscope_r(runtime, offset) {
                const members = runtime.members;
                return (runtime.overrides["read_ram"] ? runtime.overrides["read_ram"](((16376) + (offset))) : method_read_ram(runtime, ((16376) + (offset))));
            }
            function method_sscope_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_scope.read"], __L1 = __l["read"], __L2 = __l["m_main_scr.vpos"], __L3 = __l["m_main_scr.height"];
                let __t0, __t1, __t2;
                data = ((data) & 0xff);
                (runtime.overrides["write_ram"] ? runtime.overrides["write_ram"](((16376) + (offset)), data) : method_write_ram(runtime, ((16376) + (offset)), data));
                let sscope = (((__L0 ?? runtime.memberCall(members.m_port_scope, "read", 0, __L1))()) | 0);
                if (sscope) {
                    members.m_sscope_state = ((data) & 0xff);
                    if (((Number((__L2 ?? runtime.memberCall(members.m_main_scr, "vpos", 0, undefined))()) < Number(__shr_sscope_w(runtime, (__L3 ?? runtime.memberCall(members.m_main_scr, "height", 0, undefined))(), 1))) ? 1 : 0)) {
                        members.m_frame_sscope_state = (((members.m_sscope_state ?? runtime.member("m_sscope_state"))) & 0xff);
                    }
                }
            }
            function __shr_sscope_w(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_sms_mapper_r(runtime, offset) {
                const members = runtime.members;
                return (runtime.overrides["read_ram"] ? runtime.overrides["read_ram"](((16380) + (offset))) : method_read_ram(runtime, ((16380) + (offset))));
            }
            function method_sms_mapper_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.write_mapper"], __L1 = __l["write_mapper"], __L2 = __l["m_cardslot.write_mapper"], __L3 = __l["m_smsexpslot.write_mapper"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_mapper"), offset, data);
                (runtime.overrides["write_ram"] ? runtime.overrides["write_ram"](((16380) + (offset)), data) : method_write_ram(runtime, ((16380) + (offset)), data));
                switch (offset) {
                    case 0:
                        {
                            if ((((((((data) & (8))) ? 0 : 1)) && ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (8)))) ? 1 : 0)) {
                                if (((((((members.m_has_bios_0400 ?? runtime.member("m_has_bios_0400"))) ? 0 : 1)) && ((((members.m_has_bios_2000 ?? runtime.member("m_has_bios_2000"))) ? 0 : 1))) ? 1 : 0)) {
                                    runtime.writeIndex(runtime.writableMember("m_bios_page"), 2, runtime.readIndex((members.m_mapper ?? runtime.member("m_mapper")), 3));
                                }
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                                (__L0 ?? runtime.memberCall(members.m_cartslot, "write_mapper", 0, __L1))(offset, data);
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                                (__L2 ?? runtime.memberCall(members.m_cardslot, "write_mapper", 0, undefined))(offset, data);
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                                (__L3 ?? runtime.memberCall(members.m_smsexpslot, "write_mapper", 0, __L1))(offset, data);
                            }
                            break;
                        }
                    case 1:
                    case 2:
                    case 3:
                        {
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (8))) {
                                if (((((((members.m_has_bios_0400 ?? runtime.member("m_has_bios_0400"))) ? 0 : 1)) && ((((members.m_has_bios_2000 ?? runtime.member("m_has_bios_2000"))) ? 0 : 1))) ? 1 : 0)) {
                                    runtime.writeIndex(runtime.writableMember("m_bios_page"), ((offset) - (1)), ((data) & ((((members.m_bios_page_count ?? runtime.member("m_bios_page_count"))) - (1)))));
                                }
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                                (__L0 ?? runtime.memberCall(members.m_cartslot, "write_mapper", 0, __L1))(offset, data);
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                                (__L2 ?? runtime.memberCall(members.m_cardslot, "write_mapper", 0, undefined))(offset, data);
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                                (__L3 ?? runtime.memberCall(members.m_smsexpslot, "write_mapper", 0, __L1))(offset, data);
                            }
                            break;
                        }
                }
            }
            function method_sms_count_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_vdp.hcount_read"], __L1 = __l["m_vdp.vcount_read"];
                let __t0, __t1;
                if (((offset) & (1))) {
                    return (__L0 ?? runtime.memberCall(members.m_vdp, "hcount_read", 0, undefined))();
                }
                else {
                    return (__L1 ?? runtime.memberCall(members.m_vdp, "vcount_read", 0, undefined))();
                }
            }
            function method_sg1000m3_peripheral_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sgexpslot.is_readable"], __L1 = __l["m_sgexpslot.read"];
                let joy_ports_disabled = (((__L0 ?? runtime.memberCall(members.m_sgexpslot, "is_readable", 0, undefined))(offset)) ? 1 : 0);
                if (joy_ports_disabled) {
                    return (__L1 ?? runtime.memberCall(members.m_sgexpslot, "read", 0, undefined))(offset);
                }
                else {
                    (runtime.overrides["sms_get_inputs"] ? runtime.overrides["sms_get_inputs"]() : method_sms_get_inputs(runtime));
                    if (((offset) & (1))) {
                        return (members.m_port_dd_reg ?? runtime.member("m_port_dd_reg"));
                    }
                    else {
                        return (members.m_port_dc_reg ?? runtime.member("m_port_dc_reg"));
                    }
                }
            }
            function method_sms_get_inputs(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_ctrl1.in_r"], __L1 = __l["m_port_ctrl2.in_r"];
                let __t0, __t1;
                members.m_port_dc_reg = ((255) & 0xff);
                members.m_port_dd_reg = ((255) & 0xff);
                members.m_port_dc_reg = ((((members.m_port_dc_reg) & (((-64) | ((__L0 ?? runtime.memberCall(members.m_port_ctrl1, "in_r", 0, undefined))()))))) & 0xff);
                let data2 = (((__L1 ?? runtime.memberCall(members.m_port_ctrl2, "in_r", 0, undefined))()) & 0xff);
                members.m_port_dc_reg = ((((members.m_port_dc_reg) & (((-193) | (((data2) << (6))))))) & 0xff);
                members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-16) | (((data2) >>> (2))))))) & 0xff);
                members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-65) | ((((members.m_ctrl1_th_state ?? runtime.member("m_ctrl1_th_state"))) << (6))))))) & 0xff);
                members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-129) | ((((members.m_ctrl2_th_state ?? runtime.member("m_ctrl2_th_state"))) << (7))))))) & 0xff);
            }
            function method_sg1000m3_peripheral_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sgexpslot.is_writeable"], __L1 = __l["m_sgexpslot.write"];
                data = ((data) & 0xff);
                let joy_ports_disabled = (((__L0 ?? runtime.memberCall(members.m_sgexpslot, "is_writeable", 0, undefined))(offset)) ? 1 : 0);
                if (joy_ports_disabled) {
                    (__L1 ?? runtime.memberCall(members.m_sgexpslot, "write", 0, undefined))(offset, data);
                }
            }
            function method_sms_mem_control_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_mem_ctrl_reg = ((data) & 0xff);
                0;
                (runtime.overrides["setup_media_slots"] ? runtime.overrides["setup_media_slots"]() : method_setup_media_slots(runtime));
            }
            function method_setup_media_slots(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.get_type"], __L1 = __l["get_type"], __L2 = __l["m_cartslot.get_lphaser_xoffs"], __L3 = __l["get_lphaser_xoffs"], __L4 = __l["m_cardslot.get_lphaser_xoffs"], __L5 = __l["m_smsexpslot.get_lphaser_xoffs"];
                let __t0, __t1, __t2, __t3, __t4, __t5, __t6, __t7;
                const h_m_is_mark_iii = members.m_is_mark_iii ?? runtime.member("m_is_mark_iii");
                const h_m_has_jpn_sms_cart_slot = members.m_has_jpn_sms_cart_slot ?? runtime.member("m_has_jpn_sms_cart_slot");
                (runtime.overrides["setup_enabled_slots"] ? runtime.overrides["setup_enabled_slots"]() : method_setup_enabled_slots(runtime));
                if (((Number((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) === Number(0)) ? 1 : 0)) {
                    return;
                }
                if ((((((h_m_is_mark_iii) ? 0 : 1)) && ((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (16)))) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (16))) & 0xff);
                }
                else {
                    if ((((h_m_has_jpn_sms_cart_slot) && ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4)))) ? 1 : 0)) {
                        if (((((((((((((((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(13)) ? 1 : 0)) || (((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(14)) ? 1 : 0))) ? 1 : 0)) || (((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(15)) ? 1 : 0))) ? 1 : 0)) || (((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(16)) ? 1 : 0))) ? 1 : 0)) || (((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(17)) ? 1 : 0))) ? 1 : 0)) {
                            members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (16))) & 0xff);
                        }
                    }
                }
                if (((h_m_is_mark_iii) ? 0 : 1)) {
                    members.m_lphaser_x_offs = ((-1) | 0);
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                        members.m_lphaser_x_offs = (((__L2 ?? runtime.memberCall(members.m_cartslot, "get_lphaser_xoffs", 0, __L3))()) | 0);
                    }
                    else {
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                            members.m_lphaser_x_offs = (((__L4 ?? runtime.memberCall(members.m_cardslot, "get_lphaser_xoffs", 0, undefined))()) | 0);
                        }
                        else {
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                                members.m_lphaser_x_offs = (((__L5 ?? runtime.memberCall(members.m_smsexpslot, "get_lphaser_xoffs", 0, __L3))()) | 0);
                            }
                        }
                    }
                    if (((Number((members.m_lphaser_x_offs ?? runtime.member("m_lphaser_x_offs"))) === Number(-1)) ? 1 : 0)) {
                        members.m_lphaser_x_offs = ((19) | 0);
                    }
                }
            }
            function method_setup_enabled_slots(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.exists"], __L1 = __l["exists"], __L2 = __l["m_cardslot.exists"], __L3 = __l["m_smsexpslot.device_present"], __L4 = __l["device_present"];
                let __t0, __t1, __t2, __t3, __t4;
                const h_m_is_mark_iii = members.m_is_mark_iii ?? runtime.member("m_is_mark_iii");
                const h_m_cardslot = members.m_cardslot ?? runtime.member("m_cardslot");
                const h_m_smsexpslot = members.m_smsexpslot ?? runtime.member("m_smsexpslot");
                const h_m_is_gamegear = members.m_is_gamegear ?? runtime.member("m_is_gamegear");
                members.m_mem_device_enabled = ((0) & 0xff);
                if (h_m_is_mark_iii) {
                    if (((((members.m_cartslot ?? runtime.member("m_cartslot"))) && ((__L0 ?? runtime.memberCall(members.m_cartslot, "exists", 0, __L1))())) ? 1 : 0)) {
                        members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (4))) & 0xff);
                        0;
                    }
                    else {
                        if ((((h_m_cardslot) && ((__L2 ?? runtime.memberCall(members.m_cardslot, "exists", 0, undefined))())) ? 1 : 0)) {
                            members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (2))) & 0xff);
                            0;
                        }
                    }
                    return;
                }
                if ((((((((((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (128))) ? 0 : 1)) && (h_m_smsexpslot)) ? 1 : 0)) && ((__L3 ?? runtime.memberCall(members.m_smsexpslot, "device_present", 0, __L4))())) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (1))) & 0xff);
                    0;
                }
                if ((((((((((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (32))) ? 0 : 1)) && (h_m_cardslot)) ? 1 : 0)) && ((__L2 ?? runtime.memberCall(members.m_cardslot, "exists", 0, undefined))())) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (2))) & 0xff);
                    0;
                }
                if ((((((((((h_m_is_gamegear) || ((((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (64))) ? 0 : 1))) ? 1 : 0)) && ((members.m_cartslot ?? runtime.member("m_cartslot")))) ? 1 : 0)) && ((__L0 ?? runtime.memberCall(members.m_cartslot, "exists", 0, __L1))())) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (4))) & 0xff);
                    0;
                }
                if (((((((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (8))) ? 0 : 1)) && ((members.m_BIOS ?? runtime.member("m_BIOS")))) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (8))) & 0xff);
                    0;
                }
            }
            function method_sms_io_control_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_ctrl1.out_w"], __L1 = __l["m_port_ctrl2.out_w"], __L2 = __l["m_vdp.hcount_latch"];
                let __t0;
                data = ((data) & 0xff);
                let latch_hcount = ((0) ? 1 : 0);
                if ((((((data) & (51))) !== ((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (51)))) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_port_ctrl1, "out_w", 0, undefined))((((((((((data) >>> (4)) & ((1 << (2)) - 1))) | ((((data) >>> (0)) & ((1 << (2)) - 1))))) << (5))) | (31)), ((((((~data)) >>> (0)) & ((1 << (2)) - 1))) << (5)));
                }
                if (((((((((data) & (2))) && ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (34))) ? 0 : 1))) ? 1 : 0)) && ((members.m_ctrl1_th_state ?? runtime.member("m_ctrl1_th_state")))) ? 1 : 0)) {
                    latch_hcount = ((1) ? 1 : 0);
                }
                if ((((((data) & (204))) !== ((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (204)))) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_port_ctrl2, "out_w", 0, undefined))((((((((((data) >>> (6)) & ((1 << (2)) - 1))) | ((((data) >>> (2)) & ((1 << (2)) - 1))))) << (5))) | (31)), ((((((~data)) >>> (2)) & ((1 << (2)) - 1))) << (5)));
                }
                if (((((((((data) & (8))) && ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (136))) ? 0 : 1))) ? 1 : 0)) && ((members.m_ctrl2_th_state ?? runtime.member("m_ctrl2_th_state")))) ? 1 : 0)) {
                    latch_hcount = ((1) ? 1 : 0);
                }
                if (latch_hcount) {
                    (__L2 ?? runtime.memberCall(members.m_vdp, "hcount_latch", 0, undefined))();
                }
                members.m_io_ctrl_reg = ((data) & 0xff);
            }
            function method_sms_input_port_dc_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_rapid.found"], __L1 = __l["found"];
                let __t0;
                if ((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (4))) {
                    return 255;
                }
                (runtime.overrides["sms_get_inputs"] ? runtime.overrides["sms_get_inputs"]() : method_sms_get_inputs(runtime));
                if ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (1))) ? 0 : 1)) {
                    members.m_port_dc_reg = ((((members.m_port_dc_reg) & (((-33) | ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (16))) << (1))))))) & 0xff);
                }
                if ((__L0 ?? runtime.memberCall(members.m_port_rapid, "found", 0, __L1))()) {
                    if ((((members.m_rapid_mode ?? runtime.member("m_rapid_mode"))) & (1))) {
                        members.m_port_dc_reg = ((((members.m_port_dc_reg) | ((((members.m_rapid_read_state ?? runtime.member("m_rapid_read_state"))) & (16))))) & 0xff);
                    }
                    if ((((members.m_rapid_mode ?? runtime.member("m_rapid_mode"))) & (2))) {
                        members.m_port_dc_reg = ((((members.m_port_dc_reg) | ((((members.m_rapid_read_state ?? runtime.member("m_rapid_read_state"))) & (32))))) & 0xff);
                    }
                }
                return (members.m_port_dc_reg ?? runtime.member("m_port_dc_reg"));
            }
            function method_sms_input_port_dd_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_reset.found"], __L1 = __l["found"], __L2 = __l["m_port_reset.read"], __L3 = __l["read"], __L4 = __l["m_vdp.hcount_latched"], __L5 = __l["m_port_rapid.found"];
                let __t0, __t1, __t2, __t3, __t4;
                const h_m_ioctrl_region_is_japan = members.m_ioctrl_region_is_japan ?? runtime.member("m_ioctrl_region_is_japan");
                if ((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (4))) {
                    return 255;
                }
                (runtime.overrides["sms_get_inputs"] ? runtime.overrides["sms_get_inputs"]() : method_sms_get_inputs(runtime));
                if ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (4))) ? 0 : 1)) {
                    members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-9) | ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (64))) >>> (3))))))) & 0xff);
                }
                if ((__L0 ?? runtime.memberCall(members.m_port_reset, "found", 0, __L1))()) {
                    members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-17) | ((((((__L2 ?? runtime.memberCall(members.m_port_reset, "read", 0, __L3))()) & (1))) << (4))))))) & 0xff);
                }
                if ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (2))) ? 0 : 1)) {
                    members.m_port_dd_reg = ((((members.m_port_dd_reg) & (-65))) & 0xff);
                    if (((h_m_ioctrl_region_is_japan) ? 0 : 1)) {
                        members.m_port_dd_reg = ((((members.m_port_dd_reg) | ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (32))) << (1))))) & 0xff);
                    }
                }
                else {
                    if ((members.m_ctrl1_th_latch ?? runtime.member("m_ctrl1_th_latch"))) {
                        if ((__L4 ?? runtime.memberCall(members.m_vdp, "hcount_latched", 0, undefined))()) {
                            members.m_port_dd_reg = ((((members.m_port_dd_reg) & (-65))) & 0xff);
                        }
                        members.m_ctrl1_th_latch = ((0) & 0xff);
                    }
                }
                if ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (8))) ? 0 : 1)) {
                    members.m_port_dd_reg = ((((members.m_port_dd_reg) & (-129))) & 0xff);
                    if (((h_m_ioctrl_region_is_japan) ? 0 : 1)) {
                        members.m_port_dd_reg = ((((members.m_port_dd_reg) | ((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (128))))) & 0xff);
                    }
                }
                else {
                    if ((members.m_ctrl2_th_latch ?? runtime.member("m_ctrl2_th_latch"))) {
                        if ((__L4 ?? runtime.memberCall(members.m_vdp, "hcount_latched", 0, undefined))()) {
                            members.m_port_dd_reg = ((((members.m_port_dd_reg) & (-129))) & 0xff);
                        }
                        members.m_ctrl2_th_latch = ((0) & 0xff);
                    }
                }
                if ((__L5 ?? runtime.memberCall(members.m_port_rapid, "found", 0, __L1))()) {
                    if ((((members.m_rapid_mode ?? runtime.member("m_rapid_mode"))) & (4))) {
                        members.m_port_dd_reg = ((((members.m_port_dd_reg) | ((((members.m_rapid_read_state ?? runtime.member("m_rapid_read_state"))) & (4))))) & 0xff);
                    }
                    if ((((members.m_rapid_mode ?? runtime.member("m_rapid_mode"))) & (8))) {
                        members.m_port_dd_reg = ((((members.m_port_dd_reg) | ((((members.m_rapid_read_state ?? runtime.member("m_rapid_read_state"))) & (8))))) & 0xff);
                    }
                }
                return (members.m_port_dd_reg ?? runtime.member("m_port_dd_reg"));
            }
            function method_smsj_set_audio_control(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_vdp.set_output_gain"], __L1 = __l["m_ym.set_output_gain"], __L2 = __l["set_output_gain"];
                let __t0;
                data = ((data) & 0xff);
                members.m_smsj_audio_control = ((((data) & (3))) & 0xff);
                if ((((((((__t0 = (members.m_smsj_audio_control ?? runtime.member("m_smsj_audio_control"))) == null ? 0 : Number(__t0)) === 0) ? 1 : 0)) || (((Number((members.m_smsj_audio_control ?? runtime.member("m_smsj_audio_control"))) === Number(3)) ? 1 : 0))) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_vdp, "set_output_gain", 0, undefined))(65535, 1);
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_vdp, "set_output_gain", 0, undefined))(65535, 0);
                }
                if ((((((Number((members.m_smsj_audio_control ?? runtime.member("m_smsj_audio_control"))) === Number(1)) ? 1 : 0)) || (((Number((members.m_smsj_audio_control ?? runtime.member("m_smsj_audio_control"))) === Number(3)) ? 1 : 0))) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_ym, "set_output_gain", 0, __L2))(65535, 1);
                }
                else {
                    (__L1 ?? runtime.memberCall(members.m_ym, "set_output_gain", 0, __L2))(65535, 0);
                }
            }
            function method_sscope_vblank(runtime, state) {
                const members = runtime.members;
                if (((state) ? 0 : 1)) {
                    members.m_frame_sscope_state = (((members.m_sscope_state ?? runtime.member("m_sscope_state"))) & 0xff);
                }
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "write_cart": method_write_cart,
                "read_0000": method_read_0000,
                "read_bus": method_read_bus,
                "read_4000": method_read_4000,
                "read_8000": method_read_8000,
                "read_ram": method_read_ram,
                "write_ram": method_write_ram,
                "sscope_r": method_sscope_r,
                "sscope_w": method_sscope_w,
                "sms_mapper_r": method_sms_mapper_r,
                "sms_mapper_w": method_sms_mapper_w,
                "sms_count_r": method_sms_count_r,
                "sg1000m3_peripheral_r": method_sg1000m3_peripheral_r,
                "sms_get_inputs": method_sms_get_inputs,
                "sg1000m3_peripheral_w": method_sg1000m3_peripheral_w,
                "sms_mem_control_w": method_sms_mem_control_w,
                "setup_media_slots": method_setup_media_slots,
                "setup_enabled_slots": method_setup_enabled_slots,
                "sms_io_control_w": method_sms_io_control_w,
                "sms_input_port_dc_r": method_sms_input_port_dc_r,
                "sms_input_port_dd_r": method_sms_input_port_dd_r,
                "smsj_set_audio_control": method_smsj_set_audio_control,
                "sscope_vblank": method_sscope_vblank
            };
            return __methodTable;
        })();
        return {
            "sms_state.write_cart": methods["write_cart"],
            "sms_state.read_0000": methods["read_0000"],
            "sms_state.read_bus": methods["read_bus"],
            "sms_state.read_4000": methods["read_4000"],
            "sms_state.read_8000": methods["read_8000"],
            "sms_state.read_ram": methods["read_ram"],
            "sms_state.write_ram": methods["write_ram"],
            "sms_state.sms_mapper_r": methods["sms_mapper_r"],
            "sms_state.sms_mapper_w": methods["sms_mapper_w"],
            "sms_state.sms_count_r": methods["sms_count_r"],
            "sms_state.sms_get_inputs": methods["sms_get_inputs"],
            "sms_state.sms_mem_control_w": methods["sms_mem_control_w"],
            "sms_state.setup_media_slots": methods["setup_media_slots"],
            "sms_state.setup_enabled_slots": methods["setup_enabled_slots"],
            "sms_state.sms_io_control_w": methods["sms_io_control_w"],
            "sms_state.sms_input_port_dc_r": methods["sms_input_port_dc_r"],
            "sms_state.sms_input_port_dd_r": methods["sms_input_port_dd_r"],
            "sms_state.smsj_set_audio_control": methods["smsj_set_audio_control"],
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
            function method_write_cart(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.write_cart"], __L1 = __l["write_cart"], __L2 = __l["m_cardslot.write_cart"], __L3 = __l["m_smsexpslot.write"], __L4 = __l["write"];
                data = ((data) & 0xff);
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                    (__L0 ?? runtime.memberCall(members.m_cartslot, "write_cart", 0, __L1))(offset, data);
                }
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                    (__L2 ?? runtime.memberCall(members.m_cardslot, "write_cart", 0, undefined))(offset, data);
                }
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                    (__L3 ?? runtime.memberCall(members.m_smsexpslot, "write", 0, __L4))(offset, data);
                }
            }
            function method_read_0000(runtime, offset) {
                const members = runtime.members;
                if ((((offset) < (1024)) ? 1 : 0)) {
                    return (runtime.overrides["read_bus"] ? runtime.overrides["read_bus"](3, 0, offset) : method_read_bus(runtime, 3, 0, offset));
                }
                else {
                    return (runtime.overrides["read_bus"] ? runtime.overrides["read_bus"](0, 0, offset) : method_read_bus(runtime, 0, 0, offset));
                }
            }
            function method_read_bus(runtime, page, base_addr, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.read_cart"], __L1 = __l["read_cart"], __L2 = __l["m_cardslot.read_cart"], __L3 = __l["m_smsexpslot.read"], __L4 = __l["read"], __L5 = __l["m_region_maincpu.base"], __L6 = __l["base"];
                let __t0;
                base_addr = ((base_addr) & 0xffff);
                offset = ((offset) & 0xffff);
                const h_m_is_gamegear = members.m_is_gamegear ?? runtime.member("m_is_gamegear");
                if (h_m_is_gamegear) {
                    if (((((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (8))) && (((Number(page) === Number(3)) ? 1 : 0))) ? 1 : 0)) {
                        return runtime.readIndex((members.m_BIOS ?? runtime.member("m_BIOS")), ((((runtime.readIndex((members.m_bios_page ?? runtime.member("m_bios_page")), page)) * (16384))) + (((offset) & (16383)))));
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                        return (__L0 ?? runtime.memberCall(members.m_cartslot, "read_cart", 0, __L1))(((base_addr) + (offset)));
                    }
                }
                else {
                    if (((Number((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) !== Number(0)) ? 1 : 0)) {
                        let data = ((255) & 0xff);
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (8))) {
                            data = ((((data) & (runtime.readIndex((members.m_BIOS ?? runtime.member("m_BIOS")), ((((runtime.readIndex((members.m_bios_page ?? runtime.member("m_bios_page")), page)) * (16384))) + (((offset) & (16383)))))))) & 0xff);
                        }
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                            data = ((((data) & ((__L0 ?? runtime.memberCall(members.m_cartslot, "read_cart", 0, __L1))(((base_addr) + (offset)))))) & 0xff);
                        }
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                            data = ((((data) & ((__L2 ?? runtime.memberCall(members.m_cardslot, "read_cart", 0, undefined))(((base_addr) + (offset)))))) & 0xff);
                        }
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                            data = ((((data) & ((__L3 ?? runtime.memberCall(members.m_smsexpslot, "read", 0, __L4))(((base_addr) + (offset)))))) & 0xff);
                        }
                        return data;
                    }
                }
                return runtime.readIndex((__L5 ?? runtime.memberCall(members.m_region_maincpu, "base", 0, __L6))(), offset);
            }
            function method_read_4000(runtime, offset) {
                const members = runtime.members;
                return (runtime.overrides["read_bus"] ? runtime.overrides["read_bus"](1, 16384, offset) : method_read_bus(runtime, 1, 16384, offset));
            }
            function method_read_8000(runtime, offset) {
                const members = runtime.members;
                return (runtime.overrides["read_bus"] ? runtime.overrides["read_bus"](2, 32768, offset) : method_read_bus(runtime, 2, 32768, offset));
            }
            function method_read_ram(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.read_ram"], __L1 = __l["read_ram"], __L2 = __l["m_cardslot.read_ram"], __L3 = __l["m_smsexpslot.read_ram"];
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (16))) {
                    let data = ((255) & 0xff);
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                        data = ((((data) & ((__L0 ?? runtime.memberCall(members.m_cartslot, "read_ram", 0, __L1))(offset)))) & 0xff);
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                        data = ((((data) & ((__L2 ?? runtime.memberCall(members.m_cardslot, "read_ram", 0, undefined))(offset)))) & 0xff);
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                        data = ((((data) & ((__L3 ?? runtime.memberCall(members.m_smsexpslot, "read_ram", 0, __L1))(offset)))) & 0xff);
                    }
                    return data;
                }
                else {
                    return runtime.readIndex((members.m_mainram ?? runtime.member("m_mainram")), ((offset) & (8191)));
                }
            }
            function method_write_ram(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.write_ram"], __L1 = __l["write_ram"], __L2 = __l["m_cardslot.write_ram"], __L3 = __l["m_smsexpslot.write_ram"];
                data = ((data) & 0xff);
                if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (16))) {
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                        (__L0 ?? runtime.memberCall(members.m_cartslot, "write_ram", 0, __L1))(offset, data);
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                        (__L2 ?? runtime.memberCall(members.m_cardslot, "write_ram", 0, undefined))(offset, data);
                    }
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                        (__L3 ?? runtime.memberCall(members.m_smsexpslot, "write_ram", 0, __L1))(offset, data);
                    }
                }
                else {
                    runtime.writeIndex(runtime.writableMember("m_mainram"), ((offset) & (8191)), data);
                }
            }
            function method_sscope_r(runtime, offset) {
                const members = runtime.members;
                return (runtime.overrides["read_ram"] ? runtime.overrides["read_ram"](((16376) + (offset))) : method_read_ram(runtime, ((16376) + (offset))));
            }
            function method_sscope_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_scope.read"], __L1 = __l["read"], __L2 = __l["m_main_scr.vpos"], __L3 = __l["m_main_scr.height"];
                let __t0, __t1, __t2;
                data = ((data) & 0xff);
                (runtime.overrides["write_ram"] ? runtime.overrides["write_ram"](((16376) + (offset)), data) : method_write_ram(runtime, ((16376) + (offset)), data));
                let sscope = (((__L0 ?? runtime.memberCall(members.m_port_scope, "read", 0, __L1))()) | 0);
                if (sscope) {
                    members.m_sscope_state = ((data) & 0xff);
                    if (((Number((__L2 ?? runtime.memberCall(members.m_main_scr, "vpos", 0, undefined))()) < Number(__shr_sscope_w(runtime, (__L3 ?? runtime.memberCall(members.m_main_scr, "height", 0, undefined))(), 1))) ? 1 : 0)) {
                        members.m_frame_sscope_state = (((members.m_sscope_state ?? runtime.member("m_sscope_state"))) & 0xff);
                    }
                }
            }
            function __shr_sscope_w(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_sms_mapper_r(runtime, offset) {
                const members = runtime.members;
                return (runtime.overrides["read_ram"] ? runtime.overrides["read_ram"](((16380) + (offset))) : method_read_ram(runtime, ((16380) + (offset))));
            }
            function method_sms_mapper_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.write_mapper"], __L1 = __l["write_mapper"], __L2 = __l["m_cardslot.write_mapper"], __L3 = __l["m_smsexpslot.write_mapper"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_mapper"), offset, data);
                (runtime.overrides["write_ram"] ? runtime.overrides["write_ram"](((16380) + (offset)), data) : method_write_ram(runtime, ((16380) + (offset)), data));
                switch (offset) {
                    case 0:
                        {
                            if ((((((((data) & (8))) ? 0 : 1)) && ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (8)))) ? 1 : 0)) {
                                if (((((((members.m_has_bios_0400 ?? runtime.member("m_has_bios_0400"))) ? 0 : 1)) && ((((members.m_has_bios_2000 ?? runtime.member("m_has_bios_2000"))) ? 0 : 1))) ? 1 : 0)) {
                                    runtime.writeIndex(runtime.writableMember("m_bios_page"), 2, runtime.readIndex((members.m_mapper ?? runtime.member("m_mapper")), 3));
                                }
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                                (__L0 ?? runtime.memberCall(members.m_cartslot, "write_mapper", 0, __L1))(offset, data);
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                                (__L2 ?? runtime.memberCall(members.m_cardslot, "write_mapper", 0, undefined))(offset, data);
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                                (__L3 ?? runtime.memberCall(members.m_smsexpslot, "write_mapper", 0, __L1))(offset, data);
                            }
                            break;
                        }
                    case 1:
                    case 2:
                    case 3:
                        {
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (8))) {
                                if (((((((members.m_has_bios_0400 ?? runtime.member("m_has_bios_0400"))) ? 0 : 1)) && ((((members.m_has_bios_2000 ?? runtime.member("m_has_bios_2000"))) ? 0 : 1))) ? 1 : 0)) {
                                    runtime.writeIndex(runtime.writableMember("m_bios_page"), ((offset) - (1)), ((data) & ((((members.m_bios_page_count ?? runtime.member("m_bios_page_count"))) - (1)))));
                                }
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                                (__L0 ?? runtime.memberCall(members.m_cartslot, "write_mapper", 0, __L1))(offset, data);
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                                (__L2 ?? runtime.memberCall(members.m_cardslot, "write_mapper", 0, undefined))(offset, data);
                            }
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                                (__L3 ?? runtime.memberCall(members.m_smsexpslot, "write_mapper", 0, __L1))(offset, data);
                            }
                            break;
                        }
                }
            }
            function method_sms_count_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_vdp.hcount_read"], __L1 = __l["m_vdp.vcount_read"];
                let __t0, __t1;
                if (((offset) & (1))) {
                    return (__L0 ?? runtime.memberCall(members.m_vdp, "hcount_read", 0, undefined))();
                }
                else {
                    return (__L1 ?? runtime.memberCall(members.m_vdp, "vcount_read", 0, undefined))();
                }
            }
            function method_sg1000m3_peripheral_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sgexpslot.is_readable"], __L1 = __l["m_sgexpslot.read"];
                let joy_ports_disabled = (((__L0 ?? runtime.memberCall(members.m_sgexpslot, "is_readable", 0, undefined))(offset)) ? 1 : 0);
                if (joy_ports_disabled) {
                    return (__L1 ?? runtime.memberCall(members.m_sgexpslot, "read", 0, undefined))(offset);
                }
                else {
                    (runtime.overrides["sms_get_inputs"] ? runtime.overrides["sms_get_inputs"]() : method_sms_get_inputs(runtime));
                    if (((offset) & (1))) {
                        return (members.m_port_dd_reg ?? runtime.member("m_port_dd_reg"));
                    }
                    else {
                        return (members.m_port_dc_reg ?? runtime.member("m_port_dc_reg"));
                    }
                }
            }
            function method_sms_get_inputs(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_ctrl1.in_r"], __L1 = __l["m_port_ctrl2.in_r"];
                let __t0, __t1;
                members.m_port_dc_reg = ((255) & 0xff);
                members.m_port_dd_reg = ((255) & 0xff);
                members.m_port_dc_reg = ((((members.m_port_dc_reg) & (((-64) | ((__L0 ?? runtime.memberCall(members.m_port_ctrl1, "in_r", 0, undefined))()))))) & 0xff);
                let data2 = (((__L1 ?? runtime.memberCall(members.m_port_ctrl2, "in_r", 0, undefined))()) & 0xff);
                members.m_port_dc_reg = ((((members.m_port_dc_reg) & (((-193) | (((data2) << (6))))))) & 0xff);
                members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-16) | (((data2) >>> (2))))))) & 0xff);
                members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-65) | ((((members.m_ctrl1_th_state ?? runtime.member("m_ctrl1_th_state"))) << (6))))))) & 0xff);
                members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-129) | ((((members.m_ctrl2_th_state ?? runtime.member("m_ctrl2_th_state"))) << (7))))))) & 0xff);
            }
            function method_sg1000m3_peripheral_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sgexpslot.is_writeable"], __L1 = __l["m_sgexpslot.write"];
                data = ((data) & 0xff);
                let joy_ports_disabled = (((__L0 ?? runtime.memberCall(members.m_sgexpslot, "is_writeable", 0, undefined))(offset)) ? 1 : 0);
                if (joy_ports_disabled) {
                    (__L1 ?? runtime.memberCall(members.m_sgexpslot, "write", 0, undefined))(offset, data);
                }
            }
            function method_sms_mem_control_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_mem_ctrl_reg = ((data) & 0xff);
                0;
                (runtime.overrides["setup_media_slots"] ? runtime.overrides["setup_media_slots"]() : method_setup_media_slots(runtime));
            }
            function method_setup_media_slots(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.get_type"], __L1 = __l["get_type"], __L2 = __l["m_cartslot.get_lphaser_xoffs"], __L3 = __l["get_lphaser_xoffs"], __L4 = __l["m_cardslot.get_lphaser_xoffs"], __L5 = __l["m_smsexpslot.get_lphaser_xoffs"];
                let __t0, __t1, __t2, __t3, __t4, __t5, __t6, __t7;
                const h_m_is_mark_iii = members.m_is_mark_iii ?? runtime.member("m_is_mark_iii");
                const h_m_has_jpn_sms_cart_slot = members.m_has_jpn_sms_cart_slot ?? runtime.member("m_has_jpn_sms_cart_slot");
                (runtime.overrides["setup_enabled_slots"] ? runtime.overrides["setup_enabled_slots"]() : method_setup_enabled_slots(runtime));
                if (((Number((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) === Number(0)) ? 1 : 0)) {
                    return;
                }
                if ((((((h_m_is_mark_iii) ? 0 : 1)) && ((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (16)))) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (16))) & 0xff);
                }
                else {
                    if ((((h_m_has_jpn_sms_cart_slot) && ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4)))) ? 1 : 0)) {
                        if (((((((((((((((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(13)) ? 1 : 0)) || (((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(14)) ? 1 : 0))) ? 1 : 0)) || (((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(15)) ? 1 : 0))) ? 1 : 0)) || (((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(16)) ? 1 : 0))) ? 1 : 0)) || (((Number((__L0 ?? runtime.memberCall(members.m_cartslot, "get_type", 0, __L1))()) === Number(17)) ? 1 : 0))) ? 1 : 0)) {
                            members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (16))) & 0xff);
                        }
                    }
                }
                if (((h_m_is_mark_iii) ? 0 : 1)) {
                    members.m_lphaser_x_offs = ((-1) | 0);
                    if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (4))) {
                        members.m_lphaser_x_offs = (((__L2 ?? runtime.memberCall(members.m_cartslot, "get_lphaser_xoffs", 0, __L3))()) | 0);
                    }
                    else {
                        if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (2))) {
                            members.m_lphaser_x_offs = (((__L4 ?? runtime.memberCall(members.m_cardslot, "get_lphaser_xoffs", 0, undefined))()) | 0);
                        }
                        else {
                            if ((((members.m_mem_device_enabled ?? runtime.member("m_mem_device_enabled"))) & (1))) {
                                members.m_lphaser_x_offs = (((__L5 ?? runtime.memberCall(members.m_smsexpslot, "get_lphaser_xoffs", 0, __L3))()) | 0);
                            }
                        }
                    }
                    if (((Number((members.m_lphaser_x_offs ?? runtime.member("m_lphaser_x_offs"))) === Number(-1)) ? 1 : 0)) {
                        members.m_lphaser_x_offs = ((19) | 0);
                    }
                }
            }
            function method_setup_enabled_slots(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cartslot.exists"], __L1 = __l["exists"], __L2 = __l["m_cardslot.exists"], __L3 = __l["m_smsexpslot.device_present"], __L4 = __l["device_present"];
                let __t0, __t1, __t2, __t3, __t4;
                const h_m_is_mark_iii = members.m_is_mark_iii ?? runtime.member("m_is_mark_iii");
                const h_m_cardslot = members.m_cardslot ?? runtime.member("m_cardslot");
                const h_m_smsexpslot = members.m_smsexpslot ?? runtime.member("m_smsexpslot");
                const h_m_is_gamegear = members.m_is_gamegear ?? runtime.member("m_is_gamegear");
                members.m_mem_device_enabled = ((0) & 0xff);
                if (h_m_is_mark_iii) {
                    if (((((members.m_cartslot ?? runtime.member("m_cartslot"))) && ((__L0 ?? runtime.memberCall(members.m_cartslot, "exists", 0, __L1))())) ? 1 : 0)) {
                        members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (4))) & 0xff);
                        0;
                    }
                    else {
                        if ((((h_m_cardslot) && ((__L2 ?? runtime.memberCall(members.m_cardslot, "exists", 0, undefined))())) ? 1 : 0)) {
                            members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (2))) & 0xff);
                            0;
                        }
                    }
                    return;
                }
                if ((((((((((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (128))) ? 0 : 1)) && (h_m_smsexpslot)) ? 1 : 0)) && ((__L3 ?? runtime.memberCall(members.m_smsexpslot, "device_present", 0, __L4))())) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (1))) & 0xff);
                    0;
                }
                if ((((((((((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (32))) ? 0 : 1)) && (h_m_cardslot)) ? 1 : 0)) && ((__L2 ?? runtime.memberCall(members.m_cardslot, "exists", 0, undefined))())) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (2))) & 0xff);
                    0;
                }
                if ((((((((((h_m_is_gamegear) || ((((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (64))) ? 0 : 1))) ? 1 : 0)) && ((members.m_cartslot ?? runtime.member("m_cartslot")))) ? 1 : 0)) && ((__L0 ?? runtime.memberCall(members.m_cartslot, "exists", 0, __L1))())) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (4))) & 0xff);
                    0;
                }
                if (((((((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (8))) ? 0 : 1)) && ((members.m_BIOS ?? runtime.member("m_BIOS")))) ? 1 : 0)) {
                    members.m_mem_device_enabled = ((((members.m_mem_device_enabled) | (8))) & 0xff);
                    0;
                }
            }
            function method_sms_io_control_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_ctrl1.out_w"], __L1 = __l["m_port_ctrl2.out_w"], __L2 = __l["m_vdp.hcount_latch"];
                let __t0;
                data = ((data) & 0xff);
                let latch_hcount = ((0) ? 1 : 0);
                if ((((((data) & (51))) !== ((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (51)))) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_port_ctrl1, "out_w", 0, undefined))((((((((((data) >>> (4)) & ((1 << (2)) - 1))) | ((((data) >>> (0)) & ((1 << (2)) - 1))))) << (5))) | (31)), ((((((~data)) >>> (0)) & ((1 << (2)) - 1))) << (5)));
                }
                if (((((((((data) & (2))) && ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (34))) ? 0 : 1))) ? 1 : 0)) && ((members.m_ctrl1_th_state ?? runtime.member("m_ctrl1_th_state")))) ? 1 : 0)) {
                    latch_hcount = ((1) ? 1 : 0);
                }
                if ((((((data) & (204))) !== ((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (204)))) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_port_ctrl2, "out_w", 0, undefined))((((((((((data) >>> (6)) & ((1 << (2)) - 1))) | ((((data) >>> (2)) & ((1 << (2)) - 1))))) << (5))) | (31)), ((((((~data)) >>> (2)) & ((1 << (2)) - 1))) << (5)));
                }
                if (((((((((data) & (8))) && ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (136))) ? 0 : 1))) ? 1 : 0)) && ((members.m_ctrl2_th_state ?? runtime.member("m_ctrl2_th_state")))) ? 1 : 0)) {
                    latch_hcount = ((1) ? 1 : 0);
                }
                if (latch_hcount) {
                    (__L2 ?? runtime.memberCall(members.m_vdp, "hcount_latch", 0, undefined))();
                }
                members.m_io_ctrl_reg = ((data) & 0xff);
            }
            function method_sms_input_port_dc_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_rapid.found"], __L1 = __l["found"];
                let __t0;
                const h_m_rapid_mode = members.m_rapid_mode ?? runtime.member("m_rapid_mode");
                const h_m_rapid_read_state = members.m_rapid_read_state ?? runtime.member("m_rapid_read_state");
                if ((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (4))) {
                    return 255;
                }
                (runtime.overrides["sms_get_inputs"] ? runtime.overrides["sms_get_inputs"]() : method_sms_get_inputs(runtime));
                if ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (1))) ? 0 : 1)) {
                    members.m_port_dc_reg = ((((members.m_port_dc_reg) & (((-33) | ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (16))) << (1))))))) & 0xff);
                }
                if ((__L0 ?? runtime.memberCall(members.m_port_rapid, "found", 0, __L1))()) {
                    if (((h_m_rapid_mode) & (1))) {
                        members.m_port_dc_reg = ((((members.m_port_dc_reg) | (((h_m_rapid_read_state) & (16))))) & 0xff);
                    }
                    if (((h_m_rapid_mode) & (2))) {
                        members.m_port_dc_reg = ((((members.m_port_dc_reg) | (((h_m_rapid_read_state) & (32))))) & 0xff);
                    }
                }
                return (members.m_port_dc_reg ?? runtime.member("m_port_dc_reg"));
            }
            function method_sms_input_port_dd_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_port_reset.found"], __L1 = __l["found"], __L2 = __l["m_port_reset.read"], __L3 = __l["read"], __L4 = __l["m_vdp.hcount_latched"], __L5 = __l["m_port_rapid.found"];
                let __t0, __t1, __t2, __t3, __t4;
                const h_m_ioctrl_region_is_japan = members.m_ioctrl_region_is_japan ?? runtime.member("m_ioctrl_region_is_japan");
                const h_m_rapid_mode = members.m_rapid_mode ?? runtime.member("m_rapid_mode");
                const h_m_rapid_read_state = members.m_rapid_read_state ?? runtime.member("m_rapid_read_state");
                if ((((members.m_mem_ctrl_reg ?? runtime.member("m_mem_ctrl_reg"))) & (4))) {
                    return 255;
                }
                (runtime.overrides["sms_get_inputs"] ? runtime.overrides["sms_get_inputs"]() : method_sms_get_inputs(runtime));
                if ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (4))) ? 0 : 1)) {
                    members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-9) | ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (64))) >>> (3))))))) & 0xff);
                }
                if ((__L0 ?? runtime.memberCall(members.m_port_reset, "found", 0, __L1))()) {
                    members.m_port_dd_reg = ((((members.m_port_dd_reg) & (((-17) | ((((((__L2 ?? runtime.memberCall(members.m_port_reset, "read", 0, __L3))()) & (1))) << (4))))))) & 0xff);
                }
                if ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (2))) ? 0 : 1)) {
                    members.m_port_dd_reg = ((((members.m_port_dd_reg) & (-65))) & 0xff);
                    if (((h_m_ioctrl_region_is_japan) ? 0 : 1)) {
                        members.m_port_dd_reg = ((((members.m_port_dd_reg) | ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (32))) << (1))))) & 0xff);
                    }
                }
                else {
                    if ((members.m_ctrl1_th_latch ?? runtime.member("m_ctrl1_th_latch"))) {
                        if ((__L4 ?? runtime.memberCall(members.m_vdp, "hcount_latched", 0, undefined))()) {
                            members.m_port_dd_reg = ((((members.m_port_dd_reg) & (-65))) & 0xff);
                        }
                        members.m_ctrl1_th_latch = ((0) & 0xff);
                    }
                }
                if ((((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (8))) ? 0 : 1)) {
                    members.m_port_dd_reg = ((((members.m_port_dd_reg) & (-129))) & 0xff);
                    if (((h_m_ioctrl_region_is_japan) ? 0 : 1)) {
                        members.m_port_dd_reg = ((((members.m_port_dd_reg) | ((((members.m_io_ctrl_reg ?? runtime.member("m_io_ctrl_reg"))) & (128))))) & 0xff);
                    }
                }
                else {
                    if ((members.m_ctrl2_th_latch ?? runtime.member("m_ctrl2_th_latch"))) {
                        if ((__L4 ?? runtime.memberCall(members.m_vdp, "hcount_latched", 0, undefined))()) {
                            members.m_port_dd_reg = ((((members.m_port_dd_reg) & (-129))) & 0xff);
                        }
                        members.m_ctrl2_th_latch = ((0) & 0xff);
                    }
                }
                if ((__L5 ?? runtime.memberCall(members.m_port_rapid, "found", 0, __L1))()) {
                    if (((h_m_rapid_mode) & (4))) {
                        members.m_port_dd_reg = ((((members.m_port_dd_reg) | (((h_m_rapid_read_state) & (4))))) & 0xff);
                    }
                    if (((h_m_rapid_mode) & (8))) {
                        members.m_port_dd_reg = ((((members.m_port_dd_reg) | (((h_m_rapid_read_state) & (8))))) & 0xff);
                    }
                }
                return (members.m_port_dd_reg ?? runtime.member("m_port_dd_reg"));
            }
            function method_smsj_set_audio_control(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_vdp.set_output_gain"], __L1 = __l["m_ym.set_output_gain"], __L2 = __l["set_output_gain"];
                let __t0;
                data = ((data) & 0xff);
                members.m_smsj_audio_control = ((((data) & (3))) & 0xff);
                if ((((((((__t0 = (members.m_smsj_audio_control ?? runtime.member("m_smsj_audio_control"))) == null ? 0 : Number(__t0)) === 0) ? 1 : 0)) || (((Number((members.m_smsj_audio_control ?? runtime.member("m_smsj_audio_control"))) === Number(3)) ? 1 : 0))) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_vdp, "set_output_gain", 0, undefined))(65535, 1);
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_vdp, "set_output_gain", 0, undefined))(65535, 0);
                }
                if ((((((Number((members.m_smsj_audio_control ?? runtime.member("m_smsj_audio_control"))) === Number(1)) ? 1 : 0)) || (((Number((members.m_smsj_audio_control ?? runtime.member("m_smsj_audio_control"))) === Number(3)) ? 1 : 0))) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_ym, "set_output_gain", 0, __L2))(65535, 1);
                }
                else {
                    (__L1 ?? runtime.memberCall(members.m_ym, "set_output_gain", 0, __L2))(65535, 0);
                }
            }
            function method_sscope_vblank(runtime, state) {
                const members = runtime.members;
                if (((state) ? 0 : 1)) {
                    members.m_frame_sscope_state = (((members.m_sscope_state ?? runtime.member("m_sscope_state"))) & 0xff);
                }
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "write_cart": method_write_cart,
                "read_0000": method_read_0000,
                "read_bus": method_read_bus,
                "read_4000": method_read_4000,
                "read_8000": method_read_8000,
                "read_ram": method_read_ram,
                "write_ram": method_write_ram,
                "sscope_r": method_sscope_r,
                "sscope_w": method_sscope_w,
                "sms_mapper_r": method_sms_mapper_r,
                "sms_mapper_w": method_sms_mapper_w,
                "sms_count_r": method_sms_count_r,
                "sg1000m3_peripheral_r": method_sg1000m3_peripheral_r,
                "sms_get_inputs": method_sms_get_inputs,
                "sg1000m3_peripheral_w": method_sg1000m3_peripheral_w,
                "sms_mem_control_w": method_sms_mem_control_w,
                "setup_media_slots": method_setup_media_slots,
                "setup_enabled_slots": method_setup_enabled_slots,
                "sms_io_control_w": method_sms_io_control_w,
                "sms_input_port_dc_r": method_sms_input_port_dc_r,
                "sms_input_port_dd_r": method_sms_input_port_dd_r,
                "smsj_set_audio_control": method_smsj_set_audio_control,
                "sscope_vblank": method_sscope_vblank
            };
            return __methodTable;
        })();
        return {
            "sg1000m3_state.sms_count_r": methods["sms_count_r"],
            "sg1000m3_state.sg1000m3_peripheral_r": methods["sg1000m3_peripheral_r"],
            "sg1000m3_state.sg1000m3_peripheral_w": methods["sg1000m3_peripheral_w"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["base", "bitmap.fill", "copybitmap", "device_present", "exists", "fill", "found", "get_lphaser_xoffs", "get_type", "m_cardslot.exists", "m_cardslot.get_lphaser_xoffs", "m_cardslot.read_cart", "m_cardslot.read_ram", "m_cardslot.write_cart", "m_cardslot.write_mapper", "m_cardslot.write_ram", "m_cartslot.exists", "m_cartslot.get_lphaser_xoffs", "m_cartslot.get_type", "m_cartslot.read_cart", "m_cartslot.read_ram", "m_cartslot.write_cart", "m_cartslot.write_mapper", "m_cartslot.write_ram", "m_main_scr.height", "m_main_scr.vpos", "m_port_ctrl1.in_r", "m_port_ctrl1.out_w", "m_port_ctrl2.in_r", "m_port_ctrl2.out_w", "m_port_rapid.found", "m_port_reset.found", "m_port_reset.read", "m_port_scope.read", "m_port_scope_binocular.read", "m_region_maincpu.base", "m_sgexpslot.is_readable", "m_sgexpslot.is_writeable", "m_sgexpslot.read", "m_sgexpslot.write", "m_smsexpslot.device_present", "m_smsexpslot.get_lphaser_xoffs", "m_smsexpslot.read", "m_smsexpslot.read_ram", "m_smsexpslot.write", "m_smsexpslot.write_mapper", "m_smsexpslot.write_ram", "m_vdp.hcount_latch", "m_vdp.hcount_latched", "m_vdp.hcount_read", "m_vdp.screen_update", "m_vdp.set_output_gain", "m_vdp.vcount_read", "m_ym.set_output_gain", "read", "read_cart", "read_ram", "rgb_t::black", "set_output_gain", "write", "write_cart", "write_mapper", "write_ram"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
