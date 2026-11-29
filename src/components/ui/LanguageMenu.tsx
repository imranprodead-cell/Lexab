import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/icons/Icon';
import { useI18n } from '@/i18n/I18nProvider';
import { isChoiceActive, LANGUAGE_CHOICES } from '@/i18n/messages';
import styles from './languageMenu.module.css';

/**
 * Language switcher: a translate-glyph button that opens a small dropdown
 * with the available interface languages. Shared between the public landing
 * page and the in-app top bar so both use the same control.
 *
 * НАМЕРЕННО БЕЗ `motion`: этот переключатель стоит в шапке страниц-разделов
 * сайта, а библиотека анимаций — 48.7 КБ gzip, вдвое больше самой страницы.
 * Появление меню делает CSS-анимация (та же кривая 0.18s ease-out), уход —
 * мгновенный: удержать элемент в DOM ради 0.18 с ухода того не стоит.
 */
export function LanguageMenu({
  className,
  showLabel = false,
  mobileAlignStart = false,
}: {
  className?: string;
  showLabel?: boolean;
  /** На телефоне меню открывается вправо от кнопки: в шапке главной кнопка
   *  стоит слева, и меню, выровненное по правому краю, уходило за экран. */
  mobileAlignStart?: boolean;
}) {
  const { t, lang, uzScript, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        type="button"
        className={`${styles.trigger} ${className ?? ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('lang.switch')}
        title={t('lang.switch')}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="translate" size={17} />
        {showLabel ? (
          <span className={styles.triggerLabel}>
            {LANGUAGE_CHOICES.find((l) => isChoiceActive(l, lang, uzScript))?.short ?? lang.toUpperCase()}
          </span>
        ) : null}
      </button>

      {/* Эталон LanguageSwitcher.tsx: scale .96 / y -4, 0.18s easeOut —
          теперь ключевыми кадрами CSS (см. lxlangin в модуле стилей). */}
      {open ? (
        <div
          className={`${styles.menu} ${mobileAlignStart ? styles.menuMobileStart : ''}`}
          role="menu"
          aria-label={t('lang.switch')}
        >
          {LANGUAGE_CHOICES.map((l) => {
            const on = isChoiceActive(l, lang, uzScript);
            return (
              <button
                key={l.id}
                type="button"
                role="menuitemradio"
                aria-checked={on}
                className={`${styles.item} ${on ? styles.itemActive : ''}`}
                onClick={() => {
                  setLang(l.code, l.script);
                  setOpen(false);
                }}
              >
                <span className={styles.itemShort}>{l.short}</span>
                <span className={styles.itemLabel}>{l.label}</span>
                {on ? <Icon name="check" size={14} className={styles.itemCheck} /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
