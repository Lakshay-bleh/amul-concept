"""load size, frame rate over a 20 s real-time scroll, then the toy with a real mouse, keyboard and finger: python tools/play.py URL [picture folder]"""
import sys,os
from playwright.sync_api import sync_playwright
U=sys.argv[1];OUT=sys.argv[2] if len(sys.argv)>2 else None
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    for W,H,m in((1513,784,0),(1920,1080,0),(390,844,1)):
        c=b.new_context(viewport={'width':W,'height':H},is_mobile=bool(m),has_touch=bool(m),device_scale_factor=2 if m else 1,accept_downloads=True);g=c.new_page();er=[];sz=[0]
        g.on('console',lambda x:er.append(x.text[:200]) if x.type in('error','warning') else None);g.on('pageerror',lambda e:er.append(str(e)[:200]))
        cd=c.new_cdp_session(g);cd.send('Network.enable');cd.on('Network.loadingFinished',lambda e:sz.__setitem__(0,sz[0]+e['encodedDataLength']))
        g.goto(U);g.wait_for_function("document.documentElement.classList.contains('go')");g.wait_for_timeout(1500)
        r=g.evaluate('''()=>new Promise(d=>{const e=document.documentElement,T=20000,H=e.scrollHeight-innerHeight,F=[],n0=__stat.n;let t0=performance.now(),l=t0;(function f(t){F.push(t-l);l=t;const k=(t-t0)/T;scrollTo(0,H*Math.min(k,1));k<1?requestAnimationFrame(f):(F.sort((a,b)=>a-b),d({fps:Math.round(F.length/((l-t0)/1000)),drawn:__stat.n-n0,frames:F.length,p99:F[F.length*.99|0].toFixed(1),max:F.at(-1).toFixed(1),buf:document.querySelector('#gl').width}))})(t0)})''')
        gpu=g.evaluate("(()=>{const x=document.createElement('canvas').getContext('webgl');const i=x.getExtension('WEBGL_debug_renderer_info');return x.getParameter(i.UNMASKED_RENDERER_WEBGL)})()")
        print(W,H,f'{sz[0]/1024:.0f}KB',r,gpu[:60],er[:3])
        says=lambda:g.evaluate("big.textContent+' | '+sub.textContent")
        g.evaluate('__go(8.4)');g.wait_for_timeout(1800)
        if not m:
            for y in(.35,.5,.65):
                g.mouse.move(W*.6,H*y);g.mouse.down()
                for i in range(30):g.mouse.move(W*(.6+.32*i/29),H*y+i);g.wait_for_timeout(16)
                g.mouse.up()
            g.wait_for_timeout(500);print('  mouse, three strokes:',says())
            if OUT:
                with g.expect_download() as d:g.click('#save')
                d.value.save_as(f'{OUT}/toast{W}.jpg')
            g.focus('#knob');[g.keyboard.press('ArrowLeft') for _ in range(5)];print('  keyboard heat:',g.evaluate("knob.getAttribute('aria-valuetext')"))
            y=g.evaluate('scrollY');g.mouse.move(W*.72,H*.5);g.mouse.wheel(0,-600);g.wait_for_timeout(400);print('  wheel over the toy scrolls by',g.evaluate('scrollY')-y)
        else:
            T=lambda t,x,y:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y}]})
            T('touchStart',80,250)
            for i in range(20):T('touchMove',80+i*12,252+i);g.wait_for_timeout(16)
            T('touchEnd',0,0);g.wait_for_timeout(600);print('  finger, sideways stroke:',says())
            y=g.evaluate('scrollY');T('touchStart',195,300)
            for i in range(20):T('touchMove',195,300+i*12);g.wait_for_timeout(16)
            T('touchEnd',0,0);g.wait_for_timeout(500);print('  vertical swipe over the toy scrolls by',round(g.evaluate('scrollY')-y))
        print('  ',er[:3]);c.close()
    b.close()
