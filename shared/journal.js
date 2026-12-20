// The original gift hunt remains intact under bubu-gift:v1.
const prefix='bubu-christmas:v2:';
const memory=new Map();
let backup;

function local(key){
  try{return localStorage.getItem(prefix+key)}catch{return null}
}
function store(key,json){
  memory.set(key,json);
  try{localStorage.setItem(prefix+key,json)}catch{}
}
export function read(key,fallback){
  try{return JSON.parse(local(key)??memory.get(key)??'null')??fallback}
  catch{return fallback}
}
export function write(key,value){
  const json=JSON.stringify(value);
  store(key,json);
  try{backup?.transaction('saves','readwrite').objectStore('saves').put(json,key)}catch{}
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

// Reload resumes a replay in this history entry without rolling back the main save.
export function checkpoint(id,save){
  const best=record(id);
  const behind=best.step>save.step||best.finished&&!save.finished||
    best.finalCleared&&!save.finalCleared;
  if(behind||history.state?.replay===id){
    const advance=!behind&&(save.step>best.step||save.finished&&!best.finished||
      save.finalCleared&&!best.finalCleared);
    try{history.replaceState(advance?null:{replay:id,save},'')}catch{}
    if(!advance)return;
  }
  write(id,save);
}

// Restore missing or damaged entries before checking level access.
function valid(key,json){
  if(json==null)return false;
  try{
    const value=JSON.parse(json);
    if(Object.hasOwn(prizes,key))return Number.isInteger(value?.step)&&value.step>=0;
    return value!=null;
  }catch{return false}
}
function restore(){
  return new Promise(resolve=>{
    const open=indexedDB.open('bubu-christmas:v2',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('saves');
    open.onerror=open.onblocked=()=>resolve();
    open.onsuccess=()=>{
      backup=open.result;
      backup.onversionchange=()=>backup.close();
      const transaction=backup.transaction('saves','readwrite');
      transaction.oncomplete=transaction.onabort=()=>resolve();
      const saves=transaction.objectStore('saves');
      for(const key of [...Object.keys(prizes),'intro','sound','quality','outfit','wings']){
        const request=saves.get(key);
        request.onsuccess=()=>{
          const primary=local(key),copy=request.result;
          if(valid(key,primary)){
            if(primary!==copy)saves.put(primary,key);
          }else if(valid(key,copy))store(key,copy);
        };
      }
    };
  });
}
try{await restore()}catch{/* IndexedDB can be disabled independently of localStorage. */}
