import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  FocusColumnWidth,
  FocusContrastTheme,
  FocusLineHeight,
  useFocusMode,
} from '../context/FocusModeContext';
import { toPersianDigits } from '../utils/persian';

const THEME_STYLES: Record<
  FocusContrastTheme,
  {
    label: string;
    pageBg: string;
    barBg: string;
    border: string;
    textPrimary: string;
    textSecondary: string;
    blockNormal: string;
    blockHighlight: string;
    blockWarning: string;
    swatch: string;
  }
> = {
  paper: {
    label: 'کاغذ روشن',
    pageBg: 'bg-[#fcfcfd]',
    barBg: 'bg-white/95',
    border: 'border-[#e2e8f0]',
    textPrimary: 'text-[#0f172a]',
    textSecondary: 'text-[#475569]',
    blockNormal: 'bg-[#f4f7fb] border-[#e2e8f0] text-[#1e293b]',
    blockHighlight: 'bg-[#eef5ff] border-[#c7dcff] text-[#122b52]',
    blockWarning: 'bg-[#fff9ed] border-[#f4d7a1] text-[#663c05]',
    swatch: 'bg-[#ffffff] border-[#cbd5e1]',
  },
  sepia: {
    label: 'سپیا (چشم‌نواز)',
    pageBg: 'bg-[#f6efe0]',
    barBg: 'bg-[#f2e9d5]/95',
    border: 'border-[#dfd2b5]',
    textPrimary: 'text-[#2b2114]',
    textSecondary: 'text-[#5e4c36]',
    blockNormal: 'bg-[#ede3cd] border-[#d8c8a6] text-[#2b2114]',
    blockHighlight: 'bg-[#e7dfc8] border-[#cbbb96] text-[#2b2114]',
    blockWarning: 'bg-[#f3e3c3] border-[#d4b073] text-[#4d3209]',
    swatch: 'bg-[#f6efe0] border-[#c7b38b]',
  },
  night: {
    label: 'شبانه آرام',
    pageBg: 'bg-[#0d1522]',
    barBg: 'bg-[#121c2d]/95',
    border: 'border-[#24344d]',
    textPrimary: 'text-[#e6eef9]',
    textSecondary: 'text-[#9fb2cc]',
    blockNormal: 'bg-[#152236] border-[#263854] text-[#dbe6f5]',
    blockHighlight: 'bg-[#162947] border-[#2d4c7d] text-[#dbeafe]',
    blockWarning: 'bg-[#281e0f] border-[#59411b] text-[#fde68a]',
    swatch: 'bg-[#0d1522] border-[#3a5175]',
  },
  highContrast: {
    label: 'کنتراست بالا',
    pageBg: 'bg-[#000000]',
    barBg: 'bg-[#09090b]/95',
    border: 'border-[#3f3f46]',
    textPrimary: 'text-[#ffffff]',
    textSecondary: 'text-[#d4d4d8]',
    blockNormal: 'bg-[#111114] border-[#3f3f46] text-[#ffffff]',
    blockHighlight: 'bg-[#0f172a] border-[#60a5fa] text-[#ffffff]',
    blockWarning: 'bg-[#1c1406] border-[#fbbf24] text-[#fef08a]',
    swatch: 'bg-[#000000] border-[#ffffff]',
  },
};

const LINE_HEIGHT_VALUE: Record<FocusLineHeight, number> = {
  compact: 1.8,
  comfortable: 2.1,
  relaxed: 2.4,
};

const COLUMN_WIDTH_CLASS: Record<FocusColumnWidth, string> = {
  narrow: 'max-w-[580px]',
  medium: 'max-w-[720px]',
  wide: 'max-w-[880px]',
};

