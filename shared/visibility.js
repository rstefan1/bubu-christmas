import * as T from '../vendor/three.module.min.js';

// Keep each prop independently hideable even when hundreds of props share
// one draw call. Only upload changed index ranges on entering/leaving cover.
export function visibility(root){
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
  function update(camera,player,dynamic){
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
      if(!camera||!item.visible)continue;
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
