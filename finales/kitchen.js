import {separate} from '../shared/companions.js?v=20261219-6';
import {group,ball,box,cylinder,shadow} from '../shared/art.js?v=20261223-4';
import {animal,hoop,wood,red,green,blue} from '../missions/toys.js?v=20261223-4';
import {interior,walk,distance,trail} from './world.js?v=20261223-4';

export const title='Ghemul pisicii';
export function create(c){
  interior(c,true);
  const {scene,fixed,pos}=c;
  const cat=animal(scene,[-4,-5.2],'cat');
  const yarn=group(scene);
  ball(yarn,red,0,0,0,.56);
  for(let j=0;j<7;j++){
    const loop=hoop(yarn,[0,0],.52,j%2?0xe4435c:0xff9a7d);
    loop.rotation.set(.37*j,.91*j,.5);
  }
  const shade=shadow(scene,0,0,0,2,2);
  const goals=[[0,-4.7],[4.4,-3.8],[-4.5,-3.7],[1.6,-5.5],[-2.8,-5.25],[3.6,-4.5]];
  const ring=hoop(scene,[0,0,.06],1.27,green);
  const stools=[-2.6,2.6];
  for(const x of stools){
    cylinder(fixed,blue,x,2.26,0,1.12,1.12,.32);
    for(const s of [-1,1])for(const t of [-1,1])box(fixed,wood,x+s*.61,1.05,t*.61,.21,2.1,.21);
  }
  let index=0,returning=false;
  pos.set(0,.03,5.61);yarn.position.set(0,.62,3.75);
  const v={x:0,z:0};
  return {
    get tip(){return returning?'Stai pe loc. Pisica îți aduce ghemul!':'Împinge ghemul cu Bubu până în cercul verde.'},
    hint:'Vino în spatele ghemului și mergi spre cerc.',
    update(dt,axis){
      const [x,z]=goals[index],p=yarn.position;
      ring.position.set(x,.04,z);
      c.score(index,goals.length);
      if(!returning){
        walk(c,axis,dt,5.45,6.25,6.22);
        const d=distance(pos,p.x,p.z);
        if(d<1.38){
          const dx=(p.x-pos.x)/Math.max(.001,d),dz=(p.z-pos.z)/Math.max(.001,d);
          const power=Math.max(0,axis.x*dx+axis.z*dz);
          v.x+=power*dt*33*dx;v.z+=power*dt*33*dz;
          pos.x=p.x-dx*1.38;pos.z=p.z-dz*1.38;
        }
        const ease=c.easy?14:1.55;
        const target=Math.atan2(x-p.x,z-p.z);
        const speed=Math.hypot(v.x,v.z),pull=Math.min(1,dt*ease);
        v.x+=(speed*Math.sin(target)-v.x)*pull;v.z+=(speed*Math.cos(target)-v.z)*pull;
        p.x+=dt*v.x;p.z+=dt*v.z;
        yarn.rotation.x+=dt*v.z*1.7;yarn.rotation.z-=dt*v.x*1.7;
        v.x*=Math.exp(-dt*1.95);v.z*=Math.exp(-dt*1.95);
        for(const u of stools){
          for(const [a,r] of [[pos,1.62],[p,1.49]]){
            if(distance(a,u,0)>=r)continue;
            const angle=Math.atan2(a.x-u,a.z);
            a.x=u+r*Math.sin(angle);a.z=r*Math.cos(angle);
            if(a===p){v.x+=Math.sin(angle)*2;v.z+=Math.cos(angle)*2}
          }
        }
        for(const k of ['x','z'])if(Math.abs(p[k])>5.9){p[k]=Math.sign(p[k])*5.9;v[k]*=-.62}
        if(c.easy&&d<2&&Math.hypot(axis.x,axis.z)>.1){
          // Round the stool before aiming for the outer goals.
          const clearance=p.z>-.6&&Math.abs(p.x)<1.55;
          const angle=Math.atan2(clearance?-p.x:x-p.x,clearance?-2-p.z:z-p.z);
          v.x=4.4*Math.sin(angle);v.z=4.4*Math.cos(angle);
        }
        if(c.easy&&d>2&&Math.hypot(axis.x,axis.z)>.1){
          pos.x+=(p.x-pos.x)*dt*5;pos.z+=(p.z-pos.z)*dt*5;
        }
        if(c.easy||c.idle<3)trail(c,p.x,p.z,x,z,1.34);
        else c.mark(x,1.4,z);
        if(distance(p,x,z)<(c.easy?2.45:1.42)){
          returning=true;v.x=v.z=0;c.bell(784,1047);
        }
      }
      const a=cat.position;
      const caught=returning&&distance(a,p.x,p.z)<1.15;
      const tx=caught?pos.x:p.x,tz=caught?pos.z:p.z;
      const angle=Math.atan2(tx-a.x,tz-a.z);
      cat.rotation.y=angle;
      const d=distance(a,tx,tz);
      if(d>(returning?.52:2.66)){
        const stride=dt*(returning?5.5:2.68);
        a.x+=Math.sin(angle)*stride;a.z+=Math.cos(angle)*stride;
        a.y=.045+.26*Math.abs(Math.sin(c.time*9));
      }
      separate(a,pos,2.12);
      if(caught){
        p.set(a.x+.78*Math.sin(angle),1.05,a.z+.78*Math.cos(angle));
        if(d<2.31){
          returning=false;index++;c.score(index,goals.length);
          if(index===goals.length)c.win();
          else{pos.set(0,.03,5.61);p.set(0,.62,3.75);a.set(-3,.03,3)}
        }
      }
      shade.position.set(p.x,.02,p.z);
    },
    view(){c.track(returning?cat.position:ring.position)}
  };
}
