import test from 'node:test';
import assert from 'node:assert/strict';
import {HarvestWorld,HARVEST,roads,bases,harvestSpawn,wagonAt,pumpkinAt,affectedByPumpkin,orchards} from '../src/harvest/layout.ts';
import {World,HALF_X,HALF_Z,TUNING} from '../src/meadow/world.ts';
test('Harvest is roughly 1.8 times Meadow gross footprint; inherited movement uses Harvest bounds',()=>{
 const w=new HarvestWorld(),b=harvestSpawn();assert.ok(HARVEST.halfX*HARVEST.halfZ/(HALF_X*HALF_Z)>1.79);b.x=65;b.z=0;for(let i=0;i<400;i++)w.step(b,{x:1,z:0,jump:false},TUNING.step);assert.ok(b.x>HALF_X);assert.ok(b.x<=HARVEST.halfX-b.radius+1e-6);
});
test('permanent route centerlines including both base exits clear all active solids',()=>{
 const w=new HarvestWorld(),b=harvestSpawn();for(const r of roads)for(let k=1;k<r.points.length;k++)for(let i=0;i<=10;i++){const a=r.points[k-1],z=r.points[k],t=i/10;assert.equal(w.isBlocked(b,a[0]+(z[0]-a[0])*t,a[1]+(z[1]-a[1])*t),false,r.id);}
 assert.deepEqual(bases[0].gate,bases[1].gate.map(v=>-v));assert.deepEqual(bases[0].exit,bases[1].exit.map(v=>-v));
});
test('charged strike destroys a local hedge and removes collision; behind-facing strike cannot',()=>{
 const w=new HarvestWorld(),b=harvestSpawn(),h=w.hedges[0];b.x=h.x-1.8;b.z=h.z;assert.equal(w.isBlocked(b,h.x,h.z),true);
 assert.equal(w.damageHedges(b,-1,0,true).length,0);assert.equal(w.damageHedges(b,1,0,true).some(k=>k.id===h.id&&k.hp===0),true);
 assert.equal(w.isBlocked(b,h.x,h.z),false);
});
test('wagon is periodic and stops at two equal opposite positions for 2 seconds',()=>{
 assert.equal(wagonAt(6.1).stop,0);assert.equal(wagonAt(7.9).stop,0);assert.equal(wagonAt(8.1).stop,-1);assert.equal(wagonAt(20.1).stop,1);assert.equal(wagonAt(21.9).stop,1);
 assert.ok(Math.abs(wagonAt(6.1).x+wagonAt(20.1).x)<.0001);assert.ok(Math.abs(wagonAt(28.1).x-wagonAt(.1).x)<.0001);
});
test('Pumpkin warning is location-only, precedes roll and alternates mirrored lanes',()=>{
 const h=pumpkinAt(8),r=pumpkinAt(10),other=pumpkinAt(26);assert.equal(h.warning,true);assert.equal(h.rolling,false);assert.equal(r.rolling,true);assert.equal(r.warning,false);
 assert.equal(affectedByPumpkin({x:42,z:-36},h),true);assert.equal(affectedByPumpkin({x:42,z:-30},h),false);assert.equal(other.z,-h.z);
});
test('default Meadow world remains bounded by Meadow constants',()=>{const w=new World(),b=harvestSpawn();b.x=HALF_X-1;b.z=0;for(let i=0;i<400;i++)w.step(b,{x:1,z:0,jump:false},TUNING.step);assert.ok(b.x<=HALF_X-b.radius+1e-6);});
