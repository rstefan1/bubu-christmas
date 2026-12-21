import * as T from '../vendor/three.module.min.js';
import {detail,ball,box,cylinder,group,glow,light,line,mat,mesh,paint,random,shadow,star,gold,batch,cloth} from '../shared/art.js?v=20261221-1';

const bulb=light(0xfff6bd);
const pine=paint(512,256,c=>{
  for(let i=0;i<80;i++){
    const x=random()*420,y=128;
    const dx=Math.min(504-x,70+random()*110),dy=(random()-.5)*(250-x*.38);
    c.strokeStyle='#255834';
    c.lineWidth=4;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();
    for(let j=0;j<90;j++){
      const t=random(),u=x+dx*t,v=y+dy*t;
      c.lineWidth=1+random()*2;
      c.strokeStyle=['#235c33','#163d2c','#458047','#4c8c59','#102e25'][j%5];
      c.beginPath();c.moveTo(u,v);
      c.lineTo(u+22+random()*12,v+dy*.14+(random()-.5)*46);
      c.stroke();
    }
  }
});
const needles=mat(0xffffff,pine);
needles.alphaTest=.35;
needles.side=T.DoubleSide;
const twig=new T.PlaneGeometry(1,1);
const ornaments=[[5,3],[7,5],[10,7]].map(([w,h])=>new T.SphereGeometry(1,w,h));
const red=mat(0xd40e19,null,.68);

export function tree(parent,x,z,withStar=true){
  const small=ornaments[detail];
  const tree=group(parent,x,0,z);
  shadow(tree,0,0,0,10,10,.95);
  cylinder(tree,0x522516,0,2,0,.24,.31,4);
  cylinder(tree,0x0a301e,0,5.55,0,.04,2.77,8.5,26);
  for(let i=0;i<530;i++){
    const t=i/530,a=i*2.4,r=3.45*Math.sqrt(1-t);
    const branch=group(tree);
    branch.rotation.y=a;
    const len=r*(.86+random()*.2);
    const y=1.48+8.28*(1-Math.sqrt(1-t))+.27*random();
    for(let j=0;j<3;j++){
      const angle=-.2+random()*.48+1/(r+.6)*.52;
      if(j>detail)continue;
      const leaf=mesh(branch,needles,twig,len*.65,y,0);
      leaf.scale.set(len*.8+.38,.65+r*.23,1);
      leaf.rotation.order='ZYX';
      leaf.rotation.z=angle;
      leaf.rotation.x=j*1.04;
    }
  }
  const wire=[];
  for(let i=0;i<190;i++){
    const t=i/190,a=t*Math.PI*15,r=3.73*(1-t)+.25;
    const y=1.88+t*8.01+.17*Math.sin(a*3);
    const x=Math.sin(a)*r,z=Math.cos(a)*r;
    wire.push([x,y,z]);
    if(detail || i%3===0)ball(tree,bulb,x,y,z,.061,.071,.061,small);
    if(i%3===0) glow(tree,x,y,z,.83,0xffae37,.9);
    if(i%3===1 && i<171){
      const size=.13+random()*.14;
      ball(tree,i%2?red:gold,x,y-.34,z,size,size,size,small);
      if(detail)cylinder(tree,gold,x,y-.34+size,z,.05,.05,.09,7);
      if(detail)ball(tree,bulb,x+size*.22,y-.34+size*.55,z+size*.8,.031,.031,.031,small);
    }
  }
  line(tree,0x866024,wire,.019,380);
  if(withStar)star(tree,light(0xffdb65),0,10.43,0,.81);
  if(withStar)glow(tree,0,10.42,.16,3.8,0xffb52c,.87);
  return tree;
}

export function garland(parent,x,y,z,width){
  const small=ornaments[detail];
  for(let i=0;i<=60;i++){
    const t=i/60;
    const u=x+(t-.5)*width,v=y-Math.abs(Math.sin(t*Math.PI*2))*.61;
    for(let j=0;j<4;j++){
      const angle=random()*Math.PI, pitch=random();
      if(j>detail+1)continue;
      const branch=mesh(parent,needles,twig,u,v,z);
      branch.scale.set(1.38,.63,1);
      branch.rotation.z=angle;
      branch.rotation.x=pitch;
    }
    if(i%3===0){
      ball(parent,bulb,u,v,z+.26,.069,.069,.069,small);
      glow(parent,u,v,z+.3,.83);
    }else if(i%5===1) ball(parent,i%2?red:gold,u,v-.17,z+.24,.15,.15,.15,small);
  }
}

export function present(parent,color,ribbon){
  const root=group(parent);
  const paper=mat(color,cloth,.12), silk=ribbon?mat(ribbon,null,.5):gold;
  box(root,paper,0,.386,0,.91,.77,.91,.044);
  box(root,paper,0,.796,0,.979,.18,.979,.035);
  for(let i=0;i<2;i++){
    const band=group(root);
    band.rotation.y=i*Math.PI/2;
    box(band,silk,0,.39,0,.16,.78,.924);
    box(band,silk,0,.796,0,.17,.193,.986);
    for(const s of [-1,1]){
      const loop=mesh(band,silk,new T.TorusGeometry(.141,.039,[3,4,6][detail],[9,14,20][detail]),s*.148,1,0);
      loop.rotation.z=s*.48;
      loop.scale.set(1.2,.51,1.15);
    }
  }
  ball(root,silk,0,.98,0,.116);
  batch(root);
  return root;
}
