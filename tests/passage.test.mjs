import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { frameShape } from '../src/room/door.mjs';
import { passage, tripAt, tripDuration, doorwayAngle } from '../src/room/passage.mjs';

test('o portal tem um vão livre e laterais sólidas até o arco', () => {
  const shape = frameShape(3.36,4.44,1.12,3.79,true);
  const mesh = new T.Mesh(new T.ExtrudeGeometry(shape, {depth:0.12,bevelEnabled:false}));
  const hit = (x,y) => new T.Raycaster(new T.Vector3(x,y,2),new T.Vector3(0,0,-1))
    .intersectObject(mesh).length > 0;
  for (const y of [0.2, 0.64, 1.64, 2.8, 3.6]) assert.equal(hit(0,y),false);
  for (const [x,y] of [[-1.24,1.7],[1.44,0.45],[0,3.95]]) assert.equal(hit(x,y),true);
  mesh.geometry.dispose();
  mesh.material.dispose();
});

test('a folha abre antes da passagem e a câmera desacelera no jardim', () => {
  assert.deepEqual(tripAt(0), {open:0, approach:0, straighten:0, outside:0});
  assert.deepEqual(tripAt(1), {open:1, approach:1, straighten:1, outside:1});
  assert.ok(tripAt(0.3).open > 0 && tripAt(0.3).open < 1);
  assert.ok(tripAt(0.53).open === 1 && tripAt(0.53).approach < 0.8);
  assert.ok(Math.abs(doorwayAngle) > Math.PI/2);
  for (let i=1;i<=100;i++) {
    const last=tripAt((i-1)/100);
    for (const [k,v] of Object.entries(tripAt(i/100))) assert.ok(v >= last[k] && v <= 1);
  }
});

function travel(t) {
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(60,1.5,0.042,34);
  camera.position.set(1.5,1.77,6.91);
  camera.rotation.set(-0.115,0.24,0);
  const start = camera.position.clone(), direction = camera.quaternion.clone();
  const door = new T.Group(), leaf = new T.Group();
  door.position.z = -7;
  leaf.name = 'folha-do-jardim';
  door.add(leaf);
  scene.add(door,camera);
  let tick, skip, scale = 1.65, target, done = 0, reduced = false, freed = false;
  const container = {clientWidth:1280,clientHeight:800,append(s){skip=s;}};
  const garden = [];
  const renderer = {
    getPixelRatio: () => scale,
    setPixelRatio: v => {scale=v;},
    setRenderTarget(v) {
      target=v;
      if (v) v.addEventListener('dispose',()=>{freed=true;});
    },
    render(s) {
      assert.equal(target,null);
      assert.ok(s.background.isTexture);
    },
  };
  for (const [key, value] of Object.entries({
    document:{createElement:()=>({remove(){skip=null;}})},
    requestAnimationFrame: f=>{tick=f;return 1;},
    cancelAnimationFrame: ()=>{tick=null;},
    matchMedia: ()=>({matches:reduced}),
  })) {
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>old ? Object.defineProperty(globalThis,key,old) : delete globalThis[key]);
  }
  const pass = passage({renderer,scene,camera,door,grove:{travel:v=>garden.push(v)},container,finish:()=>done++});
  const frame = p => tick(100 + p * tripDuration);
  frame(0);
  assert.equal(scene.background,null);
  assert.ok(scale<1.65);
  return {frame,leaf,camera,garden,pass,skip:()=>skip.onclick(),reduce:()=>{reduced=true;},
    check(n=1){
      assert.equal(leaf.rotation.y,0);
      assert.equal(skip,null);
      assert.equal(tick,null);
      assert.ok(direction.equals(camera.quaternion) && start.equals(camera.position));
      assert.equal(done,n);
      assert.equal(scale,1.65);
      assert.ok(freed);
    }};
}
test('travessia cruza a soleira e restaura a pose da sala e a resolução da tela',t=>{
  const v=travel(t);
  v.frame(0.34);
  assert.ok(v.leaf.rotation.y < 0 && v.leaf.rotation.y > doorwayAngle);
  v.frame(0.61);
  assert.equal(v.leaf.rotation.y,doorwayAngle);
  assert.equal(v.camera.position.x,0);
  v.frame(0.86);
  assert.ok(v.camera.position.z < -7 && v.garden.at(-1) > 0);
  v.frame(1);
  v.check();
});
test('pular a abertura encerra exatamente uma vez',t=>{
  const v=travel(t);
  v.frame(0.35); v.skip(); v.pass.complete(); v.check();
});
test('alternar para movimento reduzido durante a viagem antecipa a chegada',t=>{
  const v=travel(t);
  v.reduce(); v.frame(0.1); v.check();
});
test('desmontar a cena durante a viagem cancela o quadro e libera a textura',t=>{
  const v=travel(t);
  v.pass.cancel(); v.check(0);
});
