import assert from 'node:assert/strict'
import {build} from '../src/city.js'
import {centroid} from '../src/geom.js'
import {avoidFields} from '../src/parkfields.js'
import park from '../src/parkmap.js'

// Check the locations of generated geometry as well as its presence. This
// catches a stale local transform being carried over from an earlier group.
const bounds=new Map()
const regions=[
 ['Central Park terrain',4090,-8716,1400,2050],
 ['North Meadow ballfields',4680,-9800,300,170],
 ['Central Park Tennis Center',4385,-9550,105,75],
 ['Bethesda Terrace and Fountain',3643,-7812,110,110],
 ['Central Park Tower',2784,-6936,90,90]
]
for(const [name] of regions)bounds.set(name,{left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity})
let n=0,v=0,waterArea=0
console.time('all')
const g=build(o=>{
 const {p,i,name}=o
 const count=p.length/3
 if(p.some(a=>!isFinite(a))||o.n.some(a=>!isFinite(a))||i.some(a=>a>=count))throw new Error(name)
 assert.equal(i.length%3,0,name)
 assert.equal(o.n.length,p.length,name)
 assert.equal(o.c.length,4*count,name)
 const b=bounds.get(name)
 if(b)for(let j=0;j<p.length;j+=3){
  b.left=Math.min(b.left,p[j]);b.right=Math.max(b.right,p[j])
  b.top=Math.min(b.top,p[j+2]);b.bottom=Math.max(b.bottom,p[j+2])
 }
 if(name==='Central Park waters')for(let j=0;j<i.length;j+=3){
  const a=3*i[j],b=3*i[j+1],c=3*i[j+2]
  waterArea+=Math.abs((p[b]-p[a])*(p[c+2]-p[a+2])-(p[c]-p[a])*(p[b+2]-p[a+2]))/2
 }
 n+=i.length/3;v+=count
 console.log(name,i.length/3,count)
})
for(const [name,x,z,w,d] of regions){
 const b=bounds.get(name)
 assert(b.left<x&&x<b.right&&b.top<z&&z<b.bottom,'Missing or displaced '+name)
 assert(b.left>x-w&&b.right<x+w&&b.top>z-d&&b.bottom<z+d,'Unexpected extent of '+name)
}
// The reservoir alone covers about 0.43 km². Include the surrounding lakes
// and guard against rendering the reservoir twice in the same group.
assert(waterArea>450000&&waterArea<800000,'Unexpected park water area '+waterArea)
const fields=park.areas.filter(p=>p.kind==='pitch'&&p.sport==='baseball'&&p.name)
assert.equal(fields.length,26)
for(const field of fields){
 const [x,z]=centroid(field.poly[0])
 assert(avoidFields(x,z),'Missing tree clearance for '+field.name)
}
console.log(n,v,g.lights.length/4)
console.timeEnd('all')
