import assert from 'node:assert/strict';
import { sms } from './sms.game.ts';
import { gameSourceGraph } from '../test-support.ts';

const graph = gameSourceGraph(sms.target);
// sms2_ntsc builds on sms_ntsc_base and sms_base, where the ports are declared.
const device = (tag: string) => graph.nodes.find(node => node.label === 'Device' && node.props.tag === tag &&
  /^device:sms_state\.(?:sms2_ntsc|sms_ntsc_base|sms_base)\//.test(node.id));

// The screen comes from a helper the machine config hands its screen to,
// `screen_sms_ntsc_raw_params(*m_main_scr, XTAL(10'738'635)/2)`: set_raw,
// then set_refresh_hz from the undivided pixel clock (MAME keeps the
// remainder set_raw's u32 clock would drop, and VDPTest depends on it).
const screen = device('screen');
assert.ok(screen, 'the screen is a device of the machine config');
assert.deepEqual(screen.props.screenRaw, [5369317.5, 342, 61, 329, 262, 27, 251]);
assert.equal(screen.props.screenRefreshHz, 5369317.5 / (342 * 262));

// Both control ports name their card by controllers.cpp's constant
// (SMS_CTRL_OPTION_JOYPAD), which is the Master System pad, "mspad"; its own
// ports are what the machine's controls bind to.
for (const tag of ['ctrl1', 'ctrl2']) {
  const port = device(tag);
  assert.equal(port?.props.slotDefault, 'mspad', `${tag} holds the joypad`);
  const inputs = graph.edges.filter(edge => edge.rel === 'USES_INPUTS' && edge.from === port?.id);
  assert.deepEqual(inputs.map(edge => [edge.to, edge.props?.option]), [['inputs:sms_joypad', 'mspad']]);
}

// The cartridge slot reads the Master System software list.
assert.equal(device('slot')?.props.type, 'SMS_CART_SLOT');

// sms_state's optional_device finders, which the board binds null where this
// configuration builds nothing: the Master System II fits no card or
// expansion slot, yet shares read_bus, which tests both on every opcode fetch.
const optional = graph.nodes.find(node => node.id === 'machine:sms_state.sms2_ntsc')?.props.optionalDevices as string[];
assert.ok(optional.includes('m_cardslot=mycard') && optional.includes('m_smsexpslot=smsexp'));
assert.ok(!device('mycard') && !device('smsexp'), 'neither slot is built');
console.log('sms.game.spec: screen helper, control-port joypads, cartridge slot and optional finders passed');
