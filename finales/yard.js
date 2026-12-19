import {ball,box,cylinder,group,line,light,shadow,batch} from '../shared/art.js?v=20261219-5';
import {arc,hoop,ink,red,wood} from '../missions/toys.js?v=20261219-5';
import {winter,clamp} from './world.js?v=20261219-5';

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
  const walls=[-4.4,0,4.4];
  for(const x of walls){
    for(let i=0;i<3;i++)box(fixed,0xbbd8e9,x+i*.048,.34+i*.57,2.3,2.21,.59,1.07,.14);
    box(fixed,snow,x,1.76,2.32,2.35,.27,1.27,.12);
  }
  const cover=hoop(scene,[0,4.5,.055],1.17,light(0x13ba86));
  const aim=hoop(scene,[0,4.5,.074],1.06,light(0xff9337));
  const shot=ball(scene,snow,0,0,0,.42);
  const from=pos.clone(),to=pos.clone();
  const refuges=[0,2,1,0,1,2],aims=[2.5,-2.36,2.4,5.96,-2.42,-5.95];
  let index=0,state='hide',f=0;
  pos.set(0,.04,4.52);
  function lob(mode){
    f=0;state=mode;
    if(mode==='incoming'){
      from.copy(man.position);from.y=4;
      to.set(walls[refuges[index]],1.48,1.5);
    }else{
      from.copy(pos);from.y=1.44;
      to.copy(man.position);to.y=3.62;
    }
    shot.visible=true;c.bell(390);
  }
  return {
    label:'Aruncă bulgărele',
    get tip(){return state==='hide'||state==='incoming'?'Ascunde-te în cercul verde, după zid!':'Ieși în cercul portocaliu și aruncă cu E.'},
    hint:'Mișcă-te stânga și dreapta până la cercul luminos.',
    action(){
      if(state!=='throw')return;
      if(Math.abs(pos.x-aims[index])>(c.easy?2:1.13)){
        c.say('Vino în cercul portocaliu!',1);return;
      }
      lob('outgoing');
    },
    update(dt,axis){
      c.score(index,aims.length);
      c.hero.rotation.y=Math.PI;
      const x=walls[refuges[index]],target=aims[index];
      const hiding=state==='hide';
      cover.visible=hiding||state==='incoming';
      aim.visible=state==='throw';
      cover.position.x=x;aim.position.x=target;
      shot.visible=!hiding&&!aim.visible;
      if(hiding||aim.visible){
        pos.x=clamp(pos.x+axis.x*dt*5.9,-6.5,6.5);
        const lane=hiding?x:target;
        c.mark(lane,1.99,4.5);
        man.position.x=target+Math.sin(c.time*2.7)*.53;
        if(hiding&&Math.abs(pos.x-x)<(c.easy?1.8:1))lob('incoming');
        return;
      }
      f=Math.min(1,f+dt*.83);
      arc(shot,from,to,f,2.47);
      if(f===1){
        if(state==='incoming'){
          state='throw';c.bell(247);
        }else{
          index++;state='hide';c.score(index,aims.length);
          if(index===aims.length){shot.visible=false;c.win()}
        }
      }
    },
    view(){c.view(pos.x*.14,1.93,-.16,16.4,16.7,.67)},
    finale(t){man.rotation.z=.2*Math.sin(t*21);man.position.y=Math.abs(Math.sin(t*12.56))}
  };
}
