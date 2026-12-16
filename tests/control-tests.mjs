import {parseHTML} from 'linkedom'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const site='docs/'
const html=fs.readFileSync(site+'index.html','utf8')
let bundle=fs.readFileSync('src/poses.js','utf8').replaceAll('export ','').replace('const views=', 'const plannedViews=').replace('...views[i]', '...plannedViews[i]')
bundle+='\n'+fs.readFileSync('src/harbor.js','utf8').replaceAll('export ','').replace(/^import .*$/gm,'')
bundle+='\n'+fs.readFileSync('src/app.js','utf8').replace(/^import .*;$/gm,'')
const locations=[
 ['#liberty-island','Liberty Island'],['#statue-of-liberty','Statue of Liberty'],
 ['#harbor-skyline','Harbor skyline'],['#central-park','Central Park'],
 ['#park-overhead','Central Park'],['#bethesda-terrace','Bethesda Terrace'],['#midtown','Midtown']
]
for(const [page,mobile,nogl,sw] of [
 ['',false,false,false],['#liberty-island',true,false,false],['#statue-of-liberty',false,false,true],
 ['#harbor-skyline',true,true,false],['#central-park',false,false,false],['#park-overhead',true,false,true],
 ['#bethesda-terrace',false,true,false],['#midtown',true,false,false]
]){
 const {document,window}=parseHTML(html)
 const id=k=>document.getElementById(k)
 let last=null,hash=page
 const events={},q=[]
 const ctx=vm.createContext({performance,document,window:{addEventListener:(n,c)=>events[n]=c,matchMedia(){return {matches:true}}},innerHeight:mobile?915:920,innerWidth:mobile?445:1420,
  addEventListener:(name,cb)=>events[name]=cb, location:{hash,protocol:'https:',pathname:'/',search:''},history:{replaceState(a,b,url){hash=url.slice(1);ctx.location.hash=hash}},console:{error(e){if(!nogl)throw e}},setTimeout:()=>1,clearTimeout(){},requestAnimationFrame(cb){q.push(cb);return 1},cancelAnimationFrame(){},create(){if(nogl)throw Error('unavailable');return {software:sw,size(){},draw(p,l){last={p:{...p},l:[...l]};if(!Object.values(p).every(Number.isFinite))throw Error('bad pose')}}}})
 Object.defineProperty(id('msg'),'innerText',{writable:true,value:''})
 let init=document.querySelector('script').textContent
 vm.runInContext(init+';\n'+bundle,ctx)
 let now=100;const drain=()=>{let steps=0;while(q.length){q.shift()(now+=105);assert(++steps<100)}}
 drain()
 const check=()=>{const state=vm.runInContext('({...state})',ctx);assert(Object.values(state).every(Number.isFinite));return state}
 const v=Array.from(document.querySelectorAll('#views button')),p=Array.from(document.querySelectorAll('.period'))
 assert.equal(v.length,12);assert.equal(p.length,3)
 const jump=id('parkJump'),crossing=id('crossing')
 const label=b=>b.querySelector('span').textContent
 const entry=locations.findIndex(([anchor])=>anchor===page)
 assert.equal(id('place').textContent,entry<0?'Lower Manhattan':locations[entry][1])
 assert.equal(v[entry<0?0:entry+5].getAttribute('aria-current'),'true')
 assert.equal(label(jump),entry>=3?'Manhattan':'Central Park')
 if(entry>=3)jump.click()
 else if(entry>=0)crossing.click()
 assert.equal(hash,'')
 assert.equal(label(jump),'Central Park')
 jump.click();drain()
 assert.equal(hash,'#central-park')
 assert.equal(label(jump),'Manhattan')
 assert.equal(label(crossing),'Liberty Island')
 assert(check().x>3000&&check().z<-8000)
 jump.click();drain()
 assert.equal(id('place').textContent,'Lower Manhattan')
 assert.equal(hash,'')
 crossing.click();drain();assert(check().x<-2500)
 for(const [i,[anchor,place]] of locations.entries()){
  const j=i+5,north=j>=8
  assert(!v[j].hidden)
  id('vbtn').click();assert(!id('views').hidden);v[j].click();assert(id('views').hidden)
  drain()
  assert.equal(hash,anchor)
  assert.equal(id('place').textContent,place)
  assert.equal(label(jump),north?'Manhattan':'Central Park')
  assert.equal(label(crossing),north?'Liberty Island':'Manhattan')
  assert.equal(v[j].getAttribute('aria-current'),'true')
  const stills=new Set()
  for(let n=0;n<3;n++){
   p[n].click();drain();assert.equal(p[n].getAttribute('aria-pressed'),'true')
   if(nogl||sw){
    const src=id('preview').getAttribute('src')
    assert(fs.existsSync(site+src),src)
    if(north)assert(src.includes(mobile?'park-tall/':'park-wide/'),src)
    stills.add(src)
   }else assert.equal(last.l[n],1)
  }
  if(nogl||sw)assert.equal(stills.size,3,'Each lighting choice needs its own rendered view')
  if(!nogl){
   const radius=check().radius;id('closer').click();assert(check().radius<radius)
   const ev=new window.Event("keydown",{bubbles:true});Object.assign(ev,{key:'ArrowLeft',shiftKey:true});document.body.dispatchEvent(ev);drain()
   if(north)assert(check().x>1800&&check().z<-4000)
   else assert(check().x<-2450&&check().z>1450)
   id('home').click();assert.equal(hash,north?'#central-park':'#liberty-island')
  }
 }
 jump.click();assert.equal(id('place').textContent,'Lower Manhattan');assert.equal(hash,'')
 id('save').click();assert.equal(id('exports').hidden,false)
 console.log('PASS',page||'Home',{mobile,nogl,sw})
}
