// GENERATED executable machine composition from src/mame/bally/mcr3.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'rampage');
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
            function method_mcrmono_control_port_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                members.m_mcr_cocktail_flip = ((((((data) >>> (6))) & (1))) & 0xff);
            }
            function method_rampage_ip4_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"], __L1 = __l["m_sounds_good.read"];
                let __t0, __t1;
                return (((__t0 = __deref_rampage_ip4_r(runtime, (__L0 ? __L0("MONO.IP4") : runtime.macro("ioport", "MONO.IP4"))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0("MONO.IP4") : runtime.macro("ioport", "MONO.IP4")), "read"))) | ((((__L1 ?? runtime.memberCall(members.m_sounds_good, "read", 0, undefined))()) << (7))));
            }
            function __deref_rampage_ip4_r(runtime, p) {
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
            function method_read(runtime) {
                const members = runtime.members;
                return (members.m_status ?? runtime.member("m_status"));
            }
            function method_rampage_op6_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sounds_good.reset_write"], __L1 = __l["m_sounds_good.write"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_sounds_good, "reset_write", 0, undefined))((((((~data)) >> (5))) & (1)));
                (__L1 ?? runtime.memberCall(members.m_sounds_good, "write", 0, undefined))(data);
            }
            function method_reset_write(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cpu.set_input_line"];
                (__L0 ?? runtime.memberCall(members.m_cpu, "set_input_line", 0, undefined))(-2, ((state) ? (1) : (0)));
            }
            function method_write(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.synchronize("synced_write", data);
            }
            function method_portb_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_pia.port_b_z_mask"], __L1 = __l["m_dac.write"];
                let __t0;
                data = ((data) & 0xff);
                let z_mask = (((__L0 ?? runtime.memberCall(members.m_pia, "port_b_z_mask", 0, undefined))()) & 0xff);
                members.m_dacval = (((((members.m_dacval ?? runtime.member("m_dacval"))) & (-4))) | (((data) >>> (6))));
                (__L1 ?? runtime.memberCall(members.m_dac, "write", 0, undefined))((members.m_dacval ?? runtime.member("m_dacval")));
                if ((((~z_mask)) & (16))) {
                    members.m_status = (((((members.m_status ?? runtime.member("m_status"))) & (-2))) | (((((data) >>> (4))) & (1))));
                }
                if ((((~z_mask)) & (32))) {
                    members.m_status = (((((members.m_status ?? runtime.member("m_status"))) & (-3))) | (((((data) >>> (4))) & (2))));
                }
            }
            function method_mcr_paletteram9_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_paletteram"), offset, data);
                (runtime.overrides["mcr_set_color"] ? runtime.overrides["mcr_set_color"](Math.trunc((offset) / (2)), ((data) | (((((offset) & (1))) << (8))))) : method_mcr_set_color(runtime, Math.trunc((offset) / (2)), ((data) | (((((offset) & (1))) << (8))))));
            }
            function method_mcr_set_color(runtime, index, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["pal3bit"], __L1 = __l["m_palette.set_pen_color"];
                (__L1 ?? runtime.memberCall(members.m_palette, "set_pen_color", 0, undefined))(index, (__L0 ? __L0(((data) >> (6))) : runtime.macro("pal3bit", ((data) >> (6)))), (__L0 ? __L0(((data) >> (0))) : runtime.macro("pal3bit", ((data) >> (0)))), (__L0 ? __L0(((data) >> (3))) : runtime.macro("pal3bit", ((data) >> (3)))));
            }
            function method_mcr3_videoram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_bg_tilemap.mark_tile_dirty"], __L1 = __l["mark_tile_dirty"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_videoram"), offset, data);
                (__L0 ?? runtime.memberCall(members.m_bg_tilemap, "mark_tile_dirty", 0, __L1))(Math.trunc((offset) / (2)));
            }
            function method_mcrmono_get_bg_tile_info(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["TILE_FLIPYX"], __L1 = __l["tileinfo.set"], __L2 = __l["set"];
                let data = ((((runtime.readIndex((members.m_videoram ?? runtime.member("m_videoram")), ((tile_index) * (2)))) | (((runtime.readIndex((members.m_videoram ?? runtime.member("m_videoram")), ((((tile_index) * (2))) + (1)))) << (8))))) | 0);
                let code = ((((((data) & (1023))) | (((((data) >> (4))) & (1024))))) | 0);
                let color = ((((((((data) >> (12))) & (3))) ^ (3))) | 0);
                (__L1 ?? runtime.memberCall(tileinfo, "set", 0, __L2))(0, code, color, (__L0 ? __L0(((data) >> (10))) : runtime.macro("TILE_FLIPYX", ((data) >> (10)))));
            }
            function method_mcr_interrupt(runtime, param) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ctc.trg2"], __L1 = __l["m_ctc.trg3"];
                let scanline = ((param) | 0);
                if (((((((scanline) === (0)) ? 1 : 0)) || ((((scanline) === (240)) ? 1 : 0))) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_ctc, "trg2", 0, undefined))(1);
                    (__L0 ?? runtime.memberCall(members.m_ctc, "trg2", 0, undefined))(0);
                }
                if ((((scanline) === (0)) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_ctc, "trg3", 0, undefined))(1);
                    (__L1 ?? runtime.memberCall(members.m_ctc, "trg3", 0, undefined))(0);
                }
            }
            function method_screen_update_mcr3(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_bg_tilemap.set_flip"], __L1 = __l["set_flip"], __L2 = __l["m_bg_tilemap.draw"], __L3 = __l["draw"];
                (__L0 ?? runtime.memberCall(members.m_bg_tilemap, "set_flip", 0, __L1))((((members.m_mcr_cocktail_flip ?? runtime.member("m_mcr_cocktail_flip"))) ? (3) : (0)));
                (__L2 ?? runtime.memberCall(members.m_bg_tilemap, "draw", 0, __L3))(screen, bitmap, cliprect, 0, 0);
                (runtime.overrides["mcr3_update_sprites"] ? runtime.overrides["mcr3_update_sprites"](screen, bitmap, cliprect, 3, 0, 0, 0, 1) : method_mcr3_update_sprites(runtime, screen, bitmap, cliprect, 3, 0, 0, 0, 1));
                return 0;
            }
            function method_mcr3_update_sprites(runtime, screen, bitmap, cliprect, color_mask, code_xor, dx, dy, interlaced) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.priority"], __L1 = __l["screen.priority"], __L2 = __l["priority"], __L3 = __l["m_gfxdecode.gfx"];
                let __t0, __t1, __t2, __t3, __t4;
                const h_m_spriteram = members.m_spriteram ?? runtime.member("m_spriteram");
                runtime.memberCall((__L0 ?? runtime.memberCall(members.m_screen, "priority", 0, undefined))(), "fill", 0, undefined)(1, cliprect);
                for (let offs = ((runtime.subtract(runtime.container(members.m_spriteram, "bytes"), 4)) | 0); (((offs) >= (0)) ? 1 : 0); offs = ((((offs) - (4))) | 0)) {
                    if (((Number(runtime.readIndex(h_m_spriteram, offs)) === Number(0)) ? 1 : 0)) {
                        continue;
                    }
                    let flags = ((runtime.readIndex(h_m_spriteram, ((offs) + (1)))) | 0);
                    let code = ((__add_mcr3_update_sprites(runtime, runtime.readIndex(h_m_spriteram, ((offs) + (2))), ((256) * (((((flags) >> (3))) & (1)))))) | 0);
                    let color = (((((~flags)) & (color_mask))) | 0);
                    let flipx = ((((flags) & (16))) | 0);
                    let flipy = ((((flags) & (32))) | 0);
                    let sx = ((((runtime.subtract(runtime.readIndex(h_m_spriteram, ((offs) + (3))), 3)) * (2))) | 0);
                    let sy = ((((241) - (runtime.readIndex(h_m_spriteram, offs)))) | 0);
                    if ((((interlaced) === (1)) ? 1 : 0)) {
                        sy = ((((sy) * (2))) | 0);
                    }
                    code = ((((code) ^ (code_xor))) | 0);
                    sx = ((((sx) + (dx))) | 0);
                    sy = ((((sy) + (dy))) | 0);
                    if ((((members.m_mcr_cocktail_flip ?? runtime.member("m_mcr_cocktail_flip"))) ? 0 : 1)) {
                        runtime.memberCall((__L3 ?? runtime.memberCall(members.m_gfxdecode, "gfx", 0, undefined))(1), "prio_transmask", 0, undefined)(bitmap, cliprect, code, color, flipx, flipy, sx, sy, (__L1 ?? runtime.memberCall(screen, "priority", 0, __L2))(), 0, 257);
                        runtime.memberCall((__L3 ?? runtime.memberCall(members.m_gfxdecode, "gfx", 0, undefined))(1), "prio_transmask", 0, undefined)(bitmap, cliprect, code, color, flipx, flipy, sx, sy, (__L1 ?? runtime.memberCall(screen, "priority", 0, __L2))(), 2, 65279);
                    }
                    else {
                        runtime.memberCall((__L3 ?? runtime.memberCall(members.m_gfxdecode, "gfx", 0, undefined))(1), "prio_transmask", 0, undefined)(bitmap, cliprect, code, color, ((flipx) ? 0 : 1), ((flipy) ? 0 : 1), ((480) - (sx)), ((452) - (sy)), (__L1 ?? runtime.memberCall(screen, "priority", 0, __L2))(), 0, 257);
                        runtime.memberCall((__L3 ?? runtime.memberCall(members.m_gfxdecode, "gfx", 0, undefined))(1), "prio_transmask", 0, undefined)(bitmap, cliprect, code, color, ((flipx) ? 0 : 1), ((flipy) ? 0 : 1), ((480) - (sx)), ((452) - (sy)), (__L1 ?? runtime.memberCall(screen, "priority", 0, __L2))(), 2, 65279);
                    }
                }
            }
            function __add_mcr3_update_sprites(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_porta_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_dac.write"];
                data = ((data) & 0xff);
                members.m_dacval = ((((data) << (2))) | ((((members.m_dacval ?? runtime.member("m_dacval"))) & (3))));
                (__L0 ?? runtime.memberCall(members.m_dac, "write", 0, undefined))((members.m_dacval ?? runtime.member("m_dacval")));
            }
            function method_irq_w(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_pia.irq_a_state"], __L1 = __l["m_pia.irq_b_state"], __L2 = __l["m_cpu.set_input_line"];
                let __t0, __t1;
                let combined_state = (((((__L0 ?? runtime.memberCall(members.m_pia, "irq_a_state", 0, undefined))()) | ((__L1 ?? runtime.memberCall(members.m_pia, "irq_b_state", 0, undefined))()))) | 0);
                (__L2 ?? runtime.memberCall(members.m_cpu, "set_input_line", 0, undefined))(4, ((combined_state) ? (1) : (0)));
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "mcrmono_control_port_w": method_mcrmono_control_port_w,
                "rampage_ip4_r": method_rampage_ip4_r,
                "read": method_read,
                "rampage_op6_w": method_rampage_op6_w,
                "reset_write": method_reset_write,
                "write": method_write,
                "portb_w": method_portb_w,
                "mcr_paletteram9_w": method_mcr_paletteram9_w,
                "mcr_set_color": method_mcr_set_color,
                "mcr3_videoram_w": method_mcr3_videoram_w,
                "mcrmono_get_bg_tile_info": method_mcrmono_get_bg_tile_info,
                "mcr_interrupt": method_mcr_interrupt,
                "screen_update_mcr3": method_screen_update_mcr3,
                "mcr3_update_sprites": method_mcr3_update_sprites,
                "porta_w": method_porta_w,
                "irq_w": method_irq_w
            };
            return __methodTable;
        })();
        return {
            "mcr3_state.mcrmono_control_port_w": methods["mcrmono_control_port_w"],
            "mcr3_state.rampage_ip4_r": methods["rampage_ip4_r"],
            "mcr3_state.rampage_op6_w": methods["rampage_op6_w"],
            "mcr3_state.mcr_paletteram9_w": methods["mcr_paletteram9_w"],
            "mcr3_state.mcr3_videoram_w": methods["mcr3_videoram_w"],
            "mcr3_state.mcrmono_get_bg_tile_info": methods["mcrmono_get_bg_tile_info"],
            "mcr3_state.mcr_interrupt": methods["mcr_interrupt"],
            "mcr3_state.screen_update_mcr3": methods["screen_update_mcr3"],
            "mcr3_state.mcr3_update_sprites": methods["mcr3_update_sprites"],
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
            function method_mcrmono_control_port_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                members.m_mcr_cocktail_flip = ((((((data) >>> (6))) & (1))) & 0xff);
            }
            function method_rampage_ip4_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"], __L1 = __l["m_sounds_good.read"];
                let __t0, __t1;
                return (((__t0 = __deref_rampage_ip4_r(runtime, (__L0 ? __L0("MONO.IP4") : runtime.macro("ioport", "MONO.IP4"))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0("MONO.IP4") : runtime.macro("ioport", "MONO.IP4")), "read"))) | ((((__L1 ?? runtime.memberCall(members.m_sounds_good, "read", 0, undefined))()) << (7))));
            }
            function __deref_rampage_ip4_r(runtime, p) {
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
            function method_read(runtime) {
                const members = runtime.members;
                return (members.m_status ?? runtime.member("m_status"));
            }
            function method_rampage_op6_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sounds_good.reset_write"], __L1 = __l["m_sounds_good.write"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_sounds_good, "reset_write", 0, undefined))((((((~data)) >> (5))) & (1)));
                (__L1 ?? runtime.memberCall(members.m_sounds_good, "write", 0, undefined))(data);
            }
            function method_reset_write(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cpu.set_input_line"];
                (__L0 ?? runtime.memberCall(members.m_cpu, "set_input_line", 0, undefined))(-2, ((state) ? (1) : (0)));
            }
            function method_write(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.synchronize("synced_write", data);
            }
            function method_portb_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_pia.port_b_z_mask"], __L1 = __l["m_dac.write"];
                let __t0;
                data = ((data) & 0xff);
                let z_mask = (((__L0 ?? runtime.memberCall(members.m_pia, "port_b_z_mask", 0, undefined))()) & 0xff);
                members.m_dacval = (((((members.m_dacval ?? runtime.member("m_dacval"))) & (-4))) | (((data) >>> (6))));
                (__L1 ?? runtime.memberCall(members.m_dac, "write", 0, undefined))((members.m_dacval ?? runtime.member("m_dacval")));
                if ((((~z_mask)) & (16))) {
                    members.m_status = (((((members.m_status ?? runtime.member("m_status"))) & (-2))) | (((((data) >>> (4))) & (1))));
                }
                if ((((~z_mask)) & (32))) {
                    members.m_status = (((((members.m_status ?? runtime.member("m_status"))) & (-3))) | (((((data) >>> (4))) & (2))));
                }
            }
            function method_mcr_paletteram9_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_paletteram"), offset, data);
                (runtime.overrides["mcr_set_color"] ? runtime.overrides["mcr_set_color"](Math.trunc((offset) / (2)), ((data) | (((((offset) & (1))) << (8))))) : method_mcr_set_color(runtime, Math.trunc((offset) / (2)), ((data) | (((((offset) & (1))) << (8))))));
            }
            function method_mcr_set_color(runtime, index, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["pal3bit"], __L1 = __l["m_palette.set_pen_color"];
                (__L1 ?? runtime.memberCall(members.m_palette, "set_pen_color", 0, undefined))(index, (__L0 ? __L0(((data) >> (6))) : runtime.macro("pal3bit", ((data) >> (6)))), (__L0 ? __L0(((data) >> (0))) : runtime.macro("pal3bit", ((data) >> (0)))), (__L0 ? __L0(((data) >> (3))) : runtime.macro("pal3bit", ((data) >> (3)))));
            }
            function method_mcr3_videoram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_bg_tilemap.mark_tile_dirty"], __L1 = __l["mark_tile_dirty"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_videoram"), offset, data);
                (__L0 ?? runtime.memberCall(members.m_bg_tilemap, "mark_tile_dirty", 0, __L1))(Math.trunc((offset) / (2)));
            }
            function method_porta_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_dac.write"];
                data = ((data) & 0xff);
                members.m_dacval = ((((data) << (2))) | ((((members.m_dacval ?? runtime.member("m_dacval"))) & (3))));
                (__L0 ?? runtime.memberCall(members.m_dac, "write", 0, undefined))((members.m_dacval ?? runtime.member("m_dacval")));
            }
            function method_irq_w(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_pia.irq_a_state"], __L1 = __l["m_pia.irq_b_state"], __L2 = __l["m_cpu.set_input_line"];
                let __t0, __t1;
                let combined_state = (((((__L0 ?? runtime.memberCall(members.m_pia, "irq_a_state", 0, undefined))()) | ((__L1 ?? runtime.memberCall(members.m_pia, "irq_b_state", 0, undefined))()))) | 0);
                (__L2 ?? runtime.memberCall(members.m_cpu, "set_input_line", 0, undefined))(4, ((combined_state) ? (1) : (0)));
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "mcrmono_control_port_w": method_mcrmono_control_port_w,
                "rampage_ip4_r": method_rampage_ip4_r,
                "read": method_read,
                "rampage_op6_w": method_rampage_op6_w,
                "reset_write": method_reset_write,
                "write": method_write,
                "portb_w": method_portb_w,
                "mcr_paletteram9_w": method_mcr_paletteram9_w,
                "mcr_set_color": method_mcr_set_color,
                "mcr3_videoram_w": method_mcr3_videoram_w,
                "porta_w": method_porta_w,
                "irq_w": method_irq_w
            };
            return __methodTable;
        })();
        return {
            "midway_sounds_good_device.read": methods["read"],
            "midway_sounds_good_device.reset_write": methods["reset_write"],
            "midway_sounds_good_device.write": methods["write"],
            "midway_sounds_good_device.portb_w": methods["portb_w"],
            "midway_sounds_good_device.porta_w": methods["porta_w"],
            "midway_sounds_good_device.irq_w": methods["irq_w"],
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
            function method_mcrmono_control_port_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                members.m_mcr_cocktail_flip = ((((((data) >>> (6))) & (1))) & 0xff);
            }
            function method_rampage_ip4_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"], __L1 = __l["m_sounds_good.read"];
                let __t0, __t1;
                return (((__t0 = __deref_rampage_ip4_r(runtime, (__L0 ? __L0("MONO.IP4") : runtime.macro("ioport", "MONO.IP4"))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0("MONO.IP4") : runtime.macro("ioport", "MONO.IP4")), "read"))) | ((((__L1 ?? runtime.memberCall(members.m_sounds_good, "read", 0, undefined))()) << (7))));
            }
            function __deref_rampage_ip4_r(runtime, p) {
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
            function method_read(runtime) {
                const members = runtime.members;
                return (members.m_status ?? runtime.member("m_status"));
            }
            function method_rampage_op6_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sounds_good.reset_write"], __L1 = __l["m_sounds_good.write"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_sounds_good, "reset_write", 0, undefined))((((((~data)) >> (5))) & (1)));
                (__L1 ?? runtime.memberCall(members.m_sounds_good, "write", 0, undefined))(data);
            }
            function method_reset_write(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_cpu.set_input_line"];
                (__L0 ?? runtime.memberCall(members.m_cpu, "set_input_line", 0, undefined))(-2, ((state) ? (1) : (0)));
            }
            function method_write(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.synchronize("synced_write", data);
            }
            function method_portb_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_pia.port_b_z_mask"], __L1 = __l["m_dac.write"];
                let __t0;
                data = ((data) & 0xff);
                let z_mask = (((__L0 ?? runtime.memberCall(members.m_pia, "port_b_z_mask", 0, undefined))()) & 0xff);
                members.m_dacval = (((((members.m_dacval ?? runtime.member("m_dacval"))) & (-4))) | (((data) >>> (6))));
                (__L1 ?? runtime.memberCall(members.m_dac, "write", 0, undefined))((members.m_dacval ?? runtime.member("m_dacval")));
                if ((((~z_mask)) & (16))) {
                    members.m_status = (((((members.m_status ?? runtime.member("m_status"))) & (-2))) | (((((data) >>> (4))) & (1))));
                }
                if ((((~z_mask)) & (32))) {
                    members.m_status = (((((members.m_status ?? runtime.member("m_status"))) & (-3))) | (((((data) >>> (4))) & (2))));
                }
            }
            function method_mcr_paletteram9_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_paletteram"), offset, data);
                (runtime.overrides["mcr_set_color"] ? runtime.overrides["mcr_set_color"](Math.trunc((offset) / (2)), ((data) | (((((offset) & (1))) << (8))))) : method_mcr_set_color(runtime, Math.trunc((offset) / (2)), ((data) | (((((offset) & (1))) << (8))))));
            }
            function method_mcr_set_color(runtime, index, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["pal3bit"], __L1 = __l["m_palette.set_pen_color"];
                (__L1 ?? runtime.memberCall(members.m_palette, "set_pen_color", 0, undefined))(index, (__L0 ? __L0(((data) >> (6))) : runtime.macro("pal3bit", ((data) >> (6)))), (__L0 ? __L0(((data) >> (0))) : runtime.macro("pal3bit", ((data) >> (0)))), (__L0 ? __L0(((data) >> (3))) : runtime.macro("pal3bit", ((data) >> (3)))));
            }
            function method_mcr3_videoram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_bg_tilemap.mark_tile_dirty"], __L1 = __l["mark_tile_dirty"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_videoram"), offset, data);
                (__L0 ?? runtime.memberCall(members.m_bg_tilemap, "mark_tile_dirty", 0, __L1))(Math.trunc((offset) / (2)));
            }
            function method_porta_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_dac.write"];
                data = ((data) & 0xff);
                members.m_dacval = ((((data) << (2))) | ((((members.m_dacval ?? runtime.member("m_dacval"))) & (3))));
                (__L0 ?? runtime.memberCall(members.m_dac, "write", 0, undefined))((members.m_dacval ?? runtime.member("m_dacval")));
            }
            function method_irq_w(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_pia.irq_a_state"], __L1 = __l["m_pia.irq_b_state"], __L2 = __l["m_cpu.set_input_line"];
                let __t0, __t1;
                let combined_state = (((((__L0 ?? runtime.memberCall(members.m_pia, "irq_a_state", 0, undefined))()) | ((__L1 ?? runtime.memberCall(members.m_pia, "irq_b_state", 0, undefined))()))) | 0);
                (__L2 ?? runtime.memberCall(members.m_cpu, "set_input_line", 0, undefined))(4, ((combined_state) ? (1) : (0)));
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "mcrmono_control_port_w": method_mcrmono_control_port_w,
                "rampage_ip4_r": method_rampage_ip4_r,
                "read": method_read,
                "rampage_op6_w": method_rampage_op6_w,
                "reset_write": method_reset_write,
                "write": method_write,
                "portb_w": method_portb_w,
                "mcr_paletteram9_w": method_mcr_paletteram9_w,
                "mcr_set_color": method_mcr_set_color,
                "mcr3_videoram_w": method_mcr3_videoram_w,
                "porta_w": method_porta_w,
                "irq_w": method_irq_w
            };
            return __methodTable;
        })();
        return {
            "mcr_state.mcr_set_color": methods["mcr_set_color"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["TILE_FLIPYX", "draw", "ioport", "m_bg_tilemap.draw", "m_bg_tilemap.mark_tile_dirty", "m_bg_tilemap.set_flip", "m_cpu.set_input_line", "m_ctc.trg2", "m_ctc.trg3", "m_dac.write", "m_gfxdecode.gfx", "m_palette.set_pen_color", "m_pia.irq_a_state", "m_pia.irq_b_state", "m_pia.port_b_z_mask", "m_screen.priority", "m_sounds_good.read", "m_sounds_good.reset_write", "m_sounds_good.write", "mark_tile_dirty", "pal3bit", "priority", "screen.priority", "set", "set_flip", "tileinfo.set"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
