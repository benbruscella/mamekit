// MAME's netlist solver as the stream mix runs it: one sparse LU per group,
// each group on its own clock as MAME's matrix solvers are, backward Euler,
// and Newton-Raphson only for the groups a diode or BJT is in. Logic nets run
// on MAME's event queue: a push lands after its delay unless a later push to
// the same net replaces it, and a delivered change runs the handlers of the
// devices that read the net. It runs a compiled plan (src/ir/netlist-plan.ts)
// and models no circuit of its own.
const NETLIST_T0_VT = 300 * 1.38064852e-23 / 1.6021765314e-19;
const NETLIST_DIODE_MIN_CUTOFF = -5;
const NETLIST_DIODE_MAXDIFF = 1e100;
/** generic_diode<BIPOLAR> with USE_TEXTBOOK_DIODE. */
class GeneratedNetlistDiode {
    vd = 0.7;
    id = 0;
    g = 1e-9;
    is;
    logIs;
    gmin;
    vt;
    vtInv;
    vmin;
    vcrit;
    constructor(is, n, gmin) {
        this.is = is;
        this.logIs = Math.log(is);
        this.gmin = gmin;
        this.vt = n * NETLIST_T0_VT;
        this.vtInv = 1 / this.vt;
        this.vmin = NETLIST_DIODE_MIN_CUTOFF * this.vt;
        this.vcrit = this.vt * Math.log(this.vt / is / Math.SQRT2);
    }
    /** Save-state roots (machine-state.ts): the operating point; the rest is the model. */
    stateKeys() { return ['vd', 'id', 'g']; }
    update(nVd) {
        if (nVd > this.vcrit) {
            const old = Math.max(0, this.vd);
            const d = Math.min(NETLIST_DIODE_MAXDIFF, nVd - old);
            const a = Math.abs(d) * this.vtInv;
            this.vd = old + Math.sign(d) * Math.log1p(a) * this.vt;
        }
        else {
            this.vd = Math.max(-NETLIST_DIODE_MAXDIFF, nVd);
        }
        if (this.vd < this.vmin) {
            this.g = this.gmin;
            this.id = -this.is;
        }
        else {
            const ise = Math.exp(this.logIs + this.vd * this.vtInv);
            this.id = ise - this.is;
            this.g = ise * this.vtInv + this.gmin;
        }
    }
}
/** matrix_solver_params_t's MIN_TS_TS: a changed input is solved this long after it lands. */
const NETLIST_MIN_TS_TS = 1e-9;
/** Below a netlist_time quantum a group is already up to date (matrix_solver_t::solve). */
const NETLIST_QUANTUM = 1e-15;
/** One group's matrix, its elimination fixed once from its sparsity. */
class GeneratedNetlistGroup {
    size;
    /** The node at each row, so voltages can be read back. */
    nodes;
    local;
    a;
    base;
    rhs;
    x;
    // For column k: the rows below it to eliminate and the columns right of it.
    lowerStart;
    lower;
    upperStart;
    upper;
    /** Save-state roots: the stamped matrix and its last solve; the elimination order is fixed. */
    stateKeys() { return ['a', 'base', 'rhs', 'x']; }
    constructor(nodes, pairs) {
        const size = nodes.length;
        this.size = size;
        const index = new Map(nodes.map((node, position) => [node, position]));
        // Minimum-degree order keeps the fill small; the pivots stay on the
        // diagonal, as MAME's GCR solver keeps them.
        const adjacency = nodes.map(() => new Set());
        for (const [row, column] of pairs) {
            const r = index.get(row);
            const c = index.get(column);
            if (r === undefined || c === undefined || r === c)
                continue;
            adjacency[r].add(c);
            adjacency[c].add(r);
        }
        const order = [];
        const left = new Set(nodes.map((_, position) => position));
        while (left.size) {
            let best = -1;
            let bestDegree = Infinity;
            for (const position of left) {
                if (adjacency[position].size < bestDegree) {
                    bestDegree = adjacency[position].size;
                    best = position;
                }
            }
            left.delete(best);
            order.push(best);
            const neighbours = [...adjacency[best]];
            for (const n of neighbours) {
                adjacency[n].delete(best);
                for (const m of neighbours)
                    if (m !== n)
                        adjacency[n].add(m);
            }
        }
        const rowOf = new Map(order.map((position, row) => [position, row]));
        this.nodes = Int32Array.from(order.map(position => nodes[position]));
        this.local = new Map(order.map((position, row) => [nodes[position], row]));
        this.a = new Float64Array(size * size);
        this.base = new Float64Array(size * size);
        this.rhs = new Float64Array(size);
        this.x = new Float64Array(size);
        // Symbolic elimination in the chosen order.
        const present = new Uint8Array(size * size);
        for (let row = 0; row < size; row++)
            present[row * size + row] = 1;
        for (const [row, column] of pairs) {
            const r = rowOf.get(index.get(row) ?? -1);
            const c = rowOf.get(index.get(column) ?? -1);
            if (r === undefined || c === undefined)
                continue;
            present[r * size + c] = 1;
            // Structurally symmetric: op-amp couplings fill on the way back.
            present[c * size + r] = 1;
        }
        const lower = [];
        const upper = [];
        const lowerStart = [0];
        const upperStart = [0];
        for (let k = 0; k < size; k++) {
            for (let row = k + 1; row < size; row++) {
                if (!present[row * size + k])
                    continue;
                lower.push(row);
                for (let column = k + 1; column < size; column++) {
                    if (present[k * size + column])
                        present[row * size + column] = 1;
                }
            }
            for (let column = k + 1; column < size; column++) {
                if (present[k * size + column])
                    upper.push(column);
            }
            lowerStart.push(lower.length);
            upperStart.push(upper.length);
        }
        this.lower = Int32Array.from(lower);
        this.upper = Int32Array.from(upper);
        this.lowerStart = Int32Array.from(lowerStart);
        this.upperStart = Int32Array.from(upperStart);
    }
    /** LU in place, then the two substitutions, into x. */
    solve() {
        const { size, a, rhs, x, lower, upper, lowerStart, upperStart } = this;
        for (let k = 0; k < size; k++) {
            const pivotRow = k * size;
            const pivot = a[pivotRow + k];
            const us = upperStart[k];
            const ue = upperStart[k + 1];
            const rhsK = rhs[k];
            for (let l = lowerStart[k], end = lowerStart[k + 1]; l < end; l++) {
                const row = lower[l];
                const rowStart = row * size;
                const factor = a[rowStart + k] / pivot;
                if (factor === 0)
                    continue;
                for (let u = us; u < ue; u++) {
                    const column = upper[u];
                    a[rowStart + column] -= factor * a[pivotRow + column];
                }
                rhs[row] -= factor * rhsK;
            }
        }
        for (let k = size - 1; k >= 0; k--) {
            const pivotRow = k * size;
            let sum = rhs[k];
            for (let u = upperStart[k], end = upperStart[k + 1]; u < end; u++) {
                const column = upper[u];
                sum -= a[pivotRow + column] * x[column];
            }
            x[k] = sum / a[pivotRow + k];
        }
    }
}
function netlistElementPins(element) {
    switch (element.kind) {
        case 'r':
        case 'streamR':
        case 'c':
        case 'switch':
        case 'dsw':
        case 'cs':
        case 'dac': return [element.a, element.b];
        case 'd': return [element.a, element.k];
        case 'q': return [element.e, element.c, element.b];
        case 'vccs': return [element.ip, element.in, element.op, element.on];
        case 'logic': return [element.output];
    }
}
/** Every terminal an element has on a net: a drive's RP and RN reach its supplies too. */
function netlistElementTerminals(element) {
    if (element.kind === 'logic')
        return [element.output, element.vcc, element.gnd];
    return netlistElementPins(element);
}
/** netlist_time::quantum(): config's INTERNAL_RES is 10^10 a second. */
const NETLIST_TIME_QUANTUM = 1e-10;
const NETLIST_TIME_RES = 1e10;
/** ptime::from_fp: seconds as whole netlist ticks, rounded to the nearest. */
function netlistTicks(seconds) {
    // floor(t * RES + 0.5): multiplied, as MAME does; divided by the tick it
    // can land an ulp the other side of a half.
    return Math.floor(seconds * NETLIST_TIME_RES + 0.5);
}
/**
 * nltime_from_attotime (netlist.cpp): machine time as netlist time, cut down
 * to a whole tick. A driver's write lands there, so the solves it starts stay
 * on the tick grid. A time already on a tick (a stream input's, whole ticks
 * over 10^10) comes back from seconds within a few ulps of it, either side,
 * so the cut allows for that: an ulp grows with the time, and a fixed 1e-6
 * tick held only to about a second. Past it, Altered Beast's YM2151 samples
 * at 62.5 kHz landed a tick early every other sample from 5.18 s, before the
 * solve they belong after, and the System 16B mixer netlist drifted 22 dB
 * below MAME's signal.
 */
