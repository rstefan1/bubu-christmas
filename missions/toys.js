import {wildlife} from '../shared/animals.js?v=20261219-5';
import * as T from '../vendor/three.module.min.js';
import {cloth,group,ball,box,cylinder,line,mesh,shadow,star,gold,batch,light,paint,mat} from '../shared/art.js?v=20261219-5';
import {world} from './core.js?v=20261219-5';

export const red=0xcf2433,blue=0x235794,green=0x197863,wood=0x894026,cream=0xffebc0,ink=0x241933;
export function prop(p,at,scale=1){
  const g=group(p);
  g.position.copy(world(at,.03));
  g.scale.setScalar(scale);
  return g;
}

export function followBack(g,player,y=1.28){
  g.position.set(0,y,-.28).applyQuaternion(player.quaternion).add(player.position);
  g.rotation.y=player.rotation.y;
}

export function animal(p,at,type){
  if(type!=='bear')return wildlife(p,type,...at);
  const g=prop(p,at),fur=mat(0xb46a3d,cloth);
  ball(g,fur,0,.61,-.14,.55,.68,.59);
  ball(g,cream,0,.57,.23,.37,.45,.26);
  ball(g,fur,0,1.31,.1,.69,.59,.56);
  for(const s of [-1,1]){
    ball(g,fur,.421*s,1.75,.08,.23,.23,.19);
    ball(g,0xe29d7d,.421*s,1.75,.205,.135,.145,.1);
    ball(g,cream,.17*s,1.22,.58,.21,.17,.14);
    ball(g,ink,.23*s,1.43,.625,.08);
    ball(g,0xffffff,.23*s-.021,1.46,.695,.018);
    ball(g,fur,.33*s,.15,.26,.23,.17,.29);
    ball(g,fur,.54*s,.76,.01,.17,.34,.19).rotation.z=s*.51;
  }
  ball(g,ink,0,1.29,.71,.09,.063,.071);
  batch(g);
  return g;
}

export function railway(p,at,single){
  const g=prop(p,at);
  for(let i=0;i<3;i++){
    if(single!==undefined&&i!==single)continue;
    const car=group(g,0,0,single===undefined?i*1.72:0);
    box(car,red,0,.28,0,.95,.18,1.62);
    box(car,[green,blue,0xee902d][i],0,.63,0,.82,.59,1.4,.09);
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        cylinder(car,ink,s*.46,.22,t*.49,.22,.22,.16).rotation.z=Math.PI/2;
        box(car,cream,s*.42,.69,t*.34,.04,.3,.43);
      }
    }
    if(!i){
      cylinder(car,ink,0,1,-.38,.22,.14,.56);
      box(car,ink,0,1.02,.37,1,.17,.82);
      ball(car,light(0xffdf8a),0,.7,-.73,.14);
    }
  }
  batch(g);
  return g;
}

export function arc(g,start,end,t,height){
  g.position.lerpVectors(start,end,t);
  g.position.y+=4*t*(1-t)*height;
}

export function bellModel(p,at,color){
  const g=prop(p,at);
  const profile=[[.74,.19],[.793,.24],[.742,.308],[.61,.39],[.494,.73],
    [.442,1.02],[.371,1.166],[.225,1.245],[0,1.26],[0,1.183],
    [.224,1.157],[.347,1.058],[.411,.719],[.54,.35],[.74,.19]];
  const enamel=typeof color==='number'?mat(color,null,.38):color;
  mesh(g,enamel,new T.LatheGeometry(profile.map(point=>new T.Vector2(...point)),32));
  for(const [y,r,t] of [[.228,.765,.044],[.373,.634,.022],[.975,.455,.024],[1.092,.418,.018]]){
    mesh(g,gold,new T.TorusGeometry(r,t,8,32),0,y,0).rotation.x=Math.PI/2;
  }
  mesh(g,gold,new T.TorusGeometry(.164,.052,9,24),0,1.378,0);
  cylinder(g,gold,0,.669,0,.035,.045,.926);
  ball(g,gold,0,.174,0,.152);
  shadow(g,0,0,0,3.21,3.21,.72);
  return g;
}

export function cookie(p,at,shape,icing,topping){
  const g=prop(p,at);
  const dough=0xbc6428;
  if(shape===0){
    star(g,dough,0,0,0,1.17);
    star(g,icing,0,0,.14,.97);
  }else if(shape===1){
    for(const [color,r,z] of [[dough,1.05,0],[icing,.86,.12]])
      cylinder(g,color,0,0,z,r,r,.14,28).rotation.x=Math.PI/2;
  }else{
    const heart=new T.Shape();
    heart.moveTo(0,.52);
    heart.bezierCurveTo(-.45,1.26,-1.11,.8,-1.02,.185);
    heart.bezierCurveTo(-.938,-.26,-.33,-.74,0,-1.026);
    heart.bezierCurveTo(.33,-.74,.938,-.26,1.02,.185);
    heart.bezierCurveTo(1.11,.8,.45,1.26,0,.52);
    for(const [color,r,z] of [[dough,1,0],[icing,.81,.132]]){
      const shape=new T.ExtrudeGeometry(heart,{depth:.101,bevelSegments:2,bevelSize:.034,bevelThickness:.033});
      mesh(g,color,shape,0,0,z).scale.set(r,r,1);
    }
  }
  if(topping)for(let i=0;i<9;i++){
    const a=2.4*i,r=Math.sqrt(i)*.21;
    ball(g,topping[i%topping.length],Math.cos(a)*r,Math.sin(a)*r,.265,.093);
  }
  batch(g);
  return g;
}

export function hoop(p,at,r,color){
  const g=prop(p,at);
  mesh(g,color,new T.TorusGeometry(r,.085,6,36)).rotation.x=Math.PI/2;
  return g;
}

export function northernLights(p){
  const g=group(p);
  for(let i=0;i<3;i++){
    const map=paint(512,128,c=>{
      const fade=c.createLinearGradient(0,0,0,128);
      const color=['88ffd7','859aff','d0a4ff'][i];
      for(const [t,a] of [[0,'00'],[.68,'45'],[.83,'aa'],[1,'00']])fade.addColorStop(t,'#'+color+a);
      c.fillStyle=fade;
      for(let x=0;x<512;x++){
        c.globalAlpha=.6+.4*Math.sin(x*11);
        c.fillRect(x,-25+16*Math.sin(x*.022+i),1,128);
      }
    });
    const m=new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
    mesh(g,m,new T.PlaneGeometry(125,29),0,25+i*4,-38-i*2).rotation.z=i*.13-.11;
  }
  return g;
}

export function fireworks(p){
  const points=new Float32Array(180*3),geometry=new T.BufferGeometry();
  const colors=[];
  for(let i=0;i<180;i++)colors.push(...new T.Color([0xffc457,0xff658c,0x68fdff][i%3]).toArray());
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const attr=new T.BufferAttribute(points,3);
  geometry.setAttribute('position',attr);
  const sparks=new T.Points(geometry,new T.PointsMaterial({vertexColors:true,size:.32}));
  sparks.frustumCulled=false;
  p.add(sparks);
  return t=>{
    sparks.visible=t!=null;
    if(!sparks.visible)return;
    for(let i=0;i<180;i++){
      const n=i%3,f=(t*.58+n/3)%1,r=Math.sin(f*2.35)*(7+i%4),a=i*2.4;
      attr.setXYZ(i,(n-1)*15+Math.cos(a)*r,18+n%2*4+Math.sin(a)*r-11*f*f,-20+Math.sin(i)*r*.58);
    }
    attr.needsUpdate=true;
  };
}
