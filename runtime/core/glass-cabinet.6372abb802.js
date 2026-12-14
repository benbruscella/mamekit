/**
 * Glass Cabinet: live hardware X-Ray, Click-a-Pixel provenance, and universal
 * RAM Lab for every compiled machine.
 *
 * A MAMEKIT host feature (ARCHITECTURE.md section 8): it knows no chip or game
 * by name — everything shown comes straight from `board.inspect()` (the live
 * CPUs, devices, address maps, shares, and MAME C++ provenance compiled from
 * the Knowledge Graph) and the live framebuffer. Zero cost when closed.
 */
import { DECK_GOLD, titleButton } from "./controls.js";
/** Build a direct GitHub permalink into MAMEDEV's source tree at the pinned release. */
export function mameSourceUrl(file, line, tag = 'mame0289') {
    const clean = file.replace(/^\/+/, '');
    return `https://github.com/mamedev/mame/blob/${encodeURIComponent(tag)}/${clean}${line ? `#L${line}` : ''}`;
}
/** Map a display-space pixel (after cabinet rotation) back to native framebuffer coordinates. */
export function displayToNativePixel(dx, dy, dispW, dispH, nativeW, nativeH, rotate) {
    const cx = Math.max(0, Math.min(dispW - 1, Math.floor(dx)));
    const cy = Math.max(0, Math.min(dispH - 1, Math.floor(dy)));
    let nx = cx;
    let ny = cy;
    if (rotate === 90) {
        // ROT90 clockwise: display(x, y) came from native(y, nativeH - 1 - x)
        nx = cy;
        ny = nativeH - 1 - cx;
    }
    else if (rotate === 270) {
        // ROT270 (90 CCW): display(x, y) came from native(nativeW - 1 - y, x)
        nx = nativeW - 1 - cy;
        ny = cx;
    }
    else if (rotate === 180) {
        nx = nativeW - 1 - cx;
        ny = nativeH - 1 - cy;
    }
    return {
        x: Math.max(0, Math.min(nativeW - 1, nx)),
        y: Math.max(0, Math.min(nativeH - 1, ny)),
    };
}
/** Unpack canvas ImageData ABGR (`0xAABBGGRR`) into RGB channels and `#RRGGBB`. */
export function unpackPixel(abgr) {
    const r = abgr & 0xff;
    const g = (abgr >>> 8) & 0xff;
    const b = (abgr >>> 16) & 0xff;
    const hex = `#${[r, g, b].map(c => c.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    return { r, g, b, hex };
}
/**
 * Pure universal RAM hunter and freezer across all board shares (`videoram`,
 * `mainram`, etc.). Snapshot RAM, play a moment, filter by how bytes moved,
 * then poke or freeze any matching address live.
 */
export class MemoryHunter {
    baseline = new Map();
    candidates = null;
    freezes = new Map();
    /** Capture a baseline snapshot of every share and reset candidate filtering. */
    snapshot(shares) {
        this.baseline.clear();
        let total = 0;
        for (const share of shares) {
            this.baseline.set(share.tag, new Uint8Array(share.bytes));
            total += share.bytes.length;
        }
        this.candidates = null;
        return total;
    }
    /** Narrow candidates against the last baseline, then update baseline to current bytes. */
    filter(shares, op, targetValue) {
        const byTag = new Map(shares.map(s => [s.tag, s.bytes]));
        if (!this.baseline.size)
            this.snapshot(shares);
        const matches = (prev, curr) => {
            switch (op) {
                case 'changed': return curr !== prev;
                case 'unchanged': return curr === prev;
                case 'increased': return curr > prev;
                case 'decreased': return curr < prev;
                case 'equal': return targetValue !== undefined && curr === (targetValue & 0xff);
            }
        };
        const nextCandidates = [];
        const hits = [];
        if (this.candidates === null) {
            for (const share of shares) {
                const base = this.baseline.get(share.tag);
                if (!base)
                    continue;
                const len = Math.min(base.length, share.bytes.length);
                for (let offset = 0; offset < len; offset++) {
                    const prev = base[offset];
                    const curr = share.bytes[offset];
                    if (matches(prev, curr)) {
                        nextCandidates.push({ share: share.tag, offset });
                        if (hits.length < 200)
                            hits.push({ share: share.tag, offset, previous: prev, current: curr });
                    }
                }
            }
        }
        else {
            for (const cand of this.candidates) {
                const bytes = byTag.get(cand.share);
                const base = this.baseline.get(cand.share);
                if (!bytes || !base || cand.offset >= bytes.length)
                    continue;
                const prev = base[cand.offset];
                const curr = bytes[cand.offset];
                if (matches(prev, curr)) {
                    nextCandidates.push(cand);
                    if (hits.length < 200)
                        hits.push({ share: cand.share, offset: cand.offset, previous: prev, current: curr });
                }
            }
        }
        this.candidates = nextCandidates;
        // Advance baseline so successive filters compare against the most recent step.
        for (const share of shares) {
            this.baseline.set(share.tag, new Uint8Array(share.bytes));
        }
        return hits;
    }
    /** Total matching addresses remaining (0 before first filter or after reset). */
    get matchCount() {
        return this.candidates?.length ?? 0;
    }
    /** Current live values of the first `limit` candidate hits. */
    currentHits(shares, limit = 40) {
        if (!this.candidates)
            return [];
        const byTag = new Map(shares.map(s => [s.tag, s.bytes]));
        const out = [];
        for (const cand of this.candidates) {
            if (out.length >= limit)
                break;
            const bytes = byTag.get(cand.share);
            const base = this.baseline.get(cand.share);
            if (!bytes || cand.offset >= bytes.length)
                continue;
            out.push({
                share: cand.share,
                offset: cand.offset,
                previous: base?.[cand.offset] ?? bytes[cand.offset],
                current: bytes[cand.offset],
            });
        }
        return out;
    }
    /** Toggle a per-frame memory freeze (universal cheat / experiment lock). */
    setFreeze(share, offset, value) {
        const key = `${share}:${offset}`;
        if (value === undefined)
            this.freezes.delete(key);
        else
            this.freezes.set(key, { share, offset, value: value & 0xff });
    }
    isFrozen(share, offset) {
        return this.freezes.has(`${share}:${offset}`);
    }
    listFreezes() {
        return [...this.freezes.values()];
    }
    /** Re-apply any frozen bytes before/after each emulated frame. */
    applyFreezes(shares) {
        if (!this.freezes.size)
            return;
        const byTag = new Map(shares.map(s => [s.tag, s.bytes]));
        for (const freeze of this.freezes.values()) {
            const bytes = byTag.get(freeze.share);
            if (bytes && freeze.offset < bytes.length)
                bytes[freeze.offset] = freeze.value;
        }
    }
    reset() {
        this.baseline.clear();
        this.candidates = null;
    }
}
const fmtHex = (v, digits = 4) => `0x${(v >>> 0).toString(16).toUpperCase().padStart(digits, '0')}`;
const fmtClock = (hz) => {
    if (!hz)
        return '—';
    if (hz >= 1e6)
        return `${(hz / 1e6).toFixed(2)} MHz`;
    if (hz >= 1e3)
        return `${(hz / 1e3).toFixed(1)} kHz`;
    return `${hz} Hz`;
};
export function createGlassCabinetPanel(options) {
    const { inspect, framebuffer, screenCanvas, rotate, viewerUrl, toast } = options;
    const hunter = new MemoryHunter();
    const root = document.createElement('div');
    root.dataset.glassCabinet = '';
    root.style.cssText = `display:flex;flex-direction:column;gap:11px;width:min(580px,94vw);max-height:74vh;
    overflow:auto;padding:16px 18px;border-radius:12px;box-sizing:border-box;text-align:left;
    background:linear-gradient(150deg,rgba(20,25,58,.98),rgba(8,11,26,.99));border:1px solid #303a78;
    box-shadow:inset 0 1px rgba(255,255,255,.06),0 18px 44px rgba(0,0,0,.58);
    font:12px ui-sans-serif,system-ui,sans-serif;color:#d5dbff`;
    for (const type of ['keydown', 'keyup']) {
        root.addEventListener(type, event => event.stopPropagation());
    }
    // Header + Tabs
    const header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';
    const titleBox = document.createElement('div');
    titleBox.style.cssText = 'display:flex;align-items:baseline;gap:8px';
    const eyebrow = document.createElement('span');
    eyebrow.textContent = 'GLASS CABINET';
    eyebrow.style.cssText = `color:${DECK_GOLD};font:800 10px ui-monospace,monospace;letter-spacing:2px`;
    const clockMeta = document.createElement('span');
    clockMeta.style.cssText = 'color:#7f8ac9;font:10px ui-monospace,monospace';
    titleBox.append(eyebrow, clockMeta);
    const tabsBar = document.createElement('div');
    tabsBar.style.cssText = 'display:flex;align-items:center;gap:4px;flex-wrap:wrap';
    let activeTab = 'flow';
    const tabBodies = {
        flow: document.createElement('div'),
        pixel: document.createElement('div'),
        ram: document.createElement('div'),
        source: document.createElement('div'),
    };
    for (const body of Object.values(tabBodies)) {
        body.style.cssText = 'display:none;flex-direction:column;gap:9px';
    }
    const tabBtns = new Map();
    const setTab = (tab) => {
        activeTab = tab;
        for (const [id, body] of Object.entries(tabBodies)) {
            body.style.display = id === tab ? 'flex' : 'none';
            const btn = tabBtns.get(id);
            btn.style.background = id === tab ? DECK_GOLD : '#111634';
            btn.style.color = id === tab ? '#1d1600' : '#aeb7ea';
            btn.style.borderColor = id === tab ? DECK_GOLD : '#333d7a';
        }
        if (tab !== 'pixel')
            setPixelPick(false);
        refresh();
    };
    for (const [id, label] of [
        ['flow', 'Signal Flow'],
        ['pixel', 'Pixel X-Ray'],
        ['ram', 'RAM Lab'],
        ['source', 'MAME Source'],
    ]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.style.cssText = 'padding:3px 9px;border-radius:999px;cursor:pointer;font:700 10px ui-monospace,monospace;border:1px solid #333d7a;background:#111634;color:#aeb7ea';
        b.onclick = () => setTab(id);
        tabBtns.set(id, b);
        tabsBar.append(b);
    }
    header.append(titleBox, tabsBar);
    root.append(header, tabBodies.flow, tabBodies.pixel, tabBodies.ram, tabBodies.source);
    // --- Tab 1: Signal Flow (Live CPUs + Address Maps) -------------------------
    const cpuGrid = document.createElement('div');
    cpuGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px';
    const mapList = document.createElement('div');
    mapList.style.cssText = 'display:flex;flex-direction:column;gap:6px;max-height:220px;overflow:auto';
    tabBodies.flow.append(cpuGrid, mapList);
    const prevCycles = new Map();
    let flowBuilt = false;
    const cpuCards = new Map();
    const buildStaticFlow = (info) => {
        flowBuilt = true;
        cpuGrid.replaceChildren();
        cpuCards.clear();
        for (const cpu of info.cpus) {
            const card = document.createElement('div');
            card.style.cssText = `padding:9px 11px;border-radius:9px;background:rgba(10,14,32,.9);
        border:1px solid #273168;border-top:3px solid #ff8d5b;display:flex;flex-direction:column;gap:5px`;
            const top = document.createElement('div');
            top.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px';
            const name = document.createElement('span');
            name.textContent = `${cpu.tag} · ${cpu.type.toUpperCase()}`;
            name.style.cssText = 'font:800 11px ui-monospace,monospace;color:#ff8d5b';
            const badge = document.createElement('span');
            badge.style.cssText = 'font:700 9px ui-monospace,monospace;padding:1px 6px;border-radius:999px;background:#17224d;color:#68d391';
            top.append(name, badge);
            const regs = document.createElement('div');
            regs.style.cssText = 'display:flex;gap:12px;font:11px ui-monospace,monospace;color:#eef0ff';
            const pc = document.createElement('span');
            const sp = document.createElement('span');
            regs.append(pc, sp);
            const track = document.createElement('div');
            track.style.cssText = 'height:5px;border-radius:999px;background:#070a18;overflow:hidden;border:1px solid #1d2550';
            const bar = document.createElement('div');
            bar.style.cssText = 'height:100%;width:0%;background:linear-gradient(90deg,#ff8d5b,#f2c200);transition:width 80ms linear';
            track.append(bar);
            const rate = document.createElement('div');
            rate.style.cssText = 'font:10px ui-monospace,monospace;color:#7883be';
            rate.textContent = fmtClock(cpu.clock);
            card.append(top, regs, track, rate);
            cpuGrid.append(card);
            cpuCards.set(cpu.tag, { pc, sp, badge, bar, rate });
        }
        // Address maps
        mapList.replaceChildren();
        for (const am of info.addressMaps) {
            const box = document.createElement('div');
            box.style.cssText = 'padding:8px 10px;border-radius:8px;background:rgba(9,13,30,.85);border:1px solid #222a5a';
            const cap = document.createElement('div');
            cap.textContent = `${am.cpu} ADDRESS MAP (${am.ranges.length} ranges)`;
            cap.style.cssText = 'font:800 10px ui-monospace,monospace;color:#68d391;letter-spacing:1px;margin-bottom:5px';
            box.append(cap);
            const grid = document.createElement('div');
            grid.style.cssText = 'display:grid;grid-template-columns:112px 54px 1fr;gap:2px 8px;font:10px ui-monospace,monospace';
            for (const r of am.ranges.slice(0, 40)) {
                const span = document.createElement('span');
                span.textContent = `${fmtHex(r.start)}–${fmtHex(r.end)}`;
                span.style.color = '#9fb0ff';
                const kind = document.createElement('span');
                kind.textContent = r.kind.toUpperCase();
                kind.style.color = r.kind === 'rom' ? '#50d3c2' : r.kind === 'ram' ? '#68d391' : '#ffd166';
                const target = document.createElement('span');
                target.style.cssText = 'color:#cbd1ff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
                target.textContent = [r.share ? `share:${r.share}` : '', r.read ? `R:${r.read}` : '', r.write ? `W:${r.write}` : ''].filter(Boolean).join(' · ') || '—';
                grid.append(span, kind, target);
            }
            box.append(grid);
            mapList.append(box);
        }
    };
    // --- Tab 2: Pixel X-Ray ----------------------------------------------------
    let pixelPicking = false;
    let pickedPoint = null;
    const pickToggle = titleButton('Inspect pixels on screen', 'Toggle pixel inspector cursor', 'Hover or click the live screen to inspect pixels and MAME video provenance', 'normal');
    const pixelCard = document.createElement('div');
    pixelCard.style.cssText = `display:grid;grid-template-columns:108px 1fr;gap:12px;align-items:center;
    padding:10px 12px;border-radius:9px;background:rgba(9,13,30,.9);border:1px solid #263066`;
    const loupe = document.createElement('canvas');
    loupe.width = 99;
    loupe.height = 99;
    loupe.style.cssText = 'width:99px;height:99px;border-radius:7px;background:#050814;border:1px solid #333e7a;image-rendering:pixelated';
    const loupeCtx = typeof loupe.getContext === 'function' ? loupe.getContext('2d') : null;
    const pixelMeta = document.createElement('div');
    pixelMeta.style.cssText = 'display:flex;flex-direction:column;gap:5px;font:11px ui-monospace,monospace';
    const swatchRow = document.createElement('div');
    swatchRow.style.cssText = 'display:flex;align-items:center;gap:8px';
    const swatch = document.createElement('span');
    swatch.style.cssText = 'width:20px;height:20px;border-radius:5px;border:1px solid #4c5899;background:#000;display:inline-block';
    const colorLabel = document.createElement('span');
    colorLabel.textContent = 'Hover or click screen to inspect';
    colorLabel.style.color = '#eef0ff';
    swatchRow.append(swatch, colorLabel);
    const coordLine = document.createElement('div');
    coordLine.style.color = '#9fb0ff';
    const videoProvLine = document.createElement('div');
    videoProvLine.style.color = '#6aa9ff';
    pixelMeta.append(swatchRow, coordLine, videoProvLine);
    pixelCard.append(loupe, pixelMeta);
    tabBodies.pixel.append(pickToggle, pixelCard);
    const handleScreenMove = (event) => {
        if (!pixelPicking)
            return;
        const rect = screenCanvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0)
            return;
        const fb = framebuffer();
        const rotated = rotate === 90 || rotate === 270;
        const dispW = rotated ? fb.height : fb.width;
        const dispH = rotated ? fb.width : fb.height;
        const dx = ((event.clientX - rect.left) / rect.width) * dispW;
        const dy = ((event.clientY - rect.top) / rect.height) * dispH;
        const native = displayToNativePixel(dx, dy, dispW, dispH, fb.width, fb.height, rotate);
        pickedPoint = { dx: Math.floor(dx), dy: Math.floor(dy), nx: native.x, ny: native.y };
        paintPixelInspector();
    };
    const handleScreenClick = (event) => {
        if (!pixelPicking)
            return;
        handleScreenMove(event);
        event.preventDefault();
        event.stopPropagation();
        setPixelPick(false);
        toast?.(`Locked pixel (${pickedPoint?.nx ?? 0}, ${pickedPoint?.ny ?? 0})`);
    };
    const setPixelPick = (next) => {
        if (next === pixelPicking)
            return;
        pixelPicking = next;
        screenCanvas.style.cursor = next ? 'crosshair' : '';
        const word = pickToggle.querySelector('[data-word]');
        if (word)
            word.textContent = next ? 'Picking… (click screen to lock)' : 'Inspect pixels on screen';
        if (next) {
            screenCanvas.addEventListener('pointermove', handleScreenMove);
            screenCanvas.addEventListener('pointerdown', handleScreenClick, true);
        }
        else {
            screenCanvas.removeEventListener('pointermove', handleScreenMove);
            screenCanvas.removeEventListener('pointerdown', handleScreenClick, true);
        }
    };
    pickToggle.onclick = () => setPixelPick(!pixelPicking);
    const paintPixelInspector = () => {
        const info = inspect();
        if (info) {
            const src = info.video.source;
            videoProvLine.replaceChildren();
            videoProvLine.append(document.createTextNode(`${info.video.width}×${info.video.height} @ ${info.video.refresh.toFixed(2)} Hz${info.video.vector ? ' (Vector)' : ''} · `));
            if (src) {
                const a = document.createElement('a');
                a.href = mameSourceUrl(src.file, src.line);
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.textContent = `${src.file}:${src.line} ↗`;
                a.style.color = DECK_GOLD;
                videoProvLine.append(a);
            }
            else {
                videoProvLine.append(document.createTextNode(info.driverFile ?? 'MAME generated video'));
            }
        }
        if (!pickedPoint)
            return;
        const fb = framebuffer();
        const { nx, ny, dx, dy } = pickedPoint;
        const idx = ny * fb.width + nx;
        const abgr = fb.pixels[idx] ?? 0xff000000;
        const { r, g, b, hex } = unpackPixel(abgr);
        swatch.style.background = hex;
        colorLabel.textContent = `${hex} · rgb(${r}, ${g}, ${b})`;
        coordLine.textContent = `native (${nx}, ${ny}) · display (${dx}, ${dy}) · offset ${idx}`;
        // Paint 9x9 magnified pixel loupe
        if (loupeCtx) {
            const cell = 11;
            for (let oy = -4; oy <= 4; oy++) {
                for (let ox = -4; ox <= 4; ox++) {
                    const sx = nx + ox;
                    const sy = ny + oy;
                    const p = (sx >= 0 && sx < fb.width && sy >= 0 && sy < fb.height)
                        ? unpackPixel(fb.pixels[sy * fb.width + sx] ?? 0xff000000).hex
                        : '#050814';
                    loupeCtx.fillStyle = p;
                    loupeCtx.fillRect((ox + 4) * cell, (oy + 4) * cell, cell, cell);
                }
            }
            loupeCtx.strokeStyle = DECK_GOLD;
            loupeCtx.lineWidth = 1.5;
            loupeCtx.strokeRect(4 * cell + 0.5, 4 * cell + 0.5, cell - 1, cell - 1);
        }
    };
    // --- Tab 3: RAM Lab (Memory Hunter + Live Poker / Freezer) -----------------
    const ramToolbar = document.createElement('div');
    ramToolbar.style.cssText = 'display:flex;align-items:center;gap:5px;flex-wrap:wrap';
    const snapBtn = titleButton('Snapshot RAM', 'Snapshot all RAM shares', 'Capture a baseline of all board RAM shares', 'normal');
    const chgBtn = titleButton('Changed', 'Filter changed bytes', 'Keep bytes that changed since snapshot', 'quiet');
    const incBtn = titleButton('+', 'Filter increased bytes', 'Keep bytes that increased', 'quiet');
    const decBtn = titleButton('−', 'Filter decreased bytes', 'Keep bytes that decreased', 'quiet');
    const eqInput = document.createElement('input');
    eqInput.placeholder = 'val (e.g. 3 or 0x05)';
    eqInput.setAttribute('aria-label', 'Filter exact byte value');
    eqInput.style.cssText = 'width:116px;padding:4px 7px;border-radius:6px;background:#080c1e;border:1px solid #303a78;color:#eef0ff;font:11px ui-monospace,monospace';
    const eqBtn = titleButton('= Val', 'Filter exact value', 'Keep bytes equal to the entered value', 'quiet');
    const clearRamBtn = titleButton('Reset', 'Reset RAM filter', 'Clear search candidates', 'quiet');
    ramToolbar.append(snapBtn, chgBtn, incBtn, decBtn, eqInput, eqBtn, clearRamBtn);
    const ramStatus = document.createElement('div');
    ramStatus.style.cssText = 'font:11px ui-monospace,monospace;color:#68d391';
    ramStatus.textContent = 'Click Snapshot RAM, change something in the game (score, lives, coins), then filter.';
    const ramHitsBox = document.createElement('div');
    ramHitsBox.style.cssText = 'display:flex;flex-direction:column;gap:4px;max-height:240px;overflow:auto';
    tabBodies.ram.append(ramToolbar, ramStatus, ramHitsBox);
    const renderRamHits = () => {
        const info = inspect();
        if (!info)
            return;
        const hits = hunter.currentHits(info.shares, 36);
        ramHitsBox.replaceChildren();
        if (hunter.matchCount === 0)
            return;
        ramStatus.textContent = `${hunter.matchCount} matching ${hunter.matchCount === 1 ? 'address' : 'addresses'} (showing first ${hits.length})`;
        for (const hit of hits) {
            const row = document.createElement('div');
            row.style.cssText = `display:grid;grid-template-columns:1fr 78px 66px auto;gap:6px;align-items:center;
        padding:4px 8px;border-radius:6px;background:rgba(10,14,32,.9);border:1px solid #202857;
        font:11px ui-monospace,monospace`;
            const addr = document.createElement('span');
            addr.textContent = `${hit.share}[${fmtHex(hit.offset)}]`;
            addr.style.color = '#9fb0ff';
            const val = document.createElement('span');
            val.textContent = `${hit.current} (${fmtHex(hit.current, 2)})`;
            val.style.color = hit.current !== hit.previous ? DECK_GOLD : '#eef0ff';
            const pokeInput = document.createElement('input');
            pokeInput.type = 'number';
            pokeInput.min = '0';
            pokeInput.max = '255';
            pokeInput.value = String(hit.current);
            pokeInput.setAttribute('aria-label', `Poke ${hit.share} ${hit.offset}`);
            pokeInput.style.cssText = 'width:56px;padding:2px 5px;border-radius:4px;background:#070b1c;border:1px solid #303a78;color:#eef0ff;font:11px ui-monospace,monospace';
            pokeInput.onchange = () => {
                const v = Number(pokeInput.value) & 0xff;
                const share = info.shares.find(s => s.tag === hit.share);
                if (share && hit.offset < share.bytes.length)
                    share.bytes[hit.offset] = v;
                if (hunter.isFrozen(hit.share, hit.offset))
                    hunter.setFreeze(hit.share, hit.offset, v);
            };
            const freezeBtn = document.createElement('button');
            freezeBtn.type = 'button';
            const frozen = hunter.isFrozen(hit.share, hit.offset);
            freezeBtn.textContent = frozen ? 'Frozen' : 'Freeze';
            freezeBtn.style.cssText = `padding:2px 8px;border-radius:5px;cursor:pointer;font:700 10px ui-monospace,monospace;
        border:1px solid ${frozen ? DECK_GOLD : '#323c78'};background:${frozen ? DECK_GOLD : '#131838'};
        color:${frozen ? '#1d1600' : '#aeb7ea'}`;
            freezeBtn.onclick = () => {
                const nextFrozen = !hunter.isFrozen(hit.share, hit.offset);
                hunter.setFreeze(hit.share, hit.offset, nextFrozen ? Number(pokeInput.value) & 0xff : undefined);
                renderRamHits();
            };
            row.append(addr, val, pokeInput, freezeBtn);
            ramHitsBox.append(row);
        }
    };
    snapBtn.onclick = () => {
        const info = inspect();
        if (!info)
            return;
        const total = hunter.snapshot(info.shares);
        ramHitsBox.replaceChildren();
        ramStatus.textContent = `Snapshotted ${total.toLocaleString()} bytes across ${info.shares.length} RAM shares. Now play and filter!`;
    };
    const runFilter = (op, val) => {
        const info = inspect();
        if (!info)
            return;
        hunter.filter(info.shares, op, val);
        if (hunter.matchCount === 0) {
            ramHitsBox.replaceChildren();
            ramStatus.textContent = '0 matches — click Snapshot RAM to start a new search.';
            return;
        }
        renderRamHits();
    };
    chgBtn.onclick = () => runFilter('changed');
    incBtn.onclick = () => runFilter('increased');
    decBtn.onclick = () => runFilter('decreased');
    eqBtn.onclick = () => {
        const raw = eqInput.value.trim();
        if (!raw)
            return;
        const parsed = raw.startsWith('0x') || raw.startsWith('0X') ? parseInt(raw, 16) : Number(raw);
        if (Number.isFinite(parsed))
            runFilter('equal', parsed);
    };
    clearRamBtn.onclick = () => {
        hunter.reset();
        ramHitsBox.replaceChildren();
        ramStatus.textContent = 'Search cleared. Click Snapshot RAM to start.';
    };
    // --- Tab 4: MAME Source & Devices Provenance -------------------------------
    let sourceBuilt = false;
    const buildSourceTab = (info) => {
        sourceBuilt = true;
        tabBodies.source.replaceChildren();
        const top = document.createElement('div');
        top.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';
        const drv = document.createElement('div');
        drv.style.cssText = 'font:11px ui-monospace,monospace;color:#ef6f9d';
        if (info.driverFile) {
            const a = document.createElement('a');
            a.href = mameSourceUrl(info.driverFile);
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = `Driver: ${info.driverFile} ↗`;
            a.style.color = '#ef6f9d';
            drv.append(a);
        }
        else {
            drv.textContent = 'Compiled from MAME source';
        }
        top.append(drv);
        if (viewerUrl) {
            const kgLink = document.createElement('a');
            kgLink.href = viewerUrl;
            kgLink.target = '_blank';
            kgLink.rel = 'noopener noreferrer';
            kgLink.textContent = 'Open Full Knowledge Graph ↗';
            kgLink.style.cssText = `padding:4px 10px;border-radius:999px;background:#161d42;border:1px solid #39437f;
        color:${DECK_GOLD};text-decoration:none;font:700 10px ui-monospace,monospace`;
            top.append(kgLink);
        }
        tabBodies.source.append(top);
        const devBox = document.createElement('div');
        devBox.style.cssText = 'display:flex;flex-direction:column;gap:4px;max-height:260px;overflow:auto';
        for (const dev of info.devices) {
            const line = document.createElement('div');
            line.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 8px;border-radius:6px;background:rgba(10,14,32,.9);border:1px solid #202857;font:11px ui-monospace,monospace';
            const left = document.createElement('span');
            left.innerHTML = `<strong style="color:#eef0ff">${dev.tag}</strong> <span style="color:#7883be">${dev.type}</span>`;
            const right = document.createElement('span');
            right.style.cssText = 'display:flex;gap:8px;align-items:center;color:#9fb0ff';
            if (dev.clock)
                right.append(document.createTextNode(fmtClock(dev.clock)));
            if (dev.source) {
                const a = document.createElement('a');
                a.href = mameSourceUrl(dev.source.file, dev.source.line);
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.textContent = `${dev.source.file.split('/').at(-1)}:${dev.source.line} ↗`;
                a.style.color = DECK_GOLD;
                right.append(a);
            }
            line.append(left, right);
            devBox.append(line);
        }
        tabBodies.source.append(devBox);
    };
    let visible = false;
    const refresh = () => {
        if (!visible)
            return;
        const info = inspect();
        if (!info)
            return;
        clockMeta.textContent = `f ${info.frame} · ${info.seconds.toFixed(2)}s · ${info.devices.length} devices`;
        if (!flowBuilt)
            buildStaticFlow(info);
        if (!sourceBuilt)
            buildSourceTab(info);
        if (activeTab === 'flow') {
            for (const cpu of info.cpus) {
                const card = cpuCards.get(cpu.tag);
                if (!card)
                    continue;
                const prev = prevCycles.get(cpu.tag) ?? cpu.cycles;
                const delta = Math.max(0, cpu.cycles - prev);
                prevCycles.set(cpu.tag, cpu.cycles);
                const budget = Math.max(1, cpu.clock / Math.max(1, info.video.refresh));
                const pct = Math.min(100, Math.round((delta / budget) * 100));
                card.pc.textContent = `PC ${fmtHex(cpu.pc)}`;
                card.sp.textContent = `SP ${fmtHex(cpu.sp)}`;
                card.badge.textContent = cpu.held ? 'HELD' : cpu.halted ? 'HALT' : 'RUN';
                card.badge.style.color = cpu.held ? '#ff6f87' : cpu.halted ? DECK_GOLD : '#68d391';
                card.bar.style.width = `${cpu.held ? 0 : Math.max(4, pct)}%`;
                card.rate.textContent = `${fmtClock(cpu.clock)} · ${cpu.cycles.toLocaleString()} cyc`;
            }
        }
        else if (activeTab === 'pixel') {
            paintPixelInspector();
        }
        else if (activeTab === 'ram' && hunter.matchCount > 0 && hunter.matchCount <= 36) {
            renderRamHits();
        }
    };
    setTab('flow');
    return {
        element: root,
        hunter,
        refresh,
        applyFreezes: () => {
            if (!hunter.listFreezes().length)
                return;
            const info = inspect();
            if (info)
                hunter.applyFreezes(info.shares);
        },
        setVisible(next) {
            visible = next;
            if (!next)
                setPixelPick(false);
            else
                refresh();
        },
    };
}
