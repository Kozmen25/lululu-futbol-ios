export interface City {
  id: string;
  plate?: string;
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  /** GPS ile bulunduysa konumun alındığı an (ms) */
  fixedAt?: number;
}

export const CITIES: City[] = [
  { id: '34', plate: '34', name: 'İstanbul', country: 'Türkiye', latitude: 41.0082, longitude: 28.9784 },
  { id: '34-pen', plate: '34', name: 'İstanbul / Pendik', country: 'Türkiye', latitude: 40.8794, longitude: 29.2581 },
  { id: '34-kad', plate: '34', name: 'İstanbul / Kadıköy', country: 'Türkiye', latitude: 40.9909, longitude: 29.0293 },
  { id: '34-usk', plate: '34', name: 'İstanbul / Üsküdar', country: 'Türkiye', latitude: 41.0234, longitude: 29.0152 },
  { id: '34-fat', plate: '34', name: 'İstanbul / Fatih', country: 'Türkiye', latitude: 41.0186, longitude: 28.9398 },
  { id: '34-bes', plate: '34', name: 'İstanbul / Beşiktaş', country: 'Türkiye', latitude: 41.0422, longitude: 29.0083 },
  { id: '34-bas', plate: '34', name: 'İstanbul / Başakşehir', country: 'Türkiye', latitude: 41.0932, longitude: 28.802 },
  { id: '34-umr', plate: '34', name: 'İstanbul / Ümraniye', country: 'Türkiye', latitude: 41.0167, longitude: 29.1167 },
  { id: '34-bey', plate: '34', name: 'İstanbul / Beylikdüzü', country: 'Türkiye', latitude: 41.001, longitude: 28.641 },
  { id: '06', plate: '06', name: 'Ankara', country: 'Türkiye', latitude: 39.9334, longitude: 32.8597 },
  { id: '06-can', plate: '06', name: 'Ankara / Çankaya', country: 'Türkiye', latitude: 39.9032, longitude: 32.8597 },
  { id: '06-kec', plate: '06', name: 'Ankara / Keçiören', country: 'Türkiye', latitude: 39.9985, longitude: 32.8632 },
  { id: '06-yen', plate: '06', name: 'Ankara / Yenimahalle', country: 'Türkiye', latitude: 39.9708, longitude: 32.8117 },
  { id: '35', plate: '35', name: 'İzmir', country: 'Türkiye', latitude: 38.4237, longitude: 27.1428 },
  { id: '35-kar', plate: '35', name: 'İzmir / Karşıyaka', country: 'Türkiye', latitude: 38.4602, longitude: 27.1102 },
  { id: '35-bor', plate: '35', name: 'İzmir / Bornova', country: 'Türkiye', latitude: 38.4697, longitude: 27.2138 },
  { id: '16', plate: '16', name: 'Bursa', country: 'Türkiye', latitude: 40.1885, longitude: 29.061 },
  { id: '16-nil', plate: '16', name: 'Bursa / Nilüfer', country: 'Türkiye', latitude: 40.2108, longitude: 28.9439 },
  { id: '16-osm', plate: '16', name: 'Bursa / Osmangazi', country: 'Türkiye', latitude: 40.195, longitude: 29.06 },
  { id: '07', plate: '07', name: 'Antalya', country: 'Türkiye', latitude: 36.8969, longitude: 30.7133 },
  { id: '42', plate: '42', name: 'Konya', country: 'Türkiye', latitude: 37.8746, longitude: 32.4932 },
  { id: '01', plate: '01', name: 'Adana', country: 'Türkiye', latitude: 37.0, longitude: 35.3213 },
  { id: '02', plate: '02', name: 'Adıyaman', country: 'Türkiye', latitude: 37.7648, longitude: 38.2786 },
  { id: '03', plate: '03', name: 'Afyonkarahisar', country: 'Türkiye', latitude: 38.7507, longitude: 30.5567 },
  { id: '04', plate: '04', name: 'Ağrı', country: 'Türkiye', latitude: 39.7191, longitude: 43.0503 },
  { id: '05', plate: '05', name: 'Amasya', country: 'Türkiye', latitude: 40.6499, longitude: 35.8353 },
  { id: '08', plate: '08', name: 'Artvin', country: 'Türkiye', latitude: 41.1828, longitude: 41.8183 },
  { id: '09', plate: '09', name: 'Aydın', country: 'Türkiye', latitude: 37.856, longitude: 27.8416 },
  { id: '10', plate: '10', name: 'Balıkesir', country: 'Türkiye', latitude: 39.6484, longitude: 27.8826 },
  { id: '11', plate: '11', name: 'Bilecik', country: 'Türkiye', latitude: 40.1451, longitude: 29.9799 },
  { id: '12', plate: '12', name: 'Bingöl', country: 'Türkiye', latitude: 38.8855, longitude: 40.4966 },
  { id: '13', plate: '13', name: 'Bitlis', country: 'Türkiye', latitude: 38.4006, longitude: 42.1095 },
  { id: '14', plate: '14', name: 'Bolu', country: 'Türkiye', latitude: 40.7392, longitude: 31.6089 },
  { id: '15', plate: '15', name: 'Burdur', country: 'Türkiye', latitude: 37.7204, longitude: 30.2908 },
  { id: '17', plate: '17', name: 'Çanakkale', country: 'Türkiye', latitude: 40.1553, longitude: 26.4142 },
  { id: '18', plate: '18', name: 'Çankırı', country: 'Türkiye', latitude: 40.6013, longitude: 33.6134 },
  { id: '19', plate: '19', name: 'Çorum', country: 'Türkiye', latitude: 40.5506, longitude: 34.9556 },
  { id: '20', plate: '20', name: 'Denizli', country: 'Türkiye', latitude: 37.7765, longitude: 29.0864 },
  { id: '21', plate: '21', name: 'Diyarbakır', country: 'Türkiye', latitude: 37.9144, longitude: 40.2306 },
  { id: '22', plate: '22', name: 'Edirne', country: 'Türkiye', latitude: 41.6771, longitude: 26.5557 },
  { id: '23', plate: '23', name: 'Elazığ', country: 'Türkiye', latitude: 38.681, longitude: 39.2264 },
  { id: '24', plate: '24', name: 'Erzincan', country: 'Türkiye', latitude: 39.75, longitude: 39.5 },
  { id: '25', plate: '25', name: 'Erzurum', country: 'Türkiye', latitude: 39.9043, longitude: 41.2679 },
  { id: '26', plate: '26', name: 'Eskişehir', country: 'Türkiye', latitude: 39.7767, longitude: 30.5206 },
  { id: '27', plate: '27', name: 'Gaziantep', country: 'Türkiye', latitude: 37.0662, longitude: 37.3833 },
  { id: '28', plate: '28', name: 'Giresun', country: 'Türkiye', latitude: 40.9128, longitude: 38.3895 },
  { id: '29', plate: '29', name: 'Gümüşhane', country: 'Türkiye', latitude: 40.4603, longitude: 39.4814 },
  { id: '30', plate: '30', name: 'Hakkâri', country: 'Türkiye', latitude: 37.5833, longitude: 43.7333 },
  { id: '31', plate: '31', name: 'Hatay', country: 'Türkiye', latitude: 36.2023, longitude: 36.1613 },
  { id: '32', plate: '32', name: 'Isparta', country: 'Türkiye', latitude: 37.7648, longitude: 30.5566 },
  { id: '33', plate: '33', name: 'Mersin', country: 'Türkiye', latitude: 36.8121, longitude: 34.6415 },
  { id: '36', plate: '36', name: 'Kars', country: 'Türkiye', latitude: 40.6013, longitude: 43.0975 },
  { id: '37', plate: '37', name: 'Kastamonu', country: 'Türkiye', latitude: 41.3887, longitude: 33.7827 },
  { id: '38', plate: '38', name: 'Kayseri', country: 'Türkiye', latitude: 38.7312, longitude: 35.4787 },
  { id: '39', plate: '39', name: 'Kırklareli', country: 'Türkiye', latitude: 41.7333, longitude: 27.2167 },
  { id: '40', plate: '40', name: 'Kırşehir', country: 'Türkiye', latitude: 39.1425, longitude: 34.1709 },
  { id: '41', plate: '41', name: 'Kocaeli', country: 'Türkiye', latitude: 40.8533, longitude: 29.8815 },
  { id: '43', plate: '43', name: 'Kütahya', country: 'Türkiye', latitude: 39.4167, longitude: 29.9833 },
  { id: '44', plate: '44', name: 'Malatya', country: 'Türkiye', latitude: 38.3552, longitude: 38.3095 },
  { id: '45', plate: '45', name: 'Manisa', country: 'Türkiye', latitude: 38.6191, longitude: 27.4289 },
  { id: '46', plate: '46', name: 'Kahramanmaraş', country: 'Türkiye', latitude: 37.5858, longitude: 36.9371 },
  { id: '47', plate: '47', name: 'Mardin', country: 'Türkiye', latitude: 37.3212, longitude: 40.7245 },
  { id: '48', plate: '48', name: 'Muğla', country: 'Türkiye', latitude: 37.2153, longitude: 28.3636 },
  { id: '49', plate: '49', name: 'Muş', country: 'Türkiye', latitude: 38.7432, longitude: 41.5064 },
  { id: '50', plate: '50', name: 'Nevşehir', country: 'Türkiye', latitude: 38.6244, longitude: 34.7239 },
  { id: '51', plate: '51', name: 'Niğde', country: 'Türkiye', latitude: 37.9667, longitude: 34.6833 },
  { id: '52', plate: '52', name: 'Ordu', country: 'Türkiye', latitude: 40.9839, longitude: 37.8764 },
  { id: '53', plate: '53', name: 'Rize', country: 'Türkiye', latitude: 41.0201, longitude: 40.5234 },
  { id: '54', plate: '54', name: 'Sakarya', country: 'Türkiye', latitude: 40.7569, longitude: 30.3783 },
  { id: '55', plate: '55', name: 'Samsun', country: 'Türkiye', latitude: 41.2867, longitude: 36.33 },
  { id: '56', plate: '56', name: 'Siirt', country: 'Türkiye', latitude: 37.9333, longitude: 41.95 },
  { id: '57', plate: '57', name: 'Sinop', country: 'Türkiye', latitude: 42.0231, longitude: 35.1531 },
  { id: '58', plate: '58', name: 'Sivas', country: 'Türkiye', latitude: 39.7477, longitude: 37.0179 },
  { id: '59', plate: '59', name: 'Tekirdağ', country: 'Türkiye', latitude: 40.9833, longitude: 27.5167 },
  { id: '60', plate: '60', name: 'Tokat', country: 'Türkiye', latitude: 40.3167, longitude: 36.55 },
  { id: '61', plate: '61', name: 'Trabzon', country: 'Türkiye', latitude: 41.0015, longitude: 39.7178 },
  { id: '62', plate: '62', name: 'Tunceli', country: 'Türkiye', latitude: 39.1079, longitude: 39.5401 },
  { id: '63', plate: '63', name: 'Şanlıurfa', country: 'Türkiye', latitude: 37.1591, longitude: 38.7969 },
  { id: '64', plate: '64', name: 'Uşak', country: 'Türkiye', latitude: 38.6823, longitude: 29.4082 },
  { id: '65', plate: '65', name: 'Van', country: 'Türkiye', latitude: 38.4891, longitude: 43.4089 },
  { id: '66', plate: '66', name: 'Yozgat', country: 'Türkiye', latitude: 39.8181, longitude: 34.8147 },
  { id: '67', plate: '67', name: 'Zonguldak', country: 'Türkiye', latitude: 41.4564, longitude: 31.7987 },
  { id: '68', plate: '68', name: 'Aksaray', country: 'Türkiye', latitude: 38.3687, longitude: 34.037 },
  { id: '69', plate: '69', name: 'Bayburt', country: 'Türkiye', latitude: 40.2552, longitude: 40.2249 },
  { id: '70', plate: '70', name: 'Karaman', country: 'Türkiye', latitude: 37.1759, longitude: 33.2287 },
  { id: '71', plate: '71', name: 'Kırıkkale', country: 'Türkiye', latitude: 39.8468, longitude: 33.5153 },
  { id: '72', plate: '72', name: 'Batman', country: 'Türkiye', latitude: 37.8812, longitude: 41.1351 },
  { id: '73', plate: '73', name: 'Şırnak', country: 'Türkiye', latitude: 37.5164, longitude: 42.4611 },
  { id: '74', plate: '74', name: 'Bartın', country: 'Türkiye', latitude: 41.6344, longitude: 32.3375 },
  { id: '75', plate: '75', name: 'Ardahan', country: 'Türkiye', latitude: 41.1105, longitude: 42.7022 },
  { id: '76', plate: '76', name: 'Iğdır', country: 'Türkiye', latitude: 39.9167, longitude: 44.0333 },
  { id: '77', plate: '77', name: 'Yalova', country: 'Türkiye', latitude: 40.65, longitude: 29.2667 },
  { id: '78', plate: '78', name: 'Karabük', country: 'Türkiye', latitude: 41.2061, longitude: 32.6204 },
  { id: '79', plate: '79', name: 'Kilis', country: 'Türkiye', latitude: 36.7184, longitude: 37.1212 },
  { id: '80', plate: '80', name: 'Osmaniye', country: 'Türkiye', latitude: 37.0742, longitude: 36.2478 },
  { id: '81', plate: '81', name: 'Düzce', country: 'Türkiye', latitude: 40.8438, longitude: 31.1565 },
  { id: 'mk', name: 'Mekke', country: 'Suudi Arabistan', latitude: 21.4225, longitude: 39.8262 },
  { id: 'md', name: 'Medine', country: 'Suudi Arabistan', latitude: 24.4672, longitude: 39.6111 },
  { id: 'de-ber', name: 'Berlin', country: 'Almanya', latitude: 52.52, longitude: 13.405 },
  { id: 'gb-lon', name: 'Londra', country: 'Birleşik Krallık', latitude: 51.5072, longitude: -0.1276 },
  { id: 'nl-ams', name: 'Amsterdam', country: 'Hollanda', latitude: 52.3676, longitude: 4.9041 },
  { id: 'at-vie', name: 'Viyana', country: 'Avusturya', latitude: 48.2082, longitude: 16.3738 },
  { id: 'fr-par', name: 'Paris', country: 'Fransa', latitude: 48.8566, longitude: 2.3522 },
];

export const DEFAULT_CITY = CITIES[0]; // İstanbul

export function normalizeTurkish(text: string): string {
  return text
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/Ğ/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'u')
    .replace(/ü/g, 'u')
    .replace(/Ş/g, 's')
    .replace(/ş/g, 's')
    .replace(/Ö/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .replace(/Â/g, 'a')
    .replace(/â/g, 'a')
    .toLowerCase()
    .trim();
}
