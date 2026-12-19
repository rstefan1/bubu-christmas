const key=id=>'bubu-gift:v1:'+id;

export function loadProgress(id){
  try{
    const saved=JSON.parse(localStorage.getItem(key(id)));
    if(Array.isArray(saved?.delivered))return saved;
  }catch{
    // Private browsing or a damaged save must not block play.
  }
  return {delivered:[],held:null,finished:false};
}

export function saveProgress(id,progress){
  try{
    localStorage.setItem(key(id),JSON.stringify(progress));
  }catch{
    // The current round can continue without persistent storage.
  }
}
