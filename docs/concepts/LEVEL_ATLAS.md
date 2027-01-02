# NotFatPrincess — Scribble & Smash level atlas
**Concept revision:** January 1, 2027. 15 maps, covering the repository's existing MapId values in MAP_ORDER. All designs are proposals for a 16v16 rescue-and-siege brawler; no gameplay source files have been changed. Use the concept art as visual direction, not as a precise navmesh or an approved level layout.

## Global art and playability rules
- Hand-inked Western chibi storybook comic: bold variable outlines, hard shadows and selective scratch hatching; players have the strongest outlines and team marking. Terrain is toned down so silhouettes read at the actual camera scale. Team heraldry is consistently blue versus red, neutral objectives cream/stone/gold. Do not treat the colors of neutral props in the art as ownership.
- Match parity by travel time and equivalent opportunity, not exact mirrored decoration. Distinguish route usability by clear geometry, signs, shape and color.
- Each faction needs a readable defensive courtyard, throne/home delivery point, dungeon/rescue objective, hat/class stations, stable, and balanced access to cake, wood, ore, outposts and summon objectives. All mandatory objectives must be reachable by ordinary infantry; at least one permanent route from either dungeon to home must accommodate the maximum-size Princess rescue party and intended escort mount.
- Keep multiple exits from bases, avoid unavoidable camping chokepoints, and make summon plazas open enough for group fights and visual effects. Maintain at least one permanent safe route even when terrain changes. Large levels need transport, forward outposts, and equivalent reinforcement travel times so action remains dense.
- Give environmental changes readable warning, duration, reset behavior, and counterplay; never trap objective carriers or force arbitrary control reversal/camera disorientation. When a route moves, allow evacuation; handle disconnects and network correction. Shape-coded symbols and audio cues should supplement color.
- Size figures below are proposed **walkable area** relative to Meadow River's baseline, not values for the existing engine's `scale` field. Test exact dimensions, speeds, time-to-contact and mount/summon radii in graybox with 32 players before finalizing.

## Roadmap / map hierarchy
| Map ID | Arena | Proposed relative walkable area | Signature mechanic |
|---|---|---:|---|
| meadow | Meadow River | 1.0x | Three river crossing types |
| canyon | Twin-Mesa Rift | 1.4x | Elevation and breakable shortcuts |
| frost | Glacier Lock | 1.4x | Timed central lock bridges and permanent causeways |
| sakura | Pagoda Spiral | 1.6x | Rooftop pathways and bell-lift bridges |
| swamp | Sunken Causeway | 1.7x | Player-operated drainage pumps and frog transport |
| autumn | Harvest Keep | 1.8x | Destructible orchard lanes and traveling cake wagon |
| jungle | Ziggurat Gorge | 2.0x | Rotating stone temple and canopy routes |
| twilight | Eclipse Sanctum | 2.1x | Predictably rerouting magical portals |
| coral | Shipwreck Cove | 2.7x | Boarding, mobile warship and tidal sandbars |
| volcano | Caldera Crucible | 2.2x | Eruption sectors and lava cooling |
| cloud | Aether Archipelago | 3.0x | Floating islands, wind lanes and air transport |
| mushroom | Spore Hollow | 1.8x | Bounce caps, fairy-ring jumps, illusion decoys |
| royal | Canal Town | 2.8x | City street grid and mobile parade crossing |
| cyber | Neon Hex Matrix | 3.1x | Relay-controlled bridge/energy-barrier network |
| mars | Ares Crater | 3.8x | Low-gravity zones, rovers and meteor warnings |

## Detailed concept briefs

### 01 Meadow River — The Great Cake War
Blue west, red east; north-south river. North woodland footbridge, wide central stone bridge with neutral summon plaza, south ford near mining. Balanced nearby neutral outposts. Infantry stealth on north route, open melee and siege at center, large escort on ford. Comedy: cake bakery, livestock, broken outhouse. Confirm central bridge is not the sole viable lane.

### 02 Twin-Mesa Rift — High Ground, Low Blows
Diagonal elevated fortresses NW/SE. Lower canyon summon basin linked by large switchback ramps; opposing high shelves give ranged players opportunities but have accessible counters and line-of-sight breaks. Breakable shortcut barriers reveal a shorter path. Neutral outposts, paired ore and lumber/resource locations. Comedy: cake mine carts and runaway boar. Ensure all ramps are bidirectional and cannot be indefinitely sealed; destructible barrier state must be synchronized.

