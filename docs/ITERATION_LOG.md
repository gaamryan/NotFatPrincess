# Iteration & Playtest Log

## Iteration 1 — Full Playable Vertical Slice
Built the complete playable game from scratch with Vite + TypeScript + Three.js + procedural Web Audio API:
- Custom stepped cel-shading gradient maps (`3-band` environment / `4-band` characters) + warm dark `#261a1e` inverted-hull ink outlines.
- Procedural 2D canvas textures for painted grass, castle masonry, courtyard cobblestones, wooden planks, and animated sparkling river foam.
- Articulated chunky chibi rigs for Villager + 5 classes (swappable hats & weapons, golden upgrade halo, hit/heal/ice flashes, squash-and-stretch) and dynamic weight-scaled Princess rigs (Tiers 0–4).
- Symmetric 96×64 valley with Blue & Red castles, destructible/repairable front gates, 3 river bridges (center built, north/south buildable), flank wall siege ladders, buildable siege catapults, 2 neutral Outposts, regenerating Wood & Ore nodes, and cake spawners.
- 16v16 AI bot backfill with bridge/gate pathing, role behaviors, cake feeding, rescue/carry cooperation, healing beams, and skirmish combat.
- Storybook comic HUD, overhead world-space health/prompt tags, live minimap, title screen diorama orbit, and victory/defeat stats overlay.
- **Verification**: `npm run build` passed cleanly (`0` errors, `679ms`).

## Iteration 2 — Live Browser Playtest & AAA Visual/UX Polish
Tested live in the browser (`http://127.0.0.1:5173/`). Zero console/runtime errors!
Screenshot inspection surfaced 7 high-value polish opportunities, all fixed in this pass:
1. **Top Scoreboard Wrapping**: Widened `.top-bar` to `min-width: 600px` and added `white-space: nowrap` to `.team-weight` so `Captured • T4 Royal Feast` never wraps to a second line.
2. **Event Banner Occlusion**: Moved `.event-banner` clearly below the top bar with `z-index: 25` and `white-space: nowrap` so announcements never peek underneath the scoreboard.
3. **Audio Button Contrast**: Replaced the washed-out `🔊` emoji with crisp dark-ink SVG speaker icons matching the bold weight of `?` and `⏸`.
4. **Title Screen Subtitle Readability**: Added a rounded dark translucent ink-bordered pill backdrop behind `.title-sub` for high contrast over sunlit paths and foliage.
5. **Minimap Player Readability**: Added a directional golden sight cone and bold ink-ringed dot for the player so you spot yourself immediately.
6. **Consistent Overhead Health Bar**: Color-coded the player's overhead bar from green → gold → red to read clearly alongside the HUD HP bar.
7. **Hat Machines & Prop Texture Detail**:
   - Upgraded Hat Machine pedestals from colored diamonds to **real rotating miniature 3D class hats**!
   - Applied the painted wood plank texture to the **Catapult** frame.
   - Added golden heraldic trim strips & ink outlines to the castle wall banners.
## Iteration 3 — Performance, Controller Support, AAA Cel-Shaded VFX & Multi-Phase Animations
- **Zero-Allocation Pooled VFX Engine (`src/engine/particles.ts`)**: Pre-allocated pools for 280 particles, 64 crimson ground splatter decals, 36 sweeping comic **crescent slash arcs**, and 32 cartoon **impact starbursts** — eliminating runtime GC churn & material allocations.
- **UI & Render Performance**:
  - Throttled world-space overhead UI projection (~30 Hz) with string-diff guard so DOM nodes only update when content changes.
  - Throttled minimap canvas redraws (~20 Hz) and diff-guarded HUD pills (banner, kill feed, outpost dots, weapon chips, respawn timer).
  - Added `visibilitychange` auto-pause safety so tab-switching never causes simulation jumps.
- **Full Gamepad / Controller Support (`src/engine/gamepad.ts`)**:
  - Plug-and-play HTML5 Gamepad API (Xbox / PlayStation / Switch Pro): Left stick / D-pad move with deadzone smoothing, Right stick twin-stick aim, `RT`/`X` attack & hold charge, `LT`/`LB` shield block & special, `Y` interact, `A` dodge hop / start, `RB` toggle Lv. 2 weapon, `Start` pause.
  - Dual-rumble haptics on hits, heavy cleaves, KOs, bombs, and catapult boulders.
  - Dynamic overhead prompt icons switching between `[E]` and `[Y]` automatically when a controller connects.
