// Mihrab tecvid motoru: harekeli Arapça metindeki temel tecvid kurallarını
// (Hafs an Âsım) kendi kurallarımızla işaretler. Dış veri kullanmaz.

export type TajweedRule =
  | 'gunne'
  | 'ihfa'
  | 'iklab'
  | 'idgamGunne'
  | 'idgamBilaGunne'
  | 'idgamMisleyn'
  | 'kalkale'
  | 'med'
  | 'medAriz'
  | 'semsi';

export interface TajweedSegment {
  text: string;
  rule: TajweedRule | null;
  /** Âyet sonu işareti (numara) */
  ayahNo?: number;
}

const FATHA = '\u064E';
const DAMMA = '\u064F';
const KASRA = '\u0650';
const FATHATAN = '\u064B';
const DAMMATAN = '\u064C';
const KASRATAN = '\u064D';
const SHADDA = '\u0651';
const SUKUN = '\u0652';
const MADDAH = '\u0653';
const SUPER_ALEF = '\u0670';
const AYAH_MARK = '\u06DD';

const isLetter = (c: string) =>
  (c >= '\u0621' && c <= '\u064A') || c === '\u0671' || c === '\u06CC' || c === '\u06A9';

interface G {
  base: string; // harf
  marks: string; // harekeler ve işaretler
  start: number; // metindeki başlangıç
  end: number; // bitiş (hariç)
  word: number;
  wordEnd: boolean;
}

const HAMZAS = ['ء', 'أ', 'إ', 'آ', 'ؤ', 'ئ'];
const THROAT = ['ء', 'أ', 'إ', 'آ', 'ه', 'ع', 'ح', 'غ', 'خ'];
const IDGAM_GUNNE = ['ي', 'ن', 'م', 'و'];
const IDGAM_BILA = ['ل', 'ر'];
const IHFA = ['ت', 'ث', 'ج', 'د', 'ذ', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ف', 'ق', 'ك'];
const KALKALE = ['ق', 'ط', 'ب', 'ج', 'د'];
const SUN = ['ت', 'ث', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ل', 'ن'];

function tokenize(text: string): { gs: G[]; ayahMarks: number[] } {
  const gs: G[] = [];
  const ayahMarks: number[] = [];
  let word = 0;
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === AYAH_MARK) {
      ayahMarks.push(i);
      if (gs.length) gs[gs.length - 1].wordEnd = true;
      word++;
      i++;
      continue;
    }
    if (isLetter(c)) {
      let j = i + 1;
      while (j < text.length && !isLetter(text[j]) && text[j] !== ' ' && text[j] !== AYAH_MARK) j++;
      gs.push({ base: c, marks: text.slice(i + 1, j), start: i, end: j, word, wordEnd: false });
      i = j;
      continue;
    }
    if (c === ' ' || c === '\n') {
      if (gs.length) gs[gs.length - 1].wordEnd = true;
      word++;
    }
    i++;
  }
  if (gs.length) gs[gs.length - 1].wordEnd = true;
  return { gs, ayahMarks };
}

const has = (g: G | undefined, m: string) => !!g && g.marks.includes(m);
const vowelless = (g: G) =>
  ![FATHA, DAMMA, KASRA, FATHATAN, DAMMATAN, KASRATAN, SHADDA, SUPER_ALEF].some((m) => g.marks.includes(m));

