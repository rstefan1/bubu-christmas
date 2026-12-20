import * as T from './vendor/three.module.min.js';
import {beginScene,cloth,shadow,releaseModel,group} from './shared/art.js?v=20261219-6';
import {startingProfile} from './shared/quality.js?v=20261219-6';
import {createBubu} from './shared/bubu.js?v=20261219-6';
import {record,outfit,prizes,write,read,wingsEnabled,finals} from './shared/journal.js?v=20261220-14';
import {equip,magicWings} from './shared/accessories.js?v=20261219-6';
const {levels}=await import('./levels/catalog.js'+new URL(import.meta.url).search);
const $=s=>document.querySelector(s);
const selected=Object.fromEntries(outfit().map(id=>[prizes[id][0],id]));
const canvas=$('#model');
const quality=read('quality','auto');
const profile=quality==='auto'?startingProfile(navigator):Number(quality);
beginScene(profile);
const renderer=new T.WebGLRenderer({canvas,antialias:profile>0,alpha:true});
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,30);
const {root,body,antennae}=createBubu(scene);
const clothes=group(body);
shadow(root,0,0,0,2.4,3.8);
scene.add(new T.HemisphereLight(0xfffaff,0xffd5bf,1.8));
for(const [x,z] of [[-3,4],[2,-3]]){
  const key=new T.DirectionalLight(0xfff5ec,2.2);
  key.position.set(x,4,z);
  scene.add(key);
}
let angle=.42,pitch=.29,scale=1;
function render(){
  const r=4.25/Math.min(1,camera.aspect)/scale;
  camera.position.set(Math.sin(angle)*r*Math.cos(pitch),.8+r*Math.sin(pitch),Math.cos(angle)*r*Math.cos(pitch));
  camera.lookAt(0,.8,0);
  renderer.render(scene,camera);
}
function resize(){
  renderer.setPixelRatio(Math.min(profile?1.6:1,devicePixelRatio));
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
  camera.aspect=canvas.clientWidth/canvas.clientHeight;
  camera.updateProjectionMatrix();render();
}
function update(){
  releaseModel(clothes);
  equip(clothes,Object.values(selected),antennae);
  if(wingsEnabled())magicWings(clothes);
  $('#wings').setAttribute('aria-pressed',String(wingsEnabled()));
  for(const b of $('#items').children)b.setAttribute('aria-pressed',String(selected[b.dataset.slot]===b.id));
  render();
}
for(const {id,title} of levels){
  const [slot,name]=prizes[id];
  const b=document.createElement('button');
  b.disabled=!record(id).finished;
  b.id=id;b.dataset.slot=slot;
  b.innerHTML=name+'<small>'+(b.disabled?'Din planșa ':'✓ ')+title+'</small>';
  b.onclick=()=>{
    if(selected[slot]===id)delete selected[slot];
    else selected[slot]=id;
    write('outfit',selected);update();
  };
  $('#items').append(b);
}
const wings=$('#wings');
wings.disabled=finals()<9;
wings.querySelector('small').textContent=wings.disabled?'Încheie cele 9 finale • '+finals()+'/9':'Ține apăsat saltul pentru a plana';
wings.onclick=()=>{write('wings',!wingsEnabled());update()};
$('#reset').onclick=()=>{
  if(wingsEnabled())write('wings',false);
  for(const slot of Object.keys(selected))delete selected[slot];
  write('outfit',selected);scale=1;angle=.42;pitch=.29;update();
};
$('#plus').onclick=()=>{scale=Math.min(1.7,scale+.15);render()};
$('#minus').onclick=()=>{scale=Math.max(.7,scale-.15);render()};
let x,y;
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  x=e.clientX;y=e.clientY;
};
canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return;
  angle-=(e.clientX-x)*.012;
  pitch=T.MathUtils.clamp(pitch+(e.clientY-y)*.01,.01,1.55);
  x=e.clientX;y=e.clientY;render();
};
onresize=resize;
if(!cloth.image)cloth.onUpdate=()=>{cloth.onUpdate=null;requestAnimationFrame(render)};
resize();update();
