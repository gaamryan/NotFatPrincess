export interface PowerUpDef {
  id: string;
  name: string;
  emoji: string;
  color: number;
  css: string;
  effect: 'speed' | 'shield' | 'fury' | 'heal' | 'wood' | 'ore' | 'golden_cake' | 'relic' | 'bounce';
  value: number;
  desc: string;
}

/**
 * 35 total power-ups (5 core + 30 extra themed collectibles!)
 */
export const POWERUP_CATALOG: PowerUpDef[] = [
  { id: 'speed', name: 'Speed Boots', emoji: '⚡', color: 0x00f5d4, css: '#00f5d4', effect: 'speed', value: 8, desc: '+48% sprint speed for 8s!' },
  { id: 'shield', name: 'Golden Shield', emoji: '🛡️', color: 0x4cc9f0, css: '#4cc9f0', effect: 'shield', value: 6, desc: 'Invulnerability aura for 6s!' },
  { id: 'fury', name: 'Fury Hammer', emoji: '💥', color: 0xff595e, css: '#ff595e', effect: 'fury', value: 8, desc: 'Heals +45 HP & fury surge!' },
  { id: 'golden_cake', name: 'Golden Cake', emoji: '🍰', color: 0xffd166, css: '#ffd166', effect: 'golden_cake', value: 2, desc: '+2 Weight Tiers to enemy princess!' },
  { id: 'relic', name: 'Relic Orb', emoji: '🔮', color: 0xc77dff, css: '#c77dff', effect: 'relic', value: 1, desc: 'Collect 3 to summon a Team Boss!' },
  // 30 additional fun power-ups!
  { id: 'rocket_socks', name: 'Rocket Socks', emoji: '🧦', color: 0xff9f1c, css: '#ff9f1c', effect: 'speed', value: 10, desc: 'Zoom past the whole army!' },
  { id: 'espresso', name: 'Triple Espresso', emoji: '☕', color: 0x8d5524, css: '#8d5524', effect: 'speed', value: 9, desc: 'Maximum jittery speed!' },
  { id: 'wind_walk', name: 'Wind Walk', emoji: '🌬️', color: 0xa8dadc, css: '#a8dadc', effect: 'speed', value: 7, desc: 'Breezy flank dash!' },
  { id: 'sugar_rush', name: 'Sugar Rush', emoji: '🍭', color: 0xff8fab, css: '#ff8fab', effect: 'speed', value: 8, desc: 'Frosting-fueled sprint!' },
  { id: 'roller_skates', name: 'Royal Skates', emoji: '🛼', color: 0x72efdd, css: '#72efdd', effect: 'speed', value: 8, desc: 'Glide across every bridge!' },
  { id: 'iron_skin', name: 'Iron Skin', emoji: '🪨', color: 0x9aa5b1, css: '#9aa5b1', effect: 'shield', value: 5, desc: 'Solid granite toughness!' },
  { id: 'bubble_guard', name: 'Bubble Guard', emoji: '🫧', color: 0x90e0ef, css: '#90e0ef', effect: 'shield', value: 5, desc: 'Pop-proof magic shield!' },
  { id: 'crown_bless', name: 'Crown Blessing', emoji: '👑', color: 0xffd166, css: '#ffd166', effect: 'shield', value: 7, desc: 'Royal protection aura!' },
  { id: 'star_armor', name: 'Star Armor', emoji: '🌟', color: 0xffe066, css: '#ffe066', effect: 'shield', value: 6, desc: 'Sparkling hero shield!' },
  { id: 'thorn_coat', name: 'Thorn Coat', emoji: '🌵', color: 0x52b788, css: '#52b788', effect: 'shield', value: 5, desc: 'Prickly royal guard!' },
  { id: 'mega_heal', name: 'Mega Potion', emoji: '🧪', color: 0x52e07c, css: '#52e07c', effect: 'heal', value: 90, desc: 'Big glowing HP restore!' },
  { id: 'apple_pie', name: 'Warm Apple Pie', emoji: '🥧', color: 0xf4a261, css: '#f4a261', effect: 'heal', value: 75, desc: 'Grandma-approved healing!' },
  { id: 'honey_jar', name: 'Golden Honey', emoji: '🍯', color: 0xffb703, css: '#ffb703', effect: 'heal', value: 65, desc: 'Sweet HP top-off!' },
  { id: 'soup_bowl', name: 'Knight Soup', emoji: '🍲', color: 0xe76f51, css: '#e76f51', effect: 'heal', value: 80, desc: 'Restores warmth & courage!' },
  { id: 'berry_bunch', name: 'Sky Berries', emoji: '🫐', color: 0x4895ef, css: '#4895ef', effect: 'heal', value: 55, desc: 'Juicy quick snack!' },
  { id: 'titan_juice', name: 'Titan Juice', emoji: '💪', color: 0xe63946, css: '#e63946', effect: 'fury', value: 10, desc: 'Huge slam power surge!' },
  { id: 'chili_pepper', name: 'Dragon Chili', emoji: '🌶️', color: 0xd00000, css: '#d00000', effect: 'fury', value: 9, desc: 'Spicy battle rage!' },
  { id: 'battle_drum', name: 'War Drum', emoji: '🥁', color: 0xb56576, css: '#b56576', effect: 'fury', value: 8, desc: 'Inspires furious swings!' },
  { id: 'viking_horn', name: 'Horn of Cake', emoji: '📯', color: 0xf4a261, css: '#f4a261', effect: 'fury', value: 9, desc: 'Unleashes hero strength!' },
  { id: 'lightning_tea', name: 'Lightning Tea', emoji: '🍵', color: 0x70e000, css: '#70e000', effect: 'fury', value: 7, desc: 'Zappy quick reflexes!' },
  { id: 'wood_crate', name: 'Timber Crate', emoji: '🪵', color: 0xb87943, css: '#b87943', effect: 'wood', value: 8, desc: '+8 Team Wood stockpile!' },
  { id: 'plank_stack', name: 'Bridge Bundle', emoji: '🏗️', color: 0x9c6644, css: '#9c6644', effect: 'wood', value: 10, desc: '+10 Team Wood stockpile!' },
  { id: 'ore_cache', name: 'Crystal Cache', emoji: '💎', color: 0x48cae4, css: '#48cae4', effect: 'ore', value: 6, desc: '+6 Team Ore stockpile!' },
  { id: 'gold_nugget', name: 'Royal Nugget', emoji: '🪙', color: 0xffd166, css: '#ffd166', effect: 'ore', value: 8, desc: '+8 Team Ore stockpile!' },
  { id: 'anvil_kit', name: 'Master Anvil', emoji: '⚒️', color: 0x8ea0b5, css: '#8ea0b5', effect: 'ore', value: 5, desc: '+5 Team Ore stockpile!' },
  { id: 'frost_tart', name: 'Frosting Tart', emoji: '🧁', color: 0xffafcc, css: '#ffafcc', effect: 'golden_cake', value: 1, desc: '+1 Weight Tier to enemy princess!' },
  { id: 'donut_box', name: 'Royal Donuts', emoji: '🍩', color: 0xff8fab, css: '#ff8fab', effect: 'golden_cake', value: 1, desc: 'Surprise royal dessert!' },
  { id: 'bouncy_boot', name: 'Spring Boots', emoji: '🦘', color: 0x06d6a0, css: '#06d6a0', effect: 'bounce', value: 1, desc: 'BOING! Sky-high comic hop!' },
  { id: 'star_relic', name: 'Astral Relic', emoji: '🌠', color: 0x9b5de5, css: '#9b5de5', effect: 'relic', value: 1, desc: 'Charges Team Boss summon!' },
  { id: 'chaos_gem', name: 'Chaos Gem', emoji: '🧿', color: 0x3a86ff, css: '#3a86ff', effect: 'relic', value: 1, desc: 'Awakens giant monsters!' },
];

export function pickRandomPowerUp(): PowerUpDef {
  return POWERUP_CATALOG[Math.floor(Math.random() * POWERUP_CATALOG.length)];
}
