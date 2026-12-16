// Standalone, metre-scale glTF 2.0 export of the same generated scene as the viewer.
import {credit as libertyCredit} from './liberty.js';
import {views} from './poses.js';
import {build} from './city.js';
import {writeFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';

const destination=process.argv[2]||fileURLToPath(new URL('../output/Lower-Manhattan.glb',import.meta.url));
const parts=[];
const {lights}=build(o=>parts.push(o));
const credit='NYC Office of Technology and Innovation (NYC OTI), NYC Open Data, Building Footprints. © OpenStreetMap contributors via OpenFreeMap, ODbL 1.0. https://www.openstreetmap.org/copyright. '+libertyCredit+' Elevation adapted from Mapzen terrain tiles (USGS).';
const j={
  asset:{version:'2.0',generator:'NYC 3D • Manhattan and New York Harbor',copyright:credit},
  scene:0,scenes:[{name:'Manhattan, Central Park and Liberty Island',nodes:[],extras:{
    source:credit,latitude:40.704,longitude:-74.014,axes:'+X east, +Y up, −Z north',units:'metres'
  }}],
  nodes:[],meshes:[],accessors:[],bufferViews:[],buffers:[],materials:[],textures:[],images:[],cameras:[],
  samplers:[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}]
};
const variants=['Day','Noon','Night'];
j.extensionsUsed=['KHR_materials_variants'];
j.extensions={KHR_materials_variants:{variants:variants.map(name=>({name}))}};
let length=0,bytes=[],vertices=0,triangles=0;
const listItem=(a,v)=>a.push(v)-1;
const sceneNode=node=>{const id=listItem(j.nodes,node);j.scenes[0].nodes.push(id);return id};
const pad=n=>(-n)&3;
function view(array,info={}){
  const b=Buffer.from(array.buffer,array.byteOffset,array.byteLength);
  const ix=listItem(j.bufferViews,{buffer:0,byteOffset:length,byteLength:b.length,...info});
  bytes.push(b);length+=b.length;
  if(pad(length)){const fill=pad(length);bytes.push(Buffer.alloc(fill));length+=fill}
  return ix;
}
const attribute=(bufferView,type,count,componentType=5126,extras={})=> listItem(j.accessors,{bufferView,componentType,count,type,...extras});
function camera(name,position,yaw,pitch,deg){
  const perspective={yfov:deg*Math.PI/180,znear:1.25,zfar:37000};
  const id=listItem(j.cameras,{name,type:'perspective',perspective});
  const a=Math.cos(-yaw/2),b=Math.sin(-yaw/2),c=Math.cos(-pitch/2),d=Math.sin(-pitch/2);
  sceneNode({name,camera:id,translation:position,rotation:[a*d,b*c,-b*d,a*c]});
}
camera('01   New York Harbor',[-760,506,476],.836,.36,51.75);
function look(name,xyz,at,deg){
  const [x,y,z]=at.map((v,i)=>v-xyz[i]);camera(name,xyz,Math.atan2(x,-z),Math.atan2(-y,Math.hypot(x,z)),deg);
}
look('02   The Battery',[-216,261,848],[14,55,125],47);
look('03   One World Trade Center',[-626,289,-551],[70,251,-1001],45);
look('04   East River',[1260,278,-80],[1140,53,-825],53);
look('05   Financial District',[298,2170,-527],[298,0,-529],52);

