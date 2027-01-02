import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {Match,STEP,type Actor,type Warning} from './match.ts';
import {CLASSES,RACES,type ClassId,type RaceId,type Slot} from './classes.ts';
import {MAP,S,HALF_X,HALF_Z,TUNING} from './world.ts';
import {buildMeadow} from './environment.ts';
import {CombatFX} from './fx.ts';
import {loadAsset,fitAsset} from './landmarkAssets.ts';
import {BreakableVisuals} from './breakableVisuals.ts';
import {FacialPerformance,actionPose} from './personality.ts';
import {WeaponTrails} from './weaponTrail.ts';
import './style.css';
import {applyScribbleSmash} from './scribbleMaterial.ts';
const qaMode=new URLSearchParams(location.search).has('qa');
const scene=new THREE.Scene();scene.background=new THREE.Color(0xc2d6ae);scene.fog=new THREE.Fog(0xc2d6ae,130,210);
const renderer=new THREE.WebGLRenderer({canvas:document.querySelector<HTMLCanvasElement>('#scene')!,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.domElement.addEventListener("pointerdown",()=>renderer.domElement.focus());const camera=new THREE.PerspectiveCamera(34,1,.1,260);scene.add(new THREE.HemisphereLight(0xffedcb,0x526339,1.65));const sun=new THREE.DirectionalLight(0xffedce,2.3);sun.position.set(-28,48,-24);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-55,right:55,top:49,bottom:-49,near:1,far:140});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0003;scene.add(sun);
const mat=(c:number)=>new THREE.MeshToonMaterial({color:c});const green=mat(0x77a54d),stone=mat(0xc8aa77),wood=mat(0x9c643e),river=mat(0x4b9da7),ford=mat(0x9ab9a2),ink=mat(0x2b2029),blue=mat(0x2758af),red=mat(0xc84a3f),gold=mat(0xf6bd54);
function box(w:number,h:number,d:number,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function ball(r:number,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=scene){const o=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
let match=new Match(4);const environment=buildMeadow(scene,match.world);const {bridge,gates}=environment;const fx=new CombatFX(scene);const breakableViews=new BreakableVisuals(scene);
const circle=(radius:number,color:number)=>{const mesh=new THREE.Mesh(new THREE.RingGeometry(radius-.08,radius,48),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity:.9}));mesh.rotation.x=-Math.PI/2;return mesh;};
const outpost=match.outposts.map(o=>{const ring=circle(MAP.outposts[0].radius,0xeaca69);ring.position.set(o.x,.03,o.z);scene.add(ring);return ring;});
const plaza=circle(MAP.summonPlaza.radius,0xf7c559);plaza.position.set(0,.36,0);scene.add(plaza);
const loader=new GLTFLoader();let racePreview=false,inkEnabled=true,refinedEnabled=true;const raceModels:Partial<Record<RaceId,Awaited<ReturnType<GLTFLoader['loadAsync']>>>>={};for(const r of Object.keys(RACES) as RaceId[])if(r!=='human')loader.loadAsync(import.meta.env.BASE_URL+'assets/meadow/race-'+r+(r==='goblin'?'-hands':'')+'.glb').then(g=>raceModels[r]=g).catch(()=>{});const models:Partial<Record<ClassId,Awaited<ReturnType<GLTFLoader['loadAsync']>>>>={};const originals:typeof models={};const refinedModels:typeof models={};const modelFailures=new Set<ClassId>();
const getModel=(a:Actor)=>(racePreview&&raceModels[a.race])||(refinedEnabled&&refinedModels[a.classId])||originals[a.classId];
const visual=new Map<number,{root:THREE.Group;body:THREE.Group;ring:THREE.Mesh;mixer?:THREE.AnimationMixer;actions?:THREE.AnimationAction[];clips?:Map<string,THREE.AnimationAction>;model?:ReturnType<typeof getModel>;landTime:number;token:number;classId:ClassId;race:RaceId;real:boolean;lastX:number;lastZ:number;wasGrounded:boolean;active?:THREE.AnimationAction;dispose?:()=>void;preview:boolean;trails?:WeaponTrails;head?:THREE.Object3D;headAccent:THREE.Quaternion;gait:number;footDistance:number;face?:FacialPerformance}>();
for(const [id,url] of [['warrior','warrior.glb'],['ninja','ninja.glb'],['priest','priest.glb'],['mage','mage.glb'],['necromancer','necromancer-hands.glb'],['royalChef','royalChef-hands.glb']] as const)loader.loadAsync(import.meta.env.BASE_URL+'assets/meadow/'+url).then(g=>originals[id]=g).catch(()=>modelFailures.add(id));
for(const id of ['warrior','ninja','priest'] as const)loader.loadAsync(import.meta.env.BASE_URL+'assets/meadow/'+id+'-refined.glb').then(g=>refinedModels[id]=g).catch(()=>{});
function makeActor(a:Actor){
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);scene.add(root);const team=a.team==='blue'?blue:red;let mixer:THREE.AnimationMixer|undefined,actions:THREE.AnimationAction[]|undefined,dispose:(()=>void)|undefined,trails:WeaponTrails|undefined,head:THREE.Object3D|undefined,face:FacialPerformance|undefined;const g=getModel(a);
 if(g){const avatar=clone(g.scene);avatar.updateMatrixWorld(true);const bounds=new THREE.Box3();avatar.traverse(o=>{if((o as THREE.SkinnedMesh).isSkinnedMesh)bounds.union(new THREE.Box3().setFromObject(o));});if(bounds.isEmpty())bounds.setFromObject(avatar);const size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());const scale=1/Math.max(.01,size.y);avatar.scale.setScalar(scale);avatar.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);avatar.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.receiveShadow=true;}});body.add(avatar);if(refinedModels[a.classId]===g)face=new FacialPerformance(avatar,a.classId);if(inkEnabled){const style=applyScribbleSmash(avatar,{outlinePixels:[2.1,3.1],hatchStrength:.36,team:a.team});dispose=style.dispose;}mixer=new THREE.AnimationMixer(avatar);actions=g.animations.map(c=>mixer!.clipAction(c));if(refinedModels[a.classId]===g){trails=new WeaponTrails(scene,avatar,a.team);head=avatar.getObjectByName('mixamorig:Head')??avatar.getObjectByName('mixamorigHead')??undefined;}const undo=dispose;dispose=()=>{undo?.();trails?.dispose();};}
 else {const c=a.classId==='ninja'?mat(0x644a86):a.classId==='priest'?mat(0xe9d9b9):a.classId==='mage'?mat(0x784993):a.classId==='necromancer'?ink:a.classId==='royalChef'?mat(0xffeed0):stone;ball(.29,ink,0,.74,0,body);ball(.265,c,0,.76,.027,body);box(.47,.45,.33,ink,0,.29,0,body);box(.41,.4,.34,team,0,.32,.02,body);for(const x of [-.15,.15])box(.18,.25,.24,wood,x,.12,0,body);if(a.classId==='priest')box(.06,1.16,.06,gold,.34,.58,0,body);else box(.11,.56,.1,stone,.32,.47,0,body);}
 body.scale.set(RACES[a.race].width,RACES[a.race].height,RACES[a.race].width);const ring=circle(.45,a.team==='blue'?0x67aaff:0xff6767);ring.position.y=.075;root.add(ring);const clips=new Map(actions?.map(x=>[x.getClip().name.toLowerCase(),x]));const v={root,body,ring,mixer,actions,clips,model:g,landTime:0,token:-1,classId:a.classId,race:a.race,real:!!g,lastX:a.x,lastZ:a.z,wasGrounded:a.grounded,active:undefined as THREE.AnimationAction|undefined,dispose,preview:racePreview&&!!raceModels[a.race],trails,head,headAccent:new THREE.Quaternion(),gait:0,footDistance:0,face};visual.set(a.id,v);return v;
}
let royalLoaded=0,royalReady=false;
const royals=match.royals.map(r=>{
 const g=new THREE.Group(),fallback=new THREE.Group();scene.add(g);g.add(fallback);
 ball(.5,r.team==='blue'?blue:red,0,.5,0,fallback);ball(.29,mat(0xf2c39a),0,1,0,fallback);box(.42,.18,.42,gold,0,1.28,0,fallback);
 // Only the visually repaired 5+5 static Princess is enabled in the slice.
 // Remaining royal candidates are isolated in the review gallery.
 loadAsset('royals/princess-t4').then(asset=>{
  const royal=fitAsset(asset,2.36,1.66,2.36);applyScribbleSmash(royal,{outlinePixels:[1.5,2.4],hatchStrength:.25,team:r.team});g.add(royal);fallback.visible=false;royalLoaded++;
 }).catch(e=>console.warn('Royal proxy fallback',e?.message)).finally(()=>{royalReady=royalLoaded===2||royalReady;});
 return g;
});
const warningViews=new Map<Warning,{group:THREE.Group;progress:THREE.Mesh;fill:THREE.Mesh<THREE.CircleGeometry,THREE.MeshBasicMaterial>}>();let overview=false,reduceMotion=false,shake=0;const keys=new Set<string>(),holds:Record<string,number>={};
const player=()=>match.actors[0];const cls=document.querySelector<HTMLSelectElement>('#class')!,race=document.querySelector<HTMLSelectElement>('#race')!,count=document.querySelector<HTMLSelectElement>('#count')!;
for(const k of Object.keys(CLASSES))cls.add(new Option(k,k));for(const k of Object.keys(RACES))race.add(new Option(k,k));
const select=()=>match.change(player(),cls.value as ClassId,race.value as RaceId);cls.onchange=select;race.onchange=select;
function clearVisuals(){for(const v of visual.values()){v.dispose?.();v.mixer?.stopAllAction();scene.remove(v.root);}visual.clear();}
document.querySelector<HTMLInputElement>('#race-preview')!.onchange=e=>{racePreview=(e.target as HTMLInputElement).checked;clearVisuals();};document.querySelector<HTMLInputElement>('#refined')!.onchange=e=>{refinedEnabled=(e.target as HTMLInputElement).checked;clearVisuals();};document.querySelector<HTMLInputElement>('#ink')!.onchange=e=>{inkEnabled=(e.target as HTMLInputElement).checked;clearVisuals();};
function reset(){clearVisuals();fx.clear();match=new Match(+count.value);select();}
function rehearsal(){clearVisuals();fx.clear();match=new Match(4);match.training=true;select();const pts=[[-2,-2],[-2,-.6],[-3.3,-2],[-.7,-.7]];match.actors.forEach((a,i)=>{a.x=pts[i][0];a.z=pts[i][1];a.y=match.world.baseSurface(a.x,a.z).y;a.facingX=0;a.facingZ=1;if(i===2)a.hp=55;});match.message='Combat rehearsal · stationary opponents';renderer.domElement.focus();}
document.querySelector<HTMLButtonElement>('#rehearsal')!.onclick=rehearsal;
document.querySelector<HTMLInputElement>('#reduced')!.onchange=e=>{reduceMotion=(e.target as HTMLInputElement).checked;fx.reduced=reduceMotion;};
document.querySelector<HTMLInputElement>('#splats')!.onchange=e=>{fx.splats=(e.target as HTMLInputElement).checked;};

