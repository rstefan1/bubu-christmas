import * as T from '../vendor/three.module.min.js';
import {mesh,glow} from '../shared/art.js?v=20261219-5';

// Rising layers of value noise bend the hotter cores inside the flame.
export function createFire(parent){
  const material=new T.ShaderMaterial({
    uniforms:{time:{value:0}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    vertexShader:`
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float time;
      varying vec2 coord;
      float hash(vec2 p){
        vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        vec2 p=coord*vec2(9.,4.)-vec2(0.,time*3.);
        p.x+=noise(p*.76)*1.62;
        float n=noise(p)*.58+noise(p*2.35)*.27+noise(p*4.4)*.1+noise(p*9.)*.05;
        float edge=abs(coord.x-.5)*2.;
        float flame=n-coord.y*.93+.09-pow(edge,4.)*.88;
        vec3 rgb=vec3(1.,.16,.009)*smoothstep(-.17,.085,flame)
                +vec3(.2,.62,.06)*smoothstep(.05,.27,flame)
                +vec3(0.,.26,.68)*smoothstep(.2,.43,flame);
        gl_FragColor=vec4(rgb,smoothstep(0.,.12,coord.y));
      }`
  });
  mesh(parent,material,new T.PlaneGeometry(5.6,4.14),0,3.01,2.38);
  glow(parent,0,2.4,2.8,8,0xff6111,.53);
  return t=>material.uniforms.time.value=t;
}
