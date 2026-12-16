// Plan positions and dimensions from OpenStreetMap via OpenFreeMap.
// The facades, roofs, monuments and elevations are schematic reconstructions.
import {rect,ellipse,TAU} from './geom.js'

const met=[4272,-8381,61*Math.PI/180],terrace=[3643,-7812,-16*Math.PI/180],
 bow=[3564,-7973,-1.024],castle=[3809,-8368,-.51],needle=[4102,-8403,.235]
function inFrame([u,v,r],x,z,w,back,front){
 const a=x-u,b=z-v
 if(Math.abs(a)+Math.abs(b)>2*(w+Math.max(-back,front)))return false
 const c=Math.cos(r),s=Math.sin(r),d=a*s+b*c
 return d>=back&&d<=front&&Math.abs(a*c-b*s)<=w
}
export function gemZone(x,z){
 return inFrame(met,x,z,159,-96,97)||inFrame(met,x,z,36,-114,-95)||
  inFrame(terrace,x,z,28,-26,82)||inFrame(bow,x,z,24,-4,4)||
  inFrame(castle,x,z,35,-20,10)||Math.hypot(x-needle[0],z-needle[1])<13
}

export function parkGems(g,park,ground,reduced=false){
 const {sin,cos,PI}=Math
 const sides=[-1,1],stone=0xc1af98,cream=0xdbcdb5,shadow=0x9e8c77,
  cornice=0xe0d3bf,glass=0x486171,iron=0x354449,pool=0x5b9eaa,spray=0xb8dce1
 let y
 function site(name,[x,z,r]){
  g.group(name)
  g.transform(x,z,r)
  y=ground(x,z)
 }
 // Keep the profiles relative to the foot of each structure.
 const block=(x,z,w,d,a,b,color,style=0)=>g.box(x,y+(a+b)/2,z,w,b-a,d,color,0,style)
 const cyl=(x,z,a,b,rb,rt,color,n=12,style=0)=>g.cyl(x,y+(a+b)/2,z,rt,rb,b-a,color,n,style)
 const pt=(x,h,z)=>[x,y+h,z]
 const line=(a,b,r,color,style=0)=>g.beam(pt(...a),pt(...b),r,color,4,style)
 const disk=(x,z,r,h,color,n=48,style=0)=>g.cap([ellipse(x,z,r,r,n)],y+h,color,style)
 function ring(x,z,ri,ro,h,color,n=48){
  g.cap([ellipse(x,z,ro,ro,n),ellipse(x,z,ri,ri,n)],y+h,color)
 }
 function roof(x,z,w,d,topW,topD,h,rise,color,cap=color){
  const top=rect(x,z,topW,topD)
  g.walls(rect(x,z,w,d),top,y+h,y+h+rise,color)
  g.cap([top],y+h+rise,cap)
 }
 function lamp(x,z,a){
  cyl(x,z,a,a+.65,.23,.14,iron,6)
  cyl(x,z,a+.65,a+3.65,.115,.072,iron,6)
  cyl(x,z,a+3.65,a+4.17,.19,.31,cream,6,8)
  cyl(x,z,a+4.17,a+4.47,.37,0,iron,6)
 }
 // Round-headed opening with a stone archivolt.
 function arch(x,z,lo,h,r,edging,frame,fill,style=0,sign=1){
  const n=reduced?6:12
  const p=(u,v,d=0)=>pt(x+u,h+v,z+sign*d)
  const edge=(a,b,d=0)=>p(b*cos(a),b*sin(a),d)
  g.quad(p(-r,lo-h),p(r,lo-h),p(r,0),p(-r,0),fill,style)
  for(let i=0;i<n;i++){
   const a=PI*i/n,b=PI*(i+1)/n
   g.tri(p(0,0),edge(a,r),edge(b,r),fill,style)
   g.quad(edge(a,r,.04),edge(a,r+edging,.04),edge(b,r+edging,.04),edge(b,r,.04),frame,21)
  }
  for(const s of sides)block(x+s*(r+edging/2),z,edging,.36,lo,h,frame,21)
 }
 site('The Metropolitan Museum of Art',met)
 const axis=-2.6
 // Fifth Avenue plaza and paired fountains.
 // Fifth Avenue drops below the park. Tie the forecourt and its lower
 // steps to the sampled curb so the plaza always meets the street.
 const curb=ground(met[0]+97.5*sin(met[2]),met[1]+97.5*cos(met[2]))
 y-=Math.min(1.3,Math.max(0,y-curb)*.22)
 const low=curb-y
 const steps=Math.max(1,Math.ceil((.23-low)/.238))
 block(-2,78.95,305,23.9,low-.25,.23,0xb8aca2,11)
 for(let i=0;i<steps;i++){
  const rise=(i+1)/steps,z=97.5-(i+.5)*6.6/steps
  block(-2,z,305,6.6/steps+.002,low-.3,low+(.23-low)*rise,i%2?0xbbafa5:0xc7bcaa,11)
 }
 for(const s of sides){
  const f=axis+s*38.6
  block(f,83.35,14,14,.2,.78,shadow)
  block(f,83.35,13.25,13.25,.78,.8,pool,16)
  if(!reduced){
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
    cyl(f+i*2.45,83.35+j*2.45,.8,2.12-.17*(Math.abs(i)+Math.abs(j)),.19,.08,spray,4,16)
   for(let i=0;i<5;i++){
    const x=axis+s*(52+7*i)
    block(x,82,6,10,.22,.55,0x797768)
    cyl(x,82,.55,6,.25,.17,0x67523e,6)
    g.ball(x,y+6.35,82,3.9,3.7,4.3,i%2?0x768348:0x88904b,12)
   }
   for(let i=0;i<6;i++)lamp(axis+s*(26+23*i),93.2,low+(.23-low)*.62)
  }
 }
 // Limestone wings and pavilions flanking the Great Hall.
 function wing(x,z,w,d,h,c,style=0){
  block(x,z,w,d,-1,h,c,style)
  block(x,z,w+1.2,d+1.2,h,h+.85,cream,21)
  block(x,z,w-1.6,d-1.6,h+.85,h+1.13,0x948f85,11)
 }
 function column(x,z,lo,h,r){
  cyl(x,z,lo,lo+.66,1.45*r,1.35*r,cream,8,21)
  cyl(x,z,lo+.66,h-1.05,r,.84*r,stone,8,21)
  cyl(x,z,h-1.05,h,.92*r,1.43*r,cornice,8,21)
 }
 function windowBay(x,z,w,lo,h){
  g.quad(pt(x-w/2,lo,z),pt(x+w/2,lo,z),pt(x+w/2,h,z),pt(x-w/2,h,z),glass,10)
  if(!reduced){
   g.quad(pt(x-.09,lo,z+.04),pt(x+.09,lo,z+.04),pt(x+.09,h,z+.04),pt(x-.09,h,z+.04),stone)
   block(x,z+.12,w,.27,h-2.31,h-2.06,stone)
  }
 }
 for(const s of sides){
  const center=axis+59.6*s,end=axis+121*s
  wing(center,49,59,38,23.6,stone,21)
  wing(end,45,64,70,24.1,stone,21)
  for(const [x,w,d] of [[center,59,68],[end,64,80]]){
   block(x,d,w+.6,1,-.25,4.7,shadow)
   block(x,d,w+1,2,4.7,5.3,cream)
   block(x,d,w+.7,1.4,20.8,21.6,cornice,21)
   for(let i=-4;i<=4;i++){
    const at=x+i*6.2
    windowBay(at,d+.08,3.45,6,19.1)
    block(at,d+.55,2.9,.18,1.15,3.4,iron)
    if(i<4){
     if(x===center)column(at+3.1,d+.45,5.3,20.8,.65)
     else block(at+3.1,d,1.2,1.65,5.3,20.8,cream,21)
    }
   }
   if(!reduced)for(const offset of sides)
    block(x+offset*(w/2-2.6),d+.7,3.8,.32,7,20.5,0xb63232,21)
  }
  if(!reduced)for(let i=0;i<9;i++){
   const at=16+i*7.4
   block(end+s*32,at,.25,4,6.2,19.4,glass,10)
   block(end+s*32,at,.7,.25,6.2,19.4,cream)
  }
 }
 wing(axis,49.4,60.8,43.4,28.3,stone,21)
 for(let i=0;i<20;i++)block(axis,90.5-i*.75,42,.77,.21,.47+i*.234,0xcabcab,11)
 block(axis,73.7,46,4.6,.2,4.95,cream)
 for(const s of sides){
  block(axis+s*26.5,72,7.5,2.8,0,5.1,stone)
  block(axis+s*28.8,72,3.6,2.3,5,23.7,cream,21)
  const niche=axis+s*25.25
  arch(niche,71.3,7.32,16.5,1.6,.27,cream,shadow,21)
  block(niche,71.77,3.6,1.31,6.04,7.32,cream,21)
  block(niche,71.78,3.7,1.41,19.41,20.09,cornice,21)
  if(!reduced){
   // Flanking aedicules and projecting keystones.
   g.tri(pt(niche-2.05,20.09,72.37),pt(niche+2.05,20.09,72.37),pt(niche,21.7,72.37),cream,21)
   roof(niche,71.8,1.65,1.35,.98,.72,7.32,5.7,stone)
   g.ball(niche,y+13.51,71.8,.55,.73,.49,cream,21)
  }
  for(let j=0;j<=1;j++)line([axis+s*(20.8-13*j),5.92,76],[axis+s*(20.8-13*j),1.29,90.8],.075,iron)
  if(!reduced)for(const z of [76,79.7,83.4,87.1,90.8])for(let j=0;j<=1;j++){
   const h=5.92-.313*(z-76),x=axis+s*(20.8-13*j)
   line([x,h-1.26,z],[x,h,z],.068,iron)
  }
 }
 for(const i of [-1,0,1]){
  const x=axis+13.9*i
  arch(x,71.28,4.82,16.8,4.95,.82,cream,0x384949,10)
  block(x,71.59,10,.45,11.4,12.25,cornice,21)
  block(x,71.62,1.55,.97,21.59,23.16,cornice,21)
  if(!reduced)for(let j=-4;j<=4;j++){
   const a=j*PI/10
   line([x,16.84,71.69],[x+4.91*sin(a),16.82+4.91*cos(a),71.69],.074,0xae9d78,21)
  }
  block(x,71.64,10,.4,16.51,16.86,shadow)
  for(let j=-2;j<=2;j++){
   const dx=j*1.82
   block(x+dx,71.5,.2,.27,4.8,16.8+Math.sqrt(24.5-dx*dx),0x967e5e,21)
  }
  block(x,71.6,7,.54,8.4,9.25,0xa28b6e)
  if(!reduced)for(let j=-1;j<=1;j++)block(x+j*2.15,71.65,1.76,.3,5,8.4,0x283032)
 }
 for(const i of [-1.5,-.5,.5,1.5]){
  const x=axis+13.9*i
  block(x,72.7,4.6,3.6,4.9,6.6,cream,21)
  for(const s of sides)column(x+s*1.13,73.37,6.6,23.2,.83)
  block(x,72,5,5.3,23.2,24.2,cornice,21)
  block(x,70.7,4.65,5.7,29.12,31.2,cream,21)
  for(const s of sides)block(x+s*1.1,71.7,2,3.3,31.2,32.45,stone,21)
 }
 for(const [lo,h,d,color] of [[23.2,24.3,3,cream],[24.3,26.8,2,stone],[26.8,27.7,4,cornice],[27.7,29.15,2.8,cream]])
  block(axis,71,62,d*2,lo,h,color,21)

 // Skylights over the Beaux-Arts galleries and the glass courts facing the park.
 function skylight(x,z,w,d,h,rise=2.6){
  const tw=w*.7,td=d*.68
  roof(x,z,w,d,tw,td,h,rise,0x81999b,0xb0c1c0)
  if(reduced)return
  const n=Math.ceil(w/4)
  for(let i=0;i<=n;i++){
   const u=i/n-.5
   g.cap([rect(x+tw*u,z,.22,td)],y+h+rise+.065,cream)
   for(const s of sides){
    const a=x+w*u,b=x+tw*u,m=z+s*d/2,v=z+s*td/2
    g.quad(pt(a-.11,h+.065,m),pt(a+.11,h+.065,m),pt(b+.11,h+rise+.065,v),pt(b-.11,h+rise+.065,v),cornice)
   }
  }
 }
 for(let i=-1;i<=1;i++)skylight(axis+i*17,49,16,32,29.42)
 wing(axis,-11.5,177.8,113,19.5,0xad9b84,6)
 wing(axis,1.3,108,62,25.6,0xb7a68c)
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)skylight(axis+i*20.6,1.2+j*19,19,17.4,26.72)
 for(const s of sides){
  skylight(axis+s*59.3,49,51,29,24.72)
  for(const j of [-1,1])skylight(axis+s*121,45+j*15,53,26,25.22)
  wing(axis+s*71,-35,35,66,21.6,0xa79782)
  block(axis+s*71,-68.1,31,1,4,21.4,0x6d9097,2)
  skylight(axis+s*71,-38,32,54,22.72,3)
  skylight(axis+s*33,-48,33,31,20.62)
  skylight(axis+s*71,14,27,27,20.62)
 }
 wing(-117,-44,53,92,18.9,0xad9984,3)
 wing(-122,-11,64,47,21.5,stone)
 block(-115,-59,45,52,20.05,20.31,0xb2ad9e)
 block(-114,-60,39,42,20.32,20.46,0x788555,14)
 skylight(-122,-11,56,35,22.62)
 wing(111.5,-54,53,73,18.7,stone,3)
 skylight(111,-60,46,50,19.82)
 wing(111.4,-10,52,46,19.15,stone)
 block(144,-8.5,13,40,-.4,2,stone)
 // Slanted north glazing of the Temple of Dendur.
 const dendur=(h,z)=>pt(150.6-.65*h,h,z)
 g.quad(dendur(2,-28),dendur(20,-28),dendur(20,11),dendur(2,11),0x7097a3,10)
 for(const z of [-28,11])g.tri(dendur(2,z),dendur(20,z),pt(137.6,2,z),stone)
 for(let z=-28;z<=11;z+=3)line([149.3,2,z],[137.6,20,z],.17,cream)
 for(let h=2;h<=20;h+=4.5)line([150.6-h*.65,h,-28],[150.6-h*.65,h,11],.16,cream)
 const lehman=[[-31.5,-68],[-31.5,-86.5],[-8,-110],[3,-110],[26.6,-86.5],[26.6,-68]]
 g.poly(lehman,y-1,y+15.4,stone,3)
 const inset=lehman.map(([x,z])=>[axis+.45*(x-axis),-83+.45*(z+83)])
 g.walls(lehman,inset,y+15.4,y+20.8,0x829294)
 g.cap([inset],y+20.8,0xa7b7b1)

 site("Cleopatra's Needle",needle)
 cyl(0,0,-2.6,.53,14.65,14.5,0xab9a86,24,11)
 for(let i=0;i<5;i++)block(0,0,8-i,8-i,.13+.39*i,.53+.39*i,shadow)
 roof(0,0,3.75,3.75,3.2,3.2,2,1.16,0x8d7564)
 roof(0,0,2.5,2.5,1.68,1.68,3.16,19.7,0xaa8066)
 roof(0,0,1.68,1.68,.03,.03,22.86,1.44,0xb48d72)

 site('Bethesda Terrace and Fountain',terrace)
 const sandstone=0xb69573,sandTrim=0xcfb28e,bronze=0x496b61
 // Stone apron, contrasting paving bands and pink granite basin.
 const apron=[[-23.6,40],[-23.6,-25],[-10,-25],[-5,-27.5],[0,-28.4],[5,-27.5],[10,-25],[23.6,-25],[23.6,40]]
 g.poly(apron,y-.25,y+.27,0xc8ac90,11)
 disk(0,0,27.6,.29,0xc9ae91,64,11)
 for(const r of [15.5,19.5,22.8,26.7])ring(0,0,r,r+.33,.31,0x947b68,64)
 if(!reduced)for(let i=0;i<32;i++){
  const a=i*TAU/32
  g.cap([rect(17.64*sin(a),17.64*cos(a),.19,3.67,a)],y+.305,0x997b60)
  g.cap([rect(21.3*sin(a),21.3*cos(a),.84,.84,a+PI/4)],y+.314,0xa67454)
 }
 cyl(0,0,.3,.83,14.65,14.42,0x876154,64)
 ring(0,0,13.86,14.51,.87,0xb38c77,64)
 disk(0,0,13.86,.85,0x54878b,64,16)
 cyl(0,0,.85,1.15,6,5.87,0x8c6956,40)
 for(const [a,b,r,t] of [[1.15,1.55,2.45,2.1],[1.55,2.34,1.64,1.18],[2.34,3.1,1.18,3.65],
  [3.1,3.32,3.65,3.76],[3.32,4.7,.9,.72],[4.7,5.07,.72,2.35],[5.07,5.26,2.35,2.4],
  [5.26,5.9,.72,.54],[5.9,7.36,.61,.23],[7.36,7.99,.24,.38]])cyl(0,0,a,b,r,t,bronze,18,21)
 g.ball(0,y+8.22,.05,.24,.32,.25,bronze,21)
 // Angel of the Waters with outstretched wings.
 for(const s of sides){
  line([s*.2,7.92,.1],[s*.73,7.57,.35],.104,bronze,21)
  line([s*.73,7.57,.35],[s*.85,7.42,.91],.077,bronze,21)
  const wingtip=pt(s*1.68,8.93,-.63)
  g.quad(pt(s*.15,7.9,-.05),pt(s*.77,8.42,-.32),wingtip,pt(s*1.3,8.05,-.52),bronze,21)
  g.tri(pt(s*.15,7.9,-.05),pt(s*1.3,8.05,-.52),pt(s*.24,7.45,-.17),bronze,21)
 }
 if(!reduced)for(let i=0;i<32;i++){
  const a=i*TAU/32,c=cos(a),s=sin(a)
  for(const [r,h,b] of [[3.77,3.25,1.08],[2.4,5.21,3.28]]){
   line([c*r,h,s*r],[c*(r+.33),h-.55,s*(r+.33)],.056,spray,16)
   line([c*(r+.33),h-.55,s*(r+.33)],[c*(r+.5),b,s*(r+.5)],.056,spray,16)
  }
 }
 // Twin flights, triple arcade and upper promenade.
 block(0,48,23.8,18,0,.33,0xcfb392,11)
 block(0,66,47,18,-.4,6.46,sandstone,21)
 block(0,55,24,6.6,-.4,6.46,sandstone,21)
 block(0,65.5,48,18.9,6.46,6.72,0xcdb397)
 block(0,55,24,7.6,6.46,6.72,0xd2b596)
 for(const i of [-1,0,1]){
  arch(i*7.3,51.6,.33,2.97,2.77,.54,sandTrim,0x432f25,0,-1)
  arch(i*7.3,75.07,.14,2.97,2.77,.54,sandTrim,0x4a362a,0,1)
 }
 function rail(x,z,w,d,a){
  block(x,z,w,d,a,a+1,shadow)
  block(x,z,w+.22,d+.22,a+1,a+1.23,sandTrim,21)
  if(!reduced)for(let i=-Math.floor(w/1.4);i<=Math.floor(w/1.4);i++)
   block(x+i*.68,z,.31,d+.07,a,a+1,sandstone)
 }
 rail(0,51.45,24,.85,6.71)
 for(const i of [-1.5,-.5,.5,1.5]){
  const x=i*7.3
  block(x,51.39,1.22,.84,.23,5.97,sandstone,21)
  for(const h of [1,2.85,5.84])block(x,51.35,1.47,1,h,h+.32,sandTrim,21)
  block(x,51.34,1.18,1.18,6.7,8.16,sandstone,21)
  block(x,51.34,1.34,1.41,8.16,8.38,sandTrim,21)
 }
 block(0,51.67,23.9,1.19,6.15,6.58,sandTrim,21)
 rail(0,74.69,47,.8,6.71)
 for(const s of sides){
  for(let i=0;i<34;i++)block(s*17.74,39.31+i*.5,11.82,.508,0,.52+i*.188,0xc6aa8b,11)
  for(const x of [s*11.89,s*23.67]){
   const p=(h,z,d)=>pt(x+d,h,z)
   for(const [a,b,c,w] of [[.09,1.11,sandstone,.56],[1.11,1.45,sandTrim,.66]]){
    for(const d of [-w,w])g.quad(p(a,39,d),p(b,39,d),p(b+6.45,56,d),p(a+6.45,56,d),c,21)
    g.quad(p(b,39,-w),p(b+6.45,56,-w),p(b+6.45,56,w),p(b,39,w),c,21)
   }
   for(const [z,h] of [[39,.23],[47.5,3.44],[56,6.71]]){
    block(x,z,1.53,1.53,h,h+1.42,sandstone)
    block(x,z,1.7,1.7,h+1.42,h+1.68,sandTrim)
    if(z!==47.5)lamp(x,z,h+1.68)
   }
  }
  rail(s*11.9,54.3,1,4.85,6.71)
  for(const z of [-22,13,32])lamp(s*22.8,z,.27)
  // Side ramps join paths crossing the upper terrace.
  for(const z of [62,71]){
   const slope=(x,d,h)=>pt(x*s,h,z+d)
   g.quad(slope(23.5,-4.6,6.71),slope(23.5,4.6,6.71),slope(51,4.6,.11),slope(51,-4.6,.11),z===62?0xb4997f:0x8f8982,11)
   const d=z===62?-4.6:4.6
   g.tri(slope(23.5,d,6.7),slope(51,d,.1),slope(23.5,d,-.4),sandstone)
  }
 }

 site('Bow Bridge',bow)
 // The shallower camber of the walkway and steep curve below it
 // produce the changing depth of the cast-iron arch.
 const deck=x=>3.67-.00723*x*x,soffit=x=>3.21-.0101*x*x,
  railColor=0xe3d9c0,sage=0x8b9489,n=reduced?16:32
 for(let i=0;i<n;i++){
  const a=-22+44*i/n,b=a+44/n
  const p=(x,z,h=0)=>pt(x,deck(x)+h,z),q=(x,z,h=0)=>pt(x,soffit(x)+h,z)
  g.quad(p(a,-2.54),p(a,2.54),p(b,2.54),p(b,-2.54),0xae8668,11)
  g.quad(q(a,-2.37),q(b,-2.37),q(b,2.37),q(a,2.37),iron)
  for(const s of sides){
   const z=s*2.38
   g.quad(p(a,z),p(b,z),q(b,z),q(a,z),sage,21)
   const rail=(fn,lo,h,d=z)=>g.quad(fn(a,d,lo),fn(b,d,lo),fn(b,d,h),fn(a,d,h),railColor,21)
   rail(q,0,.17,z*1.01)
   rail(p,-.16,.18,z*1.05)
   rail(p,.18,.25)
   rail(p,1.16,1.3)
   line([a,deck(a),z],[a,deck(a)+1.3,z],.077,railColor,21)
   if(!reduced)for(const t of sides)g.quad(p(a,z,.67+t*.36),p(b,z,.67-t*.36),p(b,z,.77-t*.36),p(a,z,.77+t*.36),cream,21)
  }
 }
 for(const s of sides){
  block(s*18,0,3,5.34,-1,.91,shadow)
  for(const x of [-17,-6,6,17]){
   const h=deck(x),z=2.38*s
   block(x,z,.64,.65,h-.12,h+1.38,cream,21)
   cyl(x,z,h+1.38,h+1.94,.16,.5,railColor,8,21)
   cyl(x,z,h+1.94,h+2.06,.54,.54,cream,8,21)
   g.ball(x,y+h+2.11,z,.61,.37,.62,0x668047,12)
   if(!reduced)g.ball(x,y+h+2.35,z,.39,.2,.39,0xbb5456)
  }
 }

 site('Belvedere Castle and Vista Rock',castle)
 const schist=0x938c80,limestone=0xb7a58d,slate=0x59666e
 // Outcropping, belvedere, covered loggias and stepped path.
 const rim=[[-32,-16],[-26,-17],[-19,-16],[-18,-10],[-13,-6],[-10,-6],[-7,-9],[3,-5],[6,-2],[6,6],[-10,7],[-16,10],[-21,9],[-27,6],[-32,6]]
 const foot=rim.map(([x,z])=>[1.24*x+3,1.37*z-1])
 g.walls(foot,rim,y-4.7,y+4.43,0x787574,11)
 g.cap([rim],y+4.43,schist,11)
 for(const [x,z,w,d] of [[-12,0,25,10],[-27,-5,9,20],[-23,-11,9,8],[-20,5,8,6]])
  block(x,z,w,d,4.32,4.57-(x+27)*.002,0xb7a78f,11)
 if(!reduced)for(let i=0;i<12;i++){
  const a=rim[i],b=rim[i+1]
  g.ball((a[0]+b[0])*.52, y+1,(a[1]+b[1])*.58,3.7,2.88,3.8,i%2?0x8a8683:0x686664,11)
 }
 for(let i=0;i<16;i++)block(-19,8+.51*i,4,.52,-.4,4.54-.28*i,limestone,11)
 function pavilion(x,z,w,d,h){
  block(x,z,w,d,4.46,5.15,schist,21)
  for(const side of sides)for(const offset of [-1,0,1])
   block(x+offset*(w/2-.42),z+side*(d/2-.38),.52,.52,5.12,h,limestone,21)
  block(x,z,w+.55,d+.55,h,h+.38,cream,21)
  roof(x,z,w+1.12,d+1.12,w-d+.2,.18,h+.38,2.8,slate)
 }
 pavilion(-24,-12.8,10.8,5,8.4)
 pavilion(-29,3.2,5.64,4.9,8.3)
 pavilion(-5,-2,9,5.4,8.6)
 block(1.94,1.84,5.5,7,4.38,12.59,schist,21)
 for(const h of [5.9,9.5,12.4])block(1.94,1.84,5.7,7.2,h,h+.31,limestone,21)
 for(const x of [.48,2,3.46])for(const s of sides){
  arch(x,1.84+s*3.54,6.27,8.27,.49,.14,limestone,iron,10,s)
  arch(x,1.84+s*3.54,9.98,11.22,.4,.13,limestone,iron,10,s)
 }
 for(const z of [-.34,1.84,4.02])for(const h of [7.7,10.97])
  block(4.69,z,.19,1,h-.92,h+.92,iron,10)
 roof(1.94,1.84,6.4,7.7,.2,1.9,12.71,3.84,slate)
 for(const [x,z,r,h] of [[-.5,-1.47,1.82,16],[3.29,5.6,1.39,14.8]]){
  cyl(x,z,4.42,h,r,r,schist,12,21)
  for(const a of [9.5,h-2.74,h])cyl(x,z,a,a+.37,r+.18,r+.28,limestone,12,21)
  for(let i=0;i<8;i++){
   const a=TAU*i/8
   g.box(x+sin(a)*r,y+h-1.13,z+cos(a)*r,.68,1.53,.2,iron,a,10)
  }
  cyl(x,z,h+.37,h+5,r+.54,.06,slate,12)
  cyl(x,z,h+4.75,h+6,.099,.035,iron,6)
 }
 line([3,12,1],[3,24,1],.069,cream)
 g.quad(pt(3,24,1),pt(5.1,23.49,1.2),pt(5.1,22.4,1.2),pt(3,22.91,1),0x9f453c)
 g.quad(pt(3,24,1),pt(3.81,23.81,1.12),pt(3.81,23.19,1.12),pt(3,23.4,1),0x405275)
 g.transform()
}
