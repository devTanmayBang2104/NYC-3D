// Bearings and playing surfaces from OpenStreetMap contributors via OpenFreeMap.
// Coordinates are in metres east and south. Each row follows the park's field numbers.
// The last three values are the bearing from home to second, the home plate offset
// from the infield centre and the distance behind it to the backstop.
import {ellipse,rect,tint} from './geom.js'
import earcut from 'earcut'

const north=[
 [4515.2,-9884.1,208.6,20.2,10.1],[4466,-9805.7,28,14.1,8.2],
 [4488.5,-9764.8,118.5,20.2,10.1],[4581.7,-9808.8,51.8,19.8,9.4],
 [4661.3,-9895.1,229.1,19.8,9.4],[4760.5,-9869.8,192.8,19.7,9.2],
 [4813.5,-9869.5,100.9,14.1,8.3],[4914.6,-9899.2,225,14.1,8.3],
 [4883,-9811.6,344.2,14.4,8.6],[4842.6,-9782.3,254,19.8,9.6],
 [4742,-9740,64.4,20.1,9.8],[4726.2,-9697.7,154.4,14.3,8.4]
]
const great=[
 [3933.4,-8528.4,115.5,14,8.3],[4030.9,-8512.6,308.8,14,8.1],
 [3947.8,-8604,119.5,14,8.1],[4063.1,-8596.9,284,14,8.8],
 [3998.6,-8688,128.8,14,7.5],[4093.8,-8652.8,299,14,9],
 [4095.8,-8804.9,164,14.7,8.7],[4124.2,-8735.7,344.9,14.7,8.7]
]
const south=[
 [3197.1,-7317.2,267.3,13.2,6.6],[3131.8,-7284.2,5.6,13.2,6.8],
 [3006.2,-7312.1,293.4,17,7.3],[3057.9,-7331.7,68.8,13.2,6.6],
 [3088.8,-7405.4,158.8,13.2,6.6],[3155.5,-7376,224,13.2,6.8]
]
const tennis=[4381.2,-9557.2,.1803], rec=[4597.2,-9710.1,-.138],
 mini=[[4187,-8728,1.061],[4195.5,-8743.2,1.061]],
 hoops=[[4167.8,-8692.8,1.061],[4177,-8710.1,1.061]],
 greens=[[3302.2,-7724,.667],[3258.3,-7739,.667]], sand=[3425.4,-7431.2,-.096]

function nearDiamond(fields,x,z){
 for(const [a,b,,plate] of fields){
  const r=plate>18?35:plate===17?46:29
  if((a-x)**2+(b-z)**2<r*r)return true
 }
 return false
}
function inCourt([x0,z0,r],x,z,w,d,u=0,v=0){
 const c=Math.cos(r),s=Math.sin(r)
 return Math.abs((x-x0)*c-(z-z0)*s-u)<w&&Math.abs((x-x0)*s+(z-z0)*c-v)<d
}
export function avoidFields(x,z){
 if(z<-9928||z>-7250||x<2950||x>4950)return false
 if(z<-9470)return nearDiamond(north,x,z)||inCourt(tennis,x,z,94,40,0,17.5)||
  inCourt(tennis,x,z,34,22,-36,-36)||inCourt(rec,x,z,34,16)||inCourt(rec,x,z,12,18,-17,43)
 if(z<-8460)return nearDiamond(great,x,z)||inCourt(hoops[0],x,z,43,16,28,0)
 if(z<-7650)return inCourt(greens[0],x,z,22,22)||inCourt(greens[1],x,z,22,22)
 return nearDiamond(south,x,z)||inCourt(sand,x,z,10,28)
}

