#!/usr/bin/env python3
"""Yalnız CI'daki simülatör görüntüleri için: açılışı atlar, Kur'an ekranını belli duraklarda gezdirir.
Çalışma kopyasını değiştirir; yayın derlemesinde KULLANILMAZ."""
import pathlib, sys
K = pathlib.Path(__file__).resolve().parents[2]
def d(ad, *cift):
    p = K / ad; s = p.read_text('utf8')
    for a, b in cift:
        assert a in s, (ad, a); s = s.replace(a, b, 1)
    p.write_text(s, 'utf8')
d('App.tsx', ("useState<TabKey>('today')", "useState<TabKey>('quran')"), ('const [introDone, setIntroDone] = useState(false)', 'const [introDone, setIntroDone] = useState(true)'),
  ('if (!introDone || !hydrated) return;\n    (async', 'return;\n    (async'), ('{hydrated && !hasOnboarded && (', '{false && ('))
d('src/context/AppContext.tsx', ("useState<ThemeMode>('light')", "useState<ThemeMode>('dark')"))
ADIM = """
  React.useEffect(() => {
    const A = (o: object) => kuranAyariDegistir(() => o as never);
    const D: [object, OkumaYeri | null][] = [
      [{}, null],
      [{ mod: 'arapca', kagit: 'krem' }, { sayfa: 1 }],
      [{}, { sayfa: 2 }],
      [{}, ayetYeri(2, 255)],
      [{ mod: 'meal' }, ayetYeri(2, 255)],
      [{}, ayetYeri(36, 1)],
      [{ mod: 'arapca' }, ayetYeri(9, 1)],
      [{}, ayetYeri(55, 1)],
      [{}, { sayfa: 604 }],
      [{ olcek: 1.5 }, { sayfa: 48 }],
      [{ olcek: 1, kagit: 'gece' }, ayetYeri(18, 1)],
      [{ mod: 'meal', yerImleri: [{ sure: 2, ayet: 255 }] }, { sayfa: 293 }],
      [{}, null],
    ];
    D.forEach(([a, y], i) => setTimeout(() => { A(a); setYer(y); }, 2500 + i * 6000));
  }, []);
"""
d('src/components/kuran/KuranKutuphane.tsx', ("  const sonuc = useMemo", ADIM + "\n  const sonuc = useMemo"))
