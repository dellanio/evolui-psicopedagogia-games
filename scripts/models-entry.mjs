import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { STATIONS } from '../src/room/layout.mjs';
import { makeKit, disposeTree } from '../src/room/craft.mjs';
import { makeToy } from '../src/room/toys.mjs';
const kit = makeKit();
window.stationGLB = async (id) => {
  const root = new THREE.Group();
  const station = makeToy(
    root,
    kit,
    STATIONS.find((s) => s.id === id),
  );
  station.traverse((o) => {
    if (o.userData.noPick) o.visible = false;
  });
  const data = await new GLTFExporter().parseAsync(station, {
    binary: true,
    onlyVisible: true,
    trs: true,
  });
  const { scene } = await new GLTFLoader().parseAsync(data, '');
  const size = new THREE.Box3().setFromObject(scene).getSize(new THREE.Vector3());
  if (
    !scene.getObjectByName(id) ||
    !scene.getObjectByName('placa-' + id) ||
    !(size.x > 1 && size.y > 1 && size.z > 0.5)
  )
    throw Error(id);
  const url = await new Promise((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = fail;
    r.readAsDataURL(new Blob([data]));
  });
  disposeTree(scene);
  return url.split(',')[1];
};
