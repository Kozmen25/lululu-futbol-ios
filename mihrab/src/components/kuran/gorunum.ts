import { useEffect, useState } from 'react';
import { useFonts } from 'expo-font';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Kur'an yazısı: Scheherazade New (SIL Open Font License 1.1) */
export const KURAN_FONT = 'ScheherazadeNew';
export const useKuranFontu = (): boolean =>
  useFonts({ [KURAN_FONT]: require('../../../assets/fonts/ScheherazadeNew-Regular.ttf') })[0];

export type Kagit = 'krem' | 'gece';
export type OkumaModu = 'arapca' | 'meal';

export interface YerImi {
  sure: number;
  ayet: number;
}

export interface KuranAyarlari {
  sonSayfa: number | null;
  sonSure: number | null;
  mod: OkumaModu;
  olcek: number;
  tecvid: boolean;
  kagit: Kagit;
  yerImleri: YerImi[];
}

const ANAHTAR = '@mihrab/kuran_v1';
export const OLCEK_MIN = 0.8;
export const OLCEK_MAX = 1.7;
const VARSAYILAN: KuranAyarlari = {
  sonSayfa: null, sonSure: null, mod: 'arapca', olcek: 1, tecvid: true, kagit: 'krem', yerImleri: [],
};

let bellek: KuranAyarlari | null = null;
const dinleyenler = new Set<(a: KuranAyarlari) => void>();

export function kuranAyariDegistir(degis: (a: KuranAyarlari) => Partial<KuranAyarlari>) {
  const onceki = bellek ?? VARSAYILAN;
  bellek = { ...onceki, ...degis(onceki) };
  dinleyenler.forEach((d) => d(bellek!));
  AsyncStorage.setItem(ANAHTAR, JSON.stringify(bellek)).catch(() => {});
}

/** Okuma ayarları, kalınan sayfa ve yer imleri (yalnızca cihazda saklanır) */
export function useKuranAyarlari(): { ayar: KuranAyarlari; hazir: boolean } {
  const [ayar, setAyar] = useState<KuranAyarlari>(bellek ?? VARSAYILAN);
  const [hazir, setHazir] = useState(bellek !== null);
  useEffect(() => {
    dinleyenler.add(setAyar);
    if (!bellek) {
      AsyncStorage.getItem(ANAHTAR)
        .then((v) => {
          if (!bellek) bellek = { ...VARSAYILAN, ...(v ? JSON.parse(v) : {}) };
        })
        .catch(() => { bellek = bellek ?? VARSAYILAN; })
        .finally(() => { setAyar(bellek!); setHazir(true); });
    }
    return () => { dinleyenler.delete(setAyar); };
  }, []);
  return { ayar, hazir };
}

export const yerImiVar = (l: YerImi[], sure: number, ayet: number) =>
  l.some((y) => y.sure === sure && y.ayet === ayet);

export interface KagitRengi {
  doku: number;
  zemin: string;
  murekkep: string;
  meal: string;
  soluk: string;
  altin: string;
  cizgi: string;
  kenar: string[];
  golge: string;
  serit: string;
  seritYazi: string;
  secim: string;
  durak: string;
  koyu: boolean;
}

export const KAGITLAR: Record<Kagit, KagitRengi> = {
  krem: {
    doku: require('../../../assets/kuran-kagit/krem.jpg'),
    zemin: '#F7EDD5', murekkep: '#1E1710', meal: '#3B3022', soluk: '#86745A', altin: '#9C6F1E', cizgi: '#C7A45C',
    kenar: ['#E9DAB6', '#D9C594', '#EADCBA', '#CDB682'], golge: '74,48,12',
    serit: '#1B3264', seritYazi: '#F3DDA4', secim: 'rgba(201,158,66,0.28)', durak: '#9B3B2E', koyu: false,
  },
  gece: {
    doku: require('../../../assets/kuran-kagit/gece.jpg'),
    zemin: '#111E42', murekkep: '#F6EBD3', meal: '#D9DCE8', soluk: '#98A2C0', altin: '#E2C27A', cizgi: '#8D7742',
    kenar: ['#1A2A57', '#0D1835', '#20315F', '#0B142E'], golge: '0,0,0',
    serit: '#1F3570', seritYazi: '#F0D692', secim: 'rgba(226,194,122,0.22)', durak: '#F0A58F', koyu: true,
  },
};
