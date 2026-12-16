import {parseHTML} from 'linkedom'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const site='docs/'
for(const [file,protocol] of [['index.html','https:'],['downloads/Lower-Manhattan.html','file:']]){
 const {document,window}=parseHTML(fs.readFileSync(site+file,'utf8'))
 const byId=id=>document.getElementById(id)
 const q=[];let now=1;const location={hash:'#harbor',protocol,pathname:'/',search:''};
 const ctx=vm.createContext({window:{addEventListener(){},matchMedia(){return {matches:false}}},document,location,history:{replaceState(a,b,v){location.hash=v.slice(1)}},innerWidth:1440,innerHeight:950,devicePixelRatio:1,navigator:{deviceMemory:8},self:{},performance:{now:()=>now},requestAnimationFrame(cb){q.push(cb);return 1},cancelAnimationFrame(){},setTimeout(){return 1},clearTimeout(){},addEventListener(){},console:{error(e){if(!String(e).includes("Error creating WebGL context"))throw e},warn(){},log(){}},AbortController,AbortSignal,atob,btoa,TextDecoder,TextEncoder,URL,Blob})
 Object.defineProperty(byId('msg'),'innerText',{writable:true,value:''})
 function drain(){while(q.length)q.shift()(now+=17)}
 for(const script of document.querySelectorAll('script'))vm.runInContext(script.textContent,ctx)
 drain();
 assert.equal(byId('place').textContent,'New York Harbor')
 for(const [delta,count,place,hash] of [
  [-120,19,'Lower Manhattan',''],[-120,30,'Central Park','#central-park'],
  [120,30,'Lower Manhattan',''],[120,19,'Liberty Island','#liberty-island']
 ]){
  for(let i=0;i<count;i++){
   const e=new window.Event('wheel',{bubbles:true,cancelable:true})
   Object.assign(e,{deltaMode:0,deltaY:delta});byId('stage').dispatchEvent(e);drain()
   const s=byId('preview').getAttribute('src');assert(protocol==='https:'?fs.existsSync(site+s):s.startsWith('data:image/webp'))
  }
  now+=500
  assert.equal(byId('place').textContent,place)
  assert.equal(location.hash,hash)
 }
 byId('parkJump').click();drain()
 assert.equal(location.hash,'#central-park')
 const morning=byId('preview').getAttribute('src')
 document.querySelectorAll('.period')[2].click();drain()
 const night=byId('preview').getAttribute('src')
 assert.notEqual(morning,night)
 assert(protocol==='https:'?fs.existsSync(site+night):night.startsWith('data:image/webp'))
 byId('parkJump').click();drain()
 assert.equal(byId('place').textContent,'Lower Manhattan')
 console.log('PASS',file,'sharing, scrolling and fallback renders')
}
