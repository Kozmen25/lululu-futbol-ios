# Mihrab App Store görselleri: gece mavisi zemin, altın serif başlık, iPhone çerçevesi
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np, random, sys, os
W,H=1290,2796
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
    for _ in range(260):
        x,yy=r.random()*W,r.random()*H*0.9; s=r.choice([1,1,1.5,2,2,3]); o=int(60+r.random()*170)
        d.ellipse([x-s,yy-s,x+s,yy+s],fill=(255,246,223,o))
    # ufuk ışığı
    glow=Image.new('RGBA',(W,H),(0,0,0,0)); g=ImageDraw.Draw(glow)
    g.ellipse([-300,H-700,W+300,H+500],fill=(120,150,220,38))
    glow=glow.filter(ImageFilter.GaussianBlur(160)); im.paste(glow,(0,0),glow)
    return im
def rounded(im,r):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,im.size[0]-1,im.size[1]-1],r,fill=255)
    out=im.convert('RGBA'); out.putalpha(m); return out
def statusbar(w,h,col):
    sb=Image.new('RGB',(w,h),col); d=ImageDraw.Draw(sb)
    f=ImageFont.truetype(IN,52)
    d.text((150,h//2+6),"9:41",font=f,fill=(255,255,255),anchor='mm')
    # sağ simgeler: sinyal, wifi, pil
    x=w-300; base=h//2+22
    for i in range(4): d.rounded_rectangle([x+i*16,base-14-i*9,x+i*16+10,base],2,fill=(255,255,255))
    cx=x+110; 
    for k,rad in enumerate([30,20,10]): d.arc([cx-rad,base-rad-6,cx+rad,base+rad-6],225,315,fill=(255,255,255),width=7)
    d.rounded_rectangle([w-150,base-30,w-80,base],9,outline=(255,255,255),width=4)
    d.rounded_rectangle([w-144,base-24,w-96,base-6],5,fill=(255,255,255))
    return sb
def phone(shot):
    s=Image.open(shot).convert('RGB')  # 1290x2619
    col=s.getpixel((W//2,3))
    full=Image.new('RGB',(1290,2796),col); full.paste(statusbar(1290,177,col),(0,0)); full.paste(s,(0,177))
    sc=0.70; sw,sh=int(1290*sc),int(2796*sc)
    screen=rounded(full.resize((sw,sh),Image.LANCZOS),int(150*sc))
    bz=24; gw,gh=sw+bz*2,sh+bz*2
    dev=Image.new('RGBA',(gw+12,gh+12),(0,0,0,0)); d=ImageDraw.Draw(dev)
    d.rounded_rectangle([0,0,gw+11,gh+11],int(150*sc)+bz+6,fill=(200,168,98,255))   # altın kenar
    d.rounded_rectangle([4,4,gw+7,gh+7],int(150*sc)+bz+2,fill=(18,20,28,255))      # siyah çerçeve
    dev.paste(screen,(bz+6,bz+6),screen)
    # dinamik ada
    iw,ih=int(380*sc),int(110*sc); ix=(gw+12-iw)//2; iy=bz+6+int(40*sc)
    d.rounded_rectangle([ix,iy,ix+iw,iy+ih],ih//2,fill=(0,0,0,255))
    return dev
def slide(shot,title,sub,out,seed):
    im=bg(seed).convert('RGBA'); d=ImageDraw.Draw(im)
    ft=ImageFont.truetype(PF,112); fs=ImageFont.truetype(PF6,58)
    d.text((W//2,250),title,font=ft,fill=GOLD,anchor='mm')
    d.text((W//2,380),sub,font=fs,fill=(240,226,190),anchor='mm')
    # süs: çizgi + baklava
    d.line([(W//2-170,460),(W//2-22,460)],fill=GOLD+(200,),width=3); d.line([(W//2+22,460),(W//2+170,460)],fill=GOLD+(200,),width=3)
    d.polygon([(W//2,446),(W//2+14,460),(W//2,474),(W//2-14,460)],outline=GOLD,width=3)
    dev=phone(shot)
    sh=Image.new('RGBA',im.size,(0,0,0,0)); x=(W-dev.size[0])//2; y=560
    ImageDraw.Draw(sh).rounded_rectangle([x+10,y+30,x+dev.size[0]-10,y+dev.size[1]+30],140,fill=(0,0,0,150))
    sh=sh.filter(ImageFilter.GaussianBlur(40)); im=Image.alpha_composite(im,sh)
    im.paste(dev,(x,y),dev)
    im.convert('RGB').save(out,quality=95); print(out)
SRC=sys.argv[1]; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
S=[('m1-vakitler','Ezan Vakti','Diyanet ile uyumlu, dakikası dakikasına'),
   ('m2-ezan','Ezan Sesi','Vakit girince ezan, öncesinde ney'),
   ('m3-zikir','Tesbih & Zikirmatik','Bugün, dün ve toplam zikrin'),
   ('m4-kuran','Kur’an-ı Kerim','Renkli tecvid ile oku'),
   ('m5-kible','Kıble Pusulası','Kâbe yönü her an yanında'),
   ('m6-takvim','Takvim & Dini Günler','Hicri, Rumi ve Miladi bir arada')]
for i,(n,t,s) in enumerate(S,1):
    slide(f'{SRC}/{n}.png',t,s,f'{OUT}/{i:02d}-{n}.png',i)
