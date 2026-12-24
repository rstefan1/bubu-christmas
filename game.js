import {preference,profile as firstProfile,gl} from './shared/graphics.js?v=20261224-1';
import {session} from './finales/session.js?v=20261223-5';
import {soundscape} from './shared/soundscape.js?v=20261223-6';
import {equip,magicWings} from './shared/accessories.js?v=20261223-5';
import {read,write,record,prizes,canEnter,outfit,wingsEnabled} from './shared/journal.js?v=20261220-15';
import {adventure} from './missions/core.js?v=20261223-5';
import {profiles,steps,baseStep,lowestStep,suggestion,FrameMonitor} from './shared/quality.js?v=20261224-1';
import * as T from './vendor/three.module.min.js';
import {createBubu} from './shared/bubu.js?v=20261223-5';
import {beginScene,loadMaps,releaseModel,shadow,group} from './shared/art.js?v=20261223-5';


const release=new URL(import.meta.url).search;
const {levels,playUrl}=await import('./levels/catalog.js'+release);

const $=s=>document.querySelector(s);
const canvas=$('#world'), message=$('#message'), dialog=$('dialog');
const selectedId=new URLSearchParams(location.search).get('level');
const selected=levels.find(l=>l.id===selectedId);
const homeUrl='./index.html'+release;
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
const [{room,buildRoom},{create},finale]=await Promise.all([
  selected.load(),import('./missions/'+selected.id+'.js'+release),
  ['village','forest'].includes(selected.id)?null:import('./finales/'+selected.id+'.js'+release)
]);
document.title=selected.title+' • Bubu';
const nextLevel=levels[levels.indexOf(selected)+1];
if(nextLevel)$('#next').href=playUrl(nextLevel);
const save=history.state?.replay===selected.id?history.state.save:record(selected.id);
if(new URLSearchParams(location.search).has('replay')){
  save.step=0;
  save.objective="";
  save.data={};
  delete save.position;
  history.replaceState({replay:selected.id,save},'',playUrl(selected));
}
const renderer=new T.WebGLRenderer({canvas,context:gl});

renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;

