// Centre points and setbacks from NYC OTI footprints and OSM building parts.
// Local axes follow the cross streets and avenues of the Manhattan grid.
// Heights here are measured above the street, in metres.
import {rect,tint} from './geom.js'

const sites = {
  0:[2784.3,-6936,31,30], 1:[3075.6,-6772.3,15,30],
  2:[2992,-5440.9,32,30], 3:[3562.8,-6389.1,26,25],
  7:[3024.7,-6424.4,17,29],11:[2952.6,-6834.3,20,21],
  14:[2822,-6996.1,31,22],15:[3260.7,-5293.2,27,29],
  48:[2608.1,-7163.3,48,62],55:[3208.7,-5776.9,55,27],
  58:[3522.1,-6615.8,44,30],64:[3297.1,-6647.8,38,25],
  68:[3385.2,-6480,25,17],335:[3044.6,-6895.7,15,18],
  352:[2995.1,-6908.2,32,30],541:[3313.2,-6539.6,18,26],
  1083:[3338.1,-6716.7,39,30]
}
const angle=-.5045,cos=Math.cos(angle),sin=Math.sin(angle)
export function replaceTower(i,x,z){
  if(i!=null && i>=0)return i===4 || Object.hasOwn(sites,i)
  if(x<2500||x>3650||z < -7300||z > -5150)return false
  for(const [a,b,w,d] of Object.values(sites)){
    const u=cos*(x-a)-sin*(z-b),v=sin*(x-a)+cos*(z-b)
    if(Math.abs(u)<w&&Math.abs(v)<d)return true
  }
  return false
}

