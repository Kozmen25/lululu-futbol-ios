import numpy as np, scipy.signal as ss, scipy.io.wavfile as wf, sys, json
SR=44100
rng=np.random.default_rng(7)
def cents(c): return 2**(c/1200)
def bandnoise(n,lo,hi,seed):
    r=np.random.default_rng(seed); x=r.standard_normal(n)
    b,a=ss.butter(2,[lo/(SR/2),min(hi/(SR/2),0.99)],'band'); return ss.lfilter(b,a,x)
def reverb(x,dur=2.6,decay=0.9,wet=0.32,seed=1):
    n=int(dur*SR); t=np.arange(n)/SR
    r=np.random.default_rng(seed); ir=r.standard_normal(n)*np.exp(-t/decay*3.0)
    b,a=ss.butter(2,3500/(SR/2)); ir=ss.lfilter(b,a,ir)
    for d,g in [(0.023,0.5),(0.041,0.4),(0.067,0.3),(0.089,0.25)]: ir[int(d*SR)]+=g*8
    ir/=np.sqrt((ir**2).sum())
    y=ss.fftconvolve(np.concatenate([x,np.zeros(n)]),ir)[:len(x)+n]
    dry=np.concatenate([x,np.zeros(n)])
    return dry*(1-wet)+y*wet*1.6
def ney(notes,base,seed=0,breath=0.16,harm=(1,0.42,0.2,0.1,0.06,0.035,0.02),vib=14):
    # notes: list of (cents_from_base, dur_s, dyn)
    total=sum(d for _,d,_ in notes)+0.6
    n=int(total*SR); t=np.arange(n)/SR
    f=np.zeros(n); amp=np.zeros(n); vibd=np.zeros(n)
    pos=0; prev=None
    for i,(c,d,dyn) in enumerate(notes):
        a=int(pos*SR); b=int((pos+d)*SR); L=b-a
        target=base*cents(c)
        fs=np.full(L,target)
        if prev is not None and c is not None:
            g=int(0.07*SR); k=np.arange(min(g,L))/g
            fs[:len(k)]=prev*(target/prev)**(1-(1-k)**2)
        f[a:b]=fs
        tt=np.arange(L)/SR
        att=1-np.exp(-tt/0.09); rel=np.clip((d-tt)/0.12,0,1)**0.7 if i==len(notes)-1 or notes[i+1][0] is None else np.ones(L)*1
        swell=0.85+0.15*np.sin(np.pi*np.clip(tt/d,0,1))
        amp[a:b]=dyn*att*swell*(rel if np.ndim(rel) else 1)
        vibd[a:b]=np.clip((tt-0.25)/0.5,0,1)
        prev=target; pos+=d
    # tail release
    last=int(pos*SR); amp[last:]=amp[last-1]*np.exp(-np.arange(n-last)/SR/0.12); f[last:]=prev
    vibrate=5.3+0.4*np.sin(2*np.pi*0.3*t)
    fm=f*cents(vib*vibd*np.sin(2*np.pi*np.cumsum(vibrate)/SR))
    jitter=1+0.002*ss.lfilter(*ss.butter(1,8/(SR/2)),np.random.default_rng(seed).standard_normal(n))*5
    ph=2*np.pi*np.cumsum(fm*jitter)/SR
    tone=np.zeros(n)
    for k,h in enumerate(harm,1):
        am=1+0.08*ss.lfilter(*ss.butter(1,4/(SR/2)),np.random.default_rng(seed+k).standard_normal(n))*10
        tone+=h*np.sin(k*ph+k*0.7)*am
    air=bandnoise(n,500,6000,seed+50)
    air2=bandnoise(n,200,2500,seed+60)*(0.6+0.4*np.sin(ph))
    chiff=np.zeros(n)
    sig=tone*amp + breath*(air*0.5+air2*0.9)*amp
    # breathy onset puffs at phrase starts
    pos=0
    for c,d,dyn in notes:
        a=int(pos*SR); m=int(0.18*SR)
        if a+m<n: sig[a:a+m]+=0.25*dyn*bandnoise(m,800,5000,seed+a)*np.exp(-np.arange(m)/SR/0.05)
        pos+=d
    return sig
def ison(base,dur,level=0.12,seed=3):
    n=int(dur*SR); t=np.arange(n)/SR
    env=np.clip(t/1.2,0,1)*np.clip((dur-t)/1.5,0,1)
    x=(np.sin(2*np.pi*base*t)+0.3*np.sin(4*np.pi*base*t)+0.12*np.sin(6*np.pi*base*t))*env
    return level*x
def tesbih(seed=11):
    r=np.random.default_rng(seed); dur=5.2; n=int(dur*SR); y=np.zeros(n)
    t0=0.25
    times=[]
    while t0<4.4:
        times.append(t0); t0+=r.uniform(0.33,0.5)
    for k,t0 in enumerate(times):
        for j,off in enumerate([0,r.uniform(0.012,0.022)]):
            a=int((t0+off)*SR); m=int(0.03*SR)
            if a+m>=n: continue
            e=np.exp(-np.arange(m)/SR/0.004)
            nz=r.standard_normal(m)*e
            for fr,g in [(r.uniform(2400,2900),1),(r.uniform(4200,5200),0.6),(r.uniform(1300,1600),0.5)]:
                b,aa=ss.iirpeak(fr/(SR/2),18); y[a:a+m]+=g*ss.lfilter(b,aa,nz)*(0.6 if j else 1)*(0.75+0.25*r.random())
    return y
def norm(x,peak=0.89):
    x=x-np.mean(x); x=x/np.max(np.abs(x))*peak
    n=len(x); f=int(0.03*SR); x[:f]*=np.linspace(0,1,f); x[-int(0.4*SR):]*=np.linspace(1,0,int(0.4*SR)); return x
def save(name,x):
    wf.write(name,SR,(norm(x)*32767).astype(np.int16)); print(name,round(len(x)/SR,1),'sn')
