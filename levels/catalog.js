// Carry the entry script's release through navigation and lazy imports.
const release=new URL(import.meta.url).search;

export const levels = [
  {id:'room', title:'Camera de Crăciun', load:()=>import('../room/room.js'+release)},
  {id:'lab', title:'Laboratorul de informatică', load:()=>import('./lab.js'+release)},
  {id:'kitchen', title:'Bucătăria', load:()=>import('./kitchen.js'+release)},
  {id:'house', title:'Casa bunicilor', load:()=>import('./house.js'+release)},
  {id:'yard', title:'Curtea înzăpezită', load:()=>import('./yard.js'+release)},
  {id:'forest', title:'Pădurea fermecată', load:()=>import('./forest.js'+release)},
  {id:'market', title:'Târgul de Crăciun', load:()=>import('./market.js'+release)},
  {id:'station', title:'Gara de munte', load:()=>import('./station.js'+release)},
  {id:'school', title:'Curtea școlii', load:()=>import('./school.js'+release)},
  {id:'village', title:'Satul lui Moș Crăciun', load:()=>import('./village.js'+release)}
];

export function playUrl(level){
  const params=new URLSearchParams(release);
  params.set('level',level.id);
  return './play.html?'+params;
}
