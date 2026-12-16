import earcut from 'earcut';
let seed;
export function resetSeed(s=78954){seed=s;}
export function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export function pick(a){return a[Math.floor(rand()*a.length)]}
export function tint(c,t){return Math.min(255,Math.round((c>>16)*t))<<16|Math.min(255,Math.round(((c>>8)&255)*t))<<8|Math.min(255,Math.round((c&255)*t))}
export const TAU=Math.PI*2;
export function centroid(p){
 let x=0,z=0,a=0; for(let i=0,j=p.length-1;i<p.length;j=i++){
 const [x0,z0]=p[j],[x1,z1]=p[i],k=x0*z1-x1*z0;a+=k; x+=k*(x0+x1);z+=k*(z0+z1);
 } return !a?[...p[0],0]:[x/(3*a),z/(3*a),a/2]
}
export function inset(p,x,z,s){return p.map(([a,b])=>[x+(a-x)*s,z+(b-z)*s])}
export function inside(p,x,z){
 let ok=false;for(let j=p.length-1,i=0;i<p.length;j=i++){
 let [u,v]=p[j],[m,n]=p[i];if((v>z)!=(n>z)&&x<(m-u)*(z-v)/(n-v)+u)ok=!ok
 }return ok;
}
export function rect(x,z,w,d,r=0){
 let c=Math.cos(r),s=Math.sin(r);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+(c*a*w+s*b*d)/2,z+(-s*a*w+c*b*d)/2])
}
export function ellipse(x,z,rx,rz,n,phase=0){return Array.from({length:n},(_,i)=>[x+rx*Math.cos(TAU*i/n+phase),z+rz*Math.sin(TAU*i/n+phase)])}
const PHI=(1+Math.sqrt(5))/2;
const ico=[-1,PHI,0,1,PHI,0,-1,-PHI,0,1,-PHI,0,0,-1,PHI,0,1,PHI,0,-1,-PHI,0,1,-PHI,PHI,0,-1,PHI,0,1,-PHI,0,-1,-PHI,0,1].map(v=>v/Math.hypot(PHI,1));
const faces=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];
export function geometry(callback){
 const groups=[],lights=[];
 let n,ic,ps,cs,uv,ix,ns,section,cx=0,cz=0,r0=0,s0=0,c0=1;
 function transform(x=0,z=0,r=0){cx=x;cz=z;r0=r;s0=Math.sin(r);c0=Math.cos(r)}
 function flush(){
  if(!n)return;
  const cut=(a,len)=>a.slice(0,len);
  const obj={name:section,p:cut(ps,n*3),n:cut(ns,n*3),c:cut(cs,n*4),uv:cut(uv,n*2),i:cut(ix,ic)};
  if(callback)callback(obj);else groups.push(obj);n=ic=0;
 }
 function group(name){
  flush();section=name;
  if(!ps){ps=new Float32Array(196608*3);ns=new Int8Array(196608*3);cs=new Uint8Array(196608*4);uv=new Float32Array(196608*2);ix=new Uint32Array(196608*4);}
  n=ic=0;
 }
 function ensure(count,indices=count*3){if(n+count>=196608||ic+indices>=ix.length)flush()}
 function vertex(x,y,z,nx,ny,nz,u,v,color,style){
  let a=n*3,b=n*4;
  ps[a]=cx+c0*x+s0*z;ps[a+1]=y;ps[a+2]=cz-s0*x+c0*z;
  ns[a]=Math.round(127*(c0*nx+s0*nz));ns[a+1]=Math.round(127*ny);ns[a+2]=Math.round(127*(-s0*nx+c0*nz));
  cs[b]=color>>>16;cs[b+1]=color>>>8;cs[b+2]=color;cs[b+3]=style;uv[n*2]=u;uv[n*2+1]=v;n++;
 }
 function face(a,b,c,d,color,style=0,u,coords){
  ensure(4);
  let i=n,ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2];
  let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,len=Math.hypot(x,y,z);
  if(len<.0000001)return;x/=len;y/=len;z/=len;
  const write=(p,k)=>vertex(p[0],p[1],p[2],x,y,z,coords?coords[k]:p[0]*z-p[2]*x,p[1],color,style);
  write(a,0);write(b,1);write(c,2);ix[ic++]=i;ix[ic++]=i+1;ix[ic++]=i+2;
  if(d){write(d,3);ix[ic++]=i;ix[ic++]=i+2;ix[ic++]=i+3}
 }
 function tri(a,b,c,color,style=0){face(a,b,c,null,color,style)}
 function quad(a,b,c,d,color,style=0){face(a,b,c,d,color,style)}
 function walls(p,q,y,t,color,style=0){
  if(y===t)return;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const [a,b]=p[j],[c,d]=p[i],[e,f]=q[j],[g,h]=q[i];
   let w=Math.hypot(c-a,d-b);if(!w)continue;
   const u=(zScale(a,b,c,d));
   face([a,y,b],[e,t,f],[g,t,h],[c,y,d],color,style,0,[u,u,u+w,u+w]);
  }
 }
 function zScale(a,b,c,d){return Math.abs(a-c)>Math.abs(b-d)?a*Math.sign(c-a):b*Math.sign(d-b)}
 function cap(rings,t,color,style=0){
  let count=0;const coords=[],holes=[];
  for(let p of rings){
   if(count)holes.push(count);for(let j=0;j<p.length;j++){coords.push(...p[j]);count++}
  }
  if(count<3)return;const idx=earcut(coords,holes,2);ensure(count,idx.length);let k=n;
  for(let i=0;i<coords.length;i+=2)vertex(coords[i],t,coords[i+1],0,1,0,coords[i],coords[i+1],color,style)
  for(let i=0;i<idx.length;i+=3){ix[ic++]=k+idx[i];ix[ic++]=k+idx[i+2];ix[ic++]=k+idx[i+1]}
 }
 function poly(p,y,t,color,style=0,roof){
  if(p.length<3)return;
  if(y!==t)walls(centroid(p)[2]<0?p.slice().reverse():p,centroid(p)[2]<0?p.slice().reverse():p,y,t,color,style);
  cap([p],t,roof??(style>0&&style<=7?tint(color,.86):color),style>0&&style<=7?11:style);
 }
 function box(x,y,z,w,h,d,color,r=0,style=0){
  if(style===8||style===9)lamp(x,y,z,style,Math.max(w,d,h));
  let pts=rect(x,z,w,d,r),t=y+h*.5,lo=y-h*.5;
  if(h>0)walls(pts,pts,lo,t,color,style);
  let a=pts.map(([x,z])=>[x,t,z]),pl=style>=1&&style<=7;
  face(a[0],a[3],a[2],a[1],pl?tint(color,.87):color,pl?11:style);
  if(h>0&&lo>3.5){for(let p of a)p[1]=lo;face(a[0],a[1],a[2],a[3],color,0)}
 }
 function lamp(x,y,z,style,size){if(size<5)lights.push(cx+c0*x+s0*z,y,cz-s0*x+c0*z,style)}
 function cyl(x,y,z,rt,rb,h,color,sd=12,style=0){
  if(style===8||style===9)lamp(x,y,z,style,2*rt);
  let a=ellipse(x,z,Math.max(rb,.001),Math.max(rb,.001),sd),b=ellipse(x,z,Math.max(rt,.001),Math.max(rt,.001),sd);
  walls(a,b,y-h*.5,y+h*.5,color,style);
  if(rt)cap([b],y+h*.5,color,style>=1&&style<=7?11:style);
 }
 function beam(a,b,r,color,sd=6,style=0){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],m=Math.sqrt(x*x+z*z),l=Math.sqrt(m*m+y*y);
  if(l<.00001)return;
  let u=m?[-z/m,0,x/m]:[1,0,0],v=[y*u[2]/l,(z*u[0]-x*u[2])/l,-y*u[0]/l];
  ensure(sd*2+2);let k=n;
  for(let i=0;i<sd;i++){
   const f=Math.cos(TAU*i/sd),g=Math.sin(TAU*i/sd),dx=f*u[0]+g*v[0],dy=f*u[1]+g*v[1],dz=f*u[2]+g*v[2];
   for(const p of [a,b])vertex(p[0]+dx*r,p[1]+dy*r,p[2]+dz*r,dx,dy,dz,i,p[1],color,style);
   let j=k+i*2,q=k+((i+1)%sd)*2;
   ix[ic++]=j;ix[ic++]=q;ix[ic++]=j+1;ix[ic++]=j+1;ix[ic++]=q;ix[ic++]=q+1;
  }
 }
 function ball(x,y,z,rx,ry,rz,color,style=0){
  ensure(12,60);let k=n;if(style===8||style===9)lamp(x,y,z,style,rx*2);
  for(let i=0;i<36;i+=3){
   let a=ico[i],b=ico[i+1],c=ico[i+2],s=style===25?.83+rand()*.34:style===12?.9+rand()*.22:1;
   vertex(x+rx*a*s,y+ry*b*s,z+rz*c*s,a,b,c,i,b,color,style)
  }
  for(let i=0;i<60;i++)ix[ic++]=k+faces[i]
 }
 const foliage=[0x667344,0x626d36,0x8f8c3f,0xb1973d,0xc09136,0xb26f2a,0xa58937,0x9c833e,0x6d7634,0x8c813a,0xb5a347,0x7e6636];
 function tree(x,z,h=9){
  const t=3.12,rad=h*(.31+.11*rand()),color=tint(pick(foliage),.85+rand()*.3),large=h>6;
  if(large)beam([x,t,z],[x,t+h*.67,z],h*.029,0x554331,4);
  ball(x,t+h*.68,z,rad,h*.41,rad,color,12);
  if(large&&x<680&&x>-510&&z>-1200&&z<550){
   let a=rand()*TAU;
   for(let i=0;i<2;i++,a+=2.55)ball(x+Math.cos(a)*rad*.58,t+h*(.55+rand()*.22),z+Math.sin(a)*rad*.55,rad*.7,rad*.74,rad*.72,tint(color,.83+rand()*.33),12);
  }
 }
 group("Lower Manhattan")
 function append(obj){flush();if(callback)callback(obj);else groups.push(obj)}
 return {groups,lights,group,flush,append,rand,transform,box,poly,quad,tri,beam,cap,walls,ball,cyl,tree,lamp};
}
