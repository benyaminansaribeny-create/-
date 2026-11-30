import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ExternalLink,
  FileQuestion,
  FileText,
  Mic,
  Play,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  MY_RESOURCE_TABS,
  MY_RESOURCES_LIST,
  MyResourceItem,
  MyResourceTabId,
  ResourceSourceType,
} from '../data/learningResourcesData';
import { toPersianDigits } from '../utils/persian';

interface SuggestedResourceItem {
  id: string;
  tab: MyResourceTabId;
  text: string;
  createdAt: string;
}

const SUGGESTIONS_STORAGE_KEY = 'hamrah_suggested_resources_v1';

function loadSuggestedResources(): SuggestedResourceItem[] {
  try {
    const raw = localStorage.getItem(SUGGESTIONS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SuggestedResourceItem[]) : [];
  } catch {
    return [];
  }
}

function getTabIcon(tab: MyResourceTabId) {
  switch (tab) {
    case 'videos':
      return Play;
    case 'exams':
      return FileQuestion;
    case 'notes':
      return FileText;
    case 'podcasts':
      return Mic;
  }
}

function getSourceBadgeClass(source: ResourceSourceType) {
  switch (source) {
    case 'آپارات':
      return 'bg-[#F4F3EF] text-[#1B2A4A] dark:bg-[#262626] dark:text-[#C9A96E]';
    case 'YouTube':
      return 'bg-[#F9F2F2] text-[#8B3A3A] dark:bg-[#2B1C1C] dark:text-[#D47A7A]';
    case 'ایتا':
      return 'bg-[#FAF6ED] text-[#7D5E2A] dark:bg-[#2A2419] dark:text-[#C9A96E]';
    case 'سایت':
      return 'bg-[#F0EFEA] text-[#1B2A4A] dark:bg-[#262626] dark:text-[#C9A96E]';
  }
}

