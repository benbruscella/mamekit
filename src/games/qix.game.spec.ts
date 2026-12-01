import assert from 'node:assert/strict';
import { qix } from './qix.game.ts';
import { compileMameVideo } from '../mame/video-compiler.ts';
import { parseMameSource } from '../mame/ast.ts';
import { gameSourceGraph, mameSourceRoot } from './test-support.ts';

const graph = gameSourceGraph(qix);
for (const type of ['MC6809E', 'M6802', 'PIA6821', 'MC6845', 'DISCRETE']) {
  assert.ok(graph.nodes.some(node => node.label === 'Device' && node.props.type === type));
}
assert.equal(
  graph.nodes.filter(node => node.label === 'Device' && node.props.type === 'PIA6821').length,
  6,
);
const pia0 = graph.nodes.find(node =>
  node.label === 'Device' && node.props.tag === 'pia0');
assert.deepEqual(
  pia0?.props.configCalls,
  ['set_port_a_input_overrides_output_mask(255)'],
  'constant setters on array-backed device finders must be retained',
);

// The MC6845 draws the screen through the driver's row callback, as in MAME:
// Qix writes behind the beam and takes a partial update on each write, so no
// framebuffer plan stands in for it. The driver has a video_start of its own
// (it allocates the video RAM) and still the device draws.
const machine = graph.nodes.find(node =>
  node.label === 'MachineConfig' &&
  node.props.cls === qix.machine.className &&
  node.props.name === qix.machine.name);
assert.ok(machine);
const video = compileMameVideo(graph, mameSourceRoot(), machine.id);
assert.ok(video, 'Qix video source must lower to executable video IR');
assert.equal(video.plan.bitmap, undefined, 'the CRTC draws the screen');
assert.equal(video.plan.ramPalette?.converter, 'qix_state.qix_R2G2B2I2');
// mc6845.h's declaration macros name the delegate's parameters.
const row = parseMameSource('qix_v.cpp', 'MC6845_UPDATE_ROW(qix_state::crtc_update_row)\n{\n\tdest[x] = ma;\n}\n')
  .functions.find(fn => fn.name === 'crtc_update_row');
assert.match(row?.parameters ?? '', /uint16_t ma, uint8_t ra, uint16_t y, uint8_t x_count/);

console.log('qix.spec: dual 6809E, 6802 audio, PIA and CRTC hardware passed');
