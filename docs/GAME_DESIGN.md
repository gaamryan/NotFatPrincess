# Royal Cake Rescue — Game Design & Architecture Document

A cel-shaded, top-down 2.5D isometric team-based Capture the Flag action-strategy game inspired by *Fat Princess* (2009).

## 1. High Concept & Pillars
- **Cute Meets Slapstick**: Chunky chibi proportions, bright storybook medieval-fantasy palette, crisp dark ink outlines, and stepped cel shading contrasted with exaggerated knockback, air-time tumbling, squash-and-stretch impact, hitstop freeze frames, and cartoonish red/crimson splatter decals.
- **Snappy Arcade Combat**: Responsive isometric WASD movement, crisp mouse aiming, tap-vs-hold **charge attacks**, dodge-hop (`Space`), short respawn timers (`3.5s` base), and clear visual/audio telegraphing on every swing, spell, and bomb.
- **Meaningful Team Strategy (16v16 with AI Backfill)**: 15 Blue AI teammates + the Player vs. 16 Red AI enemies. Every bot fills a dynamic role (Worker, Warrior, Ranger, Mage, Priest) and switches classes at Hat Machines or picks up dropped hats on the battlefield.

## 2. Core Match Rules
- **Win Condition**: Rescue your own captured princess from the enemy castle's dungeon and hold her on your castle's **Throne** for **30 consecutive seconds** while the other team is not simultaneously holding theirs.
- **Dynamic Princess Weight System (Tiers 0–4)**:
  - Feeding a collected **Cake Slice** to the captured enemy princess in your dungeon increases her **Weight Tier** (capped at Tier 4; feeds accumulate smoothly with a crisp progress meter).
  - Weight decays gradually over time (`~28s` per tier drop when unfed).
  - Higher weight scales the princess's 3D chibi silhouette (cheek puff, gown girth, crown tilt!), slows carriers, and increases simultaneous carriers required to lift her at full speed:
    | Tier | Label | Required Carriers | Carry Speed | Visual |
    |------|-------|-------------------|-------------|--------|
    | 0 | Slim | 1 | 1.00× | Nimble royal |
    | 1 | Plump | 1 | 0.80× | Slightly rounder |
    | 2 | Chubby | 2 | 0.68× | Puffy cheeks & skirt |
    | 3 | Chunky | 3 | 0.56× | Wide royal bounce |
    | 4 | Royal Feast | 4 | 0.44× | Huge waddling majesty |
  - A single player *can* still drag a heavier princess slowly (minimum crawl speed when under-staffed) so solo heroics remain fun and desperate while teamwork dramatically accelerates escapes!
  - Carrying allies automatically attach visually beside/behind the princess with an overhead `[E] Help Carry 1/3` indicator.

## 3. Hat-Swapping Class System
Players spawn as fast, low-HP **Villagers** and swap classes anytime by pressing `E` at a Castle **Hat Machine** or looting a bouncing hat dropped by a defeated player.

| Class | Color Accent | HP | Speed | Primary Attack (LMB / Hold Charge) | Secondary / Upgraded (RMB or Q/Toggle) |
|-------|-------------|----|-------|------------------------------------|----------------------------------------|
| **Villager** | Cream | 75 | 1.15× | Quick slap / fast cake carrier | Dodge-hop |
| **Worker** | Amber Gold | 105 | 1.02× | Hammer / Pickaxe (gather Wood & Ore, build/repair) | **Upgraded: Timed Bombs** (AoE siege + slapstick launch!) |
| **Warrior** | Steel Slate | 180 | 0.94× | Sword slash (hold for lunging cleave) | Shield Block (RMB reduces 80% dmg & reflects); **Upgraded: Heavy Sweeping Spin Attack** |
| **Ranger** | Forest Green | 115 | 1.08× | Bow shot (hold for piercing power shot) | **Upgraded: Shotgun Arrow Spread** (5-bolt fan) |
| **Mage** | Royal Violet | 105 | 0.98× | Fireball AoE (burn + knockback) | **Upgraded: Freezing Ice Cone / Nova** (slow + chill shatter) |
| **Priest** | Sky Pearl | 115 | 1.00× | Healing Beam / AoE Pulse (restores nearby allies) | **Upgraded: Health Drain Beam** (damages foes & heals self) |

## 4. Economy, Upgrades & Siege Structures
- **Regenerating Resource Nodes**:
  - **Wood** (Storybook Pine/Oak Groves): Chopped by Workers (or slowly by Villagers) into floating wood logs added to the team stockpile.
  - **Ore** (Sparkling Blue-Gray Crystal/Iron Veins): Mined into ore chunks for the team stockpile.
