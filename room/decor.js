import {ball,box,cylinder,gold,group,glow,light,line,shadow,star} from '../shared/art.js?v=20261223-5';

export function fairyLights(parent,width){
  const lights=group(parent,0,9.7,.64);
  const points=[];
  const bulb=light(0xffedb5);
  for(let i=0;i<=48;i++){
    const x=(i/48-.5)*width;
    const y=-1.67*Math.abs(Math.sin(i*Math.PI/12));
    points.push([x,y,0]);
    ball(lights,bulb,x,y-.12,0,.071,.12,.071);
    glow(lights,x,y-.12,.06,.94,0xffac41,.71);
    if(i%12===6){
      cylinder(lights,gold,x,y-.54,0,.014,.014,.94,5);
      star(lights,gold,x,y-1.42,0,.62);
    }
  }
  line(lights,0x522714,points,.025,90);
}

export function train(parent,solid){
  const train=group(parent,-15.72,0,3.8);
  train.rotation.y=Math.PI/2;
  for(let i=0;i<3;i++){
    const car=group(train,(i-1)*3.1,0,0);
    solid(-15.72,3.8-(i-1)*3.1,1.8,2.95,1.52);
    shadow(car,0,0,0,4.7,2.9);
    box(car,0xba4226,0,.52,0,3,.26,1.53,.1);
    for(const s of [-1,1])for(const x of [-.85,.85]){
      cylinder(car,0x291e28,x,.43,.77*s,.423,.423,.22).rotation.x=Math.PI/2;
      cylinder(car,gold,x,.43,.9*s,.16,.16,.06).rotation.x=Math.PI/2;
    }
    if(i<2){
      box(car,i?0x11755d:0x3265aa,0,1.08,0,2.64,.86,1.35,.13);
      for(const x of [-.73,0,.73])box(car,0xf5bd6b,x,1.15,0,.44,.47,1.38,.08);
    }else{
      cylinder(car,0x197769,.44,1,0,.48,.48,1.83).rotation.z=Math.PI/2;
      cylinder(car,0x291e28,1,1.64,0,.25,.16,.67);
      cylinder(car,gold,1,1.96,0,.29,.29,.09);
      box(car,0xc33525,-.89,1.21,0,1.03,1.26,1.4,.09);
      box(car,0x243657,-.89,1.91,0,1.33,.23,1.64,.09);
      box(car,gold,-.89,1.42,0,.63,.54,1.42);
    }
  }
}
