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
 // Blade tip lies at v=.865. Taper grows along actual swept arc length.
 float taper=pow(smoothstep(0.,.83,u),1.24);
 float w=tooth(u*32.);
 float rag=(w-.5)*.080 + sin(u*81.)*.015;
 float fringe=.035+rag*.36;
 if(kind>1.5&&kind<2.5) fringe+=pow(max(0.,sin(u*52.+sin(u*13.)*1.4)),1.7)*.10;
 if(kind>2.5&&kind<3.5) fringe+=abs(fract(u*15.)-.5)*.11;
 if(kind>3.5&&kind<4.5) fringe+=max(0.,1.-abs(fract(u*13.)-.5)*7.)*.095;
 if(kind>4.5&&kind<5.5) fringe+=sin(u*38.)*.045;
 float outside=.865+(.025+fringe)*taper;
 float inner=.865-(.44+energy*.15+rag)*taper;
 float aa=.009+fwidth(v)*.65;
 float shape=smoothstep(inner-aa,inner+aa,v)*(1.-smoothstep(outside-aa,outside+aa,v));
 float band=(v-inner)/max(.015,outside-inner);
 vec3 col=mix(ink,mid,smoothstep(.16,.32,band));
 col=mix(col,bright,smoothstep(.64,.72,band));
 float edge=1.-smoothstep(.009,.019,abs(v-.865));
 col=mix(col,core,edge*.96);
 // True near-black outer and inner contour, varying thickness along the sweep.
 vec3 black=vec3(.009,.007,.012);
 float thickness=(.012+.018*w)*taper;
 float stroke=1.-smoothstep(thickness,thickness+aa,min(abs(v-inner),abs(v-outside)));
 col=mix(col,black,stroke);
 // Split the trailing body into pointed ink bristles, not a uniform opaque fan.
 float bristle=step(.83,fract(u*13.+band*10.+tooth(u*5.)*.34))*smoothstep(.10,.28,band)*(1.-smoothstep(.38,.68,band));
 float scratch=step(.965,hash(floor(u*54.+v*21.)+floor(v*39.)*13.))*smoothstep(.16,.32,band)*(1.-smoothstep(.62,.74,band));
 float hatch=smoothstep(.87,.99,fract(u*33.+band*12.))*smoothstep(.15,.27,band)*(1.-smoothstep(.43,.63,band));
 col=mix(col,black,max(scratch,hatch*.74)*.85);
 float tail=smoothstep(.006,.14,u);
 float glow=exp(-abs(v-.865)*40.)*.065*energy*taper;
 float a=(shape*.96*(1.-bristle*.80*(1.-smoothstep(.66,.96,u)))+glow*(1.-shape))*tail*vFresh*opacity;
 if(a<.018)discard;
 gl_FragColor=vec4(col,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
/** Visual only. Geometry comes from actual world-space blade endpoints; no collision authority. */
export class SlashRibbon{
 readonly mesh:T.Mesh<T.BufferGeometry,T.ShaderMaterial>;
 private readonly max=48;
 private particles:T.Points<T.BufferGeometry,T.ShaderMaterial>;
 private readonly particleCount=14;
 constructor(scene:T.Scene){
  const g=new T.BufferGeometry(),p=new Float32Array(this.max*6),uv=new Float32Array(this.max*4),fresh=new Float32Array(this.max*2),idx:number[]=[];
  g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
  g.setAttribute('uv',new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage));
  g.setAttribute('freshness',new T.BufferAttribute(fresh,1).setUsage(T.DynamicDrawUsage));
  for(let i=0;i<this.max-1;i++){const j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2);}
  g.setIndex(idx);g.setDrawRange(0,0);
  const uniforms={ink:{value:new T.Color()},mid:{value:new T.Color()},bright:{value:new T.Color()},core:{value:new T.Color()},kind:{value:0},energy:{value:.8},opacity:{value:1}};
  this.mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,side:T.DoubleSide}));
  this.mesh.frustumCulled=false;this.mesh.renderOrder=3;scene.add(this.mesh);
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(this.particleCount*3),3).setUsage(T.DynamicDrawUsage));pg.setAttribute('data',new T.BufferAttribute(new Float32Array(this.particleCount*3),3).setUsage(T.DynamicDrawUsage));pg.setDrawRange(0,0);
  const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{kind:{value:0},bright:{value:new T.Color()},core:{value:new T.Color()},sizeScale:{value:400}},vertexShader:`
   attribute vec3 data; varying vec3 vData; uniform float sizeScale;
   void main(){vData=data;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(sizeScale*data.x/max(1.,-p.z),2.,36.);}
  `,fragmentShader:`
   varying vec3 vData;uniform float kind;uniform vec3 bright,core;
   float line(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-clamp(dot(p-a,d)/dot(d,d),0.,1.)*d);}
   void main(){vec2 p=gl_PointCoord*2.-1.;float a=vData.y*6.283;mat2 rot=mat2(cos(a),-sin(a),sin(a),cos(a));p=rot*p;float d;
    if(kind>1.5&&kind<2.5){d=length(vec2(p.x*1.4,p.y*.83))-.57+.25*p.y;d=min(d,line(p,vec2(0.,-.20),vec2(.28,.92))-.12);}
    else if(kind>2.5&&kind<3.5){d=abs(p.x)*1.24+abs(p.y)*.73-.68;}
    else if(kind>3.5&&kind<4.5){d=min(line(p,vec2(-.64,-.65),vec2(.16,-.15)),min(line(p,vec2(.16,-.15),vec2(-.14,.14)),line(p,vec2(-.14,.14),vec2(.61,.74))))-.115;}
    else if(kind>4.5&&kind<5.5){d=min(line(p,vec2(-.7,-.1),vec2(.12,.4)),line(p,vec2(.12,.4),vec2(.62,-.32)))-.13;}
    else if(kind>5.5&&kind<6.5){d=abs(length(p-vec2(0.,-.52))-.83)-.12;}
    else if(kind>6.5){d=min(abs(p.x)*3.+abs(p.y)*.75,abs(p.y)*3.+abs(p.x)*.75)-.62;}
    else {d=abs(p.x)*2.9+abs(p.y)*.77-.66;}
    if(d>.06||vData.z<.025)discard;
    vec3 c=mix(vec3(.009,.007,.012),mix(bright,core,.45),1.-smoothstep(-.15,-.025,d));gl_FragColor=vec4(c,vData.z*(1.-smoothstep(-.015,.06,d)));
    #include <colorspace_fragment>
   }`});this.particles=new T.Points(pg,pm);this.particles.frustumCulled=false;this.particles.renderOrder=4;scene.add(this.particles);this.style('steel',.8);
 }
 style(style:SlashStyle,power:number){const u=this.mesh.material.uniforms;const colors=slashPalettes[style];['ink','mid','bright','core'].forEach((k,i)=>u[k].value.setHex(colors[i]));u.kind.value=Object.keys(slashPalettes).indexOf(style);u.energy.value=power;const p=this.particles.material.uniforms;p.kind.value=u.kind.value;p.bright.value.setHex(colors[2]);p.core.value.setHex(colors[3]);}
 update(samples:RibbonSample[],lifetime:number,alpha=1,particles=true){
  const rows=samples.slice(-this.max),g=this.mesh.geometry,p=g.getAttribute('position'),uv=g.getAttribute('uv'),f=g.getAttribute('freshness');
  const arc=[0];for(let i=1;i<rows.length;i++)arc.push(arc[i-1]+rows[i].tip.distanceTo(rows[i-1].tip));const total=arc[arc.length-1]??0;
  for(let i=0;i<rows.length;i++){
   const s=rows[i],u=1-s.age/lifetime,dir=s.tip.clone().sub(s.base),outer=s.base.clone().addScaledVector(dir,1/.865);
   p.setXYZ(i*2,s.base.x,s.base.y,s.base.z);p.setXYZ(i*2+1,outer.x,outer.y,outer.z);const along=arc[i]/Math.max(.0001,total);uv.setXY(i*2,along,0);uv.setXY(i*2+1,along,1);
   f.setX(i*2,Math.min(1,Math.max(0,u)*2.4));f.setX(i*2+1,Math.min(1,Math.max(0,u)*2.4));
  }
  p.needsUpdate=uv.needsUpdate=f.needsUpdate=true;g.setDrawRange(0,Math.max(0,rows.length-1)*6);this.mesh.material.uniforms.opacity.value=alpha;this.mesh.visible=rows.length>1&&total>.035;
  const pg=this.particles.geometry,pp=pg.getAttribute('position'),pd=pg.getAttribute('data');let count=0;
  if(particles&&total>.12&&rows.length>4){for(let i=0;i<this.particleCount;i++){const target=(.14+i*.7/this.particleCount)*total,j=Math.max(0,arc.findIndex(a=>a>=target));if(j===0)continue;const r=rows[j],fresh=Math.max(0,1-r.age/lifetime),dir=r.tip.clone().sub(r.base).normalize(),sine=Math.sin(i*127.13)*.5+.5;
    const pos=r.tip.clone().addScaledVector(dir,.035+(i%3)*.065+(1-fresh)*.13);pos.y+=(sine-.45)*.16;
    pp.setXYZ(count,pos.x,pos.y,pos.z);pd.setXYZ(count,.065+(i%4)*.026,sine,Math.min(1,fresh*2.1)*alpha*.96);count++;
   }}
  pp.needsUpdate=pd.needsUpdate=true;pg.setDrawRange(0,count);this.particles.visible=count>0;
 }
 dispose(){this.mesh.removeFromParent();this.mesh.geometry.dispose();this.mesh.material.dispose();this.particles.removeFromParent();this.particles.geometry.dispose();this.particles.material.dispose();}
}
