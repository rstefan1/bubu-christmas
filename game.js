import {loadProgress,saveProgress} from './shared/progress.js';
import {profiles,steps,baseStep,FrameMonitor,startingProfile} from './shared/quality.js';
import * as T from './vendor/three.module.min.js';
import {createBubu} from './shared/bubu.js';
import {beginScene,loadMaps,releaseModel,glow,shadow,star,light,group} from './shared/art.js';
import {present} from './room/christmas.js';

const release=new URL(import.meta.url).search;
const {levels,playUrl}=await import('./levels/catalog.js'+release);

const $=s=>document.querySelector(s);
const canvas=$('#world'), message=$('#message'), guide=$('#guide'), dialog=$('dialog');
const selectedId=new URLSearchParams(location.search).get('level');
const selected=levels.find(l=>l.id===selectedId);
const homeUrl='./index.html'+release;
// Never start a different level or write progress to the wrong save.
if(!selected){
  location.replace(homeUrl);
  throw new Error('Missing or unknown level');
}
$('#home').href=homeUrl;
const {room,buildRoom}=await selected.load();
document.title=selected.title+' • Bubu';
const nextLevel=levels[levels.indexOf(selected)+1];
if(nextLevel)$('#next').href=playUrl(nextLevel);
const firstProfile=startingProfile(navigator);
const gl=canvas.getContext('webgl2',{antialias:firstProfile!==0,alpha:false});
if(!gl){
  message.textContent='Jocul are nevoie de WebGL 2. Încearcă un browser actualizat, cu accelerarea grafică activată.';
  throw Error('WebGL 2 unavailable');
}
const renderer=new T.WebGLRenderer({canvas,context:gl});

renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;

const scene=new T.Scene(), camera=new T.PerspectiveCamera(57,1,.045,145);
scene.fog=new T.FogExp2(room.fog ?? 0x5e3030,room.density ?? .017);
// Only children of these groups change with quality. Game state and world
// transforms stay on their parents, including the gift on Bubu's back.
const environment=group(scene),player=group(scene),model=group(player),pos=player.position;
let level,bubu;
const fill=new T.DirectionalLight(0xffeee0,.73);
fill.position.set(1,3,5);
scene.add(fill);
const contact=shadow(scene,0,0,0,2.4,3.8,.93);
const [treeX,treeZ]=room.tree;
const gifts=room.presents.map(([x,y,z,color,ribbon,clue])=>{
  const box=group(scene);
  const marker=group(scene,x,y,z);
  shadow(marker,0,.022,0,2.2,2.2);
  glow(marker,0,.65,0,2.48,0xffcb43,.45);
  const sparkle=star(marker,light(0xffeb87),0,1.66,0,.17);
  glow(sparkle,0,0,.07,1);
  return {x,y,z,box,marker,sparkle,clue,color,ribbon};
});
let time=0,held=null,total=0,paused=false,won=false,hints=false;
let yaw=0,tilt=0,vertical=0,grounded=true,notice='',expiry=0;
let sound=true,audio;
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
document.body.classList.toggle('touch',touch);
const quality=$('#quality');
const monitor=new FrameMonitor(navigator.connection?.saveData ? baseStep(0) : undefined);
let step=baseStep(firstProfile);
let loading=false,request=0;
function showProfile(){
  const current=profiles[steps[step].profile];
  quality.options[0].textContent=quality.value==='auto' ? 'Automat ('+current.name+')' : 'Automat';
}
async function setQuality(next){
  const token=++request;
  const index=steps[next].profile;
  if(!level || index!==steps[step].profile){
    loading=true;
    let maps;
    try{
      maps=await loadMaps(index,room.maps);
    }catch{
      if(token!==request)return;
      loading=false;
      // Keep playing with the loaded assets if a connection drops.
      if(level){
        monitor.retry=60;
        if(quality.value!=='auto')quality.value=String(steps[step].profile);
        showProfile();
        return;
      }
      if(index>0){
        quality.value='auto';
        return setQuality(baseStep(0));
      }
      message.textContent='Nu am putut încărca jocul. Reîncarcă pagina.';
      return;
    }
    if(token!==request)return;
    beginScene(index);
    releaseModel(environment);
    releaseModel(model);
    for(const g of gifts)releaseModel(g.box);
    level=buildRoom(environment,maps);
    bubu=createBubu(model);
    for(const g of gifts)present(g.box,g.color,g.ribbon);
    renderer.shadowMap.enabled=index>0;
    renderer.shadowMap.needsUpdate=true;
  }
  loading=false;
  step=next;
  showProfile();
  resize();
}
quality.onchange=()=>{
  setQuality(quality.value==='auto' ? Math.min(step,monitor.maxStep) : baseStep(Number(quality.value)));
};
function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.fov=camera.aspect<1?68:57;
  camera.updateProjectionMatrix();
  const {profile,scale}=steps[step];
  const {pixels,ratio}=profiles[profile];
  renderer.setPixelRatio(scale*Math.min(devicePixelRatio,ratio,Math.sqrt(pixels/(innerWidth*innerHeight))));
  monitor.reset();
  renderer.setSize(innerWidth,innerHeight,false);
  if(paused && level){
    follow();
    renderer.render(scene,camera);
  }
}
onresize=resize;
setQuality(step);

