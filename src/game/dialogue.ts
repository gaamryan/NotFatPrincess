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
    'Timber!! 🪵', 'Take THAT, oak!', 'Chop chop!', 'Sorry, Mr. Tree!',
    'Lumberjack energy!', 'More planks incoming!', 'One swing closer!', 'Nice rings!',
    'Wood you look at that!', 'I am the Lorax’s rival!', 'Branch manager here!',
    'Logging in!', 'Cedar later!', 'Birch, please!', 'Tree-mendous swing!',
    'Saw that coming!', 'Pine and dandy!', 'Splinter time!', 'Build ALL the bridges!',
    'Deforestation for royalty!',
  ],
  mineOre: [
    'Shiny rock! 💎', 'Clink clink!', 'Ooh, sparkly!', 'Upgrades, baby!',
    'Found the good stuff!', 'Heavy metal!', 'Mining away!', 'Rock and roll!',
    'Crystal clear!', 'Ore-some!', 'Granite power!', 'Pickaxe goes ting!',
    'Gneiss find!', 'Don’t take it for granite!', 'Shale we continue?',
    'Pure treasure!', 'Hat machine fuel!', 'Sparkle sparkle!', 'Diggy diggy hole!',
  ],
  catapult: [
    'FIRE IN THE HOLE! 🪨', 'Special delivery!', 'YEET the boulder!', 'Heads up over there!',
    'Express rock mail!', 'Incoming surprise!', 'Catch this pebble!', 'Say cheese!',
    'Long-distance bonk!', 'From our castle with love!', 'Tactical boulder!',
    'Return to sender!', 'Hope they have helmets!', 'Sky rock incoming!',
    'Oops, wrong zip code!', 'Free shipping!', 'Boom delivery!',
  ],
  powerup: [
    'POWER UP!! ⚡', 'Oh yeah!!', 'Feeling spicy!', 'Unstoppable!',
    'Jackpot!', 'Secret unlocked! ✨', 'WHOA, shiny!', 'Behold my final form!',
    'Did you see that?!', 'Mama, I made it!', 'Delicious buffs!', 'Taste the rainbow!',
    'Extra crunchy power!', 'I can see sound!', 'Level UP energy!',
    'No refunds for enemies!', 'Cheat code vibes!', 'Royal upgrade!',
  ],
  warCry: [
    'CHAAAARGE!', 'FOR CAKE!', 'HEY YOU!', 'RAAAAWR!', 'BRING IT ON!', 'NO MERCY!',
    'EAT STEEL, CHUM!', 'GET OUTTA MY WAY!', 'BONK INCOMING!', 'FOR THE CROWN!',
    'MY TURN, BABY!', 'TASTE MY HAMMER!', 'WHO WANTS SOME?!', 'LEEROY—CAKE!!',
    'HOLD MY FROSTING!', 'NO RETREAT!',
  ],
  thankYou: [
    'Bless your tiny hat!', 'You saved my bacon!', 'I owe you a cake slice!',
    'My hero! Pass the frosting!', 'Appreciate you, legend!', 'Thanks, pal!',
    'Best teammate ever!', 'You rock!', 'Almost went splat—thanks!', 'Drinks are on me!',
  ],
  chicken: ['CLUCK?! 🐔', 'Bawk bawk!', 'Not the feathers!', 'OH CLUCK!', 'Where are my arms?!'],
  heal: ['Be healed! ✨', 'Shiny!', 'No splats today!', 'Feel better!', 'Sparkle cure!'],
  repair: ['Hammer time! ⚒️', 'Fixy fixy!', 'Patch it up!', 'Good as new!', 'More nails!'],
  volley: ['Arrows away! 🏹', 'Look up!', 'Duck!!', 'It is raining arrows!'],
  dash: ['Zoom zoom!', 'Run away!', 'Not today!', 'Catch me if you can!'],
  bonk: ['BONK!', 'Ow, my hat!', 'Tis a scratch!', 'Oops!', 'Gotcha!'],
  ufo: ['BEAM ME UP?! 🛸', 'Whoa! Aliens!', 'NOT THE COWS!', 'Laser party!'],
  golem: ['CAKE GOLEM!! 🗿', 'GIANT INCOMING!', 'Run! Big boy!', 'Fee fi fo frosting!'],
  onThrone: ['Comfy throne! 👑', 'Victory smells sweet!', 'Bring me tea!', 'Finally!'],
  deathYell: [
    'AAARGH!! @#$%!',
    'OH FUDGE—!!',
    'MY SPLEEN!!',
    'SH#T, MY HAT!!',
    'SON OF A SCONE!!',
    'WHOA—CRUD!!',
    'TELL MY MOM I ATE CAKE!',
    'NOT THE FACE!!',
    'DANG IT, BARBARA!!',
    'FORK ME!!',
    'OH, BISCUITS!!',
    'WHAT THE FLUFF?!',
    'AW, HECK NO!!',
    'MOTHERHUBBARD!!',
    'I BLAME LAG!!',
    'OOOH, CRAP!!',
    'MY GOOD TUNICS!!',
    'NOOOO, MY DIGNITY!!',
    'WELL, CRUMB!!',
    'BULL-BALONEY!!',
    'WHOA—SWEET MUFFINS!!',
    'GOSH DARN IT!!',
    'FUDGE-NUGGETS!!',
    'OUCH, MY EVERYTHING!!',
    'HEY! THAT WAS RUDE!',
    'NOPE! I QUIT!!',
    'BLECH—SPLAT!!',
    'CURSES, FOILED!!',
    'WHO INVITED THAT GUY?!',
    'I REGRET NOTHING!!',
    'MY TINY LEGS!!',
    'OH, FIDDLESTICKS!!',
    'BASTION OF BUTTER—OW!',
    'WAIT, I WASN’T READY!',
    'SO… FLAT…',
    'DELETE MY BROWSER HISTORY!',
    'OH SHIT!!',
    'GOD HELP ME!!',
    'WHAT THE FUCK?!',
    'I HAVE FOOD BEING DELIVERED!',
    'MY UBER IS GONNA MISS ME!',
    'I’M GONNA MISS THE MOVIE!',
    'WHO LEFT THE OVEN ON?!',
    'MY DOG’S ALONE!',
    'I JUST BOUGHT THOSE BOOTS!',
    'TELL MY EX I WON!',
    'I FORGOT TO SAVE!!',
    'MY LAUNDRY’S IN THE WASHER!',
    'NOOO, MY STREAK!!',
    'I WAS ONE DAY FROM RETIREMENT!',
  ],
};

