/**
 * Pure TypeScript PDF 1.4 generator for built-in sample documents.
 * Creates real multi-page PDFs with structured typography, vector graphics,
 * searchable text, and real PDF Outlines (Table of Contents) with UTF-16BE Turkish support.
 */

interface SamplePageDef {
  chapterTitle: string;
  subtitle: string;
  badge: string;
  accentRgb: [number, number, number];
  paragraphs: string[];
  bullets?: string[];
  callout?: { title: string; body: string };
}

interface SampleDocDef {
  title: string;
  author: string;
  pages: SamplePageDef[];
}

// Convert Turkish characters to clean WinAnsi / ASCII-safe equivalents for standard Type1 Helvetica text streams
// while keeping full UTF-16BE Unicode in PDF Outline (Table of Contents) bookmarks.
function toPdfWinAnsi(text: string): string {
  const map: Record<string, string> = {
    'ğ': 'g', 'Ğ': 'G',
    'ş': 's', 'Ş': 'S',
    'ı': 'i', 'İ': 'I',
    'ç': 'c', 'Ç': 'C',
    'ö': 'o', 'Ö': 'O',
    'ü': 'u', 'Ü': 'U',
    '—': '-', '–': '-', '•': '*', '’': "'", '‘': "'", '“': '"', '”': '"',
  };
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const mapped = map[ch] ?? ch;
    const code = mapped.charCodeAt(0);
    if (mapped === '\\') out += '\\\\';
    else if (mapped === '(') out += '\\(';
    else if (mapped === ')') out += '\\)';
    else if (code >= 32 && code <= 126) out += mapped;
    else out += ' ';
  }
  return out;
}

