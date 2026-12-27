// GENERATED executable machine composition from src/mame/sega/system1.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'upndown');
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
            function method_paletteram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_palette.set_pen_indirect"];
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_paletteram"), offset, data);
                (__L0 ?? runtime.memberCall(members.m_palette, "set_pen_indirect", 0, undefined))(offset, runtime.readIndex((members.m_paletteram ?? runtime.member("m_paletteram")), offset));
            }
            function method_videoram_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"];
                const h_m_maincpu = members.m_maincpu ?? runtime.member("m_maincpu");
                if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                    (runtime.overrides["videoram_wait_states"] ? runtime.overrides["videoram_wait_states"](h_m_maincpu) : method_videoram_wait_states(runtime, h_m_maincpu));
                }
                offset = ((offset) | (((4096) * (((__shr_videoram_r(runtime, (members.m_videoram_bank ?? runtime.member("m_videoram_bank")), 1)) % (runtime.divide((members.m_tilemap_pages ?? runtime.member("m_tilemap_pages")), 2)))))));
                return runtime.readIndex((members.m_videoram ?? runtime.member("m_videoram")), offset);
            }
            function __shr_videoram_r(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_videoram_wait_states(runtime, cpu) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["cpu.total_cycles"], __L1 = __l["total_cycles"], __L2 = __l["cpu.adjust_icount"], __L3 = __l["adjust_icount"];
                let __t0;
                let cpu_cycles_per_fixst = ((32) >>> 0);
                let fixst_offset = ((Math.trunc((cpu_cycles_per_fixst) / (2))) >>> 0);
                let total_cycles = (((__L0 ?? runtime.memberCall(cpu, "total_cycles", 0, __L1))()) * (10));
                let cycles_until_next_fixst = ((((cpu_cycles_per_fixst) - (((((total_cycles) - (fixst_offset))) % (cpu_cycles_per_fixst))))) >>> 0);
                (__L2 ?? runtime.memberCall(cpu, "adjust_icount", 0, __L3))((-runtime.divide(((cycles_until_next_fixst) + (5)), 10)));
            }
            function method_videoram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"];
                let __t0;
                data = ((data) & 0xff);
                const h_m_maincpu = members.m_maincpu ?? runtime.member("m_maincpu");
                (runtime.overrides["videoram_wait_states"] ? runtime.overrides["videoram_wait_states"](h_m_maincpu) : method_videoram_wait_states(runtime, h_m_maincpu));
                offset = ((offset) | (((4096) * (((__shr_videoram_w(runtime, (members.m_videoram_bank ?? runtime.member("m_videoram_bank")), 1)) % (runtime.divide((members.m_tilemap_pages ?? runtime.member("m_tilemap_pages")), 2)))))));
                if ((((((((((((Number((members.m_tilemap_pages ?? runtime.member("m_tilemap_pages"))) > Number(2)) ? 1 : 0)) && ((((offset) >= (1856)) ? 1 : 0))) ? 1 : 0)) && ((((offset) < (1864)) ? 1 : 0))) ? 1 : 0)) && ((((((offset) % (2))) === (0)) ? 1 : 0))) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                runtime.writeIndex(runtime.writableMember("m_videoram"), offset, data);
                runtime.memberCall(runtime.readIndex((members.m_tilemap_page ?? runtime.member("m_tilemap_page")), Math.trunc((offset) / (2048))), "mark_tile_dirty", 0, undefined)(runtime.divide(((offset) % (2048)), 2));
            }
            function __shr_videoram_w(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_mixer_collision_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"];
                let __t0;
                (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                return ((((runtime.readIndex((members.m_mix_collide ?? runtime.member("m_mix_collide")), ((offset) & (63)))) | (126))) | ((((members.m_mix_collide_summary ?? runtime.member("m_mix_collide_summary"))) << (7))));
            }
            function method_mixer_collision_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"];
                let __t0;
                data = ((data) & 0xff);
                (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                runtime.writeIndex(runtime.writableMember("m_mix_collide"), ((offset) & (63)), 0);
            }
            function method_mixer_collision_reset_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"];
                let __t0;
                data = ((data) & 0xff);
                (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                members.m_mix_collide_summary = ((0) & 0xff);
            }
            function method_sprite_collision_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"];
                let __t0;
                (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                return ((((runtime.readIndex((members.m_sprite_collide ?? runtime.member("m_sprite_collide")), ((offset) & (1023)))) | (126))) | ((((members.m_sprite_collide_summary ?? runtime.member("m_sprite_collide_summary"))) << (7))));
            }
            function method_sprite_collision_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"];
                let __t0;
                data = ((data) & 0xff);
                (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                runtime.writeIndex(runtime.writableMember("m_sprite_collide"), ((offset) & (1023)), 0);
            }
            function method_sprite_collision_reset_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"];
                let __t0;
                data = ((data) & 0xff);
                (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                members.m_sprite_collide_summary = ((0) & 0xff);
            }
            function method_sound_data_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ppi8255.pc6_w"], __L1 = __l["m_soundlatch.read"], __L2 = __l["m_pio.port_read"], __L3 = __l["port_read"], __L4 = __l["m_pio.strobe"], __L5 = __l["strobe"];
                let __t0, __t1, __t2;
                const h_m_ppi8255 = members.m_ppi8255 ?? runtime.member("m_ppi8255");
                const h_m_pio = members.m_pio ?? runtime.member("m_pio");
                if (((((__t0 = h_m_ppi8255) == null ? 0 : Number(__t0)) !== 0) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_ppi8255, "pc6_w", 0, undefined))(0);
                    (__L0 ?? runtime.memberCall(members.m_ppi8255, "pc6_w", 0, undefined))(1);
                    return (__L1 ?? runtime.memberCall(members.m_soundlatch, "read", 0, undefined))();
                }
                else {
                    if (((((__t2 = h_m_pio) == null ? 0 : Number(__t2)) !== 0) ? 1 : 0)) {
                        let data = (((__L2 ?? runtime.memberCall(members.m_pio, "port_read", 0, __L3))(0)) & 0xff);
                        (__L4 ?? runtime.memberCall(members.m_pio, "strobe", 0, __L5))(0, 0);
                        (__L4 ?? runtime.memberCall(members.m_pio, "strobe", 0, __L5))(0, 1);
                        return data;
                    }
                }
                return 255;
            }
            function method_tile_get_info(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["tilemap.user_data"], __L1 = __l["user_data"], __L2 = __l["tileinfo.set"], __L3 = __l["set"];
                let __t0;
                let rambase = runtime.byteView((__L0 ?? runtime.memberCall(tilemap, "user_data", 0, __L1))());
                let rambase$s = undefined, rambase$o = 0;
                if (ArrayBuffer.isView(rambase) || Array.isArray(rambase))
                    rambase$s = rambase;
                else if (rambase !== null && typeof rambase === 'object' && rambase.generatedPointer === true && rambase.path === undefined && rambase.target === undefined && (ArrayBuffer.isView(rambase.source) || Array.isArray(rambase.source))) {
                    rambase$s = rambase.source;
                    rambase$o = rambase.offset;
                }
                let tiledata = (((((rambase$s !== undefined ? (rambase$s[rambase$o + (((((tile_index) * (2))) + (0)))] ?? 0) : runtime.readIndex(rambase, ((((tile_index) * (2))) + (0))))) | ((((rambase$s !== undefined ? (rambase$s[rambase$o + (((((tile_index) * (2))) + (1)))] ?? 0) : runtime.readIndex(rambase, ((((tile_index) * (2))) + (1))))) << (8))))) >>> 0);
                let code = ((((((((tiledata) >>> (4))) & (2048))) | (((tiledata) & (2047))))) >>> 0);
                let color = ((((((tiledata) >>> (5))) & (255))) >>> 0);
                (__L2 ?? runtime.memberCall(tileinfo, "set", 0, __L3))(0, code, color, 0);
            }
            function method_adjust_cycles(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.adjust_icount"];
                data = ((data) & 0xff);
                members.m_adjust_cycles = (((((((members.m_adjust_cycles ?? runtime.member("m_adjust_cycles"))) + (2))) % (5))) & 0xff);
                if (((Number((members.m_adjust_cycles ?? runtime.member("m_adjust_cycles"))) <= Number(1)) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "adjust_icount", 0, undefined))(-1);
                }
            }
            function method_soundirq_gen(runtime, param) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_soundcpu.set_input_line"];
                (__L0 ?? runtime.memberCall(members.m_soundcpu, "set_input_line", 0, undefined))(0, 2);
            }
            function method_soundport_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_soundlatch.write"], __L1 = __l["attotime::from_usec"], __L2 = __l["machine().scheduler().perfect_quantum"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_soundlatch, "write", 0, undefined))(data);
                ((__L2 ?? globalThis.mamekitMissingCall?.("machine().scheduler().perfect_quantum"))?.((__L1 ? __L1(100) : runtime.macro("attotime::from_usec", 100))) ?? 0);
            }
            function method_common_videomode_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["flip_screen_set"];
                data = ((data) & 0xff);
                members.m_video_mode = ((data) & 0xff);
                (__L0 ? __L0(((data) & (128))) : runtime.macro("flip_screen_set", ((data) & (128))));
            }
            function method_videoram_bank_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_videoram_bank = ((data) & 0xff);
            }
            function method_screen_update_system1(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_tilemap_page[1].pixmap"], __L1 = __l["pixmap"], __L2 = __l["flip_screen"];
                let __t0;
                let bgpixmaps = new Array(Math.max(0, Math.trunc(Number(4)))).fill(0);
                let bgrowscroll = new Int32Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](32) : new Uint8Array(Math.max(0, Number(32)))));
                bgpixmaps[0] = (bgpixmaps[1] = (bgpixmaps[2] = (bgpixmaps[3] = __deref_screen_update_system1(runtime, runtime.readIndex((members.m_tilemap_page ?? runtime.member("m_tilemap_page")), 0))["pixmap&"]())));
                let fgpixmap = (__L0 ?? runtime.memberCall(runtime.readIndex((members.m_tilemap_page ?? runtime.member("m_tilemap_page")), 1), "pixmap", 0, __L1))();
                let xscroll = ((((((((runtime.readIndex((members.m_videoram ?? runtime.member("m_videoram")), 4092)) | (((runtime.readIndex((members.m_videoram ?? runtime.member("m_videoram")), 4093)) << (8))))) + (28))) << 16 >> 16)) | 0);
                let yscroll = ((runtime.readIndex((members.m_videoram ?? runtime.member("m_videoram")), 4029)) | 0);
                if ((__L2 ? __L2() : runtime.macro("flip_screen"))) {
                    xscroll = ((((640) - (((xscroll) & (511))))) | 0);
                    yscroll = ((((764) - (((yscroll) & (511))))) | 0);
                }
                for (let y = ((0) | 0); (((y) < (32)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    bgrowscroll[y] = xscroll;
                }
                (runtime.overrides["video_update_common"] ? runtime.overrides["video_update_common"](screen, bitmap, cliprect, fgpixmap, bgpixmaps, bgrowscroll, yscroll, 0) : method_video_update_common(runtime, screen, bitmap, cliprect, fgpixmap, bgpixmaps, bgrowscroll, yscroll, 0));
                return 0;
            }
            function __deref_screen_update_system1(runtime, p) {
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
            function method_video_update_common(runtime, screen, bitmap, cliprect, fgpixmap, bgpixmaps, bgrowscroll, bgyscroll, spritexoffs) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["bitmap.fill"], __L1 = __l["fill"], __L2 = __l["m_sprite_bitmap.fill"];
                let __t0, __t1, __t2;
                const h_m_lookup_prom = members.m_lookup_prom ?? runtime.member("m_lookup_prom");
                if ((((members.m_video_mode ?? runtime.member("m_video_mode"))) & (16))) {
                    (__L0 ?? runtime.memberCall(bitmap, "fill", 0, __L1))(0, cliprect);
                    return;
                }
                (__L2 ?? runtime.memberCall(members.m_sprite_bitmap, "fill", 0, __L1))(0, cliprect);
                (runtime.overrides["draw_sprites"] ? runtime.overrides["draw_sprites"]((members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap")), cliprect, spritexoffs) : method_draw_sprites(runtime, (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap")), cliprect, spritexoffs));
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let fgbase = fgpixmap["pix&"](((y) & (255)));
                    let fgbase$s = undefined, fgbase$o = 0;
                    if (ArrayBuffer.isView(fgbase) || Array.isArray(fgbase))
                        fgbase$s = fgbase;
                    else if (fgbase !== null && typeof fgbase === 'object' && fgbase.generatedPointer === true && fgbase.path === undefined && fgbase.target === undefined && (ArrayBuffer.isView(fgbase.source) || Array.isArray(fgbase.source))) {
                        fgbase$s = fgbase.source;
                        fgbase$o = fgbase.offset;
                    }
                    let sprbase = (members.m_sprite_bitmap ?? runtime.member("m_sprite_bitmap"))["pix&"](((y) & (255)));
                    let sprbase$s = undefined, sprbase$o = 0;
                    if (ArrayBuffer.isView(sprbase) || Array.isArray(sprbase))
                        sprbase$s = sprbase;
                    else if (sprbase !== null && typeof sprbase === 'object' && sprbase.generatedPointer === true && sprbase.path === undefined && sprbase.target === undefined && (ArrayBuffer.isView(sprbase.source) || Array.isArray(sprbase.source))) {
                        sprbase$s = sprbase.source;
                        sprbase$o = sprbase.offset;
                    }
                    let dstbase = bitmap["pix&"](y);
                    let dstbase$s = undefined, dstbase$o = 0;
                    if (ArrayBuffer.isView(dstbase) || Array.isArray(dstbase))
                        dstbase$s = dstbase;
                    else if (dstbase !== null && typeof dstbase === 'object' && dstbase.generatedPointer === true && dstbase.path === undefined && dstbase.target === undefined && (ArrayBuffer.isView(dstbase.source) || Array.isArray(dstbase.source))) {
                        dstbase$s = dstbase.source;
                        dstbase$o = dstbase.offset;
                    }
                    let bgy = ((((((y) + (bgyscroll))) & (511))) | 0);
                    let bgxscroll = ((runtime.readIndex(bgrowscroll, ((((y) >> (3))) & (31)))) | 0);
                    let bgbase = [__deref_video_update_common(runtime, runtime.readIndex(bgpixmaps, ((((((bgy) >> (8))) * (2))) + (0))))["pix&"](((bgy) & (255))), __deref_video_update_common(runtime, runtime.readIndex(bgpixmaps, ((((((bgy) >> (8))) * (2))) + (1))))["pix&"](((bgy) & (255)))];
                    for (let x = ((cliprect.min_x) | 0); ((Number(x) <= Number(cliprect.max_x)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                        let bgx = ((((runtime.divide(((x) - (bgxscroll)), 2)) & (511))) | 0);
                        let fgpix = (((fgbase$s !== undefined ? (fgbase$s[fgbase$o + (((Math.trunc((x) / (2))) & (255)))] ?? 0) : runtime.readIndex(fgbase, ((Math.trunc((x) / (2))) & (255))))) & 0xffff);
                        let bgpix = ((runtime.readIndex((bgbase[((bgx) >> (8))] ?? 0), ((bgx) & (255)))) & 0xffff);
                        let sprpix = (((sprbase$s !== undefined ? (sprbase$s[sprbase$o + (x)] ?? 0) : runtime.readIndex(sprbase, x))) & 0xffff);
                        let lookup_index = (((((((((((((((((sprpix) & (15))) === (0)) ? 1 : 0)) << (0))) | ((((((((fgpix) & (7))) === (0)) ? 1 : 0)) << (1))))) | (((((((fgpix) >>> (9))) & (3))) << (2))))) | ((((((((bgpix) & (7))) === (0)) ? 1 : 0)) << (4))))) | (((((((bgpix) >>> (9))) & (3))) << (5))))) & 0xff);
                        let lookup_value = ((runtime.readIndex(h_m_lookup_prom, lookup_index)) & 0xff);
                        if (((((lookup_value) & (4))) ? 0 : 1)) {
                            runtime.writeIndex(runtime.writableMember("m_mix_collide"), ((((((lookup_value) & (8))) << (2))) | (((((sprpix) >>> (4))) & (31)))), (members.m_mix_collide_summary = ((1) & 0xff)));
                        }
                        lookup_value = ((((lookup_value) & (3))) & 0xff);
                        if ((((lookup_value) === (0)) ? 1 : 0)) {
                            ((__t0 = ((0) | (((sprpix) & (511))))), dstbase$s !== undefined && typeof __t0 === 'number' ? (dstbase$s[dstbase$o + (x)] = __t0) : runtime.writeIndex(dstbase, x, __t0));
                        }
                        else {
                            if ((((lookup_value) === (1)) ? 1 : 0)) {
                                ((__t1 = ((512) | (((fgpix) & (511))))), dstbase$s !== undefined && typeof __t1 === 'number' ? (dstbase$s[dstbase$o + (x)] = __t1) : runtime.writeIndex(dstbase, x, __t1));
                            }
                            else {
                                ((__t2 = ((1024) | (((bgpix) & (511))))), dstbase$s !== undefined && typeof __t2 === 'number' ? (dstbase$s[dstbase$o + (x)] = __t2) : runtime.writeIndex(dstbase, x, __t2));
                            }
                        }
                    }
                }
            }
            function __deref_video_update_common(runtime, p) {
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
            function method_draw_sprites(runtime, bitmap, cliprect, xoffset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["flip_screen"];
                let __t0, __t1;
                let gfxbanks = ((runtime.divide(runtime.container(members.m_spriterom, "bytes"), 32768)) >>> 0);
                let flipscreen = (((__L0 ? __L0() : runtime.macro("flip_screen"))) | 0);
                for (let spritenum = ((0) | 0); (((spritenum) < (32)) ? 1 : 0); spritenum = ((((spritenum) + (1))) | 0)) {
                    let spritedata = __addr_draw_sprites(runtime, (members.m_spriteram ?? runtime.member("m_spriteram")), ((spritenum) * (16)));
                    let spritedata$s = undefined, spritedata$o = 0;
                    if (ArrayBuffer.isView(spritedata) || Array.isArray(spritedata))
                        spritedata$s = spritedata;
                    else if (spritedata !== null && typeof spritedata === 'object' && spritedata.generatedPointer === true && spritedata.path === undefined && spritedata.target === undefined && (ArrayBuffer.isView(spritedata.source) || Array.isArray(spritedata.source))) {
                        spritedata$s = spritedata.source;
                        spritedata$o = spritedata.offset;
                    }
                    let srcaddr = ((__add_draw_sprites(runtime, (spritedata$s !== undefined ? (spritedata$s[spritedata$o + (6)] ?? 0) : runtime.readIndex(spritedata, 6)), (((spritedata$s !== undefined ? (spritedata$s[spritedata$o + (7)] ?? 0) : runtime.readIndex(spritedata, 7))) << (8)))) & 0xffff);
                    let stride = ((__add_draw_sprites(runtime, (spritedata$s !== undefined ? (spritedata$s[spritedata$o + (4)] ?? 0) : runtime.readIndex(spritedata, 4)), (((spritedata$s !== undefined ? (spritedata$s[spritedata$o + (5)] ?? 0) : runtime.readIndex(spritedata, 5))) << (8)))) & 0xffff);
                    let bank = (((((((((((spritedata$s !== undefined ? (spritedata$s[spritedata$o + (3)] ?? 0) : runtime.readIndex(spritedata, 3))) & (128))) >>> (7))) | ((((((spritedata$s !== undefined ? (spritedata$s[spritedata$o + (3)] ?? 0) : runtime.readIndex(spritedata, 3))) & (64))) >>> (5))))) | ((((((spritedata$s !== undefined ? (spritedata$s[spritedata$o + (3)] ?? 0) : runtime.readIndex(spritedata, 3))) & (32))) >>> (3))))) & 0xff);
                    let xstart = (((((((((spritedata$s !== undefined ? (spritedata$s[spritedata$o + (2)] ?? 0) : runtime.readIndex(spritedata, 2))) | ((((spritedata$s !== undefined ? (spritedata$s[spritedata$o + (3)] ?? 0) : runtime.readIndex(spritedata, 3))) << (8))))) & (511))) + (xoffset))) | 0);
                    let bottom = ((__add_draw_sprites(runtime, (spritedata$s !== undefined ? (spritedata$s[spritedata$o + (1)] ?? 0) : runtime.readIndex(spritedata, 1)), 1)) | 0);
                    let top = ((__add_draw_sprites(runtime, (spritedata$s !== undefined ? (spritedata$s[spritedata$o + (0)] ?? 0) : runtime.readIndex(spritedata, 0)), 1)) | 0);
                    let palettebase = ((((spritenum) * (16))) & 0xffff);
                    if (((Number((spritedata$s !== undefined ? (spritedata$s[spritedata$o + (0)] ?? 0) : runtime.readIndex(spritedata, 0))) === Number(255)) ? 1 : 0)) {
                        return;
                    }
                    bank = ((((bank) % (gfxbanks))) & 0xff);
                    let gfxbankbase = __addr_draw_sprites(runtime, (members.m_spriterom ?? runtime.member("m_spriterom")), ((bank) * (32768)));
                    let gfxbankbase$s = undefined, gfxbankbase$o = 0;
                    if (ArrayBuffer.isView(gfxbankbase) || Array.isArray(gfxbankbase))
                        gfxbankbase$s = gfxbankbase;
                    else if (gfxbankbase !== null && typeof gfxbankbase === 'object' && gfxbankbase.generatedPointer === true && gfxbankbase.path === undefined && gfxbankbase.target === undefined && (ArrayBuffer.isView(gfxbankbase.source) || Array.isArray(gfxbankbase.source))) {
                        gfxbankbase$s = gfxbankbase.source;
                        gfxbankbase$o = gfxbankbase.offset;
                    }
                    if (flipscreen) {
                        let temp = ((top) | 0);
                        top = ((((256) - (bottom))) | 0);
                        bottom = ((((256) - (temp))) | 0);
                    }
                    for (let y = ((top) | 0); (((y) < (bottom)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                        let destbase = bitmap["pix&"](y);
                        let destbase$s = undefined, destbase$o = 0;
                        if (ArrayBuffer.isView(destbase) || Array.isArray(destbase))
                            destbase$s = destbase;
                        else if (destbase !== null && typeof destbase === 'object' && destbase.generatedPointer === true && destbase.path === undefined && destbase.target === undefined && (ArrayBuffer.isView(destbase.source) || Array.isArray(destbase.source))) {
                            destbase$s = destbase.source;
                            destbase$o = destbase.offset;
                        }
                        srcaddr = ((((srcaddr) + (stride))) & 0xffff);
                        if ((((((Number(y) < Number(cliprect.min_y)) ? 1 : 0)) || (((Number(y) > Number(cliprect.max_y)) ? 1 : 0))) ? 1 : 0)) {
                            continue;
                        }
                        let addrdelta = ((((((srcaddr) & (32768))) ? (-1) : (1))) | 0);
                        for (let x = ((xstart) | 0), curaddr = ((srcaddr) | 0); 1; x = ((((x) + (4))) | 0), curaddr = ((((curaddr) + (addrdelta))) | 0)) {
                            let color1 = ((0) & 0xff);
                            let color2 = ((0) & 0xff);
                            let data = (((gfxbankbase$s !== undefined ? (gfxbankbase$s[gfxbankbase$o + (((curaddr) & (32767)))] ?? 0) : runtime.readIndex(gfxbankbase, ((curaddr) & (32767))))) & 0xff);
                            if (((((curaddr) & (32768))) ? 0 : 1)) {
                                color1 = ((((data) >>> (4))) & 0xff);
                                color2 = ((((data) & (15))) & 0xff);
                            }
                            else {
                                color1 = ((((data) & (15))) & 0xff);
                                color2 = ((((data) >>> (4))) & 0xff);
                            }
                            if ((((color1) === (15)) ? 1 : 0)) {
                                break;
                            }
                            if ((((color1) !== (0)) ? 1 : 0)) {
                                for (let i = ((0) | 0); (((i) < (2)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                    let effx = ((((flipscreen) ? (((510) - (((x) + (i))))) : (((x) + (i))))) | 0);
                                    if ((((((Number(effx) >= Number(cliprect.min_x)) ? 1 : 0)) && (((Number(effx) <= Number(cliprect.max_x)) ? 1 : 0))) ? 1 : 0)) {
                                        let prevpix = (((destbase$s !== undefined ? (destbase$s[destbase$o + (effx)] ?? 0) : runtime.readIndex(destbase, effx))) | 0);
                                        if ((((((prevpix) & (15))) !== (0)) ? 1 : 0)) {
                                            runtime.writeIndex(runtime.writableMember("m_sprite_collide"), ((((((prevpix) >> (4))) & (31))) + (((32) * (spritenum)))), (members.m_sprite_collide_summary = ((1) & 0xff)));
                                        }
                                        ((__t0 = ((color1) | (palettebase))), destbase$s !== undefined && typeof __t0 === 'number' ? (destbase$s[destbase$o + (effx)] = __t0) : runtime.writeIndex(destbase, effx, __t0));
                                    }
                                }
                            }
                            if ((((color2) === (15)) ? 1 : 0)) {
                                break;
                            }
                            if ((((color2) !== (0)) ? 1 : 0)) {
                                for (let i = ((0) | 0); (((i) < (2)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                    let effx = ((((flipscreen) ? (((510) - (((((x) + (2))) + (i))))) : (((((x) + (2))) + (i))))) | 0);
                                    if ((((((Number(effx) >= Number(cliprect.min_x)) ? 1 : 0)) && (((Number(effx) <= Number(cliprect.max_x)) ? 1 : 0))) ? 1 : 0)) {
                                        let prevpix = (((destbase$s !== undefined ? (destbase$s[destbase$o + (effx)] ?? 0) : runtime.readIndex(destbase, effx))) | 0);
                                        if ((((((prevpix) & (15))) !== (0)) ? 1 : 0)) {
                                            runtime.writeIndex(runtime.writableMember("m_sprite_collide"), ((((((prevpix) >> (4))) & (31))) + (((32) * (spritenum)))), (members.m_sprite_collide_summary = ((1) & 0xff)));
                                        }
                                        ((__t1 = ((color2) | (palettebase))), destbase$s !== undefined && typeof __t1 === 'number' ? (destbase$s[destbase$o + (effx)] = __t1) : runtime.writeIndex(destbase, effx, __t1));
                                    }
                                }
                            }
                        }
                    }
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
            function __addr_draw_sprites(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_system1_palette(runtime, palette) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["rgb_t"], __L1 = __l["palette.set_indirect_color"], __L2 = __l["set_indirect_color"];
                const h_m_color_prom = members.m_color_prom ?? runtime.member("m_color_prom");
                if (((h_m_color_prom) ? 1 : 0)) {
                    for (let pal = ((0) | 0); (((pal) < (256)) ? 1 : 0); pal = ((((pal) + (1))) | 0)) {
                        let val = ((0) & 0xff);
                        val = ((runtime.readIndex(h_m_color_prom, ((pal) + (0)))) & 0xff);
                        let r = ((((((((((14) * ((((val) >>> (0)) & 1)))) + (((31) * ((((val) >>> (1)) & 1)))))) + (((67) * ((((val) >>> (2)) & 1)))))) + (((143) * ((((val) >>> (3)) & 1)))))) & 0xff);
                        val = ((runtime.readIndex(h_m_color_prom, ((pal) + (256)))) & 0xff);
                        let g = ((((((((((14) * ((((val) >>> (0)) & 1)))) + (((31) * ((((val) >>> (1)) & 1)))))) + (((67) * ((((val) >>> (2)) & 1)))))) + (((143) * ((((val) >>> (3)) & 1)))))) & 0xff);
                        val = ((runtime.readIndex(h_m_color_prom, ((pal) + (512)))) & 0xff);
                        let b = ((((((((((14) * ((((val) >>> (0)) & 1)))) + (((31) * ((((val) >>> (1)) & 1)))))) + (((67) * ((((val) >>> (2)) & 1)))))) + (((143) * ((((val) >>> (3)) & 1)))))) & 0xff);
                        (__L1 ?? runtime.memberCall(palette, "set_indirect_color", 0, __L2))(pal, (__L0 ? __L0(r, g, b) : runtime.macro("rgb_t", r, g, b)));
                    }
                }
                else {
                    let resistances_rg = new Int32Array([995, 495, 250]);
                    let resistances_b = new Int32Array([495, 250]);
                    let weights_r = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                    let weights_g = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](3) : new Uint8Array(Math.max(0, Number(3)))));
                    let weights_b = new Float64Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](2) : new Uint8Array(Math.max(0, Number(2)))));
                    (runtime.overrides["compute_resistor_weights"] ? runtime.overrides["compute_resistor_weights"](0, 255, (-1), 3, resistances_rg, weights_r, 0, 0, 3, resistances_rg, weights_g, 0, 0, 2, resistances_b, weights_b, 0, 0) : method_compute_resistor_weights(runtime, 0, 255, (-1), 3, resistances_rg, weights_r, 0, 0, 3, resistances_rg, weights_g, 0, 0, 2, resistances_b, weights_b, 0, 0));
                    for (let i = ((0) | 0); (((i) < (256)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                        let bit0 = ((0) | 0);
                        let bit1 = ((0) | 0);
                        let bit2 = ((0) | 0);
                        bit0 = (((((i) >>> (0)) & 1)) | 0);
                        bit1 = (((((i) >>> (1)) & 1)) | 0);
                        bit2 = (((((i) >>> (2)) & 1)) | 0);
                        let r = (((runtime.overrides["combine_weights__int__3"] ? runtime.overrides["combine_weights__int__3"](weights_r, bit0, bit1, bit2) : method_combine_weights__int__3(runtime, weights_r, bit0, bit1, bit2))) | 0);
                        bit0 = (((((i) >>> (3)) & 1)) | 0);
                        bit1 = (((((i) >>> (4)) & 1)) | 0);
                        bit2 = (((((i) >>> (5)) & 1)) | 0);
                        let g = (((runtime.overrides["combine_weights__int__3"] ? runtime.overrides["combine_weights__int__3"](weights_g, bit0, bit1, bit2) : method_combine_weights__int__3(runtime, weights_g, bit0, bit1, bit2))) | 0);
                        bit0 = (((((i) >>> (6)) & 1)) | 0);
                        bit1 = (((((i) >>> (7)) & 1)) | 0);
                        let b = (((runtime.overrides["combine_weights__int__2"] ? runtime.overrides["combine_weights__int__2"](weights_b, bit0, bit1) : method_combine_weights__int__2(runtime, weights_b, bit0, bit1))) | 0);
                        (__L1 ?? runtime.memberCall(palette, "set_indirect_color", 0, __L2))(i, (__L0 ? __L0(r, g, b) : runtime.macro("rgb_t", r, g, b)));
                    }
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
                "paletteram_w": method_paletteram_w,
                "videoram_r": method_videoram_r,
                "videoram_wait_states": method_videoram_wait_states,
                "videoram_w": method_videoram_w,
                "mixer_collision_r": method_mixer_collision_r,
                "mixer_collision_w": method_mixer_collision_w,
                "mixer_collision_reset_w": method_mixer_collision_reset_w,
                "sprite_collision_r": method_sprite_collision_r,
                "sprite_collision_w": method_sprite_collision_w,
                "sprite_collision_reset_w": method_sprite_collision_reset_w,
                "sound_data_r": method_sound_data_r,
                "tile_get_info": method_tile_get_info,
                "adjust_cycles": method_adjust_cycles,
                "soundirq_gen": method_soundirq_gen,
                "soundport_w": method_soundport_w,
                "common_videomode_w": method_common_videomode_w,
                "videoram_bank_w": method_videoram_bank_w,
                "screen_update_system1": method_screen_update_system1,
                "video_update_common": method_video_update_common,
                "draw_sprites": method_draw_sprites,
                "system1_palette": method_system1_palette,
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
            "system1_state.paletteram_w": methods["paletteram_w"],
            "system1_state.videoram_r": methods["videoram_r"],
            "system1_state.videoram_wait_states": methods["videoram_wait_states"],
            "system1_state.videoram_w": methods["videoram_w"],
            "system1_state.mixer_collision_r": methods["mixer_collision_r"],
            "system1_state.mixer_collision_w": methods["mixer_collision_w"],
            "system1_state.mixer_collision_reset_w": methods["mixer_collision_reset_w"],
            "system1_state.sprite_collision_r": methods["sprite_collision_r"],
            "system1_state.sprite_collision_w": methods["sprite_collision_w"],
            "system1_state.sprite_collision_reset_w": methods["sprite_collision_reset_w"],
            "system1_state.sound_data_r": methods["sound_data_r"],
            "system1_state.tile_get_info": methods["tile_get_info"],
            "system1_state.adjust_cycles": methods["adjust_cycles"],
            "system1_state.soundirq_gen": methods["soundirq_gen"],
            "system1_state.soundport_w": methods["soundport_w"],
            "system1_state.common_videomode_w": methods["common_videomode_w"],
            "system1_state.videoram_bank_w": methods["videoram_bank_w"],
            "system1_state.screen_update_system1": methods["screen_update_system1"],
            "system1_state.video_update_common": methods["video_update_common"],
            "system1_state.draw_sprites": methods["draw_sprites"],
            "system1_state.system1_palette": methods["system1_palette"],
            "system1_state.compute_resistor_weights": methods["compute_resistor_weights"],
            "system1_state.combine_weights__int__3": methods["combine_weights__int__3"],
            "system1_state.emu_detail__combine_weights__0__2": methods["emu_detail__combine_weights__0__2"],
            "system1_state.emu_detail__combine_weights__1__1": methods["emu_detail__combine_weights__1__1"],
            "system1_state.emu_detail__combine_weights__2__0": methods["emu_detail__combine_weights__2__0"],
            "system1_state.combine_weights__int__2": methods["combine_weights__int__2"],
            "system1_state.emu_detail__combine_weights__0__1": methods["emu_detail__combine_weights__0__1"],
            "system1_state.emu_detail__combine_weights__1__0": methods["emu_detail__combine_weights__1__0"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["adjust_icount", "attotime::from_usec", "bitmap.fill", "cpu.adjust_icount", "cpu.total_cycles", "fatalerror", "fill", "flip_screen", "flip_screen_set", "m_maincpu.adjust_icount", "m_palette.set_pen_indirect", "m_pio.port_read", "m_pio.strobe", "m_ppi8255.pc6_w", "m_screen.update_partial", "m_screen.vpos", "m_soundcpu.set_input_line", "m_soundlatch.read", "m_soundlatch.write", "m_sprite_bitmap.fill", "m_tilemap_page[1].pixmap", "machine", "machine().scheduler().perfect_quantum", "machine().side_effects_disabled", "palette.set_indirect_color", "pixmap", "port_read", "rgb_t", "set", "set_indirect_color", "std::clamp", "strobe", "tileinfo.set", "tilemap.user_data", "total_cycles", "user_data"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
