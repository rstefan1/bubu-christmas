import {visibility} from '../shared/visibility.js?v=20261223-1';
import * as T from '../vendor/three.module.min.js';
import {box,group,mat,mesh,paint,random,shadow,detail,batch,batchGlows} from '../shared/art.js?v=20261223-1';
import {tree} from '../room/christmas.js?v=20261223-1';

export function print(p,map,x,y,z,w,h){
  return mesh(p,new T.MeshBasicMaterial({map}),new T.PlaneGeometry(w,h),x,y,z);
}

export function floor(p,material,x,z,w,d,y=0){
  const plane=mesh(p,material,new T.PlaneGeometry(w,d),x,y,z);
  plane.rotation.x=-Math.PI/2;
  return plane;
}

export function tiledFloor(p,room,a,b,grout,size){
  const tile=paint(512,512,c=>{
    c.fillStyle=grout;c.fillRect(0,0,512,512);
    for(let i=0;i<4;i++){
      const x=(i%2)*256,y=Math.floor(i/2)*256;
      c.fillStyle=i===1||i===2?b:a;
      c.fillRect(x+1,y+1,254,254);
      c.fillStyle='#ffffff39';
      c.fillRect(x+1,y+1,253,2);
      c.fillStyle='#00000009';
      for(let j=0;j<4400;j++)c.fillRect(x+random()*256,y+random()*256,2,2);
    }
  });
  tile.wrapS=tile.wrapT=T.RepeatWrapping;
  tile.repeat.set(room.width/size/2,room.depth/size/2);
  return floor(p,mat(0xffffff,tile,.1),0,0,room.width,room.depth);
}

export function walls(p,room,top,base,trim){
  const panels=[];
  const h=24;
  box(p,0xf6eede,0,h,0,room.width,.4,room.depth).name='ceiling';
  for(let i=0;i<4;i++){
    const side=i%2,w=side?room.depth:room.width;
    const axis=group(p);
    axis.rotation.y=i*Math.PI/2;
    const panel=group(axis,0,0,-(side?room.width:room.depth)/2);
    box(panel,top,0,h/2,-.18,w,h,.36);
    box(panel,base,0,2.4,.03,w,4.8,.1);
    for(const y of [.31,4.86,23.5])box(panel,trim,0,y,.09,w,y===.31?.62:.25,.3);
    panels.push(panel);
  }
  return panels;
}

export function windowPane(p,x,y,w,h,frame=0xffecd4){
  const sky=paint(512,512,c=>{
    const gradient=c.createLinearGradient(0,0,0,512);
    gradient.addColorStop(0,'#2b428b');gradient.addColorStop(1,'#ffb998');
    c.fillStyle=gradient;c.fillRect(0,0,512,512);
    for(let i=0;i<19;i++){
      const u=random()*512,v=120+random()*270;
      c.fillStyle=i<12?'#445387':'#20385a';
      for(let j=0;j<5;j++){
        c.beginPath();c.moveTo(u,v+j*52);c.lineTo(u-34-j*12,v+j*52+109);
        c.lineTo(u+34+j*12,v+j*52+109);c.fill();
      }
    }
    c.fillStyle='#e7f2ff';
    for(let i=0;i<250;i++)c.fillRect(random()*512,random()*512,3,3);
  });
  print(p,sky,x,y,.13,w,h);
  for(const s of [-1,0,1]){
    box(p,frame,x+s*w/2,y,.28,.24,h+.3,.3);
    box(p,frame,x,y+s*h/2,.27,w+.25,.26,.3);
  }
  box(p,frame,x,y-h/2,.43,w+.9,.3,1);
}

export function platform(p,solid,x,z,w,d,color,height=1.38){
  shadow(p,x,0,z,w*1.6,d*1.6);
  const step=group(p,x,0,z);
  step.userData.cover='platform';
  box(step,color,0,height/2,0,w,height,d,.12);
  box(step,0xffdaa1,0,height-.17,0,w+.06,.1,d+.06);
  solid(x,z,w,d,height);
}

// A level supplies the furniture, walkable bounds and collision volumes.
// Lights and batching are applied once after all static objects exist.
export function stage(scene,room){
  const p=group(scene),obstacles=[];
  function solid(x,z,w,d,h){
    obstacles.push({x,z,w:w/2,d:d/2,h});
  }
  function finish(animate=()=>{}){
    const [x,z]=room.tree;
    const height=room.treeHeight??1;
    const fir=tree(p,x,z);
    fir.userData.cover='foliage';
    fir.scale.y=height;
    solid(x,z,5.1,5.1,10*height);
    const cover=visibility(p);
    batchGlows(p,cover);
    batch(p,cover);
    p.traverse(o=>{
      if(!o.isMesh||o.material.transparent)return;
      o.receiveShadow=true;
      o.castShadow=o.name!=='ceiling';
    });
    const outside=room.outside;
    scene.add(new T.HemisphereLight(outside?0xc1dbff:0xfff3e9,outside?0xb5badd:0xe1b4a0,1.05));
    const key=new T.DirectionalLight(outside?0xb7d8ff:0xffebcc,.97);
    key.position.set(-7,24,-6);
    key.castShadow=detail>0;
    key.shadow.mapSize.setScalar(detail===2?1024:512);
    const span=Math.max(room.width,room.depth)*.56;
    Object.assign(key.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1,far:90});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias=.043;
    key.shadow.bias=-.0002;
    scene.add(key);
    const warm=new T.PointLight(0xffac41,42,16,1.67);
    warm.position.set(x-1,4,z+3.45);
    scene.add(warm);
    if(detail>0){
      const ambient=new T.PointLight(room.accent||0xffc284,90,25,1.68);
      ambient.position.set(room.start[0]-6,7,room.start[1]-9);
      scene.add(ambient);
    }
    return {obstacles,cover,animate};
  }
  return {p,solid,finish};
}
