#!/usr/bin/env python3
"""Kur'an verisini kaynak/ klasöründen uygulama biçimine çevirir ve doğrular.

Metin hiçbir yerde elle yazılmaz ya da düzeltilmez:
  kaynak/tanzil-simple-plain-1.1.json.gz   Tanzil "Simple Plain" 1.1 (güncel metin, durak işaretsiz indirme)
  kaynak/tanzil-simple-duraklar.json.gz    Tanzil "Simple" (durak, secde, sekte işaretli indirme)
  kaynak/quranenc-turkish_rwwad-1.0.4.json.gz  QuranEnc.com turkish_rwwad 1.0.4 (API yanıtları)
Harf ve harekeler 1.1 metninden, durak/secde/hizb işaretlerinin yeri ikinci dosyadan alınır.
Kullanım:  python3 tools/kuran/uret.py          üretir
           python3 tools/kuran/uret.py --test   yalnız paketteki veriyi kaynakla karşılaştırır
"""
import gzip, hashlib, json, pathlib, re, sys

KOK = pathlib.Path(__file__).resolve().parents[2]
K = pathlib.Path(__file__).resolve().parent / 'kaynak'
HEDEF = KOK / 'assets' / 'kuran'
ISARET = '\u06d6\u06d7\u06d8\u06d9\u06da\u06db\u06dc\u06de\u06e9'  # duraklar, sekte, hizb, secde
KAYNAK_NOTU = ('Tanzil Quran Text (Simple Plain, Version 1.1) (C) 2007-2026 Tanzil Project, CC BY 3.0, tanzil.net | '
               'Meal: Rowwad Translation Center, QuranEnc.com, turkish_rwwad v1.0.4')

def oku(ad):
    ham = gzip.decompress((K / ad).read_bytes())
    return json.loads(ham), hashlib.sha256(ham).hexdigest()

def sade(t):
    return re.sub(r'\s+', ' ', re.sub(f'[{ISARET}]', '', t)).strip()

def birlestir(metin, isaretli):
    """İşaretli metindeki işaretleri, güncel metnin aynı sözcüğünün ardına/önüne koyar."""
    kelimeler = metin.split(' ')
    oncesi, sonrasi, n = {}, {}, 0
    parcalar = isaretli.split(' ')
    for p in parcalar:
        yalin = re.sub(f'[{ISARET}]', '', p)
        im = ''.join(c for c in p if c in ISARET)
        if yalin:
            n += 1
        for c in im:
            if c == '\u06de': oncesi.setdefault(n if not yalin else n - 1, []).append(c)
            else: sonrasi.setdefault(n - 1, []).append(c)
    if n != len(kelimeler):  # 1.1'de ayrı yazılan "بعد ما": kaymayı düzelt
        eski = [re.sub(f'[{ISARET}]', '', p) for p in parcalar]; eski = [e for e in eski if e]
        harita, j = {}, 0
        for i, e in enumerate(eski):
            harita[i] = j
            if kelimeler[j] != e and j + 1 < len(kelimeler) and kelimeler[j] + kelimeler[j + 1] == e: j += 1; harita[i] = j
            j += 1
        assert j == len(kelimeler), (metin, isaretli)
        oncesi = {harita[i]: v for i, v in oncesi.items()}; sonrasi = {harita[i]: v for i, v in sonrasi.items()}
    out = []
    for i, k in enumerate(kelimeler):
        out += oncesi.get(i, []); out.append(k); out += sonrasi.get(i, [])
    return ' '.join(out)

def uret():
    metin, h1 = oku('tanzil-simple-plain-1.1.json.gz')
    durak, h2 = oku('tanzil-simple-duraklar.json.gz')
    meal, h3 = oku('quranenc-turkish_rwwad-1.0.4.json.gz')
    besmele = metin[0][0]
    cikti = []
    for s in range(114):
        a = []
        for i, t in enumerate(metin[s]):
            m = birlestir(t, durak[s][i])
            if i == 0 and s not in (0, 8):
                assert m.startswith(besmele + ' '), s + 1
                m = m[len(besmele) + 1:]
            a.append(m)
        cikti.append({'k': KAYNAK_NOTU, 's': s + 1, 'a': a, 'm': [x[0] for x in meal[s]],
                      'n': {str(i + 1): x[1] for i, x in enumerate(meal[s]) if x[1]}})
    return cikti, {'metin': metin, 'durak': durak, 'meal': meal}, (h1, h2, h3)

def test(paket, kay):
    sayi = json.loads((pathlib.Path(__file__).parent / 'ayet-sayilari.json').read_text())
    besmele = kay['metin'][0][0]
    assert len(paket) == 114
    toplam = 0
    for s, p in enumerate(paket):
        assert p['s'] == s + 1 and len(p['a']) == len(p['m']) == sayi[s] == len(kay['metin'][s]), s + 1
        for i in range(sayi[s]):
            bek = kay['metin'][s][i]
            bas = besmele + ' ' if i == 0 and s not in (0, 8) else ''
            tam = bas + p['a'][i]
            assert sade(tam) == bek, ('harf/hareke', s + 1, i + 1)
            im = lambda t: [c for c in t if c in ISARET]
            assert im(tam) == im(kay['durak'][s][i]), ('durak', s + 1, i + 1)
            # işaretten önceki sözcük de aynı olmalı (1.1'de yazımı değişen 6 ayet dışında)
            if sade(kay['durak'][s][i]) == bek:
                assert tam == re.sub(r'\s+', ' ', kay['durak'][s][i]).strip(), ('durak yeri', s + 1, i + 1)
            assert p['m'][i] == kay['meal'][s][i][0] and p['m'][i].strip(), ('meal', s + 1, i + 1)
            assert p['n'].get(str(i + 1), '') == kay['meal'][s][i][1], ('dipnot', s + 1, i + 1)
            toplam += 1
    assert toplam == 6236
    assert not paket[8]['a'][0].startswith(besmele)            # Tevbe besmelesiz
    assert paket[0]['a'][0] == besmele                          # Fâtiha'da besmele 1. ayet
    assert sum(besmele in t for p in paket for t in p['a']) == 2  # Fâtiha 1 ve Neml 30
    print(f'TAMAM: 114 sûre, {toplam} ayet; Arapça, duraklar, meal ve dipnotlar kaynakla birebir aynı')

if __name__ == '__main__':
    paket, kay, h = uret()
    if '--test' not in sys.argv:
        HEDEF.mkdir(parents=True, exist_ok=True)
        for p in paket:
            (HEDEF / f"{p['s']:03d}.json").write_text(json.dumps(p, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
    diskte = [json.loads((HEDEF / f'{s:03d}.json').read_text('utf8')) for s in range(1, 115)]
    assert diskte == paket, 'paketteki dosyalar kaynaktan üretilenle aynı değil'
    test(diskte, kay)
    print('kaynak sha256:', *h)
