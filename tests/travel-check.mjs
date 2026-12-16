import {parseHTML} from 'linkedom'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const site='docs/'
const html=fs.readFileSync(site+'index.html','utf8')
let bundle=fs.readFileSync('src/poses.js','utf8').replaceAll('export ','').replace('const views=', 'const plannedViews=').replace('...views[i]', '...plannedViews[i]')
bundle+='\n'+fs.readFileSync('src/harbor.js','utf8').replaceAll('export ','').replace(/^import .*$/gm,'')
bundle+='\n'+fs.readFileSync('src/app.js','utf8').replace(/^import .*;$/gm,'')
for(const [mobile,nogl,sw,reduced] of [[false,false,false,false],[true,false,false,false],[false,false,true,false],[true,false,true,true],[false,true,false,false],[true,true,false,true]]){
 const {document,window}=parseHTML(html)
 const id=k=>document.getElementById(k)
 const canvas=id('stage');canvas.setPointerCapture=()=>{};
 let hash='',draws=0,now=10,seq=1,poses=[],paint=null;
 const callbacks=new Map();
 const ctx=vm.createContext({performance:{now:()=>now},document,window:{addEventListener(){},matchMedia:q=>({matches:q.includes('coarse')?mobile:reduced})},innerHeight:mobile?915:900,innerWidth:mobile?445:1440,
  addEventListener(){}, location:{hash,protocol:'https:',pathname:'/',search:''},history:{replaceState(a,b,url){hash=url.slice(1);ctx.location.hash=hash}},console:{error(e){if(!nogl)throw e}},
  setTimeout(callback){paint=callback;return 1},clearTimeout(){paint=null},
  requestAnimationFrame(cb){callbacks.set(++seq,cb);return seq},cancelAnimationFrame(id){callbacks.delete(id)},create(){if(nogl)throw Error('simulated');return {software:sw,size(){},draw(p,l){draws++;poses.push({...p});assert(Object.values(p).every(Number.isFinite));assert(l.every(Number.isFinite))}}}})
 Object.defineProperty(id('msg'),'innerText',{writable:true,value:''})
 vm.runInContext(document.querySelector('script').textContent+';\n'+bundle,ctx)
 function frame(){const f=[...callbacks.values()];callbacks.clear();now+=17;for(const cb of f)cb(now)}
 function drain(){let tries=0;while(callbacks.size){frame();if(++tries>400)throw Error('endless loop')}if(paint){let draw=paint;paint=null;draw()}now+=400}
 const info=()=>vm.runInContext('({progress,destination,selected,state:{...state},t,island,park})',ctx);
 const emit=(k,props)=>{let ev=new window.Event(k,{bubbles:true,cancelable:true});Object.assign(ev,props);canvas.dispatchEvent(ev);return ev};
 const scroll=(dy,opts={})=>{const e=emit('wheel',{deltaY:dy,deltaMode:0,...opts});assert(e.defaultPrevented)};
 function swipe(dy){let v=dy<0?800:80;const base={clientX:167,clientY:v,pointerType:'touch',pointerId:1};emit('pointerdown',base);for(let j=1;j<=15;j++){emit('pointermove',{...base,clientY:v+dy*j/15});frame()}emit('pointerup',{...base,clientY:v+dy})}
 const track=id('travel')
 const sliderValue=s=>Math.round((s+1.56)*1000/2.8)
 function slide(s){
  track.value=String(sliderValue(s))
  track.dispatchEvent(new window.Event('input'));drain()
  assert(Math.abs(info().progress-s)<=.0015)
 }
 function at(s,label,anchor){
  const trip=info()
  assert.equal(trip.progress,s);assert.equal(trip.destination,s)
  assert.equal(Number(track.value),sliderValue(s))
  assert.equal(track.getAttribute('aria-valuetext'),label)
  assert.equal(id('place').textContent,label);assert.equal(hash,anchor)
 }
 function page(key,count){
  for(let i=0;i<count;i++){
   assert(emit('keydown',{key}).defaultPrevented)
   frame()
  }
  drain()
 }
 function northbound(){
  if(mobile){swipe(410);swipe(410)}
  else for(let i=0;i<16;i++){scroll(-102);frame()}
  drain()
 }
 drain();
 const start=info().state;
 at(0,'Lower Manhattan','')
 if(mobile)swipe(-524);else for(let i=0;i<10;i++){scroll(102);frame()}
 drain();
 assert(Math.abs(info().progress-.5)<.02);assert(info().state.x<-1800&&info().state.x>-2200);assert.equal(id('place').textContent,'New York Harbor');
 if(nogl)assert(fs.existsSync(site+id('preview').getAttribute('src')));
 document.querySelectorAll('.period')[2].click();drain();assert.equal(info().t,2);
 if(mobile)swipe(-575);else for(let i=0;i<12;i++){scroll(102);frame()}
 drain();
 assert.equal(info().progress,1);assert.equal(info().state.x,-2622+(mobile?3:0));assert.equal(hash,'#liberty-island');assert.equal(id('place').textContent,'Liberty Island');
 if(!reduced&&!nogl){
   let step=Math.max(...poses.slice(1).map((s,k)=>Math.hypot(s.x-poses[k].x,s.z-poses[k].z)));
   assert(step<300,step);
 }
 scroll(525);drain();at(1.24,'Statue of Liberty','#statue-of-liberty')
 if(mobile){swipe(710);swipe(695)}else for(let i=0;i<30;i++){scroll(-102);frame()}
 drain();at(0,'Lower Manhattan','');assert(Math.abs(info().state.x-start.x)<1e-6);assert.equal(info().t,2)
 const firstNorthFrame=poses.length
 northbound()
 assert(Math.abs(info().progress+.8)<.002)
 assert.equal(id('place').textContent,'Midtown');assert.equal(hash,'#midtown')
 assert(info().state.z<-4000&&info().state.z>-7000)
 northbound()
 at(-1.56,'Central Park','#central-park')
 assert(info().park&&!info().island)
 assert(info().state.x>3000&&info().state.z<-8000)
 assert.equal(info().t,2)
 if(nogl)assert(fs.existsSync(site+id('preview').getAttribute('src')))
 if(!reduced&&!nogl){
  const northFrames=poses.slice(firstNorthFrame-1)
  assert(northFrames.length>2)
  for(let i=1;i<northFrames.length;i++){
   const a=northFrames[i-1],b=northFrames[i]
   assert(Math.hypot(b.x-a.x,b.z-a.z)<350,'Camera jumped on the route through Midtown')
  }
 }
 // One sustained gesture returns to Lower Manhattan and pauses there.
 if(mobile){swipe(-620);swipe(-620);swipe(-620)}
 else for(let i=0;i<37;i++){scroll(102);frame()}
 drain();at(0,'Lower Manhattan','')
 assert(!info().park&&!info().island)
 assert(Math.abs(info().state.z-start.z)<1e-6)
 page('PageUp',8)
 assert(Math.abs(info().progress+.8)<1e-6);assert.equal(hash,'#midtown')
 page('PageUp',9);at(-1.56,'Central Park','#central-park')
 page('PageDown',19);at(0,'Lower Manhattan','')
 // A fresh input continues through the pause toward the harbor.
 page('PageDown',1);assert(Math.abs(info().progress-.1)<1e-6)
 for(const [s,label,anchor] of [[-1.56,'Central Park','#central-park'],[-1.29,'Central Park','#park-overhead'],
  [-.8,'Midtown','#midtown'],[0,'Lower Manhattan',''],[1,'Liberty Island','#liberty-island'],
  [1.24,'Statue of Liberty','#statue-of-liberty']]){
  slide(s);at(s,label,anchor)
 }
 slide(.75)
 if(!nogl){
  let s=info().state;scroll(-120,{shiftKey:true,clientX:150,clientY:400});drain();assert(s.radius>info().state.radius);assert(Math.abs(s.x-info().state.x)>1);
  scroll(102);drain();assert(Math.abs(info().progress-.8)<.003);
  id('home').click();drain();assert.equal(info().progress,1)
 }
 for(const b of document.querySelectorAll('#views button')){
  if(b.hidden)continue;
  b.click();drain();
  const initial=info().progress;
  scroll(initial<1?220:-220);drain();assert.notEqual(info().progress,initial);
 }
 console.log('PASS',mobile?'swipe':'wheel',nogl?'fallback':sw?'software':'hardware',reduced?'reduced-motion':'normal',draws,'draws')
}
