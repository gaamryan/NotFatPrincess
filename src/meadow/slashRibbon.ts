import * as T from 'three';
export type SlashStyle='steel'|'power'|'fire'|'ice'|'storm'|'void'|'wind'|'holy';
type Palette=[number,number,number,number];
export const slashPalettes:Record<SlashStyle,Palette>={
 steel:[0x18263d,0x6386aa,0xc9e8ff,0xfff6d6],
 power:[0x471629,0xd43e55,0xff8059,0xffefbb],
 fire:[0x6c1c18,0xdc4b15,0xffa52b,0xfff3a1],
 ice:[0x163d56,0x248eaa,0x9feaff,0xf4ffff],
 storm:[0x37255b,0x7865d9,0x92e3ff,0xffffff],
 void:[0x21162e,0x63317d,0xc45bd4,0xffc9fb],
 wind:[0x164e48,0x459c83,0xb8f4d2,0xfcfff0],
 holy:[0x755229,0xc3a749,0xffdc72,0xffffe5]
};
export type RibbonSample={base:T.Vector3;tip:T.Vector3;age:number};
const vertex=`
 varying vec2 vUv; varying float vFresh; attribute float freshness;
 void main(){vUv=uv;vFresh=freshness;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const fragment=`
 varying vec2 vUv; varying float vFresh;
 uniform vec3 ink,mid,bright,core;
 uniform float kind,energy,opacity;
 float hash(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
 float tooth(float x){float n=floor(x);return mix(hash(n),hash(n+1.),smoothstep(0.,1.,fract(x)));}
 void main(){
 float u=vUv.x, v=vUv.y;
 // Thin tail, generous middle and sharp luminous blade edge. No full-screen bloom.
 float taper=pow(smoothstep(0.,.26,u),.55);
 float w=tooth(u*25.);
 float rag=(w-.5)*.075 + sin(u*72.)*.012;
 float outside=.89+rag;
 if(kind>1.5&&kind<2.5) outside+=max(0.,sin(u*56.+sin(u*14.)*1.8))*.095;
 if(kind>2.5&&kind<3.5) outside+=abs(fract(u*18.)-.5)*.105;
 if(kind>3.5&&kind<4.5) outside+=max(0.,1.-abs(fract(u*15.)-.5)*7.)*.085;
 if(kind>4.5&&kind<5.5) outside+=sin(u*43.)*.07;
 float inner=.83-(.61+energy*.13)*taper+rag;
 float shape=smoothstep(inner-.020,inner+.015,v)*(1.-smoothstep(outside-.012,outside+.025,v));
 float bands=smoothstep(inner+.10,inner+.25,v);
 vec3 col=mix(ink,mid,bands);
 col=mix(col,bright,smoothstep(.69,.80,v));
 float edge=1.-smoothstep(.012,.028,abs(v-.865));
 col=mix(col,core,edge*.98);
 float scratch=step(.94,hash(floor(u*53.+v*21.)+floor(v*35.)*13.))*smoothstep(.28,.41,v)*(1.-smoothstep(.61,.71,v));
 float hatch=smoothstep(.85,.98,fract(u*29.+v*14.))*smoothstep(.20,.34,v)*(1.-smoothstep(.54,.67,v));
 col=mix(col,ink,max(scratch,hatch*.65)*.7);
 float tail=smoothstep(.015,.13,u);
 float glow=exp(-abs(v-.87)*28.)*.09*energy;
 float a=(shape*.94+glow*(1.-shape))*tail*vFresh*opacity;
 if(a<.018)discard;
 gl_FragColor=vec4(col,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
/** Visual only. Geometry comes from actual world-space blade endpoints; no collision authority. */
export class SlashRibbon{
 readonly mesh:T.Mesh<T.BufferGeometry,T.ShaderMaterial>;
 private readonly max=48;
 constructor(scene:T.Scene){
  const g=new T.BufferGeometry(),p=new Float32Array(this.max*6),uv=new Float32Array(this.max*4),fresh=new Float32Array(this.max*2),idx:number[]=[];
  g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('uv',new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage));
  g.setAttribute('freshness',new T.BufferAttribute(fresh,1).setUsage(T.DynamicDrawUsage));
  for(let i=0;i<this.max-1;i++){const j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2);}
  g.setIndex(idx);g.setDrawRange(0,0);
  const uniforms={ink:{value:new T.Color()},mid:{value:new T.Color()},bright:{value:new T.Color()},core:{value:new T.Color()},kind:{value:0},energy:{value:.8},opacity:{value:1}};
  this.mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,side:T.DoubleSide}));
  this.mesh.frustumCulled=false;this.mesh.renderOrder=3;scene.add(this.mesh);this.style('steel',.8);
 }
 style(style:SlashStyle,power:number){const u=this.mesh.material.uniforms;const colors=slashPalettes[style];['ink','mid','bright','core'].forEach((k,i)=>u[k].value.setHex(colors[i]));u.kind.value=Object.keys(slashPalettes).indexOf(style);u.energy.value=power;}
 update(samples:RibbonSample[],lifetime:number,alpha=1){
  const rows=samples.slice(-this.max),g=this.mesh.geometry,p=g.getAttribute('position'),uv=g.getAttribute('uv'),f=g.getAttribute('freshness');
  for(let i=0;i<rows.length;i++){
   const s=rows[i],u=1-s.age/lifetime,dir=s.tip.clone().sub(s.base),outer=s.base.clone().addScaledVector(dir,1/.865);
   p.setXYZ(i*2,s.base.x,s.base.y,s.base.z);p.setXYZ(i*2+1,outer.x,outer.y,outer.z);const along=i/Math.max(1,rows.length-1);uv.setXY(i*2,along,0);uv.setXY(i*2+1,along,1);
   f.setX(i*2,Math.min(1,Math.max(0,u)*2.4));f.setX(i*2+1,Math.min(1,Math.max(0,u)*2.4));
  }
  p.needsUpdate=uv.needsUpdate=f.needsUpdate=true;g.setDrawRange(0,Math.max(0,rows.length-1)*6);this.mesh.material.uniforms.opacity.value=alpha;this.mesh.visible=rows.length>1;
 }
 dispose(){this.mesh.removeFromParent();this.mesh.geometry.dispose();this.mesh.material.dispose();}
}
