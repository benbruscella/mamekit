import deviceData from './sega315_5246.device.ir.json' with { type: 'json' };
const definition = deviceData;
definition.compiledMethods = (() => {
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
    const __mame_table_0 = [0, 78, 160, 238];
    const __mame_table_1 = [0, 98, 160, 238];
    const cppScratch_draw_scanline_blitline_buffer = new Int32Array(new Uint8Array(Math.max(0, Number(256))));
    const cppScratch_draw_scanline_priority_selected = new Int32Array(new Uint8Array(Math.max(0, Number(256))));
    function method_sega315_5124_palette(runtime, palette) {
        const members = runtime.members;
        for (let i = ((0) | 0); (((i) < (64)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            let r = ((((i) & (3))) & 0xff);
            let g = ((((((i) & (12))) >>> (2))) & 0xff);
            let b = ((((((i) & (48))) >>> (4))) & 0xff);
            (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(i, __mame_table_0[((r) & 3)], __mame_table_0[((g) & 3)], __mame_table_1[((b) & 3)]) ?? 0);
        }
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(64, __mame_table_0[((0) & 3)], __mame_table_0[((0) & 3)], __mame_table_1[((0) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(65, __mame_table_0[((0) & 3)], __mame_table_0[((0) & 3)], __mame_table_1[((0) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(66, __mame_table_0[((0) & 3)], __mame_table_0[((2) & 3)], __mame_table_1[((0) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(67, __mame_table_0[((0) & 3)], __mame_table_0[((3) & 3)], __mame_table_1[((0) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(68, __mame_table_0[((0) & 3)], __mame_table_0[((0) & 3)], __mame_table_1[((1) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(69, __mame_table_0[((0) & 3)], __mame_table_0[((0) & 3)], __mame_table_1[((3) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(70, __mame_table_0[((1) & 3)], __mame_table_0[((0) & 3)], __mame_table_1[((0) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(71, __mame_table_0[((0) & 3)], __mame_table_0[((3) & 3)], __mame_table_1[((3) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(72, __mame_table_0[((2) & 3)], __mame_table_0[((0) & 3)], __mame_table_1[((0) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(73, __mame_table_0[((3) & 3)], __mame_table_0[((0) & 3)], __mame_table_1[((0) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(74, __mame_table_0[((1) & 3)], __mame_table_0[((1) & 3)], __mame_table_1[((0) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(75, __mame_table_0[((3) & 3)], __mame_table_0[((3) & 3)], __mame_table_1[((0) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(76, __mame_table_0[((0) & 3)], __mame_table_0[((1) & 3)], __mame_table_1[((0) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(77, __mame_table_0[((3) & 3)], __mame_table_0[((0) & 3)], __mame_table_1[((3) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(78, __mame_table_0[((1) & 3)], __mame_table_0[((1) & 3)], __mame_table_1[((1) & 3)]) ?? 0);
        (__deref_sega315_5124_palette(runtime, palette).set_pen_color?.(79, __mame_table_0[((3) & 3)], __mame_table_0[((3) & 3)], __mame_table_1[((3) & 3)]) ?? 0);
    }
    function __deref_sega315_5124_palette(runtime, p) {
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
    function method_vblank_end(runtime, vpos) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["screen"], __L1 = __l["screen().time_until_pos"];
        const h_m_line_timing = members.m_line_timing ?? 0;
        const h_m_nmi_timer = members.m_nmi_timer ?? 0;
        (__deref_vblank_end(runtime, h_m_nmi_timer).adjust?.(((__L1 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, runtime.readIndex(h_m_line_timing, 3)) ?? 0)) ?? 0);
    }
    function __deref_vblank_end(runtime, p) {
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
    function method_write_memory(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["space"];
        data = ((data) & 0xff);
        switch ((members.m_addrmode ?? 0)) {
            case 0:
            case 1:
            case 2:
                {
                    (((__L0 ? __L0() : runtime.macro("space"))).write_byte?.((((members.m_addr ?? 0)) & (16383)), data) ?? 0);
                    break;
                }
            case 3:
                {
                    method_cram_write(runtime, data);
                    break;
                }
        }
        members.m_buffer = ((data) & 0xff);
    }
    function method_cram_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_CRAM = members.m_CRAM ?? 0;
        let address = (((((members.m_addr ?? 0)) & ((members.m_cram_mask ?? 0)))) & 0xffff);
        if ((((data) !== (h_m_CRAM[address])) ? 1 : 0)) {
            h_m_CRAM[address] = data;
            members.m_cram_dirty = ((1) ? 1 : 0);
        }
    }
    function method_data_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_pending_control_write = ((0) ? 1 : 0);
        method_write_memory(runtime, data);
        members.m_addr = ((((members.m_addr) + (1))) & 0xffff);
    }
    function method_load_vram_addr(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        if ((members.m_pending_control_write ?? 0)) {
            members.m_addr = (((((((members.m_addr ?? 0)) & (65280))) | (data))) & 0xffff);
        }
        else {
            members.m_addr = ((((((data) << (8))) | ((((members.m_addr ?? 0)) & (255))))) & 0xffff);
        }
    }
    function method_control_write(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["space"], __L1 = __l["m_n_int_cb"];
        data = ((data) & 0xff);
        const h_m_reg = members.m_reg ?? 0;
        const h_m_line_timing = members.m_line_timing ?? 0;
        if ((((members.m_pending_control_write ?? 0)) ? 0 : 1)) {
            members.m_pending_control_write = ((1) ? 1 : 0);
            method_load_vram_addr(runtime, data);
        }
        else {
            let reg_num = ((0) | 0);
            members.m_pending_control_write = ((0) ? 1 : 0);
            members.m_addrmode = ((((((data) >>> (6))) & (3))) & 0xff);
            method_load_vram_addr(runtime, data);
            switch ((members.m_addrmode ?? 0)) {
                case 0:
                    {
                        members.m_buffer = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.((((members.m_addr ?? 0)) & (16383))) ?? 0)) & 0xff);
                        members.m_addr = ((((members.m_addr) + (1))) & 0xffff);
                        break;
                    }
                case 1:
                    {
                        break;
                    }
                case 2:
                    {
                        reg_num = ((((data) & (15))) | 0);
                        if ((((reg_num) >= (16)) ? 1 : 0)) {
                            break;
                        }
                        h_m_reg[reg_num] = (((members.m_addr ?? 0)) & (255));
                        0;
                        switch (reg_num) {
                            case 0:
                                {
                                    method_set_display_settings(runtime);
                                    if (((((members.m_addr ?? 0)) >>> (1)) & 1)) {
                                        0;
                                    }
                                    break;
                                }
                            case 1:
                                {
                                    method_set_display_settings(runtime);
                                    if ((((method_screen_hpos(runtime)) <= (24)) ? 1 : 0)) {
                                        members.m_display_disabled = (((((((h_m_reg[1]) >>> (6)) & 1)) ? 0 : 1)) ? 1 : 0);
                                    }
                                    break;
                                }
                            case 8:
                                {
                                    if (((Number(method_screen_hpos(runtime)) <= Number(runtime.readIndex(h_m_line_timing, 4))) ? 1 : 0)) {
                                        members.m_reg8copy = ((h_m_reg[8]) & 0xff);
                                    }
                                }
                        }
                        method_check_pending_flags(runtime);
                        if ((((((((((reg_num) === (0)) ? 1 : 0)) && ((members.m_hint_occurred ?? 0))) ? 1 : 0)) || (((((((reg_num) === (1)) ? 1 : 0)) && ((((members.m_status ?? 0)) & (128)))) ? 1 : 0))) ? 1 : 0)) {
                            if ((((((((((reg_num) === (0)) ? 1 : 0)) && ((((((h_m_reg[0]) >>> (4)) & 1)) ? 0 : 1))) ? 1 : 0)) || (((((((reg_num) === (1)) ? 1 : 0)) && ((((((h_m_reg[1]) >>> (5)) & 1)) ? 0 : 1))) ? 1 : 0))) ? 1 : 0)) {
                                if (((((members.m_n_int_state ?? 0)) === (0)) ? 1 : 0)) {
                                    members.m_n_int_state = ((1) | 0);
                                    (__L1 ? __L1(Number(0)) : typeof members.m_n_int_cb === 'function' ? members.m_n_int_cb(0) : runtime.invoke("m_n_int_cb", 0));
                                }
                            }
                            else {
                                members.m_n_int_state = ((0) | 0);
                                (__L1 ? __L1(Number(1)) : typeof members.m_n_int_cb === 'function' ? members.m_n_int_cb(1) : runtime.invoke("m_n_int_cb", 1));
                            }
                        }
                        members.m_addrmode = ((0) & 0xff);
                        break;
                    }
                case 3:
                    {
                        break;
                    }
            }
        }
    }
    function method_set_display_settings(runtime) {
        const members = runtime.members;
        members.m_y_pixels = ((192) | 0);
        method_select_display_mode(runtime);
        method_set_frame_timing(runtime);
        members.m_cram_dirty = ((1) ? 1 : 0);
    }
    function method_select_display_mode(runtime) {
        const members = runtime.members;
        const h_m_reg = members.m_reg ?? 0;
        let M1 = (((((h_m_reg[1]) >>> (4)) & 1)) ? 1 : 0);
        let M2 = (((((h_m_reg[0]) >>> (1)) & 1)) ? 1 : 0);
        let M3 = (((((h_m_reg[1]) >>> (3)) & 1)) ? 1 : 0);
        let M4 = (((((h_m_reg[0]) >>> (2)) & 1)) ? 1 : 0);
        if (M4) {
            members.m_vdp_mode = ((4) | 0);
            method_select_extended_res_mode4(runtime, M1, M2, M3);
        }
        else {
            if (((((((((M1) ? 0 : 1)) && (((M2) ? 0 : 1))) ? 1 : 0)) && (((M3) ? 0 : 1))) ? 1 : 0)) {
                members.m_vdp_mode = ((0) | 0);
            }
            else {
                if (((((((M1) && (((M2) ? 0 : 1))) ? 1 : 0)) && (((M3) ? 0 : 1))) ? 1 : 0)) {
                    members.m_vdp_mode = ((1) | 0);
                }
                else {
                    if (((((((((M1) ? 0 : 1)) && (M2)) ? 1 : 0)) && (((M3) ? 0 : 1))) ? 1 : 0)) {
                        members.m_vdp_mode = ((2) | 0);
                    }
                    else {
                        if (((((((((M1) ? 0 : 1)) && (((M2) ? 0 : 1))) ? 1 : 0)) && (M3)) ? 1 : 0)) {
                            members.m_vdp_mode = ((3) | 0);
                        }
                        else {
                            0;
                        }
                    }
                }
            }
        }
    }
    function method_select_extended_res_mode4(runtime, M1, M2, M3) {
        const members = runtime.members;
        if (M2) {
            if ((((M1) && (((M3) ? 0 : 1))) ? 1 : 0)) {
                members.m_y_pixels = ((224) | 0);
            }
            else {
                if ((((((M1) ? 0 : 1)) && (M3)) ? 1 : 0)) {
                    members.m_y_pixels = ((240) | 0);
                }
            }
        }
    }
    function method_set_frame_timing(runtime) {
        const members = runtime.members;
        const h_pal_192 = members.pal_192 ?? 0;
        const h_ntsc_192 = members.ntsc_192 ?? 0;
        const h_pal_224 = members.pal_224 ?? 0;
        const h_ntsc_224 = members.ntsc_224 ?? 0;
        const h_pal_240 = members.pal_240 ?? 0;
        const h_ntsc_240 = members.ntsc_240 ?? 0;
        switch ((members.m_y_pixels ?? 0)) {
            case 192:
                {
                    members.m_frame_timing = (((members.m_is_pal ?? 0)) ? (h_pal_192) : (h_ntsc_192));
                    break;
                }
            case 224:
                {
                    members.m_frame_timing = (((members.m_is_pal ?? 0)) ? (h_pal_224) : (h_ntsc_224));
                    break;
                }
            case 240:
                {
                    members.m_frame_timing = (((members.m_is_pal ?? 0)) ? (h_pal_240) : (h_ntsc_240));
                    break;
                }
        }
    }
    function method_screen_hpos(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["screen"], __L1 = __l["screen().hpos"];
        return ((runtime.divide(((__L1 ?? globalThis.mamekitMissingCall?.("screen().hpos"))?.() ?? 0), ((((((members.m_hcounter_divide ?? 0)) === (0)) ? 1 : 0)) ? (1) : ((members.m_hcounter_divide ?? 0))))) | 0);
    }
    function method_check_pending_flags(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_pending_flags_timer = members.m_pending_flags_timer ?? 0;
        const h_m_line_timing = members.m_line_timing ?? 0;
        if (((((((((members.m_pending_status ?? 0)) & (224))) ? 0 : 1)) && ((((members.m_pending_hint ?? 0)) ? 0 : 1))) ? 1 : 0)) {
            return;
        }
        let hpos = ((((((Number((__t0 = __deref_check_pending_flags(runtime, h_m_pending_flags_timer), typeof __t0.remaining === 'function' ? __t0.remaining() : typeof __t0.remaining === 'number' || typeof __t0.remaining === 'boolean' ? __t0.remaining : runtime.container(h_m_pending_flags_timer, "remaining"))) === Number(0)) ? 1 : 0)) ? (341) : (method_screen_hpos(runtime)))) | 0);
        if (((((members.m_pending_hint ?? 0)) && (((Number(hpos) >= Number(runtime.readIndex(h_m_line_timing, 2))) ? 1 : 0))) ? 1 : 0)) {
            members.m_pending_hint = ((0) ? 1 : 0);
            members.m_hint_occurred = ((1) ? 1 : 0);
        }
        if (((((((members.m_pending_status ?? 0)) & (128))) && (((Number(hpos) >= Number(runtime.readIndex(h_m_line_timing, 1))) ? 1 : 0))) ? 1 : 0)) {
            members.m_pending_status = ((((members.m_pending_status) & (-129))) & 0xff);
            members.m_status = ((((members.m_status) | (128))) & 0xff);
        }
        if (((((((members.m_pending_status ?? 0)) & (64))) && (((Number(hpos) >= Number(runtime.readIndex(h_m_line_timing, 6))) ? 1 : 0))) ? 1 : 0)) {
            members.m_pending_status = ((((members.m_pending_status) & (-65))) & 0xff);
            members.m_status = ((((members.m_status) | (64))) & 0xff);
            members.m_status = ((((members.m_status) & ((((members.m_pending_status ?? 0)) | (224))))) & 0xff);
            members.m_pending_status = ((((members.m_pending_status) | (-225))) & 0xff);
        }
        if (((((((members.m_pending_status ?? 0)) & (32))) && ((((hpos) >= ((members.m_pending_sprcol_x ?? 0))) ? 1 : 0))) ? 1 : 0)) {
            members.m_pending_status = ((((members.m_pending_status) & (-33))) & 0xff);
            members.m_status = ((((members.m_status) | (32))) & 0xff);
            members.m_pending_sprcol_x = ((0) | 0);
        }
    }
    function __deref_check_pending_flags(runtime, p) {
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
    function method_name_row_mode4(runtime, row) {
        const members = runtime.members;
        row = ((row) & 0xffff);
        return ((row) & 0xffff);
    }
    function method_tile1_select_mode4(runtime, tile_number) {
        const members = runtime.members;
        tile_number = ((tile_number) & 0xffff);
        return ((tile_number) & 0xffff);
    }
    function method_tile2_select_mode4(runtime, tile_number) {
        const members = runtime.members;
        tile_number = ((tile_number) & 0xffff);
        return ((tile_number) & 0xffff);
    }
    function method_draw_scanline_mode4(runtime, line_buffer, priority_selected, line) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["space"];
        let __t0, __t1, __t2;
        const h_m_reg = members.m_reg ?? 0;
        const h_m_current_palette = members.m_current_palette ?? 0;
        let x_scroll = ((((((((((h_m_reg[0]) >>> (6)) & 1)) && ((((line) < (16)) ? 1 : 0))) ? 1 : 0)) ? (0) : ((members.m_reg8copy ?? 0)))) | 0);
        let x_scroll_start_column = ((((32) - (((x_scroll) >> (3))))) | 0);
        let fine_x_scroll = ((((x_scroll) & (7))) | 0);
        let scroll_mod = ((0) | 0);
        let name_base = ((0) & 0xffff);
        if (((((members.m_y_pixels ?? 0)) !== (192)) ? 1 : 0)) {
            name_base = ((((((((h_m_reg[2]) & (12))) << (10))) | (1792))) & 0xffff);
            scroll_mod = ((256) | 0);
        }
        else {
            name_base = ((((((h_m_reg[2]) << (10))) & (14336))) & 0xffff);
            scroll_mod = ((224) | 0);
        }
        for (let tile_column = ((0) | 0); (((tile_column) < (32)) ? 1 : 0); tile_column = ((((tile_column) + (1))) | 0)) {
            let tile_line = ((0) | 0);
            let table_column = ((((((((tile_column) + (x_scroll_start_column))) & (31))) << (1))) | 0);
            let y_scroll = ((((((((((h_m_reg[0]) >>> (7)) & 1)) && ((((tile_column) > (23)) ? 1 : 0))) ? 1 : 0)) ? (0) : ((members.m_reg9copy ?? 0)))) | 0);
            let name_row = (((__t0 = ((((__shr_draw_scanline_mode4(runtime, ((((line) + (y_scroll))) % (scroll_mod)), 3)) << (6))) & 0xffff), ((__t0) & 0xffff))) & 0xffff);
            let tile_data = (((((__L0 ? __L0() : runtime.macro("space"))).read_word?.(((((name_base) + (name_row))) + (table_column))) ?? 0)) & 0xffff);
            let tile1_selected = (((__t1 = ((((tile_data) & (511))) & 0xffff), ((__t1) & 0xffff))) | 0);
            let tile2_selected = (((__t2 = ((((tile_data) & (511))) & 0xffff), ((__t2) & 0xffff))) | 0);
            let priority_select = ((((tile_data) & (4096))) | 0);
            let palette_selected = (((((tile_data) >>> (11)) & 1)) | 0);
            let vert_selected = (((((tile_data) >>> (10)) & 1)) | 0);
            let horiz_selected = (((((tile_data) >>> (9)) & 1)) | 0);
            tile_line = ((((line) - (((((7) - (((y_scroll) & (7))))) + (1))))) | 0);
            if (vert_selected) {
                tile_line = ((((7) - (tile_line))) | 0);
            }
            let bit_plane_0 = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((((tile1_selected) << (5))) + (((((tile_line) & (7))) << (2))))) + (0))) ?? 0)) & 0xff);
            let bit_plane_1 = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((((tile1_selected) << (5))) + (((((tile_line) & (7))) << (2))))) + (1))) ?? 0)) & 0xff);
            let bit_plane_2 = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((((tile2_selected) << (5))) + (((((tile_line) & (7))) << (2))))) + (2))) ?? 0)) & 0xff);
            let bit_plane_3 = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((((tile2_selected) << (5))) + (((((tile_line) & (7))) << (2))))) + (3))) ?? 0)) & 0xff);
            if (((((((tile_column) === (0)) ? 1 : 0)) && ((((fine_x_scroll) > (0)) ? 1 : 0))) ? 1 : 0)) {
                method_draw_leftmost_pixels_mode4(runtime, line_buffer, priority_selected, fine_x_scroll, palette_selected, tile_line);
            }
            for (let pixel_x = ((0) | 0); (((pixel_x) < (8)) ? 1 : 0); pixel_x = ((((pixel_x) + (1))) | 0)) {
                let pen_bit_0 = (((((bit_plane_0) >>> (((7) - (pixel_x)))) & 1)) & 0xff);
                let pen_bit_1 = (((((bit_plane_1) >>> (((7) - (pixel_x)))) & 1)) & 0xff);
                let pen_bit_2 = (((((bit_plane_2) >>> (((7) - (pixel_x)))) & 1)) & 0xff);
                let pen_bit_3 = (((((bit_plane_3) >>> (((7) - (pixel_x)))) & 1)) & 0xff);
                let pen_selected = ((((((((((pen_bit_3) << (3))) | (((pen_bit_2) << (2))))) | (((pen_bit_1) << (1))))) | (pen_bit_0))) & 0xff);
                if (palette_selected) {
                    pen_selected = ((((pen_selected) | (16))) & 0xff);
                }
                let pixel_plot_x = ((((((horiz_selected) ? 0 : 1)) ? (pixel_x) : (((7) - (pixel_x))))) | 0);
                pixel_plot_x = ((((((fine_x_scroll) + (((tile_column) << (3))))) + (pixel_plot_x))) | 0);
                if ((((pixel_plot_x) < (256)) ? 1 : 0)) {
                    runtime.writeIndex(line_buffer, pixel_plot_x, h_m_current_palette[pen_selected]);
                    runtime.writeIndex(priority_selected, pixel_plot_x, ((priority_select) | (((pen_selected) & (15)))));
                }
            }
        }
    }
    function __shr_draw_scanline_mode4(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number') {
            if (a < 0)
                return a >> b;
            if (a <= 0xffffffff)
                return a >>> b;
            return Math.floor(a / 2 ** b);
        }
        return runtime.shiftRight(a, b);
    }
    function method_draw_leftmost_pixels_mode4(runtime, line_buffer, priority_selected, fine_x_scroll, palette_selected, tile_line) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["space"];
        const h_m_current_palette = members.m_current_palette ?? 0;
        let pixel_x = ((4) | 0);
        let parse_line = ((((tile_line) - (1))) | 0);
        let tile_selected = ((256) | 0);
        let tmp_bit_plane_1 = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((((tile_selected) << (5))) + (((((parse_line) & (7))) << (2))))) + (1))) ?? 0)) | 0);
        let pen_bit_1 = (((((tmp_bit_plane_1) >>> (((7) - (pixel_x)))) & 1)) & 0xff);
        for (let pixel_plot_x = ((0) | 0); (((pixel_plot_x) < (fine_x_scroll)) ? 1 : 0); pixel_plot_x = ((((pixel_plot_x) + (1))) | 0)) {
            runtime.writeIndex(line_buffer, pixel_plot_x, h_m_current_palette[((pen_bit_1) ? (16) : (0))]);
            runtime.writeIndex(priority_selected, pixel_plot_x, 0);
        }
    }
    function method_sprite_attribute_extra_offset_mode4(runtime, offset) {
        const members = runtime.members;
        offset = ((offset) & 0xff);
        return ((offset) & 0xff);
    }
    function method_sprite_tile_select_mode4(runtime, tile_number) {
        const members = runtime.members;
        tile_number = ((tile_number) & 0xff);
        return ((tile_number) & 0xff);
    }
    function method_draw_sprites_mode4(runtime, line_buffer, priority_selected, line) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["space"];
        const h_m_sprite_x = members.m_sprite_x ?? 0;
        const h_m_sprite_tile_selected = members.m_sprite_tile_selected ?? 0;
        const h_m_sprite_pattern_line = members.m_sprite_pattern_line ?? 0;
        const h_m_max_sprite_zoom_hcount = members.m_max_sprite_zoom_hcount ?? 0;
        const h_m_current_palette = members.m_current_palette ?? 0;
        if (((((members.m_display_disabled ?? 0)) || (((((members.m_sprite_count ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) {
            return;
        }
        let sprite_col_occurred = ((0) ? 1 : 0);
        let sprite_col_x = ((255) | 0);
        let collision_buffer = [0];
        for (let sprite_buffer_index = (((((members.m_sprite_count ?? 0)) - (1))) | 0); (((sprite_buffer_index) >= (0)) ? 1 : 0); sprite_buffer_index = ((((sprite_buffer_index) - (1))) | 0)) {
            let sprite_x = ((h_m_sprite_x[sprite_buffer_index]) | 0);
            let sprite_tile_selected = ((h_m_sprite_tile_selected[sprite_buffer_index]) | 0);
            let sprite_pattern_line = ((h_m_sprite_pattern_line[sprite_buffer_index]) & 0xffff);
            let zoom_scale = (((((((sprite_buffer_index) < (h_m_max_sprite_zoom_hcount)) ? 1 : 0)) ? ((members.m_sprite_zoom_scale ?? 0)) : (1))) | 0);
            let bit_plane_0 = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((((sprite_tile_selected) << (5))) + (sprite_pattern_line))) + (0))) ?? 0)) & 0xff);
            let bit_plane_1 = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((((sprite_tile_selected) << (5))) + (sprite_pattern_line))) + (1))) ?? 0)) & 0xff);
            let bit_plane_2 = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((((sprite_tile_selected) << (5))) + (sprite_pattern_line))) + (2))) ?? 0)) & 0xff);
            let bit_plane_3 = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((((sprite_tile_selected) << (5))) + (sprite_pattern_line))) + (3))) ?? 0)) & 0xff);
            for (let pixel_x = ((0) | 0); (((pixel_x) < (8)) ? 1 : 0); pixel_x = ((((pixel_x) + (1))) | 0)) {
                let pen_bit_0 = (((((bit_plane_0) >>> (((7) - (pixel_x)))) & 1)) & 0xff);
                let pen_bit_1 = (((((bit_plane_1) >>> (((7) - (pixel_x)))) & 1)) & 0xff);
                let pen_bit_2 = (((((bit_plane_2) >>> (((7) - (pixel_x)))) & 1)) & 0xff);
                let pen_bit_3 = (((((bit_plane_3) >>> (((7) - (pixel_x)))) & 1)) & 0xff);
                let pen_selected = ((((((((((((pen_bit_3) << (3))) | (((pen_bit_2) << (2))))) | (((pen_bit_1) << (1))))) | (pen_bit_0))) | (16))) & 0xff);
                if ((((pen_selected) === (16)) ? 1 : 0)) {
                    continue;
                }
                let pixel_plot_x = ((0) | 0);
                if ((((zoom_scale) > (1)) ? 1 : 0)) {
                    pixel_plot_x = ((((sprite_x) + (((pixel_x) << (1))))) | 0);
                }
                else {
                    pixel_plot_x = ((((sprite_x) + (pixel_x))) | 0);
                }
                for (let zoom = ((0) | 0); (((zoom) < (zoom_scale)) ? 1 : 0); zoom = ((((zoom) + (1))) | 0)) {
                    pixel_plot_x = ((((pixel_plot_x) + (zoom))) | 0);
                    if (((((((pixel_plot_x) < (0)) ? 1 : 0)) || ((((pixel_plot_x) > (255)) ? 1 : 0))) ? 1 : 0)) {
                        continue;
                    }
                    if (((((runtime.readIndex(priority_selected, pixel_plot_x)) & (4096))) ? 0 : 1)) {
                        runtime.writeIndex(line_buffer, pixel_plot_x, h_m_current_palette[pen_selected]);
                        runtime.writeIndex(priority_selected, pixel_plot_x, pen_selected);
                    }
                    else {
                        if (((Number(runtime.readIndex(priority_selected, pixel_plot_x)) === Number(4096)) ? 1 : 0)) {
                            runtime.writeIndex(line_buffer, pixel_plot_x, h_m_current_palette[pen_selected]);
                            runtime.writeIndex(priority_selected, pixel_plot_x, pen_selected);
                        }
                    }
                    if (((((collision_buffer[pixel_plot_x] ?? 0)) !== (1)) ? 1 : 0)) {
                        collision_buffer[pixel_plot_x] = 1;
                    }
                    else {
                        sprite_col_occurred = ((1) ? 1 : 0);
                        sprite_col_x = ((cppMin(+(sprite_col_x), +(pixel_plot_x))) | 0);
                    }
                }
            }
            if (sprite_col_occurred) {
                method_sprite_collision(runtime, line, sprite_col_x);
            }
        }
    }
    function method_sprite_collision(runtime, line, sprite_col_x) {
        const members = runtime.members;
        const h_m_reg = members.m_reg ?? 0;
        const h_m_line_timing = members.m_line_timing ?? 0;
        if (((((((h_m_reg[0]) >>> (5)) & 1)) && ((((sprite_col_x) < (8)) ? 1 : 0))) ? 1 : 0)) {
            return;
        }
        members.m_pending_status = ((((members.m_pending_status) | (32))) & 0xff);
        members.m_pending_sprcol_x = ((__add_sprite_collision(runtime, runtime.readIndex(h_m_line_timing, 7), sprite_col_x)) | 0);
    }
    function __add_sprite_collision(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function method_draw_sprites_tms9918_mode(runtime, line_buffer, line) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["space"];
        const h_m_sprite_x = members.m_sprite_x ?? 0;
        const h_m_sprite_tile_selected = members.m_sprite_tile_selected ?? 0;
        const h_m_sprite_pattern_line = members.m_sprite_pattern_line ?? 0;
        const h_m_sprite_flags = members.m_sprite_flags ?? 0;
        const h_m_max_sprite_zoom_hcount = members.m_max_sprite_zoom_hcount ?? 0;
        const h_m_current_palette = members.m_current_palette ?? 0;
        if (((((members.m_display_disabled ?? 0)) || (((((members.m_sprite_count ?? 0)) === (0)) ? 1 : 0))) ? 1 : 0)) {
            return;
        }
        let sprite_col_occurred = ((0) ? 1 : 0);
        let sprite_col_x = ((255) | 0);
        let collision_buffer = [0];
        for (let sprite_buffer_index = (((((members.m_sprite_count ?? 0)) - (1))) | 0); (((sprite_buffer_index) >= (0)) ? 1 : 0); sprite_buffer_index = ((((sprite_buffer_index) - (1))) | 0)) {
            let sprite_x = ((h_m_sprite_x[sprite_buffer_index]) | 0);
            let sprite_tile_selected = ((h_m_sprite_tile_selected[sprite_buffer_index]) | 0);
            let sprite_pattern_line = ((h_m_sprite_pattern_line[sprite_buffer_index]) & 0xffff);
            let flags = ((h_m_sprite_flags[sprite_buffer_index]) & 0xff);
            let pen_selected = ((((0) + (((flags) & (15))))) | 0);
            let zoom_scale = (((((((sprite_buffer_index) < (h_m_max_sprite_zoom_hcount)) ? 1 : 0)) ? ((members.m_sprite_zoom_scale ?? 0)) : (1))) | 0);
            if ((((flags) >>> (7)) & 1)) {
                sprite_x = ((((sprite_x) - (32))) | 0);
            }
            for (let height = ((8) | 0); (((height) <= ((members.m_sprite_height ?? 0))) ? 1 : 0); height = ((((height) + (8))) | 0)) {
                if ((((height) === (16)) ? 1 : 0)) {
                    sprite_tile_selected = ((((sprite_tile_selected) + (2))) | 0);
                    sprite_x = ((((sprite_x) + ((((((zoom_scale) > (1)) ? 1 : 0)) ? (16) : (8))))) | 0);
                }
                let pattern = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((sprite_pattern_line) + (((sprite_tile_selected) * (8))))) ?? 0)) & 0xff);
                for (let pixel_x = ((0) | 0); (((pixel_x) < (8)) ? 1 : 0); pixel_x = ((((pixel_x) + (1))) | 0)) {
                    if ((((pen_selected) && ((((pattern) >>> (((7) - (pixel_x)))) & 1))) ? 1 : 0)) {
                        let pixel_plot_x = ((0) | 0);
                        if ((((zoom_scale) > (1)) ? 1 : 0)) {
                            pixel_plot_x = ((((sprite_x) + (((pixel_x) << (1))))) | 0);
                        }
                        else {
                            pixel_plot_x = ((((sprite_x) + (pixel_x))) | 0);
                        }
                        for (let zoom = ((0) | 0); (((zoom) < (zoom_scale)) ? 1 : 0); zoom = ((((zoom) + (1))) | 0)) {
                            pixel_plot_x = ((((pixel_plot_x) + (zoom))) | 0);
                            if (((((((pixel_plot_x) < (0)) ? 1 : 0)) || ((((pixel_plot_x) > (255)) ? 1 : 0))) ? 1 : 0)) {
                                continue;
                            }
                            runtime.writeIndex(line_buffer, pixel_plot_x, h_m_current_palette[pen_selected]);
                            if (((((collision_buffer[pixel_plot_x] ?? 0)) !== (1)) ? 1 : 0)) {
                                collision_buffer[pixel_plot_x] = 1;
                            }
                            else {
                                sprite_col_occurred = ((1) ? 1 : 0);
                                sprite_col_x = ((cppMin(+(sprite_col_x), +(pixel_plot_x))) | 0);
                            }
                        }
                    }
                }
            }
            if (sprite_col_occurred) {
                method_sprite_collision(runtime, line, sprite_col_x);
            }
        }
    }
    function method_draw_scanline_mode2(runtime, line_buffer, line) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["space"];
        const h_m_reg = members.m_reg ?? 0;
        const h_m_current_palette = members.m_current_palette ?? 0;
        let name_base = ((((((h_m_reg[2]) & (15))) << (10))) & 0xffff);
        let color_base = ((((((h_m_reg[3]) & (128))) << (6))) & 0xffff);
        let color_mask = ((((((((h_m_reg[3]) & (127))) << (3))) | (7))) | 0);
        let pattern_base = ((((((h_m_reg[4]) & (4))) << (11))) & 0xffff);
        let pattern_mask = ((((((((h_m_reg[4]) & (3))) << (8))) | (255))) | 0);
        let pattern_offset = ((((((line) & (192))) << (2))) | 0);
        let name_row_base = ((((name_base) + (((((line) >> (3))) * (32))))) & 0xffff);
        for (let tile_column = ((0) | 0); (((tile_column) < (32)) ? 1 : 0); tile_column = ((((tile_column) + (1))) | 0)) {
            let name = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((name_row_base) + (tile_column))) ?? 0)) & 0xff);
            let pattern = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((pattern_base) + (((((((pattern_offset) + (name))) & (pattern_mask))) * (8))))) + (((line) & (7))))) ?? 0)) & 0xff);
            let colors = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((color_base) + (((((((pattern_offset) + (name))) & (color_mask))) * (8))))) + (((line) & (7))))) ?? 0)) & 0xff);
            for (let pixel_x = ((0) | 0); (((pixel_x) < (8)) ? 1 : 0); pixel_x = ((((pixel_x) + (1))) | 0)) {
                let pixel_plot_x = ((((((tile_column) << (3))) + (pixel_x))) | 0);
                let pen_selected = ((0) & 0xff);
                if ((((pattern) >>> (((7) - (pixel_x)))) & 1)) {
                    pen_selected = ((((colors) >>> (4))) & 0xff);
                }
                else {
                    pen_selected = ((((colors) & (15))) & 0xff);
                }
                if (((pen_selected) ? 0 : 1)) {
                    pen_selected = ((((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))) & 0xff);
                }
                pen_selected = ((((pen_selected) + (0))) & 0xff);
                runtime.writeIndex(line_buffer, pixel_plot_x, h_m_current_palette[pen_selected]);
            }
        }
    }
    function method_draw_scanline_mode0(runtime, line_buffer, line) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["space"];
        const h_m_reg = members.m_reg ?? 0;
        const h_m_current_palette = members.m_current_palette ?? 0;
        let name_base = ((((((h_m_reg[2]) & (15))) << (10))) & 0xffff);
        let color_base = ((((((h_m_reg[3]) << (6))) & (16383))) & 0xffff);
        let pattern_base = ((((((h_m_reg[4]) << (11))) & (16383))) & 0xffff);
        let name_row_base = ((((name_base) + (((((line) >> (3))) * (32))))) & 0xffff);
        for (let tile_column = ((0) | 0); (((tile_column) < (32)) ? 1 : 0); tile_column = ((((tile_column) + (1))) | 0)) {
            let name = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((name_row_base) + (tile_column))) ?? 0)) & 0xff);
            let pattern = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((pattern_base) + (((name) << (3))))) + (((line) & (7))))) ?? 0)) & 0xff);
            let colors = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((color_base) + (((name) >>> (3))))) ?? 0)) & 0xff);
            for (let pixel_x = ((0) | 0); (((pixel_x) < (8)) ? 1 : 0); pixel_x = ((((pixel_x) + (1))) | 0)) {
                let pen_selected = ((0) | 0);
                let pixel_plot_x = ((((((tile_column) << (3))) + (pixel_x))) | 0);
                if ((((pattern) >>> (((7) - (pixel_x)))) & 1)) {
                    pen_selected = ((((colors) >>> (4))) | 0);
                }
                else {
                    pen_selected = ((((colors) & (15))) | 0);
                }
                if (((pen_selected) ? 0 : 1)) {
                    pen_selected = ((((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))) | 0);
                }
                pen_selected = ((((pen_selected) + (0))) | 0);
                runtime.writeIndex(line_buffer, pixel_plot_x, h_m_current_palette[pen_selected]);
            }
        }
    }
    function method_draw_scanline_mode1(runtime, line_buffer, line) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["space"];
        const h_m_reg = members.m_reg ?? 0;
        const h_m_current_palette = members.m_current_palette ?? 0;
        let name_base = ((((((h_m_reg[2]) & (15))) << (10))) & 0xffff);
        let pattern_base = ((((((h_m_reg[4]) << (11))) & (16383))) & 0xffff);
        let name_row_base = ((((name_base) + (((((line) >> (3))) * (32))))) & 0xffff);
        for (let pixel_plot_x = ((0) | 0); (((pixel_plot_x) < (8)) ? 1 : 0); pixel_plot_x = ((((pixel_plot_x) + (1))) | 0)) {
            runtime.writeIndex(line_buffer, pixel_plot_x, h_m_current_palette[((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))]);
        }
        for (let tile_column = ((0) | 0); (((tile_column) < (40)) ? 1 : 0); tile_column = ((((tile_column) + (1))) | 0)) {
            let name = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((name_row_base) + (tile_column))) ?? 0)) & 0xff);
            let pattern = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((pattern_base) + (((name) << (3))))) + (((line) & (7))))) ?? 0)) & 0xff);
            for (let pixel_x = ((0) | 0); (((pixel_x) < (6)) ? 1 : 0); pixel_x = ((((pixel_x) + (1))) | 0)) {
                let pixel_plot_x = ((((((((tile_column) * (6))) + (pixel_x))) + (8))) | 0);
                let pen_selected = ((0) | 0);
                if ((((pattern) >>> (((7) - (pixel_x)))) & 1)) {
                    pen_selected = ((((h_m_reg[7]) >>> (4))) | 0);
                }
                else {
                    pen_selected = ((((h_m_reg[7]) & (15))) | 0);
                }
                if (((pen_selected) ? 0 : 1)) {
                    pen_selected = ((((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))) | 0);
                }
                pen_selected = ((((pen_selected) + (0))) | 0);
                runtime.writeIndex(line_buffer, pixel_plot_x, h_m_current_palette[pen_selected]);
            }
        }
        for (let pixel_plot_x = ((248) | 0); (((pixel_plot_x) < (256)) ? 1 : 0); pixel_plot_x = ((((pixel_plot_x) + (1))) | 0)) {
            runtime.writeIndex(line_buffer, pixel_plot_x, h_m_current_palette[((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))]);
        }
    }
    function method_draw_scanline_mode3(runtime, line_buffer, line) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["space"];
        const h_m_reg = members.m_reg ?? 0;
        const h_m_current_palette = members.m_current_palette ?? 0;
        let name_base = ((((((h_m_reg[2]) & (15))) << (10))) & 0xffff);
        let pattern_base = ((((((h_m_reg[4]) << (11))) & (16383))) & 0xffff);
        let name_row_base = ((((name_base) + (((((line) >> (3))) * (32))))) & 0xffff);
        for (let tile_column = ((0) | 0); (((tile_column) < (32)) ? 1 : 0); tile_column = ((((tile_column) + (1))) | 0)) {
            let name = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((name_row_base) + (tile_column))) ?? 0)) & 0xff);
            let pattern = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((((pattern_base) + (((name) << (3))))) + (((((((line) >> (3))) & (3))) << (1))))) + (((((line) & (4))) >>> (2))))) ?? 0)) & 0xff);
            for (let pixel_x = ((0) | 0); (((pixel_x) < (8)) ? 1 : 0); pixel_x = ((((pixel_x) + (1))) | 0)) {
                let pixel_plot_x = ((((((tile_column) << (3))) + (pixel_x))) | 0);
                let pen_selected = ((((((pattern) >>> ((((~pixel_x)) & (4))))) & (15))) | 0);
                if (((pen_selected) ? 0 : 1)) {
                    pen_selected = ((((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))) | 0);
                }
                pen_selected = ((((pen_selected) + (0))) | 0);
                runtime.writeIndex(line_buffer, pixel_plot_x, h_m_current_palette[pen_selected]);
            }
        }
    }
    function method_sega315_5124_device__cram_write(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_CRAM = members.m_CRAM ?? 0;
        let address = (((((members.m_addr ?? 0)) & ((members.m_cram_mask ?? 0)))) & 0xffff);
        if ((((data) !== (h_m_CRAM[address])) ? 1 : 0)) {
            h_m_CRAM[address] = data;
            members.m_cram_dirty = ((1) ? 1 : 0);
        }
    }
    function method_screen_update(runtime, screen, bitmap, cliprect) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["copybitmap"];
        (__L0 ? __L0(bitmap, (members.m_tmpbitmap ?? 0), 0, 0, 0, 0, cliprect) : runtime.macro("copybitmap", bitmap, (members.m_tmpbitmap ?? 0), 0, 0, 0, 0, cliprect));
        return ((0) >>> 0);
    }
    function method_eol_flag_check(runtime, param) {
        const members = runtime.members;
        method_check_pending_flags(runtime);
    }
    function method_draw_lborder(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["rectangle"], __L1 = __l["m_palette_lut.pen"];
        const h_m_current_palette = members.m_current_palette ?? 0;
        const h_m_reg = members.m_reg ?? 0;
        const h_m_palette_lut = members.m_palette_lut ?? 0;
        let rec = (__L0 ? __L0() : runtime.macro("rectangle"));
        rec.min_y = (rec.max_y = param);
        method_update_palette(runtime);
        rec.min_x = 50;
        rec.max_x = 62;
        ((members.m_tmpbitmap).fill?.((__L1 ? __L1(h_m_current_palette[((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))]) : ((h_m_palette_lut)?.pen?.(h_m_current_palette[((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))]) ?? 0)), rec) ?? 0);
        ((members.m_y1_bitmap).fill?.(((((h_m_reg[7]) & (15))) ? (1) : (0)), rec) ?? 0);
    }
    function method_update_palette(runtime) {
        const members = runtime.members;
        const h_m_current_palette = members.m_current_palette ?? 0;
        const h_m_CRAM = members.m_CRAM ?? 0;
        if ((((members.m_cram_dirty ?? 0)) ? 0 : 1)) {
            return;
        }
        members.m_cram_dirty = ((0) ? 1 : 0);
        if (((((members.m_vdp_mode ?? 0)) !== (4)) ? 1 : 0)) {
            for (let i = ((0) | 0); (((i) < (16)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                h_m_current_palette[i] = ((64) + (i));
            }
            return;
        }
        for (let i = ((0) | 0); (((i) < (32)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            h_m_current_palette[i] = ((h_m_CRAM[i]) & (63));
        }
    }
    function method_draw_rborder(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["rectangle"], __L1 = __l["m_palette_lut.pen"];
        const h_m_current_palette = members.m_current_palette ?? 0;
        const h_m_reg = members.m_reg ?? 0;
        const h_m_palette_lut = members.m_palette_lut ?? 0;
        let rec = (__L0 ? __L0() : runtime.macro("rectangle"));
        rec.min_y = (rec.max_y = param);
        method_update_palette(runtime);
        rec.min_x = 319;
        rec.max_x = runtime.subtract(__add_draw_rborder(runtime, rec.min_x, 15), 1);
        ((members.m_tmpbitmap).fill?.((__L1 ? __L1(h_m_current_palette[((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))]) : ((h_m_palette_lut)?.pen?.(h_m_current_palette[((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))]) ?? 0)), rec) ?? 0);
        ((members.m_y1_bitmap).fill?.(((((h_m_reg[7]) & (15))) ? (1) : (0)), rec) ?? 0);
    }
    function __add_draw_rborder(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function method_trigger_hint(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_n_int_cb"];
        const h_m_reg = members.m_reg ?? 0;
        if (((((members.m_pending_hint ?? 0)) || ((members.m_hint_occurred ?? 0))) ? 1 : 0)) {
            if ((((h_m_reg[0]) >>> (4)) & 1)) {
                members.m_n_int_state = ((0) | 0);
                (__L0 ? __L0(Number(1)) : typeof members.m_n_int_cb === 'function' ? members.m_n_int_cb(1) : runtime.invoke("m_n_int_cb", 1));
            }
        }
    }
    function method_trigger_vint(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_n_int_cb"];
        const h_m_reg = members.m_reg ?? 0;
        if (((((((members.m_pending_status ?? 0)) & (128))) || ((((members.m_status ?? 0)) & (128)))) ? 1 : 0)) {
            if ((((h_m_reg[1]) >>> (5)) & 1)) {
                members.m_n_int_state = ((0) | 0);
                (__L0 ? __L0(Number(1)) : typeof members.m_n_int_cb === 'function' ? members.m_n_int_cb(1) : runtime.invoke("m_n_int_cb", 1));
            }
        }
    }
    function method_update_nmi(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_n_nmi_cb"];
        if ((((members.m_n_nmi_in_state ?? 0)) ? 0 : 1)) {
            if ((members.m_n_nmi_state ?? 0)) {
                (__L0 ? __L0(Number(1)) : typeof members.m_n_nmi_cb === 'function' ? members.m_n_nmi_cb(1) : runtime.invoke("m_n_nmi_cb", 1));
            }
        }
        else {
            if ((((members.m_n_nmi_state ?? 0)) ? 0 : 1)) {
                (__L0 ? __L0(Number(0)) : typeof members.m_n_nmi_cb === 'function' ? members.m_n_nmi_cb(0) : runtime.invoke("m_n_nmi_cb", 0));
            }
        }
        members.m_n_nmi_state = (((members.m_n_nmi_in_state ?? 0)) | 0);
    }
    function method_process_line_timer(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["screen"], __L1 = __l["screen().vpos"], __L2 = __l["m_n_csync_cb"], __L3 = __l["screen().time_until_pos"], __L4 = __l["m_vblank_cb"];
        const h_m_reg = members.m_reg ?? 0;
        const h_m_line_timing = members.m_line_timing ?? 0;
        const h_m_hint_timer = members.m_hint_timer ?? 0;
        const h_m_vint_timer = members.m_vint_timer ?? 0;
        const h_m_lborder_timer = members.m_lborder_timer ?? 0;
        const h_m_rborder_timer = members.m_rborder_timer ?? 0;
        const h_m_draw_timer = members.m_draw_timer ?? 0;
        let vpos = ((((__L1 ?? globalThis.mamekitMissingCall?.("screen().vpos"))?.() ?? 0)) | 0);
        let vpos_limit = ((__add_process_line_timer(runtime, __add_process_line_timer(runtime, __add_process_line_timer(runtime, __add_process_line_timer(runtime, __add_process_line_timer(runtime, runtime.readIndex((members.m_frame_timing ?? 0), 0), runtime.readIndex((members.m_frame_timing ?? 0), 1)), runtime.readIndex((members.m_frame_timing ?? 0), 2)), runtime.readIndex((members.m_frame_timing ?? 0), 3)), runtime.readIndex((members.m_frame_timing ?? 0), 4)), runtime.readIndex((members.m_frame_timing ?? 0), 5))) | 0);
        members.m_display_disabled = (((((((h_m_reg[1]) >>> (6)) & 1)) ? 0 : 1)) ? 1 : 0);
        members.m_reg8copy = ((h_m_reg[8]) & 0xff);
        if (((((((vpos) === (0)) ? 1 : 0)) || (((Number(vpos) > Number(__add_process_line_timer(runtime, runtime.readIndex((members.m_frame_timing ?? 0), 0), 1))) ? 1 : 0))) ? 1 : 0)) {
            (__L2 ? __L2(Number(0)) : typeof members.m_n_csync_cb === 'function' ? members.m_n_csync_cb(0) : runtime.invoke("m_n_csync_cb", 0));
        }
        vpos_limit = ((((vpos_limit) - (runtime.readIndex((members.m_frame_timing ?? 0), 5)))) | 0);
        if ((((vpos) >= (vpos_limit)) ? 1 : 0)) {
            members.m_line_counter = ((h_m_reg[10]) & 0xff);
            return;
        }
        vpos_limit = ((((vpos_limit) - (runtime.readIndex((members.m_frame_timing ?? 0), 4)))) | 0);
        if ((((vpos) >= (vpos_limit)) ? 1 : 0)) {
            if ((((vpos) === (vpos_limit)) ? 1 : 0)) {
                if (((((members.m_line_counter ?? 0)) === (0)) ? 1 : 0)) {
                    members.m_line_counter = ((h_m_reg[10]) & 0xff);
                    (__deref_process_line_timer(runtime, h_m_hint_timer).adjust?.(((__L3 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, runtime.readIndex(h_m_line_timing, 2)) ?? 0)) ?? 0);
                    members.m_pending_hint = ((1) ? 1 : 0);
                }
                else {
                    members.m_line_counter = ((((members.m_line_counter) - (1))) & 0xff);
                }
            }
            else {
                members.m_line_counter = ((h_m_reg[10]) & 0xff);
            }
            if ((((vpos) === (((vpos_limit) + (1)))) ? 1 : 0)) {
                (__deref_process_line_timer(runtime, h_m_vint_timer).adjust?.(((__L3 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, runtime.readIndex(h_m_line_timing, 0)) ?? 0)) ?? 0);
                members.m_pending_status = ((((members.m_pending_status) | (128))) & 0xff);
                (__L4 ? __L4(Number(1)) : typeof members.m_vblank_cb === 'function' ? members.m_vblank_cb(1) : runtime.invoke("m_vblank_cb", 1));
            }
            (__deref_process_line_timer(runtime, h_m_lborder_timer).adjust?.(((__L3 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, 50) ?? 0), vpos) ?? 0);
            (__deref_process_line_timer(runtime, h_m_rborder_timer).adjust?.(((__L3 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, 319) ?? 0), vpos) ?? 0);
            method_select_sprites(runtime, ((vpos) - (((vpos_limit) - (runtime.readIndex((members.m_frame_timing ?? 0), 3))))));
            (__deref_process_line_timer(runtime, h_m_draw_timer).adjust?.(((__L3 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, (members.m_draw_time ?? 0)) ?? 0), ((vpos_limit) - (runtime.readIndex((members.m_frame_timing ?? 0), 3)))) ?? 0);
            return;
        }
        vpos_limit = ((((vpos_limit) - (runtime.readIndex((members.m_frame_timing ?? 0), 3)))) | 0);
        if ((((vpos) >= (vpos_limit)) ? 1 : 0)) {
            if ((((vpos) === (vpos_limit)) ? 1 : 0)) {
                members.m_reg9copy = ((h_m_reg[9]) & 0xff);
            }
            if (((((members.m_line_counter ?? 0)) === (0)) ? 1 : 0)) {
                members.m_line_counter = ((h_m_reg[10]) & 0xff);
                (__deref_process_line_timer(runtime, h_m_hint_timer).adjust?.(((__L3 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, runtime.readIndex(h_m_line_timing, 2)) ?? 0)) ?? 0);
                members.m_pending_hint = ((1) ? 1 : 0);
            }
            else {
                members.m_line_counter = ((((members.m_line_counter) - (1))) & 0xff);
            }
            (__deref_process_line_timer(runtime, h_m_lborder_timer).adjust?.(((__L3 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, 50) ?? 0), vpos) ?? 0);
            (__deref_process_line_timer(runtime, h_m_rborder_timer).adjust?.(((__L3 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, 319) ?? 0), vpos) ?? 0);
            method_select_sprites(runtime, ((vpos) - (vpos_limit)));
            (__deref_process_line_timer(runtime, h_m_draw_timer).adjust?.(((__L3 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, (members.m_draw_time ?? 0)) ?? 0), vpos_limit) ?? 0);
            return;
        }
        vpos_limit = ((((vpos_limit) - (runtime.readIndex((members.m_frame_timing ?? 0), 2)))) | 0);
        if ((((vpos) >= (vpos_limit)) ? 1 : 0)) {
            members.m_line_counter = ((h_m_reg[10]) & 0xff);
            if (((Number(vpos) === Number(runtime.subtract(__add_process_line_timer(runtime, vpos_limit, runtime.readIndex((members.m_frame_timing ?? 0), 2)), 1))) ? 1 : 0)) {
                members.m_hcounter_latched = ((0) ? 1 : 0);
                method_vblank_end(runtime, vpos);
            }
            (__deref_process_line_timer(runtime, h_m_lborder_timer).adjust?.(((__L3 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, 50) ?? 0), vpos) ?? 0);
            (__deref_process_line_timer(runtime, h_m_rborder_timer).adjust?.(((__L3 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, 319) ?? 0), vpos) ?? 0);
            method_select_sprites(runtime, ((vpos) - (__add_process_line_timer(runtime, vpos_limit, runtime.readIndex((members.m_frame_timing ?? 0), 2)))));
            (__deref_process_line_timer(runtime, h_m_draw_timer).adjust?.(((__L3 ?? globalThis.mamekitMissingCall?.("screen().time_until_pos"))?.(vpos, (members.m_draw_time ?? 0)) ?? 0), __add_process_line_timer(runtime, vpos_limit, runtime.readIndex((members.m_frame_timing ?? 0), 2))) ?? 0);
            return;
        }
        members.m_line_counter = ((h_m_reg[10]) & 0xff);
    }
    function __add_process_line_timer(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_process_line_timer(runtime, p) {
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
    function method_select_sprites(runtime, line) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["space"];
        let __t0;
        const h_m_reg = members.m_reg ?? 0;
        const h_m_max_sprite_zoom_vcount = members.m_max_sprite_zoom_vcount ?? 0;
        const h_m_sprite_x = members.m_sprite_x ?? 0;
        const h_m_sprite_tile_selected = members.m_sprite_tile_selected ?? 0;
        const h_m_sprite_flags = members.m_sprite_flags ?? 0;
        const h_m_sprite_pattern_line = members.m_sprite_pattern_line ?? 0;
        members.m_sprite_count = ((0) | 0);
        if (((((members.m_vdp_mode ?? 0)) === (1)) ? 1 : 0)) {
            return;
        }
        members.m_sprite_height = (((((((h_m_reg[1]) >>> (1)) & 1)) ? (16) : (8))) | 0);
        members.m_sprite_zoom_scale = (((((((h_m_reg[1]) >>> (0)) & 1)) ? (2) : (1))) | 0);
        if (((((members.m_vdp_mode ?? 0)) < (4)) ? 1 : 0)) {
            let max_sprites = ((4) | 0);
            members.m_sprite_attribute_base = ((((((h_m_reg[5]) & (127))) << (7))) & 0xffff);
            for (let sprite_index = ((0) | 0); (((sprite_index) < (128)) ? 1 : 0); sprite_index = ((((sprite_index) + (4))) | 0)) {
                let parse_line = ((((line) - (1))) | 0);
                let sprite_y = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.((((members.m_sprite_attribute_base ?? 0)) + (sprite_index))) ?? 0)) | 0);
                if ((((sprite_y) === (208)) ? 1 : 0)) {
                    break;
                }
                if ((((sprite_y) >= (240)) ? 1 : 0)) {
                    sprite_y = ((((sprite_y) - (256))) | 0);
                }
                if ((((((((members.m_sprite_zoom_scale ?? 0)) > (1)) ? 1 : 0)) && (((((members.m_sprite_count ?? 0)) < (h_m_max_sprite_zoom_vcount)) ? 1 : 0))) ? 1 : 0)) {
                    parse_line = ((((parse_line) >> (1))) | 0);
                    sprite_y = ((((sprite_y) >> (1))) | 0);
                }
                if (((((((parse_line) >= (sprite_y)) ? 1 : 0)) && ((((parse_line) < (((sprite_y) + ((members.m_sprite_height ?? 0))))) ? 1 : 0))) ? 1 : 0)) {
                    if (((((members.m_sprite_count ?? 0)) < (max_sprites)) ? 1 : 0)) {
                        let sprite_x = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.((((((members.m_sprite_attribute_base ?? 0)) + (sprite_index))) + (1))) ?? 0)) | 0);
                        let sprite_tile_selected = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.((((((members.m_sprite_attribute_base ?? 0)) + (sprite_index))) + (2))) ?? 0)) | 0);
                        let flags = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.((((((members.m_sprite_attribute_base ?? 0)) + (sprite_index))) + (3))) ?? 0)) & 0xff);
                        let sprite_line = ((((parse_line) - (sprite_y))) | 0);
                        if (((((members.m_sprite_height ?? 0)) === (16)) ? 1 : 0)) {
                            sprite_tile_selected = ((((sprite_tile_selected) & (252))) | 0);
                            if ((((sprite_line) > (7)) ? 1 : 0)) {
                                sprite_tile_selected = ((((sprite_tile_selected) + (1))) | 0);
                                sprite_line = ((((sprite_line) - (8))) | 0);
                            }
                        }
                        h_m_sprite_x[(members.m_sprite_count ?? 0)] = sprite_x;
                        h_m_sprite_tile_selected[(members.m_sprite_count ?? 0)] = sprite_tile_selected;
                        h_m_sprite_flags[(members.m_sprite_count ?? 0)] = flags;
                        h_m_sprite_pattern_line[(members.m_sprite_count ?? 0)] = ((((((h_m_reg[6]) & (7))) << (11))) + (sprite_line));
                        members.m_sprite_count = ((((members.m_sprite_count) + (1))) | 0);
                    }
                    else {
                        method_sprite_count_overflow(runtime, line, sprite_index);
                    }
                }
            }
        }
        else {
            let max_sprites = ((8) | 0);
            members.m_sprite_attribute_base = ((((((h_m_reg[5]) << (7))) & (16128))) & 0xffff);
            let sprite_attribute_extra_base = (((((members.m_sprite_attribute_base ?? 0)) + ((((128) & 0xff))))) & 0xffff);
            for (let sprite_index = ((0) | 0); (((sprite_index) < (64)) ? 1 : 0); sprite_index = ((((sprite_index) + (1))) | 0)) {
                let parse_line = ((((line) - (1))) | 0);
                let sprite_y = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.((((members.m_sprite_attribute_base ?? 0)) + (sprite_index))) ?? 0)) | 0);
                if ((((((((members.m_y_pixels ?? 0)) === (192)) ? 1 : 0)) && ((((sprite_y) === (208)) ? 1 : 0))) ? 1 : 0)) {
                    break;
                }
                if ((((sprite_y) >= (240)) ? 1 : 0)) {
                    sprite_y = ((((sprite_y) - (256))) | 0);
                }
                if ((((((((members.m_sprite_zoom_scale ?? 0)) > (1)) ? 1 : 0)) && (((((members.m_sprite_count ?? 0)) < (h_m_max_sprite_zoom_vcount)) ? 1 : 0))) ? 1 : 0)) {
                    parse_line = ((((parse_line) >> (1))) | 0);
                    sprite_y = ((((sprite_y) >> (1))) | 0);
                }
                if (((((((parse_line) >= (sprite_y)) ? 1 : 0)) && ((((parse_line) < (((sprite_y) + ((members.m_sprite_height ?? 0))))) ? 1 : 0))) ? 1 : 0)) {
                    if (((((members.m_sprite_count ?? 0)) < (max_sprites)) ? 1 : 0)) {
                        let sprite_line = ((((parse_line) - (sprite_y))) | 0);
                        let sprite_x = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((sprite_attribute_extra_base) + (((sprite_index) << (1))))) ?? 0)) | 0);
                        let sprite_tile_number = (((((__L0 ? __L0() : runtime.macro("space"))).read_byte?.(((((sprite_attribute_extra_base) + (((sprite_index) << (1))))) + (1))) ?? 0)) | 0);
                        let sprite_tile_selected = (((__t0 = ((sprite_tile_number) & 0xff), ((__t0) & 0xff))) | 0);
                        if ((((h_m_reg[0]) >>> (3)) & 1)) {
                            sprite_x = ((((sprite_x) - (8))) | 0);
                        }
                        if ((((h_m_reg[6]) >>> (2)) & 1)) {
                            sprite_tile_selected = ((((sprite_tile_selected) + (256))) | 0);
                        }
                        if (((((members.m_sprite_height ?? 0)) === (16)) ? 1 : 0)) {
                            sprite_tile_selected = ((((sprite_tile_selected) & (510))) | 0);
                        }
                        if ((((sprite_line) > (7)) ? 1 : 0)) {
                            sprite_tile_selected = ((((sprite_tile_selected) + (1))) | 0);
                        }
                        h_m_sprite_x[(members.m_sprite_count ?? 0)] = sprite_x;
                        h_m_sprite_tile_selected[(members.m_sprite_count ?? 0)] = sprite_tile_selected;
                        h_m_sprite_pattern_line[(members.m_sprite_count ?? 0)] = ((((sprite_line) & (7))) << (2));
                        members.m_sprite_count = ((((members.m_sprite_count) + (1))) | 0);
                    }
                    else {
                        method_sprite_count_overflow(runtime, line, sprite_index);
                    }
                }
            }
        }
    }
    function method_sprite_count_overflow(runtime, line, sprite_index) {
        const members = runtime.members;
        if ((((((((((((members.m_status ?? 0)) & (128))) ? 0 : 1)) && ((((line) >= (0)) ? 1 : 0))) ? 1 : 0)) && (((Number(line) < Number(runtime.readIndex((members.m_frame_timing ?? 0), 3))) ? 1 : 0))) ? 1 : 0)) {
            let sprite_number_bits = ((0) & 0xff);
            members.m_pending_status = ((((members.m_pending_status) | (64))) & 0xff);
            if ((((sprite_index) < (14)) ? 1 : 0)) {
                sprite_number_bits = ((runtime.divide(((sprite_index) + (1)), 2)) & 0xff);
            }
            else {
                sprite_number_bits = ((Math.trunc((sprite_index) / (2))) & 0xff);
            }
            members.m_pending_status = ((((members.m_pending_status) & (((sprite_number_bits) | (224))))) & 0xff);
        }
    }
    function method_draw_scanline(runtime, param) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["screen"], __L1 = __l["screen().vpos"], __L2 = __l["std::begin"], __L3 = __l["std::end"], __L4 = __l["std::fill"], __L5 = __l["rectangle"], __L6 = __l["m_palette_lut.pen"];
        const h_m_current_palette = members.m_current_palette ?? 0;
        const h_m_reg = members.m_reg ?? 0;
        const h_m_palette_lut = members.m_palette_lut ?? 0;
        let pixel_offset_x = ((63) | 0);
        let pixel_plot_y = ((param) | 0);
        let line = ((runtime.subtract(((__L1 ?? globalThis.mamekitMissingCall?.("screen().vpos"))?.() ?? 0), param)) | 0);
        method_update_palette(runtime);
        let blitline_buffer = cppScratch_draw_scanline_blitline_buffer.fill(0);
        let priority_selected = cppScratch_draw_scanline_priority_selected.fill(0);
        if (((Number(line) < Number(runtime.readIndex((members.m_frame_timing ?? 0), 3))) ? 1 : 0)) {
            (__L4 ? __L4((__L2 ? __L2(priority_selected) : runtime.macro("std::begin", priority_selected)), (__L3 ? __L3(priority_selected) : runtime.macro("std::end", priority_selected)), 1) : runtime.macro("std::fill", (__L2 ? __L2(priority_selected) : runtime.macro("std::begin", priority_selected)), (__L3 ? __L3(priority_selected) : runtime.macro("std::end", priority_selected)), 1));
            switch ((members.m_vdp_mode ?? 0)) {
                case 0:
                    {
                        if ((((line) >= (0)) ? 1 : 0)) {
                            method_draw_scanline_mode0(runtime, blitline_buffer, line);
                        }
                        if (((((((line) >= (0)) ? 1 : 0)) || (((((((line) >= (-13)) ? 1 : 0)) && (((((members.m_y_pixels ?? 0)) === (192)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                            method_draw_sprites_tms9918_mode(runtime, blitline_buffer, line);
                        }
                        break;
                    }
                case 1:
                    {
                        if ((((line) >= (0)) ? 1 : 0)) {
                            method_draw_scanline_mode1(runtime, blitline_buffer, line);
                        }
                        break;
                    }
                case 2:
                    {
                        if ((((line) >= (0)) ? 1 : 0)) {
                            method_draw_scanline_mode2(runtime, blitline_buffer, line);
                        }
                        if (((((((line) >= (0)) ? 1 : 0)) || (((((((line) >= (-13)) ? 1 : 0)) && (((((members.m_y_pixels ?? 0)) === (192)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                            method_draw_sprites_tms9918_mode(runtime, blitline_buffer, line);
                        }
                        break;
                    }
                case 3:
                    {
                        if ((((line) >= (0)) ? 1 : 0)) {
                            method_draw_scanline_mode3(runtime, blitline_buffer, line);
                        }
                        if (((((((line) >= (0)) ? 1 : 0)) || (((((((line) >= (-13)) ? 1 : 0)) && (((((members.m_y_pixels ?? 0)) === (192)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                            method_draw_sprites_tms9918_mode(runtime, blitline_buffer, line);
                        }
                        break;
                    }
                default:
                    {
                        if ((((line) >= (0)) ? 1 : 0)) {
                            method_draw_scanline_mode4(runtime, blitline_buffer, priority_selected, line);
                        }
                        if (((((((line) >= (0)) ? 1 : 0)) || (((((((line) >= (-13)) ? 1 : 0)) && (((((members.m_y_pixels ?? 0)) === (192)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                            method_draw_sprites_mode4(runtime, blitline_buffer, priority_selected, line);
                        }
                        break;
                    }
                case 5:
                    {
                        break;
                    }
            }
        }
        if ((((((((members.m_display_disabled ?? 0)) || ((((line) < (0)) ? 1 : 0))) ? 1 : 0)) || (((Number(line) >= Number(runtime.readIndex((members.m_frame_timing ?? 0), 3))) ? 1 : 0))) ? 1 : 0)) {
            let rec = (__L5 ? __L5(pixel_offset_x, ((pixel_offset_x) + (255)), ((pixel_plot_y) + (line)), ((pixel_plot_y) + (line))) : runtime.macro("rectangle", pixel_offset_x, ((pixel_offset_x) + (255)), ((pixel_plot_y) + (line)), ((pixel_plot_y) + (line))));
            ((members.m_tmpbitmap).fill?.((__L6 ? __L6(h_m_current_palette[((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))]) : ((h_m_palette_lut)?.pen?.(h_m_current_palette[((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))]) ?? 0)), rec) ?? 0);
            ((members.m_y1_bitmap).fill?.(((((h_m_reg[7]) & (15))) ? (1) : (0)), rec) ?? 0);
        }
        else {
            method_blit_scanline(runtime, blitline_buffer, priority_selected, pixel_offset_x, pixel_plot_y, line);
        }
    }
    function method_blit_scanline(runtime, line_buffer, priority_selected, pixel_offset_x, pixel_plot_y, line) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_palette_lut.pen"];
        let __t0, __t1, __t2, __t3;
        const h_m_reg = members.m_reg ?? 0;
        const h_m_current_palette = members.m_current_palette ?? 0;
        const h_m_palette_lut = members.m_palette_lut ?? 0;
        let p_bitmap = (members.m_tmpbitmap ?? 0)["pix&"](((pixel_plot_y) + (line)), pixel_offset_x);
        let p_bitmap$s = undefined, p_bitmap$o = 0;
        if (ArrayBuffer.isView(p_bitmap) || Array.isArray(p_bitmap))
            p_bitmap$s = p_bitmap;
        else if (p_bitmap !== null && typeof p_bitmap === 'object' && p_bitmap.generatedPointer === true && p_bitmap.path === undefined && p_bitmap.target === undefined && (ArrayBuffer.isView(p_bitmap.source) || Array.isArray(p_bitmap.source))) {
            p_bitmap$s = p_bitmap.source;
            p_bitmap$o = p_bitmap.offset;
        }
        let p_y1 = (members.m_y1_bitmap ?? 0)["pix&"](((pixel_plot_y) + (line)), pixel_offset_x);
        let p_y1$s = undefined, p_y1$o = 0;
        if (ArrayBuffer.isView(p_y1) || Array.isArray(p_y1))
            p_y1$s = p_y1;
        else if (p_y1 !== null && typeof p_y1 === 'object' && p_y1.generatedPointer === true && p_y1.path === undefined && p_y1.target === undefined && (ArrayBuffer.isView(p_y1.source) || Array.isArray(p_y1.source))) {
            p_y1$s = p_y1.source;
            p_y1$o = p_y1.offset;
        }
        let x = ((0) | 0);
        if ((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) && ((((h_m_reg[0]) >>> (5)) & 1))) ? 1 : 0)) {
            do {
                ((__t0 = (__L0 ? __L0(h_m_current_palette[((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))]) : ((h_m_palette_lut)?.pen?.(h_m_current_palette[((((((((members.m_vdp_mode ?? 0)) === (4)) ? 1 : 0)) ? (16) : (0))) + (((h_m_reg[7]) & (15))))]) ?? 0))), p_bitmap$s !== undefined && typeof __t0 === 'number' ? (p_bitmap$s[p_bitmap$o + (x)] = __t0) : runtime.writeIndex(p_bitmap, x, __t0));
                ((__t1 = ((((h_m_reg[7]) & (15))) ? (1) : (0))), p_y1$s !== undefined && typeof __t1 === 'number' ? (p_y1$s[p_y1$o + (x)] = __t1) : runtime.writeIndex(p_y1, x, __t1));
            } while (((((x = ((((x) + (1))) | 0))) < (8)) ? 1 : 0));
        }
        do {
            ((__t2 = (__L0 ? __L0(runtime.readIndex(line_buffer, x)) : ((h_m_palette_lut)?.pen?.(runtime.readIndex(line_buffer, x)) ?? 0))), p_bitmap$s !== undefined && typeof __t2 === 'number' ? (p_bitmap$s[p_bitmap$o + (x)] = __t2) : runtime.writeIndex(p_bitmap, x, __t2));
            ((__t3 = ((((runtime.readIndex(priority_selected, x)) & (15))) ? (1) : (0))), p_y1$s !== undefined && typeof __t3 === 'number' ? (p_y1$s[p_y1$o + (x)] = __t3) : runtime.writeIndex(p_y1, x, __t3));
        } while (((((x = ((((x) + (1))) | 0))) < (256)) ? 1 : 0));
    }
    function method_set_hcounter_divide(runtime, divide) {
        const members = runtime.members;
        members.m_hcounter_divide = ((divide) >>> 0);
    }
    function method_set_is_pal(runtime, is_pal) {
        const members = runtime.members;
        members.m_is_pal = ((is_pal) ? 1 : 0);
    }
    function method_vblank(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_vblank(runtime, members.m_vblank_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_vblank_cb, "bind"));
    }
    function __deref_vblank(runtime, p) {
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
    function method_n_csync(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_n_csync(runtime, members.m_n_csync_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_n_csync_cb, "bind"));
    }
    function __deref_n_csync(runtime, p) {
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
    function method_n_int(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_n_int(runtime, members.m_n_int_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_n_int_cb, "bind"));
    }
    function __deref_n_int(runtime, p) {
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
    function method_n_nmi(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_n_nmi(runtime, members.m_n_nmi_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_n_nmi_cb, "bind"));
    }
    function __deref_n_nmi(runtime, p) {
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
    function method_psg_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_snsnd.write"];
        data = ((data) & 0xff);
        const h_m_snsnd = members.m_snsnd ?? 0;
        (__L0 ? __L0(data) : ((h_m_snsnd)?.write?.(data) ?? 0));
    }
    function method_psg_stereo_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_snsnd.stereo_w"];
        data = ((data) & 0xff);
        const h_m_snsnd = members.m_snsnd ?? 0;
        (__L0 ? __L0(data) : ((h_m_snsnd)?.stereo_w?.(data) ?? 0));
    }
    function method_n_nmi_in_write(runtime, state) {
        const members = runtime.members;
        members.m_n_nmi_in_state = ((state) | 0);
    }
    function method_hcount_latched(runtime) {
        const members = runtime.members;
        return (members.m_hcounter_latched ?? 0);
    }
    function method_get_bitmap(runtime) {
        const members = runtime.members;
        return (members.m_tmpbitmap ?? 0);
    }
    function method_get_y1_bitmap(runtime) {
        const members = runtime.members;
        return (members.m_y1_bitmap ?? 0);
    }
    function method_sega315_5124_device__set_hcounter_divide(runtime, divide) {
        const members = runtime.members;
        members.m_hcounter_divide = ((divide) >>> 0);
    }
    function method_sega315_5124_device__set_is_pal(runtime, is_pal) {
        const members = runtime.members;
        members.m_is_pal = ((is_pal) ? 1 : 0);
    }
    function method_sega315_5124_device__vblank(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_sega315_5124_device__vblank(runtime, members.m_vblank_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_vblank_cb, "bind"));
    }
    function __deref_sega315_5124_device__vblank(runtime, p) {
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
    function method_sega315_5124_device__n_csync(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_sega315_5124_device__n_csync(runtime, members.m_n_csync_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_n_csync_cb, "bind"));
    }
    function __deref_sega315_5124_device__n_csync(runtime, p) {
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
    function method_sega315_5124_device__n_int(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_sega315_5124_device__n_int(runtime, members.m_n_int_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_n_int_cb, "bind"));
    }
    function __deref_sega315_5124_device__n_int(runtime, p) {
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
    function method_sega315_5124_device__n_nmi(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_sega315_5124_device__n_nmi(runtime, members.m_n_nmi_cb), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_n_nmi_cb, "bind"));
    }
    function __deref_sega315_5124_device__n_nmi(runtime, p) {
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
    function method_sega315_5124_device__psg_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_snsnd.write"];
        data = ((data) & 0xff);
        const h_m_snsnd = members.m_snsnd ?? 0;
        (__L0 ? __L0(data) : ((h_m_snsnd)?.write?.(data) ?? 0));
    }
    function method_sega315_5124_device__psg_stereo_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_snsnd.stereo_w"];
        data = ((data) & 0xff);
        const h_m_snsnd = members.m_snsnd ?? 0;
        (__L0 ? __L0(data) : ((h_m_snsnd)?.stereo_w?.(data) ?? 0));
    }
    function method_sega315_5124_device__n_nmi_in_write(runtime, state) {
        const members = runtime.members;
        members.m_n_nmi_in_state = ((state) | 0);
    }
    function method_sega315_5124_device__hcount_latched(runtime) {
        const members = runtime.members;
        return (members.m_hcounter_latched ?? 0);
    }
    function method_sega315_5124_device__get_bitmap(runtime) {
        const members = runtime.members;
        return (members.m_tmpbitmap ?? 0);
    }
    function method_sega315_5124_device__get_y1_bitmap(runtime) {
        const members = runtime.members;
        return (members.m_y1_bitmap ?? 0);
    }
    function method_sega315_5124_device__screen_hpos(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["screen"], __L1 = __l["screen().hpos"];
        return ((runtime.divide(((__L1 ?? globalThis.mamekitMissingCall?.("screen().hpos"))?.() ?? 0), ((((((members.m_hcounter_divide ?? 0)) === (0)) ? 1 : 0)) ? (1) : ((members.m_hcounter_divide ?? 0))))) | 0);
    }
    function method_sega315_5246_palette(runtime, palette) {
        const members = runtime.members;
        if ((((members.__static_sega315_5246_palette_level__initialised ?? 0)) ? 0 : 1)) {
            members.__static_sega315_5246_palette_level = [0, 89, 174, 255];
            members.__static_sega315_5246_palette_level__initialised = 1;
        }
        let level = (members.__static_sega315_5246_palette_level ?? 0);
        for (let i = ((0) | 0); (((i) < (64)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            let r = ((((i) & (3))) & 0xff);
            let g = ((((((i) & (12))) >>> (2))) & 0xff);
            let b = ((((((i) & (48))) >>> (4))) & 0xff);
            (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(i, runtime.readIndex(level, r), runtime.readIndex(level, g), runtime.readIndex(level, b)) ?? 0);
        }
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(64, runtime.readIndex(level, 0), runtime.readIndex(level, 0), runtime.readIndex(level, 0)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(65, runtime.readIndex(level, 0), runtime.readIndex(level, 0), runtime.readIndex(level, 0)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(66, runtime.readIndex(level, 0), runtime.readIndex(level, 2), runtime.readIndex(level, 0)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(67, runtime.readIndex(level, 0), runtime.readIndex(level, 3), runtime.readIndex(level, 0)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(68, runtime.readIndex(level, 0), runtime.readIndex(level, 0), runtime.readIndex(level, 1)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(69, runtime.readIndex(level, 0), runtime.readIndex(level, 0), runtime.readIndex(level, 3)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(70, runtime.readIndex(level, 1), runtime.readIndex(level, 0), runtime.readIndex(level, 0)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(71, runtime.readIndex(level, 0), runtime.readIndex(level, 3), runtime.readIndex(level, 3)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(72, runtime.readIndex(level, 2), runtime.readIndex(level, 0), runtime.readIndex(level, 0)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(73, runtime.readIndex(level, 3), runtime.readIndex(level, 0), runtime.readIndex(level, 0)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(74, runtime.readIndex(level, 1), runtime.readIndex(level, 1), runtime.readIndex(level, 0)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(75, runtime.readIndex(level, 3), runtime.readIndex(level, 3), runtime.readIndex(level, 0)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(76, runtime.readIndex(level, 0), runtime.readIndex(level, 1), runtime.readIndex(level, 0)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(77, runtime.readIndex(level, 3), runtime.readIndex(level, 0), runtime.readIndex(level, 3)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(78, runtime.readIndex(level, 1), runtime.readIndex(level, 1), runtime.readIndex(level, 1)) ?? 0);
        (__deref_sega315_5246_palette(runtime, palette).set_pen_color?.(79, runtime.readIndex(level, 3), runtime.readIndex(level, 3), runtime.readIndex(level, 3)) ?? 0);
    }
    function __deref_sega315_5246_palette(runtime, p) {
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
    function method_sega315_5124_device__name_row_mode4(runtime, row) {
        const members = runtime.members;
        row = ((row) & 0xffff);
        const h_m_reg = members.m_reg ?? 0;
        return ((((row) & (((((((h_m_reg[2]) & (1))) << (10))) | (15359))))) & 0xffff);
    }
    function method_sega315_5124_device__tile1_select_mode4(runtime, tile_number) {
        const members = runtime.members;
        tile_number = ((tile_number) & 0xffff);
        const h_m_reg = members.m_reg ?? 0;
        return ((((tile_number) & (((((h_m_reg[3]) << (1))) | (1))))) & 0xffff);
    }
    function method_sega315_5124_device__tile2_select_mode4(runtime, tile_number) {
        const members = runtime.members;
        tile_number = ((tile_number) & 0xffff);
        const h_m_reg = members.m_reg ?? 0;
        return ((((tile_number) & (((((((h_m_reg[4]) & (7))) << (6))) | (63))))) & 0xffff);
    }
    function method_sega315_5124_device__sprite_attribute_extra_offset_mode4(runtime, offset) {
        const members = runtime.members;
        offset = ((offset) & 0xff);
        const h_m_reg = members.m_reg ?? 0;
        return ((((offset) & ((((((((h_m_reg[5]) >>> (0)) & 1)) << (7))) | (127))))) & 0xff);
    }
    function method_sega315_5124_device__sprite_tile_select_mode4(runtime, tile_number) {
        const members = runtime.members;
        tile_number = ((tile_number) & 0xff);
        const h_m_reg = members.m_reg ?? 0;
        return ((((tile_number) & (((((((h_m_reg[6]) & (3))) << (6))) | (63))))) & 0xff);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "sega315_5124_palette": method_sega315_5124_palette,
        "vblank_end": method_vblank_end,
        "write_memory": method_write_memory,
        "cram_write": method_cram_write,
        "data_write": method_data_write,
        "load_vram_addr": method_load_vram_addr,
        "control_write": method_control_write,
        "set_display_settings": method_set_display_settings,
        "select_display_mode": method_select_display_mode,
        "select_extended_res_mode4": method_select_extended_res_mode4,
        "set_frame_timing": method_set_frame_timing,
        "screen_hpos": method_screen_hpos,
        "check_pending_flags": method_check_pending_flags,
        "name_row_mode4": method_name_row_mode4,
        "tile1_select_mode4": method_tile1_select_mode4,
        "tile2_select_mode4": method_tile2_select_mode4,
        "draw_scanline_mode4": method_draw_scanline_mode4,
        "draw_leftmost_pixels_mode4": method_draw_leftmost_pixels_mode4,
        "sprite_attribute_extra_offset_mode4": method_sprite_attribute_extra_offset_mode4,
        "sprite_tile_select_mode4": method_sprite_tile_select_mode4,
        "draw_sprites_mode4": method_draw_sprites_mode4,
        "sprite_collision": method_sprite_collision,
        "draw_sprites_tms9918_mode": method_draw_sprites_tms9918_mode,
        "draw_scanline_mode2": method_draw_scanline_mode2,
        "draw_scanline_mode0": method_draw_scanline_mode0,
        "draw_scanline_mode1": method_draw_scanline_mode1,
        "draw_scanline_mode3": method_draw_scanline_mode3,
        "sega315_5124_device::cram_write": method_sega315_5124_device__cram_write,
        "screen_update": method_screen_update,
        "eol_flag_check": method_eol_flag_check,
        "draw_lborder": method_draw_lborder,
        "update_palette": method_update_palette,
        "draw_rborder": method_draw_rborder,
        "trigger_hint": method_trigger_hint,
        "trigger_vint": method_trigger_vint,
        "update_nmi": method_update_nmi,
        "process_line_timer": method_process_line_timer,
        "select_sprites": method_select_sprites,
        "sprite_count_overflow": method_sprite_count_overflow,
        "draw_scanline": method_draw_scanline,
        "blit_scanline": method_blit_scanline,
        "set_hcounter_divide": method_set_hcounter_divide,
        "set_is_pal": method_set_is_pal,
        "vblank": method_vblank,
        "n_csync": method_n_csync,
        "n_int": method_n_int,
        "n_nmi": method_n_nmi,
        "psg_w": method_psg_w,
        "psg_stereo_w": method_psg_stereo_w,
        "n_nmi_in_write": method_n_nmi_in_write,
        "hcount_latched": method_hcount_latched,
        "get_bitmap": method_get_bitmap,
        "get_y1_bitmap": method_get_y1_bitmap,
        "sega315_5124_device::set_hcounter_divide": method_sega315_5124_device__set_hcounter_divide,
        "sega315_5124_device::set_is_pal": method_sega315_5124_device__set_is_pal,
        "sega315_5124_device::vblank": method_sega315_5124_device__vblank,
        "sega315_5124_device::n_csync": method_sega315_5124_device__n_csync,
        "sega315_5124_device::n_int": method_sega315_5124_device__n_int,
        "sega315_5124_device::n_nmi": method_sega315_5124_device__n_nmi,
        "sega315_5124_device::psg_w": method_sega315_5124_device__psg_w,
        "sega315_5124_device::psg_stereo_w": method_sega315_5124_device__psg_stereo_w,
        "sega315_5124_device::n_nmi_in_write": method_sega315_5124_device__n_nmi_in_write,
        "sega315_5124_device::hcount_latched": method_sega315_5124_device__hcount_latched,
        "sega315_5124_device::get_bitmap": method_sega315_5124_device__get_bitmap,
        "sega315_5124_device::get_y1_bitmap": method_sega315_5124_device__get_y1_bitmap,
        "sega315_5124_device::screen_hpos": method_sega315_5124_device__screen_hpos,
        "sega315_5246_palette": method_sega315_5246_palette,
        "sega315_5124_device::name_row_mode4": method_sega315_5124_device__name_row_mode4,
        "sega315_5124_device::tile1_select_mode4": method_sega315_5124_device__tile1_select_mode4,
        "sega315_5124_device::tile2_select_mode4": method_sega315_5124_device__tile2_select_mode4,
        "sega315_5124_device::sprite_attribute_extra_offset_mode4": method_sega315_5124_device__sprite_attribute_extra_offset_mode4,
        "sega315_5124_device::sprite_tile_select_mode4": method_sega315_5124_device__sprite_tile_select_mode4
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["copybitmap", "m_n_csync_cb", "m_n_int_cb", "m_n_nmi_cb", "m_palette_lut.pen", "m_snsnd.stereo_w", "m_snsnd.write", "m_vblank_cb", "rectangle", "screen", "screen().hpos", "screen().time_until_pos", "screen().vpos", "space", "std::begin", "std::end", "std::fill"];
definition.children[0].definition.compiledMethods = (() => {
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
    function method_stereo_w(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["fatalerror"];
        let __t0;
        data = ((data) & 0xff);
        (__t0 = __deref_stereo_w(runtime, members.m_sound), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_sound, "update"));
        if (0) {
            members.m_stereo_mask = ((data) | 0);
        }
        else {
            (__L0 ? __L0("sn76496_base_device: Call to stereo write with mono chip!\n") : runtime.macro("fatalerror", "sn76496_base_device: Call to stereo write with mono chip!\n"));
        }
    }
    function __deref_stereo_w(runtime, p) {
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
    function method_set_ready_state(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_ready_handler"];
        let __t0;
        if ((((state) !== ((members.m_ready_state ?? 0))) ? 1 : 0)) {
            members.m_ready_state = ((state) | 0);
            if ((((__t0 = __deref_set_ready_state(runtime, members.m_ready_handler), typeof __t0.isunset === 'function' ? __t0.isunset() : typeof __t0.isunset === 'number' || typeof __t0.isunset === 'boolean' ? __t0.isunset : runtime.container(members.m_ready_handler, "isunset"))) ? 0 : 1)) {
                (__L0 ? __L0(Number(((state) ? (1) : (0)))) : typeof members.m_ready_handler === 'function' ? members.m_ready_handler(((state) ? (1) : (0))) : runtime.invoke("m_ready_handler", ((state) ? (1) : (0))));
            }
        }
    }
    function __deref_set_ready_state(runtime, p) {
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
    function method_write(runtime, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["clock"], __L1 = __l["attotime::from_hz"];
        let __t0;
        data = ((data) & 0xff);
        const h_m_register = members.m_register ?? 0;
        const h_m_period = members.m_period ?? 0;
        const h_m_vol_table = members.m_vol_table ?? 0;
        const h_m_volume = members.m_volume ?? 0;
        const h_m_ready_timer = members.m_ready_timer ?? 0;
        (__t0 = __deref_write(runtime, members.m_sound), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_sound, "update"));
        let r = ((0) | 0);
        if (((data) & (128))) {
            r = ((((((data) & (112))) >>> (4))) | 0);
            members.m_last_register = ((r) | 0);
            if (((((((0) && ((((r) === (6)) ? 1 : 0))) ? 1 : 0)) && ((((((data) & (4))) !== (((h_m_register[6]) & (4)))) ? 1 : 0))) ? 1 : 0)) {
                members.m_RNG = ((32768) >>> 0);
            }
            h_m_register[r] = ((((h_m_register[r]) & (1008))) | (((data) & (15))));
        }
        else {
            r = (((members.m_last_register ?? 0)) | 0);
        }
        let c = ((((r) >> (1))) | 0);
        switch (r) {
            case 0:
            case 2:
            case 4:
                {
                    if ((((((data) & (128))) === (0)) ? 1 : 0)) {
                        h_m_register[r] = ((((h_m_register[r]) & (15))) | (((((data) & (63))) << (4))));
                    }
                    if (((((((h_m_register[r]) !== (0)) ? 1 : 0)) || (1)) ? 1 : 0)) {
                        h_m_period[c] = h_m_register[r];
                    }
                    else {
                        h_m_period[c] = 1024;
                    }
                    if ((((r) === (4)) ? 1 : 0)) {
                        if ((((((h_m_register[6]) & (3))) === (3)) ? 1 : 0)) {
                            h_m_period[3] = ((h_m_period[2]) << (1));
                        }
                    }
                    break;
                }
            case 1:
            case 3:
            case 5:
            case 7:
                {
                    h_m_volume[c] = h_m_vol_table[((data) & (15))];
                    if ((((((data) & (128))) === (0)) ? 1 : 0)) {
                        h_m_register[r] = ((((h_m_register[r]) & (1008))) | (((data) & (15))));
                    }
                    break;
                }
            case 6:
                {
                    if ((((((data) & (128))) === (0)) ? 1 : 0)) {
                        0;
                    }
                    if ((((((data) & (128))) === (0)) ? 1 : 0)) {
                        h_m_register[r] = ((((h_m_register[r]) & (1008))) | (((data) & (15))));
                    }
                    let n = ((h_m_register[6]) | 0);
                    h_m_period[3] = (((((((n) & (3))) === (3)) ? 1 : 0)) ? (((h_m_period[2]) << (1))) : (((1) << (((5) + (((n) & (3))))))));
                    if (1) {
                        members.m_RNG = ((32768) >>> 0);
                    }
                    break;
                }
        }
        method_set_ready_state(runtime, 0);
        (__deref_write(runtime, h_m_ready_timer).adjust?.((__L1 ? __L1(runtime.divide((__L0 ? __L0() : runtime.macro("clock")), 32)) : runtime.macro("attotime::from_hz", runtime.divide((__L0 ? __L0() : runtime.macro("clock")), 32)))) ?? 0);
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
    function method_sound_stream_update(runtime, stream) {
        const members = runtime.members;
        let __t0;
        const h_m_count = members.m_count ?? 0;
        const h_m_output = members.m_output ?? 0;
        const h_m_period = members.m_period ?? 0;
        const h_m_register = members.m_register ?? 0;
        const h_m_volume = members.m_volume ?? 0;
        let out = ((0) << 16 >> 16);
        let out2 = ((0) << 16 >> 16);
        for (let sampindex = ((0) | 0); ((Number(sampindex) < Number((__t0 = __deref_sound_stream_update(runtime, stream), typeof __t0.samples === 'function' ? __t0.samples() : typeof __t0.samples === 'number' || typeof __t0.samples === 'boolean' ? __t0.samples : runtime.container(stream, "samples")))) ? 1 : 0); sampindex = ((((sampindex) + (1))) | 0)) {
            if (((((members.m_current_clock ?? 0)) > (0)) ? 1 : 0)) {
                members.m_current_clock = ((((members.m_current_clock) - (1))) | 0);
            }
            else {
                members.m_current_clock = ((7) | 0);
                for (let i = ((0) | 0); (((i) < (3)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    h_m_count[i] = ((h_m_count[i]) - (1));
                    if ((((h_m_count[i]) <= (0)) ? 1 : 0)) {
                        h_m_output[i] = ((h_m_output[i]) ^ (1));
                        h_m_count[i] = h_m_period[i];
                    }
                }
                h_m_count[3] = ((h_m_count[3]) - (1));
                if ((((h_m_count[3]) <= (0)) ? 1 : 0)) {
                    if ((((((Number((((members.m_RNG ?? 0)) & (1))) !== Number(0)) ? 1 : 0)) !== ((((((Number((((members.m_RNG ?? 0)) & (8))) !== Number(0)) ? 1 : 0)) && ((((h_m_register[6]) >>> (2)) & 1))) ? 1 : 0))) ? 1 : 0)) {
                        members.m_RNG = ((((members.m_RNG) >>> (1))) >>> 0);
                        members.m_RNG = ((((members.m_RNG) | (32768))) >>> 0);
                    }
                    else {
                        members.m_RNG = ((((members.m_RNG) >>> (1))) >>> 0);
                    }
                    h_m_output[3] = (((members.m_RNG ?? 0)) & (1));
                    h_m_count[3] = h_m_period[3];
                }
            }
            if (0) {
                out = (((((((((((((((((((members.m_stereo_mask ?? 0)) & (16))) !== (0)) ? 1 : 0)) && ((((h_m_output[0]) !== (0)) ? 1 : 0))) ? 1 : 0)) ? (h_m_volume[0]) : (0))) + ((((((((((((members.m_stereo_mask ?? 0)) & (32))) !== (0)) ? 1 : 0)) && ((((h_m_output[1]) !== (0)) ? 1 : 0))) ? 1 : 0)) ? (h_m_volume[1]) : (0))))) + ((((((((((((members.m_stereo_mask ?? 0)) & (64))) !== (0)) ? 1 : 0)) && ((((h_m_output[2]) !== (0)) ? 1 : 0))) ? 1 : 0)) ? (h_m_volume[2]) : (0))))) + ((((((((((((members.m_stereo_mask ?? 0)) & (128))) !== (0)) ? 1 : 0)) && ((((h_m_output[3]) !== (0)) ? 1 : 0))) ? 1 : 0)) ? (h_m_volume[3]) : (0))))) << 16 >> 16);
                out2 = (((((((((((((((((((members.m_stereo_mask ?? 0)) & (1))) !== (0)) ? 1 : 0)) && ((((h_m_output[0]) !== (0)) ? 1 : 0))) ? 1 : 0)) ? (h_m_volume[0]) : (0))) + ((((((((((((members.m_stereo_mask ?? 0)) & (2))) !== (0)) ? 1 : 0)) && ((((h_m_output[1]) !== (0)) ? 1 : 0))) ? 1 : 0)) ? (h_m_volume[1]) : (0))))) + ((((((((((((members.m_stereo_mask ?? 0)) & (4))) !== (0)) ? 1 : 0)) && ((((h_m_output[2]) !== (0)) ? 1 : 0))) ? 1 : 0)) ? (h_m_volume[2]) : (0))))) + ((((((((((((members.m_stereo_mask ?? 0)) & (8))) !== (0)) ? 1 : 0)) && ((((h_m_output[3]) !== (0)) ? 1 : 0))) ? 1 : 0)) ? (h_m_volume[3]) : (0))))) << 16 >> 16);
            }
            else {
                out = (((((((((((((h_m_output[0]) !== (0)) ? 1 : 0)) ? (h_m_volume[0]) : (0))) + ((((((h_m_output[1]) !== (0)) ? 1 : 0)) ? (h_m_volume[1]) : (0))))) + ((((((h_m_output[2]) !== (0)) ? 1 : 0)) ? (h_m_volume[2]) : (0))))) + ((((((h_m_output[3]) !== (0)) ? 1 : 0)) ? (h_m_volume[3]) : (0))))) << 16 >> 16);
            }
            if (1) {
                out = (((-out)) << 16 >> 16);
                out2 = (((-out2)) << 16 >> 16);
            }
            (__deref_sound_stream_update(runtime, stream).put_int?.(0, sampindex, out, 32768) ?? 0);
            if (0) {
                (__deref_sound_stream_update(runtime, stream).put_int?.(1, sampindex, out2, 32768) ?? 0);
            }
        }
    }
    function __deref_sound_stream_update(runtime, p) {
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
    function method_ready_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_ready_cb(runtime, members.m_ready_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_ready_handler, "bind"));
    }
    function __deref_ready_cb(runtime, p) {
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
    function method_ready_r(runtime) {
        const members = runtime.members;
        return (((((members.m_ready_state ?? 0)) ? (1) : (0))) | 0);
    }
    function method_sn76496_base_device__ready_cb(runtime) {
        const members = runtime.members;
        let __t0;
        return (__t0 = __deref_sn76496_base_device__ready_cb(runtime, members.m_ready_handler), typeof __t0.bind === 'function' ? __t0.bind() : typeof __t0.bind === 'number' || typeof __t0.bind === 'boolean' ? __t0.bind : runtime.container(members.m_ready_handler, "bind"));
    }
    function __deref_sn76496_base_device__ready_cb(runtime, p) {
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
    function method_sn76496_base_device__ready_r(runtime) {
        const members = runtime.members;
        return (((((members.m_ready_state ?? 0)) ? (1) : (0))) | 0);
    }
    function method_delayed_ready(runtime, param) {
        const members = runtime.members;
        method_set_ready_state(runtime, 1);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "stereo_w": method_stereo_w,
        "set_ready_state": method_set_ready_state,
        "write": method_write,
        "sound_stream_update": method_sound_stream_update,
        "ready_cb": method_ready_cb,
        "ready_r": method_ready_r,
        "sn76496_base_device::ready_cb": method_sn76496_base_device__ready_cb,
        "sn76496_base_device::ready_r": method_sn76496_base_device__ready_r,
        "delayed_ready": method_delayed_ready
    };
    return __methodTable;
})();
definition.children[0].definition.compiledMethodLinks = ["attotime::from_hz", "clock", "fatalerror", "m_ready_handler"];
export const device = definition;
export default device;
