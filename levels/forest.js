import {ball,box,cylinder,group,shadow,random} from '../shared/art.js';
import {presents} from './scene.js';
import {winter,fir,snow,bark} from './winter.js';

export const room={
  width:64,depth:62,start:[0,10],tree:[0,-8],maps:[],outside:true,
  fog:0x647db3,density:.017,jumpTip:'Sari pe buturugă!',
  presents:presents([
    [-2.86,3,'pe urmele din zăpadă'],[-24,-16,'la buștenii din stânga'],
    [5,-25,'dincolo de bradul cu stea'],[24,-8,'pe buturugă',1.44],
    [20,22,'lângă vulpiță'],[-22,23,'la iepuraș']
  ])
};

function animal(p,x,z,fox){
  const g=group(p,x,0,z);
  g.rotation.y=fox?-2.3:2.55;
  const fur=fox?0xdb5b1d:0xc2cbd9;
  shadow(g,0,0,0,4.3,4,.41);
  ball(g,fur,0,.92,0,.83,1.06,.98);
  ball(g,snow,0,.87,.49,.66,.76,.53);
  ball(g,fur,0,1.94,.26,1.07,.89,.88);
  for(const s of [-1,1]){
    if(fox)cylinder(g,fur,s*.67,2.71,.21,.03,.43,1.07,5).rotation.z=-s*.25;
    else{
      ball(g,fur,s*.51,3.32,.28,.29,1.02,.34).rotation.z=-s*.21;
      ball(g,0xd78e88,s*.51,3.38,.49,.19,.76,.18).rotation.z=-s*.21;
    }
    ball(g,snow,s*.26,1.76,.97,.45,.32,.27);
    ball(g,0x161b2e,s*.42,2.12,1.06,.118);
    ball(g,fur,s*.49,.22,.46,.39,.21,.52);
  }
  ball(g,0x261822,0,1.93,1.27,.14);
  if(fox){
    ball(g,fur,1,.65,-.67,1.22,.47,.54).rotation.z=.31;
    ball(g,snow,2.02,.97,-.67,.42,.33,.41);
  }else ball(g,snow,0,.77,-.94,.49);
}

export function buildRoom(scene){
  const {p,solid,finish}=winter(scene,room,true);
  // Only stage.finish creates a decorated tree. All others use snow layers.
  for(const s of [-1,1]){
    for(const [x,z,h] of [[8.9,-4,19],[15,5,21],[8,16,14],[18,26,16],
      [28,14,20],[24,3,14],[15,-14,22],[26,-24,18],[8,-20,16],
      [17,-26,13],[29,-12,13],[29,27,17],[2,26,14]]){
      if(s===-1&&x===2)continue;
      fir(p,x*s,z+(s<0?1.5:0),h,solid);
    }
  }
  const stump=group(p,24,0,-8);
  cylinder(stump,bark,0,.67,0,1.94,2.21,1.34);
  cylinder(stump,0xd29b62,0,1.37,0,1.96,1.96,.14);
  solid(24,-8,3.98,3.98,1.44);
  for(let i=0;i<3;i++){
    const y=i===2?2.16:.81,z=i===2?-20:-20.82+i*1.63;
    cylinder(p,bark,-24,y,z,.82,.82,8.61).rotation.z=Math.PI/2;
    for(const s of [-1,1])cylinder(p,0xe29d63,-24+4.33*s,y,z,.72,.72,.12).rotation.z=Math.PI/2;
  }
  box(p,snow,-24,2.91,-20,8.56,.36,1.35,.17);
  solid(-24,-20,8.6,3.3,3.09);
  for(let i=0;i<36;i++){
    const z=11-i*.88,x=2.1*Math.sin(z*.26)+.26*(i%2?1:-1);
    shadow(p,x,0,z,.47,.73,.32);
  }
  for(const [x,z,fox] of [[22,20,true],[-24,22,false]]){
    animal(p,x,z,fox);
    solid(x,z,2.1,2.1,3.1);
  }
  for(let i=0;i<32;i++){
    const a=2*Math.PI*i/32;
    fir(p,38*Math.cos(a),37*Math.sin(a),12+random()*11);
  }
  return finish();
}