### 03 Glacier Lock — Ice to Meat You
North and south fortresses across icy harbor. West/east permanent causeways and mid-channel neutral lighthouse plaza. Timed central lock bridges change crossing opportunity, status indicators visible at approaches. Local ice patches affect movement without disabling input. Both sides receive equivalent island access over a complete cycle. Comedy: terrified sliding soldiers, cake frozen to a stall, chicken on ice. Avoid closed-gate entrapment; show bridge solid/walkable when marked open.

### 04 Pagoda Spiral — Roofless and Reckless
Map ID sakura. Cherry-blossom island archipelago between opposing shrine fortresses. Permanent garden loop and roomy lower stone bridges connect gates; two neutral shrine islands give rally points and access to resource camps. Raised rooftops/terraces accessible by stairs, with optional agility gaps. Central ceremonial bell winch lifts an alternate route with a predictable visible state: either side can interact after a cooldown. The lower loop must remain suitable for four-carrier Princess rescues regardless of lift. Comedy: goose accidentally ringing bell, ninja vaulting eaves. Test height-related camera occlusion, rooftop fall safety and equivalent stair approach times.

### 05 Sunken Causeway — Get Out of My Swamp
Map ID swamp. Diagonal stilt hillforts linked by a fixed broad boardwalk loop. Central frog-shaped neutral summon island and swamp pockets with clearly distinguished mud vs deep water. Two neutral pump stations drain neighboring cells to reveal short-lived dry shortcuts; cooldown, warning and evacuation precede reflood. Frog mounts traverse optional marked lily-pad chains, with footpaths still reaching all objectives. Small camps on dry mounds hold lumber/ore. Comedy: enormous territorial frog, duck in a floating toilet. Test path state synchronization, mud movement and mounted objective rules. No compulsory water traversal.

### 06 Harvest Keep — The Great Pumpkin Panic
Map ID autumn. Diagonal manor forts around orchard/fairground districts. Broad permanent farm ring road; breakable fences, hedges and wheat blocks open local routes (without fully obscuring teams). Neutral harvest plaza and cake wagon follow a disclosed figure-eight track; wagons pause at contest nodes, offer cake/limited resource reward. Stampeding animals and giant pumpkin use telegraphed lanes in localized events. Balanced resource orchards and neutral outposts. Comedy: sentient pumpkin, panic-stricken livestock. Ensure wagon isn't more lucrative than primary objectives, and terrain destruction does not expose spawns.

### 07 Ziggurat Gorge — Raiders of the Lost Cake
Map ID jungle. Jade river gorge with two opposed temple fortresses; permanent broad outer riverbank trails and stone island connectors. Elevated canopy flanks and two shrine outposts overlook the center. A rotating concentric temple chamber changes selected radial connectors at scheduled or activated intervals, visible arrow state and stable exits. Neutral temple plaza supports summon fights; boulder traps have clear warnings, gaps and recovery zones. Comedy: a boulder with an angry face, cake offerings. Test rotation collisions, camera-safe canopy, equivalent paths and safe evacuation.

### 08 Eclipse Sanctum — The Dark Side of the Spoon
Map ID twilight. Ruined crystal sanctum and two opposed spire fortresses. Solid wide stone walkways and cross connectors never vanish. Center eclipse relay influences a color-AND-shape-coded local portal network, with destinations previewable at terminals and a short lockout on rerouting. Portal hops save travel time but don't bypass enemy base access, carrying rules or gate control. Neutral outposts around crystal spires. Comedy: snack-stealing ghost. Validate landing contention and cooldown, non-color-only identification, destination visibility and protection against spawn teleport abuse.

### 09 Shipwreck Cove — Plunder and Thunder
Map ID coral. Grand lagoon with opposing pirate port fortresses and connected permanent shores/docks. Island neutral outposts and resource depots. A large neutral pirate ship follows a clear route between major docks; squads can board/disembark safely or fight over limited deck cannons. Contested ship control supports transport rather than instant objective wins. Low-tide sandbars are optional, announced before flooding; permanent coastal road supports Princess escorts. Comedy: rubber duck as an enormous sea monster, absurd ship flags. Test vehicle parenting/passenger capacity, moving collision, docking, cannon warning, and safe disembark during disconnect.

### 10 Caldera Crucible — A Little Overdone
Map ID volcano. Two opposing basalt castles at crater rim; wide sheltered obsidian ring road links both. Central neutral forge arena on solid platform; multiple basalt approaches. Eruption sectors announced and localized so the whole map never becomes hazardous. Paired cooling pumps harden nearby lava into walkable shortcut slabs for a limited time followed by clear expiry cue. Resource mining camps on cooled basalt. Comedy: Chef frying breakfast on hot rock. Test cooldown parity, safe exits and fall recovery; ensure lava shortcuts never required for rescue.

