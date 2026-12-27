// GENERATED executable machine composition from src/mame/nintendo/mario.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'mario');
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
            function method_videoram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_bg_tilemap.mark_tile_dirty"], __L1 = __l["mark_tile_dirty"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_videoram"), offset, data);
                (__L0 ?? runtime.memberCall(members.m_bg_tilemap, "mark_tile_dirty", 0, __L1))(offset);
            }
            function method_scroll_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_bg_tilemap.set_scrolly"], __L1 = __l["set_scrolly"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_bg_tilemap, "set_scrolly", 0, __L1))(0, ((data) + (17)));
            }
            function method_walk_w_0(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_audio_snd[0].write"], __L1 = __l["write"], __L2 = __l["m_maincpu.clock"], __L3 = __l["attotime::from_ticks"], __L4 = __l["m_walk_timer[0].adjust"], __L5 = __l["adjust"];
                let __t0;
                data = ((data) & 0xff);
                const h_m_audio_snd = members.m_audio_snd ?? runtime.member("m_audio_snd");
                (__L0 ?? runtime.memberCall(runtime.readIndex(h_m_audio_snd, 0), "write", 0, __L1))(0);
                (__L4 ?? runtime.memberCall(runtime.readIndex((members.m_walk_timer ?? runtime.member("m_walk_timer")), 0), "adjust", 0, __L5))((__L3 ? __L3(3, (__L2 ?? runtime.memberCall(members.m_maincpu, "clock", 0, undefined))()) : runtime.macro("attotime::from_ticks", 3, (__L2 ?? runtime.memberCall(members.m_maincpu, "clock", 0, undefined))())), 0);
            }
            function method_walk_w_1(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_audio_snd[1].write"], __L1 = __l["write"], __L2 = __l["m_maincpu.clock"], __L3 = __l["attotime::from_ticks"], __L4 = __l["m_walk_timer[1].adjust"], __L5 = __l["adjust"];
                let __t0;
                data = ((data) & 0xff);
                const h_m_audio_snd = members.m_audio_snd ?? runtime.member("m_audio_snd");
                (__L0 ?? runtime.memberCall(runtime.readIndex(h_m_audio_snd, 1), "write", 0, __L1))(0);
                (__L4 ?? runtime.memberCall(runtime.readIndex((members.m_walk_timer ?? runtime.member("m_walk_timer")), 1), "adjust", 0, __L5))((__L3 ? __L3(3, (__L2 ?? runtime.memberCall(members.m_maincpu, "clock", 0, undefined))()) : runtime.macro("attotime::from_ticks", 3, (__L2 ?? runtime.memberCall(members.m_maincpu, "clock", 0, undefined))())), 1);
            }
            function method_samples_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_audiocpu.set_input_line"], __L1 = __l["m_soundlatch[3].read"], __L2 = __l["read"], __L3 = __l["m_soundlatch[3].write"], __L4 = __l["write"], __L5 = __l["m_soundlatch[1].read"], __L6 = __l["m_soundlatch[1].write"], __L7 = __l["m_audio_snd[2].write"];
                let __t0, __t1;
                data = ((data) & 0xff);
                const h_m_soundlatch = members.m_soundlatch ?? runtime.member("m_soundlatch");
                const h_m_audio_snd = members.m_audio_snd ?? runtime.member("m_audio_snd");
                data = ((((data) & (1))) & 0xff);
                switch (offset) {
                    case 0:
                        {
                            (__L0 ?? runtime.memberCall(members.m_audiocpu, "set_input_line", 0, undefined))(0, ((data) ? (1) : (0)));
                            break;
                        }
                    case 1:
                    case 2:
                        {
                            let mask = ((((1) << (((offset) - (1))))) & 0xff);
                            (__L3 ?? runtime.memberCall(runtime.readIndex(h_m_soundlatch, 3), "write", 0, __L4))((((((__L1 ?? runtime.memberCall(runtime.readIndex(h_m_soundlatch, 3), "read", 0, __L2))()) & ((~mask)))) | (((data) ? (mask) : (0)))));
                            break;
                        }
                    case 3:
                    case 4:
                    case 5:
                    case 6:
                        {
                            let mask = ((((1) << (((offset) - (3))))) & 0xff);
                            (__L6 ?? runtime.memberCall(runtime.readIndex(h_m_soundlatch, 1), "write", 0, __L4))((((((__L5 ?? runtime.memberCall(runtime.readIndex(h_m_soundlatch, 1), "read", 0, __L2))()) & ((~mask)))) | (((data) ? (mask) : (0)))));
                            break;
                        }
                    case 7:
                        {
                            (__L7 ?? runtime.memberCall(runtime.readIndex(h_m_audio_snd, 2), "write", 0, __L4))(((data) ^ (1)));
                            break;
                        }
                }
            }
            function method_tune_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_maincpu.retry_access"], __L3 = __l["m_soundlatch[2].read"], __L4 = __l["read"], __L5 = __l["m_soundlatch[0].read"];
                let __t0, __t1, __t2;
                const h_m_soundlatch = members.m_soundlatch ?? runtime.member("m_soundlatch");
                const h_m_soundrom = members.m_soundrom ?? runtime.member("m_soundrom");
                if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                    if ((((members.m_z80_sync ?? runtime.member("m_z80_sync"))) ? 0 : 1)) {
                        (__L2 ?? runtime.memberCall(members.m_maincpu, "retry_access", 0, undefined))();
                    }
                    members.m_z80_sync = (((((members.m_z80_sync ?? runtime.member("m_z80_sync"))) ? 0 : 1)) ? 1 : 0);
                }
                let p2 = (((__L3 ?? runtime.memberCall(runtime.readIndex(h_m_soundlatch, 2), "read", 0, __L4))()) & 0xff);
                if ((((p2) >>> (7)) & 1)) {
                    return (__L5 ?? runtime.memberCall(runtime.readIndex(h_m_soundlatch, 0), "read", 0, __L4))();
                }
                else {
                    return runtime.readIndex(h_m_soundrom, ((((((p2) & (15))) << (8))) | (offset)));
                }
            }
            function method_dac_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_audio_dac.write"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_audio_dac, "write", 0, undefined))(data);
            }
            function method_get_bg_tile_info(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["tileinfo.set"], __L1 = __l["set"];
                let code = ((__add_get_bg_tile_info(runtime, runtime.readIndex((members.m_videoram ?? runtime.member("m_videoram")), tile_index), ((256) * ((members.m_gfx_bank ?? runtime.member("m_gfx_bank")))))) | 0);
                let color = ((((((8) + (__shr_get_bg_tile_info(runtime, runtime.readIndex((members.m_videoram ?? runtime.member("m_videoram")), tile_index), 5)))) + (((16) * ((members.m_palette_bank ?? runtime.member("m_palette_bank"))))))) | 0);
                (__L0 ?? runtime.memberCall(tileinfo, "set", 0, __L1))(0, code, color, 0);
            }
            function __add_get_bg_tile_info(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_get_bg_tile_info(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_memory_read_byte(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.space"], __L1 = __l["prog_space.read_byte"], __L2 = __l["read_byte"];
                let prog_space = (__L0 ?? runtime.memberCall(members.m_maincpu, "space", 0, undefined))(0);
                return (__L1 ?? runtime.memberCall(prog_space, "read_byte", 0, __L2))(offset);
            }
            function method_memory_write_byte(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.space"], __L1 = __l["prog_space.write_byte"], __L2 = __l["write_byte"];
                data = ((data) & 0xff);
                let prog_space = (__L0 ?? runtime.memberCall(members.m_maincpu, "space", 0, undefined))(0);
                return (__L1 ?? runtime.memberCall(prog_space, "write_byte", 0, __L2))(offset, data);
            }
            function method_nmi_mask_w(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                members.m_nmi_mask = ((state) ? 1 : 0);
                if (((state) ? 0 : 1)) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(-1, 0);
                }
            }
            function method_coin_counter_2_w(runtime, state) {
                const members = runtime.members;
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
            }
            function method_coin_counter_1_w(runtime, state) {
                const members = runtime.members;
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
            }
            function method_screen_update(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_bg_tilemap.draw"], __L1 = __l["draw"];
                (__L0 ?? runtime.memberCall(members.m_bg_tilemap, "draw", 0, __L1))(screen, bitmap, cliprect, 0, 0);
                (runtime.overrides["draw_sprites"] ? runtime.overrides["draw_sprites"](bitmap, cliprect) : method_draw_sprites(runtime, bitmap, cliprect));
                return 0;
            }
            function method_draw_sprites(runtime, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["flip_screen"], __L1 = __l["m_gfxdecode.gfx"];
                const h_m_spriteram = members.m_spriteram ?? runtime.member("m_spriteram");
                let flip = (((((__L0 ? __L0() : runtime.macro("flip_screen"))) ? (255) : (0))) & 0xff);
                let offs = ((0) | 0);
                while (((Number(offs) !== Number(runtime.container(members.m_spriteram, "bytes"))) ? 1 : 0)) {
                    if (runtime.readIndex(h_m_spriteram, offs)) {
                        let y = ((((__add_draw_sprites(runtime, __add_draw_sprites(runtime, runtime.readIndex(h_m_spriteram, ((offs) + (0))), ((flip) ? (247) : (249))), 1)) & (255))) | 0);
                        let x = ((runtime.readIndex(h_m_spriteram, ((offs) + (3)))) | 0);
                        y = ((((240) - (y))) | 0);
                        y = ((((y) ^ (flip))) | 0);
                        x = ((((x) ^ (flip))) | 0);
                        let code = ((runtime.readIndex(h_m_spriteram, ((offs) + (2)))) | 0);
                        let color = ((((((runtime.readIndex(h_m_spriteram, ((offs) + (1)))) & (15))) + (((16) * ((members.m_palette_bank ?? runtime.member("m_palette_bank"))))))) | 0);
                        let flipx = ((((runtime.readIndex(h_m_spriteram, ((offs) + (1)))) & (128))) | 0);
                        let flipy = ((((runtime.readIndex(h_m_spriteram, ((offs) + (1)))) & (64))) | 0);
                        if (flip) {
                            y = ((((y) - (14))) | 0);
                            x = ((((x) - (7))) | 0);
                            flipx = ((((flipx) ? 0 : 1)) | 0);
                            flipy = ((((flipy) ? 0 : 1)) | 0);
                        }
                        else {
                            y = ((((y) + (1))) | 0);
                            x = ((((x) - (8))) | 0);
                        }
                        runtime.memberCall((__L1 ?? runtime.memberCall(members.m_gfxdecode, "gfx", 0, undefined))(1), "transpen", 0, undefined)(bitmap, cliprect, code, color, flipx, flipy, x, y, 0);
                    }
                    offs = ((((offs) + (4))) | 0);
                }
            }
            function __add_draw_sprites(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_vblank_irq(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                if ((((state) && ((members.m_nmi_mask ?? runtime.member("m_nmi_mask")))) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(-1, 1);
                }
            }
            function method_palette(runtime, palette) {
                const members = runtime.members;
                (runtime.overrides["set_palette"] ? runtime.overrides["set_palette"](0) : method_set_palette(runtime, 0));
            }
            function method_set_palette(runtime, monitor) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["memregion"], __L1 = __l["m_palette.set_pen_colors"], __L2 = __l["m_palette.palette"];
                let __t0, __t1;
                const h_mario_decode_info = members.mario_decode_info ?? runtime.member("mario_decode_info");
                const h_mario_net_info = members.mario_net_info ?? runtime.member("mario_net_info");
                const h_mario_net_info_std = members.mario_net_info_std ?? runtime.member("mario_net_info_std");
                let color_prom = (__t0 = __deref_set_palette(runtime, (__L0 ? __L0("proms") : runtime.macro("memregion", "proms"))), typeof __t0.base === 'function' ? (__t0.base() ?? 0) : runtime.container((__L0 ? __L0("proms") : runtime.macro("memregion", "proms")), "base"));
                let rgb = [];
                if ((((monitor) === (0)) ? 1 : 0)) {
                    (runtime.overrides["compute_res_net_all"] ? runtime.overrides["compute_res_net_all"](rgb, color_prom, h_mario_decode_info, h_mario_net_info) : method_compute_res_net_all(runtime, rgb, color_prom, h_mario_decode_info, h_mario_net_info));
                }
                else {
                    (runtime.overrides["compute_res_net_all"] ? runtime.overrides["compute_res_net_all"](rgb, __addr_set_palette(runtime, color_prom, 256), h_mario_decode_info, h_mario_net_info_std) : method_compute_res_net_all(runtime, rgb, __addr_set_palette(runtime, color_prom, 256), h_mario_decode_info, h_mario_net_info_std));
                }
                (__L1 ?? runtime.memberCall(members.m_palette, "set_pen_colors", 0, undefined))(0, rgb);
                runtime.memberCall((__L2 ?? runtime.memberCall(members.m_palette, "palette", 0, undefined))(), "normalize_range", 0, undefined)(0, 255);
            }
            function __addr_set_palette(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function __deref_set_palette(runtime, p) {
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
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "videoram_w": method_videoram_w,
                "scroll_w": method_scroll_w,
                "walk_w_0": method_walk_w_0,
                "walk_w_1": method_walk_w_1,
                "samples_w": method_samples_w,
                "tune_r": method_tune_r,
                "dac_w": method_dac_w,
                "get_bg_tile_info": method_get_bg_tile_info,
                "memory_read_byte": method_memory_read_byte,
                "memory_write_byte": method_memory_write_byte,
                "nmi_mask_w": method_nmi_mask_w,
                "coin_counter_2_w": method_coin_counter_2_w,
                "coin_counter_1_w": method_coin_counter_1_w,
                "screen_update": method_screen_update,
                "draw_sprites": method_draw_sprites,
                "vblank_irq": method_vblank_irq,
                "palette": method_palette,
                "set_palette": method_set_palette,
                "compute_res_net_all": method_compute_res_net_all,
                "compute_res_net": method_compute_res_net
            };
            return __methodTable;
        })();
        return {
            "mario_state.videoram_w": methods["videoram_w"],
            "mario_state.scroll_w": methods["scroll_w"],
            "mario_state.walk_w_0": methods["walk_w_0"],
            "mario_state.walk_w_1": methods["walk_w_1"],
            "mario_state.samples_w": methods["samples_w"],
            "mario_state.tune_r": methods["tune_r"],
            "mario_state.dac_w": methods["dac_w"],
            "mario_state.get_bg_tile_info": methods["get_bg_tile_info"],
            "mario_state.memory_read_byte": methods["memory_read_byte"],
            "mario_state.memory_write_byte": methods["memory_write_byte"],
            "mario_state.nmi_mask_w": methods["nmi_mask_w"],
            "mario_state.coin_counter_2_w": methods["coin_counter_2_w"],
            "mario_state.coin_counter_1_w": methods["coin_counter_1_w"],
            "mario_state.screen_update": methods["screen_update"],
            "mario_state.draw_sprites": methods["draw_sprites"],
            "mario_state.vblank_irq": methods["vblank_irq"],
            "mario_state.palette": methods["palette"],
            "mario_state.set_palette": methods["set_palette"],
            "mario_state.compute_res_net_all": methods["compute_res_net_all"],
            "mario_state.compute_res_net": methods["compute_res_net"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["adjust", "attotime::from_ticks", "draw", "fatalerror", "flip_screen", "m_audio_dac.write", "m_audio_snd[0].write", "m_audio_snd[1].write", "m_audio_snd[2].write", "m_audiocpu.set_input_line", "m_bg_tilemap.draw", "m_bg_tilemap.mark_tile_dirty", "m_bg_tilemap.set_scrolly", "m_gfxdecode.gfx", "m_maincpu.clock", "m_maincpu.retry_access", "m_maincpu.set_input_line", "m_maincpu.space", "m_palette.palette", "m_palette.set_pen_colors", "m_soundlatch[0].read", "m_soundlatch[1].read", "m_soundlatch[1].write", "m_soundlatch[2].read", "m_soundlatch[3].read", "m_soundlatch[3].write", "m_walk_timer[0].adjust", "m_walk_timer[1].adjust", "machine", "machine().side_effects_disabled", "mark_tile_dirty", "memregion", "prog_space.read_byte", "prog_space.write_byte", "read", "read_byte", "rgb_t", "set", "set_scrolly", "tileinfo.set", "write", "write_byte"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
