// NYC building shells with local axes fitted to the floor plates.
// Footprints and roof heights courtesy of NYC OTI. Setbacks adapted
// from OpenStreetMap building parts, © OpenStreetMap contributors.
export function deco({box,beam,cyl,ball,poly,tri},buildings) {
  const ground=3, signs=[-1,1], sin=Math.sin, cos=Math.cos, tau=2*Math.PI;
  const pale=0xeadfc9, brass=0xd7ac59, white=0xf4efe3, frame=0xc5ccd0, slate=0x585751;
  let cx,cz,angle,U,V;
  function axes(x,z,a){ cx=x; cz=z; angle=a; U=cos(a); V=sin(a) }
  function world(x,y,z){ return [cx+x*U-z*V,y+ground,cz+x*V+z*U] }
  function wall(p,lo,hi,c,s=1){
    poly(p.map(([x,z])=>[cx+x*U-z*V,cz+x*V+z*U]),ground+lo,ground+hi,c,s)
  }
  function B(x,z,lo,hi,w,d,c,s=0,a=0) {
    box(...world(x,(lo+hi)/2,z),w,hi-lo,d,c,-angle-a,s)
  }
  function Y(x,z,lo,hi,rb,rt,c,s=0,n=8) {
    cyl(...world(x,(lo+hi)/2,z),rt,rb,hi-lo,c,n,s)
  }
  function bar(a,b,r,c,s=0,n=5){beam(world(...a),world(...b),r,c,n,s)}
  function shaft(x,z,y,w,h,c,s=10){Y(x,z,y,y+h,w,.03,c,s,6)}
  function edgeLights(x,z,y,r=.4){ball(...world(x,y,z),r,r*1.2,r,0xff3830,9)}
  function base(id,lo,hi,c,s=1,sc=1) {
    const p=buildings[id][1]
    poly(sc===1?p:p.map(([x,z])=>[cx+(x-cx)*sc,cz+(z-cz)*sc]),ground+lo,ground+hi,c,s)
  }
  function rect(w,d=w,cut=0,x=0,z=0){
    const l=x-w/2,r=x+w/2,t=z-d/2,b=z+d/2
    return cut?[[l+cut,t],[r-cut,t],[r,t+cut],[r,b-cut],[r-cut,b],[l+cut,b],[l,b-cut],[l,t+cut]]:[[l,t],[r,t],[r,b],[l,b]]
  }
  function hip(lower,upper,lo,hi,c,s=0){
    for(let i=0;i<lower.length;i++){
      const j=(i+1)%lower.length
      const a=world(lower[i][0],lo,lower[i][1]), b=world(upper[i][0],hi,upper[i][1])
      const d=world(lower[j][0],lo,lower[j][1]), e=world(upper[j][0],hi,upper[j][1])
      tri(a,b,d,c,s); tri(d,b,e,c,s)
    }
  }
  function four(fn){ for(let i of signs)for(let j of signs)fn(i,j) }
  // Detail on all four elevations of a centered square enclosure.
  function sides(fn){
    for(let side=0;side<4;side++){
      const c=[1,0,-1,0][side],s=[0,1,0,-1][side]
      fn((p,q,lo,hi,w,d,col,style=0)=>B(p*c-q*s,q*c+p*s,lo,hi,w,d,col,style,side*Math.PI/2))
    }
  }
  function plant(x,z,y,w=4,d=4){
    B(x,z,y-.2,y+1.9,w,d,0x878888)
    B(x,z,y+1.9,y+2.15,w+.2,d+.2,0xbdc1bf)
    Y(x,z,y+2.15,y+2.6,.35*Math.min(w,d),.33*Math.min(w,d),0x525c60)
  }
  function column(x,z,b,t,r,c) {
    B(x,z,b,b+1.6,2.65*r,2.65*r,c)
    Y(x,z,b+1.6,b+2,1.32*r,1.18*r,c)
    Y(x,z,b+2,t-1,r,.86*r,c)
    Y(x,z,t-1,t-.45,.95*r,1.29*r,c)
    B(x,z,t-.45,t,2.6*r,2.6*r,c)
  }
  function vault(x,r,y,d1,d2,t,col) {
    const n=14
    const q=(a,b,c,d,h)=>{tri(a,b,c,h);tri(a,c,d,h)}
    for(let j=0;j<n;j++){
      const a=Math.PI*j/n, b=Math.PI*(j+1)/n
      const x1=x-r*cos(a),x2=x-r*cos(b),y1=y+r*sin(a),y2=y+r*sin(b)
      const A=world(x1,y1,d1), B=world(x2,y2,d1), C=world(x2,y2,d2), D=world(x1,y1,d2)
      q(A,B,C,D,0x958879)
      q(A,world(x1,t,d1),world(x2,t,d1),B,col)
      q(D,C,world(x2,t,d2),world(x1,t,d2),col)
      bar([x1,y1,d1],[x2,y2,d1],.42,pale)
      bar([x1,y1,d2],[x2,y2,d2],.42,pale)
    }
  }

  // One Chase Manhattan Plaza, 28 Liberty. The elevated slab's ten
  // structural bays stand proud of the recessed curtain wall.
  {
    axes(423.43,-428.60,.708)
    B(0,0,0,10.6,78,27.5,0x385466,2)
    B(0,0,10.6,11.6,86,32.6,frame)
    B(0,0,11.6,238,85.8,32.4,0x9baeb3,4)
    B(0,0,238,248,85.8,32.4,0x9ba7a9)
    for(let y of [46,121,199,237]) B(0,0,y,y+1.05,86,32.65,0x697579)
    for(let z of signs)for(let i=0;i<10;i++){
      const x=(i-4.5)*8.8
      B(x,z*16.35,0,248,1.3,1.54,0xd3d9d8)
      B(x,z*16.35,0,1.2,1.65,1.94,0xa4acaf)
    }
    for(let x of signs) for(let z of signs) B(x*39.6,z*5.6,0,11,1.3,1.54,frame)
    B(0,0,248,248.6,86.1,32.65,0xd4d7d7)
    B(0,0,248.6,248.9,83,30,0x65747a)
    B(0,0,248.9,249.4,60,19,0xa6b2b4)
    for(let i of signs){
      for(let z of signs)for(let j=0;j<4;j++) plant(i*(7+6.2*j),z*5.1,249.4,5.6,5.6)
      B(i*34,0,248.9,251.5,5.5,13.6,0x8e9da0)
      edgeLights(i*42.2,15.6*i,249.4)
    }
  }

  // 70 Pine Street. Alternating setbacks, projecting corner piers,
  // the central lantern and its long, tapered stainless-steel spire.
  {
    axes(533.85,-270.77,.69)
    const st=0xd3c09e,br=0xc5ae8b,cap=0xe4d6bc,metal=0x9daaa2
    base(7,0,4,0x725b4c,0); base(7,4,12,st,3); base(7,12,13,pale,0,1.008)
    base(7,13,41,br); base(7,41,42,st,0,1.009)
    for(const [w,d,x,lo,hi,off] of [[72,33,-5,42,50,1.6],[67,29,-6,50,61,2.1],[58,26,-6,61,73,2],[50,22,-6,73,85,2],[44,19,-5,85,100,1.8],[37,16,-4,100,111,1.5]]){
      wall(rect(w,d,off,x),lo,hi,st,1)
      wall(rect(w+.3,d+.3,off,x),hi-.65,hi+.16,cap,0)
    }
    B(-31.5,1,42,112,21.7,10.5,br,1)
    B(-32,1,112,113,21,10.7,st)
    plant(-38,1,113); plant(-32.5,1,113)
    B(-17,0,110,118,10,13,st,3)
    let p=[[11,-8.3],[11,-2.8],[9.7,-1.5],[9.7,1.5],[11,2.8],[11,8.3],[9.6,9.8],[3.5,9.8],[2.4,8.65],[-2.4,8.65],[-3.5,9.8],[-9.6,9.8],[-11,8.3],[-11,2.8],[-9.7,1.5],[-9.7,-1.5],[-11,-2.8],[-11,-8.3],[-9.6,-9.8],[-3.5,-9.8],[-2.4,-8.65],[2.4,-8.65],[3.5,-9.8],[9.6,-9.8]]
    // Projecting vertical ribs terminate at varying heights.
    wall(p,104,213,st,3)
    four((i,j)=>{
      B(i*11.8,j*5,73,161,3,7.5,br,1)
      B(i*11.35,j*4.4,160,190,1.8,5,st,1)
      B(i*10.86,j*8,105,217,.88,1.38,pale)
      B(i*9,j*9.8,73,219,1.2,.96,pale)
      B(i*3.9,j*9.8,85,229,.85,.69,cap)
      B(i*6.7,j*9.8,86,223,.74,.76,cap)
      B(i*11.01,j*3,97,223,.8,.9,cap)
      B(i*11.01,j*5.52,98,219,.87,.82,cap)
    })
    for(let [a,b,w,d,t] of [[213,219,21,18.9,2.4],[219,225,19.2,17.7,2.65],[225,234,17.7,16,2.6],[234,242,15.8,14.2,2.5],[242,249,14,11.7,2.2],[249,252.5,12.6,9.9,1.4]]){
      const r=rect(w,d,t)
      wall(r,a,b,cap,3)
      wall(rect(w+.45,d+.45,t),b-.3,b+.28,white,b>225?10:0)
    }
    four((i,j)=>{
      B(i*8.7,j*5.8,214,235,1.3,1.52,pale,10)
      B(i*5.9,j*7.2,215,243,1.3,1.38,white,10)
      B(i*5,j*4.91,233,252.7,1,1.6,white,10)
      B(i*6.77,j*3.7,230,250,.94,1.2,white,10)
    })
    for(let i of signs){
      B(0,i*8.56,190,229,1.05,1.44,cap)
      B(0,i*7.22,227,244,1.2,1.65,white,10)
      B(i*9.91,0,191,229,1.28,1.2,pale)
      B(i*8.34,0,224,244,1.52,1.2,white,10)
    }
    Y(0,0,252.5,256,5.45,5.45,metal,10)
    Y(0,0,256,259,5,3.9,0xe3e7d7,8)
    Y(0,0,259,263,3.9,1.5,metal,10)
    Y(0,0,263,271,1.35,.91,frame,10)
    Y(0,0,271,289.8,.91,.28,white,10)
    edgeLights(0,0,290,.55)
  }

  // 40 Wall. Asymmetric Pine Street wing and short Wall Street
  // pavilion flank the square shaft. Copper dormers face each side.
  {
    axes(363.61,-329.51,.635)
    const brick=0xc9b99f, ashlar=0xdccdb1, green=0x53a092, verdigris=0x77b8a7
    base(8,0,9,ashlar,3)
    base(8,9,28,ashlar,1)
    base(8,28,29,pale,0,1.01)
    base(8,29,47,brick,1)
    for(let [lo,hi,d,z] of [[47,62,49,1],[62,75,44,1],[75,90,40,.7],[90,100,35,1.2],[100,110,32,0]]){
      const w=40-(lo-47)*.13
      wall(rect(w,d,1.05,-1,z),lo,hi,brick)
      wall(rect(w+.32,d+.32,1.05,-1,z),hi-.5,hi+.33,ashlar,0)
    }
    B(-31.1,-15.7,47,75,29.3,14.7,brick,1)
    B(-31.2,-11.6,75,99,29.4,8.6,brick,1)
    B(-31.2,-11.6,99,100,29.8,9,ashlar)
    for(let i=0;i<5;i++)plant(-42+i*4.6,-11.8,100,3.85,5.4)
    for(let i of signs){
      B(10*i,24.8,47,63,11,7,ashlar,1)
      B(9.5*i,22,63,72,9,6,brick,1)
      B(9*i,19.8,72,86,8,6,brick,1)
    }
    B(0,0,110,212,28.45,28.45,brick,1)
    B(0,0,212,225,26.35,26.35,ashlar,1)
    B(0,0,225,230,24.9,24.9,ashlar,3)
    sides(f=>{
      for(let i=-4;i<=4;i++)f(i*3.13,14.27,109,212,i%2?.82:.59,.6,i%2?ashlar:brick)
      for(let i of signs){
        f(i*13.5,14.28,105,213,1.5,1.03,pale)
        f(i*11.9,13.01,212,228,1.35,1.05,pale,10)
      }
      for(let i=-3;i<=3;i++)f(3.25*i,13.11,212,226,.85,.72,pale)
    })
    for(let [y,w,t,c] of [[110,29.5,1.2,pale],[209.2,29,.65,ashlar],[211.5,29.4,1.0,pale],[224.8,27.4,.8,ashlar],[229,26.2,1.25,white]]){
      B(0,0,y,y+t,w,w,c,y>210?10:0)
    }
    hip(rect(24.3),rect(4.3),230.2,260.8,green,10)
    for(let [y,d] of [[239,18.7],[250,11.6]]) B(0,0,y,y+.4,d,d,verdigris,10)
    four((i,j)=>{
      bar([i*12.1,230.2,j*12.1],[i*2.15,260.8,j*2.15],.28,verdigris,10)
      B(i*11.84,j*11.84,225.5,231.4,1.87,1.87,pale,10)
      shaft(i*11.84,j*11.84,231.4,.84,3,green)
    })
    sides(f=>{
      for(let [y,d,n] of [[230.3,11.52,2],[240.1,8.38,1],[250.55,4.96,0]]){
        for(let i=-n;i<=n;i++){
          f(i*4.23,d,y,y+2.4,2.04,1.44,verdigris,10)
          f(i*4.23,d+.75,y+.2,y+1.92,1.29,.3,0x27453e)
          f(i*4.23,d,y+2.4,y+3.09,1.3,1.1,verdigris,10)
        }
      }
    })
    B(0,0,260.7,261.8,5.1,5.1,verdigris,10)
    B(0,0,261.8,264,3.46,3.46,white,8)
    hip(rect(4.1),rect(1.2),264,268,green,10)
    Y(0,0,268,282.8,.65,.23,0xadb6ad,10)
    edgeLights(0,0,283,.56)
  }

  // Woolworth: twin western wings, terra-cotta ribs, Gothic turrets,
  // a square-to-octagonal transition and two copper pyramids.
  {
    axes(490.3,-931.9,.543)
    const color=0xddd2bd, upper=0xd1c3a7,green=0x709387,trim=0x93a798
    base(12,0,15,color,3); base(12,15,106,color)
    for(let y of [15,35,54,73,92,105])base(12,y,y+.85,pale,0,1.01)
    for(let i of signs){
      const z=i*14-.55
      B(-14.6,z,106,108,59.5,16.6,pale)
      hip(rect(58.6,16,0,-14.5,z),rect(54.4,9.5,0,-14.5,z),108,115,green)
      B(-14.5,z,115,115.6,54.5,9.5,trim)
      for(let x of [-37.4,-5.2]){
        B(x,z,106,119.3,11,13.8,color,1)
        B(x,z,119.3,120,11.5,14.3,pale)
        hip(rect(11.3,14,0,x,z),rect(7,8,0,x,z),120,124,green)
        B(x,z,124,124.6,7.1,8.1,trim)
        four((u,v)=>shaft(x+u*5.2,z+v*6.6,120,.5,3.6,pale,0))
      }
      for(let j=0;j<=10;j++){
        const x=-43.6+j*5.72
        B(x,z+i*7.9,14,110.6,.75,1.26,pale,0,Math.PI*.25)
        shaft(x,z+i*7.9,110.6,.52,2.45,pale,0)
      }
    }
    wall(rect(28.8,28.8,3.35),105,170,upper,1)
    wall(rect(29.55,29.55,3.4),169.8,171,pale,0)
    wall(rect(24.1,24.1,3.3),170.8,194,upper,1)
    wall(rect(24.9,24.9,3.54),193.7,195.2,pale,0)
    sides(f=>{
      for(let x of [-10.8,-4.6,4.6,10.8]) {
        f(x,14.3,107,170,1.3,1.45,pale)
        f(.8*x,12.05,170,195,1.05,1.25,pale)
      }
    })
    four((i,j)=>{
      for(let [x,y,w] of [[11.8,170,2.52],[9.25,194.6,2.2],[6.7,208,1.5]]){
        Y(i*x,j*x,y-6,y+4,w*.68,w*.85,color,10)
        Y(i*x,j*x,y+4,y+5,w*.99,w*.99,pale,10)
        shaft(i*x,j*x,y+5,w*.97,9.2,green)
      }
    })
    wall(rect(20.3,20.3,5.9),195,207,upper,3)
    wall(rect(21.2,21.2,6.2),207,208.1,pale,10)
    hip(rect(20.9,20.9,6),rect(5.2,5.2,1.5),208.1,228,green,10)
    const corners=rect(20.9,20.9,6)
    for(let [x,z] of corners)bar([x,208.1,z],[x*.25,228,z*.25],.26,trim,10)
    sides(f=>{
      for(let [z,y] of [[9.7,208.2],[7.55,214.2],[5.35,220.1]]){
        f(0,z,y,y+3.65,2,1.8,trim,10)
        f(0,z+1,y+.23,y+2.84,.94,.36,0x32473f)
      }
    })
    Y(0,0,228,231,3.05,2.64,color,10); shaft(0,0,231,2.68,7.8,green)
    edgeLights(0,0,239,.42)
  }

  // 20 Exchange Place. The octagonal tower is skewed relative
  // to the block. Paired vertical fins frame the upper arches.
  {
    const granite=0xd8cfc0,arch=0xe8ddc6,bronze=0x8b7e62
    axes(367.92,-166.18,-.152)
    base(20,0,10,0xc5b6a6,3); base(20,10,54.2,granite)
    base(20,54.2,55.1,pale,0,1.01); base(20,55.1,70,granite,1,.933)
    base(20,70,71,pale,0,.944)
    wall([[39.1,8],[38.5,15.2],[11.8,15.7],[6.8,18.6],[-17.1,10],[-18.8,6.1],[-10.4,-15.9],[-6.9,-17.7],[17,-9.1],[18.5,-4.3]],71,90,granite)
    wall([[35.8,8.4],[35.3,12],[11,12.4],[6.4,15.4],[-13.5,7.8],[-14.8,4.4],[-8,-13.3],[-5.5,-15.2],[14.9,-7.6],[16.1,-3.3]],90,104,granite)
    for(let x of [18.2,23.6,29])plant(x,10.2,104,4,2.75)
    axes(367.92,-166.18,.20)
    wall(rect(23.65,23.65,4.8),87,213,granite,3)
    for(let y of [114,151,185.1,202])wall(rect(24.18,24.18,5.0),y,y+.75,arch,0)
    wall(rect(24.7,24.7,5.0),213,214.2,pale,10)
    wall(rect(21.5,21.5,5),214.2,219.2,granite,3)
    wall(rect(22.1,22.1,5.0),219.2,220,pale,10)
    wall(rect(18.8,18.8,4.1),220,225.25,granite,3)
    wall(rect(19.2,19.2,4.4),225.25,226,arch,10)
    wall(rect(17.7,17.7,4.1),226,226.28,slate,0)
    sides(f=>{
      for(let x of [-6.85,-2.29,2.29,6.85]){
        f(x,11.91,88,214,1.03,1.1,pale)
        f(x,12.1,86,106,1.59,2.15,pale)
        f(x,12.18,104,106,2.02,2.56,arch)
        f(x,11.99,202,214.2,1.22,1.46,arch,10)
        f(x*.82,10.53,214.2,220,1.1,1.56,pale,10)
        f(x*.74,9.28,220,227.4,1.01,1.22,arch,10)
      }
      for(let x of [-4.48,0,4.48]){
        f(x,11.96,202.8,211.05,3.09,.48,0x544f4a)
        f(x,12.01,211,211.9,2.26,.42,0x5a564e)
        f(x,12.27,202.7,212.1,.39,.26,arch)
        f(x,12.26,206.1,206.52,3.45,.31,bronze)
      }
    })
    B(0,0,226.2,228,8.15,6.9,0x9f9480)
    for(let i of signs){
      plant(i*5.4,0,226.2,2.5,5.3)
      Y(i*5,i*4.2,226.2,231,.23,.15,frame)
    }
  }

  // Irving Trust / One Wall Street and its lower 1965 annex.
  {
    const stone=0xe3d5bc, trim=0xf3e8d4
    axes(198.3,-373.3,.56)
    base(26,0,13,stone,3)
    base(26,13,42,0xd6c6ac,1)
    wall([[-15.6,27],[-15.8,-24],[-12.8,-26.9],[-4.6,-27.8],[1.7,-27.8],[11.5,-26.9],[13.5,-24],[18.2,26.5]],42,78,stone,3)
    wall(rect(26.8,47,2.2,-.8,50.7),42,116.9,0xd6cbbb,3)
    wall(rect(27.4,47.6,2.26,-.8,50.7),116.9,118,trim,0)
    B(0,50.7,118,118.3,23,44,slate)
    B(-1,57,118.3,121,11,19.3,0xada595)
    for(let i of signs){
      B(12.3*i-.8,50.7,42,118,1.64,46,stone,3)
      for(let j=0;j<3;j++)plant(i*3.1,51.1+j*5.5,121)
    }
    for(let [lo,hi,w,d,z] of [[78,89,28.8,52,1],[89,96,26.8,48,1.45],[96,106,24,46,2.4],[106,114,22.4,42,3.1],[114,124,21.3,36,3.45],[124,134,20.6,32,2.8]]){
      wall(rect(w,d,3.2,0,z),lo,hi,stone,3)
      wall(rect(w+.31,d+.31,3.2,0,z),hi-.56,hi+.18,pale,0)
    }
    wall(rect(20.45,26.5,1.25),134.05,170,stone,3)
    wall(rect(20,26.2,4.1),170,182,stone,3)
    const top=[[-6,-11.8],[-4.1,-11.3],[0,-12.6],[4.1,-11.3],[6,-11.8],[8.3,-9.5],[7.5,-7.4],[9,-5.7],[8.6,-2.2],[9.4,0],[8.6,2.2],[9,5.7],[7.5,7.4],[8.3,9.5],[6,11.8],[4.1,11.3],[0,12.6],[-4.1,11.3],[-6,11.8],[-8.3,9.5],[-7.5,7.4],[-9,5.7],[-8.6,2.2],[-9.4,0],[-8.6,-2.2],[-9,-5.7],[-7.5,-7.4],[-8.3,-9.5]]
    wall(top,182,193,stone,3)
    wall(top,193,199,trim,10)
    wall(rect(14.5,19.1,3),199,199.25,0x8d8273,0)
    B(0,0,199.25,200,10,9.5,0xb7ab95)
    for(let i of signs){
      for(let j=-2;j<=2;j++) B(j*3,i*13.18,133,179.9,.85,.79,trim)
      for(let j=-3;j<=3;j++) B(i*10.13,j*3,133,179.2,.82,.86,trim)
      for(let j=-1;j<=1;j++) B(i*9,j*5.3,181.9,199.6,1.05,1.55,trim,10)
      for(let j=-1;j<=1;j++) B(j*4.8,i*11.52,182,199.3,1.05,1.48,trim,10)
      plant(i*3,0,200,3.3,6)
    }
  }

  // Civic Center: two pavilion wings and a tiered circular peristyle
  // underneath Civic Fame on the Municipal Building.
  {
    const c=0xd8d0bc,h=0xf0e9d4,roof=0x73938d
    axes(876,-994.9,-.953)
    // Three through-arches and the flanking Centre Street colonnade.
    wall([[-17.5,23.86],[-24.26,23.86],[-24.26,22.14],[-58.42,-2.28],[-59.42,-2.31],[-59.35,-28.98],[-32.61,-28.97],[-32.63,-18.64],[-24.18,-12.63],[-17.5,-12.63]],0,20.2,c,1)
    wall([[17.5,-12.57],[24.07,-12.57],[32.63,-18.65],[32.57,-28.91],[59.18,-28.93],[59.13,-1.9],[57.69,-1.86],[29.08,22.27],[29.07,24],[17.5,24]],0,20.2,c,1)
    vault(0,7.65,10.85,-12.6,25.25,20.2,c)
    for(let i of signs){
      B(i*9.075,6.325,0,20.2,2.85,37.85,c)
      B(i*16.5,5.7,0,20.2,2,36.6,c)
      vault(i*13,2.5,7.5,-12.6,24,20.2,c)
      for(let k of [8.56,16.6,21.65,26.5,31.4]) column(i*k,-14.5,0,20.2,.94,h)
      B(i*20,-14.9,20.2,22,26.1,6.2,h)
      B(i*19.9,-14.9,22,25,26,6.04,c)
      B(i*19.9,-14.9,25,25.8,27,6.4,h)
    }
    B(0,-13,20.2,25.8,14.6,4.6,c)
    base(43,20.2,23.8,c,0); base(43,23.8,90,c)
    base(43,90,102,c,3); base(43,102,106,0xcfc2ac,1)
    for(let y of [20.2,23.8,88,91,102,106])base(43,y,y+.95,h,0,1.018)
    base(43,106.95,107.2,0x948c77,0,.955)
    for(let i of signs){
      B(i*45.8,-15.5,107.2,108,25,25,c)
      hip(rect(25,25,0,i*45.8,-15.5),rect(15.5,15.5,0,i*45.8,-15.5),108,111.5,roof)
      B(i*45.8,-15.5,111.5,112,15.5,15.5,h)
      B(i*45.8,-15.5,112,115.1,11.7,11.7,c,3)
      B(i*45.8,-15.5,115.1,116.1,12.9,12.9,h)
      for(let j=-2;j<=2;j++) column(i*45.8+j*5.65,-29,0,20.2,.94,h)
      for(let j=0;j<5;j++)plant(i*(17.4+4.35*j),4.2,107.2,3.8,5.2)
    }
    B(0,0,107.2,121.6,26,25.6,c,3)
    B(0,0,121.6,123,27.8,27.8,h,10)
    Y(0,0,123,148.6,7.3,7.3,c,3,16)
    four((i,j)=>{
      Y(i*9.6,j*9.6,123,124.6,3.65,3.65,h,10)
      Y(i*9.6,j*9.6,124.6,134,2.9,2.9,c,3)
      Y(i*9.6,j*9.6,134,135.5,3.1,3.1,pale,10)
      Y(i*9.6,j*9.6,135.5,138,2.9,1.54,roof,10)
      shaft(i*9.6,j*9.6,138,1.5,2.8,brass)
    })
    for(let [lo,hi,r,n] of [[124,146,8.25,16],[150,162,5.83,12]]){
      Y(0,0,lo-1.04,lo+.5,r+1.43,r+1.43,h,10,16)
      for(let j=0;j<n;j++){
        const x=r*cos(tau*j/n),z=r*sin(tau*j/n)
        Y(x,z,lo,hi,.75,.67,h,10,6)
        Y(x,z,hi-1.5,hi,.91,1,h,10,6)
      }
      Y(0,0,hi,hi+1.5,r+1,r+1.21,h,10,16)
      Y(0,0,hi+1.5,hi+2.3,r+1.35,r+1.35,pale,10,16)
    }
    Y(0,0,149,161,4.25,4.1,0x817461,0,12)
    Y(0,0,164.1,168,6.5,2.95,c,10,12)
    Y(0,0,168,169.7,3.4,3.4,h,10,12)
    ball(...world(0,171,0),1.8,1.8,1.8,brass,10)
    Y(0,0,172.1,176.8,1.34,.77,brass,10)
    ball(...world(0,177.2,0),1.04,1.3,.91,brass,10)
    ball(...world(0,179,0),.66,.85,.73,brass,10)
    bar([0,177.5,0],[1.84,179.3,0],.34,brass,10)
    Y(1.84,0,179.3,180.24,.69,1.03,brass,10)
    ball(...world(-.88,176.4,-.57),.75,1.39,.33,brass,10)
  }

  // Thurgood Marshall Courthouse, gray granite with four bands
  // of dormers on the gilt terracotta roof and a gilded lantern.
  {
    const c=0xcac3b5, h=0xe7ddcc, gold=0xb99056
    axes(970,-1077.3,.95)
    const podium=buildings[47][1].filter((_,i)=>i!==8&&i!==9)
    poly(podium,ground,ground+4,c)
    poly(podium,ground+4,ground+23.4,c,1)
    base(47,23.4,27.6,c,0)
    base(47,27.6,28.8,h,0,1.014)
    base(47,28.8,32,c,1)
    for(let j=0;j<10;j++){
      const z=(j-4.5)*5.84
      column(-25.25,z,3.5,23.4,1.14,h)
      B(-26.7,z,28.8,32,1.06,1.65,h)
      B(-26.78,z,26.6,27.6,1.08,1.13,h)
    }
    for(let i of signs) B(-26,i*30,0,5,11,2.54,c)
    B(-24.2,0,0,3.5,7.2,58,c)
    for(let i=0;i<14;i++) B(-31.85+i*.32,0,0,(i+1)*.25,.35,56.5,h)
    for(let i of [-1,0,1]) B(-21.6,5.84*i,3.5,9.4,.72,3.2,0x584b37)
    Y(-24,0,33.5,45.5,.22,.17,brass)
    base(47,32,33.2,h,0,1.012)
    base(47,33.2,33.5,0x928d82,0,.957)
    B(0,0,33.5,110,31.4,31.4,c,1)
    B(0,0,110,125,29.2,29.2,c,1)
    B(0,0,125,141,26.1,26.1,c,3)
    sides(f=>{
      for(let i=-4;i<=4;i++)f(3.5*i,15.78,33.5,110,.66,.44,h)
      for(let i=-3;i<=3;i++)f(3.7*i,13.15,125,141,.76,1.12,h,10)
    })
    for(let [y,w] of [[109.5,32.3],[124.3,30.33],[139.8,27.6],[141,28.4]])B(0,0,y,y+1,w,w,h,y>120?10:0)
    hip(rect(24.6),rect(3.25),142,170.4,gold,10)
    four((i,j)=>{
      bar([i*12.3,142,j*12.3],[i*1.6,170.4,j*1.6],.32,brass,10)
      B(i*12.7,j*12.7,142,144.3,1.52,1.52,h,10)
      shaft(i*12.7,j*12.7,144.3,.7,1.9,brass)
    })
    sides(f=>{
      for(let j=0;j<4;j++){
        const y=143.1+6.4*j,z=12-.375*(y-142)
        f(0,z,y,y+2.58,2.65,1.42,brass,10)
        f(0,z+.72,y+.27,y+2.12,1.58,.31,0x503f2d)
        f(0,z-.22,y+2.58,y+3.4,1.55,1.11,brass,10)
      }
    })
    B(0,0,170.4,171.2,4.1,4.1,brass,10)
    B(0,0,171.2,174.2,2.35,2.35,0xf1dca3,8)
    four((i,j)=>B(i*1.32,j*1.32,171.2,174.5,.47,.47,brass,10))
    hip(rect(3.75),rect(.4),174.2,179.6,brass,10)
    edgeLights(0,0,180,.44)
  }
}
