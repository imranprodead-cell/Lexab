// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

const KEY = 'lexai.ui.prefs';

/** Стор читает настройки при импорте — каждый случай грузит его заново. */
async function freshStore() {
  vi.resetModules();
  return (await import('./useUIStore')).useUIStore;
}

describe('useUIStore — юрисдикция по умолчанию', () => {
  beforeEach(() => localStorage.clear());

  it('первый заход — Узбекистан, даже при английском браузере', async () => {
    const langs = vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US', 'en']);
    const store = await freshStore();
    expect(store.getState().country).toBe('UZ');
    langs.mockRestore();
  });

  it('страна, сохранённая без выбора пользователя, сбрасывается на Узбекистан', async () => {
    localStorage.setItem(KEY, JSON.stringify({ theme: 'dark', country: 'GB' }));
    const store = await freshStore();
    expect(store.getState().country).toBe('UZ');
    expect(store.getState().theme).toBe('dark');
  });

  it('выбор пользователя сохраняется и переживает перезагрузку', async () => {
    let store = await freshStore();
    store.getState().setCountry('DE');
    expect(JSON.parse(localStorage.getItem(KEY)!)).toMatchObject({ country: 'DE', countryChosen: true });
    // Смена другой настройки не теряет отметку выбора.
    store.getState().setTheme('dark');
    store = await freshStore();
    expect(store.getState().country).toBe('DE');
  });

  it('неизвестный код страны — Узбекистан', async () => {
    localStorage.setItem(KEY, JSON.stringify({ country: 'XX', countryChosen: true }));
    const store = await freshStore();
    expect(store.getState().country).toBe('UZ');
  });
});
