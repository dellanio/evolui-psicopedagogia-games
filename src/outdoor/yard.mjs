import * as T from 'three';
import { disposeTree, makeKit } from '../room/craft.mjs';
import { workshop } from '../play/wood.mjs';
import { symbol } from '../play/controls.mjs';
import { makeToy } from '../room/toys.mjs';
import { landscape } from './landscape.mjs';
import { makeRack, extraFigure } from './rack.mjs';
import { pageCount, shelfPage } from './shelves.mjs';

const rackName = n => ['Descobertas','Dia a dia'][n] || 'Mais jogos · ' + (n + 1);
const zoom = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="10" cy="10" r="7.5"/><path d="M16 16l6 6M10 7v6m-3-3h6"/></svg>';

// A pair per vista keeps the current collection visible all at once. Additional
// pairs are built on demand so a long list of links never fills GPU memory.
export function plans(count, page, vertical, focused) {
  const first = page - page % 2;
  const indices = focused || count === 1 ? [page] : first + 1 < count ? [first, first + 1] : [first];
  return indices.map((n, i) => ({
    index:n, title:rackName(n),
    ...(indices.length === 1
      ? {x:0, y:vertical ? -0.34 : -0.88, width:vertical ? 9.62 : 10.14, height:vertical ? 6.85 : 5.48}
      : vertical
        ? {x:0, y:i ? -3.45 : 1.18, width:8.58, height:4.16}
        : {x:i ? 3.43 : -3.43, y:-0.75, width:6.38, height:4.95}),
  }));
}

