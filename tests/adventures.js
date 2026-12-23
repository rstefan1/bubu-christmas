// Appended by the local browser test only. Drive the same physics, checkpoint
// and interaction handlers at a fixed timestep, without a real-time delay.
// Select a free position within interaction range, never inside a prop.
window.clearPosition=()=>!quest.blocked(pos.x,pos.z,null)&&surface(pos.x,pos.z,.56)<=pos.y+.05;
window.approach=()=>{
  const t=quest.task;
  if(quest.locked)return;
  const [x,z,height=0]=t.at;
  const radius=t.range??2.12;
  for(let r=0;r<radius;r+=.09){
    for(let i=0;i<32;i++){
      const a=x+r*Math.sin(i*Math.PI/16),b=z+r*Math.cos(i*Math.PI/16);
      if(Math.abs(a)>room.width/2-1||Math.abs(b)>room.depth/2-1||
        Math.abs(surface(a,b,.56)-height)>.21||quest.blocked(a,b,null))continue;
      place(a,b);
      yaw=Math.atan2(a-x,b-z);
      return;
    }
  }
  throw Error(selected.id+' / No clear approach to '+t.text+' at '+t.at);
};
window.testLevel=async function(){
  renderer.setAnimationLoop(null);
  const check=(ok,message)=>{
    if(!ok)throw Error(selected.id+' / '+save.step+' / '+message);
  };
  function tick(dt=.06){
    time+=dt;
    level.animate(time);
    quest.update(dt,axes());
    follow(dt);updateUI();
    check(Number.isFinite(camera.position.y),'camera');
  }
  function checkCameraOrbit(){
    const heading=yaw,pitch=tilt;
    const items=quest.props.filter(o=>o.visible);
    if(level.train)items.push(level.train);
    for(const angle of [pitch,.62]){
      tilt=angle;
      for(let i=0;i<16;i++){
        yaw=i*Math.PI/8;
        follow();
        for(const item of items){
          item.traverseVisible(o=>{
            if(o.isMesh)check(o.layers.isEnabled(0),'camera hid a mission object');
          });
        }
      }
    }
    yaw=heading;tilt=pitch;follow();
  }
  function finishAnimation(){
    for(let i=0;i<320&&quest.locked&&!paused&&!quest.choosing&&quest.ui()==='';i++)tick();
  }
  function jumpTo(x,z){
    const from=pos.clone();
    const length=Math.hypot(x-pos.x,z-pos.z);
    const frames=Math.round(length*90/6.35);
    jump();
    stickX=(x-pos.x)/length;stickY=(z-pos.z)/length;
    for(let i=0;i<90;i++){
      if(i===frames)stickX=stickY=0;
      move(1/90);tick(1/90);
    }
    check(grounded&&Math.hypot(pos.x-x,pos.z-z)<.55,'jump from '+from.toArray()+' ended at '+pos.toArray());
  }
  if(selected.id==='room'){
    place(0,14.7);
    yaw=Math.PI;follow();
    const height=camera.position.y;
    const batches=[];
    environment.traverse(o=>{
      if(o.geometry?.index)batches.push(o.geometry.index.array);
    });
    const originals=batches.map(a=>a.slice());
    const changed=()=>batches.some((a,i)=>a.some((v,j)=>v!==originals[i][j]));
    yaw=0;follow();
    check(changed()&&camera.position.z>room.depth/2&&camera.position.y===height,'wall camera');
    yaw=Math.PI;follow();
    check(!changed(),'wall did not reappear');
    place(-2.64,2.1);
    stickY=-1;
    for(let i=0;i<80;i++)move(1/90);
    stickY=0;
    check(pos.z>.5&&pos.z<.64,'walked through a present');
    place(...room.start);
  }
  // Walk under the boughs until the trunk stops Bubu, then pass beside it.
  const firs={forest:[[15,5,21],[-8.9,-2.5,19]],yard:[[-21,0,16],[20,-10,20]],
    school:[[-26,3,13],[25,4,13]],village:[[23,-18,18],[-33,1,17]]}[selected.id]||[];
  for(const [x,z,trunk] of [[...room.tree,.34],...firs.map(([x,z,h])=>[x,z,h*.215*.158])]){
    place(x,z+3);
    stickY=-1;
    for(let i=0;i<60;i++)move(1/90);
    const gap=pos.z-z-trunk-.56;
    check(gap>-.01&&gap<.1,'trunk collision at '+x+','+z+': '+pos.toArray());
    // Santa's workshop stands to the right of the village tree.
    place(x+(selected.id==='village'?-1.7:1.7),z+3);
    for(let i=0;i<75;i++)move(1/90);
    stickY=0;
    check(pos.z<z-2,'cannot walk under the tree at '+x+','+z+': '+pos.toArray());
  }
  place(...room.start);
  let steps=0;
  while(quest.task&&steps++<45){
    const before=save.step,t=quest.task;
    if(selected.id==='market'&&before<=3){
      // Only the targets which are still standing block the way.
      [11,17,23].forEach((x,i)=>check(quest.blocked(x,0,null)===(i>=before),'target collision '+i));
    }
    if(selected.id==='market'&&before<=7){
      const {tray,items}=level.serving;
      const correctItems=()=>items.every((item,i)=>item.visible===(before>3+i));
      check(tray.visible===(before>=3)&&correctItems(),'wrong tray contents');
      if(before>=3&&before<6){
        place(0,-17);tick();interact();tick();
        check(save.step===before&&correctItems(),'wrong stall added food');
      }
      if(before===7)check(tray.position.z===19,'tray missing from table');
    }
    if(selected.id==='forest'&&before>=12){
      check(!round&&!quest.atFinale&&!save.finalCleared,'forest left main map');
      if(before%2)check(quest.props.some(o=>o.visible&&o.scale.x===.68&&o.position.distanceTo(pos)<2),'missing carried gift');
    }
    if(quest.atFinale){
      check(!save.finished&&!save.finalCleared,'premature award');
      approach();checkCameraOrbit();interact();
      check(round&&!round.done,'missing finale');
      $('#leaveFinale').click();
      check(!round&&save.step===before&&!save.finished,'abandon advanced the level');
      interact();
      renderer.render(round.scene,round.camera);
      playFinale();
      check(round.done&&save.finalCleared&&save.finished,'unfinished finale');
      for(let i=0;i<110&&round;i++)round.update(.06,{x:0,z:0});
      check(!round&&save.step===before+1,'return from finale');
      break;
    }
    if(selected.id==='house'&&before===1){
      place(-24,1.72);interact();tick();
      check(save.step===before&&notice.includes('verde')&&notice.includes('roșu'),'wrong bell feedback');
    }
    if(selected.id==='village'&&before===0){
      check(quest.blocked(0,20)&&quest.blocked(5,23),'sleigh or Santa collision');
    }
    if(selected.id==='village'&&before>=12){
      const index=before-12,sleigh=scene.getObjectByName('Delivery sleigh');
      const gift=scene.getObjectByName('Parcel '+index);
      check(gift.parent===sleigh&&gift.position.y>=1.66,'parcel below luggage rack');
      const [x,z]=[[-7,4],[7,-13],[-5,-31]][index];
      follow();camera.updateMatrixWorld();
      const opening=new T.Vector3(x,15.6,z).project(camera);
      const rider=pos.clone().project(camera);
      check(Math.abs(opening.x)<.84&&Math.abs(opening.y)<.64&&
        Math.abs(opening.x-rider.x)>.23,'chimney not in view');
      interact();
      for(let j=0;j<41;j++){
        tick();
        const p=gift.position;
        if(Math.abs(p.x-sleigh.position.x)<2.57&&Math.abs(p.z-sleigh.position.z)<3.54){
          check(p.y>=sleigh.position.y+1.66,'parcel crossed the sleigh');
        }
        if(p.y<17)check(Math.hypot(p.x-x,p.z-z)<.02,'parcel missed chimney');
      }
      check(gift.position.y<15.6,'parcel did not enter opening');
    }
    if(t.onTable){
      place(3,8.35);interact();tick();
      check(!quest.locked&&save.step===before,'added food from floor');
      jumpTo(3,5.43);
      check(quest.blocked(3,3),'bowl collision');
    }
    if(selected.id==='room'&&before===6)place(-12,10);
    if(selected.id==='forest'&&before===3)place(0,19);
    if(selected.id==='room'&&before>=6&&before<=8||
       selected.id==='forest'&&before>=3&&before<=5){
      jumpTo(...t.at);
    }else if(selected.id==='room'&&(before===5||before===9)){
      // Stand where the last gift or the locomotive is about to appear.
      const [x,z]=room.tree;
      place(x+(before===5?1.44:0),z+(before===5?3.15:4.05));
      tick();
      check(!quest.blocked(pos.x,pos.z,null),'invalid starting position by tree');
    }else if(t.onLand){
      approach();interact();tick();
      check(save.step===before,'key activated without jumping');
      for(let j=0;j<before-3;j++){
        check(save.step===before,'key advanced too early');
        jump();
        for(let i=0;i<90;i++)move(1/90);
        tick();
      }
    }else if(selected.id==='station'&&before===1){
      place(8,-11.8);interact();tick();
      check(!quest.locked&&save.step===before,'wrong wagon accepted');
      place(17.5,-11.8);
    }else if(selected.id==='yard'&&before===13){
      check(surface(16,6,.56)<.05,'slope still present');
      for(const [x,z] of [[13.8,17],[16,21],[16,17]]){
        place(x,z);tick();check(quest.ui().includes('Pornește sania'),'cannot board');
      }
    }else{
      approach();tick();
    }
    if(save.step===before&&!quest.locked){
      checkCameraOrbit();
      if(t.aim){
        const offset=()=>Number.parseFloat($('#aim i').style.left)-50;
        const snow=selected.id==='market';
        const ball=quest.props.find(o=>snow?o.scale.x===.36:
          o.position.x===t.at[0]&&o.position.z===t.at[1]);
        const start=ball.position.clone();
        for(const side of before===0?[1,-1,1]:[before%2?-1:1]){
          for(let i=0;i<170&&side*offset()<30;i++)tick(.02);
          check(side*offset()>27,'needle outside red');
          interact();
          check(quest.locked,'missing miss animation');
          tick(snow?.81:1.52);
          const x=ball.position.x;
          check(ball.visible&&(snow?side*(x-t.at[0])>2:
            before<2?-side*x>9:side*(x+9)>2),'shot did not go wide');
          finishAnimation();tick();
          check(!quest.locked&&save.step===before,'miss advanced the mission');
          check(snow?!ball.visible:ball.position.equals(start),'ball not reset');
        }
        for(let i=0;i<90&&Math.abs(offset())>=20;i++)tick(.02);
      }
      interact();
    }
    if(quest.choosing){
      check($('#choices strong').textContent===t.question&&$('#choices .confirm').disabled,'stale choices');
      const previous=JSON.stringify(save.data);
      for(const button of document.querySelectorAll('#choices [aria-pressed]')){
        button.click();tick();
        check(quest.choosing&&save.step===before&&JSON.stringify(save.data)===previous,'premature choice');
      }
      if(t.field==='scene'||t.field==='saddle'){
        $('#choices .cancel').click();
        check(!quest.choosing&&JSON.stringify(save.data)===previous,'cancel changed the save');
        interact();
      }
      $('#choices button').click();
      $('#choices .confirm').click();
    }
    finishAnimation();tick();
    if(t.options)check(quest.choosing===!!quest.task?.options,'choice sequence interrupted');
    if(!quest.locked)check(clearPosition(),'trapped by a mission object');
    if(selected.id==='room'&&(before===9||before===10)){
      const battery=scene.getObjectByName('Train battery');
      check(battery.visible,'missing train battery');
      if(before===10)check(battery.position.y>pos.y+2,'battery intersects Bubu');
      const heading=yaw;
      for(let i=0;i<8;i++){
        yaw=i*Math.PI/4;tick();
        battery.traverse(o=>check(o.layers.isEnabled(0),'camera hid battery'));
      }
      yaw=heading;
    }
    if(selected.id==='forest'&&before===11){
      check(pos.z>-2&&record('forest').position[2]===pos.z,'rabbit gathering checkpoint');
      const start=pos.x;
      stickX=1;
      for(let i=0;i<60;i++)move(1/90);
      stickX=0;
      check(pos.x>start+4,'cannot walk past the rabbits toward the owl');
    }
    if(selected.id==='room'&&before===9){
      const [x,z]=room.tree;
      check(quest.blocked(x,z+4.25,null),'train collision missing');
      const start=pos.clone();
      yaw=0;stickY=1;
      for(let i=0;i<20;i++)move(1/90);
      stickY=0;
      check(pos.z>start.z+1,'cannot walk away from train');
    }
    check(save.step===before+1,t.text+' at '+pos.toArray());
    check(record(selected.id).step===save.step,'checkpoint');
    if(before===1&&selected.id==='room'){
      await setQuality(baseStep(1));tick();
      await setQuality(baseStep(0));tick();
      check(save.step===2,'graphics reset');
    }
  }
  check(save.finished&&won&&paused,'missing award');
  check($('#replayFinale').hidden,'replay shown after victory');
  if(!$('#next').hidden){
    const next=$('#next').getBoundingClientRect(),resume=$('#resume').getBoundingClientRect();
    check(next.width===resume.width&&next.bottom<=resume.top,'victory buttons');
  }
  togglePause();
  if(selected.id!=='village'){
    check(record(selected.id).finalCleared,'missing final mission');
    quest.replayFinale();
    if(selected.id==='forest'){
      check(!round&&save.step===12&&clearPosition(),'cannot replay forest deliveries');
    }else{
      check(!!round,'cannot replay');
      $('#leaveFinale').click();
    }
    check(!round&&save.finalCleared,'replay reset progress');
  }else{
    check(wings,'wings locked after nine complete adventures');
    place(0,30);
    keys.add('Space');jump();
    for(let i=0;i<135;i++)move(1/90);
    check(!grounded&&pos.y>1,'glide too short');
    keys.clear();
    for(let i=0;i<90;i++)move(1/90);
    check(grounded,'glide did not end');
  }
  return save.step;
};

