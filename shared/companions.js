// Project out of the player's footprint even when the player reverses course.
export function separate(p,player,r){
  const x=p.x-player.x,z=p.z-player.z,d=Math.hypot(x,z);
  if(d>=r)return;
  p.x=player.x+(d?x/d:1)*r;
  p.z=player.z+(d?z/d:0)*r;
}

export function followFriend(c,g,dt,dx,dz,r){
  const p=g.position,to=c.pos;
  const x=to.x+dx-p.x,z=to.z+dz-p.z;
  const distance=Math.hypot(x,z);
  const step=Math.min(dt*3,dt*7.5/Math.max(distance,.01));
  const next={x:p.x+x*step,z:p.z+z*step};
  separate(next,to,r);
  if(c.surface(next.x,next.z,.49)<.22){
    p.x=next.x;p.z=next.z;
  }else if(distance>6){
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6+Math.atan2(dx,dz);
      const u=to.x+Math.sin(a)*(r+.42),v=to.z+Math.cos(a)*(r+.42);
      if(Math.abs(u)>c.room.width/2-1||Math.abs(v)>c.room.depth/2-1||c.surface(u,v,.5)>.22)continue;
      p.x=u;p.z=v;break;
    }
  }
  separate(p,to,r);
  g.rotation.y=Math.atan2(to.x-p.x,to.z-p.z);
  p.y=.03+Math.min(.18,distance*.15)*Math.abs(Math.sin(c.time*9));
}