export const FUNNY_KO_LINES: string[] = [
  'went splat!', 'went REALLY splat!', 'is flat as a pancake!', 'will never live that down!',
  'was folded like laundry!', 'became modern art!', 'forgot how shields work!', 'got turned into confetti!',
  'was bonked into orbit!', 'needs a very tiny band-aid!', 'met the cake chef in the sky!', 'took a surprise dirt nap!',
  'lost their hat AND their dignity!', 'got yeeted to next Tuesday!', 'is rethinking their career choice!', 'tripped on a daisy!',
  'got buttered like toast!', 'was politely disassembled!', 'achieved horizontal mode!', 'should have eaten more cake!',
  'is now a decorative rug!', 'got bonked so hard it echoed!', 'went boing, then splat!', 'signed up for the wrong team!',
  'got roasted (medium rare)!', 'discovered gravity!', 'was sent back to spawn express!', 'needs an extra-large ice pack!',
  // 100+ additional hilarious KO statuses!
  'got bonked into next week!', 'is now 2D!', 'tried hugging a hammer!', 'pressed the wrong button!',
  'forgot to duck!', 'got turned into a crepe!', 'was served sunny side down!', 'got out-caked!',
  'ate too much knuckle sandwich!', 'is napping professionally!', 'became lawn furniture!', 'forgot their helmet at home!',
  'got recycled into pixels!', 'lost a staring contest with a boulder!', 'got bounced like a ping-pong ball!', 'went full noodle!',
  'was politely returned to sender!', 'became a cautionary tale!', 'got steamrolled by chibi power!', 'is admiring the clouds!',
  'got bonked with maximum style!', 'needs a royal chiropractor!', 'is practicing their floor routine!', 'got promoted to spectator!',
  'tried blocking with their face!', 'got flipped like a burger!', 'was vanquished by sheer silliness!', 'went poof in dramatic fashion!',
  'forgot to read the manual!', 'got caught daydreaming about pie!', 'is now a permanent puddle!', 'got sent to the shadow bakery!',
  'slipped on a rogue crumb!', 'got booped too hard!', 'became a speed bump!', 'was bonked for science!',
  'got turned into soup!', 'entered low-power mode!', 'lost to gravity again!', 'is taking five (seconds)!',
  'got scrambled like breakfast!', 'tried fighting the catapult!', 'is now officially squishified!', 'got knocked into a cutscene!',
  'forgot to zig when they zagged!', 'got politely escorted to respawn!', 'became medieval confetti!', 'is seeing tiny spinning ducks!',
  'got hit by the plot twist!', 'was bonked by destiny!', 'forgot health potions existed!', 'is horizontal and thriving!',
  'got out-played by a cake slice!', 'took the scenic route to spawn!', 'got compressed into a zip file!', 'is buffering…',
  'got bonked into a new timezone!', 'failed the vibe check!', 'is now a flat royal crest!', 'got toasted like a marshmallow!',
  'tried negotiating with a bomb!', 'got dropped like a hot scone!', 'became a grass stain!', 'forgot they were low HP!',
  'got yeeted by pure teamwork!', 'was unplugged briefly!', 'is counting ceiling stars!', 'got bonked with love!',
  'dropped their crown of confidence!', 'got flattened into a coaster!', 'is rebooting…', 'got hit so hard their hat filed a complaint!',
  'was defeated by an enthusiastic peasant!', 'got turned into a waffle!', 'is taking a tactical flop!', 'got launched into orbit!',
  'was out-bonked in record time!', 'got caught without a hat!', 'is pretending to be a bush!', 'got bonked straight to brunch!',
  'experienced rapid unscheduled flattening!', 'got politely crit-hit!', 'forgot the safe word is BLOCK!', 'is resting their eyes!',
  'got spun like a fidget toy!', 'lost rock-paper-hammer!', 'got yeeted over the hedge!', 'is now a lawn ornament!',
  'tried catching a fireball!', 'got chomped by a trap!', 'was gently launched into history!', 'got bonked off the minimap!',
  'is signing autographs on the dirt!', 'got toasted, buttered, and served!', 'went full ragdoll!', 'needs a dramatic slow-mo replay!',
  'got sent to the respawn lounge!', 'is filing a bonk report!', 'got turned into strawberry jam!', 'won first prize in splatting!',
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
  villager:  { name: 'Panic Dash', cooldown: 4.5, icon: '💨', desc: 'Burst of speed to grab hats or dodge danger!' },
  worker:    { name: 'Repair Wave', cooldown: 8.0, icon: '🛠️', desc: 'Repairs nearby friendly gates, bridges & catapults!' },
  warrior:   { name: 'Royal Warcry', cooldown: 7.5, icon: '📯', desc: 'Knockback roar shockwave + brief shield burst!' },
  ranger:    { name: 'Arrow Volley', cooldown: 8.5, icon: '🌧️', desc: 'Rains 7 arrows from the sky at your aim point!' },
  mage:      { name: 'Chicken Poof!', cooldown: 10.0, icon: '🐔', desc: 'Polymorphs nearby foes into tiny clucking chickens!' },
  priest:    { name: 'Sanctuary', cooldown: 9.5, icon: '🌟', desc: 'Golden AoE burst that heals every nearby ally!' },
  ninja:     { name: 'Smoke Dash', cooldown: 5.5, icon: '🥷', desc: 'Blazing shadow dash that slices through enemies!' },
  pirate:    { name: 'Boom Volley', cooldown: 8.0, icon: '💣', desc: 'Blasts nearby foes with explosive cannon fire!' },
  barbarian: { name: 'Ground Slam', cooldown: 8.5, icon: '🪓', desc: 'Seismic axe slam launching whole squads skyward!' },
  thief:     { name: 'Loot Sprint', cooldown: 5.0, icon: '🗝️', desc: 'Super-speed getaway burst for princess rescues!' },
};
