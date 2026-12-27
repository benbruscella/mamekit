// GENERATED executable machine composition from src/mame/phoenix/phoenix.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'phoenix');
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
            function method_phoenix_videoram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["memregion"], __L1 = __l["m_bg_tilemap.mark_tile_dirty"], __L2 = __l["mark_tile_dirty"], __L3 = __l["m_fg_tilemap.mark_tile_dirty"];
                let __t0, __t1;
                data = ((data) & 0xff);
                let rom = (__t0 = __deref_phoenix_videoram_w(runtime, (__L0 ? __L0("maincpu") : runtime.macro("memregion", "maincpu"))), typeof __t0.base === 'function' ? (__t0.base() ?? 0) : runtime.container((__L0 ? __L0("maincpu") : runtime.macro("memregion", "maincpu")), "base"));
                let rom$s = undefined, rom$o = 0;
                if (ArrayBuffer.isView(rom) || Array.isArray(rom))
                    rom$s = rom;
                else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
                    rom$s = rom.source;
                    rom$o = rom.offset;
                }
                runtime.writeIndex(runtime.writableElement(runtime.writableMember("m_videoram_pg"), (members.m_videoram_pg_index ?? runtime.member("m_videoram_pg_index"))), offset, data);
                if ((((((offset) & (2047))) < (832)) ? 1 : 0)) {
                    if (((offset) & (2048))) {
                        (__L1 ?? runtime.memberCall(members.m_bg_tilemap, "mark_tile_dirty", 0, __L2))(((offset) & (1023)));
                    }
                    else {
                        (__L3 ?? runtime.memberCall(members.m_fg_tilemap, "mark_tile_dirty", 0, __L2))(((offset) & (1023)));
                    }
                }
                ((__t1 = data), rom$s !== undefined && typeof __t1 === 'number' ? (rom$s[rom$o + (((offset) + (16384)))] = __t1) : runtime.writeIndex(rom, ((offset) + (16384)), __t1));
            }
            function __deref_phoenix_videoram_w(runtime, p) {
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
            function method_phoenix_scroll_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_bg_tilemap.set_scrollx"], __L1 = __l["set_scrollx"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_bg_tilemap, "set_scrollx", 0, __L1))(0, data);
            }
            function method_get_fg_tile_info(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["tileinfo.set"], __L1 = __l["set"];
                let code = ((0) | 0);
                let col = ((0) | 0);
                code = ((runtime.readIndex(runtime.readIndex((members.m_videoram_pg ?? runtime.member("m_videoram_pg")), (members.m_videoram_pg_index ?? runtime.member("m_videoram_pg_index"))), tile_index)) | 0);
                col = ((((code) >> (5))) | 0);
                col = ((((((col) | (8))) | ((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) << (4))))) | 0);
                (__L0 ?? runtime.memberCall(tileinfo, "set", 0, __L1))(1, code, col, 0);
            }
            function method_get_bg_tile_info(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["tileinfo.set"], __L1 = __l["set"];
                let code = ((0) | 0);
                let col = ((0) | 0);
                code = ((runtime.readIndex(runtime.readIndex((members.m_videoram_pg ?? runtime.member("m_videoram_pg")), (members.m_videoram_pg_index ?? runtime.member("m_videoram_pg_index"))), ((tile_index) + (2048)))) | 0);
                col = ((((code) >> (5))) | 0);
                col = ((((((col) | (0))) | ((((members.m_palette_bank ?? runtime.member("m_palette_bank"))) << (4))))) | 0);
                (__L0 ?? runtime.memberCall(tileinfo, "set", 0, __L1))(0, code, col, 0);
            }
            function method_screen_update_phoenix(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_bg_tilemap.draw"], __L1 = __l["draw"], __L2 = __l["m_fg_tilemap.draw"];
                (__L0 ?? runtime.memberCall(members.m_bg_tilemap, "draw", 0, __L1))(screen, bitmap, cliprect, 0, 0);
                (__L2 ?? runtime.memberCall(members.m_fg_tilemap, "draw", 0, __L1))(screen, bitmap, cliprect, 0, 0);
                return 0;
            }
            function method_device_start(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["c_state"], __L1 = __l["n_state"], __L2 = __l["machine"], __L3 = __l["machine().sample_rate"], __L4 = __l["stream_alloc"], __L5 = __l["NAME"], __L6 = __l["save_item"];
                let i = ((0) | 0);
                let j = ((0) | 0);
                let shiftreg = ((0) >>> 0);
                members.m_sound_latch_a = 0;
                members.m_c24_state = (__L0 ? __L0() : runtime.macro("c_state"));
                members.m_c25_state = (__L0 ? __L0() : runtime.macro("c_state"));
                members.m_noise_state = (__L1 ? __L1() : runtime.macro("n_state"));
                members.m_poly18 = (runtime.overrides["ALLOC32"] ? runtime.overrides["ALLOC32"](8192) : new Uint32Array(Math.max(0, Number(8192))));
                shiftreg = ((0) >>> 0);
                for (i = ((0) | 0); (((i) < (8192)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let bits = ((0) >>> 0);
                    for (j = ((0) | 0); (((j) < (32)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                        bits = ((((((bits) >>> (1))) | (((shiftreg) << (31))))) >>> 0);
                        if ((((((((shiftreg) >>> (16))) & (1))) === (((((shiftreg) >>> (17))) & (1)))) ? 1 : 0)) {
                            shiftreg = ((((((shiftreg) << (1))) | (1))) >>> 0);
                        }
                        else {
                            shiftreg = ((((shiftreg) << (1))) >>> 0);
                        }
                    }
                    runtime.writeIndex(runtime.writableMember("m_poly18"), i, bits);
                }
                members.m_channel = (__L4 ? __L4(0, 1, ((__L3 ?? globalThis.mamekitMissingCall?.("machine().sample_rate"))?.() ?? 0)) : runtime.macro("stream_alloc", 0, 1, ((__L3 ?? globalThis.mamekitMissingCall?.("machine().sample_rate"))?.() ?? 0)));
                (__L6 ? __L6((__L5 ? __L5((members.m_sound_latch_a ?? runtime.member("m_sound_latch_a"))) : runtime.macro("NAME", (members.m_sound_latch_a ?? runtime.member("m_sound_latch_a"))))) : runtime.macro("save_item", (__L5 ? __L5((members.m_sound_latch_a ?? runtime.member("m_sound_latch_a"))) : runtime.macro("NAME", (members.m_sound_latch_a ?? runtime.member("m_sound_latch_a"))))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).counter))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).counter))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).level) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).level))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).level) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).level))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).counter))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).counter))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).level) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).level))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).level) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).level))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).counter))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).counter))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polybit) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polybit))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polybit) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polybit))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polyoffs) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polyoffs))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polyoffs) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polyoffs))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_counter))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_counter))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_polybit) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_polybit))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_polybit) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_polybit))));
            }
            function __deref_device_start(runtime, p) {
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
            function method_player_input_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"];
                let __t0, __t1;
                if ((members.m_cocktail_mode ?? runtime.member("m_cocktail_mode"))) {
                    return (((((__t0 = __deref_player_input_r(runtime, (__L0 ? __L0("CTRL") : runtime.macro("ioport", "CTRL"))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0("CTRL") : runtime.macro("ioport", "CTRL")), "read"))) & (240))) >>> (4));
                }
                else {
                    return (((((__t1 = __deref_player_input_r(runtime, (__L0 ? __L0("CTRL") : runtime.macro("ioport", "CTRL"))), typeof __t1.read === 'function' ? (__t1.read() ?? 0) : runtime.container((__L0 ? __L0("CTRL") : runtime.macro("ioport", "CTRL")), "read"))) & (15))) >>> (0));
                }
            }
            function __deref_player_input_r(runtime, p) {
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
            function method_phoenix_palette(runtime, palette) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["memregion"], __L1 = __l["palette.set_pen_color"], __L2 = __l["set_pen_color"], __L3 = __l["palette.palette"], __L4 = __l["palette"];
                let __t0, __t1;
                const h_phoenix_decode_info = members.phoenix_decode_info ?? runtime.member("phoenix_decode_info");
                const h_phoenix_net_info = members.phoenix_net_info ?? runtime.member("phoenix_net_info");
                let color_prom = (__t0 = __deref_phoenix_palette(runtime, (__L0 ? __L0("proms") : runtime.macro("memregion", "proms"))), typeof __t0.base === 'function' ? (__t0.base() ?? 0) : runtime.container((__L0 ? __L0("proms") : runtime.macro("memregion", "proms")), "base"));
                let rgb = [];
                (runtime.overrides["compute_res_net_all"] ? runtime.overrides["compute_res_net_all"](rgb, color_prom, h_phoenix_decode_info, h_phoenix_net_info) : method_compute_res_net_all(runtime, rgb, color_prom, h_phoenix_decode_info, h_phoenix_net_info));
                for (let i = ((0) | 0); (((i) < (256)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let col = ((((((i) >>> (6)) & 1) << 6 | (((i) >>> (5)) & 1) << 5 | (((i) >>> (1)) & 1) << 4 | (((i) >>> (0)) & 1) << 3 | (((i) >>> (4)) & 1) << 2 | (((i) >>> (3)) & 1) << 1 | (((i) >>> (2)) & 1) << 0)) | 0);
                    (__L1 ?? runtime.memberCall(palette, "set_pen_color", 0, __L2))(i, (rgb[col] ?? 0));
                }
                runtime.memberCall((__L3 ?? runtime.memberCall(palette, "palette", 0, __L4))(), "normalize_range", 0, undefined)(0, 255);
            }
            function __deref_phoenix_palette(runtime, p) {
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
                "phoenix_videoram_w": method_phoenix_videoram_w,
                "phoenix_scroll_w": method_phoenix_scroll_w,
                "get_fg_tile_info": method_get_fg_tile_info,
                "get_bg_tile_info": method_get_bg_tile_info,
                "screen_update_phoenix": method_screen_update_phoenix,
                "device_start": method_device_start,
                "player_input_r": method_player_input_r,
                "phoenix_palette": method_phoenix_palette,
                "compute_res_net_all": method_compute_res_net_all,
                "compute_res_net": method_compute_res_net
            };
            return __methodTable;
        })();
        return {
            "phoenix_state.phoenix_videoram_w": methods["phoenix_videoram_w"],
            "phoenix_state.phoenix_scroll_w": methods["phoenix_scroll_w"],
            "phoenix_state.get_fg_tile_info": methods["get_fg_tile_info"],
            "phoenix_state.get_bg_tile_info": methods["get_bg_tile_info"],
            "phoenix_state.screen_update_phoenix": methods["screen_update_phoenix"],
            "phoenix_state.player_input_r": methods["player_input_r"],
            "phoenix_state.phoenix_palette": methods["phoenix_palette"],
            "phoenix_state.compute_res_net_all": methods["compute_res_net_all"],
            "phoenix_state.compute_res_net": methods["compute_res_net"],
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
            function method_phoenix_videoram_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["memregion"], __L1 = __l["m_bg_tilemap.mark_tile_dirty"], __L2 = __l["mark_tile_dirty"], __L3 = __l["m_fg_tilemap.mark_tile_dirty"];
                let __t0, __t1;
                data = ((data) & 0xff);
                let rom = (__t0 = __deref_phoenix_videoram_w(runtime, (__L0 ? __L0("maincpu") : runtime.macro("memregion", "maincpu"))), typeof __t0.base === 'function' ? (__t0.base() ?? 0) : runtime.container((__L0 ? __L0("maincpu") : runtime.macro("memregion", "maincpu")), "base"));
                let rom$s = undefined, rom$o = 0;
                if (ArrayBuffer.isView(rom) || Array.isArray(rom))
                    rom$s = rom;
                else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
                    rom$s = rom.source;
                    rom$o = rom.offset;
                }
                runtime.writeIndex(runtime.writableElement(runtime.writableMember("m_videoram_pg"), (members.m_videoram_pg_index ?? runtime.member("m_videoram_pg_index"))), offset, data);
                if ((((((offset) & (2047))) < (832)) ? 1 : 0)) {
                    if (((offset) & (2048))) {
                        (__L1 ?? runtime.memberCall(members.m_bg_tilemap, "mark_tile_dirty", 0, __L2))(((offset) & (1023)));
                    }
                    else {
                        (__L3 ?? runtime.memberCall(members.m_fg_tilemap, "mark_tile_dirty", 0, __L2))(((offset) & (1023)));
                    }
                }
                ((__t1 = data), rom$s !== undefined && typeof __t1 === 'number' ? (rom$s[rom$o + (((offset) + (16384)))] = __t1) : runtime.writeIndex(rom, ((offset) + (16384)), __t1));
            }
            function __deref_phoenix_videoram_w(runtime, p) {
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
            function method_phoenix_scroll_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_bg_tilemap.set_scrollx"], __L1 = __l["set_scrollx"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_bg_tilemap, "set_scrollx", 0, __L1))(0, data);
            }
            function method_device_start(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["c_state"], __L1 = __l["n_state"], __L2 = __l["machine"], __L3 = __l["machine().sample_rate"], __L4 = __l["stream_alloc"], __L5 = __l["NAME"], __L6 = __l["save_item"];
                let i = ((0) | 0);
                let j = ((0) | 0);
                let shiftreg = ((0) >>> 0);
                members.m_sound_latch_a = 0;
                members.m_c24_state = (__L0 ? __L0() : runtime.macro("c_state"));
                members.m_c25_state = (__L0 ? __L0() : runtime.macro("c_state"));
                members.m_noise_state = (__L1 ? __L1() : runtime.macro("n_state"));
                members.m_poly18 = (runtime.overrides["ALLOC32"] ? runtime.overrides["ALLOC32"](8192) : new Uint32Array(Math.max(0, Number(8192))));
                shiftreg = ((0) >>> 0);
                for (i = ((0) | 0); (((i) < (8192)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let bits = ((0) >>> 0);
                    for (j = ((0) | 0); (((j) < (32)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                        bits = ((((((bits) >>> (1))) | (((shiftreg) << (31))))) >>> 0);
                        if ((((((((shiftreg) >>> (16))) & (1))) === (((((shiftreg) >>> (17))) & (1)))) ? 1 : 0)) {
                            shiftreg = ((((((shiftreg) << (1))) | (1))) >>> 0);
                        }
                        else {
                            shiftreg = ((((shiftreg) << (1))) >>> 0);
                        }
                    }
                    runtime.writeIndex(runtime.writableMember("m_poly18"), i, bits);
                }
                members.m_channel = (__L4 ? __L4(0, 1, ((__L3 ?? globalThis.mamekitMissingCall?.("machine().sample_rate"))?.() ?? 0)) : runtime.macro("stream_alloc", 0, 1, ((__L3 ?? globalThis.mamekitMissingCall?.("machine().sample_rate"))?.() ?? 0)));
                (__L6 ? __L6((__L5 ? __L5((members.m_sound_latch_a ?? runtime.member("m_sound_latch_a"))) : runtime.macro("NAME", (members.m_sound_latch_a ?? runtime.member("m_sound_latch_a"))))) : runtime.macro("save_item", (__L5 ? __L5((members.m_sound_latch_a ?? runtime.member("m_sound_latch_a"))) : runtime.macro("NAME", (members.m_sound_latch_a ?? runtime.member("m_sound_latch_a"))))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).counter))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).counter))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).level) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).level))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).level) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c24_state ?? runtime.member("m_c24_state"))).level))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).counter))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).counter))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).level) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).level))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).level) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_c25_state ?? runtime.member("m_c25_state"))).level))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).counter))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).counter))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polybit) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polybit))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polybit) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polybit))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polyoffs) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polyoffs))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polyoffs) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).polyoffs))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_counter))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_counter) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_counter))));
                (__L6 ? __L6((__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_polybit) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_polybit))) : runtime.macro("save_item", (__L5 ? __L5(__deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_polybit) : runtime.macro("NAME", __deref_device_start(runtime, (members.m_noise_state ?? runtime.member("m_noise_state"))).lowpass_polybit))));
            }
            function __deref_device_start(runtime, p) {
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
            function method_player_input_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"];
                let __t0, __t1;
                if ((members.m_cocktail_mode ?? runtime.member("m_cocktail_mode"))) {
                    return (((((__t0 = __deref_player_input_r(runtime, (__L0 ? __L0("CTRL") : runtime.macro("ioport", "CTRL"))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0("CTRL") : runtime.macro("ioport", "CTRL")), "read"))) & (240))) >>> (4));
                }
                else {
                    return (((((__t1 = __deref_player_input_r(runtime, (__L0 ? __L0("CTRL") : runtime.macro("ioport", "CTRL"))), typeof __t1.read === 'function' ? (__t1.read() ?? 0) : runtime.container((__L0 ? __L0("CTRL") : runtime.macro("ioport", "CTRL")), "read"))) & (15))) >>> (0));
                }
            }
            function __deref_player_input_r(runtime, p) {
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
            function method_phoenix_palette(runtime, palette) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["memregion"], __L1 = __l["palette.set_pen_color"], __L2 = __l["set_pen_color"], __L3 = __l["palette.palette"], __L4 = __l["palette"];
                let __t0, __t1;
                const h_phoenix_decode_info = members.phoenix_decode_info ?? runtime.member("phoenix_decode_info");
                const h_phoenix_net_info = members.phoenix_net_info ?? runtime.member("phoenix_net_info");
                let color_prom = (__t0 = __deref_phoenix_palette(runtime, (__L0 ? __L0("proms") : runtime.macro("memregion", "proms"))), typeof __t0.base === 'function' ? (__t0.base() ?? 0) : runtime.container((__L0 ? __L0("proms") : runtime.macro("memregion", "proms")), "base"));
                let rgb = [];
                (runtime.overrides["compute_res_net_all"] ? runtime.overrides["compute_res_net_all"](rgb, color_prom, h_phoenix_decode_info, h_phoenix_net_info) : method_compute_res_net_all(runtime, rgb, color_prom, h_phoenix_decode_info, h_phoenix_net_info));
                for (let i = ((0) | 0); (((i) < (256)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let col = ((((((i) >>> (6)) & 1) << 6 | (((i) >>> (5)) & 1) << 5 | (((i) >>> (1)) & 1) << 4 | (((i) >>> (0)) & 1) << 3 | (((i) >>> (4)) & 1) << 2 | (((i) >>> (3)) & 1) << 1 | (((i) >>> (2)) & 1) << 0)) | 0);
                    (__L1 ?? runtime.memberCall(palette, "set_pen_color", 0, __L2))(i, (rgb[col] ?? 0));
                }
                runtime.memberCall((__L3 ?? runtime.memberCall(palette, "palette", 0, __L4))(), "normalize_range", 0, undefined)(0, 255);
            }
            function __deref_phoenix_palette(runtime, p) {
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
                "phoenix_videoram_w": method_phoenix_videoram_w,
                "phoenix_scroll_w": method_phoenix_scroll_w,
                "device_start": method_device_start,
                "player_input_r": method_player_input_r,
                "phoenix_palette": method_phoenix_palette,
                "compute_res_net_all": method_compute_res_net_all,
                "compute_res_net": method_compute_res_net
            };
            return __methodTable;
        })();
        return {
            "phoenix_sound_device.device_start": methods["device_start"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["NAME", "c_state", "draw", "fatalerror", "ioport", "m_bg_tilemap.draw", "m_bg_tilemap.mark_tile_dirty", "m_bg_tilemap.set_scrollx", "m_fg_tilemap.draw", "m_fg_tilemap.mark_tile_dirty", "machine", "machine().sample_rate", "mark_tile_dirty", "memregion", "n_state", "palette", "palette.palette", "palette.set_pen_color", "rgb_t", "save_item", "set", "set_pen_color", "set_scrollx", "stream_alloc", "tileinfo.set"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
