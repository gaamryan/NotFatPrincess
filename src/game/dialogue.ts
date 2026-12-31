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
  ],
  carryingHeavy: [
    "She's heavy!!",
    'Who fed her?!',
    'MY BACK!!',
    'HELP ME LIFT!',
    'Lay off the cake!',
  ],
  rescued: [
    'Freedom at last!',
    'Carry me gently!',
    'Onward, peasants!',
    'Huzzah!',
  ],
  warCry: ['CHAAAARGE!', 'FOR CAKE!', 'HEY YOU!', 'RAAAAWR!'],
  chicken: ['CLUCK?! 🐔', 'Bawk bawk!', 'Not the feathers!', 'OH CLUCK!'],
  heal: ['Be healed! ✨', 'Shiny!', 'No splats today!', 'Feel better!'],
  repair: ['Hammer time! ⚒️', 'Fixy fixy!', 'Patch it up!', 'More wood!'],
  volley: ['Arrows away! 🏹', 'Look up!', 'Duck!!'],
  dash: ['Zoom zoom!', 'Run away!', 'Not today!'],
  bonk: ['BONK!', 'Ow, my hat!', 'Tis a scratch!', 'Oops!'],
  onThrone: ['Comfy throne! 👑', 'Victory smells sweet!', 'Bring me tea!'],
};

export function pickLine(key: keyof typeof LINES): string {
  const arr = LINES[key];
  return arr[Math.floor(Math.random() * arr.length)];
}

export const CLASS_ABILITY_INFO: Record<
  UnitClass,
  { name: string; cooldown: number; icon: string; desc: string }
> = {
  villager: {
    name: 'Panic Dash',
    cooldown: 4.5,
    icon: '💨',
    desc: 'Burst of speed to grab hats or dodge danger!',
  },
  worker: {
    name: 'Repair Wave',
    cooldown: 8.0,
    icon: '🛠️',
    desc: 'Repairs nearby friendly gates, bridges & catapults!',
  },
  warrior: {
    name: 'Royal Warcry',
    cooldown: 7.5,
    icon: '📯',
    desc: 'Knockback roar shockwave + brief shield burst!',
  },
  ranger: {
    name: 'Arrow Volley',
    cooldown: 8.5,
    icon: '🌧️',
    desc: 'Rains 7 arrows from the sky at your aim point!',
  },
  mage: {
    name: 'Chicken Poof!',
    cooldown: 10.0,
    icon: '🐔',
    desc: 'Polymorphs nearby foes into tiny clucking chickens!',
  },
  priest: {
    name: 'Sanctuary',
    cooldown: 9.5,
    icon: '🌟',
    desc: 'Golden AoE burst that heals every nearby ally!',
  },
};
