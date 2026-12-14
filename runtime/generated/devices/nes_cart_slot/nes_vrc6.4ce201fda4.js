import deviceData from './nes_vrc6.device.ir.json' with { type: 'json' };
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
    function method_read_h(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_read_ex(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_ex(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_get_mirroring(runtime) {
        const members = runtime.members;
        return (((members.m_mirroring ?? 0)) | 0);
    }
    function method_set_mirroring(runtime, val) {
        const members = runtime.members;
        members.m_mirroring = ((val) | 0);
    }
    function method_get_pcb_ctrl_mirror(runtime) {
        const members = runtime.members;
        return (members.m_pcb_ctrl_mirror ?? 0);
    }
    function method_set_pcb_ctrl_mirror(runtime, val) {
        const members = runtime.members;
        members.m_pcb_ctrl_mirror = ((val) ? 1 : 0);
    }
    function method_get_four_screen_vram(runtime) {
        const members = runtime.members;
        return (members.m_four_screen_vram ?? 0);
    }
    function method_set_four_screen_vram(runtime, val) {
        const members = runtime.members;
        members.m_four_screen_vram = ((val) ? 1 : 0);
    }
    function method_get_trainer(runtime) {
        const members = runtime.members;
        return (members.m_has_trainer ?? 0);
    }
    function method_set_trainer(runtime, val) {
        const members = runtime.members;
        members.m_has_trainer = ((val) ? 1 : 0);
    }
    function method_set_mmc1_type(runtime, val) {
        const members = runtime.members;
        members.m_mmc1_type = val;
    }
    function method_set_n163_vol(runtime, vol) {
        const members = runtime.members;
        members.m_n163_vol = ((vol) | 0);
    }
    function method_set_outer_prg_size(runtime, val) {
        const members = runtime.members;
        members.m_outer_prg_size = ((val) >>> 0);
    }
    function method_set_outer_chr_size(runtime, val) {
        const members = runtime.members;
        members.m_outer_chr_size = ((val) >>> 0);
    }
    function method_set_smd133_addr(runtime, val) {
        const members = runtime.members;
        members.m_smd133_addr = ((val) | 0);
    }
    function method_set_x1_005_alt(runtime, val) {
        const members = runtime.members;
        members.m_x1_005_alt_mirroring = ((val) ? 1 : 0);
    }
    function method_set_bus_conflict(runtime, val) {
        const members = runtime.members;
        members.m_bus_conflict = ((val) ? 1 : 0);
    }
    function method_get_open_bus(runtime) {
        const members = runtime.members;
        return (((members.m_open_bus ?? 0)) & 0xff);
    }
    function method_set_open_bus(runtime, val) {
        const members = runtime.members;
        val = ((val) & 0xff);
        members.m_open_bus = ((val) & 0xff);
    }
    function method_get_prg_base(runtime) {
        const members = runtime.members;
        return (members.m_prg ?? 0);
    }
    function method_get_prgram_base(runtime) {
        const members = runtime.members;
        return __addr_get_prgram_base(runtime, (members.m_prgram ?? 0), 0);
    }
    function __addr_get_prgram_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_get_vrom_base(runtime) {
        const members = runtime.members;
        return (members.m_vrom ?? 0);
    }
    function method_get_vram_base(runtime) {
        const members = runtime.members;
        return __addr_get_vram_base(runtime, (members.m_vram ?? 0), 0);
    }
    function __addr_get_vram_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_get_ciram_base(runtime) {
        const members = runtime.members;
        return (members.m_ciram ?? 0);
    }
    function method_get_battery_base(runtime) {
        const members = runtime.members;
        return __addr_get_battery_base(runtime, (members.m_battery ?? 0), 0);
    }
    function __addr_get_battery_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_get_mapper_sram_base(runtime) {
        const members = runtime.members;
        const h_m_mapper_sram = members.m_mapper_sram ?? 0;
        return h_m_mapper_sram;
    }
    function method_get_misc_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_misc_rom ?? 0);
    }
    function method_get_prg_size(runtime) {
        const members = runtime.members;
        return (((members.m_prg_size ?? 0)) >>> 0);
    }
    function method_get_prgram_size(runtime) {
        const members = runtime.members;
        return (((members.m_prgram).length) >>> 0);
    }
    function method_get_vrom_size(runtime) {
        const members = runtime.members;
        return (((members.m_vrom_size ?? 0)) >>> 0);
    }
    function method_get_vram_size(runtime) {
        const members = runtime.members;
        return (((members.m_vram).length) >>> 0);
    }
    function method_get_battery_size(runtime) {
        const members = runtime.members;
        return (((members.m_battery).length) >>> 0);
    }
    function method_get_mapper_sram_size(runtime) {
        const members = runtime.members;
        const h_m_mapper_sram_size = members.m_mapper_sram_size ?? 0;
        return ((h_m_mapper_sram_size) >>> 0);
    }
    function method_get_misc_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_misc_rom_size ?? 0)) >>> 0);
    }
    function method_ppu_latch(runtime, offset) {
        const members = runtime.members;
    }
    function method_hblank_irq(runtime, scanline, vblank, blanked) {
        const members = runtime.members;
    }
    function method_scanline_irq(runtime, scanline, vblank, blanked) {
        const members = runtime.members;
    }
    function method_prgram_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_prgram = runtime.resize(members.m_prgram, size));
    }
    function method_battery_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_battery = runtime.resize(members.m_battery, size));
    }
    function method_set_irq_line(runtime, state) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_maincpu.set_input_line"];
        const h_m_maincpu = members.m_maincpu ?? 0;
        (__L0 ? __L0(0, state) : ((h_m_maincpu)?.set_input_line?.(0, state) ?? 0));
    }
    function method_hi_access_rom(runtime, offset) {
        const members = runtime.members;
        const h_m_prg_bank = members.m_prg_bank ?? 0;
        let bank = (((((offset) >>> (13)) & ((1 << (2)) - 1))) | 0);
        return ((runtime.readIndex((members.m_prg ?? 0), ((((h_m_prg_bank[bank]) * (8192))) + (((offset) & (8191)))))) & 0xff);
    }
    function method_account_bus_conflict(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        if ((members.m_bus_conflict ?? 0)) {
            return ((((data) & (method_hi_access_rom(runtime, offset)))) & 0xff);
        }
        else {
            return ((data) & 0xff);
        }
    }
    function method_chr_w(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_chr_src = members.m_chr_src ?? 0;
        const h_m_chr_access = members.m_chr_access ?? 0;
        let bank = (((((offset) >>> (10)) & ((1 << (3)) - 1))) | 0);
        if ((((h_m_chr_src[bank]) === (1)) ? 1 : 0)) {
            runtime.writeIndex(h_m_chr_access[bank], ((offset) & (1023)), data);
        }
    }
    function method_chr_r(runtime, offset) {
        const members = runtime.members;
        const h_m_chr_access = members.m_chr_access ?? 0;
        let bank = (((((offset) >>> (10)) & ((1 << (3)) - 1))) | 0);
        return ((runtime.readIndex(h_m_chr_access[bank], ((offset) & (1023)))) & 0xff);
    }
    function method_device_nes_cart_interface__chr_r(runtime, offset) {
        const members = runtime.members;
        const h_m_chr_access = members.m_chr_access ?? 0;
        let bank = (((((offset) >>> (10)) & ((1 << (3)) - 1))) | 0);
        return ((runtime.readIndex(h_m_chr_access[bank], ((offset) & (1023)))) & 0xff);
    }
    function method_nt_w(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_nt_writable = members.m_nt_writable ?? 0;
        const h_m_nt_access = members.m_nt_access ?? 0;
        let page = (((((offset) >>> (10)) & ((1 << (2)) - 1))) | 0);
        if (h_m_nt_writable[page]) {
            runtime.writeIndex(h_m_nt_access[page], ((offset) & (1023)), data);
        }
    }
    function method_nt_r(runtime, offset) {
        const members = runtime.members;
        const h_m_nt_access = members.m_nt_access ?? 0;
        let page = (((((offset) >>> (10)) & ((1 << (2)) - 1))) | 0);
        return ((runtime.readIndex(h_m_nt_access[page], ((offset) & (1023)))) & 0xff);
    }
    function method_read_l(runtime, offset) {
        const members = runtime.members;
        return ((((((members.m_open_bus ?? 0)) & 0xff))) & 0xff);
    }
    function method_read_m(runtime, offset) {
        const members = runtime.members;
        0;
        if ((members.m_wram_enable ?? 0)) {
            return ((method_device_nes_cart_interface__read_m(runtime, offset)) & 0xff);
        }
        else {
            return ((((((members.m_open_bus ?? 0)) & 0xff))) & 0xff);
        }
    }
    function method_device_nes_cart_interface__read_m(runtime, offset) {
        const members = runtime.members;
        if (((((members.m_battery).length === 0 ? 1 : 0)) ? 0 : 1)) {
            return ((runtime.readIndex((members.m_battery ?? 0), ((offset) & (runtime.subtract((members.m_battery).length, 1))))) & 0xff);
        }
        if (((((members.m_prgram).length === 0 ? 1 : 0)) ? 0 : 1)) {
            return ((runtime.readIndex((members.m_prgram ?? 0), ((offset) & (runtime.subtract((members.m_prgram).length, 1))))) & 0xff);
        }
        return ((((((members.m_open_bus ?? 0)) & 0xff))) & 0xff);
    }
    function method_write_l(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_write_m(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        0;
        if ((members.m_wram_enable ?? 0)) {
            method_device_nes_cart_interface__write_m(runtime, offset, data);
        }
    }
    function method_device_nes_cart_interface__write_m(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        if (((((members.m_battery).length === 0 ? 1 : 0)) ? 0 : 1)) {
            runtime.writeIndex(runtime.writableMember("m_battery"), ((offset) & (runtime.subtract((members.m_battery).length, 1))), data);
        }
        if (((((members.m_prgram).length === 0 ? 1 : 0)) ? 0 : 1)) {
            runtime.writeIndex(runtime.writableMember("m_prgram"), ((offset) & (runtime.subtract((members.m_prgram).length, 1))), data);
        }
    }
    function method_write_h(runtime, offset, data) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_vrc6snd.write"];
        data = ((data) & 0xff);
        const h_m_vrc6snd = members.m_vrc6snd ?? 0;
        0;
        let addr_lines = ((runtime.bitswap(offset, (members.m_vrc_ls_prg_a ?? 0), (members.m_vrc_ls_prg_b ?? 0))) & 0xff);
        switch (((offset) & (28672))) {
            case 0:
                {
                    method_prg16_89ab(runtime, ((data) & (15)));
                    break;
                }
            case 16384:
                {
                    method_prg8_cd(runtime, ((data) & (31)));
                    break;
                }
            case 4096:
                {
                    (__L0 ? __L0(addr_lines, data) : ((h_m_vrc6snd)?.write?.(addr_lines, data) ?? 0));
                    break;
                }
            case 8192:
                {
                    (__L0 ? __L0(((addr_lines) | (256)), data) : ((h_m_vrc6snd)?.write?.(((addr_lines) | (256)), data) ?? 0));
                    break;
                }
            case 12288:
                {
                    if ((((addr_lines) === (3)) ? 1 : 0)) {
                        method_set_mirror(runtime, ((data) >>> (2)));
                        members.m_wram_enable = (((((data) >>> (7)) & 1)) & 0xff);
                    }
                    else {
                        (__L0 ? __L0(((addr_lines) | (512)), data) : ((h_m_vrc6snd)?.write?.(((addr_lines) | (512)), data) ?? 0));
                    }
                    break;
                }
            case 20480:
            case 24576:
                {
                    method_chr1_x(runtime, ((((4) * ((((offset) >>> (13)) & 1)))) + (addr_lines)), data, 0);
                    break;
                }
            case 28672:
                {
                    switch (addr_lines) {
                        case 0:
                            {
                                members.m_irq_count_latch = ((data) & 0xff);
                                break;
                            }
                        case 1:
                            {
                                method_irq_ctrl_w(runtime, data);
                                break;
                            }
                        case 2:
                            {
                                method_irq_ack_w(runtime);
                                break;
                            }
                        default:
                            {
                                0;
                                break;
                            }
                    }
                    break;
                }
        }
    }
    function method_prg16_89ab(runtime, bank) {
        const members = runtime.members;
        const h_m_prg_bank = members.m_prg_bank ?? 0;
        bank = ((method_prg_8k_bank_num(runtime, ((bank) * (2)))) | 0);
        h_m_prg_bank[0] = ((bank) + (0));
        h_m_prg_bank[1] = ((bank) + (1));
        method_update_prg_banks(runtime, 0, 1);
    }
    function method_prg_8k_bank_num(runtime, bank_8k) {
        const members = runtime.members;
        if (((((members.m_prg_mask ?? 0)) === ((((((members.m_prg_chunks ?? 0)) << (1))) - (1)))) ? 1 : 0)) {
            return ((((bank_8k) & ((members.m_prg_mask ?? 0)))) | 0);
        }
        if ((((bank_8k) < ((((((members.m_prg_chunks ?? 0)) << (1))) - (1)))) ? 1 : 0)) {
            return ((bank_8k) | 0);
        }
        bank_8k = ((((bank_8k) & ((members.m_prg_mask ?? 0)))) | 0);
        bank_8k = ((((bank_8k) - (((runtime.divide((members.m_prg_mask ?? 0), 2)) + (1))))) | 0);
        return ((runtime.readIndex((members.m_prg_bank_map ?? 0), bank_8k)) | 0);
    }
    function method_update_prg_banks(runtime, prg_bank_start, prg_bank_end) {
        const members = runtime.members;
        const h_m_prg_bank = members.m_prg_bank ?? 0;
        const h_m_prg_bank_mem = members.m_prg_bank_mem ?? 0;
        for (let prg_bank = ((prg_bank_start) | 0); (((prg_bank) <= (prg_bank_end)) ? 1 : 0); prg_bank = ((((prg_bank) + (1))) | 0)) {
            (__deref_update_prg_banks(runtime, h_m_prg_bank_mem[prg_bank]).set_entry?.(h_m_prg_bank[prg_bank]) ?? 0);
        }
    }
    function __deref_update_prg_banks(runtime, p) {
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
    function method_prg8_cd(runtime, bank) {
        const members = runtime.members;
        method_prg8_x(runtime, 2, bank);
    }
    function method_prg8_x(runtime, start, bank) {
        const members = runtime.members;
        const h_m_prg_bank = members.m_prg_bank ?? 0;
        bank = ((method_prg_8k_bank_num(runtime, bank)) | 0);
        h_m_prg_bank[start] = bank;
        method_update_prg_banks(runtime, start, start);
    }
    function method_set_mirror(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        switch (((data) & (3))) {
            case 0:
                {
                    method_set_nt_mirroring(runtime, 1);
                    break;
                }
            case 1:
                {
                    method_set_nt_mirroring(runtime, 2);
                    break;
                }
            case 2:
                {
                    method_set_nt_mirroring(runtime, 4);
                    break;
                }
            case 3:
                {
                    method_set_nt_mirroring(runtime, 3);
                    break;
                }
        }
    }
    function method_set_nt_mirroring(runtime, mirroring) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["fatalerror"];
        switch (mirroring) {
            default:
                {
                    method_set_nt_page(runtime, 0, 0, 0, 1);
                    method_set_nt_page(runtime, 1, 0, 0, 1);
                    method_set_nt_page(runtime, 2, 0, 1, 1);
                    method_set_nt_page(runtime, 3, 0, 1, 1);
                    break;
                }
            case 1:
                {
                    method_set_nt_page(runtime, 0, 0, 0, 1);
                    method_set_nt_page(runtime, 1, 0, 1, 1);
                    method_set_nt_page(runtime, 2, 0, 0, 1);
                    method_set_nt_page(runtime, 3, 0, 1, 1);
                    break;
                }
            case 3:
                {
                    method_set_nt_page(runtime, 0, 0, 1, 1);
                    method_set_nt_page(runtime, 1, 0, 1, 1);
                    method_set_nt_page(runtime, 2, 0, 1, 1);
                    method_set_nt_page(runtime, 3, 0, 1, 1);
                    break;
                }
            case 4:
                {
                    method_set_nt_page(runtime, 0, 0, 0, 1);
                    method_set_nt_page(runtime, 1, 0, 0, 1);
                    method_set_nt_page(runtime, 2, 0, 0, 1);
                    method_set_nt_page(runtime, 3, 0, 0, 1);
                    break;
                }
            case 5:
                {
                    if (((members.m_ext_ntram).length === 0 ? 1 : 0)) {
                        (__L0 ? __L0("4-screen mirroring without on-cart NTRAM!\n") : runtime.macro("fatalerror", "4-screen mirroring without on-cart NTRAM!\n"));
                    }
                    method_set_nt_page(runtime, 0, 4, 0, 1);
                    method_set_nt_page(runtime, 1, 4, 1, 1);
                    method_set_nt_page(runtime, 2, 4, 2, 1);
                    method_set_nt_page(runtime, 3, 4, 3, 1);
                    break;
                }
        }
    }
    function method_set_nt_page(runtime, page, source, bank, writable) {
        const members = runtime.members;
        const h_m_nt_src = members.m_nt_src ?? 0;
        const h_m_nt_orig = members.m_nt_orig ?? 0;
        const h_m_nt_access = members.m_nt_access ?? 0;
        const h_m_nt_writable = members.m_nt_writable ?? 0;
        let base_ptr = 0;
        switch (source) {
            case 4:
                {
                    base_ptr = __addr_set_nt_page(runtime, (members.m_ext_ntram ?? 0), 0);
                    break;
                }
            case 1:
                {
                    bank = ((((bank) & ((((((members.m_vrom_chunks ?? 0)) << (3))) - (1))))) | 0);
                    base_ptr = (members.m_vrom ?? 0);
                    break;
                }
            case 2:
            case 3:
                {
                    base_ptr = 0;
                    break;
                }
            default:
                {
                    base_ptr = (members.m_ciram ?? 0);
                    break;
                }
        }
        page = ((((page) & (3))) | 0);
        h_m_nt_src[page] = source;
        if (base_ptr) {
            h_m_nt_orig[page] = ((bank) * (1024));
            h_m_nt_access[page] = __addr_set_nt_page(runtime, base_ptr, h_m_nt_orig[page]);
        }
        h_m_nt_writable[page] = writable;
    }
    function __addr_set_nt_page(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_chr1_x(runtime, start, bank, source) {
        const members = runtime.members;
        method_bank_chr(runtime, 0, start, bank, source);
    }
    function method_bank_chr(runtime, shift, start, bank, source) {
        const members = runtime.members;
        const h_m_chr_src = members.m_chr_src ?? 0;
        const h_m_chr_orig = members.m_chr_orig ?? 0;
        const h_m_chr_access = members.m_chr_access ?? 0;
        let base_ptr = 0;
        let base_ptr$s = undefined, base_ptr$o = 0;
        let chr_chunks = ((0) >>> 0);
        if ((((source) === (1)) ? 1 : 0)) {
            base_ptr = __addr_bank_chr(runtime, (members.m_vram ?? 0), 0);
            base_ptr$s = undefined;
            base_ptr$o = 0;
            if (ArrayBuffer.isView(base_ptr) || Array.isArray(base_ptr))
                base_ptr$s = base_ptr;
            else if (base_ptr !== null && typeof base_ptr === 'object' && base_ptr.generatedPointer === true && base_ptr.path === undefined && base_ptr.target === undefined && (ArrayBuffer.isView(base_ptr.source) || Array.isArray(base_ptr.source))) {
                base_ptr$s = base_ptr.source;
                base_ptr$o = base_ptr.offset;
            }
            chr_chunks = (((members.m_vram_chunks ?? 0)) >>> 0);
        }
        else {
            base_ptr = (members.m_vrom ?? 0);
            base_ptr$s = undefined;
            base_ptr$o = 0;
            if (ArrayBuffer.isView(base_ptr) || Array.isArray(base_ptr))
                base_ptr$s = base_ptr;
            else if (base_ptr !== null && typeof base_ptr === 'object' && base_ptr.generatedPointer === true && base_ptr.path === undefined && base_ptr.target === undefined && (ArrayBuffer.isView(base_ptr.source) || Array.isArray(base_ptr.source))) {
                base_ptr$s = base_ptr.source;
                base_ptr$o = base_ptr.offset;
            }
            chr_chunks = (((members.m_vrom_chunks ?? 0)) >>> 0);
        }
        bank = ((((bank) & (((((chr_chunks) << (((3) - (shift))))) - (1))))) | 0);
        let size = ((((1024) << (shift))) | 0);
        let bank_start = ((((bank) * (size))) | 0);
        let kbyte = ((((1) << (shift))) | 0);
        for (let i = ((0) | 0); (((i) < (kbyte)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            h_m_chr_src[((i) + (start))] = source;
            h_m_chr_orig[((i) + (start))] = ((bank_start) + (((i) * (1024))));
            h_m_chr_access[((i) + (start))] = __addr_bank_chr(runtime, base_ptr, h_m_chr_orig[((i) + (start))]);
        }
    }
    function __addr_bank_chr(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_irq_ctrl_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        members.m_irq_mode = ((((data) & (4))) | 0);
        members.m_irq_enable = ((((data) & (2))) | 0);
        members.m_irq_enable_latch = ((((data) & (1))) | 0);
        if ((members.m_irq_enable ?? 0)) {
            members.m_irq_count = (((members.m_irq_count_latch ?? 0)) & 0xff);
            members.m_irq_prescale = ((341) | 0);
        }
        method_set_irq_line(runtime, 0);
    }
    function method_irq_ack_w(runtime) {
        const members = runtime.members;
        members.m_irq_enable = (((members.m_irq_enable_latch ?? 0)) | 0);
        method_set_irq_line(runtime, 0);
    }
    function method_device_nes_cart_interface__read_h(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_nes_cart_interface__read_ex(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_nes_cart_interface__write_ex(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_nes_cart_interface__get_mirroring(runtime) {
        const members = runtime.members;
        return (((members.m_mirroring ?? 0)) | 0);
    }
    function method_device_nes_cart_interface__set_mirroring(runtime, val) {
        const members = runtime.members;
        members.m_mirroring = ((val) | 0);
    }
    function method_device_nes_cart_interface__get_pcb_ctrl_mirror(runtime) {
        const members = runtime.members;
        return (members.m_pcb_ctrl_mirror ?? 0);
    }
    function method_device_nes_cart_interface__set_pcb_ctrl_mirror(runtime, val) {
        const members = runtime.members;
        members.m_pcb_ctrl_mirror = ((val) ? 1 : 0);
    }
    function method_device_nes_cart_interface__get_four_screen_vram(runtime) {
        const members = runtime.members;
        return (members.m_four_screen_vram ?? 0);
    }
    function method_device_nes_cart_interface__set_four_screen_vram(runtime, val) {
        const members = runtime.members;
        members.m_four_screen_vram = ((val) ? 1 : 0);
    }
    function method_device_nes_cart_interface__get_trainer(runtime) {
        const members = runtime.members;
        return (members.m_has_trainer ?? 0);
    }
    function method_device_nes_cart_interface__set_trainer(runtime, val) {
        const members = runtime.members;
        members.m_has_trainer = ((val) ? 1 : 0);
    }
    function method_device_nes_cart_interface__set_mmc1_type(runtime, val) {
        const members = runtime.members;
        members.m_mmc1_type = val;
    }
    function method_device_nes_cart_interface__set_n163_vol(runtime, vol) {
        const members = runtime.members;
        members.m_n163_vol = ((vol) | 0);
    }
    function method_device_nes_cart_interface__set_outer_prg_size(runtime, val) {
        const members = runtime.members;
        members.m_outer_prg_size = ((val) >>> 0);
    }
    function method_device_nes_cart_interface__set_outer_chr_size(runtime, val) {
        const members = runtime.members;
        members.m_outer_chr_size = ((val) >>> 0);
    }
    function method_device_nes_cart_interface__set_smd133_addr(runtime, val) {
        const members = runtime.members;
        members.m_smd133_addr = ((val) | 0);
    }
    function method_device_nes_cart_interface__set_x1_005_alt(runtime, val) {
        const members = runtime.members;
        members.m_x1_005_alt_mirroring = ((val) ? 1 : 0);
    }
    function method_device_nes_cart_interface__set_bus_conflict(runtime, val) {
        const members = runtime.members;
        members.m_bus_conflict = ((val) ? 1 : 0);
    }
    function method_device_nes_cart_interface__get_open_bus(runtime) {
        const members = runtime.members;
        return (((members.m_open_bus ?? 0)) & 0xff);
    }
    function method_device_nes_cart_interface__set_open_bus(runtime, val) {
        const members = runtime.members;
        val = ((val) & 0xff);
        members.m_open_bus = ((val) & 0xff);
    }
    function method_device_nes_cart_interface__get_prg_base(runtime) {
        const members = runtime.members;
        return (members.m_prg ?? 0);
    }
    function method_device_nes_cart_interface__get_prgram_base(runtime) {
        const members = runtime.members;
        return __addr_device_nes_cart_interface__get_prgram_base(runtime, (members.m_prgram ?? 0), 0);
    }
    function __addr_device_nes_cart_interface__get_prgram_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_device_nes_cart_interface__get_vrom_base(runtime) {
        const members = runtime.members;
        return (members.m_vrom ?? 0);
    }
    function method_device_nes_cart_interface__get_vram_base(runtime) {
        const members = runtime.members;
        return __addr_device_nes_cart_interface__get_vram_base(runtime, (members.m_vram ?? 0), 0);
    }
    function __addr_device_nes_cart_interface__get_vram_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_device_nes_cart_interface__get_ciram_base(runtime) {
        const members = runtime.members;
        return (members.m_ciram ?? 0);
    }
    function method_device_nes_cart_interface__get_battery_base(runtime) {
        const members = runtime.members;
        return __addr_device_nes_cart_interface__get_battery_base(runtime, (members.m_battery ?? 0), 0);
    }
    function __addr_device_nes_cart_interface__get_battery_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_device_nes_cart_interface__get_mapper_sram_base(runtime) {
        const members = runtime.members;
        const h_m_mapper_sram = members.m_mapper_sram ?? 0;
        return h_m_mapper_sram;
    }
    function method_device_nes_cart_interface__get_misc_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_misc_rom ?? 0);
    }
    function method_device_nes_cart_interface__get_prg_size(runtime) {
        const members = runtime.members;
        return (((members.m_prg_size ?? 0)) >>> 0);
    }
    function method_device_nes_cart_interface__get_prgram_size(runtime) {
        const members = runtime.members;
        return (((members.m_prgram).length) >>> 0);
    }
    function method_device_nes_cart_interface__get_vrom_size(runtime) {
        const members = runtime.members;
        return (((members.m_vrom_size ?? 0)) >>> 0);
    }
    function method_device_nes_cart_interface__get_vram_size(runtime) {
        const members = runtime.members;
        return (((members.m_vram).length) >>> 0);
    }
    function method_device_nes_cart_interface__get_battery_size(runtime) {
        const members = runtime.members;
        return (((members.m_battery).length) >>> 0);
    }
    function method_device_nes_cart_interface__get_mapper_sram_size(runtime) {
        const members = runtime.members;
        const h_m_mapper_sram_size = members.m_mapper_sram_size ?? 0;
        return ((h_m_mapper_sram_size) >>> 0);
    }
    function method_device_nes_cart_interface__get_misc_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_misc_rom_size ?? 0)) >>> 0);
    }
    function method_device_nes_cart_interface__ppu_latch(runtime, offset) {
        const members = runtime.members;
    }
    function method_device_nes_cart_interface__write_h(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_irq_timer_tick(runtime, param) {
        const members = runtime.members;
        if ((members.m_irq_enable ?? 0)) {
            if ((members.m_irq_mode ?? 0)) {
                method_irq_tick(runtime);
            }
            else {
                members.m_irq_prescale = ((((members.m_irq_prescale) - (3))) | 0);
                if (((((members.m_irq_prescale ?? 0)) <= (0)) ? 1 : 0)) {
                    members.m_irq_prescale = ((((members.m_irq_prescale) + (341))) | 0);
                    method_irq_tick(runtime);
                }
            }
        }
    }
    function method_irq_tick(runtime) {
        const members = runtime.members;
        if (((((members.m_irq_count ?? 0)) === (255)) ? 1 : 0)) {
            members.m_irq_count = (((members.m_irq_count_latch ?? 0)) & 0xff);
            method_set_irq_line(runtime, 1);
        }
        else {
            members.m_irq_count = ((((members.m_irq_count) + (1))) & 0xff);
        }
    }
    function method_nes_konami_vrc4_device__write_h(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_mmc_prg_bank = members.m_mmc_prg_bank ?? 0;
        const h_m_mmc_vrom_bank = members.m_mmc_vrom_bank ?? 0;
        0;
        let addr_lines = ((runtime.bitswap(offset, (members.m_vrc_ls_prg_a ?? 0), (members.m_vrc_ls_prg_b ?? 0))) & 0xff);
        switch (((offset) & (28672))) {
            case 0:
            case 8192:
                {
                    h_m_mmc_prg_bank[(((offset) >>> (13)) & 1)] = data;
                    method_set_prg__0(runtime);
                    break;
                }
            case 4096:
                {
                    if ((((addr_lines) >>> (1)) & 1)) {
                        members.m_wram_enable = ((((data) & (1))) & 0xff);
                        members.m_prg_flip = ((((data) & (2))) & 0xff);
                        method_set_prg__0(runtime);
                    }
                    else {
                        method_set_mirror(runtime, data);
                    }
                    break;
                }
            case 12288:
            case 16384:
            case 20480:
            case 24576:
                {
                    let bank = ((((((2) * ((((((offset) >>> (12)) & ((1 << (3)) - 1))) - (3))))) + ((((addr_lines) >>> (1)) & 1)))) | 0);
                    let shift = (((((((addr_lines) >>> (0)) & 1)) * (4))) | 0);
                    let mask = ((((shift) ? (496) : (15))) | 0);
                    h_m_mmc_vrom_bank[bank] = ((((h_m_mmc_vrom_bank[bank]) & ((~mask)))) | (((((data) << (shift))) & (mask))));
                    method_set_chr__0(runtime);
                    break;
                }
            case 28672:
                {
                    switch (addr_lines) {
                        case 0:
                            {
                                members.m_irq_count_latch = (((((((members.m_irq_count_latch ?? 0)) & (240))) | (((data) & (15))))) & 0xff);
                                break;
                            }
                        case 1:
                            {
                                members.m_irq_count_latch = (((((((members.m_irq_count_latch ?? 0)) & (15))) | (((((data) & (15))) << (4))))) & 0xff);
                                break;
                            }
                        case 2:
                            {
                                method_irq_ctrl_w(runtime, data);
                                break;
                            }
                        case 3:
                            {
                                method_irq_ack_w(runtime);
                                break;
                            }
                    }
                    break;
                }
        }
    }
    function method_set_prg__0(runtime) {
        const members = runtime.members;
        method_set_prg__2(runtime, 0, 31);
    }
    function method_set_prg__2(runtime, prg_base, prg_mask) {
        const members = runtime.members;
        const h_m_mmc_prg_bank = members.m_mmc_prg_bank ?? 0;
        method_prg8_x(runtime, ((0) ^ ((members.m_prg_flip ?? 0))), ((prg_base) | (((h_m_mmc_prg_bank[0]) & (prg_mask)))));
        method_prg8_x(runtime, 1, ((prg_base) | (((h_m_mmc_prg_bank[1]) & (prg_mask)))));
        method_prg8_x(runtime, ((2) ^ ((members.m_prg_flip ?? 0))), ((prg_base) | (((prg_mask) & (-2)))));
        method_prg8_x(runtime, 3, ((prg_base) | (prg_mask)));
    }
    function method_set_chr__0(runtime) {
        const members = runtime.members;
        method_set_chr__2(runtime, 0, 511);
    }
    function method_set_chr__2(runtime, chr_base, chr_mask) {
        const members = runtime.members;
        const h_m_mmc_vrom_bank = members.m_mmc_vrom_bank ?? 0;
        for (let i = ((0) | 0); (((i) < (8)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            method_chr1_x(runtime, i, ((chr_base) | (((h_m_mmc_vrom_bank[i]) & (chr_mask)))), (members.m_chr_source ?? 0));
        }
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_h": method_read_h,
        "read_ex": method_read_ex,
        "write_ex": method_write_ex,
        "get_mirroring": method_get_mirroring,
        "set_mirroring": method_set_mirroring,
        "get_pcb_ctrl_mirror": method_get_pcb_ctrl_mirror,
        "set_pcb_ctrl_mirror": method_set_pcb_ctrl_mirror,
        "get_four_screen_vram": method_get_four_screen_vram,
        "set_four_screen_vram": method_set_four_screen_vram,
        "get_trainer": method_get_trainer,
        "set_trainer": method_set_trainer,
        "set_mmc1_type": method_set_mmc1_type,
        "set_n163_vol": method_set_n163_vol,
        "set_outer_prg_size": method_set_outer_prg_size,
        "set_outer_chr_size": method_set_outer_chr_size,
        "set_smd133_addr": method_set_smd133_addr,
        "set_x1_005_alt": method_set_x1_005_alt,
        "set_bus_conflict": method_set_bus_conflict,
        "get_open_bus": method_get_open_bus,
        "set_open_bus": method_set_open_bus,
        "get_prg_base": method_get_prg_base,
        "get_prgram_base": method_get_prgram_base,
        "get_vrom_base": method_get_vrom_base,
        "get_vram_base": method_get_vram_base,
        "get_ciram_base": method_get_ciram_base,
        "get_battery_base": method_get_battery_base,
        "get_mapper_sram_base": method_get_mapper_sram_base,
        "get_misc_rom_base": method_get_misc_rom_base,
        "get_prg_size": method_get_prg_size,
        "get_prgram_size": method_get_prgram_size,
        "get_vrom_size": method_get_vrom_size,
        "get_vram_size": method_get_vram_size,
        "get_battery_size": method_get_battery_size,
        "get_mapper_sram_size": method_get_mapper_sram_size,
        "get_misc_rom_size": method_get_misc_rom_size,
        "ppu_latch": method_ppu_latch,
        "hblank_irq": method_hblank_irq,
        "scanline_irq": method_scanline_irq,
        "prgram_alloc": method_prgram_alloc,
        "battery_alloc": method_battery_alloc,
        "set_irq_line": method_set_irq_line,
        "hi_access_rom": method_hi_access_rom,
        "account_bus_conflict": method_account_bus_conflict,
        "chr_w": method_chr_w,
        "chr_r": method_chr_r,
        "device_nes_cart_interface::chr_r": method_device_nes_cart_interface__chr_r,
        "nt_w": method_nt_w,
        "nt_r": method_nt_r,
        "read_l": method_read_l,
        "read_m": method_read_m,
        "device_nes_cart_interface::read_m": method_device_nes_cart_interface__read_m,
        "write_l": method_write_l,
        "write_m": method_write_m,
        "device_nes_cart_interface::write_m": method_device_nes_cart_interface__write_m,
        "write_h": method_write_h,
        "prg16_89ab": method_prg16_89ab,
        "prg_8k_bank_num": method_prg_8k_bank_num,
        "update_prg_banks": method_update_prg_banks,
        "prg8_cd": method_prg8_cd,
        "prg8_x": method_prg8_x,
        "set_mirror": method_set_mirror,
        "set_nt_mirroring": method_set_nt_mirroring,
        "set_nt_page": method_set_nt_page,
        "chr1_x": method_chr1_x,
        "bank_chr": method_bank_chr,
        "irq_ctrl_w": method_irq_ctrl_w,
        "irq_ack_w": method_irq_ack_w,
        "device_nes_cart_interface::read_h": method_device_nes_cart_interface__read_h,
        "device_nes_cart_interface::read_ex": method_device_nes_cart_interface__read_ex,
        "device_nes_cart_interface::write_ex": method_device_nes_cart_interface__write_ex,
        "device_nes_cart_interface::get_mirroring": method_device_nes_cart_interface__get_mirroring,
        "device_nes_cart_interface::set_mirroring": method_device_nes_cart_interface__set_mirroring,
        "device_nes_cart_interface::get_pcb_ctrl_mirror": method_device_nes_cart_interface__get_pcb_ctrl_mirror,
        "device_nes_cart_interface::set_pcb_ctrl_mirror": method_device_nes_cart_interface__set_pcb_ctrl_mirror,
        "device_nes_cart_interface::get_four_screen_vram": method_device_nes_cart_interface__get_four_screen_vram,
        "device_nes_cart_interface::set_four_screen_vram": method_device_nes_cart_interface__set_four_screen_vram,
        "device_nes_cart_interface::get_trainer": method_device_nes_cart_interface__get_trainer,
        "device_nes_cart_interface::set_trainer": method_device_nes_cart_interface__set_trainer,
        "device_nes_cart_interface::set_mmc1_type": method_device_nes_cart_interface__set_mmc1_type,
        "device_nes_cart_interface::set_n163_vol": method_device_nes_cart_interface__set_n163_vol,
        "device_nes_cart_interface::set_outer_prg_size": method_device_nes_cart_interface__set_outer_prg_size,
        "device_nes_cart_interface::set_outer_chr_size": method_device_nes_cart_interface__set_outer_chr_size,
        "device_nes_cart_interface::set_smd133_addr": method_device_nes_cart_interface__set_smd133_addr,
        "device_nes_cart_interface::set_x1_005_alt": method_device_nes_cart_interface__set_x1_005_alt,
        "device_nes_cart_interface::set_bus_conflict": method_device_nes_cart_interface__set_bus_conflict,
        "device_nes_cart_interface::get_open_bus": method_device_nes_cart_interface__get_open_bus,
        "device_nes_cart_interface::set_open_bus": method_device_nes_cart_interface__set_open_bus,
        "device_nes_cart_interface::get_prg_base": method_device_nes_cart_interface__get_prg_base,
        "device_nes_cart_interface::get_prgram_base": method_device_nes_cart_interface__get_prgram_base,
        "device_nes_cart_interface::get_vrom_base": method_device_nes_cart_interface__get_vrom_base,
        "device_nes_cart_interface::get_vram_base": method_device_nes_cart_interface__get_vram_base,
        "device_nes_cart_interface::get_ciram_base": method_device_nes_cart_interface__get_ciram_base,
        "device_nes_cart_interface::get_battery_base": method_device_nes_cart_interface__get_battery_base,
        "device_nes_cart_interface::get_mapper_sram_base": method_device_nes_cart_interface__get_mapper_sram_base,
        "device_nes_cart_interface::get_misc_rom_base": method_device_nes_cart_interface__get_misc_rom_base,
        "device_nes_cart_interface::get_prg_size": method_device_nes_cart_interface__get_prg_size,
        "device_nes_cart_interface::get_prgram_size": method_device_nes_cart_interface__get_prgram_size,
        "device_nes_cart_interface::get_vrom_size": method_device_nes_cart_interface__get_vrom_size,
        "device_nes_cart_interface::get_vram_size": method_device_nes_cart_interface__get_vram_size,
        "device_nes_cart_interface::get_battery_size": method_device_nes_cart_interface__get_battery_size,
        "device_nes_cart_interface::get_mapper_sram_size": method_device_nes_cart_interface__get_mapper_sram_size,
        "device_nes_cart_interface::get_misc_rom_size": method_device_nes_cart_interface__get_misc_rom_size,
        "device_nes_cart_interface::ppu_latch": method_device_nes_cart_interface__ppu_latch,
        "device_nes_cart_interface::write_h": method_device_nes_cart_interface__write_h,
        "irq_timer_tick": method_irq_timer_tick,
        "irq_tick": method_irq_tick,
        "nes_konami_vrc4_device::write_h": method_nes_konami_vrc4_device__write_h,
        "set_prg__0": method_set_prg__0,
        "set_prg__2": method_set_prg__2,
        "set_chr__0": method_set_chr__0,
        "set_chr__2": method_set_chr__2
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["fatalerror", "m_maincpu.set_input_line", "m_vrc6snd.write"];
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
    function method_sound_stream_update(runtime, stream) {
        const members = runtime.members;
        let __t0;
        const h_m_pulsefrqh = members.m_pulsefrqh ?? 0;
        const h_m_ticks = members.m_ticks ?? 0;
        const h_m_pulsefrql = members.m_pulsefrql ?? 0;
        const h_m_pulseduty = members.m_pulseduty ?? 0;
        const h_m_pulsectrl = members.m_pulsectrl ?? 0;
        const h_m_output = members.m_output ?? 0;
        if ((((members.m_freqctrl ?? 0)) & (1))) {
            return;
        }
        for (let i = ((0) | 0); ((Number(i) < Number((__t0 = __deref_sound_stream_update(runtime, stream), typeof __t0.samples === 'function' ? __t0.samples() : typeof __t0.samples === 'number' || typeof __t0.samples === 'boolean' ? __t0.samples : runtime.container(stream, "samples")))) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            if (((h_m_pulsefrqh[0]) & (128))) {
                if ((((h_m_ticks[0]) === (0)) ? 1 : 0)) {
                    h_m_ticks[0] = __shr_sound_stream_update(runtime, ((h_m_pulsefrql[0]) | (((((h_m_pulsefrqh[0]) & (15))) << (8)))), (members.m_master_freq ?? 0));
                    h_m_pulseduty[0] = ((((h_m_pulseduty[0]) - (1))) & (15));
                    if (((h_m_pulsectrl[0]) & (128))) {
                        h_m_output[0] = ((h_m_pulsectrl[0]) & (15));
                    }
                    else {
                        if ((((h_m_pulseduty[0]) <= (((((h_m_pulsectrl[0]) >>> (4))) & (7)))) ? 1 : 0)) {
                            h_m_output[0] = ((h_m_pulsectrl[0]) & (15));
                        }
                        else {
                            h_m_output[0] = 0;
                        }
                    }
                }
                else {
                    h_m_ticks[0] = ((h_m_ticks[0]) - (1));
                }
            }
            else {
                h_m_output[0] = 0;
            }
            if (((h_m_pulsefrqh[1]) & (128))) {
                if ((((h_m_ticks[1]) === (0)) ? 1 : 0)) {
                    h_m_ticks[1] = __shr_sound_stream_update(runtime, ((h_m_pulsefrql[1]) | (((((h_m_pulsefrqh[1]) & (15))) << (8)))), (members.m_master_freq ?? 0));
                    h_m_pulseduty[1] = ((((h_m_pulseduty[1]) - (1))) & (15));
                    if (((h_m_pulsectrl[1]) & (128))) {
                        h_m_output[1] = ((h_m_pulsectrl[1]) & (15));
                    }
                    else {
                        if ((((h_m_pulseduty[1]) <= (((((h_m_pulsectrl[1]) >>> (4))) & (7)))) ? 1 : 0)) {
                            h_m_output[1] = ((h_m_pulsectrl[1]) & (15));
                        }
                        else {
                            h_m_output[1] = 0;
                        }
                    }
                }
                else {
                    h_m_ticks[1] = ((h_m_ticks[1]) - (1));
                }
            }
            else {
                h_m_output[1] = 0;
            }
            if ((((members.m_sawfrqh ?? 0)) & (128))) {
                if ((((h_m_ticks[2]) === (0)) ? 1 : 0)) {
                    h_m_ticks[2] = __shr_sound_stream_update(runtime, (((members.m_sawfrql ?? 0)) | ((((((members.m_sawfrqh ?? 0)) & (15))) << (8)))), (members.m_master_freq ?? 0));
                    if ((((((((members.m_sawclock ?? 0)) > (0)) ? 1 : 0)) && ((((((members.m_sawclock ?? 0)) & (1))) ? 0 : 1))) ? 1 : 0)) {
                        members.m_sawaccum = ((((members.m_sawaccum) + ((((members.m_sawrate ?? 0)) & (63))))) & 0xff);
                        h_m_output[2] = (((members.m_sawaccum ?? 0)) >>> (3));
                    }
                    members.m_sawclock = ((((members.m_sawclock) + (1))) & 0xff);
                    if (((((members.m_sawclock ?? 0)) >= (14)) ? 1 : 0)) {
                        members.m_sawclock = (((members.m_sawaccum = ((0) & 0xff))) & 0xff);
                        h_m_output[2] = 0;
                    }
                }
                else {
                    h_m_ticks[2] = ((h_m_ticks[2]) - (1));
                }
            }
            else {
                h_m_output[2] = 0;
            }
            let tmp = ((((((((((h_m_output[0]) + (h_m_output[1]))) + (h_m_output[2]))) & 0xff)) << 16 >> 16)) << 16 >> 16);
            (__deref_sound_stream_update(runtime, stream).put_int?.(0, i, tmp, 128) ?? 0);
        }
    }
    function __shr_sound_stream_update(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number') {
            if (a < 0)
                return a >> b;
            if (a <= 0xffffffff)
                return a >>> b;
            return Math.floor(a / 2 ** b);
        }
        return runtime.shiftRight(a, b);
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
    function method_write(runtime, offset, data) {
        const members = runtime.members;
        let __t0, __t1, __t2;
        data = ((data) & 0xff);
        const h_m_pulsectrl = members.m_pulsectrl ?? 0;
        const h_m_pulsefrql = members.m_pulsefrql ?? 0;
        const h_m_pulsefrqh = members.m_pulsefrqh ?? 0;
        const h_m_ticks = members.m_ticks ?? 0;
        const h_m_pulseduty = members.m_pulseduty ?? 0;
        switch (((offset) >>> (8))) {
            case 0:
                {
                    (__t0 = __deref_write(runtime, members.m_stream), typeof __t0.update === 'function' ? __t0.update() : typeof __t0.update === 'number' || typeof __t0.update === 'boolean' ? __t0.update : runtime.container(members.m_stream, "update"));
                    switch (((offset) & (3))) {
                        case 0:
                            {
                                h_m_pulsectrl[0] = data;
                                break;
                            }
                        case 1:
                            {
                                h_m_pulsefrql[0] = data;
                                if (((((h_m_pulsefrqh[0]) & (128))) ? 0 : 1)) {
                                    h_m_ticks[0] = __shr_write(runtime, ((h_m_pulsefrql[0]) | (((((h_m_pulsefrqh[0]) & (15))) << (8)))), (members.m_master_freq ?? 0));
                                }
                                break;
                            }
                        case 2:
                            {
                                h_m_pulsefrqh[0] = data;
                                if (((((data) & (128))) ? 0 : 1)) {
                                    h_m_pulseduty[0] = 15;
                                    h_m_ticks[0] = __shr_write(runtime, ((h_m_pulsefrql[0]) | (((((h_m_pulsefrqh[0]) & (15))) << (8)))), (members.m_master_freq ?? 0));
                                }
                                break;
                            }
                        case 3:
                            {
                                members.m_freqctrl = ((data) & 0xff);
                                if ((((members.m_freqctrl ?? 0)) & (4))) {
                                    members.m_master_freq = ((8) & 0xff);
                                }
                                else {
                                    if ((((members.m_freqctrl ?? 0)) & (2))) {
                                        members.m_master_freq = ((4) & 0xff);
                                    }
                                    else {
                                        members.m_master_freq = ((0) & 0xff);
                                    }
                                }
                                if (((((h_m_pulsefrqh[0]) & (128))) ? 0 : 1)) {
                                    h_m_ticks[0] = __shr_write(runtime, ((h_m_pulsefrql[0]) | (((((h_m_pulsefrqh[0]) & (15))) << (8)))), (members.m_master_freq ?? 0));
                                }
                                if (((((h_m_pulsefrqh[1]) & (128))) ? 0 : 1)) {
                                    h_m_ticks[1] = __shr_write(runtime, ((h_m_pulsefrql[1]) | (((((h_m_pulsefrqh[1]) & (15))) << (8)))), (members.m_master_freq ?? 0));
                                }
                                if ((((((members.m_sawfrqh ?? 0)) & (128))) ? 0 : 1)) {
                                    h_m_ticks[2] = __shr_write(runtime, (((members.m_sawfrql ?? 0)) | ((((((members.m_sawfrqh ?? 0)) & (15))) << (8)))), (members.m_master_freq ?? 0));
                                }
                                break;
                            }
                    }
                    break;
                }
            case 1:
                {
                    (__t1 = __deref_write(runtime, members.m_stream), typeof __t1.update === 'function' ? __t1.update() : typeof __t1.update === 'number' || typeof __t1.update === 'boolean' ? __t1.update : runtime.container(members.m_stream, "update"));
                    switch (((offset) & (3))) {
                        case 0:
                            {
                                h_m_pulsectrl[1] = data;
                                break;
                            }
                        case 1:
                            {
                                h_m_pulsefrql[1] = data;
                                if (((((h_m_pulsefrqh[1]) & (128))) ? 0 : 1)) {
                                    h_m_ticks[1] = __shr_write(runtime, ((h_m_pulsefrql[1]) | (((((h_m_pulsefrqh[1]) & (15))) << (8)))), (members.m_master_freq ?? 0));
                                }
                                break;
                            }
                        case 2:
                            {
                                h_m_pulsefrqh[1] = data;
                                if (((((data) & (128))) ? 0 : 1)) {
                                    h_m_pulseduty[1] = 15;
                                    h_m_ticks[1] = __shr_write(runtime, ((h_m_pulsefrql[1]) | (((((h_m_pulsefrqh[1]) & (15))) << (8)))), (members.m_master_freq ?? 0));
                                }
                                break;
                            }
                    }
                    break;
                }
            case 2:
                {
                    (__t2 = __deref_write(runtime, members.m_stream), typeof __t2.update === 'function' ? __t2.update() : typeof __t2.update === 'number' || typeof __t2.update === 'boolean' ? __t2.update : runtime.container(members.m_stream, "update"));
                    switch (((offset) & (3))) {
                        case 0:
                            {
                                members.m_sawrate = ((data) & 0xff);
                                break;
                            }
                        case 1:
                            {
                                members.m_sawfrql = ((data) & 0xff);
                                if ((((((members.m_sawfrqh ?? 0)) & (128))) ? 0 : 1)) {
                                    h_m_ticks[2] = __shr_write(runtime, (((members.m_sawfrql ?? 0)) | ((((((members.m_sawfrqh ?? 0)) & (15))) << (8)))), (members.m_master_freq ?? 0));
                                }
                                break;
                            }
                        case 2:
                            {
                                members.m_sawfrqh = ((data) & 0xff);
                                if (((((data) & (128))) ? 0 : 1)) {
                                    members.m_sawaccum = ((0) & 0xff);
                                    h_m_ticks[2] = __shr_write(runtime, (((members.m_sawfrql ?? 0)) | ((((((members.m_sawfrqh ?? 0)) & (15))) << (8)))), (members.m_master_freq ?? 0));
                                }
                                break;
                            }
                    }
                    break;
                }
        }
    }
    function __shr_write(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number') {
            if (a < 0)
                return a >> b;
            if (a <= 0xffffffff)
                return a >>> b;
            return Math.floor(a / 2 ** b);
        }
        return runtime.shiftRight(a, b);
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
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "sound_stream_update": method_sound_stream_update,
        "write": method_write
    };
    return __methodTable;
})();
definition.compiledStructMethods = {
    "ymfm_output": (() => {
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
        function method_clamp(runtime, value, minval, maxval) {
            const members = runtime.members;
            if ((((value) < (minval)) ? 1 : 0)) {
                return minval;
            }
            if ((((value) > (maxval)) ? 1 : 0)) {
                return maxval;
            }
            return value;
        }
        function method_ymfm__roundtrip_fp(runtime, value) {
            const members = runtime.members;
            if ((((value) < (-32768)) ? 1 : 0)) {
                return -32768;
            }
            if ((((value) > (32767)) ? 1 : 0)) {
                return 32767;
            }
            let scanvalue = ((((value) ^ (((((value) | 0)) >> (31))))) | 0);
            let exponent = ((((7) - (method_count_leading_zeros(runtime, ((scanvalue) << (17)))))) | 0);
            exponent = ((cppMax(+(exponent), +(1))) | 0);
            exponent = ((((exponent) - (1))) | 0);
            let mask = ((((((1) << (exponent))) - (1))) | 0);
            return ((value) & ((~mask)));
        }
        function method_count_leading_zeros(runtime, value) {
            const members = runtime.members;
            if ((((value) === (0)) ? 1 : 0)) {
                return 32;
            }
            return Math.clz32((value) >>> 0);
        }
        function method_read_h(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_read_ex(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ex(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_ppu_latch(runtime, offset) {
            const members = runtime.members;
        }
        function method_read_l(runtime, offset) {
            const members = runtime.members;
            return ((runtime.invoke("get_open_bus")) & 0xff);
        }
        function method_write_l(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_prg8_cd(runtime, bank) {
            const members = runtime.members;
            runtime.invoke("prg8_x", 2, bank);
        }
        function method_set_mirror(runtime, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
            switch (((data) & (3))) {
                case 0:
                    {
                        runtime.invoke("set_nt_mirroring", 1);
                        break;
                    }
                case 1:
                    {
                        runtime.invoke("set_nt_mirroring", 2);
                        break;
                    }
                case 2:
                    {
                        runtime.invoke("set_nt_mirroring", 4);
                        break;
                    }
                case 3:
                    {
                        runtime.invoke("set_nt_mirroring", 3);
                        break;
                    }
            }
        }
        function method_chr1_x(runtime, start, bank, source) {
            const members = runtime.members;
            runtime.invoke("bank_chr", 0, start, bank, source);
        }
        function method_device_nes_cart_interface__read_h(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_nes_cart_interface__read_ex(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_nes_cart_interface__write_ex(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_nes_cart_interface__ppu_latch(runtime, offset) {
            const members = runtime.members;
        }
        function method_device_nes_cart_interface__write_h(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_set_prg__0(runtime) {
            const members = runtime.members;
            runtime.invoke("set_prg__2", 0, 31);
        }
        function method_set_chr__0(runtime) {
            const members = runtime.members;
            runtime.invoke("set_chr__2", 0, 511);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "clamp": method_clamp,
            "ymfm::roundtrip_fp": method_ymfm__roundtrip_fp,
            "count_leading_zeros": method_count_leading_zeros,
            "read_h": method_read_h,
            "read_ex": method_read_ex,
            "write_ex": method_write_ex,
            "ppu_latch": method_ppu_latch,
            "read_l": method_read_l,
            "write_l": method_write_l,
            "prg8_cd": method_prg8_cd,
            "set_mirror": method_set_mirror,
            "chr1_x": method_chr1_x,
            "device_nes_cart_interface::read_h": method_device_nes_cart_interface__read_h,
            "device_nes_cart_interface::read_ex": method_device_nes_cart_interface__read_ex,
            "device_nes_cart_interface::write_ex": method_device_nes_cart_interface__write_ex,
            "device_nes_cart_interface::ppu_latch": method_device_nes_cart_interface__ppu_latch,
            "device_nes_cart_interface::write_h": method_device_nes_cart_interface__write_h,
            "set_prg__0": method_set_prg__0,
            "set_chr__0": method_set_chr__0
        };
        return __methodTable;
    })(),
};
export const device = definition;
export default device;
