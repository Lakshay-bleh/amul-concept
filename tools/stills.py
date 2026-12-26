"""share.jpg and the still page picture, rendered from the page itself: python tools/stills.py URL (needs ?dev). Then rebuild."""
import sys,os,io
sys.path.append("/usr/lib/python3/dist-packages")
from PIL import Image
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    def shot(w,h,v,css):
        g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.5);g.goto(sys.argv[1]);g.wait_for_timeout(2500);g.add_style_tag(content=css);g.evaluate(f'__d.set({v})');g.wait_for_timeout(300);i=Image.open(io.BytesIO(g.screenshot())).convert('RGB');g.close();return i
    shot(1200,630,.03,'.top{display:none!important}.live .hero{top:86px}h1{font-size:270px!important}').resize((1200,630),Image.LANCZOS).save(R+'/share.jpg',quality=88)
    shot(900,900,5.5,'.top,.banner,.cap{display:none!important}').crop((378,60,1350,1032)).resize((900,900),Image.LANCZOS).save(R+'/src/splash.webp',quality=80);b.close()
