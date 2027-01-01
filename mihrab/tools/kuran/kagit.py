#!/usr/bin/env python3
"""Kitap sayfası dokusu: dikişsiz döşenen kâğıt (krem ve gece). Tamamen kodla üretilir."""
import numpy as np, pathlib
from PIL import Image
H = pathlib.Path(__file__).resolve().parents[2] / 'assets/kuran-kagit'; H.mkdir(exist_ok=True)
N = 420; r = np.random.default_rng(7)
fx = np.fft.fftfreq(N)[:, None]; fy = np.fft.fftfreq(N)[None, :]
def gur(us, en=1.0, boy=1.0):  # dönemsel gürültü: kenarları birbirini tutar
    f = np.hypot(fx * en, fy * boy); f[0, 0] = 1
    a = np.fft.ifft2(np.fft.fft2(r.normal(size=(N, N))) * f ** -us * (f > 1.2 / N)).real
    return (a - a.mean()) / a.std()
bulut = gur(1.7); lif = gur(0.9, 1, 5) * .5 + gur(0.9, 5, 1) * .5; tane = gur(0.15)
benek = np.clip(gur(0.7) - 2.6, 0, 1)
def yaz(ad, taban, b, l, t, k):
    im = np.array(taban, float)[None, None] + (bulut * b + lif * l + tane * t)[..., None] * np.array([1, .97, .86]) - benek[..., None] * np.array(k)
    Image.fromarray(np.clip(im, 0, 255).astype('uint8')).save(H / f'{ad}.jpg', quality=82, optimize=True)
yaz('krem', (247, 237, 213), 1.9, 1.7, 1.3, (26, 34, 44))
yaz('gece', (17, 30, 66), 1.3, 1.1, .8, (-8, -8, -6))
