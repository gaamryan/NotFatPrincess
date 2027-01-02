/**
 * Scribble & Smash v0.2 — proposed Three.js r170 WebGL material port.
 * Existing repo package.json lists three ^0.170.0.
 * The source asset uses standard glTF materials + custom per-vertex masks.
 * Browser shader compilation / actual game performance still require validation.
 * Apply once to each independently cloned character, after GLTFLoader loads it.
 */
import * as THREE from 'three';

export interface ScribbleSmashOptions {
  keyDirection?: THREE.Vector3; // world-space, Y up
  shadowColor?: THREE.Color;    // linear multiplier
  midColor?: THREE.Color;
  litColor?: THREE.Color;
  highlightColor?: THREE.Color;
  inkColor?: THREE.Color;
  outlinePixels?: [number, number]; // light-facing minimum, shadow-side maximum
  hatchStrength?: number;
  rimStrength?: number;
  team?: 'blue'|'red';
}

const VERTEX_SETUP = /* glsl */ `
#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
attribute float inkWidth;
attribute float faceHatch;
varying vec2 vInkUv;
varying vec3 vInkN;
varying vec3 vInkWorldN;
varying vec3 vInkViewPos;
varying float vFaceHatch;
uniform vec3 uKey;
`;

const VERTEX_DEFORM = /* glsl */ `
  #include <beginnormal_vertex>
  #include <morphnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <morphtarget_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  // BackSide materials flip the standard transformed normal. The outline
  // expansion must use the actual outward normal instead.
  vec3 N = normalize(transformedNormal);
  #ifdef FLIP_SIDED
    N = -N;
  #endif
  vInkN = N;
  vInkWorldN = inverseTransformDirection(N, viewMatrix);
  vInkViewPos = -mvPosition.xyz;
  vInkUv = uv;
  vFaceHatch = faceHatch;
`;

const SURFACE_VERTEX = VERTEX_SETUP + /* glsl */ `
void main() {
  ${VERTEX_DEFORM}
}
`;

const SURFACE_FRAGMENT = /* glsl */ `
#include <common>
uniform sampler2D uMap;
uniform vec3 uBaseColor;
uniform vec3 uKey;
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uLit;
uniform vec3 uHighlight;
uniform float uHatchStrength;
uniform float uRimStrength;
uniform bool uOrthographic;
uniform bool uRedTeam;
varying vec2 vInkUv;
varying vec3 vInkN;
varying vec3 vInkWorldN;
varying vec3 vInkViewPos;
varying float vFaceHatch;

// Stable UV-based noise: no screen-space swimming.
float hash2(vec2 p) {
  return fract(sin(dot(p,vec2(127.1,311.7))) * 43758.5453);
}
float noise2(vec2 p) {
  vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash2(i),hash2(i+vec2(1.0,0.0)),f.x),
             mix(hash2(i+vec2(0.0,1.0)),hash2(i+vec2(1.0,1.0)),f.x),f.y);
}
void main() {
  vec3 base=texture2D(uMap,vInkUv).rgb*uBaseColor;
  if(uRedTeam){float cobalt=smoothstep(0.045,0.15,base.b-max(base.r,base.g))*smoothstep(0.04,0.12,base.g-base.r);base=mix(base,vec3(base.b,base.g*0.60,base.r*0.80),cobalt);}
  float d=dot(normalize(vInkWorldN),normalize(uKey));
  vec3 tint = d < -0.28 ? uDeep : d < 0.30 ? uMid : d < 0.82 ? uLit : uHighlight;
  vec3 c=base*tint;
  float noise=noise2(vInkUv*32.0);
  float phase=dot(vInkUv,vec2(105.0,138.0))+noise*0.7;
  float footprint=max(fwidth(phase),0.001);
  // Suppress high-frequency strokes when they would alias at gameplay distance.
  float line=1.0-smoothstep(0.10,0.19+min(footprint,0.2),fract(phase));
  float fade=1.0-smoothstep(0.15,0.55,footprint);
  float shadow=step(-0.64,d)*(1.0-step(0.28,d));
  float broken=step(0.39,noise);
  float hatch=line*broken*shadow*fade*vFaceHatch*uHatchStrength;
  c=mix(c,c*vec3(0.29,0.22,0.35),clamp(hatch,0.0,1.0));
  vec3 V=uOrthographic ? vec3(0.0,0.0,1.0) : normalize(vInkViewPos);
  float rim=(1.0-smoothstep(0.12,0.19,abs(dot(normalize(vInkN),V))))*step(0.37,d);
  c=mix(c,vec3(1.0,0.78,0.47),rim*uRimStrength);
  gl_FragColor=vec4(c,1.0);
  #include <colorspace_fragment>
}
`;

