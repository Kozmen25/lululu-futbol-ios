/**
 * Bildirim sesleri (1.0.6): ezan dışındaki 30 sesin tamamı Mihrab için kodla
 * üretildi (tools/sesler/synth.py, yap.py); hazır kayıt yok, telif yok.
 * Çan, org, koro gibi başka dinleri çağrıştıran ses kullanılmadı.
 * iOS bildirim sesi en fazla 30 sn olabilir; hepsi 2–10 sn.
 */
export type NotificationSoundId =
  | 'ney_taksim' | 'ney_nefes' | 'kanun_hicaz' | 'kanun_rast' | 'ud_ussak' | 'ud_nihavend' | 'tanbur_segah' | 'baglama' | 'kemence_huzzam' | 'santur' | 'kudum' | 'def' | 'bendir' | 'darbuka' | 'tesbih' | 'tesbih_cekme' | 'su_damlasi' | 'dere' | 'yagmur' | 'kus' | 'ruzgar' | 'dalga' | 'gece' | 'seher' | 'ahsap' | 'ahsap_ezgi' | 'dokunus' | 'yukselen' | 'nabiz' | 'cift_ton';

export type SoundChoice = NotificationSoundId | 'varsayilan' | 'sessiz';
/** Vakit girince çalacak ses: ezan ya da seçilebilen seslerden biri. */
export type AtTimeSoundChoice = 'ezan' | SoundChoice;

export type SoundGroup = 'Ezan' | 'Enstrüman' | 'Vurmalı' | 'Tesbih' | 'Doğa' | 'Sade';

export interface SoundInfo {
  id: NotificationSoundId | 'ezan';
  label: string;
  group: SoundGroup;
  hint: string;
  file: string;
  source: number;
}

export const NOTIFICATION_SOUNDS: SoundInfo[] = [
  { id: 'ney_taksim', label: 'Ney Taksim', group: 'Enstrüman', hint: 'Pes, uzun, Hicaz', file: 'ney_taksim.wav', source: require('../../assets/sounds/ney_taksim.wav') },
  { id: 'ney_nefes', label: 'Ney Nefes', group: 'Enstrüman', hint: 'Kısa ve tiz', file: 'ney_nefes.wav', source: require('../../assets/sounds/ney_nefes.wav') },
  { id: 'kanun_hicaz', label: 'Kanun Hicaz', group: 'Enstrüman', hint: 'Parlak arpej, tremolo', file: 'kanun_hicaz.wav', source: require('../../assets/sounds/kanun_hicaz.wav') },
  { id: 'kanun_rast', label: 'Kanun Rast', group: 'Enstrüman', hint: 'Yükselen dizi', file: 'kanun_rast.wav', source: require('../../assets/sounds/kanun_rast.wav') },
  { id: 'ud_ussak', label: 'Ud Uşşak', group: 'Enstrüman', hint: 'Sıcak, yumuşak', file: 'ud_ussak.wav', source: require('../../assets/sounds/ud_ussak.wav') },
  { id: 'ud_nihavend', label: 'Ud Nihavend', group: 'Enstrüman', hint: 'Ağır, duygulu', file: 'ud_nihavend.wav', source: require('../../assets/sounds/ud_nihavend.wav') },
  { id: 'tanbur_segah', label: 'Tanbur Segâh', group: 'Enstrüman', hint: 'Uzun tınlayan', file: 'tanbur_segah.wav', source: require('../../assets/sounds/tanbur_segah.wav') },
  { id: 'baglama', label: 'Bağlama', group: 'Enstrüman', hint: 'Hızlı tezene', file: 'baglama.wav', source: require('../../assets/sounds/baglama.wav') },
  { id: 'kemence_huzzam', label: 'Kemençe Hüzzam', group: 'Enstrüman', hint: 'Yaylı, içli', file: 'kemence_huzzam.wav', source: require('../../assets/sounds/kemence_huzzam.wav') },
  { id: 'santur', label: 'Santur', group: 'Enstrüman', hint: 'Çift telli, hızlı', file: 'santur.wav', source: require('../../assets/sounds/santur.wav') },
  { id: 'kudum', label: 'Kudüm', group: 'Vurmalı', hint: 'Tek-düm usulü', file: 'kudum.wav', source: require('../../assets/sounds/kudum.wav') },
  { id: 'def', label: 'Def', group: 'Vurmalı', hint: 'Zilli çerçeve', file: 'def.wav', source: require('../../assets/sounds/def.wav') },
  { id: 'bendir', label: 'Bendir', group: 'Vurmalı', hint: 'Derin vuruş', file: 'bendir.wav', source: require('../../assets/sounds/bendir.wav') },
  { id: 'darbuka', label: 'Darbuka', group: 'Vurmalı', hint: 'Düm-tek ritmi', file: 'darbuka.wav', source: require('../../assets/sounds/darbuka.wav') },
  { id: 'tesbih', label: 'Tesbih', group: 'Tesbih', hint: 'Tane tane', file: 'tesbih.wav', source: require('../../assets/sounds/tesbih.wav') },
  { id: 'tesbih_cekme', label: 'Tesbih Çekme', group: 'Tesbih', hint: 'Hızlanan taneler', file: 'tesbih_cekme.wav', source: require('../../assets/sounds/tesbih_cekme.wav') },
  { id: 'su_damlasi', label: 'Su Damlası', group: 'Doğa', hint: 'Berrak damlalar', file: 'su_damlasi.wav', source: require('../../assets/sounds/su_damlasi.wav') },
  { id: 'dere', label: 'Dere', group: 'Doğa', hint: 'Akan su', file: 'dere.wav', source: require('../../assets/sounds/dere.wav') },
  { id: 'yagmur', label: 'Yağmur', group: 'Doğa', hint: 'Hafif yağmur', file: 'yagmur.wav', source: require('../../assets/sounds/yagmur.wav') },
  { id: 'kus', label: 'Kuş Cıvıltısı', group: 'Doğa', hint: 'Sabah kuşları', file: 'kus.wav', source: require('../../assets/sounds/kus.wav') },
  { id: 'ruzgar', label: 'Rüzgâr', group: 'Doğa', hint: 'Esinti', file: 'ruzgar.wav', source: require('../../assets/sounds/ruzgar.wav') },
  { id: 'dalga', label: 'Dalga', group: 'Doğa', hint: 'Kıyıya vuran deniz', file: 'dalga.wav', source: require('../../assets/sounds/dalga.wav') },
  { id: 'gece', label: 'Gece', group: 'Doğa', hint: 'Cırcır böcekleri', file: 'gece.wav', source: require('../../assets/sounds/gece.wav') },
  { id: 'seher', label: 'Seher', group: 'Doğa', hint: 'Rüzgârda uzak ney', file: 'seher.wav', source: require('../../assets/sounds/seher.wav') },
  { id: 'ahsap', label: 'Ahşap Tık', group: 'Sade', hint: 'Tahta vuruş', file: 'ahsap.wav', source: require('../../assets/sounds/ahsap.wav') },
  { id: 'ahsap_ezgi', label: 'Ahşap Ezgi', group: 'Sade', hint: 'Tahta tuşlu ezgi', file: 'ahsap_ezgi.wav', source: require('../../assets/sounds/ahsap_ezgi.wav') },
  { id: 'dokunus', label: 'Yumuşak Dokunuş', group: 'Sade', hint: 'Kısa ve sessizce', file: 'dokunus.wav', source: require('../../assets/sounds/dokunus.wav') },
  { id: 'yukselen', label: 'Yükselen Nefes', group: 'Sade', hint: 'Yavaşça yükselir', file: 'yukselen.wav', source: require('../../assets/sounds/yukselen.wav') },
  { id: 'nabiz', label: 'Nabız', group: 'Sade', hint: 'Yumuşak atış', file: 'nabiz.wav', source: require('../../assets/sounds/nabiz.wav') },
  { id: 'cift_ton', label: 'Çift Ton', group: 'Sade', hint: 'İki kısa ton', file: 'cift_ton.wav', source: require('../../assets/sounds/cift_ton.wav') },
];