export function parkFields(g,park,ground,reduced=false){
 const chalk=0xfff7de, courtWhite=0xe9ecdc, steel=0x42524d, mesh=0x2b4c43,
  sides=[-1,1], teams=[0x2f5579,0xbd4938,0xf6e3ba,0x236b77,0xd9972c,0x553e72]
 const pitches=park.areas.filter(p=>p.kind==='pitch'&&p.sport==='baseball'&&p.name)
 let x0,z0,c,s
 function place([x,z,r]){
  x0=x;z0=z;c=Math.cos(r);s=Math.sin(r)
  g.transform(x,z,r)
 }
 const height=(x,z)=>ground(x0+c*x+s*z,z0-s*x+c*z)+.22
 const pt=(x,z,h=0)=>[x,height(x,z)+h,z]
 const local=([x,z])=>[c*(x-x0)-s*(z-z0),s*(x-x0)+c*(z-z0)]
 // Terrain is levelled at each field. Sample the corners too for sloping aprons.
 function patch(x,z,w,d,h,color,style=0,r=0){
  const [a,b,f,e]=rect(x,z,w,d,r).map(([a,b])=>pt(a,b,h))
  g.quad(a,e,f,b,color,style)
 }
 function mark(x,z,w,d,h=.086){patch(x,z,w,d,h,courtWhite)}
 function frame(x,z,w,d,t=.18){
  for(const side of sides){
   mark(x+side*w/2,z,t,d+t)
   mark(x,z+side*d/2,w-t,t)
  }
 }
 function screen(x,z,u,v,lo,hi,color){
  g.quad(pt(x,z,lo),pt(x,z,hi),pt(u,v,hi),pt(u,v,lo),color)
 }
 function player(x,z,shirt,i,stance=1,h=0){
  const y=height(x,z)+h,skin=[0xc48760,0x965f3d,0xe4b185,0x885137][i%4],
   step=.21+.085*(i%3),lean=i%2?.13:-.08
  for(const side of sides){
   g.beam([x+side*step,y,z-side*lean],[x+side*.085,y+.85,z],.114,0xd6d3bd,3)
   g.beam([x+side*.215,y+1.35,z+lean],[x+side*.34,y+1.05+side*.17*stance,z+.28*stance],.09,shirt,3)
  }
  g.cyl(x,y+1.08,z,.33,.245,.67,shirt,4)
  g.cyl(x,y+1.56,z+lean*.5,.185,.147,.32,skin,4)
  g.cyl(x,y+1.74,z+lean*.5,.15,.227,.13,shirt,4)
 }
 function backstop(z){
  const points=[[-7.4,z-4.35],[-3.05,z],[3.05,z],[7.4,z-4.35]]
  points.forEach(([x,v],i)=>{
   if(!reduced)g.beam(pt(x,v,-.25),pt(x,v,5.25),.11,steel,4)
   if(!i)return
   const [u,w]=points[i-1]
   screen(x,v,u,w,-.15,1,mesh)
   if(reduced)return
   g.beam(pt(x,v,5.15),pt(u,w,5.15),.098,steel,3)
   for(let k=0;k<6;k++){
    const h=1.04+k*.68
    screen(x,v,u,w,h,h+.094,steel)
   }
   for(const j of [.25,.5,.75]){
    const a=x+(u-x)*j,b=v+(w-v)*j
    g.beam(pt(a,b,1),pt(a,b,5.17),.037,steel,3)
   }
  })
 }
 function diamond(field,number,area){
  const [x,z,angle,plate,gap]=field
  place([x,z,-angle*Math.PI/180])
  const pitch=pitches.find(p=>p.name.startsWith(area)&&p.name.endsWith(' '+number))
  const big=plate>18, half=(big?27.43:18.29)*Math.SQRT1_2
  const color=[0xc38654,0xc98d5c,0xbd7d50,0xc68a58][number%4]
  if(!pitch)return
  const ring=pitch.poly[0].map(local),idx=earcut(ring.flat())
  const points=ring.map(([u,v])=>pt(u,v))
  for(let i=0;i<idx.length;i+=3)g.tri(points[idx[i]],points[idx[i+2]],points[idx[i+1]],color,14)
  // A little extra width keeps the chalk legible from above.
  const reach=big?25:17.5, rubber=plate-(big?18.44:13.1)
  for(const sign of sides){
   const r=sign*Math.PI/4
   if(!reduced){
    patch(sign*half/2,plate-half/2,half*Math.SQRT2,1.62,.032,tint(color,1.08),14,r)
    patch(sign*half/2,plate-1.5*half,half*Math.SQRT2,1.48,.034,tint(color,1.06),14,-r)
   }
   patch(sign*reach/2,plate-reach/2,reach*Math.SQRT2,.245,.08,chalk,0,r)
  }
  backstop(plate+gap)
  if(reduced)return
  for(const [u,v] of [[-half,plate-half],[half,plate-half],[0,plate-2*half],[0,plate]]){
   g.box(u,height(u,v)+.134,v,.66,.13,.66,chalk,Math.PI/4)
  }
  const hill=big?.295:.105
  g.cyl(0,height(0,rubber)+hill/2,rubber,1.32,big?2.9:2.1,hill,tint(color,1.13),10,14)
  patch(0,rubber,.82,.25,hill+.05,chalk)
  for(const side of sides){
   // Batter's boxes and benches alongside the wings of the backstop.
   frame(side*1.12,plate,1.28,2.18,.104)
   const u=side*11.4,v=plate+gap-6.4
   g.box(u,height(u,v)+.41,v,6,.66,.78,0x566659,side*Math.PI/4)
   g.box(u,height(u,v)+.82,v,6.36,.19,.96,0x98a59a,side*Math.PI/4)
  }
  // The diamonds share outfields, so only selected fields host games at once.
  const active=area==='North'?[1,3,5,6,8,10,12]:area==='Great'?[1,4,5,7]:[1,3,5]
  if(!active.includes(number))return
  const shirt=teams[number%teams.length]
  player(-1.07,plate,teams[(number+3)%teams.length],number,-1)
  g.beam(pt(-.7,plate-.29,1.06),pt(-1.4,plate-.3,1.83),.068,0x795139,4)
  player(.06,rubber,shirt,number+1,1,hill)
  player(0,plate+1.5,shirt,number+2,-1)
  // Heckscher 3 has an enclosed, all-dirt outfield near the path.
  const enclosed=plate===17
  player(.77,plate-half*(enclosed?2.61:3.29),shirt,number+3,1,enclosed?0:-.17)
  for(const side of sides){
   player(side*(half-.9),plate-half-1.9,shirt,number+4+side)
   player(side*half*.57,plate-half*1.83,shirt,number+6+side)
   player(side*half*.79,plate-half*(enclosed?2.41:2.66)+side*1.4,shirt,number+8+side,1,enclosed?0:-.17)
  }
 }
 for(const [name,fields] of [['North Meadow',north],['Great Lawn',great],['Heckscher',south]]){
  g.group(name+' ballfields')
  fields.forEach((field,i)=>diamond(field,i+1,name.split(' ')[0]))
 }

 function net(x,z,w,h=1.07){
  const a=x-w/2,b=x+w/2
  screen(a,z,b,z,h-.86,h-.065,0x2a3c37)
  if(reduced)return
  screen(a,z,b,z,h-.065,h+.026,chalk)
  for(const u of [a,b])g.beam(pt(u,z),pt(u,z,h+.09),.073,steel,4)
 }
 function tennisCourt(x,z,i,hard=false,k=1){
  const w=10.97*k,d=23.77*k
  patch(x,z,w,d,.038,hard?0x416e98:tint(0x69877b,.97+(i%4)*.016),14)
  frame(x,z,w,d,.2)
  if(!reduced){
   for(const side of sides){
    mark(x+side*4.115*k,z,.148,d-.25)
    mark(x,z+side*6.4*k,8.07*k,.15)
   }
   mark(x,z,.145,12.61*k)
  }
  net(x,z,12.63*k)
  if(!reduced&&i%3===1){
   for(const side of sides){
    const u=x+side*((i%7)-3)*.82,v=z+side*(d/2-.6)
    player(u,v,teams[(i+side+6)%teams.length],i+side,-side)
    g.beam(pt(u+.28,v-side*.23,1.03),pt(u+.69,v-side*.56,1.34),.041,steel,3)
    g.ball(u+.73,height(u,v)+1.43,v-side*.61,.16,.232,.057,courtWhite)
   }
  }
 }
 function fence(x,z,u,v,count){
  screen(x,z,u,v,-.18,1.82,mesh)
  if(reduced)return
  for(const h of [2.28,2.69,3.1])screen(x,z,u,v,h,h+.08,steel)
  for(let i=0;i<count;i++){
   const a=x+(u-x)*i/count,b=z+(v-z)*i/count
   g.beam(pt(a,b),pt(a,b,3.23),.082,steel,3)
  }
 }
 g.group('Central Park Tennis Center')
 place(tennis)
 // Twenty-six green clay courts in two rows and four blue hard courts to the north.
 for(let row=0;row<3;row++){
  const hard=row===2,n=hard?4:13,pitch=hard?14.53:13.7,z=[0,35.5,-35.5][row]
  const mid=hard?-36.35:0,left=mid-n*pitch/2,right=mid+n*pitch/2
  for(let i=0;i<n;i++){
   const x=left+(i+.5)*pitch
   patch(x,z,pitch,35.5,0,hard?0x84976b:0x7c9381,14)
   tennisCourt(x,z,row*13+i,hard)
  }
  fence(left,z-17.75,right,z-17.75,n*3)
  if(row===1)fence(right,z+17.75,left,z+17.75,n*3)
  fence(left,z+17.75,left,z-17.75,8)
  fence(right,z-17.75,right,z+17.75,8)
 }
 g.group('Recreation courts')
 for(const [i,site] of mini.entries()){
  place(site)
  patch(0,0,13,23,0,0x65826f,14)
  tennisCourt(0,0,i,true,.755)
 }
 function basketball(x,z,w,d){
  patch(x,z,w,d,0,0x6a8080,14)
  frame(x,z,w-.72,d-.72)
  if(reduced)return
  mark(x,z,w-.9,.15)
  g.cap([ellipse(x,z,1.62,1.62,14),ellipse(x,z,1.45,1.45,14)],height(x,z)+.087,courtWhite)
  for(const sign of sides){
   const v=z+sign*(d/2-1.34)
   patch(x,v-sign*1.46,3.55,4.78,.04,0x4a686c,14)
   frame(x,v-sign*1.46,3.55,4.78,.16)
   g.beam(pt(x,v+sign),pt(x,v+sign,3.48),.104,steel,4)
   g.beam(pt(x,v+sign,3.48),pt(x,v,3.48),.095,steel,4)
   g.box(x,height(x,v)+3.52,v,1.86,1.13,.125,0xd5d9c4)
   g.cap([ellipse(x,v-sign*.36,.335,.335,8),ellipse(x,v-sign*.36,.22,.22,8)],height(x,v)+3.05,0xcd6126)
  }
 }
 for(const site of hoops){place(site);basketball(0,0,13.5,20.4)}
 place(rec)
 patch(0,0,58.7,24.1,0,0x93968e,14)
 for(let i=-2;i<=2;i++){
  const x=i*11.65
  g.box(x,height(x,0)+2.42,0,11.45,4.88,.34,0xb0afa4)
  if(!reduced)for(const side of sides){
   frame(x,side*6,10.6,10.5,.13)
   mark(x,side*7,10.5,.14)
  }
 }
 place([4575,-9670.3,1.433])
 for(const x of [-9.52,0,9.52])basketball(x,0,8.94,15)
 g.group('Croquet greens and sand volleyball')
 for(const site of greens){
  place(site)
  patch(0,0,36.8,36.8,0,0x728f4e,14)
  frame(0,0,26,32,.145)
  if(!reduced)for(const x of [-9,0,9])for(const z of [-10,10]){
   for(const u of [-.16,.16])g.beam(pt(x+u,z),pt(x+u,z,.52),.036,chalk,3)
   g.beam(pt(x-.16,z,.52),pt(x+.16,z,.52),.036,chalk,3)
  }
 }
 place(sand)
 patch(0,0,12.7,48,0,0xd4ba87,14)
 for(const z of [-12,12]){
  frame(0,z,8,16,.18)
  net(0,z,9.7,2.45)
 }
 g.transform()
}
