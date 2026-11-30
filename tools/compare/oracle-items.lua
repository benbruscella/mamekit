-- oracle.lua, with the machine's RAM that no address range reaches dumped by
-- member name (the plan's `ram_items`, #309).
--
-- A Spectrum's RAM is a RAM device behind one handler, Missile Command's video
-- RAM a driver member behind another: the generated board maps no RAM range
-- there, and a read through the address space would run the handler, with
-- whatever it does besides (a C64's I/O page, Missile Command's MADSEL). MAME
-- registers the same bytes as save-state items under the member's own name
-- (`m_videoram`, a RAM device's `m_pointer`), and ours holds them under that
-- name too, so they are read from where they are kept, on both sides. A
-- memory share no dumped range maps is read by its tag the same way.
--
-- It is a wrapper rather than a change to oracle.lua because oracle.lua's text
-- keys every cached MAME run (tools/compare/mame-cache.ts): any edit to it
-- would run every machine's MAME side again. Only a run with items names this
-- script.
--
-- Every item is written at its planned size on every dumped frame, zeros when
-- MAME has no save item of that name and size, so a frame's bytes sit where
-- ours do; mame-items.txt says which were found, and the comparison leaves the
-- rest out.
--
-- MAME runs the autoboot script again after every reset; oracle.lua returns at
-- once when its `oracle` table exists, and so does this.

if oracle then return end

local plan = dofile(os.getenv("MAMEKIT_ORACLE_PLAN"))
local machine = manager.machine

oracle_items = { count = 0, items = {} }

-- A device's save items by name, read once: the table is built by walking
-- every item the machine registered.
local tables = {}
local function device_items(tag)
  if tables[tag] == nil then
    local device = machine.devices[tag == "" and ":" or ":" .. tag]
    tables[tag] = device and device.items or false
  end
  return tables[tag]
end

local function sized(items, name, bytes)
  local index = items[name]
  if not index then return nil, "missing" end
  local item = emu.item(index)
  if item.size * item.count ~= bytes then return nil, string.format("size %d", item.size * item.count) end
  return item
end

-- A memory share, a byte at a time: a share has no block read. Only a share
-- of bytes, so no byte order comes into it.
local function share_block(share, bytes)
  local out, chunk = {}, {}
  for offset = 0, bytes - 1 do
    chunk[#chunk + 1] = share:read_u8(offset)
    if #chunk == 128 or offset == bytes - 1 then
      out[#out + 1] = string.char(table.unpack(chunk))
      chunk = {}
    end
  end
  return table.concat(out)
end

local report = {}
for index, wanted in ipairs(plan.ram_items or {}) do
  local entry = { bytes = wanted.bytes, parts = {} }
  local items = not wanted.share and device_items(wanted.device)
  local status = "missing"
  if wanted.share then
    local share = machine.memory.shares[":" .. wanted.name]
    if share and share.bytewidth ~= 1 then status = string.format("width %d", share.bytewidth)
    elseif share and share.size ~= wanted.bytes then status = string.format("size %d", share.size)
    elseif share then
      status = "ok"
      entry.share = share
    end
  elseif items then
    -- One item for the whole member, or one for each of its elements
    -- (save_pointer(NAME(m_videoram_pg[0]), ...) and its fellows).
    local whole, why = sized(items, "0/" .. wanted.name, wanted.bytes)
    status = why or "ok"
    if whole then
      entry.parts[1] = { item = whole, bytes = wanted.bytes }
    elseif wanted.parts and wanted.parts > 1 then
      local each = wanted.bytes // wanted.parts
      for part = 0, wanted.parts - 1 do
        local item = sized(items, string.format("0/%s[%d]", wanted.name, part), each)
        if not item then entry.parts = {} break end
        entry.parts[#entry.parts + 1] = { item = item, bytes = each }
      end
      if #entry.parts > 0 then status = "ok" end
    end
  end
  oracle_items.items[index] = entry
  report[index] = string.format("%d %s\n", index - 1, status)
end

local listing = io.open(plan.out .. "/mame-items.txt", "w")
listing:write(table.concat(report))
listing:close()

local file = io.open(plan.out .. "/mame-items.bin", "wb")

local function dump()
  for _, entry in ipairs(oracle_items.items) do
    if entry.share then
      file:write(share_block(entry.share, entry.bytes))
    elseif #entry.parts == 0 then
      file:write(string.rep("\0", entry.bytes))
    else
      for _, part in ipairs(entry.parts) do file:write(part.item:read_block(0, part.bytes)) end
    end
  end
end

-- Registered before oracle.lua's, so it runs first on every frame: at the
-- same instant as oracle.lua's own RAM dump, and before the last frame's
-- notifier there ends the run.
oracle_items.frame_notifier = emu.add_machine_frame_notifier(function()
  oracle_items.count = oracle_items.count + 1
  if not file then return end
  if plan.ram_frames[oracle_items.count] then dump() end
  if oracle_items.count >= plan.last then
    file:close()
    file = nil
  end
end)

local here = debug.getinfo(1, "S").source:match("^@(.*)/[^/]*$") or "."
dofile(here .. (plan.io_watch and "/oracle-watch.lua" or "/oracle.lua"))
