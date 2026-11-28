/**
 * «/» посреди текста в поле ввода чата. Раньше меню команд открывалось, только
 * если «/» — первый символ поля: дописать команду к уже набранному вопросу было
 * нельзя (замечание владельца 2026-11-28).
 *
 * Слово-команда — «/» в начале поля, после пробела или переноса строки и до
 * курсора, без пробелов внутри. «1/2», «и/или», «https://…» командой не
 * считаются: перед «/» там не пробел.
 */
export interface SlashToken {
  /** Позиция «/» в тексте. */
  start: number;
  /** Конец слова — позиция курсора. */
  end: number;
  /** Слово в нижнем регистре вместе с «/»: «/dr». */
  query: string;
}

export function findSlashToken(text: string, caret: number): SlashToken | null {
  const before = text.slice(0, Math.max(0, Math.min(caret, text.length)));
  const m = /(?:^|\s)(\/[^\s/]*)$/.exec(before);
  if (!m) return null;
  const word = m[1];
  return { start: before.length - word.length, end: before.length, query: word.toLowerCase() };
}

/** Текст без слова-команды: соседние куски склеиваются одним пробелом. */
export function removeSlashToken(text: string, token: SlashToken): string {
  const left = text.slice(0, token.start).replace(/\s+$/, '');
  const right = text.slice(token.end).replace(/^\s+/, '');
  return left && right ? `${left} ${right}` : left + right;
}
