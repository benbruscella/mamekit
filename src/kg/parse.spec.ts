// Self-test for the console-aware parser extensions. Run with:
//   node src/kg/parse.spec.ts
// Covers: CONS/SYST/COMP game rows (the SYST macro family has a COMPAT field
// and no MONITOR), SOFTWARE_LIST config declarations, the console screen
// setter trio (set_refresh_hz/set_size/set_visarea), and slot-device default
// option capture — plus a GAME-row regression so the arcade path can't drift.

import {
  evalExpr,
  parseAddrMapForwarders,
  resolveLiteralConditionals,
  parseAddressMaps,
  parseDefines,
  parseDeviceDefaultClocks,
  parseGames,
  parseGfxDecodes,
  parseGfxLayouts,
  parseInitRomTransforms,
  parseInputPorts,
  parseInstalledHandlers,
  parseMachineConfigs,
  parseClassMemberTags,
  parseMemberTags,
  parseMemoryBanks,
  parseEnumConstants,
  parseRomSets,
  parseTextMacros,
  stripComments,
} from './parse.ts';

let totalPass = 0;
let totalFail = 0;

function eq(label: string, actual: unknown, expected: unknown): void {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) {
    totalPass++;
  } else {
    totalFail++;
    console.log(`  FAIL ${label}: got ${a}, want ${e}`);
  }
}

{
  // The Z80's named map setters forward to set_addrmap; the Spectrum's ULA
  // contention hangs off its M1 (AS_OPCODES) map.
  const forwarders = parseAddrMapForwarders(`
class z80_device {
  template <typename... T> void set_memory_map(T &&... args) { set_addrmap(AS_PROGRAM, std::forward<T>(args)...); }
  template <typename... T> void set_m1_map(T &&... args) { set_addrmap(AS_OPCODES, std::forward<T>(args)...); }
  template <typename... T> void set_io_map(T &&... args) { set_addrmap(AS_IO, std::forward<T>(args)...); }
};`);
  eq('map forwarders are read from the core header', forwarders,
    { set_memory_map: 'AS_PROGRAM', set_m1_map: 'AS_OPCODES', set_io_map: 'AS_IO' });
  const [config] = parseMachineConfigs(`
void spectrum_state::spectrum(machine_config &config) {
  Z80(config, m_maincpu, 3500000);
  m_maincpu->set_m1_map(&spectrum_state::spectrum_opcodes);
  m_maincpu->set_memory_map(&spectrum_state::spectrum_data);
  m_maincpu->set_io_map(&spectrum_state::spectrum_io);
}`, { m_maincpu: 'maincpu' }, {}, [], forwarders);
  eq('forwarded map setters bind each space', config?.devices[0]?.addrMaps,
    { AS_OPCODES: 'spectrum_opcodes', AS_PROGRAM: 'spectrum_data', AS_IO: 'spectrum_io' });
}

{
  // A samples device's names come from the array it is handed; the `*`
  // entry is the set they are filed under (listxml's sampleof), not a sample.
  const src = `
static const char *const zaxxon_sample_names[] =
{
	"*zaxxon",
	"03",   /* 0 - Homing Missile */
	"02",   // 1 - Base Missile, "quoted" in a comment
	nullptr
};
static const char *const plain_names[] = { "knocker", nullptr };
void zaxxon_state::zaxxon_samples(machine_config &config)
{
	SAMPLES(config, m_samples);
	m_samples->set_channels(12);
	m_samples->set_samples_names(zaxxon_sample_names);
	m_samples->add_route(ALL_OUTPUTS, "speaker", 0.25);
}
void zaxxon_state::knocker(machine_config &config)
{
	SAMPLES(config, m_knocker);
	m_knocker->set_samples_names(plain_names);
}`;
  const [zaxxon, knocker] = parseMachineConfigs(src, { m_samples: 'samples', m_knocker: 'knocker' }, {});
  eq('set_samples_names lowers the array and its set', zaxxon?.devices[0]?.samples, { set: 'zaxxon', names: ['03', '02'] });
  eq('an array with no * entry names no set', knocker?.devices[0]?.samples, { names: ['knocker'] });
}

{
  // The Spectrum's config keeps a perfect-quantum alternative behind #if 1;
  // the directive glued itself to SCREEN(...) and the screen vanished.
  const resolved = resolveLiteralConditionals([
    'a();', '#if 1', 'b();', '#else', 'c();', '#endif', 'd();',
    '#if 0', 'e();', '#elif 1', 'f();', '#else', 'g();', '#endif',
    '#ifdef NAME', 'h();', '#endif',
  ].join('\n'));
  eq('literal #if blocks keep the live branch only', resolved.split('\n'),
    ['a();', '', 'b();', '', '', '', 'd();', '', '', '', 'f();', '', '', '', '#ifdef NAME', 'h();', '#endif']);
  // A name the file defines to a literal is that literal (the Datach's
  // `#define TEST_EEPROM 0`); one defined only under `#ifdef` is not.
  eq('a literal-defined name decides its #if', resolveLiteralConditionals([
    '#define TEST_EEPROM 0', '#if TEST_EEPROM', 'a();', '#endif', 'b();',
    '#ifdef X', '#define MAYBE 1', '#endif', '#if MAYBE', 'c();', '#endif',
  ].join('\n')).split('\n'),
  ['#define TEST_EEPROM 0', '', '', '', 'b();', '#ifdef X', '#define MAYBE 1', '#endif', '#if MAYBE', 'c();', '#endif']);
  // Parenthesised, with a trailing comment: the AY-3-8910's register test.
  eq('a parenthesised literal define decides its #if', resolveLiteralConditionals([
    '#define ENABLE_REGISTER_TEST        (0)     // Enable preprogrammed registers',
    '#if ENABLE_REGISTER_TEST', 'return;', '#else', 'ay8910_write_ym(0, data);', '#endif',
  ].join('\n')).split('\n'),
  ['#define ENABLE_REGISTER_TEST        (0)     // Enable preprogrammed registers', '', '', '', 'ay8910_write_ym(0, data);', '']);
  // A header's include guard is always entered, so a define inside it is
  // certain, and the names carry to the next file read: ymfm defines
  // YMFM_DEBUG_LOG_WAVFILES (0) in ymfm_fm.h and tests `#if (NAME)` in
  // ymfm_fm.ipp.
  const defines = new Map<string, string>();
  eq('a guarded header keeps its guard and records its defines', resolveLiteralConditionals([
    '#ifndef YMFM_FM_H', '#define YMFM_FM_H', '#define YMFM_DEBUG_LOG_WAVFILES (0)', 'int a;', '#endif',
  ].join('\n'), defines).split('\n'),
  ['#ifndef YMFM_FM_H', '#define YMFM_FM_H', '#define YMFM_DEBUG_LOG_WAVFILES (0)', 'int a;', '#endif']);
  eq('a define from an earlier file decides a parenthesised #if', resolveLiteralConditionals([
    'x();', '#if (YMFM_DEBUG_LOG_WAVFILES)', 'log();', '#endif', 'y();',
  ].join('\n'), defines).split('\n'), ['x();', '', '', '', 'y();']);
  const src = `
class spectrum_state : public driver_device { };
class spectrum_128_state : public spectrum_state { };
rectangle spectrum_state::get_screen_area()
{
  return { 48, 48 + 256 - 1, 16 + 48, 16 + 48 + 192 - 1 };
}
void spectrum_state::spectrum(machine_config &config)
{
  SCREEN(config, m_screen, SCREEN_TYPE_RASTER);
  rectangle visarea = { get_screen_area().left() - 48, get_screen_area().right() + 48,
    get_screen_area().top() - 48, get_screen_area().bottom() + 56 };
  m_screen->set_raw(7000000, 448, 312, visarea);
}
void spectrum_128_state::spectrum_128(machine_config &config)
{
  m_screen->set_raw(7093800, 456, 311, get_screen_area());
}`;
  const [spectrum, spec128] = parseMachineConfigs(src, { m_screen: 'screen' }, {});
  eq('set_raw with a rectangle lowers to the seven-argument form',
    spectrum?.devices[0]?.screenRaw, { pixclock: 7000000, htotal: 448, hbend: 0, hbstart: 352, vtotal: 312, vbend: 16, vbstart: 312 });
  eq('a member rectangle resolves through the class hierarchy',
    spec128?.devicePatches[0]?.screenRaw, { pixclock: 7093800, htotal: 456, hbend: 48, hbstart: 304, vtotal: 311, vbend: 64, vbstart: 256 });
}

