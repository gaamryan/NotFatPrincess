# Harvest Keep — The Great Pumpkin Panic
January 2, 2027 • Playable art and traversal study, not a complete battle map.

[Original approved map concept](concepts/HARVEST_ORIGINAL.jpg) · [Fresh art target](concepts/HARVEST_ART_TARGET.jpg) · [Actual in-engine overview](HARVEST_OVERVIEW.jpg) · [Runtime walkthrough](HARVEST_RUNTIME.jpg) · [Game bible](GAME_BIBLE.md)

## Intent
A crooked, warm autumn storybook agricultural kingdom: ochre stone, exaggerated timber roofs, scarlet apples, rows of gold crops, banners, hay, silly scarecrows and a cake festival in the middle of a terrible war. Keep the permanent farm ring and two diagonal keeps, not a reskinned Meadow River. These forms and palette establish a direction; the original and fresh paintings remain the targets for richer hand-painted assets and terrain.

## Layout and traversal
- Playfield 132 × 84.8 world units, approximately 1.80× Meadow's gross rectangular footprint, with a permanent 6.8-unit wide oval ring (radii 47 and 30). This is a gross-area comparison, not a guarantee of equivalent playable density, escort space or match pacing.
- Blue keep at (-52,-26), red at (52,26); two exits per fort, throne, hat station, stable location; four outpost sites, four resource sites and four crop patches.
- Permanent ring, primary diagonal gate roads, keep side exits, cross-map east/west and north/south roads. All seven defined road centerlines pass the default-radius collision check. Trees and selected buildings collide; detailed cosmetic objects need production collision review.
- Six breakable hedges/fences open local alternatives without severing the main network. Each hedge has 33 HP and fence 22 HP; standard hits 12, charged hits 33 in this tuning pass.
- Figure-eight wagon runs 28 seconds with two 2-second stops. E claims one rehearsal cake each stop within 2.6 units. In a match, cake claiming, transport and scoring need authoritative multiplayer rules.
- Pumpkinstein rolls along one of two mirrored outlying lanes, alternating each 18-second cycle, with a 2.5-second precise warning visible only while the local player is affected. The four-second roll can deal 28 HP once per event; jumping over it is possible if sufficient vertical separation is reached. This is a local demonstration, not the full field-boss reward or friendly-fire system.
- Existing fixed-step walk, tap/hold jump and Warrior timing/rig/weapon samples reused from Meadow; separate map entry preserves Meadow gameplay.

## Inspect the level
Run the project dev server and open /harvest.html. WASD/arrows move; Space taps/charges jump, J standard slash, K charged slash, E claims stopped cake, M toggles map/follow. Click a review stop to inspect blue/red keep, fairground, orchard, wagon or Pumpkinstein; the camera returns keyboard control to the game. Select steel, power, fire, ice, electricity, void, wind or holy ribbons. Reduced motion reduces detached particles and pumpkin spin. Reset resets the rehearsal.

## Validation
- 33 automated simulation tests passed (27 Meadow, 6 Harvest). Run: `node --experimental-strip-types --test tests/meadow.test.mjs tests/harvest.test.mjs`.
- Isolated Vite build passed. Headless Chromium software rendering loaded the Warrior and five reused kit landmarks; review stops and hit interactions tested, one hedge destroyed; a cake was claimed; the affected warning appeared; pumpkin hit reduced HP from 100 to 72. The slash lab rendered steel/fire/ice/electricity/void without reported browser errors.
- No target-hardware performance benchmark or multiplayer balance pass was conducted. No new paid asset generation.

## Next production refinement
Replace the simple procedural trees, stone structures, market and wagon with textured stylized meshes; enrich ground layering, terrain profiles, skyline framing, crops and orchard density; add expressive draft animals pulling the wagon, final Pumpkinstein behavior/animation and rewards, selected siege gates, match objectives/resources/outpost behavior, AI/network synchronization, hazard replication, loaded escort routes and multi-player visual/performance tests. Do not treat this pass as the final look or final collision set. Keep both permanent traversal routes viable even when destructibles change.

## Round 3 — richer painted landscape
The second visual pass adds warm chipped cobblestone roads with darker edges, layered painted vegetation/soil swaths, more defined wheat rows, fallen apples under trees, faceted leaf clusters, low path markers, stone tower window detail and a thicker exterior rock and woodland border. These are original procedural art refinements, not final individually sculpted assets. Collision shapes, route centerlines, destructible rules, map scale, wagon timing and hazard logic are unchanged. Cosmetic plants and low kerbs remain passable.