- **Bug Fixes & Visual Polish**:
  - Replaced flat blue castle gate arch with textured **stone masonry + team trim + golden heraldic crest**.
  - Clamped dungeon princess overhead pill safely away from the bottom-left screen edge / HUD card.
  - Capped simultaneous floating damage texts to prevent noisy stack-ups on heavy bridge brawls.
  - Fixed clicking `PLAY!` to always reset to a fresh `0:00` match.
- **AAA Cel-Shaded VFX & Multi-Phase Animations**:
  - Comic crescent sword/hammer/360°-spin slash arcs, cartoon impact starbursts, billowing toon smoke puffs on explosions, footstep/dodge/landing dust puffs, and river splash droplets.
  - Added idle breathing, expressive head-bob tilt, multi-phase anticipation → slam → follow-through melee swings, bow recoil, dramatic staff casting raises, slapstick airborne tumble, frantic waving princess arms when carried, and golden crown sparkles when on the throne!

## Iteration 4 — Storybook World Details, Carrier Ring Formation & Hit-Combo Juice
- **Rich Environmental Storytelling (`src/engine/world.ts`)**:
  - Drifting fluffy **cel-shaded clouds** along the bright sky horizon.
  - Flickering **courtyard torch braziers** flanking both castles' Gatehouses and Throne Rooms.
  - Textured wooden **barrels & supply crates** in both castle courtyards.
  - Bobbing **river lily pads with pink lotus flowers** floating in the turquoise river.
- **Princess Carrier Ring Formation (`src/game/simulation.ts`)**: Multiple allies carrying a heavy princess (Tier 2–4) now automatically arrange into a visible ring around her, emitting a shimmering heart/sparkle trail while escaping!
- **Hit-Combo System & Rising Chimes (`src/game/combat.ts`, `src/engine/audio.ts`)**: Consecutive player hits trigger a rising-pitch cartoon chime and floating `2x HIT!` / `3x HIT!` popups.
- **Diff-Guarded Low-HP Vignette (`src/ui/hud.ts`, `src/ui/styles.css`)**: Subtle pulsing crimson screen-edge border when the player drops below 32% HP.

## Iteration 5 — Class Abilities, 3 Selectable Maps, Funny Dialogue & GLB Pipeline
- **3 Selectable Themed Maps (`src/maps.ts`, `src/engine/world.ts`, `src/engine/textures.ts`)**:
  - **Meadow River** — Bright storybook green valley with sparkling turquoise river & lotus lily pads.
  - **Sunset Canyon** — Golden sandstone mesa with fiery magma gorge river & warm sunset lighting.
  - **Frostfang Pass** — Crisp snowy alpine pass with frozen icy crossings & frosted pine trees.
  - Switching maps on the Title Screen instantly rebuilds the live orbiting 3D battle diorama!
- **6 Signature Class Abilities (`[F]` / Gamepad `B`) (`src/game/combat.ts`, `src/game/dialogue.ts`, `src/game/ai.ts`)**:
  - **Villager:** *Panic Dash* (speed burst + dust puff)
  - **Worker:** *Repair Wave* (AoE repair for nearby gates, bridges & catapults)
  - **Warrior:** *Royal Warcry* (knockback shockwave + brief shield burst)
  - **Ranger:** *Arrow Volley* (rains 7 arrows from the sky onto aim point)
  - **Mage:** *Chicken Poof!* (polymorphs nearby enemies into tiny bouncing clucking chickens!)
  - **Priest:** *Sanctuary* (golden AoE heal + cleanse)
- **Funny Speech Bubbles & Slapstick Audio (`src/ui/overhead.ts`, `src/engine/audio.ts`)**:
  - Classic *Fat Princess* comic speech bubbles (`NOM NOM NOM!`, `She's heavy!!`, `CLUCK?! 🐔`, `CHAAAARGE!`, `Freedom at last!`, `Hammer time!`) plus warcry, chicken cluck, dash whoosh, repair wave, and sanctuary chime SFX.
- **GLB / Blender Asset Pipeline (`src/engine/gltfModels.ts`)**:
  - Added `GLTFLoader` + `GLTFExporter` pipeline with optional `/models/*.glb` loading and a **one-click `Export Cake .GLB (Blender)` button** inside the Help panel so any procedural prop can be exported directly into Blender for further sculpting!

