import * as T from '../vendor/three.module.min.js';
import {group,batch,releaseModel,shadow,fade,glow,light,star} from '../shared/art.js?v=20261219-5';

const $=s=>document.querySelector(s);
const setText=(node,text)=>{if(node.textContent!==text)node.textContent=text};

// The main level, camera, physics and mission clock stay frozen. A finale owns
// only its temporary scene. The renderer and input bindings are shared.
export function session({model,bell,perform,touch,complete,leave},finale){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.05,160);
  const fixed=group(scene),hero=model.clone();
  scene.add(hero);
  const pos=hero.position;
  const sun=new T.DirectionalLight(0xffe6c1,1.67);
  sun.position.set(-5,12,7);
  scene.add(sun,new T.HemisphereLight(0xfffaff,0xacc4ed,1.65));
  scene.background=new T.Color(0x243b62);
  const contact=shadow(scene,0,0,0,2.4,3.8,.88);
  const guide=group(scene);
  star(guide,light(0xffdf62),0,0,0,.32);
  glow(guide,0,0,.12,1.85);
  guide.visible=false;

  let time=0,last=0,help=false,finish=-1,notice='',expiry=0,medal='';
  let points=0,goal=1,pendingPhoto='';
  const album=$('#album');
  function afterRender(canvas){
    if(!pendingPhoto)return;
    const photo=document.createElement('canvas');
    photo.width=photo.height=240;
    photo.setAttribute('aria-label',pendingPhoto);
    const size=Math.min(canvas.width,canvas.height)*.82;
    photo.getContext('2d').drawImage(canvas,(canvas.width-size)/2,(canvas.height-size)/2,size,size,0,0,240,240);
    album.append(photo);
    pendingPhoto='';
  }
  let frame,lastView=0;
  const ctx={scene,camera,fixed,hero,pos,bell,perform,touch,
    capture(name){pendingPhoto=name},
    get time(){return time},
    get idle(){return time-last},
    get easy(){return help||time-last>12},
    get done(){return finish>=0},
    score(n,total){
      goal=total;
      if(n!==points){last=time;points=n;if(!finale.musical)bell(659,880)}
    },
    say(text,duration=2){notice=text;expiry=time+duration},
    win(){
      if(finish>=0)return;
      finish=time;medal=complete();
      if(!finale.musical)bell(523,659,784,1047,1319);
    },
    mark(x,y,z){
      guide.visible=true;guide.position.set(x,y+.13*Math.sin(time*4),z);
      guide.rotation.y=time*2;
    },
    // Ease toward the action without losing the destination on narrow phones.
    track(target,angle=1.04){
      const x=(pos.x+target.x)/2,z=(pos.z+target.z)/2-.42;
      const w=Math.max(7.5,Math.abs(pos.x-target.x)+5.4);
      const h=Math.max(10,Math.abs(pos.z-target.z)*1.25+6.6);
      if(!frame)frame={x,z,w,h};
      const blend=1-Math.exp(-7*(time-lastView));
      lastView=time;
      frame.x+=(x-frame.x)*blend;
      frame.z+=(z-frame.z)*blend;
      frame.w+=(w-frame.w)*blend;
      frame.h+=(h-frame.h)*blend;
      ctx.view(frame.x,.52,frame.z,frame.w,frame.h,angle);
    },
    // Frame a play area in both orientations, with space for the HUD.
    view(x,y,z,width,height,angle=.91){
      const d=Math.max(width/camera.aspect,height)*.5/Math.tan(camera.fov*Math.PI/360);
      camera.position.set(x,y+d*Math.sin(angle),z+d*Math.cos(angle));
      camera.lookAt(x,y,z);
    }
  };
  const game=finale.create(ctx);
  batch(fixed);
  const controls=$('#finaleControls'),title=$('#count'),progress=$('#progress');
  const label=$('#finaleTip'),status=$('#finaleStatus');
  document.body.classList.add('inFinale');
  $('#guide').hidden=$('#message').hidden=$('#aim').hidden=true;
  setText(title,finale.title);
  progress.replaceChildren(document.createElement('i'));
  progress.firstChild.className='done';
  controls.hidden=false;
  $('#stick').hidden=game.stick===false;
  $('#leap').hidden=!game.jump;
  $('#action').hidden=!game.action;
  $('#action').textContent=game.icon||'E';
  $('#action').setAttribute('aria-label',game.label||'Acțiune');
  $('#action').classList.add('active');
  $('#leaveFinale').onclick=leave;

  function resize(){
    camera.aspect=innerWidth/innerHeight;
    camera.fov=camera.aspect<1?60:49;
    camera.updateProjectionMatrix();
  }
  function assist(){
    help=true;
    game.help?.();
    ctx.say(game.hint||'Urmărește steluța!',3);
  }
  function update(dt,axis){
    time+=dt;
    guide.visible=false;
    if(finish<0){
      const n=Math.max(1,Math.ceil(dt*60));
      for(let i=0;i<n&&finish<0;i++)game.update(dt/n,axis);
    }else{
      game.finale?.(Math.min(1,(time-finish)/2));
    }
    game.view();
    contact.visible=hero.visible&&game.floor!==false;
    contact.position.set(pos.x,game.floor??.018,pos.z);
    contact.rotation.z=hero.rotation.y;
    contact.material.opacity=.86/Math.max(1,1+pos.y-contact.position.y);
    const done=finish>=0;
    if(done&&album.childElementCount)album.classList.add('showcase');
    setText(label,done?medal:game.tip);
    setText(status,game.status??(done?'Bravo!':points+' / '+goal));
    progress.firstChild.style.flex='0 0 '+(done?100:points/goal*100)+'%';
    setText($('#finaleNote'),done?'':time<expiry?notice:game.note||'');
    if(done&&time-finish>(medal.includes('Aripi')?5:3.3))leave();
  }
  function dispose(){
    document.body.classList.remove('inFinale');
    controls.hidden=true;
    album.replaceChildren();
    album.classList.remove('showcase');
    $("#viewfinder").hidden=true;
    $('#stick').hidden=$('#action').hidden=$('#leap').hidden=false;
    $('#leaveFinale').onclick=null;
    // The clone shares geometry and materials with Bubu in the main level.
    hero.removeFromParent();
    scene.traverse(o=>{
      if(!o.isSprite)return;
      if(o.material.map!==fade)o.material.map?.dispose();
      o.material.dispose();
    });
    releaseModel(scene);
  }
  resize();update(0,{x:0,z:0});
  return {scene,camera,update,dispose,resize,assist,afterRender,
    action(){if(finish<0)game.action?.()},
    jump(){if(finish<0)game.jump?.()},
    get position(){return pos},get points(){return points},
    get objective(){return game.tip},
    get done(){return finish>=0}
  };
}