const scene=new T.Scene(), camera=new T.PerspectiveCamera(57,1,.045,145);
scene.fog=new T.FogExp2(room.fog ?? 0x5e3030,room.density ?? .017);
// Only children of these groups change with quality. Game state and world
// transforms stay on their parents, including the gift on Bubu's back.
const environment=group(scene),player=group(scene),model=group(player),pos=player.position;
let level,bubu,quest,round,wings;
let jumped=false,glideLeft=0,jumpPointer=null;
const fill=new T.DirectionalLight(0xffeee0,.73);
fill.position.set(1,3,5);
scene.add(fill);
const contact=shadow(scene,0,0,0,2.4,3.8,.93);
let time=0,paused=false,won=false,hints=true;
let yaw=0,tilt=room.tilt??0,vertical=0,grounded=true,notice='',expiry=0;
let sound=read('sound',true);
const audio=soundscape(selected.id);
const {bell}=audio;
$('#audio use').setAttribute('href',sound?'#sound':'#muted');
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
document.body.classList.toggle('touch',touch);
const videoMenu=$('#videoMenu');
const quality=$('#graphics').elements.quality;
let pendingQuality=false;
quality.value=preference;
const saveData=navigator.connection?.saveData;
// A laptop with a touch screen is still a laptop.
const phone=matchMedia('(pointer:coarse)').matches;
const monitor=new FrameMonitor((profile,seen)=>{
  if(!saveData)write('auto',suggestion(read('auto',{}),profile,seen));
},phone);
let step=baseStep(firstProfile);
let loading=false,request=0,preparing=true;
function showProfile(){
  const current=profiles[steps[step].profile];
  $('#profile').textContent='Profil activ · '+current.name;
}
async function setQuality(next){
  const token=++request;
  const index=steps[next].profile;
  if(!level || index!==steps[step].profile){
    loading=true;
    let maps,plush;
    try{
      // The largest plush atlas only adds detail for close-ups.
      [maps,[plush]]=await Promise.all([
        loadMaps(index,room.maps),loadMaps(Math.min(index,1),['plush'])
      ]);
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
    bubu=createBubu(model,plush);
    equip(bubu.body,outfit(),bubu.antennae);
    wings=wingsEnabled()?magicWings(bubu.body):null;
    if(!quest)startAdventure();
    else quest.update(0,{x:0,z:0});
    renderer.shadowMap.enabled=index>0;
    renderer.shadowMap.needsUpdate=true;
  }
  loading=false;
  step=next;
  showProfile();
  resize();
}
// Time of a frame in milliseconds, including the work of the graphics card.
// One quick frame is enough proof, since chips need a moment to speed up.
function frameCost(limit){
  const pixel=new Uint8Array(4);
  let best=Infinity;
  follow();
  // The first frame also compiles shaders and uploads textures.
  for(let i=0;i<7&&best>limit;i++){
    const start=performance.now();
    renderer.render(scene,camera);
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
    if(i)best=Math.min(best,performance.now()-start);
  }
  return best;
}
// Settle on a comfortable quality behind the loading message, so that a slow
// device never has to start a mission with a heavy level.
async function prepare(){
  await setQuality(step);
  while(level&&quality.value==='auto'&&step>lowestStep(0,phone)){
    // Browsers slow down hidden tabs, so the device is only timed in view.
    if(document.hidden)await new Promise(done=>document.addEventListener('visibilitychange',done,{once:true}));
    const cost=frameCost(30),{profile}=steps[step],previous=step;
    if(cost<=30)break;
    await new Promise(done=>setTimeout(done));
    await setQuality(profile ? baseStep(cost>60?0:profile-1) : step-1);
    if(step===previous)break;
    if(profile)monitor.suggest(steps[step].profile,{slow:true});
  }
  monitor.reset();
  preparing=false;
  // The music starts by itself if the browser allows it, else on the first input.
  unlock();
}
$('#video').onclick=()=>{
  if(paused)return;
  paused=true;
  clearInput();
  audio.enable(false);
  showProfile();
  $('#videoNote').textContent=round?'Schimbarea se aplică la întoarcerea în planșă.':
    quest?.locked?'Schimbarea se aplică după acțiunea curentă.':'Alegerea se păstrează pentru toate planșele.';
  videoMenu.showModal();
};
$('#graphics').onchange=()=>{
  write('quality',quality.value);
  pendingQuality=true;
};
videoMenu.onclose=()=>{
  monitor.reset();
  paused=false;
  unlock();
};
function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.fov=camera.aspect<1?68:57;
  camera.updateProjectionMatrix();
  const {profile,scale}=steps[step];
  const {pixels,ratio}=profiles[profile];
  const density=scale*Math.min(devicePixelRatio,ratio,Math.sqrt(pixels/(innerWidth*innerHeight)));
  monitor.reset();
  renderer.setDrawingBufferSize(innerWidth,innerHeight,density);
  if(round){round.resize();if(paused)renderer.render(round.scene,round.camera)}
  else if(paused && level){
    follow();
    renderer.render(scene,camera);
  }
}
onresize=resize;

