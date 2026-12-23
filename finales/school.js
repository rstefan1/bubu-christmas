import {group,box,ball,cylinder,star,light,shadow,mat} from '../shared/art.js?v=20261223-3';
import {blue,red,cream,hoop} from '../missions/toys.js?v=20261223-3';
import {winter,sign,clamp,distance} from './world.js?v=20261223-3';

export const title='Patinoarul fermecat';
export function create(c){
  const {pos,scene,fixed}=c;
  winter(c,16);
  box(fixed,0xcc7045,0,4,-12,21,8,4);
  box(fixed,cream,0,8,-12,22,.55,4.8);
  sign(fixed,'ȘCOALA',0,4,-9.9,6.2,1.7);
  const window=light(0xffe682);
  for(const x of [-9,-6,-3,0,3,6,9])box(fixed,window,x,6.38,-9.87,1.83,1.74,.1);
  cylinder(fixed,mat(0x7dbad9,null,.48),0,.02,0,8.55,8.55,.18,56);
  for(let i=0;i<46;i++){
    const g=group(fixed);
    g.rotation.y=i*Math.PI/23;
    box(g,i%2?red:blue,0,.4,-8.51,1.14,.8,.21);
    box(g,cream,0,.84,-8.51,1.17,.12,.22);
  }
  const bright=light(0xffe581),ice=light(0xc8faff);
  const route=Array.from({length:11},(_,i)=>{
    const r=i%2?2.84:6.84,a=i*Math.PI/5;
    return {x:r*Math.sin(a),z:-r*Math.cos(a)};
  });
  const segments=route.slice(1).map(({x,z},i)=>{
    const a=route[i],d=distance(a,x,z);
    const segment=box(scene,ice,(x+a.x)/2,.144,(z+a.z)/2,.17,.04,d);
    segment.rotation.y=Math.atan2(x-a.x,z-a.z);
    ball(fixed,cream,x,.16,z,.24);
    return segment;
  });
  const target=hoop(scene,[0,0,.18],1.09,bright);
  const marks=Array.from({length:47},()=>ball(scene,ice,0,.19,0,.093,.028,.093));
  let vx=0,vz=0,index=0,cursor=0;
  pos.set(0,.15,0);
  return {
    floor:.17,
    tip:'Patinează spre steluță și unește punctele.',
    hint:'Lasă maneta sau tastele ca să încetinești.',
    update(dt,axis){
      const next=route[index],speed=c.easy?4.3:5.82;
      const friction=Math.exp(-dt*(c.easy?7.2:2.48));
      vx=friction*vx+(1-friction)*axis.x*speed;
      vz=friction*vz+(1-friction)*axis.z*speed;
      pos.x+=dt*vx;pos.z+=dt*vz;
      const d=Math.hypot(pos.x,pos.z);
      if(d>7.72){pos.x*=7.72/d;pos.z*=7.72/d}
      if(Math.hypot(vx,vz)>.14){
        c.hero.rotation.y=Math.atan2(vx,vz);
        const last=marks[cursor];
        if(distance(last.position,pos.x,pos.z)>.22){
          cursor=(cursor+1)%marks.length;marks[cursor].position.set(pos.x,.19,pos.z);
        }
      }
      target.position.set(next.x,.19,next.z);
      c.mark(next.x,.92,next.z);
      if(distance(pos,next.x,next.z)<(c.easy?1.8:1.16)){
        if(index>0){
          segments[index-1].material=bright;
          segments[index-1].scale.x=.36;
        }
        index++;
        if(index===route.length)c.win();
      }
      c.score(index,route.length);
    },
    view(){
      if(c.done)c.view(0,0,-.67,18,21,1.17);
      else c.track(target.position,1.17);
    },
    finale(f){c.hero.rotation.y=f*12.566;c.mark(0,1.3,0)}
  };
}
