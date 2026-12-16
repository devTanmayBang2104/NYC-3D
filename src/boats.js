// Metres. Local +X to starboard, bow pointing toward -Z. Waterline Y = 0.
export function boats({ box, beam, cyl, ball, poly, tri }, kind) {
  const white = 0xfff8e9, pale = 0xe7ebeb, alloy = 0xacbec3, steel = 0x627683,
    navy = 0x153461, cobalt = 0x20639a, glass = 0x163044, dark = 0x142130,
    black = 0x181b20, amber = 0xffa029, orange = 0xfa8819, light = 0xffefa9;
  const sides = [-1, 1];
  const quad = (a,b,c,d,col,style=0) => {
    tri(a,b,c,col,style);
    tri(c,d,a,col,style);
  };
  // Rings of transverse stations, port and starboard laid out in order.
  const hull = (stations, off=0) => [
    ...stations.map(([z,w]) => [off+w,z]),
    ...stations.slice().reverse().map(([z,w]) => [off-w,z])
  ];
  function round(w,l,z=0,d=1) {
    return hull([[z-l,w-d],[z-l+d,w],[z+l-d,w],[z+l,w-d]]);
  }
  // A skin joining two rings. The deck may use an independent finish.
  function loft(a,b,low,high,col,deck,under) {
    const mid = p => p.reduce(([x,z],[u,v])=>[x+u/p.length,z+v/p.length],[0,0]);
    const [x,z]=mid(b), [u,v]=mid(a);
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length,
        A=[a[i][0],low,a[i][1]], B=[a[j][0],low,a[j][1]],
        C=[b[j][0],high,b[j][1]], D=[b[i][0],high,b[i][1]];
      quad(A,D,C,B,col);
      if(deck!==undefined) tri([x,high,z],C,D,deck);
      if(under!==undefined) tri([u,low,v],A,B,under);
    }
  }
  // Windows, hull stripes and lettering lie on vertical side panels.
  function panel(x,z,y,w,h,col,style=0) {
    const d=Math.sign(x)*w/2, r=h/2;
    quad([x,y-r,z-d],[x,y+r,z-d],[x,y+r,z+d],[x,y-r,z+d],col,style);
  }
  function edge(p,y,r,c,start=0,count=p.length) {
    for(let i=start;i<start+count;i++){
      const a=p[i%p.length],b=p[(i+1)%p.length];
      beam([a[0],y,a[1]],[b[0],y,b[1]],r,c,4);
    }
  }
  function marker(x,y,z) {
    ball(x,y,z,.16,.14,.16,x<0?0xff3834:0x57ffc3,x<0?9:8);
  }
  function ensign(y,z,w) {
    const pt=(u,t,s)=>[s*.006+w*.094*Math.sin(8*u),y-w*(.52*t+.025*u),z+w*u];
    for(const s of sides){
      function stripe(u,v,a,b,col){
        if(s===1)quad(pt(u,a,s),pt(v,a,s),pt(v,b,s),pt(u,b,s),col);
        else quad(pt(u,b,s),pt(v,b,s),pt(v,a,s),pt(u,a,s),col);
      }
      stripe(0,.4,0,4/7,navy);
      for(let i=0;i<7;i++) {
        const fill=i%2===0?0xbd302e:white;
        if (i>=4)stripe(0,.4,i/7,(i+1)/7,fill);
        stripe(.4,.7,i/7,(i+1)/7,fill);
        stripe(.7,1,i/7,(i+1)/7,fill);
      }
    }
  }
  function radar(y,z,s) {
    cyl(0,y+2.7*s,z,.10*s,.35*s,5.5*s,white,6);
    for(const [dy,w] of [[2,3.5],[4.2,2.6]]) {
      box(0,y+dy*s,z,w*s,.14*s,.58*s,alloy);
      box(0,y+(dy+.45)*s,z,1.7*s,.16*s,.26*s,white,.34);
    }
    ball(0,y+5.48*s,z,.22*s,.2*s,.22*s,light,8);
  }

  if(kind==='ferry') {
    // Double-ended Staten Island ferry, open embarkation decks at both ends.
    const base=hull([[-44.5,5],[-42,7],[-37,8.5],[-26,9.1],[26,9.1],[37,8.5],[42,7],[44.5,5]]);
    const rim=hull([[-47,7],[-45.2,8.9],[-40,10.2],[-31,10.6],[31,10.6],[40,10.2],[45.2,8.9],[47,7]]);
    loft(base,rim,-1.65,2.25,0x194573,steel);
    poly(rim,2.24,2.76,0x403636);
    poly(rim.map(([x,z])=>[x*.99,z*.995]),2.75,2.96,steel);
    const main=round(10.36,33,0,1.85);
    poly(main,2.78,12.64,amber);
    const upper=hull([[-44,6.8],[-42,9],[-34,10.42],[34,10.42],[42,9],[44,6.8]]);
    poly(upper,9.54,9.98,orange);
    poly(upper,12.62,13.12,amber);
    poly(upper,13.1,13.2,steel);
    poly(round(7.85,41.8,0,2),13.19,15.93,orange);
    poly(round(9.8,42,0,2.25),15.84,16.32,cobalt);
    poly(round(9.6,41.8,0,2.3),16.31,16.43,0x446178);

    for(const s of sides) {
      box(10.39*s,3.26,0,.24,.72,62,orange);
      // Passenger saloons, with window breaks at the stairwells.
      for(let i=-21;i<=21;i++) {
        const z=i*1.412;
        for(const y of [4.75,11.09]) {
          if(y<6 && Math.abs(i)===10)continue;
          panel(s*10.40,z,y,1.08,1.65,glass,(i+Math.round(y))%4===0?0:8);
          panel(s*10.44,z,y+.29,1.08,.11,steel);
        }
      }
      // High ventilator grilles.
      for(let i=-5;i<=5;i++) panel(s*10.44,s*7.19+i*.32,7.92,.2,1.82,steel);

      // Open promenade and solid orange end walls framing the side balconies.
      for(const t of sides) {
        box(0,14.53,t*31.8,19.47,2.68,10.5,amber);
        for(let k=0;k<6;k++)
          panel(9.78*s,t*(27.52+1.7*k),14.71,1.29,1.36,glass,k%3?8:0);
        box(s*9.78,13.63,t*31.8,.2,.88,10.53,orange);
      }
      for(let i=-11;i<=11;i++) {
        panel(s*7.92,2.25*i,14.58,1.76,1.52,glass,i%3?8:0);
        if(i%2===0) box(s*9.55,14.54,i*2.25,.18,2.77,.19,orange);
        box(s*9.63,13.7,i*2.25,.082,1.05,.082,amber);
      }
      for(const y of [13.54,14.21]) box(s*9.63,y,0,.11,.085,53,amber);

      // The distinctive large slanted sign, painted with thin polygon strokes.
      const glyph={
        S:['40100102133344463707'],t:['21263747','0343'],a:['03334447','4515061747'],
        e:['0545331304061747'],n:['0703','0413334447'],l:['10202637'],I:['0040','2027','0747'],
        s:['4313041535463707'],d:['4047','431304061747'],F:['400007','0343'],
        r:['0703','052343'],y:['03051646','43463818']
      };
      function lettering(str,origin){
        for(let i=0;i<str.length;i++)for(const path of glyph[str[i]]) {
          const pts=[];
          for(let n=0;n<path.length;n+=2) {
            const h=+path[n+1], u=+path[n];
            pts.push([origin+i*2.69+u*.47+.08*(7-h),9.34-h*.433]);
          }
          for(let k=1;k<pts.length;k++){
            const [a,b]=pts[k-1], [c,d]=pts[k];
            const len=Math.hypot(c-a,d-b);
            if(!len)continue;
            const dx=.166*(c-a)/len,dy=.166*(d-b)/len;
            const p=(z,y)=>[10.46*s,y,-s*z];
            quad(p(a-dx-dy,b-dy+dx),p(a-dx+dy,b-dy-dx),
              p(c+dx+dy,d+dy-dx),p(c+dx-dy,d+dy+dx),navy);
          }
        }
      }
      lettering('Staten',-26.1);
      lettering('Island',-4.75);
      lettering('Ferry',13.62);
    }
    for(const t of sides) {
      // Recesses behind the end gates and intermediate car decks.
      const cap=hull([[-6,7.35],[-4,9],[0,10.15],[6,10.16]]).map(([x,z])=>[x,t*(39-z)]);
      poly(cap,8.37,8.85,amber);
      box(0,9.17,t*36.5,16,.81,7,glass);
      for(const s of sides) {
        for(const z of [34.1,38.8,42.9]) {
          const x=s*(z>42?8.05:9.61);
          box(x,5.78,t*z,.36,5.8,.39,orange);
          box(x,10.85,t*z,.28,3.66,.33,amber);
        }
        for(const [y,z,w] of [[3.53,38.25,10.1],[9.18,38.25,10.1],[10.4,38.25,10.1]]) {
          box(s*9.68,y,t*z,.18,.33,w,amber);
        }
        for(const z of [24,31,39]) box(s*7.2,16.89,t*z,.12,1.1,.12,amber);
        box(s*7.2,17.45,t*31.5,.11,.12,16,amber);
        box(s*7.18,16.73,t*31.5,.21,.61,16,orange);
      }
      for(const x of [-6,6])box(x,5.76,44.5*t,.4,5.63,.4,amber);
      for(let i=-3;i<=3;i++)box(2.12*i,3.55,46.49*t,.1,1.27,.12,amber);
      for(const y of [3.69,4.18])box(0,y,46.49*t,13,.13,.14,amber);
      box(0,9.26,43.3*t,15.4,.96,.22,amber);
      for(let i=-3;i<=3;i++)box(2.12*i,10.96,42.53*t,.23,3.36,.3,amber);
      box(0,10.27,42.53*t,13.5,.6,.3,orange);
      for(let i=-3;i<=3;i++)box(1.7*i,14.58,41.88*t,1.31,1.5,.13,glass,0,i%2===0?8:0);
      // Twin pilot houses, forward sloping glazing, radar and position lights.
      const z=31*t;
      poly(round(6,4.1,z,1.6),16.42,17.92,white);
      loft(round(6.01,4.12,z,1.6),round(6.66,4.75,z,1.9),17.91,19.43,glass,white);
      for(const s of sides) {
        for(const x of [-4.3,-2.15,0,2.15,4.3])
          beam([x,17.87,z+s*4.15],[x,19.46,z+s*4.86],.085,white,4);
        for(const dz of [-2.55,0,2.55])
          beam([s*6.04,17.87,z+dz],[s*6.76,19.46,z+dz],.085,white,4);
        marker(s*6.53,18.28,z);
      }
      poly(round(6.92,5,z,1.92),19.41,19.72,white);
      poly(round(7.07,5.14,z,2.04),19.7,19.93,cobalt);
      radar(19.92,z-t*1.9,1.17);
      for(const x of [-3.6,3.6]){
        cyl(x,20.13,z,.42,.47,.57,alloy,6);
        ball(x,20.39,z,.245,.18,.245,light,8);
      }
    }
    // Vented machinery house and funnels on the boat deck.
    poly(round(6.73,18,0,2),16.42,18.73,amber);
    poly(round(6,11,0,1.6),18.72,20,orange);
    poly(round(5.45,6.5,0,1.8),19.98,22.71,navy);
    for(const s of sides) {
      for(const z of [-4.3,-1.55,1.55,4.3]) {
        cyl(2.25*s,22.98,z,.61,.7,.83,black,8);
        panel(s*5.49,z,21.55,1.51,.94,black);
      }
      box(6.94*s,17.63,0,.25,2.46,14.1,orange);
      for(let k=-3;k<=3;k++)panel(7.1*s,k*1.84,17.49,1.38,1.35,glass,k%3?8:0);
      for(const z of [-14,-10,10,14]){
        beam([7.8*s,17.1,z-1.6],[7.8*s,17.1,z+1.6],.57,pale,7);
      }
      cyl(0,21.63,10*s,.063,.1,4.13,alloy,4);
    }
    ensign(23.64,10,3.26);
    return;
  }

  if(kind==='cat') {
    // NYC Ferry catamaran. Twin knife bows and curved black window band.
    for(const s of sides) {
      const off=3.08*s;
      loft(hull([[-14.1,.12],[-11,.6],[-5,.77],[14.1,.73]],off),
           hull([[-15,.21],[-12,.81],[-6,1.09],[14.48,.97]],off),
           -1.15,1.81,navy,navy);
      panel(4.155*s,3.7,.55,18,.14,pale);
    }
    box(0,1.73,0,8.46,.35,29.8,black);
    box(0,1.96,0,8.29,.15,29.53,alloy);
    poly(round(3.91,10.77,.87,.96),2.02,4.89,white);
    poly(round(4,11.82,1.03,.86),4.85,5.2,white);
    box(0,5.22,1.08,7.74,.09,23.14,steel);
    for(const s of sides) {
      // Sculpted gunwale and cabin side glass.
      const x=4.018*s;
      const side=(a,b,c,d,col,style=0,dx=0)=>{
        const p=([z,y])=>[x+s*dx,y,z];
        if(s===1) quad(p(a),p(b),p(c),p(d),col,style);
        else quad(p(d),p(c),p(b),p(a),col,style);
      };
      side([-14.35,2],[-13.43,3.3],[-6.6,5.67],[-6.6,2],white);
      side([-6.6,2],[-6.6,5.67],[10.98,5.67],[12.22,2],white);
      side([-10.81,3.42],[-6.7,4.56],[-6.7,2.79],[-9.31,3.02],glass,0,.04);
      side([-6.7,2.79],[-6.7,4.56],[-2.3,4.9],[-2.3,2.57],glass,8,.04);
      side([-2.3,2.57],[-2.3,4.9],[6,4.7],[5.83,2.67],glass,8,.04);
      side([5.83,2.67],[6,4.7],[9.25,4.06],[7.92,2.8],glass,0,.04);
      for(let i=-3;i<=3;i++)panel(4.108*s,2.14*i,3.695,.12,1.82,navy);
      side([8.4,5.28],[9.08,7.52],[10.21,7.52],[10.73,5.46],white,0,.045);
      for(let k=0;k<3;k++)panel(s*4.13,9.55,7.1-.18*k,.83,.093,0xc63f35);
      for(let i=0;i<12;i++) {
        const a=i*Math.PI/6, v=ang=>[4.09*s,3.58+.82*Math.cos(ang),10.16+.82*Math.sin(ang)];
        tri([4.09*s,3.58,10.16],v(a),v(a+s*Math.PI/6),0x148eb9);
      }
      panel(s*4.122,10.16,3.52,.88,.18,white);
      for(const z of [-8.97,-5,1,6,9.5,12.4])
        box(3.87*s,5.8,z,.07,1.18,.082,pale);
      box(3.87*s,6.34,1.72,.085,.08,21.52,white);
      box(3.76*s,2.6,-12.4,.1,1.13,.14,white);
      box(3.76*s,3.16,-12.4,.082,.09,4.4,white);
      beam([s*2.78,7.61,-3.94],[s*3.48,5.39,.63],.18,white,4);
      marker(s*4.09,5.29,-3.4);
      for(let i=0;i<6;i++)box(1.87*s,5.61,1.41+1.47*i,2.52,.74,.64,navy);
      for(const z of [-12.18,13.21])box(s*3.88,2.32,z,.22,.57,.43,black);
      for(let i=-2;i<=2;i++)box(i*1.15,3.42,s*10.77+.87,.94,1.48,.13,glass,0,i%2===0?8:0);
    }
    for(let i=-3;i<=3;i++) box(i*1.245,2.6,-14.46,.072,1.12,.08,pale);
    box(0,3.15,-14.46,7.65,.085,.1,white);
    box(0,6.36,12.36,7.64,.085,.1,white);
    box(0,5.66,-6.15,5.54,.93,4.1,white);
    loft(round(2.78,2.1,-6.1,.51),round(3.12,2.49,-6.1,.62),6.11,7.55,glass,white);
    for(let i=-2;i<=2;i++)beam([i*1.15,6.11,-8.22],[i*1.15,7.6,-8.67],.068,white,4);
    poly(round(3.25,2.66,-6.1,.62),7.54,7.75,white);
    radar(7.7,-5.41,.54);
    return;
  }

  if(kind==='tug') {
    // Harbor tractor tug. Wrap-around black fenders, high pilothouse, towing winch.
    const low=hull([[-9.7,1.82],[-7.6,3.91],[-4,4.12],[5,4.06],[8.7,3.94],[10.6,2.66]]);
    const top=hull([[-11,1.97],[-9.2,4.06],[-5,4.74],[5,4.74],[9.2,4.05],[11,2.8]]);
    loft(low,top,-1.6,2.46,0x202e3b,steel);
    poly(top,2.45,2.83,0xb03d32);
    poly(top.map(([x,z])=>[x*.96,z*.98]),2.81,2.93,steel);
    edge(top,2.17,.29,black);
    beam([-2.74,2.75,-11],[2.74,2.75,-11],.74,black,7);
    poly(round(3.5,4.78,-1.65,.84),2.92,5.68,0xb43b2e);
    poly(round(3.77,5,-1.65,.9),5.66,5.9,white);
    poly(round(2.65,2.81,-2.61,.92),5.9,7.16,white);
    loft(round(2.66,2.82,-2.61,.92),round(3.11,3.02,-2.61,1.01),7.15,8.99,glass,white);
    poly(round(3.26,3.13,-2.61,1.06),8.98,9.29,white);
    poly(round(3.19,3.05,-2.61,1.06),9.26,9.41,0xa6302a);
    for(const s of sides) {
      for(let k=0;k<4;k++){
        const z=-4.77+k*3.21;
        beam([s*4.56,1.46,z],[s*5.03,1.46,z],.85,black,8);
        beam([s*5.02,1.46,z],[s*5.06,1.46,z],.41,steel,7);
        panel(s*3.56,.95-1.94*k,4.57,1.21,1,glass,k%2?0:8);
      }
      for(let k=-2;k<=2;k++) {
        beam([k*.91,7.16,-2.61+s*2.85],[k,9,-2.61+s*3.09],.06,white,4);
        beam([s*2.69,7.16,-2.61+k*.91],[s*3.17,9,-2.61+k],.06,white,4);
      }
      marker(s*2.91,9.45,-3.5);
      beam([s*2.5,3.1,3.95],[s*2.5,8.69,5.05],.73,0xbf3529,8);
      const flue=z=>Array.from({length:10},(_,i)=>[s*2.5+.76*Math.cos(i*Math.PI/5),z+.76*Math.sin(i*Math.PI/5)]);
      loft(flue(4.99),flue(5.24),8.54,9.73,black,dark);
      box(s*3.78,6.66,-1.72,.074,.12,8.57,white);
      for(let k=-2;k<=2;k++)box(s*3.78,6.25,-1.72+2.14*k,.079,.9,.08,white);
      box(s*2.28,3.46,7.49,.38,1.06,2.26,amber);
      cyl(s*2.88,3.3,-8.21,.26,.22,.77,black,6);
    }
    for(let i=-1;i<=1;i++){
      box(i*1.54,4.58,-6.44,1.02,1.13,.12,glass,0,i===0?0:8);
      box(i*1.54,4.58,3.14,1.02,1.13,.12,glass);
    }
    beam([-2.15,3.73,7.48],[2.15,3.73,7.48],.85,0x594945,8);
    radar(9.41,-1.72,.97);
    ensign(13.14,-1.72,1.43);
    return;
  }

  if(kind==='sail') {
    // Coastal sloop with cambered, panelled mainsail and genoa.
    const shell=hull([[-6.18,.05],[-4.42,.96],[-2,1.69],[.26,1.95],[2.91,1.76],[5.91,1.35]]);
    const lower=shell.map(([x,z])=>[x*.71,z*.89]);
    loft(lower,shell,-1.04,.93,white,0xd7b58c);
    poly(shell,.895,1.01,navy);
    poly(shell.map(([x,z])=>[x*.965,z*.977]),1,1.055,white);
    poly(round(1.24,2.48,.03,.54),1.04,1.46,white);
    poly(round(1.19,2.43,.03,.51),1.45,1.65,navy);
    poly(round(1.2,2.43,.03,.56),1.64,1.75,pale);
    box(0,1.12,3.96,1.96,.16,2.64,0xbc9b75);
    for(const s of sides) {
      box(s*1.05,1.23,3.92,.41,.33,2.69,white);
      for(const z of [-1.48,1.47])box(s*.56,1.78,z,.57,.08,.69,glass);
      beam([0,13.62,-1.19],[s*1.73,1.07,-.13],.024,alloy,3);
      beam([0,14.92,-1.19],[s*.94,1.12,5.8],.021,alloy,3);
    }
    cyl(0,8.27,-1.19,.062,.112,13.98,pale,6);
    beam([0,14.27,-1.19],[0,1.03,-6.07],.025,alloy,4);
    beam([0,2.63,-1.19],[2.18,2.58,3.82],.097,navy,5);
    beam([-1.3,8.5,-1.19],[1.3,8.5,-1.19],.059,pale,4);
    for(const [x,z] of shell)box(x,1.37,z,.042,.68,.043,alloy);
    edge(shell,1.69,.024,alloy);
    ball(0,15.24,-1.19,.105,.1,.105,light,8);
    function sail(a,b,c,camber,main) {
      function v(u,t) {
        const p=a.map((x,i)=>(x*(1-u)+b[i]*u)*(1-t)+c[i]*t);
        p[0]+=camber*Math.sin(Math.PI*u)*(1-t);
        return p;
      }
      const rows=[0,.045,.28,.51,.74,.83,.87,.95,1];
      for(let i=0;i<rows.length-1;i++)for(let k=0;k<6;k++) {
        const u=k/6,r=(k+1)/6,t=rows[i],h=rows[i+1],
          A=v(u,t),B=v(u,h),C=v(r,h),D=v(r,t);
        const color=(main && i===5)?cobalt:(main && i===0)?navy:
          main?0xfffcec:0xeaf5f9;
        if(h<1){tri(A,B,C,color);tri(C,B,A,color)}
        tri(A,C,D,color);tri(D,C,A,color);
      }
    }
    sail([0,2.74,-1.1],[2.14,2.68,3.68],[0,14.87,-1.09],.87,true);
    sail([0,1.53,-5.8],[2.07,2.38,-.17],[0,14.13,-1.32],1.14,false);
  }
}
