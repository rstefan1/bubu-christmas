import * as T from '../vendor/three.module.min.js';
import {group,ball,mesh,line,batch,shadow,paint,mat,detail} from './art.js?v=20261219-6';

const dark=0x291e1a,ivory=0xfff3db,pink=0xe69188,copper=0xb75c28;
const eyes=mat(0x19131a,null,.65);
const coats=new Map();
let texture;
function coat(color){
  if(!texture)texture=paint(256,256,ctx=>{
    ctx.fillStyle='#efeae3';ctx.fillRect(0,0,256,256);
    for(let i=0;i<13000;i++){
      const x=Math.random()*256,y=Math.random()*256;
      ctx.strokeStyle=i%3?'#fffef553':'#44241431';
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+Math.sin(x*.05)*1.6,y+2+Math.random()*9);ctx.stroke();
    }
  });
  if(!coats.has(color))coats.set(color,mat(color,texture,.007));
  return coats.get(color);
}

// Loft elliptical sections along a curved spine. Each row specifies the
// height, width, depth and forward offset of a cross section.
function shape(parent,color,x,y,z,sections){
  const n=detail?22:14;
  const geometry=new T.PlaneGeometry(1,1,n,sections.length-1);
  const a=geometry.attributes.position;
  sections.forEach(([h,w,d,offset=0],j)=>{
    for(let i=0;i<=n;i++){
      const angle=Math.PI*2*i/n;
      a.setXYZ(j*(n+1)+i,w*Math.sin(angle),h,d*Math.cos(angle)+offset);
    }
  });
  geometry.computeVertexNormals();
  return mesh(parent,color,geometry,x,y,z);
}
const oval=new T.SphereGeometry(1,16,12);
function soft(g,m,x,y,z,w,h=w,d=w){
  return ball(g,m,x,y,z,w,h,d,oval);
}
function eye(g,x,y,z,r,iris,slit=false){
  const e=group(g,x,y,z);
  e.rotation.y=Math.sign(x)*.37;
  soft(e,dark,0,0,0,r*1.14,r*1.1,r*.71);
  soft(e,iris,0,0,.18*r,r,.95*r,.62*r);
  soft(e,eyes,0,.03*r,.56*r,r*(slit?.38:.73),.87*r,.41*r);
  soft(e,0xffffff,-r*.25,r*.4,r*.92,r*.19);
}
function ear(g,s,x,y,z,fur,h,w,spread,inside=pink){
  const e=group(g,x*s,y,z);
  e.rotation.z=-s*spread;
  e.rotation.y=s*.27;
  shape(e,fur,0,0,0,[[h,.008,.008,-.075],[h*.76,w*.53,.095,-.07],
    [h*.38,w,.141,-.03],[0,w*.88,.123],[.001,.001,.001]]);
  shape(e,inside,0,.06,.062,[[h*.78,.004,.004,-.055],[h*.48,w*.42,.068],
    [h*.22,w*.66,.087],[0,w*.49,.067],[.001,.001,.001]]);
}
function paws(g,s,x,z,fur,size=.16){
  for(let i=-1;i<=1;i++)soft(g,fur,s*x+i*size*.61,.1,z-.027*Math.abs(i),size*.55,.096,size*1.18);
}
function whiskers(g,s,y,z){
  for(let k=-1;k<=1;k++)line(g,ivory,[[s*.14,y,z],[s*.38,y+k*.055,z+.063],
    [s*(.78-.05*k),y-.07+k*.14,z-.03]],.006,9);
}

