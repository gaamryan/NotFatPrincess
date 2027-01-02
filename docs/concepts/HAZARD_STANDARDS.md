# NotFatPrincess — Approved Hazard, Anatomy & Environment Standards

## Confirmed by Ryan
- **Anatomy:** Four fingers and one thumb on humanoid and anthropomorphic character hands, including the rabbit and royals. Creature-specific natural paws/hooves/claws on non-humanoid animals and monsters; oversized expressive features and variable-weight silhouette ink lines remain approved. Individual art/model/rig verification is production QA, not an unresolved creative decision.
- **Warning audience:** Only affected players see hostile attack warnings.
- **Friendly fire:** Environmental hazards and siege effects only; standard player abilities do not damage allies.
- **Warning aesthetic:** Hybrid: precisely defined readable gameplay boundaries, with our original rough hand-drawn Scribble & Smash effects surrounding/on top of them without hiding the boundary.
- **Destruction:** Selected structures affect gameplay; not total destructibility.

## Prototype findings (read-only GitHub inspection)
The current main branch uses Three.js, TypeScript, Vite, a cel-shaded 2.5D perspective camera, procedural grouped 3D meshes, face textures, hat/weapon anchors, and separate cameras for true 2–4 local-player split-screen. The design docs describe 16v16 combat with AI backfill, destructible/repairable gates and central bridge, buildable flanking bridges, ladders and catapults. Documentation may lag implementation.
- package.json: https://github.com/gaamryan/NotFatPrincess/blob/main/package.json
- src/main.ts: https://github.com/gaamryan/NotFatPrincess/blob/main/src/main.ts
- src/engine/meshes.ts: https://github.com/gaamryan/NotFatPrincess/blob/main/src/engine/meshes.ts
- docs/GAME_DESIGN.md: https://github.com/gaamryan/NotFatPrincess/blob/main/docs/GAME_DESIGN.md

## Recommended implementation details (subject to playtest)
1. Filter hostile ground warning visibility per active human player's viewport/camera. Use actual gameplay damage eligibility and affected region, not team-color assumptions. Include a small proximity/entry safety margin so players entering a warning are not surprised; reevaluate during anticipation and active periods. Standard allied player attacks do not qualify; siege/environment hazards do if eligible.
2. Warning visibility is presentation only. Underlying hazard state and damage timing remain authoritative; don't hide actual environmental geometry, physical projectiles, enemies or active particle effects that others could naturally see. Camera culling and reduced VFX settings preserve essential information.
3. Threats have clear boundary patterns, shape and progression (striped/dashed approaching impact; crisp solid active edge; clear expiration). Exact hit shape follows damage geometry (circle, cone, line, rectangle, swept arc), projected on playable surfaces. Do not use red or attack-like markers for harmless objectives or cosmetic landings. Friendly beneficial, neutral interaction, traversal and summon/charge indicators are visually distinct by icon/shape/pattern, not just hue. Avoid rapid flashing.
4. Apply damage tags based on source, including explicit environment/siege categories; client effect colors do not determine who takes damage. Define whether siege affects allied structures, self, mounted riders, summons, and objectives as part of later combat design.
5. Selected gameplay-changing structure examples: existing gates, bridges, repairable siege/buildable structures. Other destructible props can use cosmetic rubble unless level-design specification marks them as functional. Distinguish intact, damaged, broken, repair/build and restored states; update actual collision and navigation. Avoid indistinct persistent rubble, uncontrolled cascading destruction, or accidental unwinnable layouts.
6. Testing: split-screen players on same/opposite teams in different hazard positions; players crossing warning boundaries; mixed siege/environment/player powers; color-vision and reduced-motion settings; hazards on uneven terrain; destroyed bridge route changes and repair; busy 16v16 encounter.

## Production next step: recommended vertical slice
Keep the existing 3D Three.js workflow; deliver original rigged GLB/glTF characters with stylized geometry, hard toon bands, adjustable ink contours, selectively hand-drawn material/face details and modular equipment attachments. Preserve independent skin-tone/hair customization. Test shared locomotion and five-digit poses on one Warrior first, at actual camera size and in split-screen; compare with Ninja and Priest silhouette/attachments before expanding roster and race variations. Candidate second slice: reusable triangle/arc, circle, rectangle/beam warning geometries and effect sprites with exact shape, pattern, transparency and timed states. Keep prototype mesh/animation fallback until new assets are validated. No asset budgets or metrics chosen yet; establish based on measured target 16v16 and split-screen workload.
