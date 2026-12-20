import {wildlife} from '../shared/animals.js?v=20261219-6';
import {ball,box,cylinder,group,shadow,random} from '../shared/art.js?v=20261219-6';
import {winter,fir,snow,bark} from './winter.js?v=20261220-4';

export const room={
  width:64,depth:62,start:[-6.6,6],tree:[0,-8],maps:[],outside:true,
  fox:[22,20],rabbit:[-24,22],owl:[24,-8],
  fog:0x647db3,density:.017,
};

export function buildRoom(scene){
  const {p,solid,finish}=winter(scene,room,true);
  // Only stage.finish creates a decorated tree. All others use snow layers.
  for(const s of [-1,1]){
    for(const [x,z,h] of [[8.9,-4,19],[15,5,21],[8,16,14],[18,26,16],
      [28,14,20],[24,3,14],[15,-14,22],[26,-24,18],[8,-20,16],
      [17,-26,13],[29,-12,13],[29,27,17],[5,29,14]]){
      if(s===-1&&z===29)continue;
      fir(p,x*s,z+(s<0?1.5:0),h,solid);
    }
  }
  const stump=group(p,room.owl[0],0,room.owl[1]);
  stump.userData.cover='platform';
  cylinder(stump,bark,0,.67,0,1.94,2.21,1.34);
  cylinder(stump,0xd29b62,0,1.37,0,1.96,1.96,.14);
  solid(...room.owl,3.98,3.98,1.44);
  for(let i=0;i<3;i++){
    const y=i===2?2.16:.81,z=i===2?-20:-20.82+i*1.63;
    cylinder(p,bark,-24,y,z,.82,.82,8.61).rotation.z=Math.PI/2;
    for(const s of [-1,1])cylinder(p,0xe29d63,-24+4.33*s,y,z,.72,.72,.12).rotation.z=Math.PI/2;
  }
  box(p,snow,-24,2.91,-20,8.56,.36,1.35,.17);
  solid(-24,-20,8.6,3.3,3.09);
  for(const [x,z,fox] of [[...room.fox,true],[...room.rabbit,false]]){
    const animal=wildlife(p,fox?'fox':'rabbit',x,z,1.25);
    animal.userData.cover='subject';
    animal.rotation.y=fox?-2.3:2.55;
    solid(x,z,2.98,2.98,3.8);
  }
  for(let i=0;i<32;i++){
    const a=2*Math.PI*i/32;
    fir(p,38*Math.cos(a),37*Math.sin(a),12+random()*11);
  }
  return finish();
}
