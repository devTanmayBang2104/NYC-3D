import {unzlibSync,strFromU8} from 'fflate'
import {rand,resetSeed,pick,tint,centroid,inset,inside,rect,ellipse,TAU} from './geom.js'
import data from './uptowndata.js'

const brick=[0x874c3b,0x8b5748,0x945a47,0x834c3e,0x6e473e,0x9f644e,0xb47756,0xa57058,0x93594d,0xad8871,0xc69c77,0xc9ae8e,0xd2c0aa];
const stone=[0xe2d5bd,0xcebb9d,0xd3bd9b,0xe3dac8,0xc5b394,0xb9a18b,0xcdb698,0xa78971,0xb9a190,0xc9c3b9,0xb58268];
const metal=[0x304553,0x2b525e,0x476677,0x557f91,0x3a616c,0x7e979e];
const roof=[0x989083,0x817e78,0xa69d90,0xc6c1b8,0x757573,0xb4b1a8,0xb4ada6,0x646565];
const half=([x,z])=>[x*.5,z*.5];

// Avenues run north-northeast. Work in the grid of the Manhattan streets,
// with the origin at Grand Army Plaza, and return to world space afterwards.
function parkGrid(g){g.transform(3458,-6696.6,-Math.atan(.55))}

function westSide(g,reduced){
 parkGrid(g);
 g.group('Central Park West');
 const buff=0xc6a17e, cream=0xe4d4b9, ash=0xbfb19f, copper=0x52736d;
 function block(x,v,w,d,b,t,c,s=1){g.poly(rect(x,-v,w,d),3+b,3+t,c,s,tint(c,.8))}
 function lip(x,v,w,d,t,c){if(!reduced)block(x,v,w+1,d+1,t-1,t+.4,c,0)}
 function mansard(x,v,w,d,b,t,c,f=.53){
  let p=rect(x,-v,w,d),q=rect(x,-v,w*f,d*f);
  g.walls(p,q,b+3,t+3,c);g.cap([q],t+3,tint(c,1.1))
 }
 // 15 Central Park West, limestone street wall and the recessed tower.
 block(-887,201,28,62,0,44,cream);block(-889,201,21,52,44,60,cream);
 block(-890,201,16,43,60,65,cream);lip(-887,201,28,62,44,cream);
 block(-946,201,48,61,0,18,cream);block(-939,201,33,55,18,125,0xeee7db);
 block(-937,201,28,49,125,151,0xebe6de);block(-934,201,20,36,151,164,cream);
 lip(-939,201,33,55,125,cream);lip(-937,201,28,49,151,cream);
 block(-935,210,16,13,164,168,cream,0);
 // The Century, the Majestic, the San Remo and the El Dorado.
 for(const [x,v,w,h,peak,c,kind] of [
   [-908,281,74,58,106,0xc8ac8e,0],[-903,998,65,61,105,0xc09b77,1],
   [-894,1251,48,58,122,0xd6ba93,2],[-895,2561,57,58,106,0xd2b28c,3]]){
  const front=x+w*.5;
  block(x,v,w,61,0,h-7,c);
  block(x-1,v,w-4,57,h-7,h,c);
  lip(x,v,w,61,h-7,cream);lip(x-1,v,w-4,57,h,cream);
  if(!reduced){
   block(x,v,w+.8,61.8,0,8,tint(c,1.18),3);
   for(let j=-2;j<=2;j++)block(front-.75,v+j*11,3,5,8,h-7,tint(c,1.05),1);
  }
  for(const sign of [-1,1]){
   const u=front-15,q=v+sign*19;
   block(u,q,25,19,h,peak-23,c);
   block(u-1,q,21,17,peak-23,peak-16,c);
   lip(u,q,25,19,peak-23,cream);lip(u-1,q,21,17,peak-16,cream);
   if(kind===2){
    // The San Remo's two open colonnades and verdigris lantern roofs.
    block(u-1,q,15,14,peak-16,peak-11,cream);
    if(!reduced)for(let j=0;j<10;j++){
     const a=TAU*j/10;
     g.cyl(u-1+6*Math.cos(a),peak-4.5,-q+6*Math.sin(a),.57,.62,7.2,cream,5)
    }
    g.cyl(u-1,peak-4.5,-q,4.8,4.8,7,0x807e74,10);
    g.cyl(u-1,peak-.9,-q,7.2,7.2,1.2,cream,12);
    g.cyl(u-1,peak+1.2,-q,.9,6.8,3.4,copper,12);
    g.cyl(u-1,peak+4,-q,.12,.54,3,0xe5b771,5);
   }else if(kind===3){
    block(u,q,14,13,peak-16,peak-10,c);
    block(u,q,10,10,peak-10,peak-5,cream);
    mansard(u,q,10,10,peak-5,peak,0xb59e72,.22);
    if(!reduced)for(let dx of [-5,5])for(let dz of [-5,5])block(u+dx,q+dz,1.5,1.5,peak-13,peak-3,cream,0)
   }else{
    block(u-1,q,15,14,peak-16,peak-7,c);
    block(u-2,q,10,10,peak-7,peak,ash);
    if(!reduced)for(let j=-2;j<=2;j++)block(u+9.7,q+j*3,.9,1,h,peak-11,tint(c,1.19),0)
   }
  }
 }
 // The Dakota around its central court, with steep slate roofs.
 const slate=0x55555a;
 for(let i of [-1,1]){
  for(let [x,v,w,d] of [[-900+i*22,1090,16,62],[-900,1090+i*23,28,16]]){
   block(x,v,w,d,0,31,buff);lip(x,v,w,d,31,cream);mansard(x,v,w,d,31,41,slate,.65)
  }
  for(let j of [-1,1]){
   const x=-900+i*23,v=1090+j*23;
   block(x,v,15,16,27,36,buff);mansard(x,v,16,17,36,48,slate,.16);
   g.cyl(x,53,-v,.13,.36,5,ash,5);
   if(!reduced)for(let n of [-1,0,1])block(x+i*5,1090+n*13,2.6,2,35,44,buff,0)
  }
 }
 // The Beresford's trio of roof pavilions.
 block(-897,1828,57,61,0,51,0xb88c64);lip(-897,1828,57,61,51,cream);
 block(-897,1828,51,55,51,58,0xbf996e);
 for(let [x,v] of [[-878,1807],[-878,1849],[-916,1807]]){
  block(x,v,15,15,58,66,buff,3);lip(x,v,15,15,66,cream);
  mansard(x,v,16,16,66,74,copper,.17);g.cyl(x,79,-v,.06,.4,5,0xbf9761,5)
 }
 g.group('Museums across Central Park');
 // American Museum of Natural History. Separate the long wings, the
 // limestone memorial facing CPW, and the glass enclosure on 81st Street.
 const red=0x995f4b, sandstone=0xc09271;
 block(-1017,1597,130,145,0,23,red);
 block(-1059,1617,41,115,22,32,0xc1b7a9,3);
 block(-942,1606,68,157,0,28,sandstone);
 block(-909,1606,27,181,0,31,sandstone);
 mansard(-909,1606,28,181,31,39,slate,.65);
 for(let v of [1536,1604,1679]){
  block(-964,v,133,27,0,32,red);
  mansard(-964,v,133,27,32,39,slate,.65);
  block(-909,v,32,29,0,38,sandstone);
  mansard(-909,v,33,30,38,46,slate,.5);
 }
 for(let v of [1569,1641]){
  block(-991,v,31,65,23,35,red);
  mansard(-991,v,32,65,35,41,slate,.66)
 }
 block(-890,1619,23,40,0,36,cream,3);
 lip(-890,1619,23,40,36,cream);
 block(-877.9,1619,1.7,13,0,24,0x4f4940,0);
 if(!reduced)for(let n of [-16,-11,-7.5,7.5,11,16])
  g.cyl(-877.5,18,-1619+n,1.03,1.14,28,cream,7);
 block(-956,1678,48,45,0,36,0x5f8895,5);
 block(-956,1678,49,46,36,37,0x9cacac,0);
 if(!reduced){
  for(let i=-3;i<=3;i++)for(let j of [-1,1])
   block(-1017+i*10,1599+j*34,6,14,23,26,0xc2b9ae,0);
  for(let i=-4;i<=4;i++)block(-956+i*5,1700.7,.75,1,0,36,0xb4c9cd,0)
 }
 // The Guggenheim rotunda, small gallery, and limestone annex on Fifth.
 const ivory=0xf1ece0;
 block(44,2398,32,59,0,6,ivory,0);
 block(57,2398,12,59,6,38,0xcfc6b8,3);
 block(72,2417,21,24,0,26,0xbeae9d);
 g.cyl(40,15,-2414,12,12,15,ivory,20);
 g.cyl(40,22.9,-2414,9,9,1,0x7398a5,20);
 for(let i=0;i<5;i++){
  g.cyl(39,10.7+i*3.65,-2384,13.4+i*.72,12.9+i*.72,3.43,ivory,28);
  g.cyl(39,12.5+i*3.65,-2384,13.15+i*.72,13.15+i*.72,.25,0x5c747b,28)
 }
 g.cyl(39,27.5,-2384,16.6,16.6,.85,ivory,28);
 g.cyl(39,28.7,-2384,3,10,1.8,0x8daaaf,24);
 g.transform();
}

