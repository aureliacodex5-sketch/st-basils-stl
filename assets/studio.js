import {localizedPart} from './parts.js?v=lng1';
import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {finishes,makeMaterial} from './materiali.js?v=c4f60aec';

const $=id=>document.getElementById(id);
const canvas=$('model'), stage=canvas.parentElement;
const groups=[STLlang.text("Towers and chapels","Torri e cappelle"),STLlang.text("Domes and spires","Cupole e cuspidi"),STLlang.text("Galleries and porches","Gallerie e portici"),STLlang.text("Crosses and finials","Croci e coronamenti")];
const state={selected:'',isolated:false,spread:0,plate:true,wire:{value:false},clay:{value:false}};
const parts=new Map(), buttons=new Map();
const photoDetails = {
  'portico-nord': 'portici',
  'galleria': 'gallerie',
  'cuspide-centrale': 'tenda-centrale',
  'torre-centrale': 'tenda-centrale',
  'lanterna': 'tenda-centrale',
  'campanile': 'base-campanile',
  'cuspide-campanile': 'campanile',
  'cupola-ovest': 'cupola-ovest',
  'cupola-sud-ovest': 'cupola-sud-ovest',
  'cupola-est': 'cupola-est',
  'cupola-sud': 'cupola-sud'
};
const direction=new THREE.Vector3(-.54,.80,1.12).normalize();
const look=new THREE.Vector3(), right=new THREE.Vector3(), up=new THREE.Vector3();
const extent=new THREE.Box3();
const bed={width:211.68,depth:118.37,step:10};
let plate,plateBounds;
let renderer,scene,camera,controls,ground,collection,frame=0,animation=0,ready=false;