## Iteration 6 — 13 Maps, Traps, 4 Flags, 4-Voice Soundtrack & Major Visual Upgrade
- **13 Playable Maps (`src/maps.ts`)**: Added *Sakura Blossom*, *Mossy Bayou*, *Amber Woods*, *Emerald Ruins*, *Twilight Hollow*, *Coral Coast*, *Obsidian Caldera*, *Sky Citadel*, *Fungal Glade*, and *Royal Gardens* alongside *Meadow River*, *Sunset Canyon*, and *Frostfang Pass*.
- **Expansive Economy & Strategy (`src/game/state.ts`, `src/game/simulation.ts`)**:
  - 4 captureable Outpost flags (*North Hill*, *South Knoll*, *West Watch*, *East Watch*).
  - 26 regenerating Wood & Ore nodes and 8 cake spawners.
  - 4 buildable **Snap Traps** guarding choke points (deals 30 dmg, launches sky-high, plays metallic snap SFX, shows `"SNAP! OUCH! 🪤"` speech bubble).
- **Rich Visual Upgrade (`src/engine/world.ts`)**:
  - Glowing warm arched **window slits** on all 8 castle towers.
  - Biome-matched hero foliage: **multi-puff storybook oak/sakura/autumn trees**, **desert cacti**, **giant glowing mushrooms**, and **pines**.
  - Biome-matched minimap colors and river props (lotus lily pads / basalt lava rocks / ice floes).
- **4-Voice Medieval Soundtrack (`src/engine/audio.ts`)**: Flute lead + harmony countermelody + plucked lute bass + frame drum & tambourine with per-map pitch transposition and trap snap SFX.

## Iteration 7 — Big Expressive Chibi Heads, 8 Cartoon Faces & Ambient Biome FX (10 Polish Rounds)
- **8 Dynamic Cartoon Face Textures (`src/engine/faces.ts`)**: Hand-crafted canvas expressions (`neutral`, `happy`, `angry`, `hurt`, `scared`, `eating`, `ko`, `smug`) mapped live onto every unit and princess!
- **Bigger Hero Chibi Proportions (`src/engine/meshes.ts`)**: Scaled heads up ~1.3× with cute peeking ears, proportionally larger class hats, flowing team-colored capes, princess braided side curls & trailing velvet cape.
- **Ambient 3D Biome Particles (`src/main.ts`)**: 55 drifting biome-matched particles across every arena (fireflies, falling snowflakes, sakura petals, rising magma embers, fairy sparkles).
- **Live Mood HUD & Polish (`src/ui/hud.ts`, `src/game/combat.ts`, `src/engine/world.ts`)**: Live emotion emoji on the Player Card, golden glow border when Lv. 2 upgraded, capped speech bubbles (`4`) for clean bridge brawls, pushed perimeter hills cleanly outside castle walls, and balanced `7 + 6` 2-row map picker.

## Iteration 8 — Local 4-Player Drop-In/Drop-Out Co-Op & Quick-Swap Class on Death
- **4-Player Local Party Slots (`src/game/multiplayer.ts`, `src/ui/hud.ts`, `src/main.ts`)**:
  - Title Screen party lobby for `P1`–`P4` with per-slot **Team (`BLUE`/`RED`)**, **Class picker**, and **`+ Join` / `✕`** buttons.
  - True **mid-match drop-in / drop-out** via the bottom-center bar (`P2 BLUE ✕`, `+ P3`, `+ P4`) — dropping out hands the character seamlessly back to AI!
  - **Shared keyboard support**: `P1` (`WASD` + `Mouse`), `P2` (`Arrow Keys` + `Enter`/`.` attack, `,` interact, `/` hop, `RightShift` ability, `M` block).
  - Color-coded **`P1` (gold)**, **`P2` (cyan)**, **`P3` (pink)**, **`P4` (lavender)** overhead badges & ground rings.
- **Smart Group Camera (`src/main.ts`)**: Automatically tracks the centroid of all living local players and zooms out smoothly as they spread across the battlefield.
- **Quick-Swap Class on Death (`src/game/simulation.ts`, `src/ui/hud.ts`)**: Respawn card displays clickable **`1–5` class swap buttons** (also triggered via number keys `1`–`5`) so players respawn immediately wearing their newly chosen class hat!
- **Bug Fix**: Fixed initialization ordering (`hud` declared before `syncAllLocalSlots()`) caught during live browser verification.

