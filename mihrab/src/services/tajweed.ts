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

/** Harfe bağlı işaretler (harekeler, şedde, cezim, med, hançer elif) */
const HAREKE = /[\u064B-\u065F\u0670]/;

export interface G {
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
      while (j < text.length && HAREKE.test(text[j])) j++;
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

const SAKTA = '\u06DC';

/** Sûre başlarındaki hurûf-u mukattaa (الم، يس، ق …): hiç harekesi olmayan kelimeler */
const MUKATTAA = new Set(['الم', 'المص', 'الر', 'المر', 'كهيعص', 'طه', 'طسم', 'طس', 'يس', 'ص', 'حم', 'عسق', 'ق', 'ن']);
const MUKATTAA_MED = ['ن', 'ق', 'ص', 'ع', 'س', 'ل', 'ك', 'م'];

/** Kalkale harfi sonrakine katılıyorsa (قَدْ تَبَيَّنَ gibi) kalkale yapılmaz */
const mergesIntoNext = (a: string, b: string) =>
  a === b ||
  (a === 'د' && b === 'ت') ||
  (a === 'ط' && b === 'ت') ||
  (a === 'ب' && b === 'م') ||
  (a === 'ق' && b === 'ك');

/** Sonundaki he zamir olmayan kelimeler (sıla yapılmaz) */
const ZAMIR_DEGIL = /(نفقه|فواكه|^[وفبلك]?وجه|إله|ينته|تنته|يشتبه|لله)$/;

/** Her harfin tecvid kuralını bulur. */
export function markTajweed(text: string): { gs: G[]; rules: (TajweedRule | null)[] } {
  const { gs } = tokenize(text);
  const rules: (TajweedRule | null)[] = new Array(gs.length).fill(null);
  const set = (idx: number, r: TajweedRule) => {
    if (idx >= 0 && idx < gs.length && rules[idx] === null) rules[idx] = r;
  };

  const words: { from: number; to: number; base: string; bare: boolean }[] = [];
  gs.forEach((g, i) => {
    const w = words[words.length - 1];
    if (w && gs[w.from].word === g.word) {
      w.to = i;
      w.base += g.base;
      if (!vowelless(g) || has(g, SUKUN)) w.bare = false;
    } else words.push({ from: i, to: i, base: g.base, bare: vowelless(g) && !has(g, SUKUN) });
  });
  const wordOf = new Map<number, (typeof words)[number]>();
  words.forEach((w) => { for (let k = w.from; k <= w.to; k++) wordOf.set(k, w); });

  // ayet sonu (vakıf) olan harfler; durak ve secde işaretleri harf sayılmaz
  const isPauseEnd = (idx: number) => {
    const nx = gs[idx + 1];
    const between = text.slice(gs[idx].end, nx ? nx.start : text.length);
    return !nx || between.includes(AYAH_MARK);
  };
  const saktaAfter = (idx: number) => {
    const nx = gs[idx + 1];
    return !!nx && text.slice(gs[idx].end, nx.start).includes(SAKTA);
  };

  // Sonraki okunan harf: sessiz eliften (tenvin sonrası) atla
  const nextRead = (idx: number): number => {
    let k = idx + 1;
    while (k < gs.length && (gs[k].base === 'ا' || gs[k].base === 'ى') && vowelless(gs[k]) && gs[k].word === gs[idx].word) k++;
    return k;
  };

  for (const w of words) {
    if (w.bare && MUKATTAA.has(w.base)) {
      for (let k = w.from; k <= w.to; k++) if (MUKATTAA_MED.includes(gs[k].base)) set(k, 'med');
    }
  }

  for (let i = 0; i < gs.length; i++) {
    const g = gs[i];
    const w = wordOf.get(i)!;
    if (w.bare && MUKATTAA.has(w.base)) continue;
    const tanwin = has(g, FATHATAN) || has(g, DAMMATAN) || has(g, KASRATAN);
    const nunSakin = g.base === 'ن' && (has(g, SUKUN) || (vowelless(g) && g.wordEnd)) && !has(g, SHADDA);

    // Nun sakin ve tenvin
    const readNext = nextRead(i);
    if ((tanwin || nunSakin) && readNext < gs.length && !isPauseEnd(readNext - 1) && !saktaAfter(readNext - 1)) {
      const n = readNext;
      const nx = gs[n];
      if (nx && !(nx.base === 'ا' || nx.base === 'ٱ')) {
        const sameWord = nx.word === g.word;
        let r: TajweedRule | null = null;
        if (THROAT.includes(nx.base)) r = null;
        else if (IDGAM_GUNNE.includes(nx.base)) r = sameWord && nx.base !== 'ن' ? null : 'idgamGunne';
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

    // Lam-i tarif şemsiye: ال + şeddeli güneş harfi → lam okunmaz.
    // "Allah" lafzı bitişik tek şekil olarak bırakılır, boyanmaz.
    if (g.base === 'ل' && vowelless(g) && !has(g, SUKUN)) {
      const nx = gs[i + 1];
      if (nx && nx.word === g.word && SUN.includes(nx.base) && has(nx, SHADDA) && !isAllah(gs, i)) {
        set(i, 'semsi');
        continue;
      }
    }

    // Kalkale: sakin ya da durakta
    if (KALKALE.includes(g.base)) {
      const nx = gs[i + 1];
      if (isPauseEnd(i) || (has(g, SUKUN) && !has(g, SHADDA) && !(nx && mergesIntoNext(g.base, nx.base)))) {
        set(i, 'kalkale');
        continue;
      }
    }

    // Med harfleri
    const prev = gs[i - 1];
    const sonAlif = (k: number) => // çoğul vavından sonraki okunmayan elif
      !!gs[k + 1] && gs[k].base === 'و' && gs[k + 1].word === gs[k].word && gs[k + 1].base === 'ا' && vowelless(gs[k + 1]) && gs[k + 1].wordEnd;
    const isMaddLetter =
      !!prev && prev.word === g.word && vowelless(g) && !has(g, SUKUN) &&
      ((g.base === 'ا' && has(prev, FATHA)) ||
        (g.base === 'و' && has(prev, DAMMA)) ||
        (g.base === 'ي' && has(prev, KASRA)) ||
        (g.base === 'ى' && has(prev, FATHA)));
    // kelime başındaki vasıl elifi (وَالْـ، فَاتَّقُوا، لَاتَّخَذُوكَ) med harfi değildir
    const onEk = w.base.slice(0, i - w.from);
    const nx = gs[i + 1];
    const vasil =
      g.base === 'ا' && !!nx && nx.word === g.word &&
      (has(nx, SUKUN) ||
        (/^أ?[وف]$/.test(onEk) && (has(nx, SHADDA) || vowelless(nx))) ||
        (/^[أوف]*[كت]$/.test(onEk) && nx.base === 'ل') ||
        (/^[وف]?ل$/.test(onEk) && nx.base === 'ت' && has(nx, SHADDA)));
    const superAlef = has(g, SUPER_ALEF);
    const ana = /^[أوف]*أنا$/.test(w.base) && g.wordEnd && !has(prev, SHADDA); // "ene" kelimesinin elifi uzatılmaz
    if (has(g, MADDAH)) { set(i, 'med'); continue; }
    if (
      g.base === 'آ' && nx && nx.word === g.word &&
      (has(nx, SHADDA) || HAMZAS.includes(nx.base) || (nx.base === 'ل' && vowelless(nx) && /^آل(آن|ذكرين)/.test(w.base.slice(i - w.from))))
    ) { set(i, 'med'); continue; }
    if (g.base === 'آ' && nx && nx.word === g.word && isPauseEnd(i + 1)) { set(i, 'medAriz'); continue; }
    // sıla: "lehû, bihî" zamirindeki uzatma, ardından hemze gelirse
    if (
      g.base === 'ه' && g.wordEnd && i > w.from && (has(g, DAMMA) || has(g, KASRA)) && !has(g, SHADDA) &&
      nx && HAMZAS.includes(nx.base) && !isPauseEnd(i) &&
      [FATHA, DAMMA, KASRA].some((m) => has(prev, m)) && !ZAMIR_DEGIL.test(w.base)
    ) { set(i, 'med'); continue; }
    if ((isMaddLetter && !vasil && !ana) || superAlef) {
      const sonda = g.wordEnd || (isMaddLetter && sonAlif(i));
      const sonraki = gs[g.wordEnd ? i + 1 : i + 2];
      if (nx && nx.word === g.word && HAMZAS.includes(nx.base)) { set(i, 'med'); continue; } // muttasıl
      if (nx && nx.word === g.word && (has(nx, SHADDA) || (has(nx, SUKUN) && superAlef)) ) { set(i, 'med'); continue; } // lâzım
      if (sonda && sonraki && HAMZAS.includes(sonraki.base) && !isPauseEnd(g.wordEnd ? i : i + 1)) { set(i, 'med'); continue; } // munfasıl
      if (nx && nx.word === g.word && isPauseEnd(i + 1) && !(nx.base === 'ا' && vowelless(nx))) { set(i, 'medAriz'); continue; } // ârız
    }
  }
  return { gs, rules };
}

/** i: "الله / لله" kelimesindeki ilk lâm mı */
function isAllah(gs: G[], i: number): boolean {
  const l2 = gs[i + 1];
  const h = gs[i + 2];
  return !!l2 && !!h && l2.base === 'ل' && has(l2, SHADDA) && has(l2, FATHA) && h.base === 'ه' && h.word === gs[i].word &&
    (h.wordEnd || gs[i + 3]?.base === 'م');
}

export function analyzeTajweed(text: string): TajweedSegment[] {
  const { gs, rules } = markTajweed(text);

  // Lâm-elif tek şekildir: iki harf ayrı renge bölünürse harfler kopar, kural ikisine birden verilir
  const renk = rules.slice();
  for (let i = 0; i + 1 < gs.length; i++) {
    if (gs[i].base === 'ل' && ['ا', 'أ', 'إ', 'آ'].includes(gs[i + 1].base) && gs[i].word === gs[i + 1].word && renk[i] !== renk[i + 1]) {
      const r = renk[i + 1] ?? renk[i];
      renk[i] = r;
      renk[i + 1] = r;
    }
  }

  // Parçalar yalnızca harf sınırında bölünür; harekeler ve ardındaki boşluk harfinden ayrılmaz.
  const segs: TajweedSegment[] = [];
  let pos = 0;
  let ayah = 0;
  const push = (t: string, r: TajweedRule | null) => {
    if (!t) return;
    const last = segs[segs.length - 1];
    if (last && last.rule === r && !last.ayahNo) last.text += t;
    else segs.push({ text: t, rule: r });
  };
  const pushBetween = (between: string) => {
    for (const part of between.split(/(\u06DD)/)) {
      if (part === AYAH_MARK) {
        ayah++;
        segs.push({ text: ` \uFD3F${toArabicDigits(ayah)}\uFD3E `, rule: null, ayahNo: ayah });
      } else if (part && !part.trim() && segs.length && !segs[segs.length - 1].ayahNo) {
        segs[segs.length - 1].text += part; // boşluk önceki parçada kalır
      } else push(part, null);
    }
  };
  for (let i = 0; i < gs.length; i++) {
    const g = gs[i];
    if (g.start > pos) pushBetween(text.slice(pos, g.start));
    push(text.slice(g.start, g.end), renk[i]);
    pos = g.end;
  }
  if (pos < text.length) pushBetween(text.slice(pos));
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
