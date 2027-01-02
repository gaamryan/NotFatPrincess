# Meadow River — production-art iteration 2
January 2, 2027. Review candidate. Preserve the approved expanded layout and original Scribble & Smash concept direction. The 32-actor hardware benchmark is explicitly deferred.

## Landmark production models
Four textured Meshy landmark models made from the approved original Kingdom Kit asset sheet: cake stand, hat machine, oak grove, throne. Removed detached marks/stray text geometry, compressed texture payloads (up to 768 px) while retaining original triangle topology where possible. Asset library fits them uniformly to existing footprints and provides procedural fallback; blue/red team palette uses the provisional cobalt tint. Two hats, two thrones, two groves and one cake stand are placed; their original collision definitions remain unchanged. A decorative landmark may not exactly match its collision envelope. Sculpted castle and bridge modules are still future art work.

## Character personality
- Warrior, Ninja, Priest have data-driven anticipation, contact, overshoot and settle keys tied to each move's authoritative impact, layered onto existing skeletal clips.
- Four relative morph-target fields are generated from actual head-weighted face vertices: blink, scowl, shock, smile. They deform the texture-baked facial surface; they are not complete facial rigs and cannot invent independent eyelids or mouth interiors. Ninja's covered mouth is intentionally not deformed. Reduced motion retains readable reaction expression without idle blink/pose squash.
- See [five-digit anatomy report](MEADOW_HAND_ANATOMY.md). Corrected three problematic playable base models and static T4 Princess. Other royal model candidates are available in the separate `royal-review.html` gallery with clear anatomy-blocked status and turn/zoom controls.

## Destruction
- Mirrored breakable crates (34 HP) and barrels (42 HP) away from critical crossing lanes. Contact-range damage respects facing, height, line of sight, and animation impact timing. A crate blocks movement and support while intact; destroyed prop is replaced with non-solid fragments.
- Barrel destruction creates a 1.2-second precise warning at radius 2.4. Only a living player currently inside the danger radius sees the warning, which uses existing hybrid boundary/ink effects. Explosion damages nearby members of either team once (environmental damage only); no direct friendly-fire change. Nearby actors can leave the area before detonation. Broken props survive until match reset.
- Comedic splinter debris and KERSPLINTER!/KA-BOOM! text. Reduced-motion limits particle emission and prop shake. No new loot, gold, food, or barrel-chain damage rules chosen without balancing review.

## Royal cargo
The fixed T4 Princess replaces the geometric proxy in both team colors if asset load succeeds. Size is a visual exaggeration, not a change to weight, pickup range or collision. Cargo sways and bounces when carried; reduced motion disables sway. Prince, King and Queen remain only in the separate art-review screen until open fingers and grip can be verified. They are generated static 3D models, not final animation rigs or all five size tiers.

## Credits and measured checks
Nine Meshy image-to-3D tasks, smart topology and N1 textures, 20 credits each (180 credits by quoted prices): four landmarks, three alternate royals, T3 Princess rejected, T4 Princess. No further generation to correct hands: local mesh/rig repair. See asset task manifest. All 27 simulation tests pass, including three added for destructible collision, damage direction/impact, and one-shot area blast with friendly environmental damage. Isolated Meadow and royal-review TypeScript/Vite build passes (large chunk warning). Full legacy application, network multiplayer, and 32-player hardware performance are not tested.

## Browser smoke check
Headless Chromium/SwiftShader loaded the seven placed landmarks and two team royal meshes, confirmed four face morph targets and scowl state, exercised royal pickup/carry, destroyed a barrel and rendered its warning; simulation tests separately verify the delayed blast, and opened the royal gallery including the blocked King. No browser JavaScript or console errors reported; this is not a hardware frame-rate benchmark. [Actual runtime screenshots](MEADOW_ROUND2_RUNTIME.jpg).
