import * as T from 'three'
import {PI,TAU,rad,clamp,lerp,seg,ease,sm,squish,R,butterMat,blockGeo,SLUMP,knife} from './kit.js'
import {sign} from './sign.js'
import {curl,CL,CW,TH} from './curl.js'
import {pav,PAVT,paratha,corn,CR,dosa,DR} from './foods.js'
import {toast,TT} from './toast.js'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],root=document.documentElement
const ICE=new T.Color('#b9c9ff'),WARM=new T.Color('#ffb8a6'),HOT=new T.Color('#ff6a3d'),INK='#191343'

export function start(gl,home){
const coarse=matchMedia('(pointer: coarse)').matches,small=coarse||innerWidth<700,dev=/[?&]dev/.test(location.search)
let dpr=Math.min(devicePixelRatio,1.5)
/* Draw into our own multisampled buffer and copy it across: the browser's built-in one drops draws on some NVIDIA + OpenGL setups. */
const buf=new T.WebGLRenderTarget(4,4,{samples:4,colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'});buf.isXRRenderTarget=true // = tone map and encode as if this were the screen
const cp=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{t:{value:buf.texture}},depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 q;void main(){gl_FragColor=vec4(texture2D(t,q).rgb+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)*.018,1.);}'})),cpS=new T.Scene();cp.frustumCulled=false;cpS.add(cp)
const draw=()=>{gl.setRenderTarget(buf);gl.render(scene,cam);gl.setRenderTarget(null);gl.render(cpS,cam)}
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.3,140);let w=1,h=1,portrait=false

/* studio: a seamless paper sweep that changes colour with the heat */
{const s=new T.Scene(),q=(c,i,x,y,z,sx,sy)=>{const m=new T.Mesh(new T.PlaneGeometry(sx,sy),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
 s.background=new T.Color('#8a8f9c');q('#fff8ec',9,-6,7,6,4,4);q('#fff',4,7,5,4,2,6);q('#eef3ff',1.6,0,10,0,6,6);q('#ffe2b0',2.4,6,2,-7,3,5);q('#c8d4ff',2,-7,2,-5,2,5);q('#5a4a40',.6,0,-9,0,20,20)
 const pm=new T.PMREMGenerator(gl);scene.environment=pm.fromScene(s,.02).texture;pm.dispose();scene.environmentIntensity=.55}
const paperC=new T.Color().copy(ICE),paper=new T.MeshStandardMaterial({color:paperC,roughness:.95})
{const pr=[];for(let i=0;i<=24;i++){const a=i/24*PI/2;pr.push([-5-Math.sin(a)*5,5-Math.cos(a)*5])}const P=[[40,0],[-5,0],...pr.slice(1),[-10,45]],g=new T.BufferGeometry(),pos=[],ix=[];for(const[z,y]of P){pos.push(-60,y,z,120,y,z)}for(let i=0;i<P.length-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,paper);m.receiveShadow=true;scene.add(m)}
const sun=new T.DirectionalLight('#fff4e2',3.4),SUN=new T.Vector3(-5.5,9,6.5);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);Object.assign(sun.shadow.camera,{left:-6.5,right:6.5,top:6.5,bottom:-6.5,near:1,far:40});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sun.shadow.radius=4;scene.add(sun,sun.target)
const hemi=new T.HemisphereLight('#f4f2ff','#d9a77a',.6);scene.add(hemi)

/* the cast */
const SG=sign();scene.add(SG.g)
const BLK=new T.Vector3(6.6,0,.2),BH=1.15,GZ=.1,GX0=-1.0
const blockU={uSl:{value:0},uH:{value:BH},uGX:{value:GX0},uGX0:{value:GX0},uGZ:{value:GZ},uGW:{value:CW/2},uGD:{value:TH}}
const block=new T.Mesh(blockGeo(2.4,BH,1.4,.14,56,7),butterMat({u:blockU,pars:SLUMP.pars+'uniform float uGX,uGX0,uGZ,uGW,uGD;float G(vec3 p){return smoothstep(uGW+.03,uGW-.03,abs(p.z-uGZ))*smoothstep(uGX0-.03,uGX0+.05,p.x)*smoothstep(uGX+.02,uGX-.02,p.x);}',
 code:`{float top=smoothstep(uH-.1,uH,P.y),g0=G(P);if(g0*top>0.){float gx=(G(P+vec3(.01,0,0))-g0)/.01,gz=(G(P+vec3(0,0,.01))-g0)/.01;objectNormal=normalize(objectNormal+vec3(gx,0.,gz)*uGD*top);}P.y-=uGD*g0*top;}`+SLUMP.code,key:'block'},3))
block.position.copy(BLK);block.castShadow=block.receiveShadow=true;scene.add(block)
const CU=curl(),CG=new T.Group();CU.m.scale.x=-1;CU.m.position.x=.16;CG.add(CU.m);scene.add(CG)
const KN=knife();scene.add(KN)
const PV=pav(),PAV=new T.Vector3(11.4,0,.6);PV.g.position.copy(PAV);scene.add(PV.g)
const PR=paratha(),PX=new T.Vector3(20,0,0);PR.g.position.copy(PX);scene.add(PR.g)
const CO=corn(),CX=new T.Vector3(27.5,0,0);CO.g.position.copy(CX);scene.add(CO.g)
const DO=dosa(),DX=new T.Vector3(34.5,0,0);DO.g.position.copy(DX);scene.add(DO.g)
const TO=toast(),TX=new T.Vector3(44,0,0);TO.g.position.copy(TX);scene.add(TO.g)
const pats=[0,1,2].map(i=>{const m=new T.Mesh(blockGeo(.62,.3,.48,.07,24,4),butterMat({u:{uSl:{value:0},uH:{value:.3}},...SLUMP},1.2));m.castShadow=m.receiveShadow=true;scene.add(m);return m})

scene.traverse(o=>{if(o.isMesh&&o.material.userData?.depth)o.customDepthMaterial=o.material.userData.depth})
/* shots: s, target xyz, azimuth, height angle, landscape frame height, lens, roll, screen x, y | portrait frame width, y, x */
const K=[
[0,0,1.5,0,0,7,5.2,24,0,.5,.5,5.2,.44,.5],[.45,0,1.5,0,-8,10,5.0,24,0,.5,.5,5.2,.44,.5],
[.95,6.6,1.05,.2,30,24,2.6,30,0,.64,.55,3.06,.42,.5],[1.85,6.6,1.1,.2,42,30,2.4,30,0,.64,.55,2.89,.42,.5],
[2.15,9,1,.4,20,34,4.2,30,0,.64,.55,4.16,.42,.5],[2.55,11.4,.6,.6,0,50,3.0,30,0,.66,.55,2.88,.42,.5],[3.8,11.4,.55,.6,30,70,2.8,30,0,.66,.55,2.72,.42,.5],
[4.1,0,1.5,0,8,9,6.6,24,0,.69,.5,6,.42,.5],[4.95,0,1.4,0,14,12,6.6,24,0,.69,.5,6,.42,.5],
[5.1,20,0,0,0,76,5.4,30,0,.66,.52,4.58,.42,.5],[5.95,20,0,0,30,82,5.2,30,0,.66,.52,4.4,.42,.5],
[6.1,27.5,.6,0,14,36,3.0,30,0,.66,.55,3.87,.42,.5],[6.95,27.5,.5,.2,26,46,3.2,30,0,.66,.55,3.87,.42,.5],
[7.1,34.5,.4,0,-16,58,4.4,30,0,.63,.55,5.1,.42,.5],[7.95,34.5,.4,0,-4,66,4.2,30,0,.63,.55,5,.42,.5],
[8.12,44,0,.1,0,84,4.4,30,0,.7,.53,4.3,.3,.5],[20,44,0,.1,0,84,4.4,30,0,.7,.53,4.3,.3,.5]]
const shot=s=>{let i=0;while(i<K.length-2&&s>=K[i+1][0])i++;const a=K[i],b=K[i+1],long=b[0]-a[0]>.4,t=seg(s,a[0],b[0]),e=long?t:ease(t);return a.map((v,k)=>lerp(v,b[k],e))}
const tg=new T.Vector3
function aim(k){const sh=!portrait&&h<500,H=portrait?k[11]/(w/h):k[6]*(sh?1.22:1),d=Math.max(H/2/Math.tan(k[7]*rad/2),2.2),az=k[4]*rad,el=k[5]*rad;tg.set(k[1],k[2],k[3]);cam.fov=k[7];cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(d).add(tg);cam.up.set(0,1,0);cam.lookAt(tg);cam.rotateZ(k[8]*rad);const fx=portrait?k[13]:k[9],fy=portrait?k[12]:k[10]+(sh?.05:0);cam.setViewOffset(w,h,(.5-fx)*w,(.5-fy)*h,w,h);cam.updateMatrixWorld()}

/* knife poses: on edge for shaving, flat for spreading */
const kv3=new T.Vector3,qa=new T.Quaternion,qb=new T.Quaternion,v1=new T.Vector3,v2=new T.Vector3,m1=new T.Matrix4,X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1)
function knifeAt(p,yaw,tilt,flat){if(flat){qa.setFromAxisAngle(Y,yaw);qb.setFromAxisAngle(X,-PI/2+tilt);KN.quaternion.multiplyQuaternions(qa,qb)}else{qa.setFromAxisAngle(Z,tilt);qb.setFromAxisAngle(Y,PI/2+yaw);KN.quaternion.multiplyQuaternions(qa,qb)}KN.scale.setScalar(flat?1:.62);kv3.set(1.05*KN.scale.x,0,0).applyQuaternion(KN.quaternion);KN.position.copy(p).sub(kv3)}

/* the heat: icy paper when cold, coral when warm, tawa orange when hot */
const heatAt=s=>s<1.9?0:s<3.9?.5*sm(s,1.95,2.6):s<5.02?lerp(.5,1,sm(s,4.0,4.5)):s<8.05?.55:toyHeat
let toyHeat=.4,heat=0
const heatColor=(x,c)=>x<.5?c.copy(ICE).lerp(WARM,x*2):c.copy(WARM).lerp(HOT,(x-.5)*2)

/* the toy */
const big=$('#big'),sub=$('#sub'),save=$('#save'),fresh=$('#fresh'),pad=$('#pad'),knob=$('#knob'),heatw=$('#heatw')
const say=(a,b)=>{if(big.textContent!=a)big.textContent=a;if(b!=null&&sub.textContent!=b)sub.textContent=b}
const words=v=>v<.3?'Fridge':v<.7?'Counter':'Tawa'
const setHeat=v=>{toyHeat=clamp(v);TO.heat=toyHeat;knob.style.setProperty('--v',toyHeat);knob.setAttribute('aria-valuenow',Math.round(toyHeat*100));knob.setAttribute('aria-valuetext',words(toyHeat));heatw.textContent=words(toyHeat)}
setHeat(.4)
{let kx=null,kv=0;knob.addEventListener('pointerdown',e=>{kx=e.clientX;kv=toyHeat;knob.setPointerCapture(e.pointerId)});knob.addEventListener('pointermove',e=>{if(kx!=null)setHeat(kv+(e.clientX-kx)/160)});for(const k of['pointerup','pointercancel'])knob.addEventListener(k,e=>{if(kx!=null&&Math.abs(e.clientX-kx)<4)setHeat(toyHeat<.3?.5:toyHeat<.7?.9:.1);kx=null})
 knob.addEventListener('keydown',e=>{const d={ArrowRight:.1,ArrowUp:.1,ArrowLeft:-.1,ArrowDown:-.1}[e.key];if(d){e.preventDefault();setHeat(toyHeat+d)}})}
const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-TT),hit=new T.Vector3,nd=new T.Vector2
const toLocal=(cx,cy)=>{cy+=+getComputedStyle(root).getPropertyValue('--push2')||0;nd.set(cx/w*2-1,-(cy/h)*2+1);ray.setFromCamera(nd,cam);if(!ray.ray.intersectPlane(plane,hit))return null;return hit.clone().sub(TX)}
let drag=false,lastP=null,kp=new T.Vector3(.9,0,.9),kyaw=0,kdown=0,pid=null,spreadT=0
const playing=()=>s>8.05
pad.addEventListener('pointerdown',e=>{if(e.button||!playing())return;const p=toLocal(e.clientX,e.clientY);if(!p)return;drag=true;TO.begin();pid=e.pointerId;lastP=p;kp.copy(p);pad.classList.add('held');try{pad.setPointerCapture(e.pointerId)}catch(_){}})
pad.addEventListener('pointermove',e=>{if(!playing())return;const p=toLocal(e.clientX,e.clientY);if(!p)return;if(drag&&e.pointerId==pid){const dx=p.x-lastP.x,dz=p.z-lastP.z;if(dx*dx+dz*dz>1e-5){const a=Math.atan2(dx,dz);kyaw+=Math.atan2(Math.sin(a-kyaw),Math.cos(a-kyaw))*.35}TO.stroke(lastP,p);lastP=p;spreadT=0}kp.copy(p)})
const end=()=>{if(!drag)return;drag=false;pad.classList.remove('held');verdict()};for(const k of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(k,end)
function verdict(){const t=TO.stats();if(t.moved<.4)return;const cov=Math.round(t.cov*100),mm=t.mm.toFixed(1),line=`${cov}% covered, ${mm} mm thick, ${t.tears} ${t.tears==1?'tear':'tears'}.`
 let a='Nearly.';if(t.tears>=3)a='Torn.';else if(t.soak>.45)a='Drowned.';else if(t.cov<.35)a='Stingy.';else if(t.mm>1.5)a='Bold.';else if(t.cov>.84&&t.tears==0)a='Perfect.';say(a,line);save.hidden=false}
fresh.onclick=()=>{TO.reset();say('Your turn.','Drag the knife across the toast.')}
/* the picture to share: drawn on the spot, saved or shared only if you ask */
async function picture(){const W=1080,H=1350,pw=w,ph=h,pr=gl.getPixelRatio(),pp=portrait,kv=KN.visible;gl.setPixelRatio(1);gl.setSize(W,H,false);buf.setSize(W,H);w=W;h=H;portrait=true;cam.aspect=W/H;KN.visible=false
 const k=shot(9);k[11]=4.4;k[12]=.6;aim(k);draw();const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(gl.domElement,0,0)
 w=pw;h=ph;portrait=pp;gl.setPixelRatio(pr);gl.setSize(w,h,false);buf.setSize(w*pr|0,h*pr|0);cam.aspect=w/h;KN.visible=kv;step(0);draw()
 x.fillStyle=INK;x.textBaseline='alphabetic';x.font='900 150px Fraunces';x.fillText(big.textContent,58,190);x.font='600 38px Bricolage';x.fillText(sub.textContent,62,252);x.fillText(`Heat: ${words(toyHeat)}`,62,302)
 x.fillStyle=INK;x.fillRect(0,H-150,W,150);x.fillStyle='#ffd65c';x.font='900 54px Fraunces';x.fillText('Butter has no manners.',58,H-86);x.fillStyle='#fff3c9';x.font='500 24px Bricolage';x.fillText('lakshay-bleh.github.io/amul-concept',60,H-48);x.fillText('Unofficial concept by Lakshay Jain, not affiliated with Amul or GCMMF',60,H-18)
 return c}
save.hidden=true
save.onclick=async()=>{const c=await picture(),b=await new Promise(r=>c.toBlob(r,'image/jpeg',.9)),f=new File([b],'my-toast.jpg',{type:'image/jpeg'});if(coarse&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f],title:'Butter has no manners'});return}catch(e){if(e.name=='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}

const bx=(pts,obj)=>{const r=[1e9,1e9,-1e9,-1e9];for(const p of pts){v1.set(...p);if(obj)v1.applyMatrix4(obj.matrixWorld);v1.project(cam);const x=(v1.x*.5+.5)*w,y=(.5-v1.y*.5)*h;r[0]=Math.min(r[0],x);r[1]=Math.min(r[1],y);r[2]=Math.max(r[2],x);r[3]=Math.max(r[3],y)}return r}
/* scroll */
const secs=$$('main section');let tops=[],st=0,s=0,idle=0,fz=null
const size=()=>{w=innerWidth;h=gl.domElement.clientHeight||innerHeight;const p=w/h<1;SG.layout(p);portrait=p;gl.setPixelRatio(dpr);gl.setSize(w,h,false);buf.setSize(w*dpr|0,h*dpr|0);cam.aspect=w/h;tops=secs.map(q=>q.offsetTop);tops.push($('footer').offsetTop);gap=0;if(portrait){aim(shot(8.5));const b=bx([[-1.5,TT,1.45],[1.5,TT,1.45],[0,0,1.45]].map(p=>[p[0]+TX.x,p[1],p[2]+TX.z])),v=toyCap.style.visibility;toyCap.style.visibility='hidden';const t=toyCap.getBoundingClientRect().top+(+getComputedStyle(root).getPropertyValue('--push')||0);toyCap.style.visibility=v;gap=Math.max(0,t-b[3]-16)}read()}
const foot=$('footer'),toyCap=$('.toy');let gap=0
const read=()=>{const ov=Math.max(0,innerHeight-foot.getBoundingClientRect().top);root.style.setProperty('--push',ov.toFixed(0));root.style.setProperty('--push2',Math.max(0,ov-gap).toFixed(0));const y=scrollY;let i=0;while(i<secs.length-1&&y>=tops[i+1])i++;st=i+clamp((y-tops[i])/(tops[i+1]-tops[i]))}
const go=(v,smooth)=>{const i=Math.min(secs.length-1,Math.floor(v));scrollTo({top:tops[i]+(v-i)*(tops[i+1]-tops[i]),behavior:smooth?'smooth':'instant'})}
const caps=$$('.cap').map(e=>({e,a:+e.dataset.in,b:+e.dataset.out,on:-1}))
const hc=new T.Color
function step(dt){
 const play=playing();pad.classList.toggle('on',play);if(!play)end()
 /* heat and paper */
 heat=lerp(heat,heatAt(s),1-Math.exp(-dt*6));if(!dt)heat=heatAt(s);heatColor(heat,paperC);paper.color.copy(paperC);hemi.groundColor.copy(paperC).multiplyScalar(.8);gl.setClearColor(paperC)
 /* the sign */
 SG.g.visible=s<.98||s>4.0&&s<5.1;SG.set(s<1?0:sm(s,4.2,4.9))
 /* block, shave, curl */
 const c=sm(s,1.08,1.8);blockU.uGX.value=GX0+c*CL;block.visible=s<3.95
 const cv=s>.9&&s<3.95;CG.visible=cv&&c>.003;KN.visible=s>.95&&s<2.62||play
 const melt=sm(s,2.72,3.72);if(cv)CU.set(Math.max(c,.004),melt)
 const top=new T.Vector3(BLK.x+GX0+c*CL,BH,BLK.z+GZ),land=new T.Vector3(PAV.x-.05,PAVT-.04,PAV.z+.05)
 if(s<1.92){CG.position.copy(top);CG.rotation.set(0,0,0);CG.scale.set(1,1,1);const a=sm(s,.95,1.08);knifeAt(v2.set(top.x-.02,top.y+.01+(1-a)*1.6,top.z+.04),0,.95-.5*(1-a),false)}
 else{const lift=sm(s,1.92,2.12),move=sm(s,2.05,2.4),drop=seg(s,2.4,2.52),bump=squish(seg(s,2.52,2.7))
  const p=v2.copy(top).lerp(land,move);p.y=drop>0?land.y+1.5*(1-drop*drop):lerp(top.y,land.y,move)+lift*1.5;CG.position.copy(p);CG.rotation.set(0,-.5*move,drop*.5*(1-bump))
  if(drop>=1){CG.position.y=land.y;CG.scale.set(1+.12*(1-bump)*Math.sin(bump*9),1-.16*(1-bump)*Math.sin(bump*9+.3),1)}else CG.scale.set(1,1,1)
  knifeAt(v1.set(p.x-.02,p.y+.01+1.6*drop,p.z+.04),-.5*move,.95-.4*lift+.5*drop,false);KN.position.x-=drop*1.2}
 /* pav soaks */
 const pu=PV.mat.userData.u;pu.uC.value.set(land.x,PAVT,land.z);pu.uR.value=.12+1.05*melt;pu.uA.value=sm(s,2.7,2.95)
 /* pats: paratha, bhutta, dosa */
 patDrop(pats[0],PR.mat,s,5.1,new T.Vector3(PX.x-.1,PR.top,PX.z+.05),new T.Vector3(1,1,1),1.15,0)
 {const p=pats[1],a=6.1,u=CO.mat.userData.u;p.visible=s>a-.05&&s<7.02;const f=seg(s,a,a+.12),slide=sm(s,a+.22,a+.58),fall=seg(s,a+.58,a+.7),sl=sm(s,a+.2,a+.5)*.35+sm(s,a+.7,a+.85)*.6
  const ang=slide*1.85,r=CR+.14*(1-.4*sl);let x=CX.x-.3,y=CR+Math.cos(ang)*r+(1-f*f)*2.6,z=Math.sin(ang)*r;if(fall>0){y=lerp(CR+Math.cos(ang)*r,0,fall*fall);z+=fall*.35}
  p.position.set(x,y-.15*Math.cos(ang)*(fall>0?1-fall:1),z);p.rotation.set(fall>0?ang*(1-fall):ang,.12,0);const b=squish(seg(s,a+.12,a+.24));p.scale.set(1,f<1?1:1-.2*(1-b)*Math.sin(b*8),1);p.material.userData.u.uSl.value=sl;p.material.userData.u.uMelt.value=sl
  u.uC.value.set(x,2*CR,0);u.uAn.value.set(1.5,.42,.42);u.uR.value=.15+.5*slide+.35*sm(s,a+.3,a+.9);u.uA.value=sm(s,a+.12,a+.3)}
 patDrop(pats[2],DO.mat,s,7.1,new T.Vector3(DX.x-.4,2*DR-.05,DX.z),new T.Vector3(.5,1.3,1.3),1.2,0)
 /* toy */
 TO.g.visible=s>7.6;if(play){TO.step(dt);kdown=lerp(kdown,drag?1:0,1-Math.exp(-dt*14));spreadT+=dt;knifeAt(v1.set(TX.x+kp.x,TT+.03+.35*(1-kdown),TX.z+kp.z),kyaw,.32-.12*kdown,true)}
 /* light follows the shot */
 const tx=tg.x,tz=tg.z;sun.target.position.set(tx,0,tz);sun.position.copy(SUN).add(sun.target.position)
 aim(shot(s))
 /* words */
 for(const q of caps){const v=seg(s,q.a,q.a+.07)*(1-seg(s,q.b-.05,q.b));if(v==q.on)continue;q.on=v;q.e.style.opacity=v;q.e.style.visibility=v>.01?'visible':'hidden';const k=1-seg(s,q.a,q.a+.07),o=seg(s,q.b-.05,q.b);q.e.style.transform=`translateY(${(-k*28+o*34).toFixed(1)}px) scaleY(${(1-o*.25).toFixed(3)})`;q.e.style.transformOrigin='0 100%'}
 root.style.setProperty('--heat',heat.toFixed(3))
}
function patDrop(p,mat,s,a,at,an,grow,_){const u=mat.userData.u;p.visible=s>a-.05&&s<a+.98;if(!p.visible){u.uA.value=0;return}const f=seg(s,a,a+.13),b=squish(seg(s,a+.13,a+.27)),sl=sm(s,a+.2,a+.68)
 p.position.set(at.x,at.y+(1-f*f)*3,at.z);p.rotation.set(0,.4,0);p.scale.set(1+.1*sl,f<1?1:(1-.22*(1-b)*Math.sin(b*8))*(1-.55*sm(s,a+.6,a+.85)),1+.1*sl);p.material.userData.u.uSl.value=sl;p.material.userData.u.uMelt.value=sl
 u.uC.value.copy(at);u.uAn.value.copy(an);u.uR.value=.18+grow*sm(s,a+.2,a+.85);u.uA.value=sm(s,a+.13,a+.3)}

let last=performance.now(),slow=0,cnt=0,vis=true
new IntersectionObserver(e=>{vis=e[0].isIntersecting},{}).observe($('main'))
let span=0
const frame=t=>{requestAnimationFrame(frame);const raw=(t-last)/1000,dt=Math.min(raw,.05);last=t;if(document.hidden||!vis||fz)return
 s=Math.abs(st-s)>2?st:lerp(s,st,1-Math.exp(-dt*8));idle+=dt;step(dt);draw();__stat.n++
 if(raw<.4){slow+=raw>.0215?1:0;cnt++;if((span+=raw)>=1.5&&cnt>=24){if(slow>cnt*.45&&dpr>.8){dpr=Math.max(.8,dpr*(span/cnt>.034?.7:.85));size()}cnt=slow=span=0}}}
size();s=st
let lw=innerWidth;addEventListener('resize',()=>{if(coarse&&innerWidth==lw)return;lw=innerWidth;const v=st;size();if(!coarse)go(v)})
addEventListener('scroll',read,{passive:true})
$$('.top a').forEach(a=>a.onclick=e=>{e.preventDefault();go(+a.dataset.s)});if(location.hash=='#play')go(8.3)
gl.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();root.classList.remove('live','go');caps.forEach(q=>q.e.removeAttribute('style'));home()})
/* what the checks look at */
const ring=(c,r,y,n=16)=>[...Array(n)].map((_,i)=>[c.x+Math.sin(i/n*TAU)*r,y,c.z+Math.cos(i/n*TAU)*r])
window.__stat={n:0};window.__go=go
if(dev)window.__d={beats:()=>[.02,.4,1.0,1.45,1.8,2.2,2.6,3.0,3.5,4.2,4.6,4.9,5.3,5.7,6.3,6.6,6.85,7.3,7.7,8.4,8.45],toy:TO,say,scene,KN,demo(ht){TO.reset();setHeat(ht);for(const[a,b]of[[[-1.2,0,-.5],[1.2,0,-.45]],[[1.2,0,0],[-1.2,0,.05]],[[-1.2,0,.5],[1.2,0,.55]],[[1.1,0,-.9],[-1.1,0,-.9]],[[-1.1,0,.95],[1.1,0,.9]]])TO.stroke(new T.Vector3(...a),new T.Vector3(...b));for(let i=0;i<40;i++)step(1/60);verdict();draw()},picture:async()=>(await picture()).toDataURL('image/jpeg',.85),stroke:(a,b)=>{TO.stroke(new T.Vector3(...a),new T.Vector3(...b));verdict()},setHeat,
 set(v){go(v);read();fz=1;s=st;heat=heatAt(s);for(let i=0;i<30;i++){idle+=.02;step(.02)}draw()},run(sec){for(let i=0;i<sec*60;i++){idle+=1/60;step(1/60)}draw()},free(){fz=null},info:()=>({...gl.info.render,dpr}),
 things(){SG.g.updateMatrixWorld();const o=[];if(SG.g.visible&&s<.9)o.push(['sign',...bx(SG.box(),SG.g)]);if(s>.98&&s<1.9)o.push(['block',...bx([[-1.2,0,-.7],[1.2,0,-.7],[-1.2,BH,.7],[1.2,BH,.7],[-1.2,0,.7],[1.2,BH,-.7]].map(p=>[p[0]+BLK.x,p[1],p[2]+BLK.z]))]);if(s>2.6&&s<3.9)o.push(['pav',...bx(ring(PAV,1.15,0).concat(ring(PAV,1.0,PAVT)))]);if(s>5.2&&s<5.95)o.push(['paratha',...bx(ring(PX,PR.R,.1))]);if(s>6.2&&s<6.95)o.push(['bhutta',...bx([[CX.x-1.7,0,-CR],[CX.x+1.7,2*CR,CR],[CX.x-1.7,2*CR,CR],[CX.x+1.7,0,-CR]])]);if(s>7.2&&s<7.95)o.push(['dosa',...bx([[DX.x-2.2,0,-DR],[DX.x+2.2,2*DR,DR],[DX.x-2.2,2*DR,DR],[DX.x+2.2,0,-DR]])]);if(s>8.1)o.push(['toast',...bx([[-1.5,TT,-1.6],[1.5,TT,1.4],[-1.5,TT,1.4],[1.5,TT,-1.6]].map(p=>[p[0]+TX.x,p[1],p[2]+TX.z]))]);return o}}
/* warm every shader before the first frame so nothing hitches mid-scroll */
step(0);const keep=[];scene.traverse(o=>{keep.push([o,o.visible]);o.visible=true})
gl.setRenderTarget(buf);gl.compileAsync(scene,cam).catch(()=>{}).then(()=>{draw();keep.forEach(([o,v])=>o.visible=v);last=performance.now();step(.016);draw();root.classList.add('go');requestAnimationFrame(frame)})
}
