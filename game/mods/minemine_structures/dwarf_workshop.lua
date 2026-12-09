-- Rare, sealed rooms in newly generated stone. The mapgen environment has no
-- inventory metadata; the server thread fills the chest after placement.
local M = {}
local radius, height = 4, 6
local lowest, highest = -384, -64
local one_in = tonumber(core.settings:get("minemine_dwarf_workshop_one_in")) or 512
one_in = math.floor(one_in)
if one_in < 0 or one_in > 100000 then one_in = 512 end

local function at(vm, x, y, z)
    return vm:get_node_at({x = x, y = y, z = z}).name
end

local function stone_room(vm, x, y, z)
    for dz = -radius, radius do
        for dx = -radius, radius do
            for dy = -1, height do
                local name = at(vm, x + dx, y + dy, z + dz)
                if name ~= "default:stone" and not name:match("^default:stone_with_") then return false end
            end
        end
    end
    return true
end

local function build(vm, x, y, z, rng)
    local function set(dx, dy, dz, name, param2)
        vm:set_node_at({x = x + dx, y = y + dy, z = z + dz}, {name = name, param2 = param2 or 0})
    end
    for dz = -radius, radius do
        for dx = -radius, radius do
            for dy = 0, height - 1 do
                local shell = dx == -radius or dx == radius or dz == -radius or dz == radius
                    or dy == 0 or dy == height - 1
                local name = "air"
                if shell then
                    name = dy == 0 and "default:stonebrick"
                        or (rng:next(1, 6) == 1 and "default:mossycobble" or "default:cobble")
                end
                set(dx, dy, dz, name)
            end
        end
    end
    -- A small foundry silhouette: timber posts, overhead beam and lit floor.
    for _, dx in ipairs({-3, 3}) do
        for _, dz in ipairs({-3, 3}) do
            for dy = 1, 4 do set(dx, dy, dz, "default:pine_tree") end
        end
    end
    for dx = -3, 3 do set(dx, 4, 0, "default:pine_tree") end
    set(-2, 1, -2, "default:torch")
    set(2, 1, -2, "default:torch")
    set(-2, 1, 2, "minemine_structures:furnace_pending", 0)
    if rng:next(1, 3) ~= 1 then set(2, 1, 2, "minemine_structures:furnace_pending", 0) end
    if rng:next(1, 5) == 1 then set(3, 1, 0, "minemine_structures:furnace_pending", 0) end
    set(0, 1, 2, "minemine_structures:dwarf_chest_pending", 0)
    if rng:next(1, 3) == 1 then
        set(0, 1, -2, "minemine_structures:chest_pending", rng:next(1, 7) * 32)
    end
    set(0, 1, -4, "default:stone_with_coal")
end

function M.generate(vm, minp, maxp, blockseed)
    if one_in == 0 or maxp.y < lowest or minp.y > highest
        or maxp.x - minp.x < 2 * radius + 4 or maxp.z - minp.z < 2 * radius + 4 then return false end
    local low_y = math.max(minp.y + 1, lowest)
    local high_y = math.min(maxp.y - height - 1, highest)
    if low_y > high_y then return false end
    local gate = PcgRandom(blockseed, 28147)
    if gate:next(1, one_in) ~= 1 then return false end
    local rng = PcgRandom(blockseed, 28148)
    for _ = 1, 40 do
        local x = rng:next(minp.x + radius + 1, maxp.x - radius - 1)
        local y = rng:next(low_y, high_y)
        local z = rng:next(minp.z + radius + 1, maxp.z - radius - 1)
        if stone_room(vm, x, y, z) then
            build(vm, x, y, z, rng)
            vm:calc_lighting()
            core.save_gen_notify("minemine_structures:dwarf", {
                from = {x = x - radius, y = y, z = z - radius},
                to = {x = x + radius, y = y + height - 1, z = z + radius},
            })
            core.log("info", ("[minemine_structures] dwarf workshop at %d,%d,%d"):format(x, y, z))
            return true
        end
    end
    return false
end

return M
