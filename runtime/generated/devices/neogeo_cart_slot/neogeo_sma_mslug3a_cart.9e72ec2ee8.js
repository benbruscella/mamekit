import deviceData from './neogeo_sma_mslug3a_cart.device.ir.json' with { type: 'json' };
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
        const __L0 = __l["m_sma_prot.prot_9a37_r"];
        const h_m_sma_prot = members.m_sma_prot ?? 0;
        return (((__L0 ? __L0() : ((h_m_sma_prot)?.prot_9a37_r?.() ?? 0))) & 0xffff);
    }
    function method_protection_w(runtime, offset, data, mem_mask) {
        const members = runtime.members;
        data = ((data) & 0xffff);
        mem_mask = ((mem_mask) & 0xffff);
    }
    function method_addon_r(runtime, offset) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_sma_prot.random_r"];
        const h_m_sma_prot = members.m_sma_prot ?? 0;
        return (((__L0 ? __L0() : ((h_m_sma_prot)?.random_r?.() ?? 0))) & 0xffff);
    }
    function method_get_bank_base(runtime, sel) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_sma_prot.mslug3a_bank_base"];
        sel = ((sel) & 0xffff);
        const h_m_sma_prot = members.m_sma_prot ?? 0;
        return (((__L0 ? __L0(sel) : ((h_m_sma_prot)?.mslug3a_bank_base?.(sel) ?? 0))) >>> 0);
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
        return ((1) | 0);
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
    function method_neogeo_sma_cart_device__protection_r(runtime, space, offset) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_sma_prot.prot_9a37_r"];
        const h_m_sma_prot = members.m_sma_prot ?? 0;
        return (((__L0 ? __L0() : ((h_m_sma_prot)?.prot_9a37_r?.() ?? 0))) & 0xffff);
    }
    function method_neogeo_sma_cart_device__addon_r(runtime, offset) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_sma_prot.random_r"];
        const h_m_sma_prot = members.m_sma_prot ?? 0;
        return (((__L0 ? __L0() : ((h_m_sma_prot)?.random_r?.() ?? 0))) & 0xffff);
    }
    function method_neogeo_sma_cart_device__get_bank_base(runtime, sel) {
        const members = runtime.members;
        sel = ((sel) & 0xffff);
        return ((0) >>> 0);
    }
    function method_neogeo_sma_cart_device__decrypt_all(runtime, DECRYPT_ALL_PARAMS) {
        const members = runtime.members;
    }
    function method_neogeo_sma_cart_device__get_fixed_bank_type(runtime) {
        const members = runtime.members;
        return ((0) | 0);
    }
    function method_neogeo_sma_mslug3a_cart_device__get_fixed_bank_type(runtime) {
        const members = runtime.members;
        return ((1) | 0);
    }
    function method_neogeo_sma_mslug3a_cart_device__get_bank_base(runtime, sel) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["m_sma_prot.mslug3a_bank_base"];
        sel = ((sel) & 0xffff);
        const h_m_sma_prot = members.m_sma_prot ?? 0;
        return (((__L0 ? __L0(sel) : ((h_m_sma_prot)?.mslug3a_bank_base?.(sel) ?? 0))) >>> 0);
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
        "neogeo_sma_cart_device::protection_r": method_neogeo_sma_cart_device__protection_r,
        "neogeo_sma_cart_device::addon_r": method_neogeo_sma_cart_device__addon_r,
        "neogeo_sma_cart_device::get_bank_base": method_neogeo_sma_cart_device__get_bank_base,
        "neogeo_sma_cart_device::decrypt_all": method_neogeo_sma_cart_device__decrypt_all,
        "neogeo_sma_cart_device::get_fixed_bank_type": method_neogeo_sma_cart_device__get_fixed_bank_type,
        "neogeo_sma_mslug3a_cart_device::get_fixed_bank_type": method_neogeo_sma_mslug3a_cart_device__get_fixed_bank_type,
        "neogeo_sma_mslug3a_cart_device::get_bank_base": method_neogeo_sma_mslug3a_cart_device__get_bank_base
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["m_sma_prot.mslug3a_bank_base", "m_sma_prot.prot_9a37_r", "m_sma_prot.random_r"];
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
    function method_prot_9a37_r(runtime) {
        const members = runtime.members;
        return ((39479) & 0xffff);
    }
    function method_random_r(runtime) {
        const members = runtime.members;
        let old = (((members.m_sma_rng ?? 0)) & 0xffff);
        let newbit = (((((((((((((((((((((members.m_sma_rng ?? 0)) >>> (2))) ^ ((((members.m_sma_rng ?? 0)) >>> (3))))) ^ ((((members.m_sma_rng ?? 0)) >>> (5))))) ^ ((((members.m_sma_rng ?? 0)) >>> (6))))) ^ ((((members.m_sma_rng ?? 0)) >>> (7))))) ^ ((((members.m_sma_rng ?? 0)) >>> (11))))) ^ ((((members.m_sma_rng ?? 0)) >>> (12))))) ^ ((((members.m_sma_rng ?? 0)) >>> (15))))) & (1))) & 0xffff);
        members.m_sma_rng = (((((((members.m_sma_rng ?? 0)) << (1))) | (newbit))) & 0xffff);
        return ((old) & 0xffff);
    }
    function method_kof99_decrypt_68k(runtime, base) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["memcpy"];
        let __t0;
        let rom = runtime.packedView(__addr_kof99_decrypt_68k(runtime, base, 1048576), false);
        let rom$s = undefined, rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (4194304)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            rom[i] = (__t0 = rom[i], (((__t0) >>> (13)) & 1) << 15 | (((__t0) >>> (7)) & 1) << 14 | (((__t0) >>> (3)) & 1) << 13 | (((__t0) >>> (0)) & 1) << 12 | (((__t0) >>> (9)) & 1) << 11 | (((__t0) >>> (4)) & 1) << 10 | (((__t0) >>> (5)) & 1) << 9 | (((__t0) >>> (6)) & 1) << 8 | (((__t0) >>> (1)) & 1) << 7 | (((__t0) >>> (12)) & 1) << 6 | (((__t0) >>> (8)) & 1) << 5 | (((__t0) >>> (14)) & 1) << 4 | (((__t0) >>> (10)) & 1) << 3 | (((__t0) >>> (11)) & 1) << 2 | (((__t0) >>> (2)) & 1) << 1 | (((__t0) >>> (15)) & 1) << 0);
        }
        for (let i = ((0) | 0); (((i) < (3145728)) ? 1 : 0); i = ((((i) + (1024))) | 0)) {
            let buffer = new Uint16Array(new Uint8Array(Math.max(0, Number(1024))));
            (__L0 ? __L0(buffer, ({ generatedPointer: true, source: rom, offset: i }), 2048) : runtime.macro("memcpy", buffer, ({ generatedPointer: true, source: rom, offset: i }), 2048));
            for (let j = ((0) | 0); (((j) < (1024)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                rom[((i) + (j))] = (buffer[((((j) >>> (6)) & 1) << 9 | (((j) >>> (2)) & 1) << 8 | (((j) >>> (4)) & 1) << 7 | (((j) >>> (9)) & 1) << 6 | (((j) >>> (8)) & 1) << 5 | (((j) >>> (3)) & 1) << 4 | (((j) >>> (1)) & 1) << 3 | (((j) >>> (7)) & 1) << 2 | (((j) >>> (0)) & 1) << 1 | (((j) >>> (5)) & 1) << 0)] ?? 0);
            }
        }
        rom = runtime.packedView(base, false);
        rom$s = undefined;
        rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (393216)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            rom[i] = rom[__add_kof99_decrypt_68k(runtime, 3670016, ((((i) >>> (18)) & 1) << 18 | (((i) >>> (11)) & 1) << 17 | (((i) >>> (6)) & 1) << 16 | (((i) >>> (14)) & 1) << 15 | (((i) >>> (17)) & 1) << 14 | (((i) >>> (16)) & 1) << 13 | (((i) >>> (5)) & 1) << 12 | (((i) >>> (8)) & 1) << 11 | (((i) >>> (10)) & 1) << 10 | (((i) >>> (12)) & 1) << 9 | (((i) >>> (0)) & 1) << 8 | (((i) >>> (4)) & 1) << 7 | (((i) >>> (3)) & 1) << 6 | (((i) >>> (2)) & 1) << 5 | (((i) >>> (7)) & 1) << 4 | (((i) >>> (9)) & 1) << 3 | (((i) >>> (15)) & 1) << 2 | (((i) >>> (13)) & 1) << 1 | (((i) >>> (1)) & 1) << 0))];
        }
    }
    function __add_kof99_decrypt_68k(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __addr_kof99_decrypt_68k(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_garou_decrypt_68k(runtime, base) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["memcpy"];
        let __t0;
        let rom = runtime.packedView(__addr_garou_decrypt_68k(runtime, base, 1048576), false);
        let rom$s = undefined, rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (4194304)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            rom[i] = (__t0 = rom[i], (((__t0) >>> (13)) & 1) << 15 | (((__t0) >>> (12)) & 1) << 14 | (((__t0) >>> (14)) & 1) << 13 | (((__t0) >>> (10)) & 1) << 12 | (((__t0) >>> (8)) & 1) << 11 | (((__t0) >>> (2)) & 1) << 10 | (((__t0) >>> (3)) & 1) << 9 | (((__t0) >>> (1)) & 1) << 8 | (((__t0) >>> (5)) & 1) << 7 | (((__t0) >>> (9)) & 1) << 6 | (((__t0) >>> (11)) & 1) << 5 | (((__t0) >>> (4)) & 1) << 4 | (((__t0) >>> (15)) & 1) << 3 | (((__t0) >>> (0)) & 1) << 2 | (((__t0) >>> (6)) & 1) << 1 | (((__t0) >>> (7)) & 1) << 0);
        }
        rom = runtime.packedView(base, false);
        rom$s = undefined;
        rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (393216)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            rom[i] = rom[__add_garou_decrypt_68k(runtime, 3702784, ((((i) >>> (18)) & 1) << 18 | (((i) >>> (4)) & 1) << 17 | (((i) >>> (5)) & 1) << 16 | (((i) >>> (16)) & 1) << 15 | (((i) >>> (14)) & 1) << 14 | (((i) >>> (7)) & 1) << 13 | (((i) >>> (9)) & 1) << 12 | (((i) >>> (6)) & 1) << 11 | (((i) >>> (13)) & 1) << 10 | (((i) >>> (17)) & 1) << 9 | (((i) >>> (15)) & 1) << 8 | (((i) >>> (3)) & 1) << 7 | (((i) >>> (1)) & 1) << 6 | (((i) >>> (2)) & 1) << 5 | (((i) >>> (12)) & 1) << 4 | (((i) >>> (11)) & 1) << 3 | (((i) >>> (8)) & 1) << 2 | (((i) >>> (10)) & 1) << 1 | (((i) >>> (0)) & 1) << 0))];
        }
        rom = runtime.packedView(__addr_garou_decrypt_68k(runtime, base, 1048576), false);
        rom$s = undefined;
        rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (4194304)) ? 1 : 0); i = ((((i) + (16384))) | 0)) {
            let buffer = new Uint16Array(new Uint8Array(Math.max(0, Number(16384))));
            (__L0 ? __L0(buffer, ({ generatedPointer: true, source: rom, offset: i }), 32768) : runtime.macro("memcpy", buffer, ({ generatedPointer: true, source: rom, offset: i }), 32768));
            for (let j = ((0) | 0); (((j) < (16384)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                rom[((i) + (j))] = (buffer[((((j) >>> (9)) & 1) << 13 | (((j) >>> (4)) & 1) << 12 | (((j) >>> (8)) & 1) << 11 | (((j) >>> (3)) & 1) << 10 | (((j) >>> (13)) & 1) << 9 | (((j) >>> (6)) & 1) << 8 | (((j) >>> (2)) & 1) << 7 | (((j) >>> (7)) & 1) << 6 | (((j) >>> (0)) & 1) << 5 | (((j) >>> (12)) & 1) << 4 | (((j) >>> (1)) & 1) << 3 | (((j) >>> (11)) & 1) << 2 | (((j) >>> (10)) & 1) << 1 | (((j) >>> (5)) & 1) << 0)] ?? 0);
            }
        }
    }
    function __add_garou_decrypt_68k(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __addr_garou_decrypt_68k(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_garouh_decrypt_68k(runtime, base) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["memcpy"];
        let __t0;
        let rom = runtime.packedView(__addr_garouh_decrypt_68k(runtime, base, 1048576), false);
        let rom$s = undefined, rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (4194304)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            rom[i] = (__t0 = rom[i], (((__t0) >>> (14)) & 1) << 15 | (((__t0) >>> (5)) & 1) << 14 | (((__t0) >>> (1)) & 1) << 13 | (((__t0) >>> (11)) & 1) << 12 | (((__t0) >>> (7)) & 1) << 11 | (((__t0) >>> (4)) & 1) << 10 | (((__t0) >>> (10)) & 1) << 9 | (((__t0) >>> (15)) & 1) << 8 | (((__t0) >>> (3)) & 1) << 7 | (((__t0) >>> (12)) & 1) << 6 | (((__t0) >>> (8)) & 1) << 5 | (((__t0) >>> (13)) & 1) << 4 | (((__t0) >>> (0)) & 1) << 3 | (((__t0) >>> (2)) & 1) << 2 | (((__t0) >>> (9)) & 1) << 1 | (((__t0) >>> (6)) & 1) << 0);
        }
        rom = runtime.packedView(base, false);
        rom$s = undefined;
        rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (393216)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            rom[i] = rom[__add_garouh_decrypt_68k(runtime, 4177920, ((((i) >>> (18)) & 1) << 18 | (((i) >>> (5)) & 1) << 17 | (((i) >>> (16)) & 1) << 16 | (((i) >>> (11)) & 1) << 15 | (((i) >>> (2)) & 1) << 14 | (((i) >>> (6)) & 1) << 13 | (((i) >>> (7)) & 1) << 12 | (((i) >>> (17)) & 1) << 11 | (((i) >>> (3)) & 1) << 10 | (((i) >>> (12)) & 1) << 9 | (((i) >>> (8)) & 1) << 8 | (((i) >>> (14)) & 1) << 7 | (((i) >>> (4)) & 1) << 6 | (((i) >>> (0)) & 1) << 5 | (((i) >>> (9)) & 1) << 4 | (((i) >>> (1)) & 1) << 3 | (((i) >>> (10)) & 1) << 2 | (((i) >>> (15)) & 1) << 1 | (((i) >>> (13)) & 1) << 0))];
        }
        rom = runtime.packedView(__addr_garouh_decrypt_68k(runtime, base, 1048576), false);
        rom$s = undefined;
        rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (4194304)) ? 1 : 0); i = ((((i) + (16384))) | 0)) {
            let buffer = new Uint16Array(new Uint8Array(Math.max(0, Number(16384))));
            (__L0 ? __L0(buffer, ({ generatedPointer: true, source: rom, offset: i }), 32768) : runtime.macro("memcpy", buffer, ({ generatedPointer: true, source: rom, offset: i }), 32768));
            for (let j = ((0) | 0); (((j) < (16384)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                rom[((i) + (j))] = (buffer[((((j) >>> (12)) & 1) << 13 | (((j) >>> (8)) & 1) << 12 | (((j) >>> (1)) & 1) << 11 | (((j) >>> (7)) & 1) << 10 | (((j) >>> (11)) & 1) << 9 | (((j) >>> (3)) & 1) << 8 | (((j) >>> (13)) & 1) << 7 | (((j) >>> (10)) & 1) << 6 | (((j) >>> (6)) & 1) << 5 | (((j) >>> (9)) & 1) << 4 | (((j) >>> (5)) & 1) << 3 | (((j) >>> (4)) & 1) << 2 | (((j) >>> (0)) & 1) << 1 | (((j) >>> (2)) & 1) << 0)] ?? 0);
            }
        }
    }
    function __add_garouh_decrypt_68k(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __addr_garouh_decrypt_68k(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_mslug3_decrypt_68k(runtime, base) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["memcpy"];
        let __t0;
        let rom = runtime.packedView(__addr_mslug3_decrypt_68k(runtime, base, 1048576), false);
        let rom$s = undefined, rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (4194304)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            rom[i] = (__t0 = rom[i], (((__t0) >>> (4)) & 1) << 15 | (((__t0) >>> (11)) & 1) << 14 | (((__t0) >>> (14)) & 1) << 13 | (((__t0) >>> (3)) & 1) << 12 | (((__t0) >>> (1)) & 1) << 11 | (((__t0) >>> (13)) & 1) << 10 | (((__t0) >>> (0)) & 1) << 9 | (((__t0) >>> (7)) & 1) << 8 | (((__t0) >>> (2)) & 1) << 7 | (((__t0) >>> (8)) & 1) << 6 | (((__t0) >>> (12)) & 1) << 5 | (((__t0) >>> (15)) & 1) << 4 | (((__t0) >>> (10)) & 1) << 3 | (((__t0) >>> (9)) & 1) << 2 | (((__t0) >>> (5)) & 1) << 1 | (((__t0) >>> (6)) & 1) << 0);
        }
        rom = runtime.packedView(base, false);
        rom$s = undefined;
        rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (393216)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            rom[i] = rom[__add_mslug3_decrypt_68k(runtime, 3047424, ((((i) >>> (18)) & 1) << 18 | (((i) >>> (15)) & 1) << 17 | (((i) >>> (2)) & 1) << 16 | (((i) >>> (1)) & 1) << 15 | (((i) >>> (13)) & 1) << 14 | (((i) >>> (3)) & 1) << 13 | (((i) >>> (0)) & 1) << 12 | (((i) >>> (9)) & 1) << 11 | (((i) >>> (6)) & 1) << 10 | (((i) >>> (16)) & 1) << 9 | (((i) >>> (4)) & 1) << 8 | (((i) >>> (11)) & 1) << 7 | (((i) >>> (5)) & 1) << 6 | (((i) >>> (7)) & 1) << 5 | (((i) >>> (12)) & 1) << 4 | (((i) >>> (17)) & 1) << 3 | (((i) >>> (14)) & 1) << 2 | (((i) >>> (10)) & 1) << 1 | (((i) >>> (8)) & 1) << 0))];
        }
        rom = runtime.packedView(__addr_mslug3_decrypt_68k(runtime, base, 1048576), false);
        rom$s = undefined;
        rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (4194304)) ? 1 : 0); i = ((((i) + (32768))) | 0)) {
            let buffer = new Uint16Array(new Uint8Array(Math.max(0, Number(32768))));
            (__L0 ? __L0(buffer, ({ generatedPointer: true, source: rom, offset: i }), 65536) : runtime.macro("memcpy", buffer, ({ generatedPointer: true, source: rom, offset: i }), 65536));
            for (let j = ((0) | 0); (((j) < (32768)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                rom[((i) + (j))] = (buffer[((((j) >>> (2)) & 1) << 14 | (((j) >>> (11)) & 1) << 13 | (((j) >>> (0)) & 1) << 12 | (((j) >>> (14)) & 1) << 11 | (((j) >>> (6)) & 1) << 10 | (((j) >>> (4)) & 1) << 9 | (((j) >>> (13)) & 1) << 8 | (((j) >>> (8)) & 1) << 7 | (((j) >>> (9)) & 1) << 6 | (((j) >>> (3)) & 1) << 5 | (((j) >>> (10)) & 1) << 4 | (((j) >>> (7)) & 1) << 3 | (((j) >>> (5)) & 1) << 2 | (((j) >>> (12)) & 1) << 1 | (((j) >>> (1)) & 1) << 0)] ?? 0);
            }
        }
    }
    function __add_mslug3_decrypt_68k(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __addr_mslug3_decrypt_68k(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_mslug3a_decrypt_68k(runtime, base) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["memcpy"];
        let __t0;
        let rom = runtime.packedView(__addr_mslug3a_decrypt_68k(runtime, base, 1048576), false);
        let rom$s = undefined, rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (4194304)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            rom[i] = (__t0 = rom[i], (((__t0) >>> (2)) & 1) << 15 | (((__t0) >>> (11)) & 1) << 14 | (((__t0) >>> (12)) & 1) << 13 | (((__t0) >>> (14)) & 1) << 12 | (((__t0) >>> (9)) & 1) << 11 | (((__t0) >>> (3)) & 1) << 10 | (((__t0) >>> (1)) & 1) << 9 | (((__t0) >>> (4)) & 1) << 8 | (((__t0) >>> (13)) & 1) << 7 | (((__t0) >>> (7)) & 1) << 6 | (((__t0) >>> (6)) & 1) << 5 | (((__t0) >>> (8)) & 1) << 4 | (((__t0) >>> (10)) & 1) << 3 | (((__t0) >>> (15)) & 1) << 2 | (((__t0) >>> (0)) & 1) << 1 | (((__t0) >>> (5)) & 1) << 0);
        }
        rom = runtime.packedView(base, false);
        rom$s = undefined;
        rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (393216)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            rom[i] = rom[__add_mslug3a_decrypt_68k(runtime, 3047424, ((((i) >>> (18)) & 1) << 18 | (((i) >>> (1)) & 1) << 17 | (((i) >>> (16)) & 1) << 16 | (((i) >>> (14)) & 1) << 15 | (((i) >>> (7)) & 1) << 14 | (((i) >>> (17)) & 1) << 13 | (((i) >>> (5)) & 1) << 12 | (((i) >>> (8)) & 1) << 11 | (((i) >>> (4)) & 1) << 10 | (((i) >>> (15)) & 1) << 9 | (((i) >>> (6)) & 1) << 8 | (((i) >>> (3)) & 1) << 7 | (((i) >>> (2)) & 1) << 6 | (((i) >>> (0)) & 1) << 5 | (((i) >>> (13)) & 1) << 4 | (((i) >>> (10)) & 1) << 3 | (((i) >>> (12)) & 1) << 2 | (((i) >>> (9)) & 1) << 1 | (((i) >>> (11)) & 1) << 0))];
        }
        rom = runtime.packedView(__addr_mslug3a_decrypt_68k(runtime, base, 1048576), false);
        rom$s = undefined;
        rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (4194304)) ? 1 : 0); i = ((((i) + (32768))) | 0)) {
            let buffer = new Uint16Array(new Uint8Array(Math.max(0, Number(32768))));
            (__L0 ? __L0(buffer, ({ generatedPointer: true, source: rom, offset: i }), 65536) : runtime.macro("memcpy", buffer, ({ generatedPointer: true, source: rom, offset: i }), 65536));
            for (let j = ((0) | 0); (((j) < (32768)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                rom[((i) + (j))] = (buffer[((((j) >>> (12)) & 1) << 14 | (((j) >>> (0)) & 1) << 13 | (((j) >>> (11)) & 1) << 12 | (((j) >>> (3)) & 1) << 11 | (((j) >>> (4)) & 1) << 10 | (((j) >>> (13)) & 1) << 9 | (((j) >>> (6)) & 1) << 8 | (((j) >>> (8)) & 1) << 7 | (((j) >>> (14)) & 1) << 6 | (((j) >>> (7)) & 1) << 5 | (((j) >>> (5)) & 1) << 4 | (((j) >>> (2)) & 1) << 3 | (((j) >>> (10)) & 1) << 2 | (((j) >>> (9)) & 1) << 1 | (((j) >>> (1)) & 1) << 0)] ?? 0);
            }
        }
    }
    function __add_mslug3a_decrypt_68k(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __addr_mslug3a_decrypt_68k(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    function method_kof2000_decrypt_68k(runtime, base) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["memcpy"];
        let __t0;
        let rom = runtime.packedView(__addr_kof2000_decrypt_68k(runtime, base, 1048576), false);
        let rom$s = undefined, rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (4194304)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            rom[i] = (__t0 = rom[i], (((__t0) >>> (12)) & 1) << 15 | (((__t0) >>> (8)) & 1) << 14 | (((__t0) >>> (11)) & 1) << 13 | (((__t0) >>> (3)) & 1) << 12 | (((__t0) >>> (15)) & 1) << 11 | (((__t0) >>> (14)) & 1) << 10 | (((__t0) >>> (7)) & 1) << 9 | (((__t0) >>> (0)) & 1) << 8 | (((__t0) >>> (10)) & 1) << 7 | (((__t0) >>> (13)) & 1) << 6 | (((__t0) >>> (6)) & 1) << 5 | (((__t0) >>> (5)) & 1) << 4 | (((__t0) >>> (9)) & 1) << 3 | (((__t0) >>> (2)) & 1) << 2 | (((__t0) >>> (1)) & 1) << 1 | (((__t0) >>> (4)) & 1) << 0);
        }
        for (let i = ((0) | 0); (((i) < (3264512)) ? 1 : 0); i = ((((i) + (1024))) | 0)) {
            let buffer = new Uint16Array(new Uint8Array(Math.max(0, Number(1024))));
            (__L0 ? __L0(buffer, ({ generatedPointer: true, source: rom, offset: i }), 2048) : runtime.macro("memcpy", buffer, ({ generatedPointer: true, source: rom, offset: i }), 2048));
            for (let j = ((0) | 0); (((j) < (1024)) ? 1 : 0); j = ((((j) + (1))) | 0)) {
                rom[((i) + (j))] = (buffer[((((j) >>> (4)) & 1) << 9 | (((j) >>> (1)) & 1) << 8 | (((j) >>> (3)) & 1) << 7 | (((j) >>> (8)) & 1) << 6 | (((j) >>> (6)) & 1) << 5 | (((j) >>> (2)) & 1) << 4 | (((j) >>> (7)) & 1) << 3 | (((j) >>> (0)) & 1) << 2 | (((j) >>> (9)) & 1) << 1 | (((j) >>> (5)) & 1) << 0)] ?? 0);
            }
        }
        rom = runtime.packedView(base, false);
        rom$s = undefined;
        rom$o = 0;
        if (ArrayBuffer.isView(rom) || Array.isArray(rom))
            rom$s = rom;
        else if (rom !== null && typeof rom === 'object' && rom.generatedPointer === true && rom.path === undefined && rom.target === undefined && (ArrayBuffer.isView(rom.source) || Array.isArray(rom.source))) {
            rom$s = rom.source;
            rom$o = rom.offset;
        }
        for (let i = ((0) | 0); (((i) < (393216)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
            rom[i] = rom[__add_kof2000_decrypt_68k(runtime, 3788800, ((((i) >>> (18)) & 1) << 18 | (((i) >>> (8)) & 1) << 17 | (((i) >>> (4)) & 1) << 16 | (((i) >>> (15)) & 1) << 15 | (((i) >>> (13)) & 1) << 14 | (((i) >>> (3)) & 1) << 13 | (((i) >>> (14)) & 1) << 12 | (((i) >>> (16)) & 1) << 11 | (((i) >>> (2)) & 1) << 10 | (((i) >>> (6)) & 1) << 9 | (((i) >>> (17)) & 1) << 8 | (((i) >>> (7)) & 1) << 7 | (((i) >>> (12)) & 1) << 6 | (((i) >>> (10)) & 1) << 5 | (((i) >>> (0)) & 1) << 4 | (((i) >>> (5)) & 1) << 3 | (((i) >>> (11)) & 1) << 2 | (((i) >>> (1)) & 1) << 1 | (((i) >>> (9)) & 1) << 0))];
        }
    }
    function __add_kof2000_decrypt_68k(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __addr_kof2000_decrypt_68k(runtime, v, i) {
        if (Array.isArray(v) || ArrayBuffer.isView(v))
            return { generatedPointer: true, source: v, offset: i };
        return runtime.addressOf(v, i);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "prot_9a37_r": method_prot_9a37_r,
        "random_r": method_random_r,
        "kof99_decrypt_68k": method_kof99_decrypt_68k,
        "garou_decrypt_68k": method_garou_decrypt_68k,
        "garouh_decrypt_68k": method_garouh_decrypt_68k,
        "mslug3_decrypt_68k": method_mslug3_decrypt_68k,
        "mslug3a_decrypt_68k": method_mslug3a_decrypt_68k,
        "kof2000_decrypt_68k": method_kof2000_decrypt_68k
    };
    return __methodTable;
})();
definition.children[0].definition.compiledMethodLinks = ["memcpy"];
definition.children[1].definition.compiledMethods = {};
export const device = definition;
export default device;