function pet(g,type){
  const rabbit=type==='rabbit',fox=type==='fox',cat=type==='cat';
  const fur=coat(rabbit?0xb7abb0:fox?0xe36623:0xed963e),bib=coat(ivory);
  const stripe=coat(fox?0x522d26:copper);
  const length=rabbit?.82:.97;
  shape(g,fur,0,0,0,[[1.65,.13,.16,.32],[1.44,.36,.38,.31],
    [1.12,.46,.6,.14],[.85,.49,length*.83,-.045],[.55,.47,length,-.14],
    [.23,.4,length*.91,-.16],[.09,.24,.64,-.18],[.075,.01,.01]]);
  soft(g,bib,0,.99,.54,.34,.55,.24).rotation.x=.29;
  const head=group(g,0,1.56,.54);
  shape(head,fur,0,0,0,[[.54,.02,.02,-.05],[.485,.28,.26,-.04],
    [.364,.448,.402],[.12,.54,.495],[-.07,fox?.588:.53,.48],
    [-.27,.42,.421,.035],[-.41,.23,.26,.12],[-.43,.02,.02,.13]]);
  const snout=fox?.814:rabbit?.568:.531;
  for(const s of [-1,1]){
    soft(g,fur,.392*s,.47,-.37,.275,.452,.55).rotation.x=-.37;
    soft(g,bib,.486*s,.123,-.034,.177,.122,.39);
    soft(g,fur,.219*s,.585,.51,.157,.488,.18).rotation.x=-.1;
    soft(g,fox?stripe:bib,.22*s,.303,.58,.122,.268,.127).rotation.x=-.15;
    paws(g,s,.219,.686,fox?stripe:bib);
    if(rabbit){
      const pinna=group(head,.219*s,.348,-.065);
      pinna.rotation.z=-s*.18;pinna.rotation.x=-.16;
      soft(pinna,fur,0,.54,0,.169,.68,.122);
      soft(pinna,coat(0xe4a39a),0,.566,.047,.107,.55,.085);
    }else{
      ear(head,s,.326,.278,-.041,fox?stripe:fur,fox?.668:.53,.245,.31,fox?ivory:pink);
    }
    if(fox){
      soft(head,bib,.321*s,-.165,.26,.315,.147,.21).rotation.z=s*.37;
      soft(head,dark,.182*s,.005,.456,.063,.151,.039).rotation.z=-s*.72;
    }
    if(cat){
      for(let j=0;j<2;j++){
        soft(head,stripe,.419*s,-.026-j*.116,.292,.129,.03,.046).rotation.y=s*.73;
        soft(g,stripe,.596*s,.55+j*.156,-.32,.05,.038,.238).rotation.x=.22;
      }
    }
    eye(head,s*(rabbit?.32:.24),.114,rabbit?.371:.427,rabbit?.083:.102,cat?0x9eb055:0xa9632a,cat);
    soft(head,bib,s*.116,-.161,snout-.122,.181,.14,fox?.249:.173);
    whiskers(head,s,-.163,snout+.005);
    line(head,dark,[[0,-.191,snout+.014],[s*.061,-.222,snout+.018],[s*.115,-.21,snout+.022]],.011);
  }
  if(cat)for(let i=-1;i<=1;i++){
    soft(head,stripe,i*.117,.349,.35,.041,.161,.05).rotation.x=-.76;
  }
  if(fox)soft(head,fur,0,-.045,.577,.185,.168,.325).rotation.x=.27;
  soft(head,bib,0,-.262,snout-.145,.177,.104,.158);
  soft(head,fox?eyes:pink,0,-.092,snout+.076,.093,.063,.07);
  if(rabbit)soft(g,bib,0,.52,-1,.27);
  if(fox){
    const tail=group(g,.39,.33,-.77);
    tail.rotation.z=-1.24;
    shape(tail,fur,0,0,0,[[1.66,.214,.205,.415],[1.3,.345,.33,.15],
      [.83,.354,.38,-.045],[.34,.235,.22,-.1],[0,.127,.13]]);
    shape(tail,bib,0,0,0,[[2.04,.005,.005,.976],[1.86,.148,.156,.733],
      [1.66,.216,.208,.415],[1.58,.15,.13,.32]]);
  }
  if(cat){
    const path=new T.CatmullRomCurve3([[0,.3,-.82],[.8,.22,-.82],[1,.155,.01],[.81,.138,.64],[.47,.139,.82]].map(v=>new T.Vector3(...v)));
    for(let j=0;j<9;j++){
      const points=[0,.5,1].map(t=>path.getPoint((j+t)/9).toArray());
      line(g,j===8?bib:j%2?stripe:fur,points,.115,7);
    }
    soft(g,bib,.47,.139,.82,.114);
  }
}