function draw(){
  if(!renderer || frame)return;
  frame=requestAnimationFrame(()=>{frame=0;renderer.render(scene,camera)});
}
function pressed(id,v){$(id).setAttribute('aria-pressed',String(v))}
function fmt(v){return v.toLocaleString(STLlang.current,{maximumFractionDigits:1})}
function readUrl(){
  const p=new URLSearchParams(location.search);
  const fraction=p.has('separazione')?Number(p.get('separazione')):p.get('vista')==='esploso'?100:0;
  state.spread=Number.isFinite(fraction)?THREE.MathUtils.clamp(fraction,0,100):0;
  state.plate=p.get('piatto')!=='0';
  state.wire.value=p.get('wireframe')==='1';state.clay.value=p.get('materiale')==='resina';
  const id=p.get('asset');state.selected=parts.has(id)?id:'';
  state.isolated=!!state.selected && p.get('isola')==='1';
}
function writeUrl(){
  const url=new URL(location.href),p=url.searchParams;
  for(const k of ['vista','separazione','asset','isola','wireframe','materiale','piatto'])p.delete(k);
  if(!state.plate)p.set('piatto','0');
  if(state.spread>0)p.set('vista','esploso');
  if(state.spread>0 && state.spread<100)p.set('separazione',Math.round(state.spread));
  if(state.selected)p.set('asset',state.selected);
  if(state.isolated)p.set('isola','1');
  if(state.wire.value)p.set('wireframe','1');
  if(state.clay.value)p.set('materiale','resina');
  history.replaceState(null,'',url);
  const hd = document.querySelector('[data-file="model.html"]');
  if (hd && hd.href) {
    const target = new URL(hd.href);
    target.search = url.search;
    target.searchParams.set('lang', STLlang.current);
    hd.href = target.href;
  }
}
function fit(view=null){
  if(!ready)return;
  look.copy(view || camera.position.clone().sub(controls.target).normalize());
  right.crossVectors(camera.up,look).normalize();up.crossVectors(look,right);
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  extent.makeEmpty();
  function include(pt){
    extent.expandByPoint(pt);
    const x=pt.dot(right),y=pt.dot(up);
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
  }
  for(const p of parts.values()){
    if(p.mesh.visible)for(const corner of p.corners)include(corner.clone().add(p.mesh.position));
  }
  if(plate.visible)for(const corner of plateBounds)include(corner);
  if(extent.isEmpty())return;
  const center=extent.getCenter(new THREE.Vector3());
  center.addScaledVector(right,(minX+maxX)/2-center.dot(right));
  center.addScaledVector(up,(minY+maxY)/2-center.dot(up));
  controls.target.copy(center);
  camera.position.copy(center).addScaledVector(look,520);
  camera.zoom=THREE.MathUtils.clamp(Math.min((camera.right-camera.left)/(maxX-minX||1),
    (camera.top-camera.bottom)/(maxY-minY||1))*.86,.10,80);
  camera.updateProjectionMatrix();controls.update();draw();
}
function updateParts(){
  for(const [key,p] of parts){
    const active=state.selected===key;
    p.mesh.visible=!state.isolated || active;
    p.mesh.position.copy(p.offset).multiplyScalar(state.spread/100);
    p.mesh.material.userData.selection.value=state.selected&&!state.isolated?(active?1:-1):0;
    buttons.get(key)?.setAttribute('aria-pressed',String(active));
  }
  const mounted=!state.isolated && state.spread===0;
  plate.visible=mounted && state.plate;
  ground.visible=mounted && !state.plate;
  $('plate').disabled=!mounted;
  pressed('plate',plate.visible);
  $('plate-readout').hidden=!plate.visible;
  draw();
}
function refresh(){
  const current=parts.get(state.selected);
  pressed('isolate',state.isolated);pressed('montato',state.spread===0);pressed('esploso',state.spread>0);
  pressed('wire',state.wire.value);pressed('colori',!state.clay.value);pressed('resina',state.clay.value);
  $('spread').value=Math.round(state.spread);$('percent').value=Math.round(state.spread)+'%';
  $('isolate').disabled=!current;$('asset-download').disabled=!current;
  $('asset-download').dataset.key=current?.meta.key || '';
  $('isolate').querySelector('span').textContent=state.isolated?STLlang.text("Show all","Mostra tutto"):STLlang.text("Isolate","Isola");
  $('selected').textContent=current?.meta.title || STLlang.text("Whole model","Modello completo");
  $('description').textContent=current?.meta.detail || STLlang.text("Select a part in the list or on the model.","Scegli un pezzo nell’elenco o sul modello.");
  $('dimensions').hidden=!current;$('clear').hidden=!current;
  const cross = state.selected.startsWith('croce-');
  const detail = cross ? 'croci' : photoDetails[state.selected];
  const comparison = $('photo-compare');
  comparison.hidden = !detail;
  comparison.textContent = cross ? STLlang.text("Cross assembly guide","Montaggio delle croci") : STLlang.text("Compare with photo","Confronta con la foto");
  if (detail) comparison.href = 'confronti.html#' + detail;
  else comparison.removeAttribute('href');
  if(current)$('dimensions').textContent=current.meta.size.map(fmt).join(' × ')+' mm · '+current.meta.facets.toLocaleString(STLlang.current)+STLlang.text(" STL triangles"," triangoli STL");
  updateParts();
}
function select(key,fromCanvas=false){
  if(!parts.has(key))key='';
  const wasIsolated=state.isolated;
  state.selected=key;if(!key)state.isolated=false;
  if(fromCanvas && key){
    if($('find').value){$('find').value='';filterList()}
    const btn=buttons.get(key);btn.closest('details').open=true;
    const container=$('catalog'), b=btn.getBoundingClientRect(), c=container.getBoundingClientRect();
    if(b.top<c.top||b.bottom>c.bottom)container.scrollTop+=b.top-c.top-container.clientHeight/2+b.height/2;
  }
  refresh();if(wasIsolated)fit();writeUrl();
}
function spread(n,animate=false){
  cancelAnimationFrame(animation);
  state.isolated=false;
  const from=state.spread;
  const fromView=camera.position.clone().sub(controls.target).normalize();
  const toView=n===100 && from===0?new THREE.Vector3(-.72,.88,-1.40).normalize():fromView;
  const view=fromView.clone();
  const instant=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!animate||instant||from===n){state.spread=n;refresh();fit(toView);writeUrl();return}
  const began=performance.now();
  function step(now){
    const t=Math.min(1,(now-began)/320);
    const q=1-(1-t)**3;state.spread=from+(n-from)*q;refresh();fit(view.lerpVectors(fromView,toView,q).normalize());
    if(t<1)animation=requestAnimationFrame(step);
    else{state.spread=n;refresh();writeUrl()}
  }
  animation=requestAnimationFrame(step);
}
function zoom(f){camera.zoom=THREE.MathUtils.clamp(camera.zoom*f,.09,100);camera.updateProjectionMatrix();draw()}
function toggleIsolation(){
  if(!state.selected)return;
  state.isolated=!state.isolated;refresh();fit();writeUrl();
}
function filterList(){
  const normalize=s=>s.toLocaleLowerCase('en').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const term=normalize($('find').value.trim());let count=0;
  for(const details of $('catalog').querySelectorAll('details')){
    let visible=0;
    for(const btn of details.querySelectorAll('button')){
      const meta=parts.get(btn.dataset.key).meta;
      const match=!term || normalize(meta.title+' '+meta.detail+' '+meta.group).includes(term);
      btn.hidden=!match;if(match)visible++;
    }
    details.hidden=!visible;
    if(term){if(!details.dataset.prior)details.dataset.prior=details.open?'open':'closed';details.open=visible>0}
    else if(details.dataset.prior){details.open=details.dataset.prior==='open';delete details.dataset.prior}
    count+=visible;
  }
  $('amount').textContent=term?count+' / '+parts.size:parts.size+STLlang.text(" parts"," pezzi");
  $('empty').hidden=count>0;
}
function makeList(){
  const target=$('catalog');
  for(const group of groups){
    const rows=[...parts.values()].filter(p=>p.meta.group===group);
    rows.sort((a,b)=>{
      const priority=k=>['torre-centrale','cuspide-centrale','croce-centrale','galleria'].includes(k)?0:1;
      return priority(a.meta.key)-priority(b.meta.key)||a.meta.title.localeCompare(b.meta.title,STLlang.current);
    });
    const details=document.createElement('details');details.className='group';
    details.open=group===STLlang.text("Towers and chapels","Torri e cappelle");
    const summary=document.createElement('summary');summary.textContent=group;
    const quantity=document.createElement('span');quantity.textContent=rows.length;summary.append(quantity);details.append(summary);
    for(const {meta} of rows){
      const btn=document.createElement('button');btn.type='button';btn.className='asset';btn.dataset.key=meta.key;
      btn.setAttribute('aria-pressed','false');
      const swatch=document.createElement('i');swatch.className='dot';swatch.style.setProperty('--dot',finishes[meta.finish]);swatch.setAttribute('aria-hidden','true');
      btn.append(swatch,document.createTextNode(meta.title));
      btn.onclick=()=>select(meta.key);details.append(btn);buttons.set(meta.key,btn);
    }
    target.append(details);
  }
  const empty=document.createElement('p');empty.id='empty';empty.className='empty';empty.textContent=STLlang.text("No matching parts.","Nessun pezzo trovato.");target.append(empty);
  filterList();
}
function attachControls(){
  $('montato').onclick=()=>spread(0,true);$('esploso').onclick=()=>spread(100,true);
  $('spread').oninput=e=>spread(Number(e.target.value));
  $('wire').onclick=()=>{state.wire.value=!state.wire.value;refresh();writeUrl()};
  for(const name of ['colori','resina'])$(name).onclick=()=>{state.clay.value=name==='resina';refresh();writeUrl()};
  $('plate').onclick=()=>{state.plate=!state.plate;refresh();fit();writeUrl()};
  $('top').onclick=()=>fit(new THREE.Vector3(0,1,.0001).normalize());$('fit').onclick=()=>fit(direction);
  $('plus').onclick=()=>zoom(1.25);$('minus').onclick=()=>zoom(.8);$('clear').onclick=()=>select('');
  $('isolate').onclick=toggleIsolation;$('find').oninput=filterList;
  const ray=new THREE.Raycaster(),pointers=new Set();let start=null;
  canvas.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);start=pointers.size===1?[e.clientX,e.clientY,e.pointerId]:null});
  canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);start=null});
  canvas.addEventListener('pointerup',e=>{
    pointers.delete(e.pointerId);
    if(!start||start[2]!==e.pointerId||e.button!==0||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5||state.isolated)return;
    start=null;const r=canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);
    const hits=ray.intersectObjects(collection.children.filter(o=>o.visible),false);
    select(hits[0]?.object.userData.key||'',true);
  });
  canvas.addEventListener('keydown',e=>{
    if(e.key==='+'||e.key==='=')zoom(1.2);
    else if(e.key==='-')zoom(1/1.2);
    else if(e.key==='Escape')select('');
    else if(e.key.startsWith('Arrow')){
      const offset=camera.position.clone().sub(controls.target),vertical=['ArrowUp','ArrowDown'].includes(e.key);
      const axis=vertical?new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0):camera.up;
      offset.applyAxisAngle(axis,({ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1})[e.key]*.12);
      if(Math.abs(offset.clone().normalize().dot(camera.up))<.998){camera.position.copy(controls.target).add(offset);controls.update()}
    } else return;
    e.preventDefault();
  });
  window.addEventListener('popstate',()=>{cancelAnimationFrame(animation);readUrl();refresh();fit()});
}
function resize(){
  const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);
  renderer.setSize(w,h,false);camera.left=-100*w/h;camera.right=100*w/h;camera.top=100;camera.bottom=-100;
  camera.updateProjectionMatrix();if(ready)fit();draw();
}
function setup(){
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
  scene=new THREE.Scene();camera=new THREE.OrthographicCamera(-120,120,100,-100,.1,1400);
  camera.position.copy(direction).multiplyScalar(520);
  controls=new OrbitControls(camera,canvas);controls.enableDamping=false;controls.minZoom=.09;controls.maxZoom=100;
  controls.addEventListener('change',draw);
  scene.add(new THREE.HemisphereLight(0xfffcf4,0xb7b5a3,1.42));
  const key=new THREE.DirectionalLight(0xfff0d7,2.1);key.position.set(-125,245,-150);key.castShadow=true;
  const sc=key.shadow.camera;sc.left=-155;sc.right=155;sc.top=222;sc.bottom=-112;sc.far=650;
  key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.00015;key.shadow.normalBias=.09;
  scene.add(key);
  const fill=new THREE.DirectionalLight(0xe4efff,.74);fill.position.set(105,110,145);scene.add(fill);
  ground=new THREE.Mesh(new THREE.PlaneGeometry(640,640),new THREE.ShadowMaterial({opacity:.16}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.09;ground.receiveShadow=true;scene.add(ground);
  collection=new THREE.Group();scene.add(collection);
  new ResizeObserver(resize).observe(stage);resize();
}
function makePlate(){
  const modelBounds=new THREE.Box3();
  for(const p of parts.values())modelBounds.union(p.mesh.geometry.boundingBox);
  const size=modelBounds.getSize(new THREE.Vector3());
  const center=modelBounds.getCenter(new THREE.Vector3());
  const width=bed.width, depth=bed.depth;
  plate=new THREE.Group();
  plate.position.set(center.x,modelBounds.min.y,center.z);
  const slab=new THREE.Mesh(new THREE.BoxGeometry(width,1.5,depth),
    new THREE.MeshStandardMaterial({color:0x535f62,roughness:.89,metalness:.08}));
  slab.position.y=-.775;
  slab.receiveShadow=true;
  plate.add(slab);
  const minor=[],major=[];
  for(let x=0;x<width/2;x+=bed.step){
    const lines=x%50===0?major:minor;
    for(const at of x===0?[0]:[-x,x])lines.push(at,0,-depth/2,at,0,depth/2);
  }
  for(let z=0;z<depth/2;z+=bed.step){
    const lines=z%50===0?major:minor;
    for(const at of z===0?[0]:[-z,z])lines.push(-width/2,0,at,width/2,0,at);
  }
  for(const [coords,color] of [[minor,0x718082],[major,0x96a3a2]]){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    const grid=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color}));
    grid.position.y=-.012;
    plate.add(grid);
  }
  scene.add(plate);
  plateBounds=[];
  for(const x of [-width/2,width/2])for(const z of [-depth/2,depth/2])
    for(const y of [-1.525,0])plateBounds.push(new THREE.Vector3(x,y,z).add(plate.position));
  $('footprint').textContent=STLlang.text("Model ","Modello ")+[size.x,size.z,size.y].map(fmt).join(' × ')+' mm';
  $('clearance').textContent=STLlang.text("Clearance per side · X ","Margine per lato · X ")+fmt((width-size.x)/2)+' mm · Y '+fmt((depth-size.z)/2)+' mm';
}
async function load(){
  const full = document.documentElement.hasAttribute('data-full-resolution');
  const file = full ? './cattedrale.glb.gz' : './preview.glb.gz';
  const response=await fetch(new URL(file,import.meta.url));
  if(!response.ok)throw Error('Model unavailable');
  const compressed=await response.arrayBuffer();
  const magic=new Uint8Array(compressed,0,2);
  const binary=magic[0]===31&&magic[1]===139?
    await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():compressed;
  const gltf=await new GLTFLoader().parseAsync(binary,'');
  gltf.scene.traverse(o=>{
    if(!o.isMesh)return;
    const meta=localizedPart(o.userData), geo=o.geometry.toNonIndexed();o.geometry.dispose();
    geo.computeBoundingBox();geo.computeBoundingSphere();const b=geo.boundingBox;
    const material=makeMaterial({...meta,low:b.min.y*.4,high:b.max.y*.4},state);
    const mesh=new THREE.Mesh(geo,material);
    mesh.castShadow=mesh.receiveShadow=true;mesh.userData.key=meta.key;collection.add(mesh);
    const corners=[];
    for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])corners.push(new THREE.Vector3(x,y,z));
    const [dx,dy,dz]=meta.offset;
    parts.set(meta.key,{meta,mesh,corners,offset:new THREE.Vector3(1.50*dx,1.10*dz,-1.50*dy)});
  });
  makePlate();readUrl();makeList();ready=true;
  for(const el of document.querySelectorAll('button[disabled],input[disabled]'))el.disabled=false;
  if(state.selected)buttons.get(state.selected).closest('details').open=true;
  refresh();
  let view=direction;
  if(state.spread>0 && !state.isolated)view=new THREE.Vector3(-.72,.88,-1.4).normalize();
  if(state.isolated && state.selected==='campanile')view=new THREE.Vector3(-.48,.10,1).normalize();
  fit(view);attachControls();renderer.render(scene,camera);
  $('poster').hidden=true;$('status').hidden=true;canvas.dataset.ready='true';
}
$('info').onclick=()=>$('about').showModal();$('close').onclick=()=>$('about').close();
$('about').addEventListener('click',e=>{if(e.target===$('about') && !e.target.matches(':hover'))$('about').close()});
try{setup();await load()}catch(error){
  console.warn('Detailed 3D viewer unavailable', error);
  const preview=document.createElement('a');
  const target=new URL(document.querySelector('.wordmark').href);
  target.hash='san-basilio';
  preview.href=target.href;
  preview.textContent=STLlang.text("Rotate the lightweight 3D preview","Ruota l’anteprima 3D leggera");
  preview.style.textDecoration='underline';
  $('status').replaceChildren(STLlang.text("The detailed viewer requires WebGL. ","Il visore dettagliato richiede WebGL. "),preview);
}
