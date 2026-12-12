import json, random, math, subprocess, os, sys
# Membuat kartu 3:2 untuk pita landing (public/landing/<id>.webp) dari dataset.
# Butuh Google Chrome + Pillow. Pakai: python3 scripts/landing-cards.py id1,id2,...  (urutan = RIBBON_IDS di src/components/Landing.jsx)
from PIL import Image
APP=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FS=APP+'/node_modules/@fontsource'
d=json.load(open(APP+'/public/data/discoveries.json'))
items={x['id']:(i+1,x) for i,x in enumerate(d['items'])}
deg={}
for c in d['connections']:
    for k in (c['from'],c['to']): deg[k]=deg.get(k,0)+1
PICK=sys.argv[1].split(',')
font=f"""
@font-face{{font-family:IS;src:url(file://{FS}/instrument-serif/files/instrument-serif-latin-400-normal.woff2)}}
@font-face{{font-family:IS;font-style:italic;src:url(file://{FS}/instrument-serif/files/instrument-serif-latin-400-italic.woff2)}}
@font-face{{font-family:PM;src:url(file://{FS}/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2)}}
"""
def motif(seed,w,h,fg,lime,n=10):
    r=random.Random(seed); pts=[(r.uniform(.08,.92)*w,r.uniform(.1,.9)*h) for _ in range(n)]
    s=''
    for i,p in enumerate(pts):
        q=sorted(pts,key=lambda t:(t[0]-p[0])**2+(t[1]-p[1])**2)[1:3]
        for t in q:
            dash=' stroke-dasharray="6 7"' if r.random()<.3 else ''
            s+=f'<line x1="{p[0]:.0f}" y1="{p[1]:.0f}" x2="{t[0]:.0f}" y2="{t[1]:.0f}" stroke="{fg}" stroke-opacity=".45" stroke-width="2"{dash}/>'
    for i,p in enumerate(pts):
        f = lime if (lime and i==0) else fg
        rad = 13 if (lime and i==0) else r.choice([5,6,8])
        s+=f'<circle cx="{p[0]:.0f}" cy="{p[1]:.0f}" r="{rad}" fill="{f}"/>'
    return f'<svg width="{w}" height="{h}" style="position:absolute;inset:0">{s}</svg>'
def shot(html,name,w,h):
    p=f'/tmp/card-{name}.html'; open(p,'w').write(html)
    png=f'/tmp/card-{name}.png'
    subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1',f'--window-size={w},{h}',f'--screenshot={png}','--virtual-time-budget=3000','file://'+p],check=True,capture_output=True)
    Image.open(png).convert('RGB').save(f'{APP}/public/landing/{name}.webp','WEBP',quality=82)
W,H=1080,720
for k,iid in enumerate(PICK):
    no,it=items[iid]
    dark = k%3==1
    bg,fg,meta = ('#1f201d','#f1eee6','#a6a49c') if dark else ('#f1eee6','#171816','#5e5c55')
    lime = '#c6e36a' if (k%4==0) else None
    title=it['title'].replace('“','').replace('”','')
    size = 92 if len(title)<22 else 76 if len(title)<40 else 64
    html=f"""<html><head><style>{font}html,body{{margin:0}}body{{width:{W}px;height:{H}px;background:{bg};color:{fg};position:relative;overflow:hidden}}
    .m{{font-family:PM;font-size:24px;letter-spacing:.06em;text-transform:uppercase;color:{meta};position:absolute;top:44px}}
    .t{{font-family:IS;font-size:{size}px;line-height:1.02;position:absolute;left:56px;right:120px;bottom:104px;letter-spacing:-.01em}}
    .b{{position:absolute;left:56px;right:56px;bottom:56px;border-top:2px solid {meta};padding-top:14px;font-family:PM;font-size:22px;letter-spacing:.06em;text-transform:uppercase;color:{meta};display:flex;justify-content:space-between}}
    {'border:2px solid #3a3b36;' if dark else ''}</style></head><body>
    <div style="position:absolute;left:420px;top:90px;width:600px;height:330px">{motif(no,600,330,fg,lime)}</div>
    <div class="m" style="left:56px">No. {no:03d}</div><div class="m" style="right:56px">{it['category']}</div>
    <div class="t">{title}</div>
    <div class="b"><span>{deg.get(iid,0)} koneksi</span><span>The Unseen Library</span></div></body></html>"""
    shot(html,iid,W,H)
# portrait plate 4:5
pw,ph=960,1200
html=f"""<html><head><style>{font}body{{margin:0;width:{pw}px;height:{ph}px;background:#f1eee6;position:relative;overflow:hidden}}</style></head><body>
<div style="position:absolute;left:40px;top:60px;width:880px;height:1080px">{motif(7,880,1080,'#171816','#c6e36a',14)}</div></body></html>"""
shot(html,'plate',pw,ph)
