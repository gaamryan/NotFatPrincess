# Meadow River playable vertical slice — developer handoff

Run `npm install`, `npm run dev`, then open `http://localhost:5173/meadow.html`. The original index and gameplay remain untouched. Build with the existing `npm run build`; test independently with `node --experimental-strip-types --test tests/meadow.test.mjs` (Node 22+). The layout JSON is adapted from the approved design, in standing-height units.

## Implemented
- Three crossings with discrete surfaces, bank approach ramps, water depth and current, movement substeps, radius/height blocking and bounded playfield. The wooden bridge can collapse and be repaired; the great bridge and ford stay available. Opposing gate collision disappears when destroyed; own team can pass.
- Tap/release jump, hold/release super jump, charge cap and anticipation; cargo reduces speed and launch. Both ledges are collision geometry.
- Rescue your team's captive royal from the other base. E picks up, drops or repairs the woodland bridge nearby. KO drops cargo; three-second respawn. Bots attempt rescue, defense and attacking gates. Outpost ownership is a prototype marker only.
- Warrior, Ninja, Priest, Mage, Necromancer and Royal Chef move definitions × six race choices × five slots (180 resolved definitions). Standard and charged standard are class-defined; only secondary, charged secondary and special are modified by race. Summon moves intentionally return a pending message rather than faking an implementation.
- Ninja safe collision-aware short blink; Priest heal and group heal; shield and attacks; shared damage ownership rules. Environment warning demo with visibility filter in single viewport.
- Pair readiness and distinct four-player ultra readiness windows/consent in the simulation. Local player controls can mark readiness, but teammate input is not wired in this slice. Four distinct classes needed for ultra, prototype values only.
- Actor visuals load GLBs with SkeletonUtils; fallback class proxy if an asset is not available. Warrior runtime GLB includes original equipment, skin and three clips, with resized JPEG base-color texture to keep the runtime payload lower. Production source asset remains separate. Red team identification uses ground rings until proper team material masks are available.

## Pending / limitations
This is a functional blockout, not final Scribble & Smash art. No final hand-drawn terrain, modular race-specific meshes or facial customization. Race height and width are a test approximation; skin/hair selections and anatomy QA remain separate. No production-ready weapon animation, root-motion retargeting, multiplayer/split-screen integration, controller, network, summon AI, gold mode, boar event, art-quality hazard VFX or four-player local input. Basic render and AI need human testing, balance, and optimization. Static decorative resources are not harvestable. Geometry and fixed-step state are independent of display assets. No new music.

## Second implementation checkpoint
- Ninja and Priest generated via Meshy T2.5 + N1, each at 10K target faces with Mixamo biped finger rigs; both passed Meshy's rigging check. The walking GLB contains the skinned mesh and walk clip. Ninja has 45 skin joints and two named joints per digit; Priest has 56 skin joints and three per digit. Both have named thumb/index/middle/ring/pinky chains on both hands. This confirms bone names, not five-finger mesh quality or deformation; inspect the hands before production signoff. No attached blades/staff yet.
- Added dust on jump/landing, path strips, overhead map view (M), ford stepping stones and collision for large buildings. The blockout browser smoke test loaded the Warrior and Ninja GLBs and exercised controls without JS errors; no split-screen/GPU stress test yet.
