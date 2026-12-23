import * as T from '../vendor/three.module.min.js';
import {ball,box,cylinder,group,mat,mesh,paint,random,shadow,detail,fade} from '../shared/art.js?v=20261223-5';
import {floor,stage} from './scene.js?v=20261223-5';

export const snow=0xeaf7ff, bark=0x5b3327;
const pine=0x164044;

function sky(p,night){
  const map=paint(64,512,c=>{
    const g=c.createLinearGradient(0,0,0,512);
    g.addColorStop(0,'#051134');
    g.addColorStop(.31,night?'#122458':'#366ebe');
    g.addColorStop(.44,night?'#354e94':'#ffa487');
    g.addColorStop(.51,night?'#90baf7':'#ffe6af');
    g.addColorStop(1,'#fafcff');
    c.fillStyle=g;c.fillRect(0,0,64,512);
  });
  const material=new T.MeshBasicMaterial({map,side:T.BackSide,fog:false});
  mesh(p,material,new T.SphereGeometry(102,36,32)).name='ceiling';
  const moon=new T.MeshBasicMaterial({color:0xfff8d7,fog:false});
  ball(p,moon,-22,19,-68,4.1);
  for(let i=0;i<34;i++){
    const a=2*Math.PI*i/34,r=63+random()*11,h=11+random()*15;
    const g=group(p,Math.sin(a)*r,-6,Math.cos(a)*r);
    const m=i%2?0x4863a2:0x7087b9;
    cylinder(g,m,0,h/2,0,0,16,h,7);
    cylinder(g,snow,0,h*.86,0,0,4.92,h*.3,7);
  }
}

function snowfall(scene,room){
  const count=[280,630,1180][detail];
  const positions=new Float32Array(count*3);
  const base=Float32Array.from(positions,()=>random());
  const geometry=new T.BufferGeometry();
  const attr=new T.BufferAttribute(positions,3);
  geometry.setAttribute('position',attr);
  const flakes=new T.Points(geometry,new T.PointsMaterial({
    color:0xffffff,map:fade,size:.165,opacity:.87,transparent:true,depthWrite:false
  }));
  flakes.frustumCulled=false;
  scene.add(flakes);
  return t=>{
    for(let i=0;i<positions.length;i+=3){
      positions[i]=(base[i]-.5)*room.width+Math.sin(t+base[i+1]*44)*.81;
      positions[i+1]=20-(base[i+1]*20+t*(.92+base[i]))%20;
      positions[i+2]=(base[i+2]-.5)*room.depth+Math.sin(t*.63+base[i]*27);
    }
    attr.needsUpdate=true;
  };
}

// Bubu can walk below the boughs. Only the trunk is solid.
export function fir(p,x,z,h,solid){
  const g=group(p,x,0,z);
  const r=h*.215;
  cylinder(g,bark,0,h*.33,0,r*.075,r*.158,h*.66,8);
  const count=solid?5:3;
  const n=solid?[10,16,22][detail]:8;
  for(let i=0;i<count;i++){
    const y=h*(.18+i*(.56/(count-1))),w=r*(1-.59*i/(count-1));
    const height=h*(i===count-1?.26:.37);
    for(const layer of [0,1]){
      const cone=cylinder(g,layer?snow:pine,0,y+height/2+layer*.12*height,0,0,w*(1-layer*.039),height,n);
      const pos=cone.geometry.attributes.position;
      for(let j=0;j<pos.count;j++){
        const angle=Math.atan2(pos.getX(j),pos.getZ(j));
        if(pos.getY(j)<0)pos.setY(j,pos.getY(j)+Math.cos(angle*n*.5+i)*height*.055);
      }
      cone.geometry.computeVertexNormals();
      cone.rotation.y=i*.72;
    }
  }
  if(solid){
    g.userData.cover='foliage';
    solid(x,z,r*.316,r*.316,h);
    // Drawn before the trunk, which would mask it while fading near the camera.
    shadow(g,0,0,0,r*3.5,r*3.5,.51).renderOrder=-3;
  }
}

export function winter(scene,room,night){
  const {p,solid,finish}=stage(scene,room);
  sky(p,night);
  const ground=paint(512,512,c=>{
    c.fillStyle='#e7f2ff';c.fillRect(0,0,512,512);
    for(let i=0;i<20000;i++){
      c.fillStyle=i%2?'#ffffff90':'#6b93c12a';
      c.fillRect(random()*512,random()*512,2,2);
    }
  });
  ground.wrapS=ground.wrapT=T.RepeatWrapping;
  ground.repeat.set(28,28);
  floor(p,mat(0xffffff,ground,.04),0,0,150,150);
  for(let i=0;i<52;i++){
    const a=i/52*Math.PI*2,r=46+random()*10;
    fir(p,Math.sin(a)*r,Math.cos(a)*r,9+random()*17);
  }
  for(const s of [-1,1])for(let i=-1;i<=1.01;i+=.12){
    const y=.44+random()*.69;
    ball(p,snow,i*room.width/2,0,s*(room.depth/2+.92),3.29,y,1.71);
    ball(p,snow,s*(room.width/2+.92),0,i*room.depth/2,1.71,y,3.29);
  }
  return {p,solid,finish:()=>finish(snowfall(scene,room))};
}

export function sled(p,solid,x,z){
  const g=group(p,x,0,z);
  solid(x,z,5.6,2.7,1.43);
  shadow(g,0,0,0,8,4,.59);
  for(const s of [-1,1]){
    box(g,0xb92821,0,.17,s*1.13,6.2,.31,.23,.11);
    for(const u of [-2,2])box(g,0xb92821,u,.71,s*1.13,.22,1.25,.25);
    box(g,0xb92821,3.16,.54,s*1.13,.31,1.2,.23,.11).rotation.z=-.42;
  }
  for(let i=-2;i<=2;i++)box(g,0xc3783d,0,1.3,i*.55,5.6,.26,.49,.08);
}
