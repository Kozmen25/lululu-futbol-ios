import { CUZ_BASLARI, SAYFA_BASLARI, SURE_DOSYALARI, SURE_LISTESI } from './kuranDizin';
import { KISA_SURE_OKUNUSLARI } from './kuranOkunus';

/** Paketteki Kur'an verisi: tools/kuran/uret.py kaynak dosyalardan üretir ve doğrular. */
interface SureDosyasi {
  s: number;
  a: string[]; // Arapça ayetler
  m: string[]; // Türkçe meal
  n: Record<string, string>; // meal dipnotları
}

export interface Sure {
  no: number;
  ad: string;
  arapca: string;
  ayetSayisi: number;
  sayfa: number;
}

export interface SayfaParcasi {
  sure: number;
  ilk: number;
  son: number;
}

export const SAYFA_SAYISI = SAYFA_BASLARI.length;
export const BESMELE_YOK = new Set([1, 9]); // Fâtiha'da besmele 1. ayettir, Tevbe besmelesiz başlar

export const KURAN_KAYNAK = {
  arapca: 'Tanzil Projesi, “Simple Plain” metni 1.1 (CC BY 3.0)',
  arapcaUrl: 'https://tanzil.net',
  meal: 'Rowwad Tercüme Merkezi',
  mealSurum: 'QuranEnc.com, turkish_rwwad v1.0.4',
  mealUrl: 'https://quranenc.com/en/browse/turkish_rwwad',
};

const once = (a: [number, number], s: number, y: number) => a[0] < s || (a[0] === s && a[1] <= y);

function aralik(baslar: [number, number][], sure: number, ayet: number): number {
  let lo = 0;
  let hi = baslar.length - 1;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    if (once(baslar[m], sure, ayet)) lo = m;
    else hi = m - 1;
  }
  return lo + 1;
}

export const ayetinSayfasi = (sure: number, ayet: number) => aralik(SAYFA_BASLARI, sure, ayet);
export const ayetinCuzu = (sure: number, ayet: number) => aralik(CUZ_BASLARI, sure, ayet);

export const SURELER: Sure[] = SURE_LISTESI.map(([ad, arapca, ayetSayisi], i) => ({
  no: i + 1,
  ad,
  arapca,
  ayetSayisi,
  sayfa: ayetinSayfasi(i + 1, 1),
}));

export const CUZLER = CUZ_BASLARI.map(([sure, ayet], i) => ({
  no: i + 1,
  sure,
  ayet,
  sayfa: ayetinSayfasi(sure, ayet),
}));

/** Bir sayfadaki sûre parçaları, sırayla */
export function sayfaParcalari(sayfa: number): SayfaParcasi[] {
  const [s0, a0] = SAYFA_BASLARI[sayfa - 1];
  const bitis = SAYFA_BASLARI[sayfa] ?? [115, 1];
  const out: SayfaParcasi[] = [];
  let sure = s0;
  let ilk = a0;
  while (sure <= 114 && (sure < bitis[0] || (sure === bitis[0] && ilk < bitis[1]))) {
    const son = sure === bitis[0] ? bitis[1] - 1 : SURELER[sure - 1].ayetSayisi;
    out.push({ sure, ilk, son });
    sure++;
    ilk = 1;
  }
  return out;
}

const bellek = new Map<number, SureDosyasi>();
function sureDosyasi(no: number): SureDosyasi {
  let d = bellek.get(no);
  if (!d) {
    d = SURE_DOSYALARI[no - 1]() as SureDosyasi;
    bellek.set(no, d);
  }
  return d;
}

export const ayetMetni = (sure: number, ayet: number) => sureDosyasi(sure).a[ayet - 1];
export const ayetMeali = (sure: number, ayet: number) => sureDosyasi(sure).m[ayet - 1];
export const ayetDipnotu = (sure: number, ayet: number): string | undefined => sureDosyasi(sure).n[String(ayet)];
export const besmele = () => sureDosyasi(1).a[0];
export const ayetOkunusu = (sure: number, ayet: number): string | undefined =>
  KISA_SURE_OKUNUSLARI[sure]?.[ayet];

