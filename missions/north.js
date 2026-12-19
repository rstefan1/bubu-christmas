import {wildlife} from '../shared/animals.js?v=20261219-6';
import {group,ball,cylinder,box,gold,line,batch,shadow} from '../shared/art.js?v=20261219-6';
import {prop,red,ink,green,wood,cream} from './toys.js?v=20261219-6';

export function helper(p,at,santa=false){
  const g=prop(p,at,santa?1.52:.89);
  shadow(g,0,0,0,3.8,3.2,.89);
  const coat=santa?red:green;
  for(const s of [-1,1]){
    ball(g,ink,s*.37,.26,.18,.31,.26,.51);
    ball(g,coat,s*.81,1.49,0,.26,.59,.28).rotation.z=s*.48;
    ball(g,red,s*1.08,1.12,.06,.24);
  }
  ball(g,coat,0,1.24,0,.89,1.09,.77);
  cylinder(g,ink,0,1.15,0,.91,.9,.24);
  box(g,gold,0,1.16,.9,.4,.32,.052);
  ball(g,0xffcb98,0,2.58,0,.79,.78,.72);
  for(const s of [-1,1]){
    ball(g,ink,s*.26,2.68,.67,.085);
    ball(g,0xff8f72,s*.43,2.46,.63,.13,.087,.07);
    if(!santa)ball(g,0xffca94,s*.79,2.55,0,.27,.15,.13).rotation.z=s*.4;
  }
  if(santa)for(let i=-2;i<=2;i++)ball(g,cream,i*.24,1.99+i*i*.061,.62,.284,.45,.3);
  ball(g,0xffae85,0,2.49,.72,.155);
  line(g,ink,[[-.18,2.35,.86],[0,2.29,.89],[.18,2.35,.86]],.024);
  cylinder(g,coat,0,3.58,0,.04,.86,1.21);
  cylinder(g,cream,0,3.02,0,.88,.88,.19);
  ball(g,cream,0,4.19,0,.18);
  batch(g);
  return g;
}

export function reindeer(p,at){
  return wildlife(p,'reindeer',...at);
}

export function sleigh(p,at){
  const g=prop(p,at);
  box(g,red,0,.71,0,4.1,.71,6,.32);
  box(g,red,0,1.27,2.5,4.1,1.72,.51,.22);
  box(g,gold,0,2.09,2.5,4.13,.14,.53,.065);
  box(g,green,0,1.36,1.41,3.54,.59,1.56,.14);
  box(g,gold,0,1.625,1.41,3.57,.087,1.58);
  for(const s of [-1,1]){
    line(g,gold,[[s*1.63,.19,3],[s*1.63,.19,-2],[s*1.63,.45,-3.6],[s*1.63,1.34,-3.51]],.14);
    box(g,red,s*1.94,1.4,0,.37,1.15,5.52,.17);
    box(g,gold,s*1.94,2,0,.44,.17,5.6);
  }
  batch(g);
  return g;
}
