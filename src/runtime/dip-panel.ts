/**
 * Physical DIP Switch Bank & Cabinet Service Mode: MAMEKIT's own host panel
 * (ARCHITECTURE.md section 8), derived purely from MAME's generated `dipDefaults`
 * and `ports` specs — never from a per-machine list.
 *
 * Each port carrying DIP or configuration switches renders a tactile red-housed
 * 8-bit DIP rocker block alongside MAME's named settings (`PORT_DIPSETTING` /
 * `PORT_CONFSETTING`). Flipping a switch writes straight through `input.setDip()`,
 * persists in `localStorage` per game, and offers one-click reset so operators
 * can boot straight into authentic 1980s test grids and sound tests.
 */

import { DECK_GOLD, titleButton } from './controls.ts';
import type { DipDefault, KeyboardInput, PortSpec } from './input.ts';

/** A persisted or replay-embedded DIP override for one field. */
export interface DipOverride {
  port: string;
  mask: number;
  value: number;
}

/**
 * Pure DIP switch state model: tracks each port's live resting byte and every
 * declared field's current masked value, syncing both ways between physical
 * 1-bit rockers and multi-bit named settings.
 */
export class DipBankModel {
  readonly ports: readonly string[];
  private readonly defaults = new Map<string, number>();
  private readonly live = new Map<string, number>();
  private readonly entries: readonly DipDefault[];

  constructor(entries: readonly DipDefault[], portSpecs: readonly PortSpec[]) {
    this.entries = entries;
    const seen = new Set<string>();
    const order: string[] = [];
    for (const entry of entries) {
      if (!seen.has(entry.port)) {
        seen.add(entry.port);
        order.push(entry.port);
      }
    }
    this.ports = order;
    for (const spec of portSpecs) {
      this.defaults.set(spec.tag, spec.init);
      this.live.set(spec.tag, spec.init);
    }
    for (const entry of entries) {
      const base = this.defaults.get(entry.port) ?? 0;
      const merged = (base & ~entry.mask) | (entry.value & entry.mask);
      this.defaults.set(entry.port, merged);
      this.live.set(entry.port, merged);
    }
  }

  /** Current resting byte for a port. */
  portByte(port: string): number {
    return this.live.get(port) ?? 0;
  }

  /** Factory default resting byte for a port. */
  defaultByte(port: string): number {
    return this.defaults.get(port) ?? 0;
  }

  /** Current masked value for a specific field. */
  fieldValue(entry: DipDefault): number {
    return this.portByte(entry.port) & entry.mask;
  }

  /** True if a field differs from MAME's factory default. */
  isModified(entry: DipDefault): boolean {
    return this.fieldValue(entry) !== (entry.value & entry.mask);
  }

  /** Count of fields currently differing from factory default. */
  modifiedCount(): number {
    let n = 0;
    for (const entry of this.entries) {
      if (this.isModified(entry)) n++;
    }
    return n;
  }

  /** Set one field's masked value and return the updated port byte. */
  setField(port: string, mask: number, value: number): number {
    const next = ((this.live.get(port) ?? 0) & ~mask) | (value & mask);
    this.live.set(port, next);
    return next;
  }

  /** Flip a single bit (0..7) in a port and return its new masked bit value. */
  toggleBit(port: string, bit: number): number {
    const mask = 1 << bit;
    const current = this.live.get(port) ?? 0;
    const next = current ^ mask;
    this.live.set(port, next);
    return next & mask;
  }

  /** Restore every port to MAME's factory defaults. */
  resetAll(): void {
    for (const [port, value] of this.defaults) this.live.set(port, value);
  }

  /** Minimal list of overrides differing from factory defaults (for storage & replays). */
  overrides(): DipOverride[] {
    const out: DipOverride[] = [];
    for (const entry of this.entries) {
      const current = this.fieldValue(entry);
      if (current !== (entry.value & entry.mask)) {
        out.push({ port: entry.port, mask: entry.mask, value: current });
      }
    }
    return out;
  }

  /** Apply a saved list of overrides on top of factory defaults. */
  applyOverrides(overrides: readonly DipOverride[]): void {
    this.resetAll();
    for (const ov of overrides) {
      if (this.live.has(ov.port)) this.setField(ov.port, ov.mask, ov.value);
    }
  }
}

