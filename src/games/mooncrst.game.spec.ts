import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compileDriverInitProgram } from "../mame/driver-init-compiler.ts";
import { compileMameDevice } from "../mame/device-compiler.ts";
import { deviceDefinitionsFromSource } from "../mame/hardware.ts";
import { compileMameVideo } from "../mame/video-compiler.ts";
import { mooncrst } from "./mooncrst.game.ts";
import { gameSourceGraph, mameSourceRoot } from "./test-support.ts";

// Moon Cresta is Galaxian's board (`galaxian_base`) with its own memory map
// (`mooncrst_map`), Galaxian's sound board with its own discrete network
// (`MOONCRST_SOUND`), and an init that picks the graphics-bank extensions and
// decrypts the program (`init_mooncrst`).
const mameSrc = mameSourceRoot();
const graph = gameSourceGraph(mooncrst.target);
const machine = graph.nodes.find(node =>
  node.label === 'MachineConfig' &&
  node.props.cls === mooncrst.target.machine.className &&
  node.props.name === mooncrst.target.machine.name);
assert.ok(machine);
for (const type of ['Z80', 'MOONCRST_SOUND', 'DISCRETE']) {
  assert.ok(graph.nodes.some(node => node.label === 'Device' && node.props.type === type), type);
}
const map = graph.nodes.find(node =>
  node.label === 'AddressMap' && node.props.cls === 'galaxian_state' && node.props.name === 'mooncrst_map');
assert.ok(map);

// The sound board's own config hands the DISCRETE its network after Galaxian's.
const discrete = graph.nodes.find(node => node.label === 'Device' && node.props.type === 'DISCRETE');
assert.deepEqual(
  (discrete?.props.config as string[]).filter(statement => statement.includes('set_intf')),
  ['m_discrete->set_intf(galaxian_discrete)', 'm_discrete->set_intf(mooncrst_discrete)'],
);

const video = compileMameVideo(graph, mameSrc, machine.id);
assert.ok(video);
assert.equal(video.plan.delegates?.m_extend_tile_info_ptr, 'galaxian_state.mooncrst_extend_tile_info');
assert.equal(video.plan.delegates?.m_extend_sprite_info_ptr, 'galaxian_state.mooncrst_extend_sprite_info');
assert.ok(video.handlers.every(handler => !handler.program?.diagnostics.length));

// The program decryption runs as MAME's init does, over the assembled ROM.
const init = compileDriverInitProgram(mameSrc, mooncrst.target.driver, 'galaxian_state', 'init_mooncrst');
assert.ok(init);
assert.deepEqual(init.helpers.map(helper => helper.method), ['decode_mooncrst']);

const audioFile = 'src/mame/galaxian/galaxian_a.cpp';
const definition = deviceDefinitionsFromSource(audioFile, readFileSync(join(mameSrc, audioFile), 'utf8'))
  .find(candidate => candidate.type === 'MOONCRST_SOUND');
assert.ok(definition);
const sound = compileMameDevice(mameSrc, definition);
assert.equal(sound.summary.diagnostics, 0);
assert.deepEqual(sound.children?.map(child => child.type), ['DISCRETE']);

console.log('mooncrst.game.spec: galaxian_base board, mooncrst_map, decryption and Moon Cresta sound board passed');
