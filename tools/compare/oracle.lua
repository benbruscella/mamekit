-- The MAME side of `mamekit against` (tools/compare/against.ts): one script for every comparison.
--
-- It runs as MAME's -autoboot_script and reads its plan, a Lua table written
-- by tools/compare/mame-side.ts, from the file named by MAMEKIT_ORACLE_PLAN.
-- Frames are counted by the frame notifier, which fires once a frame has
-- finished: the count is the number of frames run, and an input set at count
-- N is read during frame N + 1 -- the harness's own `atFrame: N`.
--
-- Pitfalls already paid for, kept here so no investigation repeats them:
--   * every handle the run needs (notifiers, taps, files) lives in the global
--     `oracle` table; a local one is collected and a tap silently stops;
--   * emu.register_stop is gone since 0.288; add_machine_stop_notifier is it;
--   * a Lua read of a tapped space fires the tap, so dumps set
--     `oracle.dumping` and the taps skip what they see meanwhile;
--   * the screen bitmap read in a notifier is the frame before (MAME swaps
--     its bitmaps first), so pictures come from video:snapshot_pixels(),
--     the image a -snapshot PNG holds: rotated as presented;
--   * machine.time inside a tap is the executing CPU's local time, cycle
--     exact, so a bus access is stamped with the time it happened at (a
--     device's clock is not readable from Lua, so seconds, not cycles);
--   * MAME runs the autoboot script again after EVERY machine reset (its
--     reset notifier re-arms the autoboot timer), a contract's reset or a
--     watchdog's alike; the script runs once, and a rerun returns at once,
--     or it starts counting frames from zero and truncates its captures;
--   * an analog field's set_value (0.289's analog_field::read) returns the
--     override as the WHOLE port, unshifted and unmasked: every other field
--     on the port is lost, so an analog input must be its port's only field,
--     from bit 0.
-- The cold-boot rules (a fresh -nvram_directory and -cfg_directory per run)
-- are the runner's, which owns the command line.

if oracle then return end

local plan = dofile(os.getenv("MAMEKIT_ORACLE_PLAN"))
local machine = manager.machine

oracle = { count = 0, dumping = false, taps = {}, files = {} }

local function write_file(name, text)
  local file = io.open(plan.out .. "/" .. name, "w")
  file:write(text)
  file:close()
end

local function fail(message)
  write_file("mame-error.txt", message .. "\n")
  machine:exit()
end

