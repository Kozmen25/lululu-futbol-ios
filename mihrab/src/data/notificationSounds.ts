/**
 * Bildirim sesleri. Ney sesleri ve tesbih sesi Mihrab için kodla üretildi
 * (tools/sesler/ney.py, yap.py); hazır bir kayıt kullanılmadı, telif yok.
 * iOS bildirim sesi en fazla 30 sn olabilir; hepsi 7–13 sn.
 */
export type NotificationSoundId =
  | 'ney_hicaz'
  | 'ney_ussak'
  | 'ney_rast'
  | 'ney_huseyni'
  | 'ney_nihavend'
  | 'ney_kurdi'
  | 'ney_saba'
  | 'ney_segah'
  | 'ney_isonlu'
  | 'tesbih';

export type SoundChoice = NotificationSoundId | 'varsayilan' | 'sessiz';
/** Vakit girince çalacak ses: ezan ya da seçilebilen seslerden biri. */
export type AtTimeSoundChoice = 'ezan' | SoundChoice;

export interface SoundInfo {
  id: NotificationSoundId | 'ezan';
  label: string;
  hint: string;
  file: string;
  source: number;
}

export const NOTIFICATION_SOUNDS: SoundInfo[] = [
  { id: 'ney_hicaz', label: 'Hicaz Ney', hint: 'Hüzünlü, uhrevi', file: 'ney_hicaz.wav', source: require('../../assets/sounds/ney_hicaz.wav') },
  { id: 'ney_ussak', label: 'Uşşak Ney', hint: 'Sakin, içten', file: 'ney_ussak.wav', source: require('../../assets/sounds/ney_ussak.wav') },
  { id: 'ney_rast', label: 'Rast Ney', hint: 'Huzurlu, aydınlık', file: 'ney_rast.wav', source: require('../../assets/sounds/ney_rast.wav') },
  { id: 'ney_huseyni', label: 'Hüseyni Ney', hint: 'Derin, yumuşak', file: 'ney_huseyni.wav', source: require('../../assets/sounds/ney_huseyni.wav') },
  { id: 'ney_nihavend', label: 'Nihavend Ney', hint: 'Duygulu', file: 'ney_nihavend.wav', source: require('../../assets/sounds/ney_nihavend.wav') },
  { id: 'ney_kurdi', label: 'Kürdi Ney', hint: 'Yalın, sade', file: 'ney_kurdi.wav', source: require('../../assets/sounds/ney_kurdi.wav') },
  { id: 'ney_saba', label: 'Saba Ney', hint: 'Seher vakti gibi', file: 'ney_saba.wav', source: require('../../assets/sounds/ney_saba.wav') },
  { id: 'ney_segah', label: 'Segâh Ney', hint: 'Tekke havası', file: 'ney_segah.wav', source: require('../../assets/sounds/ney_segah.wav') },
  { id: 'ney_isonlu', label: 'Hû Nefesi', hint: 'İsonlu, uzun ney', file: 'ney_isonlu.wav', source: require('../../assets/sounds/ney_isonlu.wav') },
  { id: 'tesbih', label: 'Tesbih', hint: 'Tesbih taneleri', file: 'tesbih.wav', source: require('../../assets/sounds/tesbih.wav') },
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
  hint: 'Ayasofya, segâh makamı (ilk iki tekbir)',
  file: 'ezan.wav',
  source: require('../../assets/sounds/ezan.wav'),
};

/** Sessiz seçenek: sessiz bir dosya çalınır, böylece iPhone titreşimi yine çalışır. */
export const SILENT_FILE = 'sessiz.wav';

export const DEFAULT_REMINDER_SOUND: NotificationSoundId = 'ney_hicaz';
export const DEFAULT_AT_TIME_SOUND: AtTimeSoundChoice = EZAN ? 'ezan' : 'ney_isonlu';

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