/** Aramada şapka, kesme ve harf farklarını yok sayar */
export function aramaSadesi(t: string): string {
  return t
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .replace(/[’'`\-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Halk arasında kullanılan öteki adlar
const EK_ADLAR: Record<number, string> = {
  9: 'tovbe', 17: 'beni israil', 32: 'elif lam mim secde', 36: 'yasin', 40: 'gafir mumin', 41: 'ha mim secde', 47: 'kital',
  76: 'dehr', 78: 'amme', 94: 'serh elem nesrah', 96: 'ikra', 97: 'kadr', 99: 'zelzele', 105: 'elem tera', 106: 'li ilafi',
  107: 'eraeytellezi', 111: 'mesed leheb', 112: 'kulhuvallahu',
};

const SURE_ANAHTAR = SURELER.map((s) => `${aramaSadesi(s.ad)} ${aramaSadesi(s.ad).replace(/ /g, '')} ${EK_ADLAR[s.no] ?? ''}`);

export interface AramaSonucu {
  sureler: Sure[];
  /** "Bakara 255", "2:255", "sayfa 50" gibi doğrudan gidilecek yer */
  git?: { etiket: string; sayfa: number; sure: number; ayet: number };
}

export function kuranAra(sorgu: string): AramaSonucu {
  const q = aramaSadesi(sorgu);
  if (!q) return { sureler: SURELER };
  const git = (sure: number, ayet: number): AramaSonucu['git'] =>
    sure >= 1 && sure <= 114 && ayet >= 1 && ayet <= SURELER[sure - 1].ayetSayisi
      ? { etiket: `${SURELER[sure - 1].ad} sûresi, ${ayet}. ayet`, sayfa: ayetinSayfasi(sure, ayet), sure, ayet }
      : undefined;
  let m = q.match(/^(\d{1,3})\s*[:/., ]\s*(\d{1,3})$/);
  if (m) return { sureler: SURELER.filter((s) => s.no === +m![1]), git: git(+m[1], +m[2]) };
  m = q.match(/^(?:sayfa|sf)\s*(\d{1,3})$/);
  if (m && +m[1] >= 1 && +m[1] <= SAYFA_SAYISI) {
    const [sure, ayet] = SAYFA_BASLARI[+m[1] - 1];
    return { sureler: [], git: { etiket: `${+m[1]}. sayfa`, sayfa: +m[1], sure, ayet } };
  }
  m = q.match(/^(\d{1,2})\.?\s*cuz$|^cuz\s*(\d{1,2})$/);
  const c = m && CUZLER[+(m[1] ?? m[2]) - 1];
  if (c) return { sureler: [], git: { etiket: `${c.no}. cüz`, sayfa: c.sayfa, sure: c.sure, ayet: c.ayet } };
  if (/^\d+$/.test(q)) return { sureler: SURELER.filter((s) => String(s.no).startsWith(q)) };
  if (/^ayetel ?kursi/.test(q)) return { sureler: [SURELER[1]], git: { ...git(2, 255)!, etiket: 'Âyetel Kürsî (Bakara 255)' } };
  m = q.match(/^(.+?)\s+(\d{1,3})(?:\.?\s*ayet)?$/);
  const ad = (m ? m[1] : q).replace(/ (suresi|sure)$/, '');
  const bitisik = ad.replace(/ /g, '');
  // önce adı böyle başlayanlar, sonra herhangi bir sözcüğü böyle başlayanlar, en son içinde geçenler
  const puan = (k: string) =>
    k.split(' ')[0] === bitisik ? 4 : k.startsWith(ad) || k.split(' ')[0].startsWith(bitisik) ? 3 : k.split(' ').some((x) => x.startsWith(bitisik)) || k.includes(` ${ad}`) ? 2 : k.includes(ad) ? 1 : 0;
  const sirali = SURELER.map((x, i) => ({ x, p: puan(SURE_ANAHTAR[i]) }))
    .filter((y) => y.p > 0)
    .sort((y, z) => z.p - y.p || y.x.no - z.x.no)
    .map((y) => y.x);
  return { sureler: sirali, git: m && sirali[0] ? git(sirali[0].no, +m[2]) : undefined };
}
