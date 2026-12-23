from synth import *
os.makedirs('out',exist_ok=True)
r=np.random.default_rng(5)
A4=440.0; D4=293.66; G4=392.0; E4=329.63
# 1 Ney Taksim (pes, uzun, Hicaz)
x=melody(seq(HICAZ,[0,1,2,3,2,1,0],[1.1,0.4,0.6,1.2,0.4,0.4,1.8]),D4,ney_note); save('ney_taksim',reverb(x,2.6,1.0,0.35))
# 2 Ney Nefes (tiz, kısa)
x=melody(seq(USSAK,[4,3,2],[0.5,0.35,1.3]),A4*1.5,ney_note,breath=0.3); save('ney_nefes',reverb(x,2.0,0.8,0.32))
# 3 Kanun Hicaz (arpej + tremolo)
def kanun(f,d,seed=0): return pluck(f,d,bright=0.95,damp=0.9975,seed=seed,body=[(2400,6,0.25)])
notes=[]
for i,k in enumerate([0,2,3,4,3,2,1,0]): notes.append((HICAZ[k],0.18 if i<7 else 1.6))
x=melody(notes,A4,kanun); 
trem=pattern([(2.85+j*0.07,kanun(A4,0.5,seed=40+j),0.5) for j in range(10)],4.2); x=np.concatenate([x,np.zeros(max(0,len(trem)-len(x)))]); x[:len(trem)]+=trem
save('kanun_hicaz',reverb(x,1.6,0.6,0.22))
# 4 Kanun Rast (yükselen dizi)
x=melody([(RAST[k],0.14) for k in range(8)]+[(RAST[7],1.4)],G4,kanun); save('kanun_rast',reverb(x,1.6,0.6,0.22))
# 5 Ud Uşşak (sıcak, sönük)
def ud(f,d,seed=0): return pluck(f,d,bright=0.35,damp=0.993,seed=seed,body=[(180,3,0.6),(420,4,0.3)])
x=melody(seq(USSAK,[3,2,1,2,0],[0.35,0.3,0.3,0.35,1.6]),D4/2*1.0*2,ud); save('ud_ussak',reverb(x,1.4,0.5,0.2))
# 6 Ud Nihavend (pes, ağır, mızrap çift vuruş)
notes=[]
for k in [0,0,2,3,4,4,2,0]: notes.append((NIHAVEND[k],0.42))
notes[-1]=(0,1.6)
x=melody(notes,D4,ud); save('ud_nihavend',reverb(x,1.4,0.5,0.2))
# 7 Tanbur Segâh (uzun tınlayan, metalik)
def tanbur(f,d,seed=0): return pluck(f,d,bright=0.8,damp=0.9992,seed=seed,body=[(900,5,0.3),(2900,8,0.25)])
x=melody(seq(SEGAH,[0,2,1,0],[0.8,0.6,0.5,2.2]),D4*0.75,tanbur); save('tanbur_segah',reverb(x,2.2,0.8,0.25))
# 8 Bağlama (hızlı tezene, Hüseyni)
def saz(f,d,seed=0): return pluck(f,d,bright=1.0,damp=0.995,seed=seed,body=[(3200,10,0.35)])
idx=[4,3,4,2,3,1,2,0,4,3,2,1,0]
x=melody([(HUSEYNI[k],0.11 if i<12 else 1.3) for i,k in enumerate(idx)],A4,saz); save('baglama',reverb(x,1.2,0.4,0.18))
# 9 Kemençe Hüzzam (yaylı, genizden)
def kem(f,d,seed=0): return bowed(f,d,vib=18,bright=2600,seed=seed)
x=melody(seq(HUZZAM,[0,1,2,3,2,1],[0.6,0.35,0.35,0.9,0.4,1.4]),A4,kem); x=bp(x,350,5000); save('kemence_huzzam',reverb(x,1.8,0.7,0.3))
# 10 Santur (vurmalı telli, çift tel, hızlı)
def santur(f,d,seed=0): return pluck(f,d,bright=0.9,damp=0.9985,seed=seed)+pluck(f*1.003,d,bright=0.9,damp=0.9985,seed=seed+100)
x=melody([(RAST[k],0.12) for k in [0,4,2,4,3,4,5,4,7]]+[(RAST[7],1.2)],G4,santur); save('santur',reverb(x,1.8,0.7,0.25))
# 11 Kudüm (tek-düm)
tek=lambda s: drum(520,420,0.08,0.4,0.35,0.01,s); dum=lambda s: drum(260,190,0.2,0.7,0.2,0.015,s)
x=pattern([(0,dum(1),1),(0.4,tek(2),0.8),(0.6,tek(3),0.6),(0.8,dum(4),1),(1.2,tek(5),0.8),(1.6,dum(6),1)],2.6); save('kudum',reverb(x,1.0,0.35,0.18),drive=3)
# 12 Def (zilli çerçeve davul)
d1=lambda s: drum(230,170,0.16,0.6,0.4,0.02,s)
x=pattern([(0,d1(1),1),(0,jingles(0.4,1),0.5),(0.45,jingles(0.4,2),0.7),(0.75,d1(3),0.8),(0.75,jingles(0.4,3),0.5),(1.2,jingles(0.4,4),0.6),(1.5,d1(5),1),(1.5,jingles(0.5,5),0.6)],2.4); save('def',reverb(x,1.0,0.3,0.15),drive=3)
# 13 Bendir (derin, kalp gibi)
b=lambda s: drum(190,140,0.3,0.9,0.35,0.03,s)
x=pattern([(0,b(1),1),(0.28,b(2),0.6),(1.2,b(3),1),(1.48,b(4),0.6)],2.6); save('bendir',reverb(x,1.4,0.5,0.25),drive=3)
# 14 Darbuka (düm tek tek ka)
dm=lambda s: drum(240,175,0.18,0.6,0.2,0.01,s); tk=lambda s: drum(900,700,0.03,0.25,0.6,0.008,s)
x=pattern([(0,dm(1),1),(0.25,tk(2),0.7),(0.5,tk(3),0.6),(0.62,tk(4),0.4),(0.75,dm(5),1),(1.0,tk(6),0.7),(1.25,dm(7),1)],2.0); save('darbuka',reverb(x,0.8,0.25,0.12),drive=3)
# 15 Tesbih (tek tane)
x=pattern([(0.1+0.55*k,click(k)+0.6*np.concatenate([np.zeros(int(0.015*SR)),click(k+50)])[:len(click(k))],1) for k in range(5)],3.2); save('tesbih',reverb(x,0.6,0.2,0.1),drive=6)
# 16 Tesbih Çekme (hızlanan dizi)
ts=[0.1]; 
while ts[-1]<2.6: ts.append(ts[-1]+max(0.06,0.32*np.exp(-ts[-1]/1.2)))
x=pattern([(t0,click(i+200,(3000,5200,1700)),1) for i,t0 in enumerate(ts)],3.2); save('tesbih_cekme',reverb(x,0.6,0.2,0.1),drive=5)
# 17 Su Damlası
x=pattern([(0.1,drop(700,1),1),(0.55,drop(950,2),0.8),(0.85,drop(620,3),0.9),(1.5,drop(820,4),0.7)],2.6); save('su_damlasi',reverb(x,2.0,0.9,0.4))
# 18 Dere (akan su)
t=T(5); nz=np.random.default_rng(3).standard_normal(len(t)); x=bp(nz,300,3500)*0.5
for k in range(70):
    t0=r.uniform(0,4.6); place(x,drop(r.uniform(400,1200),k)*0.35,t0)
