"""Cut-off check at every settled beat: text is on screen, out from under the nav, off the objects and big enough; key objects stay in frame. python tools/check.py URL"""
import sys,os,json
from playwright.sync_api import sync_playwright
U=sys.argv[1]
TXT='''()=>{const o=[],vis=e=>{for(let q=e;q&&q!==document.body;q=q.parentElement){const c=getComputedStyle(q);if(c.visibility=='hidden'||c.display=='none'||+c.opacity<.5)return false}return true};
const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(!n.data.trim()||e.closest('script,footer')||(document.documentElement.classList.contains('live')&&e.closest('.hero h1'))||!vis(e))continue;const r=document.createRange();r.selectNodeContents(n);const big=e.closest('h1,h2');for(const b of r.getClientRects()){const f=parseFloat(getComputedStyle(e).fontSize),m=big?(b.height-f*.78)/2:0;o.push([n.data.trim().slice(0,28),b.left,b.top+m,b.right,b.bottom-m,f,!!e.closest('header,.banner')])}}return o}'''
hit=lambda a,b,p=0:a[0]<b[2]-p and b[0]<a[2]-p and a[1]<b[3]-p and b[1]<a[3]-p
bad=0
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    for W,H in [(1513,784),(1366,650),(1920,1080),(390,844),(844,390)]:
        m=min(W,H)<500;c=b.new_context(viewport={'width':W,'height':H},has_touch=m,is_mobile=m);g=c.new_page();er=[]
        g.on('console',lambda x:er.append(x.text[:300]) if x.type in('error','warning') and 'ReadPixels' not in x.text else None);g.on('pageerror',lambda e:er.append(str(e)[:300]))
        g.goto(U);g.wait_for_function('window.__d');g.wait_for_timeout(2000);out=[]
        J=[(v,None) for v in g.evaluate('__d.beats()')]+[(8.4,"__d.set(8.4);__d.stroke([-1,0,-.5],[1,0,-.5]);__d.stroke([1,0,.3],[-1,0,.3]);__d.run(.5)")]
        for v,js in J:
            if js:g.evaluate(js)
            else:g.evaluate(f'__d.set({v})')
            g.wait_for_timeout(150);X=g.evaluate(TXT);O=g.evaluate('__d.things()');f=[]
            navs=g.evaluate("[...document.querySelectorAll('.top a')].map(a=>{const r=a.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]})");ban=g.evaluate("document.querySelector('.banner').getBoundingClientRect().bottom")
            for o in O:
                r=o[1:]
                closeup=False
                if not closeup and (r[0]<2 or r[2]>W-2 or r[1]<ban or r[3]>H+2):f.append(('cut',o[0],[round(z) for z in r]))
                if closeup and v>2 and (r[0]<2 or r[2]>W-2 or r[1]<ban):f.append(('cut',o[0],[round(z) for z in r]))
                if any(hit(r,n,3) for n in navs):f.append(('under nav',o[0],[round(z) for z in r]))
            for t in X:
                r=t[1:5]
                if r[0]<8 or r[2]>W-8 or r[1]<0 or r[3]>H-4:f.append(('text off',t))
                if not t[6]:
                    if any(hit(r,n,1) for n in navs):f.append(('text/nav',t))
                    if t[5]<(16 if m else 18)-.1:f.append(('small',t))
                    for o in O:
                        if hit(r,o[1:],6):f.append(('text on '+o[0],t[0],[round(z) for z in r],[round(z) for z in o[1:]]))
            if f:out.append((v,js and js[:20],f[:3]))
        sw=g.evaluate('document.documentElement.scrollWidth');bad+=len(out)+len(er)+(sw>W);print(f'{W}x{H}','PASS' if not out else '',er[:2],'' if sw<=W else 'SIDE SCROLL');[print('  ',json.dumps(o)[:330]) for o in out];c.close()
    b.close()
print('ALL PASS' if not bad else f'{bad} problems');sys.exit(bool(bad))
