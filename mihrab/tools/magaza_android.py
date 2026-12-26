# Mihrab Google Play görselleri (1080x1920): gece mavisi zemin, altın serif başlık, Android telefon çerçevesi
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np, random, sys, os
W,H=1080,1920
F='/home/claude/magaza/fonts/'
PF=F+'expo-google-fonts-playfair-display-0.4.2/700Bold/PlayfairDisplay_700Bold.ttf'
PF6=F+'expo-google-fonts-playfair-display-0.4.2/600SemiBold/PlayfairDisplay_600SemiBold.ttf'
IN=F+'expo-google-fonts-inter-0.4.3/600SemiBold/Inter_600SemiBold.ttf'
GOLD=(226,194,122)
def bg(seed):
    y=np.linspace(0,1,H)[:,None]
    top=np.array([24,44,96]);mid=np.array([11,22,54]);bot=np.array([5,11,30])
    c=np.where(y<0.5, top+(mid-top)*(y/0.5), mid+(bot-mid)*((y-0.5)/0.5))
    arr=np.repeat(c[:,None,:],W,axis=1).reshape(H,W,3)
    im=Image.fromarray(arr.astype(np.uint8),'RGB')
    d=ImageDraw.Draw(im,'RGBA'); r=random.Random(seed)
    for _ in range(180):
        x,yy=r.random()*W,r.random()*H*0.9; s=r.choice([1,1,1.5,2,2,3]); o=int(60+r.random()*170)
        d.ellipse([x-s,yy-s,x+s,yy+s],fill=(255,246,223,o))
    # ufuk ışığı
    glow=Image.new('RGBA',(W,H),(0,0,0,0)); g=ImageDraw.Draw(glow)
    g.ellipse([-300,H-500,W+300,H+400],fill=(120,150,220,38))
    glow=glow.filter(ImageFilter.GaussianBlur(160)); im.paste(glow,(0,0),glow)
    return im
def rounded(im,r):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,im.size[0]-1,im.size[1]-1],r,fill=255)
    out=im.convert('RGBA'); out.putalpha(m); return out
def statusbar(w,h,col):
    sb=Image.new('RGB',(w,h),col); d=ImageDraw.Draw(sb)
    f=ImageFont.truetype(IN,50)
    d.text((70,h//2+4),"09:41",font=f,fill=(255,255,255),anchor='lm')
    base=h//2+22; x=w-250
    # wifi (üçgen), sinyal (üçgen), pil (dikey)
    d.polygon([(x,base),(x+50,base),(x+25,base-36)],fill=(255,255,255))
    d.polygon([(x+80,base),(x+130,base),(x+130,base-48)],fill=(255,255,255))
    d.rounded_rectangle([w-90,base-50,w-62,base],5,fill=(255,255,255))
    d.ellipse([w//2-22,h//2-22,w//2+22,h//2+22],fill=(0,0,0))  # ön kamera deliği
    return sb
def phone(shot):
    s=Image.open(shot).convert('RGB')  # 1290x2619
    col=s.getpixel((1290//2,3))
    full=Image.new('RGB',(1290,2796),col); full.paste(statusbar(1290,177,col),(0,0)); full.paste(s,(0,177))
    sh=1430; sw=int(1290*sh/2796)
    screen=rounded(full.resize((sw,sh),Image.LANCZOS),46)
    bz=16; gw,gh=sw+bz*2,sh+bz*2
    dev=Image.new('RGBA',(gw+8,gh+8),(0,0,0,0)); d=ImageDraw.Draw(dev)
    d.rounded_rectangle([0,0,gw+7,gh+7],46+bz+4,fill=(200,168,98,255))   # altın kenar
    d.rounded_rectangle([3,3,gw+4,gh+4],46+bz+1,fill=(18,20,28,255))      # siyah çerçeve
    dev.paste(screen,(bz+4,bz+4),screen)
    return dev
def slide(shot,title,sub,out,seed):
    im=bg(seed).convert('RGBA'); d=ImageDraw.Draw(im)
    ft=ImageFont.truetype(PF,92); fs=ImageFont.truetype(PF6,46)
    d.text((W//2,150),title,font=ft,fill=GOLD,anchor='mm')
    d.text((W//2,255),sub,font=fs,fill=(240,226,190),anchor='mm')
    # süs: çizgi + baklava
    d.line([(W//2-150,320),(W//2-20,320)],fill=GOLD+(200,),width=3); d.line([(W//2+20,320),(W//2+150,320)],fill=GOLD+(200,),width=3)
    d.polygon([(W//2,308),(W//2+12,320),(W//2,332),(W//2-12,320)],outline=GOLD,width=3)
    dev=phone(shot)
    sh=Image.new('RGBA',im.size,(0,0,0,0)); x=(W-dev.size[0])//2; y=395
    ImageDraw.Draw(sh).rounded_rectangle([x+10,y+30,x+dev.size[0]-10,y+dev.size[1]+30],70,fill=(0,0,0,150))
    sh=sh.filter(ImageFilter.GaussianBlur(40)); im=Image.alpha_composite(im,sh)
    im.paste(dev,(x,y),dev)
    im.convert('RGB').save(out,quality=95); print(out)
SRC=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
S=[('m1-vakitler','Ezan Vakti','Diyanet ile uyumlu, dakikası dakikasına'),
   ('m2-ezan','Ezan Sesi','Vakit girince ezan, öncesinde hatırlatma'),
   ('m3-zikir','Tesbih & Zikirmatik','Bugün, dün ve toplam zikrin'),
   ('m4-kuran','Kur’an-ı Kerim','Renkli tecvid ile oku'),
   ('m5-kible','Kıble Pusulası','Kâbe yönü her an yanında'),
   ('m6-takvim','Takvim & Dini Günler','Hicri, Rumi ve Miladi bir arada')]
for i,(n,t,s) in enumerate(S,1):
    slide(f'{SRC}/{n}.png',t,s,f'{OUT}/{i:02d}-{n}.png',i)