export default function FocusReaderView() {
  const {
    isFocusOpen,
    items,
    activeIndex,
    prefs,
    closeFocusReader,
    goToPrevItem,
    goToNextItem,
    updatePrefs,
  } = useFocusMode();

  const [controlsOpen, setControlsOpen] = useState(true);

  useEffect(() => {
    if (!isFocusOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeFocusReader();
      } else if (e.key === 'ArrowLeft') {
        goToNextItem();
      } else if (e.key === 'ArrowRight') {
        goToPrevItem();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusOpen, closeFocusReader, goToNextItem, goToPrevItem]);

  if (!isFocusOpen) return null;

  const doc = items[activeIndex];
  if (!doc) return null;

  const theme = THEME_STYLES[prefs.contrastTheme];
  const canGoPrev = activeIndex > 0;
  const canGoNext = activeIndex < items.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`حالت مطالعه: ${doc.title}`}
      className={`min-h-dvh w-full transition-colors duration-200 ${theme.pageBg} ${theme.textPrimary}`}
    >
      {/* نوار مینیمال بالای حالت مطالعه */}
      <div
        className={`sticky top-0 z-50 border-b backdrop-blur-md transition-colors ${theme.barBg} ${theme.border}`}
      >
        <div className="mx-auto flex max-w-[960px] flex-wrap items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={closeFocusReader}
              className={`flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${theme.border} ${theme.textPrimary} hover:opacity-80`}
            >
              <X className="h-4 w-4" />
              <span>خروج از حالت مطالعه</span>
            </button>

            {items.length > 1 && (
              <span
                className={`tabular-nums text-xs font-medium ${theme.textSecondary}`}
              >
                {toPersianDigits(activeIndex + 1)} از {toPersianDigits(items.length)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setControlsOpen((o) => !o)}
              aria-expanded={controlsOpen}
              className={`flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${theme.border} ${theme.textPrimary}`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>تنظیمات متن و کنتراست</span>
            </button>
          </div>
        </div>

        {/* پنل تنظیمات فونت و کنتراست */}
        {controlsOpen && (
          <div className={`border-t px-4 py-2.5 ${theme.border}`}>
            <div className="mx-auto flex max-w-[960px] flex-wrap items-center justify-between gap-3">
              {/* اندازه فونت */}
              <div className="flex items-center gap-1.5">
                <span className={`text-[11px] font-semibold ${theme.textSecondary}`}>
                  اندازه فونت:
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updatePrefs({ fontSize: Math.max(15, prefs.fontSize - 2) })
                  }
                  disabled={prefs.fontSize <= 15}
                  aria-label="کوچک‌تر کردن فونت"
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border disabled:opacity-40 ${theme.border}`}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[2.5rem] text-center tabular-nums text-xs font-bold">
                  {toPersianDigits(prefs.fontSize)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updatePrefs({ fontSize: Math.min(24, prefs.fontSize + 2) })
                  }
                  disabled={prefs.fontSize >= 24}
                  aria-label="بزرگ‌تر کردن فونت"
                  className={`flex h-8 w-8 items-center justify-center rounded-lg border disabled:opacity-40 ${theme.border}`}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* فاصله خطوط */}
              <div className="flex items-center gap-1">
                <span className={`ml-1 text-[11px] font-semibold ${theme.textSecondary}`}>
                  فاصله خط:
                </span>
                {(
                  [
                    { id: 'compact', label: 'فشرده' },
                    { id: 'comfortable', label: 'متعادل' },
                    { id: 'relaxed', label: 'باز' },
                  ] as { id: FocusLineHeight; label: string }[]
                ).map((lh) => {
                  const active = prefs.lineHeight === lh.id;
                  return (
                    <button
                      key={lh.id}
                      type="button"
                      onClick={() => updatePrefs({ lineHeight: lh.id })}
                      className={`min-h-[32px] rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-[#1d5fd6] bg-[#1d5fd6] text-white'
                          : `${theme.border} ${theme.textSecondary}`
                      }`}
                    >
                      {lh.label}
                    </button>
                  );
                })}
              </div>

              {/* عرض ستون متن */}
              <div className="hidden items-center gap-1 sm:flex">
                <span className={`ml-1 text-[11px] font-semibold ${theme.textSecondary}`}>
                  عرض متن:
                </span>
                {(
                  [
                    { id: 'narrow', label: 'باریک' },
                    { id: 'medium', label: 'استاندارد' },
                    { id: 'wide', label: 'گسترده' },
                  ] as { id: FocusColumnWidth; label: string }[]
                ).map((cw) => {
                  const active = prefs.columnWidth === cw.id;
                  return (
                    <button
                      key={cw.id}
                      type="button"
                      onClick={() => updatePrefs({ columnWidth: cw.id })}
                      className={`min-h-[32px] rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-[#1d5fd6] bg-[#1d5fd6] text-white'
                          : `${theme.border} ${theme.textSecondary}`
                      }`}
                    >
                      {cw.label}
                    </button>
                  );
                })}
              </div>

              {/* پالت کنتراست */}
              <div className="flex items-center gap-1.5">
                <span className={`text-[11px] font-semibold ${theme.textSecondary}`}>
                  کنتراست:
                </span>
                {(
                  Object.keys(THEME_STYLES) as FocusContrastTheme[]
                ).map((themeKey) => {
                  const t = THEME_STYLES[themeKey];
                  const active = prefs.contrastTheme === themeKey;
                  return (
                    <button
                      key={themeKey}
                      type="button"
                      onClick={() => updatePrefs({ contrastTheme: themeKey })}
                      title={t.label}
                      aria-label={t.label}
                      className={`flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold transition-all ${
                        active
                          ? 'border-[#1d5fd6] ring-2 ring-[#1d5fd6]/40'
                          : theme.border
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 rounded-full border ${t.swatch}`}
                      />
                      <span className="hidden md:inline">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* متن اصلی با تایپوگرافی بهینه‌شده برای مطالعه طولانی */}
      <article
        className={`mx-auto px-5 py-8 sm:px-8 sm:py-12 ${COLUMN_WIDTH_CLASS[prefs.columnWidth]}`}
      >
        {(doc.categoryLabel || doc.subtitle) && (
          <div
            className={`mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold ${theme.textSecondary}`}
          >
            {doc.categoryLabel && <span>{doc.categoryLabel}</span>}
            {doc.subtitle && (
              <span dir="ltr" className="font-mono text-xs">
                {doc.subtitle}
              </span>
            )}
          </div>
        )}

        <h1 className="mb-6 text-2xl font-extrabold leading-snug sm:text-3xl">
          {doc.title}
        </h1>

        <div
          className="whitespace-pre-wrap"
          style={{
            fontSize: `${prefs.fontSize}px`,
            lineHeight: LINE_HEIGHT_VALUE[prefs.lineHeight],
          }}
        >
          {doc.mainText}
        </div>

        {doc.blocks && doc.blocks.length > 0 && (
          <div className="mt-8 space-y-5">
            {doc.blocks.map((block, index) => {
              const blockClass =
                block.tone === 'highlight'
                  ? theme.blockHighlight
                  : block.tone === 'warning'
                  ? theme.blockWarning
                  : theme.blockNormal;

              return (
                <section
                  key={index}
                  className={`rounded-2xl border p-5 ${blockClass}`}
                >
                  {block.heading && (
                    <h2 className="mb-2.5 text-sm font-bold opacity-90">
                      {block.heading}
                    </h2>
                  )}

                  {block.body && (
                    <div
                      className={
                        block.preformatted
                          ? 'whitespace-pre-wrap font-sans'
                          : 'whitespace-pre-wrap'
                      }
                      style={{
                        fontSize: `${Math.max(14, prefs.fontSize - 1)}px`,
                        lineHeight: LINE_HEIGHT_VALUE[prefs.lineHeight],
                      }}
                    >
                      {block.body}
                    </div>
                  )}

                  {block.bullets && block.bullets.length > 0 && (
                    <ul
                      className="list-disc space-y-2 pr-5"
                      style={{
                        fontSize: `${Math.max(14, prefs.fontSize - 1)}px`,
                        lineHeight: LINE_HEIGHT_VALUE[prefs.lineHeight],
                      }}
                    >
                      {block.bullets.map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* پیمایش بین کارت‌ها در صورت وجود لیست */}
        {items.length > 1 && (
          <div
            className={`mt-10 flex items-center justify-between gap-3 border-t pt-6 ${theme.border}`}
          >
            <button
              type="button"
              onClick={goToPrevItem}
              disabled={!canGoPrev}
              className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition-opacity disabled:opacity-35 ${theme.border}`}
            >
              <ChevronRight className="h-4 w-4" />
              <span>مطلب قبلی</span>
            </button>

            <button
              type="button"
              onClick={goToNextItem}
              disabled={!canGoNext}
              className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition-opacity disabled:opacity-35 ${theme.border}`}
            >
              <span>مطلب بعدی</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        )}
      </article>
    </div>
  );
}
