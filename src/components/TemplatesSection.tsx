import { useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, FileText, Maximize2 } from 'lucide-react';
import { useFocusMode } from '../context/FocusModeContext';
import { LEGAL_TEMPLATES, LegalTemplate } from '../data/rulingsAndTemplatesData';
import { toPersianDigits } from '../utils/persian';

type TemplateKindFilter = 'all' | LegalTemplate['kind'];

export default function TemplatesSection() {
  const { openFocusReader } = useFocusMode();
  const [kindFilter, setKindFilter] = useState<TemplateKindFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleTemplates = useMemo(() => {
    if (kindFilter === 'all') return LEGAL_TEMPLATES;
    return LEGAL_TEMPLATES.filter((t) => t.kind === kindFilter);
  }, [kindFilter]);

  const handleCopy = async (tpl: LegalTemplate) => {
    try {
      await navigator.clipboard.writeText(tpl.body);
      setCopiedId(tpl.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === tpl.id ? null : prev));
      }, 2000);
    } catch {
      /* ignore clipboard denial in restricted environments */
    }
  };

  const contractCount = LEGAL_TEMPLATES.filter((t) => t.kind === 'قرارداد').length;
  const petitionCount = LEGAL_TEMPLATES.filter((t) => t.kind === 'دادخواست').length;

  return (
    <section aria-labelledby="heading-templates">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1
          id="heading-templates"
          className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
        >
          نمونه قراردادها و دادخواست‌ها
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(visibleTemplates.length)} نمونه کاربردی
        </span>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: `همه (${toPersianDigits(LEGAL_TEMPLATES.length)})` },
            { id: 'قرارداد', label: `قراردادها (${toPersianDigits(contractCount)})` },
            { id: 'دادخواست', label: `دادخواست‌ها (${toPersianDigits(petitionCount)})` },
          ] as { id: TemplateKindFilter; label: string }[]
        ).map((tab) => {
          const active = kindFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setKindFilter(tab.id)}
              className={`min-h-[40px] rounded-xl border px-3.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-[#1d5fd6] bg-[#1d5fd6] text-white'
                  : 'border-[#dce5f0] bg-white text-[#475b75] hover:border-[#bdd2fc] dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#b6c5dc]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {visibleTemplates.map((tpl, tplIdx) => {
          const isCopied = copiedId === tpl.id;
          const handleOpenFocus = () => {
            const focusItems = visibleTemplates.map((item) => ({
              id: item.id,
              categoryLabel: `نمونه ${item.kind}`,
              title: item.title,
              mainText: item.body,
              blocks: [
                {
                  heading: 'توضیح بخش‌های مهم',
                  bullets: item.partsExplanation,
                  tone: 'normal' as const,
                },
                {
                  heading: 'نکات احتیاطی و اجرایی',
                  bullets: item.importantNotes,
                  tone: 'warning' as const,
                },
              ],
            }));
            openFocusReader(focusItems, tplIdx);
          };

          return (
            <article
              key={tpl.id}
              className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]"
            >
              <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
                    <FileText className="h-3.5 w-3.5" />
                    <span>{tpl.kind}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenFocus}
                    className="text-right text-base font-bold text-[#132238] hover:text-[#1d5fd6] dark:text-[#e6eef9] dark:hover:text-[#6ea2ff]"
                  >
                    {tpl.title}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleOpenFocus}
                    className="flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#dce5f0] bg-[#f5f8fc] px-3 text-xs font-semibold text-[#475b75] hover:border-[#1d5fd6] hover:text-[#1d5fd6] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#cbd5e1] dark:hover:border-[#6ea2ff] dark:hover:text-[#6ea2ff]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>حالت مطالعه</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopy(tpl)}
                    className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                      isCopied
                        ? 'border-[#b3e4cf] bg-[#eaf8f2] text-[#0d7a4f] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]'
                        : 'border-[#dce5f0] bg-[#f5f8fc] text-[#132238] hover:border-[#bdd2fc] hover:bg-[#eaf1ff] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#e6eef9]'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>کپی شد</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>کپی متن</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl bg-[#f5f8fc] p-3 dark:bg-[#1a283f]">
                  <div className="mb-1.5 text-xs font-bold text-[#132238] dark:text-[#e6eef9]">
                    توضیح بخش‌های مهم:
                  </div>
                  <ul className="list-disc space-y-1 pr-4 text-xs leading-6 text-[#475b75] dark:text-[#cbd5e1]">
                    {tpl.partsExplanation.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#f5d5a7] bg-[#fff9ef] p-3 dark:border-[#5e4724] dark:bg-[#2a2011]">
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#9a5b0c] dark:text-[#fbbf24]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span>نکات احتیاطی و اجرایی:</span>
                  </div>
                  <ul className="list-disc space-y-1 pr-4 text-xs leading-6 text-[#6d430f] dark:text-[#fde68a]">
                    {tpl.importantNotes.map((note, idx) => (
                      <li key={idx}>{note}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <pre className="overflow-x-auto rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-4 font-sans text-xs leading-7 whitespace-pre-wrap text-[#132238] dark:border-[#24344d] dark:bg-[#0e1726] dark:text-[#e6eef9]">
                {tpl.body}
              </pre>
            </article>
          );
        })}
      </div>
    </section>
  );
}
