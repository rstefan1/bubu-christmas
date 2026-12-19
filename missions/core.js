import * as T from '../vendor/three.module.min.js';
import {group,ball,glow,light,star,detail} from '../shared/art.js';
import {write,prizes,stars} from '../shared/journal.js';

const $=s=>document.querySelector(s);
const distance=(pos,[x,z])=>Math.hypot(pos.x-x,pos.z-z);
export const task=(at,text,label,icon,options={})=>({at,text,label,icon,...options});
export const world=([x,z,y=0],dy=0)=>new T.Vector3(x,y+dy,z);

// A marker, contextual action and optional close-up are driven by the same
// target. Scripted rides use simulation time and stop with the pause menu.
export function adventure(api,create){
  const {scene,room,id,pos,save,player,bell,say}=api;
  const p=group(scene);
  let clip,choice,age=0,misses=0,assist=false,clock=0,burstTime=-10;
  const marker=group(p);
  star(marker,light(0xffdf6c),0,0,0,.24);
  glow(marker,0,0,.1,1.35);
  const trail=group(p);
  const dust=[];
  const dots=new T.SphereGeometry(1,5,4);
  const colors=[0xffbf39,0xff4664,0x6ef9ff,0xffffee].map(light);
  for(let i=0;i<[16,28,44][detail];i++){
    dust.push(ball(trail,colors[i%4],0,0,0,.065,.09,.065,dots));
  }
  function burst(){
    trail.position.copy(pos);
    burstTime=clock;
  }
  function animate(seconds,frame,end){
    clip={seconds,frame,end,start:clock};
  }
  const ctx={...api,p,animate,burst,data:save.data,
    get time(){return clock},get age(){return age},
    get step(){return save.step},get assisted(){return assist},
    get busy(){return !!clip},get choosing(){return !!choice},
    get level(){return api.level},get grounded(){return api.grounded},
    checkpoint(){write(id,save)}
  };
  const script=create(ctx);
  const {tasks,secret}=script;
  const current=()=>tasks[save.step];
  const optional=()=>save.secret?null:secret;
  const count=script.names.length;
  const which=()=>script.ends.findIndex(i=>save.step<i);
  const action=$('#action'),panel=$('#choices');
  let lastTitle='';
  function closeChoices(){
    choice=null;
    panel.hidden=true;
    panel.replaceChildren();
    document.body.classList.remove('choosing');
  }
  function complete(t){
    if(t===secret){
      save.secret=true;
      say('Insignă secretă • '+secret.badge,3.8);
      bell(784,1047,1319);
      burst();
    }else{
      const before=which();
      save.step++;
      save.objective=current()?.text||"";
      save.position=pos.toArray();
      age=misses=0;
      assist=false;
      if(!current()){
        save.finished=true;
        write(id,save);
        burst();
        bell(523,659,784,1047,784,1047,1319);
        say('Bravo! Ai câștigat '+prizes[id][1].toLowerCase()+'!',3);
        script.finish?.();
        animate(script.duration||4,script.finale||(()=>{}),()=>api.win(stars()));
      }else if(before!==which()){
        say('Minunat! Urmează „'+script.names[which()]+'”.',2.4);
        burst();
        bell(523,659,784);
      }else bell(659,880);
    }
    write(id,save);
  }
  function run(t,value){
    const ok=t.act?.(value);
    if(ok===false){
      misses++;
      if(misses>=2)assist=true;
      return;
    }
    closeChoices();
    if(clip){
      const end=clip.end;
      clip.end=()=>{end?.();complete(t)};
    }else complete(t);
  }
  function choose(t){
    choice=t;
    api.clear();
    document.body.classList.add('choosing');
    panel.hidden=false;
    const prompt=document.createElement('strong');
    prompt.textContent=t.question||t.text;
    panel.append(prompt);
    t.options.forEach((value,i)=>{
      const b=document.createElement('button');
      b.textContent=value;
      b.onclick=()=>{if(!clip)run(t,i)};
      panel.append(b);
    });
    const close=document.createElement('button');
    close.textContent='Înapoi';
    close.className='cancel';
    close.onclick=closeChoices;
    panel.append(close);
    panel.querySelector('button').focus();
  }
  function close(t){
    return t && distance(pos,t.at)<(t.range??2.12) &&
      (t.at[2]===undefined || Math.abs(pos.y-t.at[2])<.9);
  }
  function available(){
    if(close(optional()))return secret;
    if(close(current()))return current();
  }
  function interact(){
    if(clip||choice)return;
    const t=available();
    if(!t){
      misses++;
      api.hint(true);
      say(misses>1?'Apasă săgeata pentru ajutor.':'Urmează săgeata luminoasă!',1.7);
      return;
    }
    if(t.options)choose(t);
    else run(t);
  }
  function help(){
    if(clip||choice)return;
    const t=current()||optional();
    if(!t)return;
    assist=true;
    api.hint(true);
    if(t.help)t.help();
    else if(!close(t)){
      const [x,z]=t.at;
      const candidates=[...Array.from({length:16},(_,i)=>[x+(t.reach||1.24)*Math.sin(i*Math.PI/8),z+(t.reach||1.24)*Math.cos(i*Math.PI/8)]),[x,z]];
      const target=candidates.find(([a,b])=>Math.abs(a)<room.width/2-1 && Math.abs(b)<room.depth/2-1 &&
        Math.abs(api.surface(a,b,.56)-(t.at[2]||0))<.2);
      if(target)api.place(...target);
    }
    say(t.tip||'Bubu te ajută! Încearcă acum.',2);
  }
  $('#guide').onclick=help;
  $('#assist').onclick=()=>{api.resume();help()};
  function update(dt,axis){
    clock+=dt;
    if(!choice&&!clip)age+=dt;
    if(clip){
      const old=clip;
      const f=Math.min(1,(clock-old.start)/old.seconds);
      old.frame(f,axis,dt);
      if(f>=1){clip=null;old.end?.()}
    }
    script.update?.(dt,axis);
    const t=current();
    if(t?.auto && !clip && !choice && close(t) && api.grounded)run(t);
    const target=current()||optional();
    marker.visible=!!target&&!clip&&!choice&&target!==secret&&!target.hideMarker;
    if(marker.visible){
      marker.position.copy(world(target.at,(target.lift??1.8)+.12*Math.sin(clock*3)));
      marker.rotation.y=clock*2;
    }
    const f=clock-burstTime;
    trail.visible=f<2;
    if(trail.visible)dust.forEach((o,i)=>{
      const a=i*2.39,r=f*(1+i%4*.53);
      o.position.set(Math.sin(a)*r,1+f*(6+i%5)-5*f*f,Math.cos(a)*r);
    });
  }
  function ui(){
    const t=current(),near=available(),target=t||optional();
    const idx=which();
    const title=idx<0?'Planșă terminată':script.names[idx];
    if(lastTitle!==title){
      $('#count').textContent=title;
      $('#progress').innerHTML=Array.from({length:count},(_,i)=>'<i class="'+(idx<0||i<idx?'done':i===idx?'active':'')+'"></i>').join('');
      lastTitle=title;
    }
    const text=choice?'Alege o variantă':clip?'✨':near?.icon||t?.icon||'⭐';
    if(action.textContent!==text)action.textContent=text;
    action.classList.toggle('active',!!near&&!clip);
    action.setAttribute('aria-label',near?.label||'Interacționează');
    const guide=$('#guide');
    guide.hidden=!target||!!clip||!!choice||!!near||(!api.hints&&age<12&&misses<2);
    if(!guide.hidden){
      const [x,z]=target.at;
      const waypoint=room.waypoint?.(pos,x,z);
      const [tx,tz]=waypoint||[x,z];
      $('#guide svg').style.transform='rotate('+(Math.atan2(tx-pos.x,pos.z-tz)+api.yaw)+'rad)';
      const text=waypoint?.[2]||target.text;
      if($('#guide span').textContent!==text)$('#guide span').textContent=text;
    }
    $('#assist').hidden=!target||!!clip||!!choice;
    if(clip||choice)return '';
    if(near?.auto)return near.text;
    if(near)return (api.touch?'':'E  ·  ')+near.label;
    if(t?.at[2] && distance(pos,t.at)<2.7 && pos.y<t.at[2]-.88)
      return (api.touch?'':'Spațiu · ')+(t.tip||'Sari!');
    if(!t)return optional()?'Mai ai un secret de găsit!':'Ai descoperit tot! Bravo!';
    return '';
  }
  return {update,ui,interact,help,closeChoices,
    get choosing(){return !!choice},get locked(){return !!choice||!!clip},
    get task(){return current()},get secret(){return optional()},
    get view(){return choice?.view || script.view?.()},
    get objective(){return current()?.text||optional()?.text||'Ai terminat toate misiunile!'}};
}
