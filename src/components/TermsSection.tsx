import { useEffect, useMemo, useState } from 'react';
import { Check, GitBranch, Maximize2, RotateCcw, Search, X } from 'lucide-react';
import { useFocusMode } from '../context/FocusModeContext';
import {
  LEGAL_TERMS,
  TERM_CATEGORIES,
  TermCategory,
} from '../data/termsData';
import { normalizePersian, toPersianDigits } from '../utils/persian';
import TermTreeModal from './TermTreeModal';

export type TermStatus = 'learned' | 'review';
type StatusFilter = 'all' | 'learned' | 'review' | 'unmarked';

interface TermsSectionProps {
  statuses: Record<string, TermStatus>;
  focusedTermId: string | null;
  onClearFocus: () => void;
  onToggleStatus: (id: string, nextStatus: TermStatus) => void;
}

export default function TermsSection({
  statuses,
  focusedTermId,
  onClearFocus,
  onToggleStatus,
}: TermsSectionProps) {
  const { openFocusReader } = useFocusMode();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TermCategory>('all');
  const [treeCategory, setTreeCategory] = useState<TermCategory | null>(null);

  useEffect(() => {
    if (focusedTermId) {
      const target = LEGAL_TERMS.find((t) => t.id === focusedTermId);
      if (target) {
        setSearchQuery(target.term);
        setStatusFilter('all');
        setCategoryFilter('all');
      }
    }
  }, [focusedTermId]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: LEGAL_TERMS.length };
    TERM_CATEGORIES.forEach((cat) => {
      counts[cat] = LEGAL_TERMS.filter((t) => t.category === cat).length;
    });
    return counts;
  }, []);

  const filteredTerms = useMemo(() => {
    const q = normalizePersian(searchQuery);
    return LEGAL_TERMS.filter((item) => {
      const st = statuses[item.id] ?? 'unmarked';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      const haystack = normalizePersian(
        `${item.term} ${item.definition} ${item.examples.join(' ')} ${item.article || ''} ${item.latin} ${item.category}`
      );
      return haystack.includes(q);
    });
  }, [searchQuery, statusFilter, categoryFilter, statuses]);

  return (
    <section aria-labelledby="heading-terms">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 id="heading-terms" className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]">
          اصطلاحات پایه حقوقی
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(LEGAL_TERMS.length)} اصطلاح در {toPersianDigits(TERM_CATEGORIES.length)} دسته‌بندی
        </span>
      </div>

      {/* جستجو و فیلتر */}
      <div className="mb-4 flex flex-col gap-3">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#6c7f99]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (focusedTermId) onClearFocus();
            }}
            placeholder="جستجوی نام اصطلاح، تعریف، مثال، ماده قانونی یا معادل لاتین..."
            aria-label="جستجو در اصطلاحات حقوقی"
            className="min-h-[46px] w-full rounded-xl border border-[#dce5f0] bg-white pr-10 pl-10 text-sm text-[#132238] placeholder:text-[#6c7f99] focus:border-[#1d5fd6] focus:outline-none dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#e6eef9] dark:placeholder:text-[#7a90ad]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                if (focusedTermId) onClearFocus();
              }}
              aria-label="پاک کردن جستجو"
              className="absolute left-1.5 flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#6c7f99] hover:bg-[#eef3fa] dark:hover:bg-[#1e2d45]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* دسته‌بندی ۸ گانه با شمارنده و دکمه نمایش نمودار درختی */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`min-h-[38px] whitespace-nowrap rounded-xl border px-3 text-xs font-medium transition-colors ${
              categoryFilter === 'all'
                ? 'border-[#bdd2fc] bg-[#eaf1ff] font-semibold text-[#1d5fd6] dark:border-[#345995] dark:bg-[#1a2e4f] dark:text-[#6ea2ff]'
                : 'border-[#dce5f0] bg-white text-[#475b75] hover:bg-[#eef3fa] dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#b6c5dc]'
            }`}
          >
            همه ({toPersianDigits(categoryCounts.all)})
          </button>
          {TERM_CATEGORIES.map((cat) => (
            <div
              key={cat}
              className={`inline-flex items-stretch overflow-hidden rounded-xl border transition-colors ${
                categoryFilter === cat
                  ? 'border-[#bdd2fc] bg-[#eaf1ff] dark:border-[#345995] dark:bg-[#1a2e4f]'
                  : 'border-[#dce5f0] bg-white dark:border-[#24344d] dark:bg-[#131e30]'
              }`}
            >
              <button
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[38px] whitespace-nowrap px-3 text-xs font-medium transition-colors ${
                  categoryFilter === cat
                    ? 'font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]'
                    : 'text-[#475b75] hover:bg-[#eef3fa] dark:text-[#b6c5dc] dark:hover:bg-[#1a283f]'
                }`}
              >
                {cat} ({toPersianDigits(categoryCounts[cat])})
              </button>
              <button
                type="button"
                onClick={() => setTreeCategory(cat)}
                title={`نمایش نمودار درختی ${cat}`}
                aria-label={`نمایش نمودار درختی ${cat}`}
                className="flex min-h-[38px] items-center gap-1 border-r border-[#dce5f0] px-2.5 text-[11px] font-semibold text-[#1d5fd6] hover:bg-[#eaf1ff] dark:border-[#24344d] dark:text-[#6ea2ff] dark:hover:bg-[#1e355c]"
              >
                <GitBranch className="h-3.5 w-3.5" />
                <span>نمایش نمودار</span>
              </button>
            </div>
          ))}
        </div>

        {/* فیلتر وضعیت یادگیری */}
        <div className="inline-flex max-w-full flex-wrap gap-1 self-start rounded-xl bg-[#eef3fa] p-1 dark:bg-[#1a283f]">
          {(
            [
              ['all', 'همه'],
              ['learned', 'یاد گرفته‌ام'],
              ['review', 'نیاز به مرور'],
              ['unmarked', 'مرورنشده'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`min-h-[36px] whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                statusFilter === key
                  ? 'bg-white font-semibold text-[#1d5fd6] shadow-xs dark:bg-[#131e30] dark:text-[#6ea2ff]'
                  : 'text-[#475b75] hover:text-[#132238] dark:text-[#94a8c4] dark:hover:text-[#e6eef9]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-3 tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
        نمایش {toPersianDigits(filteredTerms.length)} از {toPersianDigits(LEGAL_TERMS.length)} اصطلاح
      </div>

      {filteredTerms.length === 0 ? (
        <div className="rounded-2xl border border-[#dce5f0] bg-white px-5 py-9 text-center dark:border-[#24344d] dark:bg-[#131e30]">
          <p className="mb-1 font-semibold text-[#132238] dark:text-[#e6eef9]">
            اصطلاحی با این مشخصات پیدا نشد
          </p>
          <p className="mb-4 text-sm text-[#475b75] dark:text-[#94a8c4]">
            عبارت جستجو را تغییر دهید یا فیلترها را به حالت پیش‌فرض برگردانید.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('all');
              setCategoryFilter('all');
              onClearFocus();
            }}
            className="min-h-[44px] rounded-xl bg-[#eef3fa] px-4 py-2 text-sm font-semibold text-[#132238] dark:bg-[#1e2d45] dark:text-[#e6eef9]"
          >
            نمایش همه اصطلاحات
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredTerms.map((item, itemIdx) => {
            const status = statuses[item.id];
            const isLearned = status === 'learned';
            const isReview = status === 'review';

            const handleOpenFocus = () => {
              const focusItems = filteredTerms.map((t) => ({
                id: t.id,
                categoryLabel: t.article
                  ? `اصطلاح حقوقی · ${t.category} · ${t.article}`
                  : `اصطلاح حقوقی · ${t.category}`,
                subtitle: t.latin,
                title: t.term,
                mainText: t.definition,
                blocks:
                  t.examples.length > 0
                    ? [
                        {
                          heading: 'مثال‌های کاربردی از زندگی روزمره',
                          bullets: t.examples,
                          tone: 'highlight' as const,
                        },
                      ]
                    : undefined,
              }));
              openFocusReader(focusItems, itemIdx);
            };

            return (
              <article
                key={item.id}
                className={`relative flex flex-col gap-3 rounded-[16px] border-r-[3px] border-r-[#C9A96E] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-none ${
                  isLearned
                    ? 'bg-[rgba(201,169,110,0.05)]! dark:bg-[rgba(201,169,110,0.08)]!'
                    : 'bg-white dark:bg-[#1E1E1E]'
                }`}
              >
                {isLearned && (
                  <span
                    title="یادگرفته‌شده"
                    aria-label="یادگرفته‌شده"
                    className="absolute top-3.5 left-3.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#C9A96E]/20 text-[#C9A96E]"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                )}
                <div>
                  <div
                    className={`mb-1.5 flex flex-wrap items-center justify-between gap-1.5 text-[13px] text-[#6B6B6B] dark:text-[#A3A3A3] ${
                      isLearned ? 'pl-7' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>{item.category}</span>
                      {item.article && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="legal-badge-num text-[11px]">
                            {item.article}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span dir="ltr" className="font-mono text-[11px] text-[#1d5fd6] dark:text-[#6ea2ff]">
                        {item.latin}
                      </span>
                      <button
                        type="button"
                        onClick={handleOpenFocus}
                        title="باز کردن در حالت مطالعه"
                        aria-label={`باز کردن ${item.term} در حالت مطالعه`}
                        className="flex min-h-[28px] items-center gap-1 rounded-lg border border-[#dce5f0] bg-[#f5f8fc] px-2 text-[11px] font-semibold text-[#475b75] hover:border-[#1d5fd6] hover:text-[#1d5fd6] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#b6c5dc] dark:hover:border-[#6ea2ff] dark:hover:text-[#6ea2ff]"
                      >
                        <Maximize2 className="h-3 w-3" />
                        <span>حالت مطالعه</span>
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenFocus}
                    className="text-right text-lg font-semibold text-[#1B2A4A] hover:text-[#2A3F6A] dark:text-[#E0E0E0] dark:hover:text-[#C9A96E]"
                  >
                    {item.term}
                  </button>
                </div>

                <p className="text-sm leading-7 text-[#132238] dark:text-[#d5e0f0]">
                  {item.definition}
                </p>

                <div className="space-y-1.5 rounded-xl bg-[#eef3fa] px-3.5 py-2.5 text-xs leading-6 text-[#475b75] dark:bg-[#1a283f] dark:text-[#b6c5dc]">
                  {item.examples.map((ex, idx) => (
                    <div key={idx}>
                      <span className="ml-1 font-semibold text-[#132238] dark:text-[#e6eef9]">
                        {item.examples.length > 1 ? `مثال ${toPersianDigits(idx + 1)}:` : 'مثال:'}
                      </span>
                      {ex}
                    </div>
                  ))}
                </div>

                <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleStatus(item.id, 'learned')}
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      isLearned
                        ? 'border-[#b3e4cf] bg-[#eaf8f2] text-[#0d7a4f] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]'
                        : 'border-[#dce5f0] bg-white text-[#475b75] hover:bg-[#eef3fa] dark:border-[#2c3f5e] dark:bg-[#131e30] dark:text-[#cbd5e1]'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                    <span>یاد گرفتم</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleStatus(item.id, 'review')}
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      isReview
                        ? 'border-[#f7d9a4] bg-[#fef6e7] text-[#a86400] dark:border-[#6e4c17] dark:bg-[#33240d] dark:text-[#fbbf24]'
                        : 'border-[#dce5f0] bg-white text-[#475b75] hover:bg-[#eef3fa] dark:border-[#2c3f5e] dark:bg-[#131e30] dark:text-[#cbd5e1]'
                    }`}
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>نیاز به مرور</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <TermTreeModal
        category={treeCategory}
        onClose={() => setTreeCategory(null)}
        onSelectTermName={(termName) => {
          setCategoryFilter('all');
          setStatusFilter('all');
          setSearchQuery(termName);
        }}
      />
    </section>
  );
}
