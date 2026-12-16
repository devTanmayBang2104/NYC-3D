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
 for(const x of [-1,1]){
  for(let i=0;i<19;i++){
   const e=new window.Event('wheel',{bubbles:true,cancelable:true})
   Object.assign(e,{deltaMode:0,deltaY:120*x});byId('stage').dispatchEvent(e);drain()
   const s=byId('preview').getAttribute('src');assert(protocol==='https:'?fs.existsSync(site+s):s.startsWith('data:image/webp'))
  }
  now+=500
  assert.equal(byId('place').textContent,x===-1?'Lower Manhattan':'Liberty Island')
 }
 console.log('PASS',file,'sharing, scrolling and fallback renders')
}
