import * as T from 'three';

/** Visual-only geometry. Match bounds and world collision remain authoritative. */
export function curvedLane(points:number[][],width:number,y=.018,edge=0){
 const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,y,z)),false,'centripetal');
 const subdivisions=Math.max(12,Math.ceil(curve.getLength()*2));const verts:number[]=[],uv:number[]=[],indices:number[]=[];let length=0,last=curve.getPoint(0);
 for(let i=0;i<=subdivisions;i++){const t=i/subdivisions,p=curve.getPoint(t),v=curve.getTangent(t);if(i)length+=p.distanceTo(last);last=p;const wobble=1+.055*Math.sin(t*21)+.033*Math.sin(t*49);const half=(width*wobble+edge)/2;const nx=-v.z,nz=v.x;
  verts.push(p.x+nx*half,y,p.z+nz*half,p.x-nx*half,y,p.z-nz*half);uv.push((p.x+nx*half)/3,(p.z+nz*half)/3,(p.x-nx*half)/3,(p.z-nz*half)/3);if(i<subdivisions){const k=i*2;indices.push(k,k+2,k+1,k+1,k+2,k+3);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
export function crookedRoof(){
 const p=[new T.Vector2(1.08,-.5),new T.Vector2(1.03,-.40),new T.Vector2(.84,-.27),new T.Vector2(.64,-.02),new T.Vector2(.44,.20),new T.Vector2(.25,.39),new T.Vector2(.08,.49),new T.Vector2(.018,.51)];
 const g=new T.LatheGeometry(p,24);const a=g.getAttribute('position');for(let i=0;i<a.count;i++){const y=a.getY(i),t=y+.5;const angle=Math.atan2(a.getZ(i),a.getX(i));const wave=1+.035*Math.sin(angle*5+y*6);a.setXYZ(i,a.getX(i)*wave+.14*t*t,y,a.getZ(i)*wave);}a.needsUpdate=true;g.computeVertexNormals();return g;
}
export function bentTrunk(){
 const p=[new T.Vector2(.38,0),new T.Vector2(.30,.10),new T.Vector2(.19,.33),new T.Vector2(.18,.58),new T.Vector2(.12,.84),new T.Vector2(.06,1)];
 const g=new T.LatheGeometry(p,9);const a=g.getAttribute('position');for(let i=0;i<a.count;i++){const y=a.getY(i);const theta=Math.atan2(a.getZ(i),a.getX(i));const ridge=1+.12*Math.cos(theta*4);a.setXYZ(i,a.getX(i)*ridge+.13*Math.sin(y*4),y-.5,a.getZ(i)*ridge+.10*y*y);}a.needsUpdate=true;g.computeVertexNormals();return g;
}
export function unevenRock(){
 const g=new T.IcosahedronGeometry(1,1);const p=g.getAttribute('position');for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const r=1+.13*Math.sin(x*9+y*5+z*8);p.setXYZ(i,x*r,Math.max(-.8,y*r),z*r);}p.needsUpdate=true;g.computeVertexNormals();return g;
}
/** The lower arch façade has a true opening in its rendered mesh; the deck remains flat. */
export function bridgeArch(width:number,height:number,depth:number){
 const shape=new T.Shape();shape.moveTo(-width/2,0);shape.lineTo(-width/2,height);shape.lineTo(width/2,height);shape.lineTo(width/2,0);shape.lineTo(width*.37,0);shape.lineTo(width*.37,height*.1);
 for(let i=0;i<=20;i++){const a=i*Math.PI/20;shape.lineTo(Math.cos(a)*width*.37,height*.1+Math.sin(a)*height*.77);}shape.lineTo(-width*.37,0);shape.closePath();
 const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:1,steps:1});g.translate(0,0,-depth/2);return g;
}
export function archTrim(width:number,height:number,thickness:number){
 const shape=new T.Shape();for(let i=0;i<=24;i++){const a=i*Math.PI/24;const x=Math.cos(a)*width*.5,y=Math.sin(a)*height;if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);}
 for(let i=24;i>=0;i--){const a=i*Math.PI/24;shape.lineTo(Math.cos(a)*(width*.5-thickness),Math.sin(a)*(height-thickness));}shape.closePath();const g=new T.ExtrudeGeometry(shape,{depth:thickness*.65,bevelEnabled:false});g.translate(0,0,-thickness*.325);return g;
}
export function pennantGeometry(){
 const shape=new T.Shape();shape.moveTo(0,.34);shape.lineTo(.7,.34);shape.quadraticCurveTo(.89,.26,1,.34);shape.lineTo(.91,-.27);shape.lineTo(.72,-.18);shape.lineTo(.48,-.34);shape.lineTo(0,-.27);shape.closePath();const g=new T.ShapeGeometry(shape,12);const uv=g.getAttribute('uv'),p=g.getAttribute('position');for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i),p.getY(i)/.68+.5);uv.needsUpdate=true;return g;
}
/** Box texture density is in world units rather than one masonry tile per wall. */
export function tiledBox(w:number,h:number,d:number,tile=2.4){
 const g=new T.BoxGeometry(w,h,d),uv=g.getAttribute('uv'),normal=g.getAttribute('normal');for(let i=0;i<uv.count;i++){const x=Math.abs(normal.getX(i)),y=Math.abs(normal.getY(i));const uScale=(x>.5?d:w)/tile,vScale=(y>.5?d:h)/tile;uv.setXY(i,uv.getX(i)*uScale,uv.getY(i)*vScale);}uv.needsUpdate=true;return g;
}