{
  const macros = { CPU_TAG: 'u7', PLA_TAG: 'u17' };
  eq('finder tags resolve header string constants',
    parseMemberTags('m_maincpu(*this, CPU_TAG)', macros), { m_maincpu: 'u7' });
  eq('ROM regions resolve header string constants', parseRomSets(`
ROM_START(c64)
  ROM_REGION(0x100, PLA_TAG, 0)
ROM_END`, {}, macros)[0]?.regions[0]?.tag, 'u17');
  const [config] = parseMachineConfigs(`
void board_state::machine(machine_config &config) {
  serial_slot::add(config, m_bus, "drive");
}`, { m_bus: 'iec_bus' }, {}, [{
    className: 'serial_slot', name: 'add',
    parameters: 'machine_config &config, T &&bus_tag, const char *default_drive',
    body: 'CBM_IEC_SLOT(config, "iec8", 8, cbm_iec_devices, default_drive); CBM_IEC(config, std::forward<T>(bus_tag), 0);',
  }]);
  eq('static config helpers contribute slot and bus devices',
    config?.devices.map(device => [device.type, device.tag]),
    [['CBM_IEC_SLOT', 'iec8'], ['CBM_IEC', 'iec_bus']]);
  eq('helper substitution preserves the configured drive',
    config?.devices[0]?.config[0]?.includes('"drive"'), true);
  // Bomb Jack builds its board in a templated member and passes the PSG type.
  const [bombjack] = parseMachineConfigs(`
void bombjack_state::bombjack(machine_config &config) {
  Z80(config, m_maincpu, 4000000);
  bombjack_base(config, AY8910);
}`, { m_maincpu: 'maincpu', 'm_ay8910[0]': 'ay1' }, {}, [{
    className: 'bombjack_state', name: 'bombjack_base',
    parameters: 'machine_config &config, T &&psg_type',
    body: 'Z80(config, m_audiocpu, 3000000); psg_type(config, m_ay8910[0], 1500000).add_route(ALL_OUTPUTS, "speaker", 0.13);',
  }]);
  eq('unqualified templated config members expand with their type argument',
    bombjack?.devices.map(device => [device.type, device.tag, device.clock]),
    [['Z80', 'maincpu', 4000000], ['Z80', 'audiocpu', 3000000], ['AY8910', 'ay1', 1500000]]);
  eq('addressed slots retain their selected disk drive',
    [config?.devices[0]?.slotOptions, config?.devices[0]?.slotDefault, config?.devices[0]?.clock],
    ['cbm_iec_devices', 'drive', null]);
  // The address is not a clock, but it is the drive's unit number: a C64
  // loads from device 8 because the slot is configured at 8.
  eq('an addressed slot keeps its address', config?.devices[0]?.slotAddress, 8);
}

// The C64 keyboard declares a double-quote character before its machine
// configuration. Treating it as a string opener hid the CPU behind comments.
{
  const source = String.raw`
PORT_CHAR('"') PORT_CHAR('\'') PORT_CHAR('\\') PORT_CHAR('//')
void c64_state::ntsc(machine_config &config)
{
  // basic hardware
  M6510(config, m_maincpu, XTAL(14'318'181)/14);
  /* video hardware */
  mos6567_device &vic(MOS6567(config, "u19", XTAL(14'318'181)/14));
}
`;
  const stripped = stripComments(source);
  eq('character literals survive comment stripping', stripped.includes(String.raw`PORT_CHAR('"') PORT_CHAR('\'') PORT_CHAR('\\') PORT_CHAR('//')`), true);
  eq('comments after keyboard characters are removed', /basic hardware|video hardware/.test(stripped), false);
  const [config] = parseMachineConfigs(stripped, { m_maincpu: 'maincpu' }, {});
  eq('keyboard characters do not hide later machine devices', config.devices.map(device => device.type), ['M6510', 'MOS6567']);
  eq('clock digit separators survive comment stripping', config.devices[0].clock, 14_318_181 / 14);
}

eq('RAM graphics entries retain their live-memory source and table order',
  parseGfxDecodes(`
GFXDECODE_START( gfxdecode )
  GFXDECODE_RAM( "charram", 0, packed, 0, 1 )
  GFXDECODE_ENTRY( "tiles", 0, packed, 0, 1 )
GFXDECODE_END
  `), [{
    name: 'gfxdecode',
    entries: [
      { region: 'charram', offset: 0, layout: 'packed', colorBase: 0,
        colorCount: 1, ram: true, xscale: 1, yscale: 1 },
      { region: 'tiles', offset: 0, layout: 'packed', colorBase: 0,
        colorCount: 1, xscale: 1, yscale: 1 },
    ],
  }]);

eq('driver-init address-space installs lower as executable map overrides',
  parseInstalledHandlers(`
    m_maincpu->space(AS_PROGRAM).install_write_handler(0x5004, 0x5004,
      write8smo_delegate(*this, FUNC(board_state::protection_w)));
    m_maincpu->space(AS_PROGRAM).install_read_handler(0x5080, 0x50bf,
      read8sm_delegate(*this, FUNC(board_state::protection_r)));
  `, {}), [
    { space: 'AS_PROGRAM', kind: 'write', target: 'm_maincpu', start: 0x5004, end: 0x5004,
      className: 'board_state', method: 'protection_w' },
    { space: 'AS_PROGRAM', kind: 'read', target: 'm_maincpu', start: 0x5080, end: 0x50bf,
      className: 'board_state', method: 'protection_r' },
  ]);

// NBA Jam's sound protection: RAM installed into the sound board's own CPU,
// named through the device that owns it.
eq('install_ram records the device chain whose space it targets',
  parseInstalledHandlers(`
    // sound chip protection (hidden RAM)
    m_adpcm_sound->get_cpu()->space(AS_PROGRAM).install_ram(0xfbaa, 0xfbd4, m_hidden_ram.get());
  `, {}), [
    { space: 'AS_PROGRAM', kind: 'ram', target: 'm_adpcm_sound->get_cpu()', start: 0xfbaa, end: 0xfbd4,
      className: '', method: '' },
  ]);

// A MAME memory_view is a switchable overlay over a window of a space. Its
// entries are populated through `m_view[n]`, and the Game Boy's boot ROM lives
// in one: without the view the cartridge owns 0x0000 from power-on and the DMG
// never runs its own firmware.
eq('a memory_view entry install carries its view and entry',
  parseInstalledHandlers(`
    m_maincpu->space(AS_PROGRAM).install_view(0x0000, 0x08ff, m_boot_view);
    m_boot_view[0].install_read_handler(0x0000, 0x00ff,
      read8sm_delegate(*this, NAME(&gb_state::boot_r)));
  `, {}), [
    { space: 'AS_PROGRAM', kind: 'read', start: 0x0000, end: 0x00ff,
      viewTag: 'm_boot_view', viewEntry: 0,
      className: 'gb_state', method: 'boot_r' },
  ]);

eq('an install through an unknown view is not guessed into the program space',
  parseInstalledHandlers(`
    m_other_view[1].install_read_handler(0x0000, 0x00ff,
      read8sm_delegate(*this, NAME(&gb_state::boot_r)));
  `, {}), []);