export function fromMachineTime(seconds) {
    const ticks = seconds / NETLIST_TIME_QUANTUM;
    return Math.floor(ticks + Math.max(1e-6, Math.abs(ticks) * 1e-14)) * NETLIST_TIME_QUANTUM;
}
/** A time on netlist time's 100 ps grid, as seconds. */
function onTicks(seconds) {
    return Math.round(seconds / NETLIST_TIME_QUANTUM) * NETLIST_TIME_QUANTUM;
}
/** fp_constants<double>: the LTE estimate's clamps. */
const NETLIST_TIMESTEP_MAXDIFF = 1e100;
const NETLIST_TIMESTEP_MINDIV = 1e-60;
export class GeneratedNetlistSolver {
    v;
    groups;
    switches = [];
    inputG;
    inputs;
    output;
    gmin;
    reltol;
    vntol;
    nrLoops;
    maxStep;
    rate;
    /** Each input's groups: the ones `change_state` solves when it moves. */
    inputGroups;
    inputValues;
    /** Seconds: the time the last read was taken at. */
    now = 0;
    dynamic;
    /** `NETLIST_INT_INPUT`s, in the plan's `paramInputs` order. */
    params = [];
    /** The current source each `current` stream input sets, by input. */
    inputCurrents = [];
    /** The logic nets: each one's value, the value pushed to it, and its listeners. */
    logic;
    logicStates;
    curQ;
    newQ;
    listeners;
    /** The queue: one pending change a net, `version` telling a replaced one apart. */
    version;
    heapTime = new Float64Array(64);
    heapNet = new Int32Array(64);
    heapVersion = new Uint32Array(64);
    heapSeq = new Float64Array(64);
    heapSize = 0;
    seq = 0;
    /** Logic sources a driver writes, in the plan's `logicInputs` order. */
    sources = [];
    /** Whether netlist_state_t::reset's startup pass has run. */
    started = false;
    /** Each `NETLIST_LOGIC_INPUT` source's parameter, as last written (its initial state at first). */
    sourceParams;
    /** When each group's watchers next run: a quantum after it solved (Infinity: not due). */
    watchAt;
    /** Each frontier's output rail, the value its input last pushed, and when that lands. */
    frontierTo;
    frontierValue;
    frontierAt;
    /**
     * When each group is next solved by a device on a pushed rail hearing of
     * it (matrix_solver_t::solve_now): a quantum after the push. Infinity: not due.
     */
    nowAt;
    /** Each stream input's groups when it drives an ANALOG_INPUT's rail. */
    voltsGroups;
    /** The time handlers run at: an event's, or a solve's. */
    time = 0;
    /**
     * Save-state roots (machine-state.ts): node voltages, the inputs as they
     * last landed, each group's clock, matrix, capacitors, switches, drives and
     * diodes, and the logic nets with their queue and each device's state.
     * Without them the netlist was opaque to a save, and a rewound board played
     * on from whatever voltages the netlist had reached instead.
     */
    /** The queue's arrays grow as it fills, so a save may carry them at another length. */
    stateResizable() {
        return ['heapTime', 'heapNet', 'heapVersion', 'heapSeq'];
    }
    stateKeys() {
        return [
            'v', 'inputG', 'inputValues', 'now', 'groups', 'switches', 'params',
            'logicStates', 'curQ', 'newQ', 'version', 'heapTime', 'heapNet', 'heapVersion', 'heapSeq', 'heapSize', 'seq',
            'started', 'time', 'nowAt', 'frontierValue', 'frontierAt', 'watchAt', 'sourceParams',
        ];
    }
    /** A diagnostic run's sink for every solve (`mamekit levels --solves`), and the groups it has named. */
    solves;
    nodeNames;
    named;
    constructor(plan, rate, solves) {
        this.rate = rate;
        if (solves) {
            this.solves = solves;
            if (plan.nodeNames)
                this.nodeNames = plan.nodeNames;
        }
        // netlist_time::from_fp(1 / m_freq): whole quanta, cut short.
        this.maxStep = netlistTicks(1 / (plan.frequency ?? 48000)) * NETLIST_TIME_QUANTUM;
        this.inputs = plan.inputs;
        this.output = plan.output;
        this.gmin = plan.gmin;
        this.reltol = plan.reltol;
        this.vntol = plan.vntol;
        this.nrLoops = plan.nrLoops;
        if (plan.dynamic)
            this.dynamic = plan.dynamic;
        this.v = new Float64Array(plan.nodes);
        this.watchAt = new Float64Array(plan.groups.length).fill(Infinity);
        this.nowAt = new Float64Array(plan.groups.length).fill(Infinity);
        this.sourceParams = new Uint8Array(plan.logicInputs.length);
        this.frontierTo = Int32Array.from(plan.frontiers, frontier => frontier.to);
        this.frontierValue = new Float64Array(plan.frontiers.length);
        this.frontierAt = new Float64Array(plan.frontiers.length).fill(Infinity);
        const logicNets = plan.logicNets ?? 0;
        this.logic = plan.logic ?? [];
        this.curQ = new Uint8Array(logicNets);
        this.newQ = new Uint8Array(logicNets);
        this.version = new Uint32Array(logicNets);
        this.listeners = Array.from({ length: logicNets }, () => []);
        this.logicStates = this.logic.map(() => ({ a: 0, b: 0, c: 0, seen: new Float64Array(2).fill(NaN) }));
        const rail = new Uint8Array(plan.nodes);
        for (const entry of plan.rails) {
            this.v[entry.node] = entry.volts;
            rail[entry.node] = 1;
        }
        this.inputG = new Float64Array(plan.inputs.length);
        this.inputValues = new Float64Array(plan.inputs.length).fill(NaN);
        // Until its stream's first sample a stream input is the part the netlist
        // declares (`RES(R_AY3D_A, 1000)`), as MAME's parameter is until
        // NETLIST_STREAM_INPUT first sets it. Started open instead, the network
        // was already at rest when an idle AY's half a gigohm arrived, and the
        // power-on swing MAME's Frogger, Scramble and 1942 make was missing.
        for (const element of plan.elements) {
            if (element.kind === 'streamR' && element.input < this.inputG.length)
                this.inputG[element.input] = element.g;
        }
        const groupOf = new Map();
        plan.groups.forEach((group, index) => group.forEach(node => groupOf.set(node, index)));
        // The matrix's shape first: every element's pins couple to one another.
        const pairs = plan.groups.map(() => []);
        for (const element of plan.elements) {
            const pins = netlistElementPins(element);
            const home = pins.map(pin => groupOf.get(pin)).find(group => group !== undefined);
            if (home === undefined)
                continue;
            for (const row of pins)
                for (const column of pins)
                    pairs[home].push([row, column]);
        }
        this.groups = plan.groups.map((nodes, index) => ({
            matrix: new GeneratedNetlistGroup(nodes, pairs[index]),
            railTerms: [],
            capacitors: [],
            streams: [],
            switches: [],
            drives: [],
            diodes: [],
            bjts: [],
            frontiers: plan.frontiers.map((frontier, index) => ({ ...frontier, index })).filter(frontier => nodes.includes(frontier.from)),
            dsws: [],
            currents: [],
            dacs: [],
            watchers: [],
            ...(plan.dynamic ? {
                lastV: new Float64Array(nodes.length),
                // nld_matrix_solver_ext: "we need a non zero value here"
                hPrev: new Float64Array(nodes.length).fill(1e-6),
                ddPrev: new Float64Array(nodes.length),
            } : {}),
            lastStep: 0,
            next: this.maxStep,
        }));
        const homes = plan.elements.map(element => netlistElementPins(element).map(pin => groupOf.get(pin)).find(group => group !== undefined));
        this.inputGroups = plan.inputs.map(input => {
            if (input.kind === 'resistor' || input.kind === 'current')
                return homes[input.element] === undefined ? [] : [homes[input.element]];
            const touched = new Set();
            plan.elements.forEach((element, index) => {
                if (homes[index] !== undefined && netlistElementPins(element).includes(input.node))
                    touched.add(homes[index]);
            });
            return [...touched];
        });
        const place = (state, a, b) => {
            const { local, size } = state.matrix;
            const la = rail[a] ? -1 : local.get(a) ?? -1;
            const lb = rail[b] ? -1 : local.get(b) ?? -1;
            return {
                a, b, la, lb,
                aa: la >= 0 ? la * size + la : -1,
                ab: la >= 0 && lb >= 0 ? la * size + lb : -1,
                ba: la >= 0 && lb >= 0 ? lb * size + la : -1,
                bb: lb >= 0 ? lb * size + lb : -1,
            };
        };
        const constant = (state, row, column, value) => {
            if (rail[row])
                return;
            const { local, size, base } = state.matrix;
            const r = local.get(row);
            if (rail[column])
                state.railTerms.push({ row: r, node: column, coef: -value });
            else
                base[r * size + local.get(column)] += value;
        };
        const resistor = (state, a, b, g) => {
            constant(state, a, a, g);
            constant(state, a, b, -g);
            constant(state, b, b, g);
            constant(state, b, a, -g);
        };
        const drive = (element, state, vcc, gnd) => {
            const made = {
                rn: place(state, element.output, gnd),
                rp: place(state, vcc, element.output),
                rLow: element.rLow, rHigh: element.rHigh, vLow: element.vLow, vHigh: element.vHigh,
                state: element.state,
                group: this.groups.indexOf(state),
            };
            state.drives.push(made);
            return made;
        };
        const resistive = new Set();
        for (const [index, element] of plan.elements.entries()) {
            const home = homes[index];
            if (home === undefined) {
                continue;
            }
            const state = this.groups[home];
            switch (element.kind) {
                case 'r':
                    resistor(state, element.a, element.b, element.g);
                    resistive.add(home);
                    break;
                case 'streamR':
                    state.streams.push({ ...place(state, element.a, element.b), input: element.input });
                    resistive.add(home);
                    break;
                // generic_capacitor_const: G = C / h + gmin, stamped each solve because
                // h is the time since the group last solved.
                case 'c':
                    state.capacitors.push({ ...place(state, element.a, element.b), c: element.c, g: 0, h: 0, ieq: 0 });
                    break;
                case 'vccs': {
                    // nld_VCCS and nld_VCVS::reset: 1/RI across the input, the output
                    // current m_G * gfac from the input's difference, and 1/RO on a VCVS.
                    const gfac = element.gfac ?? (element.ro !== undefined ? 1 / element.ro : 1);
                    const mult = element.g * gfac;
                    resistor(state, element.ip, element.in, 1 / element.ri);
                    constant(state, element.op, element.ip, -mult);
                    constant(state, element.op, element.in, mult);
                    constant(state, element.on, element.ip, mult);
                    constant(state, element.on, element.in, -mult);
                    if (element.ro !== undefined)
                        resistor(state, element.op, element.on, gfac);
                    break;
                }
                case 'switch': {
                    const made = { ...place(state, element.a, element.b), ctl: element.ctl, vdd: element.vdd, vss: element.vss, baseR: element.baseR, closed: false, group: home };
                    state.switches.push(made);
                    this.switches.push(made);
                    break;
                }
                case 'd':
                    state.diodes.push({ ...place(state, element.a, element.k), diode: new GeneratedNetlistDiode(element.is, element.n, plan.gmin) });
                    break;
                case 'q': {
                    const alphaF = element.bf / (1 + element.bf);
                    const alphaR = element.br / (1 + element.br);
                    const nodes = [element.e, element.c, element.b];
                    const { local, size } = state.matrix;
                    state.bjts.push({
                        nodes,
                        rows: nodes.map(node => rail[node] ? -1 : local.get(node)),
                        cells: nodes.flatMap(row => nodes.map(column => rail[row] || rail[column] ? -1 : local.get(row) * size + local.get(column))),
                        polarity: element.polarity,
                        be: new GeneratedNetlistDiode(element.is / alphaF, element.nf, plan.gmin),
                        bc: new GeneratedNetlistDiode(element.is / alphaR, element.nr, plan.gmin),
                        alphaF,
                        alphaR,
                    });
                    break;
                }
                case 'logic': {
                    const made = drive(element, state, element.vcc, element.gnd);
                    this.listeners[element.net].push({ kind: 'drive', drive: made });
                    break;
                }
                case 'dsw': {
                    // nld_sys_dsw1::reset: off.
                    const made = { ...place(state, element.a, element.b), ron: element.ron, roff: element.roff, state: 0, group: home };
                    state.dsws.push(made);
                    this.listeners[element.net].push({ kind: 'dsw', dsw: made });
                    break;
                }
                case 'cs': {
                    const made = { ...place(state, element.a, element.b), i: element.i };
                    state.currents.push(made);
                    if (element.input !== undefined)
                        this.inputCurrents[element.input] = made;
                    break;
                }
                case 'dac': {
                    const made = { ...place(state, element.a, element.b), g: element.g, vin: element.vin, bits: element.bits, value: element.value, group: home };
                    state.dacs.push(made);
                    if (element.param !== undefined)
                        this.params[(plan.paramInputs ?? []).indexOf(element.param)] = made;
                    break;
                }
            }
        }
        // A netlist's reset calls update_param on every device, and a resistor's
        // is a change_state (nlid_twoterm.h): so each group with one is solved
        // first not a whole step in but MIN_TS_TS in, or a quantum in when nothing
        // in it steps in time. That first solve, a nanosecond long, is the
        // power-on sample MAME's 1942 and Frogger begin with, and what the first
        // real step then starts from.
        for (const group of resistive) {
            const state = this.groups[group];
            state.next = state.capacitors.length ? NETLIST_MIN_TS_TS : NETLIST_TIME_QUANTUM;
        }
        // Then the startup pass runs every terminal's handler once
        // (netlist_state_t::reset, strategy 0): a two-terminal's is solve_now,
        // which at time zero has nothing to solve but still reschedules a group
        // that steps in time, a whole step on. And an analog output's reset push
        // (an ANALOG_INPUT's value, an opamp's supply rails) reaches the devices
        // on its rail a quantum later: each of their groups solves there, and is
        // rescheduled the same way. MAME's Mario solved every group at 100 ps;
        // ours waited for MIN_TS_TS, and the capacitors' first step was ten times
        // as long (#309).
        for (const state of this.groups)
            if (state.capacitors.length)
                state.next = this.solveNowStep();
        const pushed = new Set(plan.pushedRails ?? []);
        plan.elements.forEach((element, index) => {
            const home = homes[index];
            if (home !== undefined && netlistElementTerminals(element).some(pin => pushed.has(pin)))
                this.nowAt[home] = NETLIST_TIME_QUANTUM;
        });
        // A stream's ANALOG_INPUT (`volts`) is a pushed rail too, at each sample:
        // its groups are the ones with a device on it.
        this.voltsGroups = plan.inputs.map(input => {
            if (input.kind !== 'volts')
                return [];
            const touched = new Set();
            plan.elements.forEach((element, index) => {
                if (homes[index] !== undefined && netlistElementTerminals(element).includes(input.node))
                    touched.add(homes[index]);
            });
            return [...touched].sort((a, b) => a - b);
        });
        // Each logic device listens to the nets it reads, and to the groups its
        // analog inputs are solved in.
        const watch = (device, node) => {
            const group = groupOf.get(node);
            if (group !== undefined && !this.groups[group].watchers.includes(device))
                this.groups[group].watchers.push(device);
        };
        this.logic.forEach((device, index) => {
            const listen = (net, handler, edge = 3) => { this.listeners[net].push({ kind: 'device', device: index, handler, edge }); };
            switch (device.kind) {
                case 'source':
                    if (device.param !== undefined) {
                        this.sources[plan.logicInputs.indexOf(device.param)] = index;
                        this.sourceParams[plan.logicInputs.indexOf(device.param)] = device.state ? 1 : 0;
                    }
                    break;
                case 'table':
                    for (const net of device.inputs)
                        listen(net, 0);
                    break;
                case 'threshold':
                    watch(index, device.node);
                    break;
                case 'monostable':
                    for (const net of device.inputs)
                        listen(net, 0);
                    watch(index, device.cv);
                    break;
                case 'vco':
                    listen(device.enq, 0);
                    listen(device.y, 1);
                    watch(index, device.fc);
                    watch(index, device.rng);
                    break;
                case 'counter':
                    // IP is active high-to-low only (activate_hl); RESET on either edge.
                    listen(device.ip, 0, 2);
                    listen(device.reset, 1);
                    break;
            }
        });
    }
    /** A `NETLIST_LOGIC_INPUT`'s value (`m_filter_ctl[n]->write(bit)`), from `at` seconds. */
    writeLogic(index, value, seconds = this.now) {
        const at = fromMachineTime(seconds);
        const state = value ? 1 : 0;
        const source = this.sources[index];
        if (source === undefined)
            return;
        // nld_logic_input::update_param: its output pushes the new value.
        const device = this.logic[source];
        this.sourceParams[index] = state;
        this.advance(at);
        this.time = at;
        this.push(device.net, state, device.delay);
    }
    /**
     * Whether writing `value` to a `NETLIST_LOGIC_INPUT` (`param` false) or a
     * `NETLIST_INT_INPUT` leaves its parameter as it is. MAME's write then does
     * nothing at all (netlist_mame_logic_input_device::write): no synchronize,
     * so no stream update and no block cut short. Mario's sound CPU rewrites
     * its lines constantly, and a block ended at each rewrite moved which solve
     * a sample after it held (#309).
     */
    writeUnchanged(index, value, param = false) {
        if (param) {
            const dac = this.params[index];
            return !dac || dac.value === value;
        }
        const state = value ? 1 : 0;
        return this.sources[index] === undefined || this.sourceParams[index] === state;
    }
    /** A `NETLIST_INT_INPUT`'s value (`m_audio_dac->write(data)`), from `at` seconds. */
    writeParam(index, value, seconds = this.now) {
        const at = fromMachineTime(seconds);
        const dac = this.params[index];
        if (!dac || dac.value === value)
            return;
        this.advance(at);
        // nld_r2r_dac::update_param: change_state with the new source voltage.
        this.changeState(dac.group, at, () => { dac.value = value; });
    }
    /**
     * A stream input's sample landing at `at` seconds, as a NETLIST_STREAM_INPUT
     * sets its parameter at each of the source's own sample times: MAME feeds
     * the netlist at the source's rate (SAMPLE_RATE_INPUT_ADAPTIVE), not at 48 kHz.
     */
    set(channel, sample, at) {
        const { inputs, inputValues } = this;
        for (let index = 0; index < inputs.length; index++) {
            const input = inputs[index];
            if (input.channel !== channel)
                continue;
            const value = sample * input.mult + input.offset;
            if (value === inputValues[index])
                continue;
            inputValues[index] = value;
            this.advance(at);
            if (input.kind === 'volts') {
                // nld_analog_input::update_param: the rail takes its value now, and
                // the devices on it hear of it a quantum later (analog_output_t::push),
                // each group solving then. As a change_state, Kung-Fu Master's MSM5205
                // input solved its group at the sample itself, a tick early (#309).
                this.v[input.node] = value;
                const at1 = onTicks(fromMachineTime(at) + NETLIST_TIME_QUANTUM);
                for (const group of this.voltsGroups[index])
                    if (this.nowAt[group] > at1)
                        this.nowAt[group] = at1;
                continue;
            }
            const current = this.inputCurrents[index];
            // nld_CS::update_param is a change_state with the new I.
            const apply = current
                ? () => { current.i = value; }
                : () => { this.inputG[index] = 1 / Math.max(value, this.gmin); };
            const groups = this.inputGroups[index];
            if (!groups.length)
                apply();
            for (let g = 0; g < groups.length; g++)
                this.changeState(groups[g], at, g === 0 ? apply : () => { });
        }
    }
    /** The output as it stands at `at` seconds: every solve due by then, then the node. */
    /** The NETLIST_SOUND's route to the speaker: the mix applies it, after the stream. */
    get outputGain() {
        return this.output.gain ?? 1;
    }
    read(at) {
        this.advance(at);
        this.now = at;
        return this.v[this.output.node] * this.output.mult + this.output.offset;
    }
    /** One sample at the constructor's rate, every stream landing at its start. */
    step(streams) {
        for (let index = 0; index < this.inputs.length; index++) {
            const channel = this.inputs[index].channel;
            this.set(channel, streams[channel], this.now);
        }
        return this.read(this.now + 1 / this.rate);
    }
    /**
     * Each group's time-stepped solves and each logic change due by `at`,
     * earliest first: MAME keeps both on one queue.
     */
    advance(at) {
        if (!this.started)
            this.startup();
        const groups = this.groups;
        const limit = at + NETLIST_QUANTUM;
        for (;;) {
            let due = -1;
            for (let index = 0; index < groups.length; index++) {
                if (groups[index].next <= limit && (due < 0 || groups[index].next < groups[due].next))
                    due = index;
            }
            const event = this.heapSize ? this.heapTime[0] : Infinity;
            // A group's watchers, due a quantum after its solve, go before a solve
            // due at the same time: update_inputs queued them first.
            let watch = -1;
            for (let index = 0; index < groups.length; index++) {
                if (this.watchAt[index] <= limit && (watch < 0 || this.watchAt[index] < this.watchAt[watch]))
                    watch = index;
            }
            if (watch >= 0 && this.watchAt[watch] <= event && (due < 0 || this.watchAt[watch] <= groups[due].next + NETLIST_QUANTUM)) {
                this.runWatchers(watch);
                continue;
            }
            // A push heard on a rail: solve_now, after whatever was due before it.
            let now = -1;
            for (let index = 0; index < groups.length; index++) {
                if (this.nowAt[index] <= limit && (now < 0 || this.nowAt[index] < this.nowAt[now]))
                    now = index;
            }
            if (now >= 0 && this.nowAt[now] <= event + NETLIST_QUANTUM && (due < 0 || this.nowAt[now] <= groups[due].next + NETLIST_QUANTUM)) {
                this.solveNow(now);
                continue;
            }
            if (event <= limit && (due < 0 || event <= groups[due].next)) {
                this.deliver();
                continue;
            }
            if (due < 0)
                return;
            // Rescheduled before solving: a switch the solve flips may bring its own
            // group back sooner (change_state).
            const state = groups[due];
            const time = state.next;
            const planned = time + this.maxStep;
            state.next = planned;
            const step = this.solve(due, time);
            // With DYNAMIC_TS the step is what the solve's error estimate allows,
            // and a group with no capacitor waits for a change (time_step_device_count).
            // The next solve is a whole number of ticks on, on netlist time's grid.
            if (this.dynamic && state.next === planned)
                state.next = state.capacitors.length ? onTicks(time + step) : Infinity;
        }
    }
    /** A group's watchers, at the time their inputs' push lands. */
    runWatchers(group) {
        const time = this.time;
        this.time = this.watchAt[group];
        this.watchAt[group] = Infinity;
        const watchers = this.groups[group].watchers;
        for (let index = 0; index < watchers.length; index++)
            this.watched(watchers[index]);
        this.time = time;
    }
    /** What solve_now reschedules a group that steps in time to: the least step under DYNAMIC_TS, else a whole one. */
    solveNowStep() {
        return this.dynamic ? this.dynamic.minStep : this.maxStep;
    }
    /**
     * A push landing on a rail the group has a device on: it solves now
     * (matrix_solver_t::solve_now), and one that steps in time is rescheduled
     * from here.
     */
    solveNow(group) {
        const at = this.nowAt[group];
        this.nowAt[group] = Infinity;
        const state = this.groups[group];
        this.solve(group, at);
        if (state.capacitors.length)
            state.next = onTicks(at + this.solveNowStep());
    }
    /**
     * matrix_solver_t::change_state: bring the group up to `at` on the old
     * value, apply the change, and solve again MIN_TS_TS later.
     */
    changeState(group, at, apply) {
        const state = this.groups[group];
        // Only a group that steps in time is brought up to `at` first, and only
        // it waits MIN_TS_TS; any other is solved again a tick on.
        const stepping = state.capacitors.length > 0;
        if (stepping)
            this.solve(group, at);
        apply();
        state.next = at + (stepping ? NETLIST_MIN_TS_TS : NETLIST_TIME_QUANTUM);
    }
    /** netlist_state_t::reset: inputs push their values, then every handler runs once. */
    startup() {
        this.started = true;
        this.time = 0;
        for (const device of this.logic)
            if (device.kind === 'source')
                this.push(device.net, device.state, device.delay);
        this.logic.forEach((device, index) => {
            switch (device.kind) {
                case 'source': break;
                case 'table':
                    this.handle(index, 0);
                    break;
                case 'threshold':
                    this.watched(index, true);
                    break;
                case 'monostable':
                    this.handle(index, 0);
                    this.watched(index, true);
                    break;
                case 'vco':
                    this.watched(index, true);
                    this.handle(index, 1);
                    break;
                case 'counter':
                    this.handle(index, 0);
                    this.handle(index, 1);
                    break;
            }
        });
    }
    /** net_t::set_Q_and_push: a new value replaces whatever the net had pending. */
    push(net, value, delay) {
        if (value === this.newQ[net])
            return;
        this.newQ[net] = value;
        const version = ++this.version[net];
        this.heapPush(this.time + delay, net, version);
    }
    /** net_t::update_devs: the earliest pending change lands and its listeners run. */
    deliver() {
        const time = this.heapTime[0];
        const net = this.heapNet[0];
        const version = this.heapVersion[0];
        this.heapPop();
        if (version !== this.version[net])
            return;
        const value = this.newQ[net];
        if (value === this.curQ[net])
            return;
        this.curQ[net] = value;
        this.time = time;
        const mask = value ? 1 : 2;
        const listeners = this.listeners[net];
        for (let index = 0; index < listeners.length; index++) {
            const listener = listeners[index];
            if (listener.kind === 'device') {
                if (listener.edge & mask)
                    this.handle(listener.device, listener.handler);
            }
            else if (listener.kind === 'drive') {
                // nld_d_to_a_proxy's input handler.
                const drive = listener.drive;
                if (drive.state !== value)
                    this.changeState(drive.group, time, () => { drive.state = value; });
            }
            else {
                // nld_sys_dsw1's input handler.
                const dsw = listener.dsw;
                if (dsw.state !== value)
                    this.changeState(dsw.group, time, () => { dsw.state = value; });
            }
        }
    }
    /** A logic device's handler for a change of a logic input (0: its main input set, 1: its second). */
    handle(index, handler) {
        const device = this.logic[index];
        const state = this.logicStates[index];
        const q = this.curQ;
        switch (device.kind) {
            case 'table': {
                let bits = 0;
                for (let i = 0; i < device.inputs.length; i++)
                    bits |= q[device.inputs[i]] << i;
                const out = device.table[bits];
                const count = device.outputs.length;
                for (let o = 0; o < count; o++)
                    this.push(device.outputs[o], (out >> o) & 1, device.delays[bits * count + o]);
                break;
            }
            case 'monostable': {
                // nld_74123_base::ab_clear; a = m_last_trig, b = m_state.
                let bits = 0;
                for (let i = 0; i < device.inputs.length; i++)
                    bits |= q[device.inputs[i]] << i;
                const trig = device.trigger[bits];
                if (!device.clear[bits]) {
                    this.push(device.q, 0, device.tC);
                    this.push(device.qq, 1, device.tC);
                    this.push(device.rp, 1, device.tC);
                    this.push(device.rn, 0, device.tC);
                    state.b = 2;
                }
                else if (!state.a && trig) {
                    this.push(device.q, 1, device.tAB);
                    this.push(device.qq, 0, device.tAB);
                    this.push(device.rn, 1, device.tAB);
                    this.push(device.rp, 0, device.tAB);
                    state.b = 1;
                }
                state.a = trig;
                break;
            }
            case 'vco': {
                // a = m_enableq, b = m_out, c = m_inc.
                if (handler === 1) {
                    // SN74LS629clk::fb
                    if (!state.a) {
                        state.b ^= 1;
                        this.push(device.y, state.b, state.c);
                    }
                    else {
                        this.push(device.y, 1, state.c);
                    }
                }
                else {
                    this.vcoInputs(index);
                }
                break;
            }
            case 'counter': {
                // a = m_cnt, b = IP inactive while RESET holds.
                if (handler === 0) {
                    if (state.b)
                        break;
                    state.a++;
                    for (let bit = 0; bit < device.outputs.length; bit++) {
                        if (device.outputs[bit] >= 0)
                            this.push(device.outputs[bit], (state.a >> bit) & 1, device.delays[bit]);
                    }
                }
                else if (q[device.reset]) {
                    state.a = 0;
                    state.b = 1;
                    for (const net of device.outputs)
                        if (net >= 0)
                            this.push(net, 0, device.resetDelay);
                }
                else {
                    state.b = 0;
                }
                break;
            }
            default: break;
        }
    }
    /** nld_SN74LS629's inputs handler: a new half period, then the enable. */
    vcoInputs(index) {
        const device = this.logic[index];
        const state = this.logicStates[index];
        const vFreq = this.v[device.fc];
        const vRng = this.v[device.rng];
        let freq = 0;
        for (const term of device.terms)
            freq += term.k * vFreq ** term.f * vRng ** term.r;
        freq *= device.scale;
        // netlist_time::from_fp rounds to the quantum.
        state.c = Math.round(0.5 / freq / NETLIST_TIME_QUANTUM) * NETLIST_TIME_QUANTUM;
        const enq = this.curQ[device.enq];
        if ((!state.a && enq) || (state.a && !enq)) {
            state.a = enq;
            state.b ^= 1;
            this.push(device.y, state.b, 1e-9);
        }
    }
    /**
     * A device's analog inputs after its group solved: analog_output_t::push
     * runs the handler only when a value moved (`force` at startup).
     */
    watched(index, force = false) {
        const device = this.logic[index];
        const state = this.logicStates[index];
        const v = this.v;
        switch (device.kind) {
            case 'threshold': {
                const value = v[device.node];
                if (!force && value === state.seen[0])
                    return;
                state.seen[0] = value;
                // nld_a_to_d_proxy::input against the family's thresholds.
                const vn = v[device.vn];
                const span = v[device.vp] - vn;
                if (value > vn + span * device.ivh)
                    this.push(device.net, 1, NETLIST_TIME_QUANTUM);
                else if (value < vn + span * device.ivl)
                    this.push(device.net, 0, NETLIST_TIME_QUANTUM);
                return;
            }
            case 'monostable': {
                const value = v[device.cv];
                if (!force && value === state.seen[0])
                    return;
                state.seen[0] = value;
                // nld_74123_base::cv
                const vcc = v[device.vcc];
                if (state.b === 1 && value < device.kp * vcc) {
                    this.push(device.rn, 0, device.tCv);
                    state.b = 2;
                }
                if (state.b === 2 && value > (1 - device.kp) * vcc) {
                    this.push(device.rp, 0, device.tCv);
                    this.push(device.q, 0, device.tCv);
                    this.push(device.qq, 1, device.tCv);
                    state.b = 0;
                }
                return;
            }
            case 'vco': {
                const fc = v[device.fc];
                const rng = v[device.rng];
                if (!force && fc === state.seen[0] && rng === state.seen[1])
                    return;
                state.seen[0] = fc;
                state.seen[1] = rng;
                this.vcoInputs(index);
                return;
            }
            default: return;
        }
    }
    heapPush(time, net, version) {
        if (this.heapSize === this.heapTime.length) {
            const grow = (array) => {
                const next = new array.constructor(array.length * 2);
                next.set(array);
                return next;
            };
            this.heapTime = grow(this.heapTime);
            this.heapNet = grow(this.heapNet);
            this.heapVersion = grow(this.heapVersion);
            this.heapSeq = grow(this.heapSeq);
        }
        const seq = this.seq++;
        let at = this.heapSize++;
        const { heapTime, heapNet, heapVersion, heapSeq } = this;
        while (at > 0) {
            const up = (at - 1) >> 1;
            if (heapTime[up] < time || (heapTime[up] === time && heapSeq[up] < seq))
                break;
            heapTime[at] = heapTime[up];
            heapNet[at] = heapNet[up];
            heapVersion[at] = heapVersion[up];
            heapSeq[at] = heapSeq[up];
            at = up;
        }
        heapTime[at] = time;
        heapNet[at] = net;
        heapVersion[at] = version;
        heapSeq[at] = seq;
    }
    heapPop() {
        const { heapTime, heapNet, heapVersion, heapSeq } = this;
        const last = --this.heapSize;
        if (last <= 0)
            return;
        const time = heapTime[last];
        const seq = heapSeq[last];
        const net = heapNet[last];
        const version = heapVersion[last];
        let at = 0;
        for (;;) {
            let child = 2 * at + 1;
            if (child >= last)
                break;
            if (child + 1 < last && (heapTime[child + 1] < heapTime[child] ||
                (heapTime[child + 1] === heapTime[child] && heapSeq[child + 1] < heapSeq[child])))
                child++;
            if (time < heapTime[child] || (time === heapTime[child] && seq < heapSeq[child]))
                break;
            heapTime[at] = heapTime[child];
            heapNet[at] = heapNet[child];
            heapVersion[at] = heapVersion[child];
            heapSeq[at] = heapSeq[child];
            at = child;
        }
        heapTime[at] = time;
        heapNet[at] = net;
        heapVersion[at] = version;
        heapSeq[at] = seq;
    }
    /** matrix_solver_t::solve at `at`: one backward Euler step since the group's last. */
    solve(group, at) {
        if (!this.solves || at >= this.solves.until || at < (this.solves.from ?? 0))
            return this.solveGroup(group, at);
        const before = this.groups[group].lastStep;
        const next = this.solveGroup(group, at);
        this.traceSolve(group, before === this.groups[group].lastStep ? undefined : at, next);
        return next;
    }
    /** A solve as MAMEKIT_NETLIST's `S` line: ticks, the group, its next step, its nets' voltages. */
    traceSolve(group, at, next) {
        const { nodes } = this.groups[group].matrix;
        if (!this.named)
            this.named = new Uint8Array(this.groups.length);
        if (!this.named[group]) {
            this.named[group] = 1;
            nodes.forEach((node, k) => this.solves.write(`N g${group} ${k} ${this.nodeNames?.[node] ?? node}`));
        }
        let line = `S ${at === undefined ? '-' : Math.round(at / NETLIST_TIME_QUANTUM)} g${group} - ${Math.round(next / NETLIST_TIME_QUANTUM)}`;
        for (let k = 0; k < nodes.length; k++)
            line += ` ${this.v[nodes[k]]}`;
        this.solves.write(line);
    }
    solveGroup(group, at) {
        const state = this.groups[group];
        // The step as MAME takes it: whole ticks since the last solve, times the
        // tick (ptime::as_fp). The difference of the two times in seconds is a
        // few ulps off it, and at Mario's 22.8 ms that moved a dynamic step's
        // rounding by a tick (#309).
        const h = Math.round((at - state.lastStep) / NETLIST_TIME_QUANTUM) * NETLIST_TIME_QUANTUM;
        if (h < NETLIST_QUANTUM)
            return this.dynamic ? this.dynamic.minStep : this.maxStep;
        state.lastStep = at;
        const v = this.v;
        // Every frontier output that has landed by now.
        const frontierAt = this.frontierAt;
        for (let f = 0; f < frontierAt.length; f++) {
            if (frontierAt[f] <= at + NETLIST_QUANTUM) {
                v[this.frontierTo[f]] = this.frontierValue[f];
                frontierAt[f] = Infinity;
            }
        }
        // backup(): the voltages the step's error estimate differences against.
        if (state.lastV)
            for (let row = 0; row < state.matrix.size; row++)
                state.lastV[row] = v[state.matrix.nodes[row]];
        const { gmin, reltol, vntol, nrLoops } = this;
        const matrix = state.matrix;
        const nonlinear = state.diodes.length > 0 || state.bjts.length > 0;
        const loops = nonlinear ? nrLoops : 1;
        const { nodes, x, size } = matrix;
        const capacitors = state.capacitors;
        for (let c = 0; c < capacitors.length; c++) {
            const capacitor = capacitors[c];
            if (capacitor.h !== h) {
                capacitor.h = h;
                capacitor.g = capacitor.c / h + gmin;
            }
            capacitor.ieq = capacitor.g * (v[capacitor.a] - v[capacitor.b]);
        }
        for (let loop = 0; loop < loops; loop++) {
            this.fill(state);
            if (nonlinear)
                this.stampNonlinear(state);
            matrix.solve();
            let moved = false;
            for (let row = 0; row < size; row++) {
                const node = nodes[row];
                const vnew = x[row];
                const vold = v[node];
                if (!moved && Math.abs(vnew - vold) > vntol + reltol * Math.max(Math.abs(vnew), Math.abs(vold)))
                    moved = true;
                v[node] = vnew;
            }
            if (!moved)
                break;
        }
        // A frontier's input is an analog input on this group's net: the
        // solver's update_inputs pushes it, its handler runs a quantum later and
        // sets the output rail then (nld_frontier). Nothing on that rail
        // re-solves, so a group solving at this same time still reads the old
        // value. Copied at once, Mario's mixer took the DAC's newest level a
        // step early (#309).
        const frontiers = state.frontiers;
        for (let f = 0; f < frontiers.length; f++) {
            const frontier = frontiers[f];
            if (this.frontierAt[frontier.index] <= at)
                v[this.frontierTo[frontier.index]] = this.frontierValue[frontier.index];
            this.frontierValue[frontier.index] = v[frontier.from];
            this.frontierAt[frontier.index] = at + NETLIST_TIME_QUANTUM;
        }
        // Controls read the nets as they now stand (nld_4066's handler). A change
        // is the switched group's own change_state, at this time.
        for (let index = 0; index < this.switches.length; index++) {
            const s = this.switches[index];
            const supply = v[s.vdd] - v[s.vss];
            const control = v[s.ctl] - v[s.vss];
            const closed = control < 0.45 * supply ? false : control > 0.55 * supply ? true : s.closed;
            if (closed !== s.closed)
                this.changeState(s.group, at, () => { s.closed = closed; });
        }
        // The logic devices reading this group's nets hear of it a quantum on:
        // matrix_solver_t::update_inputs pushes each analog input's proxy, and a
        // push lands a quantum later (analog_output_t::push). Run at the solve,
        // Mario's 74123 ended its discharge at 210 ticks where MAME's did at 211.
        if (state.watchers.length)
            this.watchAt[group] = at + NETLIST_TIME_QUANTUM;
        return this.dynamic && state.capacitors.length ? this.nextStep(state, h) : this.maxStep;
    }
    /** matrix_solver_ext_t::compute_next_time_step: the step each net's second difference allows. */
    nextStep(state, h) {
        const { lte, minStep } = this.dynamic;
        const { nodes, size } = state.matrix;
        const lastV = state.lastV;
        const hPrev = state.hPrev;
        const ddPrev = state.ddPrev;
        const v = this.v;
        let best = this.maxStep * this.maxStep;
        for (let row = 0; row < size; row++) {
            const dd = Math.max(-NETLIST_TIMESTEP_MAXDIFF, Math.min(NETLIST_TIMESTEP_MAXDIFF, v[nodes[row]] - lastV[row]));
            const dd2 = (dd / h - ddPrev[row] / hPrev[row]) / (h + hPrev[row]);
            hPrev[row] = h;
            ddPrev[row] = dd;
            if (Math.abs(dd2) > NETLIST_TIMESTEP_MINDIV)
                best = Math.min(best, lte / Math.abs(0.5 * dd2));
        }
        // netlist_time::from_fp rounds to a whole tick, then at least two ticks.
        return Math.max(netlistTicks(Math.max(Math.sqrt(best), minStep)), 2) * NETLIST_TIME_QUANTUM;
    }
    // set_G_V_I(g, 0, i), the rail's side of g moving to the right.
    stamp(a, rhs, t, g, i) {
        const v = this.v;
        if (t.la >= 0) {
            a[t.aa] += g;
            if (t.lb >= 0)
                a[t.ab] -= g;
            else
                rhs[t.la] += g * v[t.b];
            rhs[t.la] -= i;
        }
        if (t.lb >= 0) {
            a[t.bb] += g;
            if (t.la >= 0)
                a[t.ba] -= g;
            else
                rhs[t.lb] += g * v[t.a];
            rhs[t.lb] += i;
        }
    }
    fill(state) {
        const { matrix, railTerms, capacitors, streams, switches, drives } = state;
        const a = matrix.a;
        const rhs = matrix.rhs;
        const v = this.v;
        a.set(matrix.base);
        rhs.fill(0);
        for (let index = 0; index < railTerms.length; index++) {
            const term = railTerms[index];
            rhs[term.row] += term.coef * v[term.node];
        }
        // time_step fixed each capacitor's G and Ieq for this step.
        for (let index = 0; index < capacitors.length; index++) {
            const c = capacitors[index];
            this.stamp(a, rhs, c, c.g, -c.ieq);
        }
        for (let index = 0; index < streams.length; index++) {
            const stream = streams[index];
            this.stamp(a, rhs, stream, this.inputG[stream.input], 0);
        }
        for (let index = 0; index < switches.length; index++) {
            const s = switches[index];
            const g = s.closed ? (v[s.vdd] - v[s.vss]) / (s.baseR * 5) : this.gmin;
            this.stamp(a, rhs, s, g, 0);
        }
        for (let index = 0; index < state.dsws.length; index++) {
            const dsw = state.dsws[index];
            // R_base::set_R
            this.stamp(a, rhs, dsw, 1 / Math.max(dsw.state ? dsw.ron : dsw.roff, this.gmin), 0);
        }
        for (let index = 0; index < state.currents.length; index++) {
            const source = state.currents[index];
            // set_mat(0, 0, -I, 0, 0, I)
            this.stamp(a, rhs, source, 0, source.i);
        }
        for (let index = 0; index < state.dacs.length; index++) {
            const dac = state.dacs[index];
            // set_G_V_I(1/R, VIN / 2^N * VAL, 0)
            const volts = dac.vin / 2 ** dac.bits * dac.value;
            this.stamp(a, rhs, dac, dac.g, -dac.g * volts);
        }
        for (let index = 0; index < drives.length; index++) {
            const d = drives[index];
            // set_G_V_I(G, V, 0) on RN and RP: whichever is off is G_OFF.
            const gn = d.state ? this.gmin : 1 / d.rLow;
            const gp = d.state ? 1 / d.rHigh : this.gmin;
            this.stamp(a, rhs, d.rn, gn, d.state ? 0 : -gn * d.vLow);
            this.stamp(a, rhs, d.rp, gp, d.state ? -gp * d.vHigh : 0);
        }
    }
    stampNonlinear(state) {
        const a = state.matrix.a;
        const rhs = state.matrix.rhs;
        const v = this.v;
        const { diodes, bjts } = state;
        for (let index = 0; index < diodes.length; index++) {
            const d = diodes[index];
            d.diode.update(v[d.a] - v[d.b]);
            // set_mat(G, -G, -I, -G, G, I) with I = Id - Vd G
            this.stamp(a, rhs, d, d.diode.g, d.diode.id - d.diode.vd * d.diode.g);
        }
        for (let index = 0; index < bjts.length; index++) {
            // nld_QBJT_EB::update_terminals ("Circuit Design", page 174)
            const q = bjts[index];
            const { nodes, rows, cells, polarity, be, bc } = q;
            const ve = v[nodes[0]];
            const vc = v[nodes[1]];
            const vb = v[nodes[2]];
            be.update((vb - ve) * polarity);
            bc.update((vb - vc) * polarity);
            const gee = be.g;
            const gcc = bc.g;
            const gec = q.alphaR * gcc;
            const gce = q.alphaF * gee;
            const ie = (-be.id + q.alphaR * bc.id + gee * be.vd - gec * bc.vd) * polarity;
            const ic = (q.alphaF * be.id - bc.id - gce * be.vd + gcc * bc.vd) * polarity;
            const m0 = gee;
            const m1 = -gec;
            const m2 = gec - gee;
            const m3 = -gce;
            const m4 = gcc;
            const m5 = gce - gcc;
            const m6 = gce - gee;
            const m7 = gec - gcc;
            const m8 = gcc + gee - gce - gec;
            const r0 = -ie;
            const r1 = -ic;
            const r2 = ie + ic;
            for (let row = 0; row < 3; row++) {
                const local = rows[row];
                if (local < 0)
                    continue;
                let sum = row === 0 ? r0 : row === 1 ? r1 : r2;
                for (let column = 0; column < 3; column++) {
                    const place = row * 3 + column;
                    const value = place === 0 ? m0 : place === 1 ? m1 : place === 2 ? m2 : place === 3 ? m3 : place === 4 ? m4 : place === 5 ? m5 : place === 6 ? m6 : place === 7 ? m7 : m8;
                    const cell = cells[place];
                    if (cell >= 0)
                        a[cell] += value;
                    else
                        sum -= value * v[nodes[column]];
                }
                rhs[local] += sum;
            }
        }
    }
}