function owl(g){
  const mantle=coat(0x75442d),chest=coat(0xe4c598),face=coat(0xffedcd);
  soft(g,mantle,0,1.01,0,.664,.94,.561);
  soft(g,chest,0,.978,.19,.554,.771,.484);
  for(let i=0;i<4;i++)for(let j=-2;j<=2;j++){
    const x=(j+i%2*.38)*.159,y=.525+i*.201;
    const z=.19+.484*Math.sqrt(1-(x/.554)**2-((y-.978)/.771)**2);
    soft(g,mantle,x,y,z,.035,.086,.02).rotation.z=x;
  }
  soft(g,mantle,0,1.869,0,.831,.688,.641);
  for(const s of [-1,1]){
    soft(g,mantle,.538*s,.998,-.1,.234,.766,.466).rotation.x=.31;
    for(let i=0;i<4;i++)soft(g,chest,.658*s,.65+i*.174,.176,.048,.03,.107);
    for(let j=-1;j<=1;j++)soft(g,0xbc7c33,.245*s+.093*j,.124,.27,.055,.086,.229);
    ear(g,s,.496,2.184,-.03,mantle,.49,.21,.53,chest);
    soft(g,chest,.312*s,1.862,.439,.418,.46,.206);
    soft(g,face,.312*s,1.862,.492,.368,.401,.198);
    eye(g,.299*s,1.902,.657,.217,0xffac20);
    soft(g,face,.292*s,2.136,.66,.322,.07,.092).rotation.z=.265*s;
  }
  shape(g,0xba782a,0,1.704,.66,[[.146,.016,.018],[.02,.101,.121,.036],[-.182,.005,.006,.113]]);
}

function deer(g,santa){
  const fur=coat(santa?0x805034:0xbf7343),light=coat(ivory),hoof=coat(0x3e2e26);
  soft(g,fur,0,1.336,0,.539,.626,1.123);
  soft(g,light,0,1.058,.061,.434,.373,.902);
  soft(g,fur,0,1.876,.811,.407,.865,.426).rotation.x=.316;
  soft(g,light,0,1.928,1.079,.287,.742,.216).rotation.x=.39;
  const head=group(g,0,2.516,1.064);
  soft(head,fur,0,0,0,.462,.488,.54);
  soft(head,fur,0,-.091,.366,.326,.334,.488).rotation.x=.36;
  soft(head,light,0,-.248,.57,.292,.205,.341);
  soft(head,santa?0xd22122:eyes,0,-.175,.853,.171,.128,.132);
  soft(g,light,0,1.501,-1.061,.177,.318,.156).rotation.x=-.69;
  for(const s of [-1,1]){
    eye(head,s*.309,.08,.352,.108,0x71412b);
    ear(head,s,.322,.196,-.072,fur,.693,.186,1.01,ivory);
    for(const z of [-.694,.634]){
      const leg=group(g,.319*s,0,z);
      shape(leg,fur,0,0,0,[[1.74,.065,.132],[1.314,.214,.341],[1,.196,.249],
        [.617,.099,.111,z*.208],[.225,.074,.078],[.129,.09,.093]]);
      soft(leg,hoof,0,.112,.054,.108,.122,.165);
    }
    if(!santa){
      for(let j=0;j<7;j++){
        const y=1.48+.134*(j%2),z=-.8+j*.182;
        const x=.539*Math.sqrt(1-((y-1.336)/.626)**2-(z/1.123)**2);
        soft(g,light,s*x,y,z,.031,.053,.058);
      }
    }else{
      line(head,hoof,[[.197*s,.29,0],[.386*s,.747,-.16],[.864*s,1.18,-.114]],.058);
      for(let i=0;i<3;i++){
        const x=.33+.161*i,y=.616+.172*i;
        line(head,hoof,[[s*x,y,-.132],[s*(x-.05),y+.235,-.133],[s*x,y+.396,-.112]],.044);
      }
    }
  }
}

export function wildlife(parent,type,x,z,scale=1){
  const g=group(parent,x,.025,z);
  if(type==='owl')owl(g);
  else if(type==='deer'||type==='reindeer')deer(g,type==='reindeer');
  else pet(g,type);
  batch(g);
  shadow(g,0,0,0,3.8,4,.63);
  g.scale.setScalar(scale);
  return g;
}

