# Scribble & Smash: benchmark character refinement
January 2, 2027 — first character animation pass, not production sign-off.

## Assets
- Warrior: retain original hand-corrected body, modular sword & shield; add five combat clips and idle, jump, land, hit and KO. Retain original locomotion.
- Ninja: preserve source rig; add independently bone-parented crescent blades and armed walk; five combat clips and five movement/reaction clips.
- Priest: preserve source rig; add bone-parented gold crescent staff with shortened lower shaft; armed walk and ten new clips.
- Original GLBs remain intact. Refined models load by default; UI can revert to originals. Five-finger count verified visually on Ninja/Priest in rest pose, with rig weights present for each digit. Ninja has two segments per digit; Priest has three, but the curled outer fingers and grip deformation are still candidates for cleanup. Warrior uses previous grip-corrected source. No facial blendshapes authored in this pass.
- Refined models are provisional: manually keyed combat poses, not motion-capture or hand-polished animation. Collision meshes and hurtboxes remain separate from visible props.

## Integration
- Combat timing JSON specifies windup impact and commitment duration. Warrior/Ninja/Priest impact happens once at the configured time, and the action cancels on KO or class/race switch. Guard applies immediately. Blink cannot start while carrying royal cargo.
- Gameplay animation selection uses clip names and blends short transitions. Actual weapon contact and prop collision are not simulated; existing range and line-of-sight rules are preserved. Other class combat retains immediate resolution until the corresponding animation pass.
- Shader defaults to high-contrast variable-width contours with provisional selective cobalt-to-red tint. This is not an artist-authored faction mask; team rings remain the reliable fallback.
- Runtime character sizing uses skinned body rather than prop bounds. Race preview continues to represent base shapes, not final race/class mesh combinations.

## Review
Run npm run test:meadow and npm run build. Open /meadow.html in a local Vite session. Toggle Refined character models and Scribble ink to compare.
For a six-panel model closeup, open /refinement-preview.html in the Vite dev server.
Next: refine grip contact, fingers and facial expressions; improve hand-keyed poses and animation blending; add authored team masks and impact VFX; playtest camera readability and performance at 16/32 actors. Final race/class outfits and beastfolk anatomy need their own QA.

## Evidence
- `MEADOW_CHARACTER_REFINEMENT.jpg`: Blender workbench inspection, top row idle, bottom row standard attack.
- `MEADOW_CHARACTER_RUNTIME.png`: headless Chromium closeups of actual GLBs using the runtime ink shader; visibly thicker contours, with small contour artifacts around details still to tune.
- 18/18 simulation tests passed, including four new tests for timing, canceled impacts, cargo blink restriction, and allied healing. Isolated Meadow TypeScript/Vite build passed (bundle-size warning remains). Full legacy game compilation is not verified in this workspace.
- Headless browser loaded the Meadow match with the refined Warrior and accepted a standard attack without console/page errors. Initial inspection showed the camera was too distant for the new linework, so the follow camera distance was reduced provisionally; overview mode is unchanged. Camera scale and 16/32-actor performance still require user playtesting.
