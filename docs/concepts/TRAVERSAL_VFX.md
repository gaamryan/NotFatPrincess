# NotFatPrincess — Traversal & Control VFX
## Scribble & Smash visual guide, companion to Combat VFX & Art Direction

Four new visual exploration boards: **Jump & Super Jump**, **Spatial Magic**, **Crowd Control**, and **Ground & Traversal**. All are concept references rather than final textures, animations, ability specs or game code.

### Movement language
Keep player outlines and team markings readable at the actual gameplay camera distance. Make acceleration, direction, height, ability readiness and landing behavior legible using silhouettes, motion lines, ground shadows, dust and brief marks. Use the same five-digit hand standard for all humanoid and anthropomorphic characters.

| Move | Anticipation | Active | Resolve |
|---|---|---|---|
| Jump | Brief crouch/squash | Short lift strokes, low dust | Small puffs, soft squash, recovery |
| Super jump | Deeper crouch, inward spiral dust, visible fill/ring | Large outward cloud, vertical speed lines, higher arc, short afterimages | Larger non-damaging dust ring; stable ground shadow |
| Slam | Ground target warning and distinct downward charge | Fast downward streaks | Actual damaging radius, impact burst, cracks if appropriate |
| Double jump | Brief compressed midair pose | Small midair burst or soft cloud | Normal landing |
| Air dash | Directional lean | Clean lateral trail and one or two short ghosts | Tiny flare |
| Bounce pad | Visible spring/mushroom squash | Expanding spring coils and directional loft | Ordinary landing unless hazardous |
| Wind lift | Pale curved gusts and drifting leaves | Vertical lift arrows, steady ascent | Gentle fade |
| Grapple | Distinct anchor and launched rope | Taut visible tether, curved travel | Rope release and recoil |
| Wall kick | Foot against wall | Diagonal strokes, localized dust | Ordinary landing |
| Mount jump | Mount crouches, rider leans | Larger trail tied to mount mass | Mount-specific footprints |
| Fall / splat | Visible falling shadow and streaks | Cartoon squash | Stars, short puff, recovery if appropriate |

**Correction to jump concept board:** it displays a red landing target and fractured ground in the heavy landing example. These belong to a damaging slam only. Non-damaging super jumps use a neutral dashed landing marker when needed, no threat-red fill and no damage-implying ground cracks. Charge rings and ground warning effects should never compete with the team ID.

### Spatial magic
- **Teleport:** purple angular inward diamonds at origin, brief clean disappearance, matching outward burst at destination; no intervening movement trail.
- **Portal:** persistent matching rune motifs and entry/exit identifiers; ring opens, stable interior, ripples on transit, closes. Show one-way direction if relevant. Distinguish active from inactive portals.
- **Phase step:** translucent ghost silhouette with short directional streak passing through an allowed obstruction. Re-solidify clearly. Do not imply passage through terrain where gameplay does not permit it.
- **Recall:** growing gold/white rings, upward light column, clear channel progress and dissolve; interrupt with a collapsing ring if canceled.
- **Shadow step:** dark shadow puddle, compact inward swirl and distant re-emergence under distinct silhouette.
- **Dimensional swap:** paired matching spirals and distinct endpoint cues. Telegraph sufficiently when used against opponents.
- **Wormhole:** indigo distorted rings, inward debris; distinguish gravity pull zones from transit entrances.
- **Summon:** ground rune and anticipation, readable creature emergence, dissipating smoke; use summoner/team identification.
- Portal redirection of projectiles, tactical ally transport, and objective transit are gameplay proposals, not approved rules. Balance carrying and escape limits to prevent trivial objective captures.

### Crowd control and status design
Show the effect's cause when helpful and a short recognizable status icon. Keep feet/weapon/hands visible whenever those can still act. A status animation should communicate actual permissions and not invent a restriction.

