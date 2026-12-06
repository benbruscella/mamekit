// Structural decoder for generated board.json.
//
// Every consumer previously reached the IR through `data as unknown as
// BoardIr`, which turns a malformed or version-skewed artifact into an
// undefined-property crash somewhere deep in execution. decodeBoardIr() is the
// one boundary where untrusted JSON becomes BoardIr, and it reports the JSON
// field path plus the MAME source span the compiler recorded for that node.
import { BOARD_IR_SCHEMA_VERSION } from "./version.js";
export class BoardIrError extends Error {
    diagnostics;
    constructor(subject, diagnostics) {
        super(`${subject}: board IR is invalid\n` +
            diagnostics
                .map(diagnostic => `  ${diagnostic.path}: ${diagnostic.message}` +
                (diagnostic.source ? ` (${diagnostic.source.file}:${diagnostic.source.line})` : ''))
                .join('\n'));
        this.name = 'BoardIrError';
        this.diagnostics = diagnostics;
    }
}
class Reader {
    diagnostics = [];
    fail(path, message, source) {
        this.diagnostics.push(source ? { path, message, source } : { path, message });
    }
    object(value, path, source) {
        if (typeof value !== 'object' || value === null || Array.isArray(value)) {
            this.fail(path, `expected an object, got ${describe(value)}`, source);
            return {};
        }
        return value;
    }
    array(value, path, source) {
        if (!Array.isArray(value)) {
            this.fail(path, `expected an array, got ${describe(value)}`, source);
            return [];
        }
        return value;
    }
    number(value, path, source) {
        if (typeof value !== 'number' || !Number.isFinite(value)) {
            this.fail(path, `expected a finite number, got ${describe(value)}`, source);
            return 0;
        }
        return value;
    }
    string(value, path, source) {
        if (typeof value !== 'string' || !value.length) {
            this.fail(path, `expected a non-empty string, got ${describe(value)}`, source);
            return '';
        }
        return value;
    }
    optionalString(value, path, source) {
        if (value === undefined)
            return;
        this.string(value, path, source);
    }
    optionalNumber(value, path, source) {
        if (value === undefined)
            return;
        this.number(value, path, source);
    }
}
function describe(value) {
    if (value === null)
        return 'null';
    if (Array.isArray(value))
        return 'an array';
    return typeof value;
}
function sourceOf(value) {
    const source = value.source;
    if (typeof source !== 'object' || source === null)
        return undefined;
    const { file, line } = source;
    if (typeof file !== 'string' || typeof line !== 'number')
        return undefined;
    return { file, line };
}
/**
 * Decode a generated board artifact. Throws BoardIrError listing every problem
 * found rather than the first, so one regeneration fixes the whole artifact.
 */
