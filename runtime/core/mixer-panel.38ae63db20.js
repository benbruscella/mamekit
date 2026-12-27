/**
 * Studio Sound Mixer & Netlist Circuit Workbench: MAMEKIT's own host panel
 * (ARCHITECTURE.md section 8), the same for every board.
 *
 * Every sound chip, discrete network, and netlist feeder on the board appears
 * automatically from `SoundMixerControl` with Mute, Solo, Gain, live VU meters
 * and oscilloscopes. When the board includes a compiled analog NETLIST_SOUND,
 * the workbench tab surfaces live node voltages and lets visitors circuit-bend
 * resistors and capacitors in real time, then snap back to MAME's exact values.
 */
import { DECK_GOLD, titleButton } from "./controls.js";
/** Format an electrical resistance or capacitance in engineering units (Ω / F). */
export function formatEngineering(value, unit) {
    if (!Number.isFinite(value) || value === 0)
        return `0 ${unit}`;
    const abs = Math.abs(value);
    if (abs >= 1e6)
        return `${(value / 1e6).toPrecision(3)} M${unit}`;
    if (abs >= 1e3)
        return `${(value / 1e3).toPrecision(3)} k${unit}`;
    if (abs >= 1)
        return `${value.toPrecision(3)} ${unit}`;
    if (abs >= 1e-3)
        return `${(value * 1e3).toPrecision(3)} m${unit}`;
    if (abs >= 1e-6)
        return `${(value * 1e6).toPrecision(3)} µ${unit}`;
    if (abs >= 1e-9)
        return `${(value * 1e9).toPrecision(3)} n${unit}`;
    return `${(value * 1e12).toPrecision(3)} p${unit}`;
}
/** Convert a -1..+1 log slider position into a 0.1×..10× component scale. */
export function sliderToScale(position) {
    const clamped = Math.max(-1, Math.min(1, position));
    return 10 ** clamped;
}
/** Convert a 0.1×..10× component scale back into a -1..+1 log slider position. */
export function scaleToSlider(scale) {
    const clamped = Math.max(0.1, Math.min(10, scale));
    return Math.log10(clamped);
}
export function createMixerPanel(mixer, toast) {
    const root = document.createElement('div');
    root.dataset.mixerPanel = '';
    root.style.cssText = `display:flex;flex-direction:column;gap:12px;width:min(520px,92vw);max-height:70vh;
    overflow:auto;padding:16px 18px;border-radius:12px;box-sizing:border-box;text-align:left;
    background:linear-gradient(150deg,rgba(24,30,68,.98),rgba(9,12,29,.99));border:1px solid #2e3875;
    box-shadow:inset 0 1px rgba(255,255,255,.06),0 18px 44px rgba(0,0,0,.55);
    font:12px ui-sans-serif,system-ui,sans-serif;color:#d5dbff`;
    for (const type of ['keydown', 'keyup']) {
        root.addEventListener(type, event => event.stopPropagation());
    }
    // Header
    const header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';
    const title = document.createElement('div');
    title.style.cssText = 'display:flex;align-items:baseline;gap:8px';
    const eyebrow = document.createElement('span');
    eyebrow.textContent = 'SOUND MIXER';
    eyebrow.style.cssText = `color:${DECK_GOLD};font:800 10px ui-monospace,monospace;letter-spacing:2px`;
    const count = document.createElement('span');
    const channels = mixer.channels();
    count.textContent = `${channels.length} ${channels.length === 1 ? 'stream' : 'streams'}`;
    count.style.cssText = 'color:#7f8ac9;font:11px ui-monospace,monospace';
    title.append(eyebrow, count);
    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;align-items:center;gap:6px';
    // Optional Netlist Workbench tab when this board has an analog netlist
    let activeTab = 'mixer';
    const mixerView = document.createElement('div');
    mixerView.style.cssText = 'display:flex;flex-direction:column;gap:8px';
    const netlistView = document.createElement('div');
    netlistView.style.cssText = 'display:none;flex-direction:column;gap:10px';
    const pillBtn = (text, active) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.style.cssText = `padding:3px 9px;border-radius:999px;cursor:pointer;font:700 10px ui-monospace,monospace;
      border:1px solid ${active ? DECK_GOLD : '#333d7a'};
      background:${active ? DECK_GOLD : '#111634'};color:${active ? '#1d1600' : '#aeb7ea'}`;
        return b;
    };
    let mixerTabBtn;
    let netlistTabBtn;
    const setTab = (tab) => {
        activeTab = tab;
        mixerView.style.display = tab === 'mixer' ? 'flex' : 'none';
        netlistView.style.display = tab === 'netlist' ? 'flex' : 'none';
        if (mixerTabBtn && netlistTabBtn) {
            mixerTabBtn.style.background = tab === 'mixer' ? DECK_GOLD : '#111634';
            mixerTabBtn.style.color = tab === 'mixer' ? '#1d1600' : '#aeb7ea';
            mixerTabBtn.style.borderColor = tab === 'mixer' ? DECK_GOLD : '#333d7a';
            netlistTabBtn.style.background = tab === 'netlist' ? DECK_GOLD : '#111634';
            netlistTabBtn.style.color = tab === 'netlist' ? '#1d1600' : '#aeb7ea';
            netlistTabBtn.style.borderColor = tab === 'netlist' ? DECK_GOLD : '#333d7a';
        }
    };
    if (mixer.netlist) {
        mixerTabBtn = pillBtn('Streams', true);
        netlistTabBtn = pillBtn('Netlist Circuit', false);
        mixerTabBtn.onclick = () => setTab('mixer');
        netlistTabBtn.onclick = () => setTab('netlist');
        actions.append(mixerTabBtn, netlistTabBtn);
    }
    const resetMix = titleButton('Reset', 'Reset sound mixer', 'Restore every channel to MAME default gain', 'quiet');
    actions.append(resetMix);
    header.append(title, actions);
    root.append(header, mixerView);
    if (mixer.netlist)
        root.append(netlistView);
    const strips = [];
    const paintStripControls = (strip) => {
        const { ch, muteBtn, soloBtn, slider, gainText } = strip;
        muteBtn.setAttribute('aria-pressed', String(ch.muted));
        muteBtn.style.background = ch.muted ? '#c83e54' : '#141a3a';
        muteBtn.style.borderColor = ch.muted ? '#ff6f87' : '#323c78';
        muteBtn.style.color = ch.muted ? '#fff' : '#9aa3d6';
        soloBtn.setAttribute('aria-pressed', String(ch.solo));
        soloBtn.style.background = ch.solo ? DECK_GOLD : '#141a3a';
        soloBtn.style.borderColor = ch.solo ? '#ffe066' : '#323c78';
        soloBtn.style.color = ch.solo ? '#1d1600' : '#9aa3d6';
        slider.value = String(Math.round(ch.gain * 100));
        gainText.textContent = `${Math.round(ch.gain * 100)}%`;
    };
    for (const ch of channels) {
        const row = document.createElement('div');
        row.dataset.mixerChannel = ch.id;
        row.style.cssText = `display:grid;grid-template-columns:minmax(130px,1fr) 112px auto;gap:8px 10px;
      align-items:center;padding:9px 11px;border-radius:9px;
      background:rgba(11,15,35,.85);border:1px solid #242d61`;
        // Left: label + metadata + VU bar
        const meta = document.createElement('div');
        meta.style.cssText = 'display:flex;flex-direction:column;gap:4px;min-width:0';
        const nameEl = document.createElement('div');
        nameEl.textContent = ch.label;
        nameEl.title = ch.label;
        nameEl.style.cssText = 'font:700 12px ui-monospace,monospace;color:#eef0ff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
        const sub = document.createElement('div');
        sub.textContent = `${ch.kind} · ${(ch.rate / 1000).toFixed(1)} kHz · ×${ch.routedGain.toFixed(2)}`;
        sub.style.cssText = 'font:10px ui-monospace,monospace;color:#7883be';
        const vuTrack = document.createElement('div');
        vuTrack.style.cssText = 'height:5px;border-radius:999px;background:#0a0e22;overflow:hidden;border:1px solid #1e2652';
        const vuFill = document.createElement('div');
        vuFill.style.cssText = 'height:100%;width:0%;background:linear-gradient(90deg,#3ccf6a,#f2c200 72%,#ff5e7a);transition:width 50ms linear';
        vuTrack.append(vuFill);
        meta.append(nameEl, sub, vuTrack);
        // Middle: live oscilloscope
        const scopeCanvas = document.createElement('canvas');
        scopeCanvas.width = 112;
        scopeCanvas.height = 34;
        scopeCanvas.style.cssText = 'width:112px;height:34px;border-radius:6px;background:#060917;border:1px solid #1f2857;display:block';
        const scopeCtx = typeof scopeCanvas.getContext === 'function' ? scopeCanvas.getContext('2d') : null;
        // Right: Mute, Solo, Gain slider
        const controls = document.createElement('div');
        controls.style.cssText = 'display:flex;align-items:center;gap:5px';
        const makeMS = (letter, label) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = letter;
            b.setAttribute('aria-label', label);
            b.title = label;
            b.style.cssText = `width:24px;height:24px;border-radius:6px;cursor:pointer;font:800 10px ui-monospace,monospace;
        border:1px solid #323c78;background:#141a3a;color:#9aa3d6`;
            return b;
        };
        const muteBtn = makeMS('M', `Mute ${ch.label}`);
        const soloBtn = makeMS('S', `Solo ${ch.label}`);
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = '0';
        slider.max = '200';
        slider.step = '5';
        slider.value = '100';
        slider.setAttribute('aria-label', `${ch.label} gain`);
        slider.style.cssText = 'width:68px;accent-color:#f2c200;cursor:pointer';
        const gainText = document.createElement('span');
        gainText.style.cssText = 'width:34px;text-align:right;font:10px ui-monospace,monospace;color:#9aa3d6';
        gainText.textContent = '100%';
        controls.append(muteBtn, soloBtn, slider, gainText);
        const strip = { ch, muteBtn, soloBtn, slider, gainText, vuFill, scopeCanvas, scopeCtx };
        strips.push(strip);
        muteBtn.onclick = () => {
            mixer.setMuted(ch.id, !ch.muted);
            paintStripControls(strip);
        };
        soloBtn.onclick = () => {
            mixer.setSolo(ch.id, !ch.solo);
            for (const s of strips)
                paintStripControls(s);
        };
        slider.oninput = () => {
            mixer.setGain(ch.id, Number(slider.value) / 100);
            paintStripControls(strip);
        };
        paintStripControls(strip);
        row.append(meta, scopeCanvas, controls);
        mixerView.append(row);
    }
    if (channels.length === 0) {
        const empty = document.createElement('div');
        empty.textContent = 'This machine has no generated audio streams.';
        empty.style.cssText = 'color:#7f8ac9;padding:8px 0';
        mixerView.append(empty);
    }
    const partRefs = [];
    let voltageReadout;
    if (mixer.netlist) {
        const nl = mixer.netlist;
        const initial = nl.inspect();
        const nlBar = document.createElement('div');
        nlBar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap';
        const nlSummary = document.createElement('span');
        nlSummary.style.cssText = 'font:11px ui-monospace,monospace;color:#9fb0ff';
        nlSummary.textContent = `${initial.nodes.length} nodes · ${initial.groupCount} solver groups · ${initial.components.length} passive parts`;
        const nlReset = titleButton('Reset circuit', 'Reset netlist components', 'Restore every resistor and capacitor to MAME schematic values', 'quiet');
        nlBar.append(nlSummary, nlReset);
        voltageReadout = document.createElement('div');
        voltageReadout.dataset.netlistVoltages = '';
        voltageReadout.style.cssText = `display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px;border-radius:8px;
      background:#070b1c;border:1px solid #1f2857;font:10px ui-monospace,monospace;color:#68d391`;
        const partsBox = document.createElement('div');
        partsBox.style.cssText = 'display:flex;flex-direction:column;gap:6px;max-height:260px;overflow:auto;padding-right:2px';
        for (const part of initial.components.slice(0, 48)) {
            const item = document.createElement('div');
            item.dataset.netlistPart = part.id;
            item.style.cssText = `display:grid;grid-template-columns:1fr 120px 84px;gap:8px;align-items:center;
        padding:6px 9px;border-radius:7px;background:rgba(11,15,35,.85);border:1px solid #222a5a`;
            const info = document.createElement('div');
            info.style.cssText = 'min-width:0';
            const titleLine = document.createElement('div');
            titleLine.style.cssText = 'font:700 11px ui-monospace,monospace;color:#eef0ff';
            titleLine.textContent = `${part.label} (${part.kind === 'R' ? 'Resistor' : 'Capacitor'})`;
            const nodesLine = document.createElement('div');
            nodesLine.style.cssText = 'font:10px ui-monospace,monospace;color:#7883be;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
            nodesLine.textContent = `${part.nodeA} ↔ ${part.nodeB}`;
            info.append(titleLine, nodesLine);
            const slider = document.createElement('input');
            slider.type = 'range';
            slider.min = '-1';
            slider.max = '1';
            slider.step = '0.02';
            slider.value = String(scaleToSlider(part.scale));
            slider.setAttribute('aria-label', `Tune ${part.label}`);
            slider.style.cssText = 'width:100%;accent-color:#d07cff;cursor:pointer';
            const valEl = document.createElement('span');
            valEl.style.cssText = 'text-align:right;font:10px ui-monospace,monospace;color:#d07cff;white-space:nowrap';
            valEl.textContent = formatEngineering(part.currentValue, part.unit);
            slider.oninput = () => {
                const scale = sliderToScale(Number(slider.value));
                nl.setComponentScale(part.id, scale);
                valEl.textContent = formatEngineering(part.defaultValue * scale, part.unit);
            };
            partRefs.push({ part, slider, valEl });
            item.append(info, slider, valEl);
            partsBox.append(item);
        }
        nlReset.onclick = () => {
            nl.resetComponents();
            for (const ref of partRefs) {
                ref.slider.value = '0';
                ref.valEl.textContent = formatEngineering(ref.part.defaultValue, ref.part.unit);
            }
            toast?.('Netlist restored to MAME schematic values');
        };
        netlistView.append(nlBar, voltageReadout, partsBox);
    }
    resetMix.onclick = () => {
        mixer.resetMixer();
        for (const s of strips)
            paintStripControls(s);
        toast?.('Sound mixer reset to MAME defaults');
    };
    let visible = false;
    const refresh = () => {
        if (!visible)
            return;
        if (activeTab === 'mixer') {
            for (const strip of strips) {
                const { ch, vuFill, scopeCanvas, scopeCtx } = strip;
                const pct = Math.min(100, Math.round(ch.peak * 100));
                vuFill.style.width = `${ch.muted ? 0 : pct}%`;
                if (!scopeCtx)
                    continue;
                const w = scopeCanvas.width;
                const h = scopeCanvas.height;
                scopeCtx.fillStyle = '#060917';
                scopeCtx.fillRect(0, 0, w, h);
                // Zero crossing reference line
                scopeCtx.strokeStyle = '#1b244d';
                scopeCtx.lineWidth = 1;
                scopeCtx.beginPath();
                scopeCtx.moveTo(0, h / 2);
                scopeCtx.lineTo(w, h / 2);
                scopeCtx.stroke();
                // Waveform trace
                scopeCtx.strokeStyle = ch.muted ? '#444c7a' : ch.kind === 'netlist' ? '#d07cff' : DECK_GOLD;
                scopeCtx.lineWidth = 1.4;
                scopeCtx.beginPath();
                const len = ch.scope.length;
                for (let i = 0; i < len; i++) {
                    const x = (i / Math.max(1, len - 1)) * w;
                    const clamped = Math.max(-1, Math.min(1, ch.scope[i] ?? 0));
                    const y = h / 2 - clamped * (h * 0.44);
                    if (i === 0)
                        scopeCtx.moveTo(x, y);
                    else
                        scopeCtx.lineTo(x, y);
                }
                scopeCtx.stroke();
            }
        }
        else if (mixer.netlist && voltageReadout) {
            const snap = mixer.netlist.inspect();
            const interesting = snap.nodes
                .filter(n => n.isOutput || !n.isRail)
                .slice(0, 10);
            voltageReadout.textContent = interesting
                .map(n => `${n.isOutput ? '★' : ''}${n.name}: ${n.volts >= 0 ? '+' : ''}${n.volts.toFixed(2)}V`)
                .join('  ·  ');
        }
    };
    return {
        element: root,
        refresh,
        setVisible(next) {
            visible = next;
            mixer.setMetering(next);
            if (next)
                refresh();
        },
    };
}
