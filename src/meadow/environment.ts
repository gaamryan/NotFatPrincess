import * as T from 'three';
import {MAP,S,HALF_X,HALF_Z,RIVER_EDGE,World} from './world.ts';
const ink=0x51382d;
let seed=3258;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const pick=<V>(a:V[])=>a[Math.floor(rand()*a.length)];
function tex(f:(g:CanvasRenderingContext2D)=>void){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;f(g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;}
function grassTexture(){return tex(g=>{g.fillStyle='#91b755';g.fillRect(0,0,256,256);for(let i=0;i<850;i++){const x=rand()*256,y=rand()*256;g.fillStyle=pick(['#84a849','#96ba5b','#a1c463','#7d9d42','#a6c96b']);g.globalAlpha=.48;g.beginPath();g.ellipse(x,y,2+rand()*15,2+rand()*7,rand()*Math.PI,0,Math.PI*2);g.fill();}g.globalAlpha=.7;for(let i=0;i<85;i++){const x=rand()*256,y=rand()*256;g.strokeStyle=pick(['#668a3c','#c2d780','#80a24a']);g.lineWidth=1.5;g.beginPath();g.moveTo(x-3,y);g.lineTo(x,y-6);g.lineTo(x+1,y);g.lineTo(x+5,y-4);g.stroke();}});}
function stoneTexture(){return tex(g=>{g.fillStyle='#77594b';g.fillRect(0,0,256,256);for(let row=0;row<5;row++){let x=row%2?-26:0;while(x<256){const w=45+Math.floor(rand()*38),y=row*52;g.fillStyle=pick(['#d7b795','#e3c69f','#c9a987','#d9bc99','#dbc5a4']);g.fillRect(x+2,y+2,w-4,48);g.strokeStyle='#f1dbb8';g.lineWidth=2;g.beginPath();g.moveTo(x+5,y+44);g.lineTo(x+5,y+5);g.lineTo(x+w-7,y+5);g.stroke();g.strokeStyle='#9b775e';g.beginPath();g.moveTo(x+8,y+46);g.lineTo(x+w-5,y+46);g.stroke();if(rand()<.4){g.strokeStyle='#b28d71';g.beginPath();g.moveTo(x+w*.65,y+4);g.lineTo(x+w*.57,y+15);g.lineTo(x+w*.7,y+24);g.stroke();}x+=w;}}});}
function dirtTexture(){return tex(g=>{g.fillStyle='#dab574';g.fillRect(0,0,256,256);for(let i=0;i<350;i++){g.fillStyle=pick(['#cba163','#e4c68d','#d6ad6c','#d7b477']);g.globalAlpha=.55;g.beginPath();g.ellipse(rand()*256,rand()*256,4+rand()*8,2+rand()*4,rand()*3,0,Math.PI*2);g.fill();}g.globalAlpha=1;for(let i=0;i<35;i++){g.strokeStyle='#9d794f';g.lineWidth=1;const x=rand()*256,y=rand()*256;g.beginPath();g.moveTo(x,y);g.lineTo(x+5,y+1);g.stroke();}});}
function waterTexture(){return tex(g=>{g.fillStyle='#268eae';g.fillRect(0,0,256,256);for(let i=0;i<45;i++){const x=rand()*256,y=rand()*256;g.beginPath();g.strokeStyle=pick(['#4eb5cd','#246d9b','#83dae7','#d7f8f6']);g.lineWidth=1+rand()*3;g.moveTo(x,y);g.bezierCurveTo(x+10,y+9,x-6,y+20,x+3,y+38+rand()*22);g.stroke();}});}
type Batch={geo:T.BufferGeometry;mat:T.Material;items:{x:number;y:number;z:number;sx:number;sy:number;sz:number;rx:number;ry:number;rz:number}[];shadow:boolean};
export function buildMeadow(scene:T.Scene,world:World){
 seed=3258;const root=new T.Group();scene.add(root);const batch=new Map<string,Batch>();
 const toon=(c:number,map?:T.Texture)=>new T.MeshToonMaterial({color:c,map:map??null});
 const grass=grassTexture();grass.repeat.set(12,14);const dirt=dirtTexture();dirt.repeat.set(3,2);const stones=stoneTexture();stones.repeat.set(2,1);const water=waterTexture();water.repeat.set(2,10);
 const paving=stones.clone();paving.repeat.set(10,8);paving.needsUpdate=true;const pathPaving=stones.clone();pathPaving.repeat.set(4,4);pathPaving.needsUpdate=true;
 const mats={paving:toon(0xffffff,paving),pathPaving:toon(0xffffff,pathPaving),grass:toon(0xffffff,grass),dirt:toon(0xffffff,dirt),stone:toon(0xffffff,stones),sand:toon(0xd8bd93),edge:toon(ink),wood:toon(0x96613c),woodLight:toon(0xc89350),water:toon(0xffffff,water),ford:toon(0x8fc4b5),blue:toon(0x2459aa),red:toon(0xc2493d),gold:toon(0xffc04e),roofBlue:toon(0x376cc5),roofRed:toon(0xd65442),leaf:toon(0x77a63b),leafDark:toon(0x456d31),leafLight:toon(0xb3c84b),bark:toon(0x82502f),rock:toon(0x9e978c),rockLight:toon(0xc2b3a0),white:toon(0xffeed0),flower:toon(0xf5cf4b),ore:toon(0x5abce0)};
 const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.IcosahedronGeometry(1,1),canopyGeo=new T.IcosahedronGeometry(1,2),cylGeo=new T.CylinderGeometry(1,1,1,10),coneGeo=new T.ConeGeometry(1,1,12),planeGeo=new T.PlaneGeometry(1,1);
 function add(geo:T.BufferGeometry,mat:T.Material,x:number,y:number,z:number,sx:number,sy:number,sz:number,rx=0,ry=0,rz=0,shadow=true){const key=geo.uuid+mat.uuid+shadow;let b=batch.get(key);if(!b){b={geo,mat,items:[],shadow};batch.set(key,b);}b.items.push({x,y,z,sx,sy,sz,rx,ry,rz});}
 const box=(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,ry=0,rz=0)=>add(boxGeo,m,x,y,z,w,h,d,0,ry,rz);
 const stone=(x:number,y:number,z:number,w:number,h:number,d:number)=>box(mats.sand,x,y,z,w,h,d);
 const ball=(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,ry=0)=>add(sphereGeo,m,x,y,z,w,h,d,0,ry);
 const cyl=(m:T.Material,x:number,y:number,z:number,r:number,h:number)=>add(cylGeo,m,x,y,z,r,h,r);
 const mesh=(parent:T.Object3D,geo:T.BufferGeometry,mat:T.Material,x:number,y:number,z:number)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;parent.add(m);return m;};
 const slab=(parent:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number)=>mesh(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
 const bankWidth=HALF_X-RIVER_EDGE;
 for(const sign of [-1,1]){box(mats.grass,sign*(RIVER_EDGE+bankWidth/2),-.48,0,bankWidth, .95,HALF_Z*2);const b=mesh(root,new T.BoxGeometry(1.5*S,.06,HALF_Z*2),mats.ford,sign*(RIVER_EDGE-.75*S),-.4,0);b.rotation.z=sign*Math.atan(.8/(1.5*S));}
 box(mats.water,0,-.86,0,RIVER_EDGE*2,.1,HALF_Z*2);
 // Three continuous routes retain independent lanes. Main causeway is a generous stone plaza.
 for(const r of MAP.routes){const routeMat=r.id==='great_bridge'?mats.pathPaving:mats.dirt;const width=(r.id==='great_bridge'?8:3.4)*S;for(let i=1;i<r.waypoints.length;i++){const [ax,az]=r.waypoints[i-1],[bx,bz]=r.waypoints[i];if(ax*bx<=0||Math.min(Math.abs(ax),Math.abs(bx))<RIVER_EDGE-.01)continue;const dx=bx-ax,dz=bz-az;add(boxGeo,routeMat,(ax+bx)/2,.012,(az+bz)/2,width,.025,Math.hypot(dx,dz)+.65,0,Math.atan2(dx,dz),0,false);if(r.id!=='great_bridge')add(cylGeo,routeMat,bx,.013,bz,width*.5,.03,width*.5,0,0,0,false);}}
 const bridge=new T.Group();root.add(bridge);
 for(const route of MAP.routes){const c=route.crossing;const w=c.x[1]-c.x[0],d=c.z[1]-c.z[0],z=(c.z[0]+c.z[1])/2;
  if(route.id==='woodland'){slab(bridge,mats.wood,0,c.height-.15,z,w,.3,d);for(let x=-w/2+.2;x<w/2;x+=.52)slab(bridge,mats.woodLight,x,c.height+.012,z,.46,.05,d);for(const dz of [-d/2,d/2]){for(const x of [-w/2,-w/4,0,w/4,w/2])slab(bridge,mats.wood,x,c.height+.38,z+dz,.18,.8,.18);slab(bridge,mats.woodLight,0,c.height+.65,z+dz,w,.13,.13);}for(const sign of [-1,1]){const r=slab(bridge,mats.woodLight,sign*5*S,.25,z,2*S,.15,d);r.rotation.z=-sign*Math.atan(.3/S);}}
  else if(route.id==='great_bridge'){slab(root,mats.stone,0,c.height-.4,z,w,.8,d);for(let x=-w/2+.45;x<w/2;x+=.95)for(let zz=-d/2+.46;zz<d/2;zz+=.95)box(mats.sand,x,c.height+.012,z+zz,.90,.035,.90,rand()*.025);for(const side of [-1,1]){for(let x=-w/2;x<=w/2;x+=1.4){const p=stone(x,c.height+.23,z+side*(d/2+.13),1.37,.45,.30);if(Math.round(x/1.4)%2===0)stone(x,c.height+.57,z+side*(d/2+.13),.50,.26,.50);}for(const x of [-w*.37,w*.37]){cyl(mats.stone,x,-.35,z+side*d/2,.75,1.4);}}}
  else{box(mats.ford,0,c.height-.1,z,w,.2,d);for(let i=0;i<22;i++){const x=-w/2+rand()*w,zz=z+(rand()-.5)*d;add(sphereGeo,mats.rockLight,x,c.height+.015,zz,.3+rand()*.35,.075,.18+rand()*.3,0,rand()*6,0,false);}}
 }
 // Walls, battlements, towers and visible castle interiors keep navigation aligned with colliders.
 const gates:Record<string,T.Group>={};
 for(const s of world.solids){if(/station|stable|windmill|bakery/.test(s.id))continue;
  if(s.id.includes('-north')||s.id.includes('-south')||s.id.includes('-back')||s.id.includes('-front')){box(mats.stone,s.x,(s.top+s.bottom)/2,s.z,s.w,s.top-s.bottom,s.d);box(mats.sand,s.x,s.top-.02,s.z,s.w+.08,.13,s.d+.08);const horizontal=s.w>s.d;const length=horizontal?s.w:s.d;for(let t=-length/2+.4;t<length/2;t+=1.15){const x=s.x+(horizontal?t:0),z=s.z+(horizontal?0:t);stone(x,s.top+.17,z,horizontal?.74:s.w+.13,.35,horizontal?s.d+.13:.74);}}
  else if(s.id.startsWith('rock')){ball(mats.rock,s.x,s.top*.48,s.z,s.w*.55,s.top*.55,s.d*.55,.4);ball(mats.rockLight,s.x-.25,s.top*.75,s.z-.15,s.w*.38,s.top*.25,s.d*.4);}
  else if(s.id.startsWith('ledge')){box(mats.stone,s.x,s.top/2,s.z,s.w,s.top,s.d);box(mats.grass,s.x,s.top+.016,s.z,s.w,.03,s.d);}
  else ball(mats.rockLight,s.x,s.top-.03,s.z,s.w*.51,.14,s.d*.51);
 }
 function flag(x:number,y:number,z:number,m:T.Material){cyl(mats.wood,x,y+.7,z,.05,1.4);box(m,x+.45,y+1.1,z,.85,.65,.045);box(mats.gold,x+.45,y+1.1,z,.23,.23,.055,0,Math.PI/4);ball(mats.gold,x,y+1.44,z,.09,.09,.09);}
 function tower(x:number,z:number,team:T.Material,roof:T.Material){cyl(mats.stone,x,1.65,z,1.04,3.3);cyl(mats.sand,x,3.15,z,1.21,.28);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;stone(x+Math.cos(a)*.88,3.42,z+Math.sin(a)*.88,.42,.35,.42);}add(coneGeo,roof,x,4.08,z,1.34,1.55,1.34);ball(mats.gold,x,4.88,z,.16,.19,.16);flag(x,4.9,z,team);}
 for(const b of MAP.bases){const team=b.team==='blue'?mats.blue:mats.red,roof=b.team==='blue'?mats.roofBlue:mats.roofRed;const [l,r,n,s]=b.bounds;
  box(mats.paving,(l+r)/2,.005,0,r-l,.028,s-n);
  for(const x of [l,r])for(const z of [n,s])tower(x,z,team,roof);
  const gx=b.gate[0],gz=b.gate[1];for(const z of [-3*S,3*S]){cyl(mats.stone,gx,1.65,z,1.05,3.3);cyl(mats.sand,gx,3.3,z,1.22,.28);flag(gx,3.45,z,team);}
  const gate=new T.Group();root.add(gate);gates[b.team]=gate;slab(gate,mats.wood,gx,1.25,gz,.55,2.5,6*S);for(let z=-3*S+.2;z<3*S;z+=.48)slab(gate,mats.woodLight,gx+(b.team==='blue'?.30:-.30),1.25,z,.08,2.38,.43);for(const h of [.4,2.0])slab(gate,mats.edge,gx,h,gz,.73,.15,6*S);slab(gate,mats.gold,gx,1.14,gz,.83,.35,.35);
  const [tx,tz]=b.throne;box(team,tx,.11,tz,3.2,.22,3.2);box(mats.gold,tx,.38,tz,1.5,.6,1.1);box(team,tx,.81,tz-.48,1.25,1.3,.28);for(const side of [-1,1]){box(mats.gold,tx+side*.76,.75,tz,.18,.44,1.05);flag(tx+side*1.5,0,tz-1,team);}
  const [dx,dz]=b.dungeon;box(mats.sand,dx,.07,dz,3.2,.14,3.2);for(let i=-2;i<=2;i++)box(mats.edge,dx+i*.45,.26,dz-1.4,.12,.48,.12);
  const [sx,sz]=b.classStation;box(mats.wood,sx,.7,sz,2.3,1.4,2.3);cyl(mats.gold,sx,1.56,sz,.85,.3);cyl(team,sx,1.84,sz,.6,.38);cyl(team,sx,2.09,sz,.87,.12);
  const [hx,hz]=b.stable;box(mats.wood,hx,.45,hz,2.3,.9,2.3);for(const side of [-1,1]){box(mats.woodLight,hx+side*1.0,1.07,hz,.14,1.8,2.3);add(boxGeo,roof,hx+side*.58,1.85,hz,1.5,.19,2.7,0,0,side*.43);}ball(mats.gold,hx,.27,hz+.65,.65,.24,.43);
 }
 // Orchard groves, crooked windmill, bakery, ore piles and neutral outpost dais.
 function tree(x:number,z:number,h:number){cyl(mats.bark,x,h*.32,z,h*.12,h*.65);add(canopyGeo,mats.leafDark,x,h*.78,z,h*.46,h*.40,h*.46);for(let i=0;i<4;i++){const a=i*1.57;add(canopyGeo,i%2?mats.leaf:mats.leafLight,x+Math.cos(a)*h*.23,h*(.88+rand()*.12),z+Math.sin(a)*h*.23,h*.31,h*.32,h*.30,0,rand()*2);}}
 function log(x:number,z:number,ry=0){add(cylGeo,mats.wood,x,.30,z,.28,1.2,.28,Math.PI/2,ry);add(cylGeo,mats.woodLight,x+Math.sin(ry)*.62,.30,z+Math.cos(ry)*.62,.245,.035,.245,Math.PI/2,ry);}
 const mill=new T.Group();root.add(mill);
 for(const r of MAP.resources){const [x,z]=r.center;if(r.id.includes('lumber')){for(let i=0;i<6;i++)tree(x+(i%3-1)*1.6,z-1.4-Math.floor(i/3)*1.6,2.6+rand()*.7);for(let i=0;i<5;i++)log(x+(i%3-1)*.62,z+Math.floor(i/3)*.65);}
  else if(r.id.includes('ore')){for(let i=0;i<5;i++){const xx=x+(rand()-.5)*2,zz=z+(rand()-.5)*1.5;ball(mats.rock,xx,.36,zz,.62,.45,.53);add(coneGeo,mats.ore,xx,.72,zz,.25,.65,.24,0,rand(),.18);}}
  else if(r.id==='windmill'){box(mats.stone,x,1.35,z,2.5,2.7,2.5);add(coneGeo,mats.wood,x,3.05,z,1.85,1.2,1.85);mill.position.set(x,2.6,z+1.4);const center=slab(mill,mats.wood,0,0,0,.45,.45,.3);for(let i=0;i<4;i++){const arm=new T.Group();arm.rotation.z=i*Math.PI/2;mill.add(arm);slab(arm,mats.wood,0,.92,0,.14,1.9,.15);slab(arm,mats.white,.27,1.1,.03,.5,1.3,.08);for(let j=0;j<3;j++)slab(arm,mats.wood,.27,.65+j*.38,.08,.55,.06,.08);}}
  else{box(mats.stone,x,1.1,z,2.5,2.2,2.5);for(const side of [-1,1])add(boxGeo,mats.red,x+side*.72,2.5,z,1.7,.17,3,0,0,side*.48);for(let i=0;i<6;i++)add(boxGeo,i%2?mats.white:mats.red,x-1.2+i*.47,1.43,z+1.54,.43,.12,.8,.22,0,0);box(mats.wood,x,.6,z+1.27,.78,1.2,.15);cyl(mats.wood,x,2.92,z-.75,.27,.8);cyl(mats.white,x,3.28,z-.75,.38,.12);ball(mats.red,x,3.42,z-.75,.12,.13,.12);}
 }
 for(const o of MAP.outposts){const [x,z]=o.center;cyl(mats.sand,x,.08,z,o.radius*.83,.16);for(let i=0;i<10;i++){const a=i*Math.PI/5;stone(x+Math.cos(a)*o.radius*.78,.19,z+Math.sin(a)*o.radius*.78,.55,.24,.55);}flag(x,0,z,mats.gold);}
 for(const sign of [-1,1]){const x=sign*(RIVER_EDGE+1.1);for(const z of [-4*S,4*S])flag(x,.18,z,sign<0?mats.blue:mats.red);}
 const pr=MAP.summonPlaza.radius;cyl(mats.gold,0,.29,0,pr*.67,.08);cyl(mats.sand,0,.34,0,pr*.57,.05);cyl(mats.woodLight,0,.41,0,.65,.12);cyl(mats.white,0,.51,0,.58,.13);ball(mats.red,0,.65,0,.13,.12,.13);
 // Frame the playfield with dense forest without adding invisible blockers to playable lanes.
 for(const sign of [-1,1]){for(let x=-HALF_X+1;x<HALF_X;x+=2.8){if(Math.abs(x)<RIVER_EDGE+1)continue;tree(x+rand(),sign*(HALF_Z-.8+rand()*.5),2.2+rand()*1.8);}for(let z=-HALF_Z+3;z<HALF_Z-2;z+=3.5)tree(sign*(HALF_X-.6),z,2.3+rand()*1.1);}
 // Banks and little meadow islands are low decoration only, not hidden collision walls.
 for(const side of [-1,1])for(let z=-HALF_Z+1;z<HALF_Z;z+=1.6){if(Math.abs(z)<6*S||Math.abs(z+15*S)<2.4*S||Math.abs(z-15*S)<4*S)continue;const x=side*(RIVER_EDGE+.38+rand()*.55);ball(mats.rock,x,.13,z,.35+rand()*.38,.2+rand()*.14,.42+rand()*.30,rand()*Math.PI);ball(mats.leaf,x+side*.5,.12,z+.38,.36,.20,.31);}
 for(let i=0;i<26;i++){const x=(rand()-.5)*(RIVER_EDGE*1.1),z=(rand()-.5)*HALF_Z*2;if(Math.abs(z)<5*S||Math.abs(z+15*S)<2.5*S||Math.abs(z-15*S)<4*S)continue;add(cylGeo,mats.leaf,x,-.78,z,.22+rand()*.2,.025,.18+rand()*.2,0,0,0,false);}
 for(let i=0;i<160;i++){const x=(rand()-.5)*HALF_X*2,z=(rand()-.5)*HALF_Z*2;if(Math.abs(x)<RIVER_EDGE+1||Math.abs(z)<6*S||Math.abs(z+15*S)<2.8*S||Math.abs(z-15*S)<4*S||MAP.bases.some(b=>x>b.bounds[0]&&x<b.bounds[1]&&z>b.bounds[2]&&z<b.bounds[3]))continue;for(let j=0;j<3;j++){const xx=x+(rand()-.5)*.55,zz=z+(rand()-.5)*.55;ball(mats.leafDark,xx,.073,zz,.10,.09,.12);ball(j%2?mats.white:mats.flower,xx,.15,zz,.10,.055,.1);}}
 const dummy=new T.Object3D();for(const b of batch.values()){const m=new T.InstancedMesh(b.geo,b.mat,b.items.length);for(const [i,v] of b.items.entries()){dummy.position.set(v.x,v.y,v.z);dummy.scale.set(v.sx,v.sy,v.sz);dummy.rotation.set(v.rx,v.ry,v.rz);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);}m.castShadow=b.shadow;m.receiveShadow=true;m.computeBoundingSphere();root.add(m);}
 return {root,bridge,gates,animate(dt:number){water.offset.y-=dt*.035;mill.rotation.z-=dt*.32;}};
}
