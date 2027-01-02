import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {Match,STEP,type Actor} from './match.ts';
import {CLASSES,RACES,type ClassId,type RaceId,type Slot} from './classes.ts';
import {MAP,inside,rect} from './world.ts';
import './style.css';
import {applyScribbleSmash} from './scribbleMaterial.ts';
const scene=new THREE.Scene();scene.background=new THREE.Color(0xd9bb82);scene.fog=new THREE.Fog(0xd9bb82,95,150);
const renderer=new THREE.WebGLRenderer({canvas:document.querySelector<HTMLCanvasElement>('#scene')!,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.domElement.addEventListener("pointerdown",()=>renderer.domElement.focus());const camera=new THREE.PerspectiveCamera(34,1,.1,200);scene.add(new THREE.HemisphereLight(0xffdfb3,0x526339,2));const sun=new THREE.DirectionalLight(0xffe3aa,3);sun.position.set(-28,48,-24);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-37,right:37,top:35,bottom:-35,near:1,far:100});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0003;scene.add(sun);
const mat=(c:number)=>new THREE.MeshToonMaterial({color:c});const green=mat(0x77a54d),stone=mat(0xc8aa77),wood=mat(0x9c643e),river=mat(0x4b9da7),ford=mat(0x9ab9a2),ink=mat(0x2b2029),blue=mat(0x2758af),red=mat(0xc84a3f),gold=mat(0xf6bd54);
function box(w:number,h:number,d:number,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function ball(r:number,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=scene){const o=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
box(32,1,44,green,-20,-.5,0);box(32,1,44,green,20,-.5,0);box(8,.1,44,river,0,-.86,0);for(const sign of [-1,1]){const bank=box(Math.hypot(1.5,.8),.05,44,ford,sign*3.25,-.4,0);bank.rotation.z=sign*Math.atan(.8/1.5);}
const trail=mat(0xb9ac75);for(const route of MAP.routes)for(let i=1;i<route.waypoints.length;i++){const a=route.waypoints[i-1],b=route.waypoints[i];if(a[0]*b[0]<=0||Math.min(Math.abs(a[0]),Math.abs(b[0]))<=4)continue;const dx=b[0]-a[0],dz=b[1]-a[1];const path=box(route.id==='great_bridge'?5:2.5,.018,Math.hypot(dx,dz),trail,(a[0]+b[0])/2,.009,(a[1]+b[1])/2);path.rotation.y=Math.atan2(dx,dz);path.castShadow=false;}const bridge=new THREE.Group();scene.add(bridge);
for(const route of MAP.routes){const c=route.crossing, parent=route.id==='woodland'?bridge:scene;const w=c.x[1]-c.x[0],d=c.z[1]-c.z[0],z=(c.z[0]+c.z[1])/2;
box(w,.26,d,route.id==='ford'?ford:route.id==='woodland'?wood:stone,0,c.height-.13,z,parent);
if(route.id!=='ford')for(let x=-4.3;x<=4.3;x+=.55)box(.065,.025,d,ink,x,c.height+.015,z,parent);}
for(const sign of [-1,1]){const ramp=box(2,.24,3.6,wood,sign*5,.18,-15,bridge);ramp.rotation.z=-sign*Math.atan(.3);}
const gates:Record<string,THREE.Mesh>={};
let match=new Match(4);
for(const s of match.world.solids){if(/station|stable|windmill|bakery/.test(s.id))continue;box(s.w,s.top-s.bottom,s.d,s.id.startsWith('rock')?stone:s.id.startsWith('ledge')?green:stone,s.x,(s.top+s.bottom)/2,s.z);}
for(const b of MAP.bases){const m=b.team==='blue'?blue:red;gates[b.team]=box(.8,2.5,6,wood,b.gate[0],1.25,b.gate[1]);for(const x of [b.bounds[0],b.bounds[1]])for(const z of [-10,10]){box(1.8,3.2,1.8,stone,x,1.6,z);box(2.2,.35,2.2,m,x,3.35,z);}
box(3,.15,3,m,b.throne[0],.08,b.throne[1]);box(3,.15,3,stone,b.dungeon[0],.08,b.dungeon[1]);box(2.3,1.5,2.3,m,b.classStation[0],.75,b.classStation[1]);box(2.3,.9,2.3,wood,b.stable[0],.45,b.stable[1]);}
for(const r of MAP.resources){const [x,z]=r.center;if(r.id.includes('lumber'))for(let i=0;i<3;i++){box(.35,1.4,.35,wood,x+i*.75,.7,z);ball(.85,green,x+i*.75,1.7,z);}else if(r.id.includes('ore'))for(let i=0;i<3;i++)ball(.55,stone,x+i*.55,.45,z);else{box(2.5,2.2,2.5,stone,x,1.1,z);box(2.8,.6,2.8,r.id==='bakery'?red:wood,x,2.5,z);}}
const circle=(radius:number,color:number)=>{const mesh=new THREE.Mesh(new THREE.RingGeometry(radius-.08,radius,48),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity:.9}));mesh.rotation.x=-Math.PI/2;return mesh;};
const outpost=match.outposts.map(o=>{const ring=circle(2.2,0xeaca69);ring.position.set(o.x,.03,o.z);scene.add(ring);return ring;});
const plaza=circle(2.6,0xf7c559);plaza.position.set(0,.28,0);scene.add(plaza);
const loader=new GLTFLoader();let racePreview=false,inkEnabled=true,refinedEnabled=true;const raceModels:Partial<Record<RaceId,Awaited<ReturnType<GLTFLoader['loadAsync']>>>>={};for(const r of Object.keys(RACES) as RaceId[])if(r!=='human')loader.loadAsync(import.meta.env.BASE_URL+'assets/meadow/race-'+r+'.glb').then(g=>raceModels[r]=g).catch(()=>{});const models:Partial<Record<ClassId,Awaited<ReturnType<GLTFLoader['loadAsync']>>>>={};const originals:typeof models={};const refinedModels:typeof models={};const modelFailures=new Set<ClassId>();
const getModel=(a:Actor)=>(racePreview&&raceModels[a.race])||(refinedEnabled&&refinedModels[a.classId])||originals[a.classId];
const visual=new Map<number,{root:THREE.Group;body:THREE.Group;ring:THREE.Mesh;mixer?:THREE.AnimationMixer;actions?:THREE.AnimationAction[];clips?:Map<string,THREE.AnimationAction>;model?:ReturnType<typeof getModel>;landTime:number;token:number;classId:ClassId;race:RaceId;real:boolean;lastX:number;lastZ:number;wasGrounded:boolean;active?:THREE.AnimationAction;dispose?:()=>void;preview:boolean}>();
for(const [id,url] of [['warrior','warrior.glb'],['ninja','ninja.glb'],['priest','priest.glb'],['mage','mage.glb'],['necromancer','necromancer.glb'],['royalChef','royalChef.glb']] as const)loader.loadAsync(import.meta.env.BASE_URL+'assets/meadow/'+url).then(g=>originals[id]=g).catch(()=>modelFailures.add(id));
for(const id of ['warrior','ninja','priest'] as const)loader.loadAsync(import.meta.env.BASE_URL+'assets/meadow/'+id+'-refined.glb').then(g=>refinedModels[id]=g).catch(()=>{});
function makeActor(a:Actor){
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);scene.add(root);const team=a.team==='blue'?blue:red;let mixer:THREE.AnimationMixer|undefined,actions:THREE.AnimationAction[]|undefined,dispose:(()=>void)|undefined;const g=getModel(a);
 if(g){const avatar=clone(g.scene);avatar.updateMatrixWorld(true);const bounds=new THREE.Box3();avatar.traverse(o=>{if((o as THREE.SkinnedMesh).isSkinnedMesh)bounds.union(new THREE.Box3().setFromObject(o));});if(bounds.isEmpty())bounds.setFromObject(avatar);const size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());const scale=1/Math.max(.01,size.y);avatar.scale.setScalar(scale);avatar.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);avatar.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.receiveShadow=true;}});body.add(avatar);if(inkEnabled){const style=applyScribbleSmash(avatar,{outlinePixels:[2.1,3.1],hatchStrength:.36,team:a.team});dispose=style.dispose;}mixer=new THREE.AnimationMixer(avatar);actions=g.animations.map(c=>mixer!.clipAction(c));}
 else {const c=a.classId==='ninja'?mat(0x644a86):a.classId==='priest'?mat(0xe9d9b9):a.classId==='mage'?mat(0x784993):a.classId==='necromancer'?ink:a.classId==='royalChef'?mat(0xffeed0):stone;ball(.29,ink,0,.74,0,body);ball(.265,c,0,.76,.027,body);box(.47,.45,.33,ink,0,.29,0,body);box(.41,.4,.34,team,0,.32,.02,body);for(const x of [-.15,.15])box(.18,.25,.24,wood,x,.12,0,body);if(a.classId==='priest')box(.06,1.16,.06,gold,.34,.58,0,body);else box(.11,.56,.1,stone,.32,.47,0,body);}
 body.scale.set(RACES[a.race].width,RACES[a.race].height,RACES[a.race].width);const ring=circle(.45,a.team==='blue'?0x67aaff:0xff6767);ring.position.y=.025;root.add(ring);const clips=new Map(actions?.map(x=>[x.getClip().name.toLowerCase(),x]));const v={root,body,ring,mixer,actions,clips,model:g,landTime:0,token:-1,classId:a.classId,race:a.race,real:!!g,lastX:a.x,lastZ:a.z,wasGrounded:a.grounded,active:undefined as THREE.AnimationAction|undefined,dispose,preview:racePreview&&!!raceModels[a.race]};visual.set(a.id,v);return v;
}
const royals=match.royals.map(r=>{const g=new THREE.Group();scene.add(g);ball(.5,r.team==='blue'?blue:red,0,.5,0,g);ball(.29,mat(0xf2c39a),0,1,0,g);box(.42,.18,.42,gold,0,1.28,0,g);return g;});
const warningMeshes:THREE.Mesh[]=[];let overview=false;const dust: {mesh:THREE.Mesh;remaining:number;vx:number;vz:number}[]=[];function puff(a:Actor,large:boolean){for(let i=0;i<(large?10:5);i++){const ang=i*2.4,rad=.1+Math.random()*.17,m=new THREE.Mesh(new THREE.SphereGeometry(rad,5,4),new THREE.MeshBasicMaterial({color:0xe6c99b,transparent:true,opacity:.85}));m.position.set(a.x+Math.cos(ang)*.4,match.world.baseSurface(a.x,a.z).y+.08,a.z+Math.sin(ang)*.4);scene.add(m);dust.push({mesh:m,remaining:.42,vx:Math.cos(ang)*(large?2:1),vz:Math.sin(ang)*(large?2:1)});}}const keys=new Set<string>(),holds:Record<string,number>={};
const player=()=>match.actors[0];const cls=document.querySelector<HTMLSelectElement>('#class')!,race=document.querySelector<HTMLSelectElement>('#race')!,count=document.querySelector<HTMLSelectElement>('#count')!;
for(const k of Object.keys(CLASSES))cls.add(new Option(k,k));for(const k of Object.keys(RACES))race.add(new Option(k,k));
const select=()=>match.change(player(),cls.value as ClassId,race.value as RaceId);cls.onchange=select;race.onchange=select;
function clearVisuals(){for(const v of visual.values()){v.dispose?.();scene.remove(v.root);}visual.clear();}
document.querySelector<HTMLInputElement>('#race-preview')!.onchange=e=>{racePreview=(e.target as HTMLInputElement).checked;clearVisuals();};document.querySelector<HTMLInputElement>('#refined')!.onchange=e=>{refinedEnabled=(e.target as HTMLInputElement).checked;clearVisuals();};document.querySelector<HTMLInputElement>('#ink')!.onchange=e=>{inkEnabled=(e.target as HTMLInputElement).checked;clearVisuals();};
function reset(){clearVisuals();match=new Match(+count.value);select();}
document.querySelector<HTMLButtonElement>('#reset')!.onclick=reset;count.onchange=reset;
document.querySelector<HTMLButtonElement>('#hazard')!.onclick=()=>match.hazard(player().x,player().z,3);
document.querySelector<HTMLButtonElement>('#bridge')!.onclick=()=>match.world.damageStructure('woodland_bridge',match.world.bridgeHP>0?100:-100);
window.addEventListener('keydown',e=>{if((e.target as HTMLElement).matches('select,button,input'))return;const k=e.key.toLowerCase();if([' ','w','a','s','d','j','k','f','e','t','y','m'].includes(k))e.preventDefault();if(keys.has(k))return;keys.add(k);holds[k]=performance.now();if(k==='f')match.use(player(),'special');if(k==='e')match.interact(player());if(k==='t')match.consent(player(),2);if(k==='y')match.consent(player(),4);if(k==='m'){overview=!overview;document.body.classList.toggle('overview',overview);}});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys.delete(k);const long=performance.now()-(holds[k]??performance.now())>450;if(k==='j'||k==='k')match.use(player(),(k==='j'?(long?'charged':'standard'):(long?'secondaryCharge':'secondary')) as Slot);delete holds[k];});
window.addEventListener('blur',()=>keys.clear());
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}resize();window.addEventListener('resize',resize);
let prev=performance.now(),accum=0;const focus=new THREE.Vector3(player().x,0,player().z);function frame(now:number){const dt=Math.min(.1,(now-prev)/1000);prev=now;accum+=dt;while(accum>=STEP){match.tick(STEP,{x:+keys.has('d')-+keys.has('a'),z:+keys.has('s')-+keys.has('w'),jump:keys.has(' ')});accum-=STEP;}
 bridge.visible=match.world.bridgeHP>0;for(const team of ['blue','red'] as const)gates[team].visible=match.world.gates[team]>0;
 for(const a of match.actors){
  let v=visual.get(a.id);if(v&&(v.classId!==a.classId||v.race!==a.race||v.model!==getModel(a))){v.dispose?.();v.mixer?.stopAllAction();scene.remove(v.root);visual.delete(a.id);v=undefined;}v??=makeActor(a);
  v.root.visible=a.hp>0||!!v.clips?.get('ko');v.ring.visible=a.hp>0;v.root.position.set(a.x,a.y,a.z);v.body.rotation.y=Math.atan2(a.facingX,a.facingZ);v.body.position.y=0;v.body.scale.y=RACES[a.race].height*(a.charging?.8:1);v.ring.scale.setScalar(1+a.charge*.8);
  const moving=Math.hypot(a.x-v.lastX,a.z-v.lastZ)>.003;
  if(v.wasGrounded!==a.grounded){puff(a,!a.grounded&&a.vy>6);if(a.grounded)v.landTime=.24;}
  v.landTime=Math.max(0,v.landTime-dt);
  const c=v.clips;const attack=a.action;const name=!a.hp?'ko':attack?attack.slot.toLowerCase():a.hitReact>0?'hit':!a.grounded?'jump':v.landTime>0?'land':moving?'walk':'idle';
  const desired=c?.get(name)??(a.guard>0?c?.get('guard'):undefined)??c?.get('walk')??v.actions?.[0];const token=attack?.serial??-1;
  if(desired&&(desired!==v.active||(token!==-1&&token!==v.token))){v.active?.fadeOut(.07);desired.reset().setLoop(['walk','run','idle'].includes(name)?THREE.LoopRepeat:THREE.LoopOnce,1);desired.clampWhenFinished=true;desired.fadeIn(.07).play();v.active=desired;}
  if(desired){desired.paused=!moving&&!c?.has('idle')&&!attack&&a.guard<=0; if(attack&&c?.get(name)===desired){desired.setEffectiveTimeScale(desired.getClip().duration/attack.duration);}}
  v.token=token;v.mixer?.update(dt);v.wasGrounded=a.grounded;v.lastX=a.x;v.lastZ=a.z;
 }

 match.royals.forEach((r,i)=>royals[i].position.set(r.x,(r.carrier===null?match.world.baseSurface(r.x,r.z).y:match.actors[r.carrier].y+1),r.z));
 match.outposts.forEach((o,i)=>{(outpost[i].material as THREE.MeshBasicMaterial).color.setHex(o.owner==='blue'?0x4c91ff:o.owner==='red'?0xff5c52:0xeaca69);});
 while(warningMeshes.length){const w=warningMeshes.pop()!;scene.remove(w);w.geometry.dispose();(w.material as THREE.Material).dispose();}
 for(const w of match.warnings)if(Math.hypot(player().x-w.x,player().z-w.z)<w.radius+.35){const ring=circle(w.radius,0xff4828);ring.position.set(w.x,match.world.baseSurface(w.x,w.z).y+.04,w.z);scene.add(ring);warningMeshes.push(ring);}
 for(let i=dust.length-1;i>=0;i--){const p=dust[i];p.remaining-=dt;p.mesh.position.x+=p.vx*dt;p.mesh.position.z+=p.vz*dt;p.mesh.position.y+=dt*.24;p.mesh.scale.multiplyScalar(1+dt);(p.mesh.material as THREE.MeshBasicMaterial).opacity=Math.max(0,p.remaining/.42);if(p.remaining<=0){scene.remove(p.mesh);p.mesh.geometry.dispose();(p.mesh.material as THREE.Material).dispose();dust.splice(i,1);}}const a=player();focus.lerp(overview?new THREE.Vector3():new THREE.Vector3(a.x,0,a.z),.12);camera.position.copy(focus).add(overview?new THREE.Vector3(0,74,58):new THREE.Vector3(0,13.5,12));camera.lookAt(focus);
 document.querySelector('#stats')!.textContent='HP '+Math.round(a.hp)+' · Cargo '+a.weight.toFixed(1)+' · Jump '+Math.round(a.charge/.85*100)+'% · Bridge '+Math.round(match.world.bridgeHP)+'% · '+(visual.get(0)?.preview?'Race base preview':visual.get(0)?.model===refinedModels[a.classId]&&visual.get(0)?.real?'Refined model':visual.get(0)?.real?'Rigged model':'Class proxy');
 document.querySelector('#message')!.textContent=match.message;renderer.render(scene,camera);requestAnimationFrame(frame);}
 requestAnimationFrame(frame);