function unlock(){
  if(sound&&!paused&&!document.hidden)audio.enable(true);
}
function place(x,z){
  pos.set(x,surface(x,z,.56),z);
  grounded=true;jumped=false;
  vertical=yaw=glideLeft=0;
  tilt=room.tilt??0;
}
function enterFinale(complete){
  if(round)return;
  if(loading){announce('Se pregătește finala. Mai încearcă o dată.',1.5);return}
  clearInput();
  round=session({model:bubu.root,bell,perform:audio.perform,touch,complete,leave(){
    audio.stop();
    const done=round.done;
    round.dispose();
    round=null;
    clearInput();monitor.reset();
    quest.resetTitle();expiry=0;
    updateUI();
    if(done){
      showWin();
    }
  }},finale);
}
function showWin(){
  if(!wings&&wingsEnabled())wings=magicWings(bubu.body);
  won=true;
  const village=levels.find(l=>l.id==='village');
  if(selected!==village&&canEnter('village')&&!record('village').finished){
    $('#next').href=playUrl(village);
    $('#next').textContent='Spre Satul lui Moș Crăciun →';
  }
  if(!paused)togglePause();
}
function startAdventure(){
  place(...room.start);
  player.rotation.y=-.45;
  quest=adventure({
    id:selected.id,scene,room,pos,player,bell,effect:audio.event,save,touch,say:announce,place,surface,
    clear:clearInput,hint, resume:togglePause,
    get yaw(){return yaw},get level(){return level},get grounded(){return grounded},
    get hints(){return hints},
    turn(angle){yaw=angle},
    win:showWin,finale,enterFinale
  },create);
  quest.update(0,{x:0,z:0});
  if(Array.isArray(save.position)){
    const [x,y,z]=save.position;
    if(Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<room.width/2 && Math.abs(z)<room.depth/2 &&
       surface(x,z,.56)<=Math.max(3.8,y+.1)){
      place(x,z);
      quest.clearOverlap();
    }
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
    unlock();
    return;
  }
  paused=true;
  audio.enable(false);
  $('#replay').hidden=!!round;
  $('#replayFinale').hidden=won||!!round||!save.finalCleared||!!quest.task;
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
    ' Apasă săgeata ca să te întorci spre țintă.';
  $('#resume').textContent=won?'Explorează în continuare':'Continuă';
  if(wings)$('dialog p').textContent+=touch?
    ' Ține apăsat butonul de salt pentru a plana cu aripile magice.':
    ' Ține apăsată tasta Spațiu pentru a plana cu aripile magice.';
  if(round)$('dialog p').textContent=round.objective;
  dialog.showModal();
}
$('#replayFinale').onclick=()=>{
  togglePause();
  quest.replayFinale();
};
$('#resume').onclick=$('#pause').onclick=togglePause;
dialog.oncancel=e=>{e.preventDefault();togglePause()};
$('#audio').onclick=()=>{
  sound=!sound;
  if(!sound)audio.enable(false);
  write('sound',sound);
  $('#audio use').setAttribute('href',sound?'#sound':'#muted');
  unlock();
};
function hint(value){
  if(round){round.assist();return}
  hints=typeof value==='boolean'?value:!hints;
}
$('#hint').onclick=hint;
function jump(){
  if(round&&!paused){round.jump();return}
  if(!level||!grounded||paused||quest?.locked)return;
  grounded=false;jumped=true;
  vertical=9.7;glideLeft=2.5;
  bell(440);
}
function interact(){
  if(paused)return;
  if(round)round.action();
  else quest?.interact();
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
  keys.clear();jumpPointer=null;
  stopStick();
  lookId=null;
}
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)unlock();
  else if(!paused)togglePause();
});
// iOS does not count every one of these as a gesture that may start sound.
for(const type of ['pointerdown','touchend','click'])window.addEventListener(type,unlock,true);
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
  if(round||lookId!==null||quest?.locked)return;
  lookId=e.pointerId;
  canvas.setPointerCapture(lookId);
  lastX=e.clientX;
  lastY=e.clientY;
};
canvas.onpointermove=e=>{
  if(e.pointerId!==lookId)return;
  yaw-=(e.clientX-lastX)*.008;
  tilt=T.MathUtils.clamp(tilt+(e.clientY-lastY)*.005,-.46,1.35);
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
$('#leap').onpointerdown=e=>{
  jumpPointer=e.pointerId;
  e.currentTarget.setPointerCapture(jumpPointer);
  unlock();jump();
};
$('#leap').onlostpointercapture=()=>jumpPointer=null;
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
function movementInput(axis){
  return {
    speed:Math.min(1,Math.hypot(axis.x,axis.z)),
    direction:Math.atan2(axis.x,axis.z),
    turn:(down('KeyQ')-down('KeyR'))*2.35
  };
}
function move(dt,{speed,direction,turn}=movementInput(axes()),draw=true){
  yaw+=turn*dt;
  if(speed>.05){
    const angle=direction+yaw;
    const delta=angle-player.rotation.y;
    player.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*15));
    const oldX=pos.x,oldZ=pos.z;
    const step=dt*6.35*speed;
    const px=T.MathUtils.clamp(pos.x+step*Math.sin(angle),-room.width/2+1,room.width/2-1);
    const pz=T.MathUtils.clamp(pos.z+step*Math.cos(angle),-room.depth/2+1,room.depth/2-1);
    if(surface(px,pos.z,.56)<=pos.y+.05&&!quest.blocked(px,pos.z))pos.x=px;
    if(surface(pos.x,pz,.56)<=pos.y+.05&&!quest.blocked(pos.x,pz))pos.z=pz;
    if(grounded&&(pos.x!==oldX||pos.z!==oldZ))audio.footstep(time);
  }
  const floor=surface(pos.x,pos.z,.56);
  const gliding=wings&&!grounded&&vertical<=0&&glideLeft>0&&
    (keys.has('Space')||jumpPointer!==null);
  vertical-=dt*22;
  if(gliding){
    glideLeft-=dt;
    vertical=Math.max(-.84,vertical);
  }
  pos.y+=vertical*dt;
  grounded=pos.y<=floor;
  if(grounded){
    pos.y=floor;vertical=glideLeft=0;
    if(jumped){jumped=false;quest.land()}
  }
  if(!draw)return;
  wings?.(time,gliding);
  contact.position.set(pos.x,floor+.008,pos.z);
  contact.rotation.z=player.rotation.y;
  contact.material.opacity=.93/(1+pos.y-floor);
  bubu.animate(time,speed,!grounded);
}