## Iteration 9 — True Displacement Walk/Run Cycle, Extra-Bold Big Faces & Louder Auto-Unlocking Music
- **Fixed Stiff Bot Animations (`src/main.ts`)**: Measured true frame-to-frame displacement (`realSpeed`) instead of knockback velocity so ALL 32 units now have a lively, bouncy scamper cycle with big swinging arms (`±0.88 rad`), wide striding legs (`±1.15 rad`), forward run lean (`0.22 rad`), side-to-side waddle, vertical hop, and whipping capes!
- **Bigger, Overhead-Readable Chibi Faces (`src/engine/faces.ts`, `src/engine/meshes.ts`)**: Enlarged face discs (`0.56`), tilted slightly upward (`-0.18 rad`), and thickened eye/brow/mouth ink strokes across all 8 expressions (`neutral`, `happy`, `angry`, `hurt`, `scared`, `eating`, `ko`, `smug`).
- **Music & Audio Reliability (`src/engine/audio.ts`, `src/main.ts`)**: Boosted master (`0.88`), SFX (`0.95`), and music (`0.62`) gains and added instant global `pointerdown`/`keydown` `AudioContext` unlock so the 4-voice medieval soundtrack starts reliably on the first interaction.

## Iteration 10 — Action Voice Lines, 28+ Funny KOs, Power-Ups, Future Maps, Bosses/UFO & 102 FPS Verification
- **Player-Focused Action Yells & 28+ Funny KO Messages (`src/game/dialogue.ts`, `src/game/combat.ts`)**: Added varied lines for chopping trees, mining ore, firing catapults, collecting power-ups, bosses, and UFOs (cooldown-gated & player-only to keep audio clean). Added 28+ hilarious kill-feed messages (*"was politely disassembled!"*, *"was sent back to spawn express!"*, *"should have eaten more cake!"*, etc.).
- **2 Future Sci-Fi Maps (`src/maps.ts`)**: Added **🛸 Neon Cyberia** and **🚀 Starbase Mars** (15 total playable maps!).
- **Power-Ups, Golden Secret Cake & Boss/UFO Summons (`src/game/state.ts`, `src/game/simulation.ts`, `src/main.ts`)**:
  - Pickups: Speed Boots, Golden Shield, Fury Buff, **Golden Secret Cake (`+2` weight tiers!)**, and **Relic Orbs (`3/3`)**.
  - Collecting 3 Relic Orbs summons a **Giant Cake Golem Boss** (fantasy maps) or **Hovering Cel-Shaded UFO Abductor** (future sci-fi maps)!
- **Documentation & Performance (`docs/SOUNDS_AND_DIALOGUE.md`, `src/ui/hud.ts`)**:
  - Wrote complete audio/dialogue/animation/boss reference doc.
  - Added live color-coded FPS counter & Relic Orb summon gauge.
  - **Live verified at `102 FPS`** (over 3× the 30 FPS minimum!) with zero console errors.
  - Balanced 15-map picker into a crisp `8 + 7` 2-row grid.

## Iteration 11 — 35 Power-Ups, 12 Summons, 130+ KOs, 75+ Yells, Settings Modal & Villages (142 FPS!)
- **35 Total Power-Ups (`src/game/powerups.ts`)**: Added 30 themed collectibles (*Rocket Socks, Triple Espresso, Bubble Guard, Crown Blessing, Mega Potion, Warm Apple Pie, Dragon Chili, Timber Crate, Crystal Cache, Frosting Tart, Spring Boots, Chaos Gem*, and more!).
- **12 Total Team Summons (`src/game/summons.ts`)**: Added 10 hilarious giants (*Fire Dragon, Frost Yeti, Giant Rubber Duck, Siege Mech, Thunder Cloud, Stampede Boar, Pirate Airship, Disco Golem, Mega Chicken, Royal Titan*) alongside *Cake Golem* and *UFO Abductor*.
- **130+ Funny KO Messages & 75+ Action Yells (`src/game/dialogue.ts`)**: Expanded every category with tons of punchy comedy lines.
- **Persistent Settings & Controller Modal (`src/game/settings.ts`, `src/ui/hud.ts`)**: Added `localStorage`-saved sliders (*Master Vol, Music Vol, Camera Zoom, Screen Shake, Pad Deadzone*) and toggles (*Speech, FPS, Rumble, FX*) with a crisp dark-ink SVG gear icon.
- **Storybook Village Cottages (`src/engine/world.ts`)**: Added colorful cottages with glowing windows and doors flanking both castle valleys.
- **Live Verification**: **`134–147 FPS`**, zero console errors, balanced `8 + 7` 15-map grid.

## Iteration 12 — Rideable Mounts & 12 Unique 3D Cel-Shaded Boss Meshes
- **4 Rideable Mounts (`src/engine/mounts.ts`, `src/game/simulation.ts`, `src/ui/overhead.ts`)**:
  - **🐴 Royal Pony** (`1.65×` speed), **🐗 War Boar** (`1.55×` speed), **🦙 Battle Llama** (`1.58×` speed), and **🏍️ Hover Bike** (`1.82×` speed on *Neon Cyberia* & *Starbase Mars*!).
  - Press **`E`** / Gamepad **`Y`** near any mount to hop on/off with overhead `[E] Mount!` prompts, elevated saddle riding bob, and funny speech bubbles (*"YEEHAW! GIDDY UP! 🐴"*, *"VROOM VROOM! 🏍️"*).