export function midtown(g,reduced=false){
  const bright=0xe8e5d7,stone=0xd6c4ab,metal=0xb0c1ca,graphite=0x3e4751
  const at=(i,name)=>{
    const [x,z]=sites[i]
    if(!reduced)g.group(name)
    g.transform(x,z,angle)
  }
  const box=(x,z,w,d,lo,hi,col,st=0)=>g.box(x,3+(lo+hi)/2,z,w,hi-lo,d,col,0,st)
  const poly=(p,lo,hi,col,st=0)=>g.poly(p,3+lo,3+hi,col,st)
  const beam=(a,b,r,col,st=0)=>g.beam([a[0],a[1]+3,a[2]],[b[0],b[1]+3,b[2]],r,col,5,st)
  const red=(x,z,y)=>{if(!reduced)g.ball(x,y+3,z,.5,.46,.5,0xf85139,9)}
  function slope(a,b,lo,hi,col,st=0){
    g.walls(a,b,lo+3,hi+3,col,st)
    g.cap([b],hi+3,col,st===2||st===5?11:st)
  }
  function band(p,lo,hi,col,st=0){
    if(!reduced)g.walls(p,p,lo+3,hi+3,col,st)
  }
  function cornice(x,z,w,d,y,col=bright){
    if(!reduced)box(x,z,w+1.1,d+1.1,y-.8,y+.4,col)
  }
  function flutes(x,z,w,d,lo,hi,count,col=bright,r=.38){
    if(!reduced)for(let i=0;i<=count;i++)for(const k of [-1,1])
      box(x+w*(i/count-.5),z+k*d/2,r,r*1.6,lo,hi,col)
  }
  function terrace(x,z,w,d,y,t,col=stone,st=1){
    box(x,z,w,d,y,t,col,st)
    cornice(x,z,w,d,t,tint(col,1.11))
  }
  g.group('Midtown Manhattan')

  // The cantilever projects over the Art Students League. The northwest
  // recess and the secondary shafts finish at different mechanical floors.
  at(0,'Central Park Tower')
  const cobalt=0x5886a3,alum=0xc5d4da
  poly([[-30,-29],[29,-29],[29,-16],[38,-16],[38,8],[29,8],[29,32],[-16,32],[-16,17],[-46,17],[-46,1],[-30,1]],0,44,0x71929f,2)
  const spine=[[7,-16],[12,-16],[12,-21],[29.5,-21],[29.5,9],[10,9],[10,4],[7,4]]
  poly(spine,44,472.4,cobalt,5)
  box(33.75,-3.6,8.5,23.8,44,342,0x6292ad,5)
  box(33.75,-7,8.5,17,342,433,0x6292ad,5)
  box(31.1,4.9,3.2,6.8,342,433,cobalt,5)
  box(-2.5,-14.6,19,12,44,163,0x4e7694,5)
  box(18.3,13.1,22.4,8.2,44,127,0x4a758f,5)
  if(!reduced){
    for(const [x,z,y] of [[7,-16,471],[12,-21,472],[29.5,-21,472],[29.5,9,471],[10,9,471],[7,4,471],[38,-15.5,433],[38,8,342],[-12,-20.6,163]])
      box(x,z,.54,.54,44,y,alum)
    const trim=offset=>spine.map(([x,z])=>[x+(x<18?-offset:offset),z+(z<0?-offset:offset)])
    for(let h of [49,73,96,127,157,208,260,310,338,383,428,457]){
      band(trim(.14),h,h+2.6,0x355469)
      band(trim(.14),h+2.6,h+3.6,metal)
      if(h<163)band(rect(-2.5,-14.6,19.3,12.3),h,h+3,0x355469)
      if(h<430)band(h<340?rect(33.75,-3.6,8.8,24.1):rect(33.75,-7,8.8,17.3),h,h+3,0x355469)
    }
    for(let h=455;h<470;h+=1.95)band(trim(.18),h,h+.54,metal)
    band(trim(.25),470.8,472.5,alum,10)
    box(18.8,-6,16.6,19.8,472.4,472.8,0x65727a,11)
    red(12,-21,473);red(29.5,9,473)
  }

  // Steinway Hall, a terracotta and bronze tower with its south-facing steps.
  at(1,'111 West 57th Street')
  terrace(.25,0,30,60,0,29,0xbeaf9a)
  terrace(-7.3,21,17,19,29,56)
  terrace(-7.3,21,13.5,14,56,67)
  slope(rect(-7.3,21,12,12),rect(-7.3,21,6,6),67,74,0x655e54)
  const levels=[200,248,283,308,328,343,358,373,383,393,405,417,435.3]
  let low=29
  levels.forEach((h,i)=>{
    const d=25-1.68*i,z=-11.3+d/2,clerestory=i>=10
    box(6.8,z,18.2,d,low,h,clerestory?0x93a9b0:0x688999,5)
    if(!reduced){
      for(const dir of [-1,1]){
        const x=6.8+dir*9.15
        box(x,z,.32,d-.1,low,h,0xcbb69a)
        for(let j=0;j<d-.6;j+=1.32)
          box(x+dir*.2,-10.84+j,.58,.84,low,h,0xefe2cc)
        box(x,-11.28,.83,.75,low,h,bright,clerestory?10:0)
      }
      box(6.8,z+d/2,18.3,.5,h-.55,h,0xe7d2b7,10)
      if(i>8)box(6.8,-11.55,18.25,.5,h-1.05,h,bright,10)
    }
    low=h
  })
  flutes(6.8,-8.9,18.1,5,384,435,8,0xcbbfa6,.26)
  if(!reduced){
    for(const x of [-1,14.6])box(x,-11.48,.5,.5,29,435,0xe3ccb0)
    for(const h of [90,155,200,245,300,346,385]){
      box(6.8,-11.45,17.7,.38,h,h+3.2,graphite)
      box(6.8,-11.5,17.7,.41,h+3,h+3.55,0xc6aa87,10)
    }
  }
  red(6.8,-10,436)

  // Six 10-foot windows per bay and two-storey open mechanical levels.
  at(3,'432 Park Avenue')
  box(-14.8,-30,38.2,15.4,0,30,0xa6afb3,2)
  box(-29,-8,9,28.6,0,30,bright,3)
  box(7.5,15,84,17.7,0,13,0x8e9fa7,2)
  box(39,13.6,20,20,13,38,bright,3)
  const x432=-10,z432=-8.1
  box(x432,z432,13,13,0,425.5,0x444d56)
  let base=0
  for(const roof of [63,135,207,279,351,425.5]){
    const width=reduced?28.5:27.65
    box(x432,z432,width,width,base,roof,reduced?0xeeeae1:0x365266,reduced?3:2)
    if(!reduced){
      for(let j=0;j<=6;j++){
        const v=(j-3)*4.56
        for(const f of [-1,1]){
          box(x432+v,z432+f*13.73,1.45,1.22,base,roof,bright)
          box(x432+f*13.73,z432+v,1.22,1.45,base,roof,bright)
        }
      }
      const n=Math.round((roof-base)/4.7)
      for(let j=0;j<=n;j++){
        const y=base+(roof-base)*j/n
        box(x432,z432,28.52,28.52,Math.max(0,y-.76),y+.76,bright)
      }
      if(base)box(x432,z432,17,17,base-9,base-8.5,0xe8d7bd,10)
    }
    base=roof+9
  }
  if(!reduced){
    for(let y=63;y<=351;y+=72)for(const f of [-1,1])for(let j=-3;j<=3;j++){
      box(x432+j*4.56,z432+f*13.73,1.1,1,y,y+9,0xf5f2e9)
      box(x432+f*13.73,z432+j*4.56,1,1.1,y,y+9,0xf5f2e9)
    }
    box(x432,z432,25,25,426.26,426.5,0xacaca7,11)
  }
  red(x432+13,z432+13,427);red(x432-13,z432-13,427)

  // One57's rounded glass caps cascade from a series of staggered slabs.
  at(11,'One57')
  poly([[-23,-36],[1,-36],[1,3.5],[31,3.5],[31,25],[-17,25],[-17,-12],[-23,-12]],0,30,0x6692a5,2)
  function cascade(x,z,w,d,t,r,col){
    const n=reduced?3:9
    box(x,z,w,d,30,t-r,col,5)
    const angle=j=>Math.PI/2*j/n
    const p=j=>rect(x,z-r*(1-Math.cos(angle(j)))/2,w,d-r*(1-Math.cos(angle(j))))
    for(let j=0;j<n;j++){
      g.walls(p(j),p(j+1),t-r+r*Math.sin(angle(j))+3,t-r+r*Math.sin(angle(j+1))+3,col,5)
    }
    g.cap([p(n)],t+3,tint(col,.76),11)
    if(!reduced){
      for(let j=0;j<Math.floor(w/2.1);j++){
        const u=x-w/2+1.1+j*2.1
        box(u,z-d/2,1.1,.14,30,t-r,j%3?0x59879e:0x8bb5c7,2)
      }
      for(let h=42;h<t-r;h+=32)
        band(rect(x,z,w+.22,d+.19),h,h+1.25,0x476780)
    }
  }
  cascade(-9.8,-8,20.8,23.6,306.3,9,0x5583a2)
  cascade(-5.5,9.7,29.5,11.9,298,8,0x406889)
  cascade(15.6,9.7,12.65,11.9,229,7,0x52829b)
  cascade(26.45,9.7,9,11.9,124,7,0x5488a4)
  cascade(8.4,17.2,27,3.1,227,2.5,0x487593)
  cascade(5.4,20.5,51,3.4,96,3,0x567e98)
  red(-19,-19,307)

  // 220 Central Park South. A limestone tower and a separate streetfront villa.
  at(14,'220 Central Park South')
  box(-5,9,59,28,0,14,0xc8bda7,1)
  terrace(14.6,-25,22,23,0,47)
  terrace(14.6,-22,19,18,47,61)
  terrace(14.6,-20,15,14,61,68)
  const limestone=0xede2cc
  terrace(-14.7,10.3,29.4,22,14,162,limestone,3)
  terrace(-14.7,11,26,19,162,233,limestone,3)
  terrace(-14.7,11,22.2,18,233,273,limestone,3)
  terrace(-14.7,11,19,16,273,286,limestone,3)
  box(-14.7,11,13,12,286,290.2,0xd5c5a9,10)
  flutes(-14.7,10.3,27.8,22,14,162,6)
  flutes(-14.7,11,24,19,162,233,6)
  flutes(-14.7,11,20.4,18,233,273,5)
  for(const y of [60,109,148,177,205,255,267]){
    const w=y<162?29.5:y<233?26:22
    cornice(-14.7,y<162?10.3:11,w,y<162?22:y<233?19:18,y)
  }

  // 53 West 53rd Street. Faceted curtain wall with a diagonal concrete frame.
  at(7,'53 West 53rd')
  poly([[-12,-29],[21,-29],[21,1.5],[9,1.5],[9,32],[-18,32],[-18,1.5],[-12,1.5]],0,38,0x445568,2)
  const summit=[
    [38,[[-12,-28],[21,-28],[21,1],[9,31],[-18,31],[-18,2]]],
    [144,[[-12,-28],[19,-28],[19,0],[9,27],[-15,27],[-15,1]]],
    [220,[[-10,-28],[16,-28],[16,-1],[8,18],[-12,18],[-12,0]]],
    [260,[[-8,-28],[14,-28],[14,-3],[8,7],[-9,7],[-9,-3]]],
    [302,[[-6,-28],[11,-28],[11,-9],[9,-7],[-5,-7],[-6,-10]]],
    [320,[[-4,-28],[9,-28],[9,-25],[7,-24],[-3,-24],[-4,-25]]]
  ]
  for(let i=1;i<summit.length;i++){
    const [a,p]=summit[i-1],[b,q]=summit[i]
    slope(p,q,a,b,0x384d5e,2)
    if(reduced)continue
    const N=Math.round((b-a)/25)
    for(let j=0;j<6;j++){
      const n=(j+1)%6
      const vertex=(j,k)=>[p[j][0]+(q[j][0]-p[j][0])*k/N,a+(b-a)*k/N,p[j][1]+(q[j][1]-p[j][1])*k/N]
      beam(vertex(j,0),vertex(j,N),.53,graphite)
      for(let k=0;k<N;k++){
        beam(vertex(j,k),vertex(n,k+1),.53,0x66727a)
        if(j%2===0)beam(vertex(n,k),vertex(j,k+1),.51,0x66727a)
      }
    }
  }
  red(4,-26,321)

  // The two rhomboid towers straddle the recessed atrium at Columbus Circle.
  at(48,'Deutsche Bank Center')
  const navy=0x23435d
  poly([[-54,-68],[33,-68],[50,-38],[45,-24],[42,-24],[42,4],[46,4],[51,16],[61,32],[73,44],[87,52],[85,56],[94,57],[94,60],[-54,60]],0,41,0x455872,2)
  box(-18,-10,60,26,41,55,navy,2)
  box(-20,21,56,31,41,116,navy,2)
  box(-15,-43,60,30,41,104,navy,2)
  poly([[13,-24],[22,-58],[31,-62],[26,-23]],41,79,navy,2)
  box(0,49,95,16,41,54,navy,2)
  for(const [x,z] of [[-46,-54.4],[-13.1,3.6]]){
    const rhombus=(a,b,c)=>[[x-a,z-b],[x+26.6+a,z-b],[x+26.6+17.85*c+a,z+30.8*c+b],[x+17.85*c-a,z+30.8*c+b]]
    const p=rhombus(0,0,1),q=rhombus(.25,.19,1)
    poly(rhombus(2.7,3,1),41,190,0x2e4862,2)
    poly(p,190,221.5,navy,2)
    slope(p,rhombus(-.3,-.3,.31),221.5,228.5,0x46667b,2)
    if(!reduced){
      for(const [u,v] of p)box(u,v,.49,.49,190,221.5,metal)
      for(const h of [120,129,156,185,189,208,220])
        band(h>189?q:rhombus(2.93,3.2,1),h,h+1.2,0x7f98a5)
      for(let j=1;j<7;j++)beam([x+29.35+2.55*j,41,z+5.26*j-3],[x+29.35+2.55*j,189,z+5.26*j-3],.28,metal)
      band(q,220,221.5,0xd0c5aa,10)
    }
    red(x,z,229)
  }

  // The south edge of the park.
  at(352,'Essex House')
  const buff=0xd7b993
  box(0,0,64,60,0,10,buff,1)
  terrace(.5,-21,64,17,10,45,buff)
  terrace(.5,-20,32,15,45,55,buff)
  for(const f of [-1,1])terrace(23*f,23,17,14,10,35,buff)
  terrace(.5,12,21,36,10,55,buff)
  terrace(.5,3,31,20,10,95,buff)
  terrace(.5,3,25,20,95,120,buff)
  terrace(.5,3,22,20,120,127,buff)
  terrace(.5,-10,19,18,55,123,buff)
  terrace(.5,-9,14,14,123,127,buff)
  terrace(.5,0,15,15,127,134,buff)
  flutes(.5,-10,17,18,55,123,5,0xe2c599,.53)
  if(!reduced){
    const text='ESSEX HOUSE',glyphs={
      E:[7,4,6,4,7],S:[7,4,7,1,7],X:[5,5,2,5,5],
      H:[5,5,7,5,5],O:[7,5,5,5,7],U:[5,5,5,5,7]
    }
    for(const y of [134.4,135.5,137.9])box(.5,-7,24,.27,y,y+.21,graphite)
    for(let j=-4;j<=4;j++)beam([.5+j*2.7,131,0],[.5+j*2.7,138,-7],.12,graphite)
    for(let i=0;i<text.length;i++){
      const rows=glyphs[text[i]]
      if(!rows)continue
      for(let r=0;r<5;r++)for(let c=0;c<3;c++){
        if(rows[r]&(4>>c)){
          const x=.5+(5-i)*2.2+(.55-c*.55),y=137.6-.67*r
          poly(rect(x,-7.3,.54,.3),y,y+.65,0xcd2318,9)
        }
      }
    }
  }
  at(335,'Hampshire House')
  terrace(-.5,-2.5,32,28,0,71,0xc8bba7)
  for(const [y,t,d] of [[71,83,25],[83,95,22],[95,108,19],[108,117,16]])
    terrace(-.5,11.5-d/2,32,d,y,t,0xd6c4af)
  slope(rect(-.5,3.7,32,16),rect(-.5,3.7,27,6),117,133,0x52857d)
  for(const f of [-1,1]){
    box(14*f-.5,4,2.7,6,121,136,0x48695f)
    box(14*f-.5,4,3.1,6.3,135,136.5,0x72a195)
  }
  if(!reduced)for(let i=-2;i<=2;i++)box(i*5, -2,2,3,117,121,bright,1)

  at(1083,'The Plaza Hotel')
  const copper=0x58908a
  poly([[-43,0],[-34,0],[-34,-31],[35,-31],[39,-26],[39,27],[35,31],[-43,31]],0,19,0xe3dacc,1)
  function mansard(x,z,w,d,y,t,c){
    terrace(x,z,w,d,19,y,0xece2cc)
    const top=rect(x,z,w-5,d-5)
    slope(rect(x,z,w,d),top,y,t,c)
    cornice(x,z,w-5,d-5,t,c)
    if(reduced)return
    for(let i=0;i<w-3;i+=5){
      for(const side of [-1,1]){
        const u=x-w/2+2.3+i,v=z+side*(d/2-.7)
        box(u,v,2.45,2.5,y,y+4.6,bright,1)
        slope(rect(u,v,2.7,2.65),rect(u,v,.6,.7),y+4.6,y+6,c)
      }
    }
  }
  mansard(-.6,-20,68,20,61,78,copper)
  mansard(28,.3,21,58,60,78,copper)
  mansard(-9,20,68,20,62,78,copper)
  mansard(-27,2,14,25,60,72,copper)
  for(const [u,v] of [[-26,-25],[26,-25],[26,24],[-33,22]]){
    mansard(u,v,19,14,66,84,0x54817b)
    box(u,v,14.5,9.5,83.7,84.8,0x79a39a)
    for(const f of [-1,1]){
      box(u+f*6,v,1.8,2.7,75,86,0xdfd1b9)
      if(!reduced)beam([u+f*6,86,v],[u+f*6,90,v],.15,graphite)
    }
  }
  if(!reduced)for(let i=-3;i<=3;i++)box(i*5,-30,1,1,20,61,bright)

  // Fifth Avenue. The concave north and south walls of 9 West 57th Street
  // are framed by broad white end walls and exposed diagonal trusses.
  at(64,'Solow Building')
  const levels9=[[0,51],[12,45],[31,38],[55,33],[80,31.5],[210,31.5]]
  for(let i=1;i<levels9.length;i++){
    const [a,d]=levels9[i-1],[b,e]=levels9[i]
    slope(rect(-1,.7,77,d),rect(-1,.7,77,e),a,b,0x1b2a36,2)
    for(const k of [-1,1])slope(rect(-1+k*38.5,.7,2.6,d+1),rect(-1+k*38.5,.7,2.6,e+1),a,b,bright)
  }
  if(!reduced){
    for(let j=0;j<7;j++)for(const f of [-1,1])for(const k of [-1,1]){
      const x=-1+f*39.9
      beam([x,30*j,.7+k*15],[x,30*j+30,.7-k*15],.65,0x3d4852)
    }
    box(-1,.7,80,32.6,209,210,bright)
  }
  at(58,'General Motors Building')
  box(1.8,.1,92,60,0,15,0xb3b7b1,4)
  for(const [x,w,d] of [[-35.5,30,31],[-2.5,36,37],[27.5,24,30]]){
    box(x,.2,w,d,15,214.5,0xcac7bc,4)
    flutes(x,.2,w-.85,d,15,214.5,Math.round(w/2.2),bright,.77)
    cornice(x,.2,w,d,214)
  }
  if(!reduced)box(-3,.2,27,21,214.5,216,0xaaa8a1,11)
  at(68,'Trump Tower')
  box(0,0,51,35,0,20,0x544d45,2)
  const tooth=[[-25,-17.5],[12,-17.5],[12,-12],[15.5,-12],[15.5,-6.7],[19.5,-6.7],[19.5,9],[15.5,9],[15.5,13.5],[11,13.5],[11,17.5],[-1,17.5]]
  for(let i=0;i<6;i++)tooth.push([-1-i*4,13.1-i*4.4],[-5-i*4,13.1-i*4.4])
  poly(tooth,20,202,0x332c2c,2)
  for(let i=0;i<5;i++)box(-13+i*2,6-i*2,24-i*4,23-i*4,20+i*4,24+i*4,0x423938,2)
  at(541,'Crown Building')
  box(-17,19,31,30,0,32,stone,1)
  terrace(11,-11,49,30,0,32)
  terrace(8,-7,42,22,32,50)
  terrace(10,-7,29,21,50,89)
  terrace(10,-5,18,18,89,103,0xcdb28a)
  slope(rect(10,-5,17,17),rect(10,-5,10,10),103,117,0x937547)
  slope(rect(10,-5,10,10),rect(10,-5,1,1),117,122,0xe2b25d,10)
  if(!reduced)for(let k=-1;k<=1;k+=2)for(let j=-1;j<=1;j+=2)
    beam([10+k*8.5,103,-5+j*8.5],[10+k*5,117,-5+j*5],.5,0xeac16d,10)

  // Office towers farther down Park Avenue.
  at(55,'270 Park Avenue')
  const bronze=0xb39369
  box(2,1.3,80,37,0,18,0x3a4646,2)
  for(let j=-4;j<=4;j++){
    const x=2+12.2*j,h=[423,382,330,250,130][Math.abs(j)],d=57.4-Math.abs(j)*3.25
    box(x,1.3,12.2,d,18,h,0x384550,2)
    if(!reduced){
      for(const side of [-1,1]){
        const z=1.3+side*d*.5
        for(const u of [-5.95,-.1,5.95])box(x+u,z,.65,.85,18,h,bronze)
        for(let v=h-7;v>24;v-=48)box(x,z,12.2,.4,v,v+1.37,bronze)
        beam([x*.7,0,side*17],[x+6,18,z],1.38,bronze)
        beam([x*.7,0,side*17],[x-6,18,z],1.38,bronze)
      }
      band(rect(x,1.3,12.53,d+.4),h-1.95,h+.1,0xeec788,10)
      if(j!==0){
        const a=[0,330,250,130,18][Math.abs(j)],n=Math.max(1,Math.round((h-a)/47))
        const u=x+Math.sign(j)*6.25
        for(let k=0;k<n;k++)for(const side of [-1,1])
          beam([u,a+k*(h-a)/n,1.3+side*d/2],[u,a+(k+1)*(h-a)/n,1.3-side*d/2],.72,bronze)
      }
    }
  }
  red(2,1,424)

  at(2,'One Vanderbilt')
  const blue=0x688da1
  slope(rect(.5,-1,64,58),rect(.5,-1,61,56),0,75,blue,5)
  slope(rect(.5,-1,61,56),rect(2,-1,54,48),75,312,blue,5)
  for(const [x,z,w,d,a,b] of [[5,-3,47,40,312,330],[2,-8,35,30,330,351],[5.5,-5.5,17,17,351,397]]){
    slope(rect(x,z,w,d),rect(x,z,w-2,d-1),a,b,blue,5)
    band(rect(x,z,w-1.5,d-.5),b-3,b+.1,metal,10)
    if(!reduced)for(const k of [-1,1])for(const j of [-1,1])
      beam([x+k*w/2,a,z+j*d/2],[x+k*(w-2)/2,b,z+j*(d-1)/2],.51,alum,10)
  }
  if(!reduced){
    for(let y=81;y<312;y+=10.6){
      const t=(y-75)/237
      band(rect(.5+t*1.5,-1,61.4-7*t,56.4-8*t),y,y+.7,alum)
    }
    for(const k of [-1,1])for(const j of [-1,1])
      beam([.5+k*30.5,75,-1+j*28],[2+k*27,312,-1+j*24],.66,alum)
  }
  g.cyl(5.5,415,-5.5,.42,1.4,30,bright,8,10)
  red(5.5,-5.5,427)

  at(15,'Chrysler Building')
  const ivory=0xdbd1bd
  poly([[-27,-28],[36,-28],[36,-19],[28,10],[25,29],[-22,29],[-22,16],[-27,16]],0,15,stone,1)
  for(const [y,t,w,d] of [[15,50,58,56],[50,70,50,48],[70,81,45,46],[81,91,32.5,41],[91,185,28.5,35],[185,200,26,29],[200,229,23,24]])
    terrace(4.7,2.7,w,d,y,t,ivory)
  flutes(4.7,2.7,27,35,91,185,6,0xece3d5,.7)
  const steel=0xc5c7c3
  for(let j=0;j<7;j++){
    const r=11.2-j*1.32,a=224+j*8.3,top=rect(4.7,2.7,2*r-1.95,2*r-1.95)
    slope(rect(4.7,2.7,2*r,2*r),top,a,a+8.3,steel,10)
    if(!reduced)for(let side=0;side<4;side++){
      const c=Math.cos(side*Math.PI/2),s=Math.sin(side*Math.PI/2)
      function pt(u,v,b=0){
        return [4.7+c*u+s*(r+b-.105*v),a+v,2.7-s*u+c*(r+b-.105*v)]
      }
      for(let i=0;i<9;i++){
        const arc=t=>Math.PI*(t/9-.5)
        const arch=t=>pt(Math.sin(arc(t))*r,1.1+Math.cos(arc(t))*6.7,.25)
        beam(arch(i),arch(i+1),.29,0xf6e9ca,10)
        const pane=(t,h)=>pt(Math.sin(arc(t))*r*h,1.1+Math.cos(arc(t))*6.7*h,.19)
        const pane3=(t,h)=>{
          const [x,y,z]=pane(t,h)
          return [x,y+3,z]
        }
        g.tri(pane3(i+.07,.93),pane3(i+.52,.39),pane3(i+.93,.93),0x3f5158)
      }
    }
  }
  g.cyl(4.7,293,2.7,.81,3.1,18,steel,10,10)
  g.cyl(4.7,312,2.7,.17,.85,20,bright,8,10)
  red(4.7,2.7,319)
  g.transform()
}
