# NotFatPrincess — Scribble & Smash
## Living game bible

**Revision:** 2027-01-02 • Working title: NotFatPrincess / Scribble & Smash  
**Authority:** Ryan's approved creative and gameplay decisions take precedence over earlier prototype geometry, mechanics, and this guide's proposals. This file is the single starting point for future development and review; update it whenever decisions change. The detailed design appendices and the actual source are linked below.

**Status legend:** **APPROVED** = explicit creative direction or rule; **PROTOTYPE** = demonstrably implemented in the review branch but subject to tuning; **CONCEPT** = visual/gameplay idea, not final production or balance; **OPEN** = requires decision or validation. An approved direction does not imply every number or art asset is final.

## Quick navigation
- [Creative pillars and world](#creative-pillars-and-world)
- [Anatomy, character art and customization](#anatomy-character-art-and-customization)
- [Combat, progression and controls](#combat-progression-and-controls)
- [Objectives, mounts and summons](#objectives-mounts-and-summons)
- [Map atlas and scale](#map-atlas-and-scale)
- [Hazards and environment](#hazards-and-environment)
- [Visual effects and animation](#visual-effects-and-animation)
- [Story and enemies](#story-and-enemies)
- [Production, testing and open work](#production-testing-and-open-work)
- [Design library and change log](#design-library-and-change-log)

## Creative pillars and world

**APPROVED.** A large original team-based medieval-fantasy rescue/siege brawler: cute Western storybook chibi characters in a colorful world that takes its absurd battles, cake obsession, ridiculous violence and irreverent language hilariously seriously. Strong class and fantasy race identities, exaggerated movement and expressions, constant visual comedy. The contrast is core: storybook sweetness versus comic chaos. The project should be its own world, characters, art, setting, and levels, not a reproduction of a reference game's assets. Build from the approved new concept sheets, not the old geometric prototype maps.

- **Readability before spectacle:** silhouette, faction, exact hazards, objective state and combat direction always legible at the actual camera.
- **Personality everywhere:** characters, mounts, bosses, props, environment details, reactions, barks, silly item names and defeat poses. Humor is character-driven and not aimed at real groups. Optional language, blood/splats, motion and particle settings are proposed for accessibility.
- **Teamwork:** multiple viable approaches, class complementarity, heavy carries, group moves, and strategic resources. Target 16v16 with AI fill and local/split-screen as inherited goals; multiplayer and performance are not yet production-validated.
- **World progression:** familiar meadows and castles evolve into improbable, huge seasonal, magical, sea, sky, futuristic and planetary battlefields, each with its own route-changing mechanic.

## Anatomy, character art and customization

**APPROVED:** fully 3D rigged characters with hand-drawn surface details, expressive facial animation, bold near-black variable-weight contour, strong hard cel shadows, selective scratch hatching, dramatic highlights, oversized heads, eyes/brows and hands, squat chibi proportions. Distinct fantasy race body shapes, heights and silhouettes. Stronger player outline than terrain; faction insignia is independent from skin and hairstyle, and team colors/shape cues are always recognizable.

**Five-digit gate:** one thumb and four distinct fingers on each hand of every humanoid/anthropomorphic character, including royals and rabbit characters. Verify front, rear, side, open, grip, point and attack poses; independently weighted chains and animation deformation. No fused, hidden/unverifiable, extra or missing digits pass final production. Natural animal paws/hooves/claws are creature-specific. The 11 playable reviewed class/race meshes have five visible digits per hand at rest; rig/pose testing and the royal trio still need work. See [hand audit](MEADOW_HAND_ANATOMY.md), [actual hands](MEADOW_HAND_AUDIT.jpg), [repairs](MEADOW_HAND_CORRECTIONS.jpg).

**Class roster — concept (15):** Warrior (armored blade/shield), Ninja (mobility/quick blades), Priest (support/staff), Villager, Worker, Ranger, Mage, Pirate, Barbarian, Thief, Bard, Alchemist, Jester, Royal Chef, Necromancer. Six class kits have the first prototype stats and models (Warrior, Ninja, Priest, Mage, Necromancer, Royal Chef); the other nine are not production-ready. Warrior is our benchmark; Ninja and Priest follow. Mage concept is Black and Royal Chef Puerto Rican per Ryan. These representations are not mechanically linked to skin, hair or nationality.

**Fantasy races — concept base roster:** Human, Elf (taller/slender), Dwarf (short/wide), Orc (big/powerful), Goblin (small/scrappy), Beastfolk (distinct fur/ears, initial fox base). User can customize personal skin tone, hair/fur, eye color later; race, class, faction and cosmetic identity remain separate. Every race may select every class. [Roster concept art](concepts/CLASS_ROSTER.jpg) · [Race silhouettes](concepts/FOLK_OF_THE_KINGDOM.jpg). Exact cosmetics UX, body-fit rules and non-fox beastfolk remain open.

## Combat, progression and controls

**APPROVED:** five action slots per race/class combination:
1. Standard attack (class-defining).
2. Charged standard (class-defining, stronger with appropriate commitment/counterplay).
3. Secondary (race/class variation).
4. Charged secondary (race/class variation).
5. Special (race/class signature).

Six races x fifteen classes = 90 combinations and 450 move slots, not necessarily 450 wholly unique animations. Use shared kernels and data-driven overrides for meaningful sidegrades, not mandatory race advantages. The prototype resolves race multipliers on secondary, secondary charge and special, not final bespoke designs. Full move matrix remains open. [Combat design notes](concepts/COMBAT_DESIGN.md) · [Current kit values](../src/meadow/classes.ts) · [Impact timing](../src/meadow/combatTiming.json).

**Prototype kits:** Warrior sword slash/overhead cleave, shield guard/bash, Royal Wrecking Ball; Ninja quick cut/crosscut, shadow step/smoke leap, Hundred Angry Shadows; Priest staff bonk/sanctified thump, blessing/mass blessing, Miracle of Questionable Paperwork; Mage spark/fire lance, frost burst/ice crash, Weather Complaint; Necromancer hex/grave bolts, bone buddy/committee, Undead Overtime; Royal Chef pan smack/sizzling skillet, snack break/emergency banquet, Kitchen Catastrophe. Names and numbers are tuning values; proper projectile/summon behavior is not necessarily implemented by the current move label.

**Traversal:** tap jump for hop; hold then release for charged super jump. Exaggerated crouch, charge dust, powerful launch cloud, speed lines, landing particles, weight influences mobility and jump. Basic infantry walk route to all required objectives. Ninja blink, magical portals, slow spells, nets, roots, knockback, ice/mud, traps, flight/wind, transport and other movement-control notions are design families; telegraph and preserve counterplay. [Traversal/control VFX](concepts/TRAVERSAL_VFX.md).

**Cooperation:** selected two-player paired classes and curated four-player Ultra Power Moves. Prototype pairs: Priest+Warrior Holy Wrecking Ball, Ninja+Warrior Shield-Assisted Ambush, Ninja+Priest Divine Disappearing Act; existing distinct-four-class hook Royal Catastrophe is a rehearsal, not final eligibility. Proposed expansions Warrior+Mage flaming sweep, Ninja+Necromancer shadow/skeleton attack, Barbarian+Priest blessed hammer, Chef+Alchemist cauldron, Bard+Jester sonic attack, Worker+Ranger ballista, Pirate+Mage enchanted cannon. Require clear participant eligibility, consent/input, proximity, time window, charge/resource, interruption rules, recovery/cooldown and fair escape. No unstoppable attacks or exclusive required combinations. Final names, conditions and balancing open.

## Objectives, mounts and summons

**APPROVED concept direction:** royal rescue mode and alternatives. Four adult royals: Princess exuberant cake enthusiast, Prince vain and spoiled, King pompous bearded grandstander, Queen sharp matriarch. Five growth stages T0–T4 concept, final T4 absurdly wide and massive. All variants initially share objective rules so they are not unequal faction advantages. Additional mass slows hauling/jump; team carries enhance cooperation; exact capacities, stages, escort/mounted rules and growth balance open. T4 Princess 3D static preview integrated; Prince/King/Queen hold for anatomical and rig QA. [Royal review](MEADOW_ROYAL_MODEL_REVIEW.jpg).

**Royal Heist:** divisible gold bundles, growing vault hoards become heavier; small bags faster but require more trips, sacks/chests/mega piles invite multiple carriers and risk. Need atomic value conservation, claim/drop/split/merge/delivery, separate objective gold from wood/ore, disconnect protection, contested ownership and load rules. Royal variants and simultaneous gold+royal modes remain proposals, not implemented match modes.

**Mounts — concept art:** pony, war boar, hover bike, battle llama, giant chicken, battle tortoise, giant frog, royal goose, baby dragon. Four-rider/large transport concepts; alternate handling, stamina, charge/buck/dismount, saddle positions and carry restrictions TBD. [Royal rides board](concepts/ROYAL_RIDES.jpg).

**Summons/large creature and vehicle candidates:** cake golem, frost yeti, siege mech, royal titan, fire dragon, thunder cloud, UFO abductor, pirate airship, giant rubber duck, stampede boar, disco golem, mega chicken. Some lend themselves to siege/transport instead of player summons, and some to neutral boss/hazard roles; classifications and capacities are not locked. Proposed Necromancer skeletons, imps, slimes, ghosts and racial variants. Bound leashes, readable team markers, cooldown/control/cost, summon/dismiss/command VFX; don't bypass mandatory defenses. [Absolute Chaos concept art](concepts/ABSOLUTE_CHAOS.jpg) · [Objectives and bosses spec](concepts/OBJECTIVES_AND_BOSSES.md).

## Map atlas and scale

**APPROVED:** use the new concept atlas (not old levels); maps should feel expansive while offering multiple relevant routes, forward rally positions, reasonable reinforcement travel and multiple squad fights. Larger levels should not be barren walks. Infantry must reach every mandatory objective; one permanent route must allow the largest royal rescue, escort and intended mount. Fairness by travel time and opportunity, not exact decorative symmetry. **Playtest feedback, January 2:** Ryan is happy with the size/scale of the current Meadow and Harvest playtests and the direction of the art. Preserve these footprints as our working benchmarks; do not shrink or enlarge them without a gameplay reason and review. Individual asset density, travel pacing and final art remain iterative. Proposed scale below is *relative walkable area*, not a production-engine setting; verify via actual travel and 16v16.

| ID | Arena | Relative area proposal | Signature mechanic |
|---|---|---:|---|
| meadow | Meadow River — The Great Cake War | 1.0x | Woodland bridge, Great Bridge/plaza, ford |
| canyon | Twin-Mesa Rift — High Ground, Low Blows | 1.4x | Elevation, breakable shortcuts |
| frost | Glacier Lock — Ice to Meat You | 1.4x | Timed lock bridges; fixed causeways |
| sakura | Pagoda Spiral — Roofless and Reckless | 1.6x | Rooftops and bell-operated lift |
| swamp | Sunken Causeway — Get Out of My Swamp | 1.7x | Drainage pumps, frog travel |
| autumn | Harvest Keep — The Great Pumpkin Panic | 1.8x | Orchard lanes, traveling cake wagon |
| jungle | Ziggurat Gorge — Raiders of the Lost Cake | 2.0x | Rotating temple, canopy routes |
| twilight | Eclipse Sanctum — The Dark Side of the Spoon | 2.1x | Predictably rerouting portals |
| coral | Shipwreck Cove — Plunder and Thunder | 2.7x | Mobile pirate ship, tidal paths |
| volcano | Caldera Crucible — A Little Overdone | 2.2x | Local eruptions, cooled lava shortcuts |
| cloud | Aether Archipelago — Sky's the Limit | 3.0x | Floating islands, wind lanes, airships |
| mushroom | Spore Hollow — A Bad Trip | 1.8x | Bouncing caps, fairy hops, decoys |
| royal | Canal Town — Royal Rush Hour | 2.8x | City canals, moving parade crossing |
| cyber | Neon Hex Matrix — Ctrl Alt Defeat | 3.1x | Relay-controlled bridges/barriers |
| mars | Ares Crater — One Small Step for Cake | 3.8x | Low gravity, rovers, meteors |

[Full level atlas](concepts/LEVEL_ATLAS.md) contains each detailed map brief, transport mechanics, topology, jokes and testing requirements. **Meadow — PROTOTYPE, art direction accepted:** enlarged 100.8 x 61.6 Warrior-height-unit bounds; three crossings, blue/red castles, outposts, lumber/ore, landmarks, selected destruction; [overview and mechanics](MEADOW_DESIGN.md), [round 2 actual screenshots](MEADOW_ROUND2_RUNTIME.jpg).
**Harvest — PROTOTYPE review separate from match:** diagonal keeps, wide permanent oval ring, central fairground and cake wagon, orchard lanes, field crops, six breakable barriers, pumpkin warning/event; [original concept](concepts/HARVEST_ORIGINAL.jpg) · [fresh art target](concepts/HARVEST_ART_TARGET.jpg) · [Harvest study details](HARVEST_DESIGN.md).

## Hazards and environment

**APPROVED rules (hard constraints):**
- Only affected players see hostile attack warnings, evaluated by actual hit eligibility/region and per viewport. Actual enemies, structures and visible projectiles are not invisible to other players. Environmental and siege damage may hit allies; ordinary player attacks do not.
- Hybrid warning graphic: exact damage geometry, readable boundary, timing/shape/pattern plus comic ink marks and audio; avoid color-only distinction. Do not show hostile visual warnings for benign effects or decorative motions. Neutral and beneficial markers are different.
- Selected gameplay-changing structures only (gates, bridges, relevant hedges/fences etc.). Update collision, routing, repair state; cosmetic rubble fades unless intentionally solid. Always retain a viable route and prevent spawn exposure or entrapment.
- Balance resource access, castle stations, dungeons/home delivery, stables and neutral outposts; broad summon arenas with space for duo/Ultra. Test moving-platform and portal disembark/arrival, no rescue bypass.
- World prop language: hand-painted rock, mortar, timber, crooked roofs, heraldry, fences, food stalls, hat machines, cake stands, fountains, logs/ore, gold/wood/cake, dynamic wagons, torches, giant comic scenery; environment outlines lighter than character outlines.
[Approved hazard standards](concepts/HAZARD_STANDARDS.md).

## Visual effects and animation

**APPROVED visual grammar:** gritty hand-drawn uneven lines, hard lighting, selective scratch hatching, dynamic chibi silhouette. Real-time 3D attack ribbons trace the actual blade tip from a sharp point of origination to a progressively broader sweep. Explicit thick/variable near-black contour, layered saturated hue bands, crisp luminous cutting edge, broken ink tails and distinct particles. Avoid flat camera-facing crescents, full-screen bloom and unnecessary haze. Only actual sweep path determines geometry; combat impact/collision remains simulation-authoritative. Standard smaller, charged broader, specials/duo exceptional, four-player Ultra most intense. Hammer/staff/axe use their own trajectory/impact rather than reskinning a sword.

| Family | Signature |
|---|---|
| Neutral steel | Silver/ivory edge, blue-black scratch, sharp sliver sparks |
| Power | Ruby/coral pressure bands, warm core, torn ink |
| Fire | Hot cream, amber, torn flame tongues and embers |
| Ice | Cyan-white edge, navy facets, crystalline shards |
| Electricity | Violet-blue forks and jagged sparks |
| Void/evil magic | Dark violet/black torn brush, magenta wisps |
| Wind | Mint/green swept streamers and curved streaks |
| Holy/healing | Gold/ivory radiance and green/mint restorative symbols, not a hostile warning |
| Water/earth/dirt/poison/laser | Readable splash, angular stones, dust, status-specific toxic shapes, crisp beam with actual attack volume |

**More VFX families:** anticipation and charge, weapon clash, guard/parry/counter, interruption, elemental strikes and projectiles, explosions, dust, hop vs super jump, landing, teleport/portal, slowing, nets/control, impacts, hit/KO/revive/respawn, cosmetic splats/blood, mount and summon, objective carry/feast/growth, boss phases and team-up. Comic pop lettering, stars, eye bulge, sweat, tooth/denture gag, flattened silhouette, rage steam, curses, panic, fart clouds, topple and victory dance. Animation poses must retain equipment grips, five digits, class/target readability. Reduced motion caps redundant effects but never removes hazard/status meaning. 
[Combat VFX guide](concepts/COMBAT_VFX.md) · [Traversal and control](concepts/TRAVERSAL_VFX.md) · [78-effect chaos guide](concepts/CHAOS_VFX.md) · [Slash concept board](MEADOW_SLASH_STYLE_CONCEPT.jpg) · [Slash lab spec](MEADOW_SLASH_ART_DIRECTION.md).

## Story and enemies

**CONCEPT, not locked canon:** *The War of the Feastbreakers*. An annual royal feast is interrupted by villains who seize hostages and inadvertently awaken an enormous banquet mimic. Solo or up to four co-op campaign serves as learning path for traversal, class utility, objective rescues, duos/ultras and evolving terrain. Teach counters via readable patterns and optional group rewards, not rigid race/class requirements; dialogue irreverent, entrances/defeats absurd.

**Six story bosses:** Sir Loin (pompous platter knight, armor/charges), Mother Meringue (pastry witch/dough familiar), Duchess of Debt (vault walker and treasure), Grand Inquisibun (irate rabbit judge, carrot gavel; five digits), Clockwork Jester (marionette switches/platform changes), Banquet Beast (sentient feast table, transformations). All need proper phase design, solo alternative counterplay and art.

**Neutral battlefield monsters:** Honkzilla (Meadow goose, sonic knockback), Bogfather (swamp frog, tongue grapple), Pumpkinstein (Harvest, rolls/hedge chaos), Gravel Gobbler (canyon, stone armor), Captain Inkbeard (shipwreck kraken, ink), Lava Loaf (volcanic salamander, fire), Big Morel (fungal decoys), Unit 404 (route-disruption machine), Moon Moo (alien cow, low gravity). Temporary contestable powers or environmental obstacles, no required PvE to win. Distinct telegraphs and bounded behavior; participation-based claim, duration and ownership still open. [Full story, objectives, encounters](concepts/OBJECTIVES_AND_BOSSES.md).

## Production, testing and open work

**Current review branch:** `meadow-river-vertical-slice`; original main not replaced. Three.js / TypeScript / Vite. Run repository dev server and open `review.html` for a unified playtest menu, or `meadow.html`, `harvest.html`, `slash-review.html`, `royal-review.html`. Meadow is the playable test slice; Harvest is separate art/traversal rehearsal, not full match; slash lab is standalone. Backdrop, render quality, scale and camera benchmarks are experiments, not final art. Meshy benchmarks plus locally authored equipment/hand corrections, hand-textured toon/ink shader and procedural environment forms. Validate source licenses/rights and generated asset anatomy before import; use original work. [Warrior and roster review](MEADOW_CHARACTER_REFINEMENT.md).

**Acceptance gates**
1. Five-digit geometry and rig verified both sides and in animated contact; correct modular weapon/shield grips; unique silhouettes and readable team identity.
2. Concept-to-3D art close-up and actual game-scale comparison; no decorative collision mismatch; performant material/outline strategy, stable fps on target devices.
3. Traversal/charge, hazard eligibility, selected destruction, permanent routes, royal hauling, cargo size and collision, fair objective access and score.
4. Confirm actor timing vs VFX; test color-vision, reduced-motion, split-screen and user-customization UX.
5. Actual 1/8/16/32-player hardware, bot/network and split-screen checks; 32-player benchmark explicitly deferred by Ryan. Do not claim performance validated from a software renderer. Test animation, occlusion, draw calls, mesh/particle overdraw, frame-time, latency and route parity.

**Open:** complete royal hands and rigs; improve facial expression rigs and gameplay-scale animations (not just surface morphs); finish visual weapon trails and particles across all weapons/classes/elemental mechanics; continue Harvest art vs concept while preserving accepted map footprint; tune travel only with playtest evidence; production castle/barn/wagon/foliage assets; moving claim rules and Pumpkinstein integration; full race/class 450-slot table, curated pairs/Ultra; mounted/summon/treasury/story systems; control/gamepad, network and target hardware; approved story beats, character names/dialogue and title.

### Next review rounds — animation and living world

**APPROVED direction:** prioritize additional visual and animation refinement, especially walking, running, sprinting and doors/gates opening and closing. The existing playtest is positively received. Preserve the accepted map scales, art direction and core gameplay while refining feel.

**Proposed implementation order (not yet implemented):**
1. Warrior locomotion benchmark: distinct idle, walk, run, sprint, acceleration/deceleration, start/stop, direction changes, foot planting, weapon/shield stability, tap/charged jump, landing and recovery. Tune actual displacement against animation speed; blend states rather than snapping. Sprint controls, stamina and combat restrictions remain design proposals.
2. Living castle and world props: synchronized visible gate/door states (closed, opening, open, closing, damaged/destroyed), anticipation, hinges/portcullis, audibly readable movement, collision changes at actual clearance, no crushing/trapping; wagon wheels, banners, water, trees and interactive stations. Test player/AI, carried royalty and obstacle clearance.
3. Combat and reaction animation: weight, anticipation, recovery, hit-stop, directional flinches, blocking, knockback, comic KO and recovery, spell casting and element-specific trail timing. Keep approved near-black contours and five-finger anatomy. Reduced motion continues to preserve gameplay information.
4. Apply movement benchmark to Ninja/Priest, then remaining classes/races with individually distinguishable gait, silhouette, size and gear. Add visual art polish and environment interactions incrementally, using Meadow and Harvest as contrasting benchmarks.
5. Progression toward full Harvest objective match, mounts/summons and additional maps after foundational motion and interaction quality is accepted. Keep a playable build at each review milestone. Large-player hardware performance pass remains deferred.

## Design library and change log

When changing the game, update this file in the same commit, label decision status, date changes, record new concept art/feature flags/test results in linked appendices. Do not silently overwrite approved rules. New numbers default to provisional. Older concept docs intentionally preserve historical status; current bible and verified code are authoritative for latest builds.

| Revision | Change |
|---|---|
| 2027-01-01 | Storybook Brawlers evolved to Scribble & Smash: gritty weighted contours, harder lights/shadows, large hands/brows and cute/absurd contrast; original roster, mounts, summons, 15 maps and enemy concepts. |
| 2027-01-02 | Confirmed hazard/friendly-fire/destruction/anatomy rules; 3D Warrior benchmark; expanded Meadow, initial race/class systems, expressive poses, destructible props, royalty art and hand QA. |
| 2027-01-02 | Approved original weapon-ribbon concept; eight style lab. Refined sharp point-to-broad sweep, near-black stroke, torn ink and particles; Harvest study established. Living bible created. |
| 2027-01-02 | Harvest round 3 adds painted cobbles, ground layering, orchard crops/trees, stronger silhouette and rocky woodland perimeter; playable review menu added. Collision geometry and Meadow gameplay unchanged. |
| 2027-01-02 | Ryan reviewed the playable build and accepted current level scale/size and overall art direction. Future passes prioritize character locomotion, sprinting, animated gates and doors, and environmental animation. |

Authoritative reference index:
- [Level atlas](concepts/LEVEL_ATLAS.md), [combat design notes](concepts/COMBAT_DESIGN.md), [objectives and bosses](concepts/OBJECTIVES_AND_BOSSES.md), [approved hazard standards](concepts/HAZARD_STANDARDS.md).
- [Combat VFX art direction](concepts/COMBAT_VFX.md), [traversal/control VFX](concepts/TRAVERSAL_VFX.md), [chaos/defense/death/mounts/boss VFX](concepts/CHAOS_VFX.md).
- [Meadow design](MEADOW_DESIGN.md), [Meadow art round 2](MEADOW_ROUND2_ART_AND_GAMEPLAY.md), [anatomy acceptance](MEADOW_HAND_ANATOMY.md), [slash direction](MEADOW_SLASH_ART_DIRECTION.md), [Harvest design](HARVEST_DESIGN.md).
