import {World,spawn,clamp,type Body,type Team,TUNING} from './world.ts';
import {resolveMove,teamMove,type ClassId,type RaceId,type Slot,RACES} from './classes.ts';
import timings from './combatTiming.json' with {type:'json'};
export type ActionState={slot:Slot;elapsed:number;impact:number;duration:number;applied:boolean;serial:number};
const timingTable:Partial<Record<ClassId,Record<Slot,{impact:number;duration:number}>>>=timings;
export type Actor=Body&{action:ActionState|null;actionSerial:number;hitReact:number;id:number;classId:ClassId;race:RaceId;hp:number;cooldowns:Record<Slot,number>;facingX:number;facingZ:number;guard:number;respawn:number;ready:number;readySize:2|4;attackGlow:number};
export type Royal={team:Team;x:number;z:number;weight:number;carrier:number|null;homeX:number;homeZ:number};
export type Warning={x:number;z:number;radius:number;remaining:number;affected:number[]};
export class Match{
 world=new World(); actors:Actor[]=[]; royals:Royal[]=[]; warnings:Warning[]=[]; time=0; winner:Team|null=null; message='Rescue your royal!'; outposts:{x:number;z:number;owner:Team|null;progress:number}[]=[{x:-9,z:-7,owner:null,progress:0},{x:9,z:-7,owner:null,progress:0}]; teamCD:Record<Team,number>={blue:0,red:0};
 constructor(count=4){for(let i=0;i<count;i++)this.add(i%2?'red':'blue',(['warrior','ninja','priest','mage'] as ClassId[])[Math.floor(i/2)%4]);for(const team of ['blue','red'] as const){const x=team==='blue'?31:-31;this.royals.push({team,x,z:6,homeX:x,homeZ:6,weight:1.5,carrier:null});}}
 add(team:Team,classId:ClassId,race:RaceId='human'){const a:Actor={...spawn(team),id:this.actors.length,classId,race,hp:100,cooldowns:{standard:0,charged:0,secondary:0,secondaryCharge:0,special:0},facingX:team==='blue'?1:-1,facingZ:0,guard:0,respawn:0,ready:0,readySize:2,attackGlow:0,action:null,actionSerial:0,hitReact:0};a.z+=(a.id%4)*.8;this.actors.push(a);return a;}
 change(a:Actor,c:ClassId,r:RaceId){a.action=null;a.guard=0;a.classId=c;a.race=r;a.height=RACES[r].height;a.radius=.32*RACES[r].width;}
 hurt(a:Actor,n:number,source:'character'|'environment'|'siege',team?:Team){if(!a.hp||(source==='character'&&team===a.team))return;a.hp=Math.max(0,a.hp-n*(a.guard>0?.25:1));a.hitReact=.28;if(!a.hp){a.action=null;a.guard=0;a.respawn=3;a.ready=0;const r=this.royals.find(r=>r.carrier===a.id);if(r){r.carrier=null;r.x=a.x;r.z=a.z;a.weight=0;}}}
 use(a:Actor,slot:Slot){if(!a.hp||a.action||a.cooldowns[slot]>0||this.winner)return false;const m=resolveMove(a.classId,a.race,slot);if(m.kind==='summon'){this.message='Summon reserved for next milestone';return false;}if(m.kind==='blink'&&a.weight>0){this.message='Cannot shadow-step with royal cargo';return false;}a.cooldowns[slot]=m.cooldown;this.message=m.name;
 const timing=timingTable[a.classId]?.[slot];if(timing){a.action={slot,elapsed:0,...timing,applied:false,serial:++a.actionSerial};if(timing.impact===0){a.action.applied=true;this.resolveImpact(a,slot);}return true;}return this.resolveImpact(a,slot);}
 private resolveImpact(a:Actor,slot:Slot){const m=resolveMove(a.classId,a.race,slot);a.attackGlow=.25;
 if(m.kind==='guard'){a.guard=.85;return true;}
 if(m.kind==='blink'){if(a.weight>0){this.message='Cannot shadow-step with royal cargo';return false;}const steps=Math.ceil(m.range/.08);for(let i=0;i<steps;i++){const nx=a.x+a.facingX*m.range/steps,nz=a.z+a.facingZ*m.range/steps;if(Math.abs(nx)>35.5||Math.abs(nz)>21.5||this.world.isBlocked(a,nx,nz))break;a.x=nx;a.z=nz;}return true;}
 for(const b of this.actors){if(!b.hp||Math.hypot(b.x-a.x,b.z-a.z)>m.range||Math.abs(a.y-b.y)>.9)continue;
 if(!this.world.clearLine(a,b))continue;
 if(m.kind==='heal'&&b.team===a.team)b.hp=Math.min(100,b.hp+m.heal);
 else if(b.team!==a.team&&m.damage){const dot=(b.x-a.x)*a.facingX+(b.z-a.z)*a.facingZ;if(m.kind==='burst'||dot>=-.2)this.hurt(b,m.damage,'character',a.team);}}
 if(m.damage){for(const team of ['blue','red'] as const)if(team!==a.team&&Math.hypot(a.x-(team==='blue'?-18:18),a.z)<m.range+1)this.world.damageStructure(team+'_gate',m.damage);if(Math.abs(a.x)<5&&Math.abs(a.z+15)<2.5&&slot==='charged')this.world.damageStructure('woodland_bridge',m.damage);}
 return true;}
 interact(a:Actor){if(!a.hp)return;const carried=this.royals.find(r=>r.carrier===a.id);if(carried){carried.carrier=null;carried.x=a.x;carried.z=a.z;a.weight=0;return;}const r=this.royals.find(r=>r.team===a.team&&r.carrier===null&&Math.hypot(a.x-r.x,a.z-r.z)<1.8);if(r){r.carrier=a.id;a.weight=r.weight;this.message='Royal cargo acquired!';}else if(Math.abs(a.x)<5&&Math.abs(a.z+15)<3){this.world.damageStructure('woodland_bridge',-25);this.message='Bridge repaired +25';}}
 consent(a:Actor,size:2|4=2){if(!a.hp||this.teamCD[a.team]>0)return;a.ready=3;a.readySize=size;const group=this.actors.filter(b=>b.team===a.team&&b.hp&&b.ready>0&&b.readySize===size&&Math.hypot(b.x-a.x,b.z-a.z)<4);const unique=group.filter((b,i)=>group.findIndex(c=>c.classId===b.classId)===i);const members=unique.length>=size?unique.slice(0,size):[];const name=teamMove(members.map(b=>b.classId));if(!name)return;for(const b of members)b.ready=0;this.teamCD[a.team]=18;for(const b of this.actors)if(b.team!==a.team&&Math.hypot(b.x-a.x,b.z-a.z)<4)this.hurt(b,members.length===4?65:30,'character',a.team);this.message=name+'!';}
 hazard(x:number,z:number,radius:number){this.warnings.push({x,z,radius,remaining:1.2,affected:this.actors.filter(a=>a.hp&&Math.hypot(a.x-x,a.z-z)<radius).map(a=>a.id)});}
 tick(dt:number,input:{x:number;z:number;jump:boolean}){
 if(this.winner)return;this.time+=dt;for(const team of ['blue','red'] as const)this.teamCD[team]=Math.max(0,this.teamCD[team]-dt);
 for(const a of this.actors){if(!a.hp){a.respawn-=dt;if(a.respawn<=0){Object.assign(a,spawn(a.team));a.hp=100;this.change(a,a.classId,a.race);}continue;}
 for(const slot of Object.keys(a.cooldowns) as Slot[])a.cooldowns[slot]=Math.max(0,a.cooldowns[slot]-dt);a.guard=Math.max(0,a.guard-dt);a.ready=Math.max(0,a.ready-dt);a.attackGlow=Math.max(0,a.attackGlow-dt);a.hitReact=Math.max(0,a.hitReact-dt);if(a.action){const action=a.action;action.elapsed+=dt;if(!action.applied&&action.elapsed+1e-8>=action.impact){action.applied=true;this.resolveImpact(a,action.slot);}if(action.elapsed+1e-8>=action.duration)a.action=null;}
 let cmd=input;if(a.id!==0){const royal=this.royals.find(r=>r.team===a.team)!;const home=a.team==='blue'?-27:27;let tx=royal.carrier===a.id?home:royal.x,tz=royal.carrier===a.id?0:royal.z;
 const opponent=this.actors.filter(b=>b.hp&&b.team!==a.team).sort((b,c)=>Math.hypot(b.x-a.x,b.z-a.z)-Math.hypot(c.x-a.x,c.z-a.z))[0];if(opponent&&Math.hypot(opponent.x-a.x,opponent.z-a.z)<2.2&&royal.carrier!==a.id){tx=opponent.x;tz=opponent.z;this.use(a,'standard');}
 if(a.classId==='priest'&&a.hp<85)this.use(a,'secondary');
 if(Math.abs(a.x)>18&&Math.sign(a.x)!==Math.sign(tx)&&Math.abs(a.z)>1)tz=0;
 if(Math.abs(a.x)<7&&Math.abs(tx)>7)tz=0;
 if(Math.abs(a.x-tx)>10&&Math.abs(a.x)<18)tz=0;
 if(royal.carrier===null&&Math.hypot(a.x-royal.x,a.z-royal.z)<1.5)this.interact(a);
 if(Math.abs(a.x-(a.team==='blue'?18:-18))<2.6&&Math.abs(a.z)<3)this.use(a,'charged');
 cmd={x:tx-a.x,z:tz-a.z,jump:false};}
 const norm=Math.hypot(cmd.x,cmd.z);if(norm>.1){a.facingX=cmd.x/norm;a.facingZ=cmd.z/norm;}this.world.step(a,cmd,dt);
 }
 for(const r of this.royals){if(r.carrier!==null){const a=this.actors[r.carrier];r.x=a.x;r.z=a.z;if((a.team==='blue'?a.x<-25:a.x>25)&&Math.abs(a.z)<8){this.winner=a.team;this.message=a.team.toUpperCase()+' rescued their royal!';}}}
 for(const o of this.outposts){const nearby=this.actors.filter(a=>a.hp&&Math.hypot(a.x-o.x,a.z-o.z)<2.2);const blue=nearby.some(a=>a.team==='blue'),red=nearby.some(a=>a.team==='red');if(blue!==red){o.progress=clamp(o.progress+(blue?dt:-dt),-2,2);if(o.progress===2)o.owner='blue';if(o.progress===-2)o.owner='red';}}
 for(const w of this.warnings){w.remaining-=dt;if(w.remaining<=0)for(const a of this.actors)if(Math.hypot(a.x-w.x,a.z-w.z)<w.radius)this.hurt(a,28,'environment');}this.warnings=this.warnings.filter(w=>w.remaining>0);
 }
}
export const STEP=TUNING.step;
