import deviceData from './neogeo_kf2k3upl_cart.device.ir.json' with { type: 'json' };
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
    function method_rom_r(runtime, offset) {
        const members = runtime.members;
        let rom = ((method_get_rom_size(runtime)) ? (method_get_rom_base(runtime)) : (method_get_region_rom_base(runtime)));
        let rom$s = undefined, rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        return (((rom$s !== undefined ? (rom$s[rom$o + (offset)] ?? 0) : runtime.readIndex(rom, offset))) & 0xffff);
    }
    function method_get_rom_size(runtime) {
        const members = runtime.members;
        return (((((members.m_rom).length) * (2))) >>> 0);
    }
    function method_get_rom_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_rom).length) > Number(0)) ? 1 : 0)) ? (__addr_get_rom_base(runtime, (members.m_rom ?? 0), 0)) : (0));
    }
    function __addr_get_rom_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_get_region_rom_base(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_rom = members.m_region_rom ?? 0;
        if ((__t0 = __deref_get_region_rom_base(runtime, h_m_region_rom), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_rom, "found"))) {
            return h_m_region_rom["as_u16&"](0);
        }
        return 0;
    }
    function __deref_get_region_rom_base(runtime, p) {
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
    function method_banksel_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xffff);
    }
    function method_ram_r(runtime, offset) {
        const members = runtime.members;
        return ((65535) & 0xffff);
    }
    function method_ram_w(runtime, offset, data, mem_mask) {
        const members = runtime.members;
        data = ((data) & 0xffff);
        mem_mask = ((mem_mask) & 0xffff);
    }
    function method_protection_r(runtime, space, offset) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_kof2k3bl_prot.protection_r"];
        const h_m_kof2k3bl_prot = members.m_kof2k3bl_prot ?? 0;
        return (((__L0 ? __L0(offset) : ((h_m_kof2k3bl_prot)?.protection_r?.(offset) ?? 0))) & 0xffff);
    }
    function method_protection_w(runtime, offset, data, mem_mask) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_kof2k3bl_prot.kof2003_w"];
        data = ((data) & 0xffff);
        mem_mask = ((mem_mask) & 0xffff);
        const h_m_kof2k3bl_prot = members.m_kof2k3bl_prot ?? 0;
        (__L0 ? __L0(offset, data, mem_mask) : ((h_m_kof2k3bl_prot)?.kof2003_w?.(offset, data, mem_mask) ?? 0));
    }
    function method_addon_r(runtime, offset) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_kof2k3bl_prot.overlay_r"];
        const h_m_kof2k3bl_prot = members.m_kof2k3bl_prot ?? 0;
        return (((__L0 ? __L0() : ((h_m_kof2k3bl_prot)?.overlay_r?.() ?? 0))) & 0xffff);
    }
    function method_get_bank_base(runtime, sel) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_kof2k3bl_prot.get_bank_base"];
        sel = ((sel) & 0xffff);
        const h_m_kof2k3bl_prot = members.m_kof2k3bl_prot ?? 0;
        return (((__L0 ? __L0() : ((h_m_kof2k3bl_prot)?.get_bank_base?.() ?? 0))) >>> 0);
    }
    function method_get_special_bank(runtime) {
        const members = runtime.members;
        return ((0) >>> 0);
    }
    function method_get_helper(runtime) {
        const members = runtime.members;
        return ((0) & 0xffff);
    }
    function method_get_fixed_bank_type(runtime) {
        const members = runtime.members;
        return ((0) | 0);
    }
    function method_rom_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_rom = runtime.resize(members.m_rom, runtime.divide(size, 2)));
    }
    function method_get_region_rom_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_rom = members.m_region_rom ?? 0;
        if ((__t0 = __deref_get_region_rom_size(runtime, h_m_region_rom), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_rom, "found"))) {
            return ((runtime.container(h_m_region_rom, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_get_region_rom_size(runtime, p) {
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
    function method_fixed_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_fixed = runtime.resize(members.m_fixed, size));
    }
    function method_get_fixed_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_fixed).length) > Number(0)) ? 1 : 0)) ? (__addr_get_fixed_base(runtime, (members.m_fixed ?? 0), 0)) : (0));
    }
    function __addr_get_fixed_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_get_fixed_size(runtime) {
        const members = runtime.members;
        return (((members.m_fixed).length) >>> 0);
    }
    function method_get_region_fixed_base(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_region_fixed = members.m_region_fixed ?? 0;
        if ((__t0 = __deref_get_region_fixed_base(runtime, h_m_region_fixed), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_fixed, "found"))) {
            return (__t1 = __deref_get_region_fixed_base(runtime, h_m_region_fixed), typeof __t1.base === 'function' ? __t1.base() : typeof __t1.base === 'number' || typeof __t1.base === 'boolean' ? __t1.base : runtime.container(h_m_region_fixed, "base"));
        }
        return 0;
    }
    function __deref_get_region_fixed_base(runtime, p) {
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
    function method_get_region_fixed_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_fixed = members.m_region_fixed ?? 0;
        if ((__t0 = __deref_get_region_fixed_size(runtime, h_m_region_fixed), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_fixed, "found"))) {
            return ((runtime.container(h_m_region_fixed, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_get_region_fixed_size(runtime, p) {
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
    function method_audio_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_audio = runtime.resize(members.m_audio, size));
    }
    function method_get_audio_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_audio).length) > Number(0)) ? 1 : 0)) ? (__addr_get_audio_base(runtime, (members.m_audio ?? 0), 0)) : (0));
    }
    function __addr_get_audio_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_get_audio_size(runtime) {
        const members = runtime.members;
        return (((members.m_audio).length) >>> 0);
    }
    function method_get_region_audio_base(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_region_audio = members.m_region_audio ?? 0;
        if ((__t0 = __deref_get_region_audio_base(runtime, h_m_region_audio), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_audio, "found"))) {
            return (__t1 = __deref_get_region_audio_base(runtime, h_m_region_audio), typeof __t1.base === 'function' ? __t1.base() : typeof __t1.base === 'number' || typeof __t1.base === 'boolean' ? __t1.base : runtime.container(h_m_region_audio, "base"));
        }
        return 0;
    }
    function __deref_get_region_audio_base(runtime, p) {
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
    function method_get_region_audio_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_audio = members.m_region_audio ?? 0;
        if ((__t0 = __deref_get_region_audio_size(runtime, h_m_region_audio), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_audio, "found"))) {
            return ((runtime.container(h_m_region_audio, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_get_region_audio_size(runtime, p) {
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
    function method_audiocrypt_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_audiocrypt = runtime.resize(members.m_audiocrypt, size));
    }
    function method_get_audiocrypt_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_audiocrypt).length) > Number(0)) ? 1 : 0)) ? (__addr_get_audiocrypt_base(runtime, (members.m_audiocrypt ?? 0), 0)) : (0));
    }
    function __addr_get_audiocrypt_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_get_audiocrypt_size(runtime) {
        const members = runtime.members;
        return (((members.m_audiocrypt).length) >>> 0);
    }
    function method_get_region_audiocrypt_base(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_region_audiocrypt = members.m_region_audiocrypt ?? 0;
        if ((__t0 = __deref_get_region_audiocrypt_base(runtime, h_m_region_audiocrypt), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_audiocrypt, "found"))) {
            return (__t1 = __deref_get_region_audiocrypt_base(runtime, h_m_region_audiocrypt), typeof __t1.base === 'function' ? __t1.base() : typeof __t1.base === 'number' || typeof __t1.base === 'boolean' ? __t1.base : runtime.container(h_m_region_audiocrypt, "base"));
        }
        return 0;
    }
    function __deref_get_region_audiocrypt_base(runtime, p) {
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
    function method_get_region_audiocrypt_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_audiocrypt = members.m_region_audiocrypt ?? 0;
        if ((__t0 = __deref_get_region_audiocrypt_size(runtime, h_m_region_audiocrypt), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_audiocrypt, "found"))) {
            return ((runtime.container(h_m_region_audiocrypt, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_get_region_audiocrypt_size(runtime, p) {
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
    function method_sprites_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_sprites = runtime.resize(members.m_sprites, size));
    }
    function method_get_sprites_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_sprites).length) > Number(0)) ? 1 : 0)) ? (__addr_get_sprites_base(runtime, (members.m_sprites ?? 0), 0)) : (0));
    }
    function __addr_get_sprites_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_get_sprites_size(runtime) {
        const members = runtime.members;
        return (((members.m_sprites).length) >>> 0);
    }
    function method_get_region_sprites_base(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_region_spr = members.m_region_spr ?? 0;
        if ((__t0 = __deref_get_region_sprites_base(runtime, h_m_region_spr), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_spr, "found"))) {
            return (__t1 = __deref_get_region_sprites_base(runtime, h_m_region_spr), typeof __t1.base === 'function' ? __t1.base() : typeof __t1.base === 'number' || typeof __t1.base === 'boolean' ? __t1.base : runtime.container(h_m_region_spr, "base"));
        }
        return 0;
    }
    function __deref_get_region_sprites_base(runtime, p) {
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
    function method_get_region_sprites_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_spr = members.m_region_spr ?? 0;
        if ((__t0 = __deref_get_region_sprites_size(runtime, h_m_region_spr), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_spr, "found"))) {
            return ((runtime.container(h_m_region_spr, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_get_region_sprites_size(runtime, p) {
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
    function method_ym_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ym = runtime.resize(members.m_ym, size));
    }
    function method_get_ym_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_ym).length) > Number(0)) ? 1 : 0)) ? (__addr_get_ym_base(runtime, (members.m_ym ?? 0), 0)) : (0));
    }
    function __addr_get_ym_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_get_ym_size(runtime) {
        const members = runtime.members;
        return (((members.m_ym).length) >>> 0);
    }
    function method_get_region_ym_base(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_region_ym = members.m_region_ym ?? 0;
        if ((__t0 = __deref_get_region_ym_base(runtime, h_m_region_ym), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_ym, "found"))) {
            return (__t1 = __deref_get_region_ym_base(runtime, h_m_region_ym), typeof __t1.base === 'function' ? __t1.base() : typeof __t1.base === 'number' || typeof __t1.base === 'boolean' ? __t1.base : runtime.container(h_m_region_ym, "base"));
        }
        return 0;
    }
    function __deref_get_region_ym_base(runtime, p) {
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
    function method_get_region_ym_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_ym = members.m_region_ym ?? 0;
        if ((__t0 = __deref_get_region_ym_size(runtime, h_m_region_ym), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_ym, "found"))) {
            return ((runtime.container(h_m_region_ym, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_get_region_ym_size(runtime, p) {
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
    function method_ymdelta_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ymdelta = runtime.resize(members.m_ymdelta, size));
    }
    function method_get_ymdelta_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_ymdelta).length) > Number(0)) ? 1 : 0)) ? (__addr_get_ymdelta_base(runtime, (members.m_ymdelta ?? 0), 0)) : (0));
    }
    function __addr_get_ymdelta_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_get_ymdelta_size(runtime) {
        const members = runtime.members;
        return (((members.m_ymdelta).length) >>> 0);
    }
    function method_get_region_ymdelta_base(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_region_ymd = members.m_region_ymd ?? 0;
        if ((__t0 = __deref_get_region_ymdelta_base(runtime, h_m_region_ymd), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_ymd, "found"))) {
            return (__t1 = __deref_get_region_ymdelta_base(runtime, h_m_region_ymd), typeof __t1.base === 'function' ? __t1.base() : typeof __t1.base === 'number' || typeof __t1.base === 'boolean' ? __t1.base : runtime.container(h_m_region_ymd, "base"));
        }
        return 0;
    }
    function __deref_get_region_ymdelta_base(runtime, p) {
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
    function method_get_region_ymdelta_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_ymd = members.m_region_ymd ?? 0;
        if ((__t0 = __deref_get_region_ymdelta_size(runtime, h_m_region_ymd), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_ymd, "found"))) {
            return ((runtime.container(h_m_region_ymd, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_get_region_ymdelta_size(runtime, p) {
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
    function method_get_sprites_opt_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_sprites_opt).length) > Number(0)) ? 1 : 0)) ? (__addr_get_sprites_opt_base(runtime, (members.m_sprites_opt ?? 0), 0)) : (0));
    }
    function __addr_get_sprites_opt_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_get_sprites_opt_size(runtime) {
        const members = runtime.members;
        return (((members.m_sprites_opt).length) >>> 0);
    }
    function method_get_region_mask(runtime, rgn, rgn_size) {
        const members = runtime.members;
        let mask = ((4294967295) >>> 0);
        let len = ((rgn_size) >>> 0);
        for (let bit = ((2147483648) >>> 0); (((bit) !== (0)) ? 1 : 0); bit = ((((bit) >>> (1))) >>> 0)) {
            if (((((((len) * (2))) - (1))) & (bit))) {
                break;
            }
            mask = ((((mask) >>> (1))) >>> 0);
        }
        return ((mask) >>> 0);
    }
    function method_optimize_sprites(runtime, region_sprites, region_sprites_size) {
        const members = runtime.members;
        let __t0, __t1;
        let spritegfx_address_mask = ((method_get_region_mask(runtime, region_sprites, region_sprites_size)) >>> 0);
        let src = region_sprites;
        (members.m_sprites_opt = runtime.resize(members.m_sprites_opt, ((spritegfx_address_mask) + (1))));
        let dest = __addr_optimize_sprites(runtime, (members.m_sprites_opt ?? 0), 0);
        for (let i = 0; (((i) < (region_sprites_size)) ? 1 : 0); i = ((i) + (128)), src = __add_optimize_sprites(runtime, src, 128)) {
            for (let y = 0; (((y) < (16)) ? 1 : 0); y = ((y) + (1))) {
                for (let x = 0; (((x) < (8)) ? 1 : 0); x = ((x) + (1))) {
                    __store_optimize_sprites(runtime, (__t0 = dest, dest = __add_optimize_sprites(runtime, dest, 1), __t0), ((((((((((__shr_optimize_sprites(runtime, runtime.readIndex(src, ((67) | (((y) << (2))))), x)) & (1))) << (3))) | (((((__shr_optimize_sprites(runtime, runtime.readIndex(src, ((65) | (((y) << (2))))), x)) & (1))) << (2))))) | (((((__shr_optimize_sprites(runtime, runtime.readIndex(src, ((66) | (((y) << (2))))), x)) & (1))) << (1))))) | (((((__shr_optimize_sprites(runtime, runtime.readIndex(src, ((64) | (((y) << (2))))), x)) & (1))) << (0)))));
                }
                for (let x = 0; (((x) < (8)) ? 1 : 0); x = ((x) + (1))) {
                    __store_optimize_sprites(runtime, (__t1 = dest, dest = __add_optimize_sprites(runtime, dest, 1), __t1), ((((((((((__shr_optimize_sprites(runtime, runtime.readIndex(src, ((3) | (((y) << (2))))), x)) & (1))) << (3))) | (((((__shr_optimize_sprites(runtime, runtime.readIndex(src, ((1) | (((y) << (2))))), x)) & (1))) << (2))))) | (((((__shr_optimize_sprites(runtime, runtime.readIndex(src, ((2) | (((y) << (2))))), x)) & (1))) << (1))))) | (((((__shr_optimize_sprites(runtime, runtime.readIndex(src, ((0) | (((y) << (2))))), x)) & (1))) << (0)))));
                }
            }
        }
    }
    function __add_optimize_sprites(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __shr_optimize_sprites(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number') {
            if (a < 0)
                return a >> b;
            if (a <= 0xffffffff)
                return a >>> b;
            return Math.floor(a / 2 ** b);
        }
        return runtime.shiftRight(a, b);
    }
    function __addr_optimize_sprites(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function __store_optimize_sprites(runtime, p, v) {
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
    function method_device_neogeo_cart_interface__rom_r(runtime, offset) {
        const members = runtime.members;
        return ((65535) & 0xffff);
    }
    function method_device_neogeo_cart_interface__banksel_w(runtime, data) {
        const members = runtime.members;
        data = ((data) & 0xffff);
    }
    function method_device_neogeo_cart_interface__ram_r(runtime, offset) {
        const members = runtime.members;
        return ((65535) & 0xffff);
    }
    function method_device_neogeo_cart_interface__ram_w(runtime, offset, data, mem_mask) {
        const members = runtime.members;
        data = ((data) & 0xffff);
        mem_mask = ((mem_mask) & 0xffff);
    }
    function method_device_neogeo_cart_interface__protection_r(runtime, space, offset) {
        const members = runtime.members;
        return ((65535) & 0xffff);
    }
    function method_device_neogeo_cart_interface__protection_w(runtime, offset, data, mem_mask) {
        const members = runtime.members;
        data = ((data) & 0xffff);
        mem_mask = ((mem_mask) & 0xffff);
    }
    function method_device_neogeo_cart_interface__addon_r(runtime, offset) {
        const members = runtime.members;
        return ((65535) & 0xffff);
    }
    function method_device_neogeo_cart_interface__get_bank_base(runtime, sel) {
        const members = runtime.members;
        sel = ((sel) & 0xffff);
        return ((0) >>> 0);
    }
    function method_device_neogeo_cart_interface__get_special_bank(runtime) {
        const members = runtime.members;
        return ((0) >>> 0);
    }
    function method_device_neogeo_cart_interface__get_helper(runtime) {
        const members = runtime.members;
        return ((0) & 0xffff);
    }
    function method_device_neogeo_cart_interface__decrypt_all(runtime, DECRYPT_ALL_PARAMS) {
        const members = runtime.members;
    }
    function method_device_neogeo_cart_interface__get_fixed_bank_type(runtime) {
        const members = runtime.members;
        return ((0) | 0);
    }
    function method_device_neogeo_cart_interface__rom_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_rom = runtime.resize(members.m_rom, runtime.divide(size, 2)));
    }
    function method_device_neogeo_cart_interface__get_rom_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_rom).length) > Number(0)) ? 1 : 0)) ? (__addr_device_neogeo_cart_interface__get_rom_base(runtime, (members.m_rom ?? 0), 0)) : (0));
    }
    function __addr_device_neogeo_cart_interface__get_rom_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_device_neogeo_cart_interface__get_rom_size(runtime) {
        const members = runtime.members;
        return (((((members.m_rom).length) * (2))) >>> 0);
    }
    function method_device_neogeo_cart_interface__get_region_rom_base(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_rom = members.m_region_rom ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_rom_base(runtime, h_m_region_rom), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_rom, "found"))) {
            return h_m_region_rom["as_u16&"](0);
        }
        return 0;
    }
    function __deref_device_neogeo_cart_interface__get_region_rom_base(runtime, p) {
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
    function method_device_neogeo_cart_interface__get_region_rom_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_rom = members.m_region_rom ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_rom_size(runtime, h_m_region_rom), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_rom, "found"))) {
            return ((runtime.container(h_m_region_rom, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_device_neogeo_cart_interface__get_region_rom_size(runtime, p) {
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
    function method_device_neogeo_cart_interface__fixed_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_fixed = runtime.resize(members.m_fixed, size));
    }
    function method_device_neogeo_cart_interface__get_fixed_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_fixed).length) > Number(0)) ? 1 : 0)) ? (__addr_device_neogeo_cart_interface__get_fixed_base(runtime, (members.m_fixed ?? 0), 0)) : (0));
    }
    function __addr_device_neogeo_cart_interface__get_fixed_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_device_neogeo_cart_interface__get_fixed_size(runtime) {
        const members = runtime.members;
        return (((members.m_fixed).length) >>> 0);
    }
    function method_device_neogeo_cart_interface__get_region_fixed_base(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_region_fixed = members.m_region_fixed ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_fixed_base(runtime, h_m_region_fixed), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_fixed, "found"))) {
            return (__t1 = __deref_device_neogeo_cart_interface__get_region_fixed_base(runtime, h_m_region_fixed), typeof __t1.base === 'function' ? __t1.base() : typeof __t1.base === 'number' || typeof __t1.base === 'boolean' ? __t1.base : runtime.container(h_m_region_fixed, "base"));
        }
        return 0;
    }
    function __deref_device_neogeo_cart_interface__get_region_fixed_base(runtime, p) {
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
    function method_device_neogeo_cart_interface__get_region_fixed_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_fixed = members.m_region_fixed ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_fixed_size(runtime, h_m_region_fixed), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_fixed, "found"))) {
            return ((runtime.container(h_m_region_fixed, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_device_neogeo_cart_interface__get_region_fixed_size(runtime, p) {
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
    function method_device_neogeo_cart_interface__audio_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_audio = runtime.resize(members.m_audio, size));
    }
    function method_device_neogeo_cart_interface__get_audio_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_audio).length) > Number(0)) ? 1 : 0)) ? (__addr_device_neogeo_cart_interface__get_audio_base(runtime, (members.m_audio ?? 0), 0)) : (0));
    }
    function __addr_device_neogeo_cart_interface__get_audio_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_device_neogeo_cart_interface__get_audio_size(runtime) {
        const members = runtime.members;
        return (((members.m_audio).length) >>> 0);
    }
    function method_device_neogeo_cart_interface__get_region_audio_base(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_region_audio = members.m_region_audio ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_audio_base(runtime, h_m_region_audio), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_audio, "found"))) {
            return (__t1 = __deref_device_neogeo_cart_interface__get_region_audio_base(runtime, h_m_region_audio), typeof __t1.base === 'function' ? __t1.base() : typeof __t1.base === 'number' || typeof __t1.base === 'boolean' ? __t1.base : runtime.container(h_m_region_audio, "base"));
        }
        return 0;
    }
    function __deref_device_neogeo_cart_interface__get_region_audio_base(runtime, p) {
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
    function method_device_neogeo_cart_interface__get_region_audio_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_audio = members.m_region_audio ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_audio_size(runtime, h_m_region_audio), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_audio, "found"))) {
            return ((runtime.container(h_m_region_audio, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_device_neogeo_cart_interface__get_region_audio_size(runtime, p) {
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
    function method_device_neogeo_cart_interface__audiocrypt_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_audiocrypt = runtime.resize(members.m_audiocrypt, size));
    }
    function method_device_neogeo_cart_interface__get_audiocrypt_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_audiocrypt).length) > Number(0)) ? 1 : 0)) ? (__addr_device_neogeo_cart_interface__get_audiocrypt_base(runtime, (members.m_audiocrypt ?? 0), 0)) : (0));
    }
    function __addr_device_neogeo_cart_interface__get_audiocrypt_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_device_neogeo_cart_interface__get_audiocrypt_size(runtime) {
        const members = runtime.members;
        return (((members.m_audiocrypt).length) >>> 0);
    }
    function method_device_neogeo_cart_interface__get_region_audiocrypt_base(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_region_audiocrypt = members.m_region_audiocrypt ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_audiocrypt_base(runtime, h_m_region_audiocrypt), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_audiocrypt, "found"))) {
            return (__t1 = __deref_device_neogeo_cart_interface__get_region_audiocrypt_base(runtime, h_m_region_audiocrypt), typeof __t1.base === 'function' ? __t1.base() : typeof __t1.base === 'number' || typeof __t1.base === 'boolean' ? __t1.base : runtime.container(h_m_region_audiocrypt, "base"));
        }
        return 0;
    }
    function __deref_device_neogeo_cart_interface__get_region_audiocrypt_base(runtime, p) {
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
    function method_device_neogeo_cart_interface__get_region_audiocrypt_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_audiocrypt = members.m_region_audiocrypt ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_audiocrypt_size(runtime, h_m_region_audiocrypt), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_audiocrypt, "found"))) {
            return ((runtime.container(h_m_region_audiocrypt, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_device_neogeo_cart_interface__get_region_audiocrypt_size(runtime, p) {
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
    function method_device_neogeo_cart_interface__sprites_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_sprites = runtime.resize(members.m_sprites, size));
    }
    function method_device_neogeo_cart_interface__get_sprites_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_sprites).length) > Number(0)) ? 1 : 0)) ? (__addr_device_neogeo_cart_interface__get_sprites_base(runtime, (members.m_sprites ?? 0), 0)) : (0));
    }
    function __addr_device_neogeo_cart_interface__get_sprites_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_device_neogeo_cart_interface__get_sprites_size(runtime) {
        const members = runtime.members;
        return (((members.m_sprites).length) >>> 0);
    }
    function method_device_neogeo_cart_interface__get_region_sprites_base(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_region_spr = members.m_region_spr ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_sprites_base(runtime, h_m_region_spr), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_spr, "found"))) {
            return (__t1 = __deref_device_neogeo_cart_interface__get_region_sprites_base(runtime, h_m_region_spr), typeof __t1.base === 'function' ? __t1.base() : typeof __t1.base === 'number' || typeof __t1.base === 'boolean' ? __t1.base : runtime.container(h_m_region_spr, "base"));
        }
        return 0;
    }
    function __deref_device_neogeo_cart_interface__get_region_sprites_base(runtime, p) {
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
    function method_device_neogeo_cart_interface__get_region_sprites_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_spr = members.m_region_spr ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_sprites_size(runtime, h_m_region_spr), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_spr, "found"))) {
            return ((runtime.container(h_m_region_spr, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_device_neogeo_cart_interface__get_region_sprites_size(runtime, p) {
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
    function method_device_neogeo_cart_interface__ym_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ym = runtime.resize(members.m_ym, size));
    }
    function method_device_neogeo_cart_interface__get_ym_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_ym).length) > Number(0)) ? 1 : 0)) ? (__addr_device_neogeo_cart_interface__get_ym_base(runtime, (members.m_ym ?? 0), 0)) : (0));
    }
    function __addr_device_neogeo_cart_interface__get_ym_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_device_neogeo_cart_interface__get_ym_size(runtime) {
        const members = runtime.members;
        return (((members.m_ym).length) >>> 0);
    }
    function method_device_neogeo_cart_interface__get_region_ym_base(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_region_ym = members.m_region_ym ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_ym_base(runtime, h_m_region_ym), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_ym, "found"))) {
            return (__t1 = __deref_device_neogeo_cart_interface__get_region_ym_base(runtime, h_m_region_ym), typeof __t1.base === 'function' ? __t1.base() : typeof __t1.base === 'number' || typeof __t1.base === 'boolean' ? __t1.base : runtime.container(h_m_region_ym, "base"));
        }
        return 0;
    }
    function __deref_device_neogeo_cart_interface__get_region_ym_base(runtime, p) {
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
    function method_device_neogeo_cart_interface__get_region_ym_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_ym = members.m_region_ym ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_ym_size(runtime, h_m_region_ym), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_ym, "found"))) {
            return ((runtime.container(h_m_region_ym, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_device_neogeo_cart_interface__get_region_ym_size(runtime, p) {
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
    function method_device_neogeo_cart_interface__ymdelta_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ymdelta = runtime.resize(members.m_ymdelta, size));
    }
    function method_device_neogeo_cart_interface__get_ymdelta_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_ymdelta).length) > Number(0)) ? 1 : 0)) ? (__addr_device_neogeo_cart_interface__get_ymdelta_base(runtime, (members.m_ymdelta ?? 0), 0)) : (0));
    }
    function __addr_device_neogeo_cart_interface__get_ymdelta_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_device_neogeo_cart_interface__get_ymdelta_size(runtime) {
        const members = runtime.members;
        return (((members.m_ymdelta).length) >>> 0);
    }
    function method_device_neogeo_cart_interface__get_region_ymdelta_base(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_region_ymd = members.m_region_ymd ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_ymdelta_base(runtime, h_m_region_ymd), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_ymd, "found"))) {
            return (__t1 = __deref_device_neogeo_cart_interface__get_region_ymdelta_base(runtime, h_m_region_ymd), typeof __t1.base === 'function' ? __t1.base() : typeof __t1.base === 'number' || typeof __t1.base === 'boolean' ? __t1.base : runtime.container(h_m_region_ymd, "base"));
        }
        return 0;
    }
    function __deref_device_neogeo_cart_interface__get_region_ymdelta_base(runtime, p) {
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
    function method_device_neogeo_cart_interface__get_region_ymdelta_size(runtime) {
        const members = runtime.members;
        let __t0;
        const h_m_region_ymd = members.m_region_ymd ?? 0;
        if ((__t0 = __deref_device_neogeo_cart_interface__get_region_ymdelta_size(runtime, h_m_region_ymd), typeof __t0.found === 'function' ? __t0.found() : typeof __t0.found === 'number' || typeof __t0.found === 'boolean' ? __t0.found : runtime.container(h_m_region_ymd, "found"))) {
            return ((runtime.container(h_m_region_ymd, "bytes")) >>> 0);
        }
        return ((0) >>> 0);
    }
    function __deref_device_neogeo_cart_interface__get_region_ymdelta_size(runtime, p) {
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
    function method_device_neogeo_cart_interface__get_sprites_opt_base(runtime) {
        const members = runtime.members;
        return ((((Number((members.m_sprites_opt).length) > Number(0)) ? 1 : 0)) ? (__addr_device_neogeo_cart_interface__get_sprites_opt_base(runtime, (members.m_sprites_opt ?? 0), 0)) : (0));
    }
    function __addr_device_neogeo_cart_interface__get_sprites_opt_base(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_device_neogeo_cart_interface__get_sprites_opt_size(runtime) {
        const members = runtime.members;
        return (((members.m_sprites_opt).length) >>> 0);
    }
    function method_device_start(runtime) {
        const members = runtime.members;
    }
    function method_device_reset(runtime) {
        const members = runtime.members;
    }
    function method_neogeo_rom_device__device_start(runtime) {
        const members = runtime.members;
    }
    function method_neogeo_rom_device__device_reset(runtime) {
        const members = runtime.members;
    }
    function method_neogeo_bootleg_cart_device__decrypt_all(runtime, DECRYPT_ALL_PARAMS) {
        const members = runtime.members;
    }
    function method_neogeo_bootleg_cart_device__get_fixed_bank_type(runtime) {
        const members = runtime.members;
        return ((0) | 0);
    }
    function method_neogeo_kf2k3upl_cart_device__get_fixed_bank_type(runtime) {
        const members = runtime.members;
        return ((0) | 0);
    }
    function method_neogeo_kf2k3upl_cart_device__get_bank_base(runtime, sel) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_kof2k3bl_prot.get_bank_base"];
        sel = ((sel) & 0xffff);
        const h_m_kof2k3bl_prot = members.m_kof2k3bl_prot ?? 0;
        return (((__L0 ? __L0() : ((h_m_kof2k3bl_prot)?.get_bank_base?.() ?? 0))) >>> 0);
    }
    function method_neogeo_kf2k3upl_cart_device__protection_r(runtime, space, offset) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_kof2k3bl_prot.protection_r"];
        const h_m_kof2k3bl_prot = members.m_kof2k3bl_prot ?? 0;
        return (((__L0 ? __L0(offset) : ((h_m_kof2k3bl_prot)?.protection_r?.(offset) ?? 0))) & 0xffff);
    }
    function method_neogeo_kf2k3upl_cart_device__protection_w(runtime, offset, data, mem_mask) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_kof2k3bl_prot.kof2003_w"];
        data = ((data) & 0xffff);
        mem_mask = ((mem_mask) & 0xffff);
        const h_m_kof2k3bl_prot = members.m_kof2k3bl_prot ?? 0;
        (__L0 ? __L0(offset, data, mem_mask) : ((h_m_kof2k3bl_prot)?.kof2003_w?.(offset, data, mem_mask) ?? 0));
    }
    function method_neogeo_kf2k3upl_cart_device__addon_r(runtime, offset) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_kof2k3bl_prot.overlay_r"];
        const h_m_kof2k3bl_prot = members.m_kof2k3bl_prot ?? 0;
        return (((__L0 ? __L0() : ((h_m_kof2k3bl_prot)?.overlay_r?.() ?? 0))) & 0xffff);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "rom_r": method_rom_r,
        "get_rom_size": method_get_rom_size,
        "get_rom_base": method_get_rom_base,
        "get_region_rom_base": method_get_region_rom_base,
        "banksel_w": method_banksel_w,
        "ram_r": method_ram_r,
        "ram_w": method_ram_w,
        "protection_r": method_protection_r,
        "protection_w": method_protection_w,
        "addon_r": method_addon_r,
        "get_bank_base": method_get_bank_base,
        "get_special_bank": method_get_special_bank,
        "get_helper": method_get_helper,
        "get_fixed_bank_type": method_get_fixed_bank_type,
        "rom_alloc": method_rom_alloc,
        "get_region_rom_size": method_get_region_rom_size,
        "fixed_alloc": method_fixed_alloc,
        "get_fixed_base": method_get_fixed_base,
        "get_fixed_size": method_get_fixed_size,
        "get_region_fixed_base": method_get_region_fixed_base,
        "get_region_fixed_size": method_get_region_fixed_size,
        "audio_alloc": method_audio_alloc,
        "get_audio_base": method_get_audio_base,
        "get_audio_size": method_get_audio_size,
        "get_region_audio_base": method_get_region_audio_base,
        "get_region_audio_size": method_get_region_audio_size,
        "audiocrypt_alloc": method_audiocrypt_alloc,
        "get_audiocrypt_base": method_get_audiocrypt_base,
        "get_audiocrypt_size": method_get_audiocrypt_size,
        "get_region_audiocrypt_base": method_get_region_audiocrypt_base,
        "get_region_audiocrypt_size": method_get_region_audiocrypt_size,
        "sprites_alloc": method_sprites_alloc,
        "get_sprites_base": method_get_sprites_base,
        "get_sprites_size": method_get_sprites_size,
        "get_region_sprites_base": method_get_region_sprites_base,
        "get_region_sprites_size": method_get_region_sprites_size,
        "ym_alloc": method_ym_alloc,
        "get_ym_base": method_get_ym_base,
        "get_ym_size": method_get_ym_size,
        "get_region_ym_base": method_get_region_ym_base,
        "get_region_ym_size": method_get_region_ym_size,
        "ymdelta_alloc": method_ymdelta_alloc,
        "get_ymdelta_base": method_get_ymdelta_base,
        "get_ymdelta_size": method_get_ymdelta_size,
        "get_region_ymdelta_base": method_get_region_ymdelta_base,
        "get_region_ymdelta_size": method_get_region_ymdelta_size,
        "get_sprites_opt_base": method_get_sprites_opt_base,
        "get_sprites_opt_size": method_get_sprites_opt_size,
        "get_region_mask": method_get_region_mask,
        "optimize_sprites": method_optimize_sprites,
        "device_neogeo_cart_interface::rom_r": method_device_neogeo_cart_interface__rom_r,
        "device_neogeo_cart_interface::banksel_w": method_device_neogeo_cart_interface__banksel_w,
        "device_neogeo_cart_interface::ram_r": method_device_neogeo_cart_interface__ram_r,
        "device_neogeo_cart_interface::ram_w": method_device_neogeo_cart_interface__ram_w,
        "device_neogeo_cart_interface::protection_r": method_device_neogeo_cart_interface__protection_r,
        "device_neogeo_cart_interface::protection_w": method_device_neogeo_cart_interface__protection_w,
        "device_neogeo_cart_interface::addon_r": method_device_neogeo_cart_interface__addon_r,
        "device_neogeo_cart_interface::get_bank_base": method_device_neogeo_cart_interface__get_bank_base,
        "device_neogeo_cart_interface::get_special_bank": method_device_neogeo_cart_interface__get_special_bank,
        "device_neogeo_cart_interface::get_helper": method_device_neogeo_cart_interface__get_helper,
        "device_neogeo_cart_interface::decrypt_all": method_device_neogeo_cart_interface__decrypt_all,
        "device_neogeo_cart_interface::get_fixed_bank_type": method_device_neogeo_cart_interface__get_fixed_bank_type,
        "device_neogeo_cart_interface::rom_alloc": method_device_neogeo_cart_interface__rom_alloc,
        "device_neogeo_cart_interface::get_rom_base": method_device_neogeo_cart_interface__get_rom_base,
        "device_neogeo_cart_interface::get_rom_size": method_device_neogeo_cart_interface__get_rom_size,
        "device_neogeo_cart_interface::get_region_rom_base": method_device_neogeo_cart_interface__get_region_rom_base,
        "device_neogeo_cart_interface::get_region_rom_size": method_device_neogeo_cart_interface__get_region_rom_size,
        "device_neogeo_cart_interface::fixed_alloc": method_device_neogeo_cart_interface__fixed_alloc,
        "device_neogeo_cart_interface::get_fixed_base": method_device_neogeo_cart_interface__get_fixed_base,
        "device_neogeo_cart_interface::get_fixed_size": method_device_neogeo_cart_interface__get_fixed_size,
        "device_neogeo_cart_interface::get_region_fixed_base": method_device_neogeo_cart_interface__get_region_fixed_base,
        "device_neogeo_cart_interface::get_region_fixed_size": method_device_neogeo_cart_interface__get_region_fixed_size,
        "device_neogeo_cart_interface::audio_alloc": method_device_neogeo_cart_interface__audio_alloc,
        "device_neogeo_cart_interface::get_audio_base": method_device_neogeo_cart_interface__get_audio_base,
        "device_neogeo_cart_interface::get_audio_size": method_device_neogeo_cart_interface__get_audio_size,
        "device_neogeo_cart_interface::get_region_audio_base": method_device_neogeo_cart_interface__get_region_audio_base,
        "device_neogeo_cart_interface::get_region_audio_size": method_device_neogeo_cart_interface__get_region_audio_size,
        "device_neogeo_cart_interface::audiocrypt_alloc": method_device_neogeo_cart_interface__audiocrypt_alloc,
        "device_neogeo_cart_interface::get_audiocrypt_base": method_device_neogeo_cart_interface__get_audiocrypt_base,
        "device_neogeo_cart_interface::get_audiocrypt_size": method_device_neogeo_cart_interface__get_audiocrypt_size,
        "device_neogeo_cart_interface::get_region_audiocrypt_base": method_device_neogeo_cart_interface__get_region_audiocrypt_base,
        "device_neogeo_cart_interface::get_region_audiocrypt_size": method_device_neogeo_cart_interface__get_region_audiocrypt_size,
        "device_neogeo_cart_interface::sprites_alloc": method_device_neogeo_cart_interface__sprites_alloc,
        "device_neogeo_cart_interface::get_sprites_base": method_device_neogeo_cart_interface__get_sprites_base,
        "device_neogeo_cart_interface::get_sprites_size": method_device_neogeo_cart_interface__get_sprites_size,
        "device_neogeo_cart_interface::get_region_sprites_base": method_device_neogeo_cart_interface__get_region_sprites_base,
        "device_neogeo_cart_interface::get_region_sprites_size": method_device_neogeo_cart_interface__get_region_sprites_size,
        "device_neogeo_cart_interface::ym_alloc": method_device_neogeo_cart_interface__ym_alloc,
        "device_neogeo_cart_interface::get_ym_base": method_device_neogeo_cart_interface__get_ym_base,
        "device_neogeo_cart_interface::get_ym_size": method_device_neogeo_cart_interface__get_ym_size,
        "device_neogeo_cart_interface::get_region_ym_base": method_device_neogeo_cart_interface__get_region_ym_base,
        "device_neogeo_cart_interface::get_region_ym_size": method_device_neogeo_cart_interface__get_region_ym_size,
        "device_neogeo_cart_interface::ymdelta_alloc": method_device_neogeo_cart_interface__ymdelta_alloc,
        "device_neogeo_cart_interface::get_ymdelta_base": method_device_neogeo_cart_interface__get_ymdelta_base,
        "device_neogeo_cart_interface::get_ymdelta_size": method_device_neogeo_cart_interface__get_ymdelta_size,
        "device_neogeo_cart_interface::get_region_ymdelta_base": method_device_neogeo_cart_interface__get_region_ymdelta_base,
        "device_neogeo_cart_interface::get_region_ymdelta_size": method_device_neogeo_cart_interface__get_region_ymdelta_size,
        "device_neogeo_cart_interface::get_sprites_opt_base": method_device_neogeo_cart_interface__get_sprites_opt_base,
        "device_neogeo_cart_interface::get_sprites_opt_size": method_device_neogeo_cart_interface__get_sprites_opt_size,
        "device_start": method_device_start,
        "device_reset": method_device_reset,
        "neogeo_rom_device::device_start": method_neogeo_rom_device__device_start,
        "neogeo_rom_device::device_reset": method_neogeo_rom_device__device_reset,
        "neogeo_bootleg_cart_device::decrypt_all": method_neogeo_bootleg_cart_device__decrypt_all,
        "neogeo_bootleg_cart_device::get_fixed_bank_type": method_neogeo_bootleg_cart_device__get_fixed_bank_type,
        "neogeo_kf2k3upl_cart_device::get_fixed_bank_type": method_neogeo_kf2k3upl_cart_device__get_fixed_bank_type,
        "neogeo_kf2k3upl_cart_device::get_bank_base": method_neogeo_kf2k3upl_cart_device__get_bank_base,
        "neogeo_kf2k3upl_cart_device::protection_r": method_neogeo_kf2k3upl_cart_device__protection_r,
        "neogeo_kf2k3upl_cart_device::protection_w": method_neogeo_kf2k3upl_cart_device__protection_w,
        "neogeo_kf2k3upl_cart_device::addon_r": method_neogeo_kf2k3upl_cart_device__addon_r
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["m_kof2k3bl_prot.get_bank_base", "m_kof2k3bl_prot.kof2003_w", "m_kof2k3bl_prot.overlay_r", "m_kof2k3bl_prot.protection_r"];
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
    const __mame_table_0 = [0, 8, 7, 6, 2, 1, 1, 0, 8, 7, 6, 2, 2, 1, 0, 8, 7, 6, 6, 2, 1, 0, 8, 7, 7, 6, 2, 1, 0, 8, 0, 1, 2, 6, 7, 8, 2, 1, 0, 6, 7, 8, 8, 0, 7, 6, 2, 1];
    const cppScratch_kf2k5uni_px_decrypt_dst = new Uint8Array(Math.max(0, Number(128)));
    function method_kf2k5uni_px_decrypt(runtime, cpurom, cpurom_size) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["memcpy"];
        let src = cpurom;
        let dst = cppScratch_kf2k5uni_px_decrypt_dst.fill(0);
        for (let i = ((0) | 0); (((i) < (8388608)) ? 1 : 0); i = ((((i) + (128))) | 0)) {
            for (let j = ((0) | 0); (((j) < (128)) ? 1 : 0); j = ((((j) + (2))) | 0)) {
                let ofst = ((((((j) >>> (0)) & 1) << 7 | (((j) >>> (3)) & 1) << 6 | (((j) >>> (4)) & 1) << 5 | (((j) >>> (5)) & 1) << 4 | (((j) >>> (6)) & 1) << 3 | (((j) >>> (1)) & 1) << 2 | (((j) >>> (2)) & 1) << 1 | (((j) >>> (7)) & 1) << 0)) | 0);
                (__L0 ? __L0(({ generatedPointer: true, source: dst, offset: j }), __addr_kf2k5uni_px_decrypt(runtime, __addr_kf2k5uni_px_decrypt(runtime, src, i), ofst), 2) : runtime.macro("memcpy", ({ generatedPointer: true, source: dst, offset: j }), __addr_kf2k5uni_px_decrypt(runtime, __addr_kf2k5uni_px_decrypt(runtime, src, i), ofst), 2));
            }
            (__L0 ? __L0(__addr_kf2k5uni_px_decrypt(runtime, src, i), ({ generatedPointer: true, source: dst, offset: 0 }), 128) : runtime.macro("memcpy", __addr_kf2k5uni_px_decrypt(runtime, src, i), ({ generatedPointer: true, source: dst, offset: 0 }), 128));
        }
        (__L0 ? __L0(src, __addr_kf2k5uni_px_decrypt(runtime, src, 6291456), 1048576) : runtime.macro("memcpy", src, __addr_kf2k5uni_px_decrypt(runtime, src, 6291456), 1048576));
    }
    function __addr_kf2k5uni_px_decrypt(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_mslug5p_prot_r(runtime) {
        const members = runtime.members;
        0;
        return ((160) & 0xffff);
    }
    function method_kof2002b_gfx_decrypt(runtime, src, size) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["VECTOR_OF"], __L1 = __l["memcpy"];
        let dst = (__L0 ? __L0("uint8_t", 65536) : runtime.macro("VECTOR_OF", "uint8_t", 65536));
        for (let i = ((0) | 0); (((i) < (size)) ? 1 : 0); i = ((((i) + (65536))) | 0)) {
            (__L1 ? __L1(({ generatedPointer: true, source: dst, offset: 0 }), __addr_kof2002b_gfx_decrypt(runtime, src, i), 65536) : runtime.macro("memcpy", ({ generatedPointer: true, source: dst, offset: 0 }), __addr_kof2002b_gfx_decrypt(runtime, src, i), 65536));
            for (let j = ((0) | 0); (((j) < (512)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                let n = ((((((j) & (56))) >>> (3))) | 0);
                let ofst = ((runtime.bitswap(j, 15, 14, 13, 12, 11, 10, 9, (__mame_table_0[(((((((n) * (6))) + (0))) % 48) + 48) % 48] ?? 0), (__mame_table_0[(((((((n) * (6))) + (1))) % 48) + 48) % 48] ?? 0), (__mame_table_0[(((((((n) * (6))) + (2))) % 48) + 48) % 48] ?? 0), 5, 4, 3, (__mame_table_0[(((((((n) * (6))) + (3))) % 48) + 48) % 48] ?? 0), (__mame_table_0[(((((((n) * (6))) + (4))) % 48) + 48) % 48] ?? 0), (__mame_table_0[(((((((n) * (6))) + (5))) % 48) + 48) % 48] ?? 0))) | 0);
                (__L1 ? __L1(__addr_kof2002b_gfx_decrypt(runtime, __addr_kof2002b_gfx_decrypt(runtime, src, i), ((ofst) * (128))), ({ generatedPointer: true, source: dst, offset: ((j) * (128)) }), 128) : runtime.macro("memcpy", __addr_kof2002b_gfx_decrypt(runtime, __addr_kof2002b_gfx_decrypt(runtime, src, i), ((ofst) * (128))), ({ generatedPointer: true, source: dst, offset: ((j) * (128)) }), 128));
            }
        }
    }
    function __addr_kof2002b_gfx_decrypt(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_kf2k2mp_decrypt(runtime, cpurom, cpurom_size) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["memmove"], __L1 = __l["memcpy"];
        let src = cpurom;
        let dst = new Uint8Array(Math.max(0, Number(128)));
        (__L0 ? __L0(src, __addr_kf2k2mp_decrypt(runtime, src, 3145728), 5242880) : runtime.macro("memmove", src, __addr_kf2k2mp_decrypt(runtime, src, 3145728), 5242880));
        for (let i = ((0) | 0); (((i) < (8388608)) ? 1 : 0); i = ((((i) + (128))) | 0)) {
            for (let j = ((0) | 0); (((j) < (64)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                let ofst = ((((((j) >>> (6)) & 1) << 7 | (((j) >>> (7)) & 1) << 6 | (((j) >>> (2)) & 1) << 5 | (((j) >>> (3)) & 1) << 4 | (((j) >>> (4)) & 1) << 3 | (((j) >>> (5)) & 1) << 2 | (((j) >>> (0)) & 1) << 1 | (((j) >>> (1)) & 1) << 0)) | 0);
                (__L1 ? __L1(((dst) + (((j) * (2)))), __addr_kf2k2mp_decrypt(runtime, __addr_kf2k2mp_decrypt(runtime, src, i), ((ofst) * (2))), 2) : runtime.macro("memcpy", ((dst) + (((j) * (2)))), __addr_kf2k2mp_decrypt(runtime, __addr_kf2k2mp_decrypt(runtime, src, i), ((ofst) * (2))), 2));
            }
            (__L1 ? __L1(__addr_kf2k2mp_decrypt(runtime, src, i), dst, 128) : runtime.macro("memcpy", __addr_kf2k2mp_decrypt(runtime, src, i), dst, 128));
        }
    }
    function __addr_kf2k2mp_decrypt(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "kf2k5uni_px_decrypt": method_kf2k5uni_px_decrypt,
        "mslug5p_prot_r": method_mslug5p_prot_r,
        "kof2002b_gfx_decrypt": method_kof2002b_gfx_decrypt,
        "kf2k2mp_decrypt": method_kf2k2mp_decrypt
    };
    return __methodTable;
})();
definition.children[0].definition.compiledMethodLinks = ["VECTOR_OF", "memcpy", "memmove"];
definition.children[1].definition.compiledMethods = {};
definition.children[2].definition.compiledMethods = (() => {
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
    function method_decrypt(runtime, ymrom, ymsize, value) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["VECTOR_OF"], __L1 = __l["memcpy"];
        let rom = runtime.packedView(ymrom, false);
        let rom$s = undefined, rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        let size = ((ymsize) | 0);
        if (((rom) ? 1 : 0)) {
            let buffer = (__L0 ? __L0("uint16_t", Math.trunc((value) / (2))) : runtime.macro("VECTOR_OF", "uint16_t", Math.trunc((value) / (2))));
            for (let i = ((0) | 0); (((i) < (Math.trunc((size) / (2)))) ? 1 : 0); i = ((((i) + (Math.trunc((value) / (2))))) | 0)) {
                (__L1 ? __L1(({ generatedPointer: true, source: buffer, offset: 0 }), ({ generatedPointer: true, source: rom, offset: i }), value) : runtime.macro("memcpy", ({ generatedPointer: true, source: buffer, offset: 0 }), ({ generatedPointer: true, source: rom, offset: i }), value));
                for (let j = ((0) | 0); (((j) < (Math.trunc((value) / (2)))) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                    rom[((i) + (j))] = buffer[((j) ^ (Math.trunc((value) / (4))))];
                }
            }
        }
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "decrypt": method_decrypt
    };
    return __methodTable;
})();
definition.children[2].definition.compiledMethodLinks = ["VECTOR_OF", "memcpy"];
definition.children[3].definition.compiledMethods = (() => {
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
    function method_protection_r(runtime, offset) {
        const members = runtime.members;
        const h_m_cartridge_ram = members.m_cartridge_ram ?? 0;
        return ((h_m_cartridge_ram[offset]) & 0xffff);
    }
    function method_overlay_r(runtime) {
        const members = runtime.members;
        return (((members.m_overlay ?? 0)) & 0xffff);
    }
    function method_kof2003_w(runtime, offset, data, mem_mask) {
        const members = runtime.members;
        data = ((data) & 0xffff);
        mem_mask = ((mem_mask) & 0xffff);
        const h_m_cartridge_ram = members.m_cartridge_ram ?? 0;
        data = ((runtime.combineData(({ generatedPointer: true, source: h_m_cartridge_ram, offset: offset }), data, mem_mask)) & 0xffff);
        if (((((((offset) === (4088)) ? 1 : 0)) || ((((offset) === (4089)) ? 1 : 0))) ? 1 : 0)) {
            let cr = runtime.byteView(h_m_cartridge_ram);
            let cr$s = undefined, cr$o = 0;
            if (ArrayBuffer.isView(cr) || Array.isArray(cr))
                cr$s = cr;
            else if (cr !== null && typeof cr === 'object' && cr.generatedPointer === true && cr.path === undefined && cr.target === undefined && (ArrayBuffer.isView(cr.source) || Array.isArray(cr.source))) {
                cr$s = cr.source;
                cr$o = cr.offset;
            }
            let prt = ((cr[(8178)]) & 0xff);
            members.m_bank_base = ((((1048576) + (((((((cr[(8179)]) << (16))) | (((cr[(8178)]) << (8))))) | (cr[(8177)]))))) >>> 0);
            cr[(8176)] = 160;
            cr[(8177)] = runtime.andAssign(cr[(8177)], 254);
            cr[(8179)] = runtime.andAssign(cr[(8179)], 127);
            members.m_overlay = ((((((prt) & (255))) | ((((members.m_overlay ?? 0)) & (65280))))) & 0xffff);
        }
    }
    function method_BYTE_XOR_LE(runtime, a) {
        const members = runtime.members;
        return ((a) ^ (0));
    }
    function method_kof2003p_w(runtime, offset, data, mem_mask) {
        const members = runtime.members;
        data = ((data) & 0xffff);
        mem_mask = ((mem_mask) & 0xffff);
        const h_m_cartridge_ram = members.m_cartridge_ram ?? 0;
        data = ((runtime.combineData(({ generatedPointer: true, source: h_m_cartridge_ram, offset: offset }), data, mem_mask)) & 0xffff);
        if (((((((offset) === (4088)) ? 1 : 0)) || ((((offset) === (4089)) ? 1 : 0))) ? 1 : 0)) {
            let cr = runtime.byteView(h_m_cartridge_ram);
            let cr$s = undefined, cr$o = 0;
            if (ArrayBuffer.isView(cr) || Array.isArray(cr))
                cr$s = cr;
            else if (cr !== null && typeof cr === 'object' && cr.generatedPointer === true && cr.path === undefined && cr.target === undefined && (ArrayBuffer.isView(cr.source) || Array.isArray(cr.source))) {
                cr$s = cr.source;
                cr$o = cr.offset;
            }
            let prt = ((cr[(8178)]) & 0xff);
            members.m_bank_base = ((((1048576) + (((((((cr[(8179)]) << (16))) | (((cr[(8178)]) << (8))))) | (cr[(8176)]))))) >>> 0);
            cr[(8176)] = runtime.andAssign(cr[(8176)], 254);
            cr[(8179)] = runtime.andAssign(cr[(8179)], 127);
            members.m_overlay = ((((((prt) & (255))) | ((((members.m_overlay ?? 0)) & (65280))))) & 0xffff);
        }
    }
    function method_pl_px_decrypt(runtime, cpurom, cpurom_size) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["VECTOR_OF"], __L1 = __l["memcpy"];
        let tmp = (__L0 ? __L0("uint16_t", 524288) : runtime.macro("VECTOR_OF", "uint16_t", 524288));
        let rom16 = runtime.packedView(cpurom, false);
        let rom16$s = undefined, rom16$o = 0;
        if (ArrayBuffer.isView(rom16) || Array.isArray(rom16))
            rom16$s = rom16;
        else if (rom16 !== null && typeof rom16 === 'object' && rom16.generatedPointer === true && rom16.path === undefined && rom16.target === undefined && (ArrayBuffer.isView(rom16.source) || Array.isArray(rom16.source))) {
            rom16$s = rom16.source;
            rom16$o = rom16.offset;
        }
        for (let i = ((0) | 0); (((i) < (3670016)) ? 1 : 0); i = ((((i) + (524288))) | 0)) {
            (__L1 ? __L1(({ generatedPointer: true, source: tmp, offset: 0 }), ({ generatedPointer: true, source: rom16, offset: i }), 1048576) : runtime.macro("memcpy", ({ generatedPointer: true, source: tmp, offset: 0 }), ({ generatedPointer: true, source: rom16, offset: i }), 1048576));
            for (let j = ((0) | 0); (((j) < (524288)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                rom16[((i) + (j))] = tmp[((((j) >>> (23)) & 1) << 23 | (((j) >>> (22)) & 1) << 22 | (((j) >>> (21)) & 1) << 21 | (((j) >>> (20)) & 1) << 20 | (((j) >>> (19)) & 1) << 19 | (((j) >>> (0)) & 1) << 18 | (((j) >>> (1)) & 1) << 17 | (((j) >>> (2)) & 1) << 16 | (((j) >>> (3)) & 1) << 15 | (((j) >>> (4)) & 1) << 14 | (((j) >>> (5)) & 1) << 13 | (((j) >>> (6)) & 1) << 12 | (((j) >>> (7)) & 1) << 11 | (((j) >>> (8)) & 1) << 10 | (((j) >>> (9)) & 1) << 9 | (((j) >>> (10)) & 1) << 8 | (((j) >>> (11)) & 1) << 7 | (((j) >>> (12)) & 1) << 6 | (((j) >>> (13)) & 1) << 5 | (((j) >>> (14)) & 1) << 4 | (((j) >>> (15)) & 1) << 3 | (((j) >>> (16)) & 1) << 2 | (((j) >>> (17)) & 1) << 1 | (((j) >>> (18)) & 1) << 0)];
            }
        }
        rom16[498774] = 20085;
        members.m_overlay = ((rom16[180427]) & 0xffff);
    }
    function method_get_bank_base(runtime) {
        const members = runtime.members;
        return (((members.m_bank_base ?? 0)) >>> 0);
    }
    function method_kof2k3bl_prot_device__get_bank_base(runtime) {
        const members = runtime.members;
        return (((members.m_bank_base ?? 0)) >>> 0);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "protection_r": method_protection_r,
        "overlay_r": method_overlay_r,
        "kof2003_w": method_kof2003_w,
        "BYTE_XOR_LE": method_BYTE_XOR_LE,
        "kof2003p_w": method_kof2003p_w,
        "pl_px_decrypt": method_pl_px_decrypt,
        "get_bank_base": method_get_bank_base,
        "kof2k3bl_prot_device::get_bank_base": method_kof2k3bl_prot_device__get_bank_base
    };
    return __methodTable;
})();
definition.children[3].definition.compiledMethodLinks = ["VECTOR_OF", "memcpy"];
export const device = definition;
export default device;
