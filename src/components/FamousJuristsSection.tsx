import { BookOpen, Info, Maximize2, Sparkles } from 'lucide-react';
import { useFocusMode } from '../context/FocusModeContext';
import { FAMOUS_JURISTS } from '../data/lawBooksAndJuristsData';
import { toPersianDigits } from '../utils/persian';

interface FamousJuristsSectionProps {
  onOpenBookDetail: (bookId: string) => void;
}

export default function FamousJuristsSection({
  onOpenBookDetail,
}: FamousJuristsSectionProps) {
  const { openFocusReader } = useFocusMode();

  return (
    <section aria-labelledby="heading-famous-jurists" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1
          id="heading-famous-jurists"
          className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
        >
          حقوقدانان مشهور
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(FAMOUS_JURISTS.length)} چهره ماندگار حقوق ایران
        </span>
      </div>

      {/* یادآوری بالای صفحه */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-2xl border border-[#bdd2fc] bg-[#f2f7ff] p-3.5 text-xs leading-6 text-[#1e3a6d] dark:border-[#2e4c80] dark:bg-[#142238] dark:text-[#bfd6ff]"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1d5fd6] dark:text-[#6ea2ff]" />
        <p>
          بیوگرافی‌های زیر برای مرجع دانشجویان سال اول است و بر کتاب‌ها و تأثیرات آکادمیک تمرکز دارد.
        </p>
      </div>

      {/* کارت‌های حقوقدانان */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {FAMOUS_JURISTS.map((jurist, juristIdx) => {
          const handleOpenFocus = () => {
            const focusItems = FAMOUS_JURISTS.map((j) => ({
              id: j.id,
              categoryLabel: `حقوقدانان مشهور · ${j.specialty}`,
              subtitle: j.period,
              title: `${j.name} (${j.period})`,
              mainText: `${j.honorificTitle}\n\n${j.impact}`,
              blocks: [
                {
                  heading: 'آثار نمایان',
                  bullets: j.notableWorks.map((w) => w.title),
                  tone: 'highlight' as const,
                },
              ],
            }));
            openFocusReader(focusItems, juristIdx);
          };

          return (
            <article
              key={jurist.id}
              className="flex flex-col gap-3 rounded-2xl border border-[#dce5f0] bg-white p-4.5 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]"
            >
              {/* هدر کارت: اطلاعات در سمت راست و آواتار دایره‌ای ساده در سمت چپ */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="rounded-md bg-[#eef3fa] px-2 py-0.5 font-semibold text-[#1d5fd6] dark:bg-[#1a283f] dark:text-[#6ea2ff]">
                      {jurist.specialty}
                    </span>
                    <span className="tabular-nums text-[#6c7f99] dark:text-[#94a8c4]">
                      ({jurist.period})
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-[#132238] sm:text-lg dark:text-[#e6eef9]">
                    {jurist.name}
                  </h2>

                  <p className="mt-0.5 text-xs font-semibold text-[#0d7a4f] dark:text-[#4ade80]">
                    {jurist.honorificTitle}
                  </p>
                </div>

                {/* آواتار دایره‌ای با حرف اول نام در سمت چپ */}
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <div
                    aria-hidden="true"
                    className={`flex h-12 w-12 items-center justify-center rounded-full border text-lg font-extrabold ${jurist.avatarBgClass}`}
                  >
                    {jurist.avatarLetter}
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenFocus}
                    title="باز کردن در حالت مطالعه"
                    aria-label={`مطالعه بیوگرافی ${jurist.name} در حالت تمرکز`}
                    className="flex min-h-[26px] items-center gap-1 rounded-lg border border-[#dce5f0] bg-[#f5f8fc] px-2 text-[10px] font-semibold text-[#475b75] hover:border-[#1d5fd6] hover:text-[#1d5fd6] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#b6c5dc] dark:hover:border-[#6ea2ff] dark:hover:text-[#6ea2ff]"
                  >
                    <Maximize2 className="h-2.5 w-2.5" />
                    <span>حالت مطالعه</span>
                  </button>
                </div>
              </div>

              {/* آثار نمایان قابل کلیک با پیوند به کتابخانه کتاب‌های حقوقی */}
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#132238] dark:text-[#e6eef9]">
                  <BookOpen className="h-3.5 w-3.5 text-[#1d5fd6] dark:text-[#6ea2ff]" />
                  <span>آثار نمایان (برای جزئیات کلیک کنید):</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {jurist.notableWorks.map((work) => (
                    <button
                      key={work.bookId}
                      type="button"
                      onClick={() => onOpenBookDetail(work.bookId)}
                      className="min-h-[32px] rounded-lg border border-[#bdd2fc] bg-[#f5f8ff] px-2.5 py-1 text-right text-xs font-semibold text-[#1d5fd6] transition-colors hover:bg-[#1d5fd6] hover:text-white dark:border-[#345995] dark:bg-[#182947] dark:text-[#82b1ff] dark:hover:bg-[#1d5fd6] dark:hover:text-white"
                    >
                      «{work.title}»
                    </button>
                  ))}
                </div>
              </div>

              {/* جمله تأثیر */}
              <div className="mt-auto rounded-xl bg-[#f5f8fc] px-3.5 py-2.5 text-xs leading-6 text-[#475b75] dark:bg-[#1a283f] dark:text-[#cbd5e1]">
                <span className="ml-1 inline-flex items-center gap-1 font-bold text-[#132238] dark:text-[#e6eef9]">
                  <Sparkles className="h-3 w-3 text-[#1d5fd6] dark:text-[#6ea2ff]" />
                  تأثیر:
                </span>
                {jurist.impact}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