function blocks(g,buildings,reduced){
 g.group('Upper West Side, Upper East Side and Harlem');
 for(let [d,h,b,color,...pts] of buildings){
  if(reduced&&h<49&&d>115)continue;
  const p=pts.map(half),[x,z,area]=centroid(p),L=Math.sqrt(Math.abs(area));
  if(L<2)continue;
  const glass=h>90&&(color?((color&255)>(color>>16)+13):rand()<.34);
  const pale=d<74&&h>26||h>68&&rand()<.65;
  let mat=color||pick(glass?metal:pale?stone:brick),style=glass?pick([2,2,5]):h<38?pick([6,6,1]):pick([1,1,1,3,4]);
  const top=h+3+rand()*.15,felt=pick(roof);
  // Keep the mapped outline. Recess penthouses of the taller apartment slabs.
  const terrace=h>66&&b===0&&p.length===4&&L>27&&d<410&&!glass;
  const q=terrace?inset(p,x,z,.78):p;
  if(terrace)g.poly(p,2.96,top-10,mat,style,felt);
  g.poly(q,terrace?top-10:b+2.96,top,mat,style,felt);
  if(reduced||h<17||L<12||!inside(q,x,z))continue;
  let close=d<95&&h>25;
  if(!close&&h<52&&rand()>.084)continue;
  const yaw=Math.atan2(p[0][1]-p[1][1],p[1][0]-p[0][0]);
  const size=Math.min(L,44);
  let base=top;
  if(close){
   const edge=inset(q,x,z,1.028);
   g.poly(edge,top-.86,top+.18,tint(mat,1.15));
   g.cap([inset(q,x,z,.949)],top+.26,felt,11);
   base+=.28;
  }
  const w=size*(.19+rand()*.16),dep=size*.23,ht=Math.min(6,1.1+size*.094);
  g.poly(rect(x,z,w,dep,yaw),base,base+ht,pick(roof),0,0xc8c7c0);
  if(close||h>90&&d<300){
   const dx=Math.cos(yaw),dz=-Math.sin(yaw);
   for(let sign of [-1,1]){
    let u=x+sign*size*dx*.27,v=z+sign*size*dz*.27;
    if(!inside(q,u,v))continue;
    if(sign===1&&L>25&&!glass&&rand()<.35){
     g.cyl(u,base+3,v,2.4,2.25,6,0x715644,8);
     g.cyl(u,base+6.9,v,.2,2.7,1.8,0x3a4345,8)
    }else g.poly(rect(u,v,2.3,3.5,yaw),base,base+1.8,pick(roof));
   }
   if(h>135){
    g.beam([x,base+ht,z],[x,base+ht+6,z],.22,0xa3acaf,4);
    g.lamp(x,base+ht+6,z,9,1)
   }
  }
 }
}