function unlock(){
  if(!sound||!window.AudioContext)return;
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume();
}
function bell(...notes){
  if(!audio||!sound)return;
  notes.forEach((f,i)=>{
    const start=audio.currentTime+i*.13;
    const oscillator=audio.createOscillator(),gain=audio.createGain();
    oscillator.frequency.value=f;
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(.095,start+.015);
    gain.gain.exponentialRampToValueAtTime(.0001,start+.71);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start+.75);
  });
}
function score(){
  $('#count').textContent=total+' / '+gifts.length;
  $('#progress').innerHTML=gifts.map((_,i)=>i<total?'<i class="done"></i>':'<i></i>').join('');
}
const progress=loadProgress(selected.id);
function saveRound(){
  progress.delivered=gifts.flatMap((g,i)=>g.delivered?[i]:[]);
  progress.held=gifts.indexOf(held);
  if(total===gifts.length)progress.finished=true;
  saveProgress(selected.id,progress);
}
function carry(g){
  held=g;
  g.marker.visible=false;
  player.add(g.box);
  g.box.scale.setScalar(.68);
  g.box.position.set(0,1.08,-.28);
  g.box.rotation.y=0;
  hints=true;
}
function deliver(g){
  const a=total*1.04+.04;
  g.marker.visible=false;
  scene.add(g.box);
  g.box.scale.setScalar(1);
  g.box.position.set(treeX+Math.sin(a)*2.68,.03,treeZ+Math.cos(a)*2.68);
  g.box.rotation.y=a+.22;
  g.delivered=true;
  held=null;
  total++;
}
let cameraDistance=Infinity;
function reset(){
  pos.set(room.start[0],.022,room.start[1]);
  player.rotation.y=-.45;
  vertical=yaw=total=expiry=0;
  tilt=room.tilt ?? 0;
  grounded=true;
  held=null;
  hints=won=false;
  cameraDistance=Infinity;
  for(const g of gifts){
    scene.add(g.box);
    g.box.scale.setScalar(1);
    g.box.rotation.y=.4;
    g.box.position.set(g.x,g.y+.024,g.z);
    g.marker.visible=true;
    g.delivered=false;
  }
  score();
}
reset();
// Finished levels open as a fresh round, retaining their completion badge.
if(progress.delivered.length<gifts.length){
  for(const i of new Set(progress.delivered)){
    if(Number.isInteger(i) && gifts[i])deliver(gifts[i]);
  }
  const g=gifts[progress.held];
  if(Number.isInteger(progress.held) && g && !g.delivered)carry(g);
  score();
}
function announce(text,seconds=2){
  notice=text;
  expiry=time+seconds;
}
function togglePause(){
  if(paused){
    dialog.close();
    if(won){reset();saveRound()}
    monitor.reset();
    paused=false;
    return;
  }
  paused=true;
  $('#graphics').hidden=won;
  $('#next').hidden=!won || !nextLevel;
  $('#place').textContent=selected.title;
  clearInput();
  $('h1').textContent=won?'Crăciun fericit!':'Pauză';
  $('dialog p').textContent=won?'Bravo! Tu și Bubu ați pus toate cadourile sub brad. Acum poate începe sărbătoarea!':
    'Găsește cadourile și du-le pe rând la brad. '+(touch?
    'Mișcă-te cu maneta și trage pe ecran ca să privești în jur. Apasă cadoul pentru a-l lua sau a-l lăsa.':
    'Folosește WASD sau săgețile, trage cu mouse-ul pentru a privi în jur și apasă E pentru a lua sau a lăsa un cadou.')+
    ' Becul îți arată drumul.';
  $('#resume').textContent=won?'Joacă din nou':'Continuă';
  dialog.showModal();
}
$('#resume').onclick=$('#pause').onclick=togglePause;
dialog.oncancel=e=>{e.preventDefault();togglePause()};
$('#audio').onclick=()=>{
  sound=!sound;
  $('#audio use').setAttribute('href',sound?'#sound':'#muted');
  unlock();bell(784);
};
function hint(){
  hints=!hints;
}
$('#hint').onclick=hint;
function jump(){
  if(!level||!grounded||paused)return;
  grounded=false;
  vertical=9.7;
  bell(440);
}
const jumpTip=room.jumpTip || 'Sari pe cărți!';
const distance=(x,z)=>Math.hypot(pos.x-x,pos.z-z);
function closest(){
  let target=null,range=Infinity;
  for(const g of gifts){
    const d=distance(g.x,g.z);
    if(!g.delivered&&d<range){range=d;target=g}
  }
  return target;
}
function nearGift(g){
  return g&&distance(g.x,g.z)<1.86&&Math.abs(pos.y-g.y)<.94;
}
function nearTree(){
  return distance(treeX,treeZ)<4.87;
}
function interact(){
  if(paused)return;
  if(held){
    if(!nearTree()){
      hints=true;
      announce('Mai aproape de brad!');
      return;
    }
    deliver(held);
    saveRound();
    score();
    hints=false;
    if(total===gifts.length){
      won=true;
      updateUI();
      renderer.render(scene,camera);
      bell(523,659,784,1047,784,1047,1319);
      togglePause();
    }else{
      bell(659,784,988);
      announce('Bravo! Ai pus cadoul sub brad.');
    }
    return;
  }
  const g=closest();
  if(!nearGift(g)){
    hints=true;
    announce(g&&distance(g.x,g.z)<2.5?jumpTip:'Apropie-te de un cadou!');
    return;
  }
  carry(g);
  saveRound();
  expiry=0;
  bell(587,880);
}