export function yard({ renderer, container, garden, enter, leave, pause }) {
  const scene = new T.Scene();
  scene.background = new T.Color(0xb6dfeb);
  const camera = new T.OrthographicCamera(-7,7,4.8,-4.8,0.1,72);
  const close = new T.PerspectiveCamera(52,1,0.042,60);
  scene.add(close);
  const sky = new T.HemisphereLight(0xfffdf7,0xffdfc0,1.56);
  const sun = new T.DirectionalLight(0xffefd8,1.86);
  sun.position.set(-5.5,8.5,4.5);
  const fill = new T.DirectionalLight(0xd4efff,0.84);
  fill.position.set(4,4,-5);
  scene.add(sky,sun,fill);
  const field = landscape(scene,makeKit());
  const panel = document.createElement('section');
  panel.hidden = true;
  panel.className = 'garden-ui';
  panel.setAttribute('aria-label','Jardim da Ciranda');
  panel.innerHTML = '<button class="wood-key garden-home">' + symbol('house') + 'Sala</button>' +
    '<button class="wood-key garden-pause" aria-label="Pausar e organizar os jogos">' + symbol('pause') + '</button>' +
    '<button class="shelf-hit garden-school" aria-label="Voltar pela porta da escola"></button>' +
    '<div class="garden-signs"></div><div class="garden-cards"></div><nav aria-label="Estantes do jardim">' +
    '<button class="wood-key step" aria-label="Estante anterior">‹</button>' +
    '<button class="wood-key garden-zoom"></button><span class="accessible-only" role="status" aria-live="polite"></span>' +
    '<button class="wood-key step" aria-label="Próxima estante">›</button></nav>';
  const cards = panel.querySelector('.garden-cards');
  const signs = panel.querySelector('.garden-signs');
  const nav = panel.querySelector('nav');
  const school = panel.querySelector('.garden-school');
  const view = panel.querySelector('.garden-zoom');
  container.append(panel);
  let page = 0, focused = false, racks = [], vertical, table, W, H, scale;
  const count = pageCount(garden);
  panel.querySelector('.garden-home').onclick = school.onclick = leave;
  panel.querySelector('.garden-pause').onclick = pause;
  nav.firstChild.onclick = () => turn(-1);
  nav.lastChild.onclick = () => turn(1);
  view.onclick = () => {
    if (!focused && page % 2) page--;
    changeView(page,!focused);
  };
  function changeView(n, focus) {
    if (table || panel.hidden) return;
    page = n;
    focused = focus;
    populate();
    draw();
  }
  function turn(step) {
    const pairs = Math.ceil(count / 2);
    const n = focused ? (page + step + count) % count : 2 * ((Math.floor(page / 2) + step + pairs) % pairs);
    changeView(n, focused);
  }
  function populate() {
    for (const {root} of racks) {
      root.removeFromParent();
      disposeTree(root);
    }
    const layout = plans(count,page,vertical,focused);
    racks = layout.map(p => makeRack(scene,shelfPage(garden,p.index),p));
    cards.replaceChildren();
    signs.replaceChildren();
    racks.forEach((rack, i) => {
      const label = document.createElement('button');
      label.className='shelf-hit';
      label.setAttribute('aria-label', focused ? 'Ver todas as estantes' : 'Ampliar ' + layout[i].title);
      label.onclick = () => { changeView(layout[i].index,!focused); view.focus({preventScroll:true}); };
      signs.append(label);
      for (const {item} of rack.cards) {
        const b=document.createElement('button');
        b.type='button';
        b.className='shelf-hit';
        b.dataset.activity = item.id;
        b.setAttribute('aria-label', item.title + (item.url ? ' · Site externo' : ''));
        let first, moved;
        b.onpointerdown = e => { first=[e.clientX,e.clientY]; moved=!e.isPrimary; };
        b.onpointermove = e => {
          if (first && Math.hypot(e.clientX-first[0],e.clientY-first[1]) > 18) moved=true;
        };
        b.onpointercancel = () => { moved=true; };
        b.onclick = e => { if (!moved || e.detail === 0) enter(item.id); };
        cards.append(b);
      }
    });
    const text = focused ? 'Ver estantes' : count > 2 ? 'Ampliar · ' + (Math.floor(page/2)+1) + '/' + Math.ceil(count/2) : 'Ampliar estante';
    view.innerHTML = (focused ? symbol('list') : zoom) + text;
    nav.querySelector('span').textContent=layout.map(p=>p.title).join(' e ');
    nav.firstChild.hidden = nav.lastChild.hidden = !focused && count <= 2;
    nav.hidden = count < 2;
  }
  function position(b, x, y, w, h) {
    b.style.cssText='left:' + x + 'px;top:' + y + 'px;width:' + w*scale + 'px;height:' + h*scale + 'px';
  }
  function measure() {
    W=container.clientWidth; H=container.clientHeight;
    if (!W || !H) return false;
    close.aspect=W/H;
    if (table) return false;
    const portrait = W/H < 1.09;
    scale = Math.min(W/(portrait ? (focused ? 10.4 : 9.38) : 14), H/(portrait ? 13.65 : 9.6));
    const cx = W/(2*scale), cy = H/(2*scale);
    camera.left=-cx; camera.right=cx; camera.top=cy; camera.bottom=-cy;
    if (!racks.length || portrait !== vertical) {
      vertical = portrait;
      field.userData.setPortrait(vertical);
      field.position.z = vertical ? -4.5 : -0.4;
      populate();
    }
    return true;
  }
  function aim(progress) {
    const remaining = 1 - progress;
    camera.zoom = 1 - 0.28 * remaining;
    camera.position.set(0, 8.2 - 0.68*remaining, 16 + 2.42*remaining);
    camera.lookAt(0, 1 + 0.48*remaining, 0);
    camera.updateProjectionMatrix();
  }
  function travel(progress) {
    if (!measure()) return;
    aim(progress);
    renderer.render(scene, camera);
  }
  function draw() {
    if (!measure()) return;
    aim(1);
    renderer.render(scene,camera);
    function place(element, {node,w,h}, sign=false) {
      const p=node.getWorldPosition(new T.Vector3()).project(camera);
      const y=(1-p.y)*H/2, target=sign ? Math.max(h*scale,48) : h*scale;
      position(element,(1+p.x)*W/2,y-(target-h*scale)/2,w,target/scale);
    }
    let idx = 0;
    racks.forEach(({cards:slots,sign},i)=>{
      place(signs.children[i],sign,true);
      slots.forEach(slot=>place(cards.children[idx++],slot));
    });
    position(school,W/2,H/2-scale*(vertical?5.02:3.35),2.45,1.88);
  }
  function prepare(pageNo=0) {
    const n = Math.max(0,Math.min(count-1,pageNo));
    if (racks.length && (page!==n || focused)) {
      for(const rack of racks) { rack.root.removeFromParent(); disposeTree(rack.root); }
      racks=[];
    }
    page=n;
    focused=false;
    measure();
  }
  function show(pageNo) {
    if (pageNo !== undefined) prepare(pageNo);
    panel.hidden=false;
    draw();
  }
  function open(item) {
    for (const rack of racks) rack.root.visible=false;
    panel.hidden=true;
    table=makeToy(scene,workshop(),{...item,id:item.launch||item.id},extraFigure);
    table.position.z=1;
    return { station: table, camera:close };
  }
  function finish() {
    table.removeFromParent();
    disposeTree(table);
    table=null;
    for (const rack of racks) rack.root.visible=true;
    show();
  }
  function dispose() {
    panel.remove();
    scene.traverse(o=>{ if (o.isInstancedMesh) o.dispose(); });
    disposeTree(scene);
  }
  return {show, prepare, travel, draw, hide(){panel.hidden=true;}, open, finish, dispose, get page(){return page;}};
}
