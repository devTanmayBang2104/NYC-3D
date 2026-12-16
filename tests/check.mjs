import {build} from '../src/city.js'
let n=0,v=0;console.time('all');
let g=build(o=>{
 if(o.p.some(a=>!isFinite(a))||o.n.some(a=>!isFinite(a))||o.i.some(a=>a>=o.p.length/3))throw new Error(o.name);
 n+=o.i.length/3;v+=o.p.length/3;
 console.log(o.name,o.i.length/3,o.p.length/3)
});console.log(n,v,g.lights.length/4);console.timeEnd('all');
