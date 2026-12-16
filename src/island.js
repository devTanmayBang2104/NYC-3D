// Liberty Island. Ground geometry in meters in a frame centered on the statue.
// Mapped ground, walks and plantings from OpenStreetMap via OpenFreeMap.
// Tree forms, visitors, and details of the paving are procedural.
import {inside,rect,ellipse,tint,TAU} from './geom.js'

export function island(g) {
  const {box,cyl,ball,beam,poly,cap,quad,tri,group,transform,liberty}=g
  const {sin,cos,sqrt,hypot,atan2,round,abs,max,min,floor,ceil,PI}=Math
  const [x0,z0]=liberty.statue.point, [s,c]=liberty.statue.forward
  transform(x0,z0,atan2(s,c))
  const local=([x,z])=>[(x-x0)*c-(z-z0)*s,(x-x0)*s+(z-z0)*c]
  const parse=ls=>ls.map(p=>({...p,poly:p.poly.map(r=>r.map(local)),center:local(p.center)}))
  const land=parse(liberty.land)[0].poly[0], greens=parse(liberty.parks), paths=parse(liberty.paths)
  const structures=parse(liberty.buildings).filter(b=>b.kind!=='pedestal'&&!b.hidden)
  const lines=liberty.lines.map(l=>({...l,line:l.line.map(local)}))
  const path=(id)=>paths.find(p=>p.id===id)
  const shrubBeds=greens.filter(b=>b.kind==='flowerbed')
  const sites=liberty.poi.map(p=>({...p,point:local(p.point)}))
  const fx=-1.58,fz=-177.19
  const granite=0xb1a69b,brick=0xb98370,iron=0x364342,brass=0xc29a57,
    pale=0xcbbbaf,trim=0x784f48,red=0x975b4a,rim=0x9a877b,cream=0xe3dbca,
    walkway=0xc4a998,stone=0x958e81,bronze=0x486459,leaf=0x5f793e
  // Preserve the same arrangement of people and trees in every export.
  let seed=5827
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const between=(a,b)=>a+random()*(b-a)
  const choose=a=>a[floor(random()*a.length)]
  const positions=[]
  function free(x,z,d){
    return !positions.some(([u,v,r])=>(x-u)**2+(z-v)**2<(d+r)**2)
  }
  function occupied(x,z,d=1){
    if(x>-31-d&&x<7+d&&z< -198+d&&z> -224-d)return true
    return structures.some(({poly:[p]})=>inside(p,x,z)||edgeDistance(x,z,p)<d)
  }
  function edgeDistance(x,z,p) {
    let best=1e9
    for(let i=0,j=p.length-1;i<p.length;j=i++){
      const [a,b]=p[j], [u,v]=p[i], dx=u-a,dz=v-b
      const t=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
      best=min(best,(a+dx*t-x)**2+(b+dz*t-z)**2)
    }
    return sqrt(best)
  }
  function patch(x,z,w,d,h,color,r=0,style=0){
    cap([rect(x,z,w,d,r)],h,color,style)
  }
  function ring(x,z,r,w,h,color,n=48,style=0){
    cap([ellipse(x,z,r,r,n),ellipse(x,z,r-w,r-w,n)],h,color,style)
  }
  function disk(x,z,r,h,color,n=36,style=0){
    cap([ellipse(x,z,r,r,n)],h,color,style)
  }
  function frame([x,z],[u,v]){
    const a=atan2(z-v,u-x),c=cos(a),s=sin(a),d=hypot(u-x,v-z)
    return {a,d,pt:(k,o=0)=>[x+k*c+o*s,z-k*s+o*c]}
  }
  function strip(p,q,w,h,tint,extend=0,style=0) {
    const f=frame(p,q)
    patch(...f.pt(f.d/2),f.d+extend,w,h,tint,f.a,style)
  }
  function ribbon(line,w,h,color,style=0) {
    // Mitered joins keep paving perfectly contiguous at bends.
    const v=line.map((p,i)=>frame(p,line[i+1]||p).a)
    v[v.length-1]=v[v.length-2]
    const edge=k=>line.map(([x,z],i)=>{
      const a=v[max(0,i-1)],b=v[i], f=k*w*.5/max(.25,1+cos(a-b))
      return [x+(sin(a)+sin(b))*f,z+(cos(a)+cos(b))*f]
    })
    cap([[...edge(-1),...edge(1).reverse()]],h,color,style)
  }
  group('Liberty Island grounds')
  cap([land],3.018,0xb2a191,11)
  for(const {poly:p,kind,id} of greens) {
    if(kind==='flowerbed'||[8,9,10,11].includes(id))continue
    cap(p,3.068,kind==='scree'?0x9e948a:kind==='garden'?0x7f954c:([1,3].includes(id)?0x92a85a:0x8a9d54),14)
  }
  for(const {id,poly:p} of paths){
    if([0,1,4].includes(id))continue
    cap(p,3.083,id===9?granite:id===10?0xca947e:walkway,11)
  }
  for(const {kind,id,part,line} of lines) {
    if(kind==='service'){
      const turf=id===36||id===37, w=turf?2.74:4.7
      ribbon(line,w+.31,3.092,turf?0x8d9e53:0x918465,14)
      ribbon(line,w,3.106+(part%4)*.006,turf?0x9da960:0x948c7e,turf?14:11)
    }else if(id===31||id===23&&part<8){
      ribbon(line,1.64,3.095,0xa2998b,11)
    }
  }
  // Narrow masonry bands beneath the historic granite fort.
  const fort=structures.find(b=>b.kind==='fort')?.poly[0]
  if(fort)ribbon(fort.concat([fort[0]]),1.8,3.114,0x978c72,14)
  // Portico arrival avenue, the long brick mall, and their inlaid edging.
  patch(-74.7,-176.87,82,11.4,3.114,brick,.009,11)
  for(const side of [-1,1]){
    patch(-73.9,-176.87+side*5.16,81,.53,3.138,trim,.009)
    patch(-73.9,-176.87+side*4.61,81,.13,3.14,red,.009)
  }
  for(let i=0;i<10;i++)patch(-111+i*8.1,-176.50-i*.073,.16,9.2,3.142,0x936453,.009)
  const axis=-1.36
  patch(axis,-104.73,44.4,80.45,3.108,0xb58270,.004,11)
  for(const side of [-1,1]){
    patch(axis+side*11.07,-104, .72,82.5,3.142,trim)
    patch(axis+side*10.35,-104,.20,82.5,3.142,0x895344)
    patch(axis+side*20.07,-105.2, .43,79.5,3.142,red)
    patch(axis+side*18.54,-105.2,2.2,80.4,3.139,0xc18e77,0,11)
    patch(axis+side*12.77,-105.2,2.2,80.4,3.139,0xc18e77,0,11)
  }
  for(let k=0;k<5;k++){
    const z=-137.68+16.05*k
    cap([rect(axis,z,20.25,15.9),rect(axis,z,19.69,15.34)],3.132,0x825446)
    cap([rect(axis,z,18.78,14.39),rect(axis,z,18.54,14.15)],3.135,0x925b4c)
    patch(axis,z,18.45,14.08,3.127,tint(brick,between(.96,1.02)),0,11)
    for(const i of [-1,1])for(const j of [-1,1]){
      patch(axis+i*9.88,z+j*7.73,.78,.78,3.15,trim)
      patch(axis+i*9.88,z+j*7.73,.42,.42,3.169,0xc39d72,PI/4)
    }
    ring(axis,z,1.39,.19,3.152,red,20)
    const tips=Array.from({length:16},(_,i)=>{
      const a=i*TAU/16,r=i%2?.45:i%4?.91:1.21
      return [axis+r*cos(a),z+r*sin(a)]
    })
    cap([tips],3.17,trim)
    disk(axis,z,.32,3.18,brass,8)
  }
  // Circular flag plaza with granite rings, brick courses and raised plinth.
  cap(path(4).poly,3.153,brick,11)
  disk(fx,fz,31.66,3.16,brick,96,11)
  for(const [r,w,col] of [[31.36,.72,trim],[29.93,.21,red],[25.7,.16,red],
      [17.4,.18,red],[10.89,.71,trim],[9.74,.22,red],[4.9,.57,trim]]){
    ring(fx,fz,r,w,3.189,col,r<12?48:96)
  }
  for(let j=0;j<24;j++) {
    const a=TAU*j/24
    strip([fx+11.1*cos(a),fz+11.1*sin(a)],[fx+29.6*cos(a),fz+29.6*sin(a)],.114,3.173,0x9c6b59)
    patch(fx+30.96*cos(a),fz+30.96*sin(a),.58,.58,3.206,pale,PI/4-a)
    if(j%2)patch(fx+10.54*cos(a),fz+10.54*sin(a),.65,.65,3.206,pale,PI/4-a)
  }
  disk(fx,fz,4.37,3.18,stone,48,11)
  cyl(fx,3.272,fz,2.74,2.75,.19,granite,36)
  cyl(fx,3.458,fz,2.22,2.27,.205,pale,32)
  cyl(fx,3.713,fz,1.12,1.28,.33,iron,18)
  cyl(fx,3.971,fz,.91,1.05,.19,bronze,16)
  cyl(fx,4.135,fz,.65,.85,.17,brass,16)
  cyl(fx,14.7,fz,.127,.295,21.4,0xc7c9ca,10)
  ball(fx,25.5,fz,.22,.25,.22,brass)
  for(const a of [0,PI*.5,PI,PI*1.5]){
    const x=fx+2.1*cos(a),z=fz+2.1*sin(a)
    cyl(x,3.636,z,.21,.25,.26,iron,7)
    cyl(x,3.778,z,.168,.17,.038,cream,7,8)
  }
  positions.push([fx,fz,3])
  // Waving bunting modeled in the folded cloth, including the union.
  const flag=(t,h,bias=0)=>[fx+.1+t*7.6,25.17-h*.301-t*.61+.18*sin(t*9+h*.26)*t,
    fz+sin(t*11-h*.16)*.41*t+t*.87+bias]
  for(let i=0;i<15;i++)for(let j=0;j<13;j++) {
    const x=i/15,t=(i+1)/15
    quad(flag(x,j),flag(x,j+1),flag(t,j+1),flag(t,j),i<6&&j<7?0x253762:j%2?0xf3eede:0xb12737)
  }
  for(let row=0;row<9;row++)for(let col=0;col<6-row%2;col++) {
    const u=(.5+col+.5*(row%2))/15,v=(row+.5)*7/9
    for(const offset of [-.024,.024]){
      quad(flag(u-.008,v,offset),flag(u,v+.19,offset),flag(u+.008,v,offset),flag(u,v-.19,offset),cream)
    }
  }
  const at=([x,z],y)=>[x,y,z]
  const contains=(p,x,z)=>inside(p[0],x,z)&&!p.some((r,i)=>i>0&&inside(r,x,z))
  function lamp(x,z){
    if(occupied(x,z,.42)||!free(x,z,.35))return
    cyl(x,3.46,z,.135,.233,.82,iron,6)
    beam([x,3.8,z],[x,7.41,z],.079,iron,5)
    cyl(x,7.37,z,.31,.106,.22,bronze,6)
    cyl(x,7.73,z,.31,.227,.55,0xffe4af,6,8)
    cyl(x,8.12,z,.044,.411,.23,iron,6)
    positions.push([x,z,.35])
  }
  function seat(x,z,a) {
    if(occupied(x,z,1.2)||!free(x,z,1.25))return
    const pt=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
    for(const s of [-1,1]) {
      beam(at(pt(.86*s,-.18),3.06),at(pt(.86*s,-.18),4.07),.061,iron,4)
      beam(at(pt(.86*s,.18),3.06),at(pt(.86*s,.18),3.62),.061,iron,4)
    }
    box(x,3.59,z,2.44,.105,.57,0x885239,a)
    box(...at(pt(0,-.239),3.95),2.44,.26,.085,0x86533c,a)
    positions.push([x,z,1.24])
  }

  // The promenade is edged with ashlar courses, an iron rail and riprap.
  // Work in distance along each shore, leaving breaks for the three piers.
  group('Liberty Island seawall and promenade')
  for(let k=0;k<land.length;k++) {
    const f=frame(land[k],land[(k+1)%land.length])
    const {pt,a,d}=f
    if(d<.02)continue
    const course=(y,h,t,off,col)=>box(...at(pt(d/2,off),y),d+.22,h,t,col,a)
    course(.44,1.24,.41,.143,0x54564a)
    course(1.76,1.5,.32,.068,0x8d8477)
    course(2.64,.32,.32,.047,0x716d62)
    course(2.98,.35,.81,-.135,granite)
    strip(pt(0,-.96),pt(d,-.96),.52,3.131,0x9d8778,.17)
    for(let i=0,n=ceil(d/2.94);i<n;i++) {
      const t=d*(i+.5)/n
      const [x,z]=pt(t)
      if((x< -116&&z> -185&&z< -168)||(x>98&&z>4&&z<13)||
         (x>35&&z> -190&&z< -175))continue
      const start=i*d/n, end=(i+1)*d/n
      beam(at(pt(start,-.18),3.1),at(pt(start,-.18),4.26),.069,iron,4)
      for(const h of (z< -196?[4.22]:[3.62,4.22]))beam(at(pt(start,-.18),h),at(pt(end,-.18),h),h>4?.06:.041,iron,4)
      if(i%2===0)strip(pt(start,-.42),pt(start,-2.7),.054,3.139,stone)
      // Boulders are lower and less extensive along the working quays.
      const size=between(.72,1.36)*(z< -200||x< -114 ? .66 : 1)
      if(z> -196||i%3===1)ball(...at(pt(t,size*.75),.03),size*1.45,size*.89,size*1.42,
        choose([0x555651,0x767063,0x554f42,0x757368,0x665f55]),12)
      if(i%9===4&&z> -199) {
        const [u,v]=pt(t,-1.29)
        if(inside(land,u,v))lamp(u,v)
      }
    }
  }

  // Double rows of clipped plantings along the mall. The stone curb is
  // interrupted by openings between the garden courts and the plaza.
  group('Liberty Island parterres')
  for(const {center:[x,z]} of shrubBeds){
    box(x,3.217,z,2.26,.24,2.26,pale)
    patch(x,z,1.91,1.91,3.347,0x4f392a)
    const h=between(1.18,2.13), color=tint(leaf,between(.72,1.08))
    beam([x,3.34,z],[x,3.89,z],.085,0x563823,4)
    ball(x,3.47+h*.45,z,.95,h*.47,.93,color,12)
    ball(x,3.51+h*.8,z,.62,h*.36,.62,tint(color,1.1),12)
    positions.push([x,z,1.35])
  }
  for(const side of [-1,1]){
    box(axis+side*22.6,3.312,-106.91,.61,.59,84.2,pale)
    for(let i=0;i<5;i++)lamp(axis+side*22.5,-68.39-i*19.15)
    for(let i=0;i<10;i++)seat(axis+side*20.21,-75.69-6.11*i,-side*PI/2)
    for(let i=0;i<5;i++)lamp(-104.4+i*15.5,-176.88+side*5.76)
  }
  for(let i=0;i<12;i++){
    const a=TAU*(i+.49)/12
    if(sin(a)>.72||sin(a)<-.78)continue
    lamp(fx+32.6*cos(a),fz+32.6*sin(a))
    seat(fx+30.3*cos(a+.1),fz+30.3*sin(a+.1),a+.1-PI/2)
  }
  // Hedges and paths along the approach from the covered ferry landing.
  for(const {id,poly:[p]} of greens){
    if(![68,70,71,72,73].includes(id))continue
    p.forEach((a,j)=>{
      const f=frame(a,p[(j+1)%p.length])
      if(f.d<3.7)return
      box(...at(f.pt(f.d*.5),3.23),f.d,.35,.42,granite,f.a)
      if(f.d<7.85)return
      box(...at(f.pt(f.d*.5),3.77),f.d-.46,1.05,.93,0x496132,f.a,12)
      for(let k=1;k<f.d-1;k+=1.8){
        ball(...at(f.pt(k),4.17),1.34,.45,.62,tint(0x557139,between(.87,1.12)),12)
      }
    })
  }
  for(const id of [68,70,71,72,73,19,12,7,13]){
    const p=greens.find(g=>g.id===id)?.poly
    if(!p)continue
    const xs=p[0].map(t=>t[0]),zs=p[0].map(t=>t[1])
    for(let x=min(...xs)+1;x<max(...xs)-.7;x+=3.48)for(let z=min(...zs)+1;z<max(...zs)-.7;z+=3.59){
      if(!contains(p,x,z)||occupied(x,z,1.08)||edgeDistance(x,z,p[0])<.96||!free(x,z,.8))continue
      const h=between(.56,1.71)
      ball(x,3.17+h*.35,z,1.28,h*.67,1.28,choose([0x5f7b3d,0x45672c,0x608345,0x7e933c,0x6a8233]),12)
      positions.push([x,z,1.11])
    }
  }
  for(const {kind,point:[x,z]} of sites){
    if(!inside(land,x,z)||occupied(x,z,.36)||!free(x,z,.25))continue
    if(kind==='waste_basket'||kind==='recycling'){
      cyl(x,3.633,z,.297,.28,1.07,kind==='recycling'?0x426465:iron,6)
      cyl(x,4.19,z,.28,.32,.12,0x59625e,6)
      positions.push([x,z,.29])
    }else if(['guidepost','map','board'].includes(kind)){
      beam([x,3.1,z],[x,4.66,z],.081,iron,5)
      const a=atan2(-x,-z-51)
      box(x,4.66,z,kind==='map'?1.81:1.26,.8,.13,iron,a)
      box(x+.077*sin(a),4.66,z,kind==='map'?1.64:1.12,.65,.034,cream,a)
      positions.push([x,z,.82])
    }
  }

  group('Liberty Island groves')
  const palette=[0x416039,0x456b42,0x5a7b41,0x688944,0x789342,0x849743,0x82904b,0x5f7943,0x8f9055,0x4e7745]
  function elm(x,z,h) {
    const bark=choose([0x665341,0x624c35,0x524539,0x746454]),r=h*between(.32,.447)
    const color=tint(choose(palette),between(.93,1.11))
    const dx=between(-.07,.07)*h,dz=between(-.07,.07)*h
    beam([x,3.03,z],[x+dx,3.07+h*.635,z+dz],h*.027,bark,6)
    ball(x+dx,3.04+h*.699,z+dz,r*.95,h*.396,r*.95,color,12)
    const n=3+floor(random()*3)
    let a=between(0,TAU)
    for(let j=0;j<n;j++,a+=TAU/n){
      const v=between(.478,.806)*r, u=x+dx+v*cos(a), w=z+dz+v*sin(a)
      const t=between(.48,.792), rad=between(.51,.79)*r
      beam([x+dx*.42,3.04+h*.3,z+dz*.42],[u,3.04+h*t,w],h*.012,bark,4)
      ball(u,3.07+h*t,w,rad,h*between(.192,.325),rad,tint(color,.68+t*.53+between(-.06,.1)),12)
    }
  }
  // Keep the fort lawns open. Mature canopies overlap, but trunks stay
  // inside the mapped greens and clear of paths and buildings.
  for(const [id,limit] of [[20,69],[4,65],[5,6]]){
    const p=greens.find(g=>g.id===id).poly
    const xs=p[0].map(t=>t[0]),zs=p[0].map(t=>t[1])
    for(let i=0,count=0;i<950&&count<limit;i++){
      const x=between(min(...xs),max(...xs)), z=between(min(...zs),max(...zs))
      const h=(id===5?between(6,10.9):between(7.7,15.81))*(abs(x)>79&&z> -85 ? .66 : 1)
      if(!contains(p,x,z)||edgeDistance(x,z,p[0])<1.79||
         !free(x,z,h*.248)||occupied(x,z,h*.22))continue
      elm(x,z,h)
      positions.push([x,z,h*.248])
      count++
    }
  }
  for(const side of [-1,1])for(let j=0;j<7;j++){
    const a=(.6+j*.389)*side
    const x=fx+33.1*sin(a),z=fz+33.1*cos(a)
    if(!free(x,z,.93)||occupied(x,z,1.3)||!inside(land,x,z)||abs(z+177)<6.5)continue
    elm(x,z,between(3.5,5.1))
    positions.push([x,z,1.66])
  }
  // Visitors travel in small parties, queue at the ferry landing and
  // gather along the harbor-facing edge of the perimeter promenade.
  group('Liberty Island visitors')
  const coats=[0x952e35,0x335275,0x102b45,0x297885,0x343435,0xeeeeea,0xe8dfd1,
    0x364853,0x276497,0x692e44,0xb64831,0xd6a435,0x232932,0x615555,0x9db6ca,0x40645e]
  const pants=[0x42403e,0x323842,0x22334d,0x1c2224,0x34445e,0x988677,0xb2ad9c]
  const skin=[0xf0c49d,0xa26542,0x764f38,0x9b6948,0xe7b285,0xd69e75,0xf0c8aa]
  const hair=[0x39271e,0x241d18,0x191819,0x95704a,0x654330,0xbab4a2,0xb5905b]
  function visitor(x,z,y,a){
    const k=random()<.09?between(.62,.82):between(.9,1.073)
    const shirt=choose(coats),legs=choose(pants),cap=random()<.12?choose(coats):choose(hair)
    const pt=(u,h,v)=>[x+k*(u*cos(a)+v*sin(a)),y+k*h,z+k*(-u*sin(a)+v*cos(a))]
    const step=between(-.18,.18)
    for(const s of [-1,1]) {
      beam(pt(s*.127,.008,s*step),pt(s*.088,.89,0),k*.114,legs,3)
      beam(pt(s*.195,1.35,0),pt(s*.248,.815,-s*step),k*.096,shirt,3)
    }
    box(x,y+1.115*k,z,.425*k,.673*k,.313*k,shirt,a)
    cyl(x,y+1.548*k,z,.167*k,.116*k,.245*k,choose(skin),5)
    cyl(x,y+1.716*k,z,.108*k,.185*k,.143*k,cap,5)
    positions.push([x,z,.35])
  }
  const publicWalk=path(2).poly
  function party(x,z,a,amount,kind='walk'){
    for(let j=0;j<amount;j++){
      const offset=j?between(.88,1.23)*sqrt(j):0,t=j*2.38+a
      const u=x+cos(t)*offset,v=z+sin(t)*offset
      if(!free(u,v,.375)||occupied(u,v,.48)||!inside(land,u,v)||edgeDistance(u,v,land)<.8)continue
      if(kind==='walk'&&!contains(publicWalk,u,v))continue
      if(v> -64&&v< -38&&abs(u)<26)continue
      const h=hypot(u-fx,v-fz)<31.55?3.176:kind==='walk'?3.077:3.11
      visitor(u,v,h,a+between(-.69,.69))
    }
  }
  const promenade=lines.find(l=>l.id===19&&l.part===7).line
  for(let i=1;i<promenade.length;i++){
    const {d,a,pt}=frame(promenade[i-1],promenade[i])
    for(let t=between(1,4.5);t<d;t+=between(4.1,9.8)){
      const p=pt(t,between(-2.71,2.83))
      party(...p,a+choose([-PI/2,PI/2,0]),choose([1,2,2,3,3,4]))
    }
  }
  for(let i=0;i<33;i++){
    const a=between(0,TAU),r=between(5.82,28.7)
    party(fx+r*cos(a),fz+r*sin(a),a,choose([1,2,2,3,4]),'plaza')
  }
  for(let i=0;i<33;i++)party(axis+between(-9.8,9.8),between(-149,-68),choose([0,PI]),choose([1,2,2,3,4]),'mall')
  for(let i=0;i<32;i++)party(between(-116,-36),between(-181.3,-172.5),PI/2,choose([1,2,3,4]),'ferry')
  for(let i=0;i<14;i++)party(between(-117,-112),between(-167,-118),PI,choose([2,3,4]))
  // Small groups on the terreplein, terrace, and observation deck.
  for(let i=0;i<4;i++){
    const place=(x,z,y,a)=>{const t=PI*i*.5;visitor(x*cos(t)+z*sin(t),z*cos(t)-x*sin(t),y,t+a)}
    for(const [x,z] of [[-12,28.8],[-13.3,29.4],[8.4,29],[9.2,28.8],[8.3,30.2],[15.5,23.8],[26,25.8],[27,25.5],[28.4,26.2],[20.2,24.7],[1,27],[2,27],[20.5,28.9],[-7.2,30.2],[-7.9,29.7]]){
      if(random()>.22)place(x+between(-.22,.22),z+between(-.33,.33),13.035,between(-2.3,2.3))
    }
    for(const x of [-17,-16.3,15,16.1])if(random()>.24)place(x,between(16.9,18.7),17.07,between(-1,1))
    for(const x of [-6,-4.1,-3.36,2,3.4,5.9,6.5])if(random()>.21)place(x,between(7.15,7.44),43.62,between(-.85,.85))
  }
  transform()
}
