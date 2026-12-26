import test from 'node:test';
import assert from 'node:assert/strict';
import {STATIONS,stepPose,START_POSE,WALK_RADIUS,moveToFloor,dragPose} from '../src/school-scene.mjs';
test('eight distinct stations ring the circular classroom',()=>{
 assert.deepEqual(STATIONS.map(s=>s.id),['jardim','pares','estacao','rotina','mercado','emocoes','construcao','trilhas']);
 assert.equal(new Set(STATIONS.map(s=>s.id)).size,8);
 const radii=STATIONS.map(s=>Math.hypot(s.x,s.z));
 assert.ok(radii.every(r=>Math.abs(r-radii[0])<1e-8));
 assert.ok(radii[0]>WALK_RADIUS+1);
});
test('movement uses the camera direction and stays inside circular safe walking area',()=>{
 const start={...START_POSE};
 const forward=stepPose(start,'forward');
 assert.ok(forward.z<start.z); assert.equal(forward.x,start.x);
 const turn=stepPose(start,'turnLeft');
 assert.notEqual(turn.yaw,start.yaw);assert.equal(turn.x,start.x);
 let current=start; for(let i=0;i<100;i++) current=stepPose(current,'right');
 assert.ok(Math.hypot(current.x,current.z)<=WALK_RADIUS+1e-8);
 assert.ok(current.x>0);
});
test('tap on floor moves within a safe circle and keeps view direction',()=>{
 const start={...START_POSE};
 assert.deepEqual(moveToFloor(start,0,0),{...start,x:0,z:0});
 const p=moveToFloor(start,10,10);
 assert.ok(Math.abs(Math.hypot(p.x,p.z)-WALK_RADIUS)<1e-8);
 assert.equal(p.yaw,start.yaw);assert.equal(p.pitch,start.pitch);
});
test('drag changes view smoothly with bounded pitch, never location',()=>{
 const p=dragPose(START_POSE,120,10000);
 assert.equal(p.x,START_POSE.x);assert.equal(p.z,START_POSE.z);
 assert.notEqual(p.yaw,START_POSE.yaw);assert.ok(p.pitch<=.5);
 assert.ok(dragPose(START_POSE,0,-10000).pitch>=-.8);
});
test('unknown actions are safe and poses are not mutated',()=>{
 const start={...START_POSE};
 assert.deepEqual(stepPose(start,'nonsense'),start);
 assert.deepEqual(start,START_POSE);
});
