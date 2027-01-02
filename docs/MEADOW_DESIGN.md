# Meadow River — The Great Cake War
## First playable level and gameplay vertical slice

**Decision from Ryan:** discard the old levels as desired design targets. Our new Scribble & Smash level concept sheets are authoritative artistic goals; existing engine code can be reused where helpful, not inherited designs or geometry.

Use our approved Meadow River sheet: opposing blue and red castle compounds (throne, dungeon, gate, class station and stable), woodland footbridge, central Great Bridge/neutral summon plaza, ford/boar crossing, west and east outposts, lumber groves, ore, windmill, bakery, crooked wood and oversized comic props. Original illustrations are the destination; this blockout is the layout for testing, not final art.

## Spatial plan
- Three crossing routes connect both bases. Great Bridge is wide and always available; woodland is narrow with breaking/rebuilding bridge and longer walking detour; ford stays passable slowly even when woodland bridge collapses.
- Symmetrical travel-time and resource availability; asymmetric decorative silhouettes (windmill/bakery) without competitive advantage. Avoid camera occlusion at gates; use roof fade/cutaway.
- Coordinate layout in accompanying JSON is a proposed starting point in default-Warrior-height units, not calibrated engine units.
- Outposts create temporary safe staging points, not hard spawn locks or uncontestable choke points. Keep alternate lanes reachable regardless of hazards/destruction.
- Cliffs, rocks, bridges, props and ground marks use readable boundary shapes + hand-drawn details; environmental outline weaker than character ink.

## Gameplay systems: test and grow, don't inherit old mechanics
| System | First vertical slice | Full direction |
|---|---|---|
| Standard, charged, secondary, secondary charge, special | Warrior standard slash, charged cleave, shield block/bump; temporary special hook | Data-driven class move definitions; race adjusts secondary, charged secondary and special deliberately rather than changing all buttons |
| Jump | tap normal jump; hold/release super jump with charge cap, visible anticipation, dust burst; no required charge-only objective path | race/class-specific mobility variations can trade reach, momentum or cooldown, respect universal traversal fallback |
| Carry | royal weight modifies run, turning and jump; a heavy carrier needs escorts | prince, queen, king, gold pile and small gold bags; splitting gold increases trips but improves speed; load caps avoid inescapable states |
| Team-ups | pair and quartet event hooks in schema, disabled until individual action balance is stable | explicit 2-player paired classes and 4-player ultra triggers; formation/time windows, clear consent/input, fair interruption, avoid unavoidable combo chains |
| Siege/destruction | destructible gates and woodland footbridge; Great Bridge and ford remain passable | selected structural states affect route planning; cosmetics may break without blocking navigation |
| Hazard readability | precise boundary for affected players only, hand-drawn warning marks; environment/siege friendly fire only | consistent hazard indicators, attack ownership and affected-player filter throughout |
| Summon/monster systems | neutral plaza reserved, boar hazard scripted later | contested summon power, optional monster events and map obstacles; no required PvE kill to gain access to core objectives |
| Races and classes | one Warrior benchmark first, expose race/class IDs in character config | distinct race shapes/heights and class tools, combinations alter secondary/special moves; map all move families and paired/ultra combos later |

## Core loop and first game build
1. **Blockout + character sandbox:** load equipped Warrior with shared skeleton, guard, walk/run, Three.js shader. Test collision capsule independent of art, camera visibility, shadows and terrain. Basic input and AI dummy.
2. **Playable crossing:** ordinary jump and charged jump physics, charge visual feedback, route navigation, shield/sword standard attack/block with hit detection and hit reactions. Verify gap/ledge distances and camera readability. Avoid implementing damage via rendered weapon geometry directly — use validated gameplay volumes/timing.
3. **Royal objective:** capture/rescue and carry, weight tiers and escort behavior, respawn loop, base gates and destructible woodland bridge. Balance at 1v1 and 2v2, then AI 8/16/32, split screen. Test both sides' travel and fail states.
4. **Class/race expansion:** Ninja and Priest, data-driven race/class IDs, secondary and special variants, charged secondary, then paired and four-player ultra moves. Add race silhouettes once animation retargeting and scale validated.
5. **World finishing:** stylized ground and stone materials, river with readable flow, trees, towers, gates, bakery, windmill, lumber and ore rewards, victory/KO humor, environmental VFX, then boar and summon systems. Do not invest in all maps until this one works.
6. **Compile and test:** create a separate development branch or local working tree in Antigravity, maintain prototype as fallback; use repo's Vite/TypeScript build command, run dev server, resolve shader compilation/asset loading, test keyboard/controller and split-screen; log frame times/draws, queue issues. Only merge after human review.

## Acceptance gates
- World resembles the concept at actual gameplay camera view, with readable route and team identity and no distracting silhouettes.
- At least one stable attack/defense loop and one royal objective match playable with bots. Normal and charged jump clearly different visually and physically. No charged jump is required for heavy objective carrier to finish.
- Combat / hazard indicators affected-player only; character attacks no friendly fire, environmental and siege only friendly fire.
- Equipment stays attached and grips deform plausibly in movement; no display of fused digits or mismatched team cues. Verify true swing/block contact and no weapon-through-body before marking production approved.
- Validate camera, draw calls, visible actor count and frame time at 1, 8, 16 and 32 actors; measure screen-space ink cost, not assume FPS from triangle count. Maintain separate fallback material.
- No paid model generation, repo mutation or actual game compile by this planning deliverable. First task is to load the packaged asset and implement the blockout using the JSON layout as proposal.

**Decisions still open:** exact map scale, jump heights and charging duration, royal weight tiers, damage/cooldowns, respawn cadence, siege rules and objective duration. Tune by testing rather than lock arbitrary values.
