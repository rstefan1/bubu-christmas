import * as T from '../vendor/three.module.min.js';
import {detail,mesh} from './art.js?v=20261219-5';

// Precompute light density once around the full horizon. Periodic harmonics
// close the seam and the glow fades before the pole and horizon.
export function northernLights(parent){
  const width=detail?2048:1024,height=width/4;
  const pixels=new Uint8ClampedArray(width*height*4);
  const sin=Math.sin;
  const gaussian=x=>Math.exp(-x*x);
  for(let x=0;x<width;x++){
    const a=2*Math.PI*x/width;
    const wave=a+.093*sin(5*a+.6)+.041*sin(13*a);
    const base=.29+.072*sin(4*wave+.2)+.052*sin(7*wave)+.013*sin(23*a);
    const crest=.35+.097*sin(3*wave+.7)+.043*sin(11*wave);
    const folds=.69+.22*sin(9*wave)+.05*sin(41*wave)+.027*sin(76*a)+.016*sin(149*a);
    const span=.174+.043*sin(6*wave)+.017*sin(28*a);
    const strength=.76+.17*sin(3*a+.8)+.07*sin(8*a);
    for(let y=0;y<height;y++){
      const v=y/height,d=v-base,h=v-crest;
      const veil=folds*gaussian(d/(d<0?.035:span));
      const edge=folds*gaussian((d-.016)/.036);
      const upper=folds*gaussian((d-.154)/.119);
      const distant=.41*gaussian(h/(h<0?.055:.213));
      const haze=gaussian((v-.36)/.268);
      const i=4*(y*width+x);
      pixels[i]=17+44*edge+93*upper+27*distant;
      pixels[i+1]=39+153*veil+77*edge+71*distant;
      pixels[i+2]=92+54*veil+48*edge+120*upper+91*distant;
      pixels[i+3]=255*Math.min(1,v*6)*strength*Math.min(1,.38*haze+veil+.8*distant+.45*upper);
    }
  }
  const map=new T.DataTexture(new Uint8Array(pixels.buffer),width,height);
  map.wrapS=T.RepeatWrapping;
  map.magFilter=map.minFilter=T.LinearFilter;
  map.colorSpace=T.SRGBColorSpace;
  map.needsUpdate=true;
  const material=new T.MeshBasicMaterial({
    map,side:T.BackSide,transparent:true,depthWrite:false,fog:false
  });
  const dome=mesh(parent,material,new T.SphereGeometry(95,72,32,0,Math.PI*2,0,Math.PI/2));
  dome.renderOrder=-5;
  return (visible,time)=>{
    dome.visible=visible;
    if(!visible)return;
    map.offset.x=.018*sin(time*.16);
    dome.scale.y=.94+.055*sin(time*.24);
    dome.rotation.z=.034*sin(time*.17);
    material.opacity=.91+.08*sin(time*.41);
  };
}