/**
 * Ezan kaydı: Ayasofya Camii, segâh makamında akşam ezanı. Kaydı uygulama
 * sahibi (Ömer) sağladı. Bildirim için ilk iki tekbir (yaklaşık 20 sn,
 * doğal duraklamada biter) kesildi; iOS sınırı 30 sn.
 * Ezan sesi YALNIZCA vakit girdiğinde çalar; hatırlatmada asla kullanılmaz.
 */
export const EZAN: SoundInfo | null = {
  id: 'ezan',
  label: 'Ezan',
  group: 'Ezan',
  hint: 'Ayasofya, segâh makamı (ilk iki tekbir)',
  file: 'ezan.wav',
  source: require('../../assets/sounds/ezan.wav'),
};

/** Sessiz seçenek: sessiz bir dosya çalınır, böylece iPhone titreşimi yine çalışır. */
export const SILENT_FILE = 'sessiz.wav';

export const DEFAULT_REMINDER_SOUND: NotificationSoundId = 'kanun_hicaz';
/** Ezan kapalıyken vakit girince çalan ses */
export const EZAN_FALLBACK: NotificationSoundId = 'ney_taksim';
export const DEFAULT_AT_TIME_SOUND: AtTimeSoundChoice = EZAN ? 'ezan' : EZAN_FALLBACK;

export function soundInfo(id: string): SoundInfo | undefined {
  if (id === 'ezan') return EZAN ?? undefined;
  return NOTIFICATION_SOUNDS.find((s) => s.id === id);
}

export function isValidSoundChoice(v: any): v is SoundChoice {
  return v === 'varsayilan' || v === 'sessiz' || NOTIFICATION_SOUNDS.some((s) => s.id === v);
}

export function isValidAtTimeChoice(v: any): v is AtTimeSoundChoice {
  return (v === 'ezan' && !!EZAN) || isValidSoundChoice(v);
}
