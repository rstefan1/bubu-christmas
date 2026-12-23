// Initial hints are optional. Measured frame times decide subsequent changes.
export const profiles = [
  {name:'Economic', pixels:380000, ratio:1},
  {name:'Normal', pixels:960000, ratio:1.25},
  {name:'Ridicat', pixels:2100000, ratio:1.75}
];

// Each profile has three resolutions, which can change during play. Changing the
// profile rebuilds the whole level, so automatic mode picks it while loading.
const scales=[.57,.76,1];
export const steps = profiles.flatMap((_,profile)=>scales.map(scale=>({profile,scale})));

export function baseStep(profile) {
  return (profile+1)*scales.length-1;
}

export function startingProfile(device) {
  if(device.deviceMemory<=2 || device.hardwareConcurrency<=4 || device.connection?.saveData)return 0;
  return 1;
}

// What automatic mode learned on this device. A profile that proved too slow
// is not suggested again for a day.
const day=864e5;
export function suggestion(saved,profile,slow,now=Date.now()) {
  if(slow)return {profile,slow:now};
  return now-(saved.slow??-Infinity)<day ? saved : {...saved,profile};
}

// Use a wider margin and a longer sample for a higher resolution. If it proves
// too expensive, delay the next attempt.
export class FrameMonitor {
  constructor(suggest=()=>{}){
    this.suggest=suggest;
    this.retry=0;
    this.reset();
  }

  reset(){
    this.warmup=1.5;
    this.seconds=this.frames=this.fast=this.slow=0;
  }

  // Returns the next step. Its profile only changes, straight to Economic, when
  // the game stays slow at the lowest resolution. That is worth one short pause.
  sample(dt,index){
    if(dt<=0)return index;
    if(this.warmup>0){
      this.warmup-=dt;
      return index;
    }
    this.retry=Math.max(0,this.retry-dt);
    this.seconds+=dt;
    this.frames++;
    if(this.seconds<1 || this.frames<3)return index;
    const fps=this.frames/this.seconds;
    this.seconds=this.frames=0;
    this.fast=fps>49 ? this.fast+1 : 0;
    this.slow=fps<27 ? this.slow+1 : 0;
    const {profile}=steps[index],lowest=baseStep(profile)-scales.length+1;
    if(this.slow>=2 || fps<16){
      this.retry=45;
      this.reset();
      if(index===lowest&&profile>0){
        this.suggest(0,true);
        return baseStep(0);
      }
      const next=fps<16 ? lowest : Math.max(lowest,index-1);
      // The lowest resolution is a stopgap: the next level needs less detail.
      this.suggest(Math.max(0,next===lowest ? profile-1 : profile),true);
      return next;
    }
    if(this.fast>=6 && !this.retry){
      this.reset();
      if(index<baseStep(profile))return index+1;
      if(profile<profiles.length-1)this.suggest(profile+1,false);
    }
    return index;
  }
}
