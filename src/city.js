import {infill} from './infill.js'
import {centralPark} from './central.js'
import {midtown,replaceTower} from './midtown.js'
import {uptown} from './uptown.js'
import {parkEdges} from './parkedges.js'
import {liberty,onLiberty} from './liberty.js'
import {unzlibSync,strFromU8} from 'fflate'
import {geometry,rand,pick,tint,resetSeed,centroid,inset,inside,rect,TAU} from './geom.js'
import {tradeCenter} from './landmarks.js'
import {bridges} from './bridges.js'
import {boats} from './boats.js'
import {deco} from './deco.js'
import {battery} from './battery.js'
import data from './district.js'
function northOf59th(x,z){return z<.55*x-8599&&x> -550&&x<7250&&z> -12500}
function uptownScene(g,reduced=false){
 g.transform();resetSeed(753)
 midtown(g,reduced);g.transform()
 uptown(g,reduced);g.transform()
 if(!reduced){infill(g);g.transform()}
 centralPark(g,reduced)
}
function isBattery(x,z){return x>-455&&z<560&&((x<-32&&z>-65)||(x<11&&z>132)||(x<260&&z>264))}
const stone=[0xe0d4be,0xe2d8c4,0xc2baa9,0xc8b499,0xc6b393,0xc7c4bd,0xa59b8e,0xc5b091,0xe9e4db,0xddd4bd,0xbda588];
const masonry=[0x905c4e,0x8e5649,0x754337,0x623b34,0x984b36,0xa86b4c,0xb8a18b,0xa2846b,0xbe9475,...stone.slice(0,3)];
const glass=[0x446a7e,0x3b697d,0x426371,0x437074,0x597d88,0x23455c,0x6994a1,0x283c47,0x2d525f,0x3a656c];
const roofColors=[0xa79d90,0xb3aba1,0x8b8983,0xb8b4ac,0x797675,0x595c5c,0x70706a,0x857f79,0x666867,0xa4a49c,0x9b9892];
const special={
1:[0x92a7af,4],2:[0x568aa0,5],5:[0x929998,2],15:[0x497789,2],16:[0x839f9c,4],17:[0xbdada0,1],18:[0x193949,2],21:[0xeee2cb,3],22:[0xc3b6a2,4],23:[0x24383d,4],25:[0xe2dbc8,1],27:[0xb1a595,1],31:[0xa9977e,3],32:[0xcfc8c1,3],33:[0x194655,2],35:[0xd1bc97,1],37:[0xb8ac9f,1],38:[0x538fa5,2],39:[0xdbcaaa,1],41:[0xc8b395,1],42:[0x87857c,4],44:[0x4d5252,3],45:[0x477376,2],48:[0xd8d1ba,1],51:[0xbc7943,1],54:[0xc3b7a4,3],57:[0xd9b384,1],59:[0x39565c,4],66:[0xbfb29c,1],68:[0x9f9787,3],73:[0xdec99c,1],76:[0xba7d60,1],77:[0x777673,3],80:[0x746f5f,4],82:[0xc4ae95,1],83:[0xb78a77,1],88:[0xb6896a,1],94:[0x9fb4a5,4],153:[0xccc2b2,1]};
function materials(i,h,raw){
 if(special[i])return special[i]
 let cl=(raw&&raw[0]==='#')?parseInt(raw.substring(1),16):0;
 if(h>90&&rand()<.34)return [pick(glass),pick([2,2,4])];
 if(cl){let delta=Math.max(cl>>16,(cl>>8)&255,cl&255)-Math.min(cl>>16,(cl>>8)&255,cl&255);if(delta>80)cl=0}
 let c=cl||pick(h>65?stone:masonry);
 return [c,h<55?pick([1,1,1,1,6]):pick([1,1,1,3,4])];
}
function buildings(g,b,parts,colors,far){
 const {box,poly,beam,ball,cyl,group,cap}=g;
 const handmade=new Set([0,6,7,8,12,20,26,28,43,47,56,2252]);
 function rooftop(p,height,col,style,i){
  let [x,z,A]=centroid(p),L=Math.sqrt(Math.abs(A));
  if(L<7||height<10||!inside(p,x,z))return;
  let r=0,l=0;
  for(let j=0;j<p.length;j++){let a=p[j],b=p[(j+1)%p.length],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>l){l=d;r=Math.atan2(b[1]-a[1],a[0]-b[0])}}
  const scale=Math.min(L,55);
  if(height>22||rand()<.38){
   let w=scale*(.18+rand()*.18),d=scale*(.15+rand()*.12),ht=Math.min(6.5,1+scale*.092);
   box(x,height+ht*.5,z,w,ht,d,tint(pick(roofColors),1.13),r);
   box(x,height+ht+.12,z,w+.45,.35,d+.45,0xc2c4be,r);
   if(height>92){
    for(let i=-1;i<=1;i++)cyl(x+Math.cos(r)*w*.27*i,height+ht+.42,z-Math.sin(r)*w*.27*i,Math.min(1.6,w*.112),Math.min(1.6,w*.112),.6,0x39484a,8);
    if(rand()<.67){let h=height+ht+rand()*12+4;beam([x,height+ht,z],[x,h,z],.19,0x96a1a5,4);ball(x,h,z,.43,.48,.43,0xed8a66,9)}
   }
  }
  if(height<18&&rand()>.11)return;
  for(let j=0;j<Math.min(16,L/3.25);j++){
   let a=x+(rand()-.5)*scale*.83,d=z+(rand()-.5)*scale*.83;
   if(!inside(p,a,d))continue;
   if(height<110&&j===1&&L>20&&rand()<.14){
    cyl(a,height+3,d,2.2,2,5.8,0x684a36,9);cyl(a,height+6.6,d,.25,2.6,1.55,0x393f41,9)
   }else box(a,height+.7,d,1.5+rand()*2.5,1.4,1.8+rand()*2.3,pick([0x959995,0xaaa49a,0xdcded9,0x69655d,0x5c5f5e]),r);
  }
 }
 group('Financial District');
 for(let i=0;i<b.length;i++){
  let [h,p]=b[i], [x,z,A]=centroid(p);
  if(handmade.has(i)||isBattery(x,z)||A<15||h<3)continue;
  if(i===457)p=inset(p,x,z,.79);
  if(i===450)group('Downtown blocks');
  let [c,st]=materials(i,h,colors[i]),layers=parts[i]||[[h,p,0]],near=(Math.hypot(x-250,z+420)<1550);
  if(h<8)st=0;
  if(!parts[i]&&h>95&&A>3500)layers=[[h*.35,p,0],[h,inset(p,x,z,.79),h*.35]];
  for(let j=0;j<layers.length;j++){
   let [y,q,low]=layers[j],isTop=(j===layers.length-1);
   let a=c,style=st;
   if(i===17&&j===5)y=210;
   if(i===27&&isTop)y=182;
   if(i===37&&isTop)y=163;
   if(i===22&&isTop){g.walls(q,inset(q,...centroid(q).slice(0,2),.52),208,227,0x394e4b);cap([inset(q,...centroid(q).slice(0,2),.52)],227,0x385956);continue}
   if(i===76&&low>=36){a=0x6c8c8d;style=4}
   if(i===45&&isTop){a=0xb9c3bc;style=0}
   if(i===25&&low>=195)style=0;
   if(i===5&&j>3)style=4;
   if(i===76&&low>=36)style=2;
   if(y<=low)continue;
   const top=y+3,base=low+2.94;
   const roof=pick(roofColors);
   poly(q,base,top,a,style,roof);
   if(near&&y>24&&(isTop||y-low>15)&&A>160){
    if(isTop||i<80){
     const [u,v,ar]=centroid(q);
     if(Math.abs(ar)>110){
      const ring=inset(q,u,v,1+Math.min(.036,1/Math.sqrt(Math.abs(ar))));
      let co=style===2||style===5?0x90a6aa:tint(a,1.1);
      if([51,153,66,71,73,82,41].includes(i)&&y>80)co=0x64938a;
      poly(ring,top-(h>120?1.8:.7),top+.32,co,0,co);
      cap([inset(q,u,v,.955)],top+.42,roof,11);
     }
    }
   }
   if(near&&h>=16&&(isTop||y-low>30)&&![17,27,37].includes(i)&&A>60)rooftop(q,top+.4,a,style,i);
   if(near&&y-low>49&&style!==2&&style!==5&&A>350&&i<500){
    const [u,v,ar]=centroid(q);
    let ex=inset(q,u,v,1.033);
    for(let hh of [top-4.2,base+5.7]){
     g.walls(ex,ex,hh-.52,hh+.45,tint(a,1.15));g.cap([ex,q],hh+.45,tint(a,1.07));
    }
   }
   if(y>=25&&near&&A>420&&isTop&&q.length>3&&![27,37,17,22].includes(i)){
    const [u,v,ar]=centroid(q);
    for(let k=0;k<q.length;k++){
     let a=q[k],b=q[(k+1)%q.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
     if(l<9)continue;
     let t=.19+rand()*.6,ts=Math.min(6,l*.25);
     let ox=a[0]+t*dx-dz/l*4,oz=a[1]+t*dz+dx/l*4;
     if(!inside(q,ox,oz))continue;
     let yaw=Math.atan2(-dz,dx);
     box(ox,top+1.58,oz,ts,2.6,3.65,pick([0x9e9b8f,0xaaa599,0xa6aab0,0x636362]),yaw);
     box(ox,top+2.86,oz,ts+.38,.36,3.88,0xd0cec1,yaw);
    }
   }
   if(i===21&&y===209){
    for(let j=0;j<q.length;j++){let [x,z]=q[j],[u,v]=q[(j+1)%q.length],len=Math.hypot(u-x,v-z);
     for(let m=0;m<Math.round(len/6);m++){let t=m/Math.round(len/6);
      box(x+(u-x)*t,114,z+(v-z)*t,1.3,199,1.3,0xeee2cc,-.85)}
    }
   }
  }
 }
 group("New York skyline");
 for(const [i,h,p,steps] of far){
  let [x,z,A]=centroid(p),[a,s]=materials(-1,h);
  if(onLiberty(p[0])||northOf59th(x,z)||replaceTower(i,x,z)){
   for(let k=0;k<(steps?.length||1);k++)pick(roofColors)
   continue
  }
  if(i===6){a=0xe0ccb0;s=3}
  if(i===15){a=0xd7cebb;s=1}
  if(steps){
   for(let [y,q,base] of steps)poly(q,base+2.98,y+3,a,s,pick(roofColors));
   if(i===6){
    cyl(2391,413,-4935,1.4,3,65,0xb1a999,8,10);
    cyl(2391,366,-4935,4,9,50,0xb6b5a8,8,10);
    ball(2391,445,-4935,2,2,2,0xff5544,9)
   }
  }else poly(p,2.92,h+3,a,s,pick(roofColors));
 }
}
function ground(g,m){
 const {group,cap,walls,tree,box,beam,ball,poly,lamp}=g;
 group('Waterfront');
 for(let rings of m.land){
  if(onLiberty(rings[0][0])) continue;
  cap(rings,3,0x998f83,13);
  for(let ring of rings){
   walls(ring,ring,-1,3,0x897967);
   for(let j=0,k=ring.length-1;j<ring.length;k=j++){
    let [x,z]=ring[k],[u,v]=ring[j],len=Math.hypot(x-u,z-v);
    if(Math.hypot(x,z+350)>2200||len>400||len<1)continue;
    const r=Math.atan2(v-z,x-u);
    box((x+u)/2,3.16,(z+v)/2,len+.3,.37,1.6,0xc7bbb0,r);
    for(let a=0;a<len;a+=19){let t=(a+2)/len;if(t>1)break;
     let b=x+(u-x)*t,d=z+(v-z)*t;
     box(b,2,d,1.3,3,1.3,0x595046,r);lamp(b,3.9,d,8,1);
    }
   }
  }
 }
 for(let [p] of m.piers){
  if(onLiberty(p[0])){rand();continue}
  let [x,z,A]=centroid(p);
  if(x>-455&&z<600&&((x<-260&&z>-65)||(x<260&&z>280)))continue;
  poly(p,.55,2.68,pick([0x88796d,0x8a9086,0x927760,0xa19a8a]));
 }
 group('Parkland');
 for(let rings of m.parks){
  if(onLiberty(rings[0][0])){rand();continue}
  let r=rings[0];let [x,z,A]=centroid(r);
  cap(rings,3.16,pick([0x657334,0x758346,0x6e7846,0x838645,0x637237]),14);
  let dist=Math.hypot(x-210,z+420);
  if(dist>2480||isBattery(x,z)||Math.abs(A)<100)continue;
  let xs=r.map(a=>a[0]),zs=r.map(a=>a[1]),l=Math.min(...xs),t=Math.min(...zs),w=Math.max(...xs)-l,h=Math.max(...zs)-t;
  for(let j=0;j<Math.min(340,w*h/(dist<1300?86:440));j++){
   let a=l+w*rand(),b=t+h*rand();
   if(inside(r,a,b)&&!isBattery(a,b)&&!rings.slice(1).some(p=>inside(p,a,b)))tree(a,b,5+rand()*8);
  }
 }
 group("Streets");
 let count=0;
 for(let [width,p] of m.roads){
  if(onLiberty(p[0]))continue;
  for(let j=1;j<p.length;j++){
   let [a,b]=p[j-1],[u,v]=p[j],dx=u-a,dz=v-b,len=Math.hypot(dx,dz);if(len<.01)continue;
   let r=Math.atan2(-dz,dx),x=(a+u)*.5,z=(b+v)*.5;
   const dist=Math.hypot(x-210,z+420),near=dist<1340;
   cap([rect(x,z,len+width*.45,width,r)],3.1,0x515156,15);
   if(dist<2900&&len>6){
    let nx=-dz/len, nz=dx/len;
    for(let i=0;i<len;i+=21+rand()*12){
     let off=(i+3)/len;if(off>1)break;
     let side=rand()<.5?1:-1,bx=a+dx*off+nx*width*.5*side,bz=b+dz*off+nz*width*.5*side;
     lamp(bx,8,bz,8,1);
     if(!near)continue;
     if(rand()<.27)tree(bx,bz,5.5+rand()*4);
     if(rand()<.27){beam([bx,3,bz],[bx,8,bz],.14,0x383b39,4);box(bx,8,bz,.65,.4,.65,0xeddcbd,r,8)}
    }
    if(near&&width>=7){
     cap([rect(x,z,len,.22,r)],3.16,0xd3b075);
     for(let i=2;i<len-3;i+=rand()*19+7){
      let off=i/len,side=rand()<.5?1:-1,bx=a+dx*off+nx*width*.268*side,bz=b+dz*off+nz*width*.268*side;
      let c=pick([0x252e33,0xf29913,0xbdb7a9,0x344654,0xe3e1da,0xf3b42c,0x5f635f,0x843835,0x383535,0x8f9493]);
      box(bx,3.67,bz,4.12,1.05,1.92,c,r);
      box(bx,4.34,bz,2.45,.53,1.75,tint(c,.76),r);
      lamp(bx+dx*2*side/len,3.86,bz+dz*2*side/len,side>0?9:8,1);
      if(++count>2000)break;
     }
    }
   }
  }
 }
}
function vessels(g){
 g.group("New York Harbor");
 for(let [x,z,r,type] of [[-204,302, .66,'ferry'],[-438,-599,.06,'cat'],[-544,-436,-.48,'sail'],[1177,157,.8,'cat'],[668,218,-1.25,'tug'],[1573,-259,-.72,'cat'],[1837,-1042,2.72,'sail'],[-930,-1330,.03,'tug'],[77,401,.11,'cat'],[-487,-66,1.17,'sail'],[173,805,-.37,'tug']]){
  g.transform(x,z,r);boats(g,type);
  let w=type==='ferry'?21:type==='cat'?9:6;
  for(let d of [-1,1]){
   for(let i=0;i<16;i++){
    const a=(i+.05)*.26,b=(i+.96)*.26,pt=(t,k)=>[d*w*(.38+.3*t+k*(.08+rand()*.15)),.22,w*(1.17+t*1.6)];
    g.quad(pt(a,0),pt(a,1),pt(b,1),pt(b,0),tint(0xbadad7,1-i*.039),16);
   }
  }
 }
 g.transform();
}
export function build(callback){
 const [m,b,parts,colors,far]=JSON.parse(strFromU8(unzlibSync(Uint8Array.from(atob(data),s=>s.charCodeAt(0)))));
 resetSeed();
 const g=geometry(callback);
 ground(g,m);resetSeed(5);buildings(g,b,parts,colors,far);
 tradeCenter(g,b);
 g.group('Historic towers');deco(g,b);
 g.group('East River bridges');bridges(g);
 g.group('The Battery');battery(g);
 vessels(g);parkEdges(g,m);liberty(g);uptownScene(g);g.flush();
 return g;
}
// Reduced detail while a camera gesture is in progress on a software GPU.
export function motionLayer(callback){
 const [m,b,parts,colors,far]=JSON.parse(strFromU8(unzlibSync(Uint8Array.from(atob(data),s=>s.charCodeAt(0)))));
 resetSeed(5);const g=geometry(callback);
 for(const p of m.land)if(!onLiberty(p[0][0]))g.cap(p,3,0x918882);
 for(const r of m.parks)if(Math.hypot(...r[0][0])<2200)g.cap(r,3.15,0x72753d);
 for(const p of m.piers)if(!onLiberty(p[0][0]))g.cap(p,3,0x928272);
 for(let i=1;i<b.length;i++){
  let [h,p]=b[i];if(h<19||h<52&&Math.hypot(...p[0])>1350)continue;
  if(i===28)h=39;
  let [col,st]=materials(i,h,colors[i]);
  if(parts[i]&&i<92){
   const pts=parts[i];let low=2.98;
   for(let k=0;k<pts.length;k++){
    let [t,q]=pts[k];
    if(t-low>32||k===pts.length-1){if(t+3>low)g.poly(q,low,t+3,col,st);low=t+3}
   }
  }else g.poly(p,3,h+3,col,st);
 }
 for(let [i,h,p] of far)if(h>110&&!northOf59th(...p[0])&&!replaceTower(i,...p[0]))g.poly(p,3,h+3,0xb3ab99,1);
 for(let [a,b] of [[[864,37,-842],[2110,37,455]],[[1545,44,-1375],[2386,44,618]]])g.beam(a,b,10,0x786b56,5);
 for(let [x,z] of [[1322,-363],[1658,-12],[1900,-537],[2074,-122]])g.box(x,47,z,25,94,15,0x908779);
 tradeCenter(g,b);liberty(g,true);uptownScene(g,true);g.flush();
}
