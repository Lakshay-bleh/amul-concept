import * as T from 'three'
import {foodMat,PI} from './kit.js'
const sh=m=>{m.castShadow=m.receiveShadow=true;return m}

/* a split pav, toasted face up, and its lid. Cut face top at y=PAVT */
export const PAVT=.52
export function pav(){const g=new T.Group(),pr=[[0,0],[.95,0],[1.06,.05],[1.13,.15],[1.15,.3],[1.13,.41],[1.09,.475],[1.03,PAVT]];for(let i=24;i>=0;i--)pr.push([i/24,PAVT])
 const pts=pr.map(p=>new T.Vector2(Math.max(p[0],.0001),p[1])).reverse()
 const crumb=`float r=length(vLp.xz);float top=step(${PAVT-.015},vLp.y)*step(r,1.035);
 float cr=smoothstep(.5,.82,fb(vLp.xz*6.5));float pore=smoothstep(.6,.82,vn(vLp.xz*26.+cr*3.));fh=top*max(cr,pore*.85);
 vec3 cut=mix(vec3(.9,.64,.3),vec3(.6,.3,.08),smoothstep(.55,1.03,r)+.35*fb(vLp.xz*3.));cut=mix(cut,vec3(.42,.22,.08),fh*.7);
 vec3 crust=mix(vec3(.62,.3,.09),vec3(.83,.52,.2),fb(vLp.xz*4.+vLp.y*3.)*.8+.2*smoothstep(.3,.0,vLp.y));
 fc=mix(crust,cut,top);fr=mix(.42,.85,top);`
 const base=sh(new T.Mesh(new T.LatheGeometry(pts,96),foodMat({key:'pav',rough:.8,fcode:crumb})))
 const lid=sh(new T.Mesh(new T.SphereGeometry(1.12,64,24,0,PI*2,0,PI/2),foodMat({key:'lid',rough:.45,fcode:`fc=mix(vec3(.6,.28,.08),vec3(.86,.55,.22),fb(vLp.xz*3.+vLp.y*2.)*.9);fc=mix(fc,vec3(.95,.8,.55),smoothstep(.3,.0,vLp.y)*.6);fr=.42;`})))
 lid.scale.set(1,.62,1);lid.position.set(.55,.6,-1.95);lid.rotation.set(-.32,0,-.18)
 g.add(base,lid);return{g,mat:base.material}}

/* paratha: flat, blistered, layered. Top at about y=.1 */
export function paratha(){const g=new T.Group(),R0=2.15
 const top=sh(new T.Mesh(new T.RingGeometry(.001,R0,140,44).rotateX(-PI/2),foodMat({key:'par',rough:.7,vcode:`{float r=length(transformed.xz);transformed.y=.1+.05*(fb(transformed.xz*.9)-.5)*smoothstep(${R0},${R0-.6},r)-.03*smoothstep(${R0-.3},${R0},r);}`,
 fcode:`float r=length(vLp.xz),a=atan(vLp.z,vLp.x);float lay=.5+.5*sin(r*15.+a*1.+fb(vLp.xz*1.5)*5.);float bl=smoothstep(.56,.74,fb(vLp.xz*2.2+4.));float ch=smoothstep(.72,.8,vn(vLp.xz*9.))*bl;
 fh=smoothstep(.65,1.,lay)*.85;fc=mix(vec3(.88,.64,.32),vec3(.74,.48,.2),lay*.4+fb(vLp.xz*5.)*.3);fc=mix(fc,vec3(.45,.2,.05),bl*.8);fc=mix(fc,vec3(.2,.1,.04),ch*.8);fc*=1.-.18*smoothstep(${R0-.25},${R0},r);fr=mix(.7,.5,bl);`})))
 const side=sh(new T.Mesh(new T.CylinderGeometry(R0,R0-.05,.07,140,1,true),top.material));side.position.y=.035
 g.add(top,side);return{g,mat:top.material,R:R0,top:.1}}

/* bhutta: a roasted cob along x. Radius CR */
export const CR=.5
export function corn(){const g=new T.Group(),L=3.4
 const cob=sh(new T.Mesh(new T.CylinderGeometry(CR,CR,L,120,150,false).rotateZ(PI/2),foodMat({key:'corn',rough:.55,
 vpars:'float kb(vec3 p){float a=atan(p.z,p.y);vec2 c=vec2(a*20./6.2832,p.x*8.2);c.x+=.5*step(1.,mod(floor(c.y),2.));vec2 f=fract(c)-.5;return smoothstep(.56,.16,length(f*vec2(1.,1.25)));}',
 vcode:`{float e=pow(abs(transformed.x)/${(L/2).toFixed(2)},6.);float k=kb(transformed);vec3 n=normalize(vec3(0.,transformed.yz));transformed.yz=n.yz*(${CR}*sqrt(max(0.,1.-e*.75))*(1.-.04*e)+.06*k*(1.-e));}`,
 fpars:'float kb(vec3 p){float a=atan(p.z,p.y);vec2 c=vec2(a*20./6.2832,p.x*8.2);c.x+=.5*step(1.,mod(floor(c.y),2.));vec2 f=fract(c)-.5;return smoothstep(.56,.16,length(f*vec2(1.,1.25)));}',
 fcode:`float k=kb(vLp);fh=1.-k;float ch=smoothstep(.6,.78,fb(vLp.xz*2.6+vLp.y*2.));fc=mix(vec3(.55,.34,.04),vec3(1.,.74,.1),k);fc=mix(fc,vec3(.83,.52,.13),ch*.6);fc=mix(fc,vec3(.16,.09,.04),smoothstep(.74,.86,vn(vLp.xy*7.+vLp.z*5.))*ch);fc*=.72+.28*k;fr=mix(.85,.35,k);`})))
 cob.position.y=CR;cob.rotation.y=.12;g.add(cob);return{g,mat:cob.material,cob}}

/* dosa: one long crisp roll along x */
export const DR=.42
export function dosa(){const g=new T.Group(),L=5.6
 const roll=sh(new T.Mesh(new T.CylinderGeometry(DR,DR,L,72,120,true).rotateZ(PI/2),foodMat({key:'dosa',rough:.6,side:T.DoubleSide,
 vcode:`{float w=vn(vec2(transformed.x*1.3,atan(transformed.z,transformed.y)*2.));transformed.yz*=1.+.06*(w-.5)+.05*smoothstep(${(L/2-.5).toFixed(2)},${(L/2).toFixed(2)},abs(transformed.x));}`,
 fcode:`vec2 q=vec2(vLp.x*1.8,atan(vLp.z,vLp.y)*1.1);float lace=smoothstep(.5,.66,fb(q*3.7+7.));float pit=smoothstep(.66,.78,vn(q*18.));fh=max(lace*.7,pit);
 fc=mix(vec3(.86,.55,.2),vec3(.6,.28,.06),lace);fc=mix(fc,vec3(.45,.21,.06),pit*.7+smoothstep(.62,.78,fb(q*1.3))*.4);if(!gl_FrontFacing)fc=vec3(.97,.86,.6);fr=mix(.62,.4,lace);`})))
 roll.position.y=DR;roll.rotation.y=-.08;g.add(roll);return{g,mat:roll.material}}