- **Hat Machine Upgrades (Lv. 1 → Lv. 2)**:
  - Each class Hat Machine inside both castles can be upgraded using team Wood & Ore (`Cost: 8 Wood, 6 Ore`).
  - Upgrading unlocks the secondary weapon for every teammate wearing that class hat and adds glowing golden trim/stars to the Hat Machine!
- **Castle & Map Structures**:
  - **Destructible Castle Gates** (Blue & Red Gatehouses): High HP timber-and-iron gates. Enemies break them down; Workers repair them with hammer swings.
  - **Central Wooden Bridge** (starts built, destructible & repairable) + **North & South Buildable Bridges** (`6 Wood`).
  - **Wall Siege Ladders** (one near each castle's flank wall, `5 Wood, 2 Ore`) letting attackers bypass the gatehouse!
  - **Castle Catapult** (in front courtyard, `8 Wood, 8 Ore` to build/upgrade, `[E]` to fire boulders across the river!).
  - **2 Neutral Outposts** (North & South hilltops): Stand inside the stone ring to flip the flagpole. Captured outposts act as forward spawn points for that team.

## 5. Symmetric Map Layout (96 × 64 World Units)
- **West (`x = -46..-28`)**: Blue Castle (Throne north-west, Dungeon south-west holding Red Princess, 5 Hat Machines lined along courtyard, Front Gatehouse at `x = -28`, Flank Ladder Wall on north/south).
- **East (`x = +28..+46`)**: Red Castle (mirrored).
- **Center (`x = -6..+6`)**: Sparkling Turquoise River running north–south with stone banks and animated foam ripples.
  - **Center Bridge** (`z = 0`): Wide main choke point, starts intact.
  - **North Bridge** (`z = -18`): Buildable flanking bridge.
  - **South Bridge** (`z = +18`): Buildable flanking bridge.
- **North Outpost** (`x = 0, z = -26`) & **South Outpost** (`x = 0, z = +26`): Raised grassy stone plateaus with capture rings and flags.
- **Resource Groves & Ore Veins**: Symmetrically placed in both home valleys and contested river meadows so Workers always have rich decisions.
- **Cake Spawners**: 6 meadow/courtyard cake trays plus instant dungeon cake trays for feeding the enemy princess.

## 6. Technical Architecture (`src/`)
```
src/
├── main.ts              # Boot, animation loop, fixed-step update & resize
├── types.ts             # Shared data types, enums, constants, class stats
├── config.ts            # Map geometry specs, node positions, balance tables
├── engine/
│   ├── shaders.ts       # Custom cel-shading toon gradient maps & ink outline helpers
│   ├── textures.ts      # Procedural canvas textures (grass, stone, wood, water, banner, cake)
│   ├── meshes.ts        # Chunky chibi character rigs, princess (weight tiers), hats, props
│   ├── world.ts         # Castle walls, towers, river, bridges, outposts, trees, ore, catapults
│   ├── audio.ts         # Procedural Web Audio API medieval soundtrack + cartoony SFX
│   └── particles.ts     # Cartoon splatters, sparks, fire/ice rings, confetti, crumbs, decals
├── game/
│   ├── state.ts         # Core simulation state, entity pools, stats
│   ├── ai.ts            # 16v16 role-based tactical bot AI
│   ├── combat.ts        # Attacks, charge attacks, projectiles, AoE, bombs, healing, drain
│   └── simulation.ts    # Movement, collision, economy, capture, throne countdown, victory
└── ui/
    ├── hud.ts           # Storybook top bar, player card, minimap, title screen, victory overlay
    ├── overhead.ts      # Pooled DOM world-space health hearts, carry prompts, gauges
    └── styles.css       # Crisp cel-shaded medieval cartoon styling
```

## 7. Art & Camera Direction
- **Camera**: Narrow-FOV (`32°`) elevated 2.5D isometric-style perspective camera with gentle dynamic lead toward the mouse aim point, subtle hit-shake, and smooth title-screen orbit around the live Red vs. Blue battle!
- **Lighting**: Warm golden-afternoon directional sun with crisp soft PCF shadows + cool sky/bright-grass hemisphere bounce + rim highlight feel from stepped toon ramps.
- **Ink Outlines**: Back-face inverted hull meshes in warm dark charcoal-brown (`#24191e`) for authentic storybook cel-shaded readability against bright grass and water.
