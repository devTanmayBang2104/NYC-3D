import {gunzipSync} from 'fflate';
const model=document.getElementById('model');
const label=model.querySelector('small');
let pending=false;
model.addEventListener('click',async event=>{
 event.preventDefault();
 if(pending)return;
 pending=true;
 model.setAttribute('aria-busy','true');
 const progress=document.createElement('div');
 progress.setAttribute('role','status');
 progress.style.cssText='position:absolute;top:100px;left:50%;transform:translateX(-50%);border-radius:22px;padding:10px 18px;font-size:14px;z-index:8;color:white;white-space:nowrap';
 progress.className='glass';
 document.querySelector('main').append(progress);
 progress.textContent='Preparing 3D model…';
 label.textContent='…';
 try{
  const res=await fetch(model.href);
  if(!res.ok)throw new Error('Download unavailable');
  const bytes=new Uint8Array(await res.arrayBuffer());
  const data=bytes[0]===31?gunzipSync(bytes):bytes;
  if(data.length<20||data.length!==new DataView(data.buffer,data.byteOffset,12).getUint32(8,true)||new DataView(data.buffer,data.byteOffset,4).getUint32(0,true)!==0x46546c67)throw new Error('Incomplete model');
  const a=document.createElement('a');
  const url=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));
  a.href=url;a.download='Lower-Manhattan.glb';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  progress.remove();
 }catch(e){
  progress.textContent='Download failed. Please try again.';
  setTimeout(()=>progress.remove(),4500);
 }finally{model.removeAttribute('aria-busy');label.textContent='GLB';pending=false}
});
