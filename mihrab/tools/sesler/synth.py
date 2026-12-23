"""Mihrab bildirim sesleri v2: 30 birbirinden farklı ses, tamamı kodla üretilir.
Çan, org, koro, çan kulesi gibi başka dinleri çağrıştıran sesler yok."""
import numpy as np, scipy.signal as ss, scipy.io.wavfile as wf, os, sys
SR=32000
def T(d): return np.arange(int(d*SR))/SR
def c(cents): return 2**(cents/1200)
def env_exp(n,tau): return np.exp(-np.arange(n)/SR/tau)
def bp(x,lo,hi,o=2):
    b,a=ss.butter(o,[max(lo,10)/(SR/2),min(hi/(SR/2),0.99)],'band'); return ss.lfilter(b,a,x)
def lp(x,f,o=2):
    b,a=ss.butter(o,min(f/(SR/2),0.99)); return ss.lfilter(b,a,x)
def hp(x,f,o=2):
    b,a=ss.butter(o,f/(SR/2),'high'); return ss.lfilter(b,a,x)
def reverb(x,dur=1.8,decay=0.6,wet=0.25,seed=1,bright=4000):
    n=int(dur*SR); t=np.arange(n)/SR; r=np.random.default_rng(seed)
    ir=r.standard_normal(n)*np.exp(-t/decay*3); ir=lp(ir,bright); ir/=np.sqrt((ir**2).sum())+1e-9
    dry=np.concatenate([x,np.zeros(n)]); y=np.zeros(len(dry)); yy=ss.fftconvolve(x,ir); y[:min(len(yy),len(dry))]=yy[:len(dry)]
    return dry*(1-wet)+y*wet*1.5
def place(buf,x,t0,g=1.0):
    a=int(t0*SR); b=min(len(buf),a+len(x)); buf[a:b]+=g*x[:b-a]; return buf
# ---------- enstrümanlar ----------
def pluck(f,dur,bright=0.5,damp=0.996,seed=0,body=None):
    n=int(dur*SR); N=max(2,int(SR/f)); r=np.random.default_rng(seed)
    buf=r.uniform(-1,1,N); buf=lp(buf,1500+bright*9000,1) if bright<1 else buf
    periods=n//N+2; segs=[]; b=buf.copy()
    for p in range(periods):
        segs.append(b.copy()); b=damp*0.5*(b+np.roll(b,-1))
    out=np.concatenate(segs)[:n]
    if body: 
        for fr,q,g in body:
            bb,aa=ss.iirpeak(fr/(SR/2),q); out=out+g*ss.lfilter(bb,aa,out)
    return out
def bowed(f,dur,vib=12,bright=3000,seed=0,att=0.12):
    t=T(dur); vibd=np.clip((t-0.15)/0.4,0,1)
    fm=f*c(vib*vibd*np.sin(2*np.pi*5.8*t)); ph=2*np.pi*np.cumsum(fm)/SR
    x=sum((1/k)*np.sin(k*ph) for k in range(1,14))
    x=lp(x,bright); x+=0.04*bp(np.random.default_rng(seed).standard_normal(len(t)),1500,6000)
    e=np.clip(t/att,0,1)*np.clip((dur-t)/0.15,0,1); return x*e
def ney_note(f,dur,seed=0,breath=0.2):
    t=T(dur); vibd=np.clip((t-0.25)/0.5,0,1)
    fm=f*c(13*vibd*np.sin(2*np.pi*5.3*t)); ph=2*np.pi*np.cumsum(fm)/SR
    x=np.sin(ph)+0.4*np.sin(2*ph)+0.18*np.sin(3*ph)+0.06*np.sin(4*ph)
    x+=breath*bp(np.random.default_rng(seed).standard_normal(len(t)),400,5000)*(0.7+0.3*np.sin(ph))
    e=(1-np.exp(-t/0.1))*np.clip((dur-t)/0.18,0,1); return x*e
