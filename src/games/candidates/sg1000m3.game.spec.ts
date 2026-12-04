import assert from 'node:assert/strict';
import { sg1000m3 } from './sg1000m3.game.ts';
import { gameSourceGraph } from '../test-support.ts';

const graph = gameSourceGraph(sg1000m3.target);
const devices = graph.nodes.filter(node => node.label === 'Device');

// sg1000m3 calls sms1_ntsc, removes the Master System's "slot", "mycard" and
// "smsexp", and adds its own: the slot it re-adds under the removed tag is the
// machine's, and the inherited SMS_CART_SLOT is gone.
assert.deepEqual(devices.filter(node => node.props.tag === 'slot').map(node => node.props.type), ['SG1000MK3_CART_SLOT']);
assert.deepEqual(devices.filter(node => node.props.tag === 'mycard').map(node => node.props.type), ['SMS_CARD_SLOT']);
assert.ok(!devices.some(node => node.props.tag === 'smsexp'), 'the Master System expansion slot is removed');

// The flags its config sets are what make it a Mark III to the driver: with
// m_is_mark_iii unset, machine_reset never enabled the cartridge.
const config = graph.nodes.find(node => node.id === 'machine:sg1000m3_state.sg1000m3');
assert.deepEqual(config?.props.memberAssignments,
  ['m_has_bios_full=0', 'm_is_mark_iii=1', 'm_has_jpn_sms_cart_slot=1']);
console.log('sg1000m3.game.spec: re-added slot, removed devices and config flags passed');