document.querySelector<HTMLButtonElement>('#reset')!.onclick=reset;count.onchange=reset;
document.querySelector<HTMLButtonElement>('#hazard')!.onclick=()=>match.hazard(player().x,player().z,3);
document.querySelector<HTMLButtonElement>('#bridge')!.onclick=()=>match.world.damageStructure('woodland_bridge',match.world.bridgeHP>0?100:-100);
window.addEventListener('keydown',e=>{if((e.target as HTMLElement).matches('select,button,input'))return;const k=e.key.toLowerCase();if([' ','w','a','s','d','j','k','f','e','t','y','m'].includes(k))e.preventDefault();if(keys.has(k))return;keys.add(k);holds[k]=performance.now();if(k==='f')match.use(player(),'special');if(k==='e')match.interact(player());if(k==='t')match.consent(player(),2);if(k==='y')match.consent(player(),4);if(k==='m'){overview=!overview;document.body.classList.toggle('overview',overview);}});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys.delete(k);const long=performance.now()-(holds[k]??performance.now())>450;if((k==='j'||k==='k')&&holds[k]!==undefined)match.use(player(),(k==='j'?(long?'charged':'standard'):(long?'secondaryCharge':'secondary')) as Slot);delete holds[k];});
window.addEventListener('blur',()=>{keys.clear();for(const k of Object.keys(holds))delete holds[k];});
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}resize();window.addEventListener('resize',resize);
let prev=performance.now(),accum=0;const focus=new THREE.Vector3(player().x,0,player().z);function frame(now:number,draw=true){const dt=Math.min(.1,(now-prev)/1000);prev=now;accum+=dt;while(accum>=STEP){match.tick(STEP,{x:+keys.has('d')-+keys.has('a'),z:+keys.has('s')-+keys.has('w'),jump:keys.has(' ')});accum-=STEP;}
 environment.animate(dt);breakableViews.update(match.world,dt,reduceMotion);for(const e of match.drainEvents()){fx.handle(e);if(e.id===0&&['impact','hit','superJump','heavyLand','ultra'].includes(e.kind)&&!reduceMotion)shake=Math.max(shake,e.kind==='ultra'?.28:e.slot==='charged'||e.kind==='superJump'?.14:.065);}fx.update(dt);shake=Math.max(0,shake-dt*.65);
 bridge.visible=match.world.bridgeHP>0;for(const team of ['blue','red'] as const)gates[team].visible=match.world.gates[team]>0;
 for(const a of match.actors){
  let v=visual.get(a.id);if(v&&(v.classId!==a.classId||v.race!==a.race||v.model!==getModel(a))){v.dispose?.();v.mixer?.stopAllAction();scene.remove(v.root);visual.delete(a.id);v=undefined;}v??=makeActor(a);
  v.root.visible=(a.hp>0||!!v.clips?.get('ko'))&&(overview||Math.hypot(a.x-player().x,a.z-player().z)<29);v.ring.visible=a.hp>0;v.root.position.set(a.x,a.y,a.z);const targetYaw=Math.atan2(a.facingX,a.facingZ);let yawDelta=Math.atan2(Math.sin(targetYaw-v.body.rotation.y),Math.cos(targetYaw-v.body.rotation.y));v.body.rotation.y+=yawDelta*(a.action||reduceMotion?1:Math.min(1,dt*15));v.body.position.y=0;const distance=Math.hypot(a.x-v.lastX,a.z-v.lastZ),moving=distance>.003&&distance<1.3,speed=distance/Math.max(.001,dt);const stride=a.classId==='warrior'?.78:a.classId==='ninja'?.52:.65;if(moving&&a.grounded&&!a.action){v.gait+=distance/stride*Math.PI*2;v.footDistance+=distance;if(v.footDistance>=stride){v.footDistance%=stride;if(v.root.visible&&!overview&&Math.hypot(a.x-player().x,a.z-player().z)<13)fx.footfall({kind:'land',id:a.id,classId:a.classId,team:a.team,x:a.x,y:a.y,z:a.z,dx:a.facingX,dz:a.facingZ},match.world.baseSurface(a.x,a.z).water,a.classId==='warrior'||a.weight>0);}}else if(!moving)v.footDistance=0;const raceShape=RACES[a.race];let squash=1,stretch=1,lean=0,tilt=0;const action=a.action;
  if(a.charging){squash=1-.31*a.charge/TUNING.chargeTime;stretch=1+(1-squash)*.6;lean=-.10*a.charge/TUNING.chargeTime;}
  if(!a.grounded&&a.vy>1){squash=1.16+Math.min(.14,a.vy*.015);stretch=.83;lean=.13;}
  if(action){const p=actionPose(a);if(p){[lean,tilt,squash,stretch]=p;}}
  if(v.landTime>0&&!action){squash=.77+.23*(1-v.landTime/.24);stretch=1+.18*v.landTime/.24;}
  if(a.hitReact>0&&!action){lean=-.16*a.hitReact/.28;tilt=.22*a.hitReact/.28;squash=.9;}
  if(!action&&a.grounded&&a.hp>0&&!a.charging&&a.hitReact<=0&&v.landTime<=0){if(moving){const wave=Math.sin(v.gait),lift=Math.abs(Math.sin(v.gait*.5));if(a.classId==='warrior'){squash+=wave*.055;lean=.105;tilt=wave*.065;v.body.position.y=lift*.047;}else if(a.classId==='ninja'){squash=.92+wave*.035;stretch=1.055;lean=.22;tilt=wave*.045;v.body.position.y=lift*.028;}else if(a.classId==='priest'){squash+=wave*.045;lean=.045;tilt=wave*.105;v.body.position.y=lift*.075;}if(a.weight>0){lean=.20;v.body.position.y*=.4;}}else{const breath=Math.sin(now*.006+a.id*.77);squash+=breath*.025;stretch-=breath*.012;tilt=Math.sin(now*.0019+a.id)*.028;}}
  if(match.winner&&a.hp>0){if(a.team===match.winner){const cheer=Math.max(0,Math.sin(now*.008+a.id*.72));v.body.position.y=cheer*.20;squash=1+.11*cheer;tilt=Math.sin(now*.008+a.id)*.13;}else{lean=.18;squash=.89;}}
  if(!a.hp){squash=.86;tilt=.12*Math.min(1,(3-a.respawn)/.4);}
  if(reduceMotion){stretch=1;squash=1;lean=0;tilt=0;v.body.position.y=0;}v.body.scale.set(raceShape.width*stretch,raceShape.height*squash,raceShape.width*stretch);v.body.rotation.x=lean;v.body.rotation.z=tilt;
  v.ring.scale.setScalar(1+a.charge*.8);(v.ring.material as THREE.MeshBasicMaterial).color.setHex(a.charging?0xffd258:a.team==='blue'?0x67aaff:0xff6767);
  if(v.wasGrounded!==a.grounded&&a.grounded)v.landTime=.24;
  v.landTime=Math.max(0,v.landTime-dt);
  const c=v.clips;const attack=a.action;const name=!a.hp?'ko':attack?attack.slot.toLowerCase():a.hitReact>0?'hit':!a.grounded?'jump':v.landTime>0?'land':moving?(c?.has('run')&&speed>3.8&&!a.weight?'run':'walk'):'idle';
  const desired=c?.get(name)??(a.guard>0?c?.get('guard'):undefined)??c?.get('walk')??v.actions?.[0];const token=attack?.serial??-1;
  if(desired&&(desired!==v.active||(token!==-1&&token!==v.token))){v.active?.fadeOut(.07);desired.reset().setLoop(['walk','run','idle'].includes(name)?THREE.LoopRepeat:THREE.LoopOnce,1);desired.clampWhenFinished=true;desired.fadeIn(.07).play();v.active=desired;}
  if(desired){desired.paused=!moving&&!c?.has('idle')&&!attack&&a.guard<=0; if(attack&&c?.get(name)===desired){desired.setEffectiveTimeScale(desired.getClip().duration/attack.duration);}else if(name==='run'||name==='walk'){desired.setEffectiveTimeScale(Math.max(.65,Math.min(1.48,speed/(name==='run'?5.2:4.1))));}else desired.setEffectiveTimeScale(1);}
  v.token=token;if(v.head)v.head.quaternion.multiply(v.headAccent.clone().invert());v.mixer?.update(dt);v.headAccent.identity();if(v.head&&!reduceMotion&&a.hp>0){const nod=action?Math.sin(action.elapsed/action.duration*Math.PI)*(.07*(action.slot==='standard'?1:1.4)):moving?Math.sin(v.gait)*.045:Math.sin(now*.002+a.id)*.045;const side=action?0:moving?Math.sin(v.gait*.5)*.035:Math.sin(now*.0014+a.id*.9)*.055;v.headAccent.setFromEuler(new THREE.Euler(nod,side,side*.5));v.head.quaternion.multiply(v.headAccent);}v.face?.update(a,now,match.winner===a.team,!!match.winner&&match.winner!==a.team,reduceMotion);v.trails?.update(a,dt,v.root.visible&&!overview&&!reduceMotion);v.wasGrounded=a.grounded;v.lastX=a.x;v.lastZ=a.z;
 }

 match.royals.forEach((r,i)=>{const g=royals[i],carrier=r.carrier===null?null:match.actors[r.carrier];g.position.set(r.x,carrier?carrier.y+1.02:match.world.baseSurface(r.x,r.z).y,r.z);g.rotation.y=carrier?Math.atan2(carrier.facingX,carrier.facingZ):0;
 const wobble=reduceMotion?0:Math.sin(now*.008+i*1.4)*(carrier ? .058 : .018);g.rotation.z=wobble;g.scale.set(1+wobble*.35,1-wobble*.7,1+wobble*.35);
 });
 match.outposts.forEach((o,i)=>{(outpost[i].material as THREE.MeshBasicMaterial).color.setHex(o.owner==='blue'?0x4c91ff:o.owner==='red'?0xff5c52:0xeaca69);});
 for(const [w,v] of warningViews){if(!match.warnings.includes(w)){scene.remove(v.group);v.group.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose();}});warningViews.delete(w);}}
 for(const w of match.warnings){let v=warningViews.get(w);if(!v){const group=new THREE.Group();group.position.set(w.x,match.world.baseSurface(w.x,w.z).y+.055,w.z);group.add(circle(w.radius,0xff4828));const fill=new THREE.Mesh(new THREE.CircleGeometry(w.radius,64),new THREE.MeshBasicMaterial({color:0xfb4b27,transparent:true,opacity:.065,depthWrite:false,side:THREE.DoubleSide}));fill.rotation.x=-Math.PI/2;fill.position.y=-.005;group.add(fill);for(let i=0;i<16;i++){const dash=new THREE.Mesh(new THREE.RingGeometry(w.radius*.88,w.radius*.94,4,1,i*Math.PI/8,Math.PI/15),new THREE.MeshBasicMaterial({color:0xffd477,side:THREE.DoubleSide,depthWrite:false}));dash.rotation.x=-Math.PI/2;dash.position.y=.008;group.add(dash);}const progress=circle(w.radius*.79,0xffb15a);progress.position.y=.014;group.add(progress);scene.add(group);v={group,progress,fill};warningViews.set(w,v);}v.group.visible=player().hp>0&&Math.hypot(player().x-w.x,player().z-w.z)<w.radius;v.progress.scale.setScalar(Math.max(.02,w.remaining/1.2));v.fill.material.opacity=.065+.12*(1-w.remaining/1.2);}
 const a=player();focus.lerp(overview?new THREE.Vector3():new THREE.Vector3(a.x,0,a.z),.12);camera.position.copy(focus).add(overview?new THREE.Vector3(0,105,73).multiplyScalar(Math.max(1,1.5/camera.aspect)):match.training?new THREE.Vector3(0,8.8,7.8):new THREE.Vector3(0,13.5,12));if(!overview&&!reduceMotion){camera.position.x+=Math.sin(now*.070)*shake;camera.position.y+=Math.sin(now*.053)*shake*.7;}camera.lookAt(focus);
 document.querySelector('#stats')!.textContent='HP '+Math.round(a.hp)+' · Cargo '+a.weight.toFixed(1)+' · Jump '+Math.round(a.charge/.85*100)+'% · Bridge '+Math.round(match.world.bridgeHP)+'% · '+(visual.get(0)?.preview?'Race base preview':visual.get(0)?.model===refinedModels[a.classId]&&visual.get(0)?.real?'Refined model':visual.get(0)?.real?'Rigged model':'Class proxy');
 document.querySelector('#message')!.textContent=match.message;if(draw)renderer.render(scene,camera);if(!qaMode)requestAnimationFrame(t=>frame(t));}
 if(qaMode){Object.assign(window,{meadowQA:{
 ready:()=>!!refinedModels.warrior&&!!refinedModels.ninja&&!!refinedModels.priest&&environment.materialsReady(),
 paintedMaterials:()=>environment.paintedMaterials(),
 artLoaded:()=>({landmarks:environment.landmarksLoaded(),royals:royalLoaded,royalReady}),
 royalRehearsal:()=>{rehearsal();const r=match.royals[0];r.x=player().x+1.4;r.z=player().z;return r;},
 interact:()=>match.interact(player()),
 faceState:()=>visual.get(0)?.face?.status(),
 props:()=>match.world.breakables.map(p=>({...p})),
 propRehearsal:(kind:'crate'|'barrel')=>{rehearsal();const p=match.world.breakables.find(p=>p.kind===kind)!;const a=player();a.x=p.x-1.15;a.z=p.z;a.y=0;a.facingX=1;a.facingZ=0;focus.set(a.x,0,a.z);return p.id;},
 trailStats:()=>({total:visual.get(0)?.trails?.count()??0,active:visual.get(0)?.trails?.activeCount()??0}),
 move:(x:number,z:number)=>{for(const k of ['w','a','s','d'])keys.delete(k);if(x<0)keys.add('a');if(x>0)keys.add('d');if(z<0)keys.add('w');if(z>0)keys.add('s');},
 cameraAt:(x:number,z:number)=>{focus.set(x,0,z);player().x=x;player().z=z;player().y=match.world.baseSurface(x,z).y;},
 advance:(seconds:number)=>{const n=Math.max(1,Math.ceil(seconds/.08));for(let i=0;i<n;i++)frame(prev+seconds*1000/n,i===n-1);return renderer.info.render;},
 rehearse:(id:ClassId)=>{cls.value=id;rehearsal();focus.set(player().x,0,player().z);},
 action:(slot:Slot)=>match.use(player(),slot),
 overview:(on:boolean)=>{overview=on;document.body.classList.toggle('overview',on);focus.set(on?0:player().x,0,on?0:player().z);},
 setJump:(on:boolean)=>{if(on)keys.add(' ');else keys.delete(' ');},
 }});}else requestAnimationFrame(t=>frame(t));
