import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const binary = path.resolve(process.argv[2] || 'vendor/native/bin/luantiserver');
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'minemine-structures-'));
try {
  // A local macOS binary looks for builtin beside itself, while CI's Linux
  // RUN_IN_PLACE binary looks one directory above. Supply both layouts.
  const bin = path.join(work, 'bin');
  fs.mkdirSync(bin);
  const runtimeBinary = path.join(bin, 'luantiserver');
  fs.copyFileSync(binary, runtimeBinary);
  fs.chmodSync(runtimeBinary, 0o755);
  fs.symlinkSync(path.join(root, 'vendor/native/builtin'), path.join(bin, 'builtin'), 'dir');
  fs.symlinkSync(path.join(root, 'vendor/native/builtin'), path.join(work, 'builtin'), 'dir');
  const games = path.join(work, 'games');
  fs.mkdirSync(games);
  fs.symlinkSync(path.join(root, 'vendor/game'), path.join(games, 'minetest'), 'dir');
  const cases = [['desert', 100, 0], ['tundra', 100, 0], ['desert', 0, 0], ['dwarf', 0, 1]];
  for (const [style, chance, dwarfChance] of cases.filter(([name]) => !process.env.STRUCTURES_PROBE_STYLE || name === process.env.STRUCTURES_PROBE_STYLE)) {
    const world = path.join(work, style + '-' + chance + '-' + dwarfChance);
    const mods = path.join(world, 'worldmods');
    fs.mkdirSync(mods, { recursive: true });
    for (const mod of ['minemine_structures', 'minemine_movement', 'minemine_commands']) {
      fs.cpSync(path.join(root, 'game/mods', mod), path.join(mods, mod), { recursive: true });
    }
    fs.cpSync(path.join(root, 'test/integration/structures_probe'), path.join(mods, 'structures_probe'), { recursive: true });
    fs.writeFileSync(path.join(world, 'world.mt'), 'gameid = minetest\nbackend = sqlite3\nplayer_backend = sqlite3\nauth_backend = sqlite3\nmod_storage_backend = sqlite3\nload_mod_minemine_structures = true\nload_mod_minemine_movement = true\nload_mod_minemine_commands = true\nload_mod_structures_probe = true\n');
    const config = path.join(world, 'test.conf');
    fs.writeFileSync(config, [
      'bind_address = 127.0.0.1', 'port = ' + (49152 + Math.floor(Math.random() * 16384)), 'server_announce = false', 'enable_update_checker = false', 'mg_name = flat',
      'mg_flags = light, nocaves, nodungeons', 'mgflat_ground_level = 12', 'fixed_map_seed = 4117',
      'minemine_structures_workshop = true', 'minemine_village_chance = ' + chance,
      'minemine_dwarf_workshop_one_in = ' + dwarfChance,
      'structures_probe_style = ' + style, 'structures_probe_empty = ' + (chance === 0),
    ].join('\n') + '\n');
    const result = spawnSync(runtimeBinary, ['--world', world, '--config', config, '--logfile', ''], {
      cwd: work,
      env: { ...process.env, LUANTI_GAME_PATH: games, LUANTI_USER_PATH: path.join(work, 'user') }, encoding: 'utf8', timeout: 45000, stdio: ['ignore', 'pipe', 'pipe'],
    });
    if (result.error) throw result.error;
    const log = result.stdout + result.stderr;
    if (result.status !== 0 || !log.includes('[structures_probe] PASS')) throw new Error('Native probe did not finish:\n' + log);
    console.log(log.split('\n').filter(line => line.includes('[structures_probe]')).join('\n'));
    if (style === 'dwarf') {
      fs.appendFileSync(config, 'structures_probe_verify_existing = true\n');
      const restarted = spawnSync(runtimeBinary, ['--world', world, '--config', config, '--logfile', ''], {
        cwd: work,
        env: { ...process.env, LUANTI_GAME_PATH: games, LUANTI_USER_PATH: path.join(work, 'user') },
        encoding: 'utf8', timeout: 45000, stdio: ['ignore', 'pipe', 'pipe'],
      });
      if (restarted.error) throw restarted.error;
      const restartLog = restarted.stdout + restarted.stderr;
      if (restarted.status !== 0 || !restartLog.includes('[structures_probe] PASS dwarf restart')) {
        throw new Error('Native persistence probe did not finish:\n' + restartLog);
      }
      console.log(restartLog.split('\n').filter(line => line.includes('[structures_probe]')).join('\n'));
    }
  }
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