| Effect | Shape/cue | Readability |
|---|---|---|
| Slow | Heavy blue ankle trails and hourglass | Distinguish from rooted/frozen |
| Haste | Upward chevrons and short foot streaks | Do not confuse with charge readiness |
| Net | Open rope lattice, weighted anchors | Visible trapped player; escape cue |
| Root | Vines around feet | Arms free when attacks remain available |
| Stun | Orbiting stars, stagger | State ends with stars fading |
| Silence | Crossed speech bubble | Physical attacks still readable |
| Knockback | Directional impact and tumbling | Clear source and actual direction |
| Pull | Inward arrows toward focal point | Mark hazard center where relevant |
| Tether | Thin taut link, readable endpoints | Link disappears at break/range limit |
| Freeze | Jagged ice casing | Show duration or break when useful |
| Fear | Panic pose, sweat and retreat cue | Distinguish from voluntary run |
| Confusion | Question marks, dizzy spiral | Avoid misleading direction indicators |
| Taunt | Angry mark and source-direction cue | Distinct from fear |
| Disarm | Weapon pop/spin, crossed weapon icon | Restore cue |
| Armor break | Cracked crest and small fragments | Avoid unnecessary persistent debris |
| Invulnerability | Distinct double contour, stable shimmer | Do not use constant flashes |
| Sleep | Drooping pose, Z symbols | Wake cue |
| Reveal / detect | Brief eye icon, visible outline | Preserve team marking |
| Cleanse | Outward sweep and removed status glyph | Distinguish from healing and shield |
| Anti-heal | Crossed healing icon | Must not appear to be healing |
| Vulnerability | Broken outline or exposed target glyph | Keep threat distinct from team ID |

### Ground interaction & level identity
Use surface-dependent particles and decals wherever practical:
- Mud: thick sticky splat, short footprints and heavy steps.
- Snow: fluffy compressed powder, snow tracks and small ice flecks.
- Water: rounded splashes, scalloped ripples and wet footprints.
- Ice: long tapering curved skid marks; exaggerated off-balance posture.
- Sand: gritty low fan and scuffed tracks.
- Lava: wispy heat, clear boundary and non-obscuring embers. Hazard decal indicates actual damaging region.
- Bounce pad and wind lift: visibly different trajectories and launch motifs.
- Heavy carry: straining faces, sweat, tiny low foot clouds, leaning posture; additional carriers visibly reduce load where gameplay specifies. Gold bag particles should convey value/weight.
- Optional extra level reactions: ash, falling leaves, swamp bubbles, moving-platform sparks, loose floor tiles, broken pots, crumbling stone and dripping slime.

### Further concept directions
1. Objective states: pick-up, dropped/recoverable, secured, loaded weight tiers, assist carry, extraction zone, royal growth stages. Gold spill/change in pile size visually reflects gameplay.
2. Defensive events: shield active/near breaking/broken, perfect parry, guard break, dodge invulnerability, cleanse, revive, respawn.
3. Weapon/prop state: charge progress, cooldown ready, reload, weapon pickup, crafting, build/repair, destructible structure collapse.
4. Social comedy: emotes, laugh, rage, embarrassment, swear-symbol comic balloons, celebration confetti, royal tantrums. Keep text and symbols optional and outside critical fight information.
5. Boss states: incoming attack telegraphs, phase change, exposed weak point, temporary power reward, entry/exit/disappearance.
6. Summon/ride lifecycle: spawn, command, aggro, mount/dismount, sprint, stamina warning and dismissal.
7. Team synergy: paired-class linking motifs, four-player Ultra ready/commit/finish, readable interrupted or failed charge.

### Implementation and accessibility
- Author reusable sprite sheets, decals, meshes, trails and icons rather than displaying the entire concept boards in game.
- Pool short-lived particles and props, batch atlases where possible. Cap afterimages and debris, and scale particle budgets with distance and crowding.
- Separate gameplay state/physics from particles. VFX follows authoritative movement, actual collision, attack geometry, statuses and objective state. No particle determines hits.
- Match telegraph shape and timing to actual effect; distinguish allied, enemy and neutral using pattern, line style, icon and color.
- Use ground shadow/marker to preserve spatial understanding during high jumps. Reduced-motion and reduced-particle modes should keep essential information.
- Reserve the largest flashes and camera shakes for exceptional actions; avoid rapid strobing. Add settings for particles, motion effects, shake, and optional cartoon blood.
- Playtest at real camera height in busy 16v16 matches, with mounts, summoned creatures, object carriers and bosses.
- Concept illustrations are not frame-accurate; actual poses, hand anatomy, silhouettes and HUD/telegraph readability require production QA. Any new moves or interactions still require mechanical design and balance testing.