// --- machine config: composition order --------------------------------------
// MAME builds a machine in statement order, and the first CPU declared is the
// driver's own. Rampage's mono_sg calls its base before adding a sound board;
// Qix's qix_base creates its main CPU first and calls qix_video last. Both
// orders have to survive lowering or a sound board ends up ahead of the CPU
// that drives it.
{
  const [derived, base] = parseMachineConfigs(`
void mcr3_state::mono_sg(machine_config &config)
{
  mcrmono(config);
  MIDWAY_SOUNDS_GOOD(config, m_sounds_good);
}
void qix_state::qix_base(machine_config &config)
{
  MC6809E(config, m_maincpu, 1250000);
  NVRAM(config, "nvram");
  qix_video(config);
}
`, { m_sounds_good: 'sg', m_maincpu: 'maincpu' }, {});
  eq('a base called first contributes its devices first', derived!.callOrders, [0]);
  eq('the derived config adds after it', derived!.devices.map(d => d.tag), ['sg']);
  eq('a helper called last contributes its devices last', base!.callOrders, [2]);
  eq('the calling config declared two devices first',
    base!.devices.map(d => d.tag), ['maincpu', 'nvram']);
}

// --- machine config: inherited address-map removal --------------------------
{
  const [cfg] = parseMachineConfigs(`
void system1_state::sys1pio(machine_config &config)
{
  sys1ppi(config);
  config.device_remove("ppi8255");
}
`, {}, {});
  eq('device_remove keeps the inherited device tag', cfg.removedDevices, [{
    tag: 'ppi8255',
    raw: 'config.device_remove("ppi8255")',
  }]);
}

// The Mark III removes the Master System's slot and adds its own under the
// same tag: the removal is of the inherited device, not the one after it.
{
  const [cfg] = parseMachineConfigs(`
void sg1000m3_state::sg1000m3(machine_config &config)
{
  sms1_ntsc(config);
  config.device_remove("slot");
  SG1000MK3_CART_SLOT(config, "slot", sg1000mk3_cart, nullptr);
  SPEAKER(config, "extra");
  config.device_remove("extra");
}
`, {}, {});
  eq('device_remove marks only a removal of the config\'s own earlier device', cfg.removedDevices, [
    { tag: 'slot', raw: 'config.device_remove("slot")' },
    { tag: 'extra', raw: 'config.device_remove("extra")', ownEarlier: true },
  ]);
}

// A driver member the config sets to a constant is the member's value before
// machine_start: the Mark III is a Mark III only through `m_is_mark_iii = true`.
{
  const [cfg] = parseMachineConfigs(`
void sg1000m3_state::sg1000m3(machine_config &config)
{
  sms1_ntsc(config);
  m_port_ctrl1->th_handler().set_nop();
  m_has_bios_full = false;
  m_is_mark_iii = true;
  m_bios_pages = 2 * 4;
  m_flags = m_other;
}
`, {}, {});
  eq('a config\'s constant member assignments are kept in order', cfg.memberAssignments, [
    { member: 'm_has_bios_full', value: 0, raw: 'm_has_bios_full = false' },
    { member: 'm_is_mark_iii', value: 1, raw: 'm_is_mark_iii = true' },
    { member: 'm_bios_pages', value: 8, raw: 'm_bios_pages = 2 * 4' },
  ]);
}

{
  const [cfg] = parseMachineConfigs(`
void pengo_state::pengou(machine_config &config)
{
  pengo(config);
  m_maincpu->remove_addrmap(AS_OPCODES);
}
`, { m_maincpu: 'maincpu' }, {});
  eq('remove_addrmap keeps the inherited device tag and space', cfg.removedAddrMaps, [{
    tag: 'maincpu',
    space: 'AS_OPCODES',
    raw: 'm_maincpu->remove_addrmap(AS_OPCODES)',
  }]);
}

{
  const [cfg] = parseMachineConfigs(`
void system1_state::upndown(machine_config &config)
{
  sys1ppi(config);
  segacrpt_z80_device &z80(SEGA_315_5098(config.replace(), m_maincpu, MASTER_CLOCK / 5));
  encrypted_sys1ppi_maps(config);
  z80.set_decrypted_tag(":decrypted_opcodes");
}
`, { m_maincpu: 'maincpu' }, { MASTER_CLOCK: 15_468_480 });
  eq('config.replace device patch', cfg?.devicePatches[0], {
    tag: 'maincpu',
    config: [
      'segacrpt_z80_device &z80(SEGA_315_5098(config.replace(), m_maincpu, MASTER_CLOCK / 5))',
      'z80.set_decrypted_tag(":decrypted_opcodes")',
    ],
    replacementType: 'SEGA_315_5098',
    clock: 3_093_696,
  });
}

{
  const [cfg] = parseMachineConfigs(`
void board_state::board(machine_config &config)
{
  Z80(config, ":audiocpu", 4000000);
}
`, {}, {});
  eq('absolute MAME device tags normalize to their device and ROM name', cfg.devices[0]?.tag,
    'audiocpu');
}

eq('expression bitwise precedence', evalExpr('(3 << 4) | (7 & 3) ^ 1'), 48 | (3 ^ 1));
// C's logical operators and unary not, as a constructor chooses a table:
// the AY-3-8910's `(!(feature & PSG_HAS_EXPANDED_MODE)) && (psg_type == PSG_TYPE_AY)`.
eq('expression logical and/not', evalExpr('(!(feature & 8)) && (type == 0)', { feature: 2, type: 1 }), 0);
eq('expression logical or', evalExpr('a || b && 0', { a: 0, b: 1 }), 0);
eq('expression complement', evalExpr('~0 & 0xff'), 255);
// C octal: Atari System 2's T11 map is written `map(0100000, 0177777)`.
eq('expression octal literal', evalExpr('0100000'), 0x8000);
eq('expression octal mask', evalExpr('0177777 & 077'), 63);
eq('expression zero is not octal-special', evalExpr('0'), 0);
// A float literal's suffix is dropped (flt_vol's `m_gain(1.0f)`), but never
// inside a hex literal: popeye maps `0x8c00, 0x8e7f`.
eq('expression float suffix', evalExpr('1.0f + 0.5f'), 1.5);
eq('expression hex is not a float', evalExpr('0x8e7f'), 0x8e7f);
// An unsigned functional cast keeps its width: the AND-gate input merger's
// constructor passes its base `~u32(0)`.
eq('expression u32 cast', evalExpr('~u32(0)'), 0xffffffff);
eq('expression narrow cast', evalExpr('1 + u8(0x1ff)'), 256);
eq('expression uintN_t cast', evalExpr('uint16_t(0x12345) | 1'), 0x2345);
eq('expression literal suffixes', evalExpr('(1U << 11) - 1 + 0x10UL + 2l'), 0x7ff + 0x10 + 2);

eq('memory-region finder configures a source-derived bank entry', parseMemoryBanks(`
  m_bank1->configure_entry(0, m_maincpu_region->base() + 0x8000);
`, { m_bank1: 'bank1', m_maincpu_region: 'maincpu' }, {}), [{
  member: 'm_bank1', tag: 'bank1', startEntry: 0, entries: 1,
  region: 'maincpu', offset: 0x8000, stride: 0,
  raw: 'm_bank1->configure_entry(0, m_maincpu_region->base() + 0x8000)',
}]);

// A key's PORT_CHARs are one per shift state, and a character literal is a
// character: the C64's `2` key is PORT_CHAR('2') PORT_CHAR('"') and its `8` is
// PORT_CHAR('8') PORT_CHAR('('). Matched as code, the quote and the
// parenthesis swallowed every modifier after them, and the natural keyboard
// could not type a quote.
eq('character literals do not unbalance a key\'s modifiers', parseInputPorts(String.raw`
INPUT_PORTS_START( keys )
  PORT_START("ROW7")
  PORT_BIT( 0x08, IP_ACTIVE_LOW, IPT_KEYBOARD ) PORT_CODE(KEYCODE_2) PORT_CHAR('2') PORT_CHAR('"')
  PORT_BIT( 0x10, IP_ACTIVE_LOW, IPT_KEYBOARD ) PORT_CODE(KEYCODE_8) PORT_CHAR('8') PORT_CHAR('(')
INPUT_PORTS_END
`)[0]?.ports[0]?.fields.map(field => field.modifiers), [
  ['PORT_CODE(KEYCODE_2)', "PORT_CHAR('2')", `PORT_CHAR('"')`],
  ['PORT_CODE(KEYCODE_8)', "PORT_CHAR('8')", "PORT_CHAR('(')"],
]);