x*=np.clip(t/0.8,0,1); save('dere',x,target=-19)
# 19 Yağmur
t=T(5); nz=np.random.default_rng(4).standard_normal(len(t)); x=lp(nz,1800)*0.6
for k in range(450): place(x,click(k,(r.uniform(1500,4000),r.uniform(5000,7000)),0.002,0.01)*r.uniform(0.1,0.5),r.uniform(0,4.9))
x*=np.clip(t/0.6,0,1); save('yagmur',x,target=-20)
# 20 Kuş Cıvıltısı
x=np.zeros(int(3.6*SR))
for t0,f0,f1,d in [(0.1,3200,4600,0.09),(0.22,3400,5000,0.08),(0.34,3000,4400,0.1),(0.9,4200,2800,0.18),(1.3,3600,5200,0.07),(1.4,3600,5200,0.07),(1.5,3800,5400,0.07),(2.2,2800,4200,0.25)]:
    place(x,chirp(f0,f1,d),t0)
save('kus',reverb(x,1.6,0.7,0.3,bright=8000))
# 21 Rüzgâr
t=T(5); nz=np.random.default_rng(6).standard_normal(len(t)); x=np.zeros(len(t))
cent=600+400*np.sin(2*np.pi*0.25*t)
for i in range(0,len(t),1600):
    seg=nz[i:i+1600]; x[i:i+1600]=bp(seg,cent[i]*0.7,cent[i]*1.4,1)