const OUTLINE_VERTEX = VERTEX_SETUP + /* glsl */ `
uniform vec2 uViewportPx;
uniform vec2 uThicknessPx;
void main() {
  ${VERTEX_DEFORM}
  float d=dot(normalize(vInkWorldN),normalize(uKey));
  float w=mix(uThicknessPx.y,uThicknessPx.x,smoothstep(-0.65,0.75,d))*inkWidth;
  // Project the skinned outward normal into pixel space. Unlike a world-sized
  // shell, this maintains controlled width when camera distance changes.
  vec4 p0=gl_Position;
  vec4 p1=projectionMatrix*(mvPosition+vec4(N*0.025,0.0));
  vec2 delta=(p1.xy/max(p1.w,0.00001)-p0.xy/max(p0.w,0.00001))*uViewportPx;
  float dl=length(delta);
  vec2 direction=dl>0.000001 ? delta/dl : vec2(0.0);
  gl_Position.xy+=direction*(2.0*w/max(uViewportPx,vec2(1.0)))*gl_Position.w;
}
`;
const OUTLINE_FRAGMENT = /* glsl */ `
uniform vec3 uInk;
void main() {
  gl_FragColor=vec4(uInk,1.0);
  #include <colorspace_fragment>
}
`;

function linearColor(r:number,g:number,b:number) {
  return new THREE.Color().setRGB(r,g,b,THREE.LinearSRGBColorSpace);
}
function aliasMask(geometry: THREE.BufferGeometry, semantic: string, alias: string, fallback:number) {
  if (geometry.getAttribute(alias)) return;
  const existing=geometry.getAttribute(semantic.toLowerCase()) || geometry.getAttribute(semantic);
  if (existing) geometry.setAttribute(alias,existing);
  else {
    const count=geometry.getAttribute('position').count;
    geometry.setAttribute(alias,new THREE.Float32BufferAttribute(new Float32Array(count).fill(fallback),1));
  }
}
function whitePixel() {
  const texture=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1,THREE.RGBAFormat);
  texture.needsUpdate=true;
  return texture;
}

