import {centroid,rect,ellipse,TAU,inset} from './geom.js';

export function tradeCenter(g,b) {
 const {box,poly,cyl,beam,ball,tri,quad,tree,rand,group}=g;
 group('One World Trade Center');
 const x=69.7,z=-1000.9,angle=-.513;
 let c=Math.cos(angle),s=Math.sin(angle);
 function pt(u,y,v){return [x+c*u+s*v,y,z-s*u+c*v]}
 let gray=0x9cbbc7,chrome=0xcedbe1,glass=0x417e9c;
 box(x,31,z,63,56,63,0x95a9b1,angle,3);
 for(let r=0;r<4;r++){
  const facePt=(a,y,d)=>{let u=[a,d,-a,-d][r],v=[d,-a,-d,a][r];return pt(u,y,v)};
  for(let j=-30;j<=30;j+=2)beam(facePt(j,4,31.6),facePt(j,59,31.6),.42,chrome,4);
  let k=facePt(0,11,32.2);
  box(...k,r%2?5:21,14,r%2?21:5,0x284353,angle,2);
  k=facePt(0,18.1,34.2);box(...k,r%2?6:24,.8,r%2?24:6,0xb8c3c6,angle,10);
 }
 box(x,59,z,63.9,1.5,63.9,0x597885,angle);
 const side=31.65;
 let lo=rect(x,z,side*2,side*2,angle).map(([u,v])=>[u,59.6,v]);
 let up=[pt(0,420,-31.6),pt(31.6,420,0),pt(0,420,31.6),pt(-31.6,420,0)];
 for(let i=0;i<4;i++){
  let j=(i+1)%4;
  tri(lo[i],up[i],lo[j],glass,5);
  tri(lo[j],up[i],up[j],0x386f8e,5);
  for(let a of [lo[i],lo[j]])beam(a,up[i],.68,0xd6dee0,5);
  beam(up[i],up[j],1.3,0xc3d2d5,6,10);
  let mid=up.map(p=>[p[0],p[1]-1,p[2]]);
  tri(mid[i],mid[j],[x,419,z],0x536975);
 }
 cyl(x,421,z,18,18,4,0x545e65,32);
 for(let i=0;i<32;i++){
  let a=i*TAU/32,u=x+18*Math.cos(a),v=z+18*Math.sin(a);
  beam([u,421,v],[u,435,v],.27,gray,5);
  if(!(i%4))beam([u,432,v],[x,472,z],.16,0x5f6874,4)
 }
 for(let y of [424,429,434])cyl(x,y,z,19,19,1.45,0xc0d3d8,40,10);
 for(let [y,r,base] of [[450,3.3,435],[481,2.6,450],[510,2,481],[532,1.35,510],[544,.9,532]]){
  cyl(x,(base+y)/2,z,r*.84,r,y-base,0x526777,10);
  for(let j=base;j<y;j+=6)cyl(x,j,z,r*1.16,r*1.16,1.15,0xbdd2da,10,10);
  ball(x,y,z,1.15,1.12,1.15,0xd35a42,9)
 }
 cyl(x,546,z,.37,.7,5,0xd3e0e2,8,10);ball(x,548,z,1.25,1.5,1.25,0xf7dfce,9);
 group('Memorial plaza');
 for(let [a,v] of [[53,-901],[70,-806]]){
  for(let [w,y,h,col] of [[63,3.5,.65,0xb9b8b1],[55,3.95,.45,0x524f4c],[50,4.2,.2,0x527e86],[46,4.33,.2,0x1d393e],[21,4.48,.15,0x102129]])box(a,y,v,w,h,w,col,-.28);
  for(let i=-5;i<=5;i++)for(let j=-4;j<=4;j++)if((Math.abs(i)>3||Math.abs(j)>3)&&rand()<.84){
   let u=a+i*10*.96-j*2.78,t=v+j*9.6+i*2.78;
   if(u>-15&&u<124)tree(u,t,6+rand()*4);
  }
 }
 group('Brookfield Place');
 poly(b[28][1],3,36,0x708c89,2);
 for(let i=0;i<18;i++){
  const a=Math.PI*i/18,q=Math.PI*(i+1)/18;
  let p=(r,f)=>[-111+f*Math.cos(.43)+22*Math.cos(r)*Math.sin(.43),36+19*Math.sin(r),-1000+f*Math.sin(.43)-22*Math.cos(r)*Math.cos(.43)];
  quad(p(a,-34),p(q,-34),p(q,34),p(a,34),0x82b9c6,2);beam(p(a,-34),p(a,34),.4,0xb8cdcb,4);
 }
 poly(b[56][1],3,36,0xc9b9a4,1);
 let xp=-162,zp=-1112;
 for(let [h,l] of [[101,66],[132,58],[145,51],[151,47]]){box(xp,(h+36)*.5,zp,l,h-36,l,0xbcae9a,-.51,1);box(xp,h,zp,l+1.1,2,l+1.1,0x557572,-.51)}
 box(xp,154,zp,36,4,36,0x477471,-.51);
 function capRoof(p,y,ratio,height,color){
  let [a,d]=centroid(p),top=inset(p,a,d,ratio);
  g.walls(p,top,y,y+height,color);g.cap([top],y+height,color);
  for(let i=0;i<p.length;i++)beam([p[i][0],y,p[i][1]],[top[i][0],y+height,top[i][1]],.35,0x89b9ae,4)
 }
 capRoof(rect(-74.5,-1063,44.5,46,-.5),213,.04,16,0x47a19e);
 capRoof(rect(-134.6,-727,35,36,-.286),166,.5,13,0x58a7a2);
 for(let i=0;i<9;i++){
  let a=i*Math.PI/18,q=(i+1)*Math.PI/18;
  cyl(-119.5,185+8*(Math.sin(a)+Math.sin(q)),-945,Math.cos(q)*23,Math.cos(a)*23,16*(Math.sin(q)-Math.sin(a)),0x488680,32);
 }
}
