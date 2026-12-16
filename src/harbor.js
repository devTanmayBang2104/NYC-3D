import {pose} from './poses.js'
export const endOfTrip=1.24;
export const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
const blend=(a,b,f)=>a+(b-a)*f;
export function harborPath(){
 const slim=limit((1.31-innerWidth/innerHeight)/.7,0,1)
 const stop=(x,y,z,bearing,pitch,radius,lens,phoneBearing,phonePitch,phoneScale)=>({
  x,y,z,bearing:blend(bearing,phoneBearing,slim),pitch:blend(pitch,phonePitch,slim),radius:radius*blend(1,phoneScale,slim),lens
 });
 // A single camera follows a continuous line across the mapped harbor.
 // As it pulls back, first frame both shores, then keep the island in
 // the foreground as the camera descends toward the monument.
 const keys=[
  [0,pose(0)],
  [.16,stop(-300,67,-80,.65,.46,1940,1,.78,.49,1.08)],
  [.36,stop(-1425,46,668,.465,.515,2950,1,.86,.58,1)],
  [.48,stop(-1830,43,980,.51,.425,2430,.99,.843,.55,1.08)],
  [.63,stop(-2130,26,1200,.574,.313,1610,.856,.83,.44,1.145)],
  [.75,stop(-2320,19,1320,.59,.244,1110,.75,.80,.39,1.18)],
  [.88,stop(-2594,14,1574,.287,.425,667,.661,.215,.59,1.28)],
  [1,pose(5)],
  [1.12,stop(-2587,40,1629,-.293,.58,213,.619,-.525,.608,1.14)],
  [endOfTrip,pose(6)]
 ];
 // Shape-preserving cubic interpolation with a shared tangent at each stop.
 const props=Object.keys(keys[0][1]);
 const values=keys.map(([p,q])=>[p,{...q,radius:Math.log(q.radius)}]);
 const slope=(i,k)=>(values[i+1][1][k]-values[i][1][k])/(values[i+1][0]-values[i][0]);
 const tangents=values.map((_,i)=>Object.fromEntries(props.map(k=>{
  if(!i||i===values.length-1)return [k,slope(i?i-1:0,k)];
  const a=slope(i-1,k),b=slope(i,k);
  return [k,a*b>0?2*a*b/(a+b):0];
 })));
 return p=>{
  if(p<=0){const s={...keys[0][1]};s.radius*=Math.exp(p*3.9);return s}
  if(p>=endOfTrip)return {...keys.at(-1)[1]};
  const i=values.findIndex(([v])=>v>p)-1;
  const [left,a]=values[i],[right,b]=values[i+1],d=right-left;
  const t=(p-left)/d,u=1-t,f=t*t*(3-2*t),s={};
  for(const k of props)s[k]=blend(a[k],b[k],f)+d*t*u*(u*tangents[i][k]-t*tangents[i+1][k]);
  s.radius=Math.exp(s.radius);
  return s
 }
}
