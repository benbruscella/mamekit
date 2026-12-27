// GENERATED executable machine composition from src/mame/williams/williams.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'sinistar');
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
            const __mame_table_0 = [0, 4, 6, 7, 11, 9, 8];
            function method_vram_select_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_rom_view.select"], __L1 = __l["select"], __L2 = __l["m_rom_view.disable"], __L3 = __l["disable"];
                let __t0;
                data = ((data) & 0xff);
                if ((((data) >>> (0)) & 1)) {
                    (__L0 ?? runtime.memberCall(members.m_rom_view, "select", 0, __L1))(0);
                }
                else {
                    (__L2 ?? runtime.memberCall(members.m_rom_view, "disable", 0, __L3))();
                }
                members.m_cocktail = (((((data) >>> (1)) & 1)) & 0xff);
            }
            function method_video_counter_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"];
                let __t0, __t1;
                if (((Number((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))()) < Number(256)) ? 1 : 0)) {
                    return (((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))()) & (252));
                }
                else {
                    return 252;
                }
            }
            function method_watchdog_reset_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_watchdog.watchdog_reset"];
                let __t0;
                data = ((data) & 0xff);
                if ((((data) === (57)) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_watchdog, "watchdog_reset", 0, undefined))();
                }
            }
            function method_cmos_4bit_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_nvram"), offset, ((data) | (240)));
            }
            function method_blit_core(runtime, space, w, h) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["space.read_byte"], __L1 = __l["read_byte"];
                let dst_stride_256 = ((((((members.m_control ?? runtime.member("m_control"))) >>> (1)) & 1)) ? 1 : 0);
                let src_stride_256 = ((((((members.m_control ?? runtime.member("m_control"))) >>> (0)) & 1)) ? 1 : 0);
                let sxadv = ((((src_stride_256) ? (256) : (1))) | 0);
                let syadv = ((((src_stride_256) ? (1) : (w))) | 0);
                let dxadv = ((((dst_stride_256) ? (256) : (1))) | 0);
                let dyadv = ((((dst_stride_256) ? (1) : (w))) | 0);
                let accesses = ((0) | 0);
                let pixdata = ((0) | 0);
                let shift = ((((((members.m_control ?? runtime.member("m_control"))) >>> (5)) & 1)) ? 1 : 0);
                let sstart = (((members.m_sstart ?? runtime.member("m_sstart"))) & 0xffff);
                let dstart = (((members.m_dstart ?? runtime.member("m_dstart"))) & 0xffff);
                for (let y = ((0) | 0); (((y) < (h)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let source = ((sstart) & 0xffff);
                    let dest = ((dstart) & 0xffff);
                    for (let x = ((0) | 0); (((x) < (w)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                        let rawval = ((runtime.readIndex((members.m_remap ?? runtime.member("m_remap")), (__L0 ?? runtime.memberCall(space, "read_byte", 0, __L1))(source))) & 0xff);
                        if (shift) {
                            pixdata = ((((((pixdata) << (8))) | (rawval))) | 0);
                            runtime.invoke("blit_pixel", space, dest, ((((pixdata) >> (4))) & (255)));
                        }
                        else {
                            runtime.invoke("blit_pixel", space, dest, rawval);
                        }
                        accesses = ((((accesses) + (2))) | 0);
                        source = ((((source) + (sxadv))) & 0xffff);
                        dest = ((((dest) + (dxadv))) & 0xffff);
                    }
                    if (dst_stride_256) {
                        dstart = ((((((dstart) & (65280))) | (((((dstart) + (dyadv))) & (255))))) & 0xffff);
                    }
                    else {
                        dstart = ((((dstart) + (dyadv))) & 0xffff);
                    }
                    if (src_stride_256) {
                        sstart = ((((((sstart) & (65280))) | (((((sstart) + (syadv))) & (255))))) & 0xffff);
                    }
                    else {
                        sstart = ((((sstart) + (syadv))) & 0xffff);
                    }
                }
                return accesses;
            }
            function method___inline_map_1_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_solid_color = data;
            }
            function method___inline_map_2_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_sstart = (((((members.m_sstart ?? runtime.member("m_sstart"))) & (255))) | (((((data) & 0xffff)) << (8))));
            }
            function method___inline_map_3_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_sstart = (((((members.m_sstart ?? runtime.member("m_sstart"))) & (65280))) | (data));
            }
            function method___inline_map_4_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_dstart = (((((members.m_dstart ?? runtime.member("m_dstart"))) & (255))) | (((((data) & 0xffff)) << (8))));
            }
            function method___inline_map_5_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_dstart = (((((members.m_dstart ?? runtime.member("m_dstart"))) & (65280))) | (data));
            }
            function method___inline_map_6_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_width = data;
            }
            function method___inline_map_7_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_height = data;
            }
            function method_sinistar_vram_select_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_blitter.window_enable_w"];
                data = ((data) & 0xff);
                (runtime.overrides["vram_select_w"] ? runtime.overrides["vram_select_w"](data) : method_vram_select_w(runtime, data));
                (__L0 ?? runtime.memberCall(members.m_blitter, "window_enable_w", 0, undefined))((((data) >>> (2)) & 1));
            }
            function method_window_enable_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_window_enable = (((data) >>> (0)) & 1);
            }
            function method_va11_callback(runtime, param) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_pia[1].cb1_w"], __L1 = __l["cb1_w"];
                const h_m_pia = members.m_pia ?? runtime.member("m_pia");
                let scanline = ((param) | 0);
                if ((((scanline) === (256)) ? 1 : 0)) {
                    return;
                }
                (__L0 ?? runtime.memberCall(runtime.readIndex(h_m_pia, 1), "cb1_w", 0, __L1))((((scanline) >>> (5)) & 1));
            }
            function method_count240_callback(runtime, param) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_pia[1].ca1_w"], __L1 = __l["ca1_w"];
                const h_m_pia = members.m_pia ?? runtime.member("m_pia");
                let scanline = ((param) | 0);
                (__L0 ?? runtime.memberCall(runtime.readIndex(h_m_pia, 1), "ca1_w", 0, __L1))((((((scanline) >= (240)) ? 1 : 0)) ? (1) : (0)));
            }
            function method_screen_update(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_palette.pen_color"];
                let __t0, __t1;
                const h_m_paletteram = members.m_paletteram ?? runtime.member("m_paletteram");
                let pens = new Uint32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](16) : new Uint8Array(Math.max(0, Number(16)))));
                for (let x = ((0) | 0); (((x) < (16)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                    pens[x] = (__L0 ?? runtime.memberCall(members.m_palette, "pen_color", 0, undefined))(runtime.readIndex(h_m_paletteram, x));
                }
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let source = __addr_screen_update(runtime, (members.m_videoram ?? runtime.member("m_videoram")), y);
                    let source$s = undefined, source$o = 0;
                    if (ArrayBuffer.isView(source) || Array.isArray(source))
                        source$s = source;
                    else if (source !== null && typeof source === 'object' && source.generatedPointer === true && source.path === undefined && source.target === undefined && (ArrayBuffer.isView(source.source) || Array.isArray(source.source))) {
                        source$s = source.source;
                        source$o = source.offset;
                    }
                    let dest = bitmap["pix&"](y);
                    let dest$s = undefined, dest$o = 0;
                    if (ArrayBuffer.isView(dest) || Array.isArray(dest))
                        dest$s = dest;
                    else if (dest !== null && typeof dest === 'object' && dest.generatedPointer === true && dest.path === undefined && dest.target === undefined && (ArrayBuffer.isView(dest.source) || Array.isArray(dest.source))) {
                        dest$s = dest.source;
                        dest$o = dest.offset;
                    }
                    for (let x = ((((cliprect.min_x) & (-2))) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (2))) | 0)) {
                        let pix = (((source$s !== undefined ? (source$s[source$o + (((Math.trunc((x) / (2))) * (256)))] ?? 0) : runtime.readIndex(source, ((Math.trunc((x) / (2))) * (256))))) & 0xff);
                        ((__t0 = (pens[((pix) >>> (4))] ?? 0)), dest$s !== undefined && typeof __t0 === 'number' ? (dest$s[dest$o + (((x) + (0)))] = __t0) : runtime.writeIndex(dest, ((x) + (0)), __t0));
                        ((__t1 = (pens[((pix) & (15))] ?? 0)), dest$s !== undefined && typeof __t1 === 'number' ? (dest$s[dest$o + (((x) + (1)))] = __t1) : runtime.writeIndex(dest, ((x) + (1)), __t1));
                    }
                }
                return 0;
            }
            function __addr_screen_update(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_snd_cmd_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.synchronize("deferred_snd_cmd_w_2", ((data) | (192)));
            }
            function method_port_0_49way_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_49way_x.read"], __L1 = __l["read"], __L2 = __l["m_49way_y.read"];
                let __t0, __t1;
                return (((((__mame_table_0[(((__shr_port_0_49way_r(runtime, (__L0 ?? runtime.memberCall(members.m_49way_x, "read", 0, __L1))(), 4)) % 7) + 7) % 7] ?? 0)) << (4))) | ((__mame_table_0[(((__shr_port_0_49way_r(runtime, (__L2 ?? runtime.memberCall(members.m_49way_y, "read", 0, __L1))(), 4)) % 7) + 7) % 7] ?? 0)));
            }
            function __shr_port_0_49way_r(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_device_start(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_remap_lookup.get"], __L1 = __l["get"], __L2 = __l["m_proms.found"], __L3 = __l["found"], __L4 = __l["NAME"], __L5 = __l["save_item"];
                let __t0, __t1;
                let dummy_table = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
                members.m_window_enable = 0;
                members.m_remap_lookup = (runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](65536) : new Uint8Array(Math.max(0, Number(65536))));
                members.m_remap = (__L0 ?? runtime.memberCall(members.m_remap_lookup, "get", 0, __L1))();
                for (let i = ((0) | 0); (((i) < (256)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let table = (((__L2 ?? runtime.memberCall(members.m_proms, "found", 0, __L3))()) ? (__addr_device_start(runtime, (members.m_proms ?? runtime.member("m_proms")), ((((i) & (127))) * (16)))) : (dummy_table));
                    let table$s = undefined, table$o = 0;
                    if (ArrayBuffer.isView(table) || Array.isArray(table))
                        table$s = table;
                    else if (table !== null && typeof table === 'object' && table.generatedPointer === true && table.path === undefined && table.target === undefined && (ArrayBuffer.isView(table.source) || Array.isArray(table.source))) {
                        table$s = table.source;
                        table$o = table.offset;
                    }
                    for (let j = ((0) | 0); (((j) < (256)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                        runtime.writeIndex(runtime.writableMember("m_remap_lookup"), ((((i) * (256))) + (j)), (((((table$s !== undefined ? (table$s[table$o + (((j) >> (4)))] ?? 0) : runtime.readIndex(table, ((j) >> (4))))) << (4))) | ((table$s !== undefined ? (table$s[table$o + (((j) & (15)))] ?? 0) : runtime.readIndex(table, ((j) & (15)))))));
                    }
                }
                (__L5 ? __L5((__L4 ? __L4((members.m_window_enable ?? runtime.member("m_window_enable"))) : runtime.macro("NAME", (members.m_window_enable ?? runtime.member("m_window_enable"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_window_enable ?? runtime.member("m_window_enable"))) : runtime.macro("NAME", (members.m_window_enable ?? runtime.member("m_window_enable"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_control ?? runtime.member("m_control"))) : runtime.macro("NAME", (members.m_control ?? runtime.member("m_control"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_control ?? runtime.member("m_control"))) : runtime.macro("NAME", (members.m_control ?? runtime.member("m_control"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_no_even ?? runtime.member("m_no_even"))) : runtime.macro("NAME", (members.m_no_even ?? runtime.member("m_no_even"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_no_even ?? runtime.member("m_no_even"))) : runtime.macro("NAME", (members.m_no_even ?? runtime.member("m_no_even"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_no_odd ?? runtime.member("m_no_odd"))) : runtime.macro("NAME", (members.m_no_odd ?? runtime.member("m_no_odd"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_no_odd ?? runtime.member("m_no_odd"))) : runtime.macro("NAME", (members.m_no_odd ?? runtime.member("m_no_odd"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_solid ?? runtime.member("m_solid"))) : runtime.macro("NAME", (members.m_solid ?? runtime.member("m_solid"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_solid ?? runtime.member("m_solid"))) : runtime.macro("NAME", (members.m_solid ?? runtime.member("m_solid"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_fg_only ?? runtime.member("m_fg_only"))) : runtime.macro("NAME", (members.m_fg_only ?? runtime.member("m_fg_only"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_fg_only ?? runtime.member("m_fg_only"))) : runtime.macro("NAME", (members.m_fg_only ?? runtime.member("m_fg_only"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_solid_color ?? runtime.member("m_solid_color"))) : runtime.macro("NAME", (members.m_solid_color ?? runtime.member("m_solid_color"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_solid_color ?? runtime.member("m_solid_color"))) : runtime.macro("NAME", (members.m_solid_color ?? runtime.member("m_solid_color"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_sstart ?? runtime.member("m_sstart"))) : runtime.macro("NAME", (members.m_sstart ?? runtime.member("m_sstart"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_sstart ?? runtime.member("m_sstart"))) : runtime.macro("NAME", (members.m_sstart ?? runtime.member("m_sstart"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_dstart ?? runtime.member("m_dstart"))) : runtime.macro("NAME", (members.m_dstart ?? runtime.member("m_dstart"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_dstart ?? runtime.member("m_dstart"))) : runtime.macro("NAME", (members.m_dstart ?? runtime.member("m_dstart"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_width ?? runtime.member("m_width"))) : runtime.macro("NAME", (members.m_width ?? runtime.member("m_width"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_width ?? runtime.member("m_width"))) : runtime.macro("NAME", (members.m_width ?? runtime.member("m_width"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_height ?? runtime.member("m_height"))) : runtime.macro("NAME", (members.m_height ?? runtime.member("m_height"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_height ?? runtime.member("m_height"))) : runtime.macro("NAME", (members.m_height ?? runtime.member("m_height"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_remap_index ?? runtime.member("m_remap_index"))) : runtime.macro("NAME", (members.m_remap_index ?? runtime.member("m_remap_index"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_remap_index ?? runtime.member("m_remap_index"))) : runtime.macro("NAME", (members.m_remap_index ?? runtime.member("m_remap_index"))))));
            }
            function __addr_device_start(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_palette_init(runtime, palette) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["rgb_t"], __L1 = __l["palette.set_pen_color"], __L2 = __l["set_pen_color"];
                let resistances_rg = new Int32Array([1200, 560, 330]);
                let resistances_b = new Int32Array([560, 330]);
                let weights_r = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let weights_g = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let weights_b = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](2) : new Uint8Array(Math.max(0, Number(2)))));
                (runtime.overrides["compute_resistor_weights"] ? runtime.overrides["compute_resistor_weights"](0, 255, (-1), 3, resistances_rg, weights_r, 0, 0, 3, resistances_rg, weights_g, 0, 0, 2, resistances_b, weights_b, 0, 0) : method_compute_resistor_weights(runtime, 0, 255, (-1), 3, resistances_rg, weights_r, 0, 0, 3, resistances_rg, weights_g, 0, 0, 2, resistances_b, weights_b, 0, 0));
                for (let i = ((0) | 0); (((i) < (256)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let r = (((runtime.overrides["combine_weights__int__3"] ? runtime.overrides["combine_weights__int__3"](weights_r, (((i) >>> (0)) & 1), (((i) >>> (1)) & 1), (((i) >>> (2)) & 1)) : method_combine_weights__int__3(runtime, weights_r, (((i) >>> (0)) & 1), (((i) >>> (1)) & 1), (((i) >>> (2)) & 1)))) | 0);
                    let g = (((runtime.overrides["combine_weights__int__3"] ? runtime.overrides["combine_weights__int__3"](weights_g, (((i) >>> (3)) & 1), (((i) >>> (4)) & 1), (((i) >>> (5)) & 1)) : method_combine_weights__int__3(runtime, weights_g, (((i) >>> (3)) & 1), (((i) >>> (4)) & 1), (((i) >>> (5)) & 1)))) | 0);
                    let b = (((runtime.overrides["combine_weights__int__2"] ? runtime.overrides["combine_weights__int__2"](weights_b, (((i) >>> (6)) & 1), (((i) >>> (7)) & 1)) : method_combine_weights__int__2(runtime, weights_b, (((i) >>> (6)) & 1), (((i) >>> (7)) & 1)))) | 0);
                    (__L1 ?? runtime.memberCall(palette, "set_pen_color", 0, __L2))(i, (__L0 ? __L0(r, g, b) : runtime.macro("rgb_t", r, g, b)));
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
            function method_combine_weights__int__3(runtime, tab, w_0, w_1, w_2) {
                const members = runtime.members;
                return ((__add_combine_weights__int__3(runtime, (runtime.overrides["emu_detail__combine_weights__0__2"] ? runtime.overrides["emu_detail__combine_weights__0__2"](tab, w_0, w_1, w_2) : method_emu_detail__combine_weights__0__2(runtime, tab, w_0, w_1, w_2)), 0.5)) | 0);
            }
            function __add_combine_weights__int__3(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__0__2(runtime, tab, w0, w_0, w_1) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__0__2(runtime, ((runtime.readIndex(tab, 0)) * (w0)), (runtime.overrides["emu_detail__combine_weights__1__1"] ? runtime.overrides["emu_detail__combine_weights__1__1"](tab, w_0, w_1) : method_emu_detail__combine_weights__1__1(runtime, tab, w_0, w_1)));
            }
            function __add_emu_detail__combine_weights__0__2(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__1__1(runtime, tab, w0, w_0) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__1__1(runtime, ((runtime.readIndex(tab, 1)) * (w0)), (runtime.overrides["emu_detail__combine_weights__2__0"] ? runtime.overrides["emu_detail__combine_weights__2__0"](tab, w_0) : method_emu_detail__combine_weights__2__0(runtime, tab, w_0)));
            }
            function __add_emu_detail__combine_weights__1__1(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__2__0(runtime, tab, w) {
                const members = runtime.members;
                return ((runtime.readIndex(tab, 2)) * (w));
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
                "vram_select_w": method_vram_select_w,
                "video_counter_r": method_video_counter_r,
                "watchdog_reset_w": method_watchdog_reset_w,
                "cmos_4bit_w": method_cmos_4bit_w,
                "blit_core": method_blit_core,
                "__inline_map_1_lw8": method___inline_map_1_lw8,
                "__inline_map_2_lw8": method___inline_map_2_lw8,
                "__inline_map_3_lw8": method___inline_map_3_lw8,
                "__inline_map_4_lw8": method___inline_map_4_lw8,
                "__inline_map_5_lw8": method___inline_map_5_lw8,
                "__inline_map_6_lw8": method___inline_map_6_lw8,
                "__inline_map_7_lw8": method___inline_map_7_lw8,
                "sinistar_vram_select_w": method_sinistar_vram_select_w,
                "window_enable_w": method_window_enable_w,
                "va11_callback": method_va11_callback,
                "count240_callback": method_count240_callback,
                "screen_update": method_screen_update,
                "snd_cmd_w": method_snd_cmd_w,
                "port_0_49way_r": method_port_0_49way_r,
                "device_start": method_device_start,
                "palette_init": method_palette_init,
                "compute_resistor_weights": method_compute_resistor_weights,
                "combine_weights__int__3": method_combine_weights__int__3,
                "emu_detail__combine_weights__0__2": method_emu_detail__combine_weights__0__2,
                "emu_detail__combine_weights__1__1": method_emu_detail__combine_weights__1__1,
                "emu_detail__combine_weights__2__0": method_emu_detail__combine_weights__2__0,
                "combine_weights__int__2": method_combine_weights__int__2,
                "emu_detail__combine_weights__0__1": method_emu_detail__combine_weights__0__1,
                "emu_detail__combine_weights__1__0": method_emu_detail__combine_weights__1__0
            };
            return __methodTable;
        })();
        return {
            "williams_state.vram_select_w": methods["vram_select_w"],
            "williams_state.video_counter_r": methods["video_counter_r"],
            "williams_state.watchdog_reset_w": methods["watchdog_reset_w"],
            "williams_state.cmos_4bit_w": methods["cmos_4bit_w"],
            "williams_state.sinistar_vram_select_w": methods["sinistar_vram_select_w"],
            "williams_state.va11_callback": methods["va11_callback"],
            "williams_state.count240_callback": methods["count240_callback"],
            "williams_state.screen_update": methods["screen_update"],
            "williams_state.snd_cmd_w": methods["snd_cmd_w"],
            "williams_state.port_0_49way_r": methods["port_0_49way_r"],
            "williams_state.palette_init": methods["palette_init"],
            "williams_state.compute_resistor_weights": methods["compute_resistor_weights"],
            "williams_state.combine_weights__int__3": methods["combine_weights__int__3"],
            "williams_state.emu_detail__combine_weights__0__2": methods["emu_detail__combine_weights__0__2"],
            "williams_state.emu_detail__combine_weights__1__1": methods["emu_detail__combine_weights__1__1"],
            "williams_state.emu_detail__combine_weights__2__0": methods["emu_detail__combine_weights__2__0"],
            "williams_state.combine_weights__int__2": methods["combine_weights__int__2"],
            "williams_state.emu_detail__combine_weights__0__1": methods["emu_detail__combine_weights__0__1"],
            "williams_state.emu_detail__combine_weights__1__0": methods["emu_detail__combine_weights__1__0"],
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
            const __mame_table_0 = [0, 4, 6, 7, 11, 9, 8];
            function method_vram_select_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_rom_view.select"], __L1 = __l["select"], __L2 = __l["m_rom_view.disable"], __L3 = __l["disable"];
                let __t0;
                data = ((data) & 0xff);
                if ((((data) >>> (0)) & 1)) {
                    (__L0 ?? runtime.memberCall(members.m_rom_view, "select", 0, __L1))(0);
                }
                else {
                    (__L2 ?? runtime.memberCall(members.m_rom_view, "disable", 0, __L3))();
                }
                members.m_cocktail = (((((data) >>> (1)) & 1)) & 0xff);
            }
            function method_video_counter_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"];
                let __t0, __t1;
                if (((Number((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))()) < Number(256)) ? 1 : 0)) {
                    return (((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))()) & (252));
                }
                else {
                    return 252;
                }
            }
            function method_watchdog_reset_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_watchdog.watchdog_reset"];
                let __t0;
                data = ((data) & 0xff);
                if ((((data) === (57)) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_watchdog, "watchdog_reset", 0, undefined))();
                }
            }
            function method_cmos_4bit_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_nvram"), offset, ((data) | (240)));
            }
            function method_blit_core(runtime, space, w, h) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["space.read_byte"], __L1 = __l["read_byte"];
                let dst_stride_256 = ((((((members.m_control ?? runtime.member("m_control"))) >>> (1)) & 1)) ? 1 : 0);
                let src_stride_256 = ((((((members.m_control ?? runtime.member("m_control"))) >>> (0)) & 1)) ? 1 : 0);
                let sxadv = ((((src_stride_256) ? (256) : (1))) | 0);
                let syadv = ((((src_stride_256) ? (1) : (w))) | 0);
                let dxadv = ((((dst_stride_256) ? (256) : (1))) | 0);
                let dyadv = ((((dst_stride_256) ? (1) : (w))) | 0);
                let accesses = ((0) | 0);
                let pixdata = ((0) | 0);
                let shift = ((((((members.m_control ?? runtime.member("m_control"))) >>> (5)) & 1)) ? 1 : 0);
                let sstart = (((members.m_sstart ?? runtime.member("m_sstart"))) & 0xffff);
                let dstart = (((members.m_dstart ?? runtime.member("m_dstart"))) & 0xffff);
                for (let y = ((0) | 0); (((y) < (h)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let source = ((sstart) & 0xffff);
                    let dest = ((dstart) & 0xffff);
                    for (let x = ((0) | 0); (((x) < (w)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                        let rawval = ((runtime.readIndex((members.m_remap ?? runtime.member("m_remap")), (__L0 ?? runtime.memberCall(space, "read_byte", 0, __L1))(source))) & 0xff);
                        if (shift) {
                            pixdata = ((((((pixdata) << (8))) | (rawval))) | 0);
                            runtime.invoke("blit_pixel", space, dest, ((((pixdata) >> (4))) & (255)));
                        }
                        else {
                            runtime.invoke("blit_pixel", space, dest, rawval);
                        }
                        accesses = ((((accesses) + (2))) | 0);
                        source = ((((source) + (sxadv))) & 0xffff);
                        dest = ((((dest) + (dxadv))) & 0xffff);
                    }
                    if (dst_stride_256) {
                        dstart = ((((((dstart) & (65280))) | (((((dstart) + (dyadv))) & (255))))) & 0xffff);
                    }
                    else {
                        dstart = ((((dstart) + (dyadv))) & 0xffff);
                    }
                    if (src_stride_256) {
                        sstart = ((((((sstart) & (65280))) | (((((sstart) + (syadv))) & (255))))) & 0xffff);
                    }
                    else {
                        sstart = ((((sstart) + (syadv))) & 0xffff);
                    }
                }
                return accesses;
            }
            function method___inline_map_1_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_solid_color = data;
            }
            function method___inline_map_2_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_sstart = (((((members.m_sstart ?? runtime.member("m_sstart"))) & (255))) | (((((data) & 0xffff)) << (8))));
            }
            function method___inline_map_3_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_sstart = (((((members.m_sstart ?? runtime.member("m_sstart"))) & (65280))) | (data));
            }
            function method___inline_map_4_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_dstart = (((((members.m_dstart ?? runtime.member("m_dstart"))) & (255))) | (((((data) & 0xffff)) << (8))));
            }
            function method___inline_map_5_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_dstart = (((((members.m_dstart ?? runtime.member("m_dstart"))) & (65280))) | (data));
            }
            function method___inline_map_6_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_width = data;
            }
            function method___inline_map_7_lw8(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_height = data;
            }
            function method_sinistar_vram_select_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_blitter.window_enable_w"];
                data = ((data) & 0xff);
                (runtime.overrides["vram_select_w"] ? runtime.overrides["vram_select_w"](data) : method_vram_select_w(runtime, data));
                (__L0 ?? runtime.memberCall(members.m_blitter, "window_enable_w", 0, undefined))((((data) >>> (2)) & 1));
            }
            function method_window_enable_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_window_enable = (((data) >>> (0)) & 1);
            }
            function method_screen_update(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_palette.pen_color"];
                let __t0, __t1;
                const h_m_paletteram = members.m_paletteram ?? runtime.member("m_paletteram");
                let pens = new Uint32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](16) : new Uint8Array(Math.max(0, Number(16)))));
                for (let x = ((0) | 0); (((x) < (16)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                    pens[x] = (__L0 ?? runtime.memberCall(members.m_palette, "pen_color", 0, undefined))(runtime.readIndex(h_m_paletteram, x));
                }
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let source = __addr_screen_update(runtime, (members.m_videoram ?? runtime.member("m_videoram")), y);
                    let source$s = undefined, source$o = 0;
                    if (ArrayBuffer.isView(source) || Array.isArray(source))
                        source$s = source;
                    else if (source !== null && typeof source === 'object' && source.generatedPointer === true && source.path === undefined && source.target === undefined && (ArrayBuffer.isView(source.source) || Array.isArray(source.source))) {
                        source$s = source.source;
                        source$o = source.offset;
                    }
                    let dest = bitmap["pix&"](y);
                    let dest$s = undefined, dest$o = 0;
                    if (ArrayBuffer.isView(dest) || Array.isArray(dest))
                        dest$s = dest;
                    else if (dest !== null && typeof dest === 'object' && dest.generatedPointer === true && dest.path === undefined && dest.target === undefined && (ArrayBuffer.isView(dest.source) || Array.isArray(dest.source))) {
                        dest$s = dest.source;
                        dest$o = dest.offset;
                    }
                    for (let x = ((((cliprect.min_x) & (-2))) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (2))) | 0)) {
                        let pix = (((source$s !== undefined ? (source$s[source$o + (((Math.trunc((x) / (2))) * (256)))] ?? 0) : runtime.readIndex(source, ((Math.trunc((x) / (2))) * (256))))) & 0xff);
                        ((__t0 = (pens[((pix) >>> (4))] ?? 0)), dest$s !== undefined && typeof __t0 === 'number' ? (dest$s[dest$o + (((x) + (0)))] = __t0) : runtime.writeIndex(dest, ((x) + (0)), __t0));
                        ((__t1 = (pens[((pix) & (15))] ?? 0)), dest$s !== undefined && typeof __t1 === 'number' ? (dest$s[dest$o + (((x) + (1)))] = __t1) : runtime.writeIndex(dest, ((x) + (1)), __t1));
                    }
                }
                return 0;
            }
            function __addr_screen_update(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_snd_cmd_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.synchronize("deferred_snd_cmd_w_2", ((data) | (192)));
            }
            function method_port_0_49way_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_49way_x.read"], __L1 = __l["read"], __L2 = __l["m_49way_y.read"];
                let __t0, __t1;
                return (((((__mame_table_0[(((__shr_port_0_49way_r(runtime, (__L0 ?? runtime.memberCall(members.m_49way_x, "read", 0, __L1))(), 4)) % 7) + 7) % 7] ?? 0)) << (4))) | ((__mame_table_0[(((__shr_port_0_49way_r(runtime, (__L2 ?? runtime.memberCall(members.m_49way_y, "read", 0, __L1))(), 4)) % 7) + 7) % 7] ?? 0)));
            }
            function __shr_port_0_49way_r(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_device_start(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_remap_lookup.get"], __L1 = __l["get"], __L2 = __l["m_proms.found"], __L3 = __l["found"], __L4 = __l["NAME"], __L5 = __l["save_item"];
                let __t0, __t1;
                let dummy_table = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
                members.m_window_enable = 0;
                members.m_remap_lookup = (runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](65536) : new Uint8Array(Math.max(0, Number(65536))));
                members.m_remap = (__L0 ?? runtime.memberCall(members.m_remap_lookup, "get", 0, __L1))();
                for (let i = ((0) | 0); (((i) < (256)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let table = (((__L2 ?? runtime.memberCall(members.m_proms, "found", 0, __L3))()) ? (__addr_device_start(runtime, (members.m_proms ?? runtime.member("m_proms")), ((((i) & (127))) * (16)))) : (dummy_table));
                    let table$s = undefined, table$o = 0;
                    if (ArrayBuffer.isView(table) || Array.isArray(table))
                        table$s = table;
                    else if (table !== null && typeof table === 'object' && table.generatedPointer === true && table.path === undefined && table.target === undefined && (ArrayBuffer.isView(table.source) || Array.isArray(table.source))) {
                        table$s = table.source;
                        table$o = table.offset;
                    }
                    for (let j = ((0) | 0); (((j) < (256)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                        runtime.writeIndex(runtime.writableMember("m_remap_lookup"), ((((i) * (256))) + (j)), (((((table$s !== undefined ? (table$s[table$o + (((j) >> (4)))] ?? 0) : runtime.readIndex(table, ((j) >> (4))))) << (4))) | ((table$s !== undefined ? (table$s[table$o + (((j) & (15)))] ?? 0) : runtime.readIndex(table, ((j) & (15)))))));
                    }
                }
                (__L5 ? __L5((__L4 ? __L4((members.m_window_enable ?? runtime.member("m_window_enable"))) : runtime.macro("NAME", (members.m_window_enable ?? runtime.member("m_window_enable"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_window_enable ?? runtime.member("m_window_enable"))) : runtime.macro("NAME", (members.m_window_enable ?? runtime.member("m_window_enable"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_control ?? runtime.member("m_control"))) : runtime.macro("NAME", (members.m_control ?? runtime.member("m_control"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_control ?? runtime.member("m_control"))) : runtime.macro("NAME", (members.m_control ?? runtime.member("m_control"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_no_even ?? runtime.member("m_no_even"))) : runtime.macro("NAME", (members.m_no_even ?? runtime.member("m_no_even"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_no_even ?? runtime.member("m_no_even"))) : runtime.macro("NAME", (members.m_no_even ?? runtime.member("m_no_even"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_no_odd ?? runtime.member("m_no_odd"))) : runtime.macro("NAME", (members.m_no_odd ?? runtime.member("m_no_odd"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_no_odd ?? runtime.member("m_no_odd"))) : runtime.macro("NAME", (members.m_no_odd ?? runtime.member("m_no_odd"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_solid ?? runtime.member("m_solid"))) : runtime.macro("NAME", (members.m_solid ?? runtime.member("m_solid"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_solid ?? runtime.member("m_solid"))) : runtime.macro("NAME", (members.m_solid ?? runtime.member("m_solid"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_fg_only ?? runtime.member("m_fg_only"))) : runtime.macro("NAME", (members.m_fg_only ?? runtime.member("m_fg_only"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_fg_only ?? runtime.member("m_fg_only"))) : runtime.macro("NAME", (members.m_fg_only ?? runtime.member("m_fg_only"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_solid_color ?? runtime.member("m_solid_color"))) : runtime.macro("NAME", (members.m_solid_color ?? runtime.member("m_solid_color"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_solid_color ?? runtime.member("m_solid_color"))) : runtime.macro("NAME", (members.m_solid_color ?? runtime.member("m_solid_color"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_sstart ?? runtime.member("m_sstart"))) : runtime.macro("NAME", (members.m_sstart ?? runtime.member("m_sstart"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_sstart ?? runtime.member("m_sstart"))) : runtime.macro("NAME", (members.m_sstart ?? runtime.member("m_sstart"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_dstart ?? runtime.member("m_dstart"))) : runtime.macro("NAME", (members.m_dstart ?? runtime.member("m_dstart"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_dstart ?? runtime.member("m_dstart"))) : runtime.macro("NAME", (members.m_dstart ?? runtime.member("m_dstart"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_width ?? runtime.member("m_width"))) : runtime.macro("NAME", (members.m_width ?? runtime.member("m_width"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_width ?? runtime.member("m_width"))) : runtime.macro("NAME", (members.m_width ?? runtime.member("m_width"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_height ?? runtime.member("m_height"))) : runtime.macro("NAME", (members.m_height ?? runtime.member("m_height"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_height ?? runtime.member("m_height"))) : runtime.macro("NAME", (members.m_height ?? runtime.member("m_height"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_remap_index ?? runtime.member("m_remap_index"))) : runtime.macro("NAME", (members.m_remap_index ?? runtime.member("m_remap_index"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_remap_index ?? runtime.member("m_remap_index"))) : runtime.macro("NAME", (members.m_remap_index ?? runtime.member("m_remap_index"))))));
            }
            function __addr_device_start(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_palette_init(runtime, palette) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["rgb_t"], __L1 = __l["palette.set_pen_color"], __L2 = __l["set_pen_color"];
                let resistances_rg = new Int32Array([1200, 560, 330]);
                let resistances_b = new Int32Array([560, 330]);
                let weights_r = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let weights_g = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                let weights_b = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](2) : new Uint8Array(Math.max(0, Number(2)))));
                (runtime.overrides["compute_resistor_weights"] ? runtime.overrides["compute_resistor_weights"](0, 255, (-1), 3, resistances_rg, weights_r, 0, 0, 3, resistances_rg, weights_g, 0, 0, 2, resistances_b, weights_b, 0, 0) : method_compute_resistor_weights(runtime, 0, 255, (-1), 3, resistances_rg, weights_r, 0, 0, 3, resistances_rg, weights_g, 0, 0, 2, resistances_b, weights_b, 0, 0));
                for (let i = ((0) | 0); (((i) < (256)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let r = (((runtime.overrides["combine_weights__int__3"] ? runtime.overrides["combine_weights__int__3"](weights_r, (((i) >>> (0)) & 1), (((i) >>> (1)) & 1), (((i) >>> (2)) & 1)) : method_combine_weights__int__3(runtime, weights_r, (((i) >>> (0)) & 1), (((i) >>> (1)) & 1), (((i) >>> (2)) & 1)))) | 0);
                    let g = (((runtime.overrides["combine_weights__int__3"] ? runtime.overrides["combine_weights__int__3"](weights_g, (((i) >>> (3)) & 1), (((i) >>> (4)) & 1), (((i) >>> (5)) & 1)) : method_combine_weights__int__3(runtime, weights_g, (((i) >>> (3)) & 1), (((i) >>> (4)) & 1), (((i) >>> (5)) & 1)))) | 0);
                    let b = (((runtime.overrides["combine_weights__int__2"] ? runtime.overrides["combine_weights__int__2"](weights_b, (((i) >>> (6)) & 1), (((i) >>> (7)) & 1)) : method_combine_weights__int__2(runtime, weights_b, (((i) >>> (6)) & 1), (((i) >>> (7)) & 1)))) | 0);
                    (__L1 ?? runtime.memberCall(palette, "set_pen_color", 0, __L2))(i, (__L0 ? __L0(r, g, b) : runtime.macro("rgb_t", r, g, b)));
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
            function method_combine_weights__int__3(runtime, tab, w_0, w_1, w_2) {
                const members = runtime.members;
                return ((__add_combine_weights__int__3(runtime, (runtime.overrides["emu_detail__combine_weights__0__2"] ? runtime.overrides["emu_detail__combine_weights__0__2"](tab, w_0, w_1, w_2) : method_emu_detail__combine_weights__0__2(runtime, tab, w_0, w_1, w_2)), 0.5)) | 0);
            }
            function __add_combine_weights__int__3(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__0__2(runtime, tab, w0, w_0, w_1) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__0__2(runtime, ((runtime.readIndex(tab, 0)) * (w0)), (runtime.overrides["emu_detail__combine_weights__1__1"] ? runtime.overrides["emu_detail__combine_weights__1__1"](tab, w_0, w_1) : method_emu_detail__combine_weights__1__1(runtime, tab, w_0, w_1)));
            }
            function __add_emu_detail__combine_weights__0__2(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__1__1(runtime, tab, w0, w_0) {
                const members = runtime.members;
                return __add_emu_detail__combine_weights__1__1(runtime, ((runtime.readIndex(tab, 1)) * (w0)), (runtime.overrides["emu_detail__combine_weights__2__0"] ? runtime.overrides["emu_detail__combine_weights__2__0"](tab, w_0) : method_emu_detail__combine_weights__2__0(runtime, tab, w_0)));
            }
            function __add_emu_detail__combine_weights__1__1(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_emu_detail__combine_weights__2__0(runtime, tab, w) {
                const members = runtime.members;
                return ((runtime.readIndex(tab, 2)) * (w));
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
                "vram_select_w": method_vram_select_w,
                "video_counter_r": method_video_counter_r,
                "watchdog_reset_w": method_watchdog_reset_w,
                "cmos_4bit_w": method_cmos_4bit_w,
                "blit_core": method_blit_core,
                "__inline_map_1_lw8": method___inline_map_1_lw8,
                "__inline_map_2_lw8": method___inline_map_2_lw8,
                "__inline_map_3_lw8": method___inline_map_3_lw8,
                "__inline_map_4_lw8": method___inline_map_4_lw8,
                "__inline_map_5_lw8": method___inline_map_5_lw8,
                "__inline_map_6_lw8": method___inline_map_6_lw8,
                "__inline_map_7_lw8": method___inline_map_7_lw8,
                "sinistar_vram_select_w": method_sinistar_vram_select_w,
                "window_enable_w": method_window_enable_w,
                "screen_update": method_screen_update,
                "snd_cmd_w": method_snd_cmd_w,
                "port_0_49way_r": method_port_0_49way_r,
                "device_start": method_device_start,
                "palette_init": method_palette_init,
                "compute_resistor_weights": method_compute_resistor_weights,
                "combine_weights__int__3": method_combine_weights__int__3,
                "emu_detail__combine_weights__0__2": method_emu_detail__combine_weights__0__2,
                "emu_detail__combine_weights__1__1": method_emu_detail__combine_weights__1__1,
                "emu_detail__combine_weights__2__0": method_emu_detail__combine_weights__2__0,
                "combine_weights__int__2": method_combine_weights__int__2,
                "emu_detail__combine_weights__0__1": method_emu_detail__combine_weights__0__1,
                "emu_detail__combine_weights__1__0": method_emu_detail__combine_weights__1__0
            };
            return __methodTable;
        })();
        return {
            "williams_blitter_device.blit_core": methods["blit_core"],
            "williams_blitter_device.__inline_map_1_lw8": methods["__inline_map_1_lw8"],
            "williams_blitter_device.__inline_map_2_lw8": methods["__inline_map_2_lw8"],
            "williams_blitter_device.__inline_map_3_lw8": methods["__inline_map_3_lw8"],
            "williams_blitter_device.__inline_map_4_lw8": methods["__inline_map_4_lw8"],
            "williams_blitter_device.__inline_map_5_lw8": methods["__inline_map_5_lw8"],
            "williams_blitter_device.__inline_map_6_lw8": methods["__inline_map_6_lw8"],
            "williams_blitter_device.__inline_map_7_lw8": methods["__inline_map_7_lw8"],
            "williams_blitter_device.window_enable_w": methods["window_enable_w"],
            "williams_blitter_device.device_start": methods["device_start"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["NAME", "ca1_w", "cb1_w", "disable", "fatalerror", "found", "get", "m_49way_x.read", "m_49way_y.read", "m_blitter.window_enable_w", "m_palette.pen_color", "m_pia[1].ca1_w", "m_pia[1].cb1_w", "m_proms.found", "m_remap_lookup.get", "m_rom_view.disable", "m_rom_view.select", "m_screen.vpos", "m_watchdog.watchdog_reset", "palette.set_pen_color", "read", "read_byte", "rgb_t", "save_item", "select", "set_pen_color", "space.read_byte", "std::clamp"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