function extractSafeUrl(text: string): string | null {
  const trimmed = text.trim();
  const match = trimmed.match(/https?:\/\/[^\s]+/i);
  if (!match) return null;
  try {
    const parsed = new URL(match[0]);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

interface LearningResourcesSectionProps {
  onOpenJurists?: () => void;
  onOpenBooks?: () => void;
}

export default function LearningResourcesSection({
  onOpenJurists,
  onOpenBooks,
}: LearningResourcesSectionProps) {
  const [activeTab, setActiveTab] = useState<MyResourceTabId>('videos');
  const [suggestedList, setSuggestedList] = useState<SuggestedResourceItem[]>(
    () => loadSuggestedResources()
  );
  const [isSuggestOpen, setIsSuggestOpen] = useState(false);
  const [suggestionInput, setSuggestionInput] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(
        SUGGESTIONS_STORAGE_KEY,
        JSON.stringify(suggestedList)
      );
    } catch {
      /* ignore storage errors */
    }
  }, [suggestedList]);

  const tabCounts = useMemo(() => {
    const counts: Record<MyResourceTabId, number> = {
      videos: 0,
      exams: 0,
      notes: 0,
      podcasts: 0,
    };
    MY_RESOURCES_LIST.forEach((item) => {
      counts[item.tab] += 1;
    });
    suggestedList.forEach((item) => {
      counts[item.tab] += 1;
    });
    return counts;
  }, [suggestedList]);

  const currentItems = useMemo(
    () => MY_RESOURCES_LIST.filter((item) => item.tab === activeTab),
    [activeTab]
  );

  const currentSuggestions = useMemo(
    () => suggestedList.filter((item) => item.tab === activeTab),
    [suggestedList, activeTab]
  );

  const activeTabMeta = useMemo(
    () => MY_RESOURCE_TABS.find((t) => t.id === activeTab)!,
    [activeTab]
  );

  const handleAddSuggestion = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = suggestionInput.trim();
    if (!cleaned) return;

    const nowLabel = new Intl.DateTimeFormat('fa-IR', {
      month: 'short',
      day: 'numeric',
    }).format(new Date());

    setSuggestedList((prev) => [
      {
        id: `sug-${Date.now()}`,
        tab: activeTab,
        text: cleaned,
        createdAt: nowLabel,
      },
      ...prev,
    ]);
    setSuggestionInput('');
    setIsSuggestOpen(false);
  };

  const handleDeleteSuggestion = (id: string) => {
    setSuggestedList((prev) => prev.filter((item) => item.id !== id));
  };

  const renderResourceCard = (item: MyResourceItem) => {
    const Icon = getTabIcon(item.tab);
    const sourceBadgeClass = getSourceBadgeClass(item.sourceBadge);

    const inner = (
      <>
        <div className="mb-2.5 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#eaf1ff] text-[#1d5fd6] dark:bg-[#1b3258] dark:text-[#6ea2ff]"
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
            <span
              className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${sourceBadgeClass}`}
            >
              {item.sourceBadge}
            </span>
            <span className="rounded-md bg-[#f5f8fc] px-2 py-0.5 text-[11px] font-medium text-[#6c7f99] dark:bg-[#1a283f] dark:text-[#94a8c4]">
              {item.categoryLabel}
            </span>
          </div>

          {item.url ? (
            <span className="flex shrink-0 items-center gap-1 rounded-lg bg-[#f5f8fc] px-2 py-1 text-[11px] font-semibold text-[#1d5fd6] transition-colors group-hover:bg-[#eaf1ff] dark:bg-[#1a283f] dark:text-[#6ea2ff] dark:group-hover:bg-[#223659]">
              <span>باز کردن</span>
              <ExternalLink className="h-3 w-3" />
            </span>
          ) : (
            <span className="shrink-0 rounded-lg bg-[#f5f8fc] px-2 py-1 text-[11px] font-medium text-[#6c7f99] dark:bg-[#1a283f] dark:text-[#94a8c4]">
              {item.isGuide ? 'راهنمای متنی' : 'کانال ایتا'}
            </span>
          )}
        </div>

        <h2 className="mb-1.5 text-sm font-bold leading-6 text-[#132238] group-hover:text-[#1d5fd6] sm:text-base dark:text-[#e6eef9] dark:group-hover:text-[#6ea2ff]">
          {item.title}
        </h2>

        {item.sourceDetail && (
          <div className="mb-1.5 text-[11px] font-semibold text-[#475b75] dark:text-[#94a8c4]">
            {item.sourceDetail}
          </div>
        )}

        <p
          className={`text-xs leading-6 text-[#475b75] sm:text-sm sm:leading-6 dark:text-[#cbd5e1] ${
            item.isGuide ? '' : 'line-clamp-2'
          }`}
          title={item.description}
        >
          {item.description}
        </p>
      </>
    );

    if (item.url) {
      return (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex flex-col justify-between rounded-2xl border border-[#dce5f0] bg-white p-4 text-right shadow-xs transition-all hover:border-[#1d5fd6] hover:shadow-sm sm:p-5 dark:border-[#24344d] dark:bg-[#131e30] dark:hover:border-[#6ea2ff]"
        >
          {inner}
        </a>
      );
    }

    return (
      <div
        key={item.id}
        className={`flex flex-col justify-between rounded-2xl border p-4 text-right sm:p-5 ${
          item.isGuide
            ? 'border-dashed border-[#c7d6ea] bg-[#fbfdff] dark:border-[#334b6e] dark:bg-[#111b2b]'
            : 'border-[#dce5f0] bg-white shadow-xs dark:border-[#24344d] dark:bg-[#131e30]'
        }`}
      >
        {inner}
      </div>
    );
  };

  return (
    <section aria-labelledby="heading-my-resources" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1
            id="heading-my-resources"
            className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
          >
            منابع من
          </h1>
          <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
            {toPersianDigits(MY_RESOURCES_LIST.length + suggestedList.length)} منبع آموزشی
          </span>
        </div>

        {(onOpenJurists || onOpenBooks) && (
          <div className="flex flex-wrap items-center gap-2">
            {onOpenJurists && (
              <button
                type="button"
                onClick={onOpenJurists}
                className="flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#bdd2fc] bg-[#eaf1ff] px-3 text-xs font-bold text-[#1d5fd6] transition-colors hover:bg-[#dce8ff] dark:border-[#345995] dark:bg-[#1b3258] dark:text-[#6ea2ff]"
              >
                <Users className="h-3.5 w-3.5" />
                <span>حقوقدانان مشهور</span>
              </button>
            )}
            {onOpenBooks && (
              <button
                type="button"
                onClick={onOpenBooks}
                className="flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#dce5f0] bg-white px-3 text-xs font-semibold text-[#475b75] transition-colors hover:border-[#1d5fd6] hover:text-[#1d5fd6] dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#cbd5e1]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>کتابخانه کتاب‌های حقوقی</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* یادآوری منابع شخص ثالث */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-2xl border border-[#f2d6a2] bg-[#fffaf0] p-3.5 text-xs leading-6 text-[#7c4a03] dark:border-[#5c4218] dark:bg-[#241b0c] dark:text-[#fcd38d]"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#d97706] dark:text-[#fbbf24]" />
        <p>
          منابع زیر از پلتفرم‌های شخص ثالث هستند، در دسترس بودن ممکن است تغییر کند. توصیه می‌شود با محتوای درسی وبسایت ترکیب شود.
        </p>
      </div>

      {/* ۴ تب افقی با اسکرول در موبایل */}
      <div
        role="tablist"
        aria-label="دسته‌بندی منابع من"
        className="flex gap-1.5 overflow-x-auto rounded-2xl border border-[#dce5f0] bg-white p-1.5 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]"
      >
        {MY_RESOURCE_TABS.map((tab) => {
          const Icon = getTabIcon(tab.id);
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveTab(tab.id);
                setIsSuggestOpen(false);
              }}
              className={`flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors duration-200 ${
                active
                  ? 'bg-[#1d5fd6] text-white shadow-xs'
                  : 'text-[#475b75] hover:bg-[#eef3fa] hover:text-[#132238] dark:text-[#b6c5dc] dark:hover:bg-[#1a283f] dark:hover:text-[#e6eef9]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
              <span
                className={`rounded-md px-1.5 py-0.5 tabular-nums text-[10px] ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-[#eef3fa] text-[#6c7f99] dark:bg-[#1a283f] dark:text-[#94a8c4]'
                }`}
              >
                {toPersianDigits(tabCounts[tab.id])}
              </span>
            </button>
          );
        })}
      </div>

      {/* کارت‌های تب فعال */}
      <div role="tabpanel" aria-label={activeTabMeta.label} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {currentItems.map(renderResourceCard)}

          {currentSuggestions.map((sug) => {
            const TabIcon = getTabIcon(sug.tab);
            const url = extractSafeUrl(sug.text);
            return (
              <div
                key={sug.id}
                className="flex flex-col justify-between rounded-2xl border border-[#b3e4cf] bg-[#f7fdf9] p-4 text-right shadow-xs sm:p-5 dark:border-[#1e6346] dark:bg-[#0e261c]"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#eaf8f2] text-[#0d7a4f] dark:bg-[#103626] dark:text-[#4ade80]"
                      >
                        <TabIcon className="h-3.5 w-3.5" />
                      </span>
                      <span className="rounded-md bg-[#eaf8f2] px-2 py-0.5 text-[11px] font-bold text-[#0d7a4f] dark:bg-[#103626] dark:text-[#4ade80]">
                        پیشنهاد شما
                      </span>
                      <span className="rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-medium text-[#6c7f99] dark:bg-[#131e30] dark:text-[#94a8c4]">
                        {activeTabMeta.categoryLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteSuggestion(sug.id)}
                      aria-label="حذف پیشنهاد"
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6c7f99] hover:bg-[#fdf0f0] hover:text-[#bf2d2d] dark:hover:bg-[#381616] dark:hover:text-[#f87171]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1d5fd6] hover:underline dark:text-[#6ea2ff]"
                    >
                      <span className="break-all">{sug.text}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  ) : (
                    <p className="text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
                      {sug.text}
                    </p>
                  )}
                </div>

                <div className="mt-2 text-[11px] text-[#6c7f99] dark:text-[#94a8c4]">
                  ذخیره‌شده در {sug.createdAt}
                </div>
              </div>
            );
          })}
        </div>

        {/* بخش پیشنهاد منبع جدید در پایین هر تب */}
        <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
          {!isSuggestOpen ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                منبع مفیدی برای «{activeTabMeta.label}» می‌شناسید؟ به لیست شخصی خود اضافه کنید.
              </p>
              <button
                type="button"
                onClick={() => setIsSuggestOpen(true)}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#bdd2fc] bg-[#eaf1ff] px-4 text-xs font-bold text-[#1d5fd6] transition-colors hover:bg-[#dce8ff] dark:border-[#345995] dark:bg-[#1b3258] dark:text-[#6ea2ff] dark:hover:bg-[#234070]"
              >
                <Plus className="h-4 w-4" />
                <span>پیشنهاد منبع جدید</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleAddSuggestion} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="suggest-resource-input"
                  className="text-xs font-bold text-[#132238] dark:text-[#e6eef9]"
                >
                  پیشنهاد منبع جدید برای {activeTabMeta.label}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsSuggestOpen(false);
                    setSuggestionInput('');
                  }}
                  aria-label="بستن فرم پیشنهاد"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6c7f99] hover:bg-[#eef3fa] dark:hover:bg-[#1a283f]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="suggest-resource-input"
                  type="text"
                  required
                  value={suggestionInput}
                  onChange={(e) => setSuggestionInput(e.target.value)}
                  placeholder="نام منبع یا لینک کامل (مثلاً https://...)"
                  className="min-h-[44px] flex-1 rounded-xl border border-[#dce5f0] bg-[#f5f8fc] px-3.5 text-sm text-[#132238] placeholder:text-[#6c7f99] focus:border-[#1d5fd6] focus:outline-none dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#e6eef9]"
                />
                <button
                  type="submit"
                  className="min-h-[44px] shrink-0 rounded-xl bg-[#1d5fd6] px-5 text-xs font-bold text-white transition-colors hover:bg-[#174eb4]"
                >
                  ذخیره پیشنهاد
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
