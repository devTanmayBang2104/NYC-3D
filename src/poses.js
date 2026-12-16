let d=(506-67)/Math.sin(.36);
export const home={x:-760+Math.sin(.836)*Math.cos(.36)*d,y:67,z:476-Math.cos(.836)*Math.cos(.36)*d,radius:d,bearing:.836,pitch:.36,lens:1};
export const views=[
 home,
 {x:69,y:253,z:-1001,radius:815,bearing:1.63,pitch:.29,lens:1},
 {x:1490,y:30,z:-190,radius:756,bearing:-.272,pitch:.194,lens:1},
 {x:-133,y:16,z:103,radius:436,bearing:.945,pitch:.613,lens:1},
 {x:235,y:18,z:-340,radius:2075,bearing:.29,pitch:1.465,lens:1},
 {x:-2622,y:8,z:1608,pitch:.661,bearing:-.104,radius:451,lens:.572},
 {x:-2576.94,y:72,z:1638.4,pitch:.418,bearing:-.43,radius:101,lens:.68},
 {x:-2540,y:55,z:1661,pitch:.042,bearing:.71,radius:475,lens:.40}
];
export function pose(i=0){
 let v={...views[i]},a=innerWidth/innerHeight;
 if(i===5&&a<1.36)v.radius*=1.36/Math.max(1.22,a);
 if(a<.96){
  if(i===0){v.x-=84;v.z-=70;v.bearing=.715;v.radius*=1.11;v.pitch=.36}
  if(i===1){v.radius*=.925}
  if(i===2){v.radius*=1.19;v.bearing=-.094;v.pitch=.27}
  if(i===3){v.radius*=1.12;v.bearing=.59}
  if(i===4){v.radius*=1.17;v.bearing=.34}
  if(i===5){v.x=-2619;v.z=1592;v.bearing=-.57;v.pitch=.79;v.radius=475*Math.max(1,.745/a)}
  if(i===6){v.radius=94*Math.max(1,.38/a)}
  if(i===7){v.x=-2560;v.z=1647;v.bearing=.739;v.pitch=.046;v.radius=485*Math.max(1,.41/a)}
 }
 return v;
}