eq('service DIP keeps its source default and polarity', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("DSW")
  PORT_SERVICE_DIPLOC( 0x80, 0x80, "SW:8" )
INPUT_PORTS_END
`)[0]?.ports[0]?.fields[0], {
  kind: 'service',
  mask: 0x80,
  defaultValue: 0x80,
  activeLow: true,
});

eq('PORT_SERVICE active-low token produces a released-high default', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("SERVICE")
  PORT_SERVICE( 0x01, IP_ACTIVE_LOW )
INPUT_PORTS_END
`)[0]?.ports[0]?.fields[0], {
  kind: 'service',
  mask: 0x01,
  defaultValue: 0x01,
  activeLow: true,
});

eq('PORT_SERVICE_NO_TOGGLE active-low token produces a released-high default', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("SERVICE")
  PORT_SERVICE_NO_TOGGLE( 0x10, IP_ACTIVE_LOW )
INPUT_PORTS_END
`)[0]?.ports[0]?.fields[0], {
  kind: 'service',
  mask: 0x10,
  defaultValue: 0x10,
  activeLow: true,
});

// PORT_BIT's second argument is field_alloc's defval. For a digital input the
// polarity words restate the polarity, but an analog field names a resting
// position inside its travel.
eq('a digital PORT_BIT keeps its polarity as its default', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("IP0")
  PORT_BIT( 0x01, IP_ACTIVE_LOW, IPT_COIN1 )
  PORT_BIT( 0x60, IP_ACTIVE_HIGH, IPT_CUSTOM )
INPUT_PORTS_END
`)[0]?.ports[0]?.fields.map(field => [field.mask, field.defaultValue]), [
  [0x01, 0x01],
  [0x60, 0x00],
]);

eq('an analog PORT_BIT keeps its resting position', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("IP2")
  PORT_BIT( 0xff, 0x74, IPT_PADDLE ) PORT_MINMAX(0x34,0xb4) PORT_SENSITIVITY(40)
INPUT_PORTS_END
`)[0]?.ports[0]?.fields[0]?.defaultValue, 0x74);

// A macro parameter is not evaluable here (taitosj passes `coinstate` down
// into its shared port block); leaving the value off keeps the polarity rule.
eq('a PORT_BIT default that is not a constant is left unresolved', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("IN")
  PORT_BIT( 0x10, coinstate, IPT_COIN2 )
INPUT_PORTS_END
`)[0]?.ports[0]?.fields[0]?.defaultValue, undefined);

// The PORT_DIPUNUSED/PORT_DIPUNKNOWN family lowers to onoff_alloc, whose
// second argument is the switch's power-on value. Drivers spell it three ways
// and they do not agree: konami writes the mask, gottlieb writes 0x00, namco
// writes IP_ACTIVE_LOW (0xffffffff) and tecmo writes IP_ACTIVE_HIGH (0).
// Assuming any one of them silently mis-powers the other boards.
eq('an unused DIP declared with the mask powers on set', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("DSW")
  PORT_DIPUNUSED_DIPLOC( 0x20, 0x20, "SW3:6" )
INPUT_PORTS_END
`)[0]?.ports[0]?.fields[0], {
  kind: 'dip', mask: 0x20, defaultValue: 0x20, name: 'Unused', settings: [],
});

eq('an unused DIP declared zero powers on clear', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("DSW")
  PORT_DIPUNUSED_DIPLOC( 0x20, 0x00, "DSW:!5" )
INPUT_PORTS_END
`)[0]?.ports[0]?.fields[0], {
  kind: 'dip', mask: 0x20, defaultValue: 0, name: 'Unused', settings: [],
});

eq('IP_ACTIVE_LOW is an all-ones default, not a polarity flag', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("DSWA")
  PORT_DIPUNUSED_DIPLOC( 0x04, IP_ACTIVE_LOW, "SWB:3" )
INPUT_PORTS_END
`)[0]?.ports[0]?.fields[0], {
  kind: 'dip', mask: 0x04, defaultValue: 0x04, name: 'Unused', settings: [],
});

eq('IP_ACTIVE_HIGH is an all-zeroes default', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("DSWA")
  PORT_DIPUNUSED_DIPLOC( 0x01, IP_ACTIVE_HIGH, "SW1:!1" )
INPUT_PORTS_END
`)[0]?.ports[0]?.fields[0], {
  kind: 'dip', mask: 0x01, defaultValue: 0, name: 'Unused', settings: [],
});

// PORT_DIPUNKNOWN and the two non-DIPLOC spellings are the same macro. Left
// unparsed, the bits they cover are claimed by no field at all and power on
// clear -- which is how taitosj's SWA and SWC read back inverted.
eq('PORT_DIPUNKNOWN_DIPLOC is parsed like PORT_DIPUNUSED_DIPLOC', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("SWA")
  PORT_DIPUNKNOWN_DIPLOC( 0x01, 0x01, "SWA:1" )
INPUT_PORTS_END
`)[0]?.ports[0]?.fields[0], {
  kind: 'dip', mask: 0x01, defaultValue: 0x01, name: 'Unknown', settings: [],
});

eq('the non-DIPLOC spellings are parsed too', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("DSW")
  PORT_DIPUNUSED( 0x04, IP_ACTIVE_LOW )
  PORT_DIPUNKNOWN( 0x08, 0x00 )
INPUT_PORTS_END
`)[0]?.ports[0]?.fields, [
  { kind: 'dip', mask: 0x04, defaultValue: 0x04, name: 'Unused', settings: [] },
  { kind: 'dip', mask: 0x08, defaultValue: 0, name: 'Unknown', settings: [] },
]);

