# NotFatPrincess — Combat VFX & Motion Art Direction
## Concept pass — Scribble & Smash

### Core visual language
- Western chibi, energetic hand-drawn comic art: thick near-black outer player contours, variable interior line weight, stark cel shading, rough scratch hatching, selective halftone texture.
- Oversized expressive eyes, eyebrows, hands and heads; every humanoid hand has five digits (four fingers plus thumb), including royal characters and anthropomorphic rabbits. Concealed digits must be anatomically consistent. Check final models and poses individually. Corrected concept sheets are references, not proof that every legacy illustration is corrected.
- Cute, readable characters contrasted with outrageous slapstick, punchy violence and cheeky dialogue. Blood/ink splats are optional presentation, separate from gameplay.
- VFX remain subordinate to the player silhouette and objective visibility; no noisy texture over critical UI.

## Effect-family library
Each family should have an anticipation, active phase and dissipating residue, with shape-based recognition at gameplay scale.

| Family | Shape and palette | Example use |
|---|---|---|
| Fire | Orange-gold pointed tongues, black ember hatching | Burn, flame cone |
| Ice | Pale cyan angular crystals, blue hard shadow | Freeze, icy floor |
| Electricity | Yellow-white jagged forks, cobalt outline | Shock, chain effects |
| Earth | Brown angular chunks, radial fissures | Slam, terrain barrier |
| Dust/dirt | Ochre rounded puffs, gritty flecks | Sprint, land, skid |
| Wind | Ivory/aqua tapered crescents, curved speed lines | Gust, knockback |
| Water | Blue rounded droplets, scalloped waves | Soak, push, splash |
| Laser | Magenta/white straight core, crisp geometric flare | Beam, tech weapon |
| Evil magic | Plum/black claw-like tendrils, sinister runes | Curse, life drain |
| Healing magic | Mint/gold soft loops, plus/leaf glyphs | Restore health |
| Poison | Acid green irregular bubbles, droplets | Toxic zones |
| Arcane | Violet geometric runes, starbursts | Spell burst, portals |
| Gravity | Indigo concentric warping rings, lifted debris | Pull, push, crush |
| Sound | Amber expanding ripple bands, musical glyphs | Bard buffs, sonic strike |
| Shield | Blue-white edged plate/dome, hex or crest motif | Barrier, parry |
| Divine light | Gold-white vertical rays, sunburst | Blessing, purification |
| Nature | Emerald vine curls, petals, thorns | Root, heal, summons |
| Explosion | Angular orange-white comic burst, debris | Bomb, large impact |
| Time | Teal/violet broken clock rings, ghosted poses | Local slow, haste |
| Stealth smoke | Charcoal/lavender irregular wisps, open negative space | Conceal, escape |

### Motion and impact atlas
Sprint: short tapered lines and sparse foot dust. Dash: longer streaks, one or two fading afterimages. Weapon trail: broad curved slash tapering at both ends; visually follows the actual swing. Heavy charge: directional streaks, kicked debris. Light hit: compact four-point spark. Heavy hit: larger jagged burst plus debris. Block/parry: crisp X sparkle or shield-shaped glint. Ultra: oversized radial burst and ground rings, reserved for major powers. Landing: two outward dust puffs. Skid: directional ground scratch and small dust plume. Ground crack: branching angular lines. Attack warning: clear ground shape with dashed boundary, inward fill progression and directional cue.

## Initial move concept roster
These are proposed art/action concepts, not final balance specifications.

| Class | Standard | Secondary concept |
|---|---|---|
| Ninja | Quick slash | Smoke dash |
| Warrior | Sword cleave | Shield bash |
| Priest | Staff bonk | Healing pulse |
| Mage | Ember bolt | Frost ring |
| Necromancer | Bone bolt | Raise skeleton |
| Villager | Club swing | Rock throw |
| Worker | Hammer swing | Barricade |
| Ranger | Quick shot | Snaring arrow |
| Pirate | Cutlass slash | Comic blunderbuss blast |
| Barbarian | Axe chop | Shoulder charge |
| Thief | Dagger jab | Tripwire |
| Bard | Lute strike | Rally wave |
| Alchemist | Flask throw | Sticky puddle |
| Jester | Ball throw | Spring hammer |
| Royal Chef | Pan smash | Healing snack (not objective cake) |

Future move matrix: standard, charged standard, secondary, charged secondary and special for each race/class combination. Preserve class identity via the standard and charged standard; racial and class synergies can alter secondary and special moves. With 6 races and 15 classes, that is 90 combinations and 450 move slots, not necessarily 450 unique animations. Curate paired-class specials and four-player Ultra moves rather than implying every possible combination is a unique power. Cosmetic human skin tones and hairstyles should remain independently customizable.

## Proposed interactions
- Water + electricity: bounded, telegraphed conductive puddle.
- Wind + fire: a directional flame fan; wind may clear smoke.
- Water + ice: temporary slippery patch.
- Gravity + loose debris: orbiting chunks and outward burst.
- Divine + dark: visible cleanse or dispel; avoid blanket class invalidation.
- Priest + Necromancer duo: comic opposing forces that create a short protective/curse-removal pulse.
- Warrior + Mage + Bard + Priest Ultra example: shared charge circle, four distinctive participation cues, one powerful finale. These are brainstorming proposals; test counterplay first.

## Status and environment effects
Use icons and shapes in addition to color: stun stars, slow frost footprints, vines for root, crossed speech bubble for silence, cracked crest for broken armor, a clearly different outline for invulnerability, poison droplets, and a clear healing cue. Damage numbers and decals must not bury friend/foe identifiers. Surface-dependent footprints, mud, snow, ash, splashes, sparks, debris, impact dents and weather can convey level identity.

## Implementation guidance for the prototype
- Author reusable sprite atlases for sparks, dust, smoke, splashes and comic bursts; combine with simple mesh trails, beams and ground decals. Pool and batch short-lived particles; cap per-effect and per-screen counts. Test crowded 16v16 scenes and low-end hardware before finalizing budgets.
- Prioritize hit telegraphs, active hazard boundaries, ally/enemy indicators and objectives over decorative residue. Differentiate friendly and hostile zones by outline/pattern as well as color; preview at actual camera distance.
- Visual events reflect authoritative gameplay state and must not determine collision or damage. Match warning geometry to actual hitboxes.
- Use three intensity tiers (ordinary, charged/special, duo/Ultra); reserve full-size flashes for exceptional events. Offer reduced particles, reduced screen shake and optional blood/ink splats; avoid rapid strobing and color-only cues.
- Use a small set of test scenarios before building every asset: melee duel, projectile clash, stacked elemental effects, mount charge, objective carry, boss encounter and four-player ultra with full-team clutter.

## Status
Concept art and design guidance only, not production-ready sprites, animation, code, gameplay balancing or proof of all historical hand corrections. Palette and timings are adjustable after playtesting.
