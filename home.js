import {read,write,record,stars,secrets,canEnter} from './shared/journal.js?v=20261219-3';
const release=new URL(import.meta.url).search;
const {levels,playUrl}=await import('./levels/catalog.js'+release);
const $=s=>document.querySelector(s);
const dialog=$('dialog');
dialog.onclose=()=>write('intro',true);
$('#story').onclick=()=>dialog.showModal();
if(!read('intro',false))dialog.showModal();

const cards=levels.map((level,i)=>{
  const link=document.createElement('a');
  const bonus=level.id==='village';
  link.innerHTML=`
    <div class="picture"><img src="./assets/previews/${level.id}.webp${release}" width="800" height="480" alt=""></div>
    <span class="number" aria-hidden="true">${bonus?'★':i+1}</span>
    <div class="title">${level.title}
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
    </div>
    <span class="progress"></span><span class="status"></span>`;
  if(bonus)link.className='bonus';
  $('nav').append(link);
  return {link,level};
});
function refresh(){
  const count=stars(),found=secrets();
  const sound=read('sound',true);
  $('#sound').textContent=sound?'Sunet pornit':'Sunet oprit';
  $('#sound').setAttribute('aria-pressed',String(sound));
  $('#collection').textContent='★ '+count+'/9 steluțe  ·  '+found+'/9 insigne  ·  '+
    (found===9?'Marele explorator':count===9?'Ai adunat toate steluțele!':count>=5?'Drumul spre Moșul e deschis!':'Cu 5 steluțe ajungi la Moșul');
  document.body.classList.toggle('all-stars',count===9);
  $('#diploma').hidden=!record('village').finished;
  for(const {link,level} of cards){
    const {id}=level;
    const saved=record(id),locked=!canEnter(id);
    if(locked)link.removeAttribute('href');
    else link.href=playUrl(level);
    link.classList.toggle('locked',locked);
    link.querySelector('.progress').textContent=locked?'★ '+count+'/5':
      (saved.finished?(id==='village'?'Coroană':'★'):'')+(saved.secret?' ✓ Bonus':'');
    link.querySelector('.status').textContent=locked?'Ai nevoie de 5 steluțe':
      saved.objective?'Continuă • '+saved.objective:saved.finished?'Explorează din nou':id==='village'?'Spre atelierul Moșului':'';
    if(saved.badge){
      const badge=document.createElement('small');
      badge.textContent='✦ '+saved.badge;
      link.querySelector('.status').append(badge);
    }
  }
}
$('#sound').onclick=()=>{write('sound',!read('sound',true));refresh()};
refresh();
window.addEventListener('pageshow',refresh);
window.addEventListener('storage',refresh);

// The menu uses a single still background, with no WebGL context or game loop.
const canvas=document.querySelector('#winter');
function drawWinter(){
  const w=innerWidth,h=innerHeight;
  const ratio=Math.min(1.5,devicePixelRatio);
  canvas.width=w*ratio;
  canvas.height=h*ratio;
  const c=canvas.getContext('2d');
  c.scale(ratio,ratio);
  let seed=594;
  function random(){
    seed=(1664525*seed+1013904223)>>>0;
    return seed/4294967296;
  }
  for(let i=0;i<Math.min(800,w*h/1800);i++){
    const x=random()*w,y=random()*h;
    c.fillStyle='rgba(245,249,255,'+(.13+random()*.66)+')';
    c.beginPath();c.arc(x,y,random()*1.55+.33,0,Math.PI*2);c.fill();
    if(i%11===0){
      c.beginPath();
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,r=j%2?1.4:5;
        c.lineTo(x+Math.sin(a)*r,y+Math.cos(a)*r*1.5);
      }
      c.fill();
    }
  }
  for(let layer=0;layer<3;layer++){
    c.fillStyle=['#264967','#153451','#0a203d'][layer];
    for(let i=0;i<46;i++){
      const x=random()*w;
      const side=Math.abs(x/w-.5)*2;
      const length=h*(.12+side*.27+random()*.24-layer*.07);
      for(let j=0;j<7;j++){
        const y=h-length+j*length*.13;
        const r=length*(.065+j*.032);
        c.beginPath();c.moveTo(x,y);
        c.lineTo(x+r,y+length*.29);c.lineTo(x,y+length*.25);
        c.lineTo(x-r,y+length*.29);c.fill();
      }
    }
  }
  for(let layer=0;layer<2;layer++){
    c.fillStyle=layer?'#dcecff':'#85b1d6';
    c.beginPath();
    c.moveTo(0,h);c.lineTo(0,h*(.89+layer*.04));
    c.quadraticCurveTo(w*.44,h*(1.09-layer*.04),w,h*(.87+layer*.07));
    c.lineTo(w,h);c.fill();
  }
  // Strings of warm lamps frame the title.
  for(const side of [-1,1]){
    c.save();
    if(side===1){c.translate(w,0);c.scale(-1,1)}
    const width=Math.min(w*.28,415);
    const depth=Math.min(h*.122,width*.31);
    const wire=t=>depth*(1-t*t)-12;
    c.lineWidth=3;c.strokeStyle='#071525';
    c.beginPath();
    for(let i=0;i<=100;i++)c.lineTo(i*width/100,wire(i/100));
    c.stroke();
    const bulbs=Math.ceil(width/44);
    for(let i=0;i<bulbs;i++){
      const t=(i+.41)/bulbs;
      c.save();
      c.translate(t*width,wire(t));
      c.rotate(.38*Math.sin(i*12+side));
      const size=w<600?.66:1;
      c.scale(size,size);
      const halo=c.createRadialGradient(0,14,0,0,14,28);
      halo.addColorStop(0,'#ffb224ce');halo.addColorStop(1,'#ffb22400');
      c.fillStyle=halo;c.fillRect(-28,-14,56,56);
      c.fillStyle='#59482d';c.fillRect(-4,0,8,9);
      c.fillStyle='#fff4bc';c.beginPath();c.ellipse(0,14,4.6,7.8,0,0,Math.PI*2);c.fill();
      c.restore();
    }
    c.restore();
  }
}
drawWinter();
addEventListener('resize',drawWinter);
