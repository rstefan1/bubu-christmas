import * as T from '../vendor/three.module.min.js';
import {detail, ball, group, line, mat, batch} from './art.js?v=20261223-3';

const eye = mat(0x140d15,null,.45);

// Place of each part in assets/plush*.webp, in pixels of the 1024 atlas.
// Must match tools/plush.py.
const parts = {
  shell:[0,0,1024,448], cheeks:[0,448,1024,256],
  head:[0,704,512,160], collar:[512,704,512,160],
  nose:[0,864,512,160], leg:[512,864,512,160],
  thread:[700,930,40,30]
};
const gutter = 6;
function dye(geometry,name) {
  const [x,y,w,h]=parts[name],geo=geometry.clone(),{uv}=geo.attributes;
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,(x+gutter+uv.getX(i)*(w-2*gutter))/1024,
      1-(y+gutter+(1-uv.getY(i))*(h-2*gutter))/1024);
  }
  return geo;
}

// Plush has no highlights. Its fibres catch the light along the outline.
// With `layers`, copies of the skin rise along the normals and keep only the
// strands which are that tall in the alpha channel of the atlas.
function plush(map,layers) {
  const material=new T.MeshLambertMaterial({map});
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <aomap_fragment>',`
      float rim=1.-saturate(dot(normal,normalize(vViewPosition)));
      reflectedLight.indirectDiffuse*=1.+1.5*rim*rim*rim;`);
    if(!layers)return;
    shader.vertexShader='attribute float layer;varying float tall;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      tall=layer;
      transformed+=normal*layer*.022;`);
    shader.fragmentShader='varying float tall;\n'+
      shader.fragmentShader.replace('#include <map_fragment>',`
      vec4 pile=texture2D(map,vMapUv);
      if((pile.a-.25)/.75<tall)discard;
      diffuseColor.rgb*=pile.rgb*(.85+.4*tall);`);
  };
  material.customProgramCacheKey=()=>'plush'+!!layers;
  return material;
}

const spheres = [[20,14],[28,18],[48,32]].map(([w,h])=>new T.SphereGeometry(1,w,h));

// The fluffy outline costs several layers, so only the close-up pages ask for it.
export function createBubu(scene,map,fluffy=false){
  const root=group(scene), body=group(root);
  const skin=plush(map);
  const antennae=new T.Group();
  const head=group(body,0,0,.365);
  head.scale.z=.75;
  const face=group(head,0,.625,.537);
  face.rotation.x=-.28;
  // A single oval, pinched at the forehead and along the centre seam.
  function surface(x,y,z){
    const seam=Math.exp(-Math.abs(x)*8);
    return [x*.442, y*.371-.127*seam*Math.max(0,y)**2,
      z*.344-.026*seam+.03];
  }
  function cover(material,level){
    const part=(parent,name,...place)=>ball(parent,material,...place,dye(spheres[level],name));
    part(body,'shell',0,.57,-.28,.61,.535,.854);
    part(body,'collar',0,.62,.365,.492,.459,.19);
    part(head,'head',0,.67,.315,.487,.475,.46);
    const cheeks=dye(spheres[Math.max(1,level)],'cheeks');
    const pos=cheeks.attributes.position;
    for(let i=0;i<pos.count;i++){
      pos.setXYZ(i,...surface(pos.getX(i),pos.getY(i),pos.getZ(i)));
    }
    cheeks.computeVertexNormals();
    ball(face,material,0,0,0,1,1,1,cheeks);
    part(face,'nose',0,-.091,.378,.132,.131,.126);
  }
  cover(skin,detail);
  const pile=fluffy&&detail===2?plush(map,true):null;
  if(pile)cover(pile,1);
  function stitch(x){
    const y=-.923+.54*(x/.737)**2;
    const [u,v,w]=surface(x,y,Math.sqrt(Math.max(0,1-x*x-y*y)));
    return [u,v,w+.004];
  }
  const thread=m=>{m.geometry=dye(m.geometry,'thread')};
  thread(line(face,skin,Array.from({length:41},(_,i)=>stitch((i-20)*.03685)),.007,44));
  for(const s of [-1,1]){
    ball(face,eye,.082*s,.086,.351,.056,.056,.047);
    thread(line(antennae,skin,[[s*.155,1,.385],[s*.191,1.15,.418],[s*.235,1.226,.437]],.035));
    ball(antennae,skin,s*.235,1.226,.437,.109,.123,.145,dye(spheres[detail],'leg'));
    thread(ball(face,skin,...stitch(s*.737),.03,.014,.017));
  }
  const foot=dye(spheres[detail],'leg');
  const legs=[];
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const leg=ball(root,skin,s*(i===1?.545:.45),.111,.362-i*.50,.169,.104,.206,foot);
      leg.rotation.y=s*(1-i)*.54;
      legs.push(leg);
    }
  }
  batch(body);
  if(pile){
    const fur=body.children.find(m=>m.material===pile),layers=4;
    // Draw the tallest strands first, so they hide the work underneath.
    fur.renderOrder=-1;
    fur.geometry=new T.InstancedBufferGeometry().copy(fur.geometry);
    fur.geometry.instanceCount=layers;
    fur.geometry.setAttribute('layer',new T.InstancedBufferAttribute(
      Float32Array.from({length:layers},(_,i)=>(layers-i)/(layers+1)),1));
  }
  batch(antennae);
  head.add(antennae);
  function animate(time,speed,airborne){
    body.position.y=Math.sin(time*3)*.008+speed*Math.abs(Math.sin(time*13))*.045;
    body.rotation.z=Math.sin(time*13)*speed*.052;
    body.rotation.x=airborne?-.13:0;
    legs.forEach((leg,i)=>{
      const phase=time*13+i*Math.PI;
      leg.position.y=.111+(airborne?.07:speed*Math.max(0,Math.sin(phase))*.095);
      leg.position.z=.362-(i%3)*.5+speed*Math.cos(phase)*.086;
    });
  }
  return {root,body,antennae,animate};
}
