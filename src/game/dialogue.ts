import { UnitClass } from '../types';

export interface SpeechBubble {
  id: number;
  unitId: number;
  isPrincess?: boolean;
  princessTeam?: 'blue' | 'red';
  text: string;
  timer: number;
  maxTimer: number;
  color: string;
}

const LINES = {
  feedCake: [
    'NOM NOM NOM! 🍰',
    'Ooh, strawberry!',
    'Just one more slice…',
    'My royal corset!',
    'Delicious!',
    'Who baked this?! Genius!',
    'Extra frosting please!',
    'Second breakfast!',
  ],
  carryingHeavy: [
    "She's heavy!!",
    'Who fed her?!',
    'MY BACK!!',
    'HELP ME LIFT!',
    'Lay off the cake!',
    'Lift with the knees!',
    'She ate a whole bakery!',
    'Need two more pals!',
  ],
  rescued: [
    'Freedom at last!',
    'Carry me gently!',
    'Onward, peasants!',
    'Huzzah!',
    'To the throne!',
    'Watch the crown!',
  ],
  chopTree: [
    'Timber!! 🪵',
    'Take THAT, oak!',
    'Chop chop!',
    'Sorry, Mr. Tree!',
    'Lumberjack energy!',
    'More planks incoming!',
    'One swing closer!',
    'Nice rings!',
  ],
  mineOre: [
    'Shiny rock! 💎',
    'Clink clink!',
    'Ooh, sparkly!',
    'Upgrades, baby!',
    'Found the good stuff!',
    'Heavy metal!',
    'Mining away!',
  ],
  catapult: [
    'FIRE IN THE HOLE! 🪨',
    'Special delivery!',
    'YEET the boulder!',
    'Heads up over there!',
    'Express rock mail!',
    'Incoming surprise!',
  ],
  powerup: [
    'POWER UP!! ⚡',
    'Oh yeah!!',
    'Feeling spicy!',
    'Unstoppable!',
    'Jackpot!',
    'Secret unlocked! ✨',
  ],
  warCry: ['CHAAAARGE!', 'FOR CAKE!', 'HEY YOU!', 'RAAAAWR!', 'BRING IT ON!', 'NO MERCY!'],
  chicken: ['CLUCK?! 🐔', 'Bawk bawk!', 'Not the feathers!', 'OH CLUCK!', 'Where are my arms?!'],
  heal: ['Be healed! ✨', 'Shiny!', 'No splats today!', 'Feel better!', 'Sparkle cure!'],
  repair: ['Hammer time! ⚒️', 'Fixy fixy!', 'Patch it up!', 'Good as new!', 'More nails!'],
  volley: ['Arrows away! 🏹', 'Look up!', 'Duck!!', 'It is raining arrows!'],
  dash: ['Zoom zoom!', 'Run away!', 'Not today!', 'Catch me if you can!'],
  bonk: ['BONK!', 'Ow, my hat!', 'Tis a scratch!', 'Oops!', 'Gotcha!'],
  ufo: ['BEAM ME UP?! 🛸', 'Whoa! Aliens!', 'NOT THE COWS!', 'Laser party!'],
  golem: ['CAKE GOLEM!! 🗿', 'GIANT INCOMING!', 'Run! Big boy!', 'Fee fi fo frosting!'],
  onThrone: ['Comfy throne! 👑', 'Victory smells sweet!', 'Bring me tea!', 'Finally!'],
};

export const FUNNY_KO_LINES: string[] = [
  'went splat!',
  'went REALLY splat!',
  'is flat as a pancake!',
  'will never live that down!',
  'was folded like laundry!',
  'became modern art!',
  'forgot how shields work!',
  'got turned into confetti!',
  'was bonked into orbit!',
  'needs a very tiny band-aid!',
  'met the cake chef in the sky!',
  'took a surprise dirt nap!',
  'lost their hat AND their dignity!',
  'got yeeted to next Tuesday!',
  'is rethinking their career choice!',
  'tripped on a daisy!',
  'got buttered like toast!',
  'was politely disassembled!',
  'achieved horizontal mode!',
  'should have eaten more cake!',
  'is now a decorative rug!',
  'got bonked so hard it echoed!',
  'went boing, then splat!',
  'signed up for the wrong team!',
  'got roasted (medium rare)!',
  'discovered gravity!',
  'was sent back to spawn express!',
  'needs an extra-large ice pack!',
];

export function pickLine(key: keyof typeof LINES): string {
  const arr = LINES[key];
  return arr[Math.floor(Math.random() * arr.length)];
}

export function pickFunnyKO(attackerName: string | null, targetName: string): string {
  const line = FUNNY_KO_LINES[Math.floor(Math.random() * FUNNY_KO_LINES.length)];
  if (attackerName && Math.random() < 0.45) {
    return `${attackerName} made ${targetName} ${line.replace(/^is |^was |^got |^went /, '') === line ? line : line}`;
  }
  return `${targetName} ${line}`;
}

export const CLASS_ABILITY_INFO: Record<
  UnitClass,
  { name: string; cooldown: number; icon: string; desc: string }
> = {
  villager: { name: 'Panic Dash', cooldown: 4.5, icon: '💨', desc: 'Burst of speed to grab hats or dodge danger!' },
  worker: { name: 'Repair Wave', cooldown: 8.0, icon: '🛠️', desc: 'Repairs nearby friendly gates, bridges & catapults!' },
  warrior: { name: 'Royal Warcry', cooldown: 7.5, icon: '📯', desc: 'Knockback roar shockwave + brief shield burst!' },
  ranger: { name: 'Arrow Volley', cooldown: 8.5, icon: '🌧️', desc: 'Rains 7 arrows from the sky at your aim point!' },
  mage: { name: 'Chicken Poof!', cooldown: 10.0, icon: '🐔', desc: 'Polymorphs nearby foes into tiny clucking chickens!' },
  priest: { name: 'Sanctuary', cooldown: 9.5, icon: '🌟', desc: 'Golden AoE burst that heals every nearby ally!' },
};
