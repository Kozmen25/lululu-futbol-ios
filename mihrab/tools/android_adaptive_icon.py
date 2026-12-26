import sys
from PIL import Image, ImageFilter, ImageDraw, ImageOps
src, outdir = sys.argv[1], sys.argv[2]
ic = Image.open(src).convert('RGB').resize((1024,1024), Image.LANCZOS)
N=1024
# background: icon enlarged & blurred (orange rays), full bleed
bg = ic.crop((0,0,1024,300)).resize((N,N), Image.LANCZOS).filter(ImageFilter.GaussianBlur(40))
bg.save(f'{outdir}/android-icon-background.png')
# foreground: icon scaled into safe zone with feathered edges
S=int(N*0.78)
fg_ic = ic.resize((S,S), Image.LANCZOS)
mask = Image.new('L',(S,S),0); d=ImageDraw.Draw(mask)
f=int(S*0.07)
d.rounded_rectangle((f,f,S-f,S+200), radius=int(S*0.2), fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(f*0.8))
grad = Image.linear_gradient('L').resize((S,S))  # 0 top -> 255 bottom
grad = grad.point(lambda v: min(255, int(v*7)))
from PIL import ImageChops
mask = ImageChops.multiply(mask, grad)
fg = Image.new('RGBA',(N,N),(0,0,0,0))
OX,OY=(N-S)//2, N-S
fg.paste(fg_ic,(OX,OY),mask)
fg.save(f'{outdir}/android-icon-foreground.png')
# monochrome: mosque silhouette from bright pixels
g = ImageOps.grayscale(fg_ic)
m = g.point(lambda v: 255 if v>215 else 0).filter(ImageFilter.MedianFilter(5))
m = Image.composite(m, Image.new('L',(S,S),0), mask)
mono = Image.new('RGBA',(N,N),(0,0,0,0))
white = Image.new('RGBA',(S,S),(255,255,255,255))
mono.paste(white,(OX,OY),m)
mono.save(f'{outdir}/android-icon-monochrome.png')
# preview circle + squircle
comp = bg.convert('RGBA'); comp.alpha_composite(fg)
r=int(N*72/108/2)
prev=Image.new('RGBA',(N*2+40,N),(240,240,240,255))
for k,shape in enumerate(['circle','rr']):
    cm=Image.new('L',(N,N),0); dd=ImageDraw.Draw(cm)
    if shape=='circle': dd.ellipse((N/2-r,N/2-r,N/2+r,N/2+r),fill=255)
    else: dd.rounded_rectangle((N/2-r,N/2-r,N/2+r,N/2+r),radius=int(r*0.35),fill=255)
    prev.paste(comp,(k*(N+40),0),cm)
prev.save(f'{outdir}/../adaptive-preview.png')
