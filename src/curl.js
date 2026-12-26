import * as T from 'three'
import {butterMat,clamp,TAU} from './kit.js'
/* A butter curl as a ribbon wound into a loose spiral. c 0..1 = how much is shaved; the contact with the block sits at the
   origin, the unshaved butter runs off along +x, the roll sits above. melt 0..1 slumps it flat where it lies. */
export const CL=2.0,CW=.76,TH=.036,SP=.062,RIN=.075
export function curl(){const nu=150,nv=16,n=(nu+1)*(nv+1),P=new Float32Array(n*2*3+ (nu+1)*4*3),g=new T.BufferGeometry(),I=[]
 const id=(s,i,j)=>s*n+i*(nv+1)+j,E=n*2
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=id(0,i,j),b=id(0,i+1,j),c=id(0,i+1,j+1),d=id(0,i,j+1);I.push(a,b,d,b,c,d);const A=id(1,i,j),B=id(1,i+1,j),C=id(1,i+1,j+1),D=id(1,i,j+1);I.push(A,D,B,B,D,C)}
 for(let i=0;i<nu;i++)for(const[k,s]of[[0,1],[2,-1]]){const a=E+i*4+k,b=E+(i+1)*4+k,c=b+1,d=a+1;s>0?I.push(a,d,b,b,d,c):I.push(a,b,d,b,c,d)}
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(I);g.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.length/3*2),2))
 const m=new T.Mesh(g,butterMat({},3));m.material.side=T.DoubleSide;m.castShadow=m.receiveShadow=true;m.frustumCulled=false
 let lastKey=''
 function set(c,melt=0){const key=c.toFixed(4)+melt.toFixed(4);if(key==lastKey)return;lastKey=key
  const l=Math.max(.02,c*CL),Ro=Math.sqrt(RIN*RIN+l*SP/Math.PI),k=SP/TAU,uv=g.attributes.uv.array
  const mm=Math.pow(melt,.75),sq=1-.86*mm,sp=1+.9*mm
  for(let i=0;i<=nu;i++){const a=i/nu*l,dis=Math.max(0,Ro*Ro-2*k*a),th=(Ro-Math.sqrt(dis))/k,r=Ro-k*th,ps=-Math.PI/2-th,cx=Math.cos(ps),cy=Math.sin(ps)
   let bx=r*cx,by=Ro+r*cy;const hw=CW/2*(1+.05*Math.sin(a*23+1)+.035*Math.sin(a*61))*(1-.25*clamp(1-(l-a)/.25)**2)
   for(let s=0;s<2;s++)for(let j=0;j<=nv;j++){const v=j/nv,z=(v-.5)*2*hw,edge=1-Math.pow(Math.abs(v-.5)*2,6),t=(TH/2*edge+.0001)*(s?-1:1)+(s?0:.004*Math.sin(z*70)*edge)
    let x=bx+cx*t,y=by+cy*t,zz=z;if(mm>0){x*=sp;zz*=1+.3*mm;y=y*sq;const ax=x/(CW*.75),az=zz/(CW*.6),pull=1/(1+.6*mm*Math.abs(ax*az)),gone=1-.45*Math.max(0,melt-.55)/.45;x*=pull*gone;zz*=pull*gone}
    const o=(s*n+i*(nv+1)+j)*3;P[o]=x;P[o+1]=y;P[o+2]=zz;uv[(s*n+i*(nv+1)+j)*2]=a*1.3;uv[(s*n+i*(nv+1)+j)*2+1]=v}
   for(let q=0;q<4;q++){const s=q>>1,v=q&1?1:0,src=(s*n+i*(nv+1)+v*nv)*3,o=(E+i*4+(q==0?0:q==1?2:q==2?1:3))*3;P[o]=P[src];P[o+1]=P[src+1];P[o+2]=P[src+2]}}
  g.attributes.position.needsUpdate=g.attributes.uv.needsUpdate=true;g.computeVertexNormals();m.material.userData.u.uMelt.value=Math.min(1,melt*1.3)}
 return{m,set,R:()=>Math.sqrt(RIN*RIN+CL*SP/Math.PI)}}
