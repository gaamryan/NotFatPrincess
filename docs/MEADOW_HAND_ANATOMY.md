# Five-digit anatomy acceptance gate
January 2, 2027 — review pass prompted by Ryan's correction.

Every humanoid, race, royal and anthropomorphic character must have **one thumb and four individual fingers on each hand**, including rabbit/beastfolk characters. A mesh with four, six, fused/unreadable, or hidden digits is not automatically approved by rig names. Inspect both hands from front/palm, back and side, then verify independent joints and deformation in open, grip, pointing and attack poses. Model acceptance requires geometry *and* rig QA; a painted line is not a separated digit.

## Actual roster audit
11 existing playable class/race-base GLBs inspected at rest (22 rendered hands); source digit-chain weights measured. This is not an audit of all future classes, race/class combinations, mounts, summon creatures or the unbuilt rabbit. Existing artist-approved Warrior rig is the anatomy reference.

| Model | Rest silhouette before | Action this round | Remaining |
|---|---|---|---|
| Warrior refined | 5+5 | retained verified unified topology | final animated grip QA |
| Ninja refined | 5+5 | retained | two-segment fingers and grip deformation |
| Priest refined | 5+5 | retained | outer finger separation in curled poses |
| Mage | 5+5 | retained | articulated pose review |
| Necromancer | 4+4; both pinky chains missing | replaced both hands with conformed Warrior five-digit mesh & full digit chains | grip deformation and texture seam polish |
| Royal Chef | 5+5 visible; ring/pinky chains missing | replaced both hands with five-digit weighted mesh, restored three-segment chains | grip deformation, material/wrist match |
| Beastfolk (fox base) | 5+5 | retained | claw shape and grip QA |
| Dwarf | 5+5 | retained | grip deformation |
| Elf | 5+5 | retained | grip deformation |
| Goblin | 6+6 | replaced both hands with conformed five-digit mesh and updated chains | grip deformation, wrist match |
| Orc | 5+5 | retained | grip deformation |

Final rest-pose count: 11/11 models have five visible digits per hand, and every one has named weighted chains for all five. This verifies neither flawless finger bends nor final production sign-off. The original meshes remain unchanged; corrected assets use `-hands.glb` and are selected in the slice.

## Royals
- Princess T3 Meshy result was an almost-flat relief, rejected (depth 0.112 relative to height 1.0). The T4 generation was volumetric but had four visible digits on one hand. The valid five-digit hand was mirrored, repositioned and integrated at the cuff; front and rear render show five distinct digits on both hands. It is a **static cargo preview**, with seam cleanup and rigging still required.
- Prince T3: hand-on-hip shows only three clearly separated digit shapes, other hand occluded; **blocked for gameplay**.
- King T3: open hand shows 5; scepter grip cannot establish 5 independent digits; **blocked for gameplay**.
- Queen T3: closed hand and fan grip cannot establish 5 separate digits; **blocked for gameplay**.
- Do not generate alternate forms by merely scaling a flawed mesh; each size tier needs the same anatomy verification. The Royal model review isolates the remaining three candidates for correction rather than offering them as playable objectives.

[All 22 final hand renders](MEADOW_HAND_AUDIT.jpg) · [Before/after repairs](MEADOW_HAND_CORRECTIONS.jpg) · [Royal model review renders](MEADOW_ROYAL_MODEL_REVIEW.jpg). Actual mesh renders, not generated concept art. See `tools/audit-meadow-hands.py`, `tools/repair-meadow-hands.py`, and `tools/clean-meadow-models.py` for repeatable inspection and repair.
