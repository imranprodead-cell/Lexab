import { describe, expect, it } from 'vitest';
import { findSlashToken, removeSlashToken } from './slashToken';

describe('findSlashToken', () => {
  it('«/» в начале поля — как раньше', () => {
    expect(findSlashToken('/', 1)).toEqual({ start: 0, end: 1, query: '/' });
    expect(findSlashToken('/Dr', 3)).toEqual({ start: 0, end: 3, query: '/dr' });
  });

  it('«/» после уже написанного текста', () => {
    const text = 'Составь договор аренды /';
    expect(findSlashToken(text, text.length)).toEqual({ start: text.length - 1, end: text.length, query: '/' });
    const t2 = 'Составь договор аренды /pl';
    expect(findSlashToken(t2, t2.length)?.query).toBe('/pl');
  });

  it('после переноса строки и посреди текста (курсор сразу за словом)', () => {
    expect(findSlashToken('вопрос\n/sl', 10)?.query).toBe('/sl');
    const text = 'начало /dr конец';
    expect(findSlashToken(text, 10)).toEqual({ start: 7, end: 10, query: '/dr' });
  });

  it('не команда: дроби, «и/или», ссылки, пробел после слова', () => {
    expect(findSlashToken('1/2', 3)).toBeNull();
    expect(findSlashToken('покупатель и/или', 16)).toBeNull();
    expect(findSlashToken('https://lex.uz/', 15)).toBeNull();
    expect(findSlashToken('текст /plan ', 12)).toBeNull();
    expect(findSlashToken('текст без косой', 15)).toBeNull();
  });
});

describe('removeSlashToken', () => {
  it('убирает слово-команду и лишние пробелы', () => {
    const text = 'Составь договор аренды /dr';
    expect(removeSlashToken(text, findSlashToken(text, text.length)!)).toBe('Составь договор аренды');
    const mid = 'начало /dr конец';
    expect(removeSlashToken(mid, findSlashToken(mid, 10)!)).toBe('начало конец');
    expect(removeSlashToken('/', findSlashToken('/', 1)!)).toBe('');
  });
});
