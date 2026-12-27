// GENERATED executable machine composition from src/mame/konami/tmnt.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'tmnt');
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
            const __mame_table_0 = [1, 1, 32, 256];
            function method__0a0000_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_audiocpu.found"], __L1 = __l["m_audiocpu.set_input_line"], __L2 = __l["m_maincpu.set_input_line"], __L3 = __l["m_k052109.set_rmrd_line"];
                let __t0;
                data = ((data) & 0xffff);
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                if (((((((((Number((members.m_last ?? runtime.member("m_last"))) === Number(8)) ? 1 : 0)) && ((((((data) & (8))) === (0)) ? 1 : 0))) ? 1 : 0)) && ((__L0 ?? runtime.memberCall(members.m_audiocpu, "found", 0, undefined))())) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_audiocpu, "set_input_line", 0, undefined))(0, 2);
                }
                members.m_last = ((((data) & (8))) | 0);
                members.m_irq5_mask = ((((data) & (32))) & 0xff);
                if ((((members.m_irq5_mask ?? runtime.member("m_irq5_mask"))) ? 0 : 1)) {
                    (__L2 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(5, 0);
                }
                (__L3 ?? runtime.memberCall(members.m_k052109, "set_rmrd_line", 0, undefined))(((((data) & (128))) ? (1) : (0)));
            }
            function method_set_rmrd_line(runtime, state) {
                const members = runtime.members;
                members.m_rmrd_line = state;
            }
            function method_k052109_word_noA12_r(runtime, offset, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_k052109.read"];
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((((((offset) & (12288))) >>> (1))) | (((offset) & (2047))));
                if ((((mem_mask) & 0xff00) ? 1 : 0)) {
                    return (((__L0 ?? runtime.memberCall(members.m_k052109, "read", 0, undefined))(offset)) << (8));
                }
                else {
                    return (__L0 ?? runtime.memberCall(members.m_k052109, "read", 0, undefined))(((offset) + (8192)));
                }
            }
            function method_k052109_word_noA12_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_k052109.write"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((((((offset) & (12288))) >>> (1))) | (((offset) & (2047))));
                if ((((mem_mask) & 0xff00) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_k052109, "write", 0, undefined))(offset, ((((data) >>> (8))) & (255)));
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_k052109, "write", 0, undefined))(((offset) + (8192)), ((data) & (255)));
                }
            }
            function method_k051937_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sprites_busy.enabled"], __L1 = __l["enabled"];
                let __t0;
                offset = ((offset) & (7));
                if ((((((((members.m_control ?? runtime.member("m_control"))) >>> (5)) & 1)) && (((offset) & (4)))) ? 1 : 0)) {
                    return runtime.invoke("k051960_fetchromdata", ((offset) & (3)));
                }
                else {
                    if ((((offset) === (0)) ? 1 : 0)) {
                        return (((__L0 ?? runtime.memberCall(members.m_sprites_busy, "enabled", 0, __L1))()) ? (1) : (0));
                    }
                }
                return 0;
            }
            function method_k051937_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_irq_handler"], __L1 = __l["m_firq_handler"], __L2 = __l["m_nmi_handler"], __L3 = __l["m_shadow_config_cb"];
                data = ((data) & 0xff);
                offset = ((offset) & (7));
                if ((((offset) === (0)) ? 1 : 0)) {
                    if (((((((~data)) & ((members.m_control ?? runtime.member("m_control"))))) >>> (0)) & 1)) {
                        (__L0 ? __L0(0) : runtime.macro("m_irq_handler", 0));
                    }
                    if (((((((~data)) & ((members.m_control ?? runtime.member("m_control"))))) >>> (1)) & 1)) {
                        (__L1 ? __L1(0) : runtime.macro("m_firq_handler", 0));
                    }
                    if (((((((~data)) & ((members.m_control ?? runtime.member("m_control"))))) >>> (2)) & 1)) {
                        (__L2 ? __L2(0) : runtime.macro("m_nmi_handler", 0));
                    }
                    members.m_control = data;
                }
                else {
                    if ((((offset) === (1)) ? 1 : 0)) {
                        if ((((((data) ^ ((members.m_shadow_config ?? runtime.member("m_shadow_config"))))) >>> (0)) & 1)) {
                            (__L3 ? __L3(((data) & (1))) : runtime.macro("m_shadow_config_cb", ((data) & (1))));
                        }
                        members.m_shadow_config = ((data) & (7));
                    }
                    else {
                        if (((((((offset) >= (2)) ? 1 : 0)) && ((((offset) < (5)) ? 1 : 0))) ? 1 : 0)) {
                            runtime.writeIndex(runtime.writableMember("m_spriterombank"), ((offset) - (2)), data);
                        }
                        else {
                        }
                    }
                }
            }
            function method_k051960_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
                if (((((members.m_control ?? runtime.member("m_control"))) >>> (5)) & 1)) {
                    if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                        members.m_romoffset = ((((offset) & (1020))) >>> (2));
                    }
                    return runtime.invoke("k051960_fetchromdata", ((offset) & (3)));
                }
                else {
                    return runtime.readIndex((members.m_ram ?? runtime.member("m_ram")), offset);
                }
            }
            function method_k051960_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_ram"), offset, data);
            }
            function method_priority_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xffff);
                members.m_priority = ((((((data) & (12))) >>> (2))) & 0xffff);
            }
            function method_sres_r(runtime) {
                const members = runtime.members;
                return (members.m_tmnt_soundlatch ?? runtime.member("m_tmnt_soundlatch"));
            }
            function method_sres_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_upd7759.reset_w"], __L1 = __l["m_samples.playing"], __L2 = __l["m_samples.start_raw"], __L3 = __l["m_samples.stop"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_upd7759, "reset_w", 0, undefined))((((data) >>> (1)) & 1));
                if ((((data) >>> (2)) & 1)) {
                    if ((((__L1 ?? runtime.memberCall(members.m_samples, "playing", 0, undefined))(0)) ? 0 : 1)) {
                        (__L2 ?? runtime.memberCall(members.m_samples, "start_raw", 0, undefined))(0, (members.m_sampledata ?? runtime.member("m_sampledata")), 262144, 20000);
                    }
                }
                else {
                    (__L3 ?? runtime.memberCall(members.m_samples, "stop", 0, undefined))(0);
                }
                members.m_tmnt_soundlatch = ((data) & 0xff);
            }
            function method_tmnt_upd_start_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_upd7759.start_w"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_upd7759, "start_w", 0, undefined))((((((data) >>> (0)) & 1)) ? 0 : 1));
            }
            function method_tmnt_upd_busy_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_upd7759.busy_r"];
                let __t0;
                return (((__L0 ?? runtime.memberCall(members.m_upd7759, "busy_r", 0, undefined))()) ? (1) : (0));
            }
            function method_screen_update(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_k052109.tilemap_draw"], __L1 = __l["screen.priority"], __L2 = __l["priority"], __L3 = __l["m_k051960.k051960_sprites_draw"];
                let __t0, __t1;
                (__L0 ?? runtime.memberCall(members.m_k052109, "tilemap_draw", 0, undefined))(screen, bitmap, cliprect, 2, 128, 0);
                if (((((((members.m_priority ?? runtime.member("m_priority"))) & (1))) === (1)) ? 1 : 0)) {
                    (__L3 ?? runtime.memberCall(members.m_k051960, "k051960_sprites_draw", 0, undefined))(bitmap, cliprect, (__L1 ?? runtime.memberCall(screen, "priority", 0, __L2))(), 0, 0);
                }
                (__L0 ?? runtime.memberCall(members.m_k052109, "tilemap_draw", 0, undefined))(screen, bitmap, cliprect, 1, 0, 0);
                if (((((((members.m_priority ?? runtime.member("m_priority"))) & (1))) === (0)) ? 1 : 0)) {
                    (__L3 ?? runtime.memberCall(members.m_k051960, "k051960_sprites_draw", 0, undefined))(bitmap, cliprect, (__L1 ?? runtime.memberCall(screen, "priority", 0, __L2))(), 0, 0);
                }
                (__L0 ?? runtime.memberCall(members.m_k052109, "tilemap_draw", 0, undefined))(screen, bitmap, cliprect, 0, 0, 0);
                return 0;
            }
            function method_vblank_w(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                if ((((state) && ((members.m_irq5_mask ?? runtime.member("m_irq5_mask")))) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(5, 1);
                }
            }
            function method_volume_callback(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_k007232.set_volume"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_k007232, "set_volume", 0, undefined))(0, ((((data) >>> (4))) * (17)), 0);
                (__L0 ?? runtime.memberCall(members.m_k007232, "set_volume", 0, undefined))(1, 0, ((((data) & (15))) * (17)));
            }
            function method_tmnt_tile_callback(runtime, layer, bank, code, color, flags, priority) {
                const members = runtime.members;
                code.set(((((code.get()) | (((((((((((color.get()) & (3))) << (8))) | (((((color.get()) & (16))) << (6))))) | (((((color.get()) & (12))) << (9))))) | (((bank) << (13))))))) | 0));
                color.set(((__add_tmnt_tile_callback(runtime, runtime.readIndex((members.m_layer_colorbase ?? runtime.member("m_layer_colorbase")), layer), ((((color.get()) & (224))) >>> (5)))) | 0));
            }
            function __add_tmnt_tile_callback(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_tmnt_sprite_callback(runtime, code, color, priority, shadow) {
                const members = runtime.members;
                code.set(((((code.get()) | (((((color.get()) & (16))) << (9))))) | 0));
                color.set((((((members.m_sprite_colorbase ?? runtime.member("m_sprite_colorbase"))) + (((color.get()) & (15))))) | 0));
            }
            function method_update_scroll(runtime) {
                const members = runtime.members;
                for (let tmap = ((0) | 0); (((tmap) < (2)) ? 1 : 0); tmap = ((((tmap) + (1))) | 0)) {
                    let scrollctrl = ((((__shr_update_scroll(runtime, (members.m_scrollctrl ?? runtime.member("m_scrollctrl")), ((tmap) * (3)))) & (7))) & 0xff);
                    let rows = ((__mame_table_0[((((scrollctrl) & (3))) & 3)]) | 0);
                    let cols = (((((((scrollctrl) >>> (2)) & 1)) ? (64) : (1))) | 0);
                    let tmap_mask = ((((tmap) ? (8192) : (0))) | 0);
                    let scrollram_y = __addr_update_scroll(runtime, (members.m_ram ?? runtime.member("m_ram")), ((6144) | (tmap_mask)));
                    let scrollram_y$s = undefined, scrollram_y$o = 0;
                    if (ArrayBuffer.isView(scrollram_y) || Array.isArray(scrollram_y))
                        scrollram_y$s = scrollram_y;
                    else if (scrollram_y !== null && typeof scrollram_y === 'object' && scrollram_y.generatedPointer === true && scrollram_y.path === undefined && scrollram_y.target === undefined && (ArrayBuffer.isView(scrollram_y.source) || Array.isArray(scrollram_y.source))) {
                        scrollram_y$s = scrollram_y.source;
                        scrollram_y$o = scrollram_y.offset;
                    }
                    let scrollram_x = __addr_update_scroll(runtime, (members.m_ram ?? runtime.member("m_ram")), ((6656) | (tmap_mask)));
                    let scrollram_x$s = undefined, scrollram_x$o = 0;
                    if (ArrayBuffer.isView(scrollram_x) || Array.isArray(scrollram_x))
                        scrollram_x$s = scrollram_x;
                    else if (scrollram_x !== null && typeof scrollram_x === 'object' && scrollram_x.generatedPointer === true && scrollram_x.path === undefined && scrollram_x.target === undefined && (ArrayBuffer.isView(scrollram_x.source) || Array.isArray(scrollram_x.source))) {
                        scrollram_x$s = scrollram_x.source;
                        scrollram_x$o = scrollram_x.offset;
                    }
                    let t = ((((tmap) + (1))) | 0);
                    if (((((((rows) === (1)) ? 1 : 0)) && ((((cols) === (1)) ? 1 : 0))) ? 1 : 0)) {
                        runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_rows", 0, undefined)(1);
                        runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_cols", 0, undefined)(1);
                        let xscroll = ((__add_update_scroll(runtime, (scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (0)] ?? 0) : runtime.readIndex(scrollram_x, 0)), ((256) * ((scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (1)] ?? 0) : runtime.readIndex(scrollram_x, 1)))))) | 0);
                        let yscroll = (((scrollram_y$s !== undefined ? (scrollram_y$s[scrollram_y$o + (12)] ?? 0) : runtime.readIndex(scrollram_y, 12))) | 0);
                        runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrollx", 0, undefined)(0, xscroll);
                        runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrolly", 0, undefined)(0, yscroll);
                    }
                    else {
                        if ((((cols) === (1)) ? 1 : 0)) {
                            runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_rows", 0, undefined)(256);
                            runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_cols", 0, undefined)(1);
                            let yscroll = (((scrollram_y$s !== undefined ? (scrollram_y$s[scrollram_y$o + (12)] ?? 0) : runtime.readIndex(scrollram_y, 12))) | 0);
                            runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrolly", 0, undefined)(0, yscroll);
                            let offs_mask = (((((((rows) === (256)) ? 1 : 0)) ? (255) : (248))) | 0);
                            for (let offs = ((0) | 0); (((offs) < (256)) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                                let xscroll = ((__add_update_scroll(runtime, (scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (((2) * (((offs) & (offs_mask)))))] ?? 0) : runtime.readIndex(scrollram_x, ((2) * (((offs) & (offs_mask)))))), ((256) * ((scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (((((2) * (((offs) & (offs_mask))))) + (1)))] ?? 0) : runtime.readIndex(scrollram_x, ((((2) * (((offs) & (offs_mask))))) + (1)))))))) | 0);
                                runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrollx", 0, undefined)(((((offs) + (yscroll))) & (255)), xscroll);
                            }
                        }
                        else {
                            if ((((rows) === (1)) ? 1 : 0)) {
                                runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_rows", 0, undefined)(1);
                                runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_cols", 0, undefined)(64);
                                let xscroll = ((__add_update_scroll(runtime, (scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (0)] ?? 0) : runtime.readIndex(scrollram_x, 0)), ((256) * ((scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (1)] ?? 0) : runtime.readIndex(scrollram_x, 1)))))) | 0);
                                runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrollx", 0, undefined)(0, xscroll);
                                xscroll = ((((xscroll) / (8))) | 0);
                                for (let offs = ((0) | 0); (((offs) < (64)) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                                    let yscroll = (((scrollram_y$s !== undefined ? (scrollram_y$s[scrollram_y$o + (offs)] ?? 0) : runtime.readIndex(scrollram_y, offs))) | 0);
                                    runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrolly", 0, undefined)(((((offs) + (xscroll))) & (63)), yscroll);
                                }
                            }
                            else {
                                runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_rows", 0, undefined)(rows);
                                runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_cols", 0, undefined)(64);
                                let offs_step = (((((((rows) === (256)) ? 1 : 0)) ? (2) : (16))) | 0);
                                for (let offs = ((0) | 0); (((offs) < (rows)) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                                    let xscroll = ((__add_update_scroll(runtime, (scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (((offs_step) * (offs)))] ?? 0) : runtime.readIndex(scrollram_x, ((offs_step) * (offs)))), ((256) * ((scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (((((offs_step) * (offs))) + (1)))] ?? 0) : runtime.readIndex(scrollram_x, ((((offs_step) * (offs))) + (1)))))))) | 0);
                                    runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrollx", 0, undefined)(offs, xscroll);
                                }
                                for (let offs = ((0) | 0); (((offs) < (64)) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                                    let yscroll = (((scrollram_y$s !== undefined ? (scrollram_y$s[scrollram_y$o + (offs)] ?? 0) : runtime.readIndex(scrollram_y, offs))) | 0);
                                    runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrolly", 0, undefined)(offs, yscroll);
                                }
                            }
                        }
                    }
                }
            }
            function __add_update_scroll(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_update_scroll(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function __addr_update_scroll(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_device_reset(runtime) {
                const members = runtime.members;
                members.m_rmrd_line = 0;
                members.m_has_extra_video_ram = 0;
                for (let offset = 7168; (((offset) <= (7936)) ? 1 : 0); offset = ((offset) + (128))) {
                    (runtime.overrides["write"] ? runtime.overrides["write"](offset, 0) : method_write(runtime, offset, 0));
                }
                for (let i = ((0) | 0); (((i) < (4)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    runtime.writeIndex(runtime.writableMember("m_charrombank"), i, 0);
                    runtime.writeIndex(runtime.writableMember("m_charrombank_2"), i, 0);
                }
            }
            function method_write(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_nmi_handler"], __L1 = __l["m_firq_handler"], __L2 = __l["m_irq_handler"];
                let __t0;
                data = ((data) & 0xff);
                if ((((((offset) & (8191))) < (6144)) ? 1 : 0)) {
                    if ((((offset) >= (16384)) ? 1 : 0)) {
                        members.m_has_extra_video_ram = 1;
                    }
                    runtime.writeIndex(runtime.writableMember("m_ram"), offset, data);
                    runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), ((((offset) & (6144))) >>> (11))), "mark_tile_dirty", 0, undefined)(((offset) & (2047)));
                }
                else {
                    runtime.writeIndex(runtime.writableMember("m_ram"), offset, data);
                    if (((((((offset) >= (6156)) ? 1 : 0)) && ((((offset) < (6196)) ? 1 : 0))) ? 1 : 0)) {
                    }
                    else {
                        if (((((((offset) >= (6656)) ? 1 : 0)) && ((((offset) < (7168)) ? 1 : 0))) ? 1 : 0)) {
                        }
                        else {
                            if ((((offset) === (7168)) ? 1 : 0)) {
                                members.m_addrmap = data;
                            }
                            else {
                                if ((((offset) === (7296)) ? 1 : 0)) {
                                    if (((Number((members.m_scrollctrl ?? runtime.member("m_scrollctrl"))) !== Number(data)) ? 1 : 0)) {
                                        members.m_scrollctrl = data;
                                    }
                                }
                                else {
                                    if ((((offset) === (7424)) ? 1 : 0)) {
                                        if (((((((~data)) & ((members.m_irq_control ?? runtime.member("m_irq_control"))))) >>> (0)) & 1)) {
                                            (__L0 ? __L0(0) : runtime.macro("m_nmi_handler", 0));
                                        }
                                        if (((((((~data)) & ((members.m_irq_control ?? runtime.member("m_irq_control"))))) >>> (1)) & 1)) {
                                            (__L1 ? __L1(0) : runtime.macro("m_firq_handler", 0));
                                        }
                                        if (((((((~data)) & ((members.m_irq_control ?? runtime.member("m_irq_control"))))) >>> (2)) & 1)) {
                                            (__L2 ? __L2(0) : runtime.macro("m_irq_handler", 0));
                                        }
                                        members.m_irq_control = data;
                                    }
                                    else {
                                        if ((((offset) === (7552)) ? 1 : 0)) {
                                            let dirty = ((0) | 0);
                                            if (((Number(runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), 0)) !== Number(((data) & (15)))) ? 1 : 0)) {
                                                dirty = ((((dirty) | (1))) | 0);
                                            }
                                            if (((Number(runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), 1)) !== Number(((((data) >>> (4))) & (15)))) ? 1 : 0)) {
                                                dirty = ((((dirty) | (2))) | 0);
                                            }
                                            if (dirty) {
                                                runtime.writeIndex(runtime.writableMember("m_charrombank"), 0, ((data) & (15)));
                                                runtime.writeIndex(runtime.writableMember("m_charrombank"), 1, ((((data) >>> (4))) & (15)));
                                                for (let i = ((0) | 0); (((i) < (6144)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                                    let bank = ((((((runtime.readIndex((members.m_ram ?? runtime.member("m_ram")), i)) & (12))) >>> (2))) | 0);
                                                    if ((((((((((bank) === (0)) ? 1 : 0)) && (((dirty) & (1)))) ? 1 : 0)) || (((((((bank) === (1)) ? 1 : 0)) && (((dirty) & (2)))) ? 1 : 0))) ? 1 : 0)) {
                                                        runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), ((((i) & (6144))) >>> (11))), "mark_tile_dirty", 0, undefined)(((i) & (2047)));
                                                    }
                                                }
                                            }
                                        }
                                        else {
                                            if (((((((offset) === (7680)) ? 1 : 0)) || ((((offset) === (15872)) ? 1 : 0))) ? 1 : 0)) {
                                                members.m_romsubbank = data;
                                            }
                                            else {
                                                if ((((offset) === (7808)) ? 1 : 0)) {
                                                    if (((((((members.m_tileflip_enable ?? runtime.member("m_tileflip_enable"))) & (6))) !== (((data) & (6)))) ? 1 : 0)) {
                                                        for (let i = ((0) | 0); (((i) < (3)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                                            (__t0 = __deref_write(runtime, runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), i)), typeof __t0.mark_all_dirty === 'function' ? (__t0.mark_all_dirty() ?? 0) : runtime.container(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), i), "mark_all_dirty"));
                                                        }
                                                    }
                                                    members.m_tileflip_enable = ((data) & (7));
                                                    (runtime.overrides["tileflip_reset"] ? runtime.overrides["tileflip_reset"]() : method_tileflip_reset(runtime));
                                                }
                                                else {
                                                    if ((((offset) === (7936)) ? 1 : 0)) {
                                                        let dirty = ((0) | 0);
                                                        if (((Number(runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), 2)) !== Number(((data) & (15)))) ? 1 : 0)) {
                                                            dirty = ((((dirty) | (1))) | 0);
                                                        }
                                                        if (((Number(runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), 3)) !== Number(((((data) >>> (4))) & (15)))) ? 1 : 0)) {
                                                            dirty = ((((dirty) | (2))) | 0);
                                                        }
                                                        if (dirty) {
                                                            runtime.writeIndex(runtime.writableMember("m_charrombank"), 2, ((data) & (15)));
                                                            runtime.writeIndex(runtime.writableMember("m_charrombank"), 3, ((((data) >>> (4))) & (15)));
                                                            for (let i = ((0) | 0); (((i) < (6144)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                                                let bank = ((((((runtime.readIndex((members.m_ram ?? runtime.member("m_ram")), i)) & (12))) >>> (2))) | 0);
                                                                if ((((((((((bank) === (2)) ? 1 : 0)) && (((dirty) & (1)))) ? 1 : 0)) || (((((((bank) === (3)) ? 1 : 0)) && (((dirty) & (2)))) ? 1 : 0))) ? 1 : 0)) {
                                                                    runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), ((((i) & (6144))) >>> (11))), "mark_tile_dirty", 0, undefined)(((i) & (2047)));
                                                                }
                                                            }
                                                        }
                                                    }
                                                    else {
                                                        if (((((((offset) >= (14348)) ? 1 : 0)) && ((((offset) < (14388)) ? 1 : 0))) ? 1 : 0)) {
                                                        }
                                                        else {
                                                            if (((((((offset) >= (14848)) ? 1 : 0)) && ((((offset) < (15360)) ? 1 : 0))) ? 1 : 0)) {
                                                            }
                                                            else {
                                                                if ((((offset) === (15744)) ? 1 : 0)) {
                                                                    runtime.writeIndex(runtime.writableMember("m_charrombank_2"), 0, ((data) & (15)));
                                                                    runtime.writeIndex(runtime.writableMember("m_charrombank_2"), 1, ((((data) >>> (4))) & (15)));
                                                                }
                                                                else {
                                                                    if ((((offset) === (16128)) ? 1 : 0)) {
                                                                        runtime.writeIndex(runtime.writableMember("m_charrombank_2"), 2, ((data) & (15)));
                                                                        runtime.writeIndex(runtime.writableMember("m_charrombank_2"), 3, ((((data) >>> (4))) & (15)));
                                                                    }
                                                                    else {
                                                                    }
                                                                }
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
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
            function method_tileflip_reset(runtime) {
                const members = runtime.members;
                let flip = ((((((((members.m_tileflip_enable ?? runtime.member("m_tileflip_enable"))) >>> (0)) & 1)) ? (3) : (0))) >>> 0);
                for (let i = ((0) | 0); (((i) < (3)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), i), "set_flip", 0, undefined)(flip);
                }
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "_0a0000_w": method__0a0000_w,
                "set_rmrd_line": method_set_rmrd_line,
                "k052109_word_noA12_r": method_k052109_word_noA12_r,
                "k052109_word_noA12_w": method_k052109_word_noA12_w,
                "k051937_r": method_k051937_r,
                "k051937_w": method_k051937_w,
                "k051960_r": method_k051960_r,
                "k051960_w": method_k051960_w,
                "priority_w": method_priority_w,
                "sres_r": method_sres_r,
                "sres_w": method_sres_w,
                "tmnt_upd_start_w": method_tmnt_upd_start_w,
                "tmnt_upd_busy_r": method_tmnt_upd_busy_r,
                "screen_update": method_screen_update,
                "vblank_w": method_vblank_w,
                "volume_callback": method_volume_callback,
                "update_scroll": method_update_scroll,
                "device_reset": method_device_reset,
                "write": method_write,
                "tileflip_reset": method_tileflip_reset
            };
            Object.defineProperty(__methodTable, Symbol.for('mamekit.referenceMethods'), { value: {
                    "tmnt_tile_callback": { call: method_tmnt_tile_callback, lvalues: [2, 3], returned: -1, arity: 6 },
                    "tmnt_sprite_callback": { call: method_tmnt_sprite_callback, lvalues: [0, 1], returned: -1, arity: 4 }
                } });
            return __methodTable;
        })();
        return {
            "tmnt_state._0a0000_w": methods["_0a0000_w"],
            "tmnt_state.k052109_word_noA12_r": methods["k052109_word_noA12_r"],
            "tmnt_state.k052109_word_noA12_w": methods["k052109_word_noA12_w"],
            "tmnt_state.priority_w": methods["priority_w"],
            "tmnt_state.sres_r": methods["sres_r"],
            "tmnt_state.sres_w": methods["sres_w"],
            "tmnt_state.tmnt_upd_start_w": methods["tmnt_upd_start_w"],
            "tmnt_state.tmnt_upd_busy_r": methods["tmnt_upd_busy_r"],
            "tmnt_state.screen_update": methods["screen_update"],
            "tmnt_state.vblank_w": methods["vblank_w"],
            "tmnt_state.volume_callback": methods["volume_callback"],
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
            const __mame_table_0 = [1, 1, 32, 256];
            function method__0a0000_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_audiocpu.found"], __L1 = __l["m_audiocpu.set_input_line"], __L2 = __l["m_maincpu.set_input_line"], __L3 = __l["m_k052109.set_rmrd_line"];
                let __t0;
                data = ((data) & 0xffff);
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                if (((((((((Number((members.m_last ?? runtime.member("m_last"))) === Number(8)) ? 1 : 0)) && ((((((data) & (8))) === (0)) ? 1 : 0))) ? 1 : 0)) && ((__L0 ?? runtime.memberCall(members.m_audiocpu, "found", 0, undefined))())) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_audiocpu, "set_input_line", 0, undefined))(0, 2);
                }
                members.m_last = ((((data) & (8))) | 0);
                members.m_irq5_mask = ((((data) & (32))) & 0xff);
                if ((((members.m_irq5_mask ?? runtime.member("m_irq5_mask"))) ? 0 : 1)) {
                    (__L2 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(5, 0);
                }
                (__L3 ?? runtime.memberCall(members.m_k052109, "set_rmrd_line", 0, undefined))(((((data) & (128))) ? (1) : (0)));
            }
            function method_set_rmrd_line(runtime, state) {
                const members = runtime.members;
                members.m_rmrd_line = state;
            }
            function method_k052109_word_noA12_r(runtime, offset, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_k052109.read"];
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((((((offset) & (12288))) >>> (1))) | (((offset) & (2047))));
                if ((((mem_mask) & 0xff00) ? 1 : 0)) {
                    return (((__L0 ?? runtime.memberCall(members.m_k052109, "read", 0, undefined))(offset)) << (8));
                }
                else {
                    return (__L0 ?? runtime.memberCall(members.m_k052109, "read", 0, undefined))(((offset) + (8192)));
                }
            }
            function method_k052109_word_noA12_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_k052109.write"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((((((offset) & (12288))) >>> (1))) | (((offset) & (2047))));
                if ((((mem_mask) & 0xff00) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_k052109, "write", 0, undefined))(offset, ((((data) >>> (8))) & (255)));
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_k052109, "write", 0, undefined))(((offset) + (8192)), ((data) & (255)));
                }
            }
            function method_k051937_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sprites_busy.enabled"], __L1 = __l["enabled"];
                let __t0;
                offset = ((offset) & (7));
                if ((((((((members.m_control ?? runtime.member("m_control"))) >>> (5)) & 1)) && (((offset) & (4)))) ? 1 : 0)) {
                    return runtime.invoke("k051960_fetchromdata", ((offset) & (3)));
                }
                else {
                    if ((((offset) === (0)) ? 1 : 0)) {
                        return (((__L0 ?? runtime.memberCall(members.m_sprites_busy, "enabled", 0, __L1))()) ? (1) : (0));
                    }
                }
                return 0;
            }
            function method_k051937_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_irq_handler"], __L1 = __l["m_firq_handler"], __L2 = __l["m_nmi_handler"], __L3 = __l["m_shadow_config_cb"];
                data = ((data) & 0xff);
                offset = ((offset) & (7));
                if ((((offset) === (0)) ? 1 : 0)) {
                    if (((((((~data)) & ((members.m_control ?? runtime.member("m_control"))))) >>> (0)) & 1)) {
                        (__L0 ? __L0(0) : runtime.macro("m_irq_handler", 0));
                    }
                    if (((((((~data)) & ((members.m_control ?? runtime.member("m_control"))))) >>> (1)) & 1)) {
                        (__L1 ? __L1(0) : runtime.macro("m_firq_handler", 0));
                    }
                    if (((((((~data)) & ((members.m_control ?? runtime.member("m_control"))))) >>> (2)) & 1)) {
                        (__L2 ? __L2(0) : runtime.macro("m_nmi_handler", 0));
                    }
                    members.m_control = data;
                }
                else {
                    if ((((offset) === (1)) ? 1 : 0)) {
                        if ((((((data) ^ ((members.m_shadow_config ?? runtime.member("m_shadow_config"))))) >>> (0)) & 1)) {
                            (__L3 ? __L3(((data) & (1))) : runtime.macro("m_shadow_config_cb", ((data) & (1))));
                        }
                        members.m_shadow_config = ((data) & (7));
                    }
                    else {
                        if (((((((offset) >= (2)) ? 1 : 0)) && ((((offset) < (5)) ? 1 : 0))) ? 1 : 0)) {
                            runtime.writeIndex(runtime.writableMember("m_spriterombank"), ((offset) - (2)), data);
                        }
                        else {
                        }
                    }
                }
            }
            function method_k051960_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
                if (((((members.m_control ?? runtime.member("m_control"))) >>> (5)) & 1)) {
                    if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                        members.m_romoffset = ((((offset) & (1020))) >>> (2));
                    }
                    return runtime.invoke("k051960_fetchromdata", ((offset) & (3)));
                }
                else {
                    return runtime.readIndex((members.m_ram ?? runtime.member("m_ram")), offset);
                }
            }
            function method_k051960_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_ram"), offset, data);
            }
            function method_priority_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xffff);
                members.m_priority = ((((((data) & (12))) >>> (2))) & 0xffff);
            }
            function method_sres_r(runtime) {
                const members = runtime.members;
                return (members.m_tmnt_soundlatch ?? runtime.member("m_tmnt_soundlatch"));
            }
            function method_sres_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_upd7759.reset_w"], __L1 = __l["m_samples.playing"], __L2 = __l["m_samples.start_raw"], __L3 = __l["m_samples.stop"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_upd7759, "reset_w", 0, undefined))((((data) >>> (1)) & 1));
                if ((((data) >>> (2)) & 1)) {
                    if ((((__L1 ?? runtime.memberCall(members.m_samples, "playing", 0, undefined))(0)) ? 0 : 1)) {
                        (__L2 ?? runtime.memberCall(members.m_samples, "start_raw", 0, undefined))(0, (members.m_sampledata ?? runtime.member("m_sampledata")), 262144, 20000);
                    }
                }
                else {
                    (__L3 ?? runtime.memberCall(members.m_samples, "stop", 0, undefined))(0);
                }
                members.m_tmnt_soundlatch = ((data) & 0xff);
            }
            function method_tmnt_upd_start_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_upd7759.start_w"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_upd7759, "start_w", 0, undefined))((((((data) >>> (0)) & 1)) ? 0 : 1));
            }
            function method_tmnt_upd_busy_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_upd7759.busy_r"];
                let __t0;
                return (((__L0 ?? runtime.memberCall(members.m_upd7759, "busy_r", 0, undefined))()) ? (1) : (0));
            }
            function method_vblank_w(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                if ((((state) && ((members.m_irq5_mask ?? runtime.member("m_irq5_mask")))) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(5, 1);
                }
            }
            function method_volume_callback(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_k007232.set_volume"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_k007232, "set_volume", 0, undefined))(0, ((((data) >>> (4))) * (17)), 0);
                (__L0 ?? runtime.memberCall(members.m_k007232, "set_volume", 0, undefined))(1, 0, ((((data) & (15))) * (17)));
            }
            function method_update_scroll(runtime) {
                const members = runtime.members;
                for (let tmap = ((0) | 0); (((tmap) < (2)) ? 1 : 0); tmap = ((((tmap) + (1))) | 0)) {
                    let scrollctrl = ((((__shr_update_scroll(runtime, (members.m_scrollctrl ?? runtime.member("m_scrollctrl")), ((tmap) * (3)))) & (7))) & 0xff);
                    let rows = ((__mame_table_0[((((scrollctrl) & (3))) & 3)]) | 0);
                    let cols = (((((((scrollctrl) >>> (2)) & 1)) ? (64) : (1))) | 0);
                    let tmap_mask = ((((tmap) ? (8192) : (0))) | 0);
                    let scrollram_y = __addr_update_scroll(runtime, (members.m_ram ?? runtime.member("m_ram")), ((6144) | (tmap_mask)));
                    let scrollram_y$s = undefined, scrollram_y$o = 0;
                    if (ArrayBuffer.isView(scrollram_y) || Array.isArray(scrollram_y))
                        scrollram_y$s = scrollram_y;
                    else if (scrollram_y !== null && typeof scrollram_y === 'object' && scrollram_y.generatedPointer === true && scrollram_y.path === undefined && scrollram_y.target === undefined && (ArrayBuffer.isView(scrollram_y.source) || Array.isArray(scrollram_y.source))) {
                        scrollram_y$s = scrollram_y.source;
                        scrollram_y$o = scrollram_y.offset;
                    }
                    let scrollram_x = __addr_update_scroll(runtime, (members.m_ram ?? runtime.member("m_ram")), ((6656) | (tmap_mask)));
                    let scrollram_x$s = undefined, scrollram_x$o = 0;
                    if (ArrayBuffer.isView(scrollram_x) || Array.isArray(scrollram_x))
                        scrollram_x$s = scrollram_x;
                    else if (scrollram_x !== null && typeof scrollram_x === 'object' && scrollram_x.generatedPointer === true && scrollram_x.path === undefined && scrollram_x.target === undefined && (ArrayBuffer.isView(scrollram_x.source) || Array.isArray(scrollram_x.source))) {
                        scrollram_x$s = scrollram_x.source;
                        scrollram_x$o = scrollram_x.offset;
                    }
                    let t = ((((tmap) + (1))) | 0);
                    if (((((((rows) === (1)) ? 1 : 0)) && ((((cols) === (1)) ? 1 : 0))) ? 1 : 0)) {
                        runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_rows", 0, undefined)(1);
                        runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_cols", 0, undefined)(1);
                        let xscroll = ((__add_update_scroll(runtime, (scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (0)] ?? 0) : runtime.readIndex(scrollram_x, 0)), ((256) * ((scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (1)] ?? 0) : runtime.readIndex(scrollram_x, 1)))))) | 0);
                        let yscroll = (((scrollram_y$s !== undefined ? (scrollram_y$s[scrollram_y$o + (12)] ?? 0) : runtime.readIndex(scrollram_y, 12))) | 0);
                        runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrollx", 0, undefined)(0, xscroll);
                        runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrolly", 0, undefined)(0, yscroll);
                    }
                    else {
                        if ((((cols) === (1)) ? 1 : 0)) {
                            runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_rows", 0, undefined)(256);
                            runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_cols", 0, undefined)(1);
                            let yscroll = (((scrollram_y$s !== undefined ? (scrollram_y$s[scrollram_y$o + (12)] ?? 0) : runtime.readIndex(scrollram_y, 12))) | 0);
                            runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrolly", 0, undefined)(0, yscroll);
                            let offs_mask = (((((((rows) === (256)) ? 1 : 0)) ? (255) : (248))) | 0);
                            for (let offs = ((0) | 0); (((offs) < (256)) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                                let xscroll = ((__add_update_scroll(runtime, (scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (((2) * (((offs) & (offs_mask)))))] ?? 0) : runtime.readIndex(scrollram_x, ((2) * (((offs) & (offs_mask)))))), ((256) * ((scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (((((2) * (((offs) & (offs_mask))))) + (1)))] ?? 0) : runtime.readIndex(scrollram_x, ((((2) * (((offs) & (offs_mask))))) + (1)))))))) | 0);
                                runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrollx", 0, undefined)(((((offs) + (yscroll))) & (255)), xscroll);
                            }
                        }
                        else {
                            if ((((rows) === (1)) ? 1 : 0)) {
                                runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_rows", 0, undefined)(1);
                                runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_cols", 0, undefined)(64);
                                let xscroll = ((__add_update_scroll(runtime, (scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (0)] ?? 0) : runtime.readIndex(scrollram_x, 0)), ((256) * ((scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (1)] ?? 0) : runtime.readIndex(scrollram_x, 1)))))) | 0);
                                runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrollx", 0, undefined)(0, xscroll);
                                xscroll = ((((xscroll) / (8))) | 0);
                                for (let offs = ((0) | 0); (((offs) < (64)) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                                    let yscroll = (((scrollram_y$s !== undefined ? (scrollram_y$s[scrollram_y$o + (offs)] ?? 0) : runtime.readIndex(scrollram_y, offs))) | 0);
                                    runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrolly", 0, undefined)(((((offs) + (xscroll))) & (63)), yscroll);
                                }
                            }
                            else {
                                runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_rows", 0, undefined)(rows);
                                runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scroll_cols", 0, undefined)(64);
                                let offs_step = (((((((rows) === (256)) ? 1 : 0)) ? (2) : (16))) | 0);
                                for (let offs = ((0) | 0); (((offs) < (rows)) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                                    let xscroll = ((__add_update_scroll(runtime, (scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (((offs_step) * (offs)))] ?? 0) : runtime.readIndex(scrollram_x, ((offs_step) * (offs)))), ((256) * ((scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (((((offs_step) * (offs))) + (1)))] ?? 0) : runtime.readIndex(scrollram_x, ((((offs_step) * (offs))) + (1)))))))) | 0);
                                    runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrollx", 0, undefined)(offs, xscroll);
                                }
                                for (let offs = ((0) | 0); (((offs) < (64)) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                                    let yscroll = (((scrollram_y$s !== undefined ? (scrollram_y$s[scrollram_y$o + (offs)] ?? 0) : runtime.readIndex(scrollram_y, offs))) | 0);
                                    runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), t), "set_scrolly", 0, undefined)(offs, yscroll);
                                }
                            }
                        }
                    }
                }
            }
            function __add_update_scroll(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_update_scroll(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function __addr_update_scroll(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_get_tile_info0(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                (runtime.overrides["get_tile_info"] ? runtime.overrides["get_tile_info"](tileinfo, tile_index, 0, (members.m_colorram_F ?? runtime.member("m_colorram_F")), (members.m_videoram_F ?? runtime.member("m_videoram_F")), (members.m_videoram2_F ?? runtime.member("m_videoram2_F"))) : method_get_tile_info(runtime, tileinfo, tile_index, 0, (members.m_colorram_F ?? runtime.member("m_colorram_F")), (members.m_videoram_F ?? runtime.member("m_videoram_F")), (members.m_videoram2_F ?? runtime.member("m_videoram2_F"))));
            }
            function method_get_tile_info(runtime, tileinfo, tile_index, layer, cram, vram1, vram2) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_k052109_cb"], __L1 = __l["tileinfo.set"], __L2 = __l["set"];
                let flipy = ((0) | 0);
                let code = ((__add_get_tile_info(runtime, runtime.readIndex(vram1, tile_index), ((256) * (runtime.readIndex(vram2, tile_index))))) | 0);
                let color = ((runtime.readIndex(cram, tile_index)) | 0);
                let flags = ((0) | 0);
                let priority = ((0) | 0);
                let bank = ((runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), ((((color) & (12))) >>> (2)))) | 0);
                if (((((((members.m_addrmap ?? runtime.member("m_addrmap"))) >>> (6)) & 1)) ? 0 : 1)) {
                    color = ((((((color) & (243))) | (((((bank) & (3))) << (2))))) | 0);
                }
                bank = ((((bank) >> (2))) | 0);
                flipy = ((((color) & (2))) | 0);
                (__L0 ? __L0(layer, bank, code, color, flags, priority) : runtime.macro("m_k052109_cb", layer, bank, code, color, flags, priority));
                if (((((((members.m_tileflip_enable ?? runtime.member("m_tileflip_enable"))) >>> (1)) & 1)) ? 0 : 1)) {
                    flags = ((((flags) & (-2))) | 0);
                }
                if ((((flipy) && (((((members.m_tileflip_enable ?? runtime.member("m_tileflip_enable"))) >>> (2)) & 1))) ? 1 : 0)) {
                    flags = ((((flags) | (2))) | 0);
                }
                (__L1 ?? runtime.memberCall(tileinfo, "set", 0, __L2))(0, code, color, flags);
                tileinfo.category = priority;
            }
            function __add_get_tile_info(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_get_tile_info1(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                (runtime.overrides["get_tile_info"] ? runtime.overrides["get_tile_info"](tileinfo, tile_index, 1, (members.m_colorram_A ?? runtime.member("m_colorram_A")), (members.m_videoram_A ?? runtime.member("m_videoram_A")), (members.m_videoram2_A ?? runtime.member("m_videoram2_A"))) : method_get_tile_info(runtime, tileinfo, tile_index, 1, (members.m_colorram_A ?? runtime.member("m_colorram_A")), (members.m_videoram_A ?? runtime.member("m_videoram_A")), (members.m_videoram2_A ?? runtime.member("m_videoram2_A"))));
            }
            function method_get_tile_info2(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                (runtime.overrides["get_tile_info"] ? runtime.overrides["get_tile_info"](tileinfo, tile_index, 2, (members.m_colorram_B ?? runtime.member("m_colorram_B")), (members.m_videoram_B ?? runtime.member("m_videoram_B")), (members.m_videoram2_B ?? runtime.member("m_videoram2_B"))) : method_get_tile_info(runtime, tileinfo, tile_index, 2, (members.m_colorram_B ?? runtime.member("m_colorram_B")), (members.m_videoram_B ?? runtime.member("m_videoram_B")), (members.m_videoram2_B ?? runtime.member("m_videoram2_B"))));
            }
            function method_device_reset(runtime) {
                const members = runtime.members;
                members.m_rmrd_line = 0;
                members.m_has_extra_video_ram = 0;
                for (let offset = 7168; (((offset) <= (7936)) ? 1 : 0); offset = ((offset) + (128))) {
                    (runtime.overrides["write"] ? runtime.overrides["write"](offset, 0) : method_write(runtime, offset, 0));
                }
                for (let i = ((0) | 0); (((i) < (4)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    runtime.writeIndex(runtime.writableMember("m_charrombank"), i, 0);
                    runtime.writeIndex(runtime.writableMember("m_charrombank_2"), i, 0);
                }
            }
            function method_write(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_nmi_handler"], __L1 = __l["m_firq_handler"], __L2 = __l["m_irq_handler"];
                let __t0;
                data = ((data) & 0xff);
                if ((((((offset) & (8191))) < (6144)) ? 1 : 0)) {
                    if ((((offset) >= (16384)) ? 1 : 0)) {
                        members.m_has_extra_video_ram = 1;
                    }
                    runtime.writeIndex(runtime.writableMember("m_ram"), offset, data);
                    runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), ((((offset) & (6144))) >>> (11))), "mark_tile_dirty", 0, undefined)(((offset) & (2047)));
                }
                else {
                    runtime.writeIndex(runtime.writableMember("m_ram"), offset, data);
                    if (((((((offset) >= (6156)) ? 1 : 0)) && ((((offset) < (6196)) ? 1 : 0))) ? 1 : 0)) {
                    }
                    else {
                        if (((((((offset) >= (6656)) ? 1 : 0)) && ((((offset) < (7168)) ? 1 : 0))) ? 1 : 0)) {
                        }
                        else {
                            if ((((offset) === (7168)) ? 1 : 0)) {
                                members.m_addrmap = data;
                            }
                            else {
                                if ((((offset) === (7296)) ? 1 : 0)) {
                                    if (((Number((members.m_scrollctrl ?? runtime.member("m_scrollctrl"))) !== Number(data)) ? 1 : 0)) {
                                        members.m_scrollctrl = data;
                                    }
                                }
                                else {
                                    if ((((offset) === (7424)) ? 1 : 0)) {
                                        if (((((((~data)) & ((members.m_irq_control ?? runtime.member("m_irq_control"))))) >>> (0)) & 1)) {
                                            (__L0 ? __L0(0) : runtime.macro("m_nmi_handler", 0));
                                        }
                                        if (((((((~data)) & ((members.m_irq_control ?? runtime.member("m_irq_control"))))) >>> (1)) & 1)) {
                                            (__L1 ? __L1(0) : runtime.macro("m_firq_handler", 0));
                                        }
                                        if (((((((~data)) & ((members.m_irq_control ?? runtime.member("m_irq_control"))))) >>> (2)) & 1)) {
                                            (__L2 ? __L2(0) : runtime.macro("m_irq_handler", 0));
                                        }
                                        members.m_irq_control = data;
                                    }
                                    else {
                                        if ((((offset) === (7552)) ? 1 : 0)) {
                                            let dirty = ((0) | 0);
                                            if (((Number(runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), 0)) !== Number(((data) & (15)))) ? 1 : 0)) {
                                                dirty = ((((dirty) | (1))) | 0);
                                            }
                                            if (((Number(runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), 1)) !== Number(((((data) >>> (4))) & (15)))) ? 1 : 0)) {
                                                dirty = ((((dirty) | (2))) | 0);
                                            }
                                            if (dirty) {
                                                runtime.writeIndex(runtime.writableMember("m_charrombank"), 0, ((data) & (15)));
                                                runtime.writeIndex(runtime.writableMember("m_charrombank"), 1, ((((data) >>> (4))) & (15)));
                                                for (let i = ((0) | 0); (((i) < (6144)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                                    let bank = ((((((runtime.readIndex((members.m_ram ?? runtime.member("m_ram")), i)) & (12))) >>> (2))) | 0);
                                                    if ((((((((((bank) === (0)) ? 1 : 0)) && (((dirty) & (1)))) ? 1 : 0)) || (((((((bank) === (1)) ? 1 : 0)) && (((dirty) & (2)))) ? 1 : 0))) ? 1 : 0)) {
                                                        runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), ((((i) & (6144))) >>> (11))), "mark_tile_dirty", 0, undefined)(((i) & (2047)));
                                                    }
                                                }
                                            }
                                        }
                                        else {
                                            if (((((((offset) === (7680)) ? 1 : 0)) || ((((offset) === (15872)) ? 1 : 0))) ? 1 : 0)) {
                                                members.m_romsubbank = data;
                                            }
                                            else {
                                                if ((((offset) === (7808)) ? 1 : 0)) {
                                                    if (((((((members.m_tileflip_enable ?? runtime.member("m_tileflip_enable"))) & (6))) !== (((data) & (6)))) ? 1 : 0)) {
                                                        for (let i = ((0) | 0); (((i) < (3)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                                            (__t0 = __deref_write(runtime, runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), i)), typeof __t0.mark_all_dirty === 'function' ? (__t0.mark_all_dirty() ?? 0) : runtime.container(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), i), "mark_all_dirty"));
                                                        }
                                                    }
                                                    members.m_tileflip_enable = ((data) & (7));
                                                    (runtime.overrides["tileflip_reset"] ? runtime.overrides["tileflip_reset"]() : method_tileflip_reset(runtime));
                                                }
                                                else {
                                                    if ((((offset) === (7936)) ? 1 : 0)) {
                                                        let dirty = ((0) | 0);
                                                        if (((Number(runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), 2)) !== Number(((data) & (15)))) ? 1 : 0)) {
                                                            dirty = ((((dirty) | (1))) | 0);
                                                        }
                                                        if (((Number(runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), 3)) !== Number(((((data) >>> (4))) & (15)))) ? 1 : 0)) {
                                                            dirty = ((((dirty) | (2))) | 0);
                                                        }
                                                        if (dirty) {
                                                            runtime.writeIndex(runtime.writableMember("m_charrombank"), 2, ((data) & (15)));
                                                            runtime.writeIndex(runtime.writableMember("m_charrombank"), 3, ((((data) >>> (4))) & (15)));
                                                            for (let i = ((0) | 0); (((i) < (6144)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                                                let bank = ((((((runtime.readIndex((members.m_ram ?? runtime.member("m_ram")), i)) & (12))) >>> (2))) | 0);
                                                                if ((((((((((bank) === (2)) ? 1 : 0)) && (((dirty) & (1)))) ? 1 : 0)) || (((((((bank) === (3)) ? 1 : 0)) && (((dirty) & (2)))) ? 1 : 0))) ? 1 : 0)) {
                                                                    runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), ((((i) & (6144))) >>> (11))), "mark_tile_dirty", 0, undefined)(((i) & (2047)));
                                                                }
                                                            }
                                                        }
                                                    }
                                                    else {
                                                        if (((((((offset) >= (14348)) ? 1 : 0)) && ((((offset) < (14388)) ? 1 : 0))) ? 1 : 0)) {
                                                        }
                                                        else {
                                                            if (((((((offset) >= (14848)) ? 1 : 0)) && ((((offset) < (15360)) ? 1 : 0))) ? 1 : 0)) {
                                                            }
                                                            else {
                                                                if ((((offset) === (15744)) ? 1 : 0)) {
                                                                    runtime.writeIndex(runtime.writableMember("m_charrombank_2"), 0, ((data) & (15)));
                                                                    runtime.writeIndex(runtime.writableMember("m_charrombank_2"), 1, ((((data) >>> (4))) & (15)));
                                                                }
                                                                else {
                                                                    if ((((offset) === (16128)) ? 1 : 0)) {
                                                                        runtime.writeIndex(runtime.writableMember("m_charrombank_2"), 2, ((data) & (15)));
                                                                        runtime.writeIndex(runtime.writableMember("m_charrombank_2"), 3, ((((data) >>> (4))) & (15)));
                                                                    }
                                                                    else {
                                                                    }
                                                                }
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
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
            function method_tileflip_reset(runtime) {
                const members = runtime.members;
                let flip = ((((((((members.m_tileflip_enable ?? runtime.member("m_tileflip_enable"))) >>> (0)) & 1)) ? (3) : (0))) >>> 0);
                for (let i = ((0) | 0); (((i) < (3)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    runtime.memberCall(runtime.readIndex((members.m_tilemap ?? runtime.member("m_tilemap")), i), "set_flip", 0, undefined)(flip);
                }
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "_0a0000_w": method__0a0000_w,
                "set_rmrd_line": method_set_rmrd_line,
                "k052109_word_noA12_r": method_k052109_word_noA12_r,
                "k052109_word_noA12_w": method_k052109_word_noA12_w,
                "k051937_r": method_k051937_r,
                "k051937_w": method_k051937_w,
                "k051960_r": method_k051960_r,
                "k051960_w": method_k051960_w,
                "priority_w": method_priority_w,
                "sres_r": method_sres_r,
                "sres_w": method_sres_w,
                "tmnt_upd_start_w": method_tmnt_upd_start_w,
                "tmnt_upd_busy_r": method_tmnt_upd_busy_r,
                "vblank_w": method_vblank_w,
                "volume_callback": method_volume_callback,
                "update_scroll": method_update_scroll,
                "get_tile_info0": method_get_tile_info0,
                "get_tile_info": method_get_tile_info,
                "get_tile_info1": method_get_tile_info1,
                "get_tile_info2": method_get_tile_info2,
                "device_reset": method_device_reset,
                "write": method_write,
                "tileflip_reset": method_tileflip_reset
            };
            return __methodTable;
        })();
        return {
            "k052109_device.set_rmrd_line": methods["set_rmrd_line"],
            "k052109_device.update_scroll": methods["update_scroll"],
            "k052109_device.device_reset": methods["device_reset"],
            "k052109_device.write": methods["write"],
            "k052109_device.tileflip_reset": methods["tileflip_reset"],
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
            const __mame_table_0 = [1, 1, 32, 256];
            function method__0a0000_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_audiocpu.found"], __L1 = __l["m_audiocpu.set_input_line"], __L2 = __l["m_maincpu.set_input_line"], __L3 = __l["m_k052109.set_rmrd_line"];
                let __t0;
                data = ((data) & 0xffff);
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                if (((((((((Number((members.m_last ?? runtime.member("m_last"))) === Number(8)) ? 1 : 0)) && ((((((data) & (8))) === (0)) ? 1 : 0))) ? 1 : 0)) && ((__L0 ?? runtime.memberCall(members.m_audiocpu, "found", 0, undefined))())) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_audiocpu, "set_input_line", 0, undefined))(0, 2);
                }
                members.m_last = ((((data) & (8))) | 0);
                members.m_irq5_mask = ((((data) & (32))) & 0xff);
                if ((((members.m_irq5_mask ?? runtime.member("m_irq5_mask"))) ? 0 : 1)) {
                    (__L2 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(5, 0);
                }
                (__L3 ?? runtime.memberCall(members.m_k052109, "set_rmrd_line", 0, undefined))(((((data) & (128))) ? (1) : (0)));
            }
            function method_set_rmrd_line(runtime, state) {
                const members = runtime.members;
                members.m_rmrd_line = state;
            }
            function method_k052109_word_noA12_r(runtime, offset, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_k052109.read"];
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((((((offset) & (12288))) >>> (1))) | (((offset) & (2047))));
                if ((((mem_mask) & 0xff00) ? 1 : 0)) {
                    return (((__L0 ?? runtime.memberCall(members.m_k052109, "read", 0, undefined))(offset)) << (8));
                }
                else {
                    return (__L0 ?? runtime.memberCall(members.m_k052109, "read", 0, undefined))(((offset) + (8192)));
                }
            }
            function method_k052109_word_noA12_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_k052109.write"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                offset = ((((((offset) & (12288))) >>> (1))) | (((offset) & (2047))));
                if ((((mem_mask) & 0xff00) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_k052109, "write", 0, undefined))(offset, ((((data) >>> (8))) & (255)));
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_k052109, "write", 0, undefined))(((offset) + (8192)), ((data) & (255)));
                }
            }
            function method_k051937_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_sprites_busy.enabled"], __L1 = __l["enabled"];
                let __t0;
                offset = ((offset) & (7));
                if ((((((((members.m_control ?? runtime.member("m_control"))) >>> (5)) & 1)) && (((offset) & (4)))) ? 1 : 0)) {
                    return runtime.invoke("k051960_fetchromdata", ((offset) & (3)));
                }
                else {
                    if ((((offset) === (0)) ? 1 : 0)) {
                        return (((__L0 ?? runtime.memberCall(members.m_sprites_busy, "enabled", 0, __L1))()) ? (1) : (0));
                    }
                }
                return 0;
            }
            function method_k051937_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_irq_handler"], __L1 = __l["m_firq_handler"], __L2 = __l["m_nmi_handler"], __L3 = __l["m_shadow_config_cb"];
                data = ((data) & 0xff);
                offset = ((offset) & (7));
                if ((((offset) === (0)) ? 1 : 0)) {
                    if (((((((~data)) & ((members.m_control ?? runtime.member("m_control"))))) >>> (0)) & 1)) {
                        (__L0 ? __L0(0) : runtime.macro("m_irq_handler", 0));
                    }
                    if (((((((~data)) & ((members.m_control ?? runtime.member("m_control"))))) >>> (1)) & 1)) {
                        (__L1 ? __L1(0) : runtime.macro("m_firq_handler", 0));
                    }
                    if (((((((~data)) & ((members.m_control ?? runtime.member("m_control"))))) >>> (2)) & 1)) {
                        (__L2 ? __L2(0) : runtime.macro("m_nmi_handler", 0));
                    }
                    members.m_control = data;
                }
                else {
                    if ((((offset) === (1)) ? 1 : 0)) {
                        if ((((((data) ^ ((members.m_shadow_config ?? runtime.member("m_shadow_config"))))) >>> (0)) & 1)) {
                            (__L3 ? __L3(((data) & (1))) : runtime.macro("m_shadow_config_cb", ((data) & (1))));
                        }
                        members.m_shadow_config = ((data) & (7));
                    }
                    else {
                        if (((((((offset) >= (2)) ? 1 : 0)) && ((((offset) < (5)) ? 1 : 0))) ? 1 : 0)) {
                            runtime.writeIndex(runtime.writableMember("m_spriterombank"), ((offset) - (2)), data);
                        }
                        else {
                        }
                    }
                }
            }
            function method_k051960_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
                if (((((members.m_control ?? runtime.member("m_control"))) >>> (5)) & 1)) {
                    if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                        members.m_romoffset = ((((offset) & (1020))) >>> (2));
                    }
                    return runtime.invoke("k051960_fetchromdata", ((offset) & (3)));
                }
                else {
                    return runtime.readIndex((members.m_ram ?? runtime.member("m_ram")), offset);
                }
            }
            function method_k051960_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_ram"), offset, data);
            }
            function method_priority_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xffff);
                members.m_priority = ((((((data) & (12))) >>> (2))) & 0xffff);
            }
            function method_sres_r(runtime) {
                const members = runtime.members;
                return (members.m_tmnt_soundlatch ?? runtime.member("m_tmnt_soundlatch"));
            }
            function method_sres_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_upd7759.reset_w"], __L1 = __l["m_samples.playing"], __L2 = __l["m_samples.start_raw"], __L3 = __l["m_samples.stop"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_upd7759, "reset_w", 0, undefined))((((data) >>> (1)) & 1));
                if ((((data) >>> (2)) & 1)) {
                    if ((((__L1 ?? runtime.memberCall(members.m_samples, "playing", 0, undefined))(0)) ? 0 : 1)) {
                        (__L2 ?? runtime.memberCall(members.m_samples, "start_raw", 0, undefined))(0, (members.m_sampledata ?? runtime.member("m_sampledata")), 262144, 20000);
                    }
                }
                else {
                    (__L3 ?? runtime.memberCall(members.m_samples, "stop", 0, undefined))(0);
                }
                members.m_tmnt_soundlatch = ((data) & 0xff);
            }
            function method_tmnt_upd_start_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_upd7759.start_w"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_upd7759, "start_w", 0, undefined))((((((data) >>> (0)) & 1)) ? 0 : 1));
            }
            function method_tmnt_upd_busy_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_upd7759.busy_r"];
                let __t0;
                return (((__L0 ?? runtime.memberCall(members.m_upd7759, "busy_r", 0, undefined))()) ? (1) : (0));
            }
            function method_vblank_w(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                if ((((state) && ((members.m_irq5_mask ?? runtime.member("m_irq5_mask")))) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(5, 1);
                }
            }
            function method_volume_callback(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_k007232.set_volume"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_k007232, "set_volume", 0, undefined))(0, ((((data) >>> (4))) * (17)), 0);
                (__L0 ?? runtime.memberCall(members.m_k007232, "set_volume", 0, undefined))(1, 0, ((((data) & (15))) * (17)));
            }
            function method_update_scroll(runtime) {
                const members = runtime.members;
                const h_m_tilemap = members.m_tilemap ?? runtime.member("m_tilemap");
                for (let tmap = ((0) | 0); (((tmap) < (2)) ? 1 : 0); tmap = ((((tmap) + (1))) | 0)) {
                    let scrollctrl = ((((__shr_update_scroll(runtime, (members.m_scrollctrl ?? runtime.member("m_scrollctrl")), ((tmap) * (3)))) & (7))) & 0xff);
                    let rows = ((__mame_table_0[((((scrollctrl) & (3))) & 3)]) | 0);
                    let cols = (((((((scrollctrl) >>> (2)) & 1)) ? (64) : (1))) | 0);
                    let tmap_mask = ((((tmap) ? (8192) : (0))) | 0);
                    let scrollram_y = __addr_update_scroll(runtime, (members.m_ram ?? runtime.member("m_ram")), ((6144) | (tmap_mask)));
                    let scrollram_y$s = undefined, scrollram_y$o = 0;
                    if (ArrayBuffer.isView(scrollram_y) || Array.isArray(scrollram_y))
                        scrollram_y$s = scrollram_y;
                    else if (scrollram_y !== null && typeof scrollram_y === 'object' && scrollram_y.generatedPointer === true && scrollram_y.path === undefined && scrollram_y.target === undefined && (ArrayBuffer.isView(scrollram_y.source) || Array.isArray(scrollram_y.source))) {
                        scrollram_y$s = scrollram_y.source;
                        scrollram_y$o = scrollram_y.offset;
                    }
                    let scrollram_x = __addr_update_scroll(runtime, (members.m_ram ?? runtime.member("m_ram")), ((6656) | (tmap_mask)));
                    let scrollram_x$s = undefined, scrollram_x$o = 0;
                    if (ArrayBuffer.isView(scrollram_x) || Array.isArray(scrollram_x))
                        scrollram_x$s = scrollram_x;
                    else if (scrollram_x !== null && typeof scrollram_x === 'object' && scrollram_x.generatedPointer === true && scrollram_x.path === undefined && scrollram_x.target === undefined && (ArrayBuffer.isView(scrollram_x.source) || Array.isArray(scrollram_x.source))) {
                        scrollram_x$s = scrollram_x.source;
                        scrollram_x$o = scrollram_x.offset;
                    }
                    let t = ((((tmap) + (1))) | 0);
                    if (((((((rows) === (1)) ? 1 : 0)) && ((((cols) === (1)) ? 1 : 0))) ? 1 : 0)) {
                        runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scroll_rows", 0, undefined)(1);
                        runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scroll_cols", 0, undefined)(1);
                        let xscroll = ((__add_update_scroll(runtime, (scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (0)] ?? 0) : runtime.readIndex(scrollram_x, 0)), ((256) * ((scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (1)] ?? 0) : runtime.readIndex(scrollram_x, 1)))))) | 0);
                        let yscroll = (((scrollram_y$s !== undefined ? (scrollram_y$s[scrollram_y$o + (12)] ?? 0) : runtime.readIndex(scrollram_y, 12))) | 0);
                        runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scrollx", 0, undefined)(0, xscroll);
                        runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scrolly", 0, undefined)(0, yscroll);
                    }
                    else {
                        if ((((cols) === (1)) ? 1 : 0)) {
                            runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scroll_rows", 0, undefined)(256);
                            runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scroll_cols", 0, undefined)(1);
                            let yscroll = (((scrollram_y$s !== undefined ? (scrollram_y$s[scrollram_y$o + (12)] ?? 0) : runtime.readIndex(scrollram_y, 12))) | 0);
                            runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scrolly", 0, undefined)(0, yscroll);
                            let offs_mask = (((((((rows) === (256)) ? 1 : 0)) ? (255) : (248))) | 0);
                            for (let offs = ((0) | 0); (((offs) < (256)) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                                let xscroll = ((__add_update_scroll(runtime, (scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (((2) * (((offs) & (offs_mask)))))] ?? 0) : runtime.readIndex(scrollram_x, ((2) * (((offs) & (offs_mask)))))), ((256) * ((scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (((((2) * (((offs) & (offs_mask))))) + (1)))] ?? 0) : runtime.readIndex(scrollram_x, ((((2) * (((offs) & (offs_mask))))) + (1)))))))) | 0);
                                runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scrollx", 0, undefined)(((((offs) + (yscroll))) & (255)), xscroll);
                            }
                        }
                        else {
                            if ((((rows) === (1)) ? 1 : 0)) {
                                runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scroll_rows", 0, undefined)(1);
                                runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scroll_cols", 0, undefined)(64);
                                let xscroll = ((__add_update_scroll(runtime, (scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (0)] ?? 0) : runtime.readIndex(scrollram_x, 0)), ((256) * ((scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (1)] ?? 0) : runtime.readIndex(scrollram_x, 1)))))) | 0);
                                runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scrollx", 0, undefined)(0, xscroll);
                                xscroll = ((((xscroll) / (8))) | 0);
                                for (let offs = ((0) | 0); (((offs) < (64)) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                                    let yscroll = (((scrollram_y$s !== undefined ? (scrollram_y$s[scrollram_y$o + (offs)] ?? 0) : runtime.readIndex(scrollram_y, offs))) | 0);
                                    runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scrolly", 0, undefined)(((((offs) + (xscroll))) & (63)), yscroll);
                                }
                            }
                            else {
                                runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scroll_rows", 0, undefined)(rows);
                                runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scroll_cols", 0, undefined)(64);
                                let offs_step = (((((((rows) === (256)) ? 1 : 0)) ? (2) : (16))) | 0);
                                for (let offs = ((0) | 0); (((offs) < (rows)) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                                    let xscroll = ((__add_update_scroll(runtime, (scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (((offs_step) * (offs)))] ?? 0) : runtime.readIndex(scrollram_x, ((offs_step) * (offs)))), ((256) * ((scrollram_x$s !== undefined ? (scrollram_x$s[scrollram_x$o + (((((offs_step) * (offs))) + (1)))] ?? 0) : runtime.readIndex(scrollram_x, ((((offs_step) * (offs))) + (1)))))))) | 0);
                                    runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scrollx", 0, undefined)(offs, xscroll);
                                }
                                for (let offs = ((0) | 0); (((offs) < (64)) ? 1 : 0); offs = ((((offs) + (1))) | 0)) {
                                    let yscroll = (((scrollram_y$s !== undefined ? (scrollram_y$s[scrollram_y$o + (offs)] ?? 0) : runtime.readIndex(scrollram_y, offs))) | 0);
                                    runtime.memberCall(runtime.readIndex(h_m_tilemap, t), "set_scrolly", 0, undefined)(offs, yscroll);
                                }
                            }
                        }
                    }
                }
            }
            function __add_update_scroll(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_update_scroll(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function __addr_update_scroll(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_write(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_nmi_handler"], __L1 = __l["m_firq_handler"], __L2 = __l["m_irq_handler"];
                let __t0;
                data = ((data) & 0xff);
                const h_m_tilemap = members.m_tilemap ?? runtime.member("m_tilemap");
                if ((((((offset) & (8191))) < (6144)) ? 1 : 0)) {
                    if ((((offset) >= (16384)) ? 1 : 0)) {
                        members.m_has_extra_video_ram = 1;
                    }
                    runtime.writeIndex(runtime.writableMember("m_ram"), offset, data);
                    runtime.memberCall(runtime.readIndex(h_m_tilemap, ((((offset) & (6144))) >>> (11))), "mark_tile_dirty", 0, undefined)(((offset) & (2047)));
                }
                else {
                    runtime.writeIndex(runtime.writableMember("m_ram"), offset, data);
                    if (((((((offset) >= (6156)) ? 1 : 0)) && ((((offset) < (6196)) ? 1 : 0))) ? 1 : 0)) {
                    }
                    else {
                        if (((((((offset) >= (6656)) ? 1 : 0)) && ((((offset) < (7168)) ? 1 : 0))) ? 1 : 0)) {
                        }
                        else {
                            if ((((offset) === (7168)) ? 1 : 0)) {
                                members.m_addrmap = data;
                            }
                            else {
                                if ((((offset) === (7296)) ? 1 : 0)) {
                                    if (((Number((members.m_scrollctrl ?? runtime.member("m_scrollctrl"))) !== Number(data)) ? 1 : 0)) {
                                        members.m_scrollctrl = data;
                                    }
                                }
                                else {
                                    if ((((offset) === (7424)) ? 1 : 0)) {
                                        if (((((((~data)) & ((members.m_irq_control ?? runtime.member("m_irq_control"))))) >>> (0)) & 1)) {
                                            (__L0 ? __L0(0) : runtime.macro("m_nmi_handler", 0));
                                        }
                                        if (((((((~data)) & ((members.m_irq_control ?? runtime.member("m_irq_control"))))) >>> (1)) & 1)) {
                                            (__L1 ? __L1(0) : runtime.macro("m_firq_handler", 0));
                                        }
                                        if (((((((~data)) & ((members.m_irq_control ?? runtime.member("m_irq_control"))))) >>> (2)) & 1)) {
                                            (__L2 ? __L2(0) : runtime.macro("m_irq_handler", 0));
                                        }
                                        members.m_irq_control = data;
                                    }
                                    else {
                                        if ((((offset) === (7552)) ? 1 : 0)) {
                                            let dirty = ((0) | 0);
                                            if (((Number(runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), 0)) !== Number(((data) & (15)))) ? 1 : 0)) {
                                                dirty = ((((dirty) | (1))) | 0);
                                            }
                                            if (((Number(runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), 1)) !== Number(((((data) >>> (4))) & (15)))) ? 1 : 0)) {
                                                dirty = ((((dirty) | (2))) | 0);
                                            }
                                            if (dirty) {
                                                runtime.writeIndex(runtime.writableMember("m_charrombank"), 0, ((data) & (15)));
                                                runtime.writeIndex(runtime.writableMember("m_charrombank"), 1, ((((data) >>> (4))) & (15)));
                                                for (let i = ((0) | 0); (((i) < (6144)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                                    let bank = ((((((runtime.readIndex((members.m_ram ?? runtime.member("m_ram")), i)) & (12))) >>> (2))) | 0);
                                                    if ((((((((((bank) === (0)) ? 1 : 0)) && (((dirty) & (1)))) ? 1 : 0)) || (((((((bank) === (1)) ? 1 : 0)) && (((dirty) & (2)))) ? 1 : 0))) ? 1 : 0)) {
                                                        runtime.memberCall(runtime.readIndex(h_m_tilemap, ((((i) & (6144))) >>> (11))), "mark_tile_dirty", 0, undefined)(((i) & (2047)));
                                                    }
                                                }
                                            }
                                        }
                                        else {
                                            if (((((((offset) === (7680)) ? 1 : 0)) || ((((offset) === (15872)) ? 1 : 0))) ? 1 : 0)) {
                                                members.m_romsubbank = data;
                                            }
                                            else {
                                                if ((((offset) === (7808)) ? 1 : 0)) {
                                                    if (((((((members.m_tileflip_enable ?? runtime.member("m_tileflip_enable"))) & (6))) !== (((data) & (6)))) ? 1 : 0)) {
                                                        for (let i = ((0) | 0); (((i) < (3)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                                            (__t0 = __deref_write(runtime, runtime.readIndex(h_m_tilemap, i)), typeof __t0.mark_all_dirty === 'function' ? (__t0.mark_all_dirty() ?? 0) : runtime.container(runtime.readIndex(h_m_tilemap, i), "mark_all_dirty"));
                                                        }
                                                    }
                                                    members.m_tileflip_enable = ((data) & (7));
                                                    (runtime.overrides["tileflip_reset"] ? runtime.overrides["tileflip_reset"]() : method_tileflip_reset(runtime));
                                                }
                                                else {
                                                    if ((((offset) === (7936)) ? 1 : 0)) {
                                                        let dirty = ((0) | 0);
                                                        if (((Number(runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), 2)) !== Number(((data) & (15)))) ? 1 : 0)) {
                                                            dirty = ((((dirty) | (1))) | 0);
                                                        }
                                                        if (((Number(runtime.readIndex((members.m_charrombank ?? runtime.member("m_charrombank")), 3)) !== Number(((((data) >>> (4))) & (15)))) ? 1 : 0)) {
                                                            dirty = ((((dirty) | (2))) | 0);
                                                        }
                                                        if (dirty) {
                                                            runtime.writeIndex(runtime.writableMember("m_charrombank"), 2, ((data) & (15)));
                                                            runtime.writeIndex(runtime.writableMember("m_charrombank"), 3, ((((data) >>> (4))) & (15)));
                                                            for (let i = ((0) | 0); (((i) < (6144)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                                                let bank = ((((((runtime.readIndex((members.m_ram ?? runtime.member("m_ram")), i)) & (12))) >>> (2))) | 0);
                                                                if ((((((((((bank) === (2)) ? 1 : 0)) && (((dirty) & (1)))) ? 1 : 0)) || (((((((bank) === (3)) ? 1 : 0)) && (((dirty) & (2)))) ? 1 : 0))) ? 1 : 0)) {
                                                                    runtime.memberCall(runtime.readIndex(h_m_tilemap, ((((i) & (6144))) >>> (11))), "mark_tile_dirty", 0, undefined)(((i) & (2047)));
                                                                }
                                                            }
                                                        }
                                                    }
                                                    else {
                                                        if (((((((offset) >= (14348)) ? 1 : 0)) && ((((offset) < (14388)) ? 1 : 0))) ? 1 : 0)) {
                                                        }
                                                        else {
                                                            if (((((((offset) >= (14848)) ? 1 : 0)) && ((((offset) < (15360)) ? 1 : 0))) ? 1 : 0)) {
                                                            }
                                                            else {
                                                                if ((((offset) === (15744)) ? 1 : 0)) {
                                                                    runtime.writeIndex(runtime.writableMember("m_charrombank_2"), 0, ((data) & (15)));
                                                                    runtime.writeIndex(runtime.writableMember("m_charrombank_2"), 1, ((((data) >>> (4))) & (15)));
                                                                }
                                                                else {
                                                                    if ((((offset) === (16128)) ? 1 : 0)) {
                                                                        runtime.writeIndex(runtime.writableMember("m_charrombank_2"), 2, ((data) & (15)));
                                                                        runtime.writeIndex(runtime.writableMember("m_charrombank_2"), 3, ((((data) >>> (4))) & (15)));
                                                                    }
                                                                    else {
                                                                    }
                                                                }
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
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
            function method_tileflip_reset(runtime) {
                const members = runtime.members;
                const h_m_tilemap = members.m_tilemap ?? runtime.member("m_tilemap");
                let flip = ((((((((members.m_tileflip_enable ?? runtime.member("m_tileflip_enable"))) >>> (0)) & 1)) ? (3) : (0))) >>> 0);
                for (let i = ((0) | 0); (((i) < (3)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    runtime.memberCall(runtime.readIndex(h_m_tilemap, i), "set_flip", 0, undefined)(flip);
                }
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "_0a0000_w": method__0a0000_w,
                "set_rmrd_line": method_set_rmrd_line,
                "k052109_word_noA12_r": method_k052109_word_noA12_r,
                "k052109_word_noA12_w": method_k052109_word_noA12_w,
                "k051937_r": method_k051937_r,
                "k051937_w": method_k051937_w,
                "k051960_r": method_k051960_r,
                "k051960_w": method_k051960_w,
                "priority_w": method_priority_w,
                "sres_r": method_sres_r,
                "sres_w": method_sres_w,
                "tmnt_upd_start_w": method_tmnt_upd_start_w,
                "tmnt_upd_busy_r": method_tmnt_upd_busy_r,
                "vblank_w": method_vblank_w,
                "volume_callback": method_volume_callback,
                "update_scroll": method_update_scroll,
                "write": method_write,
                "tileflip_reset": method_tileflip_reset
            };
            return __methodTable;
        })();
        return {
            "k051960_device.k051937_r": methods["k051937_r"],
            "k051960_device.k051937_w": methods["k051937_w"],
            "k051960_device.k051960_r": methods["k051960_r"],
            "k051960_device.k051960_w": methods["k051960_w"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["enabled", "m_audiocpu.found", "m_audiocpu.set_input_line", "m_firq_handler", "m_irq_handler", "m_k007232.set_volume", "m_k051960.k051960_sprites_draw", "m_k052109.read", "m_k052109.set_rmrd_line", "m_k052109.tilemap_draw", "m_k052109.write", "m_k052109_cb", "m_maincpu.set_input_line", "m_nmi_handler", "m_samples.playing", "m_samples.start_raw", "m_samples.stop", "m_shadow_config_cb", "m_sprites_busy.enabled", "m_upd7759.busy_r", "m_upd7759.reset_w", "m_upd7759.start_w", "machine", "machine().side_effects_disabled", "priority", "screen.priority", "set", "tileinfo.set"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
