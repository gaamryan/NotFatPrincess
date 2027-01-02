# Scribble & Smash — slash and swing VFX direction
January 2, 2027. Approved direction: blend the blade-following dimensional sweep and luminous cutting edge of Ryan's references with original bold, varied ink contours and cel-shaded comic motion accents. [Concept comparison](MEADOW_SLASH_STYLE_CONCEPT.jpg). The board is original concept artwork rather than a game capture.

## Rules
- Build a swept blade ribbon from actual world-space weapon base/tip samples, not a camera-facing crescent or ground ring. Keep the emerging bright edge attached to blade tip. Ink follows the sword, widens during contact, then tears into a narrow fading tail. No trail when idle, guarding or merely moving.
- Three layers: dark broken brush silhouette, two or three saturated cel-shaded color bands, one bright narrow cutting edge. The brightest part is localized; avoid persistent full-screen glow and big indistinct white clouds. The outer ink fringe can be irregular but is not a hitbox.
- Standard hits use shorter/thinner strokes, charged hits broader/longer with expressive separation, specials can form full spins only when the animated blade actually travels through one. Axe, hammer and staff should have attack-specific shapes instead of copying a sword arc.
- Save particles for contact: angular ink specks, element-specific embers, shards, branch sparks, wisps; comic impact text only on important hits. Keep eyes, head, hands and target visible. Preserve exact five-digit hand anatomy and character silhouettes.
- Existing gameplay simulation remains authoritative. FX follows impact windows, not vice versa. Warnings remain precise hybrid indicators seen by affected players only. No change to team damage rules, hit range, timings, or the environment.
- Reduced-motion setting in the future integrated version should remove secondary streaks and camera motion while preserving readable contact and effects. Benchmark overlap with multiple players before final shipping; avoid screen-filling transparency.

## Element vocabulary
| Style | Silhouette | Color and particles |
|---|---|---|
| Steel / neutral | Fine tapered ink brush | blue-black, silver, ivory; tiny sparks |
| Power | Broad pressure cut | crimson, coral, warm-white; torn brush marks |
| Fire | Flame tongues along outside | burnt red/amber/hot cream; embers |
| Ice | Sharp facets and broken crystalline edge | navy/cyan/white; diamond shards |
| Electricity | Jagged forks on narrower fast ribbon | violet/blue/white; branching arcs |
| Void / evil | Torn black ink and wispy gaps | purple-black/magenta; curling motes |
| Wind | Thin alternating swept streamers | deep green/mint/white; curved streaks |
| Holy | Clean gold bands with small radiant ticks | antique gold/cream; small cross/star accents |

## Experimental slash lab
Open `slash-review.html` under the game's Vite server. It uses the existing rigged, five-finger Warrior, actual Standard/Charged/Special clips, and an experimental depth-tested world-space blade ribbon shader. Element palette, slow-motion playback, timeline scrub, gameplay scale, and dark/daylight backdrops can be compared. This is a visual sandbox only: no live Meadow gameplay or environment files were changed. The shader demonstrates the shared ribbon and silhouette variations; full detached particles, branching lightning, fire tongues, ice facets, animation timing/deformation tweaks and integration are the next refinement pass, not completed production features. The vivid art board is the visual target, not a claim of pixel matching.

## Verification
Isolated TypeScript/Vite build passed (existing large shared-chunk warning). All 27 Meadow simulation tests passed. Headless Chromium/SwiftShader opened the lab, loaded the real Warrior, scrubbed the charged animation, changed Steel/Fire/Ice/Storm/Void and changed to the daylight gameplay-scale preview without browser or shader console errors. [Actual early runtime frame](MEADOW_SLASH_LAB_RUNTIME.jpg). It is broader and less gestural than the concept board: the next revision should sharpen the taper, add splintering/brush streamers and define the elemental particle shapes. No hardware benchmark was run.

## Approved refinement — sharper ink silhouette (January 2, 2027)
Ryan approved a sharp point of origination expanding to the broader arc, broken ink strokes, distinct particles and an explicit black contour. The ribbon now uses normalized accumulated travel distance to establish the taper, a near-black outer and inner contour, brush-edge breakup and detached shape-specific elemental particle billboards. Keep a broad readable contact sweep and a narrow bright cutting edge; avoid turning every element into identical glowing crescents. The refined implementation is exercised in the slash lab and Harvest review, **not yet substituted into the live Meadow match**. [Observed runtime comparisons](SLASH_REFINED_RUNTIME.jpg). This remains a visual tuning step: full elemental simulation and target-hardware/team-fight overlap tests are still open.
