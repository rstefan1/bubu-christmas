import {music} from './carols.js?v=20261219-6';
export function soundscape(id){
  const snow=['forest','yard','school','village','market','station'].includes(id);
  let context,buff,enabled=false,stepAt=0,player;
  function enable(on){
    enabled=on;
    if(!on){context?.suspend();return}
    if(!window.AudioContext)return;
    if(!context){
      context=new AudioContext();
      player=music(context,id);
      if(snow){
        buff=context.createBuffer(1,context.sampleRate,context.sampleRate);
        const data=buff.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
    }
    // iOS reports "interrupted" after a call or an alarm.
    if(context.state!=='running')context.resume();
  }
  function play(start,hz,length,volume,type='sine',end=hz){
    const t=context.currentTime+start;
    const gain=context.createGain();
    let src;
    if(type==='noise'){
      src=context.createBufferSource();
      src.buffer=buff;
      const filter=context.createBiquadFilter();
      filter.type='bandpass';filter.frequency.value=hz;
      src.connect(filter).connect(gain);
    }else{
      src=context.createOscillator();src.type=type;
      src.frequency.setValueAtTime(hz,t);
      src.frequency.exponentialRampToValueAtTime(end,t+length);
      src.connect(gain);
    }
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(volume,t+Math.min(.2*length,.09));
    gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    gain.connect(context.destination);
    src.start(t);src.stop(t+length+.02);
  }
  function bell(...notes){
    if(!context||!enabled)return;
    notes.forEach((f,i)=>play(.135*i,f,.66,.077));
  }
  function event(kind){
    if(!context||!enabled)return;
    if(kind==='finale'){
      if(id==='kitchen'){play(0,480,.31,.067,'triangle',820);play(.24,820,.51,.06,'triangle',420)}
      if(id==='forest')for(const s of [0,.5])play(s,344,.46,.104,'sine',279);
      if(id==='school')for(const s of [0,.45])play(s,1290,.91,.057,'triangle');
    }
    if(kind==='finish'){
      if(id==='school')for(let i=0;i<42;i++)play(Math.random()*2.2,820+Math.random()*1500,.132,.104,'noise');
      if(id==='station'){
        play(0,733,1.8,.083,'triangle',699);play(0,880,1.66,.04,'triangle',835);
        for(let i=0;i<19;i++)play(.7+i*.42-i*i*.009,740,.54,.11,'noise');
      }
      if(id==='village'||id==='market')for(const s of [.1,1.24,2.4])play(s,182,.76,.22,'noise');
    }
  }
  function footstep(time){
    if(!snow||!enabled||!context||time<stepAt)return;
    stepAt=time+.32;
    play(0,1520,.14,.026,'noise');
  }
  return {enable,bell,event,footstep,
    background(quiet){if(enabled)player?.update(quiet)},
    perform(bar){if(enabled)player?.perform(bar)},
    stop(){player?.stop()}
  };
}
