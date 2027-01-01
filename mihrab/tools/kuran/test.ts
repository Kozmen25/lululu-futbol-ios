// @ts-nocheck
// Çalıştır: npx esbuild tools/kuran/test.ts --bundle --platform=node --alias:react-native=react-native-web --jsx=automatic --loader:.ttf=empty --loader:.jpg=empty --outfile=/tmp/kt.js && node /tmp/kt.js
import assert from 'node:assert';
import { ayetDipnotu, ayetinCuzu, ayetinSayfasi, ayetMeali, ayetMetni, besmele, CUZLER, kuranAra, SAYFA_SAYISI, sayfaParcalari, SURELER, ayetOkunusu } from '../../src/data/kuran';
import { analyzeTajweed, toArabicDigits } from '../../src/services/tajweed';
import { AYET_SONU, kelimelereBol } from '../../src/components/kuran/KelimeAkisi';

// 1) 604 sayfa bütün ayetleri sırayla, bir kez içerir
let s = 1, a = 0, n = 0;
for (let p = 1; p <= SAYFA_SAYISI; p++) for (const x of sayfaParcalari(p)) for (let i = x.ilk; i <= x.son; i++) {
  a++; if (a > SURELER[s - 1].ayetSayisi) { s++; a = 1; }
  assert.deepStrictEqual([x.sure, i], [s, a]);
  assert.strictEqual(ayetinSayfasi(x.sure, i), p);
  n++;
}
assert.strictEqual(n, 6236);
// 2) ekrana basılan parçalar birleşince metnin aynısıdır; hiçbir parça harekeyle başlamaz
let parca = 0;
for (const S of SURELER) for (let i = 1; i <= S.ayetSayisi; i++) {
  const t = ayetMetni(S.no, i), seg = analyzeTajweed(t);
  assert.strictEqual(seg.map((x) => x.text).join(''), t, `${S.no}:${i}`);
  const kel = kelimelereBol(S.no, i).map((k) => k.parcalar.map((p) => p.t).join('')).join(' ').replace(/\u00A0/g, ' ');
  assert.strictEqual(kel, `${t} ${AYET_SONU}${toArabicDigits(i)}`, `${S.no}:${i} kelimeler`);
  seg.forEach((x) => { parca++; assert(!/^[\u064B-\u065F\u0670]/.test(x.text), `${S.no}:${i} hareke koptu`); });
  seg.forEach((x, k) => assert(!(x.text.endsWith('ل') || /ل[\u064B-\u0652]+$/.test(x.text)) || !/^[اأإآ]/.test(seg[k + 1]?.text ?? ''), `${S.no}:${i} lâm-elif bölündü`));
  assert(ayetMeali(S.no, i).length > 0); ayetDipnotu(S.no, i);
}
// 3) besmele, okunuş, cüz, arama
assert(!ayetMetni(9, 1).includes(besmele())); assert(ayetMetni(27, 30).includes(besmele())); assert(!ayetMetni(2, 1).includes(besmele()));
for (const no of [1, 94, 105, 106, 107, 108, 109, 110, 112, 113, 114]) for (let i = 1; i <= SURELER[no - 1].ayetSayisi; i++) assert(ayetOkunusu(no, i), `${no}:${i}`);
assert.strictEqual(CUZLER.length, 30); assert.strictEqual(ayetinCuzu(2, 142), 2); assert.strictEqual(ayetinCuzu(2, 141), 1);
const ilk = (q: string) => kuranAra(q).sureler[0]?.no, git = (q: string) => { const g = kuranAra(q).git; return g && [g.sure, g.ayet]; };
const bek: [string, number][] = [['yasin', 36], ['Yâsîn', 36], ['ya sin', 36], ['ali imran', 3], ['Âl-i İmrân', 3], ['nebe', 78], ['amme', 78], ['cuma', 62], ['insirah', 94], ['İHLAS', 112], ['ihlas suresi', 112], ['isra', 17], ['mümin', 40], ['tövbe', 9], ['kulhuvallahu', 112], ['36', 36], ['saffat', 37], ['şems', 91], ['en’am', 6], ['enam', 6]];
for (const [q, no] of bek) assert.strictEqual(ilk(q), no, `${q} → ${ilk(q)}`);
assert.deepStrictEqual(git('Bakara 255'), [2, 255]); assert.deepStrictEqual(git('2:255'), [2, 255]); assert.deepStrictEqual(git('ayetel kürsi'), [2, 255]);
assert.deepStrictEqual(git('al-i imran 18. ayet'), [3, 18]); assert.strictEqual(git('bakara 300'), undefined); assert.deepStrictEqual(git('30. cüz'), [78, 1]); assert.deepStrictEqual(git('sayfa 604'), [112, 1]);
console.log(`TAMAM: ${n} ayet, 604 sayfa, ${parca} renk parçası; metin eksiksiz, hareke ve lâm-elif bölünmüyor, arama çalışıyor`);
