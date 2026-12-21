import * as T from '../vendor/three.module.min.js';
import {ball,batch,box,cylinder,detail,gold,group,line,mat,mesh,shadow,star} from '../shared/art.js?v=20261221-1';

const icing=0xfff8de,berry=0xcd1530,pine=0x11684f;

function tea(tray){
  const cup=group(tray,.69,0,0);
  const glaze=mat(berry,null,.23);
  shadow(cup,0,0,0,.68,.68);
  cylinder(cup,icing,0,.045,0,.32,.24,.055,32);
  cylinder(cup,glaze,0,.31,0,.273,.205,.48,32);
  line(cup,glaze,[[.23,.47,0],[.4,.46,0],[.45,.32,0],[.37,.19,0],[.2,.19,0]],.045);
  mesh(cup,icing,new T.TorusGeometry(.267,.024,8,32),0,.55,0).rotation.x=Math.PI/2;
  cylinder(cup,mat(0x9f430a,null,.4),0,.552,0,.245,.245,.009,32);
  const lemon=group(cup,.08,.56,-.03);
  cylinder(lemon,0xffbd19,0,0,0,.122,.122,.012,20);
  cylinder(lemon,0xffeb83,0,.007,0,.098,.098,.01,20);
  for(let i=0;i<3;i++)box(lemon,icing,0,.013,0,.196,.004,.009).rotation.y=i*Math.PI/3;
  for(const s of [-1,1]){
    const motif=star(cup,icing,0,.32,s*.245,.113);
    motif.rotation.x=s*.14;
    if(s<0)motif.rotation.y=Math.PI;
    motif.scale.z=.16;
  }
  batch(cup);
  const steam=group(cup,0,.57,0);
  const mist=new T.MeshBasicMaterial({color:0xfff9ef,transparent:true,opacity:.46,depthWrite:false});
  for(const s of [-1,1]){
    line(steam,mist,[[s*.065,0,0],[s*.1,.14,0],[s*.05,.25,0],[s*.085,.36,0]],.014);
  }
  return {cup,steam};
}

function gingerbread(tray){
  const biscuit=group(tray,0,0,0);
  shadow(biscuit,0,0,0,.82,.83);
  cylinder(biscuit,pine,0,.049,0,.362,.28,.066,32);
  // Rest the decorated star against a small stack of biscuits.
  for(let i=0;i<3;i++)cylinder(biscuit,0xb85b20,0,.126+i*.088,.22,.21,.21,.082,20);
  const face=group(biscuit,0,.36,-.09);
  face.rotation.x=.56;
  star(face,0xb85b20,0,0,detail?-.01:-.049,.359).scale.z=1.35;
  const outline=[];
  for(let i=0;i<=10;i++){
    const a=i*Math.PI/5,r=i%2?.13:.278;
    outline.push([Math.sin(a)*r,Math.cos(a)*r,-.055]);
    if(i%2===0&&i<10)ball(face,icing,.19*Math.sin(a),.19*Math.cos(a),-.058,.026);
  }
  line(face,icing,outline,.016,80);
  for(const s of [-1,1])ball(face,pine,s*.055,.037,-.07,.037,.075,.025).rotation.z=-s*.85;
  ball(face,berry,0,-.023,-.082,.054);
  batch(biscuit);
  return biscuit;
}

function cozonac(tray){
  const loaf=group(tray,-.709,0,0);
  shadow(loaf,0,0,0,.82,1.08);
  const crust=mat(0xa84612,null,.08);
  const slice=new T.Shape();
  slice.moveTo(-.21,.04);
  slice.lineTo(.21,.04);
  slice.lineTo(.25,.32);
  slice.bezierCurveTo(.25,.56,-.25,.56,-.25,.32);
  slice.closePath();
  mesh(loaf,crust,new T.ExtrudeGeometry(slice,{depth:.69,bevelSize:.034,bevelThickness:.036,bevelSegments:3}),0,0,-.34);
  mesh(loaf,0xffcc76,new T.ShapeGeometry(slice),0,0,-.378).rotation.y=Math.PI;
  const swirl=[];
  for(let i=0;i<=48;i++){
    const a=i*.245,r=.014+.165*i/48;
    swirl.push([r*Math.cos(a),.252+r*Math.sin(a),-.38]);
  }
  line(loaf,0x63280f,swirl,.021,88);
  for(let i=0;i<6;i++){
    const s=i%2?1:-1,z=-.23+i*.105;
    ball(loaf,i%2?crust:0xc66018,.054*s,.426,z,.226,.138,.101).rotation.y=s*.44;
    for(let j=-1;j<=1;j++)ball(loaf,0xffdb94,.054*s+j*.094,.563-j*j*.015,z-s*j*.043,.033,.011,.016);
  }
  batch(loaf);
  return loaf;
}

export function marketTray(scene,wood){
  const tray=group(scene);
  box(tray,wood,0,.053,0,2.35,.106,1.25,.05);
  box(tray,icing,0,.113,0,2.21,.018,1.1);
  for(const s of [-1,1]){
    box(tray,wood,0,.149,s*.588,2.35,.128,.077,.034);
    box(tray,gold,0,.18,s*.627,2.28,.018,.009);
    box(tray,wood,s*1.135,.149,0,.08,.128,1.15,.034);
    line(tray,gold,[[s*1.13,.19,-.31],[s*1.25,.3,-.31],[s*1.27,.32,0],[s*1.25,.3,.31],[s*1.13,.19,.31]],.036);
    for(const z of [.43,.495])box(tray,berry,0,.124,s*z,2.2,.004,.025);
  }
  // Batch before adding the food so each purchase keeps its own visibility.
  batch(tray);
  const cloth=group(tray,0,.122,0);
  const {cup,steam}=tea(cloth);
  const items=[cup,gingerbread(cloth),cozonac(cloth)];
  return {tray,items,steam};
}
