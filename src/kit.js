import * as T from 'three'
export const PI=Math.PI,TAU=PI*2,rad=PI/180,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,seg=(x,a,b)=>clamp((x-a)/(b-a)),ease=t=>t*t*(3-2*t),sm=(x,a,b)=>ease(seg(x,a,b)),R=(i,k)=>{const s=Math.sin(i*127.1+k*311.7)*43758.5;return s-Math.floor(s)}
/* a soft landing: overshoots a touch and settles, like something heavy and soft */
export const squish=t=>t<=0?0:t>=1?1:1-Math.exp(-6*t)*Math.cos(9*t)
export const NOISE=`float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+3.1)*.27+vn(p*4.11+7.7)*.14+vn(p*8.3+1.3)*.09;}`

/* tileable soft noise for the waxy skin of cold butter */
const noiseTex=(()=>{const n=128,a=new Float32Array(n*n).map(()=>Math.random()),b=new Float32Array(n*n);for(let k=0;k<3;k++){for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;for(let d=-2;d<=2;d++)s+=a[y*n+(x+d+n)%n];b[y*n+x]=s/5}for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;for(let d=-2;d<=2;d++)s+=b[((y+d+n)%n)*n+x];a[y*n+x]=s/5}}
 let lo=1,hi=0;for(const v of a){lo=Math.min(lo,v);hi=Math.max(hi,v)}const D=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){const v=(a[i]-lo)/(hi-lo)*255;D[i*4]=D[i*4+1]=D[i*4+2]=v;D[i*4+3]=255}
 const t=new T.DataTexture(D,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})()

/* butter: waxy and pale when cold, glossy gold when it goes. v = optional vertex hook {u,pars,code,key} where code sets objectNormal and P */
export function butterMat(v={},rep=2){
 const m=new T.MeshPhysicalMaterial({color:'#ffd96a',roughness:.48,clearcoat:.2,clearcoatRoughness:.4,sheen:1,sheenColor:new T.Color('#fff2b0'),sheenRoughness:.5,bumpMap:noiseTex,bumpScale:.35})
 m.bumpMap=noiseTex.clone();m.bumpMap.repeat.set(rep,rep);m.bumpMap.needsUpdate=true
 const u={uMelt:{value:0},uGlow:{value:1},...(v.u||{})};m.userData.u=u
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u)
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uMelt;\n'+NOISE+(v.pars||''))
  if(v.code)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;vec3 P=position;\n'+v.code).replace('#include <begin_vertex>','vec3 transformed=P;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMelt,uGlow;\n'+(v.fpars||''))
   .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.7,.13),uMelt*.62);'+(v.frag||''))
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.1,uMelt);')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float fr=1.-abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance+=vec3(.5,.29,.03)*(.05+.2*fr*fr+.1*uMelt)*uGlow;}')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat=mix(material.clearcoat,1.,uMelt);material.clearcoatRoughness=mix(material.clearcoatRoughness,.05,uMelt);')}
 m.customProgramCacheKey=()=>'butter'+(v.key||'')
 if(v.code){const d=new T.MeshDepthMaterial();d.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uMelt;\n'+NOISE+(v.pars||'')).replace('#include <begin_vertex>','vec3 objectNormal=normal;vec3 P=position;\n'+v.code+'\nvec3 transformed=P;')};d.customProgramCacheKey=()=>'bd'+(v.key||'');m.userData.depth=d}
 return m}

