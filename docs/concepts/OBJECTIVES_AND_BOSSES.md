# NotFatPrincess — Royal Ransom, Royal Heist & Boss Encounters
Concept direction: January 1, 2027. New designs for review; gameplay numbers, rules, art production, implementation, and story details remain proposals. No game code changed.

## Interchangeable royal rescue objectives
Four distinct adult royal NPCs with existing Princess design retained and new Prince, King and Queen visual concepts. All use five size stages T0–T4, with increasing carried mass and increasing visual width; T4 is comically enormous. Shared rule set is preferred initially so the royal choice is not an unbalanced faction advantage. Royal dialogue, costumes, portraits, animations and celebration differ. Blue/red faction equipment can be recolored; custom skin/hair for player characters remains independent.

- Princess: delighted to receive unlimited cake, exuberant.
- Prince: vain and spoiled, pompadour and tilted crown; complains about transportation.
- King: pompous, grand beard, scepter and ermine; expects dignity even during a chaotic escape.
- Queen: sharp matriarch, updo and bejeweled gown, uses a fan; critiques rescue attempts.

Potential variants: capture/rescue one royal, a rotating royal roster, simultaneous multi-royal rescue, or combined royal ransom and treasury objectives. These are modes to prototype, not finalized win conditions. Preserve the role of existing size/weight and multi-carrier systems. All humanoid hands should have five digits.

## Royal Heist: a scalable, divisible objective
Deliver gold from a neutral hoard or rival treasury into your team's deposit zone. Size/mass/load trades off amount per trip versus movement speed, capacity, coordination and risk. Initial presentation tiers (amounts and speeds TBD): small bag (one agile player); large sack (one slow player or optional helper); chest (ideally two carriers); mega hoard (ideally four cooperating carriers, wooden pallet). Gold in a vault visibly increases/decreases as amounts change. Determine separate match-objective gold versus any existing wood/ore/construction economy to prevent accidental conversion or loss.

Design questions: pickup/drop/contest ownership; split or combine packages; transfer or add carriers mid-route; damage interruptions; deposit threshold and score; how dropped gold returns or can be stolen; mounted carrying; maximum visual/collision footprint; disconnect recovery. A gold stack must conserve value atomically on split/merge. Test fast small-bag routes against risky high-value escorts without making one universally superior. A diagram is illustrative only; gold should be neutral when unclaimed and visibly faction-marked when owned/deposited.

## Story campaign — The War of the Feastbreakers
Proposed solo and up-to-four-player co-op adventures across a series of original arena encounters. A group of villains interrupts the annual feast, seizes royal hostages and mistakenly awakens the enormous banquet mimic. Use campaign fights to teach movement, environmental interaction, class utility, rescues, duos and four-player ultra moves. Every fight needs stage-specific patterns, clearly telegraphed windows, recoverable errors, and workable counters for solo/small teams without rigid class locks. Optional cosmetic awards, lore and campaign unlocks are safer than exclusive competitive power.

| Boss | Visual and personality | Encounter pattern | Example counterplay / next stage |
|---|---|---|---|
| Sir Loin | Huge arrogant knight, platter shield, tiny angry pony | Armored charges, sweeping cleaver-shaped sword, rebound off arena props | Dodge before a charge, bait wall collision, attack exposed armor |
| Mother Meringue | Dramatic pastry witch and giant enchanted dough familiar | Rolling-pin strikes, frosting zones, animated dough minions | Avoid sticky zones, interrupt casting, deactivate oven/familiar |
| Duchess of Debt | Aristocrat in articulated vault walker, receipts flying | Crab claws, treasure projectiles, temporary armor, stolen gold | Break armor panels, contest dropped coins or activate neutral switches |
| Grand Inquisibun | Irate rabbit judge, spectacles and carrot gavel | Gavel shockwaves and themed verdict zones, summoned court bailiffs | Read safe sectors, avoid telegraphed slams, stagger gavel |
| Clockwork Jester | Mechanical marionette, dual mask and spring mallet | Rotating hazards, switches, timed platform changes, rising tempo | Hit exposed winding mechanism after attacks; maintain permanent escape paths |
| The Banquet Beast | Sentient royal banquet table, candelabra crown, giant mouth | Fork volleys, charging clawed legs, moving furniture and transformation phase | Shield or dodge, attack leg joints, optional cinematic four-player combo for stagger phase; solo alternative |