// Encode Unicode string (with full Turkish characters) as PDF UTF-16BE hex string for Outline items & Metadata
function toPdfUtf16Hex(text: string): string {
  let hex = 'FEFF';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    hex += code.toString(16).toUpperCase().padStart(4, '0');
  }
  return `<${hex}>`;
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildPageStream(page: SamplePageDef, pageIndex: number, totalPages: number, docTitle: string): string {
  const [r, g, b] = page.accentRgb;
  const cmds: string[] = [];

  // Background subtle top banner (A4: 595 x 842)
  cmds.push(`q`);
  cmds.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
  cmds.push(`0 760 595 82 re f`);
  cmds.push(`Q`);

  // Accent thin strip below banner
  cmds.push(`q`);
  cmds.push(`${Math.min(1, r + 0.18).toFixed(3)} ${Math.min(1, g + 0.18).toFixed(3)} ${Math.min(1, b + 0.18).toFixed(3)} rg`);
  cmds.push(`0 755 595 5 re f`);
  cmds.push(`Q`);

  // Header Badge & Doc Title (White text on accent banner)
  cmds.push(`BT`);
  cmds.push(`1 1 1 rg`);
  cmds.push(`/F2 10 Tf`);
  cmds.push(`52 812 Td`);
  cmds.push(`(${toPdfWinAnsi(page.badge.toUpperCase())}) Tj`);
  cmds.push(`ET`);

  cmds.push(`BT`);
  cmds.push(`1 1 1 rg`);
  cmds.push(`/F2 22 Tf`);
  cmds.push(`52 782 Td`);
  cmds.push(`(${toPdfWinAnsi(page.chapterTitle)}) Tj`);
  cmds.push(`ET`);

  // Subtitle
  let y = 720;
  cmds.push(`BT`);
  cmds.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
  cmds.push(`/F2 13 Tf`);
  cmds.push(`52 ${y} Td`);
  cmds.push(`(${toPdfWinAnsi(page.subtitle)}) Tj`);
  cmds.push(`ET`);
  y -= 28;

  // Separator line
  cmds.push(`q`);
  cmds.push(`0.86 0.87 0.90 RG 0.8 w`);
  cmds.push(`52 ${y + 12} m 543 ${y + 12} l S`);
  cmds.push(`Q`);
  y -= 10;

  // Paragraphs
  for (const para of page.paragraphs) {
    const lines = wrapText(para, 76);
    for (const line of lines) {
      cmds.push(`BT`);
      cmds.push(`0.14 0.15 0.18 rg`);
      cmds.push(`/F1 11.5 Tf`);
      cmds.push(`52 ${y} Td`);
      cmds.push(`(${toPdfWinAnsi(line)}) Tj`);
      cmds.push(`ET`);
      y -= 18;
    }
    y -= 12;
  }

  // Bullets card if present
  if (page.bullets && page.bullets.length > 0) {
    const bulletLines: string[][] = page.bullets.map((item) => wrapText(item, 68));
    const totalBulletLineCount = bulletLines.reduce((sum, arr) => sum + arr.length, 0);
    const boxHeight = totalBulletLineCount * 17 + page.bullets.length * 8 + 26;
    const boxTop = y + 4;
    const boxBottom = boxTop - boxHeight;

    // Light card fill & accent left border
    cmds.push(`q`);
    cmds.push(`0.96 0.97 0.99 rg`);
    cmds.push(`52 ${boxBottom} 491 ${boxHeight} re f`);
    cmds.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
    cmds.push(`52 ${boxBottom} 4 ${boxHeight} re f`);
    cmds.push(`Q`);

    let by = boxTop - 22;
    for (const lines of bulletLines) {
      // Small accent dot
      cmds.push(`q`);
      cmds.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
      cmds.push(`68 ${by + 2} 5 5 re f`);
      cmds.push(`Q`);

      for (const line of lines) {
        cmds.push(`BT`);
        cmds.push(`0.16 0.18 0.22 rg`);
        cmds.push(`/F1 11 Tf`);
        cmds.push(`82 ${by} Td`);
        cmds.push(`(${toPdfWinAnsi(line)}) Tj`);
        cmds.push(`ET`);
        by -= 17;
      }
      by -= 8;
    }
    y = boxBottom - 24;
  }

  // Callout box if present
  if (page.callout && y > 130) {
    const bodyLines = wrapText(page.callout.body, 70);
    const calloutHeight = 42 + bodyLines.length * 16;
    const cBottom = y - calloutHeight;

    cmds.push(`q`);
    cmds.push(`0.99 0.96 0.89 rg`);
    cmds.push(`52 ${cBottom} 491 ${calloutHeight} re f`);
    cmds.push(`0.92 0.72 0.22 RG 1 w`);
    cmds.push(`52 ${cBottom} 491 ${calloutHeight} re S`);
    cmds.push(`Q`);

    cmds.push(`BT`);
    cmds.push(`0.55 0.36 0.05 rg`);
    cmds.push(`/F2 11 Tf`);
    cmds.push(`68 ${y - 20} Td`);
    cmds.push(`(${toPdfWinAnsi(page.callout.title)}) Tj`);
    cmds.push(`ET`);

    let cy = y - 38;
    for (const line of bodyLines) {
      cmds.push(`BT`);
      cmds.push(`0.35 0.27 0.12 rg`);
      cmds.push(`/F1 10.5 Tf`);
      cmds.push(`68 ${cy} Td`);
      cmds.push(`(${toPdfWinAnsi(line)}) Tj`);
      cmds.push(`ET`);
      cy -= 16;
    }
  }

  // Footer rule & page counter
  cmds.push(`q`);
  cmds.push(`0.88 0.89 0.92 RG 0.6 w`);
  cmds.push(`52 60 m 543 60 l S`);
  cmds.push(`Q`);

  cmds.push(`BT`);
  cmds.push(`0.48 0.50 0.54 rg`);
  cmds.push(`/F1 9.5 Tf`);
  cmds.push(`52 42 Td`);
  cmds.push(`(${toPdfWinAnsi(docTitle)}) Tj`);
  cmds.push(`ET`);

  cmds.push(`BT`);
  cmds.push(`0.48 0.50 0.54 rg`);
  cmds.push(`/F2 9.5 Tf`);
  cmds.push(`475 42 Td`);
  cmds.push(`(Sayfa ${pageIndex + 1} / ${totalPages}) Tj`);
  cmds.push(`ET`);

  return cmds.join('\n');
}

