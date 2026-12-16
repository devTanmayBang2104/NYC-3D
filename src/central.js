// Park surface, paths and canopy in the same metre-based coordinates as Lower Manhattan.
import {unzlibSync} from 'fflate'
import earcut,{flatten} from 'earcut'
import {rand,pick,tint,centroid,inside,resetSeed,TAU} from './geom.js'
import park from './parkmap.js'
import grids from './parkland.js'
import {parkFields,avoidFields} from './parkfields.js'
import {parkGems,gemZone} from './parkgems.js'

const inflate=s=>unzlibSync(Uint8Array.from(atob(s),c=>c.charCodeAt(0)))
const [levels,surface,positions]=grids.map(inflate)
const trees=new Int16Array(positions.buffer,positions.byteOffset,positions.byteLength/2)
const c=Math.cos(.5056),s=Math.sin(.5056),cols=97,rows=461
const clamp=(k,b)=>Math.max(0,Math.min(b,k))
const coord=(x,z)=>[4090+(x*9-432)*c-(z*9-2070)*s,-8716+(x*9-432)*s+(z*9-2070)*c]
export function parkGround(x,z){
 const u=clamp(((x-4090)*c+(z+8716)*s+432)/9,cols-1.001)
 const v=clamp((-(x-4090)*s+(z+8716)*c+2070)/9,rows-1.001)
 const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,k=i+j*cols
 const value=a+b<1?levels[k]*(1-a-b)+levels[k+1]*a+levels[k+cols]*b:
  levels[k+1]*(1-b)+levels[k+cols]*(1-a)+levels[k+cols+1]*(a+b-1)
 return value*.1
}
const yAt=parkGround
function terrain(g){
 g.group('Central Park')
 g.cap([park.outline],3.39,0x729243,14)
 g.flush()
 const l=cols*rows,p=new Float32Array(l*3),n=new Int8Array(l*3),color=new Uint8Array(l*4),uv=new Float32Array(l*2)
 const idx=[],tints=[0x719443,0x739834,0x88ae41,0x526d2d,0x85ab3a,0x314a34]
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const k=i+j*cols,type=surface[k], [x,z]=coord(i,j)
  const y=levels[k]*.1-(type===5?.83:0)
  p.set([x,y,z],k*3);uv.set([x,z],k*2)
  const dx=.1*((levels[k-1]||levels[k])-(levels[k+1]||levels[k]))
  const dz=.1*((levels[k-cols]||levels[k])-(levels[k+cols]||levels[k]))
  const norm=127/Math.hypot(dx,dz,18)
  n.set([norm*(dx*c-dz*s),norm*18,norm*(dx*s+dz*c)],k*3)
  const col=tint(tints[type],.946+.084*rand()+.021*Math.cos((x+.22*z)*.222))
  color.set([col>>16,(col>>8)&255,col&255,26],k*4)
  if(i&&j&&type&&surface[k-1]&&surface[k-cols]&&surface[k-cols-1])
    idx.push(k-cols-1,k-1,k-cols,k-cols,k-1,k)
 }
 g.append({name:'Central Park terrain',p,n,c:color,uv,i:Uint16Array.from(idx)})
}
// Subdivide along the park's hills and continue both edges around turns.
function ribbon(g,path,w,offset,col,st,lamps=false,step=7){
 let total=0,previous=null,nextLight=19
 for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[x1,z1]=path[j],dx=x1-x,dz=z1-z,L=Math.hypot(dx,dz)
  if(L<.04)continue
  const count=Math.ceil(L/step),nx=-dz/L, nz=dx/L
  const pair=(ax,az)=>{
   const edge=b=>{let u=ax+nx*b*w,v=az+nz*b*w;return [u,yAt(u,v)+offset,v]}
   return [edge(-.5),edge(.5)]
  }
  if(!previous)previous=pair(x,z)
  for(let k=1;k<=count;k++){
   let pair2=pair(x+k*dx/count,z+k*dz/count)
   g.quad(previous[0],previous[1],pair2[1],pair2[0],col,st)
   previous=pair2
  }
  if(lamps){
   for(;nextLight<total+L;nextLight+=38+rand()*10){
    const f=(nextLight-total)/L,px=x+dx*f+nx*(w*.5+.65),pz=z+dz*f+nz*(w*.5+.65)
    const h=yAt(px,pz)
    g.lamp(px,h+4.6,pz,8,2)
    if(rand()<.45)g.beam([px,h,pz],[px,h+4.6,pz],.11,0x263b32,3)
   }
  }
  total+=L
 }
}
function patch(g,poly,h,col,style){
 const {vertices,holes}=flatten(poly)
 const ix=earcut(vertices,holes)
 const pt=j=>{const x=vertices[2*j],z=vertices[2*j+1];return [x,yAt(x,z)+h,z]}
 for(let i=0;i<ix.length;i+=3)g.tri(pt(ix[i]),pt(ix[i+2]),pt(ix[i+1]),col,style)
}
function paths(g,reduced){
 g.group('Central Park paths and drives')
 for(const a of park.lines){
  let {kind,line,width}=a
  if(kind==='tunnel'||line.length<2)continue
  if(reduced&&kind!=='road'&&kind!=='track')continue
  if(kind==='bridge'&&line.some(([x,z])=>Math.hypot(x-3564,z+7973)<26))continue
  const main=kind==='road',stream=kind==='stream',track=kind==='track',bridge=kind==='bridge'
  const col=main?0x6c7070:stream?0x387b86:track?0xb78c64:bridge?0xc8bb9f:kind==='trail'?0xb69869:0xbeaf92
  ribbon(g,line,width,stream?.18:bridge?.62:main?.34:.25,col,main?15:0,(!reduced&&(main||track||width>=4.3)),reduced?22:7)
 }
 if(reduced)return
 for(const a of park.plazas||[]){
  let [x,z]=centroid(a.poly[0])
  if(!gemZone(x,z))patch(g,a.poly,.22,0xc1b39c,0)
 }
 for(const a of park.rocks||[]){
  const [x,z,area]=centroid(a.poly[0])
  if(!gemZone(x,z)){
   patch(g,a.poly,.18,0x8b8779,0)
   if(Math.abs(area)>70)g.ball(x,yAt(x,z),z,Math.min(8,Math.sqrt(Math.abs(area))*.36),1.7,4,0x817d76)
  }
 }
}
function waters(g,reduced){
 const lakes=park.areas.filter(a=>a.kind==='water'&&Math.abs(centroid(a.poly[0])[2])>225&&!/Fountain/.test(a.name||''))
 g.group('Central Park lake edges')
 for(const a of lakes){
  const ring=a.poly[0], [x,z,area]=centroid(ring),big=Math.abs(area)>200000
  a.level=big?14.10:yAt(...ring[0])+.10
  if(reduced)continue
  const y=a.level
  // Vertical retaining wall and coping around the Jacqueline Kennedy Onassis Reservoir.
  if(big){
   g.walls(ring,ring,y-.88,y+1.32,0x817865)
   for(let i=0;i<ring.length;i++){
    const [u,v]=ring[i],[p,q]=ring[(i+1)%ring.length]
    const len=Math.hypot(u-p,v-q)
    if(len>.3){
     g.box((u+p)/2,y+1.3,(q+v)/2,len+.12,.34,.83,0xbcb49a,Math.atan2(v-q,p-u))
     g.beam([u,y+2.32,v],[p,y+2.32,q],.065,0x35463a,3)
     for(let j=0;j<len;j+=6)g.beam([u+(p-u)*j/len,y+1.3,v+(q-v)*j/len],[u+(p-u)*j/len,y+2.3,v+(q-v)*j/len],.08,0x2e4033,3)
    }
   }
  }else if(Math.abs(area)>1200)g.walls(ring,ring,y-.78,y+.3,0x645a46)
 }
 g.group('Central Park waters')
 for(const a of lakes)g.cap(a.poly,a.level,0x498698,24)
 if(reduced)return
 g.group('Reservoir fountain')
 const x=4198,z=-8957,y=14.1
 for(let j=0;j<28;j++){
  const r=TAU*j/28,h=11+rand()*6,L=3+rand()*6
  const pt=t=>[x+Math.cos(r)*t*L,y+4*t*(1-t)*h,z+Math.sin(r)*t*L]
  for(let i=0;i<6;i++)g.beam(pt(i/6),pt((i+1)/6),.161,0xd7edf4,3,16)
 }
 for(let i=0;i<55;i++){
  const r=rand()*TAU,f=1+rand()*9
  g.ball(x+Math.cos(r)*f,y+.18,z+Math.sin(r)*f,1.2,.38,1.2,0xb1d6df,16)
 }
}
function structures(g,reduced){
 g.group('Central Park pavilions')
 for(const a of park.areas)if(a.kind==='building'){
  const ring=a.poly[0],[x,z,area]=centroid(ring)
  if(gemZone(x,z)||/Metropolitan|Belvedere/.test(a.name||'')||Math.abs(area)<12)continue
  const y=yAt(x,z),h=a.h||5
  g.poly(ring,y-2,y+h,pick([0xc9b090,0xb69e82,0xa4785d,0xb59b7a,0xdfd5bd]),h>4?1:0,0x658282)
  if(!reduced)g.poly(ring,y+h,y+h+.53,0x9e967e,0,pick([0x647777,0x767771,0x526c63,0x877262]))
 }
}
function canopy(g,reduced){
 resetSeed(1737)
 const palette=[0x516f20,0x698b21,0x77a529,0x829c24,0x9aa235,0x699438,0x4f802d,0x59881d,0x476f23,0x6a8837,0x386633,0x486f39,0x4d7723,0x558524,0x608733,0x94a82b]
 g.group('Central Park trees')
 for(let i=0;i<trees.length;i+=reduced?10:2){
  const x=trees[i],z=trees[i+1]
  if(gemZone(x,z)||avoidFields(x,z))continue
  const y=yAt(x,z),h=(9.5+rand()*9.1+2.2*Math.sin(z*.043)+1.4*Math.cos(x*.049))*(reduced?1.19:1)
  const r=h*(.375+rand()*.154),f=rand()
  const col=tint(pick(palette),.91+.21*rand())
  g.ball(x,y+h*.634,z,r,h*.445,r*(.88+.28*rand()),col,25)
  if(reduced)continue
  if(f>.76){
   const b=TAU*rand()
   g.ball(x+r*.65*Math.sin(b),y+.53*h,z+r*.65*Math.cos(b),r*.62,r*.74,r*.64,tint(col,1.06),25)
  }
  if(f<.37||z< -9500&&f<.66)g.beam([x,y-.1,z],[x,y+h*.48,z],.21,0x5c4f32,3)
 }
}
export function centralPark(g,reduced=false){
 g.transform();resetSeed(4235)
 terrain(g)
 paths(g,reduced)
 waters(g,reduced)
 structures(g,reduced)
 parkFields(g,park,yAt,reduced)
 g.transform()
 parkGems(g,park,yAt,reduced)
 g.transform()
 canopy(g,reduced)
 g.flush()
}
