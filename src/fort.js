// Fort Wood. Local +Z is the statue's front, 147.2° clockwise from true
// north. Fort outline derived from OSM, © OpenStreetMap contributors.
export function fort(g){
 const {transform,box,poly,cap,walls,tri,quad,beam}=g;
 const theta=32.8*Math.PI/180, ox=-2576.94, oz=1638.4
 const xform=(q=0)=>transform(ox,oz,theta+Math.PI*q/2)
 const sides=fn=>{for(let i=0;i<4;i++){xform(i);fn(i)}xform()}
 const sign=[-1,1]
 const warm=21, copper=22
 const stone=0xbead96, light=0xd0bda5, capping=0xe3d7c5, base=0xd9d1c2, limestone=0xf0e9dd, shadow=0x534f47, brass=0x69624e, rail=0x3a3935
 const teal=0x76b6a6, band=0x689f91
 let seed=2182
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function shade(c,t=1){const u=i=>Math.min(255,Math.round((255&(c>>i))*t));return (u(16)<<16)+(u(8)<<8)+u(0)}
 const B=(x,z,y,t,w,d,c,s=warm)=>box(x,(y+t)/2,z,w,t-y,d,c,0,s)
 const rect=(a,b=a,k=0)=>k?[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]]:[[-a,-b],[a,-b],[a,b],[-a,b]]
 function plinth(a,b,lo,hi,c,s=warm,k=0) {
   const p=rect(a,a,k),q=rect(b,b,k)
   walls(p,q,lo,hi,c,s)
   cap([q],hi,c,s)
 }
 const mix=(a,b,t)=>a+t*(b-a)
 function panel(x,r,b,t,z,f,c,s=warm){
  quad([x,b,z],[r,b,z],[r,t,f],[x,t,f],c,s)
 }
 function door(x,z,y,w,h,metal=0x362f2a){
   B(x,z,y,y+h,w+.24,.13,metal,0)
   B(x,z+.087,y,y+h-.13,w,.082,0x201f20,0)
   B(x,z+.148,y,y+h-.1,.06,.052,metal,0)
   B(x,z+.14,y+h*.78,y+h*.78+.058,w,.042,brass,0)
   for(let i of sign)B(x+.095*i,z+.19,y+.87,y+1.36,.036,.052,0xad9677,0)
 }
 xform()
 // The uneven bastions and the truncated rear notch are intentional.
 const outline=[[-35.29,-18.56],[-34.94,-34.99],[-18.35,-33.98],[-12.8,-47.61],[-4.37,-38.95],[1.39,-39.54],[9.03,-48.05],[16.15,-34.86],[32.6,-34.48],[32.49,-18.42],[45.13,-12.96],[34.9,-1.27],[46.75,9.59],[32.94,16.82],[33.4,37],[17.9,33.47],[-.24,52.42],[-18.75,33.5],[-35.15,36.38],[-35.33,17.44],[-49.25,10.62],[-37.88,-.33],[-49.38,-12.58]]
 // Constant perpendicular offsets keep the coping course even in width.
 const N=outline.length
 const edgeNormals=outline.map(([x,z],i)=>{
   const [u,v]=outline[(i+1)%N],d=Math.hypot(u-x,v-z)
   return [(v-z)/d,(x-u)/d]
 })
 const miters=edgeNormals.map(([a,b],i)=>{
   const [u,v]=edgeNormals[(i+N-1)%N],d=1+a*u+b*v
   return [(a+u)/d,(b+v)/d]
 })
 const offset=d=>outline.map(([x,z],i)=>[x+miters[i][0]*d,z+miters[i][1]*d])
 const plate=offset(-.94)
 const section=(i,f,t)=>[mix(outline[i][0],plate[i][0],f),t,mix(outline[i][1],plate[i][1],f)]
 // Stagger the courses of dressed stone. The mortar bands share
 // edges with the blocks, including on the battered corner seams.
 for(let i=0;i<N;i++){
  let j=(i+1)%N
  let L=Math.hypot(outline[i][0]-outline[j][0],outline[i][1]-outline[j][1])
  let cols=Math.max(2,Math.round(L/1.8))
  const corner=(h,f)=>{
    const t=(h-2.8)/10.29
    const a=section(i,t,h),b=section(j,t,h)
    return [mix(a[0],b[0],f),h,mix(a[2],b[2],f)]
  }
  const face=(b,t,u,v,c,s=0)=>quad(corner(b,u),corner(t,u),corner(t,v),corner(b,v),c,s)
  for(let m=0;m<16;m++){
   const bot=2.8+m*10.29/16,top=2.8+(m+1)*10.29/16
   const c=m<2?0x998c77:0xb4a38d
   let u=0
   for(let k=0;k<=cols&&u<1;k++){
     const v=(k+1-.5*(m%2)>=cols)?1:(k+1-.5*(m%2)+.22*(random()-.5))/cols
     face(bot,top-.027,u,v,shade(c,.927+.129*random()))
     u=v
   }
   face(top-.027,top,0,1,0x857968)
  }
 }
 // Pale paved terreplein with concentric stone margins.
 const coping=offset(-.73), inner=offset(-1.72), walk=offset(-3.22), middle=offset(-5.5)
 cap([inner],13,0xd5cbb9)
 cap([walk,middle],13.025,0xbfb19c)
 cap([middle],13.025,0xddd4c6)
 walls(coping,coping,12.98,13.39,0xd5be9f)
 walls([...inner].reverse(),[...inner].reverse(),13,13.39,0xb1a48d)
 for(let i=0;i<N;i++){
   let j=(i+1)%N
   const n=Math.max(3,Math.round(Math.hypot(coping[j][0]-coping[i][0],coping[j][1]-coping[i][1])/1.58))
   const along=(a,y,u)=>[mix(a[i][0],a[j][0],u),y,mix(a[i][1],a[j][1],u)]
   for(let k=0;k<n;k++)quad(along(coping,13.39,k/n),along(inner,13.39,k/n),along(inner,13.39,(k+1)/n),along(coping,13.39,(k+1)/n),shade(0xe1ceaf,.92+.11*random()))
   const [x,z]=outline[i]
   if(Math.hypot(x,z)>44){
     const u=x*.912,v=z*.912
     B(u,v,13.01,13.21,1,.53,0x8d8172,0)
     B(u,v,13.21,13.42,.74,.42,0x635749,0)
     B(u,v,13.42,13.46,.58,.31,0xf8ebbf,8)
   }
 }
 // Bronze exit doors in the front reentrant and rear entrance.
 const wallTransform=(x,z,r)=>{
   transform(ox+x*Math.cos(theta)+z*Math.sin(theta),oz-x*Math.sin(theta)+z*Math.cos(theta),theta+r)
 }
 for(const [x,z,r,w] of [[18.09,33.89,.31,2.68],[-1.49,-39.58,Math.PI+.10,4.52],[35.16,-1.24,Math.PI*.5,3.3]]){
   wallTransform(x,z,r)
   B(0,-.25,2.97,5.77,w+.8,1.95,0x474036,0)
   door(0,.74,3.06,w,2.54,0x39382f)
   B(0,.03,5.74,5.94,w+1,2.32,0x847765,0)
   B(0,.76,5.68,5.74,.63,.1,0xcab98f,8)
 }
 xform()
 // Two broad limestone terraces. The parapets are open where the double
 // staircases land. The four narrow side railings sit above the stone.
 function terrace(a,b,t,c) {
   const count=Math.round((t-b)/.635)
   for(let j=0;j<count;j++){
     const lo=mix(b,t,j/count),hi=mix(b,t,(j+1)/count)
     B(0,0,lo,hi-.034,a*2,a*2,shade(c,.966+.056*random()))
     B(0,0,hi-.034,hi,2*a-.025,2*a-.025,shade(c,.76))
   }
   B(0,0,t-.24,t,2*a+.17,2*a+.17,shade(c,1.04))
   sides(i=>{
     const half=i%2?0:a*.51
     for(let d of sign){
       let x=d*(a+half)*.5
       B(x,a-.12,t,t+.92,a-half,.31,c)
       B(x,a-.12,t+.92,t+.99,a-half,.38,limestone)
       B(x,a-.12,t+.99,t+1.045,a-half,.094,rail,0)
     }
   })
 }
 terrace(19.8,13,17.07,0xcebfa9)
 terrace(12.75,17.07,21.68,0xd3c6b2)
 function stairs(a,x0,x1,b,t,D,n){
   // Two parallel flights step inwards to a shared landing.
   const r=a+D,d=D+.1,h=(t-b)/n
   B(0,(r+a)/2,b+.015,t,x0*2,d,limestone)
   for(let i of sign){
     let x=x0,y=t
     for(let j=0;j<n;j++){
       const u=x0+(x1-x0)*(j+1)/n,v=t-(j+1)*h
       B(i*(x+u)*.5,(r+a)/2,b+.01,y,Math.abs(u-x),d,shade(capping,1-.02*(j%2)))
       B(i*(x+u)*.5,(r+a)/2,y-.055,y+.014,.045+Math.abs(u-x),d+.02,limestone)
       x=u;y=v
     }
     // Pale cheek wall with a smooth sloped coping and handrail.
     for(let [lo,hi] of [[x0,(x0+x1)*.5-.48],[(x0+x1)*.5+.48,x1]]){
       let y0=lo===x0?t:(t+b)*.5,y1=hi===x1?b:(t+b)*.5
       let xs=i===1?lo:-hi,xe=i===1?hi:-lo,ys=i===1?y0:y1,ye=i===1?y1:y0
       const z=r+.33,H=1.09
       quad([xs,b,z],[xe,b,z],[xe,ye+H,z],[xs,ys+H,z],limestone,warm)
       quad([xs,ys+H,z],[xe,ye+H,z],[xe,ye+H,z-.34],[xs,ys+H,z-.34],limestone,warm)
       quad([xs,b,z-.34],[xs,ys+H,z-.34],[xe,ye+H,z-.34],[xe,b,z-.34],base,warm)
       beam([xs,ys+H+.06,z-.16],[xe,ye+H+.06,z-.16],.042,rail,5)
     }
     B(i*(x0+x1)*.5,r+.16,b,(t+b)*.5+1.09,.97,.34,limestone)
     B(i*x1,r+.16,b,b+1.09,.21,.34,limestone)
     B(i*(x1-2.34),r+.39,b+.51,b+1.11,1.36,.14,shadow,0)
     for(let j=0;j<3;j++) B(i*(x1-2.34),r+.47,b+.51+j*.19,b+.58+j*.19,1.3,.045,0x302f2c,0)
   }
   B(0,r+.15,b,t+1.09,x0*2,.36,limestone)
   B(0,r+.15,t+1.09,t+1.14,x0*2,.08,rail,0)
   for(let j=1;j<7;j++)B(0,r+.34,b+j*.62,b+j*.62+.028,x0*2,.032,0xc4bdb3)
   if(a>15){
     for(let i of sign)door(i*4.97,r+.39,b,1.19,2.26)
   }else door(0,r+.39,b,.97,2.21)
 }
 for(let i of [0,2]){
   xform(i)
   stairs(19.8,5.41,13.76,13.04,17.07,2.44,22)
   stairs(12.75,3.03,9.2,17.09,21.68,2.06,24)
   for(let x of [-18.11,-16.08])door(x,19.86,13.03,1.07,2.45)
 }
 xform()
 // Richard Morris Hunt's pedestal. Granite ashlar is modeled by
 // individual course faces at the actual taper of each segment.
 function granite(b,t,r1,r2,rows,n,col,s=warm){
   sides(()=>{
     for(let i=0;i<rows;i++){
       const lo=mix(b,t,i/rows),hi=mix(b,t,(i+1)/rows)
       const r=mix(r1,r2,i/rows),q=mix(r1,r2,(i+1)/rows)
       let u=0
       for(let j=0;j<=n&&u<1;j++){
         const v=j+1-.5*(i%2)>=n?1:(j+1-.5*(i%2)+.2*(random()-.5))/n
         quad([(2*u-1)*r,lo,r],[(2*v-1)*r,lo,r],[(2*v-1)*q,hi-.025,q],[(2*u-1)*q,hi-.025,q],shade(col,.918+.145*random()),s)
         u=v
       }
       panel(-q,q,hi-.025,hi,q,q,shade(col,.74),s)
     }
   })
   cap([rect(r2)],t,col,s)
 }
 const cornice=(a,lo,hi,c=light)=>B(0,0,lo,hi,2*a,2*a,c)
 function pediment(x,z,y,w,h,c){
   const a=[x-w*.5,y,z],b=[x+w*.5,y,z],p=[x,y+h,z]
   tri(a,b,p,c,warm)
   for(let d of sign){
     let q=d===1?b:a
     quad(q,[q[0],y,z-.44],[x,y+h,z-.44],p,shade(c,.93),warm)
   }
 }
 function disk(x,y,z,r){
   let n=18
   for(let k=0;k<n;k++){
     function pt(j,rr,d){let a=j*2*Math.PI/n;return [x+rr*Math.cos(a),y+rr*Math.sin(a),z+d]}
     const a=pt(k,r*.87,.162),b=pt(k+1,r*.87,.162)
     tri([x,y,z+.162],a,b,light,warm)
     quad(pt(k,r,-.14),pt(k+1,r,-.14),b,a,stone,warm)
   }
 }
 granite(21.68,25.49,9.45,9.04,6,9,stone)
 cornice(9.25,25.49,25.69,light)
 granite(25.69,27.91,9.04,8.77,3,10,0xae9e8b)
 sides(()=>{
   B(0,9.36,21.69,24.15,3.95,.58,0xab987f)
   door(0,9.73,21.7,1.21,2.31)
   for(let i of sign){
     B(1.27*i,9.68,21.69,24.08,1.21,.44,stone)
     B(1.27*i,9.74,23.61,24.08,1.3,.44,light)
     B(i*1.39,9.95,22.32,23.16,.59,.17,0x92836b)
   }
   B(0,9.62,24.05,24.25,4.16,.64,light)
   pediment(0,9.94,24.24,4.15,1.13,light)
   for(let i=0;i<10;i++)disk(1.65*(i-4.5),26.83,8.96,.701)
 })
 cornice(8.98,27.91,28.2,0x978874)
 cornice(9.08,28.2,28.84)
 plinth(9.07,8.43,28.84,29.34,light)
 cornice(8.43,29.34,29.83)
 cornice(8.21,29.83,30.29,capping)
 cornice(7.99,30.29,30.86,light)
 sides(()=>{
   for(let j=0;j<8;j++){
     let x=(j-3.5)*2.09
     B(x,8.56,28.85,29.27,.81,.64,light)
     pediment(x,8.89,29.27,.83,.25,capping)
   }
 })
 // Rusticated corner blocks have distinct bevels. The continuous
 // corner pier frames a deeply recessed three-bay gallery on each side.
 granite(30.86,35.03,7.52,7.31,6,6,0xc5b49c)
 cornice(7.84,35.03,35.28,capping)
 cornice(7.63,35.28,35.42,0xb8a997)
 B(0,0,35.42,41.81,11.88,11.88,0x554839,0)
 for(let i of sign)for(let j of sign){
   B(i*6.03,j*6.03,30.8,41.78,2.38,2.38,0x736a5e,0)
 }
 sides(()=>{
   for(let k=0;k<18;k++){
     const lo=30.86+(k<7?k*.595:4.56+(k-7)*.565)
     const hi=lo+(k<7?.556:.532)
     const z=7.79-.047*(lo-30.86)
     for(let i of sign){
       const block=(a,b)=>{
         const u=i>0?a:-b,v=i>0?b:-a
         const face=shade(0xb8aa9a,.91+random()*.155),d=z+.052*random()
         const A=[u+.043,lo+.043,d],B=[v-.043,lo+.043,d],C=[v-.043,hi-.043,d],D=[u+.043,hi-.043,d]
         const E=[u,lo,z-.16],F=[v,lo,z-.16],G=[v,hi,z-.16],H=[u,hi,z-.16]
         quad(A,B,C,D,face,warm)
         quad(E,F,B,A,shade(face,.63),warm)
         quad(B,F,G,C,shade(face,.84),warm)
         quad(D,C,G,H,shade(face,1.08),warm)
         quad(E,A,D,H,shade(face,.84),warm)
       }
       let seam=k%2?6.85:5.77
       if(k%3===0)block(4.82,z)
       else{block(4.82,seam-.015); block(seam+.015,z)}
     }
   }
   B(0,6.64,35.42,36.43,9.26,1.37,0xb7a68b)
   B(0,6.63,36.43,36.56,9.23,1.45,light)
   B(0,6.02,36.55,38.01,1.18,.15,0x25272a,0)
   B(0,6.13,36.72,37.8,.94,.1,0x465055,0)
   for(let j=0;j<4;j++){
     const x=(j-1.5)*2.84
     B(x,6.95,35.38,36.76,1.08,1.15,light)
     B(x,6.94,36.76,40.53,1.015,1.03,light)
     for(let i=-1;i<=1;i++)B(x+i*.245,7.458,36.76,40.53,.054,.058,0x958473)
     B(x,6.97,40.53,40.73,1.17,1.24,capping)
     B(x,7,40.73,41.17,1.39,1.41,light)
   }
   B(0,7,41.17,41.68,9.87,1.34,light)
 })
 cornice(7.56,41.65,41.83,0xa79884)
 plinth(7.56,7.99,41.83,42.34,light)
 cornice(8.14,42.34,42.94,0xc4b098)
 cornice(8.29,42.94,43.23,capping)
 cornice(8.16,43.23,43.45,0xab9b85)
 cornice(8.24,43.45,43.62,light)
 // Observation walk with inset panels, cap rail and bronze doors.
 sides(()=>{
   B(0,8,43.62,44.53,16.2,.32,0xb39f84)
   B(0,8,44.53,44.73,16.33,.46,light)
   B(0,7.97,44.77,44.834,16.31,.053,rail,0)
   for(let j=0;j<=5;j++){
     const x=(j-2.5)*3.147
     B(x,7.98,43.58,44.88,.59,.63,light)
     B(x,7.98,44.88,44.97,.55,.56,capping)
   }
   door(0,6.47,43.62,1.11,2)
   for(let i of sign){
     B(i*.94,6.59,43.62,45.69,.5,.35,light)
     B(i*5.3,7.64,43.62,43.91,.39,.39,rail,0)
     B(i*5.3,7.64,43.91,43.985,.34,.34,0xfbe6a9,8)
   }
   B(0,6.53,45.67,45.8,2.53,.43,light)
   pediment(0,6.79,45.8,2.58,.48,light)
 })
 granite(43.62,46.14,6.59,6.39,4,6,0xb5a38c)
 plinth(6.39,6.25,46.14,46.53,capping)
 granite(46.53,47.51,6.25,6.25,2,5,light)
 plinth(6.25,6.6,47.51,47.99,stone)
 cornice(6.63,47.99,48.15,light)
 plinth(6.63,6.04,48.15,48.55,band,copper,.49)
 plinth(6.04,6,48.55,48.82,shade(teal,.87),copper,1.12)
 plinth(6,6,48.82,49.93,teal,copper,1.12)
 transform()
}
