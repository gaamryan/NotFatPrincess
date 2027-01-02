export type ClassId='warrior'|'ninja'|'priest'|'mage'|'necromancer'|'royalChef';
export type RaceId='human'|'elf'|'dwarf'|'orc'|'goblin'|'beastfolk';
export type Slot='standard'|'charged'|'secondary'|'secondaryCharge'|'special';
export type Move={name:string;damage:number;heal:number;range:number;cooldown:number;kind:'strike'|'guard'|'blink'|'heal'|'burst'|'summon';};
const move=(name:string,kind:Move['kind'],damage:number,heal:number,range:number,cooldown:number):Move=>({name,kind,damage,heal,range,cooldown});
export const CLASSES:Record<ClassId,Record<Slot,Move>>={
 warrior:{standard:move('Sword slash','strike',15,0,1.7,.45),charged:move('Overhead cleave','strike',33,0,2.2,1.2),secondary:move('Shield guard','guard',0,0,0,.35),secondaryCharge:move('Shield bash','strike',18,0,1.9,2),special:move('Royal wrecking ball','burst',40,0,3.5,14)},
 ninja:{standard:move('Quick cut','strike',11,0,1.6,.28),charged:move('Crosscut','strike',28,0,2.2,1),secondary:move('Shadow step','blink',0,0,2.4,2.5),secondaryCharge:move('Smoke leap','blink',0,0,4,4),special:move('Hundred angry shadows','burst',36,0,3.2,14)},
 priest:{standard:move('Staff bonk','strike',9,0,1.9,.55),charged:move('Sanctified thump','strike',20,0,2.6,1.3),secondary:move('Blessing','heal',0,18,4,2),secondaryCharge:move('Mass blessing','heal',0,32,5.5,4.5),special:move('Miracle of questionable paperwork','heal',0,60,7,18)},
 mage:{standard:move('Spark','strike',12,0,4,.55),charged:move('Fire lance','strike',30,0,6,1.3),secondary:move('Frost burst','burst',15,0,3,3),secondaryCharge:move('Ice crash','burst',28,0,4.5,5),special:move('Weather complaint','burst',45,0,6,18)},
 necromancer:{standard:move('Hex bolt','strike',11,0,4,.6),charged:move('Grave bolt','strike',29,0,5,1.4),secondary:move('Bone buddy','summon',12,0,4,5),secondaryCharge:move('Bone committee','summon',25,0,5,8),special:move('Undead overtime','summon',44,0,6,20)},
 royalChef:{standard:move('Pan smack','strike',14,0,1.6,.45),charged:move('Sizzling skillet','strike',30,0,2.1,1.2),secondary:move('Snack break','heal',0,15,3,2.5),secondaryCharge:move('Emergency banquet','heal',0,32,4,6),special:move('Kitchen catastrophe','burst',42,0,4.5,18)}
};
export const RACES:Record<RaceId,{height:number;width:number;secondary:string;modifier:{damage:number;heal:number;range:number;cooldown:number}}>={
 human:{height:1,width:1,secondary:'Versatile',modifier:{damage:1,heal:1,range:1,cooldown:.9}},
 elf:{height:1.12,width:.82,secondary:'Far-reaching',modifier:{damage:.93,heal:1,range:1.25,cooldown:1.1}},
 dwarf:{height:.78,width:1.22,secondary:'Stalwart',modifier:{damage:1.2,heal:1.15,range:.8,cooldown:1.12}},
 orc:{height:1.22,width:1.32,secondary:'Brutal',modifier:{damage:1.3,heal:.9,range:1,cooldown:1.25}},
 goblin:{height:.72,width:.83,secondary:'Scrappy',modifier:{damage:.85,heal:.9,range:1,cooldown:.7}},
 beastfolk:{height:1.07,width:1.08,secondary:'Wild',modifier:{damage:1.1,heal:1,range:1.15,cooldown:1.1}}
};
export function resolveMove(c:ClassId,r:RaceId,slot:Slot):Move{
 const m=CLASSES[c][slot]; if(slot==='standard'||slot==='charged')return {...m};
 const a=RACES[r];return {...m,name:a.secondary+' '+m.name,damage:m.damage*a.modifier.damage,heal:m.heal*a.modifier.heal,range:m.range*a.modifier.range,cooldown:m.cooldown*a.modifier.cooldown};
}
export const PAIRS:Record<string,string>={'priest+warrior':'Holy wrecking ball','ninja+warrior':'Shield-assisted ambush','ninja+priest':'Divine disappearing act'};
export function teamMove(classes:ClassId[]):string|undefined {if(classes.length===4&&new Set(classes).size===4)return 'Royal catastrophe';if(classes.length===2)return PAIRS[classes.slice().sort().join('+')];}
