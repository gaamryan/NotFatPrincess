import * as T from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {loadAsset} from './landmarkAssets.ts';
import {applyScribbleSmash} from './scribbleMaterial.ts';
import {SlashRibbon,type SlashStyle,type RibbonSample} from './slashRibbon.ts';
const el=<K extends HTMLElement>(s:string)=>document.querySelector<K>(s)!;
const style=el<HTMLSelectElement>('#style'),move=el<HTMLSelectElement>('#move'),floor=el<HTMLSelectElement>('#floor'),zoom=el<HTMLSelectElement>('#zoom'),phase=el<HTMLInputElement>('#phase'),status=el('#stageStatus');
const renderer=new T.WebGLRenderer({canvas:el<HTMLCanvasElement>('#view'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,60);scene.background=new T.Color(0x293744);
scene.add(new T.HemisphereLight(0xffefd8,0x65718f,2.2));const sun=new T.DirectionalLight(0xffe9c6,2.5);sun.position.set(-3,6,4);scene.add(sun);
const mat=new T.MeshStandardMaterial({color:0x344451,roughness:1}),ground=new T.Mesh(new T.PlaneGeometry(30,30),mat);ground.rotation.x=-Math.PI/2;ground.position.y=-.018;scene.add(ground);
const grid=new T.GridHelper(30,60,0x536571,0x455562);grid.position.y=-.01;scene.add(grid);
const ribbon=new SlashRibbon(scene);const shadow=new T.Mesh(new T.CircleGeometry(.43,48),new T.MeshBasicMaterial({color:0x0d1820,transparent:true,opacity:.22,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.005;scene.add(shadow);
let rig:T.Object3D,weapon:T.Mesh,hand:T.Object3D,mixer:T.AnimationMixer,clips:T.AnimationClip[]=[],active:T.AnimationAction|undefined,ends:[T.Vector3,T.Vector3];let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,prev=performance.now(),loop=0,ready=false;
const timings:Record<string,[number,number]>={Standard:[.42,.18],Charged:[.83,.34],Special:[1,.44]};
const names:Record<SlashStyle,string>={steel:'Steel — warm-white cutting edge and blue-black ink',power:'Power — ruby pressure wave and cream-hot edge',fire:'Fire — torn flame-shaped rim and amber core',ice:'Ice — serrated frost edge and cyan-white core',storm:'Electricity — jagged blue-violet rim',void:'Void — dark torn brush with pink-violet edge',wind:'Wind — sweeping mint-green pressure blade',holy:'Holy — warm gold and ivory edge'};
function selectClip(){if(!mixer)return;active?.stop();const c=clips.find(c=>c.name===move.value);if(!c)throw Error('Missing clip '+move.value);active=mixer.clipAction(c).reset().setLoop(T.LoopOnce,1);active.clampWhenFinished=true;active.play();loop=timings[move.value][0]*.58;phase.value='.58';}
function evaluate(t:number){if(!active)return;active.enabled=true;active.paused=false;active.time=Math.max(0,Math.min(active.getClip().duration,t));mixer.update(0);rig.updateMatrixWorld(true);}
function sample(phaseTime:number,age:number):RibbonSample{evaluate(phaseTime);const a=weapon.localToWorld(ends[0].clone()),b=weapon.localToWorld(ends[1].clone()),h=hand.getWorldPosition(new T.Vector3());const tip=a.distanceToSquared(h)>b.distanceToSquared(h)?a:b,base=tip===a?b:a;return {base:base.lerp(tip,.15),tip,age};}
function draw(now:number){requestAnimationFrame(draw);const dt=Math.min(.05,(now-prev)/1000);prev=now;if(!ready||!active)return;const [duration,impact]=timings[move.value];if(playing){loop=(loop+dt*.58)%(duration+.52);phase.value=String(Math.min(1,loop/duration));}else loop=+phase.value*duration;
 const time=Math.min(duration,loop),clipTime=active.getClip().duration/duration,lifetime=move.value==='Standard'?.19:.27,begin=Math.max(0,time-lifetime,impact-(move.value==='Standard'?.12:.20)),end=Math.min(time,impact+.16);const samples:RibbonSample[]=[];
 if(end>begin&&loop<=impact+.16+lifetime){for(let i=0;i<32;i++){const s=begin+(end-begin)*i/31;samples.push(sample(s*clipTime,loop-s));}}
 evaluate(time*clipTime);ribbon.style(style.value as SlashStyle,move.value==='Standard'?.55:1);ribbon.update(samples,lifetime);
 const close=zoom.value==='close';camera.position.set(close?2.5:4.8,close?2.7:6.2,close?3.7:7.2);camera.lookAt(0,.46,0);renderer.render(scene,camera);
}
async function init(){const g=await loadAsset('warrior-refined');rig=clone(g.scene);rig.updateMatrixWorld(true);const b=new T.Box3();rig.traverse(o=>{if(o instanceof T.SkinnedMesh)b.union(new T.Box3().setFromObject(o));});if(b.isEmpty())b.setFromObject(rig);const size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3()),scale=1/size.y;rig.scale.setScalar(scale);rig.position.set(-center.x*scale,-b.min.y*scale,-center.z*scale);scene.add(rig);rig.traverse(o=>{if(o instanceof T.Mesh&&/warrior.*sword/i.test(o.name))weapon=o;});if(!weapon)throw Error('Sword not found');hand=weapon.parent!;weapon.geometry.computeBoundingBox();const bb=weapon.geometry.boundingBox!,s=bb.getSize(new T.Vector3()),axis=s.x>s.y&&s.x>s.z?'x':s.y>s.z?'y':'z',a=bb.getCenter(new T.Vector3()),z=a.clone();a[axis]=bb.min[axis];z[axis]=bb.max[axis];ends=[a,z];applyScribbleSmash(rig,{team:'blue',outlinePixels:[1.8,3.1],hatchStrength:.36});mixer=new T.AnimationMixer(rig);clips=g.animations;selectClip();ready=true;status.textContent='Actual Warrior • blade-attached test ribbon';}
function resize(){const stage=el('#stage');renderer.setSize(stage.clientWidth,stage.clientHeight,false);camera.aspect=stage.clientWidth/stage.clientHeight;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(el('#stage'));resize();
move.onchange=selectClip;style.onchange=()=>el('#description').textContent=names[style.value as SlashStyle]+'. Review only.';floor.onchange=()=>{const day=floor.value==='grass';scene.background=new T.Color(day?0xa1b7a1:0x293744);mat.color.setHex(day?0x83a451:0x344451);grid.visible=!day;};
phase.oninput=()=>{playing=false;};el('#play').onclick=()=>{playing=true;};el('#pause').onclick=()=>{playing=false;};init().catch(e=>{status.textContent='Review failed: '+e.message;console.error(e)});requestAnimationFrame(draw);
