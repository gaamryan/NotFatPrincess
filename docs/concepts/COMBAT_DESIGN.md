# NotFatPrincess — combat design decisions
Date: January 1, 2027
Status: Direction approved by Ryan; individual moves, balancing, implementation and art production are deferred to a dedicated future design pass.

## Approved direction
- Race is a gameplay dimension, not just cosmetics: combinations of race and class alter secondary/charged-secondary and special moves.
- Maintain distinct core class identity. Proposed: standard and charged standard attacks shared within a class; race changes the secondary, charged secondary and signature special.
- Skin, hair/fur, eye color and other personal appearance options remain separate from race, class and faction equipment.
- Every playable race can select every class. Preserve recognizable silhouettes and faction cues.
- Add special attacks for selected paired classes (two-player team-up).
- Add ultra power moves for four coordinated players. Choose curated synergies rather than assuming every quartet needs a unique move.
- Future work: map out the standard, charged, secondary, charged secondary and special move for every race/class pairing; then design duo and four-player synergy lists.

## Concept roster
Races: Human, Elf, Dwarf, Orc, Goblin, Beastfolk.
Classes: Ninja, Warrior, Priest, Villager, Worker, Ranger, Mage, Pirate, Barbarian, Thief, Bard, Alchemist, Jester, Royal Chef, Necromancer.
Six races x fifteen classes = 90 base race/class combinations and 450 move slots (not necessarily 450 unique mechanics or animations).

## Proposed implementation considerations (not approved rules)
- Data-driven inheritance: class kit defines standard/charged; race-class overrides define secondary/charge/special. Reuse attack kernels, animation rigs, VFX, cooldown and targeting primitives where possible.
- Sidegrades: different tactical use, counterplay, range, startup/recovery or utility; no race should be mandatory for a role.
- Team-up activation: consent/availability indicators, proximity, readable windup, shared or per-player resource, cancellation and cooldown; telegraph effects with shape and audio in addition to color.
- Duo and ultra are cooperative spectacle, not unstoppable win buttons. Prevent stun chains, unintended invulnerability, spawn camping or objective bypass. Prototype ultra space requirements and performance in 16v16.
- Example only: Goblin Necromancer summons a swarm of little skeletons; Orc Necromancer raises one large skeleton. Names, stats and animations TBD.
- Keep approved Scribble & Smash art direction: thick uneven silhouette outlines, gritty sketching and stark highlights/shadows, exaggerated heads/hands/brows, exact five-digit humanoid hands, cutesy art contrasted with absurd comedy and violence.