// All movement goes through the same axes and action handlers as in play.
function playFinale(){
  function steer(x,z,n){
    for(let i=0;i<n&&!round.done;i++)round.update(1/60,{x,z});
  }
  function followTarget(targets){
    for(let i=0;i<4200&&!round.done;i++){
      const [x,z]=targets[round.points],p=round.position;
      const dx=x-p.x,dz=z-p.z,len=Math.max(.01,Math.hypot(dx,dz));
      steer(dx/len,dz/len,2);
    }
  }
  switch(selected.id){
    case 'room':
      steer(0,-1,18);
      for(let i=0;i<5;i++){steer(i%2?-1:1,0,135);steer(0,-1,26)}
      break;
    case 'lab':
      round.assist();steer(0,0,105);
      for(let i=0;i<14;i++){jump();steer(0,0,68)}
      break;
    case 'kitchen':
      round.assist();steer(0,-1,4700);
      break;
    case 'house':{
      let last=0;
      for(const to of [0,1,0,1,2,1,2,0]){
        steer(Math.sign(to-last),0,33*Math.abs(to-last));
        interact();steer(0,0,83);last=to;
      }
      steer(0,0,700);
      break;
    }
    case 'yard':{
      const man=round.scene.getObjectByName('Snowman');
      if(round.scene.getObjectByName('Incoming target'))throw Error('Snowball landing marker');
      const status=()=>$('#finaleStatus').textContent;
      // Standing still must not start a scripted turn or count a miss as a hit.
      interact();steer(0,0,320);
      if(round.points||!status().startsWith('0 pct.'))throw Error('Stationary miss');
      steer(1,0,47);
      if(Math.abs(round.position.x-5)>.15)throw Error('Movement locked during throw');
      steer(0,0,360);
      if(!parseInt(status()))throw Error('Shelter did not stop incoming shot');
      interact();steer(0,0,45);
      if(round.points)throw Error('Shot passed through cover');
      for(let i=0;i<1800&&!round.done;i++){
        const dx=man.position.x-round.position.x;
        if(Math.abs(dx)<.4&&i%12===0)interact();
        steer(Math.max(-1,Math.min(1,dx*6)),0,1);
      }
      if(round.points!==6||parseInt(status())<625)throw Error('Snowball score');
      break;
    }
    case 'market':
      for(const [x,y] of [[-3,9],[3,12],[0,15],[-3.4,12],[2.5,8],[4,14],[-2,15],[-4,8.5],[1,11],[3.4,15],[-2.8,9],[0,13]]){
        const index=round.points;
        for(let i=0;i<360&&round.points===index;i++){
          const p=round.position;
          steer(Math.sign(x-p.x),Math.sign(p.y+.66-y),1);
        }
      }
      break;
    case 'station':
      for(const dir of [-1,1,-1,-1,1,-1,1]){steer(dir,0,6);steer(0,-1,324)}
      break;
    case 'school':
      followTarget(Array.from({length:11},(_,i)=>{
        const r=i%2?2.84:6.84,a=i*Math.PI/5;
        return [r*Math.sin(a),-r*Math.cos(a)];
      }));
  }
}