export function analyzeTajweed(text: string): TajweedSegment[] {
  const { gs } = tokenize(text);
  const rules: (TajweedRule | null)[] = new Array(gs.length).fill(null);
  const set = (idx: number, r: TajweedRule) => {
    if (idx >= 0 && idx < gs.length && rules[idx] === null) rules[idx] = r;
  };

  // ayet sonu (vakıf) olan harfler
  const isPauseEnd = (idx: number) => {
    const g = gs[idx];
    const after = text.slice(g.end, g.end + 3);
    return after.trimStart().startsWith(AYAH_MARK) || g.end >= text.length;
  };

  // Sonraki okunan harf: sessiz eliften (tenvin sonrası) atla
  const nextRead = (idx: number): number => {
    let k = idx + 1;
    while (k < gs.length && (gs[k].base === 'ا' || gs[k].base === 'ى') && vowelless(gs[k]) && gs[k].word === gs[idx].word) k++;
    return k;
  };

  for (let i = 0; i < gs.length; i++) {
    const g = gs[i];
    const tanwin = has(g, FATHATAN) || has(g, DAMMATAN) || has(g, KASRATAN);
    const nunSakin = g.base === 'ن' && (has(g, SUKUN) || (vowelless(g) && g.wordEnd)) && !has(g, SHADDA);

    // Nun sakin ve tenvin
    if ((tanwin || nunSakin) && !isPauseEnd(i)) {
      const n = nextRead(i);
      const nx = gs[n];
      if (nx && !(nx.base === 'ا' || nx.base === 'ٱ')) {
        const sameWord = nx.word === g.word;
        let r: TajweedRule | null = null;
        if (THROAT.includes(nx.base)) r = null;
        else if (IDGAM_GUNNE.includes(nx.base)) r = sameWord ? null : 'idgamGunne';
        else if (IDGAM_BILA.includes(nx.base)) r = sameWord ? null : 'idgamBilaGunne';
        else if (nx.base === 'ب') r = 'iklab';
        else if (IHFA.includes(nx.base)) r = 'ihfa';
        if (r) {
          for (let k = i; k <= n; k++) set(k, r);
          continue;
        }
      }
    }

    // Mim sakin
    if (g.base === 'م' && (has(g, SUKUN) || (vowelless(g) && g.wordEnd)) && !has(g, SHADDA) && !isPauseEnd(i)) {
      const nx = gs[i + 1];
      if (nx && nx.base === 'م') { set(i, 'idgamMisleyn'); set(i + 1, 'idgamMisleyn'); continue; }
      if (nx && nx.base === 'ب') { set(i, 'ihfa'); set(i + 1, 'ihfa'); continue; }
    }

    // Gunne: şeddeli nun / mim
    if ((g.base === 'ن' || g.base === 'م') && has(g, SHADDA)) {
      set(i, 'gunne');
      continue;
    }

    // Lam-i tarif şemsiye: ال + şeddeli güneş harfi → lam okunmaz
    if (g.base === 'ل' && vowelless(g) && !has(g, SUKUN)) {
      const prev = gs[i - 1];
      const nx = gs[i + 1];
      if (prev && (prev.base === 'ا' || prev.base === 'ٱ') && prev.word === g.word && nx && nx.word === g.word && SUN.includes(nx.base) && has(nx, SHADDA)) {
        set(i, 'semsi');
        continue;
      }
    }

    // Kalkale: sakin ya da durakta
    if (KALKALE.includes(g.base) && !has(g, SHADDA)) {
      if (has(g, SUKUN) || isPauseEnd(i)) { set(i, 'kalkale'); continue; }
    }

    // Med harfleri
    const prev = gs[i - 1];
    const isMaddLetter =
      prev && prev.word === g.word && vowelless(g) && !has(g, SUKUN) &&
      ((g.base === 'ا' && has(prev, FATHA)) ||
        (g.base === 'و' && has(prev, DAMMA)) ||
        (g.base === 'ي' && has(prev, KASRA)) ||
        g.base === 'ى');
    const superAlef = has(g, SUPER_ALEF);
    if (has(g, MADDAH)) { set(i, 'med'); continue; }
    if (isMaddLetter || superAlef) {
      const nx = gs[i + 1];
      if (nx && nx.word === g.word && HAMZAS.includes(nx.base)) { set(i, 'med'); continue; } // muttasıl
      if (nx && nx.word === g.word && (has(nx, SHADDA) || has(nx, SUKUN)) && !isPauseEnd(i + 1)) { set(i, 'med'); continue; } // lâzım
      if (g.wordEnd && nx && HAMZAS.includes(nx.base) && isMaddLetter) { set(i, 'med'); continue; } // munfasıl
      if (nx && nx.word === g.word && isPauseEnd(i + 1)) { set(i, 'medAriz'); continue; } // ârız
    }
  }

  // Segmentlere çevir; ayet işaretini numaraya dönüştür
  const segs: TajweedSegment[] = [];
  let pos = 0;
  let ayah = 0;
  const push = (t: string, r: TajweedRule | null) => {
    if (!t) return;
    const last = segs[segs.length - 1];
    if (last && last.rule === r && !last.ayahNo) last.text += t;
    else segs.push({ text: t, rule: r });
  };
  for (let i = 0; i < gs.length; i++) {
    const g = gs[i];
    if (g.start > pos) {
      const between = text.slice(pos, g.start);
      for (const part of between.split(/(\u06DD)/)) {
        if (part === AYAH_MARK) { ayah++; segs.push({ text: ` \uFD3F${toArabicDigits(ayah)}\uFD3E `, rule: null, ayahNo: ayah }); }
        else push(part, null);
      }
    }
    push(text.slice(g.start, g.end), rules[i]);
    pos = g.end;
  }
  if (pos < text.length) {
    for (const part of text.slice(pos).split(/(\u06DD)/)) {
      if (part === AYAH_MARK) { ayah++; segs.push({ text: ` \uFD3F${toArabicDigits(ayah)}\uFD3E `, rule: null, ayahNo: ayah }); }
      else push(part, null);
    }
  }
  // son ayet numarası (metin ayet işaretiyle bitmiyorsa)
  if (ayah > 0 || text.includes(AYAH_MARK)) {
    segs.push({ text: ` \uFD3F${toArabicDigits(ayah + 1)}\uFD3E`, rule: null, ayahNo: ayah + 1 });
  }
  return segs;
}

export function toArabicDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

export const TAJWEED_COLORS: Record<TajweedRule, { light: string; dark: string }> = {
  gunne: { light: '#15803D', dark: '#4ADE80' },
  ihfa: { light: '#D97706', dark: '#FBBF24' },
  iklab: { light: '#0E7490', dark: '#22D3EE' },
  idgamGunne: { light: '#7E22CE', dark: '#C084FC' },
  idgamBilaGunne: { light: '#64748B', dark: '#94A3B8' },
  idgamMisleyn: { light: '#7E22CE', dark: '#C084FC' },
  kalkale: { light: '#1D4ED8', dark: '#60A5FA' },
  med: { light: '#DC2626', dark: '#F87171' },
  medAriz: { light: '#DB2777', dark: '#F472B6' },
  semsi: { light: '#A8A29E', dark: '#78716C' },
};