/** Possible discrete values for a bitmask when MAME settings labels are absent. */
export function maskOptions(mask: number): { value: number; label: string }[] {
  if (mask <= 0) return [];
  const shift = Math.log2(mask & -mask);
  const width = (mask >>> shift) + 1;
  // Cap large masks so we never build huge lists for 16-bit config ports.
  if (width > 16) return [{ value: 0, label: '0' }, { value: mask, label: `0x${mask.toString(16)}` }];
  const out: { value: number; label: string }[] = [];
  for (let i = 0; i < width; i++) {
    const value = (i << shift) & mask;
    out.push({ value, label: width === 2 ? (i === 0 ? 'ON (low)' : 'OFF (high)') : `0x${value.toString(16).toUpperCase()}` });
  }
  return out;
}

export interface DipPanelOptions {
  game: string;
  entries: readonly DipDefault[];
  ports: readonly PortSpec[];
  input: KeyboardInput;
  /** Reset the board so power-on DIP checks (like Service Mode or Lives) take effect. */
  onResetMachine: () => void;
  toast?: (text: string) => void;
}

export interface DipPanel {
  readonly element: HTMLElement;
  readonly model: DipBankModel;
  /** Current overrides differing from factory defaults (for replay headers). */
  overrides(): DipOverride[];
  /** Apply overrides programmatically (e.g. when loading a shared replay). */
  applyOverrides(overrides: readonly DipOverride[]): void;
  /** Number of modified switches (for button indicator). */
  modifiedCount(): number;
}

