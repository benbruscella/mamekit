import assert from 'node:assert/strict';
import { compileMameVideo } from "../mame/video-compiler.ts";
import { scobra } from "./scobra.game.ts";
import { gameSourceGraph, mameSourceRoot } from "./test-support.ts";

// Super Cobra is Scramble's board (`scramble_base`) with its own memory map
// (`scobra_map`) and Scramble's video extensions (`init_scobra`).
const graph = gameSourceGraph(scobra.target);
const machine = graph.nodes.find(node =>
  node.label === 'MachineConfig' &&
  node.props.cls === scobra.target.machine.className &&
  node.props.name === scobra.target.machine.name);
assert.ok(machine);
for (const type of ['Z80', 'I8255A', 'AY8910', 'NETLIST_SOUND']) {
  assert.ok(graph.nodes.some(node => node.label === 'Device' && node.props.type === type), type);
}
const map = graph.nodes.find(node =>
  node.label === 'AddressMap' && node.props.cls === 'galaxian_state' && node.props.name === 'scobra_map');
assert.ok(map);
assert.equal(map.props.unmapHigh, true);
const video = compileMameVideo(graph, mameSourceRoot(), machine.id);
assert.ok(video);
assert.ok(video.handlers.every(handler => !handler.program?.diagnostics.length));

console.log('scobra.game.spec: scramble_base board, scobra_map and Galaxian video passed');
