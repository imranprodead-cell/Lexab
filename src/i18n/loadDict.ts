import { hasExtraLanguage, registerExtraLanguage, type Language } from './messages';
import { getUzScript, registerUzCyrillic, uzCyrillicReady } from './uzScript';

/**
 * Ленивые словари интерфейса: каждый — отдельный чанк Vite (~47-54KB
 * исходника), в главный бандл не входит. ru/en живут в messages.ts.
 */
const LOADERS: Partial<Record<Language, () => Promise<{ default: Record<string, string> }>>> = {
  ar: () => import('./translations/ar'),
  de: () => import('./translations/de'),
  kk: () => import('./translations/kk'),
  uz: () => import('./translations/uz'),
};

const pending = new Map<Language, Promise<void>>();

/** Узбекский кириллицей: переводчик из латиницы — тоже отдельный чанк. */
const loadUzCyrillic = (): Promise<void> =>
  uzCyrillicReady() ? Promise.resolve() : import('./uzCyrillic').then((m) => registerUzCyrillic(m.toUzCyrillic));

/** Гарантирует словарь в реестре; ru/en и уже загруженные — resolve сразу. */
export function ensureDict(lang: Language): Promise<void> {
  if (hasExtraLanguage(lang)) return Promise.resolve();
  const loader = LOADERS[lang];
  if (!loader) return Promise.resolve();
  let p = pending.get(lang);
  if (!p) {
    const needCyrillic = lang === 'uz' && getUzScript() === 'cyrl';
    p = Promise.all([loader(), needCyrillic ? loadUzCyrillic() : undefined]).then(
      ([m]) => {
        registerExtraLanguage(lang, m.default);
        pending.delete(lang);
      },
      (err) => {
        // Упавший промис не кэшируем — повторный вызов сделает новый import().
        pending.delete(lang);
        throw err;
      },
    );
    pending.set(lang, p);
  }
  return p;
}

/**
 * Тёплый кэш всех словарей после первой отрисовки (App.tsx): переключение
 * языка в меню остаётся мгновенным, как при статической сборке.
 */
export function prefetchDicts(): void {
  // Аноним получает словарь ТОЛЬКО своего языка: качать все четыре ради
  // мгновенного переключения имеет смысл внутри приложения, а не на странице
  // входа (аудит 2026-08-03 — лишний вес первой загрузки).
  let signedIn = false;
  try {
    signedIn = Boolean(localStorage.getItem('lexai.auth'));
  } catch {
    /* приватный режим — считаем, что сессии нет */
  }
  if (!signedIn) return;
  for (const lang of Object.keys(LOADERS) as Language[]) void ensureDict(lang).catch(() => undefined);
}
