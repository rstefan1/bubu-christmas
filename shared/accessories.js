import * as T from '../vendor/three.module.min.js';
import {ball,box,cylinder,group,line,mesh,star,batch,mat,cloth,gold} from './art.js';

export function equip(root,items){
  const red=mat(0xc11933,cloth),cream=mat(0xfff0d7,cloth),dark=0x201e37;
  const g=group(root),head=group(g,0,1.08,.56);
  for(const id of items){
    switch(id){
      case 'room':
        cylinder(head,red,0,.24,0,.14,.42,.55);
        ball(head,cream,0,.013,0,.47,.108,.465);
        ball(head,red,.11,.44,0,.22,.141,.15).rotation.z=-.42;
        ball(head,cream,.32,.34,0,.126);
        break;
      case 'lab':
        for(const s of [-1,1]){
          mesh(g,0x293d78,new T.TorusGeometry(.119,.014,7,26),s*.137,.796,1.072);
          line(g,0x293d78,[[s*.258,.8,1.07],[s*.392,.787,.913],[s*.47,.762,.62]],.014);
        }
        box(g,gold,0,.788,1.073,.066,.017,.024);
        break;
      case 'kitchen':
        cylinder(head,cream,0,.16,0,.394,.364,.36);
        for(let i=0;i<6;i++)ball(head,cream,.257*Math.cos(i*1.047),.391,.257*Math.sin(i*1.047),.23,.215,.23);
        ball(head,cream,0,.48,0,.296,.206,.296);
        break;
      case 'house':
        mesh(g,red,new T.TorusGeometry(.493,.074,8,36),0,.626,.36).rotation.x=Math.PI/2;
        for(const s of [-1,1]){
          box(g,red,s*.512,.451,.48,.12,.485,.18,.039);
          for(let i=0;i<3;i++)box(g,cream,s*.514,.26+i*.135,.48,.122,.041,.19);
        }
        break;
      case 'yard':
        cylinder(head,dark,0,.03,0,.514,.52,.064);
        cylinder(head,dark,0,.313,0,.39,.33,.53);
        cylinder(head,red,0,.159,0,.357,.346,.12);
        break;
      case 'forest':
        for(const s of [-1,1]){
          line(head,0x86422a,[[.27*s,-.067,0],[.45*s,.232,0],[.49*s,.49,-.08]],.054);
          for(let i=0;i<2;i++)line(head,0x86422a,[[.412*s,.141+i*.144,0],[.6*s,.215+i*.16,0],[.633*s,.32+i*.17,0]],.04);
          ball(head,red,.27*s,0,0,.081);
        }
        break;
      case 'market':
        for(const s of [-1,1]){
          ball(g,gold,.191*s,1.092,-.46,.167,.075,.16);
          box(g,gold,.125*s,1.026,-.695,.119,.047,.29,.02).rotation.x=-.37;
        }
        ball(g,red,0,1.11,-.46,.089);
        break;
      case 'station':
        cylinder(head,0x15356b,0,.131,0,.45,.357,.257);
        ball(head,0x183a77,0,.251,0,.473,.123,.45);
        cylinder(head,gold,0,.101,0,.398,.387,.05);
        ball(head,dark,0,.029,.319,.365,.036,.26);
        star(head,gold,0,.221,.436,.089);
        break;
      case 'school':
        for(const s of [-1,1])line(g,0x22428a,[[.4*s,.846,.31],[.558*s,.59,.39],[.45*s,.35,.582],[0,.228,.765]],.028);
        cylinder(g,gold,0,.206,.798,.146,.146,.036).rotation.x=Math.PI/2;
        star(g,red,0,.206,.82,.113);
        break;
      case 'village':
        cylinder(head,gold,0,.144,0,.449,.38,.26);
        for(let i=0;i<8;i++){
          const point=group(head);point.rotation.y=i*Math.PI/4;
          cylinder(point,gold,0,.342,.402,.02,.16,.355,4);
          ball(point,red,0,.501,.402,.056);
          ball(point,0x146e85,0,.126,.42,.057);
        }
    }
  }
  batch(g);
  return g;
}