/** Apply only once per actor. Return a disposer to restore the original materials. */
export function applyScribbleSmash(root:THREE.Object3D, opts:ScribbleSmashOptions={}) {
  const key=(opts.keyDirection??new THREE.Vector3(-0.53,0.66,0.72)).clone().normalize();
  const white=whitePixel();
  const created:THREE.ShaderMaterial[]=[];
  const surfaces:{mesh:THREE.Mesh;original:THREE.Material|THREE.Material[];outline?:THREE.Mesh}[]=[];
  const meshList:THREE.Mesh[]=[];
  root.traverse(o=>{
    if ((o as THREE.Mesh).isMesh && !o.userData.scribbleOutline) meshList.push(o as THREE.Mesh);
  });
  for (const mesh of meshList) {
    if (Array.isArray(mesh.material) || !mesh.geometry.getAttribute('uv')) continue;
    if (mesh.userData.scribbleStyled) continue;
    const source=mesh.material as THREE.MeshStandardMaterial;
    if (!source.isMeshStandardMaterial) continue;
    aliasMask(mesh.geometry,'_INK_WIDTH','inkWidth',1);
    aliasMask(mesh.geometry,'_FACE_HATCH','faceHatch',1);
    const material=new THREE.ShaderMaterial({
      name:'Scribble & Smash / surface',
      vertexShader:SURFACE_VERTEX,fragmentShader:SURFACE_FRAGMENT,
      side:THREE.FrontSide,toneMapped:false,depthWrite:true,
      uniforms:{
        uMap:{value:source.map??white},uBaseColor:{value:source.color.clone()},uKey:{value:key},
        uDeep:{value:opts.shadowColor??linearColor(.29,.23,.42)},
        uMid:{value:opts.midColor??linearColor(.52,.41,.61)},
        uLit:{value:opts.litColor??linearColor(1,.94,.83)},
        uHighlight:{value:opts.highlightColor??linearColor(1.18,1.1,.97)},
        uHatchStrength:{value:opts.hatchStrength??.49},uRimStrength:{value:opts.rimStrength??.32},
        uOrthographic:{value:true},uRedTeam:{value:opts.team==='red'}
      }
    });
    // Update camera type per pass; preserve the object's existing render hook.
    material.onBeforeRender=(_renderer,_scene,camera)=>{
      material.uniforms.uOrthographic.value=(camera as THREE.OrthographicCamera).isOrthographicCamera===true;
    };
    created.push(material);
    mesh.material=material;mesh.userData.scribbleStyled=true;
    const rec:{mesh:THREE.Mesh;original:THREE.Material|THREE.Material[];outline?:THREE.Mesh}={mesh,original:source};
    // Gauntlet edging is real dark geometry, so skip duplicate armor hulls.
    if (!/gauntlet|wrist|edging/i.test(mesh.name+' '+source.name)) {
      const viewport=new THREE.Vector4();
      const outlineMaterial=new THREE.ShaderMaterial({
        name:'Scribble & Smash / pixel contour',
        vertexShader:OUTLINE_VERTEX,fragmentShader:OUTLINE_FRAGMENT,
        side:THREE.BackSide,toneMapped:false,depthTest:true,depthWrite:true,
        uniforms:{
          uKey:{value:key},uInk:{value:opts.inkColor??linearColor(.014,.007,.019)},
          uThicknessPx:{value:new THREE.Vector2(...(opts.outlinePixels??[1.25,2.5]))},
          uViewportPx:{value:new THREE.Vector2(1,1)}
        }
      });
      let outline:THREE.Mesh;
      if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) {
        const skinned=mesh as THREE.SkinnedMesh;
        const shell=new THREE.SkinnedMesh(mesh.geometry,outlineMaterial);
        shell.bindMode=skinned.bindMode;shell.bind(skinned.skeleton,skinned.bindMatrix);
        shell.bindMatrixInverse.copy(skinned.bindMatrixInverse);
        outline=shell;
      } else outline=new THREE.Mesh(mesh.geometry,outlineMaterial);
      if (mesh.morphTargetInfluences) {
        outline.morphTargetInfluences=mesh.morphTargetInfluences;
        outline.morphTargetDictionary=mesh.morphTargetDictionary;
      }
      outline.name=mesh.name+' / ink contour';
      outline.userData.scribbleOutline=true;
      outline.frustumCulled=false; // let actor-level visibility handle culling
      outline.castShadow=false;outline.receiveShadow=false;
      outline.renderOrder=mesh.renderOrder+1;
      outline.onBeforeRender=(renderer)=>{
        renderer.getCurrentViewport(viewport);
        outlineMaterial.uniforms.uViewportPx.value.set(viewport.z,viewport.w);
      };
      // Same local space and skeleton, no duplicated AnimationMixer.
      mesh.add(outline);rec.outline=outline;created.push(outlineMaterial);
    }
    surfaces.push(rec);
  }
  return {
    surfaces:surfaces.length,
    outlined:surfaces.filter(s=>s.outline).length,
    // Change the palette/controls by editing or sharing uniforms at the renderer layer.
    materials:created,
    dispose() {
      for (const rec of surfaces) {
        rec.mesh.material=rec.original;
        delete rec.mesh.userData.scribbleStyled;
        if (rec.outline) rec.mesh.remove(rec.outline);
      }
      for (const material of created) material.dispose();
      white.dispose();
    }
  };
}
