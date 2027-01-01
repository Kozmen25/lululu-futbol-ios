#!/usr/bin/env python3
"""src/data/kuranDizin.ts dosyasını üretir (sûre adları, ayet sayıları, 604 sayfa ve 30 cüz başlangıcı).
Sayfa ve cüz yerleri: quran-meta (MIT), Tanzil üst verisiyle aynı. Ayet sayıları Tanzil metninden."""
import json, pathlib
B = pathlib.Path(__file__).resolve().parent
AD = """Fâtiha Bakara Âl-i_İmrân Nisâ Mâide En’âm A’râf Enfâl Tevbe Yûnus Hûd Yûsuf Ra’d İbrâhîm Hicr Nahl İsrâ Kehf Meryem Tâhâ
Enbiyâ Hac Mü’minûn Nûr Furkân Şuarâ Neml Kasas Ankebût Rûm Lokmân Secde Ahzâb Sebe’ Fâtır Yâsîn Sâffât Sâd Zümer Mü’min
Fussilet Şûrâ Zuhruf Duhân Câsiye Ahkâf Muhammed Fetih Hucurât Kâf Zâriyât Tûr Necm Kamer Rahmân Vâkıa Hadîd Mücâdele Haşr Mümtehine
Saf Cum’a Münâfikûn Tegâbün Talâk Tahrîm Mülk Kalem Hâkka Meâric Nûh Cin Müzzemmil Müddessir Kıyâme İnsân Mürselât Nebe’ Nâziât Abese
Tekvîr İnfitâr Mutaffifîn İnşikâk Burûc Târık A’lâ Gâşiye Fecr Beled Şems Leyl Duhâ İnşirâh Tîn Alak Kadir Beyyine Zilzâl Âdiyât
Kâria Tekâsür Asr Hümeze Fîl Kureyş Mâûn Kevser Kâfirûn Nasr Tebbet İhlâs Felak Nâs""".split()
AR = ['الفاتحة', 'البقرة', 'آل عمران', 'النساء', 'المائدة', 'الأنعام', 'الأعراف', 'الأنفال', 'التوبة', 'يونس', 'هود', 'يوسف', 'الرعد', 'إبراهيم', 'الحجر', 'النحل', 'الإسراء', 'الكهف', 'مريم', 'طه', 'الأنبياء', 'الحج', 'المؤمنون', 'النور', 'الفرقان', 'الشعراء', 'النمل', 'القصص', 'العنكبوت', 'الروم', 'لقمان', 'السجدة', 'الأحزاب', 'سبإ', 'فاطر', 'يس', 'الصافات', 'ص', 'الزمر', 'غافر', 'فصلت', 'الشورى', 'الزخرف', 'الدخان', 'الجاثية', 'الأحقاف', 'محمد', 'الفتح', 'الحجرات', 'ق', 'الذاريات', 'الطور', 'النجم', 'القمر', 'الرحمن', 'الواقعة', 'الحديد', 'المجادلة', 'الحشر', 'الممتحنة', 'الصف', 'الجمعة', 'المنافقون', 'التغابن', 'الطلاق', 'التحريم', 'الملك', 'القلم', 'الحاقة', 'المعارج', 'نوح', 'الجن', 'المزمل', 'المدثر', 'القيامة', 'الإنسان', 'المرسلات', 'النبإ', 'النازعات', 'عبس', 'التكوير', 'الانفطار', 'المطففين', 'الانشقاق', 'البروج', 'الطارق', 'الأعلى', 'الغاشية', 'الفجر', 'البلد', 'الشمس', 'الليل', 'الضحى', 'الشرح', 'التين', 'العلق', 'القدر', 'البينة', 'الزلزلة', 'العاديات', 'القارعة', 'التكاثر', 'العصر', 'الهمزة', 'الفيل', 'قريش', 'الماعون', 'الكوثر', 'الكافرون', 'النصر', 'المسد', 'الإخلاص', 'الفلق', 'الناس']
n = json.loads((B / 'ayet-sayilari.json').read_text()); m = json.loads((B / 'sayfa-cuz.json').read_text())
assert len(AD) == len(AR) == len(n) == 114 and sum(n) == 6236 and len(m['pages']) == 604 and len(m['juz']) == 30
j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
out = f"""// tools/kuran/dizin.py üretir; elle değiştirmeyin.
/** [Türkçe ad, Arapça ad, ayet sayısı] */
export const SURE_LISTESI: [string, string, number][] = [
""" + ''.join(f"  {j([a.replace('_', ' '), b, c])},\n" for a, b, c in zip(AD, AR, n)) + f"""];

/** Mushafın 604 sayfasının ilk ayetleri: [sûre, ayet] */
export const SAYFA_BASLARI: [number, number][] = {j(m['pages'])};

/** 30 cüzün ilk ayetleri: [sûre, ayet] */
export const CUZ_BASLARI: [number, number][] = {j(m['juz'])};

/** Yalnızca açılan sûre yüklenir */
export const SURE_DOSYALARI: (() => unknown)[] = [
""" + ''.join(f"  () => require('../../assets/kuran/{i:03d}.json'),\n" for i in range(1, 115)) + "];\n"
(B.parents[1] / 'src/data/kuranDizin.ts').write_text(out, encoding='utf8')