- **12 Unique 3D Boss Rigs (`src/engine/bossMeshes.ts`)**: Replaced the generic boss fallback with bespoke outlined cel-shaded 3D models for every summon (*Cake Golem, UFO Abductor, Fire Dragon, Frost Yeti, Giant Rubber Duck, Siege Mech, Thunder Cloud, Stampede Boar, Pirate Airship, Disco Golem, Mega Chicken, Royal Titan*).
- **Expanded Map Scale Metadata (`src/main.ts`, `src/types.ts`)**: Added `mapScale` (`1.0` for *Meadow River*, `2.0` for the other 14 maps) to support upcoming multi-zone terrain/wall layout scaling.

## Iteration 13 — Scaled Content Density (Mounts, 8 Flags, Power-Ups, Cake, Resources & Jump Pads)
- **Dynamic Density Scaling (`src/game/state.ts`, `src/game/simulation.ts`, `src/main.ts`)**: On all 14 non-starter maps (`mapScale > 1.2`):
  - **10 Rideable Mounts** (up from 4) scattered across gates, flanks, and riverbanks (all become *Hover Bikes* on *Neon Cyberia* & *Starbase Mars*!).
  - **8 Captureable Outpost Flags** (up from 4 — adding *NW Camp, SW Camp, NE Camp, SE Camp*).
  - **Up to 14 active Power-Ups & Relic Orbs** spawning almost twice as fast (`6.0s` vs `11.5s`).
  - **12 Cake Spawners** (up from 8) and **8 extra Wood/Ore resource nodes** (34 total!).
  - **Fast-Travel Jump Pads** along the river flanks that launch players across lanes with `"WHEEEE! 🦘"`!

## Iteration 14 — Map Preview Overlay, Class Showcase Card, Expressive Chibi Mounts & Cake-Fed Mount Capacity
- **Title Screen Map Preview Card (`src/ui/hud.ts`, `src/ui/styles.css`)**: Shows a live painted biome minimap, size badge (`1×` vs `4× Arena`), flag/mount/node counts, and castle/bridge layout whenever switching maps.
- **Class Showcase Card (`src/ui/hud.ts`)**: Displays the selected class's HP, Lv. 2 upgrade name, `[F]` signature ability + cooldown, and role summary right next to the map preview.
- **High-Fidelity Expressive Chibi Mounts (`src/engine/mounts.ts`, `src/game/simulation.ts`, `src/main.ts`)**:
  - Upgraded *Royal Pony, War Boar, Battle Llama,* and *Hover Bike* with big sparkly eyes, rosy cheeks, sculpted ears, flowing mane, curved ivory tusks, plush saddle blankets, hooves, pink llama scarf, and twin neon hoverbike thrusters.
  - **Cake-Feeding Mounts**: Feed cake slices to mounts with `[E]` to visually grow them bigger and raise their rider capacity (up to **`4` riders**)!
- **Bigger, Bolder Player Mouths & Eyes (`src/engine/faces.ts`)**: Enlarged mouth arcs, battle-cry grins, dizzy tongues, and thicker ink strokes across all 8 expressions.

## Iteration 15 — True Scaled Terrain & Bounds, Simultaneous 2–4 Rider Mounts & Outpost Healing Mini-Bases
- **True Scaled World Geometry (`src/engine/world.ts`, `src/game/simulation.ts`, `src/main.ts`)**: Terrain planes, grass/river texture tiling, river length, perimeter hills, and simulation movement bounds all dynamically scale with `mapScale` (`2.0×` → 4× play area on all 14 non-starter maps!).
- **Simultaneous Multi-Rider Mounts (`src/types.ts`, `src/game/simulation.ts`, `src/ui/overhead.ts`)**: Upgraded mounts to `riderIds[]` so **2–4 friends or bots** can ride the same cake-fed Pony, War Boar, Battle Llama, or Hover Bike together, seated cleanly front-to-back with live `[E] Ride X/Y` prompts!
- **Outpost Mini-Base Healing Shrines (`src/game/simulation.ts`, `src/engine/world.ts`)**: Every captured outpost now acts as a glowing **forward healing shrine** (`+6 HP/s` for owning allies inside the ring) framed by **4 ornamental stone bollards with golden glowing finials**!