/* a box with soft rounded edges and evenly spaced faces, so it can bend. Bottom sits at y=0 */
export function blockGeo(w,h,d,r,N=40,k=5){const g=new T.BoxGeometry(2,2,2,N,Math.max(12,N/2|0),N),p=g.attributes.position,n=g.attributes.normal,hs=[w/2,h/2,d/2],ns=[N,Math.max(12,N/2|0),N]
 const map=(t,half,M)=>{const i=Math.round((t+1)/2*M);if(i<=k)return -half+r*(i/k);if(i>=M-k)return half-r*((M-i)/k);return -(half-r)+2*(half-r)*((i-k)/(M-2*k))}
 const v=[0,0,0],c=[0,0,0],q=new T.Vector3
 for(let i=0;i<p.count;i++){for(let a=0;a<3;a++){v[a]=map(p.getComponent(i,a),hs[a],ns[a]);c[a]=clamp(v[a],-(hs[a]-r),hs[a]-r)}
  q.set(v[0]-c[0],v[1]-c[1],v[2]-c[2]);if(q.lengthSq()<1e-10)q.set(n.getX(i),n.getY(i),n.getZ(i));q.normalize();p.setXYZ(i,c[0]+q.x*r,c[1]+q.y*r+h/2,c[2]+q.z*r);n.setXYZ(i,q.x,q.y,q.z)}
 return g}
/* a block that slumps as it warms: lower, wider at the foot, bulging */
export const SLUMP={pars:'uniform float uSl,uH;',code:`{float y=P.y/uH,b=pow(1.-clamp(y,0.,1.),2.);float sp=1.+uSl*(.12+.5*b);P.y*=1.-.62*uSl;P.xz*=sp;objectNormal.y+=uSl*.9*(1.-y)*length(objectNormal.xz);objectNormal=normalize(objectNormal);}`,key:'slump'}

/* food: procedural colour, plus a butter layer that runs out from uC, filling the low bits (fh) first */
export function foodMat(o){const m=new T.MeshStandardMaterial({color:'#fff',roughness:o.rough??.8,side:o.side??T.FrontSide})
 const u={uC:{value:new T.Vector3}, uR:{value:0},uA:{value:0},uAn:{value:new T.Vector3(1,1,1)},...(o.u||{})};m.userData.u=u
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u)
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vLp;\n'+NOISE+(o.vpars||'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.vcode||'')).replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvLp=transformed;vWp=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vLp;uniform vec3 uC,uAn;uniform float uR,uA;\n'+NOISE+(o.fpars||''))
   .replace('#include <color_fragment>',`#include <color_fragment>
vec3 fc=vec3(1.);float fh=0.,fr=${(o.rough??.8).toFixed(2)};{${o.fcode}}
float sw=0.,pool=0.;if(uA>0.){vec3 d=(vWp-uC)*uAn;float n=fb(vWp.xz*3.3+vWp.y*1.7),dd=length(d)*(1.-.5*fh);sw=smoothstep(0.,.07,uR-dd-.3*n*uR)*uA;pool=sw*smoothstep(uR*.6,uR*.15,dd+.15*n*uR);}
diffuseColor.rgb=mix(fc,fc*vec3(.78,.68,.5),sw*(.5+.5*fh));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.76,.26),pool*.85);`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(fr,.09,sw);')}
 m.customProgramCacheKey=()=>'food'+o.key
 return m}

/* a butter knife: rounded steel blade, plump handle. Edge along +x from the origin, tip at +x */
export function knife(){const g=new T.Group(),steel=new T.MeshPhysicalMaterial({color:'#e8ecf2',metalness:1,roughness:.22,clearcoat:.4,envMapIntensity:1.4}),hand=new T.MeshPhysicalMaterial({color:'#191343',roughness:.35,clearcoat:.6})
 const s=new T.Shape();s.moveTo(0,0);s.lineTo(1.75,0);s.bezierCurveTo(2.12,0,2.2,.18,2.12,.3);s.bezierCurveTo(2.0,.42,1.7,.38,1.4,.36);s.lineTo(.1,.3);s.lineTo(0,.24);s.lineTo(0,0)
 const b=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,curveSegments:14}),steel);b.geometry.translate(0,0,-.01)
 const bol=new T.Mesh(new T.CylinderGeometry(.075,.06,.28,16).rotateZ(PI/2),steel);bol.position.set(-.12,.22,0)
 const h=new T.Mesh(new T.CapsuleGeometry(.12,1.25,6,18).rotateZ(PI/2),hand);h.scale.set(1,1,.78);h.position.set(-.95,.24,0)
 for(const x of[b,bol,h]){x.castShadow=true;g.add(x)}return g}