export function decodeBoardIr(value, subject = 'board') {
    const reader = new Reader();
    const root = reader.object(value, '');
    const schemaVersion = root.schemaVersion;
    if (schemaVersion !== BOARD_IR_SCHEMA_VERSION) {
        reader.fail('schemaVersion', `artifact declares ${describe(schemaVersion) === 'number' ? schemaVersion : describe(schemaVersion)}, ` +
            `this compiler reads ${BOARD_IR_SCHEMA_VERSION} — regenerate the target`);
        // A version mismatch makes every field below unreliable; stop here so the
        // report names the real cause instead of fifty downstream symptoms.
        throw new BoardIrError(subject, reader.diagnostics);
    }
    const game = reader.string(root.game, 'game');
    reader.string(root.family, 'family');
    reader.string(root.driverFile, 'driverFile');
    decodeCallbacks(reader, root.callbacks);
    decodeConnections(reader, root.connections);
    decodeExecution(reader, root.execution);
    decodeDevices(reader, root.devices);
    decodeHandlers(reader, root.handlers);
    decodeMaps(reader, root.maps);
    decodeStateMembers(reader, root.stateMembers);
    decodeVideo(reader, root.video);
    decodeVideoExecution(reader, root.videoExecution);
    decodeSound(reader, root.sound);
    decodeComposition(reader, root.composition);
    if (reader.diagnostics.length) {
        throw new BoardIrError(game || subject, reader.diagnostics);
    }
    return value;
}
function decodeVideoExecution(reader, value) {
    if (value === undefined)
        return;
    const plan = reader.object(value, 'videoExecution');
    if (plan.directScreen !== undefined) {
        reader.fail('videoExecution.directScreen', 'a screen update runs as its handler; no direct executor exists');
    }
    for (const [index, raw] of reader.array(plan.bitmapMembers, 'videoExecution.bitmapMembers').entries()) {
        const path = `videoExecution.bitmapMembers[${index}]`;
        const bitmap = reader.object(raw, path);
        reader.string(bitmap.member, `${path}.member`);
        const count = reader.number(bitmap.count, `${path}.count`);
        if (!Number.isSafeInteger(count) || count < 0)
            reader.fail(`${path}.count`, 'expected a non-negative integer');
    }
}
function decodeStateMembers(reader, value) {
    if (value === undefined)
        return;
    for (const [index, entry] of reader.array(value, 'stateMembers').entries()) {
        const path = `stateMembers[${index}]`;
        const member = reader.object(entry, path);
        reader.string(member.name, `${path}.name`);
        if (member.delegate !== undefined && member.delegate !== true)
            reader.fail(`${path}.delegate`, 'is true when present');
        if (member.delegate === true)
            continue;
        if (member.pointer !== undefined && member.pointer !== true)
            reader.fail(`${path}.pointer`, 'is true when present');
        if (member.pointer === true)
            continue;
        if (member.fields !== undefined) {
            for (const [position, raw] of reader.array(member.fields, `${path}.fields`).entries()) {
                const field = reader.object(raw, `${path}.fields[${position}]`);
                reader.string(field.name, `${path}.fields[${position}].name`);
                const width = reader.number(field.bits, `${path}.fields[${position}].bits`);
                if (![1, 8, 16, 32].includes(width))
                    reader.fail(`${path}.fields[${position}].bits`, `declares ${width}, which is not a C integer width`);
                reader.optionalNumber(field.initial, `${path}.fields[${position}].initial`);
            }
            reader.optionalNumber(member.arrayLength, `${path}.arrayLength`);
            continue;
        }
        const bits = reader.number(member.bits, `${path}.bits`);
        if (![1, 8, 16, 32].includes(bits)) {
            reader.fail(`${path}.bits`, `declares ${bits}, which is not a C integer width`);
        }
        reader.optionalNumber(member.arrayLength, `${path}.arrayLength`);
        reader.optionalNumber(member.initial, `${path}.initial`);
        if (member.vector !== undefined && member.vector !== true)
            reader.fail(`${path}.vector`, 'is true when present');
    }
}
function decodeCallbacks(reader, value) {
    for (const [index, entry] of reader.array(value, 'callbacks').entries()) {
        const path = `callbacks[${index}]`;
        const callback = reader.object(entry, path);
        const source = sourceOf(callback);
        reader.string(callback.id, `${path}.id`, source);
        reader.string(callback.ownerTag, `${path}.ownerTag`, source);
        reader.string(callback.signal, `${path}.signal`, source);
        reader.string(callback.operation, `${path}.operation`, source);
        reader.optionalNumber(callback.slot, `${path}.slot`, source);
        for (const field of ['periodHz', 'scanlineStart', 'scanlineIncrement', 'quantumSeconds', 'slots']) {
            reader.optionalNumber(callback[field], `${path}.${field}`, source);
        }
        for (const field of ['targetTag', 'targetClass', 'targetMethod', 'targetPort', 'targetSpace', 'inputLine', 'periodAttoseconds', 'startDelayAttoseconds']) {
            reader.optionalString(callback[field], `${path}.${field}`, source);
        }
        if (callback.delivery !== undefined && !DELIVERIES.has(callback.delivery)) {
            reader.fail(`${path}.delivery`, `unknown delivery mode ${describe(callback.delivery)}`, source);
        }
        if (callback.transforms !== undefined) {
            for (const [position, transform] of reader.array(callback.transforms, `${path}.transforms`, source).entries()) {
                reader.string(transform, `${path}.transforms[${position}]`, source);
            }
        }
        if (callback.scanlines !== undefined) {
            for (const [position, scanline] of reader.array(callback.scanlines, `${path}.scanlines`, source).entries()) {
                reader.number(scanline, `${path}.scanlines[${position}]`, source);
            }
        }
    }
}
const EFFECT_KINDS = new Set([
    'cpu-line', 'device-method', 'handler', 'port-read', 'cpu-space-read', 'constant',
    'video-control', 'audio-control', 'audio-write', 'perfect-quantum', 'unconnected',
]);
const CPU_LINES = new Set([
    'irq', 'irq1', 'irq2', 'irq3', 'irq4', 'irq5', 'irq6', 'irq7',
    'firq', 'nmi', 'reset', 'halt', 'busreq', 'core',
]);
const DELIVERIES = new Set(['hold', 'assert', 'pulse', 'clear', 'level']);
const TRANSFORM_KINDS = new Set(['invert', 'mask', 'bit', 'rshift', 'lshift']);
/**
 * Connections are the executable wiring, so a malformed one is exactly what
 * this boundary exists to stop reaching the runtime.
 */