eq('all PORT_INCLUDE declarations are preserved in source order', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_INCLUDE( controls )
  PORT_INCLUDE( system )
  PORT_INCLUDE( dips )
INPUT_PORTS_END
`)[0]?.includes, ['controls', 'system', 'dips']);

// Konami's shared player macros are layered: the driver calls the outer macro,
// two helper macros only delegate, and the innermost macro owns the PORT_BITs.
// The delegating definitions must remain in the expansion closure even though
// their own bodies do not mention PORT_* directly.
{
  const macros = parseTextMacros(`
#define KONAMI8_MULTI(player, direction1, direction2, button1, button2) \\
  PORT_BIT(0x01, IP_ACTIVE_LOW, IPT_JOYSTICK_##direction1) PORT_PLAYER(player) \\
  PORT_BIT(0x02, IP_ACTIVE_LOW, IPT_JOYSTICK_##direction2) PORT_PLAYER(player) \\
  PORT_BIT(0x10, IP_ACTIVE_LOW, button1) PORT_PLAYER(player) \\
  PORT_BIT(0x20, IP_ACTIVE_LOW, button2) PORT_PLAYER(player)
#define KONAMI8_LR(player, button1, button2) \\
  KONAMI8_MULTI(player, LEFT, RIGHT, button1, button2)
#define KONAMI8_B12(player) KONAMI8_LR(player, IPT_BUTTON1, IPT_BUTTON2)
#define KONAMI8_B12_START(player) \\
  KONAMI8_B12(player) \\
  PORT_BIT(0x80, IP_ACTIVE_LOW, IPT_START##player)
`);
  eq('nested input helper macros expand through their complete call chain', parseInputPorts(`
INPUT_PORTS_START( board )
  PORT_START("P1")
  KONAMI8_B12_START(1)
INPUT_PORTS_END
`, macros)[0]?.ports[0]?.fields.map(field => [field.mask, field.type, field.modifiers]), [
    [0x01, 'IPT_JOYSTICK_LEFT', ['PORT_PLAYER(1)']],
    [0x02, 'IPT_JOYSTICK_RIGHT', ['PORT_PLAYER(1)']],
    [0x10, 'IPT_BUTTON1', ['PORT_PLAYER(1)']],
    [0x20, 'IPT_BUTTON2', ['PORT_PLAYER(1)']],
    [0x80, 'IPT_START1', undefined],
  ]);
}

eq('an owner-class submap window carries no device reference', parseAddressMaps(`
void bombjack_state::bombjack_map(address_map &map)
{
  map(0x8000, 0xbfff).m(FUNC(bombjack_state::program_map));
}`)[0]?.ranges[0]?.deviceMap, { ref: '', className: 'bombjack_state', method: 'program_map' });

eq('east-const gfx layouts are recognised', parseGfxLayouts(`
static gfx_layout const layout_8x8 =
{
  8, 8, RGN_FRAC(1, 3), 3,
  { RGN_FRAC(0, 3), RGN_FRAC(1, 3), RGN_FRAC(2, 3) },
  { STEP8(0, 1) },
  { STEP8(0, 8) },
  8 * 8
};
`).map(layout => [layout.name, layout.width, layout.charIncrement, layout.total, layout.planeOffsets[1]]),
  [['layout_8x8', 8, 64, 'RGN_FRAC(1,3)', 'RGN_FRAC(1,3)']]);

eq('nested symbolic STEP gfx offsets expand', parseGfxLayouts(`
static const gfx_layout sprites = {
  16, 1, RGN_FRAC(1,4), 1,
  { 0 },
  { STEP8(0,1), STEP8(RGN_FRAC(1,4),1) },
  { 0 },
  16
};
`)[0]?.xOffsets, [
  0, 1, 2, 3, 4, 5, 6, 7,
  'RGN_FRAC(1,4)', 'RGN_FRAC(1,4)+1', 'RGN_FRAC(1,4)+2',
  'RGN_FRAC(1,4)+3', 'RGN_FRAC(1,4)+4', 'RGN_FRAC(1,4)+5',
  'RGN_FRAC(1,4)+6', 'RGN_FRAC(1,4)+7',
]);

eq('disabled diagnostic ROM is excluded', parseRomSets(`
ROM_START( board )
  ROM_REGION( 0x4000, "maincpu", 0 )
  ROM_LOAD( "program.bin", 0, 0x2000, CRC(11111111) )
#if 0
  ROM_LOAD( "diagnostic.bin", 0x2000, 0x2000, CRC(22222222) )
#endif
  ROM_REGION( 0x2000, "tiles", 0 )
  ROM_LOAD( "tiles.bin", 0, 0x2000, CRC(33333333) )
ROM_END
`)[0]?.regions.map(region => region.loads.map(load => load.file)), [
  ['program.bin'],
  ['tiles.bin'],
]);

eq('ROM_FILL preserves an explicitly erased socket', parseRomSets(`
ROM_START( board )
  ROM_REGION( 0x4000, "maincpu", 0 )
  ROM_LOAD( "program.bin", 0, 0x3800, CRC(11111111) )
  ROM_FILL( 0x3800, 0x0800, 0xff )
ROM_END
`)[0]?.regions[0]?.fills, [{ offset: 0x3800, size: 0x0800, value: 0xff }]);

eq('ROM_LOAD_NIB merges low and high palette PROM chips', parseRomSets(`
ROM_START( palette )
  ROM_REGION( 0x0100, "sprpal", 0 )
  ROM_LOAD_NIB_LOW(  "low.bin",  0, 0x0100, CRC(11111111) )
  ROM_LOAD_NIB_HIGH( "high.bin", 0, 0x0100, CRC(22222222) )
ROM_END
`)[0]?.regions[0]?.loads.map(load => ({ file: load.file, nibbleShift: load.nibbleShift })), [
  { file: 'low.bin', nibbleShift: 0 },
  { file: 'high.bin', nibbleShift: 4 },
]);

eq('ROM_LOAD16_WORD retains a contiguous 16-bit program ROM', parseRomSets(`
ROM_START( cps1 )
  ROM_REGION( 0x100000, "maincpu", 0 )
  ROM_LOAD16_WORD( "program.bin", 0x80000, 0x80000, CRC(12345678) )
ROM_END
`)[0]?.regions[0]?.loads, [{
  file: 'program.bin',
  offset: 0x80000,
  size: 0x80000,
  crc: '12345678',
  sha1: '',
  reloadOffsets: [],
  continueSegments: [],
  groupSize: 2,
}]);

{
  const regions = parseRomSets(`
ROM_START( splitgfx )
  ROM_REGION( 0x0800, "gfx1", 0 )
  ROM_LOAD( "graphics.bin", 0x0000, 0x0800, CRC(11111111) )
  ROM_IGNORE( 0x0800 )
  ROM_REGION( 0x0800, "gfx2", 0 )
  ROM_LOAD( "graphics.bin", 0x0000, 0x0800, CRC(11111111) )
  ROM_CONTINUE(               0x0000, 0x0800 )
ROM_END
`)[0]!.regions;
  eq('ROM_IGNORE leaves the first half in the first region',
    regions[0]!.loads[0]!.continueSegments, []);
  // The ignored half is part of the chip's declared length, which is what
  // -listxml states and src/gen/fact-audit.ts compares against.
  eq('ROM_IGNORE records the bytes it skips past',
    regions[0]!.loads[0]!.ignoredBytes, 0x800);
  eq('ROM_CONTINUE ignores nothing',
    regions[1]!.loads[0]!.ignoredBytes, undefined);
  eq('ROM_CONTINUE reads the next file half into the second region',
    regions[1]!.loads[0]!.continueSegments,
    [{ offset: 0, size: 0x800, fileOffset: 0x800 }]);
}

eq('memory bank configure_entries', parseMemoryBanks(
  'm_mainbank->configure_entries(0, 16, memregion("maincpu")->base() + 0x10000, 0x1000);',
  { m_mainbank: 'mainbank' },
  {},
), [{
  member: 'm_mainbank',
  tag: 'mainbank',
  startEntry: 0,
  entries: 16,
  region: 'maincpu',
  offset: 0x10000,
  stride: 0x1000,
  raw: 'm_mainbank->configure_entries(0, 16, memregion("maincpu")->base() + 0x10000, 0x1000)',
}]);

eq('tagged memory bank configured from driver init', parseMemoryBanks(
  `
  uint8_t *ROM = memregion("maincpu")->base();
  membank("bank1")->configure_entries(0, 8, &ROM[0x10000], 0x4000);
  `,
  {},
  {},
), [{
  member: 'bank1',
  tag: 'bank1',
  startEntry: 0,
  entries: 8,
  region: 'maincpu',
  offset: 0x10000,
  stride: 0x4000,
  raw: 'membank("bank1")->configure_entries(0, 8, &ROM[0x10000], 0x4000)',
}]);

eq('indexed memory-bank array entries', parseMemoryBanks(
  `
  m_rombanks[0]->configure_entries(0, 2, memregion("maincpu")->base() + 0x2000, 0x1000);
  m_rombanks[1]->configure_entries(0, 2, memregion("maincpu")->base() + 0x2000, 0x1000);
  `,
  {
    'm_rombanks[0]': 'bank1',
    'm_rombanks[1]': 'bank2',
  },
  {},
).map(bank => ({
  member: bank.member,
  tag: bank.tag,
  entryOffsets: Array.from(
    { length: bank.entries },
    (_unused, index) => bank.offset + index * bank.stride,
  ),
})), [
  { member: 'm_rombanks[0]', tag: 'bank1', entryOffsets: [0x2000, 0x3000] },
  { member: 'm_rombanks[1]', tag: 'bank2', entryOffsets: [0x2000, 0x3000] },
]);

// --- extended graphics layout offsets ---------------------------------------
{
  const [layout] = parseGfxLayouts(`
static const uint32_t wide_xoffset[4] = { STEP4(0x20, 2) };
static const uint32_t wide_yoffset[2] = { 0x100, 0x180 };
static const gfx_layout wide_layout = {
  4, 2, 1, 2, { 4, 0 },
  EXTENDED_XOFFS, EXTENDED_YOFFS, 0x200,
  wide_xoffset, wide_yoffset
};
`);
  eq('extended gfx x offsets', layout?.xOffsets, [0x20, 0x22, 0x24, 0x26]);
  eq('extended gfx y offsets', layout?.yOffsets, [0x100, 0x180]);
}

// --- CONS row (nes.cpp:775) --------------------------------------------------
{
  const src = `
CONS( 1985, nes, 0, 0, nes, nes, nes_state, empty_init, "Nintendo", "Nintendo Entertainment System / Famicom (NTSC)", MACHINE_IMPERFECT_GRAPHICS | MACHINE_SUPPORTS_SAVE )
CONS( 1983, famicom, 0, nes, famicom, famicom, nes_state, init_famicom, "Nintendo", "Famicom", MACHINE_IMPERFECT_GRAPHICS | MACHINE_SUPPORTS_SAVE )
`;
  const games = parseGames(src);
  eq('cons count', games.length, 2);
  const nes = games[0];
  eq('cons kind', nes.kind, 'console');
  eq('cons name', nes.name, 'nes');
  eq('cons parent', nes.parent, '0');
  eq('cons compat', nes.compat, '0');
  eq('cons machine', nes.machine, 'nes');
  eq('cons input', nes.input, 'nes');
  eq('cons cls', nes.cls, 'nes_state');
  eq('cons init', nes.init, 'empty_init');
  eq('cons monitor implied ROT0', nes.monitor, 'ROT0');
  eq('cons company', nes.company, 'Nintendo');
  eq('cons flags', nes.flags, 'MACHINE_IMPERFECT_GRAPHICS | MACHINE_SUPPORTS_SAVE');
  const fam = games[1];
  eq('famicom compat group', fam.compat, 'nes');
  eq('famicom machine', fam.machine, 'famicom');
  eq('famicom init', fam.init, 'init_famicom');
}

// --- "19??" year rows parse (question-mark years occur in console lists) -----
{
  const games = parseGames(`CONS( 198?, mysys, 0, 0, mysys, mysys, my_state, empty_init, "Acme", "Mystery", 0 )`);
  eq('?-year row parses', games.length, 1);
  eq('?-year value', games[0]?.year, '198?');
}

// --- GAME row regression (galaga.cpp shape must not drift) --------------------
{
  const src = `GAME( 1981, galaga, 0, galaga, galaga, galaga_state, init_galaga, ROT90, "Namco", "Galaga (Namco rev. B)", MACHINE_SUPPORTS_SAVE )`;
  const [gm] = parseGames(src);
  eq('game kind', gm.kind, 'arcade');
  eq('game compat', gm.compat, '0');
  eq('game monitor', gm.monitor, 'ROT90');
  eq('game machine', gm.machine, 'galaga');
  eq('game company', gm.company, 'Namco');
}

// --- machine config: SOFTWARE_LIST + screen setters + slot defaults ----------
{
	const body = `
void nes_state::nes(machine_config &config)
{
	rp2a03_device &maincpu(RP2A03G(config, m_maincpu, NTSC_APU_CLOCK));
	maincpu.set_addrmap(AS_PROGRAM, &nes_state::nes_map);
	maincpu.add_route(0, "mono", 0.60, 2);
	DAC_8BIT_R2R(config, "dac", 0).add_route(ALL_OUTPUTS, "mono", 0.25);

	MCFG_MACHINE_START_OVERRIDE(nes_state, nes)
	MCFG_MACHINE_RESET_OVERRIDE(nes_state, nes)

	SCREEN(config, m_screen, SCREEN_TYPE_RASTER);
	m_screen->set_video_attributes(VIDEO_UPDATE_SCANLINE);
	m_screen->set_refresh_hz(60.0988);
	m_screen->set_size(32*8, 262);
	m_screen->set_visarea(0*8, 32*8-1, 0*8, 30*8-1);

	NES_CONTROL_PORT(config, m_ctrl1, nes_control_port1_devices, "joypad").set_screen_tag(m_screen);
	NES_CONTROL_PORT(config, m_special, nes_control_special_devices, nullptr).set_screen_tag(m_screen);
	NES_CART_SLOT(config, m_cartslot, NTSC_APU_CLOCK, nes_cart, nullptr).set_must_be_loaded(true);

	SOFTWARE_LIST(config, "cart_list").set_original("nes").set_filter("!EXP");
	SOFTWARE_LIST(config, "famibox_list").set_compatible("famibox");
}
`;
  const memberTags = {
    m_maincpu: 'maincpu', m_screen: 'screen', m_ctrl1: 'ctrl1',
    m_special: 'special', m_cartslot: 'nes_slot',
  };
  const consts = parseDefines('#define NTSC_APU_CLOCK (XTAL(21\'477\'272)/12)');
  const [cfg] = parseMachineConfigs(body, memberTags, consts);

  eq('softlist count', cfg.softwareLists.length, 2);
  eq('softlist original', cfg.softwareLists[0],
    { tag: 'cart_list', name: 'nes', status: 'original', filter: '!EXP' });
  eq('softlist compatible', cfg.softwareLists[1],
    { tag: 'famibox_list', name: 'famibox', status: 'compatible' });
  eq('softlist not a device', cfg.devices.some(d => d.type === 'SOFTWARE_LIST'), false);

  const cpu = cfg.devices.find(d => d.tag === 'maincpu')!;
  eq('cpu clock from external define', Math.round(cpu.clock!), Math.round(21477272 / 12));
  eq('audio route', cpu.audioRoutes, [{
    output: '0', target: 'mono', gain: 0.6, input: 2,
    raw: 'maincpu.add_route(0, "mono", 0.60, 2)',
  }]);
  const dac = cfg.devices.find(d => d.tag === 'dac')!;
  eq('chained constructor audio route', dac.audioRoutes, [{
    output: 'ALL_OUTPUTS', target: 'mono', gain: 0.25,
    raw: 'DAC_8BIT_R2R(config, "dac", 0).add_route(ALL_OUTPUTS, "mono", 0.25)',
  }]);

  const screen = cfg.devices.find(d => d.tag === 'screen')!;
  eq('screen refresh hz', screen.screenRefreshHz, 60.0988);
  eq('screen size (32*8 arithmetic)', screen.screenSize, { w: 256, h: 262 });
  eq('screen visarea', screen.screenVisarea, { x0: 0, x1: 255, y0: 0, y1: 239 });
  eq('screen video attributes', screen.screenVideoAttributes, ['VIDEO_UPDATE_SCANLINE']);

  const ctrl1 = cfg.devices.find(d => d.tag === 'ctrl1')!;
  eq('slot options table', ctrl1.slotOptions, 'nes_control_port1_devices');
  eq('slot default option', ctrl1.slotDefault, 'joypad');
  const special = cfg.devices.find(d => d.tag === 'special')!;
  eq('nullptr default not captured', special.slotDefault, undefined);
  const cart = cfg.devices.find(d => d.tag === 'nes_slot')!;
  eq('cart slot not mistaken for options slot', cart.slotOptions, undefined);
}

// --- parseDefines seeding (externals first, local wins) ----------------------
{
  eq('every declarator of one constexpr declaration is a constant',
    parseDefines('static inline constexpr u16 HTOTAL = 384, HBSTART = 256, HBEND = HTOTAL - 384;'),
    { HTOTAL: 384, HBSTART: 256, HBEND: 0 });
  const seeded = parseDefines('#define LOCAL (BASE*2)\n#define BASE 7', { BASE: 3 });
  eq('seeded constant resolves', seeded.LOCAL, 6);   // uses seed BASE=3 at eval time
  eq('local redefinition wins', seeded.BASE, 7);
  eq(
    'enum constants resolve included values',
    parseEnumConstants('enum { TIN = LINE_MAX, IS3, STBY };', { LINE_MAX: 1 }),
    { LINE_MAX: 1, TIN: 1, IS3: 2, STBY: 3 },
  );
}

// --- MAME inline address-map lambdas become named generated handlers ---------
{
  const [map] = parseAddressMaps(`
void timeplt_state::main_map(address_map &map)
{
  map(0xc300, 0xc30f).lw8(NAME([this](offs_t offset, u8 data) {
    m_mainlatch->write_d0(offset >> 1, data);
  }));
}
`);
  const handler = map.ranges[0]?.write;
  eq('lw8 inline handler name', handler?.method, '__inline_main_map_c300_lw8');
  eq('lw8 inline parameters', handler?.inlineParameters, 'offs_t offset, u8 data');
  eq('lw8 inline body', handler?.inlineBody, 'm_mainlatch->write_d0(offset >> 1, data);');
}

{
  const [map] = parseAddressMaps(`
void qix_state::video_map(address_map &map)
{
  map(0x9800, 0x9800).mirror(0x03ff).readonly().share(m_scanline_latch);
}
`);
  eq('readonly shared range', map.ranges[0]?.readonly, true);
  eq('readonly shared tag', map.ranges[0]?.share, 'scanline_latch');
}

{
  // The MCR "Sounds Good" PIA sits on D8-D15 of the 68000 bus, so the range
  // must carry the lane it is wired to rather than the full bus width.
  const [map] = parseAddressMaps(`
void midway_sounds_good_device::soundsgood_map(address_map &map)
{
  map(0x060000, 0x060007).mirror(0x00fff0).rw(m_pia, FUNC(pia6821_device::read_alt), FUNC(pia6821_device::write_alt)).umask16(0xff00);
}
`);
  eq('umask16 byte lane', map.ranges[0]?.umask, 0xff00);
  eq('umask16 keeps its mirror', map.ranges[0]?.mirror, 0x00fff0);
  eq('umask16 keeps its handlers', map.ranges[0]?.write?.method, 'write_alt');
}

{
  const [map] = parseAddressMaps(`
void seicross_state::mcu_map(address_map &map)
{
  map(0x8000, 0xf7ff).rom().region("maincpu", 0x20);
}
`);
  eq('explicit ROM region tag', map.ranges[0]?.region, 'maincpu');
  eq('explicit ROM region offset', map.ranges[0]?.regionOffset, 0x20);
}

{
  const [map] = parseAddressMaps(`
void defender_state::main_map(address_map &map)
{
  map(0xc000, 0xcfff).view(m_rom_view);
  m_rom_view[0](0xc000, 0xc00f).mirror(0x03e0).writeonly().share(m_paletteram);
}
`);
  eq('memory-view entry tag', map.ranges[1]?.viewTag, 'm_rom_view');
  eq('memory-view entry index', map.ranges[1]?.viewEntry, 0);
  eq('memory-view entry share', map.ranges[1]?.share, 'paletteram');
}

{
  const maps = parseAddressMaps(`
void driver_state::io_map(address_map &map)
{
  midway_ssio_device::ssio_input_ports(map, "ssio");
}
void midway_ssio_device::ssio_input_ports(address_map &map, const char *ssio)
{
  map(0x00, 0x04).r(ssio, FUNC(midway_ssio_device::ioport_read));
}
`);
  eq('qualified address-map helper call', maps[0]?.calls, [
    'midway_ssio_device::ssio_input_ports',
  ]);
  eq('address-map helper with tag parameter', maps[1]?.ranges[0]?.read, {
    method: 'ioport_read',
    deviceClass: 'midway_ssio_device',
    deviceRef: 'ssio',
  });
}

// MAME array finders format their tags from a printf pattern and a starting
// index; the machine config references elements by subscript while the address
// map uses the formatted tag, so both spellings must resolve.
eq('device array finder tags', parseMemberTags(`
	gng_state(const machine_config &mconfig, device_type type, const char *tag) :
		m_maincpu(*this, "maincpu"),
		m_ym(*this, "ym%u", 1)
	{ }
	required_device_array<ym2203_device, 2> m_ym;
`), {
  m_maincpu: 'maincpu',
  m_ym: 'ym%u',
  'm_ym[0]': 'ym1',
  'm_ym[1]': 'ym2',
});

// A finder belongs to the class whose constructor binds it, however that
// constructor spells its machine_config parameter. Elevator Action's driver
// finds its interface as "bmcu" while the interface finds its 68705 as "mcu".
eq('class finder tags accept machine_config const &', parseClassMemberTags(`
	taitosj_state(const machine_config &mconfig, device_type type, const char *tag) :
		m_mcu(*this, "bmcu")
	{ }
taito_sj_security_mcu_device::taito_sj_security_mcu_device(
		machine_config const &mconfig,
		char const *tag)
	: m_mcu(*this, "mcu")
{ }
`), {
  'taitosj_state::m_mcu': 'bmcu',
  'taito_sj_security_mcu_device::m_mcu': 'mcu',
});

eq('memory-bank array finder tags', parseMemberTags(`
class board_state
{
  required_memory_bank_array<2> m_rombanks;
};
board_state::board_state()
  : m_rombanks(*this, "bank%u", 1U)
{
}
`), {
  m_rombanks: 'bank%u',
  'm_rombanks[0]': 'bank1',
  'm_rombanks[1]': 'bank2',
});

{
  const [cfg] = parseMachineConfigs(`
void board_state::derived(machine_config &config)
{
  base(config);
  m_gfxdecode->set_info(gfx_separate);
}
`, { m_gfxdecode: 'gfxdecode' }, {});
  eq('inherited GFX decode set_info patch', cfg?.gfxDecodePatches, [{
    tag: 'gfxdecode',
    name: 'gfx_separate',
    raw: 'm_gfxdecode->set_info(gfx_separate)',
  }]);
}

{
  const [cfg] = parseMachineConfigs(`
void board_state::derived(machine_config &config)
{
  base(config);
  m_maincpu->set_clock(18.432_MHz_XTAL / 6);
  subdevice<screen_device>("screen")->set_raw(
    18.432_MHz_XTAL / 3, 384, 128, 384, 284, 0, 256);
  subdevice<screen_device>("screen")->set_screen_update(
    FUNC(board_state::screen_update_derived));
}
`, { m_maincpu: 'maincpu' }, {
    '18.432_MHz_XTAL': 18_432_000,
  });
  eq('inherited device setter patches', cfg?.devicePatches, [
    {
      tag: 'maincpu',
      config: ['m_maincpu->set_clock(18.432_MHz_XTAL / 6)'],
      clock: 3_072_000,
    },
    {
      tag: 'screen',
      config: [
        'subdevice<screen_device>("screen")->set_raw(\n    18.432_MHz_XTAL / 3, 384, 128, 384, 284, 0, 256)',
        'subdevice<screen_device>("screen")->set_screen_update(\n    FUNC(board_state::screen_update_derived))',
      ],
      screenRaw: {
        pixclock: 6_144_000,
        htotal: 384,
        hbend: 128,
        hbstart: 384,
        vtotal: 284,
        vbend: 0,
        vbstart: 256,
      },
    },
  ]);
}

// add_route on an array element must still lower, and a bank may be configured
// by several calls through a local pointer alias to a region base.
{
  const [cfg] = parseMachineConfigs(`
void gng_state::gng(machine_config &config)
{
	YM2203(config, m_ym[0], 1500000);
	m_ym[0]->add_route(0, "mono", 0.40);
	m_ym[0]->add_route(3, "mono", 0.20);
}
`, { 'm_ym[0]': 'ym1' }, {});
  eq('array-element device tag', cfg?.devices[0]?.tag, 'ym1');
  eq('array-element add_route gains',
    cfg?.devices[0]?.audioRoutes?.map(route => route.gain), [0.4, 0.2]);
}

eq('bank windows from a pointer alias', parseMemoryBanks(`
	uint8_t *rombase = memregion("maincpu")->base();
	m_mainbank->configure_entries(0, 4, &rombase[0x10000], 0x2000);
	m_mainbank->configure_entry(4, &rombase[0x4000]);
`, { m_mainbank: 'mainbank' }, {}).map(bank => ({
  tag: bank.tag,
  region: bank.region,
  startEntry: bank.startEntry,
  entries: bank.entries,
  offset: bank.offset,
  stride: bank.stride,
})), [
  { tag: 'mainbank', region: 'maincpu', startEntry: 0, entries: 4, offset: 0x10000, stride: 0x2000 },
  { tag: 'mainbank', region: 'maincpu', startEntry: 4, entries: 1, offset: 0x4000, stride: 0 },
]);

eq('conditional driver-init byte swap', parseInitRomTransforms(`
void galaga_state::init_galaga()
{
  uint8_t *rom = memregion("gfx1")->base();
  int len = memregion("gfx1")->bytes();
  for (int i = 0; i < len; i++)
  {
    if ((i & 0x0808) == 0x0800)
    {
      int t = rom[i];
      rom[i] = rom[i+8];
      rom[i+8] = t;
    }
  }
}
`), {
  init_galaga: [{
    kind: 'conditional-byte-swap',
    region: 'gfx1',
    indexMask: 0x0808,
    indexValue: 0x0800,
    displacement: 8,
  }],
});

eq('driver-init helper byte bitswap', parseInitRomTransforms(`
void frog_state::decode_sound()
{
  uint8_t *rombase = memregion("audiocpu")->base();
  for (uint32_t offs = 0; offs < 0x800; offs++)
    rombase[offs] = bitswap<8>(rombase[offs], 7,6,5,4,3,2,0,1);
}
void frog_state::init_frog()
{
  decode_sound();
}
`), {
  init_frog: [{
    kind: 'byte-bitswap',
    region: 'audiocpu',
    start: 0,
    end: 0x800,
    bits: [7, 6, 5, 4, 3, 2, 0, 1],
  }],
});

const opcodeTransforms = parseInitRomTransforms(`
void commando_state::init_commando()
{
  uint8_t *rom = memregion("maincpu")->base();
  m_decrypted_opcodes[0] = rom[0];
  for (int A = 1; A < 0xc000; A++)
  {
    uint8_t src = rom[A];
    m_decrypted_opcodes[A] =
      (src & 0x11) | ((src & 0xe0) >> 4) | ((src & 0x0e) << 4);
  }
}
`);
const opcodeTransform = opcodeTransforms.init_commando?.[0];
eq('driver-init opcode substitution shape', opcodeTransform && {
  ...opcodeTransform,
  table: undefined,
}, {
  kind: 'byte-substitution',
  sourceRegion: 'maincpu',
  targetRegion: 'decrypted_opcodes',
  start: 1,
  end: 0xc000,
  table: undefined,
});
eq(
  'driver-init opcode substitution table',
  opcodeTransform?.kind === 'byte-substitution'
    ? [opcodeTransform.table[0x00], opcodeTransform.table[0x02], opcodeTransform.table[0x80]]
    : undefined,
  [0x00, 0x20, 0x08],
);

// MAME writes the macro both ways. coleco.cpp spaces it, and a set the regex
// skipped left the driver with no ROMs at all rather than with a diagnostic.
eq('ROM_START accepts a space before its argument list', parseRomSets(`
ROM_START (coleco)
  ROM_REGION( 0x10000, "maincpu", 0 )
  ROM_LOAD( "313_10031-4005_73108a.u2", 0x0000, 0x2000, CRC(3aa93ef3) )
ROM_END
`).map(set => ({ name: set.name, region: set.regions[0]?.tag })), [
  { name: 'coleco', region: 'maincpu' },
]);

eq('ROM_DEFAULT_BIOS selects the declared revision instead of index zero', parseRomSets(`
ROM_START(test)
ROM_REGION(0x2000, "kernal", 0)
ROM_DEFAULT_BIOS("r3")
ROM_SYSTEM_BIOS(0, "r1", "Revision 1")
ROMX_LOAD("r1.bin", 0, 0x2000, CRC(11111111), ROM_BIOS(0))
ROM_SYSTEM_BIOS(2, "r3", "Revision 3")
ROMX_LOAD("r3.bin", 0, 0x2000, CRC(33333333), ROM_BIOS(2))
ROM_END
`)[0].regions[0].loads.map(load => load.file), ['r3.bin']);

const aliasedFirmware = parseRomSets(`
#define rom_pal rom_base
ROM_START(base)
ROM_REGION(0x2000, "kernal", 0)
ROM_LOAD("kernal.bin", 0, 0x2000, CRC(12345678))
ROM_END
`);
eq('ROM symbol aliases preserve PAL firmware requirements', aliasedFirmware.find(set => set.name === 'pal')?.regions,
  aliasedFirmware.find(set => set.name === 'base')?.regions);

{
  // The Master System's control port names its default card by a bus
  // constant (controllers.cpp: SMS_CTRL_OPTION_JOYPAD = "mspad"); the graph
  // resolves the name. An empty slot (`nullptr`) is no slot default at all.
  // sms.cpp's raw-screen helper re-sets the rate after set_raw, keeping the
  // remainder set_raw's u32 clock drops; that rate is the frame period.
  const [config] = parseMachineConfigs(`
void sms_state::sms2(machine_config &config)
{
	SMS_CONTROL_PORT(config, m_port_ctrl1, sms_control_port_devices, SMS_CTRL_OPTION_JOYPAD);
	SMS_CONTROL_PORT(config, m_port_gg_ext, sms_control_port_devices, nullptr);
	NES_CONTROL_PORT(config, m_ctrl1, nes_control_port1_devices, "joypad");
	SCREEN(config, m_main_scr, SCREEN_TYPE_RASTER);
	m_main_scr->set_raw(XTAL(10'738'635)/2, 342, 46, 312, 262, 27, 251);
	m_main_scr->set_refresh_hz(XTAL(10'738'635)/2 / (342 * 262));
}`, { m_port_ctrl1: 'ctrl1', m_port_gg_ext: 'ext', m_ctrl1: 'nes1', m_main_scr: 'screen' }, {});
  const device = (tag: string) => config?.devices.find(candidate => candidate.tag === tag);
  eq('a constant-named default card is kept by name', [device('ctrl1')?.slotDefaultName, device('ctrl1')?.slotDefault],
    ['SMS_CTRL_OPTION_JOYPAD', undefined]);
  eq('an empty slot names no card', [device('ext')?.slotOptions, device('ext')?.slotDefaultName], [undefined, undefined]);
  eq('a quoted default card is unchanged', device('nes1')?.slotDefault, 'joypad');
  eq('a refresh rate set after set_raw stands', device('screen')?.screenRefreshHz, 5369317.5 / (342 * 262));
  const [reversed] = parseMachineConfigs(`
void x_state::x(machine_config &config)
{
	SCREEN(config, m_screen, SCREEN_TYPE_RASTER);
	m_screen->set_refresh_hz(60);
	m_screen->set_raw(XTAL(10'738'635)/2, 342, 46, 312, 262, 27, 251);
}`, { m_screen: 'screen' }, {});
  eq('set_raw replaces a rate set before it', reversed?.devices[0]?.screenRefreshHz, undefined);
}

{
  // upd7759.h names its default through the header's own enum constant.
  const clocks = parseDeviceDefaultClocks(`
    enum : u32 { STANDARD_CLOCK = 640'000 };
    upd7759_device(const machine_config &mconfig, const char *tag, device_t *owner, uint32_t clock = STANDARD_CLOCK);
    timeplt_audio_device(const machine_config &mconfig, const char *tag, device_t *owner, uint32_t clock = 14'318'181);
    unknown_device(const machine_config &mconfig, const char *tag, device_t *owner, uint32_t clock = NOT_DEFINED_HERE);`);
  eq('named default clock resolves through the header constant', clocks.upd7759_device, 640000);
  eq('numeric default clock', clocks.timeplt_audio_device, 14318181);
  eq('unresolved named default stays unset', clocks.unknown_device, undefined);
}

console.log(`\nparse.spec: ${totalPass} passed, ${totalFail} failed`);
if (totalFail > 0) process.exitCode = 1;