const keys=new Set();
let stickX=0,stickY=0,stickId=null,lookId=null,lastX,lastY;
const stick=$('#stick');
function stopStick(){
  stickX=stickY=0;
  stickId=null;
  stick.firstElementChild.style.transform='';
}
function clearInput(){
  keys.clear();
  stopStick();
  lookId=null;
}
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&!paused)togglePause();
});
window.addEventListener('pointerdown',unlock);
window.addEventListener('keydown',e=>{
  if(paused)return;
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
  if(e.repeat)return;
  unlock();
  keys.add(e.code);
  if(e.code==='Space')jump();
  if(e.code==='KeyE')interact();
  if(e.code==='KeyH')hint();
  if(e.code==='Escape'){
    e.preventDefault();
    togglePause();
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
canvas.onpointerdown=e=>{
  if(lookId!==null)return;
  lookId=e.pointerId;
  canvas.setPointerCapture(lookId);
  lastX=e.clientX;
  lastY=e.clientY;
};
canvas.onpointermove=e=>{
  if(e.pointerId!==lookId)return;
  yaw-=(e.clientX-lastX)*.008;
  tilt=T.MathUtils.clamp(tilt+(e.clientY-lastY)*.005,-.12,.79);
  lastX=e.clientX;
  lastY=e.clientY;
};
canvas.onlostpointercapture=()=>lookId=null;
stick.onpointerdown=e=>{
  if(stickId!==null)return;
  stickId=e.pointerId;
  stick.setPointerCapture(stickId);
  stick.onpointermove(e);
};
stick.onpointermove=e=>{
  if(e.pointerId!==stickId)return;
  const r=stick.getBoundingClientRect(),radius=r.width*.31;
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
  const scale=Math.max(radius,Math.hypot(x,y));
  stickX=x/scale; stickY=y/scale;
  stick.firstElementChild.style.transform='translate('+stickX*radius+'px,'+stickY*radius+'px)';
};
stick.onlostpointercapture=stopStick;
$('#leap').onpointerdown=()=>{unlock();jump()};
$('#leap').onclick=e=>{if(!e.detail)jump()};
$('#action').onclick=interact;

function surface(x,z,radius){
  let y=.022;
  for(const o of level.obstacles){
    if(Math.abs(x-o.x)<o.w+radius&&Math.abs(z-o.z)<o.d+radius)y=Math.max(y,o.h);
  }
  return y;
}
const down=(...codes)=>Number(codes.some(code=>keys.has(code)));
function move(dt){
  yaw+=(down('KeyQ')-down('KeyR'))*dt*2.35;
  const x=stickX+down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');
  const z=stickY+down('ArrowDown','KeyS')-down('ArrowUp','KeyW');
  const speed=Math.min(1,Math.hypot(x,z));
  if(speed>.05){
    const angle=Math.atan2(x,z)+yaw;
    const delta=angle-player.rotation.y;
    player.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*15));
    const step=dt*6.35*speed;
    const px=T.MathUtils.clamp(pos.x+step*Math.sin(angle),-room.width/2+1,room.width/2-1);
    const pz=T.MathUtils.clamp(pos.z+step*Math.cos(angle),-room.depth/2+1,room.depth/2-1);
    if(surface(px,pos.z,.56)<=pos.y+.05)pos.x=px;
    if(surface(pos.x,pz,.56)<=pos.y+.05)pos.z=pz;
  }
  const floor=surface(pos.x,pos.z,.56);
  vertical-=dt*22;
  pos.y+=vertical*dt;
  grounded=pos.y<=floor;
  if(grounded){pos.y=floor;vertical=0}
  contact.position.set(pos.x,floor+.008,pos.z);
  contact.rotation.z=player.rotation.y;
  contact.material.opacity=.93/(1+pos.y-floor);
  bubu.animate(time,speed,!grounded);
}

function follow(dt=1/90){
  const portrait=camera.aspect<.86;
  const radius=portrait?6.25:5.25;
  const pitch=(portrait ? .38 : .22)+tilt;
  const dx=Math.sin(yaw),dz=Math.cos(yaw);
  const base=pos.y+.67;
  let length=radius*Math.cos(pitch);
  // Raise the view at walls so a corner never hides the player.
  for(let d=.15;d<=length;d+=.13){
    const x=pos.x+d*dx,z=pos.z+d*dz;
    if(Math.abs(x)>room.width/2-.66||Math.abs(z)>room.depth/2-.52||surface(x,z,.35)>base+d*Math.tan(pitch)){
      length=d-.12;
      break;
    }
  }
  // Pull in immediately on obstruction, ease back out as the path clears.
  if(length>cameraDistance){
    length=cameraDistance+(length-cameraDistance)*(1-Math.exp(-dt*5));
  }
  cameraDistance=length;
  const height=Math.min(Math.sqrt(radius*radius-length*length),(room.cameraCeiling ?? 20)-base);
  camera.position.set(pos.x+dx*length,base+height,pos.z+dz*length);
  camera.rotation.order='YXZ';
  camera.rotation.set(-Math.atan2(height,length)+(portrait?.14:.18)*length/radius,yaw,0);
}

function updateUI(){
  const gift=closest();
  const ready=held?nearTree():nearGift(gift);
  const prefix=touch?'':'E  ·  ';
  let text=time<expiry?notice:'';
  if(ready)text=prefix+(held?'Lasă cadoul sub brad':'Ia cadoul');
  else if(gift&&!held&&distance(gift.x,gift.z)<2.55&&gift.y-pos.y>.93)text=(touch?'':'Spațiu  ·  ')+jumpTip;
  if(message.textContent!==text)message.textContent=text;
  message.hidden=!text;
  $('#action').classList.toggle('active',!!ready);
  guide.hidden=!hints||ready||won;
  const bulb=$('#hint');
  if(bulb.getAttribute('aria-pressed')!==String(hints))bulb.setAttribute('aria-pressed',String(hints));
  if(!guide.hidden){
    const x=held?treeX:gift.x,z=held?treeZ:gift.z;
    const waypoint=room.waypoint?.(pos,x,z);
    const [tx,tz]=waypoint || [x,z];
    const angle=Math.atan2(tx-pos.x,pos.z-tz)+yaw;
    $('#guide svg').style.transform='rotate('+angle+'rad)';
    const clue=waypoint ? waypoint[2] : held?'Du cadoul la brad':'Caută '+gift.clue;
    if($('#guide span').textContent!==clue)$('#guide span').textContent=clue;
  }
}
let previous=performance.now(),due=0;
renderer.setAnimationLoop(now=>{
  if(paused||!level){
    previous=now;
    due=0;
    return;
  }
  // Manual economy mode saves battery. Automatic mode needs uncapped
  // samples up to 60 FPS so it can also detect spare capacity.
  if(now<due-1)return;
  const interval=1000/(quality.value==='0' ? 30 : 60);
  due=(now-due>interval ? now : due)+interval;
  const elapsed=(now-previous)/1000;
  const dt=Math.min(.12,Math.max(0,elapsed));
  previous=now;
  if(!loading && quality.value==='auto'){
    const next=monitor.sample(elapsed,step);
    if(next!==step)setQuality(next);
  }
  time+=dt;
  for(let left=dt;left>0;left-=1/90)move(Math.min(left,1/90));
  follow(dt);
  level.animate(time);
  for(const g of gifts)if(g.marker.visible){
    g.sparkle.rotation.y=time*2;
    g.sparkle.position.y=1.66+.11*Math.sin(time*3);
    g.box.rotation.y=.42+.14*Math.sin(time);
  }
  updateUI();
  renderer.render(scene,camera);
});