function decodeConnections(reader, value) {
    for (const [index, entry] of reader.array(value, 'connections').entries()) {
        const path = `connections[${index}]`;
        const connection = reader.object(entry, path);
        const source = sourceOf(connection);
        reader.string(connection.callbackId, `${path}.callbackId`, source);
        const effect = reader.object(connection.effect, `${path}.effect`, source);
        const kind = effect.kind;
        if (typeof kind !== 'string' || !EFFECT_KINDS.has(kind)) {
            reader.fail(`${path}.effect.kind`, `expected one of ${[...EFFECT_KINDS].join(', ')}, got ${describe(kind)}`, source);
        }
        else if (kind === 'cpu-line') {
            reader.string(effect.tag, `${path}.effect.tag`, source);
            if (!CPU_LINES.has(effect.line)) {
                reader.fail(`${path}.effect.line`, `unknown CPU line ${describe(effect.line)}`, source);
            }
            if (effect.line === 'busreq' || effect.line === 'core')
                reader.string(effect.input, `${path}.effect.input`, source);
            else
                reader.optionalString(effect.input, `${path}.effect.input`, source);
            if (!DELIVERIES.has(effect.delivery)) {
                reader.fail(`${path}.effect.delivery`, `unknown delivery mode ${describe(effect.delivery)}`, source);
            }
        }
        else if (kind === 'device-method' || kind === 'audio-write') {
            reader.string(effect.tag, `${path}.effect.tag`, source);
            reader.string(effect.method, `${path}.effect.method`, source);
        }
        else if (kind === 'handler') {
            reader.string(effect.handler, `${path}.effect.handler`, source);
        }
        else if (kind === 'port-read') {
            reader.string(effect.port, `${path}.effect.port`, source);
        }
        else if (kind === 'cpu-space-read') {
            reader.string(effect.tag, `${path}.effect.tag`, source);
            if (effect.space !== 'program')
                reader.fail(`${path}.effect.space`, `unknown CPU space ${describe(effect.space)}`, source);
        }
        else if (kind === 'constant') {
            reader.number(effect.value, `${path}.effect.value`, source);
        }
        else if (kind === 'video-control') {
            reader.string(effect.control, `${path}.effect.control`, source);
        }
        else if (kind === 'audio-control') {
            reader.string(effect.tag, `${path}.effect.tag`, source);
            reader.string(effect.control, `${path}.effect.control`, source);
            reader.optionalNumber(effect.offset, `${path}.effect.offset`, source);
        }
        else if (kind === 'perfect-quantum') {
            reader.number(effect.seconds, `${path}.effect.seconds`, source);
        }
        for (const [position, raw] of reader.array(connection.transforms, `${path}.transforms`, source).entries()) {
            const transformPath = `${path}.transforms[${position}]`;
            const transform = reader.object(raw, transformPath, source);
            const transformKind = transform.kind;
            if (typeof transformKind !== 'string' || !TRANSFORM_KINDS.has(transformKind)) {
                reader.fail(`${transformPath}.kind`, `expected one of ${[...TRANSFORM_KINDS].join(', ')}, got ${describe(transformKind)}`, source);
                continue;
            }
            if (transformKind === 'mask')
                reader.number(transform.value, `${transformPath}.value`, source);
            if (transformKind === 'bit')
                reader.number(transform.bit, `${transformPath}.bit`, source);
            if (transformKind === 'rshift' || transformKind === 'lshift') {
                reader.number(transform.bits, `${transformPath}.bits`, source);
            }
        }
    }
}
function decodeVideo(reader, value) {
    if (value === undefined)
        return;
    const video = reader.object(value, 'video');
    const source = sourceOf(video);
    for (const [index, entry] of reader.array(video.gfx, 'video.gfx', source).entries()) {
        const path = `video.gfx[${index}]`;
        const gfx = reader.object(entry, path, source);
        reader.string(gfx.region, `${path}.region`, source);
        for (const field of ['offset', 'colorBase', 'colorCount', 'xscale', 'yscale']) {
            reader.number(gfx[field], `${path}.${field}`, source);
        }
        const layout = reader.object(gfx.layout, `${path}.layout`, source);
        for (const field of ['width', 'height', 'planes', 'charIncrement']) {
            reader.number(layout[field], `${path}.layout.${field}`, source);
        }
    }
    for (const [index, entry] of reader.array(video.tilemaps, 'video.tilemaps', source).entries()) {
        const path = `video.tilemaps[${index}]`;
        const tilemap = reader.object(entry, path, source);
        reader.string(tilemap.member, `${path}.member`, source);
        reader.string(tilemap.mapper, `${path}.mapper`, source);
        reader.string(tilemap.tileInfo, `${path}.tileInfo`, source);
        for (const field of ['tileWidth', 'tileHeight', 'columns', 'rows']) {
            reader.number(tilemap[field], `${path}.${field}`, source);
        }
    }
    if (video.ramPalette !== undefined) {
        const palette = reader.object(video.ramPalette, 'video.ramPalette', source);
        reader.string(palette.tag, 'video.ramPalette.tag', source);
        reader.number(palette.entries, 'video.ramPalette.entries', source);
        reader.number(palette.bytesPerEntry, 'video.ramPalette.bytesPerEntry', source);
        if (palette.converter !== undefined)
            reader.string(palette.converter, 'video.ramPalette.converter', source);
        if (palette.endianness !== undefined) {
            const endianness = reader.string(palette.endianness, 'video.ramPalette.endianness', source);
            if (endianness !== 'little' && endianness !== 'big') {
                throw new Error(`${source}: video.ramPalette.endianness must be "little" or "big"`);
            }
        }
        for (const [index, channel] of reader.array(palette.channels, 'video.ramPalette.channels', source).entries()) {
            const path = `video.ramPalette.channels[${index}]`;
            const decoded = reader.object(channel, path, source);
            reader.number(decoded.bits, `${path}.bits`, source);
            reader.number(decoded.shift, `${path}.shift`, source);
        }
    }
}
function decodeSound(reader, value) {
    if (value === undefined)
        return;
    const sound = reader.object(value, 'sound');
    reader.string(sound.kind, 'sound.kind');
    reader.string(sound.deviceTag, 'sound.deviceTag');
    reader.string(sound.deviceType, 'sound.deviceType');
    reader.number(sound.controlOffset, 'sound.controlOffset');
    for (const field of ['writeMethods', 'enableMethods']) {
        for (const [index, method] of reader.array(sound[field], `sound.${field}`).entries()) {
            reader.string(method, `sound.${field}[${index}]`);
        }
    }
    if (sound.deviceTags !== undefined) {
        for (const [index, tag] of reader.array(sound.deviceTags, 'sound.deviceTags').entries()) {
            reader.string(tag, `sound.deviceTags[${index}]`);
        }
    }
    for (const [index, entry] of reader.array(sound.routes ?? [], 'sound.routes').entries()) {
        const path = `sound.routes[${index}]`;
        const route = reader.object(entry, path);
        for (const field of ['chip', 'channel', 'gain'])
            reader.number(route[field], `${path}.${field}`);
        reader.string(route.target, `${path}.target`);
        if (route.stereo !== undefined) {
            const stereo = reader.array(route.stereo, `${path}.stereo`);
            if (stereo.length !== 2)
                reader.fail(`${path}.stereo`, 'a stereo route has a left and a right gain');
            stereo.forEach((gain, side) => reader.number(gain, `${path}.stereo[${side}]`));
        }
    }
}
function decodeExecution(reader, value) {
    const execution = reader.object(value, 'execution');
    const cpus = reader.array(execution.cpus, 'execution.cpus');
    if (!cpus.length)
        reader.fail('execution.cpus', 'a board must declare at least one CPU');
    for (const [index, entry] of cpus.entries()) {
        const path = `execution.cpus[${index}]`;
        const cpu = reader.object(entry, path);
        const source = sourceOf(cpu);
        reader.string(cpu.tag, `${path}.tag`, source);
        reader.optionalString(cpu.type, `${path}.type`, source);
        reader.number(cpu.clock, `${path}.clock`, source);
        reader.string(cpu.region, `${path}.region`, source);
        if (cpu.space !== undefined)
            decodeAddressSpace(reader, cpu.space, `${path}.space`, source);
        if (cpu.ranges !== undefined)
            decodeRanges(reader, cpu.ranges, `${path}.ranges`, source);
        if (cpu.opcode !== undefined) {
            const opcode = reader.object(cpu.opcode, `${path}.opcode`, source);
            reader.string(opcode.region, `${path}.opcode.region`, source);
            decodeRanges(reader, opcode.ranges, `${path}.opcode.ranges`, source);
            reader.optionalNumber(opcode.globalMask, `${path}.opcode.globalMask`, source);
        }
        if (cpu.io !== undefined) {
            const io = reader.object(cpu.io, `${path}.io`, source);
            decodeRanges(reader, io.ranges, `${path}.io.ranges`, source);
            if (io.space !== undefined)
                decodeAddressSpace(reader, io.space, `${path}.io.space`, source);
        }
        if (cpu.data !== undefined) {
            const data = reader.object(cpu.data, `${path}.data`, source);
            decodeRanges(reader, data.ranges, `${path}.data.ranges`, source);
            reader.optionalNumber(data.globalMask, `${path}.data.globalMask`, source);
            if (data.space !== undefined)
                decodeAddressSpace(reader, data.space, `${path}.data.space`, source);
        }
    }
    if (execution.bankDevices !== undefined) {
        for (const [index, entry] of reader.array(execution.bankDevices, 'execution.bankDevices').entries()) {
            const path = `execution.bankDevices[${index}]`;
            const bank = reader.object(entry, path);
            const source = sourceOf(bank);
            reader.string(bank.tag, `${path}.tag`, source);
            reader.optionalString(bank.member, `${path}.member`, source);
            for (const field of ['dataWidth', 'addrWidth', 'stride']) {
                reader.number(bank[field], `${path}.${field}`, source);
            }
            decodeRanges(reader, bank.ranges, `${path}.ranges`, source);
            reader.optionalNumber(bank.mask, `${path}.mask`, source);
        }
    }
    if (execution.participants !== undefined) {
        for (const [index, entry] of reader.array(execution.participants, 'execution.participants').entries()) {
            const path = `execution.participants[${index}]`;
            const participant = reader.object(entry, path);
            reader.string(participant.tag, `${path}.tag`);
            reader.string(participant.kind, `${path}.kind`);
            reader.number(participant.clock, `${path}.clock`);
            reader.optionalNumber(participant.cycleClock, `${path}.cycleClock`);
            if (participant.space !== undefined) {
                decodeAddressSpace(reader, participant.space, `${path}.space`);
            }
        }
    }
    for (const field of ['startHandlers', 'resetHandlers']) {
        if (execution[field] !== undefined) {
            for (const [index, handler] of reader.array(execution[field], `execution.${field}`).entries()) {
                reader.string(handler, `execution.${field}[${index}]`);
            }
        }
    }
    if (execution.initDelegates !== undefined) {
        for (const [index, delegate] of reader.array(execution.initDelegates, 'execution.initDelegates').entries()) {
            const path = `execution.initDelegates[${index}]`;
            reader.string(reader.object(delegate, path).member, `${path}.member`);
            reader.string(reader.object(delegate, path).handler, `${path}.handler`);
        }
    }
    if (execution.regionObjects !== undefined) {
        for (const [member, tag] of Object.entries(reader.object(execution.regionObjects, 'execution.regionObjects'))) {
            reader.string(tag, `execution.regionObjects.${member}`);
        }
    }
    if (execution.memoryBanks !== undefined) {
        for (const [index, bank] of reader.array(execution.memoryBanks, 'execution.memoryBanks').entries()) {
            const path = `execution.memoryBanks[${index}]`;
            reader.string(reader.object(bank, path).member, `${path}.member`);
            reader.string(reader.object(bank, path).tag, `${path}.tag`);
        }
    }
    reader.optionalNumber(execution.maximumQuantum, 'execution.maximumQuantum');
    reader.optionalNumber(execution.streamsUpdateFrequency, 'execution.streamsUpdateFrequency');
    if (execution.executeDevices !== undefined) {
        for (const [index, entry] of reader.array(execution.executeDevices, 'execution.executeDevices').entries()) {
            const device = reader.object(entry, `execution.executeDevices[${index}]`);
            reader.string(device.tag, `execution.executeDevices[${index}].tag`);
            reader.optionalNumber(device.minCycles, `execution.executeDevices[${index}].minCycles`);
        }
    }
    const screen = reader.object(execution.screen, 'execution.screen');
    const screenSource = sourceOf(screen);
    for (const field of ['width', 'height', 'refresh', 'vtotal', 'vbstart', 'rotate']) {
        reader.number(screen[field], `execution.screen.${field}`, screenSource);
    }
    reader.optionalString(screen.ownerTag, 'execution.screen.ownerTag', screenSource);
    reader.optionalString(screen.ownerKind, 'execution.screen.ownerKind', screenSource);
    reader.optionalNumber(screen.pixelClock, 'execution.screen.pixelClock', screenSource);
    reader.optionalString(screen.frameAttoseconds, 'execution.screen.frameAttoseconds', screenSource);
    reader.optionalString(screen.scanlineCallback, 'execution.screen.scanlineCallback', screenSource);
    for (const [index, entry] of reader.array(execution.frameEvents, 'execution.frameEvents').entries()) {
        const path = `execution.frameEvents[${index}]`;
        const event = reader.object(entry, path);
        const source = sourceOf(event);
        reader.string(event.callbackId, `${path}.callbackId`, source);
        reader.string(event.ownerTag, `${path}.ownerTag`, source);
        reader.string(event.signal, `${path}.signal`, source);
        reader.number(event.line, `${path}.line`, source);
        reader.number(event.state, `${path}.state`, source);
        reader.optionalNumber(event.frequency, `${path}.frequency`, source);
        reader.optionalString(event.periodAttoseconds, `${path}.periodAttoseconds`, source);
        reader.optionalString(event.firstAttoseconds, `${path}.firstAttoseconds`, source);
    }
    if (execution.spaceAccessors !== undefined) {
        for (const [index, entry] of reader.array(execution.spaceAccessors, 'execution.spaceAccessors').entries()) {
            const accessor = reader.object(entry, `execution.spaceAccessors[${index}]`);
            reader.string(accessor.member, `execution.spaceAccessors[${index}].member`);
            reader.string(accessor.cpu, `execution.spaceAccessors[${index}].cpu`);
            if (!['program', 'io', 'opcodes'].includes(String(accessor.space))) {
                reader.fail(`execution.spaceAccessors[${index}].space`, 'not an address space');
            }
        }
    }
    if (execution.banks !== undefined) {
        for (const [index, entry] of reader.array(execution.banks, 'execution.banks').entries()) {
            const path = `execution.banks[${index}]`;
            const bank = reader.object(entry, path);
            const source = sourceOf(bank);
            reader.string(bank.tag, `${path}.tag`, source);
            reader.optionalString(bank.region, `${path}.region`, source);
            reader.optionalString(bank.device, `${path}.device`, source);
            if (bank.entryRegions !== undefined) {
                for (const [position, region] of reader.array(bank.entryRegions, `${path}.entryRegions`, source).entries()) {
                    if (region !== null)
                        reader.string(region, `${path}.entryRegions[${position}]`, source);
                }
            }
            reader.optionalNumber(bank.dynamicShift, `${path}.dynamicShift`, source);
            if (bank.entryMembers !== undefined) {
                for (const [position, member] of reader.array(bank.entryMembers, `${path}.entryMembers`, source).entries()) {
                    if (member !== null)
                        reader.string(member, `${path}.entryMembers[${position}]`, source);
                }
            }
            const offsets = reader.array(bank.entryOffsets, `${path}.entryOffsets`, source);
            if (!offsets.some(offset => typeof offset === 'number')) {
                reader.fail(`${path}.entryOffsets`, 'no bank entry is configured', source);
            }
            for (const [position, offset] of offsets.entries()) {
                if (offset === null)
                    continue;
                reader.number(offset, `${path}.entryOffsets[${position}]`, source);
            }
        }
    }
}
function decodeAddressSpace(reader, value, path, source) {
    const space = reader.object(value, path, source);
    reader.string(space.ownerTag, `${path}.ownerTag`, source);
    reader.string(space.name, `${path}.name`, source);
    reader.number(space.dataWidth, `${path}.dataWidth`, source);
    reader.number(space.addressShift, `${path}.addressShift`, source);
    reader.string(space.endianness, `${path}.endianness`, source);
}
function decodeRanges(reader, value, path, source) {
    const kinds = new Set(['rom', 'ram', 'handler', 'nop']);
    for (const [index, entry] of reader.array(value, path, source).entries()) {
        const rangePath = `${path}[${index}]`;
        const range = reader.object(entry, rangePath, source);
        const start = reader.number(range.start, `${rangePath}.start`, source);
        const end = reader.number(range.end, `${rangePath}.end`, source);
        reader.optionalNumber(range.mirror, `${rangePath}.mirror`, source);
        reader.optionalNumber(range.umask, `${rangePath}.umask`, source);
        reader.optionalString(range.region, `${rangePath}.region`, source);
        reader.optionalNumber(range.romOffset, `${rangePath}.romOffset`, source);
        reader.optionalString(range.viewTag, `${rangePath}.viewTag`, source);
        reader.optionalNumber(range.viewEntry, `${rangePath}.viewEntry`, source);
        if (end < start) {
            reader.fail(rangePath, `range ends (${hex(end)}) before it starts (${hex(start)})`, source);
        }
        if (!kinds.has(range.kind)) {
            reader.fail(`${rangePath}.kind`, `expected one of ${[...kinds].join(', ')}, got ${describe(range.kind)}`, source);
        }
        reader.optionalString(range.read, `${rangePath}.read`, source);
        reader.optionalString(range.write, `${rangePath}.write`, source);
        reader.optionalString(range.share, `${rangePath}.share`, source);
        reader.optionalString(range.bank, `${rangePath}.bank`, source);
    }
}
function decodeDevices(reader, value) {
    if (value === undefined)
        return;
    for (const [index, entry] of reader.array(value, 'devices').entries()) {
        const path = `devices[${index}]`;
        const device = reader.object(entry, path);
        const source = sourceOf(device);
        reader.string(device.id, `${path}.id`, source);
        reader.string(device.tag, `${path}.tag`, source);
        reader.string(device.type, `${path}.type`, source);
        reader.optionalString(device.hostTag, `${path}.hostTag`, source);
        reader.optionalString(device.resetHandler, `${path}.resetHandler`, source);
        if (device.imageInterface !== undefined && device.imageInterface !== true) {
            reader.fail(`${path}.imageInterface`, 'expected true when present', source);
        }
        if (device.interfaceHandlers !== undefined) {
            for (const [position, name] of reader.array(device.interfaceHandlers, `${path}.interfaceHandlers`, source).entries()) {
                reader.string(name, `${path}.interfaceHandlers[${position}]`, source);
            }
        }
        if (device.cardMembers !== undefined) {
            for (const [position, name] of reader.array(device.cardMembers, `${path}.cardMembers`, source).entries()) {
                reader.string(name, `${path}.cardMembers[${position}]`, source);
            }
        }
        reader.optionalString(device.member, `${path}.member`, source);
        reader.optionalNumber(device.clock, `${path}.clock`, source);
        if (device.memoryAllocations !== undefined) {
            const allocations = reader.object(device.memoryAllocations, `${path}.memoryAllocations`, source);
            for (const [member, raw] of Object.entries(allocations)) {
                const allocationPath = `${path}.memoryAllocations.${member}`;
                const allocation = reader.object(raw, allocationPath, source);
                const bytes = reader.number(allocation.bytes, `${allocationPath}.bytes`, source);
                const fill = reader.number(allocation.fill, `${allocationPath}.fill`, source);
                if (!Number.isSafeInteger(bytes) || bytes <= 0) {
                    reader.fail(`${allocationPath}.bytes`, 'expected a positive safe integer', source);
                }
                if (!Number.isInteger(fill) || fill < 0 || fill > 255) {
                    reader.fail(`${allocationPath}.fill`, 'expected a byte from 0 to 255', source);
                }
                if (allocation.runs !== undefined) {
                    let covered = 0;
                    for (const [position, run] of reader.array(allocation.runs, `${allocationPath}.runs`, source).entries()) {
                        const pair = reader.array(run, `${allocationPath}.runs[${position}]`, source);
                        const value = reader.number(pair[0], `${allocationPath}.runs[${position}][0]`, source);
                        const count = reader.number(pair[1], `${allocationPath}.runs[${position}][1]`, source);
                        if (pair.length !== 2 || !Number.isInteger(value) || value < 0 || value > 255 || !Number.isSafeInteger(count) || count <= 0) {
                            reader.fail(`${allocationPath}.runs[${position}]`, 'expected [byte, positive count]', source);
                        }
                        covered += count;
                    }
                    if (covered !== bytes)
                        reader.fail(`${allocationPath}.runs`, `expected runs covering ${bytes} bytes, got ${covered}`, source);
                }
            }
        }
        if (device.addressMaps !== undefined) {
            for (const [position, raw] of reader.array(device.addressMaps, `${path}.addressMaps`, source).entries()) {
                const mapPath = `${path}.addressMaps[${position}]`;
                const map = reader.object(raw, mapPath, source);
                reader.number(map.index, `${mapPath}.index`, source);
                decodeRanges(reader, map.ranges, `${mapPath}.ranges`, source);
            }
        }
        if (device.addressSpaces !== undefined) {
            for (const [position, raw] of reader.array(device.addressSpaces, `${path}.addressSpaces`, source).entries()) {
                const spacePath = `${path}.addressSpaces[${position}]`;
                const space = reader.object(raw, spacePath, source);
                decodeAddressSpace(reader, space.semantics, `${spacePath}.semantics`, source);
                decodeRanges(reader, space.ranges, `${spacePath}.ranges`, source);
            }
        }
    }
}
function decodeComposition(reader, value) {
    if (value === undefined)
        return;
    const composition = reader.object(value, 'composition');
    for (const [index, raw] of reader.array(composition.machines, 'composition.machines').entries()) {
        const machine = reader.object(raw, `composition.machines[${index}]`);
        reader.string(machine.id, `composition.machines[${index}].id`);
        reader.string(machine.role, `composition.machines[${index}].role`);
    }
    for (const [index, raw] of reader.array(composition.buses, 'composition.buses').entries()) {
        const bus = reader.object(raw, `composition.buses[${index}]`);
        reader.string(bus.id, `composition.buses[${index}].id`);
        reader.string(bus.kind, `composition.buses[${index}].kind`);
        reader.array(bus.participants, `composition.buses[${index}].participants`);
    }
    for (const [index, raw] of reader.array(composition.media, 'composition.media').entries()) {
        const medium = reader.object(raw, `composition.media[${index}]`);
        reader.string(medium.id, `composition.media[${index}].id`);
        reader.string(medium.kind, `composition.media[${index}].kind`);
        reader.string(medium.machine, `composition.media[${index}].machine`);
    }
}
function decodeHandlers(reader, value) {
    if (value === undefined)
        return;
    for (const [index, entry] of reader.array(value, 'handlers').entries()) {
        const path = `handlers[${index}]`;
        const handler = reader.object(entry, path);
        const source = sourceOf(handler);
        reader.string(handler.id, `${path}.id`, source);
        reader.string(handler.ownerClass, `${path}.ownerClass`, source);
        reader.string(handler.method, `${path}.method`, source);
        if (handler.program === undefined)
            continue;
        const program = reader.object(handler.program, `${path}.program`, source);
        reader.array(program.operations, `${path}.program.operations`, source);
        reader.array(program.diagnostics, `${path}.program.diagnostics`, source);
    }
}
function decodeMaps(reader, value) {
    if (value === undefined)
        return;
    for (const [index, entry] of reader.array(value, 'maps').entries()) {
        const path = `maps[${index}]`;
        const map = reader.object(entry, path);
        const source = sourceOf(map);
        reader.string(map.id, `${path}.id`, source);
        reader.string(map.className, `${path}.className`, source);
        reader.string(map.name, `${path}.name`, source);
        for (const [position, rangeEntry] of reader.array(map.ranges, `${path}.ranges`, source).entries()) {
            const rangePath = `${path}.ranges[${position}]`;
            const range = reader.object(rangeEntry, rangePath, source);
            const rangeSource = sourceOf(range) ?? source;
            reader.string(range.id, `${rangePath}.id`, rangeSource);
            reader.number(range.start, `${rangePath}.start`, rangeSource);
            reader.number(range.end, `${rangePath}.end`, rangeSource);
            reader.optionalString(range.read, `${rangePath}.read`, rangeSource);
            reader.optionalString(range.write, `${rangePath}.write`, rangeSource);
        }
    }
}
function hex(value) {
    return `0x${(value >>> 0).toString(16)}`;
}
