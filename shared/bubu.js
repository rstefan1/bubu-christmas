import * as T from '../vendor/three.module.min.js';
import {ball, cloth, group, line, mat, mesh, paint, random, batch} from './art.js';

const dark = mat(0x30222b,cloth);
const peach = mat(0xffcfad,cloth);
const cream = mat(0xfff9df,cloth);
const eye = mat(0x140d15,null,.6);

// Short tufts follow the ellipsoid normal. Keep each tuft's UVs together
// so the spots on the wings continue through the pile.
function plush(parent,material,x,y,z,w,h,d,count,length=.017) {
  const part=ball(parent,material,x,y,z,w,h,d,new T.SphereGeometry(1,48,32));
  const vertices=[], normals=[], uv=[];
  for(let i=0;i<count;i++){
    const u=random(), v=Math.acos(2*random()-1)/Math.PI;
    const a=2*Math.PI*u,b=Math.PI*v;
    const nx=-Math.cos(a)*Math.sin(b),ny=Math.cos(b),nz=Math.sin(a)*Math.sin(b);
    const height=length*(.45+random());
    const dx=(random()-.5)*.021,dy=(random()-.5)*.021,dz=(random()-.5)*.021;
    for(const k of [-1,1,0]){
      const t=k?-.002:height;
      vertices.push(nx+(nx*t+k*dx)/w,ny+(ny*t+k*dy)/h,nz+(nz*t+k*dz)/d);
      normals.push(nx+dx*35,ny+dy*35,nz+dz*35);
      uv.push(u,1-v);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  material.side=T.DoubleSide;
  mesh(part,material,geo);
  return part;
}

export function createBubu(scene){
  const root=group(scene), body=group(root);
  const wings=paint(1024,512,c=>{
    c.fillStyle='#f33128';
    c.fillRect(0,0,1024,512);
    c.fillStyle='#411622';
    for(const u of [.25,.75]) {
      c.fillRect(u*1024-3,0,6,512);
      for(const s of [-1,1]){
        for(const [offset,v,r] of [[.11,.23,28],[.046,.39,25],[.205,.39,27],[.155,.56,22]]){
          c.beginPath();
          c.ellipse((u+s*offset)*1024,v*512,r/Math.sin(v*Math.PI),r,0,0,Math.PI*2);
          c.fill();
        }
      }
      c.beginPath();
      c.ellipse(u*1024,67,48,19,0,0,Math.PI*2);
      c.fill();
    }
    const pixels=c.getImageData(0,0,1024,512);
    for(let i=0;i<pixels.data.length;i+=4){
      const f=(random()-.56)*63;
      for(let j=0;j<3;j++) pixels.data[i+j]+=f;
    }
    c.putImageData(pixels,0,0);
  });
  plush(body,mat(0xffffff,wings),0,.57,-.28,.61,.535,.854,23000,.024);
  plush(body,cream,0,.62,.365,.492,.459,.19,6200,.035);
  plush(body,dark,0,.67,.68,.487,.475,.46,11000);
  const face=group(body,0,.69,.83);
  face.rotation.x=-.26;
  for(const s of [-1,1]){
    plush(face,peach,.147*s,0,.117,.287,.337,.215,5200,.011);
    ball(face,eye,.115*s,.105,.322,.058,.066,.044);
    ball(face,0xffffff,.115*s-.014,.127,.363,.014);
    line(body,dark,[[s*.18,1,.74],[s*.21,1.19,.76],[s*.26,1.29,.775]],.024);
    plush(body,dark,s*.26,1.29,.775,.081,.093,.083,650);
  }
  plush(face,peach,0,-.006,.344,.111,.099,.098,1150,.009);
  line(face,dark,[[-.229,-.108,.298],[-.148,-.168,.306],[0,-.19,.284],[.148,-.168,.306],[.229,-.108,.298]],.012);
  for(const s of [-1,1]) ball(face,dark,s*.228,-.107,.3,.02);
  const legs=[];
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const leg=plush(root,dark,s*(i===1?.545:.45),.111,.362-i*.50,.169,.104,.206,1050);
      leg.rotation.y=s*(1-i)*.54;
      legs.push(leg);
    }
  }
  batch(body);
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
  return {root,animate};
}
