import { uzDisplay } from '@/i18n/uzScript';

/** Jurisdictions available in the top-bar country selector. */
export interface Country {
  code: string; // ISO 3166-1 alpha-2 (drives the flag image)
  name: string;
  nameEn: string;
  /** Russian genitive ("по праву Великобритании") for law-context phrases. */
  nameGen: string;
  law: string;
  /** Название на остальных языках интерфейса (uz — латиницей; кириллицу
   *  строит uzDisplay). Без записи — английское. */
  names: { uz: string; kk: string; de: string; ar: string };
}

/** Country display name in the interface language. */
export function countryName(c: Country, lang: string): string {
  if (lang === 'ru') return c.name;
  if (lang === 'uz') return uzDisplay(c.names.uz);
  if (lang === 'kk' || lang === 'de' || lang === 'ar') return c.names[lang];
  return c.nameEn;
}

export const COUNTRIES: Country[] = [
  { code: 'US', name: 'США', nameEn: 'United States', nameGen: 'США', law: 'US law', names: { uz: "AQSH", kk: "АҚШ", de: "USA", ar: "الولايات المتحدة" } },
  { code: 'GB', name: 'Великобритания', nameEn: 'United Kingdom', nameGen: 'Великобритании', law: 'UK law', names: { uz: "Buyuk Britaniya", kk: "Ұлыбритания", de: "Vereinigtes Königreich", ar: "المملكة المتحدة" } },
  { code: 'DE', name: 'Германия', nameEn: 'Germany', nameGen: 'Германии', law: 'German law', names: { uz: "Germaniya", kk: "Германия", de: "Deutschland", ar: "ألمانيا" } },
  { code: 'CA', name: 'Канада', nameEn: 'Canada', nameGen: 'Канады', law: 'Canadian law', names: { uz: "Kanada", kk: "Канада", de: "Kanada", ar: "كندا" } },
  { code: 'KZ', name: 'Казахстан', nameEn: 'Kazakhstan', nameGen: 'Казахстана', law: 'Kazakh law', names: { uz: "Qozogʻiston", kk: "Қазақстан", de: "Kasachstan", ar: "كازاخستان" } },
  { code: 'UZ', name: 'Узбекистан', nameEn: 'Uzbekistan', nameGen: 'Узбекистана', law: 'Uzbek law', names: { uz: "Oʻzbekiston", kk: "Өзбекстан", de: "Usbekistan", ar: "أوزبكستان" } },
  { code: 'AE', name: 'ОАЭ', nameEn: 'UAE', nameGen: 'ОАЭ', law: 'UAE law', names: { uz: "BAA", kk: "БАӘ", de: "VAE", ar: "الإمارات" } },
];

/** Per-flag crop tuning so round flags stay centered on their emblem. */
export const FLAG_OBJECT_POSITION: Record<string, string> = {
  UZ: '15% 32%',
  US: '15% center',
  // Keep the red hoist band inside the circular crop.
  AE: '12% center',
};

// Флаги самохостятся в public/flags/ (скачаны один раз с flagcdn): IP посетителей
// не уходит на сторонний CDN (GDPR), и картинки не ломаются без внешней сети.
export const flagUrl = (code: string) => `/flags/${code.toLowerCase()}.png`;
