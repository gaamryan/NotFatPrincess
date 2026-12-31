# Sounds, Music, Dialogue, Animations & Secrets Reference

A complete guide to every audio cue, player action yell, funny KO status message, facial expression, animation cycle, power-up, future map, and boss summon in **Royal Cake Rescue**.

## 1. 4-Voice Procedural Medieval Soundtrack (`src/engine/audio.ts`)
- **Voice 1 — Lead Flute / Recorder:** Bright 32-step melodic phrase; shifts tone slightly sharper when a princess is carried or a throne countdown ticks.
- **Voice 2 — Harmony Countermelody:** Third-above oboe/harp harmony entering on alternating phrases and during intense chases.
- **Voice 3 — Plucked Lute Bass:** Warm rhythmic arpeggiated root/fifth chords.
- **Voice 4 — Frame Drum & Tambourine:** Punchy low-end pulse with off-beat tambourine shake (speeds up from `210ms` → `175ms` per step during princess alarms!).
- **Per-Map Transposition:** Every map transposes the musical root (`0.80×` on *Obsidian Caldera* up to `1.18×` on *Sky Citadel*).
- **Auto-Unlock:** Unlocks automatically on the first click, tap, or keypress anywhere in the window. Mute toggle: **`M`** or top-right speaker icon.

## 2. Sound Effects Catalog
| Event / Action | Method | Description |
|----------------|--------|-------------|
| Sword / Hammer Swing | `swordSwing(heavy)` | Crisp descending whoosh (deeper when charged) |
| Combat Hit / Pop | `hit(heavy)` | Snappy square-wave thump + harmonic cartoon pop |
| Rapid Combo Hit | `comboHit(n)` | Rising semitone chime scaled by hit-combo streak |
| Shield Block | `shieldBlock()` | Bright metallic clang + ring overtone |
| Bow / Volley Shot | `bowShoot(power)` | Elastic string twang |
| Fireball Cast | `fireball()` | Low crackling sawtooth flare |
| Ice Shards / Nova | `iceCast()` | High crystalline chime sparkle |
| Bomb / Boulder Boom | `boom()` | Deep cartoon detonation bass drop |
| Healing Pulse | `heal()` | Warm ascending major chime |
| Health Drain | `drain()` | Descending siphon buzz |
| Wood Chop | `chopWood()` | Hollow woody knock |
| Ore Mine | `mineOre()` | Bright pickaxe metallic clink |
| Hat Swap | `hatPop()` | Bouncy ascending pop |
| Cake Nom | `cakeNom()` | Three-bite playful munch arpeggio |
| Upgrade / Outpost Capture | `upgradeFanfare()` | Ascending 4-note brass/triangle fanfare |
| Princess Alarm | `alarm()` | Twin urgent royal horn pulse |
| Slapstick KO | `splatKO()` | Descending cartoon splat + pop |
| Trap Snap | `trapSnap()` | Sharp metallic jaw snap + crunch |
| Catapult Launch | `catapultFire()` | Creaking launch whoosh + thud |
| Warrior Warcry `[F]` | `warcry()` | Roaring twin sawtooth horn blast |
| Mage Chicken Poof `[F]` | `chickenCluck()` | Three-syllable goofy cluck! |
| Villager Dash `[F]` | `dashWhoosh()` | Fast rising wind zip |
| Worker Repair Wave `[F]` | `repairWave()` | Bright 3-chord tinker chime |
| Priest Sanctuary `[F]` | `sanctuaryChime()` | Shimmering 5-note halo arpeggio |
| Power-Up Pickup | `pickupPowerup()` | Sparkling 5-note jackpot run |
| Boss / Golem Summon | `summonHorn()` | Deep epic war horn triad |
| UFO Hum / Laser | `ufoHum()` | Wobbling retro sci-fi saucer sweep |
| Player Action Shout | `playerShout(pitch)` | Subtle pitched cartoon exclamation (player-only, cooldown-gated!) |
| Victory / Defeat | `victoryFanfare(won)` | Celebratory major run or comical descending trombone |

## 3. Player-Focused Action Dialogue (`src/game/dialogue.ts`)
Only **active local players** trigger frequent action yells (with a `~2.6–2.8s` cooldown) so the battlefield stays lively and hilarious without turning into a wall of noise!
- **Chopping Trees:** *"Timber!! 🪵"*, *"Take THAT, oak!"*, *"Chop chop!"*, *"Sorry, Mr. Tree!"*, *"Lumberjack energy!"*, etc.
- **Mining Ore:** *"Shiny rock! 💎"*, *"Clink clink!"*, *"Ooh, sparkly!"*, *"Upgrades, baby!"*, etc.
- **Firing Catapult:** *"FIRE IN THE HOLE! 🪨"*, *"Special delivery!"*, *"YEET the boulder!"*, *"Express rock mail!"*, etc.
- **Feeding / Eating Cake:** *"NOM NOM NOM! 🍰"*, *"Ooh, strawberry!"*, *"My royal corset!"*, *"Second breakfast!"*, etc.
- **Carrying Heavy Princess:** *"She's heavy!!"*, *"Who fed her?!"*, *"MY BACK!!"*, *"Lift with the knees!"*, etc.
- **Funny Kill-Feed Statuses (28+ variations):** *"went splat!"*, *"went REALLY splat!"*, *"is flat as a pancake!"*, *"was folded like laundry!"*, *"became modern art!"*, *"forgot how shields work!"*, *"got turned into confetti!"*, *"was bonked into orbit!"*, *"needs a very tiny band-aid!"*, *"achieved horizontal mode!"*, *"discovered gravity!"*, etc.

## 4. Character Emotions & Animations
- **8 Dynamic Facial Expressions (`src/engine/faces.ts`):** `neutral`, `happy`, `angry`, `hurt`, `scared`, `eating`, `ko`, `smug` — extra-bold `256×256` textures tilted upward (`-0.18 rad`) for instant overhead clarity.
- **True Displacement Walk/Run Cycle (`src/main.ts`):** Wide leg stride (`±1.15 rad`), arm pump (`±0.88 rad`), forward run lean (`0.22 rad`), side-to-side waddle, vertical scamper hop, head bob, and whipping capes.
- **Multi-Phase Action Animations:** Melee anticipation → slam → follow-through, 360° Warrior spin, Ranger bow recoil, Mage/Priest staff raise, slapstick airborne tumble, frantic waving princess arms, and chicken-polymorph rapid hopping!

## 5. Secrets, Power-Ups, Future Maps & Summonable Bosses
- **Power-Ups & Secrets:**
  - ⚡ **Speed Boots** — +48% sprint speed for `8s`
  - 🛡️ **Golden Shield** — invulnerability aura for `6s`
  - 💥 **Fury Buff** — heals `+45 HP` + fury burst for `8s`
  - 🍰 **Golden Secret Cake** — feeds the enemy princess **`+2` Weight Tiers** instantly!
  - 🔮 **Relic Orbs (`3/3` Summon!)** — Collecting 3 Relic Orbs unleashes a **Team Boss**:
    - On classic/fantasy maps: **Giant Rampaging Cake Golem** (`420 HP`, smashes enemies with shockwaves!)
    - On future sci-fi maps (**Neon Cyberia** & **Starbase Mars**): **Hovering Cel-Shaded UFO Abductor** (circles overhead beaming enemies sky-high with `"BEAM ME UP?! 🛸"`!)
- **15 Total Selectable Maps:** Includes 2 new futuristic levels: **🛸 Neon Cyberia** and **🚀 Starbase Mars**.