Campaign dialogue should be irreverent, silly, and exaggerated: every villain has a distinct voice, entrance and defeat animation.

## Neutral battlefield monsters
Separate from player-owned summons. Some are timed/announced contestable mini-boss encounters in a bounded neutral arena. Some are temporary neutral environmental hazards. Never place persistent boss attacks in spawn rooms or make them the sole access to mandatory rescue routes.

| Map | Creature | Type | Proposed effect |
|---|---|---|---|
| Meadow River | Honkzilla, three-headed royal goose | Challenge | Honk of Doom: single large sonic knockback wave |
| Sunken Causeway | The Bogfather, giant swamp frog | Challenge | Sticky Situation: single temporary tongue grapple; no direct bypass of carrier/objective rules |
| Harvest Keep | Pumpkinstein, angry vine-limbed pumpkin | Hazard | Telegraphed rolls destroy eligible hedges; can be avoided or redirected |
| Twin-Mesa Rift | Gravel Gobbler, living sandstone colossus | Challenge | Stone Skin: short defensive armor power, not permanent invulnerability |
| Shipwreck Cove | Captain Inkbeard, pirate kraken | Challenge | Ink Storm: limited-duration obscuring cloud with readable team cues and counterplay |
| Caldera Crucible | Lava Loaf, volcanic salamander | Challenge | Magma Belch: telegraphed fire cone |
| Spore Hollow | The Big Morel, root-limbed mushroom | Challenge | Fungal Frenzy: temporary illusion decoys; preserve accessibility/essential UI |
| Neon Hex Matrix | Unit 404, rogue custodian machine | Hazard | Brief announced route/conveyor disruption; control relay can redirect it |
| Ares Crater | Moon Moo, giant three-eyed alien cow | Challenge | Gravimoo: bounded, short-lived low-gravity field |

### Reward and multiplayer balancing (proposed)
- Reward may be a temporary charge or a claimable relic in the contested boss arena. Avoid permanent stat stacking, simple last-hit steal, objective teleport exploits or mandatory pre-match farming.
- Announce spawn/timing and boss attack zones with visual shape and audio in addition to color. Show reward possession and expiry, allow visible counterplay. Use bounded leash/patrol paths, predictable resets and anti-spawn protection.
- Reward team participation and control with a fair claim mechanic; prevents one team hiding until the final blow. A dropped or expired relic resets. Limit simultaneous bosses and super effects for 16v16 performance. Bosses should be useful optional strategic trade-offs and not replace royal rescue/treasure capture.
- Boss phase, hitboxes, damage, reward claim and terrain changes must be synchronized across multiplayer. Test max-size royals, 4-rider mounts, player summons, team-ups and environmental hazards at the same time.

## Team-up hooks
Leverage the earlier combat design note (90 race/class combinations, selected duo and curated four-player ultra moves). Example pairings for review: Warrior + Priest protection burst; Ninja + Thief coordinated vulnerable-joint attack; Mage + Alchemist elemental burst; Bard + Jester distracts monster. An ultra can open a stagger window, but ordinary solo and smaller-team counterplay must remain viable. Design names, exact requirements, numbers and animations later.

## Concept art
- Royal Ransom — The Extended Family: five growth stages each for Prince, King, Queen.
- Royal Heist — Take the Money and Run: gold load tier silhouettes and different carrier counts.
- The Feastbreakers — Story Bosses: six original villain concepts.
- Wild Things — Battlefield Bosses & Hazards: nine original neutral creature concepts.
- Story Mode — The Final Feast / Multiplayer — Honk of Doom: encounter composition and relative scale concept. The rabbit-like healer in the story encounter is an illustration inconsistency (not a new playable race or the same boss). Treat that as a placeholder; use approved race/class models and healer equipment instead.
All images are visual development, not final in-engine assets. Verify exact humanoid hand digit counts, neutral faction markings, class silhouette readability and relative boss collision scale during production.
