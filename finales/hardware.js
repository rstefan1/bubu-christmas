import * as T from '../vendor/three.module.min.js';
import {batch,box,cylinder,group,mat,mesh,paint} from '../shared/art.js?v=20261223-1';
import {sign} from './world.js?v=20261223-1';

const boardY=-2.45;
const ink=0x142038,chip=0x283954,steel=0x9daec6,copper=0xf5af51,pcb=0x117464;

// Repeat a tile of etched traces and plated holes rather than building
// hundreds of individual wires under the components.
function circuitBoard(p){
  const map=paint(1024,1024,g=>{
    g.fillStyle='#073441';g.fillRect(0,0,1024,1024);
    for(let i=0;i<4;i++){
      g.save();
      g.translate(512,512);g.rotate(i*Math.PI/2);
      for(let j=0;j<20;j++){
        const x=14+j*25,y=65+(j%5)*11+Math.floor(j/5)*64;
        g.strokeStyle=j%5===0?'#ab8044':'#16717a';
        g.lineWidth=j%5===0?4:3;
        g.beginPath();g.moveTo(x,512);g.lineTo(x,y+128);
        g.lineTo(x-54,y+74);g.lineTo(x-54,y);g.stroke();
        g.fillStyle='#d5a257';
        g.beginPath();g.arc(x-54,y,7,0,Math.PI*2);g.fill();
        g.fillStyle='#072438';
        g.beginPath();g.arc(x-54,y,4,0,Math.PI*2);g.fill();
      }
      g.restore();
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(4,10);map.anisotropy=4;
  mesh(p,mat(0xffffff,map),new T.PlaneGeometry(48,120),0,boardY,-40).rotation.x=-Math.PI/2;
}

function pins(p,w,d,y,count){
  for(let side=0;side<4;side++){
    const row=group(p);
    row.rotation.y=side*Math.PI/2;
    const length=side%2?d:w,z=(side%2?w:d)/2;
    for(let i=0;i<count;i++){
      const x=((i+.5)/count-.5)*(length-.18);
      box(row,copper,x,y,z+.09,.12,.08,.23);
      box(row,copper,x,y-.12,z+.19,.12,.28,.08);
    }
  }
}

export function platform(p,{x,y,z},i,rim){
  const socket=group(p,x,y,z),height=y-boardY;
  box(socket,ink,0,-height/2-.49,0,2.7,height-.98,2.45);
  box(socket,pcb,0,-.96,0,3.54,.18,3.3);
  pins(socket,3.1,2.86,-.63,9);
  box(socket,ink,0,-.56,0,3.12,.6,2.88,.16);
  box(socket,rim,0,-.26,0,3.16,.13,2.94);
  box(socket,0x275196,0,-.12,0,3.08,.24,2.86,.11);
  if(i===0)sign(socket,'START',0,.016,.98,2.2,.65,'#1b3970',true);
  else sign(socket,String(i),0,.016,0,2.55,1.45,'#1b3970',true);
}

function processor(p){
  box(p,ink,0,.37,0,4.35,.74,4.35,.19);
  box(p,steel,0,.77,0,4.17,.16,4.17);
  box(p,pcb,0,.92,0,3.91,.18,3.91);
  pins(p,3.2,3.2,1.24,12);
  box(p,chip,0,1.21,0,3.2,.36,3.2,.14);
  box(p,steel,0,1.48,0,2.9,.26,2.9,.12);
  sign(p,'CPU',0,1.62,0,2.18,.88,'#314361',true);
  for(let j=0;j<3;j++)box(p,chip,0,1.62,.68+j*.14,1.7-j*.25,.02,.055);
  box(p,copper,-1,1.62,-1,.27,.03,.27).rotation.y=Math.PI/4;
}

function memory(p){
  p.rotation.y=.35;
  for(const z of [-.8,.8]){
    const stick=group(p,0,0,z);
    box(stick,ink,0,.25,0,5.6,.5,.5);
    box(stick,pcb,0,1.36,0,5.16,2,.19);
    for(let i=-12;i<=12;i++){
      if(i!==-2)box(stick,copper,i*.2,.61,.11,.14,.32,.05);
    }
    for(let i=-3;i<=3;i++){
      box(stick,ink,i*.69,1.42,.16,.58,1.02,.16);
      box(stick,steel,i*.69,1.74,.25,.32,.04,.02);
    }
    for(const s of [-1,1])box(stick,steel,s*2.7,.51,0,.25,1.02,.57,.1);
    sign(stick,'RAM',0,2.14,.11,1.23,.41,'#164c50');
  }
}

function cooler(p,scene,ring){
  box(p,chip,0,.18,0,4.08,.36,4.08);
  for(let i=-8;i<=8;i++)box(p,steel,i*.23,.87,0,.1,1.12,3.79);
  box(p,ink,0,1.57,0,4.24,.4,4.24,.19);
  cylinder(p,chip,0,1.81,0,2.05,2.05,.17,48);
  cylinder(p,ink,0,1.91,0,1.87,1.87,.08,48);
  mesh(p,ring,new T.TorusGeometry(1.95,.067,6,56),0,2,0).rotation.x=Math.PI/2;
  for(const x of [-1.82,1.82])for(const z of [-1.82,1.82]){
    cylinder(p,steel,x,1.8,z,.14,.14,.08,10);
    box(p,ink,x,1.85,z,.19,.02,.05).rotation.y=.65;
  }

  // Keep the moving blades out of the static motherboard batch.
  const rotor=group(scene,p.position.x,boardY+2.06,p.position.z);
  const blade=new T.Shape();
  blade.moveTo(.3,-.08);
  blade.quadraticCurveTo(.84,-.64,1.65,-.51);
  blade.quadraticCurveTo(1.81,-.15,1.72,.34);
  blade.quadraticCurveTo(1.14,-.05,.3,.16);
  blade.closePath();
  const geometry=new T.ExtrudeGeometry(blade,{depth:.07,curveSegments:7,bevelEnabled:false});
  for(let i=0;i<9;i++){
    const mount=group(rotor);
    mount.rotation.y=i*Math.PI*2/9;
    mesh(mount,0x5777a3,geometry).rotation.x=-1.38;
  }
  batch(rotor);
  cylinder(p,chip,0,2.12,0,.57,.63,.36,32);
  cylinder(p,ring,0,2.31,0,.45,.45,.05,32);
  cylinder(p,steel,0,2.36,0,.33,.36,.07,32);
  return rotor;
}

function capacitors(p){
  for(let i=-1;i<=1;i++){
    const h=i===0?1.54:1.26,x=i*1.13;
    cylinder(p,ink,x,h/2,0,.49,.49,h);
    cylinder(p,copper,x,h-.22,0,.5,.5,.09);
    cylinder(p,steel,x,h,0,.45,.45,.09);
    for(const angle of [0,Math.PI/2])box(p,chip,x,h+.05,0,.61,.02,.043).rotation.y=angle;
  }
}

function usbPorts(p){
  for(const x of [-3.35,0,3.35]){
    box(p,steel,x,1.36,0,3,2.72,3.4,.15);
    for(const y of [.76,1.96]){
      box(p,ink,x,y,1.71,2.57,.96,.04);
      box(p,0x2175cf,x,y+.15,1.82,2.14,.28,.37);
      for(const pin of [-.75,-.25,.25,.75])box(p,copper,x+pin,y-.01,1.83,.21,.05,.29);
    }
    for(const dx of [-.54,.54])box(p,chip,x+dx,2.73,.8,.42,.02,.69);
  }
}

export function motherboard({fixed,scene},keys,neon,purple){
  scene.fog=new T.Fog(0x16143e,28,49);
  circuitBoard(fixed);
  usbPorts(group(fixed,0,boardY,keys[keys.length-1].z-7.5));
  const fans=[];
  // Place parts alongside each pair of landing pads, including the turns.
  for(let i=0;i<keys.length;i+=2){
    const a=keys[i],b=keys[i+1]??a,z=a.z+(keys[1].z-keys[0].z)/2;
    for(const side of [-1,1]){
      const edge=side<0?Math.min(a.x,b.x):Math.max(a.x,b.x);
      const kind=(i/2+(side<0?0:1))%3;
      const x=edge+side*(kind===2?5.12:4.65);
      const part=group(fixed,x,boardY,z);
      if(kind===0)fans.push(cooler(part,scene,side<0?neon:purple));
      if(kind===1)processor(part);
      if(kind===2)memory(part);
      capacitors(group(fixed,x,boardY,z+3.36));
    }
  }
  return time=>{
    for(const rotor of fans)rotor.rotation.y=time*2.4;
  };
}
