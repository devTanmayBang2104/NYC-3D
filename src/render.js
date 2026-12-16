import * as T from 'three'
import {build,motionLayer} from './city.js'
import * as shader from './shaders.js'
import {rand,resetSeed} from './geom.js'
function facadeTexture(){
 resetSeed(47);
 let n=16,w=n*32,data=new Uint8Array(w*w*4*6);
 for(let s=1;s<=6;s++)for(let i=0;i<32;i++){
  let dark=rand()<.26,floor=rand()*.45;
  for(let j=0;j<32;j++){
   let br=rand()*.35+floor+.20;
   let lit=rand()<(dark?.075:.37);
   let bulb=lit?.39+.61*Math.pow(rand(),.8):0;
   let cool=rand()<(s===1?.18:.38);
   let blinds=rand()<.28?rand()*.75:0,metal=s===2||s===5;
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let u=x/n,v=y/n,k=4*((s-1)*w*w+(i*n+y)*w+(j*n+x));
    let panel=s===1?x>=3&&x<13&&y>2&&y<=12:s===6?x>=4&&x<12&&y>=4&&y<=12:s===3?x>1&&x<14:s===4?y>=3&&y<=12:s===2?x>0&&y>0:y>0;
    let rim=s===3?x===1||x===14:s===1?x===2||x===13||y===2||y===13:s===4?y===13||y===2:y===0;
    let glow=panel?bulb:0,ref=panel?br:rim?.20:.79;
    if(panel&&s===3&&y<4){ref*=.35;glow=0}
    if(panel&&s===4&&x===0){ref*=.6;glow*=.3}
    if(panel&&metal&&y<3){ref*=.58;glow*=.17}
    if(panel&&v>1-blinds){ref=.78;glow*=.48}
    if(panel&&y===12){glow*=1.32;ref*=.61}
    if(panel&&x===7&&s===1){ref*=.5;glow*=.38}
    data[k]=panel?255:s===5?169:0;
    data[k+1]=Math.min(255,ref*250);
    data[k+2]=Math.min(255,(cool?0:glow)*255);
    data[k+3]=Math.min(255,(cool?glow:0)*255);
   }
  }
 }
 let tex=new T.DataArrayTexture(data,w,w,6);
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=2;tex.needsUpdate=true;
 return tex
}
function noise(){
 const data=new Uint8Array(256*256);
 for(let i=0;i<data.length;i++)data[i]=Math.floor(rand()*256);
 const t=new T.DataTexture(data,256,256,T.RedFormat);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t
}
export function create(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
 const gl=renderer.getContext(),dbg=gl.getExtension("WEBGL_debug_renderer_info");
 const software=dbg&&/swiftshader|llvmpipe/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL));
 const small=innerWidth<680||navigator.deviceMemory<=4;
 console.log('WebGL',software?'software':'hardware',small);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(51.75,1,6,34000);
 const solid=new T.Group();
 scene.add(solid);
 let mapRes=small?2048:3072;
 let uniforms={};
 const u=(key,value)=>{uniforms[key]={value};return value};
 const set=(key,v)=>uniforms[key].value=v;
 u('texel',1/mapRes);u('localScale',1);u('shadowAmount',1);u('coastMix',0);u('parkLight',0);u('mirrorHeight',-100);
 u('night',0);u('noon',0);u('stamp',0);
 u('tNoise',noise());u('facades',facadeTexture());
 u('sunMap',null);u('fromTop',null);u('topMatrix',new T.Matrix4());u('lightMatrix',new T.Matrix4());
 let sun=u('sun',new T.Vector3(-.95,.54,-.16).normalize());
 u('reflectVP',new T.Matrix4());u('inverseProjection',camera.projectionMatrixInverse);u('cameraWorld',camera.matrixWorld);
 let mirror=new T.WebGLRenderTarget(512,512,{depthBuffer:true,generateMipmaps:false});
 u('mirrorMap',mirror.texture);
 const material=(vertexShader,fragmentShader,extra={})=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide,...extra});
 const city=material(shader.cityVert,shader.cityFrag);
 function addGeometry(container,mat,o){
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(o.p,3));
  geo.setAttribute('normal',new T.BufferAttribute(o.n,3,true));
  geo.setAttribute('aTint',new T.BufferAttribute(o.c,4,true));
  geo.setAttribute('uv',new T.BufferAttribute(o.uv,2));
  geo.setIndex(new T.BufferAttribute(o.i,1));
  let mesh=new T.Mesh(geo,mat);
  mesh.name=o.name;mesh.matrixAutoUpdate=false;mesh.frustumCulled=true;container.add(mesh);
 }
 const lakes=new T.Group();
 const lakeMaterial=material(shader.seaVert,shader.lakeFrag);
 scene.add(lakes);
 let gs=build(o=>o.name==='Central Park waters'?addGeometry(lakes,lakeMaterial,o):addGeometry(solid,city,o));
 let lightScene,moveMat,prevSmall=false,fullW,fullH;
 function moving(){
   if(!lightScene){
    lightScene=new T.Scene();moveMat=material(shader.cityVert,shader.motionFrag);
    motionLayer(o=>addGeometry(lightScene,moveMat,o));
    const sea=new T.Mesh(new T.PlaneGeometry(35000,35000).rotateX(-Math.PI/2),new T.MeshBasicMaterial());
    lightScene.add(sea);
   }
   let night=uniforms.night.value>.5;
   lightScene.children.at(-1).material.color.setHex(night?0x0c2034:uniforms.noon.value>.5?0x296681:0x255054);
   renderer.setClearColor(night?0x1c2947:0xabc9de);
   if(!prevSmall){
    let r=Math.min(1.,Math.sqrt(350000/(fullW*fullH)));
    renderer.setSize(Math.round(fullW*r),Math.round(fullH*r),false);prevSmall=true;
   }
   renderer.render(lightScene,camera);
 }
 const depthMat=new T.ShaderMaterial({
  vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'void main(){gl_FragColor=vec4(1.);}',colorWrite:false,side:T.DoubleSide
 });
 const extra=new T.Group();scene.add(extra);
 const lightGeo=new T.BufferGeometry(),lp=[],colors=[];
 for(let i=0;i<gs.lights.length;i+=4){let [x,y,z,s]=gs.lights.slice(i,i+4); lp.push(x,y,z);colors.push(s===9?1:0)}
 lightGeo.setAttribute('position',new T.Float32BufferAttribute(lp,3));
 lightGeo.setAttribute('red',new T.Float32BufferAttribute(colors,1));
 u('pscale',1);
 let luminous=new T.Points(lightGeo,material(`
  attribute float red;
  varying float isRed;
  uniform float pscale;
  void main(){
   vec4 pt=viewMatrix*vec4(position,1.);
   isRed=red;
   gl_Position=projectionMatrix*pt;
   float scale=distance(position.xz,vec2(-2639.,1570.))<300.?.43:1.;
   gl_PointSize=clamp(13400.*scale*pscale/max(1.,-pt.z),3.4,44.*scale);
  }`,`
  varying float isRed;uniform float night;
  void main(){
   float f=length(gl_PointCoord-vec2(.5))*2.;
   float a=(.55*pow(max(0.,1.-f),2.8)+1.45*exp(-f*f*77.))*night;
   gl_FragColor=vec4(mix(vec3(1.,.66,.274),vec3(1.,.084,.023),isRed),a);
  }`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 extra.add(luminous);
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),material(shader.skyVert,shader.skyFrag,{depthWrite:false,depthTest:true}));
 sky.frustumCulled=false;sky.renderOrder=3;extra.add(sky);
 const sea=new T.Mesh(new T.PlaneGeometry(42000,42000).rotateX(-Math.PI/2),material(shader.seaVert,shader.seaFrag));
 sea.frustumCulled=false;sea.renderOrder=2;extra.add(sea);
 function depthBuffer(size,compare){
  let tex=new T.DepthTexture(size,size,T.UnsignedIntType);
  if(compare){
   tex.compareFunction=T.LessEqualCompare;
   tex.magFilter=tex.minFilter=T.LinearFilter;
  }
  const rt=new T.WebGLRenderTarget(size,size,{depthTexture:tex});return rt;
 }
 function caster(cam,buf,texture,mtx){
  extra.visible=false;
  cam.updateMatrixWorld();scene.overrideMaterial=depthMat;
  renderer.setRenderTarget(buf);
  renderer.render(scene,cam);
  renderer.setRenderTarget(null);
  scene.overrideMaterial=null;extra.visible=true;
  set(texture,buf.depthTexture);
  uniforms[mtx].value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 }
 let top=depthBuffer(small?1024:2048,false),shadow=depthBuffer(mapRes,true);
 let focus=null,sunNoon=null;
 function focusShadows(island){
  if(island===focus)return;
  focus=island;sunNoon=null;
  const [r,x,z]=focus===2?[2150,4089,-8720]:focus===3?[2080,2290,-4580]:focus===4?[875,3775,-8020]:focus?[255,-2639,1570]:[1550,390,-490];
  set('localScale',r/1550);
  let ctop=new T.OrthographicCamera(-r,r,r,-r,0,1000);
  ctop.position.set(x,800,z);ctop.up.set(0,0,-1);ctop.lookAt(x,0,z);
  caster(ctop,top,'fromTop','topMatrix');
 }
 function illuminate(midday){
  sunNoon=midday;
  sun.set(...(midday?[-.14,1,.33]:[-.95,.53,-.15])).normalize();
  if(focus>=2)sun.set(...(midday?[-.21,1,-.31]:[-.93,.82,-.14])).normalize();
  const r=focus===4?840:focus>=2?2250:focus?272:1270;
  let cam=new T.OrthographicCamera(-r,r,r,-r,10,5800);
  const target=new T.Vector3(...(focus===2?[4089,50,-8720]:focus===3?[2290,75,-4580]:focus===4?[3775,39,-8020]:focus?[-2639,24,1570]:[375,82,-437]));
  cam.position.copy(target).addScaledVector(sun,2900);cam.lookAt(target);
  caster(cam,shadow,'sunMap','lightMatrix');
 }
 const reflectCam=new T.PerspectiveCamera();
 const aim=new T.Vector3(0,0,0);
 let w,h,s=1;
 function size(W,H,density){
  w=W;h=H;
  let ratio=Math.min(devicePixelRatio||1,small?1.6:1.9,Math.sqrt(3800000/(W*H)))*density;
  fullW=Math.round(w*ratio);fullH=Math.round(h*ratio);renderer.setSize(fullW,fullH,false);prevSmall=false;
  set('pscale',h*ratio/950);
  const fov=2*Math.atan(.483*(w/h<1.22?Math.min(1.35,1.22*h/w):1))*180/Math.PI;
  camera.fov=fov;
  camera.aspect=w/h;camera.updateProjectionMatrix();
  let rs=Math.min(.73,1280/w);
  mirror.setSize(Math.round(w*rs),Math.round(h*rs));
 }
 function draw(state,lighting,quick=false,crossing=false){
  let {x,z,y,radius,bearing,pitch}=state;
  aim.set(x,y,z);
  if(y===67&&radius<930&&pitch<.7){
   y+=(1.-Math.max(0.,(radius-190)/740))*Math.max(0.,(.7-pitch)) * 387.;
   aim.y=y;
  }
  let q=radius*Math.cos(pitch);
  camera.position.set(x-q*Math.sin(bearing),y+radius*Math.sin(pitch),z+q*Math.cos(bearing));
  camera.near=Math.min(9,Math.max(.85,radius*.009));
  camera.zoom=1/(state.lens||1);
  camera.lookAt(aim);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  let [day,mid,night]=lighting;set('night',night);set('noon',mid);
  if(quick&&software){moving();return}
  if(prevSmall){renderer.setSize(fullW,fullH,false);prevSmall=false}
  // Fade between the two shadow extents where the camera is over water.
  const distance=Math.hypot(x+2639,z-1570);
  const smooth=t=>{const f=Math.min(1,Math.max(0,t));return f*f*(3-2*f)};
  const north=smooth((-z-3920)/2850);
  set('parkLight',north);
  set('shadowAmount',smooth(Math.min(Math.abs(distance-920),Math.abs(z+2700),Math.abs(z+6450))/280));
  set('coastMix',smooth((1350-distance)/810));
  focusShadows(z< -6450?(radius<610&&z> -8610&&z< -7400?4:2):z< -2700?3:distance<920?1:0);
  if(sunNoon!==(mid>.51))illuminate(mid>.51);
  if(!quick||crossing){
   reflectCam.projectionMatrix.copy(camera.projectionMatrix);
   const plane=north*(8+6*smooth((-z-8420)/420));
   reflectCam.position.copy(camera.position);reflectCam.position.y=2*plane-camera.position.y;
   reflectCam.lookAt(x,2*plane-y,z);reflectCam.updateMatrixWorld();
   uniforms.reflectVP.value.multiplyMatrices(reflectCam.projectionMatrix,reflectCam.matrixWorldInverse);
   lakes.visible=sky.visible=sea.visible=false;luminous.visible=night>.01;
   renderer.setClearColor(new T.Color(.57-.48*night,.685-.53*night,.75-.51*night).convertSRGBToLinear());
   set('mirrorHeight',north>0?plane-.08:-100);
   renderer.setRenderTarget(mirror);renderer.render(scene,reflectCam);renderer.setRenderTarget(null);
   set('mirrorHeight',-100);
   lakes.visible=sky.visible=sea.visible=true;
  }
  luminous.visible=night>.01;
  renderer.render(scene,camera);
 }
 return {draw,size,camera,renderer,software};
}