## Iteration 16 — 5 Fat Princess-Inspired Map Layout Archetypes & Working Warp Pads
- **5 Distinct Layout Archetypes (`src/maps.ts`, `src/engine/world.ts`, `src/ui/hud.ts`)**:
  - `classic` (*Meadow River*) — straight river, 3 bridges, symmetrical castles.
  - `islands` (*Sakura, Swamp, Jungle, Mushroom*) — forked river with **mid-river grassy islands** (*Black Forest* style!).
  - `caldera` (*Canyon, Volcano, Mars*) — **elevated volcanic causeway mesas** over glowing magma forks (*Deep Fried* style!).
  - `spires` (*Cloud, Twilight, Cyber*) — **floating temple platforms & glowing crystal rings** (*Sky Canyon* style!).
  - `coast` (*Frost, Coral, Royal, Autumn*) — **wide central frozen/sandy land-bridge** with coastal coves (*Frost Island* style!).
- **Working Paired Warp Teleporter Pads (`W`) (`src/engine/world.ts`, `src/game/simulation.ts`)**: Diagonal glowing warp pads on all 14 non-classic maps teleport players across flanks with burst VFX, dash whoosh SFX, and `"WARP!! 🌀"` speech bubbles!
- **Layout-Accurate Map Preview Card (`src/ui/hud.ts`)**: Shows each map's true layout archetype (islands, mesas, spires, coast, or classic), `W` warp markers, outpost towers, and size badge!

## Iteration 17 — Custom Level Blueprints (4.8×–6.8× Area, Extra Catapults, Warps, Springs, Flags & Mounts)
- **Per-Map Blueprints (`src/game/levelBlueprints.ts`, `src/game/state.ts`)**:
  - Classic *Meadow River* stays compact (`1.0×`).
  - 10 large multi-zone maps scale to **`2.2×` (~4.8× area)** with **8 Outpost Flags**, **4 Catapults**, **12 Mounts**, and **8 Warps**.
  - 4 Grand maps (*Obsidian Caldera, Neon Cyberia, Starbase Mars, Twilight Hollow*) scale to **`2.6×` (~6.8× area)** with **10 Outpost Flags**, **6 Catapults**, **12 Mounts**, **8 Warps**, and **4 Jump Springs**!
- **Live Blueprint Stats on Map Preview (`src/ui/hud.ts`)**: Title screen preview now displays exact area multiplier, Flag count, Mount count, Catapult count, and Warp count for every selected map.

## Iteration 18 — 15 Truly Unique Handcrafted Level Blueprints (Zero Duplicate Layouts!)
- **15 Unique Blueprints (`src/game/levelBlueprints.ts`)**: Every single map now has its own bespoke layout of **landmarks (`island`, `mesa`, `pillar`, `arch`, `ring`, `dock`, `monolith`)**, **warp portal networks (`bp.warps`)**, **jump spring pads (`bp.springs`)**, **outpost flag constellations**, **catapult batteries**, and **mount depots**!
- **3D Rendering & Simulation Wired (`src/engine/world.ts`, `src/game/simulation.ts`)**:
  - Every map renders its exact `bp.warps` (glowing portal rings), `bp.springs` (golden coiled launch pads), and `bp.landmarks` (arches, mesas, islands, glowing monoliths, docks, rings) directly in cel-shaded 3D.
  - Collision loops dynamically over each map's unique `bp.warps` and `bp.springs`!
- **Live Blueprint Preview (`src/ui/hud.ts`)**: Title screen minimap now plots every map's exact landmarks, outpost towers, **`S` jump springs**, and **`W` warp portals**!

## Iteration 19 — Dramatically Distinct 3D Water/Abyss/Mesa Skeletons & Biome-Native Castle Stone
- **True Visual Skeleton Overhaul (`src/engine/world.ts`)**:
  - `islands`: Wide flooded archipelago lake (`4.4×` width!) with 6 stepping-stone islands!
  - `caldera`: Massive glowing magma/plasma gulf (`4.8×` width!) crossed by 5 stepped volcanic causeway mesas!
  - `spires`: Open glowing sky/cyber abyss (`5.2×` width!) with floating octagonal platforms & bright neon rings!
  - `coast`: Giant southern ocean/glacier cove curving into a wide central island land-bridge!
- **Biome-Native Castle Masonry Tints**: Every fortress uses matching stone tint (dark obsidian on *Volcano*, indigo steel on *Cyber*, Martian terracotta on *Mars*, sandstone gold on *Canyon*, white marble on *Frost/Cloud*, mossy stone on *Swamp*, lavender dusk stone on *Twilight*).

