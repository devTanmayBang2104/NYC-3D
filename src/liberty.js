import {unzlibSync,strFromU8} from 'fflate'
import mesh from './figure.js'
import data from './islanddata.js'
import {island} from './island.js'
import {museum} from './museum.js'
import {fort} from './fort.js'
import {boats} from './boats.js'
import {centroid,resetSeed} from './geom.js'

export const onLiberty=([x,z])=>x<-2360&&x>-2930&&z>1320&&z<1830;
const inflate=s=>unzlibSync(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
const atlas=JSON.parse(strFromU8(inflate(data)));
const [X,Z]=atlas.statue.point;
export const credit="Statue Of Liberty by Gravity Jack, https://sketchfab.com/3d-models/statue-of-liberty-84094e8d5e724b5c882cf576ca12e44e (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/). Rescaled, georeferenced and recolored, with texture colors baked into the mesh.";
function figure(g,reduced){
 for(const [len,bytes] of mesh[Number(reduced)]){
  const a=inflate(bytes),view=new DataView(a.buffer,a.byteOffset,a.byteLength);
  const p=new Float32Array(len*3),n=new Int8Array(len*3),c=new Uint8Array(len*4),uv=new Float32Array(len*2);
  for(let j=0;j<len;j++){
   let k=j*13;
   p[3*j]=X+view.getInt16(k,true)*.001;
   p[3*j+1]=49.93+23+view.getInt16(k+2,true)*.001;
   p[3*j+2]=Z+view.getInt16(k+4,true)*.001;
   for(let j2=0;j2<3;j2++)n[3*j+j2]=view.getInt8(k+6+j2);
   c.set(a.subarray(k+9,k+13),4*j)
  }
  let start=len*13;
  const i=new Uint16Array((a.length-start)/2);
  for(let j=0;j<i.length;j++)i[j]=view.getUint16(start+j*2,true);
  g.append({name:'Statue of Liberty',p,n,c,uv,i});
 }
}
export function liberty(g,reduced=false){
 g.liberty=atlas;g.transform();resetSeed(12761);
 g.group('Liberty Island');
 const [ring]=atlas.land[0].poly;
 const p=centroid(ring)[2]>0?ring:ring.slice().reverse();
 g.walls(p,p,-2,3.0,0x806e5d);
 g.cap([p],3,0x7c934c,14);
 if(!reduced){
  island(g);g.transform();
  g.group('Liberty Island Museum and ferries');museum(g);g.transform();
  g.transform(-2781.5,1578,-.998);boats(g,'cat');g.transform();
  g.group('Fort Wood and the pedestal');fort(g);g.transform();
 }else{
  for(const b of atlas.buildings){
    if(b.hidden||!b.h||b.minH>=b.h||b.kind==='pedestal'&&b.h>=47)continue;
    g.poly(b.poly[0],3+b.minH,3+b.h,b.kind==='fort'?0xb9aa93:0xccc7bd);
  }
  g.box(X,35.8,Z,14,28.5,14,0xb4a591,.5725);
  for(let path of atlas.paths)g.cap(path.poly,3.14,0xba8674);
 }
 g.group('Statue of Liberty');figure(g,reduced);g.lamp(X+.25,94.7,Z+5.33,8,2);
 g.flush();
}