function orbit(camera,pos,yaw,tilt){
  const portrait=camera.aspect<.86;
  const radius=portrait?6.25:5.25;
  const base=pos.y+.67;
  const minPitch=Math.asin(-.45/radius);
  const pitch=T.MathUtils.clamp((portrait?.38:.22)+tilt,minPitch,1.52);
  const length=radius*Math.cos(pitch);
  camera.position.set(pos.x+Math.sin(yaw)*length,base+radius*Math.sin(pitch),pos.z+Math.cos(yaw)*length);
  camera.rotation.order='YXZ';
  camera.rotation.set(-pitch+(portrait?.14:.18)*length/radius,yaw,0);
}

function follow(dt=1/90){
  const view=quest?.view;
  const props=quest?.props||[];
  if(level.ride)props.push(level.ride);
  if(level.train)props.push(level.train);
  if(camera.view?.enabled&&!quest.choosing){
    camera.near=.045;
    camera.clearViewOffset();
  }
  player.visible=!quest.choosing;
  if(view){
    level.cover.update(null,pos,props);
    const target=new T.Vector3(...view[1]);
    camera.position.set(...view[0]);
    if(quest.choosing){
      const available=Math.max(80,$('#choices').getBoundingClientRect().top-66);
      const distance=Math.max(view[2]/camera.aspect,view[3]*innerHeight/available)/
        (2*Math.tan(camera.fov*Math.PI/360));
      camera.position.sub(target).setLength(distance).add(target);
      camera.near=Math.max(.045,distance-(view[4]??Infinity));
      camera.setViewOffset(innerWidth,innerHeight,0,(innerHeight-available)/2-66,innerWidth,innerHeight);
    }else if(camera.aspect<.85&&!view[2])camera.position.lerp(target,-.46);
    camera.lookAt(target);
    return;
  }
  orbit(camera,pos,yaw,tilt);
  level.cover.update(camera,pos,props,canvas);
}

function updateUI(){
  document.body.classList.toggle('celebrating',quest.atFinale&&quest.locked);
  const prompt=quest.ui();
  const text=quest.choosing?'':time<expiry?notice:prompt;
  if(message.textContent!==text)message.textContent=text;
  message.hidden=!text;
  if($('#hint').getAttribute('aria-pressed')!==String(hints))$('#hint').setAttribute('aria-pressed',String(hints));
}
prepare();
let previous=performance.now(),due=0;
renderer.setAnimationLoop(now=>{
  if(paused||preparing||!level){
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
  audio.background(selected.id==='house'&&(!!round||save.step<4));
  if(round){
    round.update(dt,axes());
    if(round){
      renderer.render(round.scene,round.camera);
    }
    return;
  }
  if(pendingQuality&&!quest.locked){
    pendingQuality=false;
    setQuality(quality.value!=='auto'?baseStep(Number(quality.value)):saveData?baseStep(0):step);
  }else if(!loading && !quest.locked && quality.value==='auto'){
    const next=monitor.sample(elapsed,step);
    if(steps[next].profile!==steps[step].profile)announce('Pregătesc o imagine mai ușoară…',4);
    if(next!==step)setQuality(next);
  }
  time+=dt;
  const axis=axes();
  if(!quest.locked){
    // Physics needs small steps, but only the final pose reaches the screen.
    const input=movementInput(axis);
    for(let left=dt;left>0;left-=1/90)move(Math.min(left,1/90),input,left<=1/90);
  }else bubu.animate(time,0,false);
  level.animate(time);
  quest.update(dt,axis);
  contact.visible=!quest.locked;
  follow(dt);
  updateUI();
  renderer.render(scene,camera);
});
