import assert from 'node:assert/strict';
import { compareState, formatOurState, newDifferences, parseMameItemName, parseMameState, parseOurState } from './state-diff.ts';

// MAME's item names carry the device's long name, which holds spaces and slashes.
assert.deepEqual(parseMameItemName('MOS 6526 CIA/:u1/0/m_icr'), { tag: 'u1', index: 0, member: 'm_icr' });
assert.deepEqual(parseMameItemName('Commodore 64 (NTSC)/:/0/m_cass_rd'), { tag: '', index: 0, member: 'm_cass_rd' });
assert.deepEqual(parseMameItemName('ALPS 32551901/32551902 Floppy Drive/:iec8:c1541:uc4:0:525ssqd/0/m_cache_end_time.seconds'),
  { tag: 'iec8:c1541:uc4:0:525ssqd', index: 0, member: 'm_cache_end_time.seconds' });
assert.equal(parseMameItemName('timer/via6522_device::t1_tick/3/m_param'), undefined, 'a timer is no device member');

const mame = parseMameState([
  '# frame 851 time 14.030000000000000000',
  'MOS 6526 CIA/:u1/0/m_icr 1 1 11',
  'MOS Technology 6510/:u7/0/m_PC 2 1 7bfd',
  'MOS 6526 CIA/:u1/0/m_ta 2 2 34120100',
  'Namco 53xx/:53xx/0/m_portO 1 1 08',
  'Commodore 64 (NTSC)/:/0/m_cass_rd 4 1 ffffffff',
  'MOS 6526 CIA/:u1/0/m_clock_scale 8 1 000000000000f03f',
  'RAM/:ram/0/m_pointer 1 65536 crc32:deadbeef',
  'timer/x/0/m_param 4 1 00000000',
  'Thing/:thing/0/m_only_mame 1 1 00',
].join('\n'));
assert.equal(mame.size, 7, 'a hashed item and a timer are left out');
assert.deepEqual(mame.get('u7/m_PC')!.values, [0xfd7bn], 'little-endian');
assert.deepEqual(mame.get('u1/m_ta')!.values, [0x1234n, 1n]);

const ours = parseOurState(formatOurState([
  { tag: 'u1', name: 'm_icr', values: [0x11] },
  { tag: 'u7', name: 'm_PC', values: [0xfd7b] },
  { tag: 'u1', name: 'm_ta', values: new Uint16Array([0x1234, 2]) },
  { tag: '53xx', name: 'm_portO', values: [1] },
  { tag: '', name: 'm_cass_rd', values: [-1] },
  { tag: 'u1', name: 'm_clock_scale', values: [1] },
  { tag: 'thing', name: 'm_only_ours', values: [0] },
  { tag: 'big', name: 'm_ram', values: new Uint8Array(70_000) },
]));
assert.equal(ours.has('big/m_ram'), false, 'a member too large to list is left out, as MAME hashes it');

const comparison = compareState(mame, ours);
assert.equal(comparison.compared, 6);
assert.equal(comparison.unmatched, 1, 'a member only MAME has is counted, not reported');
assert.deepEqual(comparison.differences.map(d => `${d.tag}/${d.name}[${d.index}] ${d.mame}/${d.ours} x${d.count}`),
  ['u1/m_ta[1] 1/2 x1', '53xx/m_portO[0] 8/1 x1'],
  'a negative int and a double compare as MAME holds them');

// What already differs when the window opens is standing; what starts to differ is news.
const settled = { compared: 1, unmatched: 0, differences: [comparison.differences[0]!] };
const { standing, news } = newDifferences([
  { frame: 850, comparison: settled },
  { frame: 851, comparison },
  { frame: 852, comparison },
]);
assert.deepEqual(standing.map(d => d.name), ['m_ta']);
assert.deepEqual(news.map(entry => [entry.frame, entry.differences.map(d => d.name)]), [[851, ['m_portO']]],
  'a difference is news once, at the frame it appears');

console.log('state-diff.spec: item names, both formats, comparison and news passed');
