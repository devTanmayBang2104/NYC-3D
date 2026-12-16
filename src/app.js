import {harborPath,startOfTrip,endOfTrip} from './harbor.js';
import {create} from './render.js';
import {pose} from './poses.js';
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const canvas=$('stage'),preview=$('preview'),periods=all('.period'),views=all('#views button'),guide=$('guide');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const routes=['','one-world-trade-center','brooklyn-bridge','the-battery','overhead','liberty-island','statue-of-liberty','harbor-skyline','central-park','park-overhead','bethesda-terrace','midtown'];
const route=()=>Math.max(0,routes.indexOf(location.hash.slice(1).toLowerCase()));
let island=route()>=5&&route()<=7,park=route()>=8;
let a=null, t=0,selected=route(), state=pose(selected),busy=0,still=0,drawTask=0,resizeTask=0,last=0,notice=0,failure=false;
let dragging=false;
let levels=[1,0,0],width=innerWidth,height=innerHeight;
const clamp=(v,x,y)=>Math.min(Math.max(v,x),y);
const light=()=>[+(t===0),+(t===1),+(t===2)];
const msg=(s,delay=2600)=>{let m=$('msg');clearTimeout(notice);m.innerText=s;m.classList.add('visible');if(delay)notice=setTimeout(()=>m.classList.remove('visible'),delay)};
const fullscreen=document.fullscreenEnabled||document.webkitFullscreenEnabled;
if(!fullscreen)$('expand').hidden=true;
if(location.protocol==='file:'){$('offline').hidden=true;$('model').hidden=true}
function closeMenus(){
 for(let [b,m] of [['vbtn','views'],['save','exports']]){$(m).hidden=true;$(b).setAttribute('aria-expanded','false')}
}
function menu(button,panel){
 $(button).onclick=e=>{
  let show=$(panel).hidden;closeMenus();
  $(panel).hidden=!show;$(button).setAttribute('aria-expanded',String(show));
  if(show&&e.detail===0)$(panel).querySelector('.entry:not([hidden])').focus()
 };
}
menu('vbtn','views');menu('save','exports');
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.toolbar'))closeMenus()});
document.addEventListener('focusin',e=>{if(!e.target.closest('.toolbar'))closeMenus()});
$('about').onclick=()=>{closeMenus();guide.showModal()};
$('close').onclick=()=>guide.close();
guide.onclick=e=>{let b=guide.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)guide.close()};
$('expand').onclick=async()=>{
 closeMenus();
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else{let el=document.documentElement;await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)}
 }catch{msg('Fullscreen is unavailable in this browser.')}
};
document.onfullscreenchange=()=>{
 let el=$('expand'),full=!!document.fullscreenElement;
 el.title=full?'Exit fullscreen':'Enter fullscreen';el.setAttribute('aria-label',el.title);
 el.querySelector('path').setAttribute('d',full?'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5':'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5')
};
// Wheel, trackpad, touch and keyboard all advance the same camera. Keep
// an accumulated destination so high-frequency wheel input is never lost.
const journey=$('journey');
const track=$('travel');
const mark=i=>i===11?-.8:i===9?-1.29:i>=8?startOfTrip:i===6?endOfTrip:i===7?.835:i===5?1:0;
let curve=harborPath(),progress=mark(selected),destination=progress,travelFrame=0,travelTime=0;
let offset=null,manual=false,direction=1,gesture='',lastTravel=null;
const coarse=window.matchMedia('(pointer:coarse)').matches;
function placeLabel(label){
 if($('place').textContent!==label)$('place').textContent=label;
 const title=label+' • New York City in 3D';
 if(document.title!==title)document.title=title;
}
function crossingButton(){
 const north=$('parkJump');
 north.classList.toggle('return',park);
 north.querySelector('span').textContent=park?'Manhattan':'Central Park';
 north.title=park?'Fly to Lower Manhattan':'Fly to Central Park';
 const jump=$('crossing');
 jump.classList.toggle('return',island);
 jump.querySelector('span').textContent=island?'Manhattan':'Liberty Island';
 jump.title=island?'Fly to Lower Manhattan':'Fly to Liberty Island';
}
function travelUI(onPath=false){
 const s=progress;
 if(onPath){
  const next=s>=.67,north=s<=-.41;
  if(next!==island||park!==north){island=next;park=north;crossingButton()}
  placeLabel(s<=-1.03?'Central Park':s<=-.49?'Midtown':s<-.19?'Manhattan':
   s>=1.11?'Statue of Liberty':s>=.78?'Liberty Island':s>.26?'New York Harbor':'Lower Manhattan');
 }
 const center=Math.abs(s)<.03;
 const reverse=s>=1.19||(!center&&direction<0&&s>startOfTrip+.04);
 const op=coarse?(reverse?'Swipe down':'Swipe up'):(reverse?'Scroll up':'Scroll down');
 const to=s<0?(reverse?'Central Park':'Manhattan'):reverse?'Manhattan':s>=.94?'the statue':'Liberty Island';
 const caption=center?(coarse?'Swipe to explore NYC':'Scroll to explore NYC'):op+' to '+to;
 if($('travelHint').textContent!==caption)$('travelHint').textContent=caption;
 journey.classList.toggle('reverse',reverse);
 const pos=Math.round(clamp((s-startOfTrip)/(endOfTrip-startOfTrip),0,1)*1000);
 track.value=String(pos);
 track.style.setProperty('--traveled',pos/10+'%');
 track.setAttribute('aria-valuetext',$('place').textContent);
}
function pauseTravel(){
 if(travelFrame)cancelAnimationFrame(travelFrame);
 travelFrame=travelTime=0;destination=progress;
}
function resetTrip(i){
 pauseTravel();
 progress=destination=mark(i);
 manual=i>0&&i<5||i===7||i===10;offset=null;direction=i===6?-1:1;
 lastTravel=null;
 travelUI();
}
function noteManual(){
 pauseTravel();
 manual=true;
}
function tripPose(s){
 const p=curve(s);
 if(offset){
  const f=clamp(Math.abs(s-offset.at)/offset.range,0,1);
  const weight=1-f*f*(3-2*f);
  for(const k of Object.keys(p)){
   if(k==='radius')p.radius*=Math.pow(offset.ratio,weight);
   else p[k]+=offset.delta[k]*weight;
  }
  p.pitch=clamp(p.pitch,.038,1.54);
  p.radius=clamp(p.radius,18,5400);
  if(!weight)offset=null;
 }
 return p;
}
function writeRoute(i){
 const tag=i===-1?'#harbor':i?'#'+routes[i]:'';
 if(location.hash!==tag)try{history.replaceState(null,'',location.pathname+location.search+tag)}catch{}
}
function arrive(){
 const i=progress===-1.29?9:progress<=-1.03?8:progress<=-.49?11:progress>1.12?6:progress>.67?5:0;
 writeRoute(progress>.31&&progress<.87?-1:i);
 if(!offset&&progress===mark(i)){
  setCurrent(i);
  state=pose(i);
 }
 travelUI(true);
}
function tickTrip(now){
 travelFrame=0;
 const dt=travelTime?clamp(now-travelTime,4,70):17;
 travelTime=now;
 const remaining=destination-progress;
 const instant=reduced||failure;
 const step=instant?remaining:clamp(remaining*(1-Math.exp(-dt/75)),-dt*.002,dt*.002);
 const done=instant||Math.abs(remaining)<.00036;
 progress=done?destination:progress+step;
 state=tripPose(progress);
 travelUI(true);
 if(done){
  travelTime=0;
  arrive();
  if(failure||!a)poster();
  else if(a.software){render(true,true);settle()}
  else render();
 }else{
  render(true,true);
  travelFrame=requestAnimationFrame(tickTrip);
 }
}
function travelTo(value){
 if(!a&&!failure)return;
 const goal=clamp(value,startOfTrip,endOfTrip);
 if(goal===destination)return;
 direction=goal>destination?1:-1;
 const interrupted=busy!==0;
 stop();closeMenus();
 if(manual||interrupted){
  // Enter the path from the exact current pose, even after free exploration.
  const origin=curve(progress),delta={};
  for(const k of Object.keys(origin))delta[k]=state[k]-origin[k];
  delta.bearing=Math.atan2(Math.sin(delta.bearing),Math.cos(delta.bearing));
  offset={at:progress,delta,ratio:state.radius/origin.radius,range:progress>.77?.22:progress< -1.4?.124:.32};
  manual=false;
 }
 setCurrent(-1);
 destination=goal;
 if(!travelFrame)travelFrame=requestAnimationFrame(tickTrip);
}
function travelBy(amount){
 // Settle at Lower Manhattan or Liberty Island, even with trackpad inertia.
 // A fresh gesture can continue in either direction.
 const now=performance.now(),sign=Math.sign(amount);
 if(lastTravel&&lastTravel.at===destination&&lastTravel.sign===sign&&now-lastTravel.time<230){
  lastTravel.time=now;return;
 }
 lastTravel=null;
 for(const stop of amount>0?[0,1]:[0]){
  const remaining=stop-destination;
  if(amount*remaining>0&&Math.abs(amount)+1e-9>=Math.abs(remaining)){
   lastTravel={at:stop,sign,time:now};travelTo(stop);return;
  }
 }
 travelTo(destination+amount);
}
track.addEventListener('input',()=>{
 const s=startOfTrip+Number(track.value)*(endOfTrip-startOfTrip)/1000;
 const snap=[0,1,-.8,-1.29,endOfTrip,startOfTrip].find(v=>Math.abs(s-v)<.002);
 travelTo(snap??s);
});
document.addEventListener('wheel',e=>{
 if(guide.open||e.target.closest?.('.dropdown,dialog')||(!a&&!failure))return;
 if(!e.deltaY)return;
 e.preventDefault();
 const dy=e.deltaY*(e.deltaMode===1?30:e.deltaMode===2?height*.75:1);
 if(e.ctrlKey||e.shiftKey||e.altKey){
  if(!failure)zoom(Math.exp(clamp(dy*(e.ctrlKey?.007:.0015),-.4,.4)),true,e);
 }else travelBy(clamp(dy/2040,-.29,.29));
},{passive:false});

