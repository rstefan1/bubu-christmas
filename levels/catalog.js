export const levels = [
  {id:'room', title:'Camera de Crăciun', load:()=>import('../room/room.js')},
  {id:'lab', title:'Laboratorul de informatică', load:()=>import('./lab.js')},
  {id:'kitchen', title:'Bucătăria', load:()=>import('./kitchen.js')},
  {id:'house', title:'Casa bunicilor', load:()=>import('./house.js')},
  {id:'yard', title:'Curtea înzăpezită', load:()=>import('./yard.js')},
  {id:'forest', title:'Pădurea fermecată', load:()=>import('./forest.js')},
  {id:'market', title:'Târgul de Crăciun', load:()=>import('./market.js')},
  {id:'station', title:'Gara de munte', load:()=>import('./station.js')},
  {id:'school', title:'Curtea școlii', load:()=>import('./school.js')}
];

export function playUrl(level){
  return './play.html?level='+level.id;
}