-- Our port tags drop the card between slot and port (ctrl1:JOYPAD for MAME's
-- :ctrl1:joypad:JOYPAD), so a tag is found whole, else by its first and last
-- segments.
local function find_port(tag)
  local ports = machine.ioport.ports
  if ports[":" .. tag] then return ports[":" .. tag] end
  local first, last = tag:match("^([^:]+)"), tag:match("([^:]+)$")
  for candidate, port in pairs(ports) do
    if candidate:sub(1, #first + 2) == ":" .. first .. ":" and candidate:sub(-(#last + 1)) == ":" .. last then
      return port
    end
  end
  return nil
end

-- Alternate controllers share a port's bits under PORT_CONDITION; the live
-- one is the field MAME has enabled.
local function find_field(input)
  local port = find_port(input.port)
  if not port then return nil, "MAME has no port for " .. input.port end
  local fallback
  for _, field in pairs(port.fields) do
    if field.mask == input.mask then
      if field.enabled then return field end
      fallback = fallback or field
    end
  end
  if fallback then return fallback end
  return nil, string.format("MAME's %s has no field with mask 0x%x", port.tag, input.mask)
end

-- An analog value replaces the port it is read from, so it can only stand in
-- for a field that is the whole port.
local function check_analog(field, input)
  if not field.is_analog then
    return string.format("MAME's %s 0x%x is digital, but ours moves it as a value", input.port, input.mask)
  end
  if input.mask % 2 == 0 then
    return string.format("MAME 0.289 gives %s 0x%x's value unshifted, so it cannot be set from Lua", input.port, input.mask)
  end
  for _, other in pairs(field.port.fields) do
    if other.mask ~= field.mask then
      return string.format("MAME 0.289's set_value would replace all of %s, which also holds 0x%x", input.port, other.mask)
    end
  end
  return nil
end

oracle.fields = {}
for index, input in ipairs(plan.inputs) do
  local field, problem = find_field(input)
  if field and input.analog then problem = check_analog(field, input) end
  if problem then return fail(problem) end
  oracle.fields[index] = field
end

local function apply(event)
  if event.kind == "press" then
    oracle.fields[event.input]:set_value(1)
  elseif event.kind == "release" then
    oracle.fields[event.input]:clear_value()
  elseif event.kind == "set" then
    oracle.fields[event.input]:set_value(event.value)
  elseif event.kind == "text" then
    machine.natkeyboard:post_coded(event.text)
  elseif event.kind == "reset" then
    machine:soft_reset()
  elseif event.kind == "boot" then
    -- A software title's start: its command typed, then PLAY once typing
    -- has finished, as title-start.ts does it on this side.
    machine.natkeyboard:post_coded(event.text)
    oracle.play_pending = event.play
  end
end

local function apply_frame(frame)
  for _, event in ipairs(plan.events[frame] or {}) do apply(event) end
end

-- What each input reads during the next frame, as its port's bits: read once
-- the frame's events are applied, after MAME's own ioport frame update (an
-- earlier notifier), so it is what frame + 1 reads. Logged on change, for the
-- comparison with what ours read (compareInputs). A port read also runs any
-- read handler on the port, so a handler with side effects would be disturbed.
oracle.read_back = {}
if #oracle.fields > 0 then
  oracle.files.inputs = io.open(plan.out .. "/mame-inputs.txt", "w")
end
local function read_back(frame)
  for index, field in ipairs(oracle.fields) do
    local ok, value = pcall(function() return field.port:read() & plan.inputs[index].mask end)
    if ok and oracle.read_back[index] ~= value then
      oracle.read_back[index] = value
      oracle.files.inputs:write(string.format("%d %d %d\n", frame + 1, index - 1, value))
    end
  end
end

local function cpu_space(tag, name)
  local device = machine.devices[":" .. tag]
  if not device then return nil end
  local space = device.spaces[name or "program"]
  if space or name ~= "data" then return space end
  -- AS_DATA under its device's own name: the MCS-51 calls it "xdata".
  for _, candidate in pairs(device.spaces) do
    if candidate.index == 1 then return candidate end
  end
  return device.spaces["xdata"]
end

-- The plan's addresses are bytes, as ours counts them. A bit-addressed space
-- (the TMS34010's, shift 3) counts its own in bits, a word-addressed one (the
-- TMS32010's, shift -1) in words, and MAME's accessors and taps take the
-- space's units (emumem.h byte2addr / addr2byte). Read unscaled, Mortal
-- Kombat's palette at byte $300000 was compared with MAME's VRAM at bit
-- $300000, and Wardner's DSP wrote its port 3 on MAME's side, byte 6 on ours.
local function byte_shift(space)
  local shift = space.shift or 0
  return shift > 0 and shift or 0
end
local function to_address(space, byte)
  local shift = space.shift or 0
  if shift >= 0 then return byte << shift end
  return byte >> -shift
end
local function to_byte(space, address)
  local shift = space.shift or 0
  if shift >= 0 then return address >> shift end
  return address << -shift
end

oracle.ram = {}
for index, cpu in ipairs(plan.ram) do
  local space = cpu_space(cpu.tag)
  if not space then return fail("MAME has no CPU :" .. cpu.tag) end
  oracle.ram[index] = { space = space, ranges = cpu.ranges }
end
if #oracle.ram > 0 then
  oracle.files.ram = io.open(plan.out .. "/mame-ram.bin", "wb")
end

local function dump_ram()
  oracle.dumping = true
  for _, cpu in ipairs(oracle.ram) do
    local shift = byte_shift(cpu.space)
    for _, range in ipairs(cpu.ranges) do
      if shift == 0 then
        oracle.files.ram:write(cpu.space:read_range(range[1], range[2], 8))
      elseif range[1] == range[2] then
        oracle.files.ram:write(string.char(cpu.space:read_u8(range[1] << shift)))
      else
        -- read_range sizes its result as (last - first + 1) / step: the last
        -- byte's address range runs to its final unit, or that byte is lost.
        oracle.files.ram:write(cpu.space:read_range(range[1] << shift,
          ((range[2] + 1) << shift) - 1, 8, 1 << shift))
      end
    end
  end
  oracle.dumping = false
end

if #plan.io > 0 then
  oracle.files.io = io.open(plan.out .. "/mame-io.txt", "w")
end
-- A tap on a space wider than a byte sees every access as the bus's own width:
-- a 68000's byte write to an odd address arrives as the even address, the
-- byte in the word's low half and mem_mask 0x00ff. Ours logs the access the
-- CPU made, so one byte lane is turned back into that byte, at its address;
-- a full-width access stays one word.
local function as_issued(space, offset, data, mask)
  local width = space.data_width
  if width == 8 or mask == nil then return offset, data end
  local lanes = width // 8
  local active, lane = 0, 0
  for index = 0, lanes - 1 do
    if (mask >> (index * 8)) & 0xff ~= 0 then active = active + 1; lane = index end
  end
  if active ~= 1 then return offset, data & mask, lanes end
  local byte = (data >> (lane * 8)) & 0xff
  if space.endianness == "big" then return offset + (lanes - 1 - lane), byte, 1 end
  return offset + lane, byte, 1
end

for index, tap in ipairs(plan.io) do
  local space = cpu_space(tap.tag, tap.space)
  if not space then return fail("MAME has no " .. (tap.space or "program") .. " space on :" .. tap.tag) end
  local function record(kind)
    return function(offset, data, mask)
      local frame = oracle.count + 1
      if not oracle.dumping and frame >= plan.io_from and frame <= plan.io_to then
        local address, value, bytes = as_issued(space, to_byte(space, offset), data, mask)
        -- The tap is installed on whole bus words; only an access that touches
        -- the bytes asked for is logged, as ours logs it.
        if address + (bytes or 1) - 1 >= tap.lo and address <= tap.hi then
          oracle.files.io:write(string.format("%d %s %d %x %x %.10f\n", frame, kind, index - 1, address, value,
            machine.time:as_double()))
        end
      end
    end
  end
  -- MAME taps whole bus words: a range is widened to the word boundaries
  -- (a 68000's $860001 is installed as $860000-$860001).
  local granule = space.data_width // 8
  local lo = to_address(space, tap.lo - (tap.lo % granule))
  local hi = to_address(space, tap.hi - (tap.hi % granule) + granule) - 1
  if tap.read then
    oracle.taps[#oracle.taps + 1] = space:install_read_tap(lo, hi, "oracle-r" .. index, record("R"))
  end
  if tap.write then
    oracle.taps[#oracle.taps + 1] = space:install_write_tap(lo, hi, "oracle-w" .. index, record("W"))
  end
end

local function snapshot(frame)
  local width, height = machine.video:snapshot_size()
  local file = io.open(string.format("%s/mame-%d.rgb", plan.out, frame), "wb")
  file:write(machine.video:snapshot_pixels())
  file:close()
  oracle.size = string.format("%d %d\n", width, height)
end

local function finish()
  for _, file in pairs(oracle.files) do file:close() end
  if oracle.size then write_file("mame-size.txt", oracle.size) end
  write_file("mame-done.txt", string.format("%d\n", oracle.count))
end

apply_frame(0)
if oracle.files.inputs then read_back(0) end

oracle.frame_notifier = emu.add_machine_frame_notifier(function()
  oracle.count = oracle.count + 1
  local frame = oracle.count
  if oracle.play_pending and not machine.natkeyboard.is_posting then
    oracle.play_pending = false
    for _, cassette in pairs(machine.cassettes) do cassette:play() break end
  end
  if plan.snapshots[frame] then snapshot(frame) end
  if oracle.files.ram and plan.ram_frames[frame] then dump_ram() end
  apply_frame(frame)
  if oracle.files.inputs then read_back(frame) end
  if frame >= plan.last then
    finish()
    machine:exit()
  end
end)

oracle.stop_notifier = emu.add_machine_stop_notifier(function()
  if oracle.count < plan.last then
    write_file("mame-error.txt", string.format("MAME stopped at frame %d of %d\n", oracle.count, plan.last))
  end
end)