## Iteration 20 — 5 Unique Castle Architectures & Buried-Bridge Height Fix
- **Fixed Buried Wooden Bridge Deck (`src/engine/world.ts`)**: Lowered `mesa`, `spire`, and `landBridge` top heights so wooden bridge decks always sit crisply above the terrain/islands with zero clipping!
- **5 Completely Distinct Castle Tower & Roof Architectures (`src/engine/world.ts`)**:
  - `classic` (*Meadow River*): Classic round stone towers with conical roofs.
  - `islands` (*Sakura, Swamp, Jungle, Mushroom*): **Square shrine towers with double-tiered sweeping Asian Pagoda roofs!**
  - `caldera` (*Sunset Canyon, Obsidian Caldera, Starbase Mars*): **Armored square bastion towers with jagged crowns & glowing magma ember crystals!**
  - `spires` (*Cloud, Twilight, Neon Cyberia*): **Hexagonal sci-fi citadel towers topped with glowing translucent domes & levitating neon halo rings!**
  - `coast` (*Frostfang, Coral, Royal, Autumn*): **Palace lighthouse keeps with rounded cupolas & glowing golden beacon lanterns!**

## Iteration 21 — 4 True Custom Graybox Architectures (Zero Template Reuse!)
- **New `src/game/grayboxMaps.ts`** replacing the shared castle/river template on the first 4 flagship maps:
  - **Twin-Mesa Rift (`canyon`)**: **Diagonal NW ↔ SE** split-tower cliff keeps, **3 elevation tiers**, **exposed high balcony princess**, high sniper ridges, central `18×18` Summon Altar!
  - **Glacier Lock (`frost`)**: **90° rotated NORTH ↔ SOUTH** sunken harbor bunkers, **East-West frozen harbor**, **sunken underground vault princess**, curved twin coastal causeways, central Lighthouse Island altar, and **sliding Timed Ice Floodgates**!
  - **Pagoda Spiral (`sakura`)**: **Opposite-corner SW ↔ NE** open tiered courtyard fortresses, **exposed side-wing pavilion princess**, and **3-tier concentric circular Shrine Peak** dead center!
  - **Caldera Crucible (`volcano`)**: **Tri-lane volcanic crater** with triangular armored bastions, **central suspended cage princess (`y = 4.0`)**, giant crater Summon Altar, and **Moving Basalt Ferry Platforms** drifting continuously across the lava chasm!
- **Real 3D Elevation & True Minimap Footprints (`src/game/simulation.ts`, `src/ui/hud.ts`)**: Units physically step onto mesas/balconies/peaks, and the title minimap plots each map's **exact rotated/diagonal/corner castle positions**!

## Iteration 22 — True Coordinate Scaling (4.0× to 9.6× Playable Area!)
- **Added `buildScaledGraybox()` (`src/game/grayboxMaps.ts`)**: Physically multiplies every castle, wall, throne, dungeon, elevation zone, moving ferry range, timed floodgate, summon altar, and resource node outward:
  - *Meadow River*: `1.0×` classic (`96 × 64`)
  - *Sakura Blossom (Pagoda Spiral)*: **`2.0×` linear → `4.0×` playable area!** (`192 × 128`)
  - *Frostfang Pass (Glacier Lock)*: **`2.3×` linear → `5.3×` playable area!** (`220 × 147`)
  - *Sunset Canyon (Twin-Mesa Rift)*: **`2.6×` linear → `6.8×` playable area!** (`250 × 166`)
  - *Obsidian Caldera (Caldera Crucible)*: **`3.1×` linear → `9.6×` playable area!** (`298 × 198`)
- **Minimap Projection Scaled (`src/ui/hud.ts`)**: In-game minimap now scales cleanly to match each level's true `mapScale`!

## Iteration 23 — Human Catapult, Pause Menu + Full Tactical Map, Dash Speed Lines & Seamless Textures
- **Human Catapult (`[G]`) (`src/main.ts`, `src/ui/overhead.ts`)**: Walk near any built friendly catapult and press **`G`** to fling your own character sky-high across the map with smoke puffs, catapult launch SFX, comic speed lines, and `"WOOOOOAHH! HUMAN CANNONBALL! 🚀"`!
- **Pause Menu & Full Tactical Map (`src/ui/hud.ts`, `src/ui/styles.css`)**: Pressing `P` / `Esc` / `⏸` opens a full storybook pause screen with a live **full-size tactical canvas map**, **▶ Resume**, **🔄 Restart**, and **🏠 Quit to Title**.
- **Dash Cooldown Pill, Comic Speed Lines & Whoosh SFX (`src/ui/hud.ts`, `src/game/simulation.ts`, `src/ui/styles.css`)**: Live `[Space] 💨 Dash` cooldown readout, radial comic speed-lines overlay when dashing/speed-boosted/airborne, and crisp dash whoosh audio!
- **Team-Carry Speed Boost (`src/game/simulation.ts`)**: Having the required carriers boosts carry speed (`1.15×`), and a full 4-player carry hits a **`1.38×` turbo escape boost**!
- **Seamless Repeating Textures (`src/engine/textures.ts`)**: Wrapped grass patches and water ripples cleanly across all canvas edges to eliminate visible tiling seams on massive `4×`–`9.6×` maps.