export function createDipPanel(options: DipPanelOptions): DipPanel {
  const { game, entries, ports, input, onResetMachine, toast } = options;
  const storageKey = `mamekit:dips:${game}`;
  const model = new DipBankModel(entries, ports);

  // Restore saved DIP overrides if present.
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as DipOverride[];
      if (Array.isArray(parsed)) {
        model.applyOverrides(parsed);
        for (const ov of parsed) input.setDip(ov.port, ov.mask, ov.value);
      }
    }
  } catch { /* ignore storage errors */ }

  const persist = (): void => {
    try {
      const ov = model.overrides();
      if (ov.length) localStorage.setItem(storageKey, JSON.stringify(ov));
      else localStorage.removeItem(storageKey);
    } catch { /* ignore storage errors */ }
  };

  const root = document.createElement('div');
  root.dataset.dipPanel = '';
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
  const titleWrap = document.createElement('div');
  titleWrap.style.cssText = 'display:flex;align-items:baseline;gap:8px';
  const eyebrow = document.createElement('span');
  eyebrow.textContent = 'DIP SWITCHES';
  eyebrow.style.cssText = `color:${DECK_GOLD};font:800 10px ui-monospace,monospace;letter-spacing:2px`;
  const badge = document.createElement('span');
  badge.style.cssText = 'color:#7f8ac9;font:11px ui-monospace,monospace';
  titleWrap.append(eyebrow, badge);

  const actions = document.createElement('div');
  actions.style.cssText = 'display:flex;align-items:center;gap:6px';
  const defaultsBtn = titleButton('Factory defaults', 'Restore factory DIP switches', 'Reset every DIP switch to MAME factory defaults', 'quiet');
  const rebootBtn = titleButton('Reset board', 'Reset board to apply DIPs', 'Reset the machine so power-on DIP switches take effect', 'normal', 'power');
  actions.append(defaultsBtn, rebootBtn);
  header.append(titleWrap, actions);

  const hint = document.createElement('div');
  hint.textContent = 'Flip switches live, then press Reset board for settings read at power-on (Lives, Free Play, Service Mode).';
  hint.style.cssText = 'color:#7e89c4;font-size:11px;line-height:1.45';

  root.append(header, hint);

  // Track UI updaters so flipping a physical rocker refreshes every dropdown and vice versa.
  const repainters: (() => void)[] = [];
  const repaintAll = (): void => {
    const mod = model.modifiedCount();
    badge.textContent = mod > 0 ? `${mod} modified` : 'factory defaults';
    badge.style.color = mod > 0 ? DECK_GOLD : '#7f8ac9';
    for (const fn of repainters) fn();
  };

  // Dedicated Service Mode highlight if present
  const serviceEntry = entries.find(e => e.name.toLowerCase() === 'service mode');
  if (serviceEntry) {
    const svcBar = document.createElement('div');
    svcBar.style.cssText = `display:flex;align-items:center;justify-content:space-between;gap:10px;
      padding:9px 12px;border-radius:9px;background:rgba(242,194,0,.08);border:1px solid rgba(242,194,0,.3)`;
    const svcCopy = document.createElement('div');
    svcCopy.innerHTML = `<strong style="color:${DECK_GOLD};font-size:12px">Cabinet Service / Test Mode</strong>`
      + `<div style="color:#9aa3d6;font-size:11px">Enter the machine's built-in hardware diagnostics and sound test.</div>`;
    const svcBtn = document.createElement('button');
    svcBtn.type = 'button';
    svcBtn.style.cssText = `padding:6px 12px;border-radius:7px;cursor:pointer;font:700 11px ui-monospace,monospace;white-space:nowrap`;
    const paintSvc = (): void => {
      const on = model.isModified(serviceEntry);
      svcBtn.textContent = on ? 'SERVICE: ON' : 'SERVICE: OFF';
      svcBtn.setAttribute('aria-pressed', String(on));
      svcBtn.style.background = on ? DECK_GOLD : '#151b3d';
      svcBtn.style.color = on ? '#1d1600' : '#cbd1ff';
      svcBtn.style.border = on ? '1px solid #ffe066' : '1px solid #39437f';
    };
    svcBtn.onclick = () => {
      const next = model.isModified(serviceEntry)
        ? serviceEntry.value & serviceEntry.mask
        : (serviceEntry.value ^ serviceEntry.mask) & serviceEntry.mask;
      model.setField(serviceEntry.port, serviceEntry.mask, next);
      input.setDip(serviceEntry.port, serviceEntry.mask, next);
      persist();
      repaintAll();
      toast?.(model.isModified(serviceEntry) ? 'Service Mode ON — press Reset board to enter test screen' : 'Service Mode OFF');
    };
    repainters.push(paintSvc);
    svcBar.append(svcCopy, svcBtn);
    root.append(svcBar);
  }

  // Group DIP switches by port, rendering a physical 8-switch red DIP block for each
  for (const port of model.ports) {
    const portEntries = entries.filter(e => e.port === port);
    const namedEntries = portEntries.filter(e => e.name.trim().length > 0);
    if (namedEntries.length === 0) continue;

    const section = document.createElement('section');
    section.dataset.dipPort = port;
    section.style.cssText = `display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:10px;
      background:rgba(10,14,32,.85);border:1px solid #242d61`;

    // Port header + live hex byte + physical red-and-white 8-bit DIP switch bank
    const topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap';
    const portTitle = document.createElement('div');
    portTitle.style.cssText = 'display:flex;align-items:center;gap:8px';
    const portTag = document.createElement('span');
    portTag.textContent = port;
    portTag.style.cssText = 'font:800 12px ui-monospace,monospace;color:#eef0ff';
    const hexByte = document.createElement('span');
    hexByte.style.cssText = 'font:11px ui-monospace,monospace;color:#7883be';
    portTitle.append(portTag, hexByte);

    // Physical red DIP switch housing (bits 0..7 -> pins 1..8)
    const housing = document.createElement('div');
    housing.setAttribute('role', 'group');
    housing.setAttribute('aria-label', `${port} physical DIP switches`);
    housing.style.cssText = `display:inline-flex;align-items:center;gap:3px;padding:4px 6px;border-radius:5px;
      background:linear-gradient(180deg,#b82635,#8b1925);border:1px solid #d94c5a;
      box-shadow:inset 0 1px rgba(255,255,255,.25),0 2px 6px rgba(0,0,0,.45)`;
    const rockers: { bit: number; btn: HTMLButtonElement; nub: HTMLElement }[] = [];
    for (let bit = 0; bit < 8; bit++) {
      const bitMask = 1 << bit;
      const used = portEntries.some(e => (e.mask & bitMask) !== 0);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = `${port} bit ${bit} (switch ${bit + 1})`;
      btn.setAttribute('aria-label', `${port} switch ${bit + 1}`);
      btn.style.cssText = `display:flex;flex-direction:column;align-items:center;gap:2px;padding:1px;border:0;
        background:transparent;cursor:pointer;opacity:${used ? '1' : '0.45'}`;
      const slot = document.createElement('span');
      slot.style.cssText = `position:relative;display:block;width:11px;height:20px;border-radius:2px;
        background:#26080c;box-shadow:inset 0 1px 2px rgba(0,0,0,.8)`;
      const nub = document.createElement('span');
      nub.style.cssText = `position:absolute;left:1px;right:1px;height:9px;border-radius:1.5px;
        background:linear-gradient(180deg,#ffffff,#d8dde8);transition:top 80ms ease;top:1px`;
      slot.append(nub);
      const num = document.createElement('span');
      num.textContent = String(bit + 1);
      num.style.cssText = 'font:800 8px ui-monospace,monospace;color:rgba(255,255,255,.85);line-height:1';
      btn.append(slot, num);
      btn.onclick = () => {
        const nextBit = model.toggleBit(port, bit);
        input.setDip(port, bitMask, nextBit);
        persist();
        repaintAll();
      };
      rockers.push({ bit, btn, nub });
      housing.append(btn);
    }

    repainters.push(() => {
      const byte = model.portByte(port);
      hexByte.textContent = `0x${(byte & 0xff).toString(16).toUpperCase().padStart(2, '0')}`;
      for (const { bit, btn, nub } of rockers) {
        // Classic active-low DIP: cleared bit (0) = switch ON (rocker UP), set bit (1) = OFF (DOWN).
        const isLow = (byte & (1 << bit)) === 0;
        nub.style.top = isLow ? '1px' : '10px';
        btn.setAttribute('aria-pressed', String(isLow));
      }
    });

    topRow.append(portTitle, housing);
    section.append(topRow);

    // Named settings rows under this port
    for (const entry of namedEntries) {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:6px;border-top:1px solid #1c244f';
      const label = document.createElement('span');
      label.style.cssText = 'font:600 12px ui-sans-serif,system-ui,sans-serif;color:#cbd1ff';
      label.textContent = entry.name;

      const select = document.createElement('select');
      select.setAttribute('aria-label', entry.name);
      select.style.cssText = `max-width:230px;padding:4px 8px;border-radius:6px;cursor:pointer;
        background:#0b0f24;border:1px solid #303a78;color:#eef0ff;font:11px ui-monospace,monospace`;

      const choices = entry.settings?.length
        ? entry.settings.map(s => ({ value: s.value & entry.mask, label: s.name }))
        : maskOptions(entry.mask);

      // Deduplicate choices by value (MAME sometimes lists conditional duplicates)
      const seenVal = new Set<number>();
      for (const choice of choices) {
        if (seenVal.has(choice.value)) continue;
        seenVal.add(choice.value);
        const opt = document.createElement('option');
        opt.value = String(choice.value);
        opt.textContent = choice.value === (entry.value & entry.mask) ? `${choice.label} ★` : choice.label;
        select.append(opt);
      }

      select.onchange = () => {
        const val = Number(select.value) & entry.mask;
        model.setField(entry.port, entry.mask, val);
        input.setDip(entry.port, entry.mask, val);
        persist();
        repaintAll();
      };

      repainters.push(() => {
        const cur = model.fieldValue(entry);
        const modified = model.isModified(entry);
        label.style.color = modified ? DECK_GOLD : '#cbd1ff';
        select.style.borderColor = modified ? DECK_GOLD : '#303a78';
        if ([...select.options].some(o => Number(o.value) === cur)) {
          select.value = String(cur);
        }
      });

      row.append(label, select);
      section.append(row);
    }

    root.append(section);
  }

  defaultsBtn.onclick = () => {
    model.resetAll();
    for (const entry of entries) input.setDip(entry.port, entry.mask, entry.value);
    persist();
    repaintAll();
    toast?.('DIP switches restored to factory defaults');
  };

  rebootBtn.onclick = () => {
    onResetMachine();
    toast?.('Board reset with current DIP switches');
  };

  repaintAll();

  return {
    element: root,
    model,
    overrides: () => model.overrides(),
    applyOverrides(overrides: readonly DipOverride[]): void {
      model.applyOverrides(overrides);
      for (const entry of entries) input.setDip(entry.port, entry.mask, model.fieldValue(entry));
      repaintAll();
    },
    modifiedCount: () => model.modifiedCount(),
  };
}
