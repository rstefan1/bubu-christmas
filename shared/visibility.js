import * as T from '../vendor/three.module.min.js';
import {batch,batchGlows,group} from './art.js?v=20261223-5';

// Mission props survive a graphics quality change. Keep their uniforms in
// sync with the rebuilt scenery and the single exploration camera.
const focus=new T.Vector4(),center=new T.Vector3(),feet={value:0};
// A snowman grows by attaching new meshes to its root.
const prepared=new WeakMap();
// Radius of the feathered edge, lens fade distance and minimum opacity.
const masks={
  foliage:new T.Vector3(2.6,3.8,0),
  local:new T.Vector3(2.25,2.4,0),
  subject:new T.Vector3(2.1,2.4,.18),
  platform:new T.Vector3(1.7,1.3,.16)
};

function soften(root,mode,scenery=false){
  prepared.set(root,root.children.length);
  root.traverse(o=>{
    if(!o.isMesh)return;
    const glow=o.material.isShaderMaterial;
    if(!glow&&o.material.transparent&&!o.userData.coverGlass)return;
    if(!glow){
      if(scenery)o.castShadow=o.receiveShadow=true;
      const source=o.material;
      o.material=source.clone();
      o.material.color=source.color; // The giant keys change colour during play.
      o.material.transparent=true;
      o.material.forceSinglePass=true;
      o.renderOrder=-1;
    }
    o.material.onBeforeCompile=shader=>{
      shader.uniforms.coverFocus={value:focus};
      shader.uniforms.coverMask={value:masks[mode]};
      shader.uniforms.coverFeet=feet;
      shader.uniforms.coverPlatform={value:mode==='platform'};
      shader.vertexShader='varying float coverHeight;\n'+shader.vertexShader.replace(/}\s*$/, `
        coverHeight=(modelMatrix*vec4(position,1.0)).y;
      }`);
      shader.fragmentShader=`
        varying float coverHeight;
        uniform vec4 coverFocus;
        uniform vec3 coverMask;
        uniform float coverFeet;
        uniform bool coverPlatform;
      `+shader.fragmentShader.replace(/}\s*$/, `
        if(coverFocus.w>0.0){
          float depth=1.0/gl_FragCoord.w;
          float front=smoothstep(-0.2,0.5,coverFocus.w-depth);
          // Spread the transition across the foreground as it nears the lens.
          float proximity=1.0-smoothstep(0.0,coverFocus.w,depth);
          vec2 offset=(gl_FragCoord.xy-coverFocus.xy)/coverFocus.z;
          offset.x/=1.0+0.38*proximity;
          float edge=coverMask.x+2.2*proximity;
          float fade=front*(1.0-smoothstep(0.88,edge,length(offset)));
          float opacity=max(coverMask.z,(1.0-fade)*smoothstep(0.65,coverMask.y,depth));
          if(coverPlatform){
            // Preserve a platform's outline and the surface beneath Bubu.
            opacity=mix(1.0,opacity,smoothstep(0.0,0.22,coverHeight-coverFeet));
          }
          gl_FragColor.a*=opacity;
          if(gl_FragColor.a<0.005)discard;
        }
      }`);
    };
  });
}

function updateFocus(camera,player,canvas){
  if(!camera){focus.w=0;return}
  camera.updateMatrixWorld();
  feet.value=player.y;
  center.copy(player);
  center.y+=.86;
  center.applyMatrix4(camera.matrixWorldInverse);
  const depth=-center.z;
  center.applyMatrix4(camera.projectionMatrix);
  const scale=canvas.height*.5*camera.projectionMatrix.elements[5]/depth;
  focus.set((center.x+1)*canvas.width*.5,(center.y+1)*canvas.height*.5,scale,depth);
}

// Batch by fade behaviour, keeping these objects out of the all-or-nothing
// visibility test used for walls.
function batchCover(root){
  const groups=new Map();
  for(const item of [...root.children]){
    const mode=item.userData.cover;
    if(!mode)continue;
    if(!groups.has(mode))groups.set(mode,group(root.parent));
    groups.get(mode).add(item);
  }
  for(const [mode,objects] of groups){
    if(mode!=='platform')batchGlows(objects);
    batch(objects,null,true);
    soften(objects,mode,true);
  }
}

// Keep each prop independently hideable even when hundreds of props share
// one draw call. Only upload changed index ranges on entering/leaving cover.
export function visibility(root){
  batchCover(root);
  const parts=new WeakMap(),props=[];
  root.updateWorldMatrix(true,true);
  for(const item of root.children){
    const bounds=new T.Box3(),boxes=[],pieces=[];
    item.traverse(o=>{
      if(!o.isMesh&&!o.isSprite)return;
      const piece={object:o};
      parts.set(o,piece);
      pieces.push(piece);
      if(!o.isMesh||o.name==='ceiling')return;
      const geo=o.geometry;
      if(!geo.boundingBox)geo.computeBoundingBox();
      const box=geo.boundingBox.clone().applyMatrix4(o.matrixWorld);
      if(box.max.y<.3)return;
      box.expandByScalar(.24);
      boxes.push(box);
      bounds.union(box);
    });
    if(boxes.length)props.push({bounds,boxes,pieces,hidden:false});
  }
  function bind(object,buffer,start,count){
    const piece=parts.get(object);
    if(piece)Object.assign(piece,{object:null,buffer,start,count});
  }
  function toggle(piece,hide){
    const {object,buffer,start,count}=piece;
    if(object){
      object.layers.toggle(0);
      return;
    }
    const attr=buffer.index||buffer.attributes.tint;
    if(hide){
      piece.saved=attr.array.slice(start,start+count);
      // Degenerate triangles for solids, zero alpha for glow sprites.
      attr.array.fill(0,start,start+count);
    }else{
      attr.array.set(piece.saved,start);
      piece.saved=null;
    }
    attr.addUpdateRange(start,count);
    attr.needsUpdate=true;
  }
  const ray=new T.Ray(),hit=new T.Vector3(),box=new T.Box3();
  let length;
  function blocks(bounds){
    return bounds.containsPoint(ray.origin) ||
      (ray.intersectBox(bounds,hit)!==null&&ray.origin.distanceToSquared(hit)<length);
  }
  const hidden=[];
  function update(camera,player,dynamic,canvas){
    updateFocus(camera,player,canvas);
    if(camera){
      ray.origin.copy(camera.position);
      ray.direction.copy(player);
      ray.direction.y+=.8;
      ray.direction.sub(ray.origin);
      length=ray.direction.lengthSq();
      ray.direction.normalize();
    }
    for(const prop of props){
      const hide=!!camera&&blocks(prop.bounds)&&prop.boxes.some(blocks);
      if(hide===prop.hidden)continue;
      prop.hidden=hide;
      for(const piece of prop.pieces)toggle(piece,hide);
    }
    // Scripted objects move independently of the static scenery.
    for(const o of hidden)o.layers.enable(0);
    hidden.length=0;
    for(const item of dynamic){
      if(!camera||!item.visible||item.userData.cover==='keep')continue;
      if(item.userData.cover){
        if(prepared.get(item)!==item.children.length)soften(item,item.userData.cover);
        continue;
      }
      let hide=false;
      item.updateWorldMatrix(true,true);
      item.traverseVisible(o=>{
        if(hide||!o.isMesh||o.material.transparent)return;
        if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
        box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
        hide=box.max.y>player.y+.12&&blocks(box.expandByScalar(.12));
      });
      if(hide)item.traverse(o=>{
        if(o.layers.isEnabled(0)){o.layers.disable(0);hidden.push(o)}
      });
    }
  }
  return {bind,update};
}
