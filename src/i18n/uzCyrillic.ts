/**
 * Переводчик узбекской латиницы в кириллицу для интерфейса (см. uzScript.ts).
 * Отдельный файл: грузится только у тех, кто выбрал кириллицу (loadDict.ts),
 * в главный чанк не входит — у него бюджет веса.
 *
 * Латиницей остаются: названия и марки (Lexab, Google, Word, тарифы Pro/
 * Business…), аббревиатуры (PDF, API…), слова с c/w (в узбекском алфавите
 * этих букв нет — значит слово чужое: Excel, Workspace), слова со
 * СмешаннымРегистром (PowerPoint, X-API-Key), адреса и почта, {подстановки}.
 */

/** Слова, которые остаются латиницей (и как начало слова с узбекским
 *  окончанием: «Dropboxni» → «Dropboxни», «AIdan» → «AIдан»). */
const KEEP = [
  // марки и продукты
  'Lexab', 'Google', 'Drive', 'Dropbox', 'OneDrive', 'iCloud', 'Telegram', 'WhatsApp', 'Microsoft', 'Word', 'Excel',
  'PowerPoint', 'Outlook', 'Entra', 'Okta', 'Slack', 'Zoom', 'Claude', 'DeepSeek', 'Anthropic', 'Voyage', 'Acme', 'Inc',
  'Ltd', 'LLC', 'Markdown', 'Authenticator', 'Gmail', 'Apple', 'Android', 'iOS', 'Windows', 'Chrome', 'Safari',
  // тарифы
  'Free', 'Standard', 'Pro', 'Business', 'Enterprise',
  // технические и английские подписи интерфейса
  'Email', 'email', 'Issuer', 'Bearer', 'Authorization', 'Outputs', 'Progress', 'Context', 'Sources', 'Track', 'Changes',
  'Webhook', 'webhook', 'Secret', 'Client', 'Redirect', 'Workspace', 'Password', 'backend', 'frontend', 'online',
  'X-API-Key', 'X-Lexab-Signature', 'Idempotency-Key', 'E-IMZO', 'Ctrl', 'Cmd', 'Shift', 'Enter', 'Esc',
  // аббревиатуры
  'AI', 'API', 'SSO', 'SAML', 'OIDC', 'SCIM', 'OAuth', 'DOCX', 'DOC', 'PDF', 'TXT', 'RTF', 'ODT', 'MB', 'KB', 'GB', 'CSV',
  'PNG', 'JPG', 'JPEG', 'WebP', 'GIF', 'HEIC', 'HEIF', 'XLSX', 'XLS', 'PPTX', 'MD', 'NDA', 'URL', 'URI', 'DNS', 'CRM',
  'CLM', 'JSON', 'POST', 'GET', 'PUT', 'PATCH', 'DELETE', 'HTTP', 'HTTPS', 'ID', 'IP', 'GDPR', 'LCIA', 'QR', 'SMS', 'OCR',
  'PIN', 'TOTP', 'FA', 'SOC', 'ISO', 'LLM', 'RAG', 'USD', 'EUR', 'RUB', 'UZS', 'KZT', 'AED', 'GBP', 'HTML', 'VAT', 'OK',
  'UK', 'US', 'EU', 'UAE', 'IT', 'CEO', 'SaaS', 'PKCS',
].sort((a, b) => b.length - a.length);
const KEEP_SET = new Set(KEEP);

const VOWELS = 'aeiouAEIOU';
const APOS = "'ʻʼ‘’`";

const SINGLE: Record<string, string> = {
  a: 'а', b: 'б', d: 'д', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п',
  q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з',
};

const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Одно узбекское слово (только буквы и апострофы) латиница → кириллица. */
function wordToCyrillic(word: string): string {
  const allCaps = word.length > 1 && word === word.toUpperCase() && /[A-Z]/.test(word);
  let out = '';
  let i = 0;
  const w = word;
  const lower = w.toLowerCase();
  const emit = (cyr: string, srcStart: number) => {
    const isUpper = w[srcStart] !== lower[srcStart];
    out += allCaps ? cyr.toUpperCase() : isUpper ? upperFirst(cyr) : cyr;
  };
  while (i < w.length) {
    const c = lower[i];
    const next = lower[i + 1] ?? '';
    const prev = i > 0 ? lower[i - 1] : '';
    // oʻ / gʻ
    if ((c === 'o' || c === 'g') && APOS.includes(next) && i + 2 <= w.length) {
      emit(c === 'o' ? 'ў' : 'ғ', i);
      i += 2;
      continue;
    }
    // Апостроф между буквами (тутуқ белгиси): ta'sir → таъсир; s'h → сҳ.
    if (APOS.includes(c)) {
      if (prev === 's' && next === 'h') {
        i += 1;
        continue;
      }
      if (prev && next && /\p{L}/u.test(prev) && /\p{L}/u.test(next)) out += allCaps ? 'Ъ' : 'ъ';
      else out += w[i];
      i += 1;
      continue;
    }
    if (c === 's' && next === 'h') { emit('ш', i); i += 2; continue; }
    if (c === 'c' && next === 'h') { emit('ч', i); i += 2; continue; }
    if (c === 'y' && next === 'o') { emit('ё', i); i += 2; continue; }
    if (c === 'y' && next === 'u') { emit('ю', i); i += 2; continue; }
    if (c === 'y' && next === 'a') { emit('я', i); i += 2; continue; }
    if (c === 'y' && next === 'e') { emit('е', i); i += 2; continue; }
    // ц: «-tsiya», «-tsion», «tsen-» (Integratsiya, Stsenariy, Litsenziya) и в начале слова.
    if (c === 't' && next === 's' && (i === 0 || /^(?:i[yaoe]|e[nr])/.test(lower.slice(i + 2)))) {
      emit('ц', i);
      i += 2;
      continue;
    }
    // «-ksiya» → «-кция» (Funksiya, Aksiya, Seksiya).
    if (c === 'k' && next === 's' && lower.startsWith('iya', i + 2)) {
      emit('к', i);
      emit('ц', i + 1);
      i += 2;
      continue;
    }
    if (c === 'e') {
      // В начале слова и после гласной — «э», иначе «е».
      emit(i === 0 || VOWELS.includes(prev) ? 'э' : 'е', i);
      i += 1;
      continue;
    }
    const single = SINGLE[c];
    if (single) emit(single, i);
    else out += w[i];
    i += 1;
  }
  return out;
}

