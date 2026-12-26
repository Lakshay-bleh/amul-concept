import * as T from 'three'
import {butterMat,blockGeo,PI} from './kit.js'
/* The headline, carved in a slab of butter. It melts from uMelt: letters run down, the top sags, a pool spreads at the foot. */
const blur=(a,w,h,r,n)=>{const b=new Float32Array(a.length);for(let k=0;k<n;k++){for(let y=0;y<h;y++){let s=0;const o=y*w;for(let x=-r;x<=r;x++)s+=a[o+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){b[o+x]=s/(2*r+1);s+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)]}}
 for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=b[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){a[y*w+x]=s/(2*r+1);s+=b[Math.min(h-1,y+r+1)*w+x]-b[Math.max(0,y-r)*w+x]}}}return a}
function mask(lines,W,H){const w=W>H*1.4?1024:704,h=Math.round(w*H/W),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d')
 let f=200;x.font=`900 ${f}px Fraunces`;const mw=Math.max(...lines.map(l=>x.measureText(l).width));f=Math.min(f*w*.86/mw,h*.8/lines.length/.92);x.font=`900 ${f}px Fraunces`
 x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';const lh=f*.92,y0=h/2-lh*(lines.length-1)/2+f*.04;lines.forEach((l,i)=>x.fillText(l,w/2,y0+i*lh))
 const d=x.getImageData(0,0,w,h).data,a=new Float32Array(w*h);for(let i=0;i<w*h;i++)a[i]=d[i*4]/255
 const s=blur(a.slice(),w,h,Math.max(1,w/400|0),3),g=blur(a.slice(),w,h,w/90|0,3),o=new Uint8Array(w*h*4)
 for(let i=0;i<w*h;i++){const v=Math.min(1,Math.max(0,(s[i]-.12)/.76)),j=((h-1-(i/w|0))*w+i%w)*4;o[j]=v*v*(3-2*v)*255;o[j+1]=Math.min(1,g[i]*1.6)*255;o[j+3]=255}
 const t=new T.DataTexture(o,w,h);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t}

const SAG=`float yy=clamp(P.y/uSz.y,0.,1.);P.y*=1.-uMelt*yy*(.2+.22*vn(vec2(P.x*.9,2.3)));P.z+=uMelt*.22*pow(1.-yy,3.);`
export function sign(){
 const g=new T.Group(),u={uM:{value:null},uD:{value:.15},uSz:{value:new T.Vector2(1,1)},uTx:{value:new T.Vector2(1,1)},uZ:{value:0},uR:{value:.1}}
 const relief=new T.Mesh(new T.PlaneGeometry(1,1,1,1),butterMat({u,pars:`uniform sampler2D uM;uniform float uD,uZ,uR;uniform vec2 uSz,uTx;varying vec2 vQ;varying float vH;
float H(vec2 q){float c=vn(vec2(q.x*uSz.x*2.2,1.7)),c2=vn(vec2(q.x*uSz.x*7.,4.)),dl=uMelt*(.03+.55*c*c+.12*c2);float h=0.;for(int i=0;i<7;i++){float f=float(i)/6.;h=max(h,texture2D(uM,q+vec2(0.,dl*f)).r*(1.-.6*f*uMelt));}return h*(1.-.3*uMelt);}`,
 code:`{vec2 q=uv;float h=H(q);vec2 e=1.3/uTx;float hx=H(q+vec2(e.x,0.)),hy=H(q+vec2(0.,e.y));vec2 s=uSz-2.*uR;vec3 dx=vec3(e.x*s.x,0.,(hx-h)*uD),dy=vec3(0.,e.y*s.y,(hy-h)*uD);objectNormal=normalize(cross(dx,dy));vQ=q;vH=h;
 P=vec3((q.x-.5)*s.x,uR+q.y*s.y,uZ+h*uD);${SAG}}`,
 fpars:'uniform sampler2D uM;varying vec2 vQ;varying float vH;',frag:'{float ao=texture2D(uM,vQ).g*(1.-uMelt*.8);diffuseColor.rgb*=1.-.3*ao*(1.-vH);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.96,.8),.3*vH*(1.-uMelt));}',key:'sign'},5))
 const bodyU={uSz:u.uSz},body=new T.Mesh(new T.BufferGeometry(),butterMat({u:bodyU,pars:'uniform vec2 uSz;',code:`{${SAG}}`,key:'signbody'},3))
 body.material.userData.u.uMelt=relief.material.userData.u.uMelt
 const pool=new T.Mesh(new T.RingGeometry(.001,1,72,6).rotateX(-PI/2),butterMat({pars:'',code:`{float a=atan(P.z,P.x),r=length(P.xz);P.xz*=1.+.32*(vn(vec2(a*1.6+9.,3.))-.5)+.12*(vn(vec2(a*5.,1.))-.5);P.y=.07*(1.-r*r);objectNormal=normalize(vec3(P.x*.14,1.,P.z*.14));}`,key:'pool'}))
 pool.material.userData.u.uMelt.value=1
 for(const m of[relief,body,pool]){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m)}
 let key='',W=1,H=1;const TK=.42
 function layout(portrait){const k=portrait?'p':'l';if(k==key)return;key=k;W=portrait?4.7:7.6;H=portrait?4.3:3.0
  const r=.16,t=mask(portrait?['Butter','has no','manners.']:['Butter has','no manners.'],W-2*r,H-2*r);u.uM.value?.dispose();u.uM.value=t;u.uTx.value.set(t.image.width,t.image.height);u.uSz.value.set(W,H);u.uZ.value=TK/2+.003;u.uR.value=r
  relief.geometry.dispose();relief.geometry=new T.PlaneGeometry(1,1,portrait?220:340,portrait?200:134).translate(.5,.5,0)
  body.geometry.dispose();body.geometry=blockGeo(W,H,TK,r,48,6)}
 function set(m){relief.material.userData.u.uMelt.value=m;pool.visible=m>.02;const s=(.4+W*.55)*Math.min(1,m*1.6);pool.scale.set(s,1,.7+1.6*m);pool.position.set(0,0,TK/2+.25+1.*m)}
 const box=()=>[[-W/2,0,0],[W/2,0,0],[-W/2,H,0],[W/2,H,0]]
 return {g,layout,set,box,get W(){return W},get H(){return H}}}