views.slice(5).forEach(({x,y,z,radius,bearing,pitch,lens},i)=>{
  const q=radius*Math.cos(pitch);
  camera(['06   Liberty Island','07   Statue of Liberty','08   Harbor skyline','09   Central Park','10   Central Park overhead','11   Bethesda Terrace','12   Midtown'][i],
   [x-q*Math.sin(bearing),y+radius*Math.sin(pitch),z+q*Math.cos(bearing)],bearing,pitch,Math.atan(.483*lens)*360/Math.PI);
});
// Small lossless tiled maps, encoded here to keep the GLB self-contained.
const crcTable=Array.from({length:256},(_,v)=>{
  for(let i=0;i<8;i++)v=v&1?0xedb88320^(v>>>1):v>>>1;
  return v>>>0;
});
function chunk(title,contents){
  const out=Buffer.alloc(contents.length+12);
  out.writeUInt32BE(contents.length);out.write(title,4);contents.copy(out,8);
  let crc=0xffffffff;
  for(let k=4;k<out.length-4;k++)crc=crcTable[(crc^out[k])&255]^(crc>>>8);
  out.writeUInt32BE((~crc)>>>0,out.length-4);return out;
}
function png(p,w,h){
  const channels=p.length/(w*h);
  const header=Buffer.alloc(13);
  header.writeUInt32BE(w);header.writeUInt32BE(h,4);header[8]=8;header[9]=channels===4?6:2;
  const lines=Buffer.alloc((channels*w+1)*h);
  for(let y=0;y<h;y++){
    const i=y*(channels*w+1);lines[i]=1; // Sub filter
    for(let x=0;x<channels*w;x++) lines[i+x+1]=p[channels*w*y+x]-(x<channels?0:p[channels*w*y+x-channels]);
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('IDAT',deflateSync(lines,{level:8})),chunk('IEND',Buffer.alloc(0))]);
}
function texture(name,p,w,h) {
  const source=listItem(j.images,{name,bufferView:view(png(p,w,h)),mimeType:'image/png'});
  const index=listItem(j.textures,{name,source,sampler:0});
  return {index};
}
const limit=x=>Math.min(1,Math.max(0,x));
const frac=x=>x-Math.floor(x);
function hash(x,y,i=0) {
  let u=Math.imul(x,0x24152431)^Math.imul(y,0x789cde3f)^Math.imul(i,0x9505c233);
  u=Math.imul(u^(u>>>15),0x7feb352d);u=Math.imul(u^(u>>>12),0x846ca68b);
  return ((u^(u>>>15))>>>0)/4294967296;
}
function noise(x,y,n,m,s=0) {
  const k=Math.floor(x),l=Math.floor(y),fx=x-k,fy=y-l,rx=fx*fx*(3-2*fx),ry=fy*fy*(3-2*fy);
  const h=(i,j)=>hash((k+i+n)%n,(l+j+m)%m,s);
  return (h(0,0)*(1-rx)+h(1,0)*rx)*(1-ry)+(h(0,1)*(1-rx)+h(1,1)*rx)*ry;
}
const styles=[
  ['Paint and masonry',.82,0],
  ['Limestone bays',.87,.02,3,3.6],['Curtain wall',.38,.37,1.7,3.93],
  ['Stone piers',.8,.06,2.88,3.86],['Ribbon windows',.57,.24,2.1,3.78],
  ['Mirror glass',.27,.46,1.52,4.08],['Brick façades',.91,.02,2.45,3.26],
  ['Metalwork',.45,.45],['Lanterns',.34,.05],['Beacons',.25,.12],['Steel accents',.41,.58],
  ['Rooftops',.84,0,28,28],['Autumn foliage',.95,0],['Esplanades',.9,0,48,48],
  ['Park lawns',.96,0,65,65],['Asphalt',.93,0,24,24],['Wake',.63,.08],['Tidal water',.31,.18,270,270],
  ['Streetlights',.9,0],['Signal lights',.9,0],['Trim',.83,0],
  ['Pedestal granite',.86,.02],['Patinated copper',.67,.13],['Gold leaf',.28,.66],
  ['Park lakes and reservoir',.31,.12],['Summer foliage',.92,0],['Central Park meadows',.94,0]
];
let halo;
function tiled(st){
  const [name,rough,metal,dx,dy]=styles[st];
  if(st===18||st===19){
    if(!halo){
      const n=64,p=new Uint8ClampedArray(n*n*4);
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const r=Math.hypot(i+.5-n/2,j+.5-n/2)*2/n;
        const alpha=1.24*Math.exp(-106*r*r)+.42*Math.pow(Math.max(0,1-r),3);
        p.set([255,255,255,alpha*255],4*(i+n*j));
      }
      halo=texture('Warm light falloff',p,n,n);
    }
    return {base:halo,w:1,h:1};
  }
  if(!dx)return;
  const facade=st>=1&&st<=6;
  const W=(st===17||facade)?512:256,H=W;
  const cols=facade?16:1,rows=facade?16:1;
  const base=new Uint8ClampedArray(W*H*3),mr=new Uint8ClampedArray(W*H*3),glow=new Uint8ClampedArray(W*H*3);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const u=(i+.5)/W,v=(j+.5)/H,p=(j*W+i)*3;
    const g=hash(i,j,st);
    let color,roughness=rough,metallic=metal;
    if(facade){
      const col=Math.floor(u*cols),row=Math.floor(v*rows),x=frac(u*cols),y=frac(v*rows);
      const a=Math.abs(x-.5),b=Math.abs(y-.5);
      const cell=hash(col,row,st+10),pane=hash(col,row,st+40),floor=hash(92,row,st);
      const sky=.54*noise(u*4,v*4,4,4,st)+.46*noise(u*8,v*8,8,8,st);
      let glass=false,mullion=false,tint;
      if(st===1||st===3||st===6){
        const [hw,hh]=st===1?[.284,.296]:st===3?[.318,.465]:[.244,.31];
        let edge=Math.max(a-hw,b-hh);
        const face=252+(g-.5)*5+(cell-.5)*4;
        tint=face;
        if(edge<.049)tint=y>.5&&b>hh?255:216;
        if(edge<.018)tint=166;
        if(edge<=0)tint=88;
        if(edge<-.018){
          glass=true;
          mullion=Math.abs(y-.398)<.017||(st===3&&(a<.021||b>.312));
          tint=69+cell*46+34*sky-(y<.5-hh+.11?27:0)+(pane>.79&&y<.57?33:0);
          if(mullion)tint=st===3?83:57;
          color=[tint*.74,tint*.94,tint*1.23];
        }
        if(!color)color=[tint,tint,tint*(tint<185?1:.994)];
      }else{
        glass=true;
        const spandrel=st===4?b>.302:(st===2&&b>.41);
        mullion=spandrel||b>.467||a>.463;
        const wtc=st===5;
        tint=(wtc?199:161)+sky*42+cell*(wtc?22:36)+floor*(wtc?14:27);
        if(st===4)tint=95+sky*34+cell*36;
        if(spandrel)tint=st===4?251:125;
        else if(b>.467)tint=wtc?119:88;
        else if(a>.463)tint=wtc?162:111;
        else if(pane>.81&&y<.63&&!wtc)tint+=44;
        color=st===4&&!spandrel?[tint*.8,tint*.97,tint*1.18]:[tint*.97,tint*.99,tint];
      }
      if(glass){
        roughness=mullion?.56:st===5?.22:.26+.08*cell;
        metallic=mullion?.29:st===5?.51:.35;
        const illuminated=hash(col,row,st+57)>(floor>.86?.42:st===6?.82:st===5?.79:.69);
        if(!mullion&&illuminated){
          const k=(.51+.46*cell)*(y>.79?.62:1);
          const light=pane<(st===5?.68:.28)?[176,213,255]:pane<.58?[255,190,108]:[255,232,170];
          for(let q=0;q<3;q++)glow[p+q]=light[q]*k;
        }
      }
    }else if(st===17){
      const broad=noise(u*13,v*13,13,13,98);
      const wave=noise(51*u+2*broad,185*v+4*broad,51,185,17);
      const short=noise(97*u+3*broad,248*v+wave,97,248,12);
      const k=.857+.07*broad+.095*wave+.07*short+.019*g+.10*Math.pow(wave,6);
      color=[33*k+10*wave,92*k+6*wave,107*k+9*wave];
    }else{
      const n1=noise(6*u,6*v,6,6,st),n2=noise(21*u,21*v,21,21,st);
      let gray=245+5*g+6*(n1-.5)+6*(n2-.5);
      if(st===14)gray=193+27*n1+25*n2+16*g;
      if(st===15)gray=239+11*n1+9*g;
      if(st===13&&(i%16===0||j%16===0))gray-=12;
      if(st===11&&((i+4)%32===0||j%16===0))gray-=12;
      color=[gray,gray,gray];
    }
    for(let q=0;q<3;q++)base[p+q]=color[q];
    mr[p]=255;mr[p+1]=roughness*255;mr[p+2]=metallic*255;
  }
  return {w:dx*cols,h:dy*rows,base:texture(name+' · surface',base,W,H),
    mr:facade?texture(name+' · roughness and metal',mr,W,H):null,
    glow:facade?texture(name+' · interiors',glow,W,H):null};
}
const tiles=new Map(),materials=new Map();
function materialSet(st){
  if(materials.has(st))return materials.get(st);
  const [label,rough,metal]=styles[st],map=tiled(st);
  if(map)tiles.set(st,map);
  const set=variants.map((season,i)=>{
    const night=i===2;
    const factor=night?(st===17?[.027,.064,.123,1]:[.043,.078,.164,1]):i===0?[1,.896,.741,1]:[.942,.984,1,1];
    const pbr={baseColorFactor:factor,roughnessFactor:rough,metallicFactor:metal};
    const mat={name:label+' · '+season,pbrMetallicRoughness:pbr,doubleSided:true};
    if(map)pbr.baseColorTexture=map.base;
    if(map?.mr){pbr.metallicRoughnessTexture=map.mr;pbr.roughnessFactor=1;pbr.metallicFactor=1}
    if(night&&map?.glow){mat.emissiveTexture=map.glow;mat.emissiveFactor=[1,.93,.84]}
    if(night&&st===21){pbr.baseColorFactor=[.7,.64,.53,1];mat.emissiveFactor=[.1,.088,.06]}
    if(night&&st===22){pbr.baseColorFactor=[.59,.81,.82,1];mat.emissiveFactor=[.038,.145,.146]}
    if(st===23)mat.emissiveFactor=night?[1,.53,.09]:[.36,.15,.014];
    if(night&&st===8)mat.emissiveFactor=[1,.64,.25];
    if(st===9)mat.emissiveFactor=night?[1,.021,.01]:[.34,.012,.003];
    if(night&&st===10)mat.emissiveFactor=[.13,.19,.24];
    if(night&&st===16)mat.emissiveFactor=[.013,.032,.044];
    if(st===18||st===19){
      mat.alphaMode='BLEND';
      pbr.baseColorFactor=[0,0,0,night?1:0];
      if(night)mat.emissiveFactor=st===18?[1,.58,.168]:[1,.047,.018];
    }
    return listItem(j.materials,mat);
  });
  materials.set(st,set);return set;
}
// A projected height field gives simple ambient shading at street level, and
// keeps the mirrored towers' upper floors lighter than the street canyons.
const gridSize=3072,grid=new Float32Array(gridSize*gridSize),step=1.75;
const gx=x=>(x-240)/step+gridSize/2,gz=z=>(z+700)/step+gridSize/2;
function collectHeights(o){
  const {p,i,n,c}=o;
  for(let h=0;h<i.length;h+=3){
    const A=i[h]*3,B=i[h+1]*3,C=i[h+2]*3;
    if(n[A+1]<64||p[A+1]<7||c[i[h]*4+3]===12)continue;
    const ax=gx(p[A]),az=gz(p[A+2]),bx=gx(p[B]),bz=gz(p[B+2]),cx=gx(p[C]),cz=gz(p[C+2]);
    const minX=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),maxX=Math.min(gridSize-1,Math.floor(Math.max(ax,bx,cx)));
    const minZ=Math.max(0,Math.ceil(Math.min(az,bz,cz))),maxZ=Math.min(gridSize-1,Math.floor(Math.max(az,bz,cz)));
    const det=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);
    if(Math.abs(det)<.01||minX>maxX||minZ>maxZ)continue;
    for(let z=minZ;z<=maxZ;z++)for(let x=minX;x<=maxX;x++){
      const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/det,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/det;
      if(u<0||v<0||u+v>1)continue;
      const at=z*gridSize+x,top=u*p[A+1]+v*p[B+1]+(1-u-v)*p[C+1];
      if(top>grid[at])grid[at]=top;
    }
  }
}
for(const part of parts) collectHeights(part);
const rays=Array.from({length:8},(_,i)=>{
  const angle=(i+.2)*Math.PI/4,dx=Math.cos(angle),dz=Math.sin(angle);
  const samples=[4.6,13,33,85,182].map(d=>[Math.round(dx*d/step)+Math.round(dz*d/step)*gridSize,d]);
  return {dx,dz,samples};
});
function shade(x,y,z,nx,ny,nz,st) {
  if(st===8||st===9||st>=16)return 1;
  const u=Math.round(gx(x)),v=Math.round(gz(z));
  let value=0;
  if(u>=107&&u<gridSize-107&&v>=107&&v<gridSize-107){
    let weight=0;
    const pos=u+v*gridSize;
    for(let l=0;l<rays.length;l++){
      const {dx,dz,samples}=rays[l];
      let w=nx*dx+nz*dz+ny;
      if(w<.065)continue;
      let block=0;
      for(let m=0;m<samples.length;m++){
        const a=samples[m],dy=grid[pos+a[0]]-y-1.2;
        if(dy>0)block=Math.max(block,dy/(dy+a[1]));
      }
      value+=w*block;weight+=w;
    }
    if(weight)value/=weight;
  }
  const tall=Math.min(1,Math.max(0,y-4)/67);
  return (1-.5*value)*(.85+.15*tall+.092*Math.max(0,ny));
}
const linear=Float32Array.from({length:256},(_,k)=>k/255<=.04045?k/3294.6:Math.pow((k/255+.055)/1.055,2.4));
// Local, per-material 16-bit indices avoid large files and improve portability.
// Retain full-precision positions and smooth normals. glTF's default face
// normals are exact for individual planar surfaces, so there is no need to
// duplicate a wall or roof normal at every vertex in those primitives.
const meshesByName=new Map();
function emit(o,st,verts,ids,mesh){
  const set=materialSet(st),tile=tiles.get(st);
  const count=verts.length,num=ids.length,indices=new Uint16Array(ids);
  vertices+=count;triangles+=num/3;
  const pos=new Float32Array(3*count),nor=new Float32Array(3*count),col=new Uint8ClampedArray(4*count);
  const uv=tile?new Float32Array(2*count):null;
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let v=0;v<count;v++){
    const k=verts[v],a=k*3,b=k*4;
    const x=o.p[a],y=o.p[a+1],z=o.p[a+2];
    let nx=o.n[a],ny=o.n[a+1],nz=o.n[a+2];
    if(!nx&&!ny&&!nz)ny=1;
    const mag=1/Math.hypot(nx,ny,nz);
    nx*=mag;ny*=mag;nz*=mag;
    const value=shade(x,y,z,nx,ny,nz,st);
    pos[v*3]=x;pos[v*3+1]=y;pos[v*3+2]=z;
    nor[v*3]=nx;nor[v*3+1]=ny;nor[v*3+2]=nz;
    for(let r=0;r<3;r++){
      const t=pos[3*v+r];min[r]=Math.min(min[r],t);max[r]=Math.max(max[r],t);
      let f=linear[o.c[b+r]]*value;
      if(st===2||st===5){
        const horizon=limit((y-3)/(st===5?390:212));
        f=f*(.94+.31*horizon)+(.011+.09*Math.pow(horizon,1.8))*[.42,.86,1][r];
      }
      col[4*v+r]=255*f;
    }
    col[4*v+3]=255;
    if(tile){
      uv[2*v]=o.uv[2*k]/tile.w;
      uv[2*v+1]=(st<7?3-o.uv[2*k+1]:o.uv[2*k+1])/tile.h;
    }
  }
  let flat=true;
  for(let k=0;k<num&&flat;k+=3){
    const a=3*indices[k],b=3*indices[k+1],c=3*indices[k+2];
    for(let r=0;r<3;r++)if(nor[a+r]!==nor[b+r]||nor[a+r]!==nor[c+r])flat=false;
  }
  const attr={POSITION:attribute(view(pos,{target:34962}),'VEC3',count,5126,{min,max}),
    COLOR_0:attribute(view(col,{target:34962}),'VEC4',count,5121,{normalized:true})};
  if(!flat)attr.NORMAL=attribute(view(nor,{target:34962}),'VEC3',count);
  if(uv)attr.TEXCOORD_0=attribute(view(uv,{target:34962}),'VEC2',count);
  const indexes=attribute(view(indices,{target:34963}),'SCALAR',num,5123);
  const mappings=set.map((m,i)=>({material:m,variants:[i]}));
  mesh.primitives.push({attributes:attr,indices:indexes,material:set[0],
    extensions:{KHR_materials_variants:{mappings}}});
}
function meshPart(o){
  let mesh=meshesByName.get(o.name);
  if(!mesh){
    mesh={name:o.name,primitives:[]};meshesByName.set(o.name,mesh);
    const id=listItem(j.meshes,mesh);sceneNode({name:o.name,mesh:id});
  }
  const byStyle=new Map();
  for(let v=0;v<o.i.length;v+=3){
    const ia=o.i[v],ib=o.i[v+1],ic=o.i[v+2];
    if(ia===ib||ib===ic||ic===ia)continue;
    const style=o.c[ia*4+3];
    if(!byStyle.has(style))byStyle.set(style,[]);
    byStyle.get(style).push(ia,ib,ic);
  }
  const remap=new Int32Array(o.p.length/3);
  for(const [st,bucket] of byStyle){
    let verts=[],ids=[];remap.fill(-1);
    for(let v=0;v<bucket.length;v+=3){
      if(verts.length>65530){
        emit(o,st,verts,ids,mesh);verts=[];ids=[];remap.fill(-1);
      }
      for(let k=0;k<3;k++){
        const source=bucket[v+k];
        if(remap[source]===-1)remap[source]=listItem(verts,source);
        ids.push(remap[source]);
      }
    }
    if(verts.length)emit(o,st,verts,ids,mesh);
  }
}
for(const part of parts)meshPart(part);
// Layered lights use transparent materials during daytime. Existing lamp
// locations come from the same generator used by the web viewer.
const lamps={name:'Night lighting',p:[],n:[],c:[],uv:[],i:[]};
for(let k=0;k<lights.length;k+=4){
  const x=lights[k],y=lights[k+1],z=lights[k+2],st=lights[k+3]===9?19:18;
  const island=Math.hypot(x+2639,z-1570)<300;
  if(!island&&Math.hypot(x,z+420)>2280&&hash(k,1)>.34)continue;
  const size=island?(y>50?2.2:1.27):y>50?6.4:y>7?5.9:3.8,a=lamps.p.length/3;
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    lamps.p.push(x+size*(.704*u+.5*v),y+size*.707*v,z+size*(.704*u-.5*v));
    lamps.n.push(-64,90,64);
    lamps.c.push(255,255,255,st);
    lamps.uv.push(.5+.5*u,.5+.5*v);
  }
  lamps.i.push(a,a+1,a+2,a,a+2,a+3);
}
if(lamps.i.length)meshPart(lamps);
meshPart({
  name:'Harbor water',
  p:[-12510,0,-12510, 12510,0,-12510, 12510,0,12510, -12510,0,12510],
  n:[0,127,0, 0,127,0, 0,127,0, 0,127,0],
  c:[255,255,255,17,255,255,255,17,255,255,255,17,255,255,255,17],
  uv:[-12510,-12510,12510,-12510,12510,12510,-12510,12510],i:[0,2,1,0,3,2]
});
j.buffers.push({byteLength:length});
const txt=Buffer.from(JSON.stringify(j)),head=Buffer.alloc(20),bh=Buffer.alloc(8),ls=txt.length+pad(txt.length);
head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(length+ls+28,8);
head.writeUInt32LE(ls,12);head.write('JSON',16);bh.writeUInt32LE(length);bh.write('BIN\0',4);
const binary=Buffer.concat([head,txt,Buffer.alloc(pad(txt.length),32),bh,...bytes]);
writeFileSync(destination,binary);
console.log(destination,(binary.length/1e6).toFixed(2)+' MB',vertices+' vertices',triangles+' triangles',
  j.meshes.length+' named meshes',j.materials.length+' materials',j.images.length+' embedded maps');
