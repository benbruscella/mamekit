import assert from 'node:assert/strict';
import { compileMameVideo } from '../mame/video-compiler.ts';
import { tutankhm } from './tutankhm.game.ts';
import { assertGameContract, gameSourceGraph, mameSourceRoot } from './test-support.ts';

assertGameContract(tutankhm);
const graph = gameSourceGraph(tutankhm);
const machine = graph.nodes.find(node =>
  node.label === 'MachineConfig' &&
  node.props.cls === tutankhm.machine.className &&
  node.props.name === tutankhm.machine.name);
assert.ok(machine);
const types = graph.nodes.filter(node => node.label === 'Device').map(node => node.props.type);
assert.ok(types.includes('MC6809E'));
assert.ok(types.includes('Z80'));
assert.equal(types.filter(type => type === 'AY8910').length, 2);
const playerOneTypes = graph.edges
  .filter(edge => edge.rel === 'HAS_FIELD' && edge.from.startsWith('inputs:tutankhm/IN1'))
  .map(edge => graph.nodes.find(node => node.id === edge.to)?.props.type)
  .filter(Boolean);
assert.ok(playerOneTypes.includes('IPT_JOYSTICK_RIGHT'));
assert.ok(playerOneTypes.includes('IPT_JOYSTICKRIGHT_RIGHT'));
const video = compileMameVideo(graph, mameSourceRoot(), machine.id);
// MAME's own screen update runs, with its star field, scroll and partial
// updates: no framebuffer plan stands in for it, and the palette RAM is
// coloured by the driver's set_format converter.
assert.ok(video, 'Tutankham video source must lower to executable video IR');
assert.equal(video.plan.bitmap, undefined, 'the screen update is the handler MAME wrote');
assert.deepEqual(
  { entries: video.plan.ramPalette?.entries, bytes: video.plan.ramPalette?.bytesPerEntry, converter: video.plan.ramPalette?.converter },
  { entries: 16, bytes: 1, converter: 'tutankhm_state.raw_to_rgb_func' },
);
assert.equal(tutankhm.screen.width, 768, 'the screen is MAME\'s, three sub-pixels to a pixel');
// The 555 that blinks the stars: a periodic TIMER, first fired at reset.
const blink = graph.nodes.find(node => node.label === 'Callback' && node.props.signal === 'configure_periodic');
assert.equal(blink?.props.periodAttoseconds, '831600000000000000');
assert.equal(blink?.props.startDelayAttoseconds, '0');

console.log('tutankhm.spec: MC6809E, Z80, dual AY8910, handler video and the star blink timer passed');
