// The original gift hunt remains intact under bubu-gift:v1.
const prefix='bubu-christmas:v2:';
const memory=new Map();
export function read(key,fallback){
  try{
    return JSON.parse(localStorage.getItem(prefix+key)) ?? fallback;
  }catch{return memory.get(key) ?? fallback}
}
export function write(key,value){
  memory.set(key,value);
  try{localStorage.setItem(prefix+key,JSON.stringify(value))}catch{}
}

export function record(id){
  const data=read(id,{});
  return {
    step:Number.isInteger(data.step)&&data.step>=0?data.step:0,
    data:data.data && typeof data.data==='object'?data.data:{},
    finished:!!data.finished, finalCleared:!!data.finalCleared,
    objective:typeof data.objective==="string"?data.objective:"",
    position:data.position
  };
}

export const prizes={
  room:['head','Căciulă de Moș','🎅'],
  lab:['eyes','Ochelari','👓'],
  kitchen:['head','Bonetă de bucătar','🧑‍🍳'],
  house:['neck','Fular tradițional','🧣'],
  yard:['head','Pălărie','🎩'],
  forest:['head','Cornițe de ren','🦌'],
  market:['bow','Fundiță aurie','🎀'],
  station:['head','Șapcă de conductor','🧢'],
  school:['medal','Medalie','🏅'],
  village:['head','Coroană magică','👑']
};
export const mainIds=Object.keys(prizes).filter(id=>id!=='village');
export const stars=()=>mainIds.filter(id=>record(id).finished).length;
export const finals=()=>mainIds.filter(id=>record(id).finalCleared).length;
export const canEnter=id=>id!=='village'||stars()===mainIds.length;
export const outfit=()=>Object.values(read('outfit',{})).filter(id=>prizes[id]&&record(id).finished);
export const wingsEnabled=()=>finals()===mainIds.length&&read('wings',true);
