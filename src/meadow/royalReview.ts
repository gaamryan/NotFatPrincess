import * as T from 'three';
import {loadAsset,fitAsset} from './landmarkAssets.ts';
import {applyScribbleSmash} from './scribbleMaterial.ts';
const select=document.querySelector<HTMLSelectElement>('#royal')!,team=document.querySelector<HTMLSelectElement>('#team')!,angle=document.querySelector<HTMLInputElement>('#angle')!,zoom=document.querySelector<HTMLInputElement>('#zoom')!,status=document.querySelector('#status')!;
const stage=document.querySelector<HTMLDivElement>('#stage')!,renderer=new T.WebGLRenderer({canvas:document.querySelector<HTMLCanvasElement>('#preview')!,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
const scene=new T.Scene();scene.background=new T.Color(0xe4d3ba);const camera=new T.PerspectiveCamera(31,1,.1,20);scene.add(new T.HemisphereLight(0xffeed0,0x5b4a48,2));const light=new T.DirectionalLight(0xffeace,2.2);light.position.set(-3,5,4);scene.add(light);
let current:T.Group|undefined,dispose:(()=>void)|undefined,serial=0;
const notes:Record<string,string>={
 'princess-t4':'Five visible digits on both hands after mirrored-hand repair. Integrated as the static royal objective; cuff seam and articulation still need refinement.',
 prince:'Review only: original hand on hip shows insufficiently separated digits; other hand is occluded. Both hands need an open-pose anatomical pass.',
 king:'Review only: open hand has five visible digits; scepter grip needs independently modeled and inspected digits.',
 queen:'Review only: both hands are clenched or gripping the fan; five distinct digits cannot be verified. Not cleared for gameplay.'
};
async function swap(){const id=select.value,token=++serial;status.textContent='Loading model…';try{const asset=await loadAsset('royals/'+id);if(serial!==token)return;if(current){dispose?.();scene.remove(current);}current=fitAsset(asset,2,1.68,2);const style=applyScribbleSmash(current,{team:team.value as 'red'|'blue',outlinePixels:[1.8,3],hatchStrength:.28});dispose=style.dispose;scene.add(current);status.textContent=notes[id];}catch{if(serial===token)status.textContent='Model could not load.';}}
function resize(){const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(stage);resize();
select.onchange=team.onchange=swap;for(const [id,a] of [['front',0],['back',180],['side',90]] as const)document.querySelector<HTMLButtonElement>('#'+id)!.onclick=()=>angle.value=String(a);
function draw(){if(current)current.rotation.y=+angle.value*Math.PI/180;camera.position.set(0,1.25,4.5/+zoom.value);camera.lookAt(0,.76,0);renderer.render(scene,camera);requestAnimationFrame(draw);}swap();draw();
