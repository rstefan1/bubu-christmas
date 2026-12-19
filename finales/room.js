import {group,box,star,shadow,batch} from '../shared/art.js?v=20261219-6';
import {animal,blue,red,green,cream,wood,hoop} from '../missions/toys.js?v=20261219-6';
import {interior,walk,trail} from './world.js?v=20261219-6';

export const title='Salvează ursulețul';
export function create(c){
  const {fixed,scene,pos}=c;
  interior(c);
  const teddy=animal(scene,[0,-5.7],'bear');
  const bed=group(fixed,0,0,-6.8);
  box(bed,wood,0,2.61,0,12,.54,3.8,.22);
  box(bed,cream,0,3.17,0,12.25,.78,3.87,.34);
  box(bed,green,0,3.61,0,12.36,.41,3.61,.2);
  for(const s of [-1,1]){
    box(bed,wood,5.4*s,1.3,1.11,.63,2.6,.63);
    box(bed,cream,3*s,4.14,0,4,.86,2.49,.42);
    box(fixed,0xffdb94,1.25*s,.022,.73,.11,.025,11);
  }
  box(fixed,0x9b3444,0,.002,.73,3.05,.03,11);
  const colors=[red,blue,green,0x993780,0xf1781b];
  const blocks=colors.map((color,i)=>{
    const z=4.4-i*2.03,dir=i%2?-1:1;
    const g=group(scene,0,.84,z);
    box(g,color,0,0,0,1.57,1.62,1.57,.14);
    star(g,cream,0,0,.79,.51);
    // Each block slides sideways along its own row.
    box(g,cream,0,.82,0,.91,.05,.17);
    for(const s of [-1,1])box(g,cream,dir*.31,.82,s*.17,.49,.05,.16).rotation.y=dir*s*.8;
    shadow(g,0,-.806,0,2.98,2.98);
    batch(g);
    hoop(fixed,[dir*4.05,z,.05],.94,color);
    return {g,z,dir};
  });
  pos.set(-2.6,.032,5.8);
  let index=0;
  return {
    get tip(){
      const dir=blocks[index]?.dir>0?'dreapta':'stânga';
      return 'Împinge cubul spre '+dir+', până în cerc.';
    },
    hint:'Vino în spatele săgeții albe, apoi mergi spre cerc.',
    update(dt,axis){
      const {g,z,dir}=blocks[index];
      const x=g.position.x;
      walk(c,axis,dt,4.6,6.1,6.45);
      for(const block of blocks){
        const dx=pos.x-block.g.position.x,dz=pos.z-block.z;
        if(Math.abs(dx)>=1.37||Math.abs(dz)>=1.36)continue;
        if(block.g===g&&dx*dir<0&&Math.abs(dz)<(c.easy?1.35:1.04)&&axis.x*dir>.13){
          const push=Math.min(4.05-dir*x,dt*(c.easy?3.6:2.55)*Math.abs(axis.x));
          g.position.x+=dir*push;pos.x=g.position.x-dir*1.37;
          pos.z+=(z-pos.z)*dt*7;
        }else if(Math.abs(dx)>Math.abs(dz))pos.x=block.g.position.x+Math.sign(dx)*1.37;
        else pos.z=block.z+Math.sign(dz||1)*1.36;
      }
      const behind=x-dir*1.74;
      if(c.easy||c.idle<3)trail(c,behind,z,x+dir*.68,z,2.14);
      else c.mark(x,2.07,z);
      if(g.position.x*dir>=3.98){
        g.position.x=dir*4.05;
        index++;c.score(index,blocks.length);
        if(index===blocks.length){
          pos.z=-2.24;c.hero.rotation.y=Math.PI;
          c.win();
        }
      }
      teddy.position.y=.04+.09*Math.sin(c.time*3)**2;
      c.score(index,blocks.length);
    },
    view(){
      const block=blocks[index];
      c.track(block?{x:block.dir*4.05,z:block.z}:teddy.position,1.03);
    },
    finale(f){
      const t=Math.min(1,f*1.55);
      teddy.position.set(pos.x*t,.06+Math.abs(Math.sin(t*9.42))*.4,-5.7+t*1.72);
      teddy.rotation.x=t*.31;
      if(t===1)c.mark(pos.x,2.5,-2.61);
    }
  };
}
