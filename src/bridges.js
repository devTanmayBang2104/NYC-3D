// East River suspension bridges. Alignments from © OpenStreetMap contributors
// (OpenFreeMap), dimensions in metres. Local u follows the deck to Brooklyn.
export function bridges({box, beam, cyl, ball, tri, rand}) {
  const signs = [-1, 1], lamp = 0xffdda0, red = 0xf83b31;
  const road = 0x555a5f, stripe = 0xd8d4c5, coping = 0xd4c3a4;
  const bronze = 0x905c47, rust = 0x73483c, limestone = 0xbda48a;
  const granite = 0x947f6b, slate = 0x5d5b59, steel = 0x537b91, dark = 0x344f5f;
  const tint = 0x8cb4c7, stone = 0xc9c1ab;
  build(true, 1321.65,-363.35,1658.05,-11.65);
  build(false,1899.7,-536.55,2073.9,-122.1);

  function build(bk, x0,z0,x1,z1) {
    const X=(x0+x1)/2, Z=(z0+z1)/2, theta=Math.atan2(z1-z0,x1-x0);
    const ca=Math.cos(theta), sa=Math.sin(theta);
    const T=Math.hypot(z1-z0,x1-x0)/2, A=bk?526:448;
    const width=bk?14.45:17.7, metal=bk?bronze:steel;
    const begin=bk?-924:-993, end=bk?1060:1080;
    const pt=(u,y,v)=>[X+ca*u-sa*v,y,Z+sa*u+ca*v];
    const block=(u,y,v,w,h,d,c,style=0,rot=0)=>box(...pt(u,y,v),w,h,d,c,-theta-rot,style);
    const tube=(u,y,v,U,Y,V,r,c,n=4,s=0)=>beam(pt(u,y,v),pt(U,Y,V),r,c,n,s);
    const quad=(p,q,r,s,c)=>{ tri(p,q,r,c); tri(p,r,s,c); };
    const level=u=>{
      const v=Math.abs(u);
      const deckTop=bk?44.6:44.1, edge=bk?40.4:40.9, anchor=bk?27:31.4;
      if(v<=T) return deckTop-(deckTop-edge)*(v/T)**2;
      if(v<=A) return edge+(anchor-edge)*(v-T)/(A-T);
      return anchor+(3.25-anchor)*(v-A)/((u<0?-begin:end)-A);
    };
    // Manhattan abutment tangents, and curved viaduct into Adams Street.
    const center=u=>bk ? (u<789?0:u<887?-(u-789)*.09:
      u<975 ? -8.82-(u-887)*.09+(u-887)**2*.0055 :
      25.85+(u-975)*1.08) : -u*.003;
    const tangent=u=>Math.atan((center(u+2)-center(u-2))/4);
    function lane(u,y,v) {
      const r=tangent(u);
      return pt(u-v*Math.sin(r),level(u)+y,center(u)+v*Math.cos(r));
    }
    // Sloping rectangular section, without internal end caps.
    const upperHeight=bk?2.68:6.45;
    const rise=u=>upperHeight*Math.min(1,Math.max(0,Math.min(u-begin,end-u)/(bk?68:174)));
    function strip(u,w,v,d,y,h,c,side=c,upper=false) {
      const y0=upper?y+rise(u)-upperHeight:y, y1=upper?y+rise(w)-upperHeight:y;
      const left=v-d*.5,right=v+d*.5;
      const p=lane(u,y0,left),q=lane(u,y0,right),r=lane(w,y1,right),s=lane(w,y1,left);
      quad(p,q,r,s,c);
      if(h>0) {
        const a=lane(u,y0-h,left),b=lane(u,y0-h,right),j=lane(w,y1-h,right),k=lane(w,y1-h,left);
        quad(a,p,s,k,side); quad(q,b,j,r,side); quad(b,a,k,j,side);
        if(u===begin)quad(a,b,q,p,side);
        if(w===end)quad(k,s,r,j,side);
      }
    }

    // Roadways, upper promenade and double deck. Taper upper level into approaches.
    const breakpoints=[begin,begin+(bk?68:174),-A,-T,-T*.75,-T*.5,-T*.25,0,T*.25,T*.5,T*.75,T,A,
      ...(bk?[789,887,900,915,930,945,960,975]:[800]),end-(bk?68:174),end];
    for(let i=1;i<breakpoints.length;i++) {
      const a=breakpoints[i-1], b=breakpoints[i];
      strip(a,b,0,width*2,0,2,road,bk?rust:dark);
      for(const s of signs) {
        strip(a,b,s*(width-.3),.65,1.04,2.9,bk?0xa07960:tint,metal);
        strip(a,b,s*(width-1.25),.18,.04,0,stripe);
      }
      if(bk) {
        strip(a,b,0,4,2.68,.87,0xbf986d,rust,true);
        for(const s of signs) strip(a,b,s*1.98,.25,3.66,1.08,bronze,bronze,true);
      } else {
        strip(a,b,0,.45,.63,.73,stone);
        for(const s of signs) {
          // Upper carriageways, and rail / approach girders on the lower deck.
          strip(a,b,s*10.35,8.3,6.45,1.2,road,dark,true);
          for(const d of [6.1,14.6]) strip(a,b,s*d,.47,7.15,1.94,tint,steel,true);
          if(a>=begin+174&&b<=end-174)for(const d of [8.4,9.98,11.44,13.02]) strip(a,b,s*d,.19,.18,.2,0x999999,dark);
        }
      }
    }
    for(const s of signs) {
      // Warren trusses flank the suspended section.
      const num=bk?132:122, h=bk?3.05:6.44, V=s*(width-.4);
      for(let j=0;j<num;j++) {
        const u=A*(2*j/num-1), w=A*(2*(j+1)/num-1);
        beam(lane(u,j%2?h:-1.65,V),lane(w,j%2?-1.65:h,V),bk?.33:.47,metal,4);
        if(j%2===0) beam(lane(u,h,V),lane(w+(w-u),h,V),bk?.41:.55,bk?bronze:tint,4);
      }
      // Viaduct piers and tiered masonry anchorage.
      const E=s<0?-begin:end, J=bk?17:13;
      for(let j=0;j<J;j++){
        const u=s*(A+35+(E-A-43)*j/J), h=level(u)-2.65;
        if(h<3.6) continue;
        if(bk) {
          block(u,h*.5,center(u),6.3,h,27.4,granite,0,tangent(u));
          block(u,h-.42,center(u),8,1.7,28.2,limestone,0,tangent(u));
        } else {
          for(const hand of signs) {
            block(u,h*.5,center(u)+hand*10.8,3.6,h,3.6,steel);
            if(h>10) tube(u,3.2,center(u)+hand*10.8,u,h,center(u)-hand*10.8,.49,dark);
          }
          block(u,h-.54,center(u),4.4,2.4,33,steel);
        }
      }
      const H=level(A)-2;
      block(s*(A+18),H*.47,0,48,H*.94,bk?32:43,bk?granite:stone);
      block(s*(A+18),H*.94,0,50,H*.12,bk?33:44,bk?coping:0xb0a796);
      for(const hand of signs){
        const v=hand*(bk?14.35:20.45);
        for(const n of [-1,1]) {
          block(s*(A+18)+n*18,H*.53,v,9,H*1.06,6,bk?limestone:stone);
          block(s*(A+18)+n*18,H*1.06,v,9.8,1.15,6.9,bk?coping:0xbab19d);
        }
      }
      if(bk) brooklynTower(s*T);
      else manhattanTower(s*T);
    }

    // Substructure of the upper deck and approaches, pedestrian path supports.
    for(let u=begin+9;u<end-6;u+=bk?18:15) {
      const h=rise(u), a=tangent(u), v=center(u);
      if(h<.56) continue;
      if(bk) block(u,level(u)+h*.4,v,1.2,h*.85,3.8,rust,0,a);
      else for(const s of signs) {
        for(const z of [6.18,14.48])block(u,level(u)+h*.43,v+s*z,1,h*.9,.78,dark);
        if(u-15>=begin && (u<-A||u>A)) {
          beam(lane(u-15,0,s*14.6),lane(u,h-.39,s*14.6),.49,steel,4);
          beam(lane(u-15,rise(u-15)-.35,s*14.6),lane(u,0,s*14.6),.49,steel,4);
        }
      }
    }
    // Four parabolic main cables, vertical suspenders and Brooklyn's radiating stays.
    const peak=bk?81.6:100.4, mid=bk?49.9:54.6, last=bk?31.1:39.5;
    for(const side of signs) for(const outer of [true,false]) {
      const v=side*(bk?(outer?14:2.15):(outer?15.1:6.05));
      const high=u=>{
        const f=(Math.abs(u)-T)/(A-T);
        return f<0?mid+(peak-mid)*(u/T)**2:last+(peak-last)*(1-f)*(1-.55*f);
      };
      for(const [a,b,N] of [[-A,-T,18],[-T,T,32],[T,A,18]]){
        for(let i=0;i<N;i++){
          const u=a+(b-a)*i/N, w=a+(b-a)*(i+1)/N;
          const y=high(u), Y=high(w);
          tube(u,y,v,w,Y,v,outer?.84:.65,bk?0xc9b195:0x9fbac5,5);
          if(i>0) tube(u,y,v,u,level(u)+(bk?1.1:5.8),v,.218,bk?0x9d8574:0x8ba5af);
          if(outer && i%2===0) ball(...pt(u,y+.44,v),.93,.93,.93,lamp,8);
        }
      }
      for(const sideT of signs) {
        tube(sideT*A,last,v,sideT*(A+13),level(A)-1,v,.82,bk?slate:dark);
        if(bk) for(const dir of signs) for(let i=1;i<=8;i++){
          const a=sideT*T, b=a+dir*(10+i*15);
          tube(a,peak-2,v,b,level(b)+2.65,v,.181,0xbeab94);
        }
      }
    }

    // Markings, cars and a line of lamps. Distinct car silhouettes in both directions.
    const paints=[0xbab8af,0xe4dccc,0xe5a333,0xf7f2e2,0x2e3744,0xb34e3f,0x50616e,0xe0ded2];
    for(let u=begin+18;u<end-12;u+=27) {
      const r=tangent(u), c=center(u);
      for(const s of signs) {
        const V=s*(bk?7.86:10.2);
        strip(u,u+6,V,.22,bk?.12:6.57,0,stripe,stripe,!bk);
        if(!bk) block(u,level(u)+rise(u)+1.17,c+s*14.5,.74,1.19,.74,lamp,8);
        if(rand()<.61) {
          const U=u+rand()*7,v=V+2.06*(rand()>.5?1:-1),H=bk?.06:rise(U)+.06;
          const carColor=paints[Math.floor(rand()*paints.length)];
          box(...lane(U,H+.68,v),4.74,1.26,1.95,carColor,-theta-r);
          box(...lane(U-s*.32,H+1.53,v),2.66,.63,1.75,0x43505b,-theta-r);
          box(...lane(U+s*2.36,H+.78,v),.16,.38,1.75,lamp,-theta-r,8);
        }
      }
      if(bk) {
        block(u,level(u)+rise(u)+2.04,c,.25,5.3,.25,rust);
        block(u,level(u)+rise(u)+4.82,c,1.08,1.39,1.08,lamp,8);
      }
    }
    if(!bk) entrance();

    // A bridge-facing masonry arch. Extrude a rising springline to a common lintel.
    function arch(u,v,depth,top,c,profile) {
      for(let i=1;i<profile.length;i++) {
        const [z,h]=profile[i-1], [Z,H]=profile[i];
        const a=u-depth*.5,b=u+depth*.5;
        const p=pt(a,h,v+z),q=pt(b,h,v+z),r=pt(b,H,v+Z),s=pt(a,H,v+Z);
        quad(p,q,r,s,c);
        quad(p,s,pt(a,top,v+Z),pt(a,top,v+z),c);
        quad(r,q,pt(b,top,v+z),pt(b,top,v+Z),c);
      }
    }
    function brooklynTower(u) {
      // Tiered granite base, tall piers, Gothic paired openings.
      block(u,2.46,0,18.85,6.1,43.65,slate);
      block(u,6,0,18.13,1.78,42,granite);
      block(u,21.95,0,8.65,31.75,40.1,0xa88f76);
      for(const v of [-15.5,0,15.5]) {
        const d=v===0?5.4:4.8;
        block(u,22.4,v,16.62,31.87,d+1.31,granite);
        block(u,39,v,16.41,1.88,d+1.75,limestone);
        block(u,58.24,v,14.88,36.87,d,limestone);
        block(u,76.82,v,15.71,1.91,d+.8,coping);
        for(const s of signs) {
          block(u+s*7.45,59.07,v,1.11,38.51,d-.77,0xa89076);
          block(u+s*7.47,78.37,v,1.38,.89,d-.44,coping);
        }
      }
      for(const h of [7.73,19.6,32.55]){
        block(u,h,0,8.94,.46,40.61,limestone);
        for(const v of [-15.5,0,15.5])block(u,h,v,16.98,.47,v===0?7:6.4,limestone);
      }
      block(u,38.51,0,11.8,2.62,39.31,limestone);
      block(u,39.74,0,12.28,.49,39.9,coping);
      const profile=[[-5.2,60.6],[-4.86,63.7],[-3.86,67],[-2.17,70.1],[0,72.6],[2.17,70.1],[3.86,67],[4.86,63.7],[5.2,60.6]];
      for(const side of signs){
        const v=side*7.9;
        arch(u,v,9.65,76.45,0xb3997e,profile);
        for(const dir of signs){
          const a=u+dir*4.89;
          for(let j=1;j<profile.length;j++){
            const [z,h]=profile[j-1], [Z,H]=profile[j];
            tube(a,h,v+z,a,H,v+Z,.61,j%2?coping:0xc6af91,5);
          }
          for(const e of signs) block(a,50.25,v+e*5.22,.86,20.73,.92,0xcab291);
          block(a,73.2,v,1.55,2.16,1.57,coping);
        }
      }
      block(u,77.8,0,12.65,3.37,35.9,limestone);
      block(u,79.82,0,13.22,1.12,36.52,granite);
      block(u,80.78,0,13.73,.89,36.98,coping);
      for(const v of [-14,-2.3,2.3,14]){
        block(u,81.55,v,8.55,1.11,3.05,slate);
        block(u,82.34,v,5.36,1.16,2.53,0x7b6554);
      }
      for(const s of signs)block(u,83.47,14*s,1.04,1.21,1.04,red,9);
      // Flagstaff and ensign.
      tube(u,81,0,u,95.45,0,.2,0xe8e3d7,6);
      for(let i=0;i<7;i++)block(u+2.85,94.91-i*.44,0,5.7,.44,.115,i%2?0xf3ead8:0xbd413d);
      block(u+1.14,94.28,0,2.28,1.74,.16,0x33456b);
    }
    function manhattanTower(u) {
      block(u,2.24,0,16.22,5.8,46.8,slate);
      block(u,6.71,0,14.72,3.41,45,0x8e8675);
      block(u,8.37,0,15.45,.88,45.48,stone);
      for(const side of signs){
        const v=side*14.78;
        for(const f of signs){
          block(u+f*2.92,54.14,v,1.91,91.4,3.94,steel);
          for(const z of signs)block(u+f*2.92,54.14,v+z*1.99,2.32,91.4,.36,0x719aad);
          for(let i=0;i<10;i++){
            const h=9.1+i*8.94;
            tube(u+f*2.8,h,v,u-f*2.8,h+8.95,v,.67,steel);
          }
        }
        block(u,10.11,v,9.86,2.93,6.11,0x657982);
        block(u,95.44,v,8.28,1.69,5.55,tint);
        for(const h of [35,41,64,80,89])block(u,h,v,8.5,1.53,4.41,steel);
        for(const d of [6.25,14.78]) {
          block(u,99.85,side*d,8.91,3.92,4.24,steel);
          block(u,102.13,side*d,9.45,.78,4.92,tint);
          if(d===14.78)block(u,103.1,side*d,1.21,1.25,1.21,red,9);
        }
      }
      for(const h of [12,35,63,79,95,98])block(u,h,0,6.7,h===95?2.5:1.25,29.65,steel);
      for(const a of signs){
        for(const [h,H] of [[12,35],[63,79],[79,95]]) {
          for(const s of signs)tube(u+2.72*a,h,14*s,u+2.72*a,H,-14*s,.88,steel);
        }
        for(const y of [36.4,64.1,80.1,96.55])block(u+3.28*a,y,0,.39,.67,30.56,tint);
        // Curved portal over the upper roadway.
        for(let j=0;j<16;j++) {
          const v=(j-8)*1.73,w=v+1.73, archY=v=>62.79-8*(v/13.84)**2;
          tube(u+2.8*a,archY(v),v,u+2.8*a,archY(w),w,.75,steel);
          if(Math.abs(v)>3)tube(u+2.8*a,archY(v),v,u+2.8*a,63,v,.42,tint);
        }
      }
    }
    function entrance(){
      // Triumphal arch and curved colonnade on the Manhattan approach.
      const u=-1006.5,v=3.1, opening=6.31;
      const profile=Array.from({length:17},(_,i)=>[-opening*Math.cos(Math.PI*i/16),12.46+opening*Math.sin(Math.PI*i/16)]);
      arch(u,v,8,20.14,stone,profile);
      block(u,20.66,v,10.25,1.19,23.16,0xded7be);
      block(u,22.47,v,9.34,2.83,22.47,stone);
      block(u,24.13,v,9.87,.56,23.31,0xe4dfce);
      for(const s of signs){
        block(u,11.25,v+s*8.74,8.2,17.73,4.92,stone);
        for(const i of [7.49,10.18])cyl(...pt(u-4.21,11.66,v+s*i),.78,.88,16.85,0xd8d2bd,8);
        let last;
        for(let i=0;i<15;i++){
          const a=i/14*Math.PI*.5,x=u-32+31.15*Math.cos(a),z=v+s*(9.44+16.16*Math.sin(a));
          cyl(...pt(x,9.42,z),.73,.92,13.31,stone,7);
          if(last) {
            const [X,Z]=last,l=Math.hypot(x-X,z-Z),r=Math.atan2(z-Z,x-X);
            block((X+x)/2,15.95,(Z+z)/2,l+.48,2.22,3.35,stone,0,r);
            block((X+x)/2,4.18,(Z+z)/2,l+.48,2.46,4.18,0xa49982,0,r);
          }
          last=[x,z];
        }
      }
    }
  }
}
