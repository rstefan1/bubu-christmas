// Traditional melodies with a small, locally synthesized music-box arrangement.
// Each bar contains a chord and a sequence of notes. Digits extend a note.
const pitches={g:55,a:57,b:59,C:60,D:62,E:64,F:65,G:67,A:69,B:71,c:72,d:74,e:76,f:77};
const chords={
  C:[48,55,64],G:[43,55,59],F:[41,53,57],Am:[45,52,60],
  Dm:[50,57,65],A:[45,52,61],Gm:[43,50,58]
};

function score(title,seconds,bars){
  const events=[],starts=[];
  let tick=0;
  for(const bar of bars.split('|')){
    const [chord,notes]=bar.trim().split(' ');
    const start=tick;
    starts.push(start*seconds);
    for(const [,key,units] of notes.matchAll(/([a-zA-Z-])(\d*)/g)){
      const n=Number(units||1);
      if(key!=='-')events.push({time:tick*seconds,note:pitches[key]+12,duration:n*seconds,lead:true});
      tick+=n;
    }
    const harmony=chords[chord];
    for(let i=0;i<tick-start;i+=2){
      const note=harmony[[0,1,2,1][i/2%4]];
      events.push({time:(start+i)*seconds,note,duration:seconds*3.1});
    }
  }
  starts.push(tick*seconds);
  events.sort((a,b)=>a.time-b.time);
  return {title,events,starts,duration:tick*seconds};
}

// These eight bars are also playable individually in Grandmother's house.
export const concert=score('Astăzi s-a născut Hristos',.33,
  'C gCCC | G EED2 | C gCCC | G EED2 | F FFE2 | Am AAG2 | G FEDD | C C4');
const star=score('Steaua sus răsare',.352,
  'Dm D2A2 | Gm AG | Dm A2A2 | Dm D2A2 | Gm AG | Dm A2A2 | Gm G2GG | Gm G2G2 | Dm F2A2 | Gm GFEF | Dm D2A2 | Gm GFEF | Dm D2D4');
const door=score('Deschide ușa, creștine',.301,
  'C ECEG | F AGFF | C ECEG | G FEDD | F EEFF | C ECEE | G DDDE | C DCC2');
const tree=score('O, brad frumos',.264,
  'G g2 | C C3CCD | C E3EEE | F DEF2 | G b2D2 | C C4 | G g2 | C C3CCD | C E3EEE | F DEF2 | G b2D2 | C C4 | C GG | Am E2A2GG | F F4FF | G D2G2FF | C E4 | G g2 | C C3CCD | C E3EEE | F DEF2 | G b2D2 | C C6');
const night=score('Noapte de vis',.248,
  'C G3AG2 | C E6 | C G3AG2 | C E6 | G d4d2 | G B6 | C c4c2 | C G6 | F A4A2 | F c3BA2 | C G3AG2 | C E6 | F A4A2 | F c3BA2 | C G3AG2 | C E6 | G d4d2 | G f3dB2 | C c6 | C e6 | C c2G2E2 | G G3FD2 | C C8');

export const playlist=[star,tree,door,night,concert];

export function music(context,level){
  const start={room:1,lab:2,kitchen:4,house:0,yard:1,forest:3,market:2,station:0,school:4,village:3};
  let index=start[level]??0,origin=context.currentTime+.12,cursor=0,solo;
  const background=context.createGain();
  background.connect(context.destination);
  const celesta=context.createPeriodicWave([0,0,0,0,0,0],[0,1,.29,.067,.039,.018]);
  const harp=context.createPeriodicWave([0,0,0,0,0],[0,1,.41,.19,.048]);
  function note(bus,event,t,volume){
    const {lead,duration,note}=event;
    const oscillator=context.createOscillator(),gain=context.createGain();
    oscillator.setPeriodicWave(lead?celesta:harp);
    oscillator.frequency.value=440*2**((note-69)/12);
    const length=duration+(lead?.56:.77);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(volume*(lead?.046:.029),t+(lead?.015:.048));
    gain.gain.exponentialRampToValueAtTime(volume*(lead?.012:.007),t+duration*.88);
    gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    oscillator.connect(gain).connect(bus);
    oscillator.start(t);oscillator.stop(t+length+.02);
  }
  let quiet=false;
  function update(mute){
    const now=context.currentTime;
    if(quiet!==mute){
      quiet=mute;
      background.gain.setTargetAtTime(mute?0:1,now,.045);
    }
    const track=playlist[index];
    if(now>origin+track.duration+1.6){
      index=(index+1)%playlist.length;cursor=0;origin=now+.06;
      return;
    }
    while(cursor<track.events.length&&origin+track.events[cursor].time<now+.35){
      const event=track.events[cursor++],when=origin+event.time;
      if(!mute&&when>=now-.08)note(background,event,Math.max(when,now),.69);
    }
  }
  function stop(){
    solo?.disconnect();solo=null;
  }
  function perform(bar){
    stop();
    solo=context.createGain();
    solo.connect(context.destination);
    const from=concert.starts[bar]??0,to=concert.starts[bar+1]??concert.duration;
    const time=context.currentTime+.025;
    for(const event of concert.events){
      if(event.time>=from&&event.time<to)note(solo,event,time+event.time-from,1.56);
    }
  }
  return {update,perform,stop};
}