// Exercise Web Audio without sending sound to the computer's speakers.
window.testMusic=async function(){
  const {music,playlist,concert}=await import('./shared/carols.js'+release);
  for(const [index,level] of ['house','room','lab','forest','kitchen','concert'].entries()){
    const song=playlist[index]||concert;
    if(song.events.some(e=>!Number.isFinite(e.note)||e.duration<=0))throw Error(song.title);
    const rate=22050,seconds=level==='concert'?concert.duration+1:2;
    const context=new OfflineAudioContext(1,Math.ceil(rate*seconds),rate);
    const player=music(context,level);
    if(level==='concert')player.perform();
    else player.update(false);
    const samples=(await context.startRendering()).getChannelData(0);
    const peak=samples.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
    if(!(peak>.005&&peak<1))throw Error(song.title+' peak '+peak);
    if(level==='concert'){
      for(const start of concert.starts.slice(0,-1)){
        if(!samples.subarray(start*rate,(start+.6)*rate).some(v=>Math.abs(v)>.01))throw Error('Missing bar');
      }
    }
  }
};

// Pretend that each profile takes the given milliseconds per frame.
if(sessionStorage.costs)frameCost=()=>JSON.parse(sessionStorage.costs)[steps[step].profile];

// Feed the frame monitor through the real game loop's entry points.
window.testAutomaticQuality=async()=>{
  const run=async(fps,seconds)=>{
    for(let i=0;i<fps*seconds;i++){
      const next=monitor.sample(1/fps,step);
      if(next!==step)await setQuality(next);
    }
  };
  const world=level,out=[];
  const note=()=>out.push([steps[step].profile,steps[step].scale,level!==world,
    JSON.parse(localStorage.getItem('bubu-christmas:v2:auto'))?.profile]);
  paused=true;
  await run(60,10);note();
  await run(24,8);note();
  await run(60,120);note();
  await run(10,3);note();
  await run(10,3);note();
  return out;
};
window.currentStep=()=>({...steps[step],preparing});
