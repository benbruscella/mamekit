// GENERATED executable machine composition from src/mame/nintendo/popeye.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'popeye');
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
            function method_popeye_videoram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_fg_tilemap.mark_tile_dirty"], __L1 = __l["mark_tile_dirty"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_videoram"), offset, data);
                (__L0 ?? runtime.memberCall(members.m_fg_tilemap, "mark_tile_dirty", 0, __L1))(offset);
            }
            function method_popeye_colorram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_fg_tilemap.mark_tile_dirty"], __L1 = __l["mark_tile_dirty"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_colorram"), offset, data);
                (__L0 ?? runtime.memberCall(members.m_fg_tilemap, "mark_tile_dirty", 0, __L1))(offset);
            }
            function method_background_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                let shift = (((((((offset) >>> (12)) & 1)) ? (4) : (0))) | 0);
                offset = (((offset) >>> (0)) & ((1 << (12)) - 1));
                runtime.writeIndex(runtime.writableMember("m_background_ram"), offset, ((((runtime.readIndex((members.m_background_ram ?? runtime.member("m_background_ram")), offset)) & ((~((15) << (shift)))))) | (((((data) & (15))) << (shift)))));
            }
            function method_protection_r(runtime, offset) {
                const members = runtime.members;
                if ((((offset) === (0)) ? 1 : 0)) {
                    return (((((((members.m_prot1 ?? runtime.member("m_prot1"))) << ((members.m_prot_shift ?? runtime.member("m_prot_shift"))))) | (__shr_protection_r(runtime, (members.m_prot0 ?? runtime.member("m_prot0")), ((8) - ((members.m_prot_shift ?? runtime.member("m_prot_shift")))))))) & (255));
                }
                else {
                    return 0;
                }
            }
            function __shr_protection_r(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_protection_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                if ((((offset) === (0)) ? 1 : 0)) {
                    members.m_prot_shift = ((((data) & (7))) & 0xff);
                }
                else {
                    members.m_prot0 = (((members.m_prot1 ?? runtime.member("m_prot1"))) & 0xff);
                    members.m_prot1 = ((data) & 0xff);
                }
            }
            function method_get_fg_tile_info(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["tileinfo.set"], __L1 = __l["set"];
                let code = ((runtime.readIndex((members.m_videoram ?? runtime.member("m_videoram")), tile_index)) | 0);
                let color = ((((runtime.readIndex((members.m_colorram ?? runtime.member("m_colorram")), tile_index)) & (15))) | 0);
                (__L0 ?? runtime.memberCall(tileinfo, "set", 0, __L1))(0, code, color, 0);
            }
            function method_refresh_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["tnx1_state::refresh_w__base"];
                data = ((data) & 0xff);
                (__L0 ? __L0(offset, data) : runtime.macro("tnx1_state::refresh_w__base", offset, data));
                members.m_watchdog_enabled = (((((((((offset) >>> (9))) & (1))) !== (0)) ? 1 : 0)) ? 1 : 0);
            }
            function method_screen_update(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_io_mconf.read"], __L1 = __l["read"], __L2 = __l["m_fg_tilemap.draw"], __L3 = __l["draw"], __L4 = __l["bm.pix"], __L5 = __l["pix"], __L6 = __l["bm_last.pix"];
                let __t0, __t1;
                const h_m_bitmap = members.m_bitmap ?? runtime.member("m_bitmap");
                let ilmode = (__L0 ?? runtime.memberCall(members.m_io_mconf, "read", 0, __L1))();
                let bm = ((((((__t1 = ilmode) == null ? 0 : Number(__t1)) === 0) ? 1 : 0)) ? (bitmap) : (runtime.readIndex(h_m_bitmap, (members.m_field ?? runtime.member("m_field")))));
                (runtime.overrides["update_palette"] ? runtime.overrides["update_palette"]() : method_update_palette(runtime));
                (runtime.overrides["draw_background"] ? runtime.overrides["draw_background"](bm, cliprect) : method_draw_background(runtime, bm, cliprect));
                (runtime.overrides["draw_sprites"] ? runtime.overrides["draw_sprites"](bm, cliprect) : method_draw_sprites(runtime, bm, cliprect));
                (__L2 ?? runtime.memberCall(members.m_fg_tilemap, "draw", 0, __L3))(screen, bm, cliprect, 0, 0);
                if (((Number(ilmode) === Number(1)) ? 1 : 0)) {
                    for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                        if (((Number(((y) & (1))) === Number((members.m_field ?? runtime.member("m_field")))) ? 1 : 0)) {
                            for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                bitmap["pix="](y, x, 0);
                            }
                        }
                        else {
                            for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                bitmap["pix="](y, x, (__L4 ?? runtime.memberCall(bm, "pix", 0, __L5))(y, x));
                            }
                        }
                    }
                }
                else {
                    if (((Number(ilmode) === Number(2)) ? 1 : 0)) {
                        for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                            let bm_last = runtime.readIndex(h_m_bitmap, (((members.m_field ?? runtime.member("m_field"))) ^ (1)));
                            if (((Number(((y) & (1))) === Number((members.m_field ?? runtime.member("m_field")))) ? 1 : 0)) {
                                for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                    bitmap["pix="](y, x, (__L6 ?? runtime.memberCall(bm_last, "pix", 0, __L5))(y, x));
                                }
                            }
                            else {
                                for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                    bitmap["pix="](y, x, (__L4 ?? runtime.memberCall(bm, "pix", 0, __L5))(y, x));
                                }
                            }
                        }
                    }
                }
                return 0;
            }
            function method_update_palette(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_palette.set_pen_colors"], __L1 = __l["m_palette.set_pen_color"], __L2 = __l["rgb_t"];
                const h_m_color_prom = members.m_color_prom ?? runtime.member("m_color_prom");
                const h_mb7051_decode_info = members.mb7051_decode_info ?? runtime.member("mb7051_decode_info");
                const h_txt_mb7051_net_info = members.txt_mb7051_net_info ?? runtime.member("txt_mb7051_net_info");
                const h_mb7052_decode_info = members.mb7052_decode_info ?? runtime.member("mb7052_decode_info");
                const h_obj_mb7052_net_info = members.obj_mb7052_net_info ?? runtime.member("obj_mb7052_net_info");
                if ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) ^ ((members.m_palette_bank_cache ?? runtime.member("m_palette_bank_cache"))))) & (8))) {
                    let color_prom = __addr_update_palette(runtime, h_m_color_prom, ((16) * ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) & (8))) >>> (3)))));
                    let rgb = [];
                    (runtime.overrides["compute_res_net_all"] ? runtime.overrides["compute_res_net_all"](rgb, color_prom, h_mb7051_decode_info, (runtime.overrides["bak_mb7051_net_info"] ? runtime.overrides["bak_mb7051_net_info"]() : method_bak_mb7051_net_info(runtime))) : method_compute_res_net_all(runtime, rgb, color_prom, h_mb7051_decode_info, (runtime.overrides["bak_mb7051_net_info"] ? runtime.overrides["bak_mb7051_net_info"]() : method_bak_mb7051_net_info(runtime))));
                    (__L0 ?? runtime.memberCall(members.m_palette, "set_pen_colors", 0, undefined))(0, rgb);
                }
                if ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) ^ ((members.m_palette_bank_cache ?? runtime.member("m_palette_bank_cache"))))) & (8))) {
                    let color_prom = __addr_update_palette(runtime, __addr_update_palette(runtime, h_m_color_prom, 32), ((16) * ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) & (8))) >>> (3)))));
                    for (let i = ((0) | 0); (((i) < (16)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        let r = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"](((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 0)) & (7)), 0, h_txt_mb7051_net_info) : method_compute_res_net(runtime, ((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 0)) & (7)), 0, h_txt_mb7051_net_info))) | 0);
                        let g = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"](((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 3)) & (7)), 1, h_txt_mb7051_net_info) : method_compute_res_net(runtime, ((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 3)) & (7)), 1, h_txt_mb7051_net_info))) | 0);
                        let b = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"](((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 6)) & (3)), 2, h_txt_mb7051_net_info) : method_compute_res_net(runtime, ((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 6)) & (3)), 2, h_txt_mb7051_net_info))) | 0);
                        (__L1 ?? runtime.memberCall(members.m_palette, "set_pen_color", 0, undefined))(((((16) + (((2) * (i))))) + (0)), 4278190080);
                        (__L1 ?? runtime.memberCall(members.m_palette, "set_pen_color", 0, undefined))(((((16) + (((2) * (i))))) + (1)), (__L2 ? __L2(r, g, b) : runtime.macro("rgb_t", r, g, b)));
                    }
                }
                if ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) ^ ((members.m_palette_bank_cache ?? runtime.member("m_palette_bank_cache"))))) & (7))) {
                    let color_prom = __addr_update_palette(runtime, (members.m_color_prom_spr ?? runtime.member("m_color_prom_spr")), ((32) * ((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) & (7)))));
                    let rgb = [];
                    (runtime.overrides["compute_res_net_all"] ? runtime.overrides["compute_res_net_all"](rgb, color_prom, h_mb7052_decode_info, h_obj_mb7052_net_info) : method_compute_res_net_all(runtime, rgb, color_prom, h_mb7052_decode_info, h_obj_mb7052_net_info));
                    (__L0 ?? runtime.memberCall(members.m_palette, "set_pen_colors", 0, undefined))(48, rgb);
                }
                members.m_palette_bank_cache = (((members.m_palette_bank ?? runtime.member("m_palette_bank"))) & 0xff);
            }
            function __shr_update_palette(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function __addr_update_palette(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_compute_res_net_all(runtime, rgb, prom, rdi, di) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["rgb_t"];
                let __t0, __t1, __t2, __t3, __t4;
                (rgb = runtime.resize(rgb, __add_compute_res_net_all(runtime, runtime.subtract(rdi.end, rdi.start), 1)));
                for (let i = ((rdi.start) | 0); ((Number(i) <= Number(rdi.end)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let t = [0, 0, 0];
                    for (let j = ((0) | 0); ((Number(j) < Number(rdi.numcomp)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                        for (let k = ((0) | 0); (((k) < (3)) ? 1 : 0); k = ((((k) + (1))) | 0)) {
                            let s = (((__t0 = rdi.shift, __t0 !== null && typeof __t0 === 'object' && __t0.generatedPointer === true && __t0.path === undefined && __t0.target === undefined && (ArrayBuffer.isView(__t0.source) || Array.isArray(__t0.source)) ? (__t0.source[__t0.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t0) ? (__t0[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t0, ((((3) * (j))) + (k))))) | 0);
                            if ((((s) > (0)) ? 1 : 0)) {
                                t[k] = (((t[k] ?? 0)) | (((__shr_compute_res_net_all(runtime, runtime.readIndex(prom, __add_compute_res_net_all(runtime, i, (__t1 = rdi.offset, __t1 !== null && typeof __t1 === 'object' && __t1.generatedPointer === true && __t1.path === undefined && __t1.target === undefined && (ArrayBuffer.isView(__t1.source) || Array.isArray(__t1.source)) ? (__t1.source[__t1.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t1) ? (__t1[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t1, ((((3) * (j))) + (k)))))), s)) & ((__t2 = rdi.mask, __t2 !== null && typeof __t2 === 'object' && __t2.generatedPointer === true && __t2.path === undefined && __t2.target === undefined && (ArrayBuffer.isView(__t2.source) || Array.isArray(__t2.source)) ? (__t2.source[__t2.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t2) ? (__t2[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t2, ((((3) * (j))) + (k))))))));
                            }
                            else {
                                t[k] = (((t[k] ?? 0)) | (((((runtime.readIndex(prom, __add_compute_res_net_all(runtime, i, (__t3 = rdi.offset, __t3 !== null && typeof __t3 === 'object' && __t3.generatedPointer === true && __t3.path === undefined && __t3.target === undefined && (ArrayBuffer.isView(__t3.source) || Array.isArray(__t3.source)) ? (__t3.source[__t3.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t3) ? (__t3[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t3, ((((3) * (j))) + (k))))))) << (((0) - (s))))) & ((__t4 = rdi.mask, __t4 !== null && typeof __t4 === 'object' && __t4.generatedPointer === true && __t4.path === undefined && __t4.target === undefined && (ArrayBuffer.isView(__t4.source) || Array.isArray(__t4.source)) ? (__t4.source[__t4.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t4) ? (__t4[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t4, ((((3) * (j))) + (k))))))));
                            }
                        }
                    }
                    let r = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"]((t[0] ?? 0), 0, di) : method_compute_res_net(runtime, (t[0] ?? 0), 0, di))) & 0xff);
                    let g = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"]((t[1] ?? 0), 1, di) : method_compute_res_net(runtime, (t[1] ?? 0), 1, di))) & 0xff);
                    let b = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"]((t[2] ?? 0), 2, di) : method_compute_res_net(runtime, (t[2] ?? 0), 2, di))) & 0xff);
                    runtime.writeIndex(rgb, ((i) - (rdi.start)), (__L0 ? __L0(r, g, b) : runtime.macro("rgb_t", r, g, b)));
                }
            }
            function __add_compute_res_net_all(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_compute_res_net_all(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_compute_res_net(runtime, inputs, channel, di) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["fatalerror"];
                let __t0, __t1, __t2, __t3, __t4, __t5, __t6, __t7, __t8, __t9, __t10, __t11, __t12, __t13, __t14, __t15, __t16, __t17, __t18, __t19, __t20, __t21, __t22, __t23, __t24, __t25, __t26, __t27;
                let rTotal = 0;
                let v = 0;
                let vBias = (__t0 = di.rgb, __t0 !== null && typeof __t0 === 'object' && __t0.generatedPointer === true && __t0.path === undefined && __t0.target === undefined && (ArrayBuffer.isView(__t0.source) || Array.isArray(__t0.source)) ? (__t0.source[__t0.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t0) ? (__t0[channel] ?? 0) : runtime.readIndex(__t0, channel)).vBias;
                let vOH = di.vOH;
                let vOL = di.vOL;
                let minout = (__t1 = di.rgb, __t1 !== null && typeof __t1 === 'object' && __t1.generatedPointer === true && __t1.path === undefined && __t1.target === undefined && (ArrayBuffer.isView(__t1.source) || Array.isArray(__t1.source)) ? (__t1.source[__t1.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t1) ? (__t1[channel] ?? 0) : runtime.readIndex(__t1, channel)).minout;
                let cut = (__t2 = di.rgb, __t2 !== null && typeof __t2 === 'object' && __t2.generatedPointer === true && __t2.path === undefined && __t2.target === undefined && (ArrayBuffer.isView(__t2.source) || Array.isArray(__t2.source)) ? (__t2.source[__t2.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t2) ? (__t2[channel] ?? 0) : runtime.readIndex(__t2, channel)).cut;
                let vcc = di.vcc;
                let ttlHRes = 0;
                let rGnd = (__t3 = di.rgb, __t3 !== null && typeof __t3 === 'object' && __t3.generatedPointer === true && __t3.path === undefined && __t3.target === undefined && (ArrayBuffer.isView(__t3.source) || Array.isArray(__t3.source)) ? (__t3.source[__t3.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t3) ? (__t3[channel] ?? 0) : runtime.readIndex(__t3, channel)).rGnd;
                let OpenCol = ((di.OpenCol) & 0xff);
                switch (((di.options) & (7))) {
                    case 0:
                        {
                            break;
                        }
                    case 1:
                        {
                            minout = 0;
                            cut = 0;
                            break;
                        }
                    case 2:
                        {
                            minout = 0.9;
                            cut = 0;
                            break;
                        }
                    case 3:
                        {
                            minout = 0;
                            cut = 0.7;
                            break;
                        }
                    case 4:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown amplifier type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown amplifier type\n"));
                        }
                }
                switch (((di.options) & (8))) {
                    case 0:
                        {
                            vcc = 5;
                            break;
                        }
                    case 8:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown vcc type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown vcc type\n"));
                        }
                }
                switch (((di.options) & (48))) {
                    case 0:
                        {
                            break;
                        }
                    case 16:
                        {
                            vBias = 5;
                            break;
                        }
                    case 32:
                        {
                            vBias = 4;
                            break;
                        }
                    case 48:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown vcc type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown vcc type\n"));
                        }
                }
                switch (((di.options) & (768))) {
                    case 0:
                        {
                            OpenCol = ((1) & 0xff);
                            vOL = 0.05;
                            break;
                        }
                    case 256:
                        {
                            vOL = 0;
                            vOH = vcc;
                            OpenCol = ((0) & 0xff);
                            break;
                        }
                    case 512:
                        {
                            vOL = 0.05;
                            vOH = 4;
                            ttlHRes = 50;
                            OpenCol = ((0) & 0xff);
                            break;
                        }
                    case 768:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown vin type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown vin type\n"));
                        }
                }
                switch ((((__t4 = di.rgb, __t4 !== null && typeof __t4 === 'object' && __t4.generatedPointer === true && __t4.path === undefined && __t4.target === undefined && (ArrayBuffer.isView(__t4.source) || Array.isArray(__t4.source)) ? (__t4.source[__t4.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t4) ? (__t4[channel] ?? 0) : runtime.readIndex(__t4, channel)).options) & (7))) {
                    case 0:
                        {
                            break;
                        }
                    case 1:
                        {
                            minout = 0;
                            cut = 0;
                            break;
                        }
                    case 2:
                        {
                            minout = 0.7;
                            cut = 0;
                            break;
                        }
                    case 3:
                        {
                            minout = 0;
                            cut = 0.7;
                            break;
                        }
                    case 4:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown amplifier type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown amplifier type\n"));
                        }
                }
                switch ((((__t5 = di.rgb, __t5 !== null && typeof __t5 === 'object' && __t5.generatedPointer === true && __t5.path === undefined && __t5.target === undefined && (ArrayBuffer.isView(__t5.source) || Array.isArray(__t5.source)) ? (__t5.source[__t5.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t5) ? (__t5[channel] ?? 0) : runtime.readIndex(__t5, channel)).options) & (48))) {
                    case 0:
                        {
                            break;
                        }
                    case 16:
                        {
                            vBias = 5;
                            break;
                        }
                    case 32:
                        {
                            vBias = 4;
                            break;
                        }
                    case 48:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown vcc type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown vcc type\n"));
                        }
                }
                switch (((di.options) & (12288))) {
                    case 4096:
                    case 8192:
                        {
                            break;
                        }
                    case 12288:
                        {
                            if ((((rGnd) !== (0)) ? 1 : 0)) {
                                rGnd = ((((rGnd) * (5600))) / (((rGnd) + (5600))));
                            }
                            else {
                                rGnd = 5600;
                            }
                            break;
                        }
                }
                for (let i = ((0) | 0); ((Number(i) < Number((__t6 = di.rgb, __t6 !== null && typeof __t6 === 'object' && __t6.generatedPointer === true && __t6.path === undefined && __t6.target === undefined && (ArrayBuffer.isView(__t6.source) || Array.isArray(__t6.source)) ? (__t6.source[__t6.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t6) ? (__t6[channel] ?? 0) : runtime.readIndex(__t6, channel)).num)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let level = ((((((inputs) >> (i))) & (1))) | 0);
                    if ((((((Number((__t8 = (__t7 = di.rgb, __t7 !== null && typeof __t7 === 'object' && __t7.generatedPointer === true && __t7.path === undefined && __t7.target === undefined && (ArrayBuffer.isView(__t7.source) || Array.isArray(__t7.source)) ? (__t7.source[__t7.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t7) ? (__t7[channel] ?? 0) : runtime.readIndex(__t7, channel)).R, __t8 !== null && typeof __t8 === 'object' && __t8.generatedPointer === true && __t8.path === undefined && __t8.target === undefined && (ArrayBuffer.isView(__t8.source) || Array.isArray(__t8.source)) ? (__t8.source[__t8.offset + (i)] ?? 0) : ArrayBuffer.isView(__t8) ? (__t8[i] ?? 0) : runtime.readIndex(__t8, i))) !== Number(0)) ? 1 : 0)) && (((level) ? 0 : 1))) ? 1 : 0)) {
                        if (OpenCol) {
                            rTotal = ((rTotal) + (((1) / ((__t10 = (__t9 = di.rgb, __t9 !== null && typeof __t9 === 'object' && __t9.generatedPointer === true && __t9.path === undefined && __t9.target === undefined && (ArrayBuffer.isView(__t9.source) || Array.isArray(__t9.source)) ? (__t9.source[__t9.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t9) ? (__t9[channel] ?? 0) : runtime.readIndex(__t9, channel)).R, __t10 !== null && typeof __t10 === 'object' && __t10.generatedPointer === true && __t10.path === undefined && __t10.target === undefined && (ArrayBuffer.isView(__t10.source) || Array.isArray(__t10.source)) ? (__t10.source[__t10.offset + (i)] ?? 0) : ArrayBuffer.isView(__t10) ? (__t10[i] ?? 0) : runtime.readIndex(__t10, i))))));
                            v = ((v) + (((vOL) / ((__t12 = (__t11 = di.rgb, __t11 !== null && typeof __t11 === 'object' && __t11.generatedPointer === true && __t11.path === undefined && __t11.target === undefined && (ArrayBuffer.isView(__t11.source) || Array.isArray(__t11.source)) ? (__t11.source[__t11.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t11) ? (__t11[channel] ?? 0) : runtime.readIndex(__t11, channel)).R, __t12 !== null && typeof __t12 === 'object' && __t12.generatedPointer === true && __t12.path === undefined && __t12.target === undefined && (ArrayBuffer.isView(__t12.source) || Array.isArray(__t12.source)) ? (__t12.source[__t12.offset + (i)] ?? 0) : ArrayBuffer.isView(__t12) ? (__t12[i] ?? 0) : runtime.readIndex(__t12, i))))));
                        }
                        else {
                            rTotal = ((rTotal) + (((1) / ((__t14 = (__t13 = di.rgb, __t13 !== null && typeof __t13 === 'object' && __t13.generatedPointer === true && __t13.path === undefined && __t13.target === undefined && (ArrayBuffer.isView(__t13.source) || Array.isArray(__t13.source)) ? (__t13.source[__t13.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t13) ? (__t13[channel] ?? 0) : runtime.readIndex(__t13, channel)).R, __t14 !== null && typeof __t14 === 'object' && __t14.generatedPointer === true && __t14.path === undefined && __t14.target === undefined && (ArrayBuffer.isView(__t14.source) || Array.isArray(__t14.source)) ? (__t14.source[__t14.offset + (i)] ?? 0) : ArrayBuffer.isView(__t14) ? (__t14[i] ?? 0) : runtime.readIndex(__t14, i))))));
                            v = ((v) + (((vOL) / ((__t16 = (__t15 = di.rgb, __t15 !== null && typeof __t15 === 'object' && __t15.generatedPointer === true && __t15.path === undefined && __t15.target === undefined && (ArrayBuffer.isView(__t15.source) || Array.isArray(__t15.source)) ? (__t15.source[__t15.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t15) ? (__t15[channel] ?? 0) : runtime.readIndex(__t15, channel)).R, __t16 !== null && typeof __t16 === 'object' && __t16.generatedPointer === true && __t16.path === undefined && __t16.target === undefined && (ArrayBuffer.isView(__t16.source) || Array.isArray(__t16.source)) ? (__t16.source[__t16.offset + (i)] ?? 0) : ArrayBuffer.isView(__t16) ? (__t16[i] ?? 0) : runtime.readIndex(__t16, i))))));
                        }
                    }
                }
                if (((((__t18 = (__t17 = di.rgb, __t17 !== null && typeof __t17 === 'object' && __t17.generatedPointer === true && __t17.path === undefined && __t17.target === undefined && (ArrayBuffer.isView(__t17.source) || Array.isArray(__t17.source)) ? (__t17.source[__t17.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t17) ? (__t17[channel] ?? 0) : runtime.readIndex(__t17, channel)).rBias) == null ? 0 : Number(__t18)) !== 0) ? 1 : 0)) {
                    rTotal = ((rTotal) + (((1) / ((__t19 = di.rgb, __t19 !== null && typeof __t19 === 'object' && __t19.generatedPointer === true && __t19.path === undefined && __t19.target === undefined && (ArrayBuffer.isView(__t19.source) || Array.isArray(__t19.source)) ? (__t19.source[__t19.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t19) ? (__t19[channel] ?? 0) : runtime.readIndex(__t19, channel)).rBias))));
                    v = ((v) + (((vBias) / ((__t20 = di.rgb, __t20 !== null && typeof __t20 === 'object' && __t20.generatedPointer === true && __t20.path === undefined && __t20.target === undefined && (ArrayBuffer.isView(__t20.source) || Array.isArray(__t20.source)) ? (__t20.source[__t20.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t20) ? (__t20[channel] ?? 0) : runtime.readIndex(__t20, channel)).rBias))));
                }
                if ((((rGnd) !== (0)) ? 1 : 0)) {
                    rTotal = ((rTotal) + (((1) / (rGnd))));
                }
                if (((Number(((di.options) & (768))) === Number(512)) ? 1 : 0)) {
                    if ((((((v) / (rTotal))) > (vOH)) ? 1 : 0)) {
                        OpenCol = ((1) & 0xff);
                    }
                }
                for (let i = ((0) | 0); ((Number(i) < Number((__t21 = di.rgb, __t21 !== null && typeof __t21 === 'object' && __t21.generatedPointer === true && __t21.path === undefined && __t21.target === undefined && (ArrayBuffer.isView(__t21.source) || Array.isArray(__t21.source)) ? (__t21.source[__t21.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t21) ? (__t21[channel] ?? 0) : runtime.readIndex(__t21, channel)).num)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let level = ((((((inputs) >> (i))) & (1))) | 0);
                    if ((((((Number((__t23 = (__t22 = di.rgb, __t22 !== null && typeof __t22 === 'object' && __t22.generatedPointer === true && __t22.path === undefined && __t22.target === undefined && (ArrayBuffer.isView(__t22.source) || Array.isArray(__t22.source)) ? (__t22.source[__t22.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t22) ? (__t22[channel] ?? 0) : runtime.readIndex(__t22, channel)).R, __t23 !== null && typeof __t23 === 'object' && __t23.generatedPointer === true && __t23.path === undefined && __t23.target === undefined && (ArrayBuffer.isView(__t23.source) || Array.isArray(__t23.source)) ? (__t23.source[__t23.offset + (i)] ?? 0) : ArrayBuffer.isView(__t23) ? (__t23[i] ?? 0) : runtime.readIndex(__t23, i))) !== Number(0)) ? 1 : 0)) && (level)) ? 1 : 0)) {
                        if (OpenCol) {
                            rTotal = ((rTotal) + (0));
                            v = ((v) + (0));
                        }
                        else {
                            rTotal = ((rTotal) + (((1) / (__add_compute_res_net(runtime, (__t25 = (__t24 = di.rgb, __t24 !== null && typeof __t24 === 'object' && __t24.generatedPointer === true && __t24.path === undefined && __t24.target === undefined && (ArrayBuffer.isView(__t24.source) || Array.isArray(__t24.source)) ? (__t24.source[__t24.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t24) ? (__t24[channel] ?? 0) : runtime.readIndex(__t24, channel)).R, __t25 !== null && typeof __t25 === 'object' && __t25.generatedPointer === true && __t25.path === undefined && __t25.target === undefined && (ArrayBuffer.isView(__t25.source) || Array.isArray(__t25.source)) ? (__t25.source[__t25.offset + (i)] ?? 0) : ArrayBuffer.isView(__t25) ? (__t25[i] ?? 0) : runtime.readIndex(__t25, i)), ttlHRes)))));
                            v = ((v) + (((vOH) / (__add_compute_res_net(runtime, (__t27 = (__t26 = di.rgb, __t26 !== null && typeof __t26 === 'object' && __t26.generatedPointer === true && __t26.path === undefined && __t26.target === undefined && (ArrayBuffer.isView(__t26.source) || Array.isArray(__t26.source)) ? (__t26.source[__t26.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t26) ? (__t26[channel] ?? 0) : runtime.readIndex(__t26, channel)).R, __t27 !== null && typeof __t27 === 'object' && __t27.generatedPointer === true && __t27.path === undefined && __t27.target === undefined && (ArrayBuffer.isView(__t27.source) || Array.isArray(__t27.source)) ? (__t27.source[__t27.offset + (i)] ?? 0) : ArrayBuffer.isView(__t27) ? (__t27[i] ?? 0) : runtime.readIndex(__t27, i)), ttlHRes)))));
                        }
                    }
                }
                rTotal = ((1) / (rTotal));
                v = ((v) * (rTotal));
                v = cppMax(+(minout), +(((v) - (cut))));
                switch (((di.options) & (12288))) {
                    case 4096:
                        {
                            v = ((vcc) - (v));
                            break;
                        }
                    case 8192:
                        {
                            v = ((vcc) - (v));
                            v = cppMax(+(0), +(((v) - (0.7))));
                            v = cppMin(+(v), +(((vcc) - (((2) * (0.7))))));
                            v = ((v) / (((vcc) - (1.4))));
                            v = ((v) * (vcc));
                            break;
                        }
                    case 12288:
                        {
                            break;
                        }
                }
                return ((((((((v) * (255))) / (vcc))) + (0.4))) | 0);
            }
            function __add_compute_res_net(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_bak_mb7051_net_info(runtime) {
                const members = runtime.members;
                const h_tnx1_bak_mb7051_net_info = members.tnx1_bak_mb7051_net_info ?? runtime.member("tnx1_bak_mb7051_net_info");
                return h_tnx1_bak_mb7051_net_info;
            }
            function method_draw_background(runtime, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["flip_screen"];
                const h_m_background_scroll = members.m_background_scroll ?? runtime.member("m_background_scroll");
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let rovi = ((__add_draw_background(runtime, (((__L0 ? __L0() : runtime.macro("flip_screen"))) ? (((Math.trunc((y) / (2))) ^ (255))) : (Math.trunc((y) / (2)))), runtime.readIndex(h_m_background_scroll, 1))) & 0xffff);
                    for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                        let roh = ((__add_draw_background(runtime, ((56) + (Math.trunc((x) / (2)))), runtime.readIndex(h_m_background_scroll, 0))) & 0xff);
                        let shift = (((((((rovi) >>> (7)) & 1)) ? (4) : (0))) | 0);
                        bitmap["pix="](y, x, ((__shr_draw_background(runtime, runtime.readIndex((members.m_background_ram ?? runtime.member("m_background_ram")), (((((rovi) >>> (8)) & 1)) ? ((((((((rovi) >>> (1)) & ((1 << (6)) - 1))) << (6))) | ((((roh) >>> (2)) & ((1 << (6)) - 1))))) : (0))), shift)) & (15)));
                    }
                }
            }
            function __add_draw_background(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_draw_background(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_draw_sprites(runtime, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sprite_bitmap.fill"], __L1 = __l["fill"], __L2 = __l["STRUCT_ARRAY"], __L3 = __l["flip_screen"], __L4 = __l["m_gfxdecode.gfx"], __L5 = __l["gfx.colorbase"], __L6 = __l["colorbase"], __L7 = __l["gfx.granularity"], __L8 = __l["granularity"], __L9 = __l["gfx.colors"], __L10 = __l["colors"], __L11 = __l["gfx.elements"], __L12 = __l["elements"], __L13 = __l["gfx.get_data"], __L14 = __l["get_data"], __L15 = __l["gfx.rowbytes"], __L16 = __l["rowbytes"], __L17 = __l["copybitmap_trans"];
                let __t0, __t1, __t2, __t3, __t4, __t5;
                const h_m_palette = members.m_palette ?? runtime.member("m_palette");
                (__L0 ?? runtime.memberCall(members.m_sprite_bitmap, "fill", 0, __L1))(0, cliprect);
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let attributes = (__L2 ? __L2(64, "row", 0, "sx", 0, "color", 0, "code", 0, "flipx", 0, "flipy", 0) : runtime.macro("STRUCT_ARRAY", 64, "row", 0, "sx", 0, "color", 0, "code", 0, "flipx", 0, "flipy", 0));
                    for (let offs = ((4) | 0); ((Number(offs) < Number(runtime.container(members.m_dmasource, "bytes"))) ? 1 : 0); offs = ((((offs) + (4))) | 0)) {
                        let sy = ((((512) - (((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (1)))) * (2))))) | 0);
                        let row = ((((y) - (sy))) | 0);
                        if ((__L3 ? __L3() : runtime.macro("flip_screen"))) {
                            sy = ((((sy) ^ (511))) | 0);
                            row = ((((sy) - (y))) | 0);
                        }
                        if (((((((row) >= (0)) ? 1 : 0)) && ((((row) < (16)) ? 1 : 0))) ? 1 : 0)) {
                            let a = __addr_draw_sprites(runtime, attributes, __shr_draw_sprites(runtime, runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), offs), 2));
                            __deref_draw_sprites(runtime, a).sx = ((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), offs)) * (2));
                            __deref_draw_sprites(runtime, a).row = row;
                            __deref_draw_sprites(runtime, a).code = ((((((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (2)))) & (127))) + (((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (3)))) & (16))) << (3))))) + (((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (3)))) & (4))) << (6))))) ^ (511));
                            __deref_draw_sprites(runtime, a).color = ((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (3)))) & (7));
                            __deref_draw_sprites(runtime, a).flipx = ((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (2)))) & (128))) ? (15) : (0));
                            __deref_draw_sprites(runtime, a).flipy = ((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (3)))) & (8))) ? (15) : (0));
                        }
                    }
                    let flipx = ((0) | 0);
                    for (let i = ((0) | 0); (((i) < (64)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        let a = __addr_draw_sprites(runtime, attributes, i);
                        if (((((__t0 = __deref_draw_sprites(runtime, a).color) == null ? 0 : Number(__t0)) !== 0) ? 1 : 0)) {
                            let gfx = (__L4 ?? runtime.memberCall(members.m_gfxdecode, "gfx", 0, undefined))(1);
                            let pal = h_m_palette["pen&"](__add_draw_sprites(runtime, (__L5 ?? runtime.memberCall(gfx, "colorbase", 0, __L6))(), (((__L7 ?? runtime.memberCall(gfx, "granularity", 0, __L8))()) * (((__deref_draw_sprites(runtime, a).color) % ((__L9 ?? runtime.memberCall(gfx, "colors", 0, __L10))()))))));
                            let pal$s = undefined, pal$o = 0;
                            if (ArrayBuffer.isView(pal) || Array.isArray(pal))
                                pal$s = pal;
                            else if (pal !== null && typeof pal === 'object' && pal.generatedPointer === true && pal.path === undefined && pal.target === undefined && (ArrayBuffer.isView(pal.source) || Array.isArray(pal.source))) {
                                pal$s = pal.source;
                                pal$o = pal.offset;
                            }
                            let source_base = (__L13 ?? runtime.memberCall(gfx, "get_data", 0, __L14))(((__deref_draw_sprites(runtime, a).code) % ((__L11 ?? runtime.memberCall(gfx, "elements", 0, __L12))())));
                            let source = __addr_draw_sprites(runtime, source_base, ((((__deref_draw_sprites(runtime, a).row) ^ (__deref_draw_sprites(runtime, a).flipy))) * ((__L15 ?? runtime.memberCall(gfx, "rowbytes", 0, __L16))())));
                            let source$s = undefined, source$o = 0;
                            if (ArrayBuffer.isView(source) || Array.isArray(source))
                                source$s = source;
                            else if (source !== null && typeof source === 'object' && source.generatedPointer === true && source.path === undefined && source.target === undefined && (ArrayBuffer.isView(source.source) || Array.isArray(source.source))) {
                                source$s = source.source;
                                source$o = source.offset;
                            }
                            if (((((runtime.overrides["bootleg_sprites"] ? runtime.overrides["bootleg_sprites"]() : method_bootleg_sprites(runtime))) && (((Number(flipx) !== Number(__deref_draw_sprites(runtime, a).flipx)) ? 1 : 0))) ? 1 : 0)) {
                                let px = ((runtime.subtract(__deref_draw_sprites(runtime, a).sx, 7)) | 0);
                                if (((((((px) >= (0)) ? 1 : 0)) && ((((px) < (512)) ? 1 : 0))) ? 1 : 0)) {
                                    if ((__L3 ? __L3() : runtime.macro("flip_screen"))) {
                                        px = ((((px) ^ (511))) | 0);
                                    }
                                    (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))["pix="](y, px, 0);
                                }
                                flipx = ((__deref_draw_sprites(runtime, a).flipx) | 0);
                            }
                            for (let x = ((0) | 0); (((x) < (16)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                let px = ((runtime.subtract(__add_draw_sprites(runtime, __deref_draw_sprites(runtime, a).sx, x), 6)) | 0);
                                if (((((((px) >= (0)) ? 1 : 0)) && ((((px) < (512)) ? 1 : 0))) ? 1 : 0)) {
                                    if ((__L3 ? __L3() : runtime.macro("flip_screen"))) {
                                        px = ((((px) ^ (511))) | 0);
                                    }
                                    let p = (((source$s !== undefined ? (source$s[source$o + (((x) ^ (__deref_draw_sprites(runtime, a).flipx)))] ?? 0) : runtime.readIndex(source, ((x) ^ (__deref_draw_sprites(runtime, a).flipx))))) & 0xffff);
                                    if (p) {
                                        p = (((pal$s !== undefined ? (pal$s[pal$o + (p)] ?? 0) : runtime.readIndex(pal, p))) & 0xffff);
                                    }
                                    (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))["pix="](y, px, p);
                                }
                            }
                        }
                    }
                }
                (__L17 ? __L17(bitmap, __deref_draw_sprites(runtime, (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))), 0, 0, 0, 0, cliprect, 0) : runtime.macro("copybitmap_trans", bitmap, __deref_draw_sprites(runtime, (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))), 0, 0, 0, 0, cliprect, 0));
            }
            function __add_draw_sprites(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_draw_sprites(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function __addr_draw_sprites(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function __deref_draw_sprites(runtime, p) {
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
            function method_bootleg_sprites(runtime) {
                const members = runtime.members;
                return 0;
            }
            function method_screen_vblank(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["tnx1_state::screen_vblank__base"], __L1 = __l["m_maincpu.set_input_line"], __L2 = __l["m_aysnd.reset"];
                let __t0;
                (__L0 ? __L0(state) : runtime.macro("tnx1_state::screen_vblank__base", state));
                if (state) {
                    let watchdog_counter = (((members.m_watchdog_counter ?? runtime.member("m_watchdog_counter"))) & 0xff);
                    if (((((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) || ((((members.m_watchdog_enabled ?? runtime.member("m_watchdog_enabled"))) ? 0 : 1))) ? 1 : 0)) {
                        watchdog_counter = ((0) & 0xff);
                    }
                    else {
                        watchdog_counter = ((((((watchdog_counter) + (1))) & (15))) & 0xff);
                    }
                    if (((((watchdog_counter) ^ ((members.m_watchdog_counter ?? runtime.member("m_watchdog_counter"))))) & (4))) {
                        (__L1 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(-2, ((((watchdog_counter) & (4))) ? (1) : (0)));
                        (__L2 ?? runtime.memberCall(members.m_aysnd, "reset", 0, undefined))();
                    }
                    members.m_watchdog_counter = ((watchdog_counter) & 0xff);
                }
            }
            function method_popeye_portB_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["flip_screen_set"];
                data = ((data) & 0xff);
                (__L0 ? __L0(((data) & (1))) : runtime.macro("flip_screen_set", ((data) & (1))));
                members.m_dswbit = ((((((data) & (14))) >>> (1))) & 0xff);
            }
            function method_dsw1_read(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_io_dsw1.read"], __L1 = __l["read"];
                let __t0;
                return __shr_dsw1_read(runtime, (__L0 ?? runtime.memberCall(members.m_io_dsw1, "read", 0, __L1))(), (members.m_dswbit ?? runtime.member("m_dswbit")));
            }
            function __shr_dsw1_read(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_pop_field_r(runtime) {
                const members = runtime.members;
                return (((members.m_field ?? runtime.member("m_field"))) ^ (1));
            }
            function method_tnx1_palette(runtime, palette) {
                const members = runtime.members;
                for (let i = ((0) | 0); (((i) < (256)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let color = ((((((i) & (63))) | (((((i) & (32))) << (1))))) | 0);
                    runtime.writeIndex(runtime.writableMember("m_color_prom_spr"), i, runtime.readIndex((members.m_color_prom_spr ?? runtime.member("m_color_prom_spr")), color));
                }
                members.m_palette_bank_cache = ((-1) & 0xff);
                (runtime.overrides["update_palette"] ? runtime.overrides["update_palette"]() : method_update_palette(runtime));
            }
            function method_refresh_w__base(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                data = ((data) & 0xff);
                let nmi_enabled = (((((((((offset) >>> (8))) & (1))) !== (0)) ? 1 : 0)) ? 1 : 0);
                if (((Number((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) !== Number(nmi_enabled)) ? 1 : 0)) {
                    members.m_nmi_enabled = ((nmi_enabled) ? 1 : 0);
                    if ((((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) ? 0 : 1)) {
                        (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(-1, 0);
                    }
                }
            }
            function method_screen_vblank__base(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_dmasource.target"], __L1 = __l["target"], __L2 = __l["m_sprite_ram.begin"], __L3 = __l["begin"], __L4 = __l["std::copy_n"], __L5 = __l["m_maincpu.set_input_line"];
                let __t0, __t1, __t2;
                const h_m_background_scroll = members.m_background_scroll ?? runtime.member("m_background_scroll");
                const h_m_dmasource = members.m_dmasource ?? runtime.member("m_dmasource");
                if (state) {
                    (__L4 ? __L4((__L0 ?? runtime.memberCall(members.m_dmasource, "target", 0, __L1))(), runtime.container(members.m_dmasource, "bytes"), (__L2 ?? runtime.memberCall(members.m_sprite_ram, "begin", 0, __L3))()) : runtime.macro("std::copy_n", (__L0 ?? runtime.memberCall(members.m_dmasource, "target", 0, __L1))(), runtime.container(members.m_dmasource, "bytes"), (__L2 ?? runtime.memberCall(members.m_sprite_ram, "begin", 0, __L3))()));
                    (__L4 ? __L4((__L0 ?? runtime.memberCall(members.m_dmasource, "target", 0, __L1))(), 3, h_m_background_scroll) : runtime.macro("std::copy_n", (__L0 ?? runtime.memberCall(members.m_dmasource, "target", 0, __L1))(), 3, h_m_background_scroll));
                    members.m_palette_bank = ((runtime.readIndex(h_m_dmasource, 3)) & 0xff);
                    members.m_field = ((((members.m_field) ^ (1))) | 0);
                    if ((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) {
                        (__L5 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(-1, 1);
                    }
                }
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "popeye_videoram_w": method_popeye_videoram_w,
                "popeye_colorram_w": method_popeye_colorram_w,
                "background_w": method_background_w,
                "protection_r": method_protection_r,
                "protection_w": method_protection_w,
                "get_fg_tile_info": method_get_fg_tile_info,
                "refresh_w": method_refresh_w,
                "screen_update": method_screen_update,
                "update_palette": method_update_palette,
                "compute_res_net_all": method_compute_res_net_all,
                "compute_res_net": method_compute_res_net,
                "bak_mb7051_net_info": method_bak_mb7051_net_info,
                "draw_background": method_draw_background,
                "draw_sprites": method_draw_sprites,
                "bootleg_sprites": method_bootleg_sprites,
                "screen_vblank": method_screen_vblank,
                "popeye_portB_w": method_popeye_portB_w,
                "dsw1_read": method_dsw1_read,
                "pop_field_r": method_pop_field_r,
                "tnx1_palette": method_tnx1_palette,
                "refresh_w__base": method_refresh_w__base,
                "screen_vblank__base": method_screen_vblank__base
            };
            return __methodTable;
        })();
        return {
            "tnx1_state.popeye_videoram_w": methods["popeye_videoram_w"],
            "tnx1_state.popeye_colorram_w": methods["popeye_colorram_w"],
            "tnx1_state.background_w": methods["background_w"],
            "tnx1_state.protection_r": methods["protection_r"],
            "tnx1_state.protection_w": methods["protection_w"],
            "tnx1_state.get_fg_tile_info": methods["get_fg_tile_info"],
            "tnx1_state.refresh_w": methods["refresh_w"],
            "tnx1_state.screen_update": methods["screen_update"],
            "tnx1_state.update_palette": methods["update_palette"],
            "tnx1_state.bak_mb7051_net_info": methods["bak_mb7051_net_info"],
            "tnx1_state.draw_background": methods["draw_background"],
            "tnx1_state.draw_sprites": methods["draw_sprites"],
            "tnx1_state.bootleg_sprites": methods["bootleg_sprites"],
            "tnx1_state.screen_vblank": methods["screen_vblank"],
            "tnx1_state.popeye_portB_w": methods["popeye_portB_w"],
            "tnx1_state.dsw1_read": methods["dsw1_read"],
            "tnx1_state.tnx1_palette": methods["tnx1_palette"],
            "tnx1_state.refresh_w__base": methods["refresh_w__base"],
            "tnx1_state.screen_vblank__base": methods["screen_vblank__base"],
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
            function method_popeye_videoram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_fg_tilemap.mark_tile_dirty"], __L1 = __l["mark_tile_dirty"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_videoram"), offset, data);
                (__L0 ?? runtime.memberCall(members.m_fg_tilemap, "mark_tile_dirty", 0, __L1))(offset);
            }
            function method_popeye_colorram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_fg_tilemap.mark_tile_dirty"], __L1 = __l["mark_tile_dirty"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_colorram"), offset, data);
                (__L0 ?? runtime.memberCall(members.m_fg_tilemap, "mark_tile_dirty", 0, __L1))(offset);
            }
            function method_background_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                let shift = (((((((offset) >>> (12)) & 1)) ? (4) : (0))) | 0);
                offset = (((offset) >>> (0)) & ((1 << (12)) - 1));
                runtime.writeIndex(runtime.writableMember("m_background_ram"), offset, ((((runtime.readIndex((members.m_background_ram ?? runtime.member("m_background_ram")), offset)) & ((~((15) << (shift)))))) | (((((data) & (15))) << (shift)))));
            }
            function method_protection_r(runtime, offset) {
                const members = runtime.members;
                if ((((offset) === (0)) ? 1 : 0)) {
                    return (((((((members.m_prot1 ?? runtime.member("m_prot1"))) << ((members.m_prot_shift ?? runtime.member("m_prot_shift"))))) | (__shr_protection_r(runtime, (members.m_prot0 ?? runtime.member("m_prot0")), ((8) - ((members.m_prot_shift ?? runtime.member("m_prot_shift")))))))) & (255));
                }
                else {
                    return 0;
                }
            }
            function __shr_protection_r(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_protection_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                if ((((offset) === (0)) ? 1 : 0)) {
                    members.m_prot_shift = ((((data) & (7))) & 0xff);
                }
                else {
                    members.m_prot0 = (((members.m_prot1 ?? runtime.member("m_prot1"))) & 0xff);
                    members.m_prot1 = ((data) & 0xff);
                }
            }
            function method_refresh_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["tnx1_state::refresh_w__base"];
                data = ((data) & 0xff);
                (__L0 ? __L0(offset, data) : runtime.macro("tnx1_state::refresh_w__base", offset, data));
                members.m_watchdog_enabled = (((((((((offset) >>> (9))) & (1))) !== (0)) ? 1 : 0)) ? 1 : 0);
            }
            function method_screen_update(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_io_mconf.read"], __L1 = __l["read"], __L2 = __l["m_fg_tilemap.draw"], __L3 = __l["draw"], __L4 = __l["bm.pix"], __L5 = __l["pix"], __L6 = __l["bm_last.pix"];
                let __t0, __t1;
                const h_m_bitmap = members.m_bitmap ?? runtime.member("m_bitmap");
                let ilmode = (__L0 ?? runtime.memberCall(members.m_io_mconf, "read", 0, __L1))();
                let bm = ((((((__t1 = ilmode) == null ? 0 : Number(__t1)) === 0) ? 1 : 0)) ? (bitmap) : (runtime.readIndex(h_m_bitmap, (members.m_field ?? runtime.member("m_field")))));
                (runtime.overrides["update_palette"] ? runtime.overrides["update_palette"]() : method_update_palette(runtime));
                (runtime.overrides["draw_background"] ? runtime.overrides["draw_background"](bm, cliprect) : method_draw_background(runtime, bm, cliprect));
                (runtime.overrides["draw_sprites"] ? runtime.overrides["draw_sprites"](bm, cliprect) : method_draw_sprites(runtime, bm, cliprect));
                (__L2 ?? runtime.memberCall(members.m_fg_tilemap, "draw", 0, __L3))(screen, bm, cliprect, 0, 0);
                if (((Number(ilmode) === Number(1)) ? 1 : 0)) {
                    for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                        if (((Number(((y) & (1))) === Number((members.m_field ?? runtime.member("m_field")))) ? 1 : 0)) {
                            for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                bitmap["pix="](y, x, 0);
                            }
                        }
                        else {
                            for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                bitmap["pix="](y, x, (__L4 ?? runtime.memberCall(bm, "pix", 0, __L5))(y, x));
                            }
                        }
                    }
                }
                else {
                    if (((Number(ilmode) === Number(2)) ? 1 : 0)) {
                        for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                            let bm_last = runtime.readIndex(h_m_bitmap, (((members.m_field ?? runtime.member("m_field"))) ^ (1)));
                            if (((Number(((y) & (1))) === Number((members.m_field ?? runtime.member("m_field")))) ? 1 : 0)) {
                                for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                    bitmap["pix="](y, x, (__L6 ?? runtime.memberCall(bm_last, "pix", 0, __L5))(y, x));
                                }
                            }
                            else {
                                for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                    bitmap["pix="](y, x, (__L4 ?? runtime.memberCall(bm, "pix", 0, __L5))(y, x));
                                }
                            }
                        }
                    }
                }
                return 0;
            }
            function method_update_palette(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_palette.set_pen_colors"], __L1 = __l["m_palette.set_pen_color"], __L2 = __l["rgb_t"];
                const h_m_color_prom = members.m_color_prom ?? runtime.member("m_color_prom");
                const h_mb7051_decode_info = members.mb7051_decode_info ?? runtime.member("mb7051_decode_info");
                const h_txt_mb7051_net_info = members.txt_mb7051_net_info ?? runtime.member("txt_mb7051_net_info");
                const h_mb7052_decode_info = members.mb7052_decode_info ?? runtime.member("mb7052_decode_info");
                const h_obj_mb7052_net_info = members.obj_mb7052_net_info ?? runtime.member("obj_mb7052_net_info");
                if ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) ^ ((members.m_palette_bank_cache ?? runtime.member("m_palette_bank_cache"))))) & (8))) {
                    let color_prom = __addr_update_palette(runtime, h_m_color_prom, ((16) * ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) & (8))) >>> (3)))));
                    let rgb = [];
                    (runtime.overrides["compute_res_net_all"] ? runtime.overrides["compute_res_net_all"](rgb, color_prom, h_mb7051_decode_info, (runtime.overrides["bak_mb7051_net_info"] ? runtime.overrides["bak_mb7051_net_info"]() : method_bak_mb7051_net_info(runtime))) : method_compute_res_net_all(runtime, rgb, color_prom, h_mb7051_decode_info, (runtime.overrides["bak_mb7051_net_info"] ? runtime.overrides["bak_mb7051_net_info"]() : method_bak_mb7051_net_info(runtime))));
                    (__L0 ?? runtime.memberCall(members.m_palette, "set_pen_colors", 0, undefined))(0, rgb);
                }
                if ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) ^ ((members.m_palette_bank_cache ?? runtime.member("m_palette_bank_cache"))))) & (8))) {
                    let color_prom = __addr_update_palette(runtime, __addr_update_palette(runtime, h_m_color_prom, 32), ((16) * ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) & (8))) >>> (3)))));
                    for (let i = ((0) | 0); (((i) < (16)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        let r = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"](((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 0)) & (7)), 0, h_txt_mb7051_net_info) : method_compute_res_net(runtime, ((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 0)) & (7)), 0, h_txt_mb7051_net_info))) | 0);
                        let g = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"](((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 3)) & (7)), 1, h_txt_mb7051_net_info) : method_compute_res_net(runtime, ((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 3)) & (7)), 1, h_txt_mb7051_net_info))) | 0);
                        let b = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"](((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 6)) & (3)), 2, h_txt_mb7051_net_info) : method_compute_res_net(runtime, ((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 6)) & (3)), 2, h_txt_mb7051_net_info))) | 0);
                        (__L1 ?? runtime.memberCall(members.m_palette, "set_pen_color", 0, undefined))(((((16) + (((2) * (i))))) + (0)), 4278190080);
                        (__L1 ?? runtime.memberCall(members.m_palette, "set_pen_color", 0, undefined))(((((16) + (((2) * (i))))) + (1)), (__L2 ? __L2(r, g, b) : runtime.macro("rgb_t", r, g, b)));
                    }
                }
                if ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) ^ ((members.m_palette_bank_cache ?? runtime.member("m_palette_bank_cache"))))) & (7))) {
                    let color_prom = __addr_update_palette(runtime, (members.m_color_prom_spr ?? runtime.member("m_color_prom_spr")), ((32) * ((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) & (7)))));
                    let rgb = [];
                    (runtime.overrides["compute_res_net_all"] ? runtime.overrides["compute_res_net_all"](rgb, color_prom, h_mb7052_decode_info, h_obj_mb7052_net_info) : method_compute_res_net_all(runtime, rgb, color_prom, h_mb7052_decode_info, h_obj_mb7052_net_info));
                    (__L0 ?? runtime.memberCall(members.m_palette, "set_pen_colors", 0, undefined))(48, rgb);
                }
                members.m_palette_bank_cache = (((members.m_palette_bank ?? runtime.member("m_palette_bank"))) & 0xff);
            }
            function __shr_update_palette(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function __addr_update_palette(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_compute_res_net_all(runtime, rgb, prom, rdi, di) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["rgb_t"];
                let __t0, __t1, __t2, __t3, __t4;
                (rgb = runtime.resize(rgb, __add_compute_res_net_all(runtime, runtime.subtract(rdi.end, rdi.start), 1)));
                for (let i = ((rdi.start) | 0); ((Number(i) <= Number(rdi.end)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let t = [0, 0, 0];
                    for (let j = ((0) | 0); ((Number(j) < Number(rdi.numcomp)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                        for (let k = ((0) | 0); (((k) < (3)) ? 1 : 0); k = ((((k) + (1))) | 0)) {
                            let s = (((__t0 = rdi.shift, __t0 !== null && typeof __t0 === 'object' && __t0.generatedPointer === true && __t0.path === undefined && __t0.target === undefined && (ArrayBuffer.isView(__t0.source) || Array.isArray(__t0.source)) ? (__t0.source[__t0.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t0) ? (__t0[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t0, ((((3) * (j))) + (k))))) | 0);
                            if ((((s) > (0)) ? 1 : 0)) {
                                t[k] = (((t[k] ?? 0)) | (((__shr_compute_res_net_all(runtime, runtime.readIndex(prom, __add_compute_res_net_all(runtime, i, (__t1 = rdi.offset, __t1 !== null && typeof __t1 === 'object' && __t1.generatedPointer === true && __t1.path === undefined && __t1.target === undefined && (ArrayBuffer.isView(__t1.source) || Array.isArray(__t1.source)) ? (__t1.source[__t1.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t1) ? (__t1[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t1, ((((3) * (j))) + (k)))))), s)) & ((__t2 = rdi.mask, __t2 !== null && typeof __t2 === 'object' && __t2.generatedPointer === true && __t2.path === undefined && __t2.target === undefined && (ArrayBuffer.isView(__t2.source) || Array.isArray(__t2.source)) ? (__t2.source[__t2.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t2) ? (__t2[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t2, ((((3) * (j))) + (k))))))));
                            }
                            else {
                                t[k] = (((t[k] ?? 0)) | (((((runtime.readIndex(prom, __add_compute_res_net_all(runtime, i, (__t3 = rdi.offset, __t3 !== null && typeof __t3 === 'object' && __t3.generatedPointer === true && __t3.path === undefined && __t3.target === undefined && (ArrayBuffer.isView(__t3.source) || Array.isArray(__t3.source)) ? (__t3.source[__t3.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t3) ? (__t3[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t3, ((((3) * (j))) + (k))))))) << (((0) - (s))))) & ((__t4 = rdi.mask, __t4 !== null && typeof __t4 === 'object' && __t4.generatedPointer === true && __t4.path === undefined && __t4.target === undefined && (ArrayBuffer.isView(__t4.source) || Array.isArray(__t4.source)) ? (__t4.source[__t4.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t4) ? (__t4[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t4, ((((3) * (j))) + (k))))))));
                            }
                        }
                    }
                    let r = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"]((t[0] ?? 0), 0, di) : method_compute_res_net(runtime, (t[0] ?? 0), 0, di))) & 0xff);
                    let g = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"]((t[1] ?? 0), 1, di) : method_compute_res_net(runtime, (t[1] ?? 0), 1, di))) & 0xff);
                    let b = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"]((t[2] ?? 0), 2, di) : method_compute_res_net(runtime, (t[2] ?? 0), 2, di))) & 0xff);
                    runtime.writeIndex(rgb, ((i) - (rdi.start)), (__L0 ? __L0(r, g, b) : runtime.macro("rgb_t", r, g, b)));
                }
            }
            function __add_compute_res_net_all(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_compute_res_net_all(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_compute_res_net(runtime, inputs, channel, di) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["fatalerror"];
                let __t0, __t1, __t2, __t3, __t4, __t5, __t6, __t7, __t8, __t9, __t10, __t11, __t12, __t13, __t14, __t15, __t16, __t17, __t18, __t19, __t20, __t21, __t22, __t23, __t24, __t25, __t26, __t27;
                let rTotal = 0;
                let v = 0;
                let vBias = (__t0 = di.rgb, __t0 !== null && typeof __t0 === 'object' && __t0.generatedPointer === true && __t0.path === undefined && __t0.target === undefined && (ArrayBuffer.isView(__t0.source) || Array.isArray(__t0.source)) ? (__t0.source[__t0.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t0) ? (__t0[channel] ?? 0) : runtime.readIndex(__t0, channel)).vBias;
                let vOH = di.vOH;
                let vOL = di.vOL;
                let minout = (__t1 = di.rgb, __t1 !== null && typeof __t1 === 'object' && __t1.generatedPointer === true && __t1.path === undefined && __t1.target === undefined && (ArrayBuffer.isView(__t1.source) || Array.isArray(__t1.source)) ? (__t1.source[__t1.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t1) ? (__t1[channel] ?? 0) : runtime.readIndex(__t1, channel)).minout;
                let cut = (__t2 = di.rgb, __t2 !== null && typeof __t2 === 'object' && __t2.generatedPointer === true && __t2.path === undefined && __t2.target === undefined && (ArrayBuffer.isView(__t2.source) || Array.isArray(__t2.source)) ? (__t2.source[__t2.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t2) ? (__t2[channel] ?? 0) : runtime.readIndex(__t2, channel)).cut;
                let vcc = di.vcc;
                let ttlHRes = 0;
                let rGnd = (__t3 = di.rgb, __t3 !== null && typeof __t3 === 'object' && __t3.generatedPointer === true && __t3.path === undefined && __t3.target === undefined && (ArrayBuffer.isView(__t3.source) || Array.isArray(__t3.source)) ? (__t3.source[__t3.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t3) ? (__t3[channel] ?? 0) : runtime.readIndex(__t3, channel)).rGnd;
                let OpenCol = ((di.OpenCol) & 0xff);
                switch (((di.options) & (7))) {
                    case 0:
                        {
                            break;
                        }
                    case 1:
                        {
                            minout = 0;
                            cut = 0;
                            break;
                        }
                    case 2:
                        {
                            minout = 0.9;
                            cut = 0;
                            break;
                        }
                    case 3:
                        {
                            minout = 0;
                            cut = 0.7;
                            break;
                        }
                    case 4:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown amplifier type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown amplifier type\n"));
                        }
                }
                switch (((di.options) & (8))) {
                    case 0:
                        {
                            vcc = 5;
                            break;
                        }
                    case 8:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown vcc type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown vcc type\n"));
                        }
                }
                switch (((di.options) & (48))) {
                    case 0:
                        {
                            break;
                        }
                    case 16:
                        {
                            vBias = 5;
                            break;
                        }
                    case 32:
                        {
                            vBias = 4;
                            break;
                        }
                    case 48:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown vcc type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown vcc type\n"));
                        }
                }
                switch (((di.options) & (768))) {
                    case 0:
                        {
                            OpenCol = ((1) & 0xff);
                            vOL = 0.05;
                            break;
                        }
                    case 256:
                        {
                            vOL = 0;
                            vOH = vcc;
                            OpenCol = ((0) & 0xff);
                            break;
                        }
                    case 512:
                        {
                            vOL = 0.05;
                            vOH = 4;
                            ttlHRes = 50;
                            OpenCol = ((0) & 0xff);
                            break;
                        }
                    case 768:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown vin type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown vin type\n"));
                        }
                }
                switch ((((__t4 = di.rgb, __t4 !== null && typeof __t4 === 'object' && __t4.generatedPointer === true && __t4.path === undefined && __t4.target === undefined && (ArrayBuffer.isView(__t4.source) || Array.isArray(__t4.source)) ? (__t4.source[__t4.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t4) ? (__t4[channel] ?? 0) : runtime.readIndex(__t4, channel)).options) & (7))) {
                    case 0:
                        {
                            break;
                        }
                    case 1:
                        {
                            minout = 0;
                            cut = 0;
                            break;
                        }
                    case 2:
                        {
                            minout = 0.7;
                            cut = 0;
                            break;
                        }
                    case 3:
                        {
                            minout = 0;
                            cut = 0.7;
                            break;
                        }
                    case 4:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown amplifier type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown amplifier type\n"));
                        }
                }
                switch ((((__t5 = di.rgb, __t5 !== null && typeof __t5 === 'object' && __t5.generatedPointer === true && __t5.path === undefined && __t5.target === undefined && (ArrayBuffer.isView(__t5.source) || Array.isArray(__t5.source)) ? (__t5.source[__t5.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t5) ? (__t5[channel] ?? 0) : runtime.readIndex(__t5, channel)).options) & (48))) {
                    case 0:
                        {
                            break;
                        }
                    case 16:
                        {
                            vBias = 5;
                            break;
                        }
                    case 32:
                        {
                            vBias = 4;
                            break;
                        }
                    case 48:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown vcc type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown vcc type\n"));
                        }
                }
                switch (((di.options) & (12288))) {
                    case 4096:
                    case 8192:
                        {
                            break;
                        }
                    case 12288:
                        {
                            if ((((rGnd) !== (0)) ? 1 : 0)) {
                                rGnd = ((((rGnd) * (5600))) / (((rGnd) + (5600))));
                            }
                            else {
                                rGnd = 5600;
                            }
                            break;
                        }
                }
                for (let i = ((0) | 0); ((Number(i) < Number((__t6 = di.rgb, __t6 !== null && typeof __t6 === 'object' && __t6.generatedPointer === true && __t6.path === undefined && __t6.target === undefined && (ArrayBuffer.isView(__t6.source) || Array.isArray(__t6.source)) ? (__t6.source[__t6.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t6) ? (__t6[channel] ?? 0) : runtime.readIndex(__t6, channel)).num)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let level = ((((((inputs) >> (i))) & (1))) | 0);
                    if ((((((Number((__t8 = (__t7 = di.rgb, __t7 !== null && typeof __t7 === 'object' && __t7.generatedPointer === true && __t7.path === undefined && __t7.target === undefined && (ArrayBuffer.isView(__t7.source) || Array.isArray(__t7.source)) ? (__t7.source[__t7.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t7) ? (__t7[channel] ?? 0) : runtime.readIndex(__t7, channel)).R, __t8 !== null && typeof __t8 === 'object' && __t8.generatedPointer === true && __t8.path === undefined && __t8.target === undefined && (ArrayBuffer.isView(__t8.source) || Array.isArray(__t8.source)) ? (__t8.source[__t8.offset + (i)] ?? 0) : ArrayBuffer.isView(__t8) ? (__t8[i] ?? 0) : runtime.readIndex(__t8, i))) !== Number(0)) ? 1 : 0)) && (((level) ? 0 : 1))) ? 1 : 0)) {
                        if (OpenCol) {
                            rTotal = ((rTotal) + (((1) / ((__t10 = (__t9 = di.rgb, __t9 !== null && typeof __t9 === 'object' && __t9.generatedPointer === true && __t9.path === undefined && __t9.target === undefined && (ArrayBuffer.isView(__t9.source) || Array.isArray(__t9.source)) ? (__t9.source[__t9.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t9) ? (__t9[channel] ?? 0) : runtime.readIndex(__t9, channel)).R, __t10 !== null && typeof __t10 === 'object' && __t10.generatedPointer === true && __t10.path === undefined && __t10.target === undefined && (ArrayBuffer.isView(__t10.source) || Array.isArray(__t10.source)) ? (__t10.source[__t10.offset + (i)] ?? 0) : ArrayBuffer.isView(__t10) ? (__t10[i] ?? 0) : runtime.readIndex(__t10, i))))));
                            v = ((v) + (((vOL) / ((__t12 = (__t11 = di.rgb, __t11 !== null && typeof __t11 === 'object' && __t11.generatedPointer === true && __t11.path === undefined && __t11.target === undefined && (ArrayBuffer.isView(__t11.source) || Array.isArray(__t11.source)) ? (__t11.source[__t11.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t11) ? (__t11[channel] ?? 0) : runtime.readIndex(__t11, channel)).R, __t12 !== null && typeof __t12 === 'object' && __t12.generatedPointer === true && __t12.path === undefined && __t12.target === undefined && (ArrayBuffer.isView(__t12.source) || Array.isArray(__t12.source)) ? (__t12.source[__t12.offset + (i)] ?? 0) : ArrayBuffer.isView(__t12) ? (__t12[i] ?? 0) : runtime.readIndex(__t12, i))))));
                        }
                        else {
                            rTotal = ((rTotal) + (((1) / ((__t14 = (__t13 = di.rgb, __t13 !== null && typeof __t13 === 'object' && __t13.generatedPointer === true && __t13.path === undefined && __t13.target === undefined && (ArrayBuffer.isView(__t13.source) || Array.isArray(__t13.source)) ? (__t13.source[__t13.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t13) ? (__t13[channel] ?? 0) : runtime.readIndex(__t13, channel)).R, __t14 !== null && typeof __t14 === 'object' && __t14.generatedPointer === true && __t14.path === undefined && __t14.target === undefined && (ArrayBuffer.isView(__t14.source) || Array.isArray(__t14.source)) ? (__t14.source[__t14.offset + (i)] ?? 0) : ArrayBuffer.isView(__t14) ? (__t14[i] ?? 0) : runtime.readIndex(__t14, i))))));
                            v = ((v) + (((vOL) / ((__t16 = (__t15 = di.rgb, __t15 !== null && typeof __t15 === 'object' && __t15.generatedPointer === true && __t15.path === undefined && __t15.target === undefined && (ArrayBuffer.isView(__t15.source) || Array.isArray(__t15.source)) ? (__t15.source[__t15.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t15) ? (__t15[channel] ?? 0) : runtime.readIndex(__t15, channel)).R, __t16 !== null && typeof __t16 === 'object' && __t16.generatedPointer === true && __t16.path === undefined && __t16.target === undefined && (ArrayBuffer.isView(__t16.source) || Array.isArray(__t16.source)) ? (__t16.source[__t16.offset + (i)] ?? 0) : ArrayBuffer.isView(__t16) ? (__t16[i] ?? 0) : runtime.readIndex(__t16, i))))));
                        }
                    }
                }
                if (((((__t18 = (__t17 = di.rgb, __t17 !== null && typeof __t17 === 'object' && __t17.generatedPointer === true && __t17.path === undefined && __t17.target === undefined && (ArrayBuffer.isView(__t17.source) || Array.isArray(__t17.source)) ? (__t17.source[__t17.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t17) ? (__t17[channel] ?? 0) : runtime.readIndex(__t17, channel)).rBias) == null ? 0 : Number(__t18)) !== 0) ? 1 : 0)) {
                    rTotal = ((rTotal) + (((1) / ((__t19 = di.rgb, __t19 !== null && typeof __t19 === 'object' && __t19.generatedPointer === true && __t19.path === undefined && __t19.target === undefined && (ArrayBuffer.isView(__t19.source) || Array.isArray(__t19.source)) ? (__t19.source[__t19.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t19) ? (__t19[channel] ?? 0) : runtime.readIndex(__t19, channel)).rBias))));
                    v = ((v) + (((vBias) / ((__t20 = di.rgb, __t20 !== null && typeof __t20 === 'object' && __t20.generatedPointer === true && __t20.path === undefined && __t20.target === undefined && (ArrayBuffer.isView(__t20.source) || Array.isArray(__t20.source)) ? (__t20.source[__t20.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t20) ? (__t20[channel] ?? 0) : runtime.readIndex(__t20, channel)).rBias))));
                }
                if ((((rGnd) !== (0)) ? 1 : 0)) {
                    rTotal = ((rTotal) + (((1) / (rGnd))));
                }
                if (((Number(((di.options) & (768))) === Number(512)) ? 1 : 0)) {
                    if ((((((v) / (rTotal))) > (vOH)) ? 1 : 0)) {
                        OpenCol = ((1) & 0xff);
                    }
                }
                for (let i = ((0) | 0); ((Number(i) < Number((__t21 = di.rgb, __t21 !== null && typeof __t21 === 'object' && __t21.generatedPointer === true && __t21.path === undefined && __t21.target === undefined && (ArrayBuffer.isView(__t21.source) || Array.isArray(__t21.source)) ? (__t21.source[__t21.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t21) ? (__t21[channel] ?? 0) : runtime.readIndex(__t21, channel)).num)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let level = ((((((inputs) >> (i))) & (1))) | 0);
                    if ((((((Number((__t23 = (__t22 = di.rgb, __t22 !== null && typeof __t22 === 'object' && __t22.generatedPointer === true && __t22.path === undefined && __t22.target === undefined && (ArrayBuffer.isView(__t22.source) || Array.isArray(__t22.source)) ? (__t22.source[__t22.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t22) ? (__t22[channel] ?? 0) : runtime.readIndex(__t22, channel)).R, __t23 !== null && typeof __t23 === 'object' && __t23.generatedPointer === true && __t23.path === undefined && __t23.target === undefined && (ArrayBuffer.isView(__t23.source) || Array.isArray(__t23.source)) ? (__t23.source[__t23.offset + (i)] ?? 0) : ArrayBuffer.isView(__t23) ? (__t23[i] ?? 0) : runtime.readIndex(__t23, i))) !== Number(0)) ? 1 : 0)) && (level)) ? 1 : 0)) {
                        if (OpenCol) {
                            rTotal = ((rTotal) + (0));
                            v = ((v) + (0));
                        }
                        else {
                            rTotal = ((rTotal) + (((1) / (__add_compute_res_net(runtime, (__t25 = (__t24 = di.rgb, __t24 !== null && typeof __t24 === 'object' && __t24.generatedPointer === true && __t24.path === undefined && __t24.target === undefined && (ArrayBuffer.isView(__t24.source) || Array.isArray(__t24.source)) ? (__t24.source[__t24.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t24) ? (__t24[channel] ?? 0) : runtime.readIndex(__t24, channel)).R, __t25 !== null && typeof __t25 === 'object' && __t25.generatedPointer === true && __t25.path === undefined && __t25.target === undefined && (ArrayBuffer.isView(__t25.source) || Array.isArray(__t25.source)) ? (__t25.source[__t25.offset + (i)] ?? 0) : ArrayBuffer.isView(__t25) ? (__t25[i] ?? 0) : runtime.readIndex(__t25, i)), ttlHRes)))));
                            v = ((v) + (((vOH) / (__add_compute_res_net(runtime, (__t27 = (__t26 = di.rgb, __t26 !== null && typeof __t26 === 'object' && __t26.generatedPointer === true && __t26.path === undefined && __t26.target === undefined && (ArrayBuffer.isView(__t26.source) || Array.isArray(__t26.source)) ? (__t26.source[__t26.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t26) ? (__t26[channel] ?? 0) : runtime.readIndex(__t26, channel)).R, __t27 !== null && typeof __t27 === 'object' && __t27.generatedPointer === true && __t27.path === undefined && __t27.target === undefined && (ArrayBuffer.isView(__t27.source) || Array.isArray(__t27.source)) ? (__t27.source[__t27.offset + (i)] ?? 0) : ArrayBuffer.isView(__t27) ? (__t27[i] ?? 0) : runtime.readIndex(__t27, i)), ttlHRes)))));
                        }
                    }
                }
                rTotal = ((1) / (rTotal));
                v = ((v) * (rTotal));
                v = cppMax(+(minout), +(((v) - (cut))));
                switch (((di.options) & (12288))) {
                    case 4096:
                        {
                            v = ((vcc) - (v));
                            break;
                        }
                    case 8192:
                        {
                            v = ((vcc) - (v));
                            v = cppMax(+(0), +(((v) - (0.7))));
                            v = cppMin(+(v), +(((vcc) - (((2) * (0.7))))));
                            v = ((v) / (((vcc) - (1.4))));
                            v = ((v) * (vcc));
                            break;
                        }
                    case 12288:
                        {
                            break;
                        }
                }
                return ((((((((v) * (255))) / (vcc))) + (0.4))) | 0);
            }
            function __add_compute_res_net(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_bak_mb7051_net_info(runtime) {
                const members = runtime.members;
                const h_tnx1_bak_mb7051_net_info = members.tnx1_bak_mb7051_net_info ?? runtime.member("tnx1_bak_mb7051_net_info");
                return h_tnx1_bak_mb7051_net_info;
            }
            function method_draw_background(runtime, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["flip_screen"];
                const h_m_background_scroll = members.m_background_scroll ?? runtime.member("m_background_scroll");
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let rovi = ((__add_draw_background(runtime, (((__L0 ? __L0() : runtime.macro("flip_screen"))) ? (((Math.trunc((y) / (2))) ^ (255))) : (Math.trunc((y) / (2)))), runtime.readIndex(h_m_background_scroll, 1))) & 0xffff);
                    for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                        let roh = ((__add_draw_background(runtime, ((56) + (Math.trunc((x) / (2)))), runtime.readIndex(h_m_background_scroll, 0))) & 0xff);
                        let shift = (((((((rovi) >>> (7)) & 1)) ? (4) : (0))) | 0);
                        bitmap["pix="](y, x, ((__shr_draw_background(runtime, runtime.readIndex((members.m_background_ram ?? runtime.member("m_background_ram")), (((((rovi) >>> (8)) & 1)) ? ((((((((rovi) >>> (1)) & ((1 << (6)) - 1))) << (6))) | ((((roh) >>> (2)) & ((1 << (6)) - 1))))) : (0))), shift)) & (15)));
                    }
                }
            }
            function __add_draw_background(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_draw_background(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_draw_sprites(runtime, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sprite_bitmap.fill"], __L1 = __l["fill"], __L2 = __l["STRUCT_ARRAY"], __L3 = __l["flip_screen"], __L4 = __l["m_gfxdecode.gfx"], __L5 = __l["gfx.colorbase"], __L6 = __l["colorbase"], __L7 = __l["gfx.granularity"], __L8 = __l["granularity"], __L9 = __l["gfx.colors"], __L10 = __l["colors"], __L11 = __l["gfx.elements"], __L12 = __l["elements"], __L13 = __l["gfx.get_data"], __L14 = __l["get_data"], __L15 = __l["gfx.rowbytes"], __L16 = __l["rowbytes"], __L17 = __l["copybitmap_trans"];
                let __t0, __t1, __t2, __t3, __t4, __t5;
                const h_m_palette = members.m_palette ?? runtime.member("m_palette");
                (__L0 ?? runtime.memberCall(members.m_sprite_bitmap, "fill", 0, __L1))(0, cliprect);
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let attributes = (__L2 ? __L2(64, "row", 0, "sx", 0, "color", 0, "code", 0, "flipx", 0, "flipy", 0) : runtime.macro("STRUCT_ARRAY", 64, "row", 0, "sx", 0, "color", 0, "code", 0, "flipx", 0, "flipy", 0));
                    for (let offs = ((4) | 0); ((Number(offs) < Number(runtime.container(members.m_dmasource, "bytes"))) ? 1 : 0); offs = ((((offs) + (4))) | 0)) {
                        let sy = ((((512) - (((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (1)))) * (2))))) | 0);
                        let row = ((((y) - (sy))) | 0);
                        if ((__L3 ? __L3() : runtime.macro("flip_screen"))) {
                            sy = ((((sy) ^ (511))) | 0);
                            row = ((((sy) - (y))) | 0);
                        }
                        if (((((((row) >= (0)) ? 1 : 0)) && ((((row) < (16)) ? 1 : 0))) ? 1 : 0)) {
                            let a = __addr_draw_sprites(runtime, attributes, __shr_draw_sprites(runtime, runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), offs), 2));
                            __deref_draw_sprites(runtime, a).sx = ((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), offs)) * (2));
                            __deref_draw_sprites(runtime, a).row = row;
                            __deref_draw_sprites(runtime, a).code = ((((((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (2)))) & (127))) + (((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (3)))) & (16))) << (3))))) + (((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (3)))) & (4))) << (6))))) ^ (511));
                            __deref_draw_sprites(runtime, a).color = ((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (3)))) & (7));
                            __deref_draw_sprites(runtime, a).flipx = ((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (2)))) & (128))) ? (15) : (0));
                            __deref_draw_sprites(runtime, a).flipy = ((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (3)))) & (8))) ? (15) : (0));
                        }
                    }
                    let flipx = ((0) | 0);
                    for (let i = ((0) | 0); (((i) < (64)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        let a = __addr_draw_sprites(runtime, attributes, i);
                        if (((((__t0 = __deref_draw_sprites(runtime, a).color) == null ? 0 : Number(__t0)) !== 0) ? 1 : 0)) {
                            let gfx = (__L4 ?? runtime.memberCall(members.m_gfxdecode, "gfx", 0, undefined))(1);
                            let pal = h_m_palette["pen&"](__add_draw_sprites(runtime, (__L5 ?? runtime.memberCall(gfx, "colorbase", 0, __L6))(), (((__L7 ?? runtime.memberCall(gfx, "granularity", 0, __L8))()) * (((__deref_draw_sprites(runtime, a).color) % ((__L9 ?? runtime.memberCall(gfx, "colors", 0, __L10))()))))));
                            let pal$s = undefined, pal$o = 0;
                            if (ArrayBuffer.isView(pal) || Array.isArray(pal))
                                pal$s = pal;
                            else if (pal !== null && typeof pal === 'object' && pal.generatedPointer === true && pal.path === undefined && pal.target === undefined && (ArrayBuffer.isView(pal.source) || Array.isArray(pal.source))) {
                                pal$s = pal.source;
                                pal$o = pal.offset;
                            }
                            let source_base = (__L13 ?? runtime.memberCall(gfx, "get_data", 0, __L14))(((__deref_draw_sprites(runtime, a).code) % ((__L11 ?? runtime.memberCall(gfx, "elements", 0, __L12))())));
                            let source = __addr_draw_sprites(runtime, source_base, ((((__deref_draw_sprites(runtime, a).row) ^ (__deref_draw_sprites(runtime, a).flipy))) * ((__L15 ?? runtime.memberCall(gfx, "rowbytes", 0, __L16))())));
                            let source$s = undefined, source$o = 0;
                            if (ArrayBuffer.isView(source) || Array.isArray(source))
                                source$s = source;
                            else if (source !== null && typeof source === 'object' && source.generatedPointer === true && source.path === undefined && source.target === undefined && (ArrayBuffer.isView(source.source) || Array.isArray(source.source))) {
                                source$s = source.source;
                                source$o = source.offset;
                            }
                            if (((((runtime.overrides["bootleg_sprites"] ? runtime.overrides["bootleg_sprites"]() : method_bootleg_sprites(runtime))) && (((Number(flipx) !== Number(__deref_draw_sprites(runtime, a).flipx)) ? 1 : 0))) ? 1 : 0)) {
                                let px = ((runtime.subtract(__deref_draw_sprites(runtime, a).sx, 7)) | 0);
                                if (((((((px) >= (0)) ? 1 : 0)) && ((((px) < (512)) ? 1 : 0))) ? 1 : 0)) {
                                    if ((__L3 ? __L3() : runtime.macro("flip_screen"))) {
                                        px = ((((px) ^ (511))) | 0);
                                    }
                                    (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))["pix="](y, px, 0);
                                }
                                flipx = ((__deref_draw_sprites(runtime, a).flipx) | 0);
                            }
                            for (let x = ((0) | 0); (((x) < (16)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                let px = ((runtime.subtract(__add_draw_sprites(runtime, __deref_draw_sprites(runtime, a).sx, x), 6)) | 0);
                                if (((((((px) >= (0)) ? 1 : 0)) && ((((px) < (512)) ? 1 : 0))) ? 1 : 0)) {
                                    if ((__L3 ? __L3() : runtime.macro("flip_screen"))) {
                                        px = ((((px) ^ (511))) | 0);
                                    }
                                    let p = (((source$s !== undefined ? (source$s[source$o + (((x) ^ (__deref_draw_sprites(runtime, a).flipx)))] ?? 0) : runtime.readIndex(source, ((x) ^ (__deref_draw_sprites(runtime, a).flipx))))) & 0xffff);
                                    if (p) {
                                        p = (((pal$s !== undefined ? (pal$s[pal$o + (p)] ?? 0) : runtime.readIndex(pal, p))) & 0xffff);
                                    }
                                    (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))["pix="](y, px, p);
                                }
                            }
                        }
                    }
                }
                (__L17 ? __L17(bitmap, __deref_draw_sprites(runtime, (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))), 0, 0, 0, 0, cliprect, 0) : runtime.macro("copybitmap_trans", bitmap, __deref_draw_sprites(runtime, (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))), 0, 0, 0, 0, cliprect, 0));
            }
            function __add_draw_sprites(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_draw_sprites(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function __addr_draw_sprites(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function __deref_draw_sprites(runtime, p) {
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
            function method_bootleg_sprites(runtime) {
                const members = runtime.members;
                return 0;
            }
            function method_screen_vblank(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["tnx1_state::screen_vblank__base"], __L1 = __l["m_maincpu.set_input_line"], __L2 = __l["m_aysnd.reset"];
                let __t0;
                (__L0 ? __L0(state) : runtime.macro("tnx1_state::screen_vblank__base", state));
                if (state) {
                    let watchdog_counter = (((members.m_watchdog_counter ?? runtime.member("m_watchdog_counter"))) & 0xff);
                    if (((((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) || ((((members.m_watchdog_enabled ?? runtime.member("m_watchdog_enabled"))) ? 0 : 1))) ? 1 : 0)) {
                        watchdog_counter = ((0) & 0xff);
                    }
                    else {
                        watchdog_counter = ((((((watchdog_counter) + (1))) & (15))) & 0xff);
                    }
                    if (((((watchdog_counter) ^ ((members.m_watchdog_counter ?? runtime.member("m_watchdog_counter"))))) & (4))) {
                        (__L1 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(-2, ((((watchdog_counter) & (4))) ? (1) : (0)));
                        (__L2 ?? runtime.memberCall(members.m_aysnd, "reset", 0, undefined))();
                    }
                    members.m_watchdog_counter = ((watchdog_counter) & 0xff);
                }
            }
            function method_popeye_portB_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["flip_screen_set"];
                data = ((data) & 0xff);
                (__L0 ? __L0(((data) & (1))) : runtime.macro("flip_screen_set", ((data) & (1))));
                members.m_dswbit = ((((((data) & (14))) >>> (1))) & 0xff);
            }
            function method_pop_field_r(runtime) {
                const members = runtime.members;
                return (((members.m_field ?? runtime.member("m_field"))) ^ (1));
            }
            function method_tnx1_palette(runtime, palette) {
                const members = runtime.members;
                for (let i = ((0) | 0); (((i) < (256)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let color = ((((((i) & (63))) | (((((i) & (32))) << (1))))) | 0);
                    runtime.writeIndex(runtime.writableMember("m_color_prom_spr"), i, runtime.readIndex((members.m_color_prom_spr ?? runtime.member("m_color_prom_spr")), color));
                }
                members.m_palette_bank_cache = ((-1) & 0xff);
                (runtime.overrides["update_palette"] ? runtime.overrides["update_palette"]() : method_update_palette(runtime));
            }
            function method_refresh_w__base(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                data = ((data) & 0xff);
                let nmi_enabled = (((((((((offset) >>> (8))) & (1))) !== (0)) ? 1 : 0)) ? 1 : 0);
                if (((Number((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) !== Number(nmi_enabled)) ? 1 : 0)) {
                    members.m_nmi_enabled = ((nmi_enabled) ? 1 : 0);
                    if ((((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) ? 0 : 1)) {
                        (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(-1, 0);
                    }
                }
            }
            function method_screen_vblank__base(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_dmasource.target"], __L1 = __l["target"], __L2 = __l["m_sprite_ram.begin"], __L3 = __l["begin"], __L4 = __l["std::copy_n"], __L5 = __l["m_maincpu.set_input_line"];
                let __t0, __t1, __t2;
                const h_m_background_scroll = members.m_background_scroll ?? runtime.member("m_background_scroll");
                const h_m_dmasource = members.m_dmasource ?? runtime.member("m_dmasource");
                if (state) {
                    (__L4 ? __L4((__L0 ?? runtime.memberCall(members.m_dmasource, "target", 0, __L1))(), runtime.container(members.m_dmasource, "bytes"), (__L2 ?? runtime.memberCall(members.m_sprite_ram, "begin", 0, __L3))()) : runtime.macro("std::copy_n", (__L0 ?? runtime.memberCall(members.m_dmasource, "target", 0, __L1))(), runtime.container(members.m_dmasource, "bytes"), (__L2 ?? runtime.memberCall(members.m_sprite_ram, "begin", 0, __L3))()));
                    (__L4 ? __L4((__L0 ?? runtime.memberCall(members.m_dmasource, "target", 0, __L1))(), 3, h_m_background_scroll) : runtime.macro("std::copy_n", (__L0 ?? runtime.memberCall(members.m_dmasource, "target", 0, __L1))(), 3, h_m_background_scroll));
                    members.m_palette_bank = ((runtime.readIndex(h_m_dmasource, 3)) & 0xff);
                    members.m_field = ((((members.m_field) ^ (1))) | 0);
                    if ((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) {
                        (__L5 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(-1, 1);
                    }
                }
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "popeye_videoram_w": method_popeye_videoram_w,
                "popeye_colorram_w": method_popeye_colorram_w,
                "background_w": method_background_w,
                "protection_r": method_protection_r,
                "protection_w": method_protection_w,
                "refresh_w": method_refresh_w,
                "screen_update": method_screen_update,
                "update_palette": method_update_palette,
                "compute_res_net_all": method_compute_res_net_all,
                "compute_res_net": method_compute_res_net,
                "bak_mb7051_net_info": method_bak_mb7051_net_info,
                "draw_background": method_draw_background,
                "draw_sprites": method_draw_sprites,
                "bootleg_sprites": method_bootleg_sprites,
                "screen_vblank": method_screen_vblank,
                "popeye_portB_w": method_popeye_portB_w,
                "pop_field_r": method_pop_field_r,
                "tnx1_palette": method_tnx1_palette,
                "refresh_w__base": method_refresh_w__base,
                "screen_vblank__base": method_screen_vblank__base
            };
            return __methodTable;
        })();
        return {
            "tpp2_state.background_w": methods["background_w"],
            "tpp2_state.compute_res_net_all": methods["compute_res_net_all"],
            "tpp2_state.compute_res_net": methods["compute_res_net"],
            "tpp2_state.draw_background": methods["draw_background"],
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
            function method_popeye_videoram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_fg_tilemap.mark_tile_dirty"], __L1 = __l["mark_tile_dirty"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_videoram"), offset, data);
                (__L0 ?? runtime.memberCall(members.m_fg_tilemap, "mark_tile_dirty", 0, __L1))(offset);
            }
            function method_popeye_colorram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_fg_tilemap.mark_tile_dirty"], __L1 = __l["mark_tile_dirty"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_colorram"), offset, data);
                (__L0 ?? runtime.memberCall(members.m_fg_tilemap, "mark_tile_dirty", 0, __L1))(offset);
            }
            function method_background_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                let shift = (((((((offset) >>> (12)) & 1)) ? (4) : (0))) | 0);
                offset = (((offset) >>> (0)) & ((1 << (12)) - 1));
                runtime.writeIndex(runtime.writableMember("m_background_ram"), offset, ((((runtime.readIndex((members.m_background_ram ?? runtime.member("m_background_ram")), offset)) & ((~((15) << (shift)))))) | (((((data) & (15))) << (shift)))));
            }
            function method_protection_r(runtime, offset) {
                const members = runtime.members;
                if ((((offset) === (0)) ? 1 : 0)) {
                    return (((((((members.m_prot1 ?? runtime.member("m_prot1"))) << ((members.m_prot_shift ?? runtime.member("m_prot_shift"))))) | (__shr_protection_r(runtime, (members.m_prot0 ?? runtime.member("m_prot0")), ((8) - ((members.m_prot_shift ?? runtime.member("m_prot_shift")))))))) & (255));
                }
                else {
                    return 0;
                }
            }
            function __shr_protection_r(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_protection_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                if ((((offset) === (0)) ? 1 : 0)) {
                    members.m_prot_shift = ((((data) & (7))) & 0xff);
                }
                else {
                    members.m_prot0 = (((members.m_prot1 ?? runtime.member("m_prot1"))) & 0xff);
                    members.m_prot1 = ((data) & 0xff);
                }
            }
            function method_refresh_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["tnx1_state::refresh_w__base"];
                data = ((data) & 0xff);
                (__L0 ? __L0(offset, data) : runtime.macro("tnx1_state::refresh_w__base", offset, data));
                members.m_watchdog_enabled = (((((((((offset) >>> (9))) & (1))) !== (0)) ? 1 : 0)) ? 1 : 0);
            }
            function method_screen_update(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_io_mconf.read"], __L1 = __l["read"], __L2 = __l["m_fg_tilemap.draw"], __L3 = __l["draw"], __L4 = __l["bm.pix"], __L5 = __l["pix"], __L6 = __l["bm_last.pix"];
                let __t0, __t1;
                const h_m_bitmap = members.m_bitmap ?? runtime.member("m_bitmap");
                let ilmode = (__L0 ?? runtime.memberCall(members.m_io_mconf, "read", 0, __L1))();
                let bm = ((((((__t1 = ilmode) == null ? 0 : Number(__t1)) === 0) ? 1 : 0)) ? (bitmap) : (runtime.readIndex(h_m_bitmap, (members.m_field ?? runtime.member("m_field")))));
                (runtime.overrides["update_palette"] ? runtime.overrides["update_palette"]() : method_update_palette(runtime));
                (runtime.overrides["draw_background"] ? runtime.overrides["draw_background"](bm, cliprect) : method_draw_background(runtime, bm, cliprect));
                (runtime.overrides["draw_sprites"] ? runtime.overrides["draw_sprites"](bm, cliprect) : method_draw_sprites(runtime, bm, cliprect));
                (__L2 ?? runtime.memberCall(members.m_fg_tilemap, "draw", 0, __L3))(screen, bm, cliprect, 0, 0);
                if (((Number(ilmode) === Number(1)) ? 1 : 0)) {
                    for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                        if (((Number(((y) & (1))) === Number((members.m_field ?? runtime.member("m_field")))) ? 1 : 0)) {
                            for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                bitmap["pix="](y, x, 0);
                            }
                        }
                        else {
                            for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                bitmap["pix="](y, x, (__L4 ?? runtime.memberCall(bm, "pix", 0, __L5))(y, x));
                            }
                        }
                    }
                }
                else {
                    if (((Number(ilmode) === Number(2)) ? 1 : 0)) {
                        for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                            let bm_last = runtime.readIndex(h_m_bitmap, (((members.m_field ?? runtime.member("m_field"))) ^ (1)));
                            if (((Number(((y) & (1))) === Number((members.m_field ?? runtime.member("m_field")))) ? 1 : 0)) {
                                for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                    bitmap["pix="](y, x, (__L6 ?? runtime.memberCall(bm_last, "pix", 0, __L5))(y, x));
                                }
                            }
                            else {
                                for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                    bitmap["pix="](y, x, (__L4 ?? runtime.memberCall(bm, "pix", 0, __L5))(y, x));
                                }
                            }
                        }
                    }
                }
                return 0;
            }
            function method_update_palette(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_palette.set_pen_colors"], __L1 = __l["m_palette.set_pen_color"], __L2 = __l["rgb_t"];
                const h_m_color_prom = members.m_color_prom ?? runtime.member("m_color_prom");
                const h_mb7051_decode_info = members.mb7051_decode_info ?? runtime.member("mb7051_decode_info");
                const h_txt_mb7051_net_info = members.txt_mb7051_net_info ?? runtime.member("txt_mb7051_net_info");
                const h_mb7052_decode_info = members.mb7052_decode_info ?? runtime.member("mb7052_decode_info");
                const h_obj_mb7052_net_info = members.obj_mb7052_net_info ?? runtime.member("obj_mb7052_net_info");
                if ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) ^ ((members.m_palette_bank_cache ?? runtime.member("m_palette_bank_cache"))))) & (8))) {
                    let color_prom = __addr_update_palette(runtime, h_m_color_prom, ((16) * ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) & (8))) >>> (3)))));
                    let rgb = [];
                    (runtime.overrides["compute_res_net_all"] ? runtime.overrides["compute_res_net_all"](rgb, color_prom, h_mb7051_decode_info, (runtime.overrides["bak_mb7051_net_info"] ? runtime.overrides["bak_mb7051_net_info"]() : method_bak_mb7051_net_info(runtime))) : method_compute_res_net_all(runtime, rgb, color_prom, h_mb7051_decode_info, (runtime.overrides["bak_mb7051_net_info"] ? runtime.overrides["bak_mb7051_net_info"]() : method_bak_mb7051_net_info(runtime))));
                    (__L0 ?? runtime.memberCall(members.m_palette, "set_pen_colors", 0, undefined))(0, rgb);
                }
                if ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) ^ ((members.m_palette_bank_cache ?? runtime.member("m_palette_bank_cache"))))) & (8))) {
                    let color_prom = __addr_update_palette(runtime, __addr_update_palette(runtime, h_m_color_prom, 32), ((16) * ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) & (8))) >>> (3)))));
                    for (let i = ((0) | 0); (((i) < (16)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        let r = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"](((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 0)) & (7)), 0, h_txt_mb7051_net_info) : method_compute_res_net(runtime, ((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 0)) & (7)), 0, h_txt_mb7051_net_info))) | 0);
                        let g = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"](((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 3)) & (7)), 1, h_txt_mb7051_net_info) : method_compute_res_net(runtime, ((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 3)) & (7)), 1, h_txt_mb7051_net_info))) | 0);
                        let b = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"](((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 6)) & (3)), 2, h_txt_mb7051_net_info) : method_compute_res_net(runtime, ((__shr_update_palette(runtime, runtime.readIndex(color_prom, i), 6)) & (3)), 2, h_txt_mb7051_net_info))) | 0);
                        (__L1 ?? runtime.memberCall(members.m_palette, "set_pen_color", 0, undefined))(((((16) + (((2) * (i))))) + (0)), 4278190080);
                        (__L1 ?? runtime.memberCall(members.m_palette, "set_pen_color", 0, undefined))(((((16) + (((2) * (i))))) + (1)), (__L2 ? __L2(r, g, b) : runtime.macro("rgb_t", r, g, b)));
                    }
                }
                if ((((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) ^ ((members.m_palette_bank_cache ?? runtime.member("m_palette_bank_cache"))))) & (7))) {
                    let color_prom = __addr_update_palette(runtime, (members.m_color_prom_spr ?? runtime.member("m_color_prom_spr")), ((32) * ((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) & (7)))));
                    let rgb = [];
                    (runtime.overrides["compute_res_net_all"] ? runtime.overrides["compute_res_net_all"](rgb, color_prom, h_mb7052_decode_info, h_obj_mb7052_net_info) : method_compute_res_net_all(runtime, rgb, color_prom, h_mb7052_decode_info, h_obj_mb7052_net_info));
                    (__L0 ?? runtime.memberCall(members.m_palette, "set_pen_colors", 0, undefined))(48, rgb);
                }
                members.m_palette_bank_cache = (((members.m_palette_bank ?? runtime.member("m_palette_bank"))) & 0xff);
            }
            function __shr_update_palette(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function __addr_update_palette(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_compute_res_net_all(runtime, rgb, prom, rdi, di) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["rgb_t"];
                let __t0, __t1, __t2, __t3, __t4;
                (rgb = runtime.resize(rgb, __add_compute_res_net_all(runtime, runtime.subtract(rdi.end, rdi.start), 1)));
                for (let i = ((rdi.start) | 0); ((Number(i) <= Number(rdi.end)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let t = [0, 0, 0];
                    for (let j = ((0) | 0); ((Number(j) < Number(rdi.numcomp)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                        for (let k = ((0) | 0); (((k) < (3)) ? 1 : 0); k = ((((k) + (1))) | 0)) {
                            let s = (((__t0 = rdi.shift, __t0 !== null && typeof __t0 === 'object' && __t0.generatedPointer === true && __t0.path === undefined && __t0.target === undefined && (ArrayBuffer.isView(__t0.source) || Array.isArray(__t0.source)) ? (__t0.source[__t0.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t0) ? (__t0[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t0, ((((3) * (j))) + (k))))) | 0);
                            if ((((s) > (0)) ? 1 : 0)) {
                                t[k] = (((t[k] ?? 0)) | (((__shr_compute_res_net_all(runtime, runtime.readIndex(prom, __add_compute_res_net_all(runtime, i, (__t1 = rdi.offset, __t1 !== null && typeof __t1 === 'object' && __t1.generatedPointer === true && __t1.path === undefined && __t1.target === undefined && (ArrayBuffer.isView(__t1.source) || Array.isArray(__t1.source)) ? (__t1.source[__t1.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t1) ? (__t1[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t1, ((((3) * (j))) + (k)))))), s)) & ((__t2 = rdi.mask, __t2 !== null && typeof __t2 === 'object' && __t2.generatedPointer === true && __t2.path === undefined && __t2.target === undefined && (ArrayBuffer.isView(__t2.source) || Array.isArray(__t2.source)) ? (__t2.source[__t2.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t2) ? (__t2[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t2, ((((3) * (j))) + (k))))))));
                            }
                            else {
                                t[k] = (((t[k] ?? 0)) | (((((runtime.readIndex(prom, __add_compute_res_net_all(runtime, i, (__t3 = rdi.offset, __t3 !== null && typeof __t3 === 'object' && __t3.generatedPointer === true && __t3.path === undefined && __t3.target === undefined && (ArrayBuffer.isView(__t3.source) || Array.isArray(__t3.source)) ? (__t3.source[__t3.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t3) ? (__t3[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t3, ((((3) * (j))) + (k))))))) << (((0) - (s))))) & ((__t4 = rdi.mask, __t4 !== null && typeof __t4 === 'object' && __t4.generatedPointer === true && __t4.path === undefined && __t4.target === undefined && (ArrayBuffer.isView(__t4.source) || Array.isArray(__t4.source)) ? (__t4.source[__t4.offset + (((((3) * (j))) + (k)))] ?? 0) : ArrayBuffer.isView(__t4) ? (__t4[((((3) * (j))) + (k))] ?? 0) : runtime.readIndex(__t4, ((((3) * (j))) + (k))))))));
                            }
                        }
                    }
                    let r = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"]((t[0] ?? 0), 0, di) : method_compute_res_net(runtime, (t[0] ?? 0), 0, di))) & 0xff);
                    let g = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"]((t[1] ?? 0), 1, di) : method_compute_res_net(runtime, (t[1] ?? 0), 1, di))) & 0xff);
                    let b = (((runtime.overrides["compute_res_net"] ? runtime.overrides["compute_res_net"]((t[2] ?? 0), 2, di) : method_compute_res_net(runtime, (t[2] ?? 0), 2, di))) & 0xff);
                    runtime.writeIndex(rgb, ((i) - (rdi.start)), (__L0 ? __L0(r, g, b) : runtime.macro("rgb_t", r, g, b)));
                }
            }
            function __add_compute_res_net_all(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_compute_res_net_all(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_compute_res_net(runtime, inputs, channel, di) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["fatalerror"];
                let __t0, __t1, __t2, __t3, __t4, __t5, __t6, __t7, __t8, __t9, __t10, __t11, __t12, __t13, __t14, __t15, __t16, __t17, __t18, __t19, __t20, __t21, __t22, __t23, __t24, __t25, __t26, __t27;
                let rTotal = 0;
                let v = 0;
                let vBias = (__t0 = di.rgb, __t0 !== null && typeof __t0 === 'object' && __t0.generatedPointer === true && __t0.path === undefined && __t0.target === undefined && (ArrayBuffer.isView(__t0.source) || Array.isArray(__t0.source)) ? (__t0.source[__t0.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t0) ? (__t0[channel] ?? 0) : runtime.readIndex(__t0, channel)).vBias;
                let vOH = di.vOH;
                let vOL = di.vOL;
                let minout = (__t1 = di.rgb, __t1 !== null && typeof __t1 === 'object' && __t1.generatedPointer === true && __t1.path === undefined && __t1.target === undefined && (ArrayBuffer.isView(__t1.source) || Array.isArray(__t1.source)) ? (__t1.source[__t1.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t1) ? (__t1[channel] ?? 0) : runtime.readIndex(__t1, channel)).minout;
                let cut = (__t2 = di.rgb, __t2 !== null && typeof __t2 === 'object' && __t2.generatedPointer === true && __t2.path === undefined && __t2.target === undefined && (ArrayBuffer.isView(__t2.source) || Array.isArray(__t2.source)) ? (__t2.source[__t2.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t2) ? (__t2[channel] ?? 0) : runtime.readIndex(__t2, channel)).cut;
                let vcc = di.vcc;
                let ttlHRes = 0;
                let rGnd = (__t3 = di.rgb, __t3 !== null && typeof __t3 === 'object' && __t3.generatedPointer === true && __t3.path === undefined && __t3.target === undefined && (ArrayBuffer.isView(__t3.source) || Array.isArray(__t3.source)) ? (__t3.source[__t3.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t3) ? (__t3[channel] ?? 0) : runtime.readIndex(__t3, channel)).rGnd;
                let OpenCol = ((di.OpenCol) & 0xff);
                switch (((di.options) & (7))) {
                    case 0:
                        {
                            break;
                        }
                    case 1:
                        {
                            minout = 0;
                            cut = 0;
                            break;
                        }
                    case 2:
                        {
                            minout = 0.9;
                            cut = 0;
                            break;
                        }
                    case 3:
                        {
                            minout = 0;
                            cut = 0.7;
                            break;
                        }
                    case 4:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown amplifier type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown amplifier type\n"));
                        }
                }
                switch (((di.options) & (8))) {
                    case 0:
                        {
                            vcc = 5;
                            break;
                        }
                    case 8:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown vcc type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown vcc type\n"));
                        }
                }
                switch (((di.options) & (48))) {
                    case 0:
                        {
                            break;
                        }
                    case 16:
                        {
                            vBias = 5;
                            break;
                        }
                    case 32:
                        {
                            vBias = 4;
                            break;
                        }
                    case 48:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown vcc type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown vcc type\n"));
                        }
                }
                switch (((di.options) & (768))) {
                    case 0:
                        {
                            OpenCol = ((1) & 0xff);
                            vOL = 0.05;
                            break;
                        }
                    case 256:
                        {
                            vOL = 0;
                            vOH = vcc;
                            OpenCol = ((0) & 0xff);
                            break;
                        }
                    case 512:
                        {
                            vOL = 0.05;
                            vOH = 4;
                            ttlHRes = 50;
                            OpenCol = ((0) & 0xff);
                            break;
                        }
                    case 768:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown vin type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown vin type\n"));
                        }
                }
                switch ((((__t4 = di.rgb, __t4 !== null && typeof __t4 === 'object' && __t4.generatedPointer === true && __t4.path === undefined && __t4.target === undefined && (ArrayBuffer.isView(__t4.source) || Array.isArray(__t4.source)) ? (__t4.source[__t4.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t4) ? (__t4[channel] ?? 0) : runtime.readIndex(__t4, channel)).options) & (7))) {
                    case 0:
                        {
                            break;
                        }
                    case 1:
                        {
                            minout = 0;
                            cut = 0;
                            break;
                        }
                    case 2:
                        {
                            minout = 0.7;
                            cut = 0;
                            break;
                        }
                    case 3:
                        {
                            minout = 0;
                            cut = 0.7;
                            break;
                        }
                    case 4:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown amplifier type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown amplifier type\n"));
                        }
                }
                switch ((((__t5 = di.rgb, __t5 !== null && typeof __t5 === 'object' && __t5.generatedPointer === true && __t5.path === undefined && __t5.target === undefined && (ArrayBuffer.isView(__t5.source) || Array.isArray(__t5.source)) ? (__t5.source[__t5.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t5) ? (__t5[channel] ?? 0) : runtime.readIndex(__t5, channel)).options) & (48))) {
                    case 0:
                        {
                            break;
                        }
                    case 16:
                        {
                            vBias = 5;
                            break;
                        }
                    case 32:
                        {
                            vBias = 4;
                            break;
                        }
                    case 48:
                        {
                            break;
                        }
                    default:
                        {
                            (__L0 ? __L0("compute_res_net: Unknown vcc type\n") : runtime.macro("fatalerror", "compute_res_net: Unknown vcc type\n"));
                        }
                }
                switch (((di.options) & (12288))) {
                    case 4096:
                    case 8192:
                        {
                            break;
                        }
                    case 12288:
                        {
                            if ((((rGnd) !== (0)) ? 1 : 0)) {
                                rGnd = ((((rGnd) * (5600))) / (((rGnd) + (5600))));
                            }
                            else {
                                rGnd = 5600;
                            }
                            break;
                        }
                }
                for (let i = ((0) | 0); ((Number(i) < Number((__t6 = di.rgb, __t6 !== null && typeof __t6 === 'object' && __t6.generatedPointer === true && __t6.path === undefined && __t6.target === undefined && (ArrayBuffer.isView(__t6.source) || Array.isArray(__t6.source)) ? (__t6.source[__t6.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t6) ? (__t6[channel] ?? 0) : runtime.readIndex(__t6, channel)).num)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let level = ((((((inputs) >> (i))) & (1))) | 0);
                    if ((((((Number((__t8 = (__t7 = di.rgb, __t7 !== null && typeof __t7 === 'object' && __t7.generatedPointer === true && __t7.path === undefined && __t7.target === undefined && (ArrayBuffer.isView(__t7.source) || Array.isArray(__t7.source)) ? (__t7.source[__t7.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t7) ? (__t7[channel] ?? 0) : runtime.readIndex(__t7, channel)).R, __t8 !== null && typeof __t8 === 'object' && __t8.generatedPointer === true && __t8.path === undefined && __t8.target === undefined && (ArrayBuffer.isView(__t8.source) || Array.isArray(__t8.source)) ? (__t8.source[__t8.offset + (i)] ?? 0) : ArrayBuffer.isView(__t8) ? (__t8[i] ?? 0) : runtime.readIndex(__t8, i))) !== Number(0)) ? 1 : 0)) && (((level) ? 0 : 1))) ? 1 : 0)) {
                        if (OpenCol) {
                            rTotal = ((rTotal) + (((1) / ((__t10 = (__t9 = di.rgb, __t9 !== null && typeof __t9 === 'object' && __t9.generatedPointer === true && __t9.path === undefined && __t9.target === undefined && (ArrayBuffer.isView(__t9.source) || Array.isArray(__t9.source)) ? (__t9.source[__t9.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t9) ? (__t9[channel] ?? 0) : runtime.readIndex(__t9, channel)).R, __t10 !== null && typeof __t10 === 'object' && __t10.generatedPointer === true && __t10.path === undefined && __t10.target === undefined && (ArrayBuffer.isView(__t10.source) || Array.isArray(__t10.source)) ? (__t10.source[__t10.offset + (i)] ?? 0) : ArrayBuffer.isView(__t10) ? (__t10[i] ?? 0) : runtime.readIndex(__t10, i))))));
                            v = ((v) + (((vOL) / ((__t12 = (__t11 = di.rgb, __t11 !== null && typeof __t11 === 'object' && __t11.generatedPointer === true && __t11.path === undefined && __t11.target === undefined && (ArrayBuffer.isView(__t11.source) || Array.isArray(__t11.source)) ? (__t11.source[__t11.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t11) ? (__t11[channel] ?? 0) : runtime.readIndex(__t11, channel)).R, __t12 !== null && typeof __t12 === 'object' && __t12.generatedPointer === true && __t12.path === undefined && __t12.target === undefined && (ArrayBuffer.isView(__t12.source) || Array.isArray(__t12.source)) ? (__t12.source[__t12.offset + (i)] ?? 0) : ArrayBuffer.isView(__t12) ? (__t12[i] ?? 0) : runtime.readIndex(__t12, i))))));
                        }
                        else {
                            rTotal = ((rTotal) + (((1) / ((__t14 = (__t13 = di.rgb, __t13 !== null && typeof __t13 === 'object' && __t13.generatedPointer === true && __t13.path === undefined && __t13.target === undefined && (ArrayBuffer.isView(__t13.source) || Array.isArray(__t13.source)) ? (__t13.source[__t13.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t13) ? (__t13[channel] ?? 0) : runtime.readIndex(__t13, channel)).R, __t14 !== null && typeof __t14 === 'object' && __t14.generatedPointer === true && __t14.path === undefined && __t14.target === undefined && (ArrayBuffer.isView(__t14.source) || Array.isArray(__t14.source)) ? (__t14.source[__t14.offset + (i)] ?? 0) : ArrayBuffer.isView(__t14) ? (__t14[i] ?? 0) : runtime.readIndex(__t14, i))))));
                            v = ((v) + (((vOL) / ((__t16 = (__t15 = di.rgb, __t15 !== null && typeof __t15 === 'object' && __t15.generatedPointer === true && __t15.path === undefined && __t15.target === undefined && (ArrayBuffer.isView(__t15.source) || Array.isArray(__t15.source)) ? (__t15.source[__t15.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t15) ? (__t15[channel] ?? 0) : runtime.readIndex(__t15, channel)).R, __t16 !== null && typeof __t16 === 'object' && __t16.generatedPointer === true && __t16.path === undefined && __t16.target === undefined && (ArrayBuffer.isView(__t16.source) || Array.isArray(__t16.source)) ? (__t16.source[__t16.offset + (i)] ?? 0) : ArrayBuffer.isView(__t16) ? (__t16[i] ?? 0) : runtime.readIndex(__t16, i))))));
                        }
                    }
                }
                if (((((__t18 = (__t17 = di.rgb, __t17 !== null && typeof __t17 === 'object' && __t17.generatedPointer === true && __t17.path === undefined && __t17.target === undefined && (ArrayBuffer.isView(__t17.source) || Array.isArray(__t17.source)) ? (__t17.source[__t17.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t17) ? (__t17[channel] ?? 0) : runtime.readIndex(__t17, channel)).rBias) == null ? 0 : Number(__t18)) !== 0) ? 1 : 0)) {
                    rTotal = ((rTotal) + (((1) / ((__t19 = di.rgb, __t19 !== null && typeof __t19 === 'object' && __t19.generatedPointer === true && __t19.path === undefined && __t19.target === undefined && (ArrayBuffer.isView(__t19.source) || Array.isArray(__t19.source)) ? (__t19.source[__t19.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t19) ? (__t19[channel] ?? 0) : runtime.readIndex(__t19, channel)).rBias))));
                    v = ((v) + (((vBias) / ((__t20 = di.rgb, __t20 !== null && typeof __t20 === 'object' && __t20.generatedPointer === true && __t20.path === undefined && __t20.target === undefined && (ArrayBuffer.isView(__t20.source) || Array.isArray(__t20.source)) ? (__t20.source[__t20.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t20) ? (__t20[channel] ?? 0) : runtime.readIndex(__t20, channel)).rBias))));
                }
                if ((((rGnd) !== (0)) ? 1 : 0)) {
                    rTotal = ((rTotal) + (((1) / (rGnd))));
                }
                if (((Number(((di.options) & (768))) === Number(512)) ? 1 : 0)) {
                    if ((((((v) / (rTotal))) > (vOH)) ? 1 : 0)) {
                        OpenCol = ((1) & 0xff);
                    }
                }
                for (let i = ((0) | 0); ((Number(i) < Number((__t21 = di.rgb, __t21 !== null && typeof __t21 === 'object' && __t21.generatedPointer === true && __t21.path === undefined && __t21.target === undefined && (ArrayBuffer.isView(__t21.source) || Array.isArray(__t21.source)) ? (__t21.source[__t21.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t21) ? (__t21[channel] ?? 0) : runtime.readIndex(__t21, channel)).num)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let level = ((((((inputs) >> (i))) & (1))) | 0);
                    if ((((((Number((__t23 = (__t22 = di.rgb, __t22 !== null && typeof __t22 === 'object' && __t22.generatedPointer === true && __t22.path === undefined && __t22.target === undefined && (ArrayBuffer.isView(__t22.source) || Array.isArray(__t22.source)) ? (__t22.source[__t22.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t22) ? (__t22[channel] ?? 0) : runtime.readIndex(__t22, channel)).R, __t23 !== null && typeof __t23 === 'object' && __t23.generatedPointer === true && __t23.path === undefined && __t23.target === undefined && (ArrayBuffer.isView(__t23.source) || Array.isArray(__t23.source)) ? (__t23.source[__t23.offset + (i)] ?? 0) : ArrayBuffer.isView(__t23) ? (__t23[i] ?? 0) : runtime.readIndex(__t23, i))) !== Number(0)) ? 1 : 0)) && (level)) ? 1 : 0)) {
                        if (OpenCol) {
                            rTotal = ((rTotal) + (0));
                            v = ((v) + (0));
                        }
                        else {
                            rTotal = ((rTotal) + (((1) / (__add_compute_res_net(runtime, (__t25 = (__t24 = di.rgb, __t24 !== null && typeof __t24 === 'object' && __t24.generatedPointer === true && __t24.path === undefined && __t24.target === undefined && (ArrayBuffer.isView(__t24.source) || Array.isArray(__t24.source)) ? (__t24.source[__t24.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t24) ? (__t24[channel] ?? 0) : runtime.readIndex(__t24, channel)).R, __t25 !== null && typeof __t25 === 'object' && __t25.generatedPointer === true && __t25.path === undefined && __t25.target === undefined && (ArrayBuffer.isView(__t25.source) || Array.isArray(__t25.source)) ? (__t25.source[__t25.offset + (i)] ?? 0) : ArrayBuffer.isView(__t25) ? (__t25[i] ?? 0) : runtime.readIndex(__t25, i)), ttlHRes)))));
                            v = ((v) + (((vOH) / (__add_compute_res_net(runtime, (__t27 = (__t26 = di.rgb, __t26 !== null && typeof __t26 === 'object' && __t26.generatedPointer === true && __t26.path === undefined && __t26.target === undefined && (ArrayBuffer.isView(__t26.source) || Array.isArray(__t26.source)) ? (__t26.source[__t26.offset + (channel)] ?? 0) : ArrayBuffer.isView(__t26) ? (__t26[channel] ?? 0) : runtime.readIndex(__t26, channel)).R, __t27 !== null && typeof __t27 === 'object' && __t27.generatedPointer === true && __t27.path === undefined && __t27.target === undefined && (ArrayBuffer.isView(__t27.source) || Array.isArray(__t27.source)) ? (__t27.source[__t27.offset + (i)] ?? 0) : ArrayBuffer.isView(__t27) ? (__t27[i] ?? 0) : runtime.readIndex(__t27, i)), ttlHRes)))));
                        }
                    }
                }
                rTotal = ((1) / (rTotal));
                v = ((v) * (rTotal));
                v = cppMax(+(minout), +(((v) - (cut))));
                switch (((di.options) & (12288))) {
                    case 4096:
                        {
                            v = ((vcc) - (v));
                            break;
                        }
                    case 8192:
                        {
                            v = ((vcc) - (v));
                            v = cppMax(+(0), +(((v) - (0.7))));
                            v = cppMin(+(v), +(((vcc) - (((2) * (0.7))))));
                            v = ((v) / (((vcc) - (1.4))));
                            v = ((v) * (vcc));
                            break;
                        }
                    case 12288:
                        {
                            break;
                        }
                }
                return ((((((((v) * (255))) / (vcc))) + (0.4))) | 0);
            }
            function __add_compute_res_net(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_bak_mb7051_net_info(runtime) {
                const members = runtime.members;
                const h_tpp1_bak_mb7051_net_info = members.tpp1_bak_mb7051_net_info ?? runtime.member("tpp1_bak_mb7051_net_info");
                return h_tpp1_bak_mb7051_net_info;
            }
            function method_draw_background(runtime, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["flip_screen"];
                const h_m_background_scroll = members.m_background_scroll ?? runtime.member("m_background_scroll");
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let rovi = ((__add_draw_background(runtime, (((__L0 ? __L0() : runtime.macro("flip_screen"))) ? (((Math.trunc((y) / (2))) ^ (255))) : (Math.trunc((y) / (2)))), runtime.readIndex(h_m_background_scroll, 1))) & 0xffff);
                    for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                        let roh = ((__add_draw_background(runtime, ((56) + (Math.trunc((x) / (2)))), runtime.readIndex(h_m_background_scroll, 0))) & 0xff);
                        let shift = (((((((rovi) >>> (7)) & 1)) ? (4) : (0))) | 0);
                        bitmap["pix="](y, x, ((__shr_draw_background(runtime, runtime.readIndex((members.m_background_ram ?? runtime.member("m_background_ram")), (((((rovi) >>> (8)) & 1)) ? ((((((((rovi) >>> (1)) & ((1 << (6)) - 1))) << (6))) | ((((roh) >>> (2)) & ((1 << (6)) - 1))))) : (0))), shift)) & (15)));
                    }
                }
            }
            function __add_draw_background(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_draw_background(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_draw_sprites(runtime, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sprite_bitmap.fill"], __L1 = __l["fill"], __L2 = __l["STRUCT_ARRAY"], __L3 = __l["flip_screen"], __L4 = __l["m_gfxdecode.gfx"], __L5 = __l["gfx.colorbase"], __L6 = __l["colorbase"], __L7 = __l["gfx.granularity"], __L8 = __l["granularity"], __L9 = __l["gfx.colors"], __L10 = __l["colors"], __L11 = __l["gfx.elements"], __L12 = __l["elements"], __L13 = __l["gfx.get_data"], __L14 = __l["get_data"], __L15 = __l["gfx.rowbytes"], __L16 = __l["rowbytes"], __L17 = __l["copybitmap_trans"];
                let __t0, __t1, __t2, __t3, __t4, __t5;
                const h_m_palette = members.m_palette ?? runtime.member("m_palette");
                (__L0 ?? runtime.memberCall(members.m_sprite_bitmap, "fill", 0, __L1))(0, cliprect);
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let attributes = (__L2 ? __L2(64, "row", 0, "sx", 0, "color", 0, "code", 0, "flipx", 0, "flipy", 0) : runtime.macro("STRUCT_ARRAY", 64, "row", 0, "sx", 0, "color", 0, "code", 0, "flipx", 0, "flipy", 0));
                    for (let offs = ((4) | 0); ((Number(offs) < Number(runtime.container(members.m_dmasource, "bytes"))) ? 1 : 0); offs = ((((offs) + (4))) | 0)) {
                        let sy = ((((512) - (((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (1)))) * (2))))) | 0);
                        let row = ((((y) - (sy))) | 0);
                        if ((__L3 ? __L3() : runtime.macro("flip_screen"))) {
                            sy = ((((sy) ^ (511))) | 0);
                            row = ((((sy) - (y))) | 0);
                        }
                        if (((((((row) >= (0)) ? 1 : 0)) && ((((row) < (16)) ? 1 : 0))) ? 1 : 0)) {
                            let a = __addr_draw_sprites(runtime, attributes, __shr_draw_sprites(runtime, runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), offs), 2));
                            __deref_draw_sprites(runtime, a).sx = ((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), offs)) * (2));
                            __deref_draw_sprites(runtime, a).row = row;
                            __deref_draw_sprites(runtime, a).code = ((((((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (2)))) & (127))) + (((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (3)))) & (16))) << (3))))) + (((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (3)))) & (4))) << (6))))) ^ (511));
                            __deref_draw_sprites(runtime, a).color = ((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (3)))) & (7));
                            __deref_draw_sprites(runtime, a).flipx = ((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (2)))) & (128))) ? (15) : (0));
                            __deref_draw_sprites(runtime, a).flipy = ((((runtime.readIndex((members.m_sprite_ram ?? runtime.member("m_sprite_ram")), ((offs) + (3)))) & (8))) ? (15) : (0));
                        }
                    }
                    let flipx = ((0) | 0);
                    for (let i = ((0) | 0); (((i) < (64)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        let a = __addr_draw_sprites(runtime, attributes, i);
                        if (((((__t0 = __deref_draw_sprites(runtime, a).color) == null ? 0 : Number(__t0)) !== 0) ? 1 : 0)) {
                            let gfx = (__L4 ?? runtime.memberCall(members.m_gfxdecode, "gfx", 0, undefined))(1);
                            let pal = h_m_palette["pen&"](__add_draw_sprites(runtime, (__L5 ?? runtime.memberCall(gfx, "colorbase", 0, __L6))(), (((__L7 ?? runtime.memberCall(gfx, "granularity", 0, __L8))()) * (((__deref_draw_sprites(runtime, a).color) % ((__L9 ?? runtime.memberCall(gfx, "colors", 0, __L10))()))))));
                            let pal$s = undefined, pal$o = 0;
                            if (ArrayBuffer.isView(pal) || Array.isArray(pal))
                                pal$s = pal;
                            else if (pal !== null && typeof pal === 'object' && pal.generatedPointer === true && pal.path === undefined && pal.target === undefined && (ArrayBuffer.isView(pal.source) || Array.isArray(pal.source))) {
                                pal$s = pal.source;
                                pal$o = pal.offset;
                            }
                            let source_base = (__L13 ?? runtime.memberCall(gfx, "get_data", 0, __L14))(((__deref_draw_sprites(runtime, a).code) % ((__L11 ?? runtime.memberCall(gfx, "elements", 0, __L12))())));
                            let source = __addr_draw_sprites(runtime, source_base, ((((__deref_draw_sprites(runtime, a).row) ^ (__deref_draw_sprites(runtime, a).flipy))) * ((__L15 ?? runtime.memberCall(gfx, "rowbytes", 0, __L16))())));
                            let source$s = undefined, source$o = 0;
                            if (ArrayBuffer.isView(source) || Array.isArray(source))
                                source$s = source;
                            else if (source !== null && typeof source === 'object' && source.generatedPointer === true && source.path === undefined && source.target === undefined && (ArrayBuffer.isView(source.source) || Array.isArray(source.source))) {
                                source$s = source.source;
                                source$o = source.offset;
                            }
                            if (((((runtime.overrides["bootleg_sprites"] ? runtime.overrides["bootleg_sprites"]() : method_bootleg_sprites(runtime))) && (((Number(flipx) !== Number(__deref_draw_sprites(runtime, a).flipx)) ? 1 : 0))) ? 1 : 0)) {
                                let px = ((runtime.subtract(__deref_draw_sprites(runtime, a).sx, 7)) | 0);
                                if (((((((px) >= (0)) ? 1 : 0)) && ((((px) < (512)) ? 1 : 0))) ? 1 : 0)) {
                                    if ((__L3 ? __L3() : runtime.macro("flip_screen"))) {
                                        px = ((((px) ^ (511))) | 0);
                                    }
                                    (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))["pix="](y, px, 0);
                                }
                                flipx = ((__deref_draw_sprites(runtime, a).flipx) | 0);
                            }
                            for (let x = ((0) | 0); (((x) < (16)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                                let px = ((runtime.subtract(__add_draw_sprites(runtime, __deref_draw_sprites(runtime, a).sx, x), 6)) | 0);
                                if (((((((px) >= (0)) ? 1 : 0)) && ((((px) < (512)) ? 1 : 0))) ? 1 : 0)) {
                                    if ((__L3 ? __L3() : runtime.macro("flip_screen"))) {
                                        px = ((((px) ^ (511))) | 0);
                                    }
                                    let p = (((source$s !== undefined ? (source$s[source$o + (((x) ^ (__deref_draw_sprites(runtime, a).flipx)))] ?? 0) : runtime.readIndex(source, ((x) ^ (__deref_draw_sprites(runtime, a).flipx))))) & 0xffff);
                                    if (p) {
                                        p = (((pal$s !== undefined ? (pal$s[pal$o + (p)] ?? 0) : runtime.readIndex(pal, p))) & 0xffff);
                                    }
                                    (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))["pix="](y, px, p);
                                }
                            }
                        }
                    }
                }
                (__L17 ? __L17(bitmap, __deref_draw_sprites(runtime, (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))), 0, 0, 0, 0, cliprect, 0) : runtime.macro("copybitmap_trans", bitmap, __deref_draw_sprites(runtime, (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))), 0, 0, 0, 0, cliprect, 0));
            }
            function __add_draw_sprites(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_draw_sprites(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function __addr_draw_sprites(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function __deref_draw_sprites(runtime, p) {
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
            function method_bootleg_sprites(runtime) {
                const members = runtime.members;
                return 0;
            }
            function method_screen_vblank(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["tnx1_state::screen_vblank__base"], __L1 = __l["m_maincpu.set_input_line"], __L2 = __l["m_aysnd.reset"];
                let __t0;
                (__L0 ? __L0(state) : runtime.macro("tnx1_state::screen_vblank__base", state));
                if (state) {
                    let watchdog_counter = (((members.m_watchdog_counter ?? runtime.member("m_watchdog_counter"))) & 0xff);
                    if (((((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) || ((((members.m_watchdog_enabled ?? runtime.member("m_watchdog_enabled"))) ? 0 : 1))) ? 1 : 0)) {
                        watchdog_counter = ((0) & 0xff);
                    }
                    else {
                        watchdog_counter = ((((((watchdog_counter) + (1))) & (15))) & 0xff);
                    }
                    if (((((watchdog_counter) ^ ((members.m_watchdog_counter ?? runtime.member("m_watchdog_counter"))))) & (4))) {
                        (__L1 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(-2, ((((watchdog_counter) & (4))) ? (1) : (0)));
                        (__L2 ?? runtime.memberCall(members.m_aysnd, "reset", 0, undefined))();
                    }
                    members.m_watchdog_counter = ((watchdog_counter) & 0xff);
                }
            }
            function method_popeye_portB_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["flip_screen_set"];
                data = ((data) & 0xff);
                (__L0 ? __L0(((data) & (1))) : runtime.macro("flip_screen_set", ((data) & (1))));
                members.m_dswbit = ((((((data) & (14))) >>> (1))) & 0xff);
            }
            function method_pop_field_r(runtime) {
                const members = runtime.members;
                return (((members.m_field ?? runtime.member("m_field"))) ^ (1));
            }
            function method_tnx1_palette(runtime, palette) {
                const members = runtime.members;
                for (let i = ((0) | 0); (((i) < (256)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let color = ((((((i) & (63))) | (((((i) & (32))) << (1))))) | 0);
                    runtime.writeIndex(runtime.writableMember("m_color_prom_spr"), i, runtime.readIndex((members.m_color_prom_spr ?? runtime.member("m_color_prom_spr")), color));
                }
                members.m_palette_bank_cache = ((-1) & 0xff);
                (runtime.overrides["update_palette"] ? runtime.overrides["update_palette"]() : method_update_palette(runtime));
            }
            function method_refresh_w__base(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                data = ((data) & 0xff);
                let nmi_enabled = (((((((((offset) >>> (8))) & (1))) !== (0)) ? 1 : 0)) ? 1 : 0);
                if (((Number((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) !== Number(nmi_enabled)) ? 1 : 0)) {
                    members.m_nmi_enabled = ((nmi_enabled) ? 1 : 0);
                    if ((((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) ? 0 : 1)) {
                        (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(-1, 0);
                    }
                }
            }
            function method_screen_vblank__base(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_dmasource.target"], __L1 = __l["target"], __L2 = __l["m_sprite_ram.begin"], __L3 = __l["begin"], __L4 = __l["std::copy_n"], __L5 = __l["m_maincpu.set_input_line"];
                let __t0, __t1, __t2;
                const h_m_background_scroll = members.m_background_scroll ?? runtime.member("m_background_scroll");
                const h_m_dmasource = members.m_dmasource ?? runtime.member("m_dmasource");
                if (state) {
                    (__L4 ? __L4((__L0 ?? runtime.memberCall(members.m_dmasource, "target", 0, __L1))(), runtime.container(members.m_dmasource, "bytes"), (__L2 ?? runtime.memberCall(members.m_sprite_ram, "begin", 0, __L3))()) : runtime.macro("std::copy_n", (__L0 ?? runtime.memberCall(members.m_dmasource, "target", 0, __L1))(), runtime.container(members.m_dmasource, "bytes"), (__L2 ?? runtime.memberCall(members.m_sprite_ram, "begin", 0, __L3))()));
                    (__L4 ? __L4((__L0 ?? runtime.memberCall(members.m_dmasource, "target", 0, __L1))(), 3, h_m_background_scroll) : runtime.macro("std::copy_n", (__L0 ?? runtime.memberCall(members.m_dmasource, "target", 0, __L1))(), 3, h_m_background_scroll));
                    members.m_palette_bank = ((runtime.readIndex(h_m_dmasource, 3)) & 0xff);
                    members.m_field = ((((members.m_field) ^ (1))) | 0);
                    if ((members.m_nmi_enabled ?? runtime.member("m_nmi_enabled"))) {
                        (__L5 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(-1, 1);
                    }
                }
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "popeye_videoram_w": method_popeye_videoram_w,
                "popeye_colorram_w": method_popeye_colorram_w,
                "background_w": method_background_w,
                "protection_r": method_protection_r,
                "protection_w": method_protection_w,
                "refresh_w": method_refresh_w,
                "screen_update": method_screen_update,
                "update_palette": method_update_palette,
                "compute_res_net_all": method_compute_res_net_all,
                "compute_res_net": method_compute_res_net,
                "bak_mb7051_net_info": method_bak_mb7051_net_info,
                "draw_background": method_draw_background,
                "draw_sprites": method_draw_sprites,
                "bootleg_sprites": method_bootleg_sprites,
                "screen_vblank": method_screen_vblank,
                "popeye_portB_w": method_popeye_portB_w,
                "pop_field_r": method_pop_field_r,
                "tnx1_palette": method_tnx1_palette,
                "refresh_w__base": method_refresh_w__base,
                "screen_vblank__base": method_screen_vblank__base
            };
            return __methodTable;
        })();
        return {
            "tpp1_state.bak_mb7051_net_info": methods["bak_mb7051_net_info"],
            "tpp1_state.pop_field_r": methods["pop_field_r"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["STRUCT_ARRAY", "begin", "bm.pix", "bm_last.pix", "colorbase", "colors", "copybitmap_trans", "draw", "elements", "fatalerror", "fill", "flip_screen", "flip_screen_set", "get_data", "gfx.colorbase", "gfx.colors", "gfx.elements", "gfx.get_data", "gfx.granularity", "gfx.rowbytes", "granularity", "m_aysnd.reset", "m_dmasource.target", "m_fg_tilemap.draw", "m_fg_tilemap.mark_tile_dirty", "m_gfxdecode.gfx", "m_io_dsw1.read", "m_io_mconf.read", "m_maincpu.set_input_line", "m_palette.set_pen_color", "m_palette.set_pen_colors", "m_sprite_bitmap.fill", "m_sprite_ram.begin", "mark_tile_dirty", "pix", "read", "rgb_t", "rowbytes", "set", "std::copy_n", "target", "tileinfo.set", "tnx1_state::refresh_w__base", "tnx1_state::screen_vblank__base"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
