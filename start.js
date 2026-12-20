import {canEnter} from './shared/journal.js?v=20261220-15';

const release=new URL(import.meta.url).search;
const {levels}=await import('./levels/catalog.js'+release);
const id=new URLSearchParams(location.search).get('level');
// Resolve the route before loading WebGL or opening any save for writing.
if(!levels.some(l=>l.id===id)||!canEnter(id)){
  location.replace('./index.html'+release);
}else{
  await import('./game.js'+release);
}