def melody(notes,base,fn,gap=0.0,**kw):
    total=sum(d for _,d in notes)+2.0; buf=np.zeros(int(total*SR)); t0=0
    for i,(cn,d) in enumerate(notes):
        if cn is not None: place(buf,fn(base*c(cn),d+gap,seed=i,**kw),t0)
        t0+=d
    return buf[:int((t0+1.5)*SR)]
# makam dizileri (cent)
HICAZ=[0,113,384,498,702,792,996,1200]; USSAK=[0,150,294,498,702,792,996,1200]
RAST=[0,204,384,498,702,906,1086,1200]; NIHAVEND=[0,204,294,498,702,792,996,1200]
HUSEYNI=[0,150,294,498,702,906,996,1200]; SEGAH=[0,180,384,564,702,882,1068,1200]
HUZZAM=[0,113,317,498,612,792,996,1200]; KURDI=[0,90,294,498,702,792,996,1200]
def seq(scale,idx,durs): return [(scale[i] if i>=0 else None,d) for i,d in zip(idx,durs)]
# ---------- vurmalılar ----------
def drum(f0,f1,tau,dur=0.6,noise=0.2,ntau=0.02,seed=0):
    t=T(dur); f=f1+(f0-f1)*np.exp(-t/0.03); ph=2*np.pi*np.cumsum(f)/SR
    x=(np.sin(ph)+0.55*np.sin(2.1*ph)*np.exp(-t/(tau*0.5))+0.3*np.sin(3.3*ph)*np.exp(-t/(tau*0.3)))*np.exp(-t/tau)
    nz=np.random.default_rng(seed).standard_normal(len(t))*np.exp(-t/ntau)
    return x+noise*bp(nz,300,6000)
def jingles(dur=0.35,seed=0):
    t=T(dur); r=np.random.default_rng(seed); x=np.zeros(len(t))
    for k in range(6):
        a=int(r.uniform(0,0.03)*SR); m=len(t)-a
        nz=r.standard_normal(m)*np.exp(-np.arange(m)/SR/0.08)
        for fr in (r.uniform(5200,6400),r.uniform(7200,8800)):
            b,aa=ss.iirpeak(fr/(SR/2),30); x[a:]+=ss.lfilter(b,aa,nz)*0.6
    return x
def pattern(hits,total):
    buf=np.zeros(int(total*SR))
    for t0,snd,g in hits: place(buf,snd,t0,g)
    return buf
def click(seed,freqs=(2600,4600,1400),tau=0.004,dur=0.03):
    r=np.random.default_rng(seed); m=int(dur*SR); nz=r.standard_normal(m)*env_exp(m,tau); y=np.zeros(m)
    for i,fr in enumerate(freqs):
        b,a=ss.iirpeak(fr*r.uniform(0.92,1.08)/(SR/2),16); y+=ss.lfilter(b,a,nz)/(i+1)
    return y
# ---------- doğa ----------
def drop(f0,seed):
    t=T(0.18); f=f0*(1+1.2*(1-np.exp(-t/0.02))); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t/0.035)*(1-np.exp(-t/0.002))
def chirp(f0,f1,d,seed=0):
    t=T(d); f=f0+(f1-f0)*(t/d)**0.7; f=f*(1+0.04*np.sin(2*np.pi*55*t)); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.sin(np.pi*t/d)**1.5
def norm(x,target=-17.0,peak=0.92,drive=0):
    x=np.asarray(x,float); x-=x.mean()
    if drive: x=x/np.max(np.abs(x)); x=np.tanh(drive*x)/np.tanh(drive)
    rms=np.sqrt((x**2).mean())+1e-9; x*=10**(target/20)/rms
    pk=np.max(np.abs(x)); 
    if pk>peak: x*=peak/pk
    f=int(0.006*SR); x[:f]*=np.linspace(0,1,f); g=int(0.25*SR); x[-g:]*=np.linspace(1,0,g)
    return x
def save(name,x,target=-17,drive=0):
    x=hp(np.asarray(x,float),170)
    y=norm(x,target,drive=drive); wf.write(f"out/{name}.wav",SR,(y*32767).astype(np.int16)); print(name,round(len(y)/SR,1))
