import { describe, expect, it } from 'vitest';
import { toUzCyrillic } from './uzCyrillic';

describe('toUzCyrillic — узбекская латиница → кириллица', () => {
  it('буквы и сочетания', () => {
    expect(toUzCyrillic('Hujjat oʻchirildi.')).toBe('Ҳужжат ўчирилди.');
    expect(toUzCyrillic('Qabul qiluvchi qo‘shish')).toBe('Қабул қилувчи қўшиш');
    expect(toUzCyrillic("Qozog'iston")).toBe('Қозоғистон');
    expect(toUzCyrillic('Fayllarni shu yerga tashlang yoki tanlash uchun bosing')).toBe(
      'Файлларни шу ерга ташланг ёки танлаш учун босинг',
    );
    expect(toUzCyrillic('Yangi chat')).toBe('Янги чат');
    expect(toUzCyrillic('Yuklab olish')).toBe('Юклаб олиш');
  });

  it('э в начале слова и после гласной, е после согласной', () => {
    expect(toUzCyrillic('Eslatma eski')).toBe('Эслатма эски');
    expect(toUzCyrillic('Sertifikat')).toBe('Сертификат');
  });

  it('тутуқ белгиси (ʼ) → ъ', () => {
    expect(toUzCyrillic('Maʼlumot va taʼsir')).toBe('Маълумот ва таъсир');
    expect(toUzCyrillic('Aʼzolar')).toBe('Аъзолар');
  });

  it('заимствования: -tsiya, -ksiya', () => {
    expect(toUzCyrillic('Integratsiya')).toBe('Интеграция');
    expect(toUzCyrillic('Funksiya')).toBe('Функция');
    expect(toUzCyrillic('Yurisdiksiya')).toBe('Юрисдикция');
    expect(toUzCyrillic('Stsenariy')).toBe('Сценарий');
    expect(toUzCyrillic('Versiyalar')).toBe('Версиялар');
  });

  it('названия, тарифы и аббревиатуры остаются латиницей', () => {
    expect(toUzCyrillic('Lexab’da Business tarifi')).toBe('Lexab’да Business тарифи');
    expect(toUzCyrillic('PDF, Word (DOC/DOCX), Excel va PowerPoint')).toBe('PDF, Word (DOC/DOCX), Excel ва PowerPoint');
    expect(toUzCyrillic('Dropboxni ulash')).toBe('Dropboxни улаш');
    expect(toUzCyrillic('QR-kodga va PDF-ni')).toBe('QR-кодга ва PDF-ни');
    expect(toUzCyrillic('AQSH va BAA')).toBe('АҚШ ва БАА');
    expect(toUzCyrillic('YOKI')).toBe('ЁКИ');
  });

  it('«Pro» в начале обычного слова — не тариф', () => {
    expect(toUzCyrillic('Profil saqlandi')).toBe('Профил сақланди');
    expect(toUzCyrillic('Promptni yaxshilash')).toBe('Промптни яхшилаш');
    expect(toUzCyrillic('Pro-ga oʻtish')).toBe('Pro-га ўтиш');
  });

  it('подстановки, адреса, почта, клавиши и /команды не трогаются', () => {
    expect(toUzCyrillic('{name} ({firm}) sizdan soʻramoqda')).toBe('{name} ({firm}) сиздан сўрамоқда');
    expect(toUzCyrillic('privacy@lexabai.com ga yozing, lex.uz da')).toBe('privacy@lexabai.com га ёзинг, lex.uz да');
    expect(toUzCyrillic('Ctrl+V bilan qoʻying')).toBe('Ctrl+V билан қўйинг');
    expect(toUzCyrillic('/draft buyrugʻi')).toBe('/draft буйруғи');
    expect(toUzCyrillic('Xato: monthly_limit_exceeded')).toBe('Хато: monthly_limit_exceeded');
  });

  it('слова, стоящие и в английской версии строки, остаются как есть', () => {
    expect(toUzCyrillic('JSON (text maydoni) yoki fayl (file maydoni)', 'JSON (text field) or a file (file field)')).toBe(
      'JSON (text майдони) ёки файл (file майдони)',
    );
  });
});