function setCurrent(i){
 selected=i;
 views.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
 if(i<0)return;
 island=i>=5&&i<=7;park=i>=8;
 const label=i===11?'Midtown':i===10?'Bethesda Terrace':park?'Central Park':i===6?'Statue of Liberty':i===7?'Harbor skyline':island?'Liberty Island':'Lower Manhattan';
 placeLabel(label);
 crossingButton();
}
function openHarbor(){
 stop();pauseTravel();closeMenus();setCurrent(-1);
 progress=destination=.75;manual=false;offset=null;direction=1;
 state=curve(progress);travelUI(true);
 if(!a||failure)poster();else render();
}
setCurrent(selected);resetTrip(selected);
if(location.hash==='#harbor')openHarbor();
else if(island||park)poster();
function poster(){
 const series=(selected===6?1:selected===7?2:0)+(width/height<.78?3:0);
 let src=(island?ISLAND[series]:POSTERS)[t];
 if(selected>=8||selected<0&&progress<0){
  const keys=HARBOR.north;
  const nearest=keys.reduce((i,x,j)=>Math.abs(progress-x)<Math.abs(progress-keys[i])?j:i,0);
  const k=selected===10?keys.length:nearest;
  if(progress<keys[keys.length-1]/2)src=HARBOR.parkFrames[width/height<.78?1:0][t][k];
 }else if(selected<0){
  const keys=[0,...HARBOR.marks],k=keys.reduce((i,x,j)=>Math.abs(progress-x)<Math.abs(progress-keys[i])?j:i,0);
  src=k===0?POSTERS[t]:HARBOR.frames[width/height<.78?1:0][t][k-1];
 }
 if(preview.getAttribute('src')!==src)preview.src=src;
 preview.classList.remove('off');
}
function fallback(){
 failure=true;pauseTravel();if(selected>=0&&selected<5)setCurrent(0);
 for(let i=1;i<5;i++)views[i].hidden=true;
 poster();$('load').hidden=true;
 document.querySelector('.rail').hidden=true;
 msg('WebGL 2 is unavailable. Showing rendered views of the model.',6200);
}
function stop(){
 if(busy){cancelAnimationFrame(busy);busy=0}
 if(drawTask){cancelAnimationFrame(drawTask);drawTask=0}
 clearTimeout(still);
 levels=light();
}
function render(quick=false,travel=false){
 if(failure||!a)return;
 // The stills are exact, high-resolution outputs from this model.
 // On software WebGL they double as a cache at matching aspect ratios.
 const aspect=width/height;
 const cached=selected===0&&aspect>=1.22&&aspect<=2||selected>=5&&(aspect>=1.39&&aspect<=1.59||aspect>=.465&&aspect<=.515);
 if(!quick&&a.software&&cached){
  poster();$('load').hidden=true;return;
 }
 a.draw(state,levels,quick,travel);
 $('load').hidden=true;
 preview.classList.add('off');
}
function update(move=true){
 if(!a||failure)return;
 stop();
 if(move){noteManual();setCurrent(-1)}
 function frame(now){
  if(a.software&&now-last<55){drawTask=requestAnimationFrame(frame);return}
  drawTask=0;last=now;render(true);
 }
 drawTask=requestAnimationFrame(frame);
 if(touch.size)dragging=true;
 else settle();
}
function settle(){
 clearTimeout(still);
 still=setTimeout(()=>{cancelAnimationFrame(drawTask);drawTask=0;render(false)},a.software?225:95);
}
function animate(start,to,from,end,length){
 const time=performance.now();
 const da=Math.atan2(Math.sin(to.bearing-start.bearing),Math.cos(to.bearing-start.bearing));
 function tick(now){
  let f=clamp((now-time)/length,0,1);f=f*f*(3.-2.*f);
  for(let k of Object.keys(start))state[k]=start[k]+(to[k]-start[k])*f;
  state.bearing=start.bearing+da*f;
  if(length>500)state.radius+=Math.sin(f*Math.PI)*Math.min(920,Math.hypot(start.x-to.x,start.z-to.z)*.38+34);
  levels=from.map((l,i)=>l+(end[i]-l)*f);
  if(f<1){render(true);busy=requestAnimationFrame(tick)}
  else{state={...to};busy=0;render()}
 }
 busy=requestAnimationFrame(tick);
}
function setLight(i){
 closeMenus();let old=levels.slice();
 if(t===i&&busy===0)return;
 t=i;pauseTravel();stop();
 periods.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===t)));
 if(failure||!a){poster();return}
 if(reduced||a.software){render();return}
 animate({...state},{...state},old,light(),500);
}
periods.forEach((b,i)=>b.onclick=()=>setLight(i));
function go(i){
 stop();closeMenus();
 if(failure&&i<5)i=0;
 setCurrent(i);resetTrip(i);writeRoute(i);
 const target=pose(i);
 if(failure||!a){state=target;poster();return}
 if(reduced||a.software){state=target;render();return}
 animate({...state},target,levels.slice(),light(),Math.hypot(state.x-target.x,state.z-target.z)>2400?1600:825);
}
views.forEach((b,i)=>b.onclick=()=>{go(i);$('vbtn').focus({preventScroll:true})});
$('home').onclick=()=>go(island?5:park?8:0);
$('parkJump').onclick=()=>{
 if(!a||failure||reduced||a.software)go(park?0:8);
 else travelTo(park?0:startOfTrip);
};
$('crossing').onclick=()=>{
 if(!a||failure||reduced||a.software)go(island?0:5);
 else travelTo(island?0:1);
};
addEventListener('hashchange',()=>location.hash==='#harbor'?openHarbor():go(route()));
function zoomAround(radius,x,y){
 const b=state.bearing,c=Math.cos(b),s=Math.sin(b),p=state.pitch;
 const f=.483*state.lens*clamp(1.22*height/width,1,1.35);
 const u=(2*x-width)*f/height,v=(height-2*y)*f/height;
 // Intersect the cursor ray with the horizontal plane through the orbit
 // target. Preserve this point on screen while changing the camera range.
 const down=Math.sin(p)-v*Math.cos(p);
 if(down>.08&&Number.isFinite(u)){
  const r=(state.radius-radius)/down;
  const right=r*u*Math.sin(p),forward=r*v;
  state.x=clamp(state.x+c*right+s*forward,-3350,7300);
  state.z=clamp(state.z+s*right-c*forward,-12300,2470);
 }
 state.radius=radius;
}
function zoom(factor,moving=false,anchor){
 if(!a||failure)return;
 noteManual();const start={...state};stop();setCurrent(-1);
 const radius=clamp(state.radius*factor,island||park?18:130,5500);
 if(moving){zoomAround(radius,anchor.clientX,anchor.clientY);update();return}
 if(!a.software&&!reduced){animate(start,{...start,radius},levels.slice(),light(),255)}
 else{state.radius=radius;render()}
}
$('closer').onclick=()=>zoom(.78);$('farther').onclick=()=>zoom(1/.78);
function orbit(dx,dy){
 state.bearing-=dx*Math.PI*1.24/Math.max(width,450);
 state.pitch=clamp(state.pitch+dy*2.25/Math.max(520,height),.038,1.54);
}
function pan(dx,dy){
 let c=Math.cos(state.bearing),s=Math.sin(state.bearing),r=state.radius*state.lens/height;
 state.x=clamp(state.x-r*(dx*c+dy*s),-3350,7300);
 state.z=clamp(state.z-r*(dx*s-dy*c),-12300,2470)
}
const touch=new Map();
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 if(failure&&e.pointerType!=='touch')return;
 canvas.setPointerCapture(e.pointerId);
 if(!touch.size)gesture='';
 else gesture='pinch';
 touch.set(e.pointerId,{x:e.clientX,y:e.clientY});
});
canvas.addEventListener('pointermove',e=>{
 if(!touch.has(e.pointerId)||(!a&&!failure))return;
 let last=touch.get(e.pointerId),dx=e.clientX-last.x,dy=e.clientY-last.y;
 if(!dx&&!dy)return;
 if(e.pointerType==='touch'&&touch.size===1){
  if(!gesture){
   if(Math.hypot(dx,dy)<4)return;
   gesture=Math.abs(dy)>Math.abs(dx)*1.12?'travel':'orbit';
  }
  if(gesture==='travel'){
   travelBy(-dy/Math.max(620,height*1.12));
   touch.set(e.pointerId,{x:e.clientX,y:e.clientY});return;
  }
  if(gesture==='pinch'||failure)return;
 }
 if(failure)return;
 if(touch.size===2){
  let other=[...touch.values()].find(o=>o!==last);
  let z=Math.hypot(last.x-other.x,last.y-other.y)/Math.max(12,Math.hypot(e.clientX-other.x,e.clientY-other.y));
  zoomAround(clamp(state.radius*z,island||park?18:130,5500),(other.x+last.x)/2,(other.y+last.y)/2);pan(dx/2,dy/2)
 }else if(e.shiftKey||e.buttons===2||e.buttons===4)pan(dx,dy);
 else orbit(dx,dy);
 touch.set(e.pointerId,{x:e.clientX,y:e.clientY});update();
});
for(let event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{
 touch.delete(e.pointerId);
 if(dragging&&!touch.size){dragging=false;if(!travelFrame)settle()}
});
canvas.addEventListener('dblclick',e=>zoom(.69));
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||guide.open)return;
 const k=e.key;
 if(e.target===track&&(k.startsWith('Arrow')||k==='Home'||k==='End'||k==='PageUp'||k==='PageDown'))return;
 if((k==='PageDown'||k==='PageUp')&&$('views').hidden&&$('exports').hidden){
  e.preventDefault();travelBy(k==='PageDown'?.1:-.1);return;
 }
 if(k==='Escape'){
  if(!$('views').hidden)$('vbtn').focus();else if(!$('exports').hidden)$('save').focus();
  closeMenus();return
 }
 if(k==='h'||k==='H'){$('about').click();return}
 if('123'.includes(k)&&k.length===1){setLight(+k-1);return}
 if(e.target.classList.contains('period')&&['ArrowLeft','ArrowRight'].includes(k)){
  const n=(periods.indexOf(e.target)+(k==='ArrowLeft'?2:1))%3;periods[n].focus();setLight(n);e.preventDefault();return
 }
 if(failure||!a)return;
 if(k==='Home'||k==='r'||k==='R'){go(island?5:park?8:0);return}
 if(k==='+'||k==='=')zoom(.82);else if(k==='-')zoom(1.22);
 else if(k.startsWith('Arrow')){
  let dx=k==='ArrowRight'?-32:k==='ArrowLeft'?32:0,dy=k==='ArrowDown'?32:k==='ArrowUp'?-32:0;
  if(e.shiftKey)pan(dx,dy);else orbit(dx,dy);
  update();
 }else return;
 e.preventDefault()
});
function adjust(){
 width=innerWidth;height=innerHeight;
 curve=harborPath();pauseTravel();
 if(selected<0&&!manual)state=tripPose(progress);
 if(failure){poster();return}
 if(!a)return;
 stop();if(selected>=0)state=pose(selected);
 a.size(width,height,1);render()
}
window.addEventListener('resize',()=>{clearTimeout(resizeTask);resizeTask=setTimeout(adjust,140)});
$('model').onclick=$('offline').onclick=()=>closeMenus();
$('capture').onclick=async()=>{
 closeMenus();
 let src=canvas;
 if(!preview.classList.contains('off')){
  await preview.decode();src=document.createElement('canvas');
  const aspect=innerWidth/innerHeight;
  src.width=Math.min(preview.naturalWidth,Math.round(preview.naturalHeight*aspect));src.height=Math.min(preview.naturalHeight,Math.round(preview.naturalWidth/aspect));
  src.getContext('2d').drawImage(preview,(src.width-preview.naturalWidth)/2,(src.height-preview.naturalHeight)/2);
 }else if(a){pauseTravel();stop();render()}
 src.toBlob(blob=>{
  if(!blob)return msg('Image could not be saved.');
  let link=document.createElement('a');link.download=(island?'Liberty-Island-':park?'Central-Park-':'Lower-Manhattan-')+['Day','Noon','Night'][t]+'.png';link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 },'image/png')
};
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();fallback()});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
requestAnimationFrame(()=>requestAnimationFrame(()=>{
 try{
  a=create(canvas);adjust();window.__ready=true;
 }catch(e){console.error(e);fallback()}
}));