function buildPdfBinary(doc: SampleDocDef): string {
  const objects: string[] = [];
  const addObj = (body: string): number => {
    objects.push(body);
    return objects.length;
  };

  // Reserve obj 1 = Catalog, obj 2 = Pages, obj 3 = F1 Helvetica, obj 4 = F2 Helvetica-Bold, obj 5 = Outlines root
  addObj(''); // 1: Catalog
  addObj(''); // 2: Pages
  addObj(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`); // 3
  addObj(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`); // 4
  addObj(''); // 5: Outlines root

  const pageObjNums: number[] = [];
  for (let i = 0; i < doc.pages.length; i++) {
    const stream = buildPageStream(doc.pages[i], i, doc.pages.length, doc.title);
    const contentObj = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    const pageObj = addObj(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObj} 0 R >>`
    );
    pageObjNums.push(pageObj);
  }

  // Build PDF Outlines (Table of Contents)
  const outlineObjNums: number[] = [];
  const firstOutlineNum = objects.length + 1;
  for (let i = 0; i < doc.pages.length; i++) {
    const objNum = firstOutlineNum + i;
    outlineObjNums.push(objNum);
    const prevRef = i > 0 ? `/Prev ${objNum - 1} 0 R ` : '';
    const nextRef = i < doc.pages.length - 1 ? `/Next ${objNum + 1} 0 R ` : '';
    const titleHex = toPdfUtf16Hex(`${i + 1}. ${doc.pages[i].chapterTitle}`);
    addObj(
      `<< /Title ${titleHex} /Parent 5 0 R ${prevRef}${nextRef}/Dest [${pageObjNums[i]} 0 R /Fit] >>`
    );
  }

  // Info dict
  const infoObj = addObj(
    `<< /Title ${toPdfUtf16Hex(doc.title)} /Author ${toPdfUtf16Hex(doc.author)} /Producer ${toPdfUtf16Hex('Lumina PDF iOS')} >>`
  );

  // Fill reserved objects
  objects[0] = `<< /Type /Catalog /Pages 2 0 R /Outlines 5 0 R /PageMode /UseOutlines >>`;
  objects[1] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>`;
  objects[4] = `<< /Type /Outlines /First ${outlineObjNums[0]} 0 R /Last ${outlineObjNums[outlineObjNums.length - 1]} 0 R /Count ${outlineObjNums.length} >>`;

  // Assemble PDF with exact byte xref offsets
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += `0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${offsets[i].toString().padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${infoObj} 0 R >>\n`;
  pdf += `startxref\n${xrefOffset}\n%%EOF\n`;

  return pdf;
}

export interface GeneratedSamplePdf {
  fileName: string;
  title: string;
  pageCount: number;
  coverColor: string;
  coverAccent: string;
  content: string;
}

export function generateBuiltInSamplePdfs(): GeneratedSamplePdf[] {
  const guideDoc: SampleDocDef = {
    title: 'Lumina PDF Kullanım Kılavuzu',
    author: 'Lumina PDF',
    pages: [
      {
        chapterTitle: 'Lumina PDF Uygulamasina Hos Geldiniz',
        subtitle: 'iOS icin gelistirilmis akici, modern ve guclu PDF okuyucu',
        badge: 'Bolum 1 - Baslangic',
        accentRgb: [0.039, 0.518, 1.0],
        paragraphs: [
          'Lumina PDF, iPhone ve iPad kullanicilari icin Apple Books ve PDF Expert kalitesinde kusursuz bir okuma deneyimi sunmak uzere tasarlandi. Belgelerinizi iOS Dosyalar veya iCloud Drive uzerinden tek dokunusla ice aktarabilir, klasorleyebilir ve tamamen cevrimdisi okuyabilirsiniz.',
          'Bu ornek belge, uygulamanin tum yeteneklerini hemen test edebilmeniz icin ozel olarak hazirlandi. Ust menudeki Icındekiler simgesine dokunarak bolumler arasinda gezinebilir, arama cubugunda "Gece Modu" veya "Lumina" kelimelerini arayabilirsiniz.',
        ],
        bullets: [
          'Yuksek cozunurluklu Retina sayfa isleme ve akici yakinlastirma',
          'Dikey Akis, Yatay Sayfa ve cift sayfa Kitap Gorunumu secenekleri',
          'Gunduz, Sepya, OLED Gece Modu ve Akilli Kontrast temalari',
          'Kalem, Fosforlu Kalem, Yapiskan Not ve Silgi ile gelismis isaretleme',
        ],
        callout: {
          title: 'Hizli Ipucu: Tam Ekran Okuma',
          body: 'Okuma modundayken sayfanin ortasina tek dokunus yaparak ust ve alt arac cubuklarini gizleyebilir, dikkatiniz dagilmadan tam ekran okuyabilirsiniz.',
        },
      },
      {
        chapterTitle: 'Okuma Modlari ve Gorunum Secenekleri',
        subtitle: 'Goz yorgunlugunu azaltan akilli tema ve sayfa duzenleri',
        badge: 'Bolum 2 - Okuma Deneyimi',
        accentRgb: [0.345, 0.337, 0.839],
        paragraphs: [
          'Ust arac cubugundaki "AA" simgesine dokunarak okuma ortamini aninda kisisellestirebilirsiniz. Gece Modu (OLED), beyaz sayfalari gozu yormayan koyu tonlara donustururken renkli gorselleri ve grafikleri dogal dengesinde korur.',
          'Sepya modu uzun kitap ve makale okumalari icin sicak bir kagit hissi verir. Akilli Kontrast modu ise taranmis veya soluk PDF belgelerini netlestirerek okunabilirligi artirir.',
        ],
        bullets: [
          'Dikey Akis: Kesintisiz kaydirma ile uzun rapor ve dokumanlar icin ideal',
          'Yatay Sayfa: Parmaiginizla saga-sola kaydirarak sayfa sayfa gecis',
          'Kitap Gorunumu: Cift sayfa acilimi ile dergi ve kitap okuma keyfi',
          'Ekrani Acik Tut: Okuma sirasinda iPhone ekraninin otomatik kapanmasini onler',
        ],
        callout: {
          title: 'Dene: Gece Modunu Ac',
          body: 'Simdi ust menudeki AA butonuna dokunup "Gece (OLED)" veya "Sepya" modunu secerek bu sayfanin aninda nasil donustugunu gorun.',
        },
      },
      {
        chapterTitle: 'Isaretleme, Fosforlu Kalem ve Notlar',
        subtitle: 'Belgelerinizin uzerine cizim yapin ve yapiskan notlar birakin',
        badge: 'Bolum 3 - Not Alma',
        accentRgb: [1.0, 0.216, 0.373],
        paragraphs: [
          'Ust menudeki kalem simgesine dokunarak Isaretleme Modunu acabilirsiniz. Tum cizimleriniz, vurgulamalariniz ve yapiskan notlariniz sayfa koordinatlarina gore bagimsiz vektor olarak kaydedilir; bu sayede yakinlastirsaniz bile her zaman net kalir.',
          'Belgelerinize eklediginiz tum yer imlerini ve yapiskan notlari tek dokunusla ozet metin olarak disari aktarabilir ve iOS Paylas menusu ile arkadaslariniza gonderebilirsiniz.',
        ],
        bullets: [
          'Kalem (Pen): 6 farkli renk ve 3 kalinlik secenegiyle akici serbest cizim',
          'Fosforlu Kalem (Highlighter): Metinleri kapatmadan seffaf vurgulama',
          'Yapiskan Not (Sticky Note): Sayfada herhangi bir noktaya dokunup not birakin',
          'Geri Al / Ileri Al ve Silgi: Hatalari aninda duzeltin veya temizleyin',
        ],
      },
      {
        chapterTitle: 'Metin Ici Arama, Icındekiler ve Yer Imleri',
        subtitle: 'Yuzlerce sayfalik dokumanlarda saniyeler icinde aradiginizi bulun',
        badge: 'Bolum 4 - Navigasyon',
        accentRgb: [0.0, 0.722, 0.580],
        paragraphs: [
          'Buyutec simgesine dokunarak belge icinde tam metin aramasi yapabilirsiniz. Lumina PDF tum sayfalardaki eslesmeleri tarar, aktif sonucu turuncu cerceve ile isaretler ve onceki/sonraki butonlariyla sonuclar arasinda hizla gecis yapmanizi saglar.',
          'Alt arac cubugundaki yer imi simgesiyle onemli sayfalari isaretleyebilir, navigasyon cekmecesindeki Sayfalar sekmesinden kucuk onizlemelerle (Thumbnails) istediginiz sayfaya aninda atlayabilirsiniz.',
        ],
        bullets: [
          'Anlik eslesme sayaci ve aktif sonuc odaklama',
          'Gercek PDF Icındekiler (Outline) agaci destegi',
          'Gorsel sayfa onizleme izgarasi ve kaydirma cubugu',
          'Kaldiginiz sayfayi otomatik hatirlama ve ilerleme yuzdesi',
        ],
      },
      {
        chapterTitle: 'Kutuphane, Klasorler ve Sifreli PDF Destegi',
        subtitle: 'Tum dokumanlariniz guvende, duzenli ve elinizin altinda',
        badge: 'Bolum 5 - Kutuphane',
        accentRgb: [1.0, 0.420, 0.208],
        paragraphs: [
          'Lumina PDF kutuphanesi; Is, Okul, Kitaplar gibi kendi klasorlerinizi olusturmaniza, belgeleri favorilere eklemenize ve son okunanlara hizla donmenize olanak tanir. Kart ve Liste gorunumleri arasinda tek dokunusla gecis yapabilirsiniz.',
          'Parola korumali (sifreli) PDF belgelerini actiginizda Lumina PDF otomatik olarak guvenli sifre giris ekranini sunar ve dogru parola girildiginde belgenin kilidini aninda acar.',
        ],
        bullets: [
          'iOS Dosyalar ve iCloud Drive uzerinden coklu PDF ice aktarma',
          'Ozel renk ve ikonlarla sinirsiz klasor olusturma',
          'Parola korumali PDF belgeleri icin dahili kilit acma ekrani',
          'iOS Quick Look onizleme ve Paylasim Menusu entegrasyonu',
        ],
        callout: {
          title: 'Kendi PDF Dosyanizi Ekleyin',
          body: 'Kutuphane ekranina donun ve sag ustteki "+" butonuna dokunarak iPhone Dosyalar uygulamanizdaki herhangi bir PDF belgesini hemen ice aktarin.',
        },
      },
    ],
  };

  const iosDesignDoc: SampleDocDef = {
    title: 'iOS Tasarım ve Mimari Rehberi',
    author: 'Lumina Studio',
    pages: [
      {
        chapterTitle: 'Insan Arayuzu Ilkeleri (iOS HIG)',
        subtitle: 'Netlik, saygi ve derinlik odakli mobil uygulama tasarimi',
        badge: 'iOS Tasarim - 01',
        accentRgb: [0.114, 0.208, 0.341],
        paragraphs: [
          'Harika bir iOS uygulamasi kullanicinin icerigini on plana cikarir ve arayuz elemanlarini geri planda tutar. Yari saydam bulaniklik (blur) efektleri, icerigin arka planda akmaya devam ettigi hissini vererek mekan algisini guclendirir.',
          'Dokunmatik hedefler en az 44x44 puan boyutunda planlanmali, kritik aksiyonlarda hafif Taptic Engine titresimleri (Haptics) ile fiziksel geri bildirim saglanmalidir.',
        ],
        bullets: [
          'Netlik: Her metin boyutunda yuksek okunabilirlik ve keskin ikonografi',
          'Derinlik: Katmanli sayfalar, yumusak golgeler ve akici gecisler',
          'Guvenli Alanlar: Dynamic Island ve Home Indicator uyumu',
        ],
      },
      {
        chapterTitle: 'Mobil Performans ve Bellek Yonetimi',
        subtitle: 'Buyuk PDF dokumanlarinda 60 FPS akicilik stratejileri',
        badge: 'iOS Mimari - 02',
        accentRgb: [0.424, 0.361, 0.906],
        paragraphs: [
          'Yuzlerce sayfalik yuksek cozunurluklu PDF dosyalarini tek seferde bellege yuklemek mobil cihazlarda takilmalara yol acabilir. Akilli sayfa sanallastirma (lazy rendering), yalnizca gorunur sayfalari ve yakin komsularini yuksek DPI ile isler.',
          'Yakinlastirma (pinch-to-zoom) sirasinda anlik CSS olcekleme uygulanip hareket bittiginde canvas yuksek cozunurlukte yeniden cizildiginde hem 60 FPS akicilik hem de kristal netliginde tipografi elde edilir.',
        ],
        bullets: [
          'IntersectionObserver ile akilli gorunurluk bazli sayfa isleme',
          'Parcali (chunked) veri aktarimi ile buyuk dosya kararligi',
          'Normalleştirilmis (0..1) koordinatlarla olcekten bagimsiz cizimler',
        ],
      },
      {
        chapterTitle: 'Tipografi ve Renk Kontrasti',
        subtitle: 'Gunduz ve gece kosullarinda kusursuz okunabilirlik',
        badge: 'iOS Tasarim - 03',
        accentRgb: [0.176, 0.204, 0.212],
        paragraphs: [
          'WCAG AA ve AAA kontrast standartlari, uzun sureli dijital okumalarda goz sagligini korumanin temelidir. OLED ekranli iPhone modellerinde gercek siyaha yakin koyu arka planlar hem kontrast saglar hem de pil omrunu uzatir.',
          'Sepya tonlari mavi isik algisini yumusatarak aksam okumalari icin dogal bir kagit deneyimi olusturur.',
        ],
        callout: {
          title: 'Okuma Konforu Onerisi',
          body: 'Uzun belgelerde Kitap Gorunumu + Sepya temasini birlestirerek fiziksel bir kitap okuma hissine cok yakin bir deneyim elde edebilirsiniz.',
        },
      },
    ],
  };

  return [
    {
      fileName: 'Lumina_PDF_Kullanim_Kilavuzu.pdf',
      title: 'Lumina PDF Kullanım Kılavuzu',
      pageCount: guideDoc.pages.length,
      coverColor: '#0A84FF',
      coverAccent: '#5AC8FA',
      content: buildPdfBinary(guideDoc),
    },
    {
      fileName: 'iOS_Tasarim_ve_Mimari_Rehberi.pdf',
      title: 'iOS Tasarım ve Mimari Rehberi',
      pageCount: iosDesignDoc.pages.length,
      coverColor: '#1D3557',
      coverAccent: '#457B9D',
      content: buildPdfBinary(iosDesignDoc),
    },
  ];
}
