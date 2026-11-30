import { useMemo, useState } from 'react';
import { Gavel, Maximize2, Search, X } from 'lucide-react';
import { useFocusMode } from '../context/FocusModeContext';
import { UNITY_RULINGS } from '../data/rulingsAndTemplatesData';
import { normalizePersian, toPersianDigits } from '../utils/persian';

export default function RulingsSection() {
  const { openFocusReader } = useFocusMode();
  const [query, setQuery] = useState('');

  const filteredRulings = useMemo(() => {
    const q = normalizePersian(query);
    if (!q) return UNITY_RULINGS;
    return UNITY_RULINGS.filter((r) =>
      normalizePersian(
        `${r.number} ${r.date} ${r.topic} ${r.summary} ${r.keyTakeaway}`
      ).includes(q)
    );
  }, [query]);

  return (
    <section aria-labelledby="heading-rulings">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1
          id="heading-rulings"
          className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
        >
          کتابخانه آرای وحدت رویه
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(filteredRULINGSLength(filteredRulings))} از{' '}
          {toPersianDigits(UNITY_RULINGS.length)} رای دیوان عالی کشور
        </span>
      </div>

      <p className="mb-4 text-xs leading-6 text-[#475b75] dark:text-[#b6c5dc]">
        آرای وحدت رویه دیوان عالی کشور برای همه دادگاه‌های ایران در حکم قانون هستند و در آزمون‌های حقوقی بسیار پرسوال‌اند.
      </p>

      <div className="relative mb-4 flex items-center">
        <Search className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#6c7f99]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جستجوی شماره رای (مثلاً ۷۳۳)، موضوع یا چک و ملک..."
          aria-label="جستجو در آرای وحدت رویه"
          className="min-h-[46px] w-full rounded-xl border border-[#dce5f0] bg-white pr-10 pl-10 text-sm text-[#132238] placeholder:text-[#6c7f99] focus:border-[#1d5fd6] focus:outline-none dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#e6eef9]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="پاک کردن جستجو"
            className="absolute left-2 flex h-9 w-9 items-center justify-center rounded-lg text-[#6c7f99] hover:bg-[#eef3fa] dark:hover:bg-[#1e2d45]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {filteredRulings.length === 0 ? (
        <div className="rounded-2xl border border-[#dce5f0] bg-white p-8 text-center text-sm text-[#6c7f99] dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#94a8c4]">
          رایی با این عبارت پیدا نشد.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRulings.map((ruling, rulingIdx) => {
            const handleOpenFocus = () => {
              const focusItems = filteredRulings.map((r) => ({
                id: r.id,
                categoryLabel: `رای وحدت رویه · ${r.number} · تاریخ تصویب: ${r.date}`,
                title: r.topic,
                mainText: r.summary,
                blocks: [
                  {
                    heading: 'نکته کلیدی رای',
                    body: r.keyTakeaway,
                    tone: 'highlight' as const,
                  },
                ],
              }));
              openFocusReader(focusItems, rulingIdx);
            };

            return (
              <article
                key={ruling.id}
                className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]"
              >
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Gavel className="h-3.5 w-3.5 text-[#1d5fd6] dark:text-[#6ea2ff]" />
                    <span className="font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
                      {ruling.number}
                    </span>
                    <span>·</span>
                    <span className="tabular-nums">تاریخ تصویب: {ruling.date}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenFocus}
                    className="flex min-h-[28px] items-center gap-1 rounded-lg border border-[#dce5f0] bg-[#f5f8fc] px-2.5 text-[11px] font-semibold text-[#475b75] hover:border-[#1d5fd6] hover:text-[#1d5fd6] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#b6c5dc] dark:hover:border-[#6ea2ff] dark:hover:text-[#6ea2ff]"
                  >
                    <Maximize2 className="h-3 w-3" />
                    <span>حالت مطالعه</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleOpenFocus}
                  className="mb-2 text-right text-base font-bold text-[#132238] hover:text-[#1d5fd6] dark:text-[#e6eef9] dark:hover:text-[#6ea2ff]"
                >
                  {ruling.topic}
                </button>

              <p className="mb-3 text-sm leading-7 text-[#475b75] dark:text-[#cbd5e1]">
                {ruling.summary}
              </p>

              <div className="rounded-xl bg-[#f5f8fc] px-3.5 py-2.5 text-xs leading-6 text-[#132238] dark:bg-[#1a283f] dark:text-[#e6eef9]">
                <span className="font-bold text-[#0d7a4f] dark:text-[#4ade80]">
                  نکته کلیدی:
                </span>{' '}
                {ruling.keyTakeaway}
              </div>
            </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function filteredRULINGSLength(list: unknown[]) {
  return list.length;
}
