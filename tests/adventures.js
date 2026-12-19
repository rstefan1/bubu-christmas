// Appended by the local browser test only. Drive the same physics, checkpoint
// and interaction handlers at a fixed timestep, without a real-time delay.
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
  let steps=0;
  while(quest.task&&steps++<45){
    const before=save.step,t=quest.task;
    if(selected.id==='room'&&before===6)place(-12,10);
    if(selected.id==='forest'&&before===3)place(0,19);
    if(selected.id==='room'&&before>=6&&before<=8||
       selected.id==='forest'&&before>=3&&before<=5){
      jumpTo(...t.at);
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
      quest.help();tick();
    }
    if(save.step===before){
      interact();
      if(quest.choosing)document.querySelector('#choices button').click();
    }
    finishAnimation();tick();
    check(save.step===before+1,t.text+' at '+pos.toArray());
    check(record(selected.id).step===save.step,'checkpoint');
    if(before===1&&selected.id==='room'){
      await setQuality(baseStep(1));tick();
      await setQuality(baseStep(0));tick();
      check(save.step===2,'graphics reset');
    }
  }
  check(save.finished&&won&&paused,'missing award');
  togglePause();
  if(selected.id!=='village'){
    quest.help();tick();interact();finishAnimation();tick();
    check(record(selected.id).secret,'missing bonus badge');
  }
  return save.step;
};
