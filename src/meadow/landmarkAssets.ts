import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {applyScribbleSmash} from './scribbleMaterial.ts';
const loader=new GLTFLoader();
type SceneAsset=Awaited<ReturnType<typeof loader.loadAsync>>;
const assets=new Map<string,Promise<SceneAsset>>();
export function loadAsset(path:string){if(!assets.has(path))assets.set(path,loader.loadAsync(import.meta.env.BASE_URL+'assets/meadow/'+path+'.glb'));return assets.get(path)!;}
/** Grounded, centered, uniform fit. Never stretches a model to fit collision. */
export function fitAsset(g:SceneAsset,w:number,h:number,d:number){
 const group=new T.Group(),model=g.scene.clone(true);group.add(model);model.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
 const scale=Math.min(w/Math.max(.01,size.x),h/Math.max(.01,size.y),d/Math.max(.01,size.z));
 model.scale.multiplyScalar(scale);model.position.addScaledVector(new T.Vector3(-center.x,-box.min.y,-center.z),scale);
 model.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true;}});
 return group;
}
export class LandmarkAssets {
 pending=0;loaded=0;
 place(parent:T.Group,fallback:T.Group,id:string,position:[number,number,number],size:[number,number,number],yaw=0,team?:'blue'|'red'){
  this.pending++;
  loadAsset('landmarks/'+id).then(g=>{
   const model=fitAsset(g,...size);model.position.set(...position);model.rotation.y=yaw;
   applyScribbleSmash(model,{outlinePixels:[.55,1.15],hatchStrength:.17,team});parent.add(model);fallback.visible=false;this.loaded++;
  }).catch(e=>console.warn('Landmark fallback:',id,e?.message)).finally(()=>this.pending--);
 }
}
