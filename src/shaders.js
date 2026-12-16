const common=`
uniform float night,noon,stamp,parkLight,mirrorHeight;
uniform vec3 sun;
uniform sampler2D tNoise;
float sat(float f){return clamp(f,0.,1.);}
float noise2(vec2 p){return texture2D(tNoise,p/256.).r;}
float hash12(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));
 p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
vec3 fogColor(){
 return mix(mix(vec3(.73,.808,.847),vec3(.696,.844,.936),noon),vec3(.111,.174,.297),night);
}
float haze(float d){return 1.-exp(-max(0.,d-490.)*mix(.000103,.000083,noon)*(1.-.28*parkLight)*(1.+smoothstep(5400.,12300.,d)));}
vec3 finishColor(vec3 c,float dist){
 float f=haze(dist);
 c=mix(c,fogColor(),f);c=mix(c,fogColor(),smoothstep(8250.,12300.,dist));
 float grain=hash12(gl_FragCoord.xy)-.5;
 c=(c-.42)*1.056+.42;
 return c+grain*.018;
}
`;
export const cityVert=`
attribute vec4 aTint;
varying vec3 P,N;
varying vec4 C;
varying vec2 UV;
void main(){
 P=position;N=normal;C=aTint;UV=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const shadows=`
uniform highp sampler2DShadow sunMap;
uniform sampler2D fromTop;
uniform mat4 lightMatrix,topMatrix;
uniform float texel,localScale,shadowAmount,coastMix;
float shadow(vec3 p,vec3 n){
 vec4 t=lightMatrix*vec4(p+n*0.65*localScale,1.);
 vec3 sc=t.xyz*.5+.5;
 float edge=max(abs(t.x),abs(t.y));
 if(edge>.996)return 1.;
 sc.z-=.00011*localScale;
 float w=texel*.665;
 float m=texture(sunMap,sc+vec3(w,w*.4,0.))+texture(sunMap,sc+vec3(-w,-w*.4,0.))+texture(sunMap,sc+vec3(-w*.4,w,0.))+texture(sunMap,sc+vec3(w*.4,-w,0.));
 return mix(1.,.25*m,shadowAmount*(1.-smoothstep(.90,.995,edge)));
}
float occ(vec2 st,float h,float radius){
 float terrain=800.-1000.*texture2D(fromTop,st).x;
 return sat((terrain-h-.6*localScale)/radius);
}
float ao(vec3 p,vec3 n){
 vec4 o=topMatrix*vec4(p+n*1.15*localScale,1.);
 if(max(abs(o.x),abs(o.y))>.98)return .91;
 vec2 k=o.xy*.5+.5;
 float count=0.;
 vec2 x=vec2(1.,0.),y=vec2(0.,1.);
 float offset=1./(3100.*localScale);
 vec2 b=vec2(n.x,-n.z);
 for(int i=0;i<2;i++){
  float r=(i==0?5.:25.)*localScale;
  vec2 u=(b*r*.79)*offset+k;
  count+=occ(u+x*r*offset,p.y,r*1.3)+occ(u-x*r*offset,p.y,r*1.3);
  count+=occ(u+y*r*offset,p.y,r*1.3)+occ(u-y*r*offset,p.y,r*1.3);
  x=vec2(.7,.7);y=vec2(.7,-.7);
 }
 return mix(.91,1.-count*.042,shadowAmount);
}
`;
export const cityFrag=common+shadows+`
uniform sampler2DArray facades;
varying vec3 P,N;
varying vec4 C;
varying vec2 UV;
void main(){
 if(P.y<mirrorHeight)discard;
 vec3 eye=cameraPosition-P;
 float dist=length(eye);
 vec3 V=eye/dist;
 vec3 n=normalize(N);
 if(!gl_FrontFacing)n=-n;
 int style=int(C.a*255.+.5);
 float light=max(dot(n,sun),0.);
 vec3 base=C.rgb;
 float glo=0.;
 vec3 shine=vec3(0.),em=vec3(0.);
 float aoFactor=ao(P,n);
 float sh=light>.01?shadow(P,n):0.;
 float ambient=.81+.19*n.y;
 float sky=sat((P.y-8.)/210.);
 vec3 amb=mix(vec3(.50,.635,.787),vec3(.64,.744,.847),noon)*ambient*(.94+.23*sky);
 vec3 direct=mix(vec3(1.065,.795,.449),vec3(.683,.631,.551),noon);
 float sunlit=sh*light;
 vec3 irr=amb*aoFactor+direct*sunlit*mix(.8,1.,aoFactor);
 if(style<=6)irr+=vec3(.128,.14,.127)*parkLight;
 vec3 moon=mix(vec3(.126,.176,.267),vec3(.23,.358,.548),.19+.56*max(0.,dot(n,normalize(vec3(.38,.8,-.46))))+.25*sky);
 if(style>=1&&style<=6){
  bool glass=style==2||style==5;bool tower=style==5;
  float pitch=style==1?2.8:(style==6?3.25:(style==3?5.15:(tower?2.3:2.14)));
  float floorH=style==1?3.72:(style==6?3.18:(tower?4.05:3.96));
  vec2 uv=vec2(UV.x/pitch,UV.y/floorH);
  float key=fract(dot(base,vec3(9.39,4.3,11.78)));
  vec4 tile=texture(facades,vec3(uv/32.+vec2(key,0.),float(style-1)));
  float win=tile.r;
  vec3 R=reflect(-V,n);
  float hor=pow(1.-sat(dot(n,V)),4.);
  vec2 world=R.xz*10.+vec2(P.x+P.z,P.y)*.009;
  float blocks=floor(world.x*7.+world.y*3.);
  float pat=noise2(vec2(blocks,23.21));
  float skyFrac=smoothstep(-.15,.475,R.y*.52+(P.y-105.)*.00164+pat*.24-.146);
  float cloud=noise2(R.xz*15.+R.y*7.)*.56+noise2(R.xz*49.+R.y*25.)*.24+noise2(R.xz*93.)*.2;
  vec3 skyRef=mix(vec3(.29,.49,.66),vec3(.905,.921,.909),smoothstep(.28,.72,cloud));
  skyRef=mix(skyRef,vec3(.23,.59,.855),noon*.65);
  vec3 room=mix(vec3(.108,.166,.203)+pat*.119,skyRef,skyFrac);
  vec3 pane=mix(base*vec3(.68,.79,.9),room,glass?.50:.61);
  if(!glass)pane=mix(vec3(.11,.16,.20),room,.24);
  if(style==3)pane*=.56;
  if(style==4)pane*=.8;
  pane*=.758+tile.g*.465;
  if(glass){
   float r=world.x*4.+world.y*6.;
   float silhouette=smoothstep(pat*.58-.13,pat*.58-.11,skyFrac);
   pane*=.715+.35*silhouette;
   pane+=vec3(.20,.135,.076)*pow(pat,3.)*smoothstep(.12,.52,skyFrac)*(1.-smoothstep(.65,1.,skyFrac));
   pane+=vec3(.055,.066,.072)*tile.g;
   pane*=1.+.28*(noise2(vec2(floor(UV.y*.28),1.))-.5);
  }
  pane+=vec3(.15,.17,.18)*hor;
  float glint=pow(sat(dot(R,sun)),55.)*sh;
  vec3 frame=glass?mix(base,vec3(.72,.79,.794),tower?.36:.25):base;
  vec3 surface=mix(frame,pane,win);
  float grout=.78+.29*tile.g;
  shine=vec3(1.,.84,.61)*glint*win*.65;
  if(tower)shine+=skyRef*pow(skyFrac,1.5)*.14;
  if(tower&&P.y>330.)shine+=vec3(.173,.152,.128)*smoothstep(330.,435.,P.y)*sunlit*.85;
  vec3 dark=mix(frame,vec3(.108,.17,.255)+base*.16,win);
  vec3 c=mix(surface*irr*grout+shine,dark*moon*aoFactor,night);
  vec3 windows=tile.b*vec3(1.17,.805,.447)+tile.a*vec3(.858,1.01,1.10);
  c+=windows*(night*((glass?.74:.94)+min(1.,dist*.00037))+.026);
  if(style==5)c+=vec3(.014,.054,.09)*sky*night;
  if(tower&&P.y>345.)c+=vec3(.08,.155,.275)*smoothstep(345.,423.,P.y)*night;
  gl_FragColor=vec4(finishColor(c,dist),1.);
  return;
 }
 if(style==8)em=vec3(1.32,.856,.4);
 if(style==9)em=vec3(1.62,.06,.016);
 if(style==10)em=base*vec3(.905,.738,.556)+.05;
 if(style==11){
  vec2 st=P.xz;
  base*=.85+.17*noise2(st*.51)+.13*noise2(st*2.5);
  base*=.95+.13*noise2(floor(st/5.));
 }
 if(style==12){
  irr+=vec3(.049,.042,.017);
  base*=.64+.48*noise2(P.xz*1.84+P.y)+.21*noise2(P.xy*.6);
 }
 if(style==13||style==14||style==15){
  base*=.86+.21*noise2(P.xz*.19)+.08*noise2(P.xz*2.);
  if(style==13&&dist>1800.){
   vec2 st=mat2(.935,.354,-.354,.935)*P.xz;
   vec2 parcel=vec2(103.,238.);
   vec2 lot=floor(st/vec2(25.,16.));
   float w=hash12(lot);
   float road=step(.14,fract(st.x/parcel.x))*step(.08,fract(st.y/parcel.y));
   float shade=.55+.45*smoothstep(.12,.38,fract(st.x/parcel.x));
   w=road*shade*mix(.35,1.20,w);
   w*=.79+.34*hash12(floor(st/4.));
   base=mix(base,mix(vec3(.154,.155,.157),vec3(.94,.815,.711),w),sat((dist-1800.)/1150.));
   em+=vec3(1.,.615,.28)*smoothstep(.65,1.,w)*.50;
  }
  if(style==15)em=vec3(.405,.19,.065)*(.45+noise2(P.xz*.08));
 }
 if(style==21){
  float fill=.4+.6*max(0.,dot(n,normalize(vec3(.47,-.55,.84))));
  float course=noise2(vec2(floor((P.x+P.z)*1.6),floor(P.y*2.8)));
  base*=.946+.108*course;
  irr+=vec3(.119,.094,.073)*aoFactor;
  em=base*vec3(1.04,.86,.67)*fill*aoFactor*(.22+.78*smoothstep(5.,22.,P.y));
 }
 if(style==22){
  float flood=max(0.,dot(n,normalize(vec3(.38,-.29,.91))));
  float side=max(0.,dot(n,normalize(vec3(-.87,.3,-.2))));
  float bounce=max(0.,dot(n,normalize(vec3(.24,.35,.90))));
  base=mix(base,vec3(.86,.941,.927),.18*base.g);
  irr+=vec3(.42,.346,.29)*(.36+.91*bounce)*aoFactor;
  em=base*vec3(1.16,.965,.92)*(.25+.67*flood+.39*side)*aoFactor;
 }
 if(style==23){irr+=vec3(.59,.42,.29);em=vec3(1.28,.783,.219)*(.82+.43*n.y);}
 if(style==25){
  float fleck=noise2(P.xz*.71+P.y*.37)*.35+noise2(P.xy*.43+P.z*.41)*.36+noise2(P.xz*2.1)*.29;
  base*=.465+1.08*fleck;
  irr+=vec3(.047,.073,.035)*(.88+.42*n.y);
  irr*=.855+.145*n.y;
  em=base*vec3(.052,.071,.061)*(.45+.5*n.y);
 }
 if(style==26){
  base*=.83+.135*noise2(P.xz*.09)+.21*noise2(P.xz*.72);
  irr*=vec3(.808,.862,.814);
  float striping=step(.5,fract((P.x+.18*P.z)/21.));
  base*=1.-.045*striping;
  float lamp=pow(noise2(P.xz*.035),5.);
  em=vec3(.265,.165,.047)*lamp;
 }
 if(style==16)em=vec3(.16,.35,.37);
 vec3 c=base*mix(irr,moon*aoFactor,night)+em*night;
 if(coastMix>0.&&noon>.0&&dist<1550.){
  vec3 hot=max(vec3(0.),c*.861-.68);
  c=mix(c,min(c*.861,vec3(.68))+.31*(1.-exp(-hot/.31)),noon*coastMix*(1.-smoothstep(1200.,1550.,dist)));
 }
 if(P.y<6.&&P.y>2.3&&style!=15){
  float lp=noise2(P.xz*.043);
  c+=vec3(.235,.127,.047)*pow(lp,4.)*night;
 }
 gl_FragColor=vec4(finishColor(c,dist),1.);
}
`;
export const seaVert=`
varying vec3 P;
uniform mat4 reflectVP;
varying vec4 vMirror;
void main(){
 P=position;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 vMirror=reflectVP*vec4(P,1.);
}`;
export const seaFrag=common+shadows+`
varying vec3 P;
varying vec4 vMirror;
uniform sampler2D mirrorMap;
void main(){
 vec3 view=cameraPosition-P;float d=length(view);view/=d;
 vec2 p=P.xz;
 p=mat2(.864,.504,-.504,.864)*p;
 vec2 uv=p*vec2(.67,1.13);
 float rip=noise2(uv+vec2(0.,stamp*.16));
 float wave=noise2(uv*.35+vec2(stamp*.18,-stamp*.1));
 float fold=noise2(p*.052);
 float large=noise2(p*.011);
 float f=sat(.94-view.y);
 vec2 rm=vMirror.xy/vMirror.w*.5+.5;
 vec2 drift=vec2((rip-.5)*.008+(wave-.5)*.006,(wave-.5)*.024+(rip-.5)*.043+(fold-.5)*.018);
 vec3 ref=texture2D(mirrorMap,rm+drift).rgb;
 vec3 sky=mix(vec3(.051,.162,.157),vec3(.068,.347,.416),noon);
 sky+=vec3(.121,.156,.167)*(1.-smoothstep(480.,1550.,d))*coastMix*(1.-.67*noon);
 sky=mix(sky,vec3(.023,.092,.161),night);
 float sunlit=mix(.59,1.,shadow(P,vec3(0.,1.,0.)));
 vec3 water=sky*(.87+.14*large+.10*fold)*mix(sunlit,1.,night);
 float fres=.114+.76*pow(f,2.);
 water=mix(water,ref,fres);
 float glitter=smoothstep(.64,.99,rip*.58+.42*wave);
 water+=vec3(.91,1.,1.)*(rip*.066+wave*.041+glitter*.12-.051)*mix(sunlit,.39,night);
 water+=pow(max(dot(reflect(-view,normalize(vec3((wave-.5)*.35,1.,(rip-.5)*.36))),sun),0.),180.)*vec3(.38,.342,.275)*(1.-night);
 water+=night*ref*vec3(1.1,.87,.66)*(.32+glitter*.64);
 gl_FragColor=vec4(finishColor(water,d),1.);
}`;
export const lakeFrag=common+shadows+`
varying vec3 P;
varying vec4 vMirror;
uniform sampler2D mirrorMap;
void main(){
 vec3 v=cameraPosition-P;float d=length(v);v/=d;
 vec2 p=P.xz;
 float a=noise2(p*vec2(.19,.46)),b=noise2(p*vec2(.34,.98)),q=noise2(p*.015);
 vec2 rm=.5+.5*vMirror.xy/vMirror.w;
 vec2 ripple=vec2((a-.5)*.009,(b-.5)*.035+(a-.5)*.018);
 vec3 refl=texture2D(mirrorMap,rm+ripple).rgb;
 float edge=shadow(P,vec3(0.,1.,0.));
 float glint=pow(sat(1.-length(p-vec2(4330.,-9130.))*.0021),1.46);
 vec3 blue=mix(vec3(.169,.386,.559),vec3(.145,.457,.658),noon);
 blue+=vec3(.315,.244,.164)*glint;
 blue*=.91+.11*q+.054*a;
 float f=pow(1.-sat(v.y),3.);
 vec3 water=mix(blue,refl,.053+.40*f)*(.61+.39*edge);
 water=mix(water,vec3(.021,.079,.149)+refl*(.435+f),night);
 water+=vec3(.132,.157,.164)*((a-.5)*.37+(b-.5)*.35)*(1.-.69*night);
 gl_FragColor=vec4(finishColor(water,d),1.);
}`;
export const skyVert=`
varying vec3 dir;
uniform mat4 inverseProjection;
uniform mat4 cameraWorld;
void main(){
 dir=(cameraWorld*vec4((inverseProjection*vec4(position.xy,1.,1.)).xyz,0.)).xyz;
 gl_Position=vec4(position.xy,1.,1.);
}`;
export const skyFrag=common+`
varying vec3 dir;
float clouds(vec2 q){
 float a=noise2(q)*.47;
 q=mat2(1.64,1.15,-1.15,1.64)*q;a+=noise2(q)*.256;
 q=mat2(1.64,1.15,-1.15,1.64)*q;a+=noise2(q)*.146;
 q=mat2(1.64,1.15,-1.15,1.64)*q;a+=noise2(q)*.079;
 q=mat2(1.64,1.15,-1.15,1.64)*q;a+=noise2(q)*.049;return a;
}
void main(){
 vec3 v=normalize(dir);
 float y=max(0.,v.y+.021);
 float g=pow(sat(1.-max(0.,y)),9.);
 vec3 c=mix(mix(vec3(.156,.402,.648),vec3(.069,.374,.723),noon),fogColor(),g);
 float glow=pow(sat(dot(sun,v)),6.);
 c+=glow*vec3(.46,.296,.122);
 vec2 q=v.xz/(max(-.02,v.y)+.087)*1.053+vec2(43.,56.);
 float f=clouds(q);
 float f2=clouds(q+vec2(.23,.13));
 float cover=smoothstep(.226+.198*noon,.589+.115*noon,f);
 vec3 cloudCol=mix(vec3(.324,.495,.635),vec3(.943,.934,.905),sat(.81-(f2-.42)*1.84+(f-f2)*3.));
 cloudCol=mix(cloudCol,vec3(1.),noon*.435);
 c=mix(c,cloudCol,cover*.79*smoothstep(-.007,.032,v.y));
 vec3 clearSky=mix(vec3(.024,.426,.87),vec3(.81,.888,.945),pow(sat(1.-y),5.2));
 float bank=smoothstep(.50,.647,f+.048*(f2-.5))*smoothstep(-.01,.045,y);
 c=mix(c,mix(clearSky,vec3(.94,.953,.961),bank*.96),parkLight*.92);
 c+=vec3(1.,.68,.39)*pow(sat(dot(sun,v)),500.);
 vec3 nightSky=mix(vec3(.014,.035,.101),vec3(.128,.205,.345),pow(1.-y,10.));
 nightSky+=cover*vec3(.082,.071,.088)*smoothstep(0.,.24,y);
 vec2 sp=v.xz/(1.+y)*790.;
 float star=hash12(floor(sp)),starLight=smoothstep(.993,1.,star)*pow(sat(1.-length(fract(sp)-.5)*2.),2.);
 nightSky+=starLight*sat(y*13.)*1.23;
 float m=length(v-normalize(vec3(.931,.034,-.376)));
 nightSky+=vec3(.84,.88,.96)*(.084*exp(-m*16.)+.161*exp(-m*72.)+.87*(1.-smoothstep(.009,.010,m)));
 c=mix(c,nightSky,night);
 c=mix(fogColor(),c,smoothstep(-.04,.005,v.y));
 gl_FragColor=vec4(c+(hash12(gl_FragCoord.xy)-.5)*.014,1.);
}
`;
export const motionFrag=`
uniform float night,noon;uniform vec3 sun;
uniform sampler2DArray facades;
varying vec3 P,N;
varying vec4 C;
varying vec2 UV;
void main(){
 float l=max(0.,dot(N,sun));
 vec3 rgb=C.rgb;
 vec3 em=vec3(0.);
 float st=floor(C.a*255.+.5);
 if(st>=1.&&st<=6.){
  vec4 f=texture(facades,vec3(UV/vec2(87.,120.),st-1.));
  rgb*=1.-f.r*(st==2.||st==5.?.12:.6);em=vec3(1.,.74,.47)*f.b+vec3(.79,.9,1.)*f.a;
 }
 rgb*=vec3(.39,.49,.62)+l*vec3(.94,.76,.56);
 rgb=mix(rgb,rgb*vec3(.2,.28,.43)+em,night);
 rgb=mix(rgb,mix(vec3(.75,.81,.87),vec3(.12,.19,.28),night),min(1.,length(cameraPosition-P)*.000095));
 gl_FragColor=vec4(rgb,1.);
}`;
