/**
 * Узбекский интерфейс кириллицей (решение владельца 2026-11-28).
 *
 * Узбекские тексты интерфейса написаны латиницей (translations/uz.ts,
 * поле uz в текстах сайта). Кириллический вариант не хранится вторым
 * словарём, а строится из них по правилам орфографии — так он не отстаёт от
 * латиницы ни на одну строку. Язык при этом остаётся 'uz' (сервер, даты,
 * адреса страниц не меняются) — выбор алфавита хранится отдельно.
 *
 * Сам переводчик — uzCyrillic.ts, он грузится лениво (loadDict.ts) только у
 * выбравших кириллицу; здесь — выбор алфавита (в главном чанке, он лёгкий).
 */

export type UzScript = 'latn' | 'cyrl';

const STORAGE_KEY = 'lexai.uzScript';

function loadScript(): UzScript {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'cyrl' ? 'cyrl' : 'latn';
  } catch {
    return 'latn';
  }
}

let current: UzScript = loadScript();

export function getUzScript(): UzScript {
  return current;
}

export function setUzScript(script: UzScript): void {
  current = script;
  try {
    if (script === 'cyrl') localStorage.setItem(STORAGE_KEY, 'cyrl');
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* хранилище недоступно — выбор живёт до перезагрузки */
  }
}

type Converter = (text: string, en?: string) => string;
let convert: Converter | null = null;

/** Подключить загруженный переводчик (loadDict.ts). */
export function registerUzCyrillic(fn: Converter): void {
  convert = fn;
}

export function uzCyrillicReady(): boolean {
  return convert !== null;
}

/** Строка узбекского интерфейса в выбранном алфавите. en — английская версия
 *  той же строки: её строчные слова (поля API, форматы) остаются латиницей.
 *  Пока переводчик не загружен — латиница (не пустота и не ошибка). */
export function uzDisplay(text: string, en?: string): string {
  return current === 'cyrl' && convert ? convert(text, en) : text;
}
