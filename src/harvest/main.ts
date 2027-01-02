import * as T from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {loadAsset} from '../meadow/landmarkAssets.ts';
import {applyScribbleSmash} from '../meadow/scribbleMaterial.ts';
import {SlashRibbon,type SlashStyle,type RibbonSample} from '../meadow/slashRibbon.ts';
import {TUNING,type Body} from '../meadow/world.ts';
import timing from '../meadow/combatTiming.json' with {type:'json'};
import {HARVEST,HarvestWorld,harvestSpawn,wagonAt,wagonPath,pumpkinAt,affectedByPumpkin,hedgeDefs,bases} from './layout.ts';
import {buildHarvest} from './environment.ts';
const el=<K extends HTMLElement>(s:string)=>document.querySelector<K>('#'+s)!;
const stage=el('stage'),canvas=el<HTMLCanvasElement>('view'),element=el<HTMLSelectElement>('element'),reduced=el<HTMLInputElement>('reduced');
reduced.checked=matchMedia('(prefers-reduced-motion: reduce)').matches;
const renderer=new T.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene();scene.background=new T.Color(0xd9c59b);
scene.add(new T.HemisphereLight(0xffefd4,0x7e7863,2.0));const sun=new T.DirectionalLight(0xffe4bb,2.35);sun.position.set(-38,76,24);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-73;sun.shadow.camera.right=73;sun.shadow.camera.top=60;sun.shadow.camera.bottom=-60;sun.shadow.camera.near=.1;sun.shadow.camera.far=160;sun.shadow.bias=-.0003;sun.shadow.normalBias=.05;scene.add(sun);
const camera=new T.OrthographicCamera(-50,50,35,-35,.1,310);
const world=new HarvestWorld(),env=buildHarvest(scene,world),ribbon=new SlashRibbon(scene);
const root=new T.Group();scene.add(root);
const groundMark=new T.Mesh(new T.RingGeometry(.40,.48,32),new T.MeshBasicMaterial({color:0x2866d5,side:T.DoubleSide,depthWrite:false}));groundMark.rotation.x=-Math.PI/2;groundMark.position.y=.1;scene.add(groundMark);
const shadow=new T.Mesh(new T.CircleGeometry(.44,32),new T.MeshBasicMaterial({color:0x211d18,transparent:true,opacity:.24,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.07;scene.add(shadow);
let body=harvestSpawn(),clock=0,hp=100,cake=0,lastClaim='',lastPumpkin=-1,overview=true,ready=false,toastTime=0,facing=new T.Vector2(0,1),moving=false,acc=0;
let rig:T.Object3D,weapon:T.Mesh,hand:T.Object3D,mixer:T.AnimationMixer,clips=new Map<string,T.AnimationAction>(),active:T.AnimationAction|undefined,ends:[T.Vector3,T.Vector3],trail:RibbonSample[]=[];
let attack:{heavy:boolean;elapsed:number;impact:number;duration:number;done:boolean}|null=null;
const keys=new Set<string>();let prev=performance.now();
function message(msg:string,duration=3){el('toast').textContent=msg;toastTime=duration;}
function moveFocus(x:number,z:number,dx=0,dz=1){Object.assign(body,{x,z,y:0,vy:0,charge:0,charging:false,grounded:true});facing.set(dx,dz);attack=null;trail=[];overview=false;updateOverview();canvas.focus({preventScroll:true});}
function updateOverview(){el('overview').setAttribute('aria-pressed',String(overview));el('overview').textContent=overview?'Follow Warrior / M':'Map overview / M';}
el('overview').onclick=()=>{overview=!overview;updateOverview();canvas.focus({preventScroll:true});};
el('base').onclick=()=>moveFocus(-52,-25,1,0);
el('red').onclick=()=>moveFocus(52,25,-1,0);
el('market').onclick=()=>moveFocus(-4,1);
el('orchard').onclick=()=>{const h=hedgeDefs[0];moveFocus(h.x-1.8,h.z,1,0);message('Strike the hedge with J or K to open this shortcut.');};
el('wagon').onclick=()=>{clock=Math.floor(clock/28)*28+6.2;const w=wagonAt(clock);moveFocus(w.x,w.z+1.7,0,-1);message('Wagon stopped. Press E to claim a rehearsal cake.');};
el('pumpkin').onclick=()=>{clock=Math.floor(clock/18)*18+7.2;const h=pumpkinAt(clock);moveFocus((h.x0+h.x1)/2,h.z);message('PUMPKIN PANIC! Move out of the marked lane.');};
el('reset').onclick=()=>{world.hedges.forEach(h=>h.hp=h.maxHP);env.updateHedges();body=harvestSpawn();clock=0;hp=100;cake=0;lastClaim='';lastPumpkin=-1;attack=null;trail=[];overview=true;updateOverview();message('Rehearsal reset.');canvas.focus({preventScroll:true});};
function startAttack(heavy:boolean){if(!ready||attack)return;const spec=heavy?timing.warrior.charged:timing.warrior.standard;attack={heavy,elapsed:0,impact:spec.impact,duration:spec.duration,done:false};trail=[];const a=play(heavy?'Charged':'Standard',true);a?.setEffectiveTimeScale(a.getClip().duration/spec.duration);}
function claim(){const w=wagonAt(clock),key=w.cycle+':'+w.stop;if(w.stop<0||Math.hypot(body.x-w.x,body.z-w.z)>2.6){message('Get close to the stopped cake wagon.');return;}if(lastClaim===key){message('That wagon stop is already claimed.');return;}lastClaim=key;cake++;message('CAKE SECURED! +1 rehearsal cake');}
const gameKeys=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','j','k','e','m'];
window.addEventListener('keydown',e=>{if((e.target as HTMLElement)?.matches('input,select,button')&&e.key!=='Escape')return;const k=e.key.toLowerCase();if(!gameKeys.includes(k))return;e.preventDefault();keys.add(k);if(e.repeat)return;if(k==='j')startAttack(false);if(k==='k')startAttack(true);if(k==='e')claim();if(k==='m'){overview=!overview;updateOverview();}});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
function play(name:string,one=false){const next=clips.get(name);if(!next)return;if(next!==active||one){active?.fadeOut(.055);next.reset().setLoop(one?T.LoopOnce:T.LoopRepeat,one?1:Infinity);next.clampWhenFinished=one;next.setEffectiveTimeScale(1).fadeIn(.055).play();active=next;}return next;}
async function init(){const g=await loadAsset('warrior-refined');rig=clone(g.scene);rig.updateMatrixWorld(true);const b=new T.Box3();rig.traverse(o=>{if(o instanceof T.SkinnedMesh)b.union(new T.Box3().setFromObject(o));});if(b.isEmpty())b.setFromObject(rig);const size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3()),scale=1/size.y;rig.scale.setScalar(scale);rig.position.set(-center.x*scale,-b.min.y*scale,-center.z*scale);root.add(rig);rig.traverse(o=>{if(o instanceof T.Mesh&&/warrior.*sword/i.test(o.name))weapon=o;});if(!weapon)throw Error('Weapon unavailable');hand=weapon.parent!;weapon.geometry.computeBoundingBox();const bb=weapon.geometry.boundingBox!,s=bb.getSize(new T.Vector3()),axis=s.x>s.y&&s.x>s.z?'x':s.y>s.z?'y':'z',a=bb.getCenter(new T.Vector3()),z=a.clone();a[axis]=bb.min[axis];z[axis]=bb.max[axis];ends=[a,z];applyScribbleSmash(rig,{team:'blue',outlinePixels:[2.1,3.1],hatchStrength:.36});rig.traverse(o=>{if(o instanceof T.Mesh&&!o.userData.scribbleOutline){o.castShadow=true;o.receiveShadow=true;}});mixer=new T.AnimationMixer(rig);clips=new Map(g.animations.map(c=>[c.name,mixer.clipAction(c)]));play('Idle');ready=true;}
function step(dt:number,x:number,z:number,jump:boolean){clock+=dt;if(!ready)return;world.step(body,{x,z,jump},dt);if(attack){attack.elapsed+=dt;if(!attack.done&&attack.elapsed>=attack.impact){attack.done=true;const hits=world.damageHedges(body,facing.x,facing.y,attack.heavy);if(hits.some(h=>h.hp===0)){message('SHRUBBERY ANNIHILATED!');env.updateHedges();}else if(hits.length)message('HEDGE THWACK!');}if(attack.elapsed>=attack.duration)attack=null;}
 const h=pumpkinAt(clock);if(h.rolling&&lastPumpkin!==h.event&&Math.hypot(body.x-h.x,body.z-h.z)<1.65&&body.y<1.8){hp=Math.max(0,hp-28);lastPumpkin=h.event;message('PUMPKIN PULP! −28 HP');if(!hp){body=harvestSpawn();hp=100;message('SQUASHED! Back to the keep.');}}
}
function sample(dt:number){trail.forEach(t=>t.age+=dt);const lifetime=attack?.heavy?.27:.20;trail=trail.filter(t=>t.age<lifetime);if(attack&&attack.elapsed>=Math.max(0,attack.impact-(attack.heavy?.20:.12))&&attack.elapsed<=attack.impact+.16){root.updateMatrixWorld(true);const a=weapon.localToWorld(ends[0].clone()),b=weapon.localToWorld(ends[1].clone()),h=hand.getWorldPosition(new T.Vector3()),tip=a.distanceToSquared(h)>b.distanceToSquared(h)?a:b,base=tip===a?b:a;const last=trail[trail.length-1];if(last&&last.tip.distanceTo(tip)>2)trail=[];if(!last||last.tip.distanceTo(tip)>.008)trail.push({base:base.lerp(tip,.15),tip,age:0});}ribbon.style(element.value as SlashStyle,attack?.heavy?1:.62);ribbon.update(trail,lifetime,1,!reduced.checked);}
function frame(now:number){requestAnimationFrame(frame);const dt=Math.min(.05,(now-prev)/1000);prev=now;const x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),z=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));moving=!!(x||z);if(moving&&!attack)facing.set(x,z).normalize();acc+=dt;while(acc>=TUNING.step){step(TUNING.step,x,z,keys.has(' '));acc-=TUNING.step;}
 if(ready){root.position.set(body.x,body.y,body.z);root.rotation.y=Math.atan2(facing.x,facing.y);if(!attack){play(!body.grounded?'Jump':moving?'Run':'Idle');}mixer.update(dt);sample(dt);groundMark.position.set(body.x,.10,body.z);shadow.position.set(body.x,.075,body.z);}
 const w=wagonAt(clock),next=wagonPath(w.u+.002);env.wagon.position.set(w.x,.07,w.z);env.wagon.rotation.y=Math.atan2(next[0]-w.x,next[1]-w.z)-Math.PI/2;
 const h=pumpkinAt(clock);env.pumpkin.visible=h.rolling;env.pumpkin.position.set(h.x,0,h.z);env.pumpkin.rotation.y=h.x1>h.x0?Math.PI/2:-Math.PI/2;env.pumpkin.rotation.x=reduced.checked?0:clock*5;env.warnGroup.visible=h.warning&&affectedByPumpkin(body,h);env.warnGroup.position.set((h.x0+h.x1)/2,0,h.z);
 el('hp').textContent='HP '+hp;el('cake').textContent='Cake '+cake;el('wagonState').textContent=w.stop<0?'Wagon moving':'Cake stop '+(w.stop+1);el('status').textContent=ready?'Six local barriers • '+env.assets.loaded+'/5 kit landmarks loaded • '+world.hedges.filter(h=>h.hp===0).length+' destroyed':'Loading original assets…';if(toastTime>0){toastTime-=dt;if(toastTime<=0)el('toast').textContent='Explore the level or try a review stop.';}
 const target=new T.Vector3(overview?0:body.x,overview?0:.35,overview?0:body.z),v=overview?108:11.8,aspect=stage.clientWidth/Math.max(1,stage.clientHeight);camera.left=-v*aspect/2;camera.right=v*aspect/2;camera.top=v/2;camera.bottom=-v/2;camera.position.copy(target).add(new T.Vector3(0,overview?102:15,overview?79:11));camera.lookAt(target);camera.updateProjectionMatrix();renderer.render(scene,camera);
}
function resize(){renderer.setSize(stage.clientWidth,stage.clientHeight,false);}new ResizeObserver(resize).observe(stage);resize();init().catch(e=>{el('status').textContent='Character load failed: '+e.message;console.error(e);});updateOverview();requestAnimationFrame(frame);
// Debug-only inspection hooks for deterministic browser rehearsal; not live match features.
if(new URLSearchParams(location.search).has('qa'))Object.assign(window,{harvestQA:{ready:()=>ready&&env.assets.pending===0,state:()=>({body:{...body},hp,cake,clock,hedges:world.hedges.map(h=>({...h})),warning:env.warnGroup.visible,pumpkin:env.pumpkin.visible,landmarks:env.assets.loaded}),focus:(id:string)=>el(id).click(),stepTime:(seconds:number)=>{for(let t=0;t<seconds;t+=TUNING.step)step(TUNING.step,0,0,false);},attack:startAttack,claim,moveFocus}});
