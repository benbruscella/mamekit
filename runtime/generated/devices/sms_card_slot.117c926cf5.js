import deviceData from './sms_card_slot.device.ir.json' with { type: 'json' };
const definition = deviceData;
let __alloc_0;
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
    function method_is_readable(runtime) {
        const members = runtime.members;
        return 1;
    }
    function method_is_writeable(runtime) {
        const members = runtime.members;
        return 0;
    }
    function method_is_creatable(runtime) {
        const members = runtime.members;
        return 0;
    }
    function method_image_type_name(runtime) {
        const members = runtime.members;
        return "card";
    }
    function method_image_brief_type_name(runtime) {
        const members = runtime.members;
        return "card";
    }
    function method_get_software_list_loader(runtime) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["rom_software_list_loader::instance"];
        return (__L0 ? __L0() : runtime.macro("rom_software_list_loader::instance"));
    }
    function method_device_rom_image_interface__is_readable(runtime) {
        const members = runtime.members;
        return 1;
    }
    function method_device_rom_image_interface__is_writeable(runtime) {
        const members = runtime.members;
        return 0;
    }
    function method_device_rom_image_interface__is_creatable(runtime) {
        const members = runtime.members;
        return 0;
    }
    function method_device_rom_image_interface__image_type_name(runtime) {
        const members = runtime.members;
        return "romimage";
    }
    function method_device_rom_image_interface__image_brief_type_name(runtime) {
        const members = runtime.members;
        return "rom";
    }
    function method_device_cartrom_image_interface__image_type_name(runtime) {
        const members = runtime.members;
        return "cartridge";
    }
    function method_device_cartrom_image_interface__image_brief_type_name(runtime) {
        const members = runtime.members;
        return "cart";
    }
    function method_get_cart_type(runtime, ROM, len) {
        const members = runtime.members;
        const __l = runtime.links ?? runtime.calls;
        const __L0 = __l["get_u16le"], __L1 = __l["strncmp"];
        let type = ((0) | 0);
        if ((((len) >= (32768)) ? 1 : 0)) {
            let _0002 = ((0) | 0);
            let _8000 = ((0) | 0);
            let _a000 = ((0) | 0);
            let _ffff = ((0) | 0);
            let _3ffe = ((0) | 0);
            let _4000 = ((0) | 0);
            let _6000 = ((0) | 0);
            for (let i = ((0) | 0); (((i) < (32768)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                if (((Number(ROM[i]) === Number(50)) ? 1 : 0)) {
                    let addr = (((__L0 ? __L0(({ generatedPointer: true, source: ROM, offset: ((i) + (1)) })) : runtime.macro("get_u16le", ({ generatedPointer: true, source: ROM, offset: ((i) + (1)) })))) & 0xffff);
                    if ((((addr) === (65535)) ? 1 : 0)) {
                        i = ((((i) + (2))) | 0);
                        _ffff = ((((_ffff) + (1))) | 0);
                        continue;
                    }
                    if ((((((((((addr) === (2)) ? 1 : 0)) || ((((addr) === (3)) ? 1 : 0))) ? 1 : 0)) || ((((addr) === (4)) ? 1 : 0))) ? 1 : 0)) {
                        i = ((((i) + (2))) | 0);
                        _0002 = ((((_0002) + (1))) | 0);
                        continue;
                    }
                    if ((((addr) === (32768)) ? 1 : 0)) {
                        i = ((((i) + (2))) | 0);
                        _8000 = ((((_8000) + (1))) | 0);
                        continue;
                    }
                    if ((((addr) === (40960)) ? 1 : 0)) {
                        i = ((((i) + (2))) | 0);
                        _a000 = ((((_a000) + (1))) | 0);
                        continue;
                    }
                    if ((((addr) === (16382)) ? 1 : 0)) {
                        i = ((((i) + (2))) | 0);
                        _3ffe = ((((_3ffe) + (1))) | 0);
                        continue;
                    }
                    if ((((addr) === (16384)) ? 1 : 0)) {
                        i = ((((i) + (2))) | 0);
                        _4000 = ((((_4000) + (1))) | 0);
                        continue;
                    }
                    if ((((addr) === (24576)) ? 1 : 0)) {
                        i = ((((i) + (2))) | 0);
                        _6000 = ((((_6000) + (1))) | 0);
                        continue;
                    }
                }
            }
            0;
            if (((((((len) > (65536)) ? 1 : 0)) && (((((((_0002) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_0002) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                type = ((5) | 0);
                if ((((((((((((((((((((((len) === (131072)) ? 1 : 0)) && (((Number(ROM[0]) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(ROM[1]) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(ROM[2]) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(ROM[122880]) === Number(243)) ? 1 : 0))) ? 1 : 0)) && (((Number(ROM[122881]) === Number(237)) ? 1 : 0))) ? 1 : 0)) && (((Number(ROM[122882]) === Number(86)) ? 1 : 0))) ? 1 : 0)) {
                    type = ((6) | 0);
                }
            }
            else {
                if (((((((_8000) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_8000) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                    type = ((4) | 0);
                }
                else {
                    if (((((((_a000) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_a000) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                        type = ((8) | 0);
                    }
                    else {
                        if (((((((_3ffe) > (((_ffff) + (2)))) ? 1 : 0)) || ((((_3ffe) > (0)) ? 1 : 0))) ? 1 : 0)) {
                            type = ((3) | 0);
                        }
                        else {
                            if (((((((((((((_4000) > (0)) ? 1 : 0)) && ((((_6000) > (0)) ? 1 : 0))) ? 1 : 0)) && ((((_8000) > (0)) ? 1 : 0))) ? 1 : 0)) && ((((_a000) > (0)) ? 1 : 0))) ? 1 : 0)) {
                                type = ((7) | 0);
                            }
                        }
                    }
                }
            }
        }
        if ((((len) >= (32768)) ? 1 : 0)) {
            let x2000_3000 = ((0) | 0);
            let xd000_e000_f000 = ((0) | 0);
            let x2000_ff = ((0) | 0);
            for (let i = ((0) | 0); (((i) < (32768)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                if (((Number(ROM[i]) === Number(50)) ? 1 : 0)) {
                    let addr = (((__L0 ? __L0(({ generatedPointer: true, source: ROM, offset: ((i) + (1)) })) : runtime.macro("get_u16le", ({ generatedPointer: true, source: ROM, offset: ((i) + (1)) })))) & 0xffff);
                    switch (((addr) & (61440))) {
                        case 8192:
                        case 12288:
                            {
                                i = ((((i) + (2))) | 0);
                                x2000_3000 = ((((x2000_3000) + (1))) | 0);
                                break;
                            }
                        case 53248:
                        case 57344:
                        case 61440:
                            {
                                i = ((((i) + (2))) | 0);
                                xd000_e000_f000 = ((((xd000_e000_f000) + (1))) | 0);
                                break;
                            }
                    }
                }
            }
            for (let i = ((8192) | 0); (((i) < (16384)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                if (((Number(ROM[i]) === Number(255)) ? 1 : 0)) {
                    x2000_ff = ((((x2000_ff) + (1))) | 0);
                }
            }
            if (((((((x2000_ff) === (8192)) ? 1 : 0)) && (((((((xd000_e000_f000) > (10)) ? 1 : 0)) || ((((x2000_3000) > (10)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                if ((((xd000_e000_f000) > (x2000_3000)) ? 1 : 0)) {
                    type = ((16) | 0);
                }
                else {
                    type = ((15) | 0);
                }
            }
        }
        if (((((((len) === (32768)) ? 1 : 0)) && ((((__L1 ? __L1(({ generatedPointer: true, source: ROM, offset: 8812 }), "LICENSEDFROMBRODERBUND@SOFTWARE@INC", 35) : runtime.macro("strncmp", ({ generatedPointer: true, source: ROM, offset: 8812 }), "LICENSEDFROMBRODERBUND@SOFTWARE@INC", 35))) ? 0 : 1))) ? 1 : 0)) {
            type = ((0) | 0);
        }
        if (((((((len) >= (5050)) ? 1 : 0)) && ((((__L1 ? __L1(({ generatedPointer: true, source: ROM, offset: 5043 }), "annakmn", 7) : runtime.macro("strncmp", ({ generatedPointer: true, source: ROM, offset: 5043 }), "annakmn", 7))) ? 0 : 1))) ? 1 : 0)) {
            type = ((2) | 0);
        }
        if (((((((len) >= (7373)) ? 1 : 0)) && ((((__L1 ? __L1(({ generatedPointer: true, source: ROM, offset: 7363 }), "ASCII 1986", 10) : runtime.macro("strncmp", ({ generatedPointer: true, source: ROM, offset: 7363 }), "ASCII 1986", 10))) ? 0 : 1))) ? 1 : 0)) {
            type = ((12) | 0);
        }
        if (((((((len) >= (27197)) ? 1 : 0)) && ((((__L1 ? __L1(({ generatedPointer: true, source: ROM, offset: 27168 }), "SC-3000 BASIC Level 3 ver 1.0", 29) : runtime.macro("strncmp", ({ generatedPointer: true, source: ROM, offset: 27168 }), "SC-3000 BASIC Level 3 ver 1.0", 29))) ? 0 : 1))) ? 1 : 0)) {
            type = ((13) | 0);
        }
        if ((((len) >= (2118)) ? 1 : 0)) {
            if (((((((__L1 ? __L1(({ generatedPointer: true, source: ROM, offset: 2113 }), "PIANO", 5) : runtime.macro("strncmp", ({ generatedPointer: true, source: ROM, offset: 2113 }), "PIANO", 5))) ? 0 : 1)) || ((((__L1 ? __L1(({ generatedPointer: true, source: ROM, offset: 2113 }), "music", 5) : runtime.macro("strncmp", ({ generatedPointer: true, source: ROM, offset: 2113 }), "music", 5))) ? 0 : 1))) ? 1 : 0)) {
                type = ((14) | 0);
            }
        }
        if ((((len) === (2097152)) ? 1 : 0)) {
            type = ((18) | 0);
        }
        if ((((len) === (4194304)) ? 1 : 0)) {
            type = ((19) | 0);
        }
        if ((((len) === (8192)) ? 1 : 0)) {
            type = ((20) | 0);
        }
        return ((type) | 0);
    }
    function method_read_cart(runtime, offset) {
        const members = runtime.members;
        let __t0, __t1;
        if ((members.m_cart ?? 0)) {
            return ((((__t0 = members.m_cart, __t1 = __t0.$d?.read_cart) ? (__t1(__t0.$c, offset) ?? 0) : (__t0.read_cart?.(offset) ?? 0))) & 0xff);
        }
        else {
            return ((255) & 0xff);
        }
    }
    function method_read_ram(runtime, offset) {
        const members = runtime.members;
        let __t0, __t1;
        if ((members.m_cart ?? 0)) {
            return ((((__t0 = members.m_cart, __t1 = __t0.$d?.read_ram) ? (__t1(__t0.$c, offset) ?? 0) : (__t0.read_ram?.(offset) ?? 0))) & 0xff);
        }
        else {
            return ((255) & 0xff);
        }
    }
    function method_read_io(runtime, offset) {
        const members = runtime.members;
        let __t0, __t1;
        if ((members.m_cart ?? 0)) {
            return ((((__t0 = members.m_cart, __t1 = __t0.$d?.read_io) ? (__t1(__t0.$c, offset) ?? 0) : (__t0.read_io?.(offset) ?? 0))) & 0xff);
        }
        else {
            return ((255) & 0xff);
        }
    }
    function method_write_mapper(runtime, offset, data) {
        const members = runtime.members;
        let __t0, __t1;
        data = ((data) & 0xff);
        if ((members.m_cart ?? 0)) {
            ((__t0 = members.m_cart, __t1 = __t0.$d?.write_mapper) ? (__t1(__t0.$c, offset, data) ?? 0) : (__t0.write_mapper?.(offset, data) ?? 0));
        }
    }
    function method_write_cart(runtime, offset, data) {
        const members = runtime.members;
        let __t0, __t1;
        data = ((data) & 0xff);
        if ((members.m_cart ?? 0)) {
            ((__t0 = members.m_cart, __t1 = __t0.$d?.write_cart) ? (__t1(__t0.$c, offset, data) ?? 0) : (__t0.write_cart?.(offset, data) ?? 0));
        }
    }
    function method_write_ram(runtime, offset, data) {
        const members = runtime.members;
        let __t0, __t1;
        data = ((data) & 0xff);
        if ((members.m_cart ?? 0)) {
            ((__t0 = members.m_cart, __t1 = __t0.$d?.write_ram) ? (__t1(__t0.$c, offset, data) ?? 0) : (__t0.write_ram?.(offset, data) ?? 0));
        }
    }
    function method_write_io(runtime, offset, data) {
        const members = runtime.members;
        let __t0, __t1;
        data = ((data) & 0xff);
        if ((members.m_cart ?? 0)) {
            ((__t0 = members.m_cart, __t1 = __t0.$d?.write_io) ? (__t1(__t0.$c, offset, data) ?? 0) : (__t0.write_io?.(offset, data) ?? 0));
        }
    }
    function method_is_reset_on_load(runtime) {
        const members = runtime.members;
        return 1;
    }
    function method_image_interface(runtime) {
        const members = runtime.members;
        return "sms_card";
    }
    function method_file_extensions(runtime) {
        const members = runtime.members;
        return "bin";
    }
    function method_get_type(runtime) {
        const members = runtime.members;
        return (((members.m_type ?? 0)) | 0);
    }
    function method_get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        return (((((members.m_cart ?? 0)) ? (((__t0 = members.m_cart, __t1 = __t0.$d?.get_lphaser_xoffs) ? (__t1(__t0.$c) ?? 0) : (__t0.get_lphaser_xoffs?.() ?? 0))) : (-1))) | 0);
    }
    function method_get_sms_mode(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        return ((((__t0 = members.m_cart, __t1 = __t0.$d?.get_sms_mode) ? (__t1(__t0.$c) ?? 0) : (__t0.get_sms_mode?.() ?? 0))) | 0);
    }
    function method_sega8_cart_slot_device__is_reset_on_load(runtime) {
        const members = runtime.members;
        return 1;
    }
    function method_sega8_cart_slot_device__image_interface(runtime) {
        const members = runtime.members;
        return "sms_cart";
    }
    function method_sega8_cart_slot_device__file_extensions(runtime) {
        const members = runtime.members;
        return "bin";
    }
    function method_sega8_cart_slot_device__get_type(runtime) {
        const members = runtime.members;
        return (((members.m_type ?? 0)) | 0);
    }
    function method_sega8_cart_slot_device__get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        return (((((members.m_cart ?? 0)) ? (((__t0 = members.m_cart, __t1 = __t0.$d?.get_lphaser_xoffs) ? (__t1(__t0.$c) ?? 0) : (__t0.get_lphaser_xoffs?.() ?? 0))) : (-1))) | 0);
    }
    function method_sega8_cart_slot_device__get_sms_mode(runtime) {
        const members = runtime.members;
        let __t0, __t1;
        return ((((__t0 = members.m_cart, __t1 = __t0.$d?.get_sms_mode) ? (__t1(__t0.$c) ?? 0) : (__t0.get_sms_mode?.() ?? 0))) | 0);
    }
    function method_sega8_card_slot_device__image_type_name(runtime) {
        const members = runtime.members;
        return "card";
    }
    function method_sega8_card_slot_device__image_brief_type_name(runtime) {
        const members = runtime.members;
        return "card";
    }
    function method_sms_card_slot_device__image_interface(runtime) {
        const members = runtime.members;
        return "sms_card";
    }
    function method_sms_card_slot_device__file_extensions(runtime) {
        const members = runtime.members;
        return "bin";
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "is_readable": method_is_readable,
        "is_writeable": method_is_writeable,
        "is_creatable": method_is_creatable,
        "image_type_name": method_image_type_name,
        "image_brief_type_name": method_image_brief_type_name,
        "get_software_list_loader": method_get_software_list_loader,
        "device_rom_image_interface::is_readable": method_device_rom_image_interface__is_readable,
        "device_rom_image_interface::is_writeable": method_device_rom_image_interface__is_writeable,
        "device_rom_image_interface::is_creatable": method_device_rom_image_interface__is_creatable,
        "device_rom_image_interface::image_type_name": method_device_rom_image_interface__image_type_name,
        "device_rom_image_interface::image_brief_type_name": method_device_rom_image_interface__image_brief_type_name,
        "device_cartrom_image_interface::image_type_name": method_device_cartrom_image_interface__image_type_name,
        "device_cartrom_image_interface::image_brief_type_name": method_device_cartrom_image_interface__image_brief_type_name,
        "get_cart_type": method_get_cart_type,
        "read_cart": method_read_cart,
        "read_ram": method_read_ram,
        "read_io": method_read_io,
        "write_mapper": method_write_mapper,
        "write_cart": method_write_cart,
        "write_ram": method_write_ram,
        "write_io": method_write_io,
        "is_reset_on_load": method_is_reset_on_load,
        "image_interface": method_image_interface,
        "file_extensions": method_file_extensions,
        "get_type": method_get_type,
        "get_lphaser_xoffs": method_get_lphaser_xoffs,
        "get_sms_mode": method_get_sms_mode,
        "sega8_cart_slot_device::is_reset_on_load": method_sega8_cart_slot_device__is_reset_on_load,
        "sega8_cart_slot_device::image_interface": method_sega8_cart_slot_device__image_interface,
        "sega8_cart_slot_device::file_extensions": method_sega8_cart_slot_device__file_extensions,
        "sega8_cart_slot_device::get_type": method_sega8_cart_slot_device__get_type,
        "sega8_cart_slot_device::get_lphaser_xoffs": method_sega8_cart_slot_device__get_lphaser_xoffs,
        "sega8_cart_slot_device::get_sms_mode": method_sega8_cart_slot_device__get_sms_mode,
        "sega8_card_slot_device::image_type_name": method_sega8_card_slot_device__image_type_name,
        "sega8_card_slot_device::image_brief_type_name": method_sega8_card_slot_device__image_brief_type_name,
        "sms_card_slot_device::image_interface": method_sms_card_slot_device__image_interface,
        "sms_card_slot_device::file_extensions": method_sms_card_slot_device__file_extensions
    };
    return __methodTable;
})();
definition.compiledMethodLinks = ["get_u16le", "rom_software_list_loader::instance", "strncmp"];
definition.slot.options["rom"].compiledMethods = (() => {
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
    function method_read_cart(runtime, offset) {
        const members = runtime.members;
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            return (((members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))) % ((members.m_ram).length))]) & 0xff);
        }
        if ((((offset) < (1024)) ? 1 : 0)) {
            return (((members.m_rom ?? 0)[offset]) & 0xff);
        }
        return (((members.m_rom ?? 0)[((((h_m_rom_bank_base[bank]) * (16384))) + (((offset) & (16383))))]) & 0xff);
    }
    function method_write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            (members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))) % ((members.m_ram).length))] = data;
        }
    }
    function method_write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        switch (offset) {
            case 0:
                {
                    if (((data) & (8))) {
                        if ((members.m_late_battery_enable ?? 0)) {
                            members.has_battery = ((1) ? 1 : 0);
                        }
                        members.m_ram_enabled = ((1) | 0);
                        members.m_ram_base = ((((((data) & (4))) >>> (2))) & 0xff);
                    }
                    else {
                        members.m_ram_enabled = ((0) | 0);
                    }
                    break;
                }
            case 1:
            case 2:
            case 3:
                {
                    h_m_rom_bank_base[((offset) - (1))] = ((data) % ((members.m_rom_page_count ?? 0)));
                    break;
                }
        }
    }
    function method_get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_ram_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ram = runtime.resize(members.m_ram, size));
    }
    function method_device_sega8_cart_interface__read_cart(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_device_sega8_cart_interface__set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_device_sega8_cart_interface__set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_device_sega8_cart_interface__set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_device_sega8_cart_interface__get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_device_sega8_cart_interface__get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_device_sega8_cart_interface__get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_device_sega8_cart_interface__get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_cart": method_read_cart,
        "write_cart": method_write_cart,
        "write_mapper": method_write_mapper,
        "get_lphaser_xoffs": method_get_lphaser_xoffs,
        "read_ram": method_read_ram,
        "write_ram": method_write_ram,
        "read_io": method_read_io,
        "write_io": method_write_io,
        "set_has_battery": method_set_has_battery,
        "get_has_battery": method_get_has_battery,
        "set_late_battery": method_set_late_battery,
        "get_late_battery": method_get_late_battery,
        "set_lphaser_xoffs": method_set_lphaser_xoffs,
        "set_sms_mode": method_set_sms_mode,
        "get_sms_mode": method_get_sms_mode,
        "get_rom_base": method_get_rom_base,
        "get_ram_base": method_get_ram_base,
        "get_rom_size": method_get_rom_size,
        "get_ram_size": method_get_ram_size,
        "ram_alloc": method_ram_alloc,
        "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
        "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
        "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
        "device_sega8_cart_interface::get_lphaser_xoffs": method_device_sega8_cart_interface__get_lphaser_xoffs,
        "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
        "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
        "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
        "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
        "device_sega8_cart_interface::set_has_battery": method_device_sega8_cart_interface__set_has_battery,
        "device_sega8_cart_interface::get_has_battery": method_device_sega8_cart_interface__get_has_battery,
        "device_sega8_cart_interface::set_late_battery": method_device_sega8_cart_interface__set_late_battery,
        "device_sega8_cart_interface::get_late_battery": method_device_sega8_cart_interface__get_late_battery,
        "device_sega8_cart_interface::set_lphaser_xoffs": method_device_sega8_cart_interface__set_lphaser_xoffs,
        "device_sega8_cart_interface::set_sms_mode": method_device_sega8_cart_interface__set_sms_mode,
        "device_sega8_cart_interface::get_sms_mode": method_device_sega8_cart_interface__get_sms_mode,
        "device_sega8_cart_interface::get_rom_base": method_device_sega8_cart_interface__get_rom_base,
        "device_sega8_cart_interface::get_ram_base": method_device_sega8_cart_interface__get_ram_base,
        "device_sega8_cart_interface::get_rom_size": method_device_sega8_cart_interface__get_rom_size,
        "device_sega8_cart_interface::get_ram_size": method_device_sega8_cart_interface__get_ram_size
    };
    return __methodTable;
})();
definition.slot.options["rom"].compiledStructMethods = {
    "sha1_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (20)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "md5_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (16)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc32_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) >>> 0);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 4))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) >>> 0);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 4)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) >>> 0);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%08x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%08x", (members.m_raw ?? 0)));
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "sum16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
};
definition.slot.options["codemasters"].compiledMethods = (() => {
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
    function method_read_cart(runtime, offset) {
        const members = runtime.members;
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (8192))) | 0);
        if ((((((((((bank) === (5)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            return (((members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (8192))) + (((offset) & (8191))))) % ((members.m_ram).length))]) & 0xff);
        }
        return (((members.m_rom ?? 0)[((((h_m_rom_bank_base[Math.trunc((bank) / (2))]) * (16384))) + (((offset) & (16383))))]) & 0xff);
    }
    function method_write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (8192))) | 0);
        switch (offset) {
            case 0:
                {
                    h_m_rom_bank_base[0] = ((data) % ((members.m_rom_page_count ?? 0)));
                    break;
                }
            case 16384:
                {
                    if (((data) & (128))) {
                        members.m_ram_enabled = ((1) | 0);
                        members.m_ram_base = ((((data) & (7))) & 0xff);
                    }
                    else {
                        members.m_ram_enabled = ((0) | 0);
                        h_m_rom_bank_base[1] = ((data) % ((members.m_rom_page_count ?? 0)));
                    }
                    break;
                }
            case 32768:
                {
                    h_m_rom_bank_base[2] = ((data) % ((members.m_rom_page_count ?? 0)));
                    break;
                }
        }
        if ((((((((((bank) === (5)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            (members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (8192))) + (((offset) & (8191))))) % ((members.m_ram).length))] = data;
        }
    }
    function method_write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_ram_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ram = runtime.resize(members.m_ram, size));
    }
    function method_device_sega8_cart_interface__read_cart(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_device_sega8_cart_interface__set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_device_sega8_cart_interface__set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_device_sega8_cart_interface__set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_device_sega8_cart_interface__get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_device_sega8_cart_interface__get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_device_sega8_cart_interface__get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_device_sega8_cart_interface__get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_cart": method_read_cart,
        "write_cart": method_write_cart,
        "write_mapper": method_write_mapper,
        "get_lphaser_xoffs": method_get_lphaser_xoffs,
        "read_ram": method_read_ram,
        "write_ram": method_write_ram,
        "read_io": method_read_io,
        "write_io": method_write_io,
        "set_has_battery": method_set_has_battery,
        "get_has_battery": method_get_has_battery,
        "set_late_battery": method_set_late_battery,
        "get_late_battery": method_get_late_battery,
        "set_lphaser_xoffs": method_set_lphaser_xoffs,
        "set_sms_mode": method_set_sms_mode,
        "get_sms_mode": method_get_sms_mode,
        "get_rom_base": method_get_rom_base,
        "get_ram_base": method_get_ram_base,
        "get_rom_size": method_get_rom_size,
        "get_ram_size": method_get_ram_size,
        "ram_alloc": method_ram_alloc,
        "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
        "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
        "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
        "device_sega8_cart_interface::get_lphaser_xoffs": method_device_sega8_cart_interface__get_lphaser_xoffs,
        "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
        "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
        "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
        "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
        "device_sega8_cart_interface::set_has_battery": method_device_sega8_cart_interface__set_has_battery,
        "device_sega8_cart_interface::get_has_battery": method_device_sega8_cart_interface__get_has_battery,
        "device_sega8_cart_interface::set_late_battery": method_device_sega8_cart_interface__set_late_battery,
        "device_sega8_cart_interface::get_late_battery": method_device_sega8_cart_interface__get_late_battery,
        "device_sega8_cart_interface::set_lphaser_xoffs": method_device_sega8_cart_interface__set_lphaser_xoffs,
        "device_sega8_cart_interface::set_sms_mode": method_device_sega8_cart_interface__set_sms_mode,
        "device_sega8_cart_interface::get_sms_mode": method_device_sega8_cart_interface__get_sms_mode,
        "device_sega8_cart_interface::get_rom_base": method_device_sega8_cart_interface__get_rom_base,
        "device_sega8_cart_interface::get_ram_base": method_device_sega8_cart_interface__get_ram_base,
        "device_sega8_cart_interface::get_rom_size": method_device_sega8_cart_interface__get_rom_size,
        "device_sega8_cart_interface::get_ram_size": method_device_sega8_cart_interface__get_ram_size
    };
    return __methodTable;
})();
definition.slot.options["codemasters"].compiledStructMethods = {
    "sha1_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (20)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "md5_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (16)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc32_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) >>> 0);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 4))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) >>> 0);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 4)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) >>> 0);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%08x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%08x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "sum16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
};
definition.slot.options["4pak"].compiledMethods = (() => {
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
    function method_read_cart(runtime, offset) {
        const members = runtime.members;
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        return (((members.m_rom ?? 0)[((((h_m_rom_bank_base[bank]) * (16384))) + (((offset) & (16383))))]) & 0xff);
    }
    function method_write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_reg = members.m_reg ?? 0;
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        switch (offset) {
            case 16382:
                {
                    h_m_reg[0] = data;
                    h_m_rom_bank_base[0] = ((data) % ((members.m_rom_page_count ?? 0)));
                    h_m_rom_bank_base[2] = ((((((h_m_reg[0]) & (48))) + (h_m_reg[2]))) % ((members.m_rom_page_count ?? 0)));
                    break;
                }
            case 32767:
                {
                    h_m_reg[1] = data;
                    h_m_rom_bank_base[1] = ((data) % ((members.m_rom_page_count ?? 0)));
                    break;
                }
            case 49151:
                {
                    h_m_reg[2] = data;
                    h_m_rom_bank_base[2] = ((((((h_m_reg[0]) & (48))) + (h_m_reg[2]))) % ((members.m_rom_page_count ?? 0)));
                    break;
                }
        }
    }
    function method_write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        switch (offset) {
            case 0:
                {
                    if (((data) & (8))) {
                        if ((members.m_late_battery_enable ?? 0)) {
                            members.has_battery = ((1) ? 1 : 0);
                        }
                        members.m_ram_enabled = ((1) | 0);
                        members.m_ram_base = ((((((data) & (4))) >>> (2))) & 0xff);
                    }
                    else {
                        members.m_ram_enabled = ((0) | 0);
                    }
                    break;
                }
            case 1:
            case 2:
            case 3:
                {
                    h_m_rom_bank_base[((offset) - (1))] = ((data) % ((members.m_rom_page_count ?? 0)));
                    break;
                }
        }
    }
    function method_get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_ram_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ram = runtime.resize(members.m_ram, size));
    }
    function method_device_sega8_cart_interface__read_cart(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_device_sega8_cart_interface__set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_device_sega8_cart_interface__set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_device_sega8_cart_interface__set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_device_sega8_cart_interface__get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_device_sega8_cart_interface__get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_device_sega8_cart_interface__get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_device_sega8_cart_interface__get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_sega8_rom_device__read_cart(runtime, offset) {
        const members = runtime.members;
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            return (((members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))) % ((members.m_ram).length))]) & 0xff);
        }
        if ((((offset) < (1024)) ? 1 : 0)) {
            return (((members.m_rom ?? 0)[offset]) & 0xff);
        }
        return (((members.m_rom ?? 0)[((((h_m_rom_bank_base[bank]) * (16384))) + (((offset) & (16383))))]) & 0xff);
    }
    function method_sega8_rom_device__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            (members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))) % ((members.m_ram).length))] = data;
        }
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_cart": method_read_cart,
        "write_cart": method_write_cart,
        "write_mapper": method_write_mapper,
        "get_lphaser_xoffs": method_get_lphaser_xoffs,
        "read_ram": method_read_ram,
        "write_ram": method_write_ram,
        "read_io": method_read_io,
        "write_io": method_write_io,
        "set_has_battery": method_set_has_battery,
        "get_has_battery": method_get_has_battery,
        "set_late_battery": method_set_late_battery,
        "get_late_battery": method_get_late_battery,
        "set_lphaser_xoffs": method_set_lphaser_xoffs,
        "set_sms_mode": method_set_sms_mode,
        "get_sms_mode": method_get_sms_mode,
        "get_rom_base": method_get_rom_base,
        "get_ram_base": method_get_ram_base,
        "get_rom_size": method_get_rom_size,
        "get_ram_size": method_get_ram_size,
        "ram_alloc": method_ram_alloc,
        "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
        "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
        "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
        "device_sega8_cart_interface::get_lphaser_xoffs": method_device_sega8_cart_interface__get_lphaser_xoffs,
        "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
        "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
        "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
        "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
        "device_sega8_cart_interface::set_has_battery": method_device_sega8_cart_interface__set_has_battery,
        "device_sega8_cart_interface::get_has_battery": method_device_sega8_cart_interface__get_has_battery,
        "device_sega8_cart_interface::set_late_battery": method_device_sega8_cart_interface__set_late_battery,
        "device_sega8_cart_interface::get_late_battery": method_device_sega8_cart_interface__get_late_battery,
        "device_sega8_cart_interface::set_lphaser_xoffs": method_device_sega8_cart_interface__set_lphaser_xoffs,
        "device_sega8_cart_interface::set_sms_mode": method_device_sega8_cart_interface__set_sms_mode,
        "device_sega8_cart_interface::get_sms_mode": method_device_sega8_cart_interface__get_sms_mode,
        "device_sega8_cart_interface::get_rom_base": method_device_sega8_cart_interface__get_rom_base,
        "device_sega8_cart_interface::get_ram_base": method_device_sega8_cart_interface__get_ram_base,
        "device_sega8_cart_interface::get_rom_size": method_device_sega8_cart_interface__get_rom_size,
        "device_sega8_cart_interface::get_ram_size": method_device_sega8_cart_interface__get_ram_size,
        "sega8_rom_device::read_cart": method_sega8_rom_device__read_cart,
        "sega8_rom_device::write_cart": method_sega8_rom_device__write_cart
    };
    return __methodTable;
})();
definition.slot.options["4pak"].compiledStructMethods = {
    "sha1_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (20)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "md5_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (16)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc32_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) >>> 0);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 4))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) >>> 0);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 4)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) >>> 0);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%08x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%08x", (members.m_raw ?? 0)));
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "sum16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
};
definition.slot.options["zemina"].compiledMethods = (() => {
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
    function method_read_cart(runtime, offset) {
        const members = runtime.members;
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (8192))) | 0);
        if ((((((((((bank) >= (4)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            return (((members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (8192))) + (((offset) & (8191))))) % ((members.m_ram).length))]) & 0xff);
        }
        return (((members.m_rom ?? 0)[((((h_m_rom_bank_base[bank]) * (8192))) + (((offset) & (8191))))]) & 0xff);
    }
    function method_write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (8192))) | 0);
        if ((((((((((bank) >= (4)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            (members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (8192))) + (((offset) & (8191))))) % ((members.m_ram).length))] = data;
        }
        if ((((offset) < (4)) ? 1 : 0)) {
            switch (((offset) & (3))) {
                case 0:
                    {
                        h_m_rom_bank_base[4] = ((data) % ((((members.m_rom_page_count ?? 0)) * (2))));
                        break;
                    }
                case 1:
                    {
                        h_m_rom_bank_base[5] = ((data) % ((((members.m_rom_page_count ?? 0)) * (2))));
                        break;
                    }
                case 2:
                    {
                        h_m_rom_bank_base[2] = ((data) % ((((members.m_rom_page_count ?? 0)) * (2))));
                        break;
                    }
                case 3:
                    {
                        h_m_rom_bank_base[3] = ((data) % ((((members.m_rom_page_count ?? 0)) * (2))));
                        break;
                    }
            }
        }
    }
    function method_write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_ram_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ram = runtime.resize(members.m_ram, size));
    }
    function method_device_sega8_cart_interface__read_cart(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_device_sega8_cart_interface__set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_device_sega8_cart_interface__set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_device_sega8_cart_interface__set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_device_sega8_cart_interface__get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_device_sega8_cart_interface__get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_device_sega8_cart_interface__get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_device_sega8_cart_interface__get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_cart": method_read_cart,
        "write_cart": method_write_cart,
        "write_mapper": method_write_mapper,
        "get_lphaser_xoffs": method_get_lphaser_xoffs,
        "read_ram": method_read_ram,
        "write_ram": method_write_ram,
        "read_io": method_read_io,
        "write_io": method_write_io,
        "set_has_battery": method_set_has_battery,
        "get_has_battery": method_get_has_battery,
        "set_late_battery": method_set_late_battery,
        "get_late_battery": method_get_late_battery,
        "set_lphaser_xoffs": method_set_lphaser_xoffs,
        "set_sms_mode": method_set_sms_mode,
        "get_sms_mode": method_get_sms_mode,
        "get_rom_base": method_get_rom_base,
        "get_ram_base": method_get_ram_base,
        "get_rom_size": method_get_rom_size,
        "get_ram_size": method_get_ram_size,
        "ram_alloc": method_ram_alloc,
        "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
        "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
        "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
        "device_sega8_cart_interface::get_lphaser_xoffs": method_device_sega8_cart_interface__get_lphaser_xoffs,
        "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
        "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
        "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
        "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
        "device_sega8_cart_interface::set_has_battery": method_device_sega8_cart_interface__set_has_battery,
        "device_sega8_cart_interface::get_has_battery": method_device_sega8_cart_interface__get_has_battery,
        "device_sega8_cart_interface::set_late_battery": method_device_sega8_cart_interface__set_late_battery,
        "device_sega8_cart_interface::get_late_battery": method_device_sega8_cart_interface__get_late_battery,
        "device_sega8_cart_interface::set_lphaser_xoffs": method_device_sega8_cart_interface__set_lphaser_xoffs,
        "device_sega8_cart_interface::set_sms_mode": method_device_sega8_cart_interface__set_sms_mode,
        "device_sega8_cart_interface::get_sms_mode": method_device_sega8_cart_interface__get_sms_mode,
        "device_sega8_cart_interface::get_rom_base": method_device_sega8_cart_interface__get_rom_base,
        "device_sega8_cart_interface::get_ram_base": method_device_sega8_cart_interface__get_ram_base,
        "device_sega8_cart_interface::get_rom_size": method_device_sega8_cart_interface__get_rom_size,
        "device_sega8_cart_interface::get_ram_size": method_device_sega8_cart_interface__get_ram_size
    };
    return __methodTable;
})();
definition.slot.options["zemina"].compiledStructMethods = {
    "sha1_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (20)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "md5_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (16)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc32_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) >>> 0);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 4))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) >>> 0);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 4)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) >>> 0);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%08x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%08x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "sum16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
};
definition.slot.options["nemesis"].compiledMethods = (() => {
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
    function method_read_cart(runtime, offset) {
        const members = runtime.members;
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (8192))) | 0);
        if ((((((((((bank) >= (4)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            return (((members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (8192))) + (((offset) & (8191))))) % ((members.m_ram).length))]) & 0xff);
        }
        return (((members.m_rom ?? 0)[((((h_m_rom_bank_base[bank]) * (8192))) + (((offset) & (8191))))]) & 0xff);
    }
    function method_write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (8192))) | 0);
        if ((((((((((bank) >= (4)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            (members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (8192))) + (((offset) & (8191))))) % ((members.m_ram).length))] = data;
        }
        if ((((offset) < (4)) ? 1 : 0)) {
            switch (((offset) & (3))) {
                case 0:
                    {
                        h_m_rom_bank_base[4] = ((data) % ((((members.m_rom_page_count ?? 0)) * (2))));
                        break;
                    }
                case 1:
                    {
                        h_m_rom_bank_base[5] = ((data) % ((((members.m_rom_page_count ?? 0)) * (2))));
                        break;
                    }
                case 2:
                    {
                        h_m_rom_bank_base[2] = ((data) % ((((members.m_rom_page_count ?? 0)) * (2))));
                        break;
                    }
                case 3:
                    {
                        h_m_rom_bank_base[3] = ((data) % ((((members.m_rom_page_count ?? 0)) * (2))));
                        break;
                    }
            }
        }
    }
    function method_write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_ram_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ram = runtime.resize(members.m_ram, size));
    }
    function method_device_sega8_cart_interface__read_cart(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_device_sega8_cart_interface__set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_device_sega8_cart_interface__set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_device_sega8_cart_interface__set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_device_sega8_cart_interface__get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_device_sega8_cart_interface__get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_device_sega8_cart_interface__get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_device_sega8_cart_interface__get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_cart": method_read_cart,
        "write_cart": method_write_cart,
        "write_mapper": method_write_mapper,
        "get_lphaser_xoffs": method_get_lphaser_xoffs,
        "read_ram": method_read_ram,
        "write_ram": method_write_ram,
        "read_io": method_read_io,
        "write_io": method_write_io,
        "set_has_battery": method_set_has_battery,
        "get_has_battery": method_get_has_battery,
        "set_late_battery": method_set_late_battery,
        "get_late_battery": method_get_late_battery,
        "set_lphaser_xoffs": method_set_lphaser_xoffs,
        "set_sms_mode": method_set_sms_mode,
        "get_sms_mode": method_get_sms_mode,
        "get_rom_base": method_get_rom_base,
        "get_ram_base": method_get_ram_base,
        "get_rom_size": method_get_rom_size,
        "get_ram_size": method_get_ram_size,
        "ram_alloc": method_ram_alloc,
        "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
        "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
        "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
        "device_sega8_cart_interface::get_lphaser_xoffs": method_device_sega8_cart_interface__get_lphaser_xoffs,
        "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
        "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
        "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
        "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
        "device_sega8_cart_interface::set_has_battery": method_device_sega8_cart_interface__set_has_battery,
        "device_sega8_cart_interface::get_has_battery": method_device_sega8_cart_interface__get_has_battery,
        "device_sega8_cart_interface::set_late_battery": method_device_sega8_cart_interface__set_late_battery,
        "device_sega8_cart_interface::get_late_battery": method_device_sega8_cart_interface__get_late_battery,
        "device_sega8_cart_interface::set_lphaser_xoffs": method_device_sega8_cart_interface__set_lphaser_xoffs,
        "device_sega8_cart_interface::set_sms_mode": method_device_sega8_cart_interface__set_sms_mode,
        "device_sega8_cart_interface::get_sms_mode": method_device_sega8_cart_interface__get_sms_mode,
        "device_sega8_cart_interface::get_rom_base": method_device_sega8_cart_interface__get_rom_base,
        "device_sega8_cart_interface::get_ram_base": method_device_sega8_cart_interface__get_ram_base,
        "device_sega8_cart_interface::get_rom_size": method_device_sega8_cart_interface__get_rom_size,
        "device_sega8_cart_interface::get_ram_size": method_device_sega8_cart_interface__get_ram_size
    };
    return __methodTable;
})();
definition.slot.options["nemesis"].compiledStructMethods = {
    "sha1_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (20)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "md5_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (16)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc32_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) >>> 0);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 4))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) >>> 0);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 4)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) >>> 0);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%08x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%08x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "sum16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
};
definition.slot.options["janggun"].compiledMethods = (() => {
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
    function method_read_cart(runtime, offset) {
        const members = runtime.members;
        let __t0;
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (8192))) | 0);
        if ((((h_m_rom_bank_base[bank]) < (128)) ? 1 : 0)) {
            return (((members.m_rom ?? 0)[((((((h_m_rom_bank_base[bank]) & (63))) * (8192))) + (((offset) & (8191))))]) & 0xff);
        }
        else {
            return (((__t0 = (members.m_rom ?? 0)[((((((h_m_rom_bank_base[bank]) & (63))) * (8192))) + (((offset) & (8191))))], (((__t0) >>> (0)) & 1) << 7 | (((__t0) >>> (1)) & 1) << 6 | (((__t0) >>> (2)) & 1) << 5 | (((__t0) >>> (3)) & 1) << 4 | (((__t0) >>> (4)) & 1) << 3 | (((__t0) >>> (5)) & 1) << 2 | (((__t0) >>> (6)) & 1) << 1 | (((__t0) >>> (7)) & 1) << 0)) & 0xff);
        }
    }
    function method_write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        switch (offset) {
            case 16384:
                {
                    h_m_rom_bank_base[2] = data;
                    break;
                }
            case 24576:
                {
                    h_m_rom_bank_base[3] = data;
                    break;
                }
            case 32768:
                {
                    h_m_rom_bank_base[4] = data;
                    break;
                }
            case 40960:
                {
                    h_m_rom_bank_base[5] = data;
                    break;
                }
        }
    }
    function method_write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        switch (offset) {
            case 0:
                {
                    break;
                }
            case 1:
            case 2:
            case 3:
                {
                    h_m_rom_bank_base[((((offset) - (1))) * (2))] = ((((data) % ((members.m_rom_page_count ?? 0)))) * (2));
                    h_m_rom_bank_base[((((((offset) - (1))) * (2))) + (1))] = ((((((data) % ((members.m_rom_page_count ?? 0)))) * (2))) + (1));
                    break;
                }
        }
    }
    function method_get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_ram_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ram = runtime.resize(members.m_ram, size));
    }
    function method_device_sega8_cart_interface__read_cart(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_device_sega8_cart_interface__set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_device_sega8_cart_interface__set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_device_sega8_cart_interface__set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_device_sega8_cart_interface__get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_device_sega8_cart_interface__get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_device_sega8_cart_interface__get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_device_sega8_cart_interface__get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_cart": method_read_cart,
        "write_cart": method_write_cart,
        "write_mapper": method_write_mapper,
        "get_lphaser_xoffs": method_get_lphaser_xoffs,
        "read_ram": method_read_ram,
        "write_ram": method_write_ram,
        "read_io": method_read_io,
        "write_io": method_write_io,
        "set_has_battery": method_set_has_battery,
        "get_has_battery": method_get_has_battery,
        "set_late_battery": method_set_late_battery,
        "get_late_battery": method_get_late_battery,
        "set_lphaser_xoffs": method_set_lphaser_xoffs,
        "set_sms_mode": method_set_sms_mode,
        "get_sms_mode": method_get_sms_mode,
        "get_rom_base": method_get_rom_base,
        "get_ram_base": method_get_ram_base,
        "get_rom_size": method_get_rom_size,
        "get_ram_size": method_get_ram_size,
        "ram_alloc": method_ram_alloc,
        "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
        "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
        "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
        "device_sega8_cart_interface::get_lphaser_xoffs": method_device_sega8_cart_interface__get_lphaser_xoffs,
        "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
        "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
        "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
        "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
        "device_sega8_cart_interface::set_has_battery": method_device_sega8_cart_interface__set_has_battery,
        "device_sega8_cart_interface::get_has_battery": method_device_sega8_cart_interface__get_has_battery,
        "device_sega8_cart_interface::set_late_battery": method_device_sega8_cart_interface__set_late_battery,
        "device_sega8_cart_interface::get_late_battery": method_device_sega8_cart_interface__get_late_battery,
        "device_sega8_cart_interface::set_lphaser_xoffs": method_device_sega8_cart_interface__set_lphaser_xoffs,
        "device_sega8_cart_interface::set_sms_mode": method_device_sega8_cart_interface__set_sms_mode,
        "device_sega8_cart_interface::get_sms_mode": method_device_sega8_cart_interface__get_sms_mode,
        "device_sega8_cart_interface::get_rom_base": method_device_sega8_cart_interface__get_rom_base,
        "device_sega8_cart_interface::get_ram_base": method_device_sega8_cart_interface__get_ram_base,
        "device_sega8_cart_interface::get_rom_size": method_device_sega8_cart_interface__get_rom_size,
        "device_sega8_cart_interface::get_ram_size": method_device_sega8_cart_interface__get_ram_size
    };
    return __methodTable;
})();
definition.slot.options["janggun"].compiledStructMethods = {
    "sha1_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (20)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "md5_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (16)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc32_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) >>> 0);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 4))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) >>> 0);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 4)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) >>> 0);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%08x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%08x", (members.m_raw ?? 0)));
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "sum16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
};
definition.slot.options["hicom"].compiledMethods = (() => {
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
    function method_read_cart(runtime, offset) {
        const members = runtime.members;
        if ((((offset) >= (32768)) ? 1 : 0)) {
            return (((members.m_rom ?? 0)[((offset) & (16383))]) & 0xff);
        }
        return (((members.m_rom ?? 0)[(((((members.m_rom_bank_base__sega8_hicom_device ?? 0)) * (32768))) + (offset))]) & 0xff);
    }
    function method_write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        if ((((offset) === (3)) ? 1 : 0)) {
            members.m_rom_bank_base__sega8_hicom_device = ((((data) % ((((members.m_rom_page_count ?? 0)) << (1))))) & 0xff);
        }
    }
    function method_get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_ram_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ram = runtime.resize(members.m_ram, size));
    }
    function method_device_sega8_cart_interface__read_cart(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_device_sega8_cart_interface__set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_device_sega8_cart_interface__set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_device_sega8_cart_interface__set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_device_sega8_cart_interface__get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_device_sega8_cart_interface__get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_device_sega8_cart_interface__get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_device_sega8_cart_interface__get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_sega8_rom_device__read_cart(runtime, offset) {
        const members = runtime.members;
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            return (((members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))) % ((members.m_ram).length))]) & 0xff);
        }
        if ((((offset) < (1024)) ? 1 : 0)) {
            return (((members.m_rom ?? 0)[offset]) & 0xff);
        }
        return (((members.m_rom ?? 0)[((((h_m_rom_bank_base[bank]) * (16384))) + (((offset) & (16383))))]) & 0xff);
    }
    function method_sega8_rom_device__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        switch (offset) {
            case 0:
                {
                    if (((data) & (8))) {
                        if ((members.m_late_battery_enable ?? 0)) {
                            members.has_battery = ((1) ? 1 : 0);
                        }
                        members.m_ram_enabled = ((1) | 0);
                        members.m_ram_base = ((((((data) & (4))) >>> (2))) & 0xff);
                    }
                    else {
                        members.m_ram_enabled = ((0) | 0);
                    }
                    break;
                }
            case 1:
            case 2:
            case 3:
                {
                    h_m_rom_bank_base[((offset) - (1))] = ((data) % ((members.m_rom_page_count ?? 0)));
                    break;
                }
        }
    }
    function method_sega8_rom_device__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            (members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))) % ((members.m_ram).length))] = data;
        }
    }
    function method_sega8_hicom_device__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_cart": method_read_cart,
        "write_cart": method_write_cart,
        "write_mapper": method_write_mapper,
        "get_lphaser_xoffs": method_get_lphaser_xoffs,
        "read_ram": method_read_ram,
        "write_ram": method_write_ram,
        "read_io": method_read_io,
        "write_io": method_write_io,
        "set_has_battery": method_set_has_battery,
        "get_has_battery": method_get_has_battery,
        "set_late_battery": method_set_late_battery,
        "get_late_battery": method_get_late_battery,
        "set_lphaser_xoffs": method_set_lphaser_xoffs,
        "set_sms_mode": method_set_sms_mode,
        "get_sms_mode": method_get_sms_mode,
        "get_rom_base": method_get_rom_base,
        "get_ram_base": method_get_ram_base,
        "get_rom_size": method_get_rom_size,
        "get_ram_size": method_get_ram_size,
        "ram_alloc": method_ram_alloc,
        "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
        "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
        "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
        "device_sega8_cart_interface::get_lphaser_xoffs": method_device_sega8_cart_interface__get_lphaser_xoffs,
        "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
        "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
        "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
        "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
        "device_sega8_cart_interface::set_has_battery": method_device_sega8_cart_interface__set_has_battery,
        "device_sega8_cart_interface::get_has_battery": method_device_sega8_cart_interface__get_has_battery,
        "device_sega8_cart_interface::set_late_battery": method_device_sega8_cart_interface__set_late_battery,
        "device_sega8_cart_interface::get_late_battery": method_device_sega8_cart_interface__get_late_battery,
        "device_sega8_cart_interface::set_lphaser_xoffs": method_device_sega8_cart_interface__set_lphaser_xoffs,
        "device_sega8_cart_interface::set_sms_mode": method_device_sega8_cart_interface__set_sms_mode,
        "device_sega8_cart_interface::get_sms_mode": method_device_sega8_cart_interface__get_sms_mode,
        "device_sega8_cart_interface::get_rom_base": method_device_sega8_cart_interface__get_rom_base,
        "device_sega8_cart_interface::get_ram_base": method_device_sega8_cart_interface__get_ram_base,
        "device_sega8_cart_interface::get_rom_size": method_device_sega8_cart_interface__get_rom_size,
        "device_sega8_cart_interface::get_ram_size": method_device_sega8_cart_interface__get_ram_size,
        "sega8_rom_device::read_cart": method_sega8_rom_device__read_cart,
        "sega8_rom_device::write_mapper": method_sega8_rom_device__write_mapper,
        "sega8_rom_device::write_cart": method_sega8_rom_device__write_cart,
        "sega8_hicom_device::write_cart": method_sega8_hicom_device__write_cart
    };
    return __methodTable;
})();
definition.slot.options["hicom"].compiledStructMethods = {
    "sha1_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (20)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_hicom_device__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_cart": method_write_cart,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_hicom_device::write_cart": method_sega8_hicom_device__write_cart
        };
        return __methodTable;
    })(),
    "md5_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (16)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_hicom_device__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_cart": method_write_cart,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_hicom_device::write_cart": method_sega8_hicom_device__write_cart
        };
        return __methodTable;
    })(),
    "crc32_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) >>> 0);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 4))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) >>> 0);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 4)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) >>> 0);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%08x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%08x", (members.m_raw ?? 0)));
        }
        function method_write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_hicom_device__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_cart": method_write_cart,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_hicom_device::write_cart": method_sega8_hicom_device__write_cart
        };
        return __methodTable;
    })(),
    "crc16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_hicom_device__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_cart": method_write_cart,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_hicom_device::write_cart": method_sega8_hicom_device__write_cart
        };
        return __methodTable;
    })(),
    "sum16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_hicom_device__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_cart": method_write_cart,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_hicom_device::write_cart": method_sega8_hicom_device__write_cart
        };
        return __methodTable;
    })(),
};
definition.slot.options["korean"].compiledMethods = (() => {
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
    function method_read_cart(runtime, offset) {
        const members = runtime.members;
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            return (((members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))) % ((members.m_ram).length))]) & 0xff);
        }
        if ((((offset) < (1024)) ? 1 : 0)) {
            return (((members.m_rom ?? 0)[offset]) & 0xff);
        }
        return (((members.m_rom ?? 0)[((((h_m_rom_bank_base[bank]) * (16384))) + (((offset) & (16383))))]) & 0xff);
    }
    function method_write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            (members.m_ram ?? 0)[(((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))] = data;
        }
        if ((((offset) === (40960)) ? 1 : 0)) {
            h_m_rom_bank_base[2] = ((data) % ((members.m_rom_page_count ?? 0)));
        }
    }
    function method_write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_ram_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ram = runtime.resize(members.m_ram, size));
    }
    function method_device_sega8_cart_interface__read_cart(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_device_sega8_cart_interface__set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_device_sega8_cart_interface__set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_device_sega8_cart_interface__set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_device_sega8_cart_interface__get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_device_sega8_cart_interface__get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_device_sega8_cart_interface__get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_device_sega8_cart_interface__get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_sega8_rom_device__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            (members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))) % ((members.m_ram).length))] = data;
        }
    }
    function method_sega8_rom_device__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        switch (offset) {
            case 0:
                {
                    if (((data) & (8))) {
                        if ((members.m_late_battery_enable ?? 0)) {
                            members.has_battery = ((1) ? 1 : 0);
                        }
                        members.m_ram_enabled = ((1) | 0);
                        members.m_ram_base = ((((((data) & (4))) >>> (2))) & 0xff);
                    }
                    else {
                        members.m_ram_enabled = ((0) | 0);
                    }
                    break;
                }
            case 1:
            case 2:
            case 3:
                {
                    h_m_rom_bank_base[((offset) - (1))] = ((data) % ((members.m_rom_page_count ?? 0)));
                    break;
                }
        }
    }
    function method_sega8_korean_device__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_cart": method_read_cart,
        "write_cart": method_write_cart,
        "write_mapper": method_write_mapper,
        "get_lphaser_xoffs": method_get_lphaser_xoffs,
        "read_ram": method_read_ram,
        "write_ram": method_write_ram,
        "read_io": method_read_io,
        "write_io": method_write_io,
        "set_has_battery": method_set_has_battery,
        "get_has_battery": method_get_has_battery,
        "set_late_battery": method_set_late_battery,
        "get_late_battery": method_get_late_battery,
        "set_lphaser_xoffs": method_set_lphaser_xoffs,
        "set_sms_mode": method_set_sms_mode,
        "get_sms_mode": method_get_sms_mode,
        "get_rom_base": method_get_rom_base,
        "get_ram_base": method_get_ram_base,
        "get_rom_size": method_get_rom_size,
        "get_ram_size": method_get_ram_size,
        "ram_alloc": method_ram_alloc,
        "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
        "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
        "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
        "device_sega8_cart_interface::get_lphaser_xoffs": method_device_sega8_cart_interface__get_lphaser_xoffs,
        "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
        "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
        "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
        "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
        "device_sega8_cart_interface::set_has_battery": method_device_sega8_cart_interface__set_has_battery,
        "device_sega8_cart_interface::get_has_battery": method_device_sega8_cart_interface__get_has_battery,
        "device_sega8_cart_interface::set_late_battery": method_device_sega8_cart_interface__set_late_battery,
        "device_sega8_cart_interface::get_late_battery": method_device_sega8_cart_interface__get_late_battery,
        "device_sega8_cart_interface::set_lphaser_xoffs": method_device_sega8_cart_interface__set_lphaser_xoffs,
        "device_sega8_cart_interface::set_sms_mode": method_device_sega8_cart_interface__set_sms_mode,
        "device_sega8_cart_interface::get_sms_mode": method_device_sega8_cart_interface__get_sms_mode,
        "device_sega8_cart_interface::get_rom_base": method_device_sega8_cart_interface__get_rom_base,
        "device_sega8_cart_interface::get_ram_base": method_device_sega8_cart_interface__get_ram_base,
        "device_sega8_cart_interface::get_rom_size": method_device_sega8_cart_interface__get_rom_size,
        "device_sega8_cart_interface::get_ram_size": method_device_sega8_cart_interface__get_ram_size,
        "sega8_rom_device::write_cart": method_sega8_rom_device__write_cart,
        "sega8_rom_device::write_mapper": method_sega8_rom_device__write_mapper,
        "sega8_korean_device::write_mapper": method_sega8_korean_device__write_mapper
    };
    return __methodTable;
})();
definition.slot.options["korean"].compiledStructMethods = {
    "sha1_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (20)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_korean_device__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_korean_device::write_mapper": method_sega8_korean_device__write_mapper
        };
        return __methodTable;
    })(),
    "md5_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (16)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_korean_device__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_korean_device::write_mapper": method_sega8_korean_device__write_mapper
        };
        return __methodTable;
    })(),
    "crc32_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) >>> 0);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 4))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) >>> 0);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 4)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) >>> 0);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%08x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%08x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_korean_device__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_korean_device::write_mapper": method_sega8_korean_device__write_mapper
        };
        return __methodTable;
    })(),
    "crc16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_korean_device__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_korean_device::write_mapper": method_sega8_korean_device__write_mapper
        };
        return __methodTable;
    })(),
    "sum16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_korean_device__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_korean_device::write_mapper": method_sega8_korean_device__write_mapper
        };
        return __methodTable;
    })(),
};
definition.slot.options["korean_188in1"].compiledMethods = (() => {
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
    function method_read_cart(runtime, offset) {
        const members = runtime.members;
        if ((((offset) < (16384)) ? 1 : 0)) {
            return (((members.m_rom ?? 0)[offset]) & 0xff);
        }
        else {
            let bank = (((((members.m_rom_bank_base__sega8_korean_188_device ?? 0)) ^ (31))) | 0);
            bank = ((((bank) % ((((members.m_rom_page_count ?? 0)) * (2))))) | 0);
            return (((members.m_rom ?? 0)[((((((bank) * (8192))) + (offset))) - (16384))]) & 0xff);
        }
    }
    function method_write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        if ((((((offset) & (24576))) === (8192)) ? 1 : 0)) {
            members.m_rom_bank_base__sega8_korean_188_device = ((data) & 0xff);
        }
    }
    function method_write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        switch (offset) {
            case 0:
                {
                    if (((data) & (8))) {
                        if ((members.m_late_battery_enable ?? 0)) {
                            members.has_battery = ((1) ? 1 : 0);
                        }
                        members.m_ram_enabled = ((1) | 0);
                        members.m_ram_base = ((((((data) & (4))) >>> (2))) & 0xff);
                    }
                    else {
                        members.m_ram_enabled = ((0) | 0);
                    }
                    break;
                }
            case 1:
            case 2:
            case 3:
                {
                    h_m_rom_bank_base[((offset) - (1))] = ((data) % ((members.m_rom_page_count ?? 0)));
                    break;
                }
        }
    }
    function method_get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_ram_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ram = runtime.resize(members.m_ram, size));
    }
    function method_device_sega8_cart_interface__read_cart(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_device_sega8_cart_interface__set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_device_sega8_cart_interface__set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_device_sega8_cart_interface__set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_device_sega8_cart_interface__get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_device_sega8_cart_interface__get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_device_sega8_cart_interface__get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_device_sega8_cart_interface__get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_sega8_rom_device__read_cart(runtime, offset) {
        const members = runtime.members;
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            return (((members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))) % ((members.m_ram).length))]) & 0xff);
        }
        if ((((offset) < (1024)) ? 1 : 0)) {
            return (((members.m_rom ?? 0)[offset]) & 0xff);
        }
        return (((members.m_rom ?? 0)[((((h_m_rom_bank_base[bank]) * (16384))) + (((offset) & (16383))))]) & 0xff);
    }
    function method_sega8_rom_device__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            (members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))) % ((members.m_ram).length))] = data;
        }
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_cart": method_read_cart,
        "write_cart": method_write_cart,
        "write_mapper": method_write_mapper,
        "get_lphaser_xoffs": method_get_lphaser_xoffs,
        "read_ram": method_read_ram,
        "write_ram": method_write_ram,
        "read_io": method_read_io,
        "write_io": method_write_io,
        "set_has_battery": method_set_has_battery,
        "get_has_battery": method_get_has_battery,
        "set_late_battery": method_set_late_battery,
        "get_late_battery": method_get_late_battery,
        "set_lphaser_xoffs": method_set_lphaser_xoffs,
        "set_sms_mode": method_set_sms_mode,
        "get_sms_mode": method_get_sms_mode,
        "get_rom_base": method_get_rom_base,
        "get_ram_base": method_get_ram_base,
        "get_rom_size": method_get_rom_size,
        "get_ram_size": method_get_ram_size,
        "ram_alloc": method_ram_alloc,
        "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
        "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
        "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
        "device_sega8_cart_interface::get_lphaser_xoffs": method_device_sega8_cart_interface__get_lphaser_xoffs,
        "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
        "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
        "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
        "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
        "device_sega8_cart_interface::set_has_battery": method_device_sega8_cart_interface__set_has_battery,
        "device_sega8_cart_interface::get_has_battery": method_device_sega8_cart_interface__get_has_battery,
        "device_sega8_cart_interface::set_late_battery": method_device_sega8_cart_interface__set_late_battery,
        "device_sega8_cart_interface::get_late_battery": method_device_sega8_cart_interface__get_late_battery,
        "device_sega8_cart_interface::set_lphaser_xoffs": method_device_sega8_cart_interface__set_lphaser_xoffs,
        "device_sega8_cart_interface::set_sms_mode": method_device_sega8_cart_interface__set_sms_mode,
        "device_sega8_cart_interface::get_sms_mode": method_device_sega8_cart_interface__get_sms_mode,
        "device_sega8_cart_interface::get_rom_base": method_device_sega8_cart_interface__get_rom_base,
        "device_sega8_cart_interface::get_ram_base": method_device_sega8_cart_interface__get_ram_base,
        "device_sega8_cart_interface::get_rom_size": method_device_sega8_cart_interface__get_rom_size,
        "device_sega8_cart_interface::get_ram_size": method_device_sega8_cart_interface__get_ram_size,
        "sega8_rom_device::read_cart": method_sega8_rom_device__read_cart,
        "sega8_rom_device::write_cart": method_sega8_rom_device__write_cart
    };
    return __methodTable;
})();
definition.slot.options["korean_188in1"].compiledStructMethods = {
    "sha1_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (20)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "md5_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (16)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc32_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) >>> 0);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 4))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) >>> 0);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 4)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) >>> 0);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%08x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%08x", (members.m_raw ?? 0)));
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "crc16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
    "sum16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io
        };
        return __methodTable;
    })(),
};
definition.slot.options["korean_nb"].compiledMethods = (() => {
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
    function method_read_cart(runtime, offset) {
        const members = runtime.members;
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            return (((members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))) % ((members.m_ram).length))]) & 0xff);
        }
        if ((((offset) < (1024)) ? 1 : 0)) {
            return (((members.m_rom ?? 0)[offset]) & 0xff);
        }
        return (((members.m_rom ?? 0)[((((h_m_rom_bank_base[bank]) * (16384))) + (((offset) & (16383))))]) & 0xff);
    }
    function method_write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        let bank = ((Math.trunc((offset) / (16384))) | 0);
        if ((((((((((bank) === (2)) ? 1 : 0)) && (((((members.m_ram).length === 0 ? 1 : 0)) ? 0 : 1))) ? 1 : 0)) && ((members.m_ram_enabled ?? 0))) ? 1 : 0)) {
            (members.m_ram ?? 0)[(((((((members.m_ram_base ?? 0)) * (16384))) + (((offset) & (16383))))) % ((members.m_ram).length))] = data;
        }
    }
    function method_write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_ram_alloc(runtime, size) {
        const members = runtime.members;
        (members.m_ram = runtime.resize(members.m_ram, size));
    }
    function method_device_sega8_cart_interface__read_cart(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__get_lphaser_xoffs(runtime) {
        const members = runtime.members;
        return (((members.m_lphaser_xoffs ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__read_ram(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__read_io(runtime, offset) {
        const members = runtime.members;
        return ((255) & 0xff);
    }
    function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    function method_device_sega8_cart_interface__set_has_battery(runtime, val) {
        const members = runtime.members;
        members.has_battery = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_has_battery(runtime) {
        const members = runtime.members;
        return (members.has_battery ?? 0);
    }
    function method_device_sega8_cart_interface__set_late_battery(runtime, val) {
        const members = runtime.members;
        members.m_late_battery_enable = ((val) ? 1 : 0);
    }
    function method_device_sega8_cart_interface__get_late_battery(runtime) {
        const members = runtime.members;
        return (members.m_late_battery_enable ?? 0);
    }
    function method_device_sega8_cart_interface__set_lphaser_xoffs(runtime, val) {
        const members = runtime.members;
        members.m_lphaser_xoffs = ((val) | 0);
    }
    function method_device_sega8_cart_interface__set_sms_mode(runtime, val) {
        const members = runtime.members;
        members.m_sms_mode = ((val) | 0);
    }
    function method_device_sega8_cart_interface__get_sms_mode(runtime) {
        const members = runtime.members;
        return (((members.m_sms_mode ?? 0)) | 0);
    }
    function method_device_sega8_cart_interface__get_rom_base(runtime) {
        const members = runtime.members;
        return (members.m_rom ?? 0);
    }
    function method_device_sega8_cart_interface__get_ram_base(runtime) {
        const members = runtime.members;
        return ({ generatedPointer: true, source: (members.m_ram ?? 0), offset: 0 });
    }
    function method_device_sega8_cart_interface__get_rom_size(runtime) {
        const members = runtime.members;
        return (((members.m_rom_size ?? 0)) >>> 0);
    }
    function method_device_sega8_cart_interface__get_ram_size(runtime) {
        const members = runtime.members;
        return (((members.m_ram).length) >>> 0);
    }
    function method_sega8_rom_device__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
        const h_m_rom_bank_base = members.m_rom_bank_base ?? 0;
        switch (offset) {
            case 0:
                {
                    if (((data) & (8))) {
                        if ((members.m_late_battery_enable ?? 0)) {
                            members.has_battery = ((1) ? 1 : 0);
                        }
                        members.m_ram_enabled = ((1) | 0);
                        members.m_ram_base = ((((((data) & (4))) >>> (2))) & 0xff);
                    }
                    else {
                        members.m_ram_enabled = ((0) | 0);
                    }
                    break;
                }
            case 1:
            case 2:
            case 3:
                {
                    h_m_rom_bank_base[((offset) - (1))] = ((data) % ((members.m_rom_page_count ?? 0)));
                    break;
                }
        }
    }
    function method_sega8_korean_nb_device__write_mapper(runtime, offset, data) {
        const members = runtime.members;
        data = ((data) & 0xff);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "read_cart": method_read_cart,
        "write_cart": method_write_cart,
        "write_mapper": method_write_mapper,
        "get_lphaser_xoffs": method_get_lphaser_xoffs,
        "read_ram": method_read_ram,
        "write_ram": method_write_ram,
        "read_io": method_read_io,
        "write_io": method_write_io,
        "set_has_battery": method_set_has_battery,
        "get_has_battery": method_get_has_battery,
        "set_late_battery": method_set_late_battery,
        "get_late_battery": method_get_late_battery,
        "set_lphaser_xoffs": method_set_lphaser_xoffs,
        "set_sms_mode": method_set_sms_mode,
        "get_sms_mode": method_get_sms_mode,
        "get_rom_base": method_get_rom_base,
        "get_ram_base": method_get_ram_base,
        "get_rom_size": method_get_rom_size,
        "get_ram_size": method_get_ram_size,
        "ram_alloc": method_ram_alloc,
        "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
        "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
        "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
        "device_sega8_cart_interface::get_lphaser_xoffs": method_device_sega8_cart_interface__get_lphaser_xoffs,
        "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
        "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
        "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
        "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
        "device_sega8_cart_interface::set_has_battery": method_device_sega8_cart_interface__set_has_battery,
        "device_sega8_cart_interface::get_has_battery": method_device_sega8_cart_interface__get_has_battery,
        "device_sega8_cart_interface::set_late_battery": method_device_sega8_cart_interface__set_late_battery,
        "device_sega8_cart_interface::get_late_battery": method_device_sega8_cart_interface__get_late_battery,
        "device_sega8_cart_interface::set_lphaser_xoffs": method_device_sega8_cart_interface__set_lphaser_xoffs,
        "device_sega8_cart_interface::set_sms_mode": method_device_sega8_cart_interface__set_sms_mode,
        "device_sega8_cart_interface::get_sms_mode": method_device_sega8_cart_interface__get_sms_mode,
        "device_sega8_cart_interface::get_rom_base": method_device_sega8_cart_interface__get_rom_base,
        "device_sega8_cart_interface::get_ram_base": method_device_sega8_cart_interface__get_ram_base,
        "device_sega8_cart_interface::get_rom_size": method_device_sega8_cart_interface__get_rom_size,
        "device_sega8_cart_interface::get_ram_size": method_device_sega8_cart_interface__get_ram_size,
        "sega8_rom_device::write_mapper": method_sega8_rom_device__write_mapper,
        "sega8_korean_nb_device::write_mapper": method_sega8_korean_nb_device__write_mapper
    };
    return __methodTable;
})();
definition.slot.options["korean_nb"].compiledStructMethods = {
    "sha1_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (20)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_korean_nb_device__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_korean_nb_device::write_mapper": method_sega8_korean_nb_device__write_mapper
        };
        return __methodTable;
    })(),
    "md5_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (16)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_korean_nb_device__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_korean_nb_device::write_mapper": method_sega8_korean_nb_device__write_mapper
        };
        return __methodTable;
    })(),
    "crc32_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) >>> 0);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 4))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) >>> 0);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 4)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) >>> 0);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%08x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%08x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_korean_nb_device__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_korean_nb_device::write_mapper": method_sega8_korean_nb_device__write_mapper
        };
        return __methodTable;
    })(),
    "crc16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_korean_nb_device__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_korean_nb_device::write_mapper": method_sega8_korean_nb_device__write_mapper
        };
        return __methodTable;
    })(),
    "sum16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_cart(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_cart(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_ram(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_ram(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_device_sega8_cart_interface__read_io(runtime, offset) {
            const members = runtime.members;
            return ((255) & 0xff);
        }
        function method_device_sega8_cart_interface__write_io(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        function method_sega8_korean_nb_device__write_mapper(runtime, offset, data) {
            const members = runtime.members;
            data = ((data) & 0xff);
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "write_mapper": method_write_mapper,
            "read_ram": method_read_ram,
            "write_ram": method_write_ram,
            "read_io": method_read_io,
            "write_io": method_write_io,
            "device_sega8_cart_interface::read_cart": method_device_sega8_cart_interface__read_cart,
            "device_sega8_cart_interface::write_cart": method_device_sega8_cart_interface__write_cart,
            "device_sega8_cart_interface::write_mapper": method_device_sega8_cart_interface__write_mapper,
            "device_sega8_cart_interface::read_ram": method_device_sega8_cart_interface__read_ram,
            "device_sega8_cart_interface::write_ram": method_device_sega8_cart_interface__write_ram,
            "device_sega8_cart_interface::read_io": method_device_sega8_cart_interface__read_io,
            "device_sega8_cart_interface::write_io": method_device_sega8_cart_interface__write_io,
            "sega8_korean_nb_device::write_mapper": method_sega8_korean_nb_device__write_mapper
        };
        return __methodTable;
    })(),
};
__alloc_0 = definition.allocations["sum16_creator"].compiledMethods = (() => {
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
    function method_sum16_creator(runtime) {
        const members = runtime.members;
        method_reset(runtime);
    }
    function method_reset(runtime) {
        const members = runtime.members;
        const h_m_accum = members.m_accum ?? 0;
        h_m_accum.m_raw = ((0) & 0xffff);
    }
    function method_finish(runtime) {
        const members = runtime.members;
        const h_m_accum = members.m_accum ?? 0;
        return h_m_accum;
    }
    function method_simple(runtime, data, length) {
        const members = runtime.members;
        let __t0;
        let creator = 0;
        (__deref_simple(runtime, creator).append?.(data, length) ?? 0);
        return (__t0 = __deref_simple(runtime, creator), typeof __t0.finish === 'function' ? __t0.finish() : typeof __t0.finish === 'number' || typeof __t0.finish === 'boolean' ? __t0.finish : runtime.container(creator, "finish"));
    }
    function __deref_simple(runtime, p) {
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
    function method_append(runtime, data, length) {
        const members = runtime.members;
        let __t0, __t1;
        const h_m_accum = members.m_accum ?? 0;
        let src = runtime.byteView(data);
        let sum = ((h_m_accum.m_raw) & 0xffff);
        while (((((__t0 = length, length = ((((length) - (1))) >>> 0), __t0)) !== (0)) ? 1 : 0)) {
            sum = ((((sum) + (__deref_append(runtime, (__t1 = src, src = __add_append(runtime, src, 1), __t1))))) & 0xffff);
        }
        h_m_accum.m_raw = ((sum) & 0xffff);
    }
    function __add_append(runtime, a, b) {
        if (typeof a === 'number' && typeof b === 'number')
            return a + b;
        if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
            return { generatedPointer: true, source: a.source, offset: a.offset + b };
        }
        return runtime.add(a, b);
    }
    function __deref_append(runtime, p) {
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
    function method_sum16_creator__sum16_creator(runtime) {
        const members = runtime.members;
        method_reset(runtime);
    }
    function method_sum16_creator__reset(runtime) {
        const members = runtime.members;
        const h_m_accum = members.m_accum ?? 0;
        h_m_accum.m_raw = ((0) & 0xffff);
    }
    function method_sum16_creator__finish(runtime) {
        const members = runtime.members;
        const h_m_accum = members.m_accum ?? 0;
        return h_m_accum;
    }
    function method_sum16_creator__simple(runtime, data, length) {
        const members = runtime.members;
        let __t0;
        let creator = 0;
        (__deref_sum16_creator__simple(runtime, creator).append?.(data, length) ?? 0);
        return (__t0 = __deref_sum16_creator__simple(runtime, creator), typeof __t0.finish === 'function' ? __t0.finish() : typeof __t0.finish === 'number' || typeof __t0.finish === 'boolean' ? __t0.finish : runtime.container(creator, "finish"));
    }
    function __deref_sum16_creator__simple(runtime, p) {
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
    function method___construct(runtime) {
        const members = runtime.members;
        method_reset(runtime);
    }
    // CALL_METHOD's direct targets: each emitted method by its name.
    const __methodTable = {
        "sum16_creator": method_sum16_creator,
        "reset": method_reset,
        "finish": method_finish,
        "simple": method_simple,
        "append": method_append,
        "sum16_creator::sum16_creator": method_sum16_creator__sum16_creator,
        "sum16_creator::reset": method_sum16_creator__reset,
        "sum16_creator::finish": method_sum16_creator__finish,
        "sum16_creator::simple": method_sum16_creator__simple,
        "__construct": method___construct
    };
    return __methodTable;
})();
definition.allocations["sum16_creator"].compiledStructMethods = {
    "sha1_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (20)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string
        };
        return __methodTable;
    })(),
    "md5_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (16)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string
        };
        return __methodTable;
    })(),
    "crc32_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) >>> 0);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 4))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) >>> 0);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 4)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) >>> 0);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%08x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%08x", (members.m_raw ?? 0)));
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string
        };
        return __methodTable;
    })(),
    "crc16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string
        };
        return __methodTable;
    })(),
    "sum16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string
        };
        return __methodTable;
    })(),
};
definition.compiledStructMethods = {
    "sha1_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (20)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_is_readable(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_is_writeable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_is_creatable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_image_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_image_brief_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_get_software_list_loader(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["rom_software_list_loader::instance"];
            return (__L0 ? __L0() : runtime.macro("rom_software_list_loader::instance"));
        }
        function method_device_rom_image_interface__is_readable(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_device_rom_image_interface__is_writeable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_device_rom_image_interface__is_creatable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_device_rom_image_interface__image_type_name(runtime) {
            const members = runtime.members;
            return "romimage";
        }
        function method_device_rom_image_interface__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "rom";
        }
        function method_device_cartrom_image_interface__image_type_name(runtime) {
            const members = runtime.members;
            return "cartridge";
        }
        function method_device_cartrom_image_interface__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "cart";
        }
        function method_get_cart_type(runtime, ROM, len) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["get_u16le"], __L1 = __l["strncmp"];
            let type = ((0) | 0);
            if ((((len) >= (32768)) ? 1 : 0)) {
                let _0002 = ((0) | 0);
                let _8000 = ((0) | 0);
                let _a000 = ((0) | 0);
                let _ffff = ((0) | 0);
                let _3ffe = ((0) | 0);
                let _4000 = ((0) | 0);
                let _6000 = ((0) | 0);
                for (let i = ((0) | 0); (((i) < (32768)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(50)) ? 1 : 0)) {
                        let addr = (((__L0 ? __L0(__addr_get_cart_type(runtime, ROM, ((i) + (1)))) : runtime.macro("get_u16le", __addr_get_cart_type(runtime, ROM, ((i) + (1)))))) & 0xffff);
                        if ((((addr) === (65535)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _ffff = ((((_ffff) + (1))) | 0);
                            continue;
                        }
                        if ((((((((((addr) === (2)) ? 1 : 0)) || ((((addr) === (3)) ? 1 : 0))) ? 1 : 0)) || ((((addr) === (4)) ? 1 : 0))) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _0002 = ((((_0002) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (32768)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _8000 = ((((_8000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (40960)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _a000 = ((((_a000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (16382)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _3ffe = ((((_3ffe) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (16384)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _4000 = ((((_4000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (24576)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _6000 = ((((_6000) + (1))) | 0);
                            continue;
                        }
                    }
                }
                0;
                if (((((((len) > (65536)) ? 1 : 0)) && (((((((_0002) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_0002) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                    type = ((5) | 0);
                    if ((((((((((((((((((((((len) === (131072)) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 0)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 1)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 2)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122880)) === Number(243)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122881)) === Number(237)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122882)) === Number(86)) ? 1 : 0))) ? 1 : 0)) {
                        type = ((6) | 0);
                    }
                }
                else {
                    if (((((((_8000) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_8000) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                        type = ((4) | 0);
                    }
                    else {
                        if (((((((_a000) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_a000) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                            type = ((8) | 0);
                        }
                        else {
                            if (((((((_3ffe) > (((_ffff) + (2)))) ? 1 : 0)) || ((((_3ffe) > (0)) ? 1 : 0))) ? 1 : 0)) {
                                type = ((3) | 0);
                            }
                            else {
                                if (((((((((((((_4000) > (0)) ? 1 : 0)) && ((((_6000) > (0)) ? 1 : 0))) ? 1 : 0)) && ((((_8000) > (0)) ? 1 : 0))) ? 1 : 0)) && ((((_a000) > (0)) ? 1 : 0))) ? 1 : 0)) {
                                    type = ((7) | 0);
                                }
                            }
                        }
                    }
                }
            }
            if ((((len) >= (32768)) ? 1 : 0)) {
                let x2000_3000 = ((0) | 0);
                let xd000_e000_f000 = ((0) | 0);
                let x2000_ff = ((0) | 0);
                for (let i = ((0) | 0); (((i) < (32768)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(50)) ? 1 : 0)) {
                        let addr = (((__L0 ? __L0(__addr_get_cart_type(runtime, ROM, ((i) + (1)))) : runtime.macro("get_u16le", __addr_get_cart_type(runtime, ROM, ((i) + (1)))))) & 0xffff);
                        switch (((addr) & (61440))) {
                            case 8192:
                            case 12288:
                                {
                                    i = ((((i) + (2))) | 0);
                                    x2000_3000 = ((((x2000_3000) + (1))) | 0);
                                    break;
                                }
                            case 53248:
                            case 57344:
                            case 61440:
                                {
                                    i = ((((i) + (2))) | 0);
                                    xd000_e000_f000 = ((((xd000_e000_f000) + (1))) | 0);
                                    break;
                                }
                        }
                    }
                }
                for (let i = ((8192) | 0); (((i) < (16384)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(255)) ? 1 : 0)) {
                        x2000_ff = ((((x2000_ff) + (1))) | 0);
                    }
                }
                if (((((((x2000_ff) === (8192)) ? 1 : 0)) && (((((((xd000_e000_f000) > (10)) ? 1 : 0)) || ((((x2000_3000) > (10)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                    if ((((xd000_e000_f000) > (x2000_3000)) ? 1 : 0)) {
                        type = ((16) | 0);
                    }
                    else {
                        type = ((15) | 0);
                    }
                }
            }
            if (((((((len) === (32768)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 8812), "LICENSEDFROMBRODERBUND@SOFTWARE@INC", 35) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 8812), "LICENSEDFROMBRODERBUND@SOFTWARE@INC", 35))) ? 0 : 1))) ? 1 : 0)) {
                type = ((0) | 0);
            }
            if (((((((len) >= (5050)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 5043), "annakmn", 7) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 5043), "annakmn", 7))) ? 0 : 1))) ? 1 : 0)) {
                type = ((2) | 0);
            }
            if (((((((len) >= (7373)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 7363), "ASCII 1986", 10) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 7363), "ASCII 1986", 10))) ? 0 : 1))) ? 1 : 0)) {
                type = ((12) | 0);
            }
            if (((((((len) >= (27197)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 27168), "SC-3000 BASIC Level 3 ver 1.0", 29) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 27168), "SC-3000 BASIC Level 3 ver 1.0", 29))) ? 0 : 1))) ? 1 : 0)) {
                type = ((13) | 0);
            }
            if ((((len) >= (2118)) ? 1 : 0)) {
                if (((((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 2113), "PIANO", 5) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 2113), "PIANO", 5))) ? 0 : 1)) || ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 2113), "music", 5) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 2113), "music", 5))) ? 0 : 1))) ? 1 : 0)) {
                    type = ((14) | 0);
                }
            }
            if ((((len) === (2097152)) ? 1 : 0)) {
                type = ((18) | 0);
            }
            if ((((len) === (4194304)) ? 1 : 0)) {
                type = ((19) | 0);
            }
            if ((((len) === (8192)) ? 1 : 0)) {
                type = ((20) | 0);
            }
            return ((type) | 0);
        }
        function __addr_get_cart_type(runtime, v, i) {
            if (Array.isArray(v) || ArrayBuffer.isView(v))
                return { generatedPointer: true, source: v, offset: i };
            return runtime.addressOf(v, i);
        }
        function method_is_reset_on_load(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_image_interface(runtime) {
            const members = runtime.members;
            return "sms_card";
        }
        function method_file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        function method_sega8_cart_slot_device__is_reset_on_load(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_sega8_cart_slot_device__image_interface(runtime) {
            const members = runtime.members;
            return "sms_cart";
        }
        function method_sega8_cart_slot_device__file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        function method_sega8_card_slot_device__image_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_sega8_card_slot_device__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_sms_card_slot_device__image_interface(runtime) {
            const members = runtime.members;
            return "sms_card";
        }
        function method_sms_card_slot_device__file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "is_readable": method_is_readable,
            "is_writeable": method_is_writeable,
            "is_creatable": method_is_creatable,
            "image_type_name": method_image_type_name,
            "image_brief_type_name": method_image_brief_type_name,
            "get_software_list_loader": method_get_software_list_loader,
            "device_rom_image_interface::is_readable": method_device_rom_image_interface__is_readable,
            "device_rom_image_interface::is_writeable": method_device_rom_image_interface__is_writeable,
            "device_rom_image_interface::is_creatable": method_device_rom_image_interface__is_creatable,
            "device_rom_image_interface::image_type_name": method_device_rom_image_interface__image_type_name,
            "device_rom_image_interface::image_brief_type_name": method_device_rom_image_interface__image_brief_type_name,
            "device_cartrom_image_interface::image_type_name": method_device_cartrom_image_interface__image_type_name,
            "device_cartrom_image_interface::image_brief_type_name": method_device_cartrom_image_interface__image_brief_type_name,
            "get_cart_type": method_get_cart_type,
            "is_reset_on_load": method_is_reset_on_load,
            "image_interface": method_image_interface,
            "file_extensions": method_file_extensions,
            "sega8_cart_slot_device::is_reset_on_load": method_sega8_cart_slot_device__is_reset_on_load,
            "sega8_cart_slot_device::image_interface": method_sega8_cart_slot_device__image_interface,
            "sega8_cart_slot_device::file_extensions": method_sega8_cart_slot_device__file_extensions,
            "sega8_card_slot_device::image_type_name": method_sega8_card_slot_device__image_type_name,
            "sega8_card_slot_device::image_brief_type_name": method_sega8_card_slot_device__image_brief_type_name,
            "sms_card_slot_device::image_interface": method_sms_card_slot_device__image_interface,
            "sms_card_slot_device::file_extensions": method_sms_card_slot_device__file_extensions
        };
        return __methodTable;
    })(),
    "md5_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::begin"], __L1 = __l["std::end"], __L2 = __l["std::fill"], __L3 = __l["char_to_hex"];
            const h_m_raw = members.m_raw ?? 0;
            (__L2 ? __L2((__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0) : runtime.macro("std::fill", (__L0 ? __L0(h_m_raw) : runtime.macro("std::begin", h_m_raw)), (__L1 ? __L1(h_m_raw) : runtime.macro("std::end", h_m_raw)), 0));
            if (((Number((string).length) < Number(((2) * (16)))) ? 1 : 0)) {
                return 0;
            }
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                let upper = (((__L3 ? __L3(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                let lower = (((__L3 ? __L3(runtime.readIndex(string, 1)) : runtime.macro("char_to_hex", runtime.readIndex(string, 1)))) | 0);
                if (((((((upper) === (-1)) ? 1 : 0)) || ((((lower) === (-1)) ? 1 : 0))) ? 1 : 0)) {
                    return 0;
                }
                runtime.writeIndex(__range0, __range0_index, ((((upper) << (4))) | (lower)));
                runtime.stringMethod(string, "remove_prefix", 2);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["std::string"];
            let __t0, __t1;
            const h_m_raw = members.m_raw ?? 0;
            let result = (__L0 ? __L0(((2) * (((h_m_raw)?.length ?? 0))), 32) : runtime.macro("std::string", ((2) * (((h_m_raw)?.length ?? 0))), 32));
            let it = runtime.stringMethod(result, "begin");
            for (let __range0 = h_m_raw, __range0_index = 0; ((Number(__range0_index) < Number(__range0.length)) ? 1 : 0); __range0_index = ((__range0_index) + (1))) {
                const __range0_item = runtime.readIndex(__range0, __range0_index);
                let upper = __shr_as_string(runtime, __range0_item, 4);
                let lower = ((__range0_item) & (15));
                __store_as_string(runtime, (__t0 = it, it = __add_as_string(runtime, it, 1), __t0), __add_as_string(runtime, ((((Number(10) > Number(upper)) ? 1 : 0)) ? (48) : (87)), upper));
                __store_as_string(runtime, (__t1 = it, it = __add_as_string(runtime, it, 1), __t1), (((((((10) > (lower)) ? 1 : 0)) ? (48) : (87))) + (lower)));
            }
            return result;
        }
        function __add_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number')
                return a + b;
            if (a !== null && typeof a === 'object' && a.generatedPointer === true && a.target === undefined && typeof b === 'number') {
                return { generatedPointer: true, source: a.source, offset: a.offset + b };
            }
            return runtime.add(a, b);
        }
        function __shr_as_string(runtime, a, b) {
            if (typeof a === 'number' && typeof b === 'number') {
                if (a < 0)
                    return a >> b;
                if (a <= 0xffffffff)
                    return a >>> b;
                return Math.floor(a / 2 ** b);
            }
            return runtime.shiftRight(a, b);
        }
        function __store_as_string(runtime, p, v) {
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
        function method_is_readable(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_is_writeable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_is_creatable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_image_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_image_brief_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_get_software_list_loader(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["rom_software_list_loader::instance"];
            return (__L0 ? __L0() : runtime.macro("rom_software_list_loader::instance"));
        }
        function method_device_rom_image_interface__is_readable(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_device_rom_image_interface__is_writeable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_device_rom_image_interface__is_creatable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_device_rom_image_interface__image_type_name(runtime) {
            const members = runtime.members;
            return "romimage";
        }
        function method_device_rom_image_interface__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "rom";
        }
        function method_device_cartrom_image_interface__image_type_name(runtime) {
            const members = runtime.members;
            return "cartridge";
        }
        function method_device_cartrom_image_interface__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "cart";
        }
        function method_get_cart_type(runtime, ROM, len) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["get_u16le"], __L1 = __l["strncmp"];
            let type = ((0) | 0);
            if ((((len) >= (32768)) ? 1 : 0)) {
                let _0002 = ((0) | 0);
                let _8000 = ((0) | 0);
                let _a000 = ((0) | 0);
                let _ffff = ((0) | 0);
                let _3ffe = ((0) | 0);
                let _4000 = ((0) | 0);
                let _6000 = ((0) | 0);
                for (let i = ((0) | 0); (((i) < (32768)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(50)) ? 1 : 0)) {
                        let addr = (((__L0 ? __L0(__addr_get_cart_type(runtime, ROM, ((i) + (1)))) : runtime.macro("get_u16le", __addr_get_cart_type(runtime, ROM, ((i) + (1)))))) & 0xffff);
                        if ((((addr) === (65535)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _ffff = ((((_ffff) + (1))) | 0);
                            continue;
                        }
                        if ((((((((((addr) === (2)) ? 1 : 0)) || ((((addr) === (3)) ? 1 : 0))) ? 1 : 0)) || ((((addr) === (4)) ? 1 : 0))) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _0002 = ((((_0002) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (32768)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _8000 = ((((_8000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (40960)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _a000 = ((((_a000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (16382)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _3ffe = ((((_3ffe) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (16384)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _4000 = ((((_4000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (24576)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _6000 = ((((_6000) + (1))) | 0);
                            continue;
                        }
                    }
                }
                0;
                if (((((((len) > (65536)) ? 1 : 0)) && (((((((_0002) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_0002) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                    type = ((5) | 0);
                    if ((((((((((((((((((((((len) === (131072)) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 0)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 1)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 2)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122880)) === Number(243)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122881)) === Number(237)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122882)) === Number(86)) ? 1 : 0))) ? 1 : 0)) {
                        type = ((6) | 0);
                    }
                }
                else {
                    if (((((((_8000) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_8000) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                        type = ((4) | 0);
                    }
                    else {
                        if (((((((_a000) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_a000) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                            type = ((8) | 0);
                        }
                        else {
                            if (((((((_3ffe) > (((_ffff) + (2)))) ? 1 : 0)) || ((((_3ffe) > (0)) ? 1 : 0))) ? 1 : 0)) {
                                type = ((3) | 0);
                            }
                            else {
                                if (((((((((((((_4000) > (0)) ? 1 : 0)) && ((((_6000) > (0)) ? 1 : 0))) ? 1 : 0)) && ((((_8000) > (0)) ? 1 : 0))) ? 1 : 0)) && ((((_a000) > (0)) ? 1 : 0))) ? 1 : 0)) {
                                    type = ((7) | 0);
                                }
                            }
                        }
                    }
                }
            }
            if ((((len) >= (32768)) ? 1 : 0)) {
                let x2000_3000 = ((0) | 0);
                let xd000_e000_f000 = ((0) | 0);
                let x2000_ff = ((0) | 0);
                for (let i = ((0) | 0); (((i) < (32768)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(50)) ? 1 : 0)) {
                        let addr = (((__L0 ? __L0(__addr_get_cart_type(runtime, ROM, ((i) + (1)))) : runtime.macro("get_u16le", __addr_get_cart_type(runtime, ROM, ((i) + (1)))))) & 0xffff);
                        switch (((addr) & (61440))) {
                            case 8192:
                            case 12288:
                                {
                                    i = ((((i) + (2))) | 0);
                                    x2000_3000 = ((((x2000_3000) + (1))) | 0);
                                    break;
                                }
                            case 53248:
                            case 57344:
                            case 61440:
                                {
                                    i = ((((i) + (2))) | 0);
                                    xd000_e000_f000 = ((((xd000_e000_f000) + (1))) | 0);
                                    break;
                                }
                        }
                    }
                }
                for (let i = ((8192) | 0); (((i) < (16384)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(255)) ? 1 : 0)) {
                        x2000_ff = ((((x2000_ff) + (1))) | 0);
                    }
                }
                if (((((((x2000_ff) === (8192)) ? 1 : 0)) && (((((((xd000_e000_f000) > (10)) ? 1 : 0)) || ((((x2000_3000) > (10)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                    if ((((xd000_e000_f000) > (x2000_3000)) ? 1 : 0)) {
                        type = ((16) | 0);
                    }
                    else {
                        type = ((15) | 0);
                    }
                }
            }
            if (((((((len) === (32768)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 8812), "LICENSEDFROMBRODERBUND@SOFTWARE@INC", 35) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 8812), "LICENSEDFROMBRODERBUND@SOFTWARE@INC", 35))) ? 0 : 1))) ? 1 : 0)) {
                type = ((0) | 0);
            }
            if (((((((len) >= (5050)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 5043), "annakmn", 7) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 5043), "annakmn", 7))) ? 0 : 1))) ? 1 : 0)) {
                type = ((2) | 0);
            }
            if (((((((len) >= (7373)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 7363), "ASCII 1986", 10) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 7363), "ASCII 1986", 10))) ? 0 : 1))) ? 1 : 0)) {
                type = ((12) | 0);
            }
            if (((((((len) >= (27197)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 27168), "SC-3000 BASIC Level 3 ver 1.0", 29) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 27168), "SC-3000 BASIC Level 3 ver 1.0", 29))) ? 0 : 1))) ? 1 : 0)) {
                type = ((13) | 0);
            }
            if ((((len) >= (2118)) ? 1 : 0)) {
                if (((((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 2113), "PIANO", 5) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 2113), "PIANO", 5))) ? 0 : 1)) || ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 2113), "music", 5) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 2113), "music", 5))) ? 0 : 1))) ? 1 : 0)) {
                    type = ((14) | 0);
                }
            }
            if ((((len) === (2097152)) ? 1 : 0)) {
                type = ((18) | 0);
            }
            if ((((len) === (4194304)) ? 1 : 0)) {
                type = ((19) | 0);
            }
            if ((((len) === (8192)) ? 1 : 0)) {
                type = ((20) | 0);
            }
            return ((type) | 0);
        }
        function __addr_get_cart_type(runtime, v, i) {
            if (Array.isArray(v) || ArrayBuffer.isView(v))
                return { generatedPointer: true, source: v, offset: i };
            return runtime.addressOf(v, i);
        }
        function method_is_reset_on_load(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_image_interface(runtime) {
            const members = runtime.members;
            return "sms_card";
        }
        function method_file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        function method_sega8_cart_slot_device__is_reset_on_load(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_sega8_cart_slot_device__image_interface(runtime) {
            const members = runtime.members;
            return "sms_cart";
        }
        function method_sega8_cart_slot_device__file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        function method_sega8_card_slot_device__image_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_sega8_card_slot_device__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_sms_card_slot_device__image_interface(runtime) {
            const members = runtime.members;
            return "sms_card";
        }
        function method_sms_card_slot_device__file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "is_readable": method_is_readable,
            "is_writeable": method_is_writeable,
            "is_creatable": method_is_creatable,
            "image_type_name": method_image_type_name,
            "image_brief_type_name": method_image_brief_type_name,
            "get_software_list_loader": method_get_software_list_loader,
            "device_rom_image_interface::is_readable": method_device_rom_image_interface__is_readable,
            "device_rom_image_interface::is_writeable": method_device_rom_image_interface__is_writeable,
            "device_rom_image_interface::is_creatable": method_device_rom_image_interface__is_creatable,
            "device_rom_image_interface::image_type_name": method_device_rom_image_interface__image_type_name,
            "device_rom_image_interface::image_brief_type_name": method_device_rom_image_interface__image_brief_type_name,
            "device_cartrom_image_interface::image_type_name": method_device_cartrom_image_interface__image_type_name,
            "device_cartrom_image_interface::image_brief_type_name": method_device_cartrom_image_interface__image_brief_type_name,
            "get_cart_type": method_get_cart_type,
            "is_reset_on_load": method_is_reset_on_load,
            "image_interface": method_image_interface,
            "file_extensions": method_file_extensions,
            "sega8_cart_slot_device::is_reset_on_load": method_sega8_cart_slot_device__is_reset_on_load,
            "sega8_cart_slot_device::image_interface": method_sega8_cart_slot_device__image_interface,
            "sega8_cart_slot_device::file_extensions": method_sega8_cart_slot_device__file_extensions,
            "sega8_card_slot_device::image_type_name": method_sega8_card_slot_device__image_type_name,
            "sega8_card_slot_device::image_brief_type_name": method_sega8_card_slot_device__image_brief_type_name,
            "sms_card_slot_device::image_interface": method_sms_card_slot_device__image_interface,
            "sms_card_slot_device::file_extensions": method_sms_card_slot_device__file_extensions
        };
        return __methodTable;
    })(),
    "crc32_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) >>> 0);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 4))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) >>> 0);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 4)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) >>> 0);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%08x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%08x", (members.m_raw ?? 0)));
        }
        function method_is_readable(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_is_writeable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_is_creatable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_image_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_image_brief_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_get_software_list_loader(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["rom_software_list_loader::instance"];
            return (__L0 ? __L0() : runtime.macro("rom_software_list_loader::instance"));
        }
        function method_device_rom_image_interface__is_readable(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_device_rom_image_interface__is_writeable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_device_rom_image_interface__is_creatable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_device_rom_image_interface__image_type_name(runtime) {
            const members = runtime.members;
            return "romimage";
        }
        function method_device_rom_image_interface__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "rom";
        }
        function method_device_cartrom_image_interface__image_type_name(runtime) {
            const members = runtime.members;
            return "cartridge";
        }
        function method_device_cartrom_image_interface__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "cart";
        }
        function method_get_cart_type(runtime, ROM, len) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["get_u16le"], __L1 = __l["strncmp"];
            let type = ((0) | 0);
            if ((((len) >= (32768)) ? 1 : 0)) {
                let _0002 = ((0) | 0);
                let _8000 = ((0) | 0);
                let _a000 = ((0) | 0);
                let _ffff = ((0) | 0);
                let _3ffe = ((0) | 0);
                let _4000 = ((0) | 0);
                let _6000 = ((0) | 0);
                for (let i = ((0) | 0); (((i) < (32768)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(50)) ? 1 : 0)) {
                        let addr = (((__L0 ? __L0(__addr_get_cart_type(runtime, ROM, ((i) + (1)))) : runtime.macro("get_u16le", __addr_get_cart_type(runtime, ROM, ((i) + (1)))))) & 0xffff);
                        if ((((addr) === (65535)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _ffff = ((((_ffff) + (1))) | 0);
                            continue;
                        }
                        if ((((((((((addr) === (2)) ? 1 : 0)) || ((((addr) === (3)) ? 1 : 0))) ? 1 : 0)) || ((((addr) === (4)) ? 1 : 0))) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _0002 = ((((_0002) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (32768)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _8000 = ((((_8000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (40960)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _a000 = ((((_a000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (16382)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _3ffe = ((((_3ffe) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (16384)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _4000 = ((((_4000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (24576)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _6000 = ((((_6000) + (1))) | 0);
                            continue;
                        }
                    }
                }
                0;
                if (((((((len) > (65536)) ? 1 : 0)) && (((((((_0002) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_0002) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                    type = ((5) | 0);
                    if ((((((((((((((((((((((len) === (131072)) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 0)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 1)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 2)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122880)) === Number(243)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122881)) === Number(237)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122882)) === Number(86)) ? 1 : 0))) ? 1 : 0)) {
                        type = ((6) | 0);
                    }
                }
                else {
                    if (((((((_8000) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_8000) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                        type = ((4) | 0);
                    }
                    else {
                        if (((((((_a000) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_a000) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                            type = ((8) | 0);
                        }
                        else {
                            if (((((((_3ffe) > (((_ffff) + (2)))) ? 1 : 0)) || ((((_3ffe) > (0)) ? 1 : 0))) ? 1 : 0)) {
                                type = ((3) | 0);
                            }
                            else {
                                if (((((((((((((_4000) > (0)) ? 1 : 0)) && ((((_6000) > (0)) ? 1 : 0))) ? 1 : 0)) && ((((_8000) > (0)) ? 1 : 0))) ? 1 : 0)) && ((((_a000) > (0)) ? 1 : 0))) ? 1 : 0)) {
                                    type = ((7) | 0);
                                }
                            }
                        }
                    }
                }
            }
            if ((((len) >= (32768)) ? 1 : 0)) {
                let x2000_3000 = ((0) | 0);
                let xd000_e000_f000 = ((0) | 0);
                let x2000_ff = ((0) | 0);
                for (let i = ((0) | 0); (((i) < (32768)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(50)) ? 1 : 0)) {
                        let addr = (((__L0 ? __L0(__addr_get_cart_type(runtime, ROM, ((i) + (1)))) : runtime.macro("get_u16le", __addr_get_cart_type(runtime, ROM, ((i) + (1)))))) & 0xffff);
                        switch (((addr) & (61440))) {
                            case 8192:
                            case 12288:
                                {
                                    i = ((((i) + (2))) | 0);
                                    x2000_3000 = ((((x2000_3000) + (1))) | 0);
                                    break;
                                }
                            case 53248:
                            case 57344:
                            case 61440:
                                {
                                    i = ((((i) + (2))) | 0);
                                    xd000_e000_f000 = ((((xd000_e000_f000) + (1))) | 0);
                                    break;
                                }
                        }
                    }
                }
                for (let i = ((8192) | 0); (((i) < (16384)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(255)) ? 1 : 0)) {
                        x2000_ff = ((((x2000_ff) + (1))) | 0);
                    }
                }
                if (((((((x2000_ff) === (8192)) ? 1 : 0)) && (((((((xd000_e000_f000) > (10)) ? 1 : 0)) || ((((x2000_3000) > (10)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                    if ((((xd000_e000_f000) > (x2000_3000)) ? 1 : 0)) {
                        type = ((16) | 0);
                    }
                    else {
                        type = ((15) | 0);
                    }
                }
            }
            if (((((((len) === (32768)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 8812), "LICENSEDFROMBRODERBUND@SOFTWARE@INC", 35) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 8812), "LICENSEDFROMBRODERBUND@SOFTWARE@INC", 35))) ? 0 : 1))) ? 1 : 0)) {
                type = ((0) | 0);
            }
            if (((((((len) >= (5050)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 5043), "annakmn", 7) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 5043), "annakmn", 7))) ? 0 : 1))) ? 1 : 0)) {
                type = ((2) | 0);
            }
            if (((((((len) >= (7373)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 7363), "ASCII 1986", 10) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 7363), "ASCII 1986", 10))) ? 0 : 1))) ? 1 : 0)) {
                type = ((12) | 0);
            }
            if (((((((len) >= (27197)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 27168), "SC-3000 BASIC Level 3 ver 1.0", 29) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 27168), "SC-3000 BASIC Level 3 ver 1.0", 29))) ? 0 : 1))) ? 1 : 0)) {
                type = ((13) | 0);
            }
            if ((((len) >= (2118)) ? 1 : 0)) {
                if (((((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 2113), "PIANO", 5) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 2113), "PIANO", 5))) ? 0 : 1)) || ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 2113), "music", 5) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 2113), "music", 5))) ? 0 : 1))) ? 1 : 0)) {
                    type = ((14) | 0);
                }
            }
            if ((((len) === (2097152)) ? 1 : 0)) {
                type = ((18) | 0);
            }
            if ((((len) === (4194304)) ? 1 : 0)) {
                type = ((19) | 0);
            }
            if ((((len) === (8192)) ? 1 : 0)) {
                type = ((20) | 0);
            }
            return ((type) | 0);
        }
        function __addr_get_cart_type(runtime, v, i) {
            if (Array.isArray(v) || ArrayBuffer.isView(v))
                return { generatedPointer: true, source: v, offset: i };
            return runtime.addressOf(v, i);
        }
        function method_is_reset_on_load(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_image_interface(runtime) {
            const members = runtime.members;
            return "sms_card";
        }
        function method_file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        function method_sega8_cart_slot_device__is_reset_on_load(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_sega8_cart_slot_device__image_interface(runtime) {
            const members = runtime.members;
            return "sms_cart";
        }
        function method_sega8_cart_slot_device__file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        function method_sega8_card_slot_device__image_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_sega8_card_slot_device__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_sms_card_slot_device__image_interface(runtime) {
            const members = runtime.members;
            return "sms_card";
        }
        function method_sms_card_slot_device__file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "is_readable": method_is_readable,
            "is_writeable": method_is_writeable,
            "is_creatable": method_is_creatable,
            "image_type_name": method_image_type_name,
            "image_brief_type_name": method_image_brief_type_name,
            "get_software_list_loader": method_get_software_list_loader,
            "device_rom_image_interface::is_readable": method_device_rom_image_interface__is_readable,
            "device_rom_image_interface::is_writeable": method_device_rom_image_interface__is_writeable,
            "device_rom_image_interface::is_creatable": method_device_rom_image_interface__is_creatable,
            "device_rom_image_interface::image_type_name": method_device_rom_image_interface__image_type_name,
            "device_rom_image_interface::image_brief_type_name": method_device_rom_image_interface__image_brief_type_name,
            "device_cartrom_image_interface::image_type_name": method_device_cartrom_image_interface__image_type_name,
            "device_cartrom_image_interface::image_brief_type_name": method_device_cartrom_image_interface__image_brief_type_name,
            "get_cart_type": method_get_cart_type,
            "is_reset_on_load": method_is_reset_on_load,
            "image_interface": method_image_interface,
            "file_extensions": method_file_extensions,
            "sega8_cart_slot_device::is_reset_on_load": method_sega8_cart_slot_device__is_reset_on_load,
            "sega8_cart_slot_device::image_interface": method_sega8_cart_slot_device__image_interface,
            "sega8_cart_slot_device::file_extensions": method_sega8_cart_slot_device__file_extensions,
            "sega8_card_slot_device::image_type_name": method_sega8_card_slot_device__image_type_name,
            "sega8_card_slot_device::image_brief_type_name": method_sega8_card_slot_device__image_brief_type_name,
            "sms_card_slot_device::image_interface": method_sms_card_slot_device__image_interface,
            "sms_card_slot_device::file_extensions": method_sms_card_slot_device__file_extensions
        };
        return __methodTable;
    })(),
    "crc16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_is_readable(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_is_writeable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_is_creatable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_image_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_image_brief_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_get_software_list_loader(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["rom_software_list_loader::instance"];
            return (__L0 ? __L0() : runtime.macro("rom_software_list_loader::instance"));
        }
        function method_device_rom_image_interface__is_readable(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_device_rom_image_interface__is_writeable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_device_rom_image_interface__is_creatable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_device_rom_image_interface__image_type_name(runtime) {
            const members = runtime.members;
            return "romimage";
        }
        function method_device_rom_image_interface__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "rom";
        }
        function method_device_cartrom_image_interface__image_type_name(runtime) {
            const members = runtime.members;
            return "cartridge";
        }
        function method_device_cartrom_image_interface__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "cart";
        }
        function method_get_cart_type(runtime, ROM, len) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["get_u16le"], __L1 = __l["strncmp"];
            let type = ((0) | 0);
            if ((((len) >= (32768)) ? 1 : 0)) {
                let _0002 = ((0) | 0);
                let _8000 = ((0) | 0);
                let _a000 = ((0) | 0);
                let _ffff = ((0) | 0);
                let _3ffe = ((0) | 0);
                let _4000 = ((0) | 0);
                let _6000 = ((0) | 0);
                for (let i = ((0) | 0); (((i) < (32768)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(50)) ? 1 : 0)) {
                        let addr = (((__L0 ? __L0(__addr_get_cart_type(runtime, ROM, ((i) + (1)))) : runtime.macro("get_u16le", __addr_get_cart_type(runtime, ROM, ((i) + (1)))))) & 0xffff);
                        if ((((addr) === (65535)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _ffff = ((((_ffff) + (1))) | 0);
                            continue;
                        }
                        if ((((((((((addr) === (2)) ? 1 : 0)) || ((((addr) === (3)) ? 1 : 0))) ? 1 : 0)) || ((((addr) === (4)) ? 1 : 0))) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _0002 = ((((_0002) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (32768)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _8000 = ((((_8000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (40960)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _a000 = ((((_a000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (16382)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _3ffe = ((((_3ffe) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (16384)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _4000 = ((((_4000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (24576)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _6000 = ((((_6000) + (1))) | 0);
                            continue;
                        }
                    }
                }
                0;
                if (((((((len) > (65536)) ? 1 : 0)) && (((((((_0002) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_0002) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                    type = ((5) | 0);
                    if ((((((((((((((((((((((len) === (131072)) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 0)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 1)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 2)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122880)) === Number(243)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122881)) === Number(237)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122882)) === Number(86)) ? 1 : 0))) ? 1 : 0)) {
                        type = ((6) | 0);
                    }
                }
                else {
                    if (((((((_8000) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_8000) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                        type = ((4) | 0);
                    }
                    else {
                        if (((((((_a000) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_a000) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                            type = ((8) | 0);
                        }
                        else {
                            if (((((((_3ffe) > (((_ffff) + (2)))) ? 1 : 0)) || ((((_3ffe) > (0)) ? 1 : 0))) ? 1 : 0)) {
                                type = ((3) | 0);
                            }
                            else {
                                if (((((((((((((_4000) > (0)) ? 1 : 0)) && ((((_6000) > (0)) ? 1 : 0))) ? 1 : 0)) && ((((_8000) > (0)) ? 1 : 0))) ? 1 : 0)) && ((((_a000) > (0)) ? 1 : 0))) ? 1 : 0)) {
                                    type = ((7) | 0);
                                }
                            }
                        }
                    }
                }
            }
            if ((((len) >= (32768)) ? 1 : 0)) {
                let x2000_3000 = ((0) | 0);
                let xd000_e000_f000 = ((0) | 0);
                let x2000_ff = ((0) | 0);
                for (let i = ((0) | 0); (((i) < (32768)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(50)) ? 1 : 0)) {
                        let addr = (((__L0 ? __L0(__addr_get_cart_type(runtime, ROM, ((i) + (1)))) : runtime.macro("get_u16le", __addr_get_cart_type(runtime, ROM, ((i) + (1)))))) & 0xffff);
                        switch (((addr) & (61440))) {
                            case 8192:
                            case 12288:
                                {
                                    i = ((((i) + (2))) | 0);
                                    x2000_3000 = ((((x2000_3000) + (1))) | 0);
                                    break;
                                }
                            case 53248:
                            case 57344:
                            case 61440:
                                {
                                    i = ((((i) + (2))) | 0);
                                    xd000_e000_f000 = ((((xd000_e000_f000) + (1))) | 0);
                                    break;
                                }
                        }
                    }
                }
                for (let i = ((8192) | 0); (((i) < (16384)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(255)) ? 1 : 0)) {
                        x2000_ff = ((((x2000_ff) + (1))) | 0);
                    }
                }
                if (((((((x2000_ff) === (8192)) ? 1 : 0)) && (((((((xd000_e000_f000) > (10)) ? 1 : 0)) || ((((x2000_3000) > (10)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                    if ((((xd000_e000_f000) > (x2000_3000)) ? 1 : 0)) {
                        type = ((16) | 0);
                    }
                    else {
                        type = ((15) | 0);
                    }
                }
            }
            if (((((((len) === (32768)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 8812), "LICENSEDFROMBRODERBUND@SOFTWARE@INC", 35) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 8812), "LICENSEDFROMBRODERBUND@SOFTWARE@INC", 35))) ? 0 : 1))) ? 1 : 0)) {
                type = ((0) | 0);
            }
            if (((((((len) >= (5050)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 5043), "annakmn", 7) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 5043), "annakmn", 7))) ? 0 : 1))) ? 1 : 0)) {
                type = ((2) | 0);
            }
            if (((((((len) >= (7373)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 7363), "ASCII 1986", 10) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 7363), "ASCII 1986", 10))) ? 0 : 1))) ? 1 : 0)) {
                type = ((12) | 0);
            }
            if (((((((len) >= (27197)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 27168), "SC-3000 BASIC Level 3 ver 1.0", 29) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 27168), "SC-3000 BASIC Level 3 ver 1.0", 29))) ? 0 : 1))) ? 1 : 0)) {
                type = ((13) | 0);
            }
            if ((((len) >= (2118)) ? 1 : 0)) {
                if (((((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 2113), "PIANO", 5) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 2113), "PIANO", 5))) ? 0 : 1)) || ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 2113), "music", 5) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 2113), "music", 5))) ? 0 : 1))) ? 1 : 0)) {
                    type = ((14) | 0);
                }
            }
            if ((((len) === (2097152)) ? 1 : 0)) {
                type = ((18) | 0);
            }
            if ((((len) === (4194304)) ? 1 : 0)) {
                type = ((19) | 0);
            }
            if ((((len) === (8192)) ? 1 : 0)) {
                type = ((20) | 0);
            }
            return ((type) | 0);
        }
        function __addr_get_cart_type(runtime, v, i) {
            if (Array.isArray(v) || ArrayBuffer.isView(v))
                return { generatedPointer: true, source: v, offset: i };
            return runtime.addressOf(v, i);
        }
        function method_is_reset_on_load(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_image_interface(runtime) {
            const members = runtime.members;
            return "sms_card";
        }
        function method_file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        function method_sega8_cart_slot_device__is_reset_on_load(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_sega8_cart_slot_device__image_interface(runtime) {
            const members = runtime.members;
            return "sms_cart";
        }
        function method_sega8_cart_slot_device__file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        function method_sega8_card_slot_device__image_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_sega8_card_slot_device__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_sms_card_slot_device__image_interface(runtime) {
            const members = runtime.members;
            return "sms_card";
        }
        function method_sms_card_slot_device__file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "is_readable": method_is_readable,
            "is_writeable": method_is_writeable,
            "is_creatable": method_is_creatable,
            "image_type_name": method_image_type_name,
            "image_brief_type_name": method_image_brief_type_name,
            "get_software_list_loader": method_get_software_list_loader,
            "device_rom_image_interface::is_readable": method_device_rom_image_interface__is_readable,
            "device_rom_image_interface::is_writeable": method_device_rom_image_interface__is_writeable,
            "device_rom_image_interface::is_creatable": method_device_rom_image_interface__is_creatable,
            "device_rom_image_interface::image_type_name": method_device_rom_image_interface__image_type_name,
            "device_rom_image_interface::image_brief_type_name": method_device_rom_image_interface__image_brief_type_name,
            "device_cartrom_image_interface::image_type_name": method_device_cartrom_image_interface__image_type_name,
            "device_cartrom_image_interface::image_brief_type_name": method_device_cartrom_image_interface__image_brief_type_name,
            "get_cart_type": method_get_cart_type,
            "is_reset_on_load": method_is_reset_on_load,
            "image_interface": method_image_interface,
            "file_extensions": method_file_extensions,
            "sega8_cart_slot_device::is_reset_on_load": method_sega8_cart_slot_device__is_reset_on_load,
            "sega8_cart_slot_device::image_interface": method_sega8_cart_slot_device__image_interface,
            "sega8_cart_slot_device::file_extensions": method_sega8_cart_slot_device__file_extensions,
            "sega8_card_slot_device::image_type_name": method_sega8_card_slot_device__image_type_name,
            "sega8_card_slot_device::image_brief_type_name": method_sega8_card_slot_device__image_brief_type_name,
            "sms_card_slot_device::image_interface": method_sms_card_slot_device__image_interface,
            "sms_card_slot_device::file_extensions": method_sms_card_slot_device__file_extensions
        };
        return __methodTable;
    })(),
    "sum16_t": (() => {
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
        function method_from_string(runtime, string) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["char_to_hex"];
            members.m_raw = ((0) & 0xffff);
            if (((Number((string).length) < Number(((2) * ((((members.m_raw ?? 0))?.byteLength ?? 2))))) ? 1 : 0)) {
                return 0;
            }
            members.m_raw = ((0) & 0xffff);
            for (let bytenum = ((0) | 0); ((Number(bytenum) < Number((((((members.m_raw ?? 0))?.byteLength ?? 2)) * (2)))) ? 1 : 0); bytenum = ((((bytenum) + (1))) | 0)) {
                let nibble = (((__L0 ? __L0(runtime.readIndex(string, 0)) : runtime.macro("char_to_hex", runtime.readIndex(string, 0)))) | 0);
                if ((((nibble) === (-1)) ? 1 : 0)) {
                    return 0;
                }
                members.m_raw = (((((((members.m_raw ?? 0)) << (4))) | (nibble))) & 0xffff);
                runtime.stringMethod(string, "remove_prefix", 1);
            }
            return 1;
        }
        function method_as_string(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["string_format"];
            return (__L0 ? __L0("%04x", (members.m_raw ?? 0)) : runtime.macro("string_format", "%04x", (members.m_raw ?? 0)));
        }
        function method_is_readable(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_is_writeable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_is_creatable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_image_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_image_brief_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_get_software_list_loader(runtime) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["rom_software_list_loader::instance"];
            return (__L0 ? __L0() : runtime.macro("rom_software_list_loader::instance"));
        }
        function method_device_rom_image_interface__is_readable(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_device_rom_image_interface__is_writeable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_device_rom_image_interface__is_creatable(runtime) {
            const members = runtime.members;
            return 0;
        }
        function method_device_rom_image_interface__image_type_name(runtime) {
            const members = runtime.members;
            return "romimage";
        }
        function method_device_rom_image_interface__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "rom";
        }
        function method_device_cartrom_image_interface__image_type_name(runtime) {
            const members = runtime.members;
            return "cartridge";
        }
        function method_device_cartrom_image_interface__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "cart";
        }
        function method_get_cart_type(runtime, ROM, len) {
            const members = runtime.members;
            const __l = runtime.links ?? runtime.calls;
            const __L0 = __l["get_u16le"], __L1 = __l["strncmp"];
            let type = ((0) | 0);
            if ((((len) >= (32768)) ? 1 : 0)) {
                let _0002 = ((0) | 0);
                let _8000 = ((0) | 0);
                let _a000 = ((0) | 0);
                let _ffff = ((0) | 0);
                let _3ffe = ((0) | 0);
                let _4000 = ((0) | 0);
                let _6000 = ((0) | 0);
                for (let i = ((0) | 0); (((i) < (32768)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(50)) ? 1 : 0)) {
                        let addr = (((__L0 ? __L0(__addr_get_cart_type(runtime, ROM, ((i) + (1)))) : runtime.macro("get_u16le", __addr_get_cart_type(runtime, ROM, ((i) + (1)))))) & 0xffff);
                        if ((((addr) === (65535)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _ffff = ((((_ffff) + (1))) | 0);
                            continue;
                        }
                        if ((((((((((addr) === (2)) ? 1 : 0)) || ((((addr) === (3)) ? 1 : 0))) ? 1 : 0)) || ((((addr) === (4)) ? 1 : 0))) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _0002 = ((((_0002) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (32768)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _8000 = ((((_8000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (40960)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _a000 = ((((_a000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (16382)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _3ffe = ((((_3ffe) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (16384)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _4000 = ((((_4000) + (1))) | 0);
                            continue;
                        }
                        if ((((addr) === (24576)) ? 1 : 0)) {
                            i = ((((i) + (2))) | 0);
                            _6000 = ((((_6000) + (1))) | 0);
                            continue;
                        }
                    }
                }
                0;
                if (((((((len) > (65536)) ? 1 : 0)) && (((((((_0002) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_0002) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                    type = ((5) | 0);
                    if ((((((((((((((((((((((len) === (131072)) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 0)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 1)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 2)) === Number(0)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122880)) === Number(243)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122881)) === Number(237)) ? 1 : 0))) ? 1 : 0)) && (((Number(runtime.readIndex(ROM, 122882)) === Number(86)) ? 1 : 0))) ? 1 : 0)) {
                        type = ((6) | 0);
                    }
                }
                else {
                    if (((((((_8000) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_8000) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                        type = ((4) | 0);
                    }
                    else {
                        if (((((((_a000) > (((_ffff) + (2)))) ? 1 : 0)) || (((((((_a000) > (0)) ? 1 : 0)) && ((((_ffff) === (0)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                            type = ((8) | 0);
                        }
                        else {
                            if (((((((_3ffe) > (((_ffff) + (2)))) ? 1 : 0)) || ((((_3ffe) > (0)) ? 1 : 0))) ? 1 : 0)) {
                                type = ((3) | 0);
                            }
                            else {
                                if (((((((((((((_4000) > (0)) ? 1 : 0)) && ((((_6000) > (0)) ? 1 : 0))) ? 1 : 0)) && ((((_8000) > (0)) ? 1 : 0))) ? 1 : 0)) && ((((_a000) > (0)) ? 1 : 0))) ? 1 : 0)) {
                                    type = ((7) | 0);
                                }
                            }
                        }
                    }
                }
            }
            if ((((len) >= (32768)) ? 1 : 0)) {
                let x2000_3000 = ((0) | 0);
                let xd000_e000_f000 = ((0) | 0);
                let x2000_ff = ((0) | 0);
                for (let i = ((0) | 0); (((i) < (32768)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(50)) ? 1 : 0)) {
                        let addr = (((__L0 ? __L0(__addr_get_cart_type(runtime, ROM, ((i) + (1)))) : runtime.macro("get_u16le", __addr_get_cart_type(runtime, ROM, ((i) + (1)))))) & 0xffff);
                        switch (((addr) & (61440))) {
                            case 8192:
                            case 12288:
                                {
                                    i = ((((i) + (2))) | 0);
                                    x2000_3000 = ((((x2000_3000) + (1))) | 0);
                                    break;
                                }
                            case 53248:
                            case 57344:
                            case 61440:
                                {
                                    i = ((((i) + (2))) | 0);
                                    xd000_e000_f000 = ((((xd000_e000_f000) + (1))) | 0);
                                    break;
                                }
                        }
                    }
                }
                for (let i = ((8192) | 0); (((i) < (16384)) ? 1 : 0); i = ((((i) + (1))) | 0)) {
                    if (((Number(runtime.readIndex(ROM, i)) === Number(255)) ? 1 : 0)) {
                        x2000_ff = ((((x2000_ff) + (1))) | 0);
                    }
                }
                if (((((((x2000_ff) === (8192)) ? 1 : 0)) && (((((((xd000_e000_f000) > (10)) ? 1 : 0)) || ((((x2000_3000) > (10)) ? 1 : 0))) ? 1 : 0))) ? 1 : 0)) {
                    if ((((xd000_e000_f000) > (x2000_3000)) ? 1 : 0)) {
                        type = ((16) | 0);
                    }
                    else {
                        type = ((15) | 0);
                    }
                }
            }
            if (((((((len) === (32768)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 8812), "LICENSEDFROMBRODERBUND@SOFTWARE@INC", 35) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 8812), "LICENSEDFROMBRODERBUND@SOFTWARE@INC", 35))) ? 0 : 1))) ? 1 : 0)) {
                type = ((0) | 0);
            }
            if (((((((len) >= (5050)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 5043), "annakmn", 7) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 5043), "annakmn", 7))) ? 0 : 1))) ? 1 : 0)) {
                type = ((2) | 0);
            }
            if (((((((len) >= (7373)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 7363), "ASCII 1986", 10) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 7363), "ASCII 1986", 10))) ? 0 : 1))) ? 1 : 0)) {
                type = ((12) | 0);
            }
            if (((((((len) >= (27197)) ? 1 : 0)) && ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 27168), "SC-3000 BASIC Level 3 ver 1.0", 29) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 27168), "SC-3000 BASIC Level 3 ver 1.0", 29))) ? 0 : 1))) ? 1 : 0)) {
                type = ((13) | 0);
            }
            if ((((len) >= (2118)) ? 1 : 0)) {
                if (((((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 2113), "PIANO", 5) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 2113), "PIANO", 5))) ? 0 : 1)) || ((((__L1 ? __L1(__addr_get_cart_type(runtime, ROM, 2113), "music", 5) : runtime.macro("strncmp", __addr_get_cart_type(runtime, ROM, 2113), "music", 5))) ? 0 : 1))) ? 1 : 0)) {
                    type = ((14) | 0);
                }
            }
            if ((((len) === (2097152)) ? 1 : 0)) {
                type = ((18) | 0);
            }
            if ((((len) === (4194304)) ? 1 : 0)) {
                type = ((19) | 0);
            }
            if ((((len) === (8192)) ? 1 : 0)) {
                type = ((20) | 0);
            }
            return ((type) | 0);
        }
        function __addr_get_cart_type(runtime, v, i) {
            if (Array.isArray(v) || ArrayBuffer.isView(v))
                return { generatedPointer: true, source: v, offset: i };
            return runtime.addressOf(v, i);
        }
        function method_is_reset_on_load(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_image_interface(runtime) {
            const members = runtime.members;
            return "sms_card";
        }
        function method_file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        function method_sega8_cart_slot_device__is_reset_on_load(runtime) {
            const members = runtime.members;
            return 1;
        }
        function method_sega8_cart_slot_device__image_interface(runtime) {
            const members = runtime.members;
            return "sms_cart";
        }
        function method_sega8_cart_slot_device__file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        function method_sega8_card_slot_device__image_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_sega8_card_slot_device__image_brief_type_name(runtime) {
            const members = runtime.members;
            return "card";
        }
        function method_sms_card_slot_device__image_interface(runtime) {
            const members = runtime.members;
            return "sms_card";
        }
        function method_sms_card_slot_device__file_extensions(runtime) {
            const members = runtime.members;
            return "bin";
        }
        // CALL_METHOD's direct targets: each emitted method by its name.
        const __methodTable = {
            "from_string": method_from_string,
            "as_string": method_as_string,
            "is_readable": method_is_readable,
            "is_writeable": method_is_writeable,
            "is_creatable": method_is_creatable,
            "image_type_name": method_image_type_name,
            "image_brief_type_name": method_image_brief_type_name,
            "get_software_list_loader": method_get_software_list_loader,
            "device_rom_image_interface::is_readable": method_device_rom_image_interface__is_readable,
            "device_rom_image_interface::is_writeable": method_device_rom_image_interface__is_writeable,
            "device_rom_image_interface::is_creatable": method_device_rom_image_interface__is_creatable,
            "device_rom_image_interface::image_type_name": method_device_rom_image_interface__image_type_name,
            "device_rom_image_interface::image_brief_type_name": method_device_rom_image_interface__image_brief_type_name,
            "device_cartrom_image_interface::image_type_name": method_device_cartrom_image_interface__image_type_name,
            "device_cartrom_image_interface::image_brief_type_name": method_device_cartrom_image_interface__image_brief_type_name,
            "get_cart_type": method_get_cart_type,
            "is_reset_on_load": method_is_reset_on_load,
            "image_interface": method_image_interface,
            "file_extensions": method_file_extensions,
            "sega8_cart_slot_device::is_reset_on_load": method_sega8_cart_slot_device__is_reset_on_load,
            "sega8_cart_slot_device::image_interface": method_sega8_cart_slot_device__image_interface,
            "sega8_cart_slot_device::file_extensions": method_sega8_cart_slot_device__file_extensions,
            "sega8_card_slot_device::image_type_name": method_sega8_card_slot_device__image_type_name,
            "sega8_card_slot_device::image_brief_type_name": method_sega8_card_slot_device__image_brief_type_name,
            "sms_card_slot_device::image_interface": method_sms_card_slot_device__image_interface,
            "sms_card_slot_device::file_extensions": method_sms_card_slot_device__file_extensions
        };
        return __methodTable;
    })(),
};
export const device = definition;
export default device;