## Iteration 24 — Fat Princess Art Direction Pass & 3 More Custom Graybox Maps (7 Total!)
- **3 More Unique Custom Graybox Maps (`src/game/grayboxMaps.ts`)**:
  - **Canal Town (`royal`)** (`2.2×` → **`4.8×` area**): Sunken central town canal crossed by twin wooden bridges flanking an exposed central town plaza!
  - **Shipwreck Cove (`coral`)** (`2.3×` → **`5.3×` area**): Twin wooden **pirate-ship deck bases** facing across a crescent tropical lagoon with **moving timber raft ferries**!
  - **Neon Hex Matrix (`cyber`)** (`2.8×` → **`7.8×` area**): Floating sci-fi reactor grid over a glowing plasma basin with **timed cyan/magenta energy barrier gates**!
- **Hand-Inked Art Direction Upgrades (`src/engine/textures.ts`, `src/engine/world.ts`)**:
  - Golden-cream hand-inked courtyard flagstones with sunlit bevels and crisp dark mortar lines.
  - Colorful outlined wildflowers (red, blue, yellow, pink, white) across meadow turf.
  - Upgraded wooden bridges with tall timber posts, sagging **rope handrails**, and rope knob finials!

## Iteration 25 — Giant Potion Mode (1.72×), Dramatic Princess Weight Tiers & White Bow, Dark Priest Upgrade
- **Giant Potion Scaling (`src/main.ts`)**: Picking up *Fury / Titan Juice / Dragon Chili / War Drum / Horn of Cake* now physically grows your chibi hero to **`1.72×` GIANT size** with a fierce `angry` expression!
- **Dramatic Princess Weight Progression & Iconic White Bow (`src/config.ts`, `src/engine/meshes.ts`)**: Widened `WEIGHT_TIERS` (`1.0 → 1.32 → 1.65 → 1.98 → 2.35`) and added the iconic **front white ribbon bow** onto the princess gown!
- **Upgraded Dark Priest Hat (`src/engine/meshes.ts`)**: Lv. 2 Priests now wear the unmistakable **dark plum mitre with crimson cross stripe**!

## Iteration 26 — Fixed Forward Swing Direction, 3-Beat Impact Arcs, Gate Handles & Funny Chop/Mine SFX
- **Fixed Melee Swing Direction (`src/main.ts`)**: Reversed weapon rotation sign so Warriors, Workers, Mages, and Priests now wind up behind (`-1.95`) and **slam violently FORWARD (`+1.45`)** with exaggerated anticipation → impact snap → follow-through → recovery!
- **Clearer Castle Gates (`src/engine/world.ts`)**: Added golden double-door knock rings and a bright glowing green **status lantern** above every gatehouse!
- **Funnier Chop/Mine SFX & Effects (`src/engine/audio.ts`, `src/game/combat.ts`)**: Added double woody *THWACK-CRACK!* + falling **`treeTimber()`** whistle + comic smoke puff on felling trees, and ringing *TING-DING!* + **`oreJackpot()`** trill + crystal starburst on mining ore!

## Iteration 27 — Custom Generated Chibi Anime Cel-Shaded Key Art & Class Portraits
- **Generated 6 Bespoke Chibi Artworks (`public/art/`)**:
  - `hero-banner.jpg` — 16:9 storybook Blue vs. Red chibi squad clash over a frosted strawberry cake with cheering plump princesses!
  - `portrait-warrior.jpg`, `portrait-ranger.jpg`, `portrait-mage.jpg`, `portrait-priest.jpg`, `portrait-worker.jpg` — matching 1:1 cel-shaded portraits on pastel gradient backdrops!
- **Wired Live into UI (`src/ui/hud.ts`)**: Displayed inside the Title Screen **Class Showcase Card**, the bottom-left **Player HUD Card** (diff-guarded so zero flicker!), and the **Victory/Defeat** celebration banner!
