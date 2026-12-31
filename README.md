# Royal Cake Rescue 👑🍰

A cel-shaded, top-down 2.5D isometric team-based Capture the Flag action-strategy game inspired by *Fat Princess* (2009), built with **Three.js**, **TypeScript**, **Vite**, and a procedural **Web Audio API** medieval soundtrack & cartoony SFX engine.

![Cel-Shaded Storybook 16v16 Action-Strategy](docs/GAME_DESIGN.md)

## ✨ Features
- **16v16 Red vs. Blue Action-Strategy** with smart AI bot backfill (Workers, Warriors, Rangers, Mages, Priests) that gather resources, upgrade Hat Machines, build bridges & catapults, contest outposts, feed cake, rescue princesses, heal teammates, and skirmish over the central river.
- **13 Selectable Themed Maps** (*Meadow River*, *Sunset Canyon*, *Frostfang Pass*, *Sakura Blossom*, *Mossy Bayou*, *Amber Woods*, *Emerald Ruins*, *Twilight Hollow*, *Coral Coast*, *Obsidian Caldera*, *Sky Citadel*, *Fungal Glade*, *Royal Gardens*) with unique lighting, fog, river/magma/ice colors, biome foliage (multi-puff oaks/sakura, desert cacti, glowing mushrooms, pines), and matching minimap colors!
- **4 Captureable Outpost Flags, Extra Economy & Slapstick Traps**: 26 regenerating Wood/Ore nodes, 8 cake spawners, 4 Outpost forward-spawn flags, destructible/repairable gates, 3 bridges, flank ladders, catapults, and buildable **Snap Traps** that launch enemies sky-high!
- **6 Signature Class Abilities (`[F]` / Gamepad `B`)** + **5 Hat-Swapping Classes with Lv. 2 Upgrades**
- **Full Gamepad / Controller Support** (twin-stick aim, dual-rumble haptics, dynamic `[Y]`/`[E]` prompts)
- **4-Voice Procedural Medieval Soundtrack & Cartoony SFX** (per-map musical transposition, Flute lead, Harmony countermelody, Lute bass, Frame Drum & Tambourine, plus ability/trap/combat SFX)
- **Funny Comic Speech Bubbles & Multi-Phase Animations** + **GLB / Blender Export Pipeline** (`Export Cake .GLB` in Help menu)
- **Dynamic Princess Weight System (Tiers 0–4)**: Collect spawning cake slices and feed the captured enemy princess to visually puff her up from *Slim (T0)* to *Royal Feast (T4)* — slowing enemy carriers and requiring up to 4 simultaneous carriers! Weight decays slowly over time.
- **5 Hat-Swapping Classes + Lv. 2 Upgrades**:
  - **Villager**: Fast runner, quick slap.
  - **Worker**: Hammer/pickaxe (gathers Wood & Ore, builds/repairs Gates, Bridges, Ladders, Catapults). **Lv. 2:** Timed Bombs.
  - **Warrior**: High-HP melee tank with Shield Block (`RMB`). **Lv. 2:** Heavy 360° Sweeping Spin.
  - **Ranger**: Bow with piercing charge shots. **Lv. 2:** 5-Arrow Shotgun Spread.
  - **Mage**: Explosive AoE Fireballs. **Lv. 2:** Freezing Ice Shards & Frost Nova.
  - **Priest**: Healing Beam & AoE Pulse. **Lv. 2:** Health Drain Beam.
- **Storybook Cel-Shaded Visuals**: Stepped toon gradient ramps, warm dark inverted-hull ink outlines, procedural painted grass/cobble/stone/wood/water textures, animated river foam, slapstick knockback, hitstop, squash-and-stretch, and cartoonish crimson splatter decals.
- **Procedural Medieval Audio**: Dynamic Web Audio API flute/lute/drum soundtrack that ramps intensity during rescues & countdowns, plus snappy cartoony SFX for every attack, block, bomb, freeze, heal, chop, mine, hat pop, cake nom, and fanfare.

## 🎮 Controls
| Key | Action |
|-----|--------|
| `WASD` / `Arrow Keys` | Move |
| `Mouse` | Aim |
| `Left Click` (tap / hold) | Attack / **Charge Attack** |
| `Right Click` / `Shift` | Warrior Shield Block / Fire Lv. 2 Special |
| `E` | Grab Hat • Upgrade Hat Machine • Pick/Drop Princess • Pick/Feed Cake • Fire Catapult |
| `Q` / `Tab` | Toggle Primary vs. Lv. 2 Upgraded Weapon |
| `Space` | Dodge Hop |
| `P` / `Esc` | Pause |
| `M` | Mute / Unmute Audio |

## 🚀 Getting Started
```bash
npm install
npm run dev
```
Open `http://localhost:5173/` and click **PLAY!**

To build for production:
```bash
npm run build
npm run preview
```

## 📚 Documentation
- [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) — Complete game design, class balance, economy, map layout, and technical architecture.
- [docs/ITERATION_LOG.md](docs/ITERATION_LOG.md) — Multi-pass playtest findings and visual/UX polish iterations.
