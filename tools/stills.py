"""share.jpg and the still page picture, rendered from the page itself: python tools/stills.py URL (needs ?dev). Then rebuild."""
import sys,os,io
sys.path.append("/usr/lib/python3/dist-packages")
from PIL import Image
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    def shot(w,h,v,css,js=''):
        g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.5);g.goto(sys.argv[1]);g.wait_for_timeout(3000);g.add_style_tag(content=css);g.evaluate(f'__d.set({v})');js and g.evaluate(js);g.wait_for_timeout(300);i=Image.open(io.BytesIO(g.screenshot())).convert('RGB');g.close();return i
    shot(1200,630,.02,'.top{display:none!important}').resize((1200,630),Image.LANCZOS).save(R+'/share.jpg',quality=86)
    shot(900,900,3.5,'.top,.banner,.cap{display:none!important}').crop((270,90,1350,1170)).resize((720,720),Image.LANCZOS).save(R+'/src/melt.webp',quality=78)
    shot(900,900,8.4,'.top,.banner,.cap{display:none!important}','__d.demo(.45)').crop((370,90,1350,1070)).resize((720,720),Image.LANCZOS).save(R+'/src/toast.webp',quality=78);b.close()
