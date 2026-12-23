import * as T from '../vendor/three.module.min.js';
import {detail,ball,box,cylinder,group,glow,light,line,mat,mesh,paint,random,shadow,star,gold,batch,cloth} from '../shared/art.js?v=20261223-5';

const bulb=light(0xfff6bd);
// One spruce bough, from the trunk (left) to its tip. It is painted dark near
// the trunk and fresh at the tips, which gives the tree depth without lights.
const pine=paint(512,256,c=>{
  c.lineCap='round';
  const needle=(x,y,angle,length,t)=>{
    const tone=Math.max(0,t+(random()-.5)*.34);
    c.strokeStyle=`rgb(${12+62*tone*tone|0},${30+98*tone|0},${26+44*tone|0})`;
    c.lineWidth=2+random()*2;
    c.beginPath();c.moveTo(x,y);
    c.lineTo(x+Math.cos(angle)*length,y+Math.sin(angle)*length);
    c.stroke();
  };
  const twig=(x,y,angle,length,from,to)=>{
    for(let i=0;i<length*1.3;i++){
      const t=i/(length*1.3),u=x+Math.cos(angle)*length*t,v=y+Math.sin(angle)*length*t;
      const fresh=from+(to-from)*t;
      for(const s of [-1,1])needle(u,v,angle+s*(.5+random()*.5),(13+random()*13)*(1.15-t*.45),fresh);
    }
  };
  // The lower twigs come first, so the fresh ones cover them.
  for(let i=0;i<17;i++){
    const t=i/17,x=8+t*425,reach=(1-t*.72)*(118+random()*22);
    for(const s of [-1,1])twig(x,128,s*(1.08-t*.42+random()*.14),reach,t*.35,.3+t*.6);
  }
  twig(4,128,0,480,0,1);
});
const needles=mat(0xffffff,pine);
needles.alphaTest=.35;
needles.side=T.DoubleSide;
// Boughs show only their outer face. The far side of the tree is never drawn.
const boughs=mat(0xffffff,pine,0);
boughs.alphaTest=.35;
const twig=new T.PlaneGeometry(1,1);
const ornaments=[[5,3],[7,5],[10,7]].map(([w,h])=>new T.SphereGeometry(1,w,h));
const shade=mat(0x06170e,null,0);
const baubles=[[7,5],[12,8],[16,11]].map(([w,h])=>new T.SphereGeometry(1,w,h));
const spark=new T.SphereGeometry(1,4,2);
const red=mat(0xd40e19,null,.68),pearl=mat(0xf3dfc4,null,.8);

// Tiers of arched boughs, overlapping like shingles from the ground up.
const tiers=Array.from({length:12},(_,i)=>{
  const h=i/11,r=.58+3.2*(1-h)**.94;
  return {y:1.15+7.85*h**.95,r,drop:.72+r*.34,width:.72+r*.43,count:Math.ceil(5.4+r*2.4),turn:i*2.4};
});
function grow({y,r,drop,width,count,turn}){
  return Array.from({length:count},(_,k)=>({
    angle:turn+(k+random()*.35)*Math.PI*2/count,
    r:r*(.9+random()*.17),y:y+(random()-.5)*.2,drop,width
  }));
}
// A point on a bough: s runs from the trunk to the tip, u across it.
function onBough({angle,y,r,drop,width},s,u,lift=0){
  const out=r*(.12+.88*s),side=u*width*.46;
  return [Math.sin(angle)*out+Math.cos(angle)*side,
    y+drop*(1-s**1.4)-Math.abs(u)*width*.25+lift+.2*s**6,
    Math.cos(angle)*out-Math.sin(angle)*side];
}

function foliage(list){
  const position=[],normal=[],uv=[],index=[];
  const steps=[2,2,3][detail],n=new T.Vector3();
  for(const bough of list){
    const start=position.length/3;
    for(let i=0;i<=steps;i++){
      const s=i/steps;
      for(const u of [-1,0,1]){
        position.push(...onBough(bough,s,u));
        // Rounded normals make the flat boughs read as one soft volume.
        const a=bough.angle+u*.75;
        n.set(Math.sin(a),.1+.8*s,Math.cos(a)).normalize();
        normal.push(n.x,n.y,n.z);
        uv.push(s,u*.5+.5);
        if(i<steps&&u<1){
          const j=start+i*3+u+1;
          index.push(j,j+3,j+1,j+1,j+3,j+4);
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);
  return geo;
}

// Ornaments stay round when a tall room stretches the tree.
// Bubu can walk below the boughs. Only the trunk is solid.
export const trunk=.68;
export function tree(parent,x,z,withStar=true,height=1){
  const small=detail?ornaments[detail]:spark;
  const tree=group(parent,x,0,z);
  tree.scale.y=height;
  shadow(tree,0,0,0,10,10,.95).renderOrder=-3; // Before the fading trunk.
  cylinder(tree,0x522516,0,1.4,0,.24,trunk/2,2.8);
  cylinder(tree,shade,0,5.35,0,.04,2.15,7.7,[14,18,26][detail]);
  // Shorter boughs fill the gaps on the richer profiles.
  const outer=tiers.map(grow);
  const inner=detail?tiers.slice(0,-1).flatMap((t,i)=>grow({...t,
    y:t.y+.36,r:t.r*.84,width:t.width*.9,turn:t.turn+1.3+i})):[];
  mesh(tree,boughs,foliage([...inner,...outer.flat()]));
  let lamps=0,hung=0;
  outer.forEach((row,i)=>row.forEach((bough,k)=>{
    // Lights rest on the needles of every bough.
    for(let j=0;j<(k%4?1:2);j++){
      const s=j?.42:.55+.33*((k*.618+i*.37)%1);
      const [u,v,w]=onBough(bough,s,j?.3:0,.1);
      const bright=lamps++%2===0;
      if(detail||bright)ball(tree,bulb,u,v,w,.055,.064/height,.055,small);
      if(bright)glow(tree,u,v,w,.72,0xffa52f,.85);
    }
    // Baubles hang from the tips of two boughs in five.
    if(i>10||(k*2+i)%5>1)return;
    const size=(.16+random()*.07)*(1-i*.028);
    const [u,v,w]=onBough(bough,.93,0,-size*.9/height);
    const paint=[red,gold,pearl,red,gold][hung++%5];
    ball(tree,paint,u,v,w,size,size/height,size,baubles[detail]);
    if(detail)cylinder(tree,gold,u,v+size/height,w,.045,.045,.08/height,7);
  }));
  if(withStar)star(tree,light(0xffdb65),0,10.43,0,.81).scale.y/=height;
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
