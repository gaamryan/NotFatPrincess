# Meadow River — expanded scale and combat personality
January 2, 2027. Development candidate, not final art.
 
## Design anchor
Ryan approved larger maps based on the new original concept, not on the old prototype. Refer directly to [Meadow River — The Great Cake War](MEADOW_ART_TARGET.jpg). The illustration sets the intended relative scale: huge connected central causeway/summon plaza, spacious castle yards for 16v16, clearly separated woodland and ford alternatives, river, outposts, bakery, windmill, resource groves, and exaggerated fantasy landmarks. The art sheet is not a literal orthographic texture or exact geometry plan.
 
| Measurement (default Warrior heights) | Before | This pass |
|---|---:|---:|
| Field width | 72 | 100.8 |
| Field depth | 44 | 61.6 |
| Playable bounding rectangle area | 3,168 | 6,209.28 |
| Main crossing width across river, including lip | 9.2 | 12.88 |
| Main bridge lane depth | 8 | 11.2 |
| Castle yard (each) | 16 × 20 | 22.4 × 28 |
| Warrior standard attack range | 1.7 | 1.7 |
| Base walk speed | 5.2 | 5.2 |
 
The 1.4× horizontal scale increases the bounding area by 96%. Actor height, collision radius, jump physics and attack ranges are unchanged. Walking travel is longer; the exact balance is still provisional. Spread starting positions within castle yards for larger teams. Map overview zoom now fits the expanded footprint and tracks viewport aspect. Normal follow camera is independent of level size. Combat rehearsal zooms in further without changing simulation scale.
 
## Environment art direction first implementation
- Two castle yards with battlements, colored tower roofs, flags, timber gates, stone courtyard paving, throne platforms, dungeon marker, class station and stable.
- Stone great-bridge approach from each gate, cake summon-plaza marker, wood footbridge with posts/planks and shallow ford/stones. Collapsed woodland bridge still has alternate routes.
- River-flow texture, low bank rocks/lily pads, textured grass, dirt paths, forest framing, mirrored ore and lumber locations, crooked rotating windmill and bakery awning/chimney.
- Pooled/instanced environment geometry, procedural painted textures and simple toon materials. This is upgraded art blockout, not the detailed finished concept world. Remaining: hand-sculpted/painted modular castles, roof fades, rounded bridge arches and curved paths, stylized water banks/rapids, authored tree silhouettes and foliage, fuller decoration, visual/collision QA and production objective assets. Some decoration is non-solid and needs final collision treatment.
 
## Combat personality
Authoritative simulation emits bounded visual events (windup, impact, hit, block, knockout, healing, blink, two jump launch types, two landing intensities, pair and ultra). Renderer consumes events without influencing damage/collision. Blink effect follows actual permitted start/end. Visual effects are reusable, short-lived pooled sprites and ground decals; heavy actions are more prominent than ordinary moves. Optional blood-like comic splats are disabled by default. Reduced motion setting reduces particle emissions, shake and squash/stretch. Team rings are raised above the paving surface to remain legible; distant actors are hidden only in the follow-camera view, without changing simulation. Hybrid environmental hazard indicators preserve the exact damage radius, add dashed inner marks/countdown and translucent progress fill, and are visible only when the living player is affected.
 
- Warrior: heavy anticipation, broad steel crescent, shield glint, bash sparks, debris, KRAK.
- Ninja: low coiled stance, crosscuts, smoke along actual blink trajectory, POOF, SWISH and more slashes for special.
- Priest: windup and exaggerated staff follow-through, BONK, mint/gold blessing rings, healing crosses, AMEN.
- Traversal: small dust release on normal jump, larger dust/debris/launch streaks and BOING on super jump; landing squash and dust. Hit reaction lean, impact shake, KO stars/dust; paired and ultra burst events.
- These are additive runtime animation accents layered on the benchmark clips, not new hand-polished skeletal keyframes or facial expression rigs. Weapon-following trail geometry, true facial deformation, audio, elemental families and polished death animation remain follow-ups.
 
## Review and testing
- Run Vite and open /meadow.html; select a class and click Combat rehearsal for close-up stationary targets. J tap/hold standard/charged, K tap/hold secondary/secondary charge, F special, Space tap/hold jump. Press M for map overview; Restart returns to normal match. Effects are game state driven. The reduced-motion and splat toggles are user controlled.
- Developer-only `?qa=1` manual stepping exposes a small QA API for deterministic screenshots; normal game still advances via requestAnimationFrame.
- 23 simulation tests passed, including the enlarged field, every crossing with heavy cargo, AI rescue completion, exact single impact events, blink blocking, distinct jump events, and 32 distinct non-blocked starting positions. Isolated Meadow TypeScript/Vite production build passed (bundle-size warning remains). Chromium deterministic runtime scenes for all three refined classes and charged jump rendered without console errors.
- Headless draw stats for initial castle frame: 59 draw calls, 210,038 triangles (renderer report, not FPS or target-platform benchmark). Need real hardware 16/32 actor performance, controller/split-screen and full legacy game build tests before merge.
- [Expanded map runtime overview](MEADOW_EXPANDED_OVERVIEW.jpg), [combat screenshot contact sheet](MEADOW_COMBAT_EFFECTS.jpg). Captures are implementation screenshots, not fresh concept art.

- [Animated gameplay sample](MEADOW_COMBAT_MOTION.gif): 55 actual browser-rendered frames, slowed slightly for review; Warrior charged cleave, Ninja blink, Priest blessing, charged jump. Captured before the final team-ring height and hazard-overlay adjustments.
- Final 32-actor deterministic browser smoke test completed without page/console errors: follow camera 152 draw calls / 497,468 triangles; overview 404 calls / 855,748 triangles. Hazard rehearsal 63 calls / 188,396 triangles. These are single-render counters including visible geometry, not frame-rate measurements. The overview is comparatively expensive and needs target hardware optimization.
