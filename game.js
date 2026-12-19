import {equip} from './shared/accessories.js';
import {read,write,record,prizes,canEnter,outfit} from './shared/journal.js';
import {adventure} from './missions/core.js';
import {profiles,steps,baseStep,FrameMonitor,startingProfile} from './shared/quality.js';
import * as T from './vendor/three.module.min.js';
import {createBubu} from './shared/bubu.js';
import {beginScene,loadMaps,releaseModel,shadow,group} from './shared/art.js';


const release=new URL(import.meta.url).search;
const {levels,playUrl}=await import('./levels/catalog.js'+release);

const $=s=>document.querySelector(s);
const canvas=$('#world'), message=$('#message'), guide=$('#guide'), dialog=$('dialog');
const selectedId=new URLSearchParams(location.search).get('level');
const selected=levels.find(l=>l.id===selectedId);
const homeUrl='./index.html'+release;
// Never start a different level or write progress to the wrong save.
if(!selected || !canEnter(selected.id)){
  location.replace(homeUrl);
  throw new Error('Missing or unknown level');
}
$('#home').href=$('#back').href=homeUrl;
const full=$('#fullscreen'),root=document.documentElement;
const enter=root.requestFullscreen||root.webkitRequestFullscreen;
const leave=document.exitFullscreen||document.webkitExitFullscreen;
const fullElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
function updateFullscreen(){
  const active=!!fullElement();
  full.title=active?'Ieși din ecran complet':'Ecran complet';
  full.setAttribute('aria-label',full.title);
  full.setAttribute('aria-pressed',String(active));
  full.querySelector('path').setAttribute('d',active?
    'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');
}
full.hidden=!enter||!leave;
full.onclick=async()=>{
  try{
    if(fullElement())await leave.call(document);
    else await enter.call(root);
  }catch{announce('Acest browser nu permite ecranul complet.',3)}
};
document.addEventListener('fullscreenchange',updateFullscreen);
document.addEventListener('webkitfullscreenchange',updateFullscreen);
const [{room,buildRoom},{create}]=await Promise.all([
  selected.load(),import('./missions/'+selected.id+'.js'+release)
]);
document.title=selected.title+' • Bubu';
const nextLevel=levels[levels.indexOf(selected)+1];
if(nextLevel)$('#next').href=playUrl(nextLevel);
const save=record(selected.id);
if(new URLSearchParams(location.search).has('replay')){
  save.step=0;
  save.objective="";
  save.data={};
  delete save.position;
  write(selected.id,save);
  history.replaceState(null,'',playUrl(selected));
}
const preference=read('quality','auto');
const firstProfile=['0','1','2'].includes(preference)?Number(preference):startingProfile(navigator);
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
let level,bubu,quest;
const fill=new T.DirectionalLight(0xffeee0,.73);
fill.position.set(1,3,5);
scene.add(fill);
const contact=shadow(scene,0,0,0,2.4,3.8,.93);
let time=0,paused=false,won=false,hints=true;
let yaw=0,tilt=room.tilt??0,vertical=0,grounded=true,notice='',expiry=0;
let sound=read('sound',true),audio;
$('#audio use').setAttribute('href',sound?'#sound':'#muted');
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
document.body.classList.toggle('touch',touch);
const quality=$('#quality');
quality.value=preference;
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

    level=buildRoom(environment,maps);
    bubu=createBubu(model);
    equip(bubu.root,outfit());
    if(!quest)startAdventure();
    renderer.shadowMap.enabled=index>0;
    renderer.shadowMap.needsUpdate=true;
  }
  loading=false;
  step=next;
  showProfile();
  resize();
}
quality.onchange=()=>{
  write('quality',quality.value);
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
let cameraDistance=Infinity;
function place(x,z){
  pos.set(x,surface(x,z,.56),z);
  grounded=true;
  vertical=yaw=0;
  tilt=room.tilt??0;
  cameraDistance=Infinity;
}
function startAdventure(){
  place(...room.start);
  player.rotation.y=-.45;
  quest=adventure({
    id:selected.id,scene,room,pos,player,bell,save,touch,say:announce,place,surface,
    clear:clearInput,hint, resume:togglePause,
    get yaw(){return yaw},get level(){return level},get grounded(){return grounded},
    get hints(){return hints},
    turn(angle){yaw=angle},
    win(count){
      won=true;
      const bonus=levels.find(l=>l.id==='village');
      if(bonus&&count>=5&&selected!==bonus&&!record('village').finished){
        $('#next').href=playUrl(bonus);
        $('#next').textContent='Spre Satul lui Moș Crăciun →';
      }
      if(!paused)togglePause();
    }
  },create);
  if(Array.isArray(save.position)){
    const [x,y,z]=save.position;
    if(Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<room.width/2 && Math.abs(z)<room.depth/2 &&
       surface(x,z,.56)<3.8)place(x,z);
  }
  clearInput();
}
function announce(text,seconds=2){
  notice=text;
  expiry=time+seconds;
}
function togglePause(){
  if(paused){
    dialog.close();
    won=false;
    monitor.reset();
    paused=false;
    return;
  }
  paused=true;
  $('#graphics').hidden=won||!!quest?.locked;
  $('#next').hidden=!won || !nextLevel || !canEnter(nextLevel.id);
  $('#place').textContent=selected.title;
  $('#replay').href=playUrl(selected)+'&replay';
  $('#diploma').hidden=selected.id!=='village'||!save.finished;
  clearInput();
  $('h1').textContent=won?'Crăciun fericit!':'Pauză';
  $('dialog p').textContent=won?
    'Bravo! Ai câștigat accesoriul „'+prizes[selected.id][1]+'”. Îl găsești în garderobă.':
    (quest?.objective||'Se pregătește planșa…')+' '+(touch?
    'Mișcă-te cu maneta și trage pe ecran ca să privești în jur.':
    'Folosește WASD, trage cu mouse-ul și apasă E pentru acțiuni.')+
    ' Apasă săgeata ca să te întorci spre țintă. Pentru un pas dificil, alege „Ajută-mă, Bubu!”. ';
  $('#resume').textContent=won?'Explorează în continuare':'Continuă';
  dialog.showModal();
}
$('#resume').onclick=$('#pause').onclick=togglePause;
dialog.oncancel=e=>{e.preventDefault();togglePause()};
$('#audio').onclick=()=>{
  sound=!sound;
  write('sound',sound);
  $('#audio use').setAttribute('href',sound?'#sound':'#muted');
  unlock();bell(784);
};
function hint(value){
  hints=typeof value==='boolean'?value:!hints;
}
$('#hint').onclick=hint;
function jump(){
  if(!level||!grounded||paused||quest?.locked)return;
  grounded=false;
  vertical=9.7;
  bell(440);
}
function interact(){
  if(!paused)quest?.interact();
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
  if(quest?.choosing){
    if(e.code==='Escape')quest.closeChoices();
    return;
  }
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
  if(lookId!==null||quest?.locked)return;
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
function axes(){
  return {
    x:T.MathUtils.clamp(stickX+down('ArrowRight','KeyD')-down('ArrowLeft','KeyA'),-1,1),
    z:T.MathUtils.clamp(stickY+down('ArrowDown','KeyS')-down('ArrowUp','KeyW'),-1,1)
  };
}
function move(dt){
  yaw+=(down('KeyQ')-down('KeyR'))*dt*2.35;
  const {x,z}=axes();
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
  const view=quest?.view;
  if(view){
    const target=new T.Vector3(...view[1]);
    camera.position.set(...view[0]);
    if(camera.aspect<.85 && !view[2])camera.position.lerp(target,-.46);
    camera.lookAt(target);
    return;
  }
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
  const prompt=quest.ui();
  const text=time<expiry?notice:prompt;
  if(message.textContent!==text)message.textContent=text;
  message.hidden=!text;
  $('#hint').setAttribute('aria-pressed',String(hints));
}
setQuality(step);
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
  if(!loading && !quest.locked && quality.value==='auto'){
    const next=monitor.sample(elapsed,step);
    if(next!==step)setQuality(next);
  }
  time+=dt;
  if(!quest.locked){
    for(let left=dt;left>0;left-=1/90)move(Math.min(left,1/90));
  }else bubu.animate(time,0,false);
  level.animate(time);
  quest.update(dt,axes());
  contact.visible=!quest.locked;
  follow(dt);
  updateUI();
  renderer.render(scene,camera);
});