function streets(g,roads,reduced){
 g.group('Upper Manhattan street grid');
 for(let [width,...pts] of roads){
  if(reduced&&width<11)continue;
  for(let j=1;j<pts.length;j++){
   let [x,z]=half(pts[j-1]),[u,v]=half(pts[j]),dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
   if(len<1)continue;
   const yaw=Math.atan2(-dz,dx);
   g.cap([rect((x+u)/2,(z+v)/2,len+width*.4,width,yaw)],3.26,0x525459,15);
   if(!reduced)for(let t=17;t<len;t+=31+rand()*15){
    let side=(rand()<.5?1:-1)*width*.47;
    g.lamp(x+(dx*t-dz*side)/len,9,z+(dz*t+dx*side)/len,8,1);
   }
  }
 }
 parkGrid(g);
 g.group('Central Park perimeter');
 const cars=[0x343c45,0xf5b522,0xf3a913,0xdbd8ce,0x24546c,0x6d777e,0x282b2a,0x8d4736];
 for(let [x,z,u,v,w] of [[-860,-51,-846,-4144,17],[0,0,14,-4144,16],[-846,-4144,14,-4144,17],[-816,-7,0,0,17]]){
  const dx=u-x,dz=v-z,len=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx);
  const point=(t,a)=>[x+(dx*t-dz*a)/len,z+(dz*t+dx*a)/len];
  g.cap([rect((x+u)/2,(z+v)/2,len+w*.5,w,yaw)],3.286,0x505259,15);
  if(reduced)continue;
  g.cap([rect((x+u)/2,(z+v)/2,len,.32,yaw)],3.32,0xd3ac65);
  for(let t=14;t<len;t+=29+rand()*10){
   const side=rand()<.5?1:-1;
   const [a,b]=point(t,side*(w*.5+.8));
   if(rand()<.2){
    g.beam([a,3,b],[a,10,b],.16,0x383e40,4);
    g.box(a,10,b,.96,.45,.94,0xffdfaf,yaw,8)
   }else g.lamp(a,10,b,8,1);
   if(rand()<.44){
    const [c,d]=point(t+7,side*(w*.5+2.4));
    g.tree(c,d,6+rand()*5);
   }
   if(rand()<.73){
    let [m,n]=point(t,side*(2.2+rand()*3.8)),paint=pick(cars);
    g.box(m,3.83,n,4.65,1.12,1.94,paint,yaw);
    g.box(m,4.62,n,2.72,.56,1.74,tint(paint,.74),yaw);
    g.lamp(m+side*2*dx/len,3.95,n+side*2*dz/len,8,1);
    g.lamp(m-side*2*dx/len,3.95,n-side*2*dz/len,9,1)
   }
  }
 }
 // Columbus Circle, fountain and monument.
 const x=-857,z=-7;
 g.cap([ellipse(x,z,51,51,40)],3.36,0x56585d,15);
 g.cyl(x,3.64,z,33,33,.62,0xd2c6aa,32);
 g.cyl(x,4.03,z,23,23,.28,0x748f92,32);
 g.cyl(x,4.26,z,13,13,.72,0xb6a993,24);
 g.cyl(x,6.6,z,4,5,4.5,0x928374,8);
 g.cyl(x,14.7,z,1.19,1.5,12.2,0xb8a893,8);
 g.box(x,21,z,3.4,1.2,3.4,0xd6c6aa);
 g.cyl(x,23.5,z,.8,1.2,4,0xd8cdb9,8);
 if(!reduced)for(let i=0;i<24;i++){
  let angle=i*TAU/24;
  g.lamp(x+Math.cos(angle)*31,6,z+Math.sin(angle)*31,8,1);
  if(i%3)g.tree(x+Math.cos(angle)*28,z+Math.sin(angle)*28,6)
 }
 g.transform();
}

export function uptown(g,reduced=false){
 const [roads,buildings]=JSON.parse(strFromU8(unzlibSync(Uint8Array.from(atob(data),s=>s.charCodeAt(0)))));
 g.transform();resetSeed(74423);
 streets(g,roads,reduced);
 resetSeed(8345);
 blocks(g,buildings,reduced);
 westSide(g,reduced);
}
