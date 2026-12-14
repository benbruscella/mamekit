// GENERATED executable machine composition from src/mame/konami/tutankhm.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'tutankhm');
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
            const __mame_table_0 = [0, 16, 32, 48, 64, 144, 160, 176, 160, 208];
            function method_bankselect_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_mainbank.set_entry"], __L1 = __l["set_entry"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_mainbank, "set_entry", 0, __L1))(((data) & (15)));
            }
            function method_sound_on_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_timeplt_audio.sh_irqtrigger_w"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_timeplt_audio, "sh_irqtrigger_w", 0, undefined))(0);
                (__L0 ?? runtime.memberCall(members.m_timeplt_audio, "sh_irqtrigger_w", 0, undefined))(1);
            }
            function method_sh_irqtrigger_w(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_soundcpu.set_input_line"];
                let __t0;
                if ((((((((__t0 = (members.m_last_irq_state ?? runtime.member("m_last_irq_state"))) == null ? 0 : Number(__t0)) === 0) ? 1 : 0)) && (state)) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_soundcpu, "set_input_line", 0, undefined))(0, 2);
                }
                members.m_last_irq_state = state;
            }
            function method_sound_data_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_soundlatch.write"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_soundlatch, "write", 0, undefined))(data);
            }
            function method_filter_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                (runtime.overrides["set_filter"] ? runtime.overrides["set_filter"](1, 0, ((((offset) >>> (0))) & (3))) : method_set_filter(runtime, 1, 0, ((((offset) >>> (0))) & (3))));
                (runtime.overrides["set_filter"] ? runtime.overrides["set_filter"](1, 1, ((((offset) >>> (2))) & (3))) : method_set_filter(runtime, 1, 1, ((((offset) >>> (2))) & (3))));
                (runtime.overrides["set_filter"] ? runtime.overrides["set_filter"](1, 2, ((((offset) >>> (4))) & (3))) : method_set_filter(runtime, 1, 2, ((((offset) >>> (4))) & (3))));
                (runtime.overrides["set_filter"] ? runtime.overrides["set_filter"](0, 0, ((((offset) >>> (6))) & (3))) : method_set_filter(runtime, 0, 0, ((((offset) >>> (6))) & (3))));
                (runtime.overrides["set_filter"] ? runtime.overrides["set_filter"](0, 1, ((((offset) >>> (8))) & (3))) : method_set_filter(runtime, 0, 1, ((((offset) >>> (8))) & (3))));
                (runtime.overrides["set_filter"] ? runtime.overrides["set_filter"](0, 2, ((((offset) >>> (10))) & (3))) : method_set_filter(runtime, 0, 2, ((((offset) >>> (10))) & (3))));
            }
            function method_set_filter(runtime, no, ch, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["CAP_P"];
                const h_m_filter = members.m_filter ?? runtime.member("m_filter");
                let C = ((0) | 0);
                if ((((data) >>> (0)) & 1)) {
                    C = ((((C) + (220000))) | 0);
                }
                if ((((data) >>> (1)) & 1)) {
                    C = ((((C) + (47000))) | 0);
                }
                runtime.memberCall(runtime.readIndex(runtime.readIndex(h_m_filter, no), ch), "filter_rc_set_RC", 0, undefined)(0, 1000, 5100, 0, (__L0 ? __L0(C) : runtime.macro("CAP_P", C)));
            }
            function method_irq_enable_w(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                members.m_irq_enable = ((state) & 0xff);
                if ((((members.m_irq_enable ?? runtime.member("m_irq_enable"))) ? 0 : 1)) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(0, 0);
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
            function method_stars_enable_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"];
                let __t0;
                data = ((data) & 0xff);
                if (((((((members.m_stars_enabled ?? runtime.member("m_stars_enabled"))) ^ (data))) >>> (0)) & 1)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                members.m_stars_enabled = (((((data) >>> (0)) & 1)) & 0xff);
            }
            function method_flip_screen_x_w(runtime, state) {
                const members = runtime.members;
                members.m_flipscreen_x = ((state) & 0xff);
            }
            function method_flip_screen_y_w(runtime, state) {
                const members = runtime.members;
                members.m_flipscreen_y = ((state) & 0xff);
            }
            function method_screen_update(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_stars_config.read_safe"], __L1 = __l["read_safe"];
                let mode = (((__L0 ?? runtime.memberCall(members.m_stars_config, "read_safe", 0, __L1))((members.m_star_mode ?? runtime.member("m_star_mode")))) & 0xff);
                if (((Number(mode) !== Number((members.m_star_mode ?? runtime.member("m_star_mode")))) ? 1 : 0)) {
                    members.m_star_mode = ((mode) & 0xff);
                    (runtime.overrides["stars_init"] ? runtime.overrides["stars_init"]() : method_stars_init(runtime));
                }
                if ((members.m_star_mode ?? runtime.member("m_star_mode"))) {
                    return (runtime.overrides["screen_update_scramble"] ? runtime.overrides["screen_update_scramble"](screen, bitmap, cliprect) : method_screen_update_scramble(runtime, screen, bitmap, cliprect));
                }
                else {
                    return (runtime.overrides["screen_update_bootleg"] ? runtime.overrides["screen_update_bootleg"](screen, bitmap, cliprect) : method_screen_update_bootleg(runtime, screen, bitmap, cliprect));
                }
            }
            function method_stars_init(runtime) {
                const members = runtime.members;
                if ((members.m_star_mode ?? runtime.member("m_star_mode"))) {
                    (runtime.overrides["stars_init_scramble"] ? runtime.overrides["stars_init_scramble"]() : method_stars_init_scramble(runtime));
                }
                else {
                    (runtime.overrides["stars_init_bootleg"] ? runtime.overrides["stars_init_bootleg"]() : method_stars_init_bootleg(runtime));
                }
            }
            function method_stars_init_scramble(runtime) {
                const members = runtime.members;
                members.m_stars = (runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](131071) : new Uint8Array(Math.max(0, Number(131071))));
                let shiftreg = ((0) >>> 0);
                for (let i = ((0) | 0); (((i) < (131071)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let shift = ((12) & 0xff);
                    let enabled = (((((((shiftreg) & (130561))) === (130560)) ? 1 : 0)) | 0);
                    let color = (((((((~shiftreg)) & (504))) >>> (3))) | 0);
                    runtime.writeIndex(runtime.writableMember("m_stars"), i, ((color) | (((enabled) << (7)))));
                    shiftreg = ((((((shiftreg) >>> (1))) | (((((((((shiftreg) >>> (shift))) ^ ((~shiftreg)))) & (1))) << (16))))) >>> 0);
                }
            }
            function method_stars_init_bootleg(runtime) {
                const members = runtime.members;
                members.m_stars_enabled = ((0) & 0xff);
                members.m_stars_blink_state = ((0) & 0xff);
                members.m_stars = (runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](131071) : new Uint8Array(Math.max(0, Number(131071))));
                let shiftreg = ((0) >>> 0);
                for (let i = ((0) | 0); (((i) < (131071)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    let newbit = ((((((((shiftreg) >>> (12))) ^ ((~shiftreg)))) & (1))) | 0);
                    let enabled = ((((((((((shiftreg) & (130560))) === (130560)) ? 1 : 0)) && ((((newbit) === (0)) ? 1 : 0))) ? 1 : 0)) | 0);
                    let color = (((((((~shiftreg)) & (504))) >>> (3))) | 0);
                    runtime.writeIndex(runtime.writableMember("m_stars"), i, ((color) | (((enabled) << (7)))));
                    shiftreg = ((((((shiftreg) >>> (1))) | (((newbit) << (16))))) >>> 0);
                }
            }
            function method_screen_update_scramble(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_scroll.found"], __L1 = __l["found"], __L2 = __l["m_palette.pen_color"];
                let __t0, __t1, __t2, __t3;
                const h_m_scroll = members.m_scroll ?? runtime.member("m_scroll");
                const h_m_videoram = members.m_videoram ?? runtime.member("m_videoram");
                (runtime.overrides["scramble_draw_background"] ? runtime.overrides["scramble_draw_background"](bitmap, cliprect) : method_scramble_draw_background(runtime, bitmap, cliprect));
                let xorx = (((((members.m_flipscreen_x ?? runtime.member("m_flipscreen_x"))) ? (255) : (0))) | 0);
                let xory = (((((members.m_flipscreen_y ?? runtime.member("m_flipscreen_y"))) ? (255) : (0))) | 0);
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let dst = bitmap["pix&"](y);
                    for (let x = ((runtime.divide(cliprect.min_x, 3)) | 0); (((x) <= (runtime.divide(cliprect.max_x, 3))) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                        let effx = ((((x) ^ (xorx))) & 0xff);
                        let yscroll = ((((((((((effx) < (192)) ? 1 : 0)) && ((__L0 ?? runtime.memberCall(members.m_scroll, "found", 0, __L1))())) ? 1 : 0)) ? (__deref_screen_update_scramble(runtime, h_m_scroll)) : (0))) & 0xff);
                        let effy = ((((((y) ^ (xory))) + (yscroll))) & 0xff);
                        let vrambyte = ((runtime.readIndex(h_m_videoram, ((((effy) * (128))) + (Math.trunc((effx) / (2)))))) & 0xff);
                        let shifted = ((((vrambyte) >>> (((4) * (((effx) & (1))))))) & 0xff);
                        let color = (__L2 ?? runtime.memberCall(members.m_palette, "pen_color", 0, undefined))(((shifted) & (15)));
                        let dbase = __addr_screen_update_scramble(runtime, dst, ((x) * (3)));
                        let dbase$s = undefined, dbase$o = 0;
                        if (ArrayBuffer.isView(dbase) || Array.isArray(dbase))
                            dbase$s = dbase;
                        else if (dbase !== null && typeof dbase === 'object' && dbase.generatedPointer === true && dbase.path === undefined && dbase.target === undefined && (ArrayBuffer.isView(dbase.source) || Array.isArray(dbase.source))) {
                            dbase$s = dbase.source;
                            dbase$o = dbase.offset;
                        }
                        if ((((shifted) || (((Number((dbase$s !== undefined ? (dbase$s[dbase$o + (0)] ?? 0) : runtime.readIndex(dbase, 0))) === Number(4278190080)) ? 1 : 0))) ? 1 : 0)) {
                            ((__t1 = color), dbase$s !== undefined && typeof __t1 === 'number' ? (dbase$s[dbase$o + (0)] = __t1) : runtime.writeIndex(dbase, 0, __t1));
                        }
                        if ((((shifted) || (((Number((dbase$s !== undefined ? (dbase$s[dbase$o + (1)] ?? 0) : runtime.readIndex(dbase, 1))) === Number(4278190080)) ? 1 : 0))) ? 1 : 0)) {
                            ((__t2 = color), dbase$s !== undefined && typeof __t2 === 'number' ? (dbase$s[dbase$o + (1)] = __t2) : runtime.writeIndex(dbase, 1, __t2));
                        }
                        if ((((shifted) || (((Number((dbase$s !== undefined ? (dbase$s[dbase$o + (2)] ?? 0) : runtime.readIndex(dbase, 2))) === Number(4278190080)) ? 1 : 0))) ? 1 : 0)) {
                            ((__t3 = color), dbase$s !== undefined && typeof __t3 === 'number' ? (dbase$s[dbase$o + (2)] = __t3) : runtime.writeIndex(dbase, 2, __t3));
                        }
                    }
                }
                return 0;
            }
            function __addr_screen_update_scramble(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function __deref_screen_update_scramble(runtime, p) {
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
            function method_scramble_draw_background(runtime, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["rgb_t::black"], __L1 = __l["bitmap.fill"], __L2 = __l["fill"];
                (__L1 ?? runtime.memberCall(bitmap, "fill", 0, __L2))((__L0 ? __L0() : runtime.macro("rgb_t::black")), cliprect);
                (runtime.overrides["scramble_draw_stars"] ? runtime.overrides["scramble_draw_stars"](bitmap, cliprect, 256) : method_scramble_draw_stars(runtime, bitmap, cliprect, 256));
            }
            function method_scramble_draw_stars(runtime, bitmap, cliprect, maxx) {
                const members = runtime.members;
                if ((members.m_stars_enabled ?? runtime.member("m_stars_enabled"))) {
                    for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                        (runtime.overrides["stars_draw_row"] ? runtime.overrides["stars_draw_row"](bitmap, maxx, y, ((y) * (512))) : method_stars_draw_row(runtime, bitmap, maxx, y, ((y) * (512))));
                    }
                }
            }
            function method_stars_draw_row(runtime, bitmap, maxx, y, star_offs) {
                const members = runtime.members;
                let __t0, __t1;
                let flipxor = (((((members.m_flipscreen_x ?? runtime.member("m_flipscreen_x"))) ? (192) : (0))) & 0xff);
                star_offs = ((((star_offs) % (131071))) >>> 0);
                for (let x = ((0) | 0); (((x) < (maxx)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                    let h8q = ((((((~x)) >>> (3)) & 1)) & 0xff);
                    let enable_star = (((((((y) ^ (h8q))) >>> (0)) & 1)) ? 1 : 0);
                    let blink_state = (((((members.m_stars_blink_state ?? runtime.member("m_stars_blink_state"))) & (3))) & 0xff);
                    let enab = ((0) ? 1 : 0);
                    switch (blink_state) {
                        case 0:
                            {
                                enab = ((1) ? 1 : 0);
                                break;
                            }
                        case 1:
                            {
                                enab = (((((y) >>> (0)) & 1)) ? 1 : 0);
                                break;
                            }
                        case 2:
                            {
                                enab = (((((y) >>> (1)) & 1)) ? 1 : 0);
                                break;
                            }
                        case 3:
                            {
                                enab = ((h8q) ? 1 : 0);
                                break;
                            }
                    }
                    enable_star = ((((enable_star) & ((((enab) && ((((((((x) & (192))) ^ (flipxor))) !== (192)) ? 1 : 0))) ? 1 : 0)))) ? 1 : 0);
                    let star = ((0) & 0xff);
                    star = ((runtime.readIndex((members.m_stars ?? runtime.member("m_stars")), (__t0 = star_offs, star_offs = ((((star_offs) + (1))) >>> 0), __t0))) & 0xff);
                    if ((((star_offs) >= (131071)) ? 1 : 0)) {
                        star_offs = ((0) >>> 0);
                    }
                    if ((((enable_star) && ((((star) >>> (7)) & 1))) ? 1 : 0)) {
                        bitmap["pix="](y, ((((3) * (x))) + (0)), runtime.readIndex((members.m_star_color ?? runtime.member("m_star_color")), ((star) & (63))));
                    }
                    star = ((runtime.readIndex((members.m_stars ?? runtime.member("m_stars")), (__t1 = star_offs, star_offs = ((((star_offs) + (1))) >>> 0), __t1))) & 0xff);
                    if ((((star_offs) >= (131071)) ? 1 : 0)) {
                        star_offs = ((0) >>> 0);
                    }
                    if ((((enable_star) && ((((star) >>> (7)) & 1))) ? 1 : 0)) {
                        bitmap["pix="](y, ((((3) * (x))) + (1)), runtime.readIndex((members.m_star_color ?? runtime.member("m_star_color")), ((star) & (63))));
                        bitmap["pix="](y, ((((3) * (x))) + (2)), runtime.readIndex((members.m_star_color ?? runtime.member("m_star_color")), ((star) & (63))));
                    }
                }
            }
            function method_screen_update_bootleg(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["rgb_t::black"], __L1 = __l["bitmap.fill"], __L2 = __l["fill"], __L3 = __l["m_scroll.found"], __L4 = __l["found"], __L5 = __l["m_palette.pen_color"];
                let __t0, __t1, __t2, __t3;
                const h_m_scroll = members.m_scroll ?? runtime.member("m_scroll");
                const h_m_videoram = members.m_videoram ?? runtime.member("m_videoram");
                (__L1 ?? runtime.memberCall(bitmap, "fill", 0, __L2))((__L0 ? __L0() : runtime.macro("rgb_t::black")), cliprect);
                let xorx = (((((members.m_flipscreen_x ?? runtime.member("m_flipscreen_x"))) ? (255) : (0))) | 0);
                let xory = (((((members.m_flipscreen_y ?? runtime.member("m_flipscreen_y"))) ? (255) : (0))) | 0);
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let dst = bitmap["pix&"](y);
                    for (let x = ((runtime.divide(cliprect.min_x, 3)) | 0); (((x) <= (runtime.divide(cliprect.max_x, 3))) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                        let effx = ((((x) ^ (xorx))) & 0xff);
                        let yscroll = ((((((((((effx) < (192)) ? 1 : 0)) && ((__L3 ?? runtime.memberCall(members.m_scroll, "found", 0, __L4))())) ? 1 : 0)) ? (__deref_screen_update_bootleg(runtime, h_m_scroll)) : (0))) & 0xff);
                        let effy = ((((((y) ^ (xory))) + (yscroll))) & 0xff);
                        let vrambyte = ((runtime.readIndex(h_m_videoram, ((((effy) * (128))) + (Math.trunc((effx) / (2)))))) & 0xff);
                        let shifted = ((((vrambyte) >>> (((4) * (((effx) & (1))))))) & 0xff);
                        let blink_state = (((((members.m_stars_blink_state ?? runtime.member("m_stars_blink_state"))) & (3))) & 0xff);
                        let enab = ((0) ? 1 : 0);
                        switch (blink_state) {
                            case 0:
                                {
                                    enab = ((1) ? 1 : 0);
                                    break;
                                }
                            case 1:
                                {
                                    enab = (((((y) >>> (0)) & 1)) ? 1 : 0);
                                    break;
                                }
                            case 2:
                                {
                                    enab = (((((y) >>> (1)) & 1)) ? 1 : 0);
                                    break;
                                }
                            case 3:
                                {
                                    enab = ((((((~x)) >>> (3)) & 1)) ? 1 : 0);
                                    break;
                                }
                        }
                        let offset = ((((((((y) * (384))) + (x))) + (84))) | 0);
                        let star = ((runtime.readIndex((members.m_stars ?? runtime.member("m_stars")), ((offset) % (131071)))) & 0xff);
                        if ((((((((((((((members.m_stars_enabled ?? runtime.member("m_stars_enabled"))) && (enab)) ? 1 : 0)) && (((((~shifted)) >>> (1)) & 1))) ? 1 : 0)) && ((((star) >>> (7)) & 1))) ? 1 : 0)) && ((((x) > (63)) ? 1 : 0))) ? 1 : 0)) {
                            bitmap["pix="](y, ((((3) * (x))) + (0)), runtime.readIndex((members.m_star_color ?? runtime.member("m_star_color")), ((star) & (63))));
                            bitmap["pix="](y, ((((3) * (x))) + (1)), runtime.readIndex((members.m_star_color ?? runtime.member("m_star_color")), ((star) & (63))));
                            bitmap["pix="](y, ((((3) * (x))) + (2)), runtime.readIndex((members.m_star_color ?? runtime.member("m_star_color")), ((star) & (63))));
                        }
                        else {
                            let color = (__L5 ?? runtime.memberCall(members.m_palette, "pen_color", 0, undefined))(((shifted) & (15)));
                            let dbase = __addr_screen_update_bootleg(runtime, dst, ((x) * (3)));
                            let dbase$s = undefined, dbase$o = 0;
                            if (ArrayBuffer.isView(dbase) || Array.isArray(dbase))
                                dbase$s = dbase;
                            else if (dbase !== null && typeof dbase === 'object' && dbase.generatedPointer === true && dbase.path === undefined && dbase.target === undefined && (ArrayBuffer.isView(dbase.source) || Array.isArray(dbase.source))) {
                                dbase$s = dbase.source;
                                dbase$o = dbase.offset;
                            }
                            if ((((shifted) || (((Number((dbase$s !== undefined ? (dbase$s[dbase$o + (0)] ?? 0) : runtime.readIndex(dbase, 0))) === Number(4278190080)) ? 1 : 0))) ? 1 : 0)) {
                                ((__t1 = color), dbase$s !== undefined && typeof __t1 === 'number' ? (dbase$s[dbase$o + (0)] = __t1) : runtime.writeIndex(dbase, 0, __t1));
                            }
                            if ((((shifted) || (((Number((dbase$s !== undefined ? (dbase$s[dbase$o + (1)] ?? 0) : runtime.readIndex(dbase, 1))) === Number(4278190080)) ? 1 : 0))) ? 1 : 0)) {
                                ((__t2 = color), dbase$s !== undefined && typeof __t2 === 'number' ? (dbase$s[dbase$o + (1)] = __t2) : runtime.writeIndex(dbase, 1, __t2));
                            }
                            if ((((shifted) || (((Number((dbase$s !== undefined ? (dbase$s[dbase$o + (2)] ?? 0) : runtime.readIndex(dbase, 2))) === Number(4278190080)) ? 1 : 0))) ? 1 : 0)) {
                                ((__t3 = color), dbase$s !== undefined && typeof __t3 === 'number' ? (dbase$s[dbase$o + (2)] = __t3) : runtime.writeIndex(dbase, 2, __t3));
                            }
                        }
                    }
                }
                return 0;
            }
            function __addr_screen_update_bootleg(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function __deref_screen_update_bootleg(runtime, p) {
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
            function method_vblank_irq(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                if (state) {
                    members.m_irq_toggle = ((((members.m_irq_toggle) ^ (1))) & 0xff);
                    if (((((members.m_irq_toggle ?? runtime.member("m_irq_toggle"))) && ((members.m_irq_enable ?? runtime.member("m_irq_enable")))) ? 1 : 0)) {
                        (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(0, 1);
                    }
                }
            }
            function method_scramble_stars_blink_timer(runtime, param) {
                const members = runtime.members;
                members.m_stars_blink_state = ((((members.m_stars_blink_state) + (1))) & 0xff);
            }
            function method_portB_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_soundcpu.total_cycles"];
                let __t0;
                return (__mame_table_0[(((((runtime.divide((__L0 ?? runtime.memberCall(members.m_soundcpu, "total_cycles", 0, undefined))(), 512)) % (10))) % 10) + 10) % 10] ?? 0);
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
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "bankselect_w": method_bankselect_w,
                "sound_on_w": method_sound_on_w,
                "sh_irqtrigger_w": method_sh_irqtrigger_w,
                "sound_data_w": method_sound_data_w,
                "filter_w": method_filter_w,
                "set_filter": method_set_filter,
                "irq_enable_w": method_irq_enable_w,
                "coin_counter_2_w": method_coin_counter_2_w,
                "coin_counter_1_w": method_coin_counter_1_w,
                "stars_enable_w": method_stars_enable_w,
                "flip_screen_x_w": method_flip_screen_x_w,
                "flip_screen_y_w": method_flip_screen_y_w,
                "screen_update": method_screen_update,
                "stars_init": method_stars_init,
                "stars_init_scramble": method_stars_init_scramble,
                "stars_init_bootleg": method_stars_init_bootleg,
                "screen_update_scramble": method_screen_update_scramble,
                "scramble_draw_background": method_scramble_draw_background,
                "scramble_draw_stars": method_scramble_draw_stars,
                "stars_draw_row": method_stars_draw_row,
                "screen_update_bootleg": method_screen_update_bootleg,
                "vblank_irq": method_vblank_irq,
                "scramble_stars_blink_timer": method_scramble_stars_blink_timer,
                "portB_r": method_portB_r,
                "compute_resistor_weights": method_compute_resistor_weights
            };
            return __methodTable;
        })();
        return {
            "tutankhm_state.bankselect_w": methods["bankselect_w"],
            "tutankhm_state.sound_on_w": methods["sound_on_w"],
            "tutankhm_state.irq_enable_w": methods["irq_enable_w"],
            "tutankhm_state.coin_counter_2_w": methods["coin_counter_2_w"],
            "tutankhm_state.coin_counter_1_w": methods["coin_counter_1_w"],
            "tutankhm_state.stars_enable_w": methods["stars_enable_w"],
            "tutankhm_state.flip_screen_x_w": methods["flip_screen_x_w"],
            "tutankhm_state.flip_screen_y_w": methods["flip_screen_y_w"],
            "tutankhm_state.screen_update": methods["screen_update"],
            "tutankhm_state.stars_init": methods["stars_init"],
            "tutankhm_state.stars_init_scramble": methods["stars_init_scramble"],
            "tutankhm_state.stars_init_bootleg": methods["stars_init_bootleg"],
            "tutankhm_state.screen_update_scramble": methods["screen_update_scramble"],
            "tutankhm_state.scramble_draw_background": methods["scramble_draw_background"],
            "tutankhm_state.scramble_draw_stars": methods["scramble_draw_stars"],
            "tutankhm_state.stars_draw_row": methods["stars_draw_row"],
            "tutankhm_state.screen_update_bootleg": methods["screen_update_bootleg"],
            "tutankhm_state.vblank_irq": methods["vblank_irq"],
            "tutankhm_state.scramble_stars_blink_timer": methods["scramble_stars_blink_timer"],
            "tutankhm_state.compute_resistor_weights": methods["compute_resistor_weights"],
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
            const __mame_table_0 = [0, 16, 32, 48, 64, 144, 160, 176, 160, 208];
            function method_bankselect_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_mainbank.set_entry"], __L1 = __l["set_entry"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_mainbank, "set_entry", 0, __L1))(((data) & (15)));
            }
            function method_sound_on_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_timeplt_audio.sh_irqtrigger_w"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_timeplt_audio, "sh_irqtrigger_w", 0, undefined))(0);
                (__L0 ?? runtime.memberCall(members.m_timeplt_audio, "sh_irqtrigger_w", 0, undefined))(1);
            }
            function method_sh_irqtrigger_w(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_soundcpu.set_input_line"];
                let __t0;
                if ((((((((__t0 = (members.m_last_irq_state ?? runtime.member("m_last_irq_state"))) == null ? 0 : Number(__t0)) === 0) ? 1 : 0)) && (state)) ? 1 : 0)) {
                    (__L0 ?? runtime.memberCall(members.m_soundcpu, "set_input_line", 0, undefined))(0, 2);
                }
                members.m_last_irq_state = state;
            }
            function method_sound_data_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_soundlatch.write"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_soundlatch, "write", 0, undefined))(data);
            }
            function method_filter_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                (runtime.overrides["set_filter"] ? runtime.overrides["set_filter"](1, 0, ((((offset) >>> (0))) & (3))) : method_set_filter(runtime, 1, 0, ((((offset) >>> (0))) & (3))));
                (runtime.overrides["set_filter"] ? runtime.overrides["set_filter"](1, 1, ((((offset) >>> (2))) & (3))) : method_set_filter(runtime, 1, 1, ((((offset) >>> (2))) & (3))));
                (runtime.overrides["set_filter"] ? runtime.overrides["set_filter"](1, 2, ((((offset) >>> (4))) & (3))) : method_set_filter(runtime, 1, 2, ((((offset) >>> (4))) & (3))));
                (runtime.overrides["set_filter"] ? runtime.overrides["set_filter"](0, 0, ((((offset) >>> (6))) & (3))) : method_set_filter(runtime, 0, 0, ((((offset) >>> (6))) & (3))));
                (runtime.overrides["set_filter"] ? runtime.overrides["set_filter"](0, 1, ((((offset) >>> (8))) & (3))) : method_set_filter(runtime, 0, 1, ((((offset) >>> (8))) & (3))));
                (runtime.overrides["set_filter"] ? runtime.overrides["set_filter"](0, 2, ((((offset) >>> (10))) & (3))) : method_set_filter(runtime, 0, 2, ((((offset) >>> (10))) & (3))));
            }
            function method_set_filter(runtime, no, ch, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["CAP_P"];
                const h_m_filter = members.m_filter ?? runtime.member("m_filter");
                let C = ((0) | 0);
                if ((((data) >>> (0)) & 1)) {
                    C = ((((C) + (220000))) | 0);
                }
                if ((((data) >>> (1)) & 1)) {
                    C = ((((C) + (47000))) | 0);
                }
                runtime.memberCall(runtime.readIndex(runtime.readIndex(h_m_filter, no), ch), "filter_rc_set_RC", 0, undefined)(0, 1000, 5100, 0, (__L0 ? __L0(C) : runtime.macro("CAP_P", C)));
            }
            function method_irq_enable_w(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                members.m_irq_enable = ((state) & 0xff);
                if ((((members.m_irq_enable ?? runtime.member("m_irq_enable"))) ? 0 : 1)) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(0, 0);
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
            function method_stars_enable_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"];
                let __t0;
                data = ((data) & 0xff);
                if (((((((members.m_stars_enabled ?? runtime.member("m_stars_enabled"))) ^ (data))) >>> (0)) & 1)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                members.m_stars_enabled = (((((data) >>> (0)) & 1)) & 0xff);
            }
            function method_flip_screen_x_w(runtime, state) {
                const members = runtime.members;
                members.m_flipscreen_x = ((state) & 0xff);
            }
            function method_flip_screen_y_w(runtime, state) {
                const members = runtime.members;
                members.m_flipscreen_y = ((state) & 0xff);
            }
            function method_screen_update_bootleg(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["rgb_t::black"], __L1 = __l["bitmap.fill"], __L2 = __l["fill"], __L3 = __l["m_scroll.found"], __L4 = __l["found"], __L5 = __l["m_palette.pen_color"];
                let __t0, __t1, __t2, __t3;
                const h_m_scroll = members.m_scroll ?? runtime.member("m_scroll");
                const h_m_videoram = members.m_videoram ?? runtime.member("m_videoram");
                (__L1 ?? runtime.memberCall(bitmap, "fill", 0, __L2))((__L0 ? __L0() : runtime.macro("rgb_t::black")), cliprect);
                let xorx = (((((members.m_flipscreen_x ?? runtime.member("m_flipscreen_x"))) ? (255) : (0))) | 0);
                let xory = (((((members.m_flipscreen_y ?? runtime.member("m_flipscreen_y"))) ? (255) : (0))) | 0);
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let dst = bitmap["pix&"](y);
                    for (let x = ((runtime.divide(cliprect.min_x, 3)) | 0); (((x) <= (runtime.divide(cliprect.max_x, 3))) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                        let effx = ((((x) ^ (xorx))) & 0xff);
                        let yscroll = ((((((((((effx) < (192)) ? 1 : 0)) && ((__L3 ?? runtime.memberCall(members.m_scroll, "found", 0, __L4))())) ? 1 : 0)) ? (__deref_screen_update_bootleg(runtime, h_m_scroll)) : (0))) & 0xff);
                        let effy = ((((((y) ^ (xory))) + (yscroll))) & 0xff);
                        let vrambyte = ((runtime.readIndex(h_m_videoram, ((((effy) * (128))) + (Math.trunc((effx) / (2)))))) & 0xff);
                        let shifted = ((((vrambyte) >>> (((4) * (((effx) & (1))))))) & 0xff);
                        let blink_state = (((((members.m_stars_blink_state ?? runtime.member("m_stars_blink_state"))) & (3))) & 0xff);
                        let enab = ((0) ? 1 : 0);
                        switch (blink_state) {
                            case 0:
                                {
                                    enab = ((1) ? 1 : 0);
                                    break;
                                }
                            case 1:
                                {
                                    enab = (((((y) >>> (0)) & 1)) ? 1 : 0);
                                    break;
                                }
                            case 2:
                                {
                                    enab = (((((y) >>> (1)) & 1)) ? 1 : 0);
                                    break;
                                }
                            case 3:
                                {
                                    enab = ((((((~x)) >>> (3)) & 1)) ? 1 : 0);
                                    break;
                                }
                        }
                        let offset = ((((((((y) * (384))) + (x))) + (84))) | 0);
                        let star = ((runtime.readIndex((members.m_stars ?? runtime.member("m_stars")), ((offset) % (131071)))) & 0xff);
                        if ((((((((((((((members.m_stars_enabled ?? runtime.member("m_stars_enabled"))) && (enab)) ? 1 : 0)) && (((((~shifted)) >>> (1)) & 1))) ? 1 : 0)) && ((((star) >>> (7)) & 1))) ? 1 : 0)) && ((((x) > (63)) ? 1 : 0))) ? 1 : 0)) {
                            bitmap["pix="](y, ((((3) * (x))) + (0)), runtime.readIndex((members.m_star_color ?? runtime.member("m_star_color")), ((star) & (63))));
                            bitmap["pix="](y, ((((3) * (x))) + (1)), runtime.readIndex((members.m_star_color ?? runtime.member("m_star_color")), ((star) & (63))));
                            bitmap["pix="](y, ((((3) * (x))) + (2)), runtime.readIndex((members.m_star_color ?? runtime.member("m_star_color")), ((star) & (63))));
                        }
                        else {
                            let color = (__L5 ?? runtime.memberCall(members.m_palette, "pen_color", 0, undefined))(((shifted) & (15)));
                            let dbase = __addr_screen_update_bootleg(runtime, dst, ((x) * (3)));
                            let dbase$s = undefined, dbase$o = 0;
                            if (ArrayBuffer.isView(dbase) || Array.isArray(dbase))
                                dbase$s = dbase;
                            else if (dbase !== null && typeof dbase === 'object' && dbase.generatedPointer === true && dbase.path === undefined && dbase.target === undefined && (ArrayBuffer.isView(dbase.source) || Array.isArray(dbase.source))) {
                                dbase$s = dbase.source;
                                dbase$o = dbase.offset;
                            }
                            if ((((shifted) || (((Number((dbase$s !== undefined ? (dbase$s[dbase$o + (0)] ?? 0) : runtime.readIndex(dbase, 0))) === Number(4278190080)) ? 1 : 0))) ? 1 : 0)) {
                                ((__t1 = color), dbase$s !== undefined && typeof __t1 === 'number' ? (dbase$s[dbase$o + (0)] = __t1) : runtime.writeIndex(dbase, 0, __t1));
                            }
                            if ((((shifted) || (((Number((dbase$s !== undefined ? (dbase$s[dbase$o + (1)] ?? 0) : runtime.readIndex(dbase, 1))) === Number(4278190080)) ? 1 : 0))) ? 1 : 0)) {
                                ((__t2 = color), dbase$s !== undefined && typeof __t2 === 'number' ? (dbase$s[dbase$o + (1)] = __t2) : runtime.writeIndex(dbase, 1, __t2));
                            }
                            if ((((shifted) || (((Number((dbase$s !== undefined ? (dbase$s[dbase$o + (2)] ?? 0) : runtime.readIndex(dbase, 2))) === Number(4278190080)) ? 1 : 0))) ? 1 : 0)) {
                                ((__t3 = color), dbase$s !== undefined && typeof __t3 === 'number' ? (dbase$s[dbase$o + (2)] = __t3) : runtime.writeIndex(dbase, 2, __t3));
                            }
                        }
                    }
                }
                return 0;
            }
            function __addr_screen_update_bootleg(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function __deref_screen_update_bootleg(runtime, p) {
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
            function method_screen_update_scramble(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_scroll.found"], __L1 = __l["found"], __L2 = __l["m_palette.pen_color"];
                let __t0, __t1, __t2, __t3;
                const h_m_scroll = members.m_scroll ?? runtime.member("m_scroll");
                const h_m_videoram = members.m_videoram ?? runtime.member("m_videoram");
                (runtime.overrides["scramble_draw_background"] ? runtime.overrides["scramble_draw_background"](bitmap, cliprect) : method_scramble_draw_background(runtime, bitmap, cliprect));
                let xorx = (((((members.m_flipscreen_x ?? runtime.member("m_flipscreen_x"))) ? (255) : (0))) | 0);
                let xory = (((((members.m_flipscreen_y ?? runtime.member("m_flipscreen_y"))) ? (255) : (0))) | 0);
                for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                    let dst = bitmap["pix&"](y);
                    for (let x = ((runtime.divide(cliprect.min_x, 3)) | 0); (((x) <= (runtime.divide(cliprect.max_x, 3))) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                        let effx = ((((x) ^ (xorx))) & 0xff);
                        let yscroll = ((((((((((effx) < (192)) ? 1 : 0)) && ((__L0 ?? runtime.memberCall(members.m_scroll, "found", 0, __L1))())) ? 1 : 0)) ? (__deref_screen_update_scramble(runtime, h_m_scroll)) : (0))) & 0xff);
                        let effy = ((((((y) ^ (xory))) + (yscroll))) & 0xff);
                        let vrambyte = ((runtime.readIndex(h_m_videoram, ((((effy) * (128))) + (Math.trunc((effx) / (2)))))) & 0xff);
                        let shifted = ((((vrambyte) >>> (((4) * (((effx) & (1))))))) & 0xff);
                        let color = (__L2 ?? runtime.memberCall(members.m_palette, "pen_color", 0, undefined))(((shifted) & (15)));
                        let dbase = __addr_screen_update_scramble(runtime, dst, ((x) * (3)));
                        let dbase$s = undefined, dbase$o = 0;
                        if (ArrayBuffer.isView(dbase) || Array.isArray(dbase))
                            dbase$s = dbase;
                        else if (dbase !== null && typeof dbase === 'object' && dbase.generatedPointer === true && dbase.path === undefined && dbase.target === undefined && (ArrayBuffer.isView(dbase.source) || Array.isArray(dbase.source))) {
                            dbase$s = dbase.source;
                            dbase$o = dbase.offset;
                        }
                        if ((((shifted) || (((Number((dbase$s !== undefined ? (dbase$s[dbase$o + (0)] ?? 0) : runtime.readIndex(dbase, 0))) === Number(4278190080)) ? 1 : 0))) ? 1 : 0)) {
                            ((__t1 = color), dbase$s !== undefined && typeof __t1 === 'number' ? (dbase$s[dbase$o + (0)] = __t1) : runtime.writeIndex(dbase, 0, __t1));
                        }
                        if ((((shifted) || (((Number((dbase$s !== undefined ? (dbase$s[dbase$o + (1)] ?? 0) : runtime.readIndex(dbase, 1))) === Number(4278190080)) ? 1 : 0))) ? 1 : 0)) {
                            ((__t2 = color), dbase$s !== undefined && typeof __t2 === 'number' ? (dbase$s[dbase$o + (1)] = __t2) : runtime.writeIndex(dbase, 1, __t2));
                        }
                        if ((((shifted) || (((Number((dbase$s !== undefined ? (dbase$s[dbase$o + (2)] ?? 0) : runtime.readIndex(dbase, 2))) === Number(4278190080)) ? 1 : 0))) ? 1 : 0)) {
                            ((__t3 = color), dbase$s !== undefined && typeof __t3 === 'number' ? (dbase$s[dbase$o + (2)] = __t3) : runtime.writeIndex(dbase, 2, __t3));
                        }
                    }
                }
                return 0;
            }
            function __addr_screen_update_scramble(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function __deref_screen_update_scramble(runtime, p) {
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
            function method_scramble_draw_background(runtime, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["rgb_t::black"], __L1 = __l["bitmap.fill"], __L2 = __l["fill"];
                (__L1 ?? runtime.memberCall(bitmap, "fill", 0, __L2))((__L0 ? __L0() : runtime.macro("rgb_t::black")), cliprect);
                (runtime.overrides["scramble_draw_stars"] ? runtime.overrides["scramble_draw_stars"](bitmap, cliprect, 256) : method_scramble_draw_stars(runtime, bitmap, cliprect, 256));
            }
            function method_scramble_draw_stars(runtime, bitmap, cliprect, maxx) {
                const members = runtime.members;
                if ((members.m_stars_enabled ?? runtime.member("m_stars_enabled"))) {
                    for (let y = ((cliprect.min_y) | 0); ((Number(y) <= Number(cliprect.max_y)) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                        (runtime.overrides["stars_draw_row"] ? runtime.overrides["stars_draw_row"](bitmap, maxx, y, ((y) * (512))) : method_stars_draw_row(runtime, bitmap, maxx, y, ((y) * (512))));
                    }
                }
            }
            function method_stars_draw_row(runtime, bitmap, maxx, y, star_offs) {
                const members = runtime.members;
                let __t0, __t1;
                let flipxor = (((((members.m_flipscreen_x ?? runtime.member("m_flipscreen_x"))) ? (192) : (0))) & 0xff);
                star_offs = ((((star_offs) % (131071))) >>> 0);
                for (let x = ((0) | 0); (((x) < (maxx)) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                    let h8q = ((((((~x)) >>> (3)) & 1)) & 0xff);
                    let enable_star = (((((((y) ^ (h8q))) >>> (0)) & 1)) ? 1 : 0);
                    let blink_state = (((((members.m_stars_blink_state ?? runtime.member("m_stars_blink_state"))) & (3))) & 0xff);
                    let enab = ((0) ? 1 : 0);
                    switch (blink_state) {
                        case 0:
                            {
                                enab = ((1) ? 1 : 0);
                                break;
                            }
                        case 1:
                            {
                                enab = (((((y) >>> (0)) & 1)) ? 1 : 0);
                                break;
                            }
                        case 2:
                            {
                                enab = (((((y) >>> (1)) & 1)) ? 1 : 0);
                                break;
                            }
                        case 3:
                            {
                                enab = ((h8q) ? 1 : 0);
                                break;
                            }
                    }
                    enable_star = ((((enable_star) & ((((enab) && ((((((((x) & (192))) ^ (flipxor))) !== (192)) ? 1 : 0))) ? 1 : 0)))) ? 1 : 0);
                    let star = ((0) & 0xff);
                    star = ((runtime.readIndex((members.m_stars ?? runtime.member("m_stars")), (__t0 = star_offs, star_offs = ((((star_offs) + (1))) >>> 0), __t0))) & 0xff);
                    if ((((star_offs) >= (131071)) ? 1 : 0)) {
                        star_offs = ((0) >>> 0);
                    }
                    if ((((enable_star) && ((((star) >>> (7)) & 1))) ? 1 : 0)) {
                        bitmap["pix="](y, ((((3) * (x))) + (0)), runtime.readIndex((members.m_star_color ?? runtime.member("m_star_color")), ((star) & (63))));
                    }
                    star = ((runtime.readIndex((members.m_stars ?? runtime.member("m_stars")), (__t1 = star_offs, star_offs = ((((star_offs) + (1))) >>> 0), __t1))) & 0xff);
                    if ((((star_offs) >= (131071)) ? 1 : 0)) {
                        star_offs = ((0) >>> 0);
                    }
                    if ((((enable_star) && ((((star) >>> (7)) & 1))) ? 1 : 0)) {
                        bitmap["pix="](y, ((((3) * (x))) + (1)), runtime.readIndex((members.m_star_color ?? runtime.member("m_star_color")), ((star) & (63))));
                        bitmap["pix="](y, ((((3) * (x))) + (2)), runtime.readIndex((members.m_star_color ?? runtime.member("m_star_color")), ((star) & (63))));
                    }
                }
            }
            function method_vblank_irq(runtime, state) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                if (state) {
                    members.m_irq_toggle = ((((members.m_irq_toggle) ^ (1))) & 0xff);
                    if (((((members.m_irq_toggle ?? runtime.member("m_irq_toggle"))) && ((members.m_irq_enable ?? runtime.member("m_irq_enable")))) ? 1 : 0)) {
                        (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(0, 1);
                    }
                }
            }
            function method_portB_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_soundcpu.total_cycles"];
                let __t0;
                return (__mame_table_0[(((((runtime.divide((__L0 ?? runtime.memberCall(members.m_soundcpu, "total_cycles", 0, undefined))(), 512)) % (10))) % 10) + 10) % 10] ?? 0);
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
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "bankselect_w": method_bankselect_w,
                "sound_on_w": method_sound_on_w,
                "sh_irqtrigger_w": method_sh_irqtrigger_w,
                "sound_data_w": method_sound_data_w,
                "filter_w": method_filter_w,
                "set_filter": method_set_filter,
                "irq_enable_w": method_irq_enable_w,
                "coin_counter_2_w": method_coin_counter_2_w,
                "coin_counter_1_w": method_coin_counter_1_w,
                "stars_enable_w": method_stars_enable_w,
                "flip_screen_x_w": method_flip_screen_x_w,
                "flip_screen_y_w": method_flip_screen_y_w,
                "screen_update_bootleg": method_screen_update_bootleg,
                "screen_update_scramble": method_screen_update_scramble,
                "scramble_draw_background": method_scramble_draw_background,
                "scramble_draw_stars": method_scramble_draw_stars,
                "stars_draw_row": method_stars_draw_row,
                "vblank_irq": method_vblank_irq,
                "portB_r": method_portB_r,
                "compute_resistor_weights": method_compute_resistor_weights
            };
            return __methodTable;
        })();
        return {
            "timeplt_audio_device.sh_irqtrigger_w": methods["sh_irqtrigger_w"],
            "timeplt_audio_device.sound_data_w": methods["sound_data_w"],
            "timeplt_audio_device.filter_w": methods["filter_w"],
            "timeplt_audio_device.set_filter": methods["set_filter"],
            "timeplt_audio_device.portB_r": methods["portB_r"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["CAP_P", "bitmap.fill", "fatalerror", "fill", "found", "m_mainbank.set_entry", "m_maincpu.set_input_line", "m_palette.pen_color", "m_screen.update_partial", "m_screen.vpos", "m_scroll.found", "m_soundcpu.set_input_line", "m_soundcpu.total_cycles", "m_soundlatch.write", "m_stars_config.read_safe", "m_timeplt_audio.sh_irqtrigger_w", "read_safe", "rgb_t::black", "set_entry", "std::clamp"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