### 11 Aether Archipelago — Sky's the Limit
Map ID cloud. Six or more substantial floating islands at varied heights, with opposed large fortress islands. Permanent wide marble skybridge backbone links them through combat islands and neutral central wind-crystal plaza. Side islands host resources/outposts. Moving airship platforms with safe docking and ride schedules; glide/wind currents and jump pads create optional rapid travel. Flying mounts can engage air lanes but not ignore base defense. Comedy: panicking airborne pony. Test bridges, wind-vector prediction, fallout recovery, camera elevation, ride capacity and escort restrictions. Scale should support multiple simultaneous squad fights.

### 12 Spore Hollow — A Bad Trip
Map ID mushroom. Giant fungi of different heights flank broad ground paths between rival forts. Neutral fungal altar and two fairy-ring short-hop pairs; distinct cap bounce trajectories marked with arrows and landing indicators. Optional spore clouds create visually distinct, short-lived cosmetic decoys rather than reversing controls or hiding actual teammates. Paths route around groves for escorts. Comedy: infuriated sentient fungus, ghosts pretending to be mushrooms. Test landing spaces and collision, accessibility of decoy effects, and visual clarity at match scale.

### 13 Canal Town — Royal Rush Hour
Map ID royal. Massive urban field with rival palace wards, several distinct city blocks, markets, gardens, canals and grid of permanent broad streets/bridges. Central Cake Market neutral objective, plus district outposts. Gondolas offer a transport alternative; a comically oversized royal procession float temporarily bridges a specific short canal when docked. A predictable parade route provides optional changes, never blocks every lane. Breakable stalls/alleys provide shortcuts while main avenues remain open. Comedy: furious gondolier goose and absurd royal parade. Test building occlusion, district travel times, pedestrian traffic, destructible barriers and safe embark/disembark.

### 14 Neon Hex Matrix — Ctrl Alt Defeat
Map ID cyber. Large dark indigo magic-tech citadel with asymmetric tessellated hex sectors and permanently solid diagonal backbone avenues. Blue/red tech fortresses at opposite ends; central neutral AI relay core and secondary outpost relays/resources. Captured relay temporarily pivots a local bridge tile or disables a clearly marked local energy barrier; all state transitions telegraphed and safely reversible. Directional conveyors and hoverbike lanes accelerate travel; paired teleporters connect non-base nodes with route preview. Comedy: medieval technician clueless about console, UFO. Test pathfinding graph updates and collision, portal/energy-barrier abuse, saturated neutral neon not obscuring team colors.

### 15 Ares Crater — One Small Step for Cake
Map ID mars. Vast crater with blue/red retro rocket-castle domes on opposite rims connected by permanent broad ridge road plus multiple ramps into central crater floor. Neutral crashed spacecraft summon station in a roomy landing plaza; distant mining colonies and paired outposts. Low-gravity launch zones provide higher arcs with marked landing locations. Rover convoys offer predictable transport along crater-floor roads to reduce empty travel; disallow objective bypass and maintain fixed routes for escorts. Meteor showers target localized marked zones with generous advance signals, never seal both escape routes. Comedy: astronaut llama, alien fascinated by cake. Test performance at large scale, server physics, air travel and rover capacity; use forward outposts for suitable reinforcement cadence.

## Team-up and map-scale prototyping
- Keep duo/ultra moves portable across most maps; terrain opportunities create situational benefits without requiring a particular race/class pairing.
- Provide combat plaza footprint, vertical clearance, telegraph budgets and unobstructed escape routes for 2/4-player attacks. No environmental interruption should cause irreversible objective loss.
- Graybox milestones: Meadow route timing and objective rescue; Canyon elevation; Glacier timed topology; Pagoda and Swamp mechanisms; Harvest moving objective. Reuse proven moving-platform, route-switch and telegraph systems for subsequent larger levels.
- Test 16v16 including maximum-size Princess, four-rider mounts, duo/ultra squads, large summons, bots and intermittent network latency. Measure time-to-contact, objective return travel, pathfinding correctness, resource parity, team win rates and frame time.
- Concept atlas artwork covers all maps; maps 4–6 have individual visual sheets and maps 7–15 are grouped three per atlas sheet. Expand the grouped maps into individual layout studies before asset production. Some illustrations use illustrative faction-colored neutral flags; neutral ownership should be corrected in production.

