import {gunzipSync} from 'fflate';

// On static hosts with a per-file limit, join the two pieces on demand.
// The normal repository build serves both downloads as single files.
async function fetchAsset(link){
 const paths=[link.href,link.getAttribute('data-part')].filter(Boolean);
 const parts=await Promise.all(paths.map(async path=>{
  const res=await fetch(path);
  if(!res.ok)throw new Error('Download unavailable');
  return res.arrayBuffer();
 }));
 if(parts.length===1)return new Uint8Array(parts[0]);
 const bytes=new Uint8Array(parts[0].byteLength+parts[1].byteLength);
 bytes.set(new Uint8Array(parts[0]));
 bytes.set(new Uint8Array(parts[1]),parts[0].byteLength);
 return bytes;
}
let pending=false;
async function download(event){
 const link=event.currentTarget,model=link.id==='model';
 if(!model&&!link.hasAttribute('data-part'))return;
 event.preventDefault();
 if(pending)return;
 pending=true;
 const label=link.querySelector('small'),format=label.textContent;
 link.setAttribute('aria-busy','true');
 const progress=document.createElement('div');
 progress.setAttribute('role','status');
 progress.style.cssText='position:absolute;top:100px;left:50%;transform:translateX(-50%);border-radius:22px;padding:10px 18px;font-size:14px;z-index:8;color:white;white-space:nowrap';
 progress.className='glass';
 document.querySelector('main').append(progress);
 progress.textContent=model?'Preparing 3D model…':'Preparing offline viewer…';
 label.textContent='…';
 try{
  const bytes=await fetchAsset(link);
  const data=model&&bytes[0]===31?gunzipSync(bytes):bytes;
  if(model&&(data.length<20||data.length!==new DataView(data.buffer,data.byteOffset,12).getUint32(8,true)||new DataView(data.buffer,data.byteOffset,4).getUint32(0,true)!==0x46546c67))throw new Error('Incomplete model');
  const a=document.createElement('a');
  const url=URL.createObjectURL(new Blob([data],{type:model?'model/gltf-binary':'text/html'}));
  a.href=url;a.download=link.getAttribute('download');document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  progress.remove();
 }catch(e){
  progress.textContent='Download failed. Please try again.';
  setTimeout(()=>progress.remove(),4500);
 }finally{link.removeAttribute('aria-busy');label.textContent=format;pending=false}
}
for(const id of ['model','offline'])document.getElementById(id).addEventListener('click',download);
