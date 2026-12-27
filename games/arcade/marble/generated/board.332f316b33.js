// GENERATED executable machine composition from src/mame/atari/atarisy1.cpp; do not edit.
import { decodeBoardIr } from '../../../../runtime/ir/decode.js';
import { createGeneratedBoard } from '../../../../runtime/core/generated-board.js';
import boardData from './board.json' with { type: 'json' };
// Decoded, not asserted: a stale or hand-edited artifact fails here, naming the
// field and its MAME source line, instead of crashing deep inside execution.
const defined = decodeBoardIr(boardData, 'marble');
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
            function method_int3state_r(runtime) {
                const members = runtime.members;
                return (((members.m_scanline_int_state ?? runtime.member("m_scanline_int_state"))) ? (128) : (0));
            }
            function method_xscroll_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"], __L2 = __l["m_playfield_tilemap.set_scrollx"];
                let __t0;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_xscroll = members.m_xscroll ?? runtime.member("m_xscroll");
                let oldscroll = ((__deref_xscroll_w(runtime, h_m_xscroll)) & 0xffff);
                let newscroll = ((oldscroll) & 0xffff);
                runtime.combineData(({ generatedPointer: true, target: ({ generatedLValue: true, get: () => newscroll, set: (value) => { newscroll = ((value) & 0xffff); } }), offset: 0 }), data, mem_mask);
                if ((((oldscroll) !== (newscroll)) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                (__L2 ?? runtime.memberCall(members.m_playfield_tilemap, "set_scrollx", 0, undefined))(0, newscroll);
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
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"], __L2 = __l["m_screen.visible_area"], __L3 = __l["m_playfield_tilemap.set_scrolly"], __L4 = __l["m_screen.time_until_pos"], __L5 = __l["m_yscroll_reset_timer.adjust"];
                let __t0, __t1, __t2;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                let oldscroll = ((__deref_yscroll_w(runtime, (members.m_yscroll ?? runtime.member("m_yscroll")))) & 0xffff);
                let newscroll = ((oldscroll) & 0xffff);
                let scanline = (((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))()) | 0);
                runtime.combineData(({ generatedPointer: true, target: ({ generatedLValue: true, get: () => newscroll, set: (value) => { newscroll = ((value) & 0xffff); } }), offset: 0 }), data, mem_mask);
                (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))(scanline);
                let adjusted_scroll = ((newscroll) | 0);
                if (((Number(scanline) <= Number((__t2 = __deref_yscroll_w(runtime, (__L2 ?? runtime.memberCall(members.m_screen, "visible_area", 0, undefined))()), typeof __t2.bottom === 'function' ? (__t2.bottom() ?? 0) : runtime.container((__L2 ?? runtime.memberCall(members.m_screen, "visible_area", 0, undefined))(), "bottom")))) ? 1 : 0)) {
                    adjusted_scroll = ((((adjusted_scroll) - (((scanline) + (1))))) | 0);
                }
                (__L3 ?? runtime.memberCall(members.m_playfield_tilemap, "set_scrolly", 0, undefined))(0, adjusted_scroll);
                (__L5 ?? runtime.memberCall(members.m_yscroll_reset_timer, "adjust", 0, undefined))((__L4 ?? runtime.memberCall(members.m_screen, "time_until_pos", 0, undefined))(0), newscroll);
                __store_yscroll_w(runtime, (members.m_yscroll ?? runtime.member("m_yscroll")), newscroll);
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
            function method_priority_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"];
                let __t0;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                let oldpens = (((members.m_playfield_priority_pens ?? runtime.member("m_playfield_priority_pens"))) & 0xffff);
                let newpens = ((oldpens) & 0xffff);
                runtime.combineData(({ generatedPointer: true, target: ({ generatedLValue: true, get: () => newpens, set: (value) => { newpens = ((value) & 0xffff); } }), offset: 0 }), data, mem_mask);
                if ((((oldpens) !== (newpens)) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                members.m_playfield_priority_pens = ((newpens) & 0xffff);
            }
            function method_bankselect_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_outlatch.clear_w"], __L2 = __l["m_audiocpu.set_input_line"], __L3 = __l["m_mainlatch.acknowledge_w"], __L4 = __l["m_via.found"], __L5 = __l["found"], __L6 = __l["m_via.reset"], __L7 = __l["reset"], __L8 = __l["m_screen.update_partial"], __L9 = __l["m_mob.set_bank"], __L10 = __l["m_playfield_tilemap.mark_all_dirty"];
                let __t0, __t1, __t2, __t3, __t4;
                data = ((data) & 0xff);
                let oldselect = (((members.m_bankselect ?? runtime.member("m_bankselect"))) & 0xff);
                let newselect = ((data) & 0xff);
                let scanline = (((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))()) | 0);
                let diff = ((((oldselect) ^ (newselect))) & 0xff);
                if ((((diff) >>> (7)) & 1)) {
                    (__L1 ?? runtime.memberCall(members.m_outlatch, "clear_w", 0, undefined))((((newselect) >>> (7)) & 1));
                    (__L2 ?? runtime.memberCall(members.m_audiocpu, "set_input_line", 0, undefined))(-2, (((((newselect) >>> (7)) & 1)) ? (0) : (1)));
                    if ((((((newselect) >>> (7)) & 1)) ? 0 : 1)) {
                        (__L3 ?? runtime.memberCall(members.m_mainlatch, "acknowledge_w", 0, undefined))();
                        if ((__L4 ?? runtime.memberCall(members.m_via, "found", 0, __L5))()) {
                            (__L6 ?? runtime.memberCall(members.m_via, "reset", 0, __L7))();
                        }
                    }
                }
                if (((diff) & (60))) {
                    (__L8 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))(scanline);
                }
                (__L9 ?? runtime.memberCall(members.m_mob, "set_bank", 0, undefined))(((((newselect) >>> (3))) & (7)));
                (runtime.overrides["update_timers"] ? runtime.overrides["update_timers"](scanline) : method_update_timers(runtime, scanline));
                if ((((diff) >>> (2)) & 1)) {
                    members.m_playfield_tile_bank = (((((newselect) >>> (2)) & 1)) & 0xff);
                    (__L10 ?? runtime.memberCall(members.m_playfield_tilemap, "mark_all_dirty", 0, undefined))();
                }
                members.m_bankselect = ((newselect) & 0xff);
            }
            function method_update_timers(runtime, scanline) {
                const members = runtime.members;
            }
            function method_video_int_ack_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(4, 0);
            }
            function method_spriteram_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_mob.bank"], __L1 = __l["m_mob.spriteram"], __L2 = __l["m_screen.vpos"], __L3 = __l["m_screen.update_partial"];
                let __t0, __t1, __t2, __t3, __t4, __t5;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                let active_bank = (((__L0 ?? runtime.memberCall(members.m_mob, "bank", 0, undefined))()) | 0);
                let spriteram = (__L1 ?? runtime.memberCall(members.m_mob, "spriteram", 0, undefined))();
                let spriteram$s = undefined, spriteram$o = 0;
                if (ArrayBuffer.isView(spriteram) || Array.isArray(spriteram))
                    spriteram$s = spriteram;
                else if (spriteram !== null && typeof spriteram === 'object' && spriteram.generatedPointer === true && spriteram.path === undefined && spriteram.target === undefined && (ArrayBuffer.isView(spriteram.source) || Array.isArray(spriteram.source))) {
                    spriteram$s = spriteram.source;
                    spriteram$o = spriteram.offset;
                }
                let oldword = (((spriteram$s !== undefined ? (spriteram$s[spriteram$o + (offset)] ?? 0) : runtime.readIndex(spriteram, offset))) | 0);
                let newword = ((oldword) | 0);
                runtime.combineData(({ generatedPointer: true, target: ({ generatedLValue: true, get: () => newword, set: (value) => { newword = ((value) | 0); } }), offset: 0 }), data, mem_mask);
                if (((((((oldword) !== (newword)) ? 1 : 0)) && ((((((offset) >>> (8))) === (active_bank)) ? 1 : 0))) ? 1 : 0)) {
                    if ((((((((((((offset) & (192))) === (0)) ? 1 : 0)) && (((Number((spriteram$s !== undefined ? (spriteram$s[spriteram$o + (((offset) | (64)))] ?? 0) : runtime.readIndex(spriteram, ((offset) | (64))))) === Number(65535)) ? 1 : 0))) ? 1 : 0)) || (((((((((offset) & (192))) === (64)) ? 1 : 0)) && (((((((newword) === (65535)) ? 1 : 0)) || ((((oldword) === (65535)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                        ((__t2 = data), spriteram$s !== undefined && typeof __t2 === 'number' ? (spriteram$s[spriteram$o + (offset)] = __t2) : runtime.writeIndex(spriteram, offset, __t2));
                        (runtime.overrides["update_timers"] ? runtime.overrides["update_timers"]((__L2 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))()) : method_update_timers(runtime, (__L2 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))()));
                    }
                    else {
                        (__L3 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))(__add_spriteram_w(runtime, (__L2 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))(), 2));
                    }
                }
                ((__t5 = data), spriteram$s !== undefined && typeof __t5 === 'number' ? (spriteram$s[spriteram$o + (offset)] = __t5) : runtime.writeIndex(spriteram, offset, __t5));
            }
            function __add_spriteram_w(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_trakball_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"];
                let __t0, __t1, __t2, __t3, __t4;
                let result = ((255) | 0);
                if (((Number((members.m_trackball_type ?? runtime.member("m_trackball_type"))) === Number(1)) ? 1 : 0)) {
                    let player = ((((((offset) >>> (1))) & (1))) | 0);
                    let which = ((((offset) & (1))) | 0);
                    if ((((which) === (0)) ? 1 : 0)) {
                        let posx = ((0) & 0xff);
                        let posy = ((0) & 0xff);
                        if ((((player) === (0)) ? 1 : 0)) {
                            posx = (((((__t0 = __deref_trakball_r(runtime, (__L0 ? __L0("IN0") : runtime.macro("ioport", "IN0"))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0("IN0") : runtime.macro("ioport", "IN0")), "read"))) << 24 >> 24)) & 0xff);
                            posy = (((((__t1 = __deref_trakball_r(runtime, (__L0 ? __L0("IN1") : runtime.macro("ioport", "IN1"))), typeof __t1.read === 'function' ? (__t1.read() ?? 0) : runtime.container((__L0 ? __L0("IN1") : runtime.macro("ioport", "IN1")), "read"))) << 24 >> 24)) & 0xff);
                        }
                        else {
                            posx = (((((__t2 = __deref_trakball_r(runtime, (__L0 ? __L0("IN2") : runtime.macro("ioport", "IN2"))), typeof __t2.read === 'function' ? (__t2.read() ?? 0) : runtime.container((__L0 ? __L0("IN2") : runtime.macro("ioport", "IN2")), "read"))) << 24 >> 24)) & 0xff);
                            posy = (((((__t3 = __deref_trakball_r(runtime, (__L0 ? __L0("IN3") : runtime.macro("ioport", "IN3"))), typeof __t3.read === 'function' ? (__t3.read() ?? 0) : runtime.container((__L0 ? __L0("IN3") : runtime.macro("ioport", "IN3")), "read"))) << 24 >> 24)) & 0xff);
                        }
                        runtime.writeIndex(runtime.writableElement(runtime.writableMember("m_cur"), player), 0, ((posx) + (posy)));
                        runtime.writeIndex(runtime.writableElement(runtime.writableMember("m_cur"), player), 1, ((posx) - (posy)));
                    }
                    result = ((runtime.readIndex(runtime.readIndex((members.m_cur ?? runtime.member("m_cur")), player), which)) | 0);
                }
                else {
                    if (((Number((members.m_trackball_type ?? runtime.member("m_trackball_type"))) === Number(2)) ? 1 : 0)) {
                        result = (((__t4 = __deref_trakball_r(runtime, (__L0 ? __L0("IN0") : runtime.macro("ioport", "IN0"))), typeof __t4.read === 'function' ? (__t4.read() ?? 0) : runtime.container((__L0 ? __L0("IN0") : runtime.macro("ioport", "IN0")), "read"))) | 0);
                    }
                }
                return result;
            }
            function __deref_trakball_r(runtime, p) {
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
            function method_adc_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_adc.found"], __L1 = __l["found"], __L2 = __l["m_adc.data_r"], __L3 = __l["data_r"], __L4 = __l["machine"], __L5 = __l["machine().side_effects_disabled"];
                let __t0, __t1;
                if ((((__L0 ?? runtime.memberCall(members.m_adc, "found", 0, __L1))()) ? 0 : 1)) {
                    return 255;
                }
                let value = (((__L2 ?? runtime.memberCall(members.m_adc, "data_r", 0, __L3))()) & 0xff);
                if (((((__L5 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                    (runtime.overrides["adc_w"] ? runtime.overrides["adc_w"](offset, 0) : method_adc_w(runtime, offset, 0));
                }
                return value;
            }
            function method_adc_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_adc.found"], __L1 = __l["found"], __L2 = __l["m_adc.address_offset_start_w"], __L3 = __l["address_offset_start_w"], __L4 = __l["m_ajsint.in_w_0"], __L5 = __l["in_w_0"];
                let __t0;
                data = ((data) & 0xff);
                if ((((__L0 ?? runtime.memberCall(members.m_adc, "found", 0, __L1))()) ? 0 : 1)) {
                    return;
                }
                (__L2 ?? runtime.memberCall(members.m_adc, "address_offset_start_w", 0, __L3))(((offset) & (7)), 0);
                (__L4 ?? runtime.memberCall(members.m_ajsint, "in_w_0", 0, __L5))((((((offset) >>> (3)) & 1)) ? 0 : 1));
            }
            function method_switch_6502_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"];
                let __t0, __t1;
                let temp = (((__t0 = __deref_switch_6502_r(runtime, (__L0 ? __L0("1820") : runtime.macro("ioport", "1820"))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0("1820") : runtime.macro("ioport", "1820")), "read"))) | 0);
                if ((((((__t1 = __deref_switch_6502_r(runtime, (__L0 ? __L0("F60000") : runtime.macro("ioport", "F60000"))), typeof __t1.read === 'function' ? (__t1.read() ?? 0) : runtime.container((__L0 ? __L0("F60000") : runtime.macro("ioport", "F60000")), "read"))) & (64))) ? 0 : 1)) {
                    temp = ((((temp) ^ (128))) | 0);
                }
                return temp;
            }
            function __deref_switch_6502_r(runtime, p) {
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
            function method_video_start(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_mob.code_lookup"], __L1 = __l["m_mob.color_lookup"], __L2 = __l["m_mob.gfx_lookup"], __L3 = __l["m_mob.set_yscroll"], __L4 = __l["NAME"], __L5 = __l["save_item"];
                let __t0, __t1, __t2;
                const h_m_playfield_lookup = members.m_playfield_lookup ?? runtime.member("m_playfield_lookup");
                let motable = new Uint16Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](256) : new Uint8Array(Math.max(0, Number(256)))));
                (runtime.overrides["decode_gfx"] ? runtime.overrides["decode_gfx"](h_m_playfield_lookup, motable) : method_decode_gfx(runtime, h_m_playfield_lookup, motable));
                let codelookup = (__L0 ?? runtime.memberCall(members.m_mob, "code_lookup", 0, undefined))();
                for (let i = 0; ((Number(i) < Number((codelookup).length)) ? 1 : 0); i = ((i) + (1))) {
                    runtime.writeIndex(codelookup, i, ((((i) & (255))) | ((((((motable[((i) >>> (8))] ?? 0)) & (255))) << (8)))));
                }
                let colorlookup = (__L1 ?? runtime.memberCall(members.m_mob, "color_lookup", 0, undefined))();
                let gfxlookup = (__L2 ?? runtime.memberCall(members.m_mob, "gfx_lookup", 0, undefined))();
                for (let i = 0; ((Number(i) < Number((colorlookup).length)) ? 1 : 0); i = ((i) + (1))) {
                    runtime.writeIndex(colorlookup, i, (((((((motable[i] ?? 0)) >>> (12))) & (15))) << (1)));
                    runtime.writeIndex(gfxlookup, i, (((((motable[i] ?? 0)) >>> (8))) & (15)));
                }
                (__L3 ?? runtime.memberCall(members.m_mob, "set_yscroll", 0, undefined))(256);
                members.m_next_timer_scanline = ((-1) | 0);
                members.m_scanline_int_state = ((0) ? 1 : 0);
                members.m_bankselect = ((255) & 0xff);
                members.m_playfield_tile_bank = ((0) & 0xff);
                (__L5 ? __L5((__L4 ? __L4((members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank"))) : runtime.macro("NAME", (members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank"))) : runtime.macro("NAME", (members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_playfield_priority_pens ?? runtime.member("m_playfield_priority_pens"))) : runtime.macro("NAME", (members.m_playfield_priority_pens ?? runtime.member("m_playfield_priority_pens"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_playfield_priority_pens ?? runtime.member("m_playfield_priority_pens"))) : runtime.macro("NAME", (members.m_playfield_priority_pens ?? runtime.member("m_playfield_priority_pens"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_next_timer_scanline ?? runtime.member("m_next_timer_scanline"))) : runtime.macro("NAME", (members.m_next_timer_scanline ?? runtime.member("m_next_timer_scanline"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_next_timer_scanline ?? runtime.member("m_next_timer_scanline"))) : runtime.macro("NAME", (members.m_next_timer_scanline ?? runtime.member("m_next_timer_scanline"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_scanline_int_state ?? runtime.member("m_scanline_int_state"))) : runtime.macro("NAME", (members.m_scanline_int_state ?? runtime.member("m_scanline_int_state"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_scanline_int_state ?? runtime.member("m_scanline_int_state"))) : runtime.macro("NAME", (members.m_scanline_int_state ?? runtime.member("m_scanline_int_state"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_bankselect ?? runtime.member("m_bankselect"))) : runtime.macro("NAME", (members.m_bankselect ?? runtime.member("m_bankselect"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_bankselect ?? runtime.member("m_bankselect"))) : runtime.macro("NAME", (members.m_bankselect ?? runtime.member("m_bankselect"))))));
            }
            function method_decode_gfx(runtime, pflookup, molookup) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["memregion"];
                let prom1 = (__L0 ? __L0("proms") : runtime.macro("memregion", "proms"))["as_u8&"](0);
                let prom2 = (__L0 ? __L0("proms") : runtime.macro("memregion", "proms"))["as_u8&"](512);
                cppMemset(runtime, __addr_decode_gfx(runtime, runtime.readIndex((members.m_bank_gfx ?? runtime.member("m_bank_gfx")), 0), 0), 0, (((members.m_bank_gfx ?? runtime.member("m_bank_gfx")))?.byteLength ?? 1));
                for (let obj = ((0) | 0); (((obj) < (2)) ? 1 : 0); obj = ((((obj) + (1))) | 0)) {
                    for (let i = ((0) | 0); (((i) < (256)) ? 1 : 0); i = ((((i) + (1))) | 0), prom1 = __add_decode_gfx(runtime, prom1, 1), prom2 = __add_decode_gfx(runtime, prom2, 1)) {
                        let bank = ((0) | 0);
                        let bpp = ((0) | 0);
                        let color = ((0) | 0);
                        let offset = ((0) | 0);
                        bpp = ((4) | 0);
                        if (((__deref_decode_gfx(runtime, prom2)) & (16))) {
                            bpp = ((5) | 0);
                            if (((__deref_decode_gfx(runtime, prom2)) & (32))) {
                                bpp = ((6) | 0);
                            }
                        }
                        offset = ((((__deref_decode_gfx(runtime, prom1)) & (15))) | 0);
                        bank = (((runtime.overrides["get_bank"] ? runtime.overrides["get_bank"](__deref_decode_gfx(runtime, prom1), __deref_decode_gfx(runtime, prom2), bpp) : method_get_bank(runtime, __deref_decode_gfx(runtime, prom1), __deref_decode_gfx(runtime, prom2), bpp))) | 0);
                        if ((((obj) === (0)) ? 1 : 0)) {
                            color = ((__shr_decode_gfx(runtime, (((~__deref_decode_gfx(runtime, prom2))) & (15)), ((bpp) - (4)))) | 0);
                            if ((((bank) === (0)) ? 1 : 0)) {
                                bank = ((1) | 0);
                                offset = (((color = ((0) | 0))) | 0);
                            }
                            runtime.writeIndex(pflookup, i, ((((offset) | (((bank) << (8))))) | (((color) << (12)))));
                        }
                        else {
                            color = ((__shr_decode_gfx(runtime, (((~__deref_decode_gfx(runtime, prom2))) & (7)), ((bpp) - (4)))) | 0);
                            runtime.writeIndex(molookup, i, ((((offset) | (((bank) << (8))))) | (((color) << (12)))));
                        }
                    }
                }
            }
            function __add_decode_gfx(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_decode_gfx(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function __addr_decode_gfx(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function __deref_decode_gfx(runtime, p) {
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
            function method_get_bank(runtime, prom1, prom2, bpp) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["memregion"], __L1 = __l["m_gfxdecode.gfx"], __L2 = __l["std::make_unique<gfx_element>"], __L3 = __l["m_gfxdecode.set_gfx"], __L4 = __l["fatalerror"];
                let __t0;
                prom1 = ((prom1) & 0xff);
                prom2 = ((prom2) & 0xff);
                const h_m_palette = members.m_palette ?? runtime.member("m_palette");
                const h_objlayout_4bpp = members.objlayout_4bpp ?? runtime.member("objlayout_4bpp");
                const h_objlayout_5bpp = members.objlayout_5bpp ?? runtime.member("objlayout_5bpp");
                const h_objlayout_6bpp = members.objlayout_6bpp ?? runtime.member("objlayout_6bpp");
                let bank_index = ((0) | 0);
                let gfx_index = ((0) | 0);
                if (((Number(((prom1) & (16))) === Number(0)) ? 1 : 0)) {
                    bank_index = ((1) | 0);
                }
                else {
                    if (((Number(((prom1) & (32))) === Number(0)) ? 1 : 0)) {
                        bank_index = ((2) | 0);
                    }
                    else {
                        if (((Number(((prom1) & (64))) === Number(0)) ? 1 : 0)) {
                            bank_index = ((3) | 0);
                        }
                        else {
                            if (((Number(((prom1) & (128))) === Number(0)) ? 1 : 0)) {
                                bank_index = ((4) | 0);
                            }
                            else {
                                if (((Number(((prom2) & (64))) === Number(0)) ? 1 : 0)) {
                                    bank_index = ((5) | 0);
                                }
                                else {
                                    if (((Number(((prom2) & (128))) === Number(0)) ? 1 : 0)) {
                                        if (((Number(((prom2) & (8))) === Number(0)) ? 1 : 0)) {
                                            bank_index = ((7) | 0);
                                        }
                                        else {
                                            bank_index = ((6) | 0);
                                        }
                                    }
                                    else {
                                        return 0;
                                    }
                                }
                            }
                        }
                    }
                }
                if (runtime.readIndex(runtime.readIndex((members.m_bank_gfx ?? runtime.member("m_bank_gfx")), ((bpp) - (4))), bank_index)) {
                    return runtime.readIndex(runtime.readIndex((members.m_bank_gfx ?? runtime.member("m_bank_gfx")), ((bpp) - (4))), bank_index);
                }
                let tiles = (__L0 ? __L0("tiles") : runtime.macro("memregion", "tiles"));
                if (((Number(((524288) * (((bank_index) - (1))))) >= Number(runtime.container(tiles, "bytes"))) ? 1 : 0)) {
                    return 0;
                }
                for (gfx_index = ((0) | 0); (((gfx_index) < (32)) ? 1 : 0); gfx_index = ((((gfx_index) + (1))) | 0)) {
                    if (((((__t0 = (__L1 ?? runtime.memberCall(members.m_gfxdecode, "gfx", 0, undefined))(gfx_index)) == null ? 0 : Number(__t0)) === 0) ? 1 : 0)) {
                        break;
                    }
                }
                let srcdata = tiles["as_u8&"](((524288) * (((bank_index) - (1)))));
                switch (bpp) {
                    case 4:
                        {
                            (__L3 ?? runtime.memberCall(members.m_gfxdecode, "set_gfx", 0, undefined))(gfx_index, (__L2 ? __L2(h_m_palette, h_objlayout_4bpp, srcdata, 0, 64, 256) : runtime.macro("std::make_unique<gfx_element>", h_m_palette, h_objlayout_4bpp, srcdata, 0, 64, 256)));
                            break;
                        }
                    case 5:
                        {
                            (__L3 ?? runtime.memberCall(members.m_gfxdecode, "set_gfx", 0, undefined))(gfx_index, (__L2 ? __L2(h_m_palette, h_objlayout_5bpp, srcdata, 0, 64, 256) : runtime.macro("std::make_unique<gfx_element>", h_m_palette, h_objlayout_5bpp, srcdata, 0, 64, 256)));
                            break;
                        }
                    case 6:
                        {
                            (__L3 ?? runtime.memberCall(members.m_gfxdecode, "set_gfx", 0, undefined))(gfx_index, (__L2 ? __L2(h_m_palette, h_objlayout_6bpp, srcdata, 0, 64, 256) : runtime.macro("std::make_unique<gfx_element>", h_m_palette, h_objlayout_6bpp, srcdata, 0, 64, 256)));
                            break;
                        }
                    default:
                        {
                            (__L4 ? __L4("Unsupported bpp\n") : runtime.macro("fatalerror", "Unsupported bpp\n"));
                        }
                }
                runtime.memberCall((__L1 ?? runtime.memberCall(members.m_gfxdecode, "gfx", 0, undefined))(gfx_index), "set_granularity", 0, undefined)(8);
                runtime.writeIndex(runtime.writableMember("m_bank_color_shift"), gfx_index, ((bpp) - (3)));
                return (runtime.writeIndex(runtime.writableElement(runtime.writableMember("m_bank_gfx"), ((bpp) - (4))), bank_index, gfx_index));
            }
            function method_coin_counter_right_w(runtime, state) {
                const members = runtime.members;
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
            }
            function method_coin_counter_left_w(runtime, state) {
                const members = runtime.members;
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
            }
            function method_int3_callback(runtime, param) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"], __L1 = __l["m_screen.scan_period"], __L2 = __l["m_int3off_timer.adjust"];
                let __t0;
                let scanline = ((param) | 0);
                members.m_scanline_int_state = ((1) ? 1 : 0);
                (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(3, 1);
                (__L2 ?? runtime.memberCall(members.m_int3off_timer, "adjust", 0, undefined))((__L1 ?? runtime.memberCall(members.m_screen, "scan_period", 0, undefined))());
                members.m_next_timer_scanline = ((-1) | 0);
                (runtime.overrides["update_timers"] ? runtime.overrides["update_timers"](scanline) : method_update_timers(runtime, scanline));
            }
            function method_int3off_callback(runtime, param) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                members.m_scanline_int_state = ((0) ? 1 : 0);
                (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(3, 0);
            }
            function method_reset_yscroll_callback(runtime, param) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_playfield_tilemap.set_scrolly"];
                (__L0 ?? runtime.memberCall(members.m_playfield_tilemap, "set_scrolly", 0, undefined))(0, param);
            }
            function method_get_playfield_tile_info(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_playfield_tilemap.basemem_read"], __L1 = __l["tileinfo.set"], __L2 = __l["set"];
                const h_m_playfield_lookup = members.m_playfield_lookup ?? runtime.member("m_playfield_lookup");
                let data = (((__L0 ?? runtime.memberCall(members.m_playfield_tilemap, "basemem_read", 0, undefined))(tile_index)) & 0xffff);
                let lookup = ((runtime.readIndex(h_m_playfield_lookup, ((((((data) >>> (8))) & (127))) | ((((members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank"))) << (7)))))) & 0xffff);
                let gfxindex = ((((((lookup) >>> (8))) & (15))) | 0);
                let code = ((((((((lookup) & (255))) << (8))) | (((data) & (255))))) | 0);
                let color = ((((32) + (((((((lookup) >>> (12))) & (15))) << (runtime.readIndex((members.m_bank_color_shift ?? runtime.member("m_bank_color_shift")), gfxindex)))))) | 0);
                (__L1 ?? runtime.memberCall(tileinfo, "set", 0, __L2))(gfxindex, code, color, ((((data) >>> (15))) & (1)));
            }
            function method_get_alpha_tile_info(runtime, tilemap, tileinfo, tile_index) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_alpha_tilemap.basemem_read"], __L1 = __l["tileinfo.set"], __L2 = __l["set"];
                let data = (((__L0 ?? runtime.memberCall(members.m_alpha_tilemap, "basemem_read", 0, undefined))(tile_index)) & 0xffff);
                let code = ((((data) & (1023))) | 0);
                let color = ((((((data) >>> (10))) & (7))) | 0);
                let opaque = ((((data) & (8192))) | 0);
                (__L1 ?? runtime.memberCall(tileinfo, "set", 0, __L2))(0, code, color, ((opaque) ? (16) : (0)));
            }
            function method_screen_update(runtime, screen, bitmap, cliprect) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_mob.draw_async"], __L1 = __l["m_playfield_tilemap.draw"], __L2 = __l["m_mob.bitmap"], __L3 = __l["m_mob.iterate_dirty_rects"], __L4 = __l["m_alpha_tilemap.draw"];
                let __t0, __t1, __t2, __t3, __t4;
                (__L0 ?? runtime.memberCall(members.m_mob, "draw_async", 0, undefined))(cliprect);
                (__L1 ?? runtime.memberCall(members.m_playfield_tilemap, "draw", 0, undefined))(screen, bitmap, cliprect, 0, 0);
                let mobitmap = (__L2 ?? runtime.memberCall(members.m_mob, "bitmap", 0, undefined))();
                (__L3 ?? runtime.memberCall(members.m_mob, "iterate_dirty_rects", 0, undefined))(cliprect, ((rect) => {
                    for (let y = (((__l["rect.top"] ?? runtime.memberCall(rect, "top", 0, __l["top"]))()) | 0); ((Number(y) <= Number((__l["rect.bottom"] ?? runtime.memberCall(rect, "bottom", 0, __l["bottom"]))())) ? 1 : 0); y = ((((y) + (1))) | 0)) {
                        let mo = mobitmap["pix&"](y);
                        let pf = bitmap["pix&"](y);
                        for (let x = (((__l["rect.left"] ?? runtime.memberCall(rect, "left", 0, __l["left"]))()) | 0); ((Number(x) <= Number((__l["rect.right"] ?? runtime.memberCall(rect, "right", 0, __l["right"]))())) ? 1 : 0); x = ((((x) + (1))) | 0)) {
                            if (((Number(runtime.readIndex(mo, x)) !== Number(65535)) ? 1 : 0)) {
                                if (((runtime.readIndex(mo, x)) & (61440))) {
                                    if ((((((runtime.readIndex(mo, x)) & (15))) !== (1)) ? 1 : 0)) {
                                        runtime.writeIndex(pf, x, ((((768) + (((((runtime.readIndex(pf, x)) & (15))) << (4))))) + (((runtime.readIndex(mo, x)) & (15)))));
                                    }
                                }
                                else {
                                    if (((((((((runtime.readIndex(pf, x)) & (248))) !== (0)) ? 1 : 0)) || ((((((members.m_playfield_priority_pens ?? runtime.member("m_playfield_priority_pens"))) & (((1) << (((runtime.readIndex(pf, x)) & (7))))))) ? 0 : 1))) ? 1 : 0)) {
                                        runtime.writeIndex(pf, x, runtime.readIndex(mo, x));
                                    }
                                }
                            }
                        }
                    }
                }));
                (__L4 ?? runtime.memberCall(members.m_alpha_tilemap, "draw", 0, undefined))(screen, bitmap, cliprect, 0, 0);
                return 0;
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
                "int3state_r": method_int3state_r,
                "xscroll_w": method_xscroll_w,
                "yscroll_w": method_yscroll_w,
                "priority_w": method_priority_w,
                "bankselect_w": method_bankselect_w,
                "update_timers": method_update_timers,
                "video_int_ack_w": method_video_int_ack_w,
                "spriteram_w": method_spriteram_w,
                "trakball_r": method_trakball_r,
                "adc_r": method_adc_r,
                "adc_w": method_adc_w,
                "switch_6502_r": method_switch_6502_r,
                "video_start": method_video_start,
                "decode_gfx": method_decode_gfx,
                "get_bank": method_get_bank,
                "coin_counter_right_w": method_coin_counter_right_w,
                "coin_counter_left_w": method_coin_counter_left_w,
                "int3_callback": method_int3_callback,
                "int3off_callback": method_int3off_callback,
                "reset_yscroll_callback": method_reset_yscroll_callback,
                "get_playfield_tile_info": method_get_playfield_tile_info,
                "get_alpha_tile_info": method_get_alpha_tile_info,
                "screen_update": method_screen_update,
                "compute_log": method_compute_log,
                "round_to_powerof2": method_round_to_powerof2
            };
            return __methodTable;
        })();
        return {
            "atarisy1_state.int3state_r": methods["int3state_r"],
            "atarisy1_state.xscroll_w": methods["xscroll_w"],
            "atarisy1_state.yscroll_w": methods["yscroll_w"],
            "atarisy1_state.priority_w": methods["priority_w"],
            "atarisy1_state.bankselect_w": methods["bankselect_w"],
            "atarisy1_state.update_timers": methods["update_timers"],
            "atarisy1_state.video_int_ack_w": methods["video_int_ack_w"],
            "atarisy1_state.spriteram_w": methods["spriteram_w"],
            "atarisy1_state.trakball_r": methods["trakball_r"],
            "atarisy1_state.adc_r": methods["adc_r"],
            "atarisy1_state.adc_w": methods["adc_w"],
            "atarisy1_state.switch_6502_r": methods["switch_6502_r"],
            "atarisy1_state.video_start": methods["video_start"],
            "atarisy1_state.get_bank": methods["get_bank"],
            "atarisy1_state.coin_counter_right_w": methods["coin_counter_right_w"],
            "atarisy1_state.coin_counter_left_w": methods["coin_counter_left_w"],
            "atarisy1_state.int3_callback": methods["int3_callback"],
            "atarisy1_state.int3off_callback": methods["int3off_callback"],
            "atarisy1_state.reset_yscroll_callback": methods["reset_yscroll_callback"],
            "atarisy1_state.get_playfield_tile_info": methods["get_playfield_tile_info"],
            "atarisy1_state.get_alpha_tile_info": methods["get_alpha_tile_info"],
            "atarisy1_state.screen_update": methods["screen_update"],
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
            function method_int3state_r(runtime) {
                const members = runtime.members;
                return (((members.m_scanline_int_state ?? runtime.member("m_scanline_int_state"))) ? (128) : (0));
            }
            function method_xscroll_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"], __L2 = __l["m_playfield_tilemap.set_scrollx"];
                let __t0;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                const h_m_xscroll = members.m_xscroll ?? runtime.member("m_xscroll");
                let oldscroll = ((__deref_xscroll_w(runtime, h_m_xscroll)) & 0xffff);
                let newscroll = ((oldscroll) & 0xffff);
                runtime.combineData(({ generatedPointer: true, target: ({ generatedLValue: true, get: () => newscroll, set: (value) => { newscroll = ((value) & 0xffff); } }), offset: 0 }), data, mem_mask);
                if ((((oldscroll) !== (newscroll)) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                (__L2 ?? runtime.memberCall(members.m_playfield_tilemap, "set_scrollx", 0, undefined))(0, newscroll);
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
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"], __L2 = __l["m_screen.visible_area"], __L3 = __l["m_playfield_tilemap.set_scrolly"], __L4 = __l["m_screen.time_until_pos"], __L5 = __l["m_yscroll_reset_timer.adjust"];
                let __t0, __t1, __t2;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                let oldscroll = ((__deref_yscroll_w(runtime, (members.m_yscroll ?? runtime.member("m_yscroll")))) & 0xffff);
                let newscroll = ((oldscroll) & 0xffff);
                let scanline = (((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))()) | 0);
                runtime.combineData(({ generatedPointer: true, target: ({ generatedLValue: true, get: () => newscroll, set: (value) => { newscroll = ((value) & 0xffff); } }), offset: 0 }), data, mem_mask);
                (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))(scanline);
                let adjusted_scroll = ((newscroll) | 0);
                if (((Number(scanline) <= Number((__t2 = __deref_yscroll_w(runtime, (__L2 ?? runtime.memberCall(members.m_screen, "visible_area", 0, undefined))()), typeof __t2.bottom === 'function' ? (__t2.bottom() ?? 0) : runtime.container((__L2 ?? runtime.memberCall(members.m_screen, "visible_area", 0, undefined))(), "bottom")))) ? 1 : 0)) {
                    adjusted_scroll = ((((adjusted_scroll) - (((scanline) + (1))))) | 0);
                }
                (__L3 ?? runtime.memberCall(members.m_playfield_tilemap, "set_scrolly", 0, undefined))(0, adjusted_scroll);
                (__L5 ?? runtime.memberCall(members.m_yscroll_reset_timer, "adjust", 0, undefined))((__L4 ?? runtime.memberCall(members.m_screen, "time_until_pos", 0, undefined))(0), newscroll);
                __store_yscroll_w(runtime, (members.m_yscroll ?? runtime.member("m_yscroll")), newscroll);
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
            function method_priority_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_screen.update_partial"];
                let __t0;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                let oldpens = (((members.m_playfield_priority_pens ?? runtime.member("m_playfield_priority_pens"))) & 0xffff);
                let newpens = ((oldpens) & 0xffff);
                runtime.combineData(({ generatedPointer: true, target: ({ generatedLValue: true, get: () => newpens, set: (value) => { newpens = ((value) & 0xffff); } }), offset: 0 }), data, mem_mask);
                if ((((oldpens) !== (newpens)) ? 1 : 0)) {
                    (__L1 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))());
                }
                members.m_playfield_priority_pens = ((newpens) & 0xffff);
            }
            function method_bankselect_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_screen.vpos"], __L1 = __l["m_outlatch.clear_w"], __L2 = __l["m_audiocpu.set_input_line"], __L3 = __l["m_mainlatch.acknowledge_w"], __L4 = __l["m_via.found"], __L5 = __l["found"], __L6 = __l["m_via.reset"], __L7 = __l["reset"], __L8 = __l["m_screen.update_partial"], __L9 = __l["m_mob.set_bank"], __L10 = __l["m_playfield_tilemap.mark_all_dirty"];
                let __t0, __t1, __t2, __t3, __t4;
                data = ((data) & 0xff);
                let oldselect = (((members.m_bankselect ?? runtime.member("m_bankselect"))) & 0xff);
                let newselect = ((data) & 0xff);
                let scanline = (((__L0 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))()) | 0);
                let diff = ((((oldselect) ^ (newselect))) & 0xff);
                if ((((diff) >>> (7)) & 1)) {
                    (__L1 ?? runtime.memberCall(members.m_outlatch, "clear_w", 0, undefined))((((newselect) >>> (7)) & 1));
                    (__L2 ?? runtime.memberCall(members.m_audiocpu, "set_input_line", 0, undefined))(-2, (((((newselect) >>> (7)) & 1)) ? (0) : (1)));
                    if ((((((newselect) >>> (7)) & 1)) ? 0 : 1)) {
                        (__L3 ?? runtime.memberCall(members.m_mainlatch, "acknowledge_w", 0, undefined))();
                        if ((__L4 ?? runtime.memberCall(members.m_via, "found", 0, __L5))()) {
                            (__L6 ?? runtime.memberCall(members.m_via, "reset", 0, __L7))();
                        }
                    }
                }
                if (((diff) & (60))) {
                    (__L8 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))(scanline);
                }
                (__L9 ?? runtime.memberCall(members.m_mob, "set_bank", 0, undefined))(((((newselect) >>> (3))) & (7)));
                (runtime.overrides["update_timers"] ? runtime.overrides["update_timers"](scanline) : method_update_timers(runtime, scanline));
                if ((((diff) >>> (2)) & 1)) {
                    members.m_playfield_tile_bank = (((((newselect) >>> (2)) & 1)) & 0xff);
                    (__L10 ?? runtime.memberCall(members.m_playfield_tilemap, "mark_all_dirty", 0, undefined))();
                }
                members.m_bankselect = ((newselect) & 0xff);
            }
            function method_update_timers(runtime, scanline) {
                const members = runtime.members;
            }
            function method_video_int_ack_w(runtime, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_maincpu.set_input_line"];
                data = ((data) & 0xff);
                (__L0 ?? runtime.memberCall(members.m_maincpu, "set_input_line", 0, undefined))(4, 0);
            }
            function method_spriteram_w(runtime, offset, data, mem_mask) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_mob.bank"], __L1 = __l["m_mob.spriteram"], __L2 = __l["m_screen.vpos"], __L3 = __l["m_screen.update_partial"];
                let __t0, __t1, __t2, __t3, __t4, __t5;
                data = ((data) & 0xffff);
                mem_mask = ((mem_mask) & 0xffff);
                let active_bank = (((__L0 ?? runtime.memberCall(members.m_mob, "bank", 0, undefined))()) | 0);
                let spriteram = (__L1 ?? runtime.memberCall(members.m_mob, "spriteram", 0, undefined))();
                let spriteram$s = undefined, spriteram$o = 0;
                if (ArrayBuffer.isView(spriteram) || Array.isArray(spriteram))
                    spriteram$s = spriteram;
                else if (spriteram !== null && typeof spriteram === 'object' && spriteram.generatedPointer === true && spriteram.path === undefined && spriteram.target === undefined && (ArrayBuffer.isView(spriteram.source) || Array.isArray(spriteram.source))) {
                    spriteram$s = spriteram.source;
                    spriteram$o = spriteram.offset;
                }
                let oldword = (((spriteram$s !== undefined ? (spriteram$s[spriteram$o + (offset)] ?? 0) : runtime.readIndex(spriteram, offset))) | 0);
                let newword = ((oldword) | 0);
                runtime.combineData(({ generatedPointer: true, target: ({ generatedLValue: true, get: () => newword, set: (value) => { newword = ((value) | 0); } }), offset: 0 }), data, mem_mask);
                if (((((((oldword) !== (newword)) ? 1 : 0)) && ((((((offset) >>> (8))) === (active_bank)) ? 1 : 0))) ? 1 : 0)) {
                    if ((((((((((((offset) & (192))) === (0)) ? 1 : 0)) && (((Number((spriteram$s !== undefined ? (spriteram$s[spriteram$o + (((offset) | (64)))] ?? 0) : runtime.readIndex(spriteram, ((offset) | (64))))) === Number(65535)) ? 1 : 0))) ? 1 : 0)) || (((((((((offset) & (192))) === (64)) ? 1 : 0)) && (((((((newword) === (65535)) ? 1 : 0)) || ((((oldword) === (65535)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                        ((__t2 = data), spriteram$s !== undefined && typeof __t2 === 'number' ? (spriteram$s[spriteram$o + (offset)] = __t2) : runtime.writeIndex(spriteram, offset, __t2));
                        (runtime.overrides["update_timers"] ? runtime.overrides["update_timers"]((__L2 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))()) : method_update_timers(runtime, (__L2 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))()));
                    }
                    else {
                        (__L3 ?? runtime.memberCall(members.m_screen, "update_partial", 0, undefined))(__add_spriteram_w(runtime, (__L2 ?? runtime.memberCall(members.m_screen, "vpos", 0, undefined))(), 2));
                    }
                }
                ((__t5 = data), spriteram$s !== undefined && typeof __t5 === 'number' ? (spriteram$s[spriteram$o + (offset)] = __t5) : runtime.writeIndex(spriteram, offset, __t5));
            }
            function __add_spriteram_w(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function method_trakball_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"];
                let __t0, __t1, __t2, __t3, __t4;
                let result = ((255) | 0);
                if (((Number((members.m_trackball_type ?? runtime.member("m_trackball_type"))) === Number(1)) ? 1 : 0)) {
                    let player = ((((((offset) >>> (1))) & (1))) | 0);
                    let which = ((((offset) & (1))) | 0);
                    if ((((which) === (0)) ? 1 : 0)) {
                        let posx = ((0) & 0xff);
                        let posy = ((0) & 0xff);
                        if ((((player) === (0)) ? 1 : 0)) {
                            posx = (((((__t0 = __deref_trakball_r(runtime, (__L0 ? __L0("IN0") : runtime.macro("ioport", "IN0"))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0("IN0") : runtime.macro("ioport", "IN0")), "read"))) << 24 >> 24)) & 0xff);
                            posy = (((((__t1 = __deref_trakball_r(runtime, (__L0 ? __L0("IN1") : runtime.macro("ioport", "IN1"))), typeof __t1.read === 'function' ? (__t1.read() ?? 0) : runtime.container((__L0 ? __L0("IN1") : runtime.macro("ioport", "IN1")), "read"))) << 24 >> 24)) & 0xff);
                        }
                        else {
                            posx = (((((__t2 = __deref_trakball_r(runtime, (__L0 ? __L0("IN2") : runtime.macro("ioport", "IN2"))), typeof __t2.read === 'function' ? (__t2.read() ?? 0) : runtime.container((__L0 ? __L0("IN2") : runtime.macro("ioport", "IN2")), "read"))) << 24 >> 24)) & 0xff);
                            posy = (((((__t3 = __deref_trakball_r(runtime, (__L0 ? __L0("IN3") : runtime.macro("ioport", "IN3"))), typeof __t3.read === 'function' ? (__t3.read() ?? 0) : runtime.container((__L0 ? __L0("IN3") : runtime.macro("ioport", "IN3")), "read"))) << 24 >> 24)) & 0xff);
                        }
                        runtime.writeIndex(runtime.writableElement(runtime.writableMember("m_cur"), player), 0, ((posx) + (posy)));
                        runtime.writeIndex(runtime.writableElement(runtime.writableMember("m_cur"), player), 1, ((posx) - (posy)));
                    }
                    result = ((runtime.readIndex(runtime.readIndex((members.m_cur ?? runtime.member("m_cur")), player), which)) | 0);
                }
                else {
                    if (((Number((members.m_trackball_type ?? runtime.member("m_trackball_type"))) === Number(2)) ? 1 : 0)) {
                        result = (((__t4 = __deref_trakball_r(runtime, (__L0 ? __L0("IN0") : runtime.macro("ioport", "IN0"))), typeof __t4.read === 'function' ? (__t4.read() ?? 0) : runtime.container((__L0 ? __L0("IN0") : runtime.macro("ioport", "IN0")), "read"))) | 0);
                    }
                }
                return result;
            }
            function __deref_trakball_r(runtime, p) {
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
            function method_adc_r(runtime, offset) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_adc.found"], __L1 = __l["found"], __L2 = __l["m_adc.data_r"], __L3 = __l["data_r"], __L4 = __l["machine"], __L5 = __l["machine().side_effects_disabled"];
                let __t0, __t1;
                if ((((__L0 ?? runtime.memberCall(members.m_adc, "found", 0, __L1))()) ? 0 : 1)) {
                    return 255;
                }
                let value = (((__L2 ?? runtime.memberCall(members.m_adc, "data_r", 0, __L3))()) & 0xff);
                if (((((__L5 ?? globalThis.mamekitMissingCall?.("machine().side_effects_disabled"))?.() ?? 0)) ? 0 : 1)) {
                    (runtime.overrides["adc_w"] ? runtime.overrides["adc_w"](offset, 0) : method_adc_w(runtime, offset, 0));
                }
                return value;
            }
            function method_adc_w(runtime, offset, data) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_adc.found"], __L1 = __l["found"], __L2 = __l["m_adc.address_offset_start_w"], __L3 = __l["address_offset_start_w"], __L4 = __l["m_ajsint.in_w_0"], __L5 = __l["in_w_0"];
                let __t0;
                data = ((data) & 0xff);
                if ((((__L0 ?? runtime.memberCall(members.m_adc, "found", 0, __L1))()) ? 0 : 1)) {
                    return;
                }
                (__L2 ?? runtime.memberCall(members.m_adc, "address_offset_start_w", 0, __L3))(((offset) & (7)), 0);
                (__L4 ?? runtime.memberCall(members.m_ajsint, "in_w_0", 0, __L5))((((((offset) >>> (3)) & 1)) ? 0 : 1));
            }
            function method_switch_6502_r(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["ioport"];
                let __t0, __t1;
                let temp = (((__t0 = __deref_switch_6502_r(runtime, (__L0 ? __L0("1820") : runtime.macro("ioport", "1820"))), typeof __t0.read === 'function' ? (__t0.read() ?? 0) : runtime.container((__L0 ? __L0("1820") : runtime.macro("ioport", "1820")), "read"))) | 0);
                if ((((((__t1 = __deref_switch_6502_r(runtime, (__L0 ? __L0("F60000") : runtime.macro("ioport", "F60000"))), typeof __t1.read === 'function' ? (__t1.read() ?? 0) : runtime.container((__L0 ? __L0("F60000") : runtime.macro("ioport", "F60000")), "read"))) & (64))) ? 0 : 1)) {
                    temp = ((((temp) ^ (128))) | 0);
                }
                return temp;
            }
            function __deref_switch_6502_r(runtime, p) {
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
            function method_video_start(runtime) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["m_mob.code_lookup"], __L1 = __l["m_mob.color_lookup"], __L2 = __l["m_mob.gfx_lookup"], __L3 = __l["m_mob.set_yscroll"], __L4 = __l["NAME"], __L5 = __l["save_item"];
                let __t0, __t1, __t2;
                const h_m_playfield_lookup = members.m_playfield_lookup ?? runtime.member("m_playfield_lookup");
                let motable = new Uint16Array((runtime.overrides["ALLOC"] ? runtime.overrides["ALLOC"](256) : new Uint8Array(Math.max(0, Number(256)))));
                (runtime.overrides["decode_gfx"] ? runtime.overrides["decode_gfx"](h_m_playfield_lookup, motable) : method_decode_gfx(runtime, h_m_playfield_lookup, motable));
                let codelookup = (__L0 ?? runtime.memberCall(members.m_mob, "code_lookup", 0, undefined))();
                for (let i = 0; ((Number(i) < Number((codelookup).length)) ? 1 : 0); i = ((i) + (1))) {
                    runtime.writeIndex(codelookup, i, ((((i) & (255))) | ((((((motable[((i) >>> (8))] ?? 0)) & (255))) << (8)))));
                }
                let colorlookup = (__L1 ?? runtime.memberCall(members.m_mob, "color_lookup", 0, undefined))();
                let gfxlookup = (__L2 ?? runtime.memberCall(members.m_mob, "gfx_lookup", 0, undefined))();
                for (let i = 0; ((Number(i) < Number((colorlookup).length)) ? 1 : 0); i = ((i) + (1))) {
                    runtime.writeIndex(colorlookup, i, (((((((motable[i] ?? 0)) >>> (12))) & (15))) << (1)));
                    runtime.writeIndex(gfxlookup, i, (((((motable[i] ?? 0)) >>> (8))) & (15)));
                }
                (__L3 ?? runtime.memberCall(members.m_mob, "set_yscroll", 0, undefined))(256);
                members.m_next_timer_scanline = ((-1) | 0);
                members.m_scanline_int_state = ((0) ? 1 : 0);
                members.m_bankselect = ((255) & 0xff);
                members.m_playfield_tile_bank = ((0) & 0xff);
                (__L5 ? __L5((__L4 ? __L4((members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank"))) : runtime.macro("NAME", (members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank"))) : runtime.macro("NAME", (members.m_playfield_tile_bank ?? runtime.member("m_playfield_tile_bank"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_playfield_priority_pens ?? runtime.member("m_playfield_priority_pens"))) : runtime.macro("NAME", (members.m_playfield_priority_pens ?? runtime.member("m_playfield_priority_pens"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_playfield_priority_pens ?? runtime.member("m_playfield_priority_pens"))) : runtime.macro("NAME", (members.m_playfield_priority_pens ?? runtime.member("m_playfield_priority_pens"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_next_timer_scanline ?? runtime.member("m_next_timer_scanline"))) : runtime.macro("NAME", (members.m_next_timer_scanline ?? runtime.member("m_next_timer_scanline"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_next_timer_scanline ?? runtime.member("m_next_timer_scanline"))) : runtime.macro("NAME", (members.m_next_timer_scanline ?? runtime.member("m_next_timer_scanline"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_scanline_int_state ?? runtime.member("m_scanline_int_state"))) : runtime.macro("NAME", (members.m_scanline_int_state ?? runtime.member("m_scanline_int_state"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_scanline_int_state ?? runtime.member("m_scanline_int_state"))) : runtime.macro("NAME", (members.m_scanline_int_state ?? runtime.member("m_scanline_int_state"))))));
                (__L5 ? __L5((__L4 ? __L4((members.m_bankselect ?? runtime.member("m_bankselect"))) : runtime.macro("NAME", (members.m_bankselect ?? runtime.member("m_bankselect"))))) : runtime.macro("save_item", (__L4 ? __L4((members.m_bankselect ?? runtime.member("m_bankselect"))) : runtime.macro("NAME", (members.m_bankselect ?? runtime.member("m_bankselect"))))));
            }
            function method_decode_gfx(runtime, pflookup, molookup) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["memregion"];
                let prom1 = (__L0 ? __L0("proms") : runtime.macro("memregion", "proms"))["as_u8&"](0);
                let prom2 = (__L0 ? __L0("proms") : runtime.macro("memregion", "proms"))["as_u8&"](512);
                cppMemset(runtime, __addr_decode_gfx(runtime, runtime.readIndex((members.m_bank_gfx ?? runtime.member("m_bank_gfx")), 0), 0), 0, (((members.m_bank_gfx ?? runtime.member("m_bank_gfx")))?.byteLength ?? 1));
                for (let obj = ((0) | 0); (((obj) < (2)) ? 1 : 0); obj = ((((obj) + (1))) | 0)) {
                    for (let i = ((0) | 0); (((i) < (256)) ? 1 : 0); i = ((((i) + (1))) | 0), prom1 = __add_decode_gfx(runtime, prom1, 1), prom2 = __add_decode_gfx(runtime, prom2, 1)) {
                        let bank = ((0) | 0);
                        let bpp = ((0) | 0);
                        let color = ((0) | 0);
                        let offset = ((0) | 0);
                        bpp = ((4) | 0);
                        if (((__deref_decode_gfx(runtime, prom2)) & (16))) {
                            bpp = ((5) | 0);
                            if (((__deref_decode_gfx(runtime, prom2)) & (32))) {
                                bpp = ((6) | 0);
                            }
                        }
                        offset = ((((__deref_decode_gfx(runtime, prom1)) & (15))) | 0);
                        bank = (((runtime.overrides["get_bank"] ? runtime.overrides["get_bank"](__deref_decode_gfx(runtime, prom1), __deref_decode_gfx(runtime, prom2), bpp) : method_get_bank(runtime, __deref_decode_gfx(runtime, prom1), __deref_decode_gfx(runtime, prom2), bpp))) | 0);
                        if ((((obj) === (0)) ? 1 : 0)) {
                            color = ((__shr_decode_gfx(runtime, (((~__deref_decode_gfx(runtime, prom2))) & (15)), ((bpp) - (4)))) | 0);
                            if ((((bank) === (0)) ? 1 : 0)) {
                                bank = ((1) | 0);
                                offset = (((color = ((0) | 0))) | 0);
                            }
                            runtime.writeIndex(pflookup, i, ((((offset) | (((bank) << (8))))) | (((color) << (12)))));
                        }
                        else {
                            color = ((__shr_decode_gfx(runtime, (((~__deref_decode_gfx(runtime, prom2))) & (7)), ((bpp) - (4)))) | 0);
                            runtime.writeIndex(molookup, i, ((((offset) | (((bank) << (8))))) | (((color) << (12)))));
                        }
                    }
                }
            }
            function __add_decode_gfx(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number')
                    return a + b;
                if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                    return { generatedPointer: true, source: a.source, offset: a.offset + b };
                }
                return runtime.add(a, b);
            }
            function __shr_decode_gfx(runtime, a, b) {
                if (typeof a === 'number' && typeof b === 'number') {
                    if (a < 0)
                        return a >> b;
                    if (a <= 0xffffffff)
                        return a >>> b;
                    return Math.floor(a / 2 ** b);
                }
                return runtime.shiftRight(a, b);
            }
            function __addr_decode_gfx(runtime, v, i) {
                if (Array.isArray(v) || ArrayBuffer.isView(v))
                    return { generatedPointer: true, source: v, offset: i };
                return runtime.addressOf(v, i);
            }
            function __deref_decode_gfx(runtime, p) {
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
            function method_get_bank(runtime, prom1, prom2, bpp) {
                const members = runtime.members;
                const __l = runtime.links ?? runtime.calls;
                const __L0 = __l["memregion"], __L1 = __l["m_gfxdecode.gfx"], __L2 = __l["std::make_unique<gfx_element>"], __L3 = __l["m_gfxdecode.set_gfx"], __L4 = __l["fatalerror"];
                let __t0;
                prom1 = ((prom1) & 0xff);
                prom2 = ((prom2) & 0xff);
                const h_m_palette = members.m_palette ?? runtime.member("m_palette");
                const h_objlayout_4bpp = members.objlayout_4bpp ?? runtime.member("objlayout_4bpp");
                const h_objlayout_5bpp = members.objlayout_5bpp ?? runtime.member("objlayout_5bpp");
                const h_objlayout_6bpp = members.objlayout_6bpp ?? runtime.member("objlayout_6bpp");
                let bank_index = ((0) | 0);
                let gfx_index = ((0) | 0);
                if (((Number(((prom1) & (16))) === Number(0)) ? 1 : 0)) {
                    bank_index = ((1) | 0);
                }
                else {
                    if (((Number(((prom1) & (32))) === Number(0)) ? 1 : 0)) {
                        bank_index = ((2) | 0);
                    }
                    else {
                        if (((Number(((prom1) & (64))) === Number(0)) ? 1 : 0)) {
                            bank_index = ((3) | 0);
                        }
                        else {
                            if (((Number(((prom1) & (128))) === Number(0)) ? 1 : 0)) {
                                bank_index = ((4) | 0);
                            }
                            else {
                                if (((Number(((prom2) & (64))) === Number(0)) ? 1 : 0)) {
                                    bank_index = ((5) | 0);
                                }
                                else {
                                    if (((Number(((prom2) & (128))) === Number(0)) ? 1 : 0)) {
                                        if (((Number(((prom2) & (8))) === Number(0)) ? 1 : 0)) {
                                            bank_index = ((7) | 0);
                                        }
                                        else {
                                            bank_index = ((6) | 0);
                                        }
                                    }
                                    else {
                                        return 0;
                                    }
                                }
                            }
                        }
                    }
                }
                if (runtime.readIndex(runtime.readIndex((members.m_bank_gfx ?? runtime.member("m_bank_gfx")), ((bpp) - (4))), bank_index)) {
                    return runtime.readIndex(runtime.readIndex((members.m_bank_gfx ?? runtime.member("m_bank_gfx")), ((bpp) - (4))), bank_index);
                }
                let tiles = (__L0 ? __L0("tiles") : runtime.macro("memregion", "tiles"));
                if (((Number(((524288) * (((bank_index) - (1))))) >= Number(runtime.container(tiles, "bytes"))) ? 1 : 0)) {
                    return 0;
                }
                for (gfx_index = ((0) | 0); (((gfx_index) < (32)) ? 1 : 0); gfx_index = ((((gfx_index) + (1))) | 0)) {
                    if (((((__t0 = (__L1 ?? runtime.memberCall(members.m_gfxdecode, "gfx", 0, undefined))(gfx_index)) == null ? 0 : Number(__t0)) === 0) ? 1 : 0)) {
                        break;
                    }
                }
                let srcdata = tiles["as_u8&"](((524288) * (((bank_index) - (1)))));
                switch (bpp) {
                    case 4:
                        {
                            (__L3 ?? runtime.memberCall(members.m_gfxdecode, "set_gfx", 0, undefined))(gfx_index, (__L2 ? __L2(h_m_palette, h_objlayout_4bpp, srcdata, 0, 64, 256) : runtime.macro("std::make_unique<gfx_element>", h_m_palette, h_objlayout_4bpp, srcdata, 0, 64, 256)));
                            break;
                        }
                    case 5:
                        {
                            (__L3 ?? runtime.memberCall(members.m_gfxdecode, "set_gfx", 0, undefined))(gfx_index, (__L2 ? __L2(h_m_palette, h_objlayout_5bpp, srcdata, 0, 64, 256) : runtime.macro("std::make_unique<gfx_element>", h_m_palette, h_objlayout_5bpp, srcdata, 0, 64, 256)));
                            break;
                        }
                    case 6:
                        {
                            (__L3 ?? runtime.memberCall(members.m_gfxdecode, "set_gfx", 0, undefined))(gfx_index, (__L2 ? __L2(h_m_palette, h_objlayout_6bpp, srcdata, 0, 64, 256) : runtime.macro("std::make_unique<gfx_element>", h_m_palette, h_objlayout_6bpp, srcdata, 0, 64, 256)));
                            break;
                        }
                    default:
                        {
                            (__L4 ? __L4("Unsupported bpp\n") : runtime.macro("fatalerror", "Unsupported bpp\n"));
                        }
                }
                runtime.memberCall((__L1 ?? runtime.memberCall(members.m_gfxdecode, "gfx", 0, undefined))(gfx_index), "set_granularity", 0, undefined)(8);
                runtime.writeIndex(runtime.writableMember("m_bank_color_shift"), gfx_index, ((bpp) - (3)));
                return (runtime.writeIndex(runtime.writableElement(runtime.writableMember("m_bank_gfx"), ((bpp) - (4))), bank_index, gfx_index));
            }
            function method_coin_counter_right_w(runtime, state) {
                const members = runtime.members;
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
            }
            function method_coin_counter_left_w(runtime, state) {
                const members = runtime.members;
                /* machine().bookkeeping().coin_counter_w(...)...: no effect */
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
                "int3state_r": method_int3state_r,
                "xscroll_w": method_xscroll_w,
                "yscroll_w": method_yscroll_w,
                "priority_w": method_priority_w,
                "bankselect_w": method_bankselect_w,
                "update_timers": method_update_timers,
                "video_int_ack_w": method_video_int_ack_w,
                "spriteram_w": method_spriteram_w,
                "trakball_r": method_trakball_r,
                "adc_r": method_adc_r,
                "adc_w": method_adc_w,
                "switch_6502_r": method_switch_6502_r,
                "video_start": method_video_start,
                "decode_gfx": method_decode_gfx,
                "get_bank": method_get_bank,
                "coin_counter_right_w": method_coin_counter_right_w,
                "coin_counter_left_w": method_coin_counter_left_w,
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
defined.compiledHandlerLinks = ["NAME", "address_offset_start_w", "bottom", "data_r", "fatalerror", "found", "in_w_0", "ioport", "left", "m_adc.address_offset_start_w", "m_adc.data_r", "m_adc.found", "m_ajsint.in_w_0", "m_alpha_tilemap.basemem_read", "m_alpha_tilemap.draw", "m_audiocpu.set_input_line", "m_gfxdecode.gfx", "m_gfxdecode.set_gfx", "m_int3off_timer.adjust", "m_maincpu.set_input_line", "m_mainlatch.acknowledge_w", "m_mob.bank", "m_mob.bitmap", "m_mob.code_lookup", "m_mob.color_lookup", "m_mob.draw_async", "m_mob.gfx_lookup", "m_mob.iterate_dirty_rects", "m_mob.set_bank", "m_mob.set_yscroll", "m_mob.spriteram", "m_outlatch.clear_w", "m_playfield_tilemap.basemem_read", "m_playfield_tilemap.draw", "m_playfield_tilemap.mark_all_dirty", "m_playfield_tilemap.set_scrollx", "m_playfield_tilemap.set_scrolly", "m_screen.scan_period", "m_screen.time_until_pos", "m_screen.update_partial", "m_screen.visible_area", "m_screen.vpos", "m_via.found", "m_via.reset", "m_yscroll_reset_timer.adjust", "machine", "machine().side_effects_disabled", "memregion", "rect.bottom", "rect.left", "rect.right", "rect.top", "reset", "right", "save_item", "set", "std::make_unique<gfx_element>", "tileinfo.set", "top"];
export default {
    machine: defined,
    createBoard: (config, regions, inputs, sinks) => createGeneratedBoard(defined, config, regions, inputs, sinks),
};
