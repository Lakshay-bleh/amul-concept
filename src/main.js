import * as T from 'three'
import {start} from './film.js'
const root=document.documentElement,still=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]still/.test(location.search)
let gl;if(!still)try{gl=new T.WebGLRenderer({canvas:document.querySelector('#gl'),antialias:false,depth:false,powerPreference:'high-performance'});if(!gl.capabilities.isWebGL2)gl=null}catch(e){gl=null}
const home=()=>{document.querySelector('#big').textContent='Your turn, at home.';document.querySelector('#sub').textContent='Soft butter, warm toast, one slow stroke. Corners too.'}
if(gl){root.classList.add('live');Promise.race([document.fonts.load('900 90px Fraunces','Butter'),new Promise(r=>setTimeout(r,2500))]).then(()=>start(gl,home))}
else home()
