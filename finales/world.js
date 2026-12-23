import * as T from '../vendor/three.module.min.js';
import {box,ball,paint,mesh,light,star} from '../shared/art.js?v=20261223-1';
import {fir,snow} from '../levels/winter.js?v=20261223-1';
import {cream,wood,green} from '../missions/toys.js?v=20261223-1';

export const clamp=T.MathUtils.clamp;
export const distance=(p,x,z)=>Math.hypot(p.x-x,p.z-z);
export function walk(c,axis,dt,speed,rx,rz){
  const len=Math.hypot(axis.x,axis.z);
  if(len<.08)return;
  const d=dt*speed/Math.max(1,len);
  c.pos.x=clamp(c.pos.x+d*axis.x,-rx,rx);
  c.pos.z=clamp(c.pos.z+d*axis.z,-rz,rz);
  c.hero.rotation.y=Math.atan2(axis.x,axis.z);
}
export function sign(p,text,x,y,z,w,h,color='#234166',flat=false){
  const map=paint(512,160,g=>{
    g.fillStyle=color;g.fillRect(0,0,512,160);
    g.strokeStyle='#ffda91';g.lineWidth=7;g.strokeRect(5,5,502,150);
    g.fillStyle='#fff5cd';g.textAlign='center';g.textBaseline='middle';
    g.font='bold 121px sans-serif';g.fillText(text,256,86,468);
  });
  const panel=mesh(p,new T.MeshBasicMaterial({map}),new T.PlaneGeometry(w,h),x,y,z);
  if(flat)panel.rotation.x=-Math.PI/2;
  return panel;
}
export function winter(c,r=14){
  const p=c.fixed;
  c.scene.fog=new T.FogExp2(0x91bde6,.013);
  c.scene.background=new T.Color(0x89b0df);
  box(p,snow,0,-.22,0,110,.44,110);
  for(let i=0;i<34;i++){
    const a=2.4*i,d=r+2+Math.sin(i*31)*1.8;
    fir(p,Math.sin(a)*d,Math.cos(a)*d,5+i%6);
  }
}
export function interior(c,kitchen=false){
  const p=c.fixed;
  box(p,kitchen?0x945736:0x824831,0,-.32,0,85,.5,46);
  if(kitchen){
    for(let i=-6;i<=6;i++)for(let j=-10;j<=10;j++)
      box(p,(i+j)%2?0xd58353:0xffe6b1,j*2.35,-.127,i*2.35,2.32,.25,2.32);
  }else for(let i=-16;i<=16;i++)for(let j=-3;j<=3;j++){
    const x=j*8+((i+16)%3-1)*2.7;
    box(p,[0xbc764b,0xc17b4a,0xd18d59][(i+j+30)%3],
      x,-.127,i*1.25,7.97,.25,1.226);
  }
  box(p,green,0,6,-9,50,12,.3);
  for(const y of [.5,6.2])box(p,wood,0,y,-8.7,50,.34,.45);
  for(let i=-3;i<=3;i++){
    const x=i*5.2;
    box(p,cream,x,3.6,-8.77,4.7,4.29,.19);
    for(const s of [-1,1])for(const t of [-1,1])
      box(p,0x244569,x+s*1.08,3.6+t*.96,-8.6,2.01,1.76,.18);
    star(p,light(0xffdf72),x,3.5,-8.38,.67);
  }
  for(let j=-13;j<=13;j++){
    const y=5.8-.51*Math.cos(j*.8);
    ball(p,light(j%2?0xffcb71:0xed6049),j,y,-8.12,.14);
  }
}
export function trail(c,x,z,u,v,y=.07){
  const t=(c.time*.68)%1;
  c.mark(x+(u-x)*t,y+.38*Math.sin(t*Math.PI),z+(v-z)*t);
}
