# Meadow River — storybook environment and character motion pass
January 2, 2027 — working vertical slice.

## Direction
Ryan approved the original [Meadow River concept](MEADOW_ART_TARGET.jpg) as the world target, not the prototype. The expanded 100.8 × 61.6 Warrior-height playfield, castle footprints, three crossing routes, jump mechanics, combat range and collision definitions are unchanged from the [scale pass](MEADOW_SCALE_AND_COMBAT.md).

- Four original painted material tiles (grass, sandstone, oak, turquoise river), generated as a material atlas using the approved project concept as visual direction, cropped for runtime use and stored in `public/assets/meadow/materials/`. 512px WebP each, mirrored repeat with procedural fallback. They are not individually authored seamless PBR material sets.
- Curved dirt lanes with world-planar UVs, crooked tower roofs with illustrated shingles and flags, stone bridge arches, arched windows, dungeon arch, gilded throne details, more readable class station, awnings and rotating windmill.
- Asymmetric trees with curved ridged trunks, irregular stones, bank vegetation and scattered flower clusters. Decor remains non-solid where the existing collision plan does not define a blocker.
- Sharper character presentation remains independent of environment colors. Keep readable silhouette contrast, team-colored rings and thick player ink outlines.

## Motion and effects
- Warrior: grounded stomp, forward lean, run clip at higher movement speed, broad blade trail.
- Ninja: crouched forward run, smaller quick gait accents and separate trails on each dagger.
- Priest: buoyant gait, swaying robe/body, staff trace.
- Subtle head movement, idle breathing, weight-sensitive movement and camera-facing readable pose accents are additive to current rigged animations. Weapon trails sample actual attached weapons during impact windows, do not alter hitboxes, and avoid duplicate outline meshes.
- Land/water-dependent footsteps, heavy impact THUD, comic knockout R.I.P., and a royal-rescue confetti event emitted only once by the match. Winning characters bounce; losing characters droop. Reduced motion disables additive pose movement and weapon traces. Blood-like splats remain optional.
- Original animated VFX and gameplay rules from the previous pass remain in place.

## Validation
Select Combat rehearsal in `/meadow.html`, then J tap/hold for weapon actions; M toggles map overview. Use the reduced-motion toggle to disable additive motion. The isolated TypeScript/Vite build passes (bundle-size warning remains); all 24 simulation tests pass, including the authoritative victory event. Browser captures are runtime renderings, not concept art.

This is the next art blockout, not a finished environment. The broad field is intentionally still spacious; further production art needs sculpted landmarks, curated grass and stone variation, detailed water transitions, fully finished royal models, expressive facial rigs, authored animation clips, and final decoration/collision and performance work. The full legacy game and network multiplayer have not been validated. No paid Meshy generations were used in this pass.

Final Chromium smoke check: all four painted maps loaded; Warrior has 1 active weapon trace, Ninja 2, Priest 1; no page/console errors. Draw counters: castle follow frame 62 calls / 340,040 triangles; overview 355 calls / 404,956 triangles with four actors. These are render counters, not FPS. Higher-detail art increases triangle count; profile and tune on target hardware.

[Runtime map overview](MEADOW_STORYBOOK_OVERVIEW.jpg) · [River and class combat screenshots](MEADOW_STORYBOOK_DETAIL.jpg)
