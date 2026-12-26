import * as T from 'three'
import {butterMat,NOISE,clamp,lerp,R,PI} from './kit.js'
/* The toy: one slice of toast, one pat, one knife. Butter thickness, tears and soak live on a small grid. */
export const TT=.34,N=96,BX=1.75 // toast top height, grid size, grid half-extent
const SH=(()=>{const s=new T.Shape(),w=1.42,b=-1.38,t=.78;s.moveTo(-w+.22,b);s.lineTo(w-.22,b);s.quadraticCurveTo(w,b,w,b+.22);s.lineTo(w,t);s.bezierCurveTo(w+.36,t+.18,w+.18,1.5,.6,1.55);s.bezierCurveTo(.25,1.62,-.25,1.62,-.6,1.55);s.bezierCurveTo(-w-.18,1.5,-w-.36,t+.18,-w,t);s.lineTo(-w,b+.22);s.quadraticCurveTo(-w,b,-w+.22,b);return s})()
export function toast(){
 const g=new T.Group(),B=new Float32Array(N*N),Tr=new Float32Array(N*N),Sk=new Float32Array(N*N),M=new Float32Array(N*N),D=new Uint8Array(N*N*4),tmp=new Float32Array(N*N)
 const tex=new T.DataTexture(D,N,N);tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 /* shape mask, plus a soft inner distance for the crust ring */
 const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;{const x=cv.getContext('2d');x.setTransform(S/(2*BX),0,0,S/(2*BX),S/2,S/2);x.fillStyle='#000';x.fillRect(-BX,-BX,2*BX,2*BX);x.fillStyle='#fff';x.beginPath();for(const p of SH.getPoints(40)){x.lineTo(p.x,-p.y)}x.fill()
  x.setTransform(1,0,0,1,0,0);x.filter='blur(5px)';x.globalCompositeOperation='source-atop';x.drawImage(cv,0,0)}
 {const d=cv.getContext('2d').getImageData(0,0,S,S).data;for(let z=0;z<N;z++)for(let x=0;x<N;x++){const v=d[((z*S/N|0)*S+(x*S/N|0))*4]/255;M[z*N+x]=v>.75?1:0}}
 const shapeTex=new T.CanvasTexture(cv);shapeTex.flipY=false
 const u={uB:{value:tex},uS:{value:shapeTex},uX:{value:BX}}
 const bread=new T.Mesh(new T.ExtrudeGeometry(SH,{depth:TT-.04,bevelEnabled:true,bevelThickness:.04,bevelSize:.05,bevelSegments:3,curveSegments:40,steps:1}).rotateX(-PI/2),new T.MeshStandardMaterial({roughness:.85}))
 bread.material.onBeforeCompile=s=>{Object.assign(s.uniforms,u)
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLp=transformed;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLp;uniform sampler2D uB,uS;uniform float uX;\n'+NOISE)
   .replace('#include <color_fragment>',`vec2 q=vLp.xz/(2.*uX)+.5;vec4 b=texture2D(uB,q);float sh=texture2D(uS,q).r,top=step(${TT-.02},vLp.y);
float crust=1.-smoothstep(.5,.95,sh)*top;float pore=smoothstep(.58,.8,vn(vLp.xz*30.))*.8+smoothstep(.6,.85,fb(vLp.xz*9.))*.5;float toastN=fb(vLp.xz*2.2);
vec3 crumb=mix(vec3(.9,.64,.32),vec3(.7,.4,.14),toastN*.9);crumb=mix(crumb,vec3(.5,.29,.1),clamp(pore,0.,1.)*.55);
vec3 raw=mix(vec3(.98,.91,.74),vec3(.55,.36,.18),smoothstep(.5,.8,vn(vLp.xz*42.)));float tr=smoothstep(.3,.7,b.g);crumb=mix(crumb,raw,tr);crumb*=1.-.55*tr*smoothstep(.55,.75,vn(vLp.xz*18.));
crumb=mix(crumb,vec3(.7,.43,.12),b.b*.8);
vec3 cr=mix(vec3(.55,.27,.08),vec3(.74,.43,.16),fb(vLp.xz*5.+vLp.y*4.));diffuseColor.rgb=mix(crumb,cr,crust);float rgh=mix(.9,.35,b.b)+b.g*.1;`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=rgh;')}
 bread.material.customProgramCacheKey=()=>'bread';bread.castShadow=bread.receiveShadow=true
 const layer=new T.Mesh(new T.PlaneGeometry(2*BX,2*BX,150,150).rotateX(-PI/2),butterMat({u,pars:'uniform sampler2D uB;uniform float uX;varying float vB;',fpars:'varying float vB;',
  code:`{vec2 q=P.xz/(2.*uX)+.5;float e=1./${N}.;float h=texture2D(uB,q).r,hx=texture2D(uB,q+vec2(e,0.)).r,hz=texture2D(uB,q+vec2(0.,e)).r;float k=.42;P.y=${TT}+.004+h*k;vB=h;float f=smoothstep(.02,.3,h)*.7;objectNormal=normalize(vec3(-(hx-h)*k*f/(e*2.*uX),1.,-(hz-h)*k*f/(e*2.*uX)));}`,
  frag:'if(vB<.012)discard;',key:'layer'},6))
 layer.receiveShadow=true;layer.frustumCulled=false
 g.add(bread,layer)
 /* state */
 let strokeSeed=0,heat=.4,load=new Float32Array(48),last=null,drag=false,dirty=true,moved=0
 const K=48,BL=1.5,cell=2*BX/N,idx=(x,z)=>{const i=Math.round((x/(2*BX)+.5)*N-.5),j=Math.round((z/(2*BX)+.5)*N-.5);return i<0||j<0||i>=N||j>=N?-1:j*N+i}
 function reset(){B.fill(0);Tr.fill(0);Sk.fill(0);load.fill(0);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*2*BX-BX,z=(j+.5)/N*2*BX-BX,dx=Math.max(0,Math.abs(x+.15)-.36),dz=Math.max(0,Math.abs(z-.1)-.24),d=Math.hypot(dx,dz);B[j*N+i]=d<.1?3.6*Math.sqrt(1-(d/.1)**2):0}dirty=true;moved=0}
 reset()
 const pr=()=>{const c=clamp((.36-heat)/.36),h=clamp((heat-.66)/.34);return{c,h,s:1-c-h}}
 function stroke(p0,p1){const dx=p1.x-p0.x,dz=p1.z-p0.z,L=Math.hypot(dx,dz);if(L<1e-4)return;const n=Math.ceil(L/(cell*.7)),ux=dx/L,uz=dz/L,px=-uz,pz=ux,{c,h,s}=pr()
  const rs=strokeSeed,hb=.22*s+.75*c+.07*h,amp=.55*s+1.1*c,rate=.16*s+.1*c+.34*h
  for(let k=1;k<=n;k++){const x0=p0.x+dx*k/n,z0=p0.z+dz*k/n
   for(let j=0;j<K;j++){const o=(j/(K-1)-.5)*BL,i=idx(x0+px*o,z0+pz*o);if(i<0||!M[i])continue
    const hj=hb*(1+amp*(.55*Math.sin(o*11+rs)+.3*Math.sin(o*29+rs*2)+.15*(R(j,7)-.5))),b=B[i]
    if(b>hj){const t=(b-hj)*(c>.5?.45:.95);B[i]-=t;load[j]+=t}
    else{let d=Math.min(load[j],(hj-b)*(.85-.4*c));if(c>0)d*=R(i,3)>.35+.4*c?1.4:1-c;B[i]+=d;load[j]-=d}
    if(c>.05){Tr[i]=Math.min(1,Tr[i]+c*c*(load[j]>.25?.07:0)+c*(b<.05&&load[j]>.05?.03:0))}}
   if(s+h>.3){for(let j=1;j<K-1;j++)tmp[j]=load[j]*.6+(load[j-1]+load[j+1])*.2;for(let j=1;j<K-1;j++)load[j]=tmp[j]}}
  moved+=L;dirty=true}
 function step(dt){const{h}=pr();if(heat>.55){const k=Math.min(.24,dt*(heat-.55)*3.2);tmp.set(B);for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const q=j*N+i;if(!M[q])continue;const nb=(M[q-1]?tmp[q-1]:tmp[q])+(M[q+1]?tmp[q+1]:tmp[q])+(M[q-N]?tmp[q-N]:tmp[q])+(M[q+N]?tmp[q+N]:tmp[q]);B[q]=tmp[q]+k*(nb-4*tmp[q])}
   if(h>0)for(let q=0;q<N*N;q++)if(B[q]>0){const a=Math.min(B[q],B[q]*h*dt*.5);B[q]-=a*.6;Sk[q]=Math.min(1,Sk[q]+a*.9)}dirty=true}
  if(dirty){for(let q=0;q<N*N;q++){D[q*4]=Math.min(255,B[q]/4*255);D[q*4+1]=Tr[q]*255;D[q*4+2]=Sk[q]*255}tex.needsUpdate=true;dirty=false}
  layer.material.userData.u.uMelt.value=clamp((heat-.3)/.6)}
 function stats(){let n=0,cov=0,th=0,tear=0,sk=0;for(let q=0;q<N*N;q++){if(!M[q])continue;n++;const on=B[q]>.06||Sk[q]>.3;if(on){cov++;th+=B[q]}if(Tr[q]>.5)tear++;sk+=Sk[q]}
  return{cov:cov/n,mm:cov?th/cov:0,tears:Math.round(tear/14),soak:cov?sk/cov:0,moved}}
 return{g,layer,bread,reset,begin(){strokeSeed=Math.random()*6.3},stroke,step,stats,set heat(v){heat=v},get heat(){return heat},shape:SH}}
