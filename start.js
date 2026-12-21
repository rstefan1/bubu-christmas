import {canEnter} from './shared/journal.js?v=20261220-15';

const release=new URL(import.meta.url).search;
async function start(){
  const wardrobe=document.querySelector('#model');
  if(!wardrobe){
    const {levels}=await import('./levels/catalog.js'+release);
    const id=new URLSearchParams(location.search).get('level');
    if(!levels.some(l=>l.id===id)||!canEnter(id)){
      location.replace('./index.html'+release);
      return;
    }
  }
  const {gl}=await import('./shared/graphics.js?v=20261221-2');
  if(gl)await import((wardrobe?'./wardrobe.js':'./game.js')+release);
}
await start();
