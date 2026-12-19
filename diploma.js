import {canEnter,record,secrets} from './shared/journal.js?v=20261219-3';

const $=s=>document.querySelector(s);
if(!record('village').finished||!canEnter('village')){
  location.replace('./index.html'+new URL(import.meta.url).search);
}else{
  $('main').hidden=false;
  const canvas=$('#certificate'),g=canvas.getContext('2d');
  const green='#104942',red='#a02c3e',gold='#b47b22',paper='#fff6df';
  function disk(x,y,r,color){
    g.fillStyle=color;
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  }
  function star(x,y,r,color){
    g.fillStyle=color;g.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,s=i%2?r*.46:r;
      g.lineTo(x+Math.sin(a)*s,y-Math.cos(a)*s);
    }
    g.closePath();g.fill();
  }
  function draw(){
    const name=$('#name').value.trim()||'..................................................';
    g.fillStyle=green;g.fillRect(0,0,2100,1440);
    g.fillStyle=paper;g.fillRect(48,48,2004,1344);
    for(const n of [24,75,84]){
      g.strokeStyle='#e2b856';g.lineWidth=n===75?6:3;
      g.strokeRect(n,n,2100-n*2,1440-n*2);
    }
    for(const x of [0,2100])for(const y of [0,1440]){
      g.save();g.translate(x,y);g.scale(x?-1:1,y?-1:1);
      for(const a of [.13,1.44,.78]){
        g.save();g.rotate(a);
        for(let i=1;i<12;i++){
          for(const s of [-1,1]){
            g.fillStyle=i%2?'#286b51':green;
            g.beginPath();g.ellipse(32*i,24*s,55-i*1.6,13,s*.61,0,7);g.fill();
          }
        }
        g.restore();
      }
      for(const [u,v] of [[85,99],[115,135],[134,86],[194,165],[166,216]])disk(u,v,24,red);
      star(287,151,35,gold);star(170,313,22,gold);
      g.restore();
    }
    function text(str,y,size,color=green,font='Georgia,serif'){
      g.textAlign='center';g.fillStyle=color;g.font='bold '+size+'px '+font;
      g.fillText(str,1050,y,1660);
    }
    for(let i=-2;i<=2;i++)star(1050+i*91,186+Math.abs(i)*10,i===0?48:31,gold);
    text('DIPLOMĂ DE CRĂCIUN',365,110,red);
    text('Se acordă lui',480,51);
    text(name,621,107,green);
    g.fillStyle=gold;g.fillRect(485,661,1130,4);
    text('pentru curaj, îndemânare, bunătate și pentru ajutorul oferit',775,49);
    text('lui Bubu în aventura de salvare a magiei Crăciunului.',844,49);
    text('Ajutor de nădejde al Moșului',1004,78,red);
    text(secrets()===9?'Marele explorator   ·   Crăciun 2026':'Crăciun 2026',1101,47,gold);
    text('Cu drag,',1216,40);
    text('Prof. ing. Robert Ștefan și Bubu',1281,48);
  }
  $('#name').oninput=draw;
  $('#print').onclick=()=>window.print();
  $('#download').onclick=()=>canvas.toBlob(blob=>{
    const a=document.createElement('a');
    a.download='Diploma-de-Craciun-Bubu.png';a.href=URL.createObjectURL(blob);
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  });
  draw();
}
