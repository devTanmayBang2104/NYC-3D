import {parseHTML} from 'linkedom'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const site='docs/'
const html=fs.readFileSync(site+'index.html','utf8')
let bundle=fs.readFileSync('src/poses.js','utf8').replaceAll('export ','').replace('const views=', 'const plannedViews=').replace('...views[i]', '...plannedViews[i]')
bundle+='\n'+fs.readFileSync('src/harbor.js','utf8').replaceAll('export ','').replace(/^import .*$/gm,'')
bundle+='\n'+fs.readFileSync('src/app.js','utf8').replace(/^import .*;$/gm,'')
for(let [page,mobile,nogl,sw] of [['',false,false,false],['#liberty-island',true,false,false],['#statue-of-liberty',false,false,true],['#harbor-skyline',true,true,false]]){
 const {document,window}=parseHTML(html)
 const id=k=>document.getElementById(k)
 let last=null,hash=page
 const events={},q=[]
 const ctx=vm.createContext({performance,document,window:{addEventListener:(n,c)=>events[n]=c,matchMedia(){return {matches:true}}},innerHeight:mobile?915:920,innerWidth:mobile?445:1420,
  addEventListener:(name,cb)=>events[name]=cb, location:{hash,protocol:'https:',pathname:'/',search:''},history:{replaceState(a,b,url){hash=url.slice(1);ctx.location.hash=hash}},console:{error(e){if(!nogl)throw e}},setTimeout:()=>1,clearTimeout(){},requestAnimationFrame(cb){q.push(cb);return 1},cancelAnimationFrame(){},create(){if(nogl)throw Error('unavailable');return {software:sw,size(){},draw(p,l){last={p:{...p},l:[...l]};if(!Object.values(p).every(Number.isFinite))throw Error('bad pose')}}}})
 Object.defineProperty(id('msg'),'innerText',{writable:true,value:''})
 let init=document.querySelector('script').textContent
 vm.runInContext(init+';\n'+bundle,ctx)
 let now=100;const drain=()=>{while(q.length){q.shift()(now+=105);assert(now<10000)}}
 drain()
 const check=()=>{const state=vm.runInContext('({...state})',ctx);assert(Object.values(state).every(Number.isFinite));return state}
 const v=Array.from(document.querySelectorAll('#views button')),p=Array.from(document.querySelectorAll('.period'))
 assert.equal(v.length,8);assert.equal(p.length,3)
 assert.equal(id('place').textContent,{'':'Lower Manhattan','#liberty-island':'Liberty Island','#statue-of-liberty':'Statue of Liberty','#harbor-skyline':'Harbor skyline'}[page])
 if(!page)id('crossing').click()
 assert(check().x<-2500)
 for(let j=5;j<=7;j++){
  id('vbtn').click();assert(!id('views').hidden);v[j].click();assert(id('views').hidden)
  assert.equal(hash,['#liberty-island','#statue-of-liberty','#harbor-skyline'][j-5])
  for(let n=0;n<3;n++){
   p[n].click();assert.equal(p[n].getAttribute('aria-pressed'),'true')
   if(nogl||sw)assert(fs.existsSync(site+id('preview').getAttribute('src')))
   else assert.equal(last.l[n],1)
  }
  if(!nogl){
   const radius=check().radius;id('closer').click();assert(check().radius<radius)
   const ev=new window.Event("keydown",{bubbles:true});Object.assign(ev,{key:'ArrowLeft',shiftKey:true});document.body.dispatchEvent(ev);drain()
   assert(check().x<-2450&&check().z>1450)
   id('home').click();assert.equal(hash,'#liberty-island')
  }
 }
 id('crossing').click();assert.equal(id('place').textContent,'Lower Manhattan');assert.equal(hash,'')
 id('save').click();assert.equal(id('exports').hidden,false)
 console.log('PASS',page||'Home',{mobile,nogl,sw})
}