// Carousel carvings face the tangent of the rotating deck.
export function pony(parent,saddle,color){
  const g=group(parent),fur=coat(color),mane=coat(0x48251e);
  const leather=0x5c3022,brass=0xf5bd51;
  g.rotation.y=Math.PI/2;
  // From chest to rump, with a dip behind the withers.
  shape(g,fur,0,0,0,[[1.42,.01,.01],[1.33,.32,.42],[1.04,.47,.63],
    [.62,.51,.69],[.14,.55,.63],[-.4,.51,.55,-.03],[-.91,.54,.64,-.09],
    [-1.23,.46,.56,-.1],[-1.46,.28,.34,-.1],[-1.53,.01,.01,-.1]]).rotation.x=Math.PI/2;
  shape(g,fur,0,0,0,[[1.86,.08,.09,1.34],[1.71,.26,.34,1.21],
    [1.44,.32,.43,1.12],[1.05,.36,.51,1.04],[.58,.44,.62,.91],[0,.41,.42,.92]]);
  shape(g,mane,0,0,0,[[1.9,.02,.03,1.25],[1.8,.14,.27,1.12],
    [1.54,.21,.26,.86],[1.14,.23,.26,.64],[.83,.21,.29,.45],[.58,.05,.06,.18]]);
  const head=group(g,0,1.53,1.33);
  head.rotation.x=.69;
  shape(head,fur,0,0,0,[[1,.2,.17],[.72,.23,.24],[.43,.27,.31],
    [.17,.345,.405,.04],[-.11,.34,.39,.07],[-.31,.24,.25,.07],[-.4,.01,.01]]).rotation.x=Math.PI/2;
  soft(head,coat(0x83564a),0,-.018,.956,.238,.215,.239);
  soft(head,leather,0,0,.76,.259,.26,.067);
  soft(head,mane,0,.37,.09,.16,.09,.28).rotation.x=.32;
  // Blanket, raised seat and cantle.
  soft(g,saddle,0,.52,-.13,.62,.18,.72);
  soft(g,leather,0,.645,-.12,.48,.156,.55);
  soft(g,leather,0,.73,-.59,.43,.15,.18);
  for(const s of [-1,1]){
    eye(head,s*.292,.093,.234,.078,0x854124);
    ear(head,s,.193,.214,-.132,fur,.466,.106,.23,mane);
    soft(head,dark,.182*s,.051,1.069,.046,.054,.072);
    line(head,leather,[[.25*s,0,.78],[.351*s,-.067,.07],[.23*s,.32,-.17]],.028);
    soft(head,brass,.26*s,0,.76,.055);
    line(g,leather,[[.26*s,1.045,1.92],[.48*s,.71,1.15],[.49*s,.78,.26]],.026);
    soft(g,saddle,s*.504,.216,-.13,.094,.41,.59);
    line(g,leather,[[s*.34,.71,.12],[s*.606,.32,.12],[s*.593,-.18,.08]],.047);
    line(g,brass,[[s*.6,-.13,.08],[s*.6,-.39,.23],[s*.6,-.39,-.07],[s*.6,-.13,.08]],.032);
    for(let i=0;i<4;i++){
      const y=1.77-i*.24,z=1.13-i*.16;
      shape(g,mane,0,y,z,[[0,.03,.04],[-.17,.085,.13,-.15],
        [-.37,.071,.093,-.24],[-.56,.002,.003,-.31]]).rotation.z=s*.6;
    }
    // Stagger the stride. The front knees bend forward and the hocks back.
    const reach=s===1?.44:-.18;
    for(const front of [true,false]){
      const knee=front?.26+reach:-.32-reach*.45;
      const foot=front?reach*1.35-.08:-.34-reach;
      const lift=front&&s<0?.24:!front&&s>0?.16:0;
      const leg=group(g,s*.312,0,front?.94:-.94);
      shape(leg,fur,0,0,0,[[.4,.06,.09],[.04,.204,.355],[-.39,.196,.29,front?.09:.14],
        [-.7,.139,.176,knee*.57],[-.91,.123,.144,knee],[-1.06,.087,.11,knee*.63+foot*.37],
        [-1.51+lift,.082,.098,foot-.045],[-1.62+lift,.111,.123,foot]]);
      shape(leg,coat(ivory),0,-1.62+lift,foot,[[.12,.088,.108,-.04],
        [0,.119,.122],[-.16,.093,.114,.05]]);
      shape(leg,dark,0,-1.75+lift,foot,[[.055,.091,.11,.04],
        [-.1,.134,.184,.076],[-.14,.125,.18,.08],[-.14,.001,.001,.08]]);
    }
  }
  shape(g,mane,0,0,0,[[.51,.05,.05,-1.31],[.36,.15,.21,-1.53],
    [.04,.18,.22,-1.72],[-.51,.2,.235,-1.87],[-.87,.17,.19,-2.09],
    [-1.05,.105,.15,-2.37],[-1.11,.01,.01,-2.56]]);
}