x=lp(x,2500)*(0.4+0.6*np.sin(np.pi*t/5)); save('ruzgar',x,target=-19)
# 22 Dalga
t=T(6); nz=np.random.default_rng(7).standard_normal(len(t)); sw=np.clip(np.sin(np.pi*t/3),0,1)**2
x=lp(nz,900)*sw+0.3*bp(nz,1500,5000)*sw**3; save('dalga',x,target=-19)
# 23 Gece (cırcır böceği)
t=T(4); x=np.zeros(len(t))
for start in np.arange(0.1,3.6,0.6):
    for k in range(3):
        seg=T(0.045); place(x,np.sin(2*np.pi*4600*seg)*np.sin(np.pi*seg/0.045),start+k*0.06)
x+=0.03*lp(np.random.default_rng(8).standard_normal(len(t)),600); save('gece',reverb(x,1.5,0.8,0.3,bright=8000),target=-21)
# 24 Ahşap Tık (tahta)
wb=lambda s,f: click(s,(f,f*2.3),0.012,0.08)
x=pattern([(0.05,wb(1,1100),1),(0.2,wb(2,1500),0.8),(0.8,wb(3,1100),1),(0.95,wb(4,1500),0.8)],1.8); save('ahsap',reverb(x,0.6,0.2,0.12),drive=4)
# 25 Ahşap Ezgi (marimba benzeri, tahta)
def mar(f,d,seed=0):
    t=T(d); return (np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*4*f*t)*np.exp(-t/0.05))*np.exp(-t/0.45)
x=melody([(RAST[k],0.16) for k in [0,2,4,7,4]]+[(RAST[7],1.0)],G4,mar); save('ahsap_ezgi',reverb(x,1.0,0.4,0.2))
# 26 Yumuşak Dokunuş
t=T(0.5); p=np.sin(2*np.pi*(520+300*np.exp(-t/0.03))*t)*np.exp(-t/0.08)
x=pattern([(0.05,p,1),(0.3,p*0.7,1)],1.2); save('dokunus',reverb(x,0.8,0.3,0.2))
# 27 Yükselen Nefes
t=T(2.6); f=300*np.exp(t*0.55); ph=2*np.pi*np.cumsum(f)/SR
x=(0.5*np.sin(ph)+bp(np.random.default_rng(9).standard_normal(len(t)),300,5000)*0.4)*np.sin(np.pi*t/2.6)**2; save('yukselen',reverb(x,1.4,0.6,0.3))
# 28 Nabız (yumuşak titreşimli)
t=T(2.6); x=np.sin(2*np.pi*330*t)*(0.5+0.5*np.sign(np.sin(2*np.pi*1.6*t)))*np.clip(np.sin(np.pi*t/2.6),0,1)
x=lp(x,1200); save('nabiz',x,target=-18)
# 29 Çift Ton (hafif uyarı)
def tone(f,d): t=T(d); return (np.sin(2*np.pi*f*t)+0.15*np.sin(4*np.pi*f*t))*(1-np.exp(-t/0.01))*np.exp(-t/0.35)
x=pattern([(0.05,tone(587.3,0.8),1),(0.32,tone(880,1.0),0.9)],1.8); save('cift_ton',reverb(x,1.0,0.4,0.2))
# 30 Seher (rüzgâr üstünde uzak ney)
t=T(6); nz=np.random.default_rng(10).standard_normal(len(t)); wind=lp(bp(nz,300,1500),1200)*0.25*np.sin(np.pi*t/6)
ny=melody(seq(SEGAH,[3,2,0],[1.2,0.8,2.2]),D4,ney_note); ny=lp(ny,2200)
mix=np.zeros(max(len(t),len(ny))); mix[:len(t)]+=wind; place(mix,ny*0.7,0.8); save('seher',reverb(mix,2.8,1.2,0.45))
