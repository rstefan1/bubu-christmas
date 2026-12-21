import {read,write,record,stars,finals,canEnter} from './shared/journal.js?v=20261220-15';
const release=new URL(import.meta.url).search;
const {levels,playUrl}=await import('./levels/catalog.js'+release);
const $=s=>document.querySelector(s);
const dialog=$('dialog');
dialog.onclose=()=>write('intro',true);
$('#story').onclick=()=>dialog.showModal();
if(!read('intro',false))dialog.showModal();

const cards=levels.map((level,i)=>{
  const link=document.createElement('a');
  const village=level.id==='village';
  link.innerHTML=`
    <div class="picture"><img src="./assets/previews/${level.id}.webp${release}" width="800" height="480" alt=""></div>
    <span class="number" aria-hidden="true">${village?'★':i+1}</span>
    <div class="title">${level.title}
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
    </div>
    <span class="progress"></span><span class="status"></span>`;
  if(village)link.className='village';
  $('nav').append(link);
  return {link,level};
});
function refresh(){
  const count=stars(),found=finals();
  const sound=read('sound',true);
  $('#sound').textContent=sound?'Sunet pornit':'Sunet oprit';
  $('#sound').setAttribute('aria-pressed',String(sound));
  $('#collection').textContent='★ '+count+'/9 steluțe  ·  '+
    (found===9?'Marele explorator • Aripi magice':canEnter('village')?'Aripi magice • '+found+'/9 finale':'Cu 9 steluțe ajungi la Moșul');
  document.body.classList.toggle('all-stars',count===9);
  $('#diploma').hidden=!canEnter('village')||!record('village').finished;
  for(const {link,level} of cards){
    const {id}=level;
    const saved=record(id),locked=!canEnter(id);
    if(locked)link.removeAttribute('href');
    else link.href=playUrl(level);
    link.classList.toggle('locked',locked);
    link.querySelector('.progress').textContent=locked?'★ '+count+'/9':
      (saved.finished?(id==='village'?'Coroană':'★'):'');
    link.querySelector('.status').textContent=locked?'Ai nevoie de 9 steluțe':
      saved.objective?'Continuă • '+saved.objective:saved.finished&&id!=='village'&&!saved.finalCleared?'Joacă noua finală':saved.finished?'Explorează din nou':id==='village'?'Spre atelierul Moșului':'';

  }
}
$('#sound').onclick=()=>{write('sound',!read('sound',true));refresh()};
refresh();
window.addEventListener('pageshow',refresh);
window.addEventListener('storage',refresh);
