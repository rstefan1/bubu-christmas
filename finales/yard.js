import {ball,box,cylinder,group,line,light,shadow,batch} from '../shared/art.js?v=20261219-6';
import {arc,hoop,ink,red,wood} from '../missions/toys.js?v=20261219-6';
import {winter,clamp} from './world.js?v=20261219-6';

export const title='Bătaie cu bulgări';
export function create(c){
  winter(c,16);
  const {fixed,scene,pos}=c;
  const snow=0xf5fcff;
  const man=group(scene,0,0,-5);
  for(const [y,r] of [[1.14,1.35],[2.77,1.02],[4.07,.83]])ball(man,snow,0,y,0,r);
  cylinder(man,red,0,3.51,0,.79,.87,.41);
  cylinder(man,ink,0,4.76,0,1.05,1.05,.17);
  cylinder(man,ink,0,5.25,0,.6,.73,1);
  for(const s of [-1,1]){
    ball(man,ink,.31*s,4.27,.73,.081);
    line(man,wood,[[s*.75,2.89,0],[1.56*s,3.26,0],[2.01*s,4,0]],.097);
  }
  cylinder(man,0xff6821,0,4.05,1.08,.02,.17,.77).rotation.x=Math.PI/2;
  for(let i=-2;i<=2;i++)ball(man,ink,.14*i,3.79+.032*i*i,.74,.044);
  shadow(man,0,0,0,5,5);
  batch(man);
  man.name='Snowman';
  const walls=[-5,5];
  for(const x of walls){
    for(let i=0;i<3;i++)box(fixed,0xbbd8e9,x+i*.048,.34+i*.57,2.3,2.55,.59,1.07,.14);
    box(fixed,snow,x,1.76,2.32,2.72,.27,1.27,.12);
    shadow(fixed,x,0,2.3,5,3);
  }
  const behindWall=x=>walls.some(center=>Math.abs(center-x)<1.45);
  const target=hoop(scene,[0,4.52,.055],1.22,light(0xe83f28));
  target.name='Incoming target';
  const aim=group(scene);
  const dots=light(0x1d7fa6);
  for(let i=0;i<7;i++)ball(aim,dots,0,.045,3.15-i*.98,.077,.025,.24);
  const goal=6;
  let hits=0,score=0,flinch=0,recoil=0;
  let direction=1,changeSide=0;
  const delay=()=>1.65+Math.random()*1.9;
  let nextThrow=delay(),windup=0;
  pos.set(0,.04,4.52);
  man.position.x=2.6;

  // Each throw owns its trajectory. Neither shooter has to wait for the other.
  function snowball(color){
    const model=group(scene),from=pos.clone(),to=pos.clone();
    ball(model,snow,0,0,0,.36);
    ball(model,color,0,0,0,.391,.29,.392);
    const shade=shadow(scene,0,.02,0,1.41,1.41);
    const spray=group(scene);
    for(let i=0;i<9;i++)ball(spray,snow,0,0,0,.12);
    let elapsed=0,duration=0,burst=1;
    model.visible=shade.visible=spray.visible=false;
    return {
      get flying(){return model.visible},
      clear(){model.visible=shade.visible=spray.visible=false},
      launch(x,y,z,tx,ty,tz,seconds){
        from.set(x,y,z);to.set(tx,ty,tz);
        elapsed=0;duration=seconds;
        model.visible=shade.visible=true;
        c.bell(390);
      },
      advance(dt,height,aimEarly=false){
        if(burst<.4){
          burst+=dt;
          spray.visible=burst<.4;
          spray.children.forEach((flake,i)=>{
            const a=i*2.4,r=burst*(2+i%3);
            flake.position.set(r*Math.cos(a),r-9*burst*burst,r*Math.sin(a));
          });
        }
        if(!model.visible)return;
        elapsed+=dt;
        const t=Math.min(1,elapsed/duration);
        arc(model,from,to,t,height);
        // The throw curves into the marked lane before it reaches cover.
        if(aimEarly)model.position.x=from.x+(to.x-from.x)*Math.min(1,t/.72);
        const {x,y,z}=model.position;
        shade.position.set(x,.023,z);
        const wall=Math.abs(z-2.3)<.7&&y<2.2&&behindWall(x);
        if(!wall&&t<1)return;
        model.visible=shade.visible=false;
        spray.position.copy(model.position);
        spray.visible=true;burst=0;
        return {wall,x};
      }
    };
  }
  const incoming=snowball(0xfa7359),outgoing=snowball(0x55caff);
  const ready=ball(scene,snow,0,0,0,.42);
  return {
    label:'Aruncă bulgărele',
    get status(){return score+' pct. · '+hits+'/'+goal},
    get tip(){
      if(behindWall(pos.x))return target.visible?'Ești la adăpost!':'Ieși de după zid ca să arunci.';
      if(target.visible&&Math.abs(pos.x-target.position.x)<1.12)return 'Ferește-te! Mergi la stânga sau la dreapta.';
      return 'Nimerește-l de 6 ori! Aruncă înainte cu E.';
    },
    hint:'Aliniază punctele cu omul de zăpadă și apasă E. Ieși din cercul roșu!',
    action(){
      if(outgoing.flying||flinch>0)return;
      outgoing.launch(pos.x,1.04,pos.z-.78,pos.x,2.69,man.position.z+.87,.61);
      recoil=.22;
    },
    update(dt,axis){
      flinch=Math.max(0,flinch-dt);recoil=Math.max(0,recoil-dt);
      pos.x=clamp(pos.x+axis.x*dt*6.4,-5.95,5.95);
      c.hero.rotation.set(-recoil,Math.PI,flinch*Math.sin(37*c.time));
      aim.position.x=pos.x;
      aim.visible=!behindWall(pos.x);
      const tolerance=c.easy?1.67:1.28;
      dots.color.setHex(Math.abs(pos.x-man.position.x)<tolerance?0x008453:0x1d7fa6);
      if(changeSide>0){
        changeSide=Math.max(0,changeSide-dt*1.42);
        man.position.x=direction*2.6*Math.cos(Math.PI*changeSide);
      }else man.position.x=direction*(2.6+.34*Math.sin(c.time*2));
      man.rotation.z=.27*Math.sin(windup*5);
      if(!incoming.flying&&windup<=0&&c.time>=nextThrow){
        windup=.57;
        target.position.x=pos.x;
      }
      if(windup>0){
        windup-=dt;
        if(windup<=0){
          incoming.launch(man.position.x-1.52,3.93,-4.76,target.position.x,.63,pos.z,c.easy?1.49:1.07);
          nextThrow=c.time+delay()+(c.easy?.8:0);
        }
      }
      ready.visible=windup>0;
      ready.position.set(man.position.x-1.56,4.06,-4.81);
      target.visible=ready.visible||incoming.flying;
      target.scale.setScalar(1+.085*Math.sin(c.time*13));
      const theirShot=incoming.advance(dt,.47,true);
      if(theirShot){
        target.visible=false;
        if(theirShot.wall||Math.abs(pos.x-theirShot.x)>1.09){
          score+=25;c.say(theirShot.wall?'Zidul te-a apărat! +25':'Te-ai ferit! +25',.8);
        }else{
          flinch=.37;c.say('Te-a nimerit! Ieși din cercul roșu.',1.1);c.bell(247);
        }
      }
      const ours=outgoing.advance(dt,.92);
      if(ours){
        if(ours.wall)c.say('Zidul oprește bulgărele!',.78);
        else if(Math.abs(ours.x-man.position.x)<tolerance){
          hits++;score+=100;c.say('L-ai nimerit! +100',.74);
          direction*=-1;changeSide=1;
        }else c.say('Apropie punctele de țintă!',.72);
      }
      c.score(hits,goal);
      if(hits===goal){
        incoming.clear();outgoing.clear();
        target.visible=ready.visible=aim.visible=false;
        c.win();
      }
    },
    view(){c.view(0,1.76,-.22,16.3,16.5,.71)},
    finale(t){
      man.rotation.z=.2*Math.sin(t*21);man.position.y=Math.abs(Math.sin(t*12.56));
    }
  };
}
