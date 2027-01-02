import * as T from 'three';
import type {FXEvent} from './match.ts';
type Art='spark'|'bonk'|'smoke'|'dust'|'slash'|'shield'|'heal'|'star'|'line'|'splat'|'ring'|'charge'|'debris'|'krak'|'bonkWord'|'poof'|'boing'|'amen'|'ultraWord'|'swoosh'|'splash'|'rip'|'thud'|'cake'|'crunch'|'pop'|'woodBit';
type Active={sprite:T.Sprite;age:number;life:number;size:number;vx:number;vy:number;vz:number;spin:number;growth:number};
type Ground={mesh:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>;age:number;life:number;size:number;growth:number};
const INK='#2e1d30';
function texture(kind:Art){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;g.translate(128,128);g.lineJoin='round';g.lineCap='round';
 const fill=(color:string,stroke=INK,w=9)=>{g.fillStyle=color;g.fill();g.strokeStyle=stroke;g.lineWidth=w;g.stroke();};
 const poly=(pts:number[][],color:string,w=9)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();fill(color,INK,w);};
 const burst=(color:string,n:number)=>{const pts=[];for(let i=0;i<n*2;i++){const a=i*Math.PI/n;const r=i%2?34:84+(i%4)*8;pts.push([Math.cos(a)*r,Math.sin(a)*r]);}poly(pts,color);};
 if(kind==='spark'||kind==='bonk'){burst(kind==='bonk'?'#ffbe45':'#fff2a0',kind==='bonk'?10:5);g.scale(.45,.45);burst('#fff9ce',5);}
 if(kind==='star')burst('#ffdd58',5);
 if(kind==='heal'){poly([[-19,-85],[19,-85],[19,-20],[83,-20],[83,20],[19,20],[19,85],[-19,85],[-19,20],[-83,20],[-83,-20],[-19,-20]],'#b8ffb1');g.strokeStyle='#fffed4';g.lineWidth=7;g.beginPath();g.moveTo(-8,-72);g.lineTo(-8,-38);g.stroke();}
 if(kind==='shield'){poly([[0,-98],[77,-58],[66,34],[0,98],[-66,34],[-77,-58]],'#68c9ef');poly([[0,-70],[51,-43],[44,26],[0,70],[-44,26],[-51,-43]],'#d8faff',5);}
 if(kind==='smoke'||kind==='dust'){const col=kind==='smoke'?'#716080':'#dfb57d';g.beginPath();g.moveTo(-84,48);g.bezierCurveTo(-121,20,-90,-35,-52,-29);g.bezierCurveTo(-65,-96,20,-112,44,-68);g.bezierCurveTo(118,-80,126,20,70,47);g.bezierCurveTo(58,109,-31,99,-46,58);g.bezierCurveTo(-63,72,-94,74,-84,48);fill(col);g.strokeStyle=kind==='smoke'?'#b9a3d0':'#fff0bd';g.lineWidth=7;g.beginPath();g.moveTo(-65,12);g.quadraticCurveTo(-85,-16,-53,-19);g.moveTo(-31,-40);g.quadraticCurveTo(-15,-75,26,-57);g.stroke();}
 if(kind==='slash'){g.beginPath();g.moveTo(-114,58);g.bezierCurveTo(-78,-100,38,-117,114,-20);g.bezierCurveTo(34,-54,-38,-23,-114,58);g.closePath();fill('#fff3b9',INK,8);g.beginPath();g.moveTo(-88,31);g.quadraticCurveTo(-25,-62,67,-46);g.strokeStyle='#fff';g.lineWidth=8;g.stroke();}
 if(kind==='line'){poly([[-102,0],[38,-12],[112,0],[38,12]],'#fff0c4',5);}
 if(kind==='splat'){const pts=[];for(let i=0;i<18;i++){const a=i*Math.PI/9;const r=i%2?35:55+(i%5)*10;pts.push([Math.cos(a)*r,Math.sin(a)*r]);}poly(pts,'#a84759',6);}
 if(kind==='ring'||kind==='charge'){g.strokeStyle=INK;g.lineWidth=12;g.beginPath();g.arc(0,0,94,0,Math.PI*2);g.stroke();g.strokeStyle=kind==='charge'?'#ffe073':'#fff4bd';g.lineWidth=7;g.beginPath();g.arc(0,0,94,0,Math.PI*2);g.stroke();for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.strokeStyle='#eabb7a';g.lineWidth=5;g.beginPath();g.moveTo(70,0);g.lineTo(85,0);g.stroke();}}
 if(kind==='splash'){g.beginPath();g.moveTo(-80,55);g.quadraticCurveTo(-100,10,-64,4);g.quadraticCurveTo(-40,4,-20,34);g.quadraticCurveTo(-32,-55,0,-86);g.quadraticCurveTo(41,-49,20,28);g.quadraticCurveTo(63,-10,82,25);g.quadraticCurveTo(90,59,48,65);g.closePath();fill('#9ce9ef');}
 if(kind==='woodBit')poly([[-95,-18],[-52,-36],[90,-22],[66,5],[95,28],[-68,36]],'#d69a52',7);
 if(kind==='debris')poly([[-70,-30],[-16,-76],[61,-39],[78,34],[-21,65]],'#a37a57');
 const words:Partial<Record<Art,string>>={krak:'KRAK!',bonkWord:'BONK!',poof:'POOF!',boing:'BOING!',amen:'AMEN!',ultraWord:'OH DEAR!',swoosh:'SWISH!',rip:'R.I.P.!',thud:'THUD!',cake:'CAKE SECURED!',crunch:'KERSPLINTER!',pop:'KA-BOOM!'};
 if(words[kind]){g.rotate(-.10);g.font='italic 900 42px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=12;g.strokeStyle=INK;g.strokeText(words[kind]!,0,0,224);g.lineWidth=5;g.strokeStyle='#fff0b0';g.strokeText(words[kind]!,0,0,224);g.fillStyle=kind==='amen'?'#9deea0':kind==='poof'?'#e9d6fd':'#ffc84c';g.fillText(words[kind]!,0,0,224);}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
export class CombatFX{
 private atlas=new Map<Art,T.Texture>();private active:Active[]=[];private ground:Ground[]=[];private sprites:T.Sprite[]=[];private planes:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>[]=[];private planeGeo=new T.PlaneGeometry(1,1);private seed=814;reduced=false;splats=false;
 constructor(private scene:T.Scene){}
 private random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 private get(a:Art){if(!this.atlas.has(a))this.atlas.set(a,texture(a));return this.atlas.get(a)!;}
 private sprite(a:Art,e:FXEvent,size:number,life:number,vx=0,vy=0,vz=0,offsetY=.6,spin=0,color=0xffffff){if(this.active.length>=(this.reduced?64:220))return;const s=this.sprites.pop()??new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,alphaTest:.025}));s.material.map=this.get(a);s.material.color.setHex(color);s.material.opacity=1;s.material.rotation=0;s.material.needsUpdate=true;s.position.set(e.x,e.y+offsetY,e.z);s.scale.setScalar(size);s.visible=true;s.renderOrder=3;this.scene.add(s);this.active.push({sprite:s,age:0,life,size,vx,vy,vz,spin,growth:1.3});}
 private ring(a:Art,e:FXEvent,size:number,life:number,growth=1.5,color=0xffffff){if(this.ground.length>=24)return;const m=this.planes.pop()??new T.Mesh(this.planeGeo,new T.MeshBasicMaterial({transparent:true,depthWrite:false,alphaTest:.025,side:T.DoubleSide}));m.material.map=this.get(a);m.material.opacity=1;m.material.color.setHex(color);m.material.needsUpdate=true;m.rotation.x=-Math.PI/2;m.position.set(e.x,e.y+.035,e.z);m.scale.set(size,size,1);m.visible=true;this.scene.add(m);this.ground.push({mesh:m,age:0,life,size,growth});}
 private spray(a:Art,e:FXEvent,n:number,s:number,velocity:number,life=.4){for(let i=0;i<(this.reduced?Math.ceil(n/3):n);i++){const theta=i*2.399+this.random()*.5;this.sprite(a,e,s*(.6+this.random()*.6),life*(.75+this.random()*.5),Math.cos(theta)*velocity,.5+this.random()*1.7,Math.sin(theta)*velocity,.12,(this.random()-.5)*5);}}
 private slash(e:FXEvent,heavy:boolean){const f={...e,x:e.x+e.dx*(heavy?1:.7),z:e.z+e.dz*(heavy?1:.7)};this.sprite('slash',f,heavy?2.15:1.6,heavy?.33:.22, e.dx*.7,0,e.dz*.7,.68,heavy?3:1.6);if(heavy)this.spray('debris',f,7,.38,2.8);}
 handle(e:FXEvent){const heavy=e.slot==='charged'||e.slot==='secondaryCharge'||e.slot==='special';
  if(e.kind==='windup'){if(heavy){this.ring('charge',e,1.25,.38,.7);this.sprite('spark',e,.45,.26,0,.3,0,.8);}return;}
  if(e.kind==='impact'){
   if(e.classId==='ninja'&&(e.slot==='secondary'||e.slot==='secondaryCharge'))return;
   if(e.classId==='priest'&&['secondary','secondaryCharge','special'].includes(e.slot??'')){this.ring('ring',e,Math.min(5,(e.range??2)*.85),.65,1.15,0xb9ffb8);this.spray('heal',e,heavy?7:4,.54,heavy?3:1.8,.65);if(heavy)this.sprite('amen',e,1.9,.7,0,.5,0,1.35);return;}
   if(e.classId==='warrior'&&e.slot==='secondary'){this.sprite('shield',{...e,x:e.x+e.dx*.45,z:e.z+e.dz*.45},1.25,.45,0,0,0,.6);return;}
   if(e.classId==='warrior'&&e.slot==='secondaryCharge'){this.sprite('bonk',{...e,x:e.x+e.dx*.9,z:e.z+e.dz*.9},1.85,.32,0,0,0,.6);this.spray('debris',e,7,.26,3);this.sprite('krak',e,1.8,.5,0,.45,0,1.2);return;}
   if(e.classId==='priest'){this.sprite('bonk',{...e,x:e.x+e.dx*.9,z:e.z+e.dz*.9},heavy?2.1:1.6,.32,0,0,0,.65);if(heavy)this.ring('ring',e,1.4,.42,1.7);this.sprite('bonkWord',e,1.55,.48,0,.45,0,1.15);return;}
   if(e.classId==='ninja'){this.slash(e,heavy);if(heavy){this.slash({...e,dx:-e.dx,dz:-e.dz},false);this.sprite('swoosh',e,1.7,.45,0,.3,0,1.25);}if(e.slot==='special'){for(let i=0;i<6;i++){const a=i*Math.PI/3;this.slash({...e,dx:Math.cos(a),dz:Math.sin(a)},true);}this.spray('smoke',e,8,.85,3,.45);}return;}
   this.slash(e,heavy);if(heavy)this.sprite('krak',e,1.9,.48,0,.45,0,1.25);if(e.slot==='special')this.ring('ring',e,2.5,.48,1.8);return;
  }
  if(e.kind==='blink'){const start={...e,x:e.fromX??e.x,z:e.fromZ??e.z};this.spray('smoke',start,8,.95,1.5,.55);this.spray('smoke',e,6,.72,1.4,.45);this.sprite('poof',start,1.7,.5,0,.45,0,1.1);for(let i=1;i<=4;i++){const t=i/5;this.sprite('line',{...e,x:start.x+(e.x-start.x)*t,z:start.z+(e.z-start.z)*t},.95,.3,0,0,0,.45);}return;}
  if(e.kind==='hit'||e.kind==='block'){this.sprite(e.kind==='block'?'shield':'spark',e,e.kind==='block'?1.0:.85,.28,0,.35,0,.85);if(e.kind==='hit'){this.spray('star',e,3,.23,1.6,.33);if(this.splats&&e.amount!>=20)this.ring('splat',e,.9,.85,1.2);}return;}
  if(e.kind==='ko'){this.sprite('rip',e,1.6,.62,0,.65,0,1.12);this.spray('star',e,9,.45,2.4,.65);this.spray('dust',e,7,.75,1.8,.5);if(this.splats)this.ring('splat',e,1.4,1.3,1.15);return;}
  if(e.kind==='heal'){this.sprite('heal',e,.75,.7,0,.78,0,1);this.ring('ring',e,1.15,.55,1.4,0xa8ffb1);return;}
  if(e.kind==='hop'||e.kind==='land'||e.kind==='superJump'||e.kind==='heavyLand'){const big=e.kind==='superJump'||e.kind==='heavyLand';this.spray('dust',e,big?13:5,big?.78:.42,big?3.4:1.5,.5);if(big){this.ring('ring',e,1.2,.5,2);this.spray('debris',e,6,.27,2.2);if(e.kind==='heavyLand')this.sprite('thud',e,1.4,.38,0,.35,0,.65);if(e.kind==='superJump')this.sprite('boing',e,1.8,.56,0,1.8,0,.85);if(e.kind==='superJump')for(let i=0;i<4;i++)this.sprite('line',e,.85,.3,(i-1.5)*.5,3,0,.2,3);}return;}
  if(e.kind==='propHit'){this.sprite('spark',e,.65,.23,0,.3,0,.65);this.spray('woodBit',e,3,.28,1.3,.35);return;}
  if(e.kind==='propBreak'){this.spray('woodBit',e,12,.45,3.2,.6);this.spray('dust',e,6,.75,2,.45);this.sprite('crunch',e,2.0,.65,0,.5,0,1.3);return;}
  if(e.kind==='barrelBurst'){this.ring('ring',e,(e.range??2.4)*2,.44,1.08,0xff9e41);this.spray('bonk',e,11,1.1,3.1,.52);this.spray('smoke',e,12,1.1,2.1,.75);this.sprite('pop',e,2.3,.7,0,.8,0,1.3);return;}
  if(e.kind==='victory'){this.sprite('cake',e,2.8,1.4,0,.3,0,1.5);this.spray('star',e,18,.46,3,.8);this.ring('ring',e,2.4,.85,1.5);return;}
  if(e.kind==='pair'||e.kind==='ultra'){const big=e.kind==='ultra';this.ring('ring',e,big?4:2.5,.75,1.7);this.spray('bonk',e,big?16:9,big?1.2:.8,4,.55);this.spray('star',e,big?16:6,.45,4,.7);if(big)this.sprite('ultraWord',e,2.6,.8,0,.6,0,1.5);}
 }
 footfall(e:FXEvent,water:boolean,heavy:boolean){if(this.reduced)return;const f={...e,x:e.x-e.dx*.18,z:e.z-e.dz*.18};this.sprite(water?'splash':'dust',f,water?.52:heavy?.45:.30,.29,-e.dx*.6,.25,-e.dz*.6,.06);if(heavy)this.sprite('line',f,.45,.21,-e.dx*.9,.04,-e.dz*.9,.10);}
 update(dt:number){for(let i=this.active.length-1;i>=0;i--){const p=this.active[i];p.age+=dt;const t=p.age/p.life;if(t>=1){this.scene.remove(p.sprite);this.sprites.push(p.sprite);this.active.splice(i,1);continue;}p.sprite.position.x+=p.vx*dt;p.sprite.position.y+=p.vy*dt;p.sprite.position.z+=p.vz*dt;p.sprite.material.rotation+=p.spin*dt;p.sprite.material.opacity=Math.min(1,(1-t)*2.4);p.sprite.scale.setScalar(p.size*(.72+Math.min(1,t*6)*.28+(p.growth-1)*t));}for(let i=this.ground.length-1;i>=0;i--){const p=this.ground[i];p.age+=dt;const t=p.age/p.life;if(t>=1){this.scene.remove(p.mesh);this.planes.push(p.mesh);this.ground.splice(i,1);continue;}p.mesh.scale.set(p.size*(1+(p.growth-1)*t),p.size*(1+(p.growth-1)*t),1);p.mesh.material.opacity=(1-t)*.9;}}
 clear(){for(const a of this.active){this.scene.remove(a.sprite);this.sprites.push(a.sprite);}for(const g of this.ground){this.scene.remove(g.mesh);this.planes.push(g.mesh);}this.active=[];this.ground=[];}
}
