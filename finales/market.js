import * as T from '../vendor/three.module.min.js';
import {group,ball,box,cylinder,line,light,star,gold,glow} from '../shared/art.js?v=20261223-3';
import {red,cream,wood,green,blue,hoop} from '../missions/toys.js?v=20261223-3';
import {fir,snow} from '../levels/winter.js?v=20261223-3';
import {clamp} from './world.js?v=20261223-3';

export const title='Zborul cu balonul';
export function create(c){
  const {scene,fixed,pos}=c;
  scene.background.setHex(0x263e73);
  scene.fog=new T.FogExp2(0x364878,.016);
  box(fixed,snow,0,-.2,-75,140,.4,250);
  const bulbs=light(0xffdf8c),aqua=light(0x67ecea),amber=light(0xffc448);
  for(let i=0;i<17;i++)for(const s of [-1,1]){
    const x=s*(10+i%2),z=5-i*10;
    const stall=group(fixed,x,0,z);
    box(stall,wood,0,2.1,0,7,4.2,6);
    box(stall,bulbs,0,2.8,3,5.2,1.71,.16);
    for(const dir of [-1,1]){
      const roof=group(stall,1.95*dir,5.14,0);
      roof.rotation.z=-.42*dir;
      box(roof,[green,red,blue][i%3],0,0,0,4.36,.63,7.23);
      box(roof,snow,0,.4,0,4.49,.28,7.42);
      for(let j=0;j<4;j++)ball(roof,bulbs,-1.62+j*1.1,-.28,3.69,.13);
    }
    fir(fixed,s*(17+i%4),z,12+i%7);
    if(i%3===0)fir(fixed,s*5.8,z-5,6);
  }
  const balloon=group(scene);
  ball(balloon,red,0,2.84,0,1.17,1.43,1.17);
  ball(balloon,0xff9590,-.42,3.42,.96,.2,.29,.12);
  cylinder(balloon,red,0,1.41,0,.08,.19,.25);
  line(balloon,gold,[[0,1.47,0],[.12,.87,0],[0,.32,0]],.04);
  const path=[[-3,9],[3,12],[0,15],[-3.4,12],[2.5,8],[4,14],[-2,15],[-4,8.5],[1,11],[3.4,15],[-2.8,9],[0,13]];
  const rings=path.map(([x,y],i)=>{
    const g=group(scene,x,y,-10-i*12);
    hoop(g,[0,0],2.32,aqua).rotation.x=Math.PI/2;
    const flake=group(g);
    for(let n=0;n<3;n++)box(flake,amber,0,0,0,.12,1.65,.15).rotation.z=n*Math.PI/3;
    for(let k=0;k<6;k++){
      const branch=group(flake);branch.rotation.z=k*Math.PI/3;
      for(const s of [-1,1])box(branch,amber,.12*s,.58,0,.071,.38,.1).rotation.z=-s*.69;
    }
    glow(flake,0,0,.21,2.6);
    return {g,flake};
  });
  let index=0;
  pos.set(0,11,0);c.hero.rotation.y=Math.PI;
  return {
    floor:false,
    get tip(){
      const target=rings[index]?.g.position;
      if(!target||pos.z-target.z>1)return 'Zboară prin cercuri. Mișcă-te sus, jos, stânga și dreapta.';
      const dx=target.x-pos.x,dy=target.y-pos.y-.66;
      return 'Spre fulg • '+(Math.abs(dx)>Math.abs(dy)?dx>0?'dreapta →':'← stânga':dy>0?'mai sus ↑':'mai jos ↓');
    },
    hint:'Țintește fulgul cu Bubu. Balonul te așteaptă la cerc.',
    update(dt,axis){
      const {g,flake}=rings[index],target=g.position;
      c.score(index,rings.length);
      pos.x=clamp(pos.x+axis.x*dt*4.85,-5.75,5.75);
      pos.y=clamp(pos.y-axis.z*dt*4.85,6.6,15.7);
      pos.z=Math.max(target.z+.32,pos.z-3.63*dt);
      balloon.position.copy(pos);balloon.rotation.z=-.13*axis.x+.07*Math.sin(c.time*3);
      c.hero.rotation.z=-axis.x*.15;
      flake.rotation.z=c.time;
      if(pos.z-target.z<1.38&&Math.hypot(pos.x-target.x,pos.y+.66-target.y)<(c.easy?2.45:1.55)){
        g.visible=false;index++;c.score(index,rings.length);
        if(index===rings.length)c.win();
      }
    },
    view(){
      const cam=c.camera;
      const back=cam.aspect<1?12:8.4;
      cam.position.set(pos.x*.7,pos.y+4.1,pos.z+back);
      cam.lookAt(pos.x*.66,pos.y+1.28,pos.z-2.8);
    },
    finale(f){balloon.position.y=pos.y=12+f*3}
  };
}
