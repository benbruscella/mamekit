// GENERATED executable machine composition from src/mame/atari/atarisy2.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'paperboy');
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
            function method_bankselect_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xffff);
                const h_m_rombank = members.m_rombank ?? runtime.member("m_rombank");
                let banknumber = ((((((((data) >>> (10))) & (63))) ^ (3))) & 0xff);
                banknumber = ((((((banknumber) >>> (5)) & 1) << 5 | (((banknumber) >>> (4)) & 1) << 4 | (((banknumber) >>> (1)) & 1) << 3 | (((banknumber) >>> (0)) & 1) << 2 | (((banknumber) >>> (3)) & 1) << 1 | (((banknumber) >>> (2)) & 1) << 0)) & 0xff);
                runtime.memberCall(runtime.readIndex(h_m_rombank, offset), "set_entry", 0, undefined)(banknumber);
            }
            function method_int0_ack_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_p2portrd_state = ((0) ? 1 : 0);
                (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
            }
            function method_update_interrupts(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                if ((members.m_video_int_state ?? runtime.member("m_video_int_state"))) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(3, 1);
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(3, 0);
                }
                if ((members.m_scanline_int_state ?? runtime.member("m_scanline_int_state"))) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(2, 1);
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(2, 0);
                }
                if ((members.m_p2portwr_state ?? runtime.member("m_p2portwr_state"))) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(1, 1);
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(1, 0);
                }
                if ((members.m_p2portrd_state ?? runtime.member("m_p2portrd_state"))) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(0, 1);
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(0, 0);
                }
            }
            function method_sound_reset_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_audiocpu.set_input_line"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_audiocpu, "set_input_line", 0, undefined))(-2, (((((data) >>> (0)) & 1)) ? (1) : (0)));
                (runtime.overrides["sndrst_6502_w"] ? runtime.overrides["sndrst_6502_w"](0) : method_sndrst_6502_w(runtime, 0));
                (runtime.overrides["coincount_w"] ? runtime.overrides["coincount_w"](0) : method_coincount_w(runtime, 0));
                (runtime.overrides["switch_6502_w"] ? runtime.overrides["switch_6502_w"](0) : method_switch_6502_w(runtime, 0));
            }
            function method_sndrst_6502_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ym2151.reset_w"], __L1 = __l["m_tms5220.found"], __L2 = __l["m_tms5220.reset"];
                let __t0, __t1, __t2;
                data = ((data) & 0xff);
                if (((Number((((data) >>> (0)) & 1)) === Number((members.m_sound_reset_state ?? runtime.member("m_sound_reset_state")))) ? 1 : 0)) {
                    return;
                }
                members.m_sound_reset_state = (((((data) >>> (0)) & 1)) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_ym2151, "reset_w", 0, undefined))((members.m_sound_reset_state ?? runtime.member("m_sound_reset_state")));
                if (((((__t0 = (members.m_sound_reset_state ?? runtime.member("m_sound_reset_state"))) == null ? 0 : Number(__t0)) === 0) ? 1 : 0)) {
                    return;
                }
                if ((__L1 ?? runtime.memberCall(members.m_tms5220, "found", 0, undefined))()) {
                    (__L2 ?? runtime.memberCall(members.m_tms5220, "reset", 0, undefined))();
                }
                (runtime.overrides["mixer_w"] ? runtime.overrides["mixer_w"](0) : method_mixer_w(runtime, 0));
            }
            function method_mixer_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ym2151.set_output_gain"], __L1 = __l["m_pokey[0].set_output_gain"], __L2 = __l["set_output_gain"], __L3 = __l["m_pokey[1].set_output_gain"], __L4 = __l["m_tms5220.found"], __L5 = __l["m_tms5220.set_output_gain"];
                let __t0;
                data = ((data) & 0xff);
                const h_m_pokey = members.m_pokey ?? runtime.member("m_pokey");
                let rtop = ((1) / (((((1) / (100))) + (((1) / (100))))));
                let rbott = 0;
                if (((((~data)) >>> (0)) & 1)) {
                    rbott = ((rbott) + (((1) / (100))));
                }
                if (((((~data)) >>> (1)) & 1)) {
                    rbott = ((rbott) + (((1) / (47))));
                }
                if (((((~data)) >>> (2)) & 1)) {
                    rbott = ((rbott) + (((1) / (22))));
                }
                let gain = (((((rbott) === (0)) ? 1 : 0)) ? (1) : (((((1) / (rbott))) / (((rtop) + (((1) / (rbott))))))));
                (__L0 ?? runtime.memberCall(members.m_ym2151, "set_output_gain", 0, undefined))(65535, gain);
                rtop = ((1) / (((((1) / (100))) + (((1) / (100))))));
                rbott = 0;
                if (((((~data)) >>> (3)) & 1)) {
                    rbott = ((rbott) + (((1) / (47))));
                }
                if (((((~data)) >>> (4)) & 1)) {
                    rbott = ((rbott) + (((1) / (22))));
                }
                gain = (((((rbott) === (0)) ? 1 : 0)) ? (1) : (((((1) / (rbott))) / (((rtop) + (((1) / (rbott))))))));
                (__L1 ?? runtime.memberCall(runtime.readIndex(h_m_pokey, 0), "set_output_gain", 0, __L2))(65535, gain);
                (__L3 ?? runtime.memberCall(runtime.readIndex(h_m_pokey, 1), "set_output_gain", 0, __L2))(65535, gain);
                if ((__L4 ?? runtime.memberCall(members.m_tms5220, "found", 0, undefined))()) {
                    rtop = ((1) / (((((1) / (100))) + (((1) / (100))))));
                    rbott = 0;
                    if (((((~data)) >>> (5)) & 1)) {
                        rbott = ((rbott) + (((1) / (100))));
                    }
                    if (((((~data)) >>> (6)) & 1)) {
                        rbott = ((rbott) + (((1) / (47))));
                    }
                    if (((((~data)) >>> (7)) & 1)) {
                        rbott = ((rbott) + (((1) / (22))));
                    }
                    gain = (((((rbott) === (0)) ? 1 : 0)) ? (1) : (((((1) / (rbott))) / (((rtop) + (((1) / (rbott))))))));
                    (__L5 ?? runtime.memberCall(members.m_tms5220, "set_output_gain", 0, undefined))(65535, gain);
                }
            }
            function method_coincount_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
            }
            function method_switch_6502_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_tms5220.found"], __L1 = __l["m_tms5220.set_unscaled_clock"];
                let __t0;
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_leds"), 0, (((data) >>> (2)) & 1));
                runtime.writeIndex(runtime.writableMember("m_leds"), 1, (((data) >>> (3)) & 1));
                if ((__L0 ?? runtime.memberCall(members.m_tms5220, "found", 0, undefined))()) {
                    let divider = ((((16) - (((12) | ((((data) >>> (5)) & 1)))))) | 0);
                    (__L1 ?? runtime.memberCall(members.m_tms5220, "set_unscaled_clock", 0, undefined))(runtime.divide(runtime.divide(runtime.divide(20000000, 4), divider), 2));
                }
            }
            function method_scanline_int_ack_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_scanline_int_state = ((0) ? 1 : 0);
                (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
            }
            function method_video_int_ack_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_video_int_state = ((0) ? 1 : 0);
                (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
            }
            function method_int_enable_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.synchronize("delayed_int_enable_w", data);
            }
            function method_xscroll_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"], __L2 = __l["m_playfield_tilemap.set_scrollx"], __L3 = __l["m_playfield_tilemap.mark_all_dirty"];
                let __t0, __t1;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_xscroll = members.m_xscroll ?? runtime.member("m_xscroll");
                let oldscroll = ((__deref_xscroll_w(runtime, h_m_xscroll)) & 0xffff);
                let newscroll = ((oldscroll) & 0xffff);
                runtime.combineData(({ generatedPointer: true, target: ({ generatedLValue: true, get: () => newscroll, set: (value) => { newscroll = ((value) & 0xffff); } }), offset: 0 }), data, mem_mask);
                if ((((newscroll) !== (oldscroll)) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                (__L2 ?? runtime.memberCall(members.m_playfield_tilemap, "set_scrollx", 0, undefined))(0, ((newscroll) >>> (6)));
                if (((Number(runtime.readIndex((members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank")), 0)) !== Number(((newscroll) & (15)))) ? 1 : 0)) {
                    runtime.writeIndex(runtime.writableMember("m_playfield_tile_bank"), 0, ((newscroll) & (15)));
                    (__L3 ?? runtime.memberCall(members.m_playfield_tilemap, "mark_all_dirty", 0, undefined))();
                }
                __store_xscroll_w(runtime, h_m_xscroll, newscroll);
            }
            function __store_xscroll_w(runtime, p, v) {
                if (typeof v === 'number' && p !== null && typeof p === 'object' && p.generatedPointer === true &&
                    p.target === undefined && p.offset === 0 && p.path !== undefined) {
                    const lane = p.path[cppUnionLane];
                    if (lane) {
                        lane.lane[lane.index] = v;
                        return v;
                    }
                }
                return runtime.pointerStore(p, v);
            }
            function __deref_xscroll_w(runtime, p) {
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
            function method_yscroll_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"], __L2 = __l["m_playfield_tilemap.set_scrolly"], __L3 = __l["m_screen.time_until_pos"], __L4 = __l["m_yscroll_reset_timer.adjust"], __L5 = __l["adjust"], __L6 = __l["m_playfield_tilemap.mark_all_dirty"];
                let __t0, __t1, __t2;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_yscroll = members.m_yscroll ?? runtime.member("m_yscroll");
                let oldscroll = ((__deref_yscroll_w(runtime, h_m_yscroll)) & 0xffff);
                let newscroll = ((oldscroll) & 0xffff);
                runtime.combineData(({ generatedPointer: true, target: ({ generatedLValue: true, get: () => newscroll, set: (value) => { newscroll = ((value) & 0xffff); } }), offset: 0 }), data, mem_mask);
                if ((((newscroll) !== (oldscroll)) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                if (((((newscroll) & (16))) ? 0 : 1)) {
                    (__L2 ?? runtime.memberCall(members.m_playfield_tilemap, "set_scrolly", 0, undefined))(0, ((((newscroll) >>> (6))) - ((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))())));
                }
                else {
                    (__L4 ?? runtime.memberCall(members.m_yscroll_reset_timer, "adjust", 0, __L5))((__L3 ?? runtime.memberCall(members.m_screen, "time_until_pos", 0, undefined))(0), ((newscroll) >>> (6)));
                }
                if (((Number(runtime.readIndex((members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank")), 1)) !== Number(((newscroll) & (15)))) ? 1 : 0)) {
                    runtime.writeIndex(runtime.writableMember("m_playfield_tile_bank"), 1, ((newscroll) & (15)));
                    (__L6 ?? runtime.memberCall(members.m_playfield_tilemap, "mark_all_dirty", 0, undefined))();
                }
                __store_yscroll_w(runtime, h_m_yscroll, newscroll);
            }
            function __store_yscroll_w(runtime, p, v) {
                if (typeof v === 'number' && p !== null && typeof p === 'object' && p.generatedPointer === true &&
                    p.target === undefined && p.offset === 0 && p.path !== undefined) {
                    const lane = p.path[cppUnionLane];
                    if (lane) {
                        lane.lane[lane.index] = v;
                        return v;
                    }
                }
                return runtime.pointerStore(p, v);
            }
            function __deref_yscroll_w(runtime, p) {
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
            function method_sound_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_mainlatch.read"];
                let __t0;
                if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                    members.m_p2portwr_state = ((0) ? 1 : 0);
                    (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
                }
                return (((__L2 ?? runtime.memberCall(members.m_mainlatch, "read", 0, undefined))()) | (65280));
            }
            function method_spriteram_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"], __L2 = __l["m_mob.spriteram"];
                let __t0, __t1;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                if ((((offset) === (3)) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                runtime.combineData(__addr_spriteram_w(runtime, (__L2 ?? runtime.memberCall(members.m_mob, "spriteram", 0, undefined))(), offset), data, mem_mask);
            }
            function __addr_spriteram_w(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_playfieldt_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_playfield_tilemap.mark_tile_dirty"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_playfieldt = members.m_playfieldt ?? runtime.member("m_playfieldt");
                runtime.combineData(__addr_playfieldt_w(runtime, h_m_playfieldt, offset), data, mem_mask);
                (__L0 ?? runtime.memberCall(members.m_playfield_tilemap, "mark_tile_dirty", 0, undefined))(offset);
            }
            function __addr_playfieldt_w(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_playfieldb_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_playfield_tilemap.mark_tile_dirty"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_playfieldb = members.m_playfieldb ?? runtime.member("m_playfieldb");
                runtime.combineData(__addr_playfieldb_w(runtime, h_m_playfieldb, offset), data, mem_mask);
                (__L0 ?? runtime.memberCall(members.m_playfield_tilemap, "mark_tile_dirty", 0, undefined))(((offset) + (4096)));
            }
            function __addr_playfieldb_w(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_leta_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_io_select.read"], __L1 = __l["read"], __L2 = __l["m_io_fake_joy_x.read"], __L3 = __l["m_io_fake_joy_y.read"], __L4 = __l["RADIAN_TO_DEGREE"], __L5 = __l["m_io_fake_spinner.read"];
                let __t0, __t1, __t2, __t3, __t4;
                const h_m_io_leta = members.m_io_leta ?? runtime.member("m_io_leta");
                if (((((((offset) <= (1)) ? 1 : 0)) && (((Number((members.m_pedal_count ?? runtime.member("m_pedal_count"))) === Number(-1)) ? 1 : 0))) ? 1 : 0)) {
                    switch ((__L0 ?? runtime.memberCall(members.m_io_select, "read", 0, __L1))()) {
                        case 0:
                            {
                                break;
                            }
                        case 1:
                            {
                                let analogx = ((runtime.subtract((__L2 ?? runtime.memberCall(members.m_io_fake_joy_x, "read", 0, __L1))(), 128)) | 0);
                                let analogy = ((runtime.subtract((__L3 ?? runtime.memberCall(members.m_io_fake_joy_y, "read", 0, __L1))(), 128)) | 0);
                                let angle = (members.m_joy_last_angle ?? runtime.member("m_joy_last_angle"));
                                if (((((((((((((analogx) < (-32)) ? 1 : 0)) || ((((analogx) > (32)) ? 1 : 0))) ? 1 : 0)) || ((((analogy) < (-32)) ? 1 : 0))) ? 1 : 0)) || ((((analogy) > (32)) ? 1 : 0))) ? 1 : 0)) {
                                    angle = (__L4 ? __L4(Math.atan2(Number(analogx), Number(analogy))) : runtime.macro("RADIAN_TO_DEGREE", Math.atan2(Number(analogx), Number(analogy))));
                                }
                                if ((((((Number((members.m_joy_last_angle ?? runtime.member("m_joy_last_angle"))) < Number(-90)) ? 1 : 0)) && ((((angle) > (90)) ? 1 : 0))) ? 1 : 0)) {
                                    members.m_joy_rotations = ((((members.m_joy_rotations) - (1))) | 0);
                                }
                                else {
                                    if ((((((Number((members.m_joy_last_angle ?? runtime.member("m_joy_last_angle"))) > Number(90)) ? 1 : 0)) && ((((angle) < (-90)) ? 1 : 0))) ? 1 : 0)) {
                                        members.m_joy_rotations = ((((members.m_joy_rotations) + (1))) | 0);
                                    }
                                }
                                members.m_joy_last_angle = angle;
                                if ((((offset) === (0)) ? 1 : 0)) {
                                    return ((((((((angle) >= ((-5))) ? 1 : 0)) && ((((angle) <= (5)) ? 1 : 0))) ? 1 : 0)) ? (255) : (0));
                                }
                                else {
                                    return (((((((members.m_joy_rotations ?? runtime.member("m_joy_rotations"))) * (144))) + (((((((angle) * (144))) / (360))) | 0)))) & (255));
                                }
                            }
                        case 2:
                            {
                                let diff = ((0) | 0);
                                let temp = ((0) >>> 0);
                                let rotate_count = (((((__L5 ?? runtime.memberCall(members.m_io_fake_spinner, "read", 0, __L1))()) & (65535))) >>> 0);
                                if (((Number(rotate_count) !== Number((members.m_spin_last_rotate_count ?? runtime.member("m_spin_last_rotate_count")))) ? 1 : 0)) {
                                    if ((((((Number((members.m_spin_last_rotate_count ?? runtime.member("m_spin_last_rotate_count"))) > Number(49152)) ? 1 : 0)) && ((((rotate_count) < (1023)) ? 1 : 0))) ? 1 : 0)) {
                                        temp = ((((65535) - ((members.m_spin_last_rotate_count ?? runtime.member("m_spin_last_rotate_count"))))) >>> 0);
                                        diff = ((((((rotate_count) + (temp))) + (1))) | 0);
                                    }
                                    else {
                                        if (((((((rotate_count) > (49152)) ? 1 : 0)) && (((Number((members.m_spin_last_rotate_count ?? runtime.member("m_spin_last_rotate_count"))) < Number(1023)) ? 1 : 0))) ? 1 : 0)) {
                                            temp = ((((65535) - (rotate_count))) >>> 0);
                                            diff = (((((((members.m_spin_last_rotate_count ?? runtime.member("m_spin_last_rotate_count"))) - (temp))) - (1))) | 0);
                                        }
                                        else {
                                            temp = ((((rotate_count) - ((members.m_spin_last_rotate_count ?? runtime.member("m_spin_last_rotate_count"))))) >>> 0);
                                            diff = ((temp) | 0);
                                        }
                                    }
                                    members.m_spin_last_rotate_count = ((rotate_count) >>> 0);
                                    if ((((diff) < (0)) ? 1 : 0)) {
                                        for (let i = ((0) | 0); (((i) > (diff)) ? 1 : 0); i = ((((i) - (1))) | 0)) {
                                            members.m_spin_pos = ((((members.m_spin_pos) - (1))) | 0);
                                            if (((Number((members.m_spin_pos ?? runtime.member("m_spin_pos"))) < Number(0)) ? 1 : 0)) {
                                                members.m_spin_pos = ((143) | 0);
                                            }
                                            else {
                                                switch ((members.m_spin_pos ?? runtime.member("m_spin_pos"))) {
                                                    case 2:
                                                    case 3:
                                                    case 141:
                                                    case 142:
                                                        {
                                                            members.m_spin_center_count = ((((members.m_spin_center_count) - (1))) >>> 0);
                                                        }
                                                }
                                            }
                                        }
                                    }
                                    else {
                                        for (let i = ((0) | 0); (((i) < (diff)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                            members.m_spin_pos = ((((members.m_spin_pos) + (1))) | 0);
                                            if (((Number((members.m_spin_pos ?? runtime.member("m_spin_pos"))) > Number(143)) ? 1 : 0)) {
                                                members.m_spin_pos = ((0) | 0);
                                            }
                                            else {
                                                switch ((members.m_spin_pos ?? runtime.member("m_spin_pos"))) {
                                                    case 2:
                                                    case 3:
                                                    case 141:
                                                    case 142:
                                                        {
                                                            members.m_spin_center_count = ((((members.m_spin_center_count) + (1))) >>> 0);
                                                        }
                                                }
                                            }
                                        }
                                    }
                                }
                                if ((((offset) === (0)) ? 1 : 0)) {
                                    return (((members.m_spin_center_count ?? runtime.member("m_spin_center_count"))) & (255));
                                }
                                else {
                                    return ((rotate_count) & (255));
                                }
                            }
                        default:
                            {
                                0;
                                return 255;
                            }
                    }
                }
                return (__t4 = __deref_leta_r(runtime, runtime.readIndex(h_m_io_leta, offset)), typeof __t4.read === 'function' ? (__t4.read() ?? 0) : runtime.container(runtime.readIndex(h_m_io_leta, offset), "read"));
            }
            function __deref_leta_r(runtime, p) {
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
            function method_sound_6502_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_soundlatch.read"];
                let __t0;
                if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                    members.m_p2portrd_state = ((((((members.m_interrupt_enable ?? runtime.member("m_interrupt_enable"))) >>> (0)) & 1)) ? 1 : 0);
                    (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
                }
                return (__L2 ?? runtime.memberCall(members.m_soundlatch, "read", 0, undefined))();
            }
            function method_tms5220_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_tms5220.found"], __L1 = __l["m_tms5220.data_w"];
                let __t0;
                data = ((data) & 0xff);
                if ((__L0 ?? runtime.memberCall(members.m_tms5220, "found", 0, undefined))()) {
                    (__L1 ?? runtime.memberCall(members.m_tms5220, "data_w", 0, undefined))(data);
                }
            }
            function method_tms5220_strobe_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_tms5220.found"], __L1 = __l["m_tms5220.wsq_w"];
                let __t0;
                data = ((data) & 0xff);
                if ((__L0 ?? runtime.memberCall(members.m_tms5220, "found", 0, undefined))()) {
                    (__L1 ?? runtime.memberCall(members.m_tms5220, "wsq_w", 0, undefined))(((1) - (((offset) & (1)))));
                }
            }
            function method_sound_6502_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_mainlatch.write"];
                data = ((data) & 0xff);
                members.m_p2portwr_state = ((((((members.m_interrupt_enable ?? runtime.member("m_interrupt_enable"))) >>> (1)) & 1)) ? 1 : 0);
                (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
                (__L0 ?? runtime.memberCall(members.m_mainlatch, "write", 0, undefined))(data);
            }
            function method_sound_irq_ack_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_audiocpu.set_input_line"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_audiocpu, "set_input_line", 0, undefined))(0, 0);
            }
            function method_reset_yscroll_callback(runtime, param) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_playfield_tilemap.set_scrolly"];
                (__L0 ?? runtime.memberCall(members.m_playfield_tilemap, "set_scrolly", 0, undefined))(0, param);
            }
            function method_sound_irq_gen(runtime, device) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_audiocpu.set_input_line"];
                (__L0 ?? runtime.memberCall(members.m_audiocpu, "set_input_line", 0, undefined))(0, 1);
            }
            function method_scanline_update(runtime, param) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.height"];
                let __t0;
                let scanline = ((param) | 0);
                if (((Number(scanline) <= Number((__L0 ?? runtime.memberCall(members.m_screen, "height", 0, undefined))())) ? 1 : 0)) {
                    if ((((((scanline) % (64))) === (0)) ? 1 : 0)) {
                        members.m_scanline_int_state = ((((((members.m_interrupt_enable ?? runtime.member("m_interrupt_enable"))) >>> (2)) & 1)) ? 1 : 0);
                        (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
                    }
                }
            }
            function method_get_playfield_tile_info(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["tileinfo.set"], __L1 = __l["set"];
                const h_m_playfieldt = members.m_playfieldt ?? runtime.member("m_playfieldt");
                const h_m_playfieldb = members.m_playfieldb ?? runtime.member("m_playfieldb");
                let data = ((((((Number(tile_index) < Number(4096)) ? 1 : 0)) ? (runtime.readIndex(h_m_playfieldt, tile_index)) : (runtime.readIndex(h_m_playfieldb, ((tile_index) & (4095)))))) & 0xffff);
                let code = ((((((runtime.readIndex((members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank")), ((((data) >>> (10))) & (1)))) << (10))) | (((data) & (1023))))) | 0);
                let color = ((((((data) >>> (11))) & (7))) | 0);
                (__L0 ?? runtime.memberCall(tileinfo, "set", 0, __L1))(0, code, color, 0);
                tileinfo.category = (((((~data)) >> (14))) & (3));
            }
            function method_get_alpha_tile_info(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_alpha_tilemap.basemem_read"], __L1 = __l["tileinfo.set"], __L2 = __l["set"];
                let data = (((__L0 ?? runtime.memberCall(members.m_alpha_tilemap, "basemem_read", 0, undefined))(tile_index)) & 0xffff);
                let code = ((((data) & (1023))) | 0);
                let color = ((((((data) >>> (13))) & (7))) | 0);
                (__L1 ?? runtime.memberCall(tileinfo, "set", 0, __L2))(2, code, color, 0);
            }
            function method_screen_update(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_mob.draw_async"], __L1 = __l["screen.priority"], __L2 = __l["priority"], __L3 = __l["priority_bitmap.fill"], __L4 = __l["fill"], __L5 = __l["m_playfield_tilemap.draw"], __L6 = __l["m_mob.bitmap"], __L7 = __l["m_mob.iterate_dirty_rects"], __L8 = __l["m_alpha_tilemap.draw"];
                let __t0, __t1, __t2, __t3, __t4, __t5;
                (__L0 ?? runtime.memberCall(members.m_mob, "draw_async", 0, undefined))(cliprect);
                let priority_bitmap = (__L1 ?? runtime.memberCall(screen, "priority", 0, __L2))();
                (__L3 ?? runtime.memberCall(priority_bitmap, "fill", 0, __L4))(0, cliprect);
                (__L5 ?? runtime.memberCall(members.m_playfield_tilemap, "draw", 0, undefined))(screen, bitmap, cliprect, 0, 0);
                (__L5 ?? runtime.memberCall(members.m_playfield_tilemap, "draw", 0, undefined))(screen, bitmap, cliprect, 1, 1);
                (__L5 ?? runtime.memberCall(members.m_playfield_tilemap, "draw", 0, undefined))(screen, bitmap, cliprect, 2, 2);
                (__L5 ?? runtime.memberCall(members.m_playfield_tilemap, "draw", 0, undefined))(screen, bitmap, cliprect, 3, 3);
                let mobitmap = (__L6 ?? runtime.memberCall(members.m_mob, "bitmap", 0, undefined))();
                (__L7 ?? runtime.memberCall(members.m_mob, "iterate_dirty_rects", 0, undefined))(cliprect, ((rect) => {
                    for (let y = (((__l["rect.top"] ?? runtime.memberCall(rect, "top", 0, __l["top"]))()) | 0); ((Number(y) <= Number((__l["rect.bottom"] ?? runtime.memberCall(rect, "bottom", 0, __l["bottom"]))())) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                        let mo = mobitmap["pix&"](y);
                        let pf = bitmap["pix&"](y);
                        let pri = priority_bitmap["pix&"](y);
                        for (let x = (((__l["rect.left"] ?? runtime.memberCall(rect, "left", 0, __l["left"]))()) | 0); ((Number(x) <= Number((__l["rect.right"] ?? runtime.memberCall(rect, "right", 0, __l["right"]))())) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                            if (((Number(runtime.readIndex(mo, x)) !== Number(65535)) ? 1 : 0)) {
                                let mopriority = ((__shr_screen_update(runtime, runtime.readIndex(mo, x), 12)) | 0);
                                if (((__add_screen_update(runtime, mopriority, runtime.readIndex(pri, x))) & (2))) {
                                    if (((((runtime.readIndex(pf, x)) & (8))) ? 0 : 1)) {
                                        runtime.writeIndex(pf, x, ((runtime.readIndex(mo, x)) & (4095)));
                                    }
                                }
                                else {
                                    runtime.writeIndex(pf, x, ((runtime.readIndex(mo, x)) & (4095)));
                                }
                            }
                        }
                    }
                }));
                (__L8 ?? runtime.memberCall(members.m_alpha_tilemap, "draw", 0, undefined))(screen, bitmap, cliprect, 0, 0);
                return 0;
            }
            function __add_screen_update(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_screen_update(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function method_vblank_int(runtime, state) {
                const members = runtime.members;
                if (state) {
                    members.m_video_int_state = ((((((members.m_interrupt_enable ?? runtime.member("m_interrupt_enable"))) >>> (3)) & 1)) ? 1 : 0);
                    (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
                }
            }
            function method_compute_log(runtime, value) {
                const members = runtime.members;
                let log = ((0) | 0);
                if ((((value) === (0)) ? 1 : 0)) {
                    return -1;
                }
                while (((((value) & (1))) ? 0 : 1)) {
                    log = ((((log) + (1))) | 0);
                    value = ((((value) >> (1))) | 0);
                }
                if ((((value) !== (1)) ? 1 : 0)) {
                    return -1;
                }
                return log;
            }
            function method_round_to_powerof2(runtime, value) {
                const members = runtime.members;
                let log = ((0) | 0);
                if ((((value) === (0)) ? 1 : 0)) {
                    return 1;
                }
                while (((((value = ((((value) >> (1))) | 0))) !== (0)) ? 1 : 0)) {
                    log = ((((log) + (1))) | 0);
                }
                return ((1) << (((log) + (1))));
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "bankselect_w": method_bankselect_w,
                "int0_ack_w": method_int0_ack_w,
                "update_interrupts": method_update_interrupts,
                "sound_reset_w": method_sound_reset_w,
                "sndrst_6502_w": method_sndrst_6502_w,
                "mixer_w": method_mixer_w,
                "coincount_w": method_coincount_w,
                "switch_6502_w": method_switch_6502_w,
                "scanline_int_ack_w": method_scanline_int_ack_w,
                "video_int_ack_w": method_video_int_ack_w,
                "int_enable_w": method_int_enable_w,
                "xscroll_w": method_xscroll_w,
                "yscroll_w": method_yscroll_w,
                "sound_r": method_sound_r,
                "spriteram_w": method_spriteram_w,
                "playfieldt_w": method_playfieldt_w,
                "playfieldb_w": method_playfieldb_w,
                "leta_r": method_leta_r,
                "sound_6502_r": method_sound_6502_r,
                "tms5220_w": method_tms5220_w,
                "tms5220_strobe_w": method_tms5220_strobe_w,
                "sound_6502_w": method_sound_6502_w,
                "sound_irq_ack_w": method_sound_irq_ack_w,
                "reset_yscroll_callback": method_reset_yscroll_callback,
                "sound_irq_gen": method_sound_irq_gen,
                "scanline_update": method_scanline_update,
                "get_playfield_tile_info": method_get_playfield_tile_info,
                "get_alpha_tile_info": method_get_alpha_tile_info,
                "screen_update": method_screen_update,
                "vblank_int": method_vblank_int,
                "compute_log": method_compute_log,
                "round_to_powerof2": method_round_to_powerof2
            };
            return __methodTable;
        })();
        return {
            "atarisy2_state.bankselect_w": methods["bankselect_w"],
            "atarisy2_state.int0_ack_w": methods["int0_ack_w"],
            "atarisy2_state.update_interrupts": methods["update_interrupts"],
            "atarisy2_state.sound_reset_w": methods["sound_reset_w"],
            "atarisy2_state.sndrst_6502_w": methods["sndrst_6502_w"],
            "atarisy2_state.mixer_w": methods["mixer_w"],
            "atarisy2_state.coincount_w": methods["coincount_w"],
            "atarisy2_state.switch_6502_w": methods["switch_6502_w"],
            "atarisy2_state.scanline_int_ack_w": methods["scanline_int_ack_w"],
            "atarisy2_state.video_int_ack_w": methods["video_int_ack_w"],
            "atarisy2_state.int_enable_w": methods["int_enable_w"],
            "atarisy2_state.xscroll_w": methods["xscroll_w"],
            "atarisy2_state.yscroll_w": methods["yscroll_w"],
            "atarisy2_state.sound_r": methods["sound_r"],
            "atarisy2_state.spriteram_w": methods["spriteram_w"],
            "atarisy2_state.playfieldt_w": methods["playfieldt_w"],
            "atarisy2_state.playfieldb_w": methods["playfieldb_w"],
            "atarisy2_state.leta_r": methods["leta_r"],
            "atarisy2_state.sound_6502_r": methods["sound_6502_r"],
            "atarisy2_state.tms5220_w": methods["tms5220_w"],
            "atarisy2_state.tms5220_strobe_w": methods["tms5220_strobe_w"],
            "atarisy2_state.sound_6502_w": methods["sound_6502_w"],
            "atarisy2_state.sound_irq_ack_w": methods["sound_irq_ack_w"],
            "atarisy2_state.reset_yscroll_callback": methods["reset_yscroll_callback"],
            "atarisy2_state.sound_irq_gen": methods["sound_irq_gen"],
            "atarisy2_state.scanline_update": methods["scanline_update"],
            "atarisy2_state.get_playfield_tile_info": methods["get_playfield_tile_info"],
            "atarisy2_state.get_alpha_tile_info": methods["get_alpha_tile_info"],
            "atarisy2_state.screen_update": methods["screen_update"],
            "atarisy2_state.vblank_int": methods["vblank_int"],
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
            function method_bankselect_w(runtime, offset, data) {
                const members = runtime.members;
                data = ((data) & 0xffff);
                const h_m_rombank = members.m_rombank ?? runtime.member("m_rombank");
                let banknumber = ((((((((data) >>> (10))) & (63))) ^ (3))) & 0xff);
                banknumber = ((((((banknumber) >>> (5)) & 1) << 5 | (((banknumber) >>> (4)) & 1) << 4 | (((banknumber) >>> (1)) & 1) << 3 | (((banknumber) >>> (0)) & 1) << 2 | (((banknumber) >>> (3)) & 1) << 1 | (((banknumber) >>> (2)) & 1) << 0)) & 0xff);
                runtime.memberCall(runtime.readIndex(h_m_rombank, offset), "set_entry", 0, undefined)(banknumber);
            }
            function method_int0_ack_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_p2portrd_state = ((0) ? 1 : 0);
                (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
            }
            function method_update_interrupts(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                if ((members.m_video_int_state ?? runtime.member("m_video_int_state"))) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(3, 1);
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(3, 0);
                }
                if ((members.m_scanline_int_state ?? runtime.member("m_scanline_int_state"))) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(2, 1);
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(2, 0);
                }
                if ((members.m_p2portwr_state ?? runtime.member("m_p2portwr_state"))) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(1, 1);
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(1, 0);
                }
                if ((members.m_p2portrd_state ?? runtime.member("m_p2portrd_state"))) {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(0, 1);
                }
                else {
                    (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(0, 0);
                }
            }
            function method_sound_reset_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_audiocpu.set_input_line"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_audiocpu, "set_input_line", 0, undefined))(-2, (((((data) >>> (0)) & 1)) ? (1) : (0)));
                (runtime.overrides["sndrst_6502_w"] ? runtime.overrides["sndrst_6502_w"](0) : method_sndrst_6502_w(runtime, 0));
                (runtime.overrides["coincount_w"] ? runtime.overrides["coincount_w"](0) : method_coincount_w(runtime, 0));
                (runtime.overrides["switch_6502_w"] ? runtime.overrides["switch_6502_w"](0) : method_switch_6502_w(runtime, 0));
            }
            function method_sndrst_6502_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ym2151.reset_w"], __L1 = __l["m_tms5220.found"], __L2 = __l["m_tms5220.reset"];
                let __t0, __t1, __t2;
                data = ((data) & 0xff);
                if (((Number((((data) >>> (0)) & 1)) === Number((members.m_sound_reset_state ?? runtime.member("m_sound_reset_state")))) ? 1 : 0)) {
                    return;
                }
                members.m_sound_reset_state = (((((data) >>> (0)) & 1)) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_ym2151, "reset_w", 0, undefined))((members.m_sound_reset_state ?? runtime.member("m_sound_reset_state")));
                if (((((__t0 = (members.m_sound_reset_state ?? runtime.member("m_sound_reset_state"))) == null ? 0 : Number(__t0)) === 0) ? 1 : 0)) {
                    return;
                }
                if ((__L1 ?? runtime.memberCall(members.m_tms5220, "found", 0, undefined))()) {
                    (__L2 ?? runtime.memberCall(members.m_tms5220, "reset", 0, undefined))();
                }
                (runtime.overrides["mixer_w"] ? runtime.overrides["mixer_w"](0) : method_mixer_w(runtime, 0));
            }
            function method_mixer_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_ym2151.set_output_gain"], __L1 = __l["m_pokey[0].set_output_gain"], __L2 = __l["set_output_gain"], __L3 = __l["m_pokey[1].set_output_gain"], __L4 = __l["m_tms5220.found"], __L5 = __l["m_tms5220.set_output_gain"];
                let __t0;
                data = ((data) & 0xff);
                const h_m_pokey = members.m_pokey ?? runtime.member("m_pokey");
                let rtop = ((1) / (((((1) / (100))) + (((1) / (100))))));
                let rbott = 0;
                if (((((~data)) >>> (0)) & 1)) {
                    rbott = ((rbott) + (((1) / (100))));
                }
                if (((((~data)) >>> (1)) & 1)) {
                    rbott = ((rbott) + (((1) / (47))));
                }
                if (((((~data)) >>> (2)) & 1)) {
                    rbott = ((rbott) + (((1) / (22))));
                }
                let gain = (((((rbott) === (0)) ? 1 : 0)) ? (1) : (((((1) / (rbott))) / (((rtop) + (((1) / (rbott))))))));
                (__L0 ?? runtime.memberCall(members.m_ym2151, "set_output_gain", 0, undefined))(65535, gain);
                rtop = ((1) / (((((1) / (100))) + (((1) / (100))))));
                rbott = 0;
                if (((((~data)) >>> (3)) & 1)) {
                    rbott = ((rbott) + (((1) / (47))));
                }
                if (((((~data)) >>> (4)) & 1)) {
                    rbott = ((rbott) + (((1) / (22))));
                }
                gain = (((((rbott) === (0)) ? 1 : 0)) ? (1) : (((((1) / (rbott))) / (((rtop) + (((1) / (rbott))))))));
                (__L1 ?? runtime.memberCall(runtime.readIndex(h_m_pokey, 0), "set_output_gain", 0, __L2))(65535, gain);
                (__L3 ?? runtime.memberCall(runtime.readIndex(h_m_pokey, 1), "set_output_gain", 0, __L2))(65535, gain);
                if ((__L4 ?? runtime.memberCall(members.m_tms5220, "found", 0, undefined))()) {
                    rtop = ((1) / (((((1) / (100))) + (((1) / (100))))));
                    rbott = 0;
                    if (((((~data)) >>> (5)) & 1)) {
                        rbott = ((rbott) + (((1) / (100))));
                    }
                    if (((((~data)) >>> (6)) & 1)) {
                        rbott = ((rbott) + (((1) / (47))));
                    }
                    if (((((~data)) >>> (7)) & 1)) {
                        rbott = ((rbott) + (((1) / (22))));
                    }
                    gain = (((((rbott) === (0)) ? 1 : 0)) ? (1) : (((((1) / (rbott))) / (((rtop) + (((1) / (rbott))))))));
                    (__L5 ?? runtime.memberCall(members.m_tms5220, "set_output_gain", 0, undefined))(65535, gain);
                }
            }
            function method_coincount_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
            }
            function method_switch_6502_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_tms5220.found"], __L1 = __l["m_tms5220.set_unscaled_clock"];
                let __t0;
                data = ((data) & 0xff);
                runtime.writeIndex(runtime.writableMember("m_leds"), 0, (((data) >>> (2)) & 1));
                runtime.writeIndex(runtime.writableMember("m_leds"), 1, (((data) >>> (3)) & 1));
                if ((__L0 ?? runtime.memberCall(members.m_tms5220, "found", 0, undefined))()) {
                    let divider = ((((16) - (((12) | ((((data) >>> (5)) & 1)))))) | 0);
                    (__L1 ?? runtime.memberCall(members.m_tms5220, "set_unscaled_clock", 0, undefined))(runtime.divide(runtime.divide(runtime.divide(20000000, 4), divider), 2));
                }
            }
            function method_scanline_int_ack_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_scanline_int_state = ((0) ? 1 : 0);
                (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
            }
            function method_video_int_ack_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                members.m_video_int_state = ((0) ? 1 : 0);
                (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
            }
            function method_int_enable_w(runtime, data) {
                const members = runtime.members;
                data = ((data) & 0xff);
                runtime.synchronize("delayed_int_enable_w", data);
            }
            function method_xscroll_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"], __L2 = __l["m_playfield_tilemap.set_scrollx"], __L3 = __l["m_playfield_tilemap.mark_all_dirty"];
                let __t0, __t1;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_xscroll = members.m_xscroll ?? runtime.member("m_xscroll");
                let oldscroll = ((__deref_xscroll_w(runtime, h_m_xscroll)) & 0xffff);
                let newscroll = ((oldscroll) & 0xffff);
                runtime.combineData(({ generatedPointer: true, target: ({ generatedLValue: true, get: () => newscroll, set: (value) => { newscroll = ((value) & 0xffff); } }), offset: 0 }), data, mem_mask);
                if ((((newscroll) !== (oldscroll)) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                (__L2 ?? runtime.memberCall(members.m_playfield_tilemap, "set_scrollx", 0, undefined))(0, ((newscroll) >>> (6)));
                if (((Number(runtime.readIndex((members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank")), 0)) !== Number(((newscroll) & (15)))) ? 1 : 0)) {
                    runtime.writeIndex(runtime.writableMember("m_playfield_tile_bank"), 0, ((newscroll) & (15)));
                    (__L3 ?? runtime.memberCall(members.m_playfield_tilemap, "mark_all_dirty", 0, undefined))();
                }
                __store_xscroll_w(runtime, h_m_xscroll, newscroll);
            }
            function __store_xscroll_w(runtime, p, v) {
                if (typeof v === 'number' && p !== null && typeof p === 'object' && p.generatedPointer === true &&
                    p.target === undefined && p.offset === 0 && p.path !== undefined) {
                    const lane = p.path[cppUnionLane];
                    if (lane) {
                        lane.lane[lane.index] = v;
                        return v;
                    }
                }
                return runtime.pointerStore(p, v);
            }
            function __deref_xscroll_w(runtime, p) {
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
            function method_yscroll_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"], __L2 = __l["m_playfield_tilemap.set_scrolly"], __L3 = __l["m_screen.time_until_pos"], __L4 = __l["m_yscroll_reset_timer.adjust"], __L5 = __l["adjust"], __L6 = __l["m_playfield_tilemap.mark_all_dirty"];
                let __t0, __t1, __t2;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_yscroll = members.m_yscroll ?? runtime.member("m_yscroll");
                let oldscroll = ((__deref_yscroll_w(runtime, h_m_yscroll)) & 0xffff);
                let newscroll = ((oldscroll) & 0xffff);
                runtime.combineData(({ generatedPointer: true, target: ({ generatedLValue: true, get: () => newscroll, set: (value) => { newscroll = ((value) & 0xffff); } }), offset: 0 }), data, mem_mask);
                if ((((newscroll) !== (oldscroll)) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                if (((((newscroll) & (16))) ? 0 : 1)) {
                    (__L2 ?? runtime.memberCall(members.m_playfield_tilemap, "set_scrolly", 0, undefined))(0, ((((newscroll) >>> (6))) - ((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))())));
                }
                else {
                    (__L4 ?? runtime.memberCall(members.m_yscroll_reset_timer, "adjust", 0, __L5))((__L3 ?? runtime.memberCall(members.m_screen, "time_until_pos", 0, undefined))(0), ((newscroll) >>> (6)));
                }
                if (((Number(runtime.readIndex((members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank")), 1)) !== Number(((newscroll) & (15)))) ? 1 : 0)) {
                    runtime.writeIndex(runtime.writableMember("m_playfield_tile_bank"), 1, ((newscroll) & (15)));
                    (__L6 ?? runtime.memberCall(members.m_playfield_tilemap, "mark_all_dirty", 0, undefined))();
                }
                __store_yscroll_w(runtime, h_m_yscroll, newscroll);
            }
            function __store_yscroll_w(runtime, p, v) {
                if (typeof v === 'number' && p !== null && typeof p === 'object' && p.generatedPointer === true &&
                    p.target === undefined && p.offset === 0 && p.path !== undefined) {
                    const lane = p.path[cppUnionLane];
                    if (lane) {
                        lane.lane[lane.index] = v;
                        return v;
                    }
                }
                return runtime.pointerStore(p, v);
            }
            function __deref_yscroll_w(runtime, p) {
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
            function method_sound_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_mainlatch.read"];
                let __t0;
                if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                    members.m_p2portwr_state = ((0) ? 1 : 0);
                    (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
                }
                return (((__L2 ?? runtime.memberCall(members.m_mainlatch, "read", 0, undefined))()) | (65280));
            }
            function method_spriteram_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"], __L2 = __l["m_mob.spriteram"];
                let __t0, __t1;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                if ((((offset) === (3)) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                runtime.combineData(__addr_spriteram_w(runtime, (__L2 ?? runtime.memberCall(members.m_mob, "spriteram", 0, undefined))(), offset), data, mem_mask);
            }
            function __addr_spriteram_w(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_playfieldt_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_playfield_tilemap.mark_tile_dirty"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_playfieldt = members.m_playfieldt ?? runtime.member("m_playfieldt");
                runtime.combineData(__addr_playfieldt_w(runtime, h_m_playfieldt, offset), data, mem_mask);
                (__L0 ?? runtime.memberCall(members.m_playfield_tilemap, "mark_tile_dirty", 0, undefined))(offset);
            }
            function __addr_playfieldt_w(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_playfieldb_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_playfield_tilemap.mark_tile_dirty"];
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_playfieldb = members.m_playfieldb ?? runtime.member("m_playfieldb");
                runtime.combineData(__addr_playfieldb_w(runtime, h_m_playfieldb, offset), data, mem_mask);
                (__L0 ?? runtime.memberCall(members.m_playfield_tilemap, "mark_tile_dirty", 0, undefined))(((offset) + (4096)));
            }
            function __addr_playfieldb_w(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function method_leta_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_io_select.read"], __L1 = __l["read"], __L2 = __l["m_io_fake_joy_x.read"], __L3 = __l["m_io_fake_joy_y.read"], __L4 = __l["RADIAN_TO_DEGREE"], __L5 = __l["m_io_fake_spinner.read"];
                let __t0, __t1, __t2, __t3, __t4;
                const h_m_io_leta = members.m_io_leta ?? runtime.member("m_io_leta");
                if (((((((offset) <= (1)) ? 1 : 0)) && (((Number((members.m_pedal_count ?? runtime.member("m_pedal_count"))) === Number(-1)) ? 1 : 0))) ? 1 : 0)) {
                    switch ((__L0 ?? runtime.memberCall(members.m_io_select, "read", 0, __L1))()) {
                        case 0:
                            {
                                break;
                            }
                        case 1:
                            {
                                let analogx = ((runtime.subtract((__L2 ?? runtime.memberCall(members.m_io_fake_joy_x, "read", 0, __L1))(), 128)) | 0);
                                let analogy = ((runtime.subtract((__L3 ?? runtime.memberCall(members.m_io_fake_joy_y, "read", 0, __L1))(), 128)) | 0);
                                let angle = (members.m_joy_last_angle ?? runtime.member("m_joy_last_angle"));
                                if (((((((((((((analogx) < (-32)) ? 1 : 0)) || ((((analogx) > (32)) ? 1 : 0))) ? 1 : 0)) || ((((analogy) < (-32)) ? 1 : 0))) ? 1 : 0)) || ((((analogy) > (32)) ? 1 : 0))) ? 1 : 0)) {
                                    angle = (__L4 ? __L4(Math.atan2(Number(analogx), Number(analogy))) : runtime.macro("RADIAN_TO_DEGREE", Math.atan2(Number(analogx), Number(analogy))));
                                }
                                if ((((((Number((members.m_joy_last_angle ?? runtime.member("m_joy_last_angle"))) < Number(-90)) ? 1 : 0)) && ((((angle) > (90)) ? 1 : 0))) ? 1 : 0)) {
                                    members.m_joy_rotations = ((((members.m_joy_rotations) - (1))) | 0);
                                }
                                else {
                                    if ((((((Number((members.m_joy_last_angle ?? runtime.member("m_joy_last_angle"))) > Number(90)) ? 1 : 0)) && ((((angle) < (-90)) ? 1 : 0))) ? 1 : 0)) {
                                        members.m_joy_rotations = ((((members.m_joy_rotations) + (1))) | 0);
                                    }
                                }
                                members.m_joy_last_angle = angle;
                                if ((((offset) === (0)) ? 1 : 0)) {
                                    return ((((((((angle) >= ((-5))) ? 1 : 0)) && ((((angle) <= (5)) ? 1 : 0))) ? 1 : 0)) ? (255) : (0));
                                }
                                else {
                                    return (((((((members.m_joy_rotations ?? runtime.member("m_joy_rotations"))) * (144))) + (((((((angle) * (144))) / (360))) | 0)))) & (255));
                                }
                            }
                        case 2:
                            {
                                let diff = ((0) | 0);
                                let temp = ((0) >>> 0);
                                let rotate_count = (((((__L5 ?? runtime.memberCall(members.m_io_fake_spinner, "read", 0, __L1))()) & (65535))) >>> 0);
                                if (((Number(rotate_count) !== Number((members.m_spin_last_rotate_count ?? runtime.member("m_spin_last_rotate_count")))) ? 1 : 0)) {
                                    if ((((((Number((members.m_spin_last_rotate_count ?? runtime.member("m_spin_last_rotate_count"))) > Number(49152)) ? 1 : 0)) && ((((rotate_count) < (1023)) ? 1 : 0))) ? 1 : 0)) {
                                        temp = ((((65535) - ((members.m_spin_last_rotate_count ?? runtime.member("m_spin_last_rotate_count"))))) >>> 0);
                                        diff = ((((((rotate_count) + (temp))) + (1))) | 0);
                                    }
                                    else {
                                        if (((((((rotate_count) > (49152)) ? 1 : 0)) && (((Number((members.m_spin_last_rotate_count ?? runtime.member("m_spin_last_rotate_count"))) < Number(1023)) ? 1 : 0))) ? 1 : 0)) {
                                            temp = ((((65535) - (rotate_count))) >>> 0);
                                            diff = (((((((members.m_spin_last_rotate_count ?? runtime.member("m_spin_last_rotate_count"))) - (temp))) - (1))) | 0);
                                        }
                                        else {
                                            temp = ((((rotate_count) - ((members.m_spin_last_rotate_count ?? runtime.member("m_spin_last_rotate_count"))))) >>> 0);
                                            diff = ((temp) | 0);
                                        }
                                    }
                                    members.m_spin_last_rotate_count = ((rotate_count) >>> 0);
                                    if ((((diff) < (0)) ? 1 : 0)) {
                                        for (let i = ((0) | 0); (((i) > (diff)) ? 1 : 0); i = ((((i) - (1))) | 0)) {
                                            members.m_spin_pos = ((((members.m_spin_pos) - (1))) | 0);
                                            if (((Number((members.m_spin_pos ?? runtime.member("m_spin_pos"))) < Number(0)) ? 1 : 0)) {
                                                members.m_spin_pos = ((143) | 0);
                                            }
                                            else {
                                                switch ((members.m_spin_pos ?? runtime.member("m_spin_pos"))) {
                                                    case 2:
                                                    case 3:
                                                    case 141:
                                                    case 142:
                                                        {
                                                            members.m_spin_center_count = ((((members.m_spin_center_count) - (1))) >>> 0);
                                                        }
                                                }
                                            }
                                        }
                                    }
                                    else {
                                        for (let i = ((0) | 0); (((i) < (diff)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                                            members.m_spin_pos = ((((members.m_spin_pos) + (1))) | 0);
                                            if (((Number((members.m_spin_pos ?? runtime.member("m_spin_pos"))) > Number(143)) ? 1 : 0)) {
                                                members.m_spin_pos = ((0) | 0);
                                            }
                                            else {
                                                switch ((members.m_spin_pos ?? runtime.member("m_spin_pos"))) {
                                                    case 2:
                                                    case 3:
                                                    case 141:
                                                    case 142:
                                                        {
                                                            members.m_spin_center_count = ((((members.m_spin_center_count) + (1))) >>> 0);
                                                        }
                                                }
                                            }
                                        }
                                    }
                                }
                                if ((((offset) === (0)) ? 1 : 0)) {
                                    return (((members.m_spin_center_count ?? runtime.member("m_spin_center_count"))) & (255));
                                }
                                else {
                                    return ((rotate_count) & (255));
                                }
                            }
                        default:
                            {
                                0;
                                return 255;
                            }
                    }
                }
                return (__t4 = __deref_leta_r(runtime, runtime.readIndex(h_m_io_leta, offset)), typeof __t4.read === 'function' ? (__t4.read() ?? 0) : runtime.container(runtime.readIndex(h_m_io_leta, offset), "read"));
            }
            function __deref_leta_r(runtime, p) {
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
            function method_sound_6502_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["machine"], __L1 = __l["machine().side_effects_disabled"], __L2 = __l["m_soundlatch.read"];
                let __t0;
                if (((((__L1 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                    members.m_p2portrd_state = ((((((members.m_interrupt_enable ?? runtime.member("m_interrupt_enable"))) >>> (0)) & 1)) ? 1 : 0);
                    (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
                }
                return (__L2 ?? runtime.memberCall(members.m_soundlatch, "read", 0, undefined))();
            }
            function method_tms5220_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_tms5220.found"], __L1 = __l["m_tms5220.data_w"];
                let __t0;
                data = ((data) & 0xff);
                if ((__L0 ?? runtime.memberCall(members.m_tms5220, "found", 0, undefined))()) {
                    (__L1 ?? runtime.memberCall(members.m_tms5220, "data_w", 0, undefined))(data);
                }
            }
            function method_tms5220_strobe_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_tms5220.found"], __L1 = __l["m_tms5220.wsq_w"];
                let __t0;
                data = ((data) & 0xff);
                if ((__L0 ?? runtime.memberCall(members.m_tms5220, "found", 0, undefined))()) {
                    (__L1 ?? runtime.memberCall(members.m_tms5220, "wsq_w", 0, undefined))(((1) - (((offset) & (1)))));
                }
            }
            function method_sound_6502_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_mainlatch.write"];
                data = ((data) & 0xff);
                members.m_p2portwr_state = ((((((members.m_interrupt_enable ?? runtime.member("m_interrupt_enable"))) >>> (1)) & 1)) ? 1 : 0);
                (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
                (__L0 ?? runtime.memberCall(members.m_mainlatch, "write", 0, undefined))(data);
            }
            function method_sound_irq_ack_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_audiocpu.set_input_line"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_audiocpu, "set_input_line", 0, undefined))(0, 0);
            }
            function method_vblank_int(runtime, state) {
                const members = runtime.members;
                if (state) {
                    members.m_video_int_state = ((((((members.m_interrupt_enable ?? runtime.member("m_interrupt_enable"))) >>> (3)) & 1)) ? 1 : 0);
                    (runtime.overrides["update_interrupts"] ? runtime.overrides["update_interrupts"]() : method_update_interrupts(runtime));
                }
            }
            function method_compute_log(runtime, value) {
                const members = runtime.members;
                let log = ((0) | 0);
                if ((((value) === (0)) ? 1 : 0)) {
                    return -1;
                }
                while (((((value) & (1))) ? 0 : 1)) {
                    log = ((((log) + (1))) | 0);
                    value = ((((value) >> (1))) | 0);
                }
                if ((((value) !== (1)) ? 1 : 0)) {
                    return -1;
                }
                return log;
            }
            function method_round_to_powerof2(runtime, value) {
                const members = runtime.members;
                let log = ((0) | 0);
                if ((((value) === (0)) ? 1 : 0)) {
                    return 1;
                }
                while (((((value = ((((value) >> (1))) | 0))) !== (0)) ? 1 : 0)) {
                    log = ((((log) + (1))) | 0);
                }
                return ((1) << (((log) + (1))));
            }
            // CALL_METHOD's direct targets: each emitted method by its name.
            const __methodTable = {
                "bankselect_w": method_bankselect_w,
                "int0_ack_w": method_int0_ack_w,
                "update_interrupts": method_update_interrupts,
                "sound_reset_w": method_sound_reset_w,
                "sndrst_6502_w": method_sndrst_6502_w,
                "mixer_w": method_mixer_w,
                "coincount_w": method_coincount_w,
                "switch_6502_w": method_switch_6502_w,
                "scanline_int_ack_w": method_scanline_int_ack_w,
                "video_int_ack_w": method_video_int_ack_w,
                "int_enable_w": method_int_enable_w,
                "xscroll_w": method_xscroll_w,
                "yscroll_w": method_yscroll_w,
                "sound_r": method_sound_r,
                "spriteram_w": method_spriteram_w,
                "playfieldt_w": method_playfieldt_w,
                "playfieldb_w": method_playfieldb_w,
                "leta_r": method_leta_r,
                "sound_6502_r": method_sound_6502_r,
                "tms5220_w": method_tms5220_w,
                "tms5220_strobe_w": method_tms5220_strobe_w,
                "sound_6502_w": method_sound_6502_w,
                "sound_irq_ack_w": method_sound_irq_ack_w,
                "vblank_int": method_vblank_int,
                "compute_log": method_compute_log,
                "round_to_powerof2": method_round_to_powerof2
            };
            return __methodTable;
        })();
        return {
            "atari_motion_objects_device.compute_log": methods["compute_log"],
            "atari_motion_objects_device.round_to_powerof2": methods["round_to_powerof2"],
        };
    })(),
};
// The host call names those handlers reach, resolved once into a fast table.
defined.compiledHandlerLinks = ["RADIAN_TO_DEGREE", "adjust", "bottom", "fill", "left", "m_alpha_tilemap.basemem_read", "m_alpha_tilemap.draw", "m_audiocpu.set_input_line", "m_io_fake_joy_x.read", "m_io_fake_joy_y.read", "m_io_fake_spinner.read", "m_io_select.read", "m_maincpu.set_input_line", "m_mainlatch.read", "m_mainlatch.write", "m_mob.bitmap", "m_mob.draw_async", "m_mob.iterate_dirty_rects", "m_mob.spriteram", "m_playfield_tilemap.draw", "m_playfield_tilemap.mark_all_dirty", "m_playfield_tilemap.mark_tile_dirty", "m_playfield_tilemap.set_scrollx", "m_playfield_tilemap.set_scrolly", "m_pokey[0].set_output_gain", "m_pokey[1].set_output_gain", "m_screen.height", "m_screen.time_until_pos", "m_screen.update_partial", "m_screen.vpos", "m_soundlatch.read", "m_tms5220.data_w", "m_tms5220.found", "m_tms5220.reset", "m_tms5220.set_output_gain", "m_tms5220.set_unscaled_clock", "m_tms5220.wsq_w", "m_ym2151.reset_w", "m_ym2151.set_output_gain", "m_yscroll_reset_timer.adjust", "machine", "machine().side_effects_disabled", "priority", "priority_bitmap.fill", "read", "rect.bottom", "rect.left", "rect.right", "rect.top", "right", "screen.priority", "set", "set_output_gain", "tileinfo.set", "top"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
