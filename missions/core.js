import * as T from '../vendor/three.module.min.js';
import {group,ball,glow,light,star,detail,paint} from '../shared/art.js?v=20261219-6';
import {checkpoint,prizes,finals} from '../shared/journal.js?v=20261220-15';

const $=s=>document.querySelector(s);
const distance=(pos,[x,z])=>Math.hypot(pos.x-x,pos.z-z);
export const task=(at,text,label,icon,options={})=>({at,text,label,icon,...options});
export const world=([x,z,y=0],dy=0)=>new T.Vector3(x,y+dy,z);

// A marker, contextual action and optional close-up are driven by the same
// target. Scripted rides use simulation time and stop with the pause menu.
export function adventure(api,create){
  const {scene,room,id,pos,save,player,bell,say}=api;
  const p=group(scene);
  let mainEnd=Infinity,clip,choice,age=0,misses=0,assist=false,clock=0,burstTime=-10;
  const marker=group(p);
  star(marker,light(0xffdf6c),0,0,0,.24);
  glow(marker,0,0,.1,1.35);
  const captionMap=paint(512,80,()=>{});
  const caption=new T.Sprite(new T.SpriteMaterial({map:captionMap,transparent:true,depthWrite:false}));
  p.add(caption);
  let captionText;
  function showCaption(t){
    const text=t.instruction?.()||t.name||t.label;
    if(captionText!==text){
      captionText=text;
      const ctx=captionMap.image.getContext('2d');
      ctx.clearRect(0,0,512,80);
      ctx.font='bold 36px sans-serif';ctx.textAlign='center';
      const w=Math.min(506,ctx.measureText(text).width+44);
      ctx.fillStyle='#102442eb';ctx.fillRect(256-w/2,4,w,72);
      ctx.fillStyle='#fff4c4';ctx.fillText(text,256,53,463);
      captionMap.needsUpdate=true;
    }
    // Keep nearby action labels readable even through translucent props.
    const near=close(t);
    caption.material.depthTest=!near;
    caption.renderOrder=near?2:-2;
    caption.position.copy(world(t.at,(t.lift??1.8)+.53));
    const s=Math.max(.68,Math.min(1.7,distance(pos,t.at)*.127));
    caption.scale.set(4.35*s,.68*s,1);
  }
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
  // Positions are live so carried, collected and moving props can change state
  // without rebuilding the level's static platforms.
  const solids=[];
  function blocked(x,z,from=pos){
    for(const {object,w,d,active} of solids){
      if(!object.visible||active&&!active())continue;
      const p=object.position;
      const dx=Math.abs(x-p.x),dz=Math.abs(z-p.z);
      if(d===undefined){
        if(dx*dx+dz*dz<(w+.68)**2&&(!from||dx*dx+dz*dz<(from.x-p.x)**2+(from.z-p.z)**2))return true;
      }else if(dx<w+.65&&dz<d+.65&&
          (!from||dx<Math.abs(from.x-p.x)||dz<Math.abs(from.z-p.z)))return true;
    }
    return false;
  }
  // A checkpoint, a new prop or a moving obstacle can put Bubu inside
  // a solid without a movement step. Search outwards on the same floor.
  function clearOverlap(){
    if(clip||choice||script.driving?.()||!blocked(pos.x,pos.z,null))return;
    const floor=api.surface(pos.x,pos.z,.56);
    const walls=new Set();
    for(let r=.125;r<=8;r+=.125){
      for(let i=0;i<32;i++){
        if(walls.has(i))continue;
        const a=i*Math.PI/16,dx=Math.sin(a),dz=Math.cos(a);
        const x=pos.x+r*dx,z=pos.z+r*dz;
        if(Math.abs(x)>room.width/2-1||Math.abs(z)>room.depth/2-1||
           Math.abs(api.surface(x,z,.56)-floor)>.05){
          walls.add(i);
          continue;
        }
        if(blocked(x,z,null))continue;
        // Leave room for a step, even between several touching objects.
        const u=x+.35*dx,v=z+.35*dz;
        if(Math.abs(u)>room.width/2-1||Math.abs(v)>room.depth/2-1||
           api.surface(u,v,.56)>floor+.05||blocked(u,v,null))continue;
        pos.x=x;pos.z=z;
        return;
      }
    }
  }
  let preview;
  const ctx={...api,p,animate,burst,
    get data(){return preview??save.data},
    keepVisible(...objects){for(const object of objects)object.userData.cover='keep'},
    block(object,w,d,active){solids.push({object,w,d,active});return object},
    get time(){return clock},get age(){return age},
    get step(){return Math.min(mainEnd,save.step)},get assisted(){return assist},
    get busy(){return !!clip},get choosing(){return !!choice},
    get yaw(){return api.yaw},get level(){return api.level},get grounded(){return api.grounded},
    checkpoint(){save.position=pos.toArray();checkpoint(id,save)}
  };
  const script=create(ctx);
  const {gate,finalStart}=script;
  mainEnd=script.tasks.length;
  const tasks=gate?[...script.tasks,gate]:script.tasks;
  if(gate){
    script.names.push(api.finale.title);
    script.ends.push(tasks.length);
  }
  // Keep the active objective when a new release inserts a mission before it.
  if(save.objective && tasks[save.step]?.text!==save.objective){
    const found=tasks.findIndex(t=>t.text===save.objective);
    if(found>=0)save.step=found;
    else if(save.step>=tasks.length)save.step=0;
  }
  save.step=Math.min(save.step,tasks.length);
  const current=()=>tasks[save.step];
  const count=script.names.length;
  const which=()=>script.ends.findIndex(i=>save.step<i);
  const action=$('#action'),panel=$('#choices');
  let lastTitle='';
  function closeChoices(){
    choice=null;preview=null;
    panel.hidden=true;
    panel.replaceChildren();
    document.body.classList.remove('choosing');
  }
  function complete(){
    const before=which(),quiet=current()?.quiet;
    save.step++;
    save.objective=current()?.text||'';
    save.position=pos.toArray();
    age=misses=0;
    assist=false;
    if(save.step===mainEnd&&finalStart!==undefined)finishLevel();
    else{
      if(save.step===mainEnd&&!gate)save.finished=true;
      checkpoint(id,save);
    }
    if(save.step===mainEnd||save.step===finalStart){
      const last=save.step===tasks.length;
      burst();bell(523,659,784,1047);
      api.effect('finish');
      script.finish?.();
      animate(script.duration||4,script.finale||(()=>{}),()=>{
        if(last)api.win();
        else say('Ultima misiune • '+script.names[which()],2.6);
      });
    }else if(before!==which()){
      say('Minunat! Urmează „'+script.names[which()]+'”.',2.4);
      burst();
      if(!quiet)bell(523,659,784);
    }else if(!quiet)bell(659,880);
  }
  function finishLevel(){
    const unlock=!save.finalCleared&&finals()===8;
    save.finished=save.finalCleared=true;
    save.step=tasks.length;
    save.objective='';
    save.position=pos.toArray();
    checkpoint(id,save);
    api.effect('finale');
    return unlock?'Ai primit Aripile magice!':'Bravo! Ai câștigat „'+prizes[id][1]+'”!';
  }
  const aimOffset=()=>47*Math.sin(age*2);
  function run(t,value){
    const offset=t.aim?aimOffset():0;
    const miss=Math.abs(offset)>27?Math.sign(offset):0;
    const ok=t.act?.(value,miss);
    if(ok===false){
      misses++;
      if(misses>=2)assist=true;
      return;
    }
    closeChoices();
    function finish(){
      if(!miss){
        complete();
        const next=current();
        if(t.options&&next?.options&&!clip&&close(next))choose(next);
        return;
      }
      misses++;
      say('Aproape! Apasă E când ajunge la mijloc.',1.8);
    }
    if(clip){
      const end=clip.end;
      clip.end=()=>{end?.();finish()};
    }else finish();
  }
  function choose(t){
    choice=t;
    api.clear();
    document.body.classList.add('choosing');
    panel.hidden=false;
    const prompt=document.createElement('strong');
    prompt.textContent=t.question||t.text;
    panel.append(prompt);
    const confirm=document.createElement('button');
    confirm.textContent='Confirmă';
    confirm.className='confirm';
    confirm.disabled=true;
    const buttons=[];
    t.options.forEach((value,i)=>{
      const b=document.createElement('button');
      b.textContent=value;
      buttons.push(b);
      b.setAttribute('aria-pressed','false');
      b.onclick=()=>{
        buttons.forEach(option=>option.setAttribute('aria-pressed',String(option===b)));
        preview={...save.data,[t.field]:i};
        confirm.disabled=false;
        confirm.onclick=()=>{
          if(clip||choice!==t)return;
          preview=null;
          run(t,i);
        };
      };
      panel.append(b);
    });
    const close=document.createElement('button');
    close.textContent='Înapoi';
    close.className='cancel';
    close.onclick=closeChoices;
    panel.append(close,confirm);
    panel.querySelector('button').focus();
  }
  function site(t){
    if(!t.sites)return;
    let closest=-1,range=t.range??2.12;
    t.sites.forEach((at,i)=>{
      const d=distance(pos,at);
      if(d<range){closest=i;range=d}
    });
    return closest;
  }
  function close(t){
    if(t?.sites)return site(t)>=0;
    if(t?.onTable&&(!api.grounded||Math.abs(pos.y-t.at[2])>.08))return false;
    return t && distance(pos,t.at)<(t.range??2.12) &&
      (t.at[2]===undefined || Math.abs(pos.y-t.at[2])<.9);
  }
  function available(){
    if(close(current()))return current();
  }
  function interact(){
    if(clip)return;
    if(choice)return;
    const t=available();
    if(!t){
      misses++;
      api.hint(true);
      say(t?.tip||'Urmează săgeata luminoasă!',1.7);
      return;
    }
    if(t===gate){api.enterFinale(finishLevel);return}
    if(t.auto||t.onLand)return;
    if(t.options)choose(t);
    else run(t,site(t));
  }
  $('#guide').onclick=()=>{
    const t=current();
    if(!t||clip)return;
    const [x,z]=room.waypoint?.(pos,...t.at)||(t.guideAt&&!assist?t.guideAt:t.at);
    api.turn(Math.atan2(pos.x-x,pos.z-z));
    say(t.tip||'Privește în direcția săgeții!',1.6);
  };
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
    clearOverlap();
    const t=current();
    if(dt>0 && t?.auto && !clip && !choice && close(t) && api.grounded)run(t);
    const target=current();
    marker.visible=!!target&&!clip&&!choice&&(!target.hideMarker||assist);
    caption.visible=marker.visible&&distance(pos,target.at)<14&&!target.auto;
    if(caption.visible)showCaption(target);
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
    const t=current(),near=available(),target=current();
    const meter=$('#aim');
    meter.hidden=!near?.aim||!!clip||!!choice;
    if(!meter.hidden)meter.firstElementChild.style.left=(50+aimOffset())+'%';
    const idx=which();
    const title=idx<0?'Planșă terminată':script.names[idx];
    if(lastTitle!==title){
      $('#count').textContent=title;
      $('#progress').innerHTML=Array.from({length:count},(_,i)=>'<i class="'+(idx<0||i<idx?'done':i===idx?'active':'')+'"></i>').join('');
      lastTitle=title;
    }
    const text=clip?'★':'E';
    if(action.textContent!==text)action.textContent=text;
    action.classList.toggle('active',!!near&&!clip&&!near.onLand);
    $('#leap').classList.toggle('ready',!!t?.onLand&&!clip);
    const label=near?.label||'Interacționează';
    if(action.getAttribute('aria-label')!==label)action.setAttribute('aria-label',label);
    const guide=$('#guide');
    guide.hidden=!target||!!clip||!!choice||!!near||(!api.hints&&age<12&&misses<2);
    if(!guide.hidden){
      const [x,z]=target.guideAt&&!assist?target.guideAt:target.at;
      const waypoint=room.waypoint?.(pos,x,z);
      const [tx,tz]=waypoint||[x,z];
      $('#guide svg').style.transform='rotate('+(Math.atan2(tx-pos.x,pos.z-tz)+api.yaw)+'rad)';
      const text=waypoint?.[2]||target.text;
      if($('#guide span').textContent!==text)$('#guide span').textContent=text;
    }
    if(choice)return '';
    if(clip)return script.prompt?.()||'';
    if(near?.aim)return near.label+' • E când acul e la mijloc';
    if(near?.onLand)return (api.touch?'↑':'Spațiu')+' · '+near.instruction();
    if(near?.auto)return near.text;
    if(near?.sites)return near.text+' • E pentru a încerca';
    if(near)return (api.touch?'Apasă E · ':'E  ·  ')+near.label;
    if(t?.at[2] && distance(pos,t.at)<2.7 && pos.y<t.at[2]-.88)
      return (api.touch?'':'Spațiu · ')+(t.tip||'Sari!');
    if(!t)return 'Ai terminat planșa!';
    return '';
  }
  return {update,ui,interact,blocked,clearOverlap,closeChoices,
    land(){
      const t=available();
      if(!clip&&!choice&&t?.onLand&&Math.abs(pos.y-t.at[2])<.05&&t.onLand())complete();
    },
    get props(){return p.children.filter(o=>o!==marker&&o!==trail&&o!==caption&&!o.isLight)},
    get choosing(){return !!choice},get locked(){return !!choice||!!clip||!!script.driving?.()},
    get task(){return current()},get atFinale(){return !!gate&&current()===gate},
    replayFinale(){
      if(!save.finalCleared||current())return;
      if(gate)api.enterFinale(finishLevel);
      else if(finalStart!==undefined){
        save.step=finalStart;
        save.objective=current().text;
        age=misses=0;assist=false;
        script.replay();
        ctx.checkpoint();
        update(0,{x:0,z:0});
      }
    },
    resetTitle(){lastTitle=''},
    get view(){return choice?.view || script.view?.()},
    get objective(){return current()?.text||'Ai terminat toate misiunile!'}};
}