const isMixedCase = (s: string) => /[a-z]/.test(s) && /[A-Z]/.test(s.slice(1));

/** Узбекское окончание после латинского названия: «Dropbox|ni», «Lexab|’dan»,
 *  «URL|'ingizga». Только окончания — иначе «Pro|fil» считался бы тарифом. */
const SUFFIX = /^['ʻʼ‘’`]?(?:lar)?(?:ning|dagi|dan|ni|ga|ka|qa|da|imiz|ingiz|im|ing|i|si|cha|siz)?(?:ga|ni|da|dan)?$/;

/** Название из KEEP + узбекское окончание → название как есть + окончание кириллицей. */
function brandWithSuffix(token: string): string | null {
  for (const k of KEEP) {
    if (k.length < 2 || token.length <= k.length || !token.startsWith(k)) continue;
    const rest = token.slice(k.length);
    if (SUFFIX.test(rest)) return k + wordToCyrillic(rest);
  }
  return null;
}

/** Токен «слово» (буквы, цифры, апострофы, дефисы) → кириллица или как есть.
 *  keep — строчные слова, дословно стоящие в английской версии той же строки
 *  (поля API, команды, форматы: text, file, docx, monthly_limit_exceeded). */
function tokenToCyrillic(token: string, keep: ReadonlySet<string>): string {
  if (KEEP_SET.has(token) || keep.has(token)) return token;
  const branded = brandWithSuffix(token);
  if (branded) return branded;
  // Дефисные слова — по частям: «QR-kodga» → «QR-кодга», «PDF-ni» → «PDF-ни»,
  // «5-modda» → «5-модда».
  if (/[-‑]/.test(token)) {
    return token
      .split(/([-‑])/)
      .map((part) => (part && !/^[-‑]$/.test(part) ? tokenToCyrillic(part, keep) : part))
      .join('');
  }
  // w и c (кроме «ch») — не буквы узбекского алфавита: слово чужое (Excel, Workspace).
  if (/[wW]/.test(token) || /[cC](?![hH])/.test(token)) return token;
  // «2FA», «A4», «v2» — как есть.
  if (/\d/.test(token) && /[A-Za-z]/.test(token)) return token;
  // СмешанныйРегистр — чужое название (PowerPoint, iCloud).
  if (isMixedCase(token)) return token;
  if (!/[A-Za-z]/.test(token)) return token;
  return wordToCyrillic(token);
}

const NO_KEEP: ReadonlySet<string> = new Set();
const cache = new Map<string, string>();

/** Узбекский текст латиницей → кириллица. {подстановки}, `код`, адреса и
 *  почта, идентификаторы с «_», /команды и сочетания клавиш не трогаются.
 *  en — английская версия той же строки (подсказка, какие слова чужие). */
export function toUzCyrillic(text: string, en?: string): string {
  const cacheKey = en ? `${text}\u0000${en}` : text;
  const hit = cache.get(cacheKey);
  if (hit !== undefined) return hit;
  const keep: ReadonlySet<string> = en
    ? new Set((en.replace(/\{\w+\}/g, '').match(/[A-Za-z][A-Za-z0-9_]*/g) ?? []).filter((w) => /^[a-z]/.test(w)))
    : NO_KEEP;
  const out = text.replace(
    /(\{\w+\})|(`[^`]*`)|((?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\b[\w-]+(?:\.[a-z]{2,})+(?:\/\S*)?|[A-Za-z0-9]+(?:_[A-Za-z0-9]+)+|(?:Ctrl|Cmd|Alt|Shift|Option)\s*\+\s*[A-Za-z0-9]+|(?<![\p{L}\d])\/[a-z]+)|([A-Za-z0-9ʻʼ‘’'`]+(?:[-‑][A-Za-z0-9ʻʼ‘’'`]+)*)/gu,
    (m, param, code, link, word) => {
      if (param || code || link) return m;
      if (word) {
        // Апострофы-кавычки по краям слова («‘Saqlash’») — не часть слова.
        const lead = word.match(/^['ʻʼ‘’`]+/)?.[0] ?? '';
        const trail = word.slice(lead.length).match(/['ʼ’`]+$/)?.[0] ?? '';
        const core = word.slice(lead.length, word.length - trail.length);
        // «oʻ»/«gʻ» в конце слова — буква, а не кавычка.
        if (trail && /[oOgG]$/.test(core) && /^[‘']$/.test(trail)) return lead + tokenToCyrillic(core + trail, keep);
        return lead + tokenToCyrillic(core, keep) + trail;
      }
      return m;
    },
  );
  if (cache.size > 5000) cache.clear();
  cache.set(cacheKey, out);
  return out;
}
