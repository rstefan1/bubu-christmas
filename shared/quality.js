// Initial hints are optional. Measured frame times decide subsequent changes.
export const profiles = [
  {name:'Economic', pixels:380000, ratio:1},
  {name:'Normal', pixels:960000, ratio:1.25},
  {name:'Ridicat', pixels:2100000, ratio:1.75}
];

// Each profile has three resolutions, which can change during play. Changing the
// profile rebuilds the whole level, so automatic mode picks it while loading.
const scales=[.57,.82,1];
export const steps = profiles.flatMap((_,profile)=>scales.map(scale=>({profile,scale})));

export function baseStep(profile) {
  return (profile+1)*scales.length-1;
}

// A laptop shows large pixels, so it never goes as low as a phone.
export function lowestStep(profile,phone) {
  return baseStep(profile)-(phone ? 2 : profile ? 1 : 0);
}

export function startingProfile(device) {
  if(device.deviceMemory<=2 || device.hardwareConcurrency<=4 || device.connection?.saveData)return 0;
  return 1;
}

// What automatic mode learned on this device. A profile that proved too slow
// is not suggested again for a day, unless the game returned to it by itself.
const day=864e5;
export function suggestion(saved,profile,{slow=false,proven=false}={},now=Date.now()) {
  if(slow)return {profile,slow:now};
  return !proven && now-(saved.slow??-Infinity)<day ? saved : {...saved,profile};
}

const pause=20, longest=600;

// One slow second is a hiccup, a few in a row lower the resolution. If a higher
// one proves too expensive, the next attempts come later and later.
export class FrameMonitor {
  constructor(suggest=()=>{},phone=false){
    this.suggest=suggest;
    this.phone=phone;
    this.retry=this.trial=0;
    this.wait=pause;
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
    this.retry=Math.max(0,this.retry-dt);
    this.trial=Math.max(0,this.trial-dt);
    if(this.warmup>0){
      this.warmup-=dt;
      return index;
    }
    this.seconds+=dt;
    this.frames++;
    if(this.seconds<1 || this.frames<3)return index;
    const fps=this.frames/this.seconds;
    this.seconds=this.frames=0;
    // Two seconds under 16 FPS or three under 27. Six above 49 or twelve above 37.
    this.slow=fps<27 ? this.slow+(fps<16?2:1) : 0;
    this.fast=fps>37 ? this.fast+(fps>49?2:1) : 0;
    const {profile}=steps[index],lowest=lowestStep(profile,this.phone);
    if(this.slow>=3){
      this.wait=this.trial ? Math.min(longest,this.wait*2) : pause;
      this.retry=this.wait;
      this.trial=0;
      this.reset();
      if(index===lowest){
        if(!profile)return index;
        this.suggest(0,{slow:true});
        return baseStep(0);
      }
      const next=fps<16 ? lowest : index-1;
      // On a phone the lowest resolution is a stopgap: the next level needs less detail.
      this.suggest(next===lowest&&this.phone ? Math.max(0,profile-1) : profile,{slow:true});
      return next;
    }
    if(this.fast>=12 && !this.retry){
      this.reset();
      if(index<baseStep(profile)){
        this.trial=30;
        // The slow moment has passed, so the next level keeps this profile.
        if(index+1===baseStep(profile))this.suggest(profile,{proven:true});
        return index+1;
      }
      if(profile<profiles.length-1)this.suggest(profile+1);
    }
    return index;
  }
}
