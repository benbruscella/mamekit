// Calls the contracts reach that still resolve to nothing.
//
// Each is a gap: MAME does something here that MAMEKIT answers with a silent
// 0 or an unresolved reference. The acceptance harness fails on any
// unresolved call not declared in src/ir/framework-calls.ts and not listed
// here **for that machine** (#311): a call that is harmless on one board must
// not hide the same call going wrong on another. Fix one by generating what
// MAME does (or, if it truly has no effect here, declaring it with its
// reason) and delete its entry; the list only shrinks.
// `node tools/unresolved-calls.ts` reports an entry, or a machine of one, that
// no contract reaches any more, which must be deleted too.
//
// Each entry: the call as generated code names it, and the machines whose
// contracts reach it, by target name, separated by spaces.

export const KNOWN_UNRESOLVED_CALLS: ReadonlyMap<string, string> = new Map([
  ["decode_gfx", "simpsons tmnt wardner"],
  ["get_card_device", "c64 c64p coleco spec128"],
  ["gfx", "wardner"],
  ["gfx().set_colorbase", "wardner"],
  ["m_adc.found", "marble"],
  ["m_cpu3_interrupt_timer.adjust", "digdug galaga xevious"],
  ["m_cur_index_pulse_cb", "c64 c64p"],
  ["m_cur_index_pulse_cb.isnull", "c64 c64p"],
  ["m_cur_led_cb", "c64 c64p"],
  ["m_cur_led_cb.isnull", "c64 c64p"],
  ["m_cur_ready_cb", "c64 c64p"],
  ["m_cur_ready_cb.isnull", "c64 c64p"],
  ["m_cur_wpt_cb", "c64 c64p"],
  ["m_cur_wpt_cb.isnull", "c64 c64p"],
  ["m_earom.found", "asteroid"],
  ["m_interrupt_timer.adjust", "invaders"],
  ["m_irq_timer.adjust", "berzerk"],
  ["m_logged_rom.reset", "mk nbajam"],
  ["m_maincpu.retry_access", "mario"],
  ["m_nmi_timer.adjust", "berzerk"],
  ["m_palette.basemem", "gng"],
  ["m_palette.basemem().write8", "gng"],
  ["m_palette.extmem", "gng"],
  ["m_palette.extmem().write8", "gng"],
  ["m_scanline_timer.adjust", "rtype"],
  ["m_screen.register_screen_bitmap", "ffight ghouls sf2 sf2ce upndown venture wboy"],
  ["m_semaphore_cb", "arkanoid"],
  ["m_tilemap[1].set_blitter", "simpsons tmnt"],
  ["m_tilemap[2].set_blitter", "simpsons tmnt"],
  ["m_via.found", "marble"],
  ["machine().disable_side_effects", "gameboy"],
  ["owner().basetag", "c64 c64p"],
  ["palette().device().started", "simpsons tmnt"],
  ["screen().started", "simpsons tmnt"],
  ["set_info", "tmnt"],
]);

/** Whether `call` is a known gap on `game`'s contracts. */
export function knownUnresolved(call: string, game: string): boolean {
  return KNOWN_UNRESOLVED_CALLS.get(call)?.split(' ').includes(game) ?? false;
}
