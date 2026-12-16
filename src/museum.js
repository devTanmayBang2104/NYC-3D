// Liberty Island structures. Plan geometry is adapted from OpenStreetMap via
// OpenFreeMap. Coordinates are metres in a frame aligned to the central mall.
import earcut from 'earcut';
export function museum(g) {
  const {box,beam,ball,cyl,poly,tri,quad,transform}=g;
  const {buildings,statue}=g.liberty;
  const [X,Z]=statue.point,[s,c]=statue.forward;
  transform(X,Z,Math.atan2(s,c));
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c];
  const stone=0xc9c2b4,cream=0xe7e1d6,white=0xf2eee4,linen=0xdcd5c9;
  const gray=0x989a95,ash=0x737773,slate=0x485557,steel=0x889791;
  const bronze=0x705c50,wood=0x947462,brick=0xa36b52,amber=0xffdd96;
  const ink=0x2f403f,green=0x6f8a42,grass=0x84a258,ice=0xbac8c0;
  let seed=3395;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const signs=[-1,1];
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const at=([x,z],h)=>[x,h,z];
  const plus=([x,z],[u,v],a=1)=>[x+u*a,z+v*a];
  const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  const angle=(a,b)=>Math.atan2(a[1]-b[1],b[0]-a[0]);
  const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
  function border(a,b,lo,hi,d,color,style=0) {
    const [x,z]=mix(a,b,.5);box(x,(hi+lo)/2,z,length(a,b),hi-lo,d,color,angle(a,b),style);
  }
  const edges=(p,fn)=>p.forEach((a,i)=>fn(a,p[(i+1)%p.length],i));
  const bar=(a,h,b,k,r,col,n=4)=>beam(at(a,h),at(b,k),r,col,n);
  function rail(a,h,b,k,color=steel,spacing=2.7,r=.059,cross=2) {
    const n=Math.ceil(length(a,b)/spacing);
    for(let i=0;i<=n;i++){
      const p=mix(a,b,i/n),u=h+(k-h)*i/n;
      bar(p,u,p,u+1.03,r,color);
    }
    for(let i=1;i<=cross;i++) {
      const j=i/cross;bar(a,h+j,b,k+j,r*(i===cross?1.21:.62),color);
    }
  }
  function steps(a,b,q,r,y,h,n,hand=true){
    for(let i=0;i<n;i++) {
      const A=mix(a,q,i/n), B=mix(b,r,i/n), Q=mix(a,q,(i+1)/n), R=mix(b,r,(i+1)/n);
      const lo=y+(h-y)*i/n, hi=y+(h-y)*(i+1)/n;
      quad(at(A,lo),at(B,lo),at(B,hi),at(A,hi),i%3?0xbab3a7:0xafa99e);
      quad(at(A,hi),at(B,hi),at(R,hi),at(Q,hi),i%3?linen:cream);
      quad(at(A,3),at(A,hi),at(Q,hi),at(Q,3),stone);
      quad(at(B,3),at(R,3),at(R,hi),at(B,hi),stone);
    }
    if(hand) {rail(a,y+.12,q,h,ash);rail(b,y+.12,r,h,ash)}
  }
  // Sloped triangular or polygonal roof patches and outward facing walls.
  function ground(ring,color,style=0) {
    const ids=earcut(ring.flatMap(([x,y,z])=>[x,z]));
    for(let i=0;i<ids.length;i+=3)tri(ring[ids[i]],ring[ids[i+2]],ring[ids[i+1]],color,style);
  }
  function front(a,b,lo,hi,topA,topB,color,style=0){
    quad(at(a,lo),at(a,topA),at(b,topB),at(b,hi),color,style);
  }
  function skylight(x,z,y,w,d) {
    box(x,y+.15,z,w,.35,d,ash);
    box(x,y+.36,z,w-.19,.1,d-.19,ice);
    for(let k=1;k<4;k++)box(x+w*(k/4-.5),y+.43,z,.07,.09,d,linen);
  }
  function plant(x,z,y,side=2.6) {
    box(x,y+.47,z,side,.88,side,gray);
    box(x,y+.88,z,side+.08,.13,side+.08,stone);
    cyl(x,y+.98,z,side*.35,side*.35,.13,slate,10);
    cyl(x,y+1.05,z,side*.14,side*.13,.12,steel,8);
  }
  function visitor(x,z,h) {
    const k=.84+random()*.24, shirt=[0x263e54,0x99433d,0x7994a9,0xe3dfd5,0xb38b5e,0x282d31][Math.floor(random()*6)];
    cyl(x,h+.41*k,z,.22,.18,.83*k,0x3a4548,5);
    cyl(x,h+1.12*k,z,.25,.21,.79*k,shirt,5);
    ball(x,h+1.64*k,z,.17,.22,.17,[0x9c6947,0xe3bb90,0xa3876f][Math.floor(random()*3)]);
  }

  // Museum. The two wings fold around a terraced stair that rises from the plaza.
  function gallery(){
    const floor=6.76, deck=15.03;
    const garden=[[-59.3,-218],[-58,-246.7],[-31.7,-256.7],[-20.3,-246.7],[-7,-245.6],[-3.3,-234.6],[-4.6,-234.4],[-5.8,-238.4],[-9.4,-236.9],[-19.2,-240],[-29.4,-234.2],[-21.8,-214.3],[-30.9,-218.5],[-45.6,-215.1]];
    const trace=[13.96,14.95,15.08,15.08,15.07,14.98,15,15,15,15,15,7.42,13.91,14.14];
    const patio=[[-29.4,-234.2],[-19.2,-240],[-9.4,-236.9],[-5.8,-238.4],[-4.6,-234.4],[-1.8,-235.3],[11,-221.7],[-9.7,-217.2],[-20.4,-234.9],[-28.5,-231.5]];
    const service=[[-59.3,-219.6],[-73.4,-219.5],[-73,-236],[-67.1,-235.9],[-67.4,-250.6],[-44.7,-259.1],[-40.2,-253.5],[-58,-246.7]];
    const foundation=[...garden.slice(0,5),[-2.5,-244.3],[.3,-236.1],[-1.8,-235.3],[11,-221.7],[-9.7,-217.2],[-21.8,-214.3],[-30.9,-218.5],[-45.6,-215.1]];
    poly(foundation,2.93,floor-.38,0x90877b);
    poly(foundation,floor-.38,floor,stone);
    poly(service,2.98,11.75,0x82776e,0,0xe6e3d7);
    edges(service,(a,b)=>border(a,b,11.68,12.08,.27,linen));
    for(let i=0;i<4;i++) plant(-63.77,-233.1-i*3.9,11.75,2.48);
    skylight(-66.7,-225,11.75,7.3,3.7);
    // Tapered copper fascia, full-height glass and individual mullions.
    function wing(p,T,facades,roof,style){
      ground(p.map((a,i)=>at(a,T[i])),roof,style);
      edges(p,(a,b,i)=>{
        const top=T[i], next=T[(i+1)%p.length];
        front(a,b,top-.81,next-.81,top,next,bronze);
        bar(a,top+.04,b,next+.04,.084,0x9b8b74);
        if(!facades.includes(i)) {
          if((p===garden && i<=4)||(p===patio&&i===8))
            front(a,b,floor,floor,top-.8,next-.8,0x655954);
          return;
        }
        const L=length(a,b), inset=[(a[1]-b[1])/L,(b[0]-a[0])/L], set=p===patio?1.25:.52;
        const A=plus(a,inset,set),B=plus(b,inset,set);
        front(a,A,floor,floor,top-.8,top-.8,slate);
        front(B,b,floor,floor,next-.8,next-.8,slate);
        quad(at(a,top-.8),at(b,next-.8),at(B,next-.8),at(A,top-.8),0x4e443c);
        for(let j=0,n=Math.ceil(L/1.63);j<n;j++){
          const Q=mix(A,B,j/n), R=mix(A,B,(j+1)/n);
          const hi=top-.8+(next-top)*j/n, h=top-.8+(next-top)*(j+1)/n;
          const col=[0x354b51,0x415b60,0x47646c,0x354e53][Math.floor(random()*4)];
          front(Q,R,floor-.06,floor-.06,hi,h,col,j%3?10:7);
          if(hi>floor)bar(Q,floor,Q,hi,.068,ink);
          if(Math.min(hi,h)>floor+3)bar(Q,floor+2.79,R,floor+2.79,.056,slate);
        }
        bar(A,floor+.1,B,floor+.1,.14,slate);
      });
    }
    wing(garden,trace,[11,12,13],green,14);
    wing(patio,patio.map(()=>deck),[5,6,7],cream,13);
    // Arrival terrace and broad split flight from the brick plaza.
    const apron=[[-47.7,-214.3],[-45.6,-215.1],[-30.9,-218.5],[-21.8,-214.3],[-9.7,-217.2],[-8.45,-216.1],[-25.9,-209.44],[-29.7,-209.6]];
    poly(apron,3.01,floor-.16,0x9f978a);
    poly(apron,floor-.16,floor+.022,linen);
    const a=[-21.7,-200.2],b=[-2.6,-207.3],A=[-25.9,-209.44],B=[-8.45,-216.1];
    const m=mix(a,A,.426),n=mix(b,B,.426),M=mix(a,A,.57),N=mix(b,B,.57);
    steps(a,b,m,n,3.12,4.93,11);
    poly([m,n,N,M],3,4.93,stone,0,cream);
    steps(M,N,A,B,4.93,floor+.025,11);
    for(const u of [.32,.68])rail(mix(a,b,u),3.28,mix(A,B,u),floor+.19,gray,2.45,.052);
    // Street-level granite sign, accessible ramp, and entrance vestibule.
    border([-47.6,-211.74],[-30,-206.92],3,5.16,1.18,0xb6ab9b);
    border([-47.6,-211.74],[-30,-206.92],5.14,5.35,1.28,linen);
    border([-46.7,-215.25],[-32.74,-218.54],floor,floor+3.25,.57,0x324543,10);
    border([-46.7,-215.25],[-32.74,-218.54],floor+3.25,floor+3.58,1.72,bronze);
    for(let j=0;j<10;j++) {
      const t=mix([-46.7,-215.25],[-32.74,-218.54],j/9);
      box(t[0],floor+1.6,t[1],.15,3.22,.7,slate,.23);
    }
    steps([-41.9,-211.96],[-28,-208.66],[-42.84,-214.42],[-30.3,-211.81],5.28,6.81,9,false);
    const west=[[-45.4,-214.3],[-49.2,-214.78],[-49.27,-198.6],[-40,-199.8],[-43.65,-213.4]];
    ground(west.map((p,i)=>at(p,[6.78,6.78,3.17,3.17,6.78][i])),stone);
    rail(west[1],6.8,west[2],3.17,steel);
    rail(west[3],3.17,west[4],6.8,steel);
    ground([[[-47.7,-214.3],floor],[[-42,-199.8],3.18],[[-30,-206.92],5.12],[[-29.7,-209.6],floor]].map(([a,h])=>at(a,h)),grass,14);
    // The planted landings broaden towards the lower terrace.
    const l0=[-21.8,-214.3],r0=[-9.7,-217.2],l1=[-28.5,-231.5],r1=[-20.4,-234.9];
    const L=t=>mix(l0,l1,t),R=t=>mix(r0,r1,t),atT=(t,u)=>mix(L(t),R(t),u);
    for(let i=0;i<3;i++){
      const f=i/3,t=(i+.68)/3,j=(i+1)/3,lo=floor+.025+(deck-floor-.025)*i/3,hi=floor+.025+(deck-floor-.025)*j;
      for(const [start,end] of [[0,.155],[.845,1]]) steps(atT(f,start),atT(f,end),atT(t,start),atT(t,end),lo,hi,16,false);
      const p=[atT(f,.155),atT(f,.845),atT(t,.845),atT(t,.155)];
      poly(p,3.18,hi,0xc2b8aa,0,cream);
      const grassPatch=[atT(f+.014,.178),atT(f+.014,.822),atT(t-.015,.822),atT(t-.015,.178)];
      poly(grassPatch,hi,hi+.082,0x839b55,14);
      for(let m=0;m<8;m++){
        const q=mix(grassPatch[0],grassPatch[1],(m+.5)/8);
        box(...at(q,hi-1.27),.18,1.52,.12,0xbab3a7,.36);
      }
      poly([L(t),R(t),R(j),L(j)],3.06,hi,stone,0,cream);
      rail(L(f),lo+.08,L(t),hi,ash,1.51,.053);
      rail(R(f),lo+.08,R(t),hi,ash,1.51,.053);
      rail(L(t),hi,L(j),hi,ash,1.51,.053);
      rail(R(t),hi,R(j),hi,ash,1.51,.053);
    }
    for(const i of [0,1,4,5,6,7,9])rail(patio[i],deck,patio[(i+1)%patio.length],deck,steel,2,.047,3);
    // Lift tower, glass parapet and a group of visitors on the lookout.
    const lift=[[-10.4,-240.3],[-7.1,-241.3],[-5.8,-238.4],[-9.4,-236.9]];
    poly(lift,12,17.7,0x918572);
    poly(lift,17.7,18.02,stone);
    border(lift[3],lift[2],15,17.52,.15,slate);
    for(let i=0;i<18;i++){
      const p=mix([-8.57,-219.71],[6.9,-223.06],random());
      visitor(p[0],p[1]-random()*2.76,deck);
    }
    for(let i=0;i<10;i++) visitor(-13-random()*6,-212-random()*1.5,floor);
    // East service stair at the tip of the glass wing.
    steps([.31,-236.09],[-2.13,-235.23],[-2.53,-244.3],[-5.1,-243.53],3.15,11.1,31);
    front([-.9,-235.72],[-4.55,-244.02],9.5,11.1,15,15,bronze);
  }

  const copper=0x76aa9d, verdigris=0x4a796f, teak=0x8e7460, navy=0x26424c, glass=0x52717a;
  const light=(x,y,z,r=.18)=>ball(x,y,z,r,r*1.33,r,amber,8);
  function lamp(p,y,height=4.2){
    const [x,z]=p;
    cyl(x,y+.27,z,.16,.24,.57,ink,6);
    cyl(x,y+height/2,z,.066,.092,height,ink,6);
    cyl(x,y+height,z,.2,.105,.14,ink,6);
    cyl(x,y+height+.28,z,.21,.17,.45,cream,7,8);
    cyl(x,y+height+.56,z,.07,.31,.15,ink,7);
  }

  // The concession buildings and service compound follow separate surveyed footprints.
  const plan=(id,part=0)=>buildings.find(b=>b.id===id&&b.part===part).poly[0].map(local);
  function facade(a,b,base,eaves,doorColor,shop=false,door=false,full=false){
    const d=length(a,b), r=angle(a,b), v=[Math.sin(r),Math.cos(r)];
    const place=(k,depth)=>plus(mix(a,b,.5+k/d),v,-depth);
    const panel=(k,y,w,h,depth,color,style=0,t=.075)=>{
      const [x,z]=place(k,depth);box(x,y,z,w,h,t,color,r,style);
    };
    const n=Math.max(1,Math.floor((d-.65)/(shop?2.68:3.65)));
    const span=(d-.64)/n;
    for(let i=0;i<n;i++){
      const k=((i+.5)/n-.5)*(d-.64);
      if(door&&i===Math.floor(n*.5)){
        const w=Math.min(span*.92,shop?2.16:1.83);
        panel(k,base+1.32,w+.22,2.72,.051,cream);
        panel(k,base+1.26,w,2.55,.11,doorColor);
        for(const j of signs) {
          panel(k+j*w*.225,base+1.68,w*.38,1.2,.17,navy,shop?10:0);
          panel(k+j*.107,base+1.05,.041,.44,.19,0xe2c587);
        }
        panel(k,base+.025,w+.4,.135,.26,stone,0,.66);
        panel(k,base+2.86,w+.75,.17,.52,doorColor,0,1.18);
        const [x,z]=place(k,.69);
        light(x,base+2.68,z,.113);
      }else{
        const w=span*(shop?.866:.56), h=Math.min(eaves-base-1.4,shop?2.52:1.17);
        const y=base+(shop?.59:1.21)+h/2;
        panel(k,y,w+.17,h+.18,.05,shop?bronze:cream);
        panel(k,y,w,h,.1,shop?glass:slate,shop||i%3===1?10:0);
        panel(k,y,w*.056,h,.147,shop?ink:linen);
        panel(k,y-h*.5-.046,w+.39,.13,.17,linen,0,.39);
        if(shop)panel(k,y+h*.213,w,.069,.148,ink);
      }
    }
    if(shop&&full){
      panel(0,base+3.48,d+.32,.21,.82,verdigris,0,1.78);
      panel(0,base+3.39,d+.36,.31,1.69,copper);
      for(const i of [-1,1]){
        const t=place((d*.5-.36)*i,1.49);
        bar(t,base-.18,t,base+3.47,.096,ink,6);
      }
    }
  }
  function concessions(){
    const terrace=4.15;
    // Wood dining deck, partial screens and accessible connection at the serving wall.
    const deck=[[-109.4,-157.36],[-83.19,-157.4],[-82.66,-143.44],[-80.84,-142.53],[-80.7,-125.33],[-109.43,-125.16]];
    poly(deck,3,terrace,bronze,0,0xb18a74);
    for(let i=0;i<37;i++)box(-96.4,terrace+.008,-156.8+i*.868,25.68,.018,.041,teak);
    rail(deck[0],terrace,deck[1],terrace,ink);
    rail(deck[1],terrace,deck[2],terrace,ink);
    rail(deck[5],terrace,[-95,-125.2],terrace,ink);
    rail([-89.9,-125.2],terrace,deck[4],terrace,ink);
    for(const [z0,z1] of [[-157.33,-153.45],[-149.37,-133.7],[-129.92,-125.17]]){
      border([-109.39,z0],[-109.39,z1],terrace,terrace+.36,.47,brick);
      rail([-109.39,z0],terrace,[-109.39,z1],terrace,ink);
    }
    for(const z of [-151.4,-131.83])
      steps([-111.42,z-1.77],[-111.42,z+1.77],[-109.32,z-1.77],[-109.32,z+1.77],3.11,terrace,7);
    steps([-94.82,-123.08],[-90.02,-123.08],[-94.82,-125.24],[-90.02,-125.24],3.1,terrace,7);
    for(let j=0;j<5;j++)for(let i=0;i<5;i++){
      const x=-106.86+i*5.24, z=-154.96+j*6.34;
      if(j===4&&(i===0||i===3)||j===1&&i<2||j===2&&i===3)continue;
      cyl(x,terrace+.384,z,.12,.21,.8,ink,5);
      cyl(x,terrace+.798,z,.889,.88,.102,cream,8);
      for(const k of signs){
        box(x,terrace+.49,z+1.061*k,1.41,.126,.397,wood);
        box(x,terrace+.219,z+1.061*k,.34,.471,.32,ink);
      }
      if((j+i)%3!==1){
        cyl(x,terrace+1.752,z,.043,.061,1.93,slate,5);
        cyl(x,terrace+2.594,z,.144,1.87,.606,j%3===2?0xe8dcc4:white,8);
        cyl(x,terrace+2.29,z,1.87,1.85,.157,j%3===2?0xdfc498:linen,8);
        cyl(x,terrace+2.93,z,.087,.139,.142,bronze,5);
      }else visitor(x+1.51,z+.86,terrace);
    }
    // Porticos on the two buildings flanking the arrival promenade.
    for(const dz of [-1,1]){
      const z=dz<0?-197.14:-156.75;
      box(-64.38,3.69,z-1.1*dz,9.04,1.241,2.33,stone);
      steps([-68.44,z-dz*4.67],[-60.35,z-dz*4.67],[-68.44,z-dz*2.22],[-60.35,z-dz*2.22],3.147,4.32,7);
      for(const x of [-68.32,-66.33,-62.54,-60.62]) {
        cyl(x,5.98,z-dz*1.73,.142,.213,3.46,cream,8);
        cyl(x,4.45,z-dz*1.73,.269,.288,.41,linen,8);
      }
      box(-64.37,7.73,z-dz*1.19,9.39,.35,2.8,cream);
      box(-64.37,7.946,z-dz*1.18,9.59,.14,2.93,verdigris);
      for(const i of signs)light(-64.37+i*2.52,7.32,z-dz*1.34);
    }

    for(const [id,part,wall,roof,faces,main,level] of [
      [9,1,0xae856c,0xa9a79d,[0,2,5,8,10,13],5,4.32],
      [6,0,0x9b735e,0xaaa497,[4],4,3.18],
      [9,0,0xc7ae8f,0xb0ada4,[0,2,3],3,4.32],
      [10,0,0xd1c1a4,white,[0,3,4,6,7],0,3.18]
    ]){
      const p=plan(id,part), h=id===6?6.84:8.79;
      poly(p,2.99,level,0x957e6d);
      poly(p,level,h,wall,0,roof);
      edges(p,(a,b,i)=>{
        border(a,b,h-.55,h-.29,.225,cream);
        border(a,b,h-.28,h+.15,.35,linen);
        border(a,b,h+.16,h+.237,.37,white);
        if(faces.includes(i))facade(a,b,id===9&&part===1&&i===0?terrace:level,h,verdigris,true,i===main||i===0||i===4,id===10&&[3,4,7].includes(i)||id===9&&part===1&&i===10);
      });
    }
    // Semicircular skylight on the pavilion, light wells and rooftop compressors.
    cyl(-86.67,9.04,-106.91,4.8,4.91,.66,stone,20);
    cyl(-86.67,9.49,-106.91,4.41,4.59,.42,ice,20);
    for(let i=0;i<6;i++)box(-86.67,9.751,-106.91,9.24,.133,.137,cream,i*Math.PI/6);
    cyl(-86.67,9.88,-106.91,1.02,1.04,.24,cream,12);
    for(let i=0;i<4;i++)plant(-104.7,-119.57+3.61*i,8.79,2.66);
    for(let i=0;i<3;i++)plant(-57.25-i*3.21,-128.06,8.79,2.41);
    skylight(-67.48,-137.26,8.79,7.3,3.21);
    skylight(-97.1,-104.71,8.79,6.23,2.88);
    skylight(-64.28,-205.34,8.79,8.04,5.27);
    plant(-70.61,-211.48,8.79,2.23);
    for(let j=0;j<3;j++)box(-96.91,8.836,-120.28+j*3.06,5.79,.12,1.17,linen);
    for(let j=0;j<4;j++)box(-64.27,8.834,-154.98+j*2.01,16.89,.122,.129,stone);
  }

  function outbuildings(){
    for(const {id,part,poly:[ring],h,center,kind,hidden} of buildings){
      if(kind!=='building'||hidden||![2,3,4,8,13].includes(id)||(id===2&&part!==4))continue;
      const p=ring.map(local), [x,z]=local(center), iceCream=id===2&&part===4;
      const kiosk=iceCream||id===4&&part!==3, service=id===3||id===13, tent=id===8;
      const y=iceCream?4.15:3.132, roof=iceCream?7.09:3+h-(kiosk?1.08:tent?1.63:0.29);
      const end=ring.map((_,i)=>length(p[i],p[(i+1)%p.length]));
      const max=end.indexOf(Math.max(...end)), key=service?(part===2?1:2):max;
      const color=kiosk?0xbb9471:service?0xddd8ca:0xe1e0d9;
      const door=[0x367675,0x91553e,0x45616f,0x3c675c][(id+part)%4];
      poly(p,y-.27,roof,color,0,kiosk?copper:service&&part!==0?white:0xbabbb5);
      edges(p,(a,b,i)=>{
        border(a,b,y-.07,y+.32,.133,service?gray:stone);
        border(a,b,roof-.21,roof+.052,.243,tent?linen:kiosk?verdigris:cream);
        if(kiosk){
          const A=mix(a,b,.131),B=mix(a,b,.869);
          border(A,B,y+.92,roof-.43,.138,navy,10);
          border(A,B,y+.78,y+.936,.49,cream);
          bar(mix(a,b,.5),y+.93,mix(a,b,.5),roof-.35,.092,cream);
          if(i%2===1)light(...at(mix(a,b,.5),roof-.317),.125);
        }else if(tent){
          if(i===(part?2:0))return;
          const n=Math.ceil(end[i]/2.57);
          for(let j=0;j<n;j++) {
            const A=mix(a,b,(j+.051)/n),B=mix(a,b,(j+.939)/n);
            const entrance=i===3&&((j===1&&part===1)||!part);
            border(A,B,entrance?y:y+.91,roof-.46,.123,entrance?navy:0x748c91,j%4===1?10:0);
            border(A,B,roof-1.19,roof-1.11,.151,cream);
          }
        }else if(end[i]>2.36&&(i===key||end[i]>5.22||service)){
          if(id===3&&part===0&&i===0){
            for(let j=0;j<6;j++){
              const A=mix(a,b,(j+.079)/6),B=mix(a,b,(j+.91)/6);
              border(A,B,y,roof-.42,.11,door);
              border(A,B,y+1.83,y+2.32,.15,slate);
              for(let m=0;m<3;m++)border(A,B,y+.41+m*.57,y+.45+m*.57,.16,steel);
            }
          }else facade(a,b,y,roof,door,false,i===key);
          if(id===13)facade(a,b,y+4.21,roof,door);
        }
      });
      if(kiosk){
        const cap=p.map(a=>mix([x,z],a,1.14));
        edges(cap,(a,b)=>{
          tri(at(a,roof),at([x,z],roof+1.27),at(b,roof),iceCream?0xcc755d:copper);
          bar(a,roof,[x,z],roof+1.27,.05,verdigris);
          border(a,b,roof-.14,roof,.15,iceCream?brick:verdigris);
        });
        ball(x,roof+1.34,z,.114,.154,.114,bronze);
      }else if(tent){
        const ridgeA=mix(p[0],p[3],.5),ridgeB=mix(p[1],p[2],.5);
        for(const i of [0,3]){
          const a=p[i],b=p[i===0?1:2];
          for(let j=0;j<8;j++){
            const lo=j/8,hi=(j+1)/8;
            ground([at(mix(a,b,lo),roof),at(mix(a,b,hi),roof),at(mix(ridgeA,ridgeB,hi),roof+1.69),at(mix(ridgeA,ridgeB,lo),roof+1.69)],j%2?0x6b9985:0x6f9c8b);
            bar(mix(a,b,lo),roof,mix(ridgeA,ridgeB,lo),roof+1.69,.077,verdigris);
          }
        }
        tri(at(p[0],roof),at(p[3],roof),at(ridgeA,roof+1.69),linen);
        tri(at(p[2],roof),at(p[1],roof),at(ridgeB,roof+1.69),linen);
      }else if(service){
        if(part!==1)plant(x-1.79,z,roof,2.64);
        if(part===0){
          skylight(x+6,z,roof,5.11,2.85);
          for(const m of signs)cyl(x+m*10,roof+.64,z+1.68,.37,.46,1.28,steel,7);
        }
      }
    }
  }

  function gangway(a,b,d,hi,lo){
    const r=angle(a,b), v=[Math.sin(r),Math.cos(r)], L=length(a,b);
    const slab=k=>[at(plus(a,v,-d/2),hi+k),at(plus(b,v,-d/2),lo+k),at(plus(b,v,d/2),lo+k),at(plus(a,v,d/2),hi+k)];
    ground(slab(0),0xc0bdb4);
    ground(slab(-.19),ash);
    for(const s of signs){
      const A=plus(a,v,d*s/2),B=plus(b,v,d*s/2);
      rail(A,hi,B,lo,white,1.4,.067,3);
      front(A,B,hi-.2,lo-.2,hi+.08,lo+.08,steel);
    }
    for(let j=1,n=Math.ceil(L/.37);j<n;j++){
      const p=mix(a,b,j/n),y=hi+(lo-hi)*j/n+.02;
      bar(plus(p,v,-d/2),y,plus(p,v,d/2),y,.032,ash);
    }
  }
  // Piles with a separate tidal band, fenders and capped bollards.
  function pile(p,h,thick=.26,mooring=false){
    const [x,z]=p,top=mooring?h+.46:h-.36;
    cyl(x,(top-.94)/2,z,thick,thick*1.07,top+.94,0x5a4336,7);
    cyl(x,.17,z,thick*1.091,thick*1.12,1.17,0x343f39,7);
    if(mooring){
      cyl(x,h+.12,z,thick*1.14,thick*1.16,.34,slate,7);
      cyl(x,top,z,thick*1.15,thick*1.21,.146,linen,7);
    }
  }
  function underPier(a,b,h,width,interval,heavy=false){
    const r=angle(a,b), v=[Math.sin(r),Math.cos(r)],n=Math.ceil(length(a,b)/interval);
    for(let j=0;j<=n;j++){
      const p=mix(a,b,j/n);
      border(plus(p,v,width*.5+.26),plus(p,v,-width*.5-.26),h-.84,h-.47,.38,bronze);
      for(const side of signs){
        const q=plus(p,v,width*.5*side);
        pile(q,h,heavy?.39:.28);
        if(j)bar(plus(mix(a,b,(j-1)/n),v,width*.5*side),j%2?h-.73:.32,q,j%2?.32:h-.73,.127,teak);
      }
      if(heavy) pile(p,h,.36);
    }
  }
  function facePier(a,b,h,spacing=4.53,mooring=true){
    border(a,b,h-.615,h-.237,.318,0x635448);
    border(a,b,h-.236,h+.02,.24,teak);
    const n=Math.ceil(length(a,b)/spacing);
    if(mooring)for(let i=0;i<n;i++)pile(mix(a,b,i/n),h,.309,true);
  }
  function pierPlan(id){return g.liberty.piers.find(p=>p.id===id).poly[0].map(local)}
  function eastPier(){
    const p=pierPlan(6), y=3.09;
    poly(p,y-.612,y,0x7f7367,0,0xb7a28a);
    const [a,b,c,d,e,f,q,r]=p;
    const A=mix(a,b,.5),B=mix(c,r,.5);
    underPier(plus(A,[1,0],1.17),B,y,4.614,4.965);
    underPier(mix(d,e,.5),mix(q,f,.5),y,7.01,4.61);
    for(let j=1;j<139;j++)bar(mix(a,r,j/139),y+.018,mix(b,c,j/139),y+.018,.022,teak);
    for(let j=1;j<44;j++)bar(mix(d,q,j/44),y+.016,mix(e,f,j/44),y+.016,.023,teak);
    edges(p,(m,n,i)=>{
      if(!i)return;
      facePier(m,n,y,4.52,i!==1&&i!==7);
      if(i!==4)rail(m,y,n,y,slate,2.5,.055,2);
    });
    for(const j of [0,.25,.5,.75,1])lamp(mix(b,c,j),y,3.3);
    for(const pt of [e,f])lamp(pt,y,3.4);
    // Safety gate and vertical rubber fenders on the T head.
    for(const t of [0,.25,.5,.75,1]){
      const [x,z]=mix(e,f,t);
      box(x+.29,1.79,z,.51,3.21,.82,ink);
      box(x+.31,2.78,z,.54,.21,.85,0xe8bc54);
    }
    border(a,b,3.07,3.19,1.08,stone);
    for(const t of [.085,.31,.67,.9]){
      const [x,z]=mix(e,f,t);
      cyl(x-.68,y+.226,z,.149,.191,.438,ink,7);
      cyl(x-.68,y+.456,z,.291,.296,.114,ink,7);
    }
    for(let j=0;j<8;j++)bar(mix(a,b,j/7),y,mix(a,b,j/7),y+1.33,.069,ink);
    for(const h of [y+.49,y+1.26])bar(a,h,b,h,.082,ink);
  }

  function lookout(){
    // Short viewing platform at the interpretive boards opposite the museum.
    const base=[42.02,-182.14], out=[.8673,-.4978], along=[.4978,.8673];
    const pt=(u,v)=>plus(plus(base,along,u),out,v), y=3.196;
    const p=[pt(-7.9,-.83),pt(-7.9,2.31),pt(-4.77,5.37),pt(5.27,5.37),pt(8.02,2.31),pt(8.02,-.83)];
    poly(p,y-.479,y,0x998878,0,0xc9b39b);
    underPier(pt(-4.3,2.52),pt(4.76,2.52),y,4.4,4.1);
    edges(p,(a,b,i)=>{
      if(i===5)return;
      if(i===2){
        for(const [start,end] of [[0,.202],[.772,1]]){
          const m=mix(a,b,start),n=mix(a,b,end);
          facePier(m,n,y,3.52,false);
          rail(m,y,n,y,ink,2.21,.063,3);
        }
        return;
      }
      facePier(a,b,y,3.52,false);
      rail(a,y,b,y,ink,2.21,.063,3);
    });
    // The long wooden pier departs the sloped lip of the viewing platform.
    const [left,right]=[.202,.772].map(t=>mix(p[2],p[3],t));
    const u=[87.1,left[1]],v=[87.1,right[1]];
    const head=rect(89.42,-184.64,4.72,13.98);
    const floor=y+.008;
    poly([left,u,v,right],floor-.53,floor,teak,0,0xbda38b);
    poly(head,y-.51,y+.016,teak,0,0xb89d87);
    underPier([48.87,-184.64],[86.89,-184.64],floor,3.97,4.55);
    underPier([89.34,-190.98],[89.34,-178.29],floor,3.75,3.88);
    for(let i=1;i<78;i++)bar(mix(left,u,i/78),floor+.018,mix(right,v,i/78),floor+.018,.024,teak);
    for(let i=1;i<27;i++)bar(mix(head[0],head[3],i/27),floor+.028,mix(head[1],head[2],i/27),floor+.028,.024,teak);
    for(const [a,b] of [[left,u],[right,v],[head[0],u],[head[3],v],[head[0],head[1]],[head[2],head[3]],[head[1],head[2]]]){
      facePier(a,b,floor,4.4,length(a,b)<15);
      rail(a,floor,b,floor,ink,2.68,.058,2);
    }
    for(const t of [.24,.52,.8])lamp(mix(left,u,t),floor,3.31);
    for(const k of signs){
      const v=pt(k*5.98,1.47);
      pile(v,y,.29);
      lamp(v,y,3);
      const a=pt(k*2.4-1.42,3.61),b=pt(k*2.4+1.42,3.61);
      border(a,b,y+.433,y+.546,.57,wood);
      for(const t of [.12,.88]){const p=mix(a,b,t);bar(p,y,p,y+.46,.131,ink)}
    }
    for(let i=0;i<17;i++){
      const v=.15+.291*i,k=Math.max(0,v-2.31);
      bar(pt(-7.8+k,v),y+.02,pt(7.92-k*.94,v),y+.02,.021,teak);
    }
    for(let i=0;i<5;i++)visitor(...pt(.43+random()*5.26,1.05+random()*1.5),y);
  }

  function ferryPier(){
    const y=3.127;
    const p=pierPlan(5),[a,b,c,d,e,f]=p;
    poly(p,y-.59,y,0x7f7367,11,0xb8a38b);
    // Apron and transverse timber joints, with a short sill across the sea wall.
    box(-118.63,3.157,-176.52,1.36,.101,15.18,stone);
    // Dark circular drainage mouths are set in the masonry beside the abutment.
    for(const z of [-188.15,-165.49]){
      beam([-118.48,1.38,z],[-119.07,1.38,z],.556,ash,12);
      for(let i=0;i<12;i++){
        const q=t=>[-119.08,1.38+.418*Math.cos(t*Math.PI/6),z+.418*Math.sin(t*Math.PI/6)];
        tri([-119.08,1.38,z],q(i+1),q(i),0x202b2d);
      }
    }
    underPier([-120,-176.43],[-181.47,-176.43],y,13.7,5.4,true);
    underPier([-178.85,-184.13],[-178.85,-207.18],y,13.35,4.8,true);
    for(let j=0;j<124;j++){
      const t=(j+.5)/124;
      bar(mix(a,[-186.45,-184.19],t),y+.014,mix(b,c,t),y+.014,.017,0x806752);
    }
    for(let j=0;j<42;j++){
      const t=(j+.5)/42;
      bar(mix(d,[-186.45,-184.19],t),y+.014,mix(e,f,t),y+.014,.017,0x806752);
    }
    edges(p,(q,r,i)=>{
      if(i===0)return;
      facePier(q,r,y,4.69);
      if(i>2)rail(q,y,r,y,ink,2.82,.06,3);
    });
    for(const [m,n] of [[-186.4,-153.3],[-150.62,-118.55]])rail([m,-168.95],y,[n,-168.95],y,ink,2.5,.058,3);
    for(const [m,n] of [[-208.36,-201.12],[-197.61,-178.96],[-175.54,-168.62]])rail([-186.3,m],y,[-186.3,n],y,ink,2.5,.06,3);
    // Embarkation gangway from the covered waiting area down to the stern.
    gangway([-151.97,-169.09],[-151.97,-165.29],2.21,y+.08,2.073);
    for(const x of [-154.54,-146.97,-139.55,-132.13,-124.71]){
      box(x,1.7,-168.226,.76,3.327,.8,ink);
      box(x,2.968,-168.187,.796,.211,.846,0xd5aa5f);
      for(const z of [-168.92,-167.58])pile([x,z],y,.286,z< -168);
      bar([x,-168.11],3.3,[x,-170.45],.68,.151,bronze);
    }
    for(const z of [-199.37,-177.2]){
      const q=rect(-190.28,z,3.7,10.72);
      poly(q,1.065,1.89,slate,0,teak);
      gangway([-186.01,z],[-189.42,z],2.72,y+.097,1.941);
      for(const t of signs){
        const q=[-191.86,z+4.79*t];
        pile(q,2.22,.349,true);
        pile([-188.79,z+4.79*t],2.22,.289,true);
        rail([-191.88,z+t*5.12],1.89,[-188.69,z+t*5.12],1.89,steel,2.03);
      }
    }
    // Fenders and cast-iron fairleads along the open quay.
    for(let i=0;i<=5;i++){
      const z=-207.57+i*7.37;
      if(Math.abs(z+199)<2.51||Math.abs(z+177)<2.57)continue;
      box(-186.76,1.71,z,.66,3.01,.81,ink);
      cyl(-185.41,y+.23,z,.147,.185,.53,ink,7);
      cyl(-185.41,y+.52,z,.31,.34,.096,0xd7ab54,7);
    }
    // The terminal has a pale standing seam roof over open steel trusses.
    const x0=-157.02,x1=-119.42,mid=-176.46,half=7.269,high=10.11,low=7.765;
    const roof=(x,side,t)=>[x,high-(high-low)*t,mid+side*half*t];
    for(const side of signs){
      const z=mid+side*half;
      const a=[x0,z],b=[x1,z];
      ground([roof(x0,side,0),roof(x0,side,1),roof(x1,side,1),roof(x1,side,0)],side<0?0x88b5aa:0x86b8a9,13);
      border(a,b,low-.293,low+.018,.195,verdigris);
      bar(a,low-.184,b,low-.184,.103,steel,7);
      for(let j=0;j<=42;j++){
        const x=x0+(x1-x0)*j/42;
        bar([x,mid],high+.039,[x,z],low+.039,.055,0x69998e);
      }
      for(let j=0;j<=8;j++){
        const x=x0+.51+(x1-x0-1.02)*j/8;
        const q=[x,z-side*.64],r=[x,mid];
        box(x,(low+y)/2,q[1],.26,low-y,.26,0x3b5956);
        box(x,y+.381,q[1],.469,.763,.468,slate);
        bar(q,6.23,[x,q[1]-side*1.53],7.41,.118,verdigris);
        bar([x,z],low-.145,r,high-.18,.149,linen);
        bar(q,low-.429,r,low-.429,.115,steel);
        for(let j=0;j<4;j++){
          const p=mix(q,r,(j+.5)/4),h=low+.01+(high-low)*(j+.5)/4;
          bar(mix(q,r,j/4),low-.424,p,h,.065,steel);
          bar(mix(q,r,(j+1)/4),low-.424,p,h,.065,steel);
        }
        if(j%2===0){
          const pos=mix(q,r,.29);
          box(pos[0],low-.612,pos[1],.31,.218,1.442,white,0,8);
        }
      }
      // Wind baffles leave the railings and the terminal open at the ends.
      for(const x of [-145.28,-136.13,-126.95]){
        box(x,3.646,z-side*.66,4.28,1.036,.141,0x54716d);
        box(x,4.202,z-side*.66,4.33,.128,.185,linen);
        box(x,3.662,z-side*1.3,3.304,.156,.59,wood);
        for(const i of signs)box(x+i*1.32,3.386,z-side*1.3,.156,.49,.497,ink);
      }
    }
    box((x0+x1)*.5,high,mid,x1-x0+.38,.161,.32,0x729c90);
    // Gatehouse, ticket counters and queue barriers.
    const booth=plan(5);
    poly(booth,y,4.29,verdigris);
    poly(booth,4.29,6.11,glass,10);
    poly(booth,6.11,6.51,cream);
    edges(booth,(p,q)=>{
      bar(p,4.19,p,6.21,.097,white);
      tri(at(p,6.53),at([-183.09,-173.91],7.24),at(q,6.53),copper);
    });
    for(const z of [-179.59,-176.49,-173.39]){
      rail([-146.62,z],y,[-124.79,z],y,steel,2.8,.055,1);
      box(-122.719,3.778,z,.71,1.3,.46,slate);
      box(-122.719,4.469,z,.71,.154,.46,0xc0c6bc);
      box(-122.91,4.593,z,.24,.114,.277,verdigris,0,10);
    }
    for(const point of [[-172.34,-206.86],[-172.25,-195.58],[-172.23,-185.43],[-160.63,-183.82],[-162.33,-169.44],[-180.086,-169.43],[-185.63,-191.37],[-185.68,-205.74]])lamp(point,y,4.46);
    for(let i=0;i<52;i++){
      const z=mid+(i%4-1.5)*3.09+random()*1.41-.69;
      visitor(-165.48+random()*41,z,y+.024);
    }
    for(let i=0;i<23;i++)visitor(-180.67+random()*6.34,-204.7+random()*27.78,y+.024);
  }

  gallery();
  concessions();
  outbuildings();
  ferryPier();
  eastPier();
  lookout();
  transform();
}
