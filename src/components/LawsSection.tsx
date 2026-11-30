import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Maximize2,
  Mic,
  MicOff,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useFocusMode } from '../context/FocusModeContext';
import { LAW_BOOKS, LawBookName, LAWS_LIBRARY } from '../data/lawsData';
import { LEGAL_TERMS } from '../data/termsData';
import {
  normalizePersian,
  normalizeSpokenLawQuery,
  toPersianDigits,
} from '../utils/persian';
import { LawStatus } from './DashboardSection';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

interface LawsSectionProps {
  lawStatuses: Record<string, LawStatus>;
  onToggleLawStatus: (id: string, nextStatus: LawStatus) => void;
  onJumpToTerm: (termId: string) => void;
}

export default function LawsSection({
  lawStatuses,
  onToggleLawStatus,
  onJumpToTerm,
}: LawsSectionProps) {
  const { openFocusReader } = useFocusMode();
  const [query, setQuery] = useState('');
  const [selectedLaw, setSelectedLaw] = useState<'all' | LawBookName>('all');
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const handleToggleVoiceSearch = () => {
    setVoiceError(null);

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError(
        'مرورگر شما از جستجوی صوتی پشتیبانی نمی‌کند. لطفاً از کروم یا اج استفاده کنید یا عبارت را تایپ نمایید.'
      );
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = 'fa-IR';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i][0]?.transcript || '';
        }
        const parsed = normalizeSpokenLawQuery(combined);
        if (parsed) {
          setQuery(parsed);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError(
            'دسترسی به میکروفون مجاز نشد. لطفاً اجازه میکروفون را در مرورگر فعال کنید.'
          );
        } else if (event.error === 'no-speech') {
          setVoiceError(
            'صدایی دریافت نشد؛ دوباره دکمه میکروفون را بزنید و شماره ماده یا موضوع را بگویید.'
          );
        } else if (event.error !== 'aborted') {
          setVoiceError('خطا در تشخیص صدا رخ داد. لطفاً دوباره تلاش کنید.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError('امکان راه‌اندازی جستجوی صوتی در این مرورگر وجود ندارد.');
    }
  };

  const termMap = useMemo(() => {
    const map: Record<string, string> = {};
    LEGAL_TERMS.forEach((t) => {
      map[t.id] = t.term;
    });
    return map;
  }, []);

  const filteredLaws = useMemo(() => {
    const q = normalizePersian(query);
    return LAWS_LIBRARY.filter((item) => {
      if (selectedLaw !== 'all' && item.lawName !== selectedLaw) return false;
      if (!q) return true;
      const haystack = normalizePersian(
        `${item.lawName} ${item.articleNumber} ${item.title} ${item.simpleText} ${item.example}`
      );
      return haystack.includes(q);
    });
  }, [query, selectedLaw]);

  return (
    <section aria-labelledby="heading-laws">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 id="heading-laws" className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]">
          کتابخانه قوانین پایه
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(filteredLaws.length)} از {toPersianDigits(LAWS_LIBRARY.length)} ماده قانونی
        </span>
      </div>

      <div className="mb-4 flex flex-col gap-3">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#6B6B6B]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی شماره ماده (مثلاً ۱۹۰)، نام قانون یا جستجوی صوتی..."
            aria-label="جستجو در مواد قانونی"
            className={`min-h-[46px] w-full rounded-[12px] border border-[rgba(201,169,110,0.3)] bg-white pr-10 text-sm text-[#2C2C2C] placeholder:text-[#6B6B6B] focus:border-[#1B2A4A] focus:outline-none dark:bg-[#1E1E1E] dark:text-[#F2F2F2] ${
              query ? 'pl-22' : 'pl-12'
            }`}
          />

          <div className="absolute left-1.5 flex items-center gap-1">
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="پاک کردن جستجو"
                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[8px] text-[#6B6B6B] hover:bg-[#F4F3EF] dark:hover:bg-[#262626]"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleVoiceSearch}
              aria-label={isListening ? 'توقف جستجوی صوتی' : 'جستجوی صوتی با میکروفون'}
              title={isListening ? 'در حال گوش دادن... برای توقف کلیک کنید' : 'جستجوی صوتی (مثلاً: ماده ۱۹۰)'}
              className={`flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[8px] border transition-colors ${
                isListening
                  ? 'border-[#8B3A3A] bg-[#F9F2F2] text-[#8B3A3A] dark:border-[#D47A7A] dark:bg-[#2B1C1C] dark:text-[#D47A7A]'
                  : 'border-[rgba(201,169,110,0.35)] bg-[#FAFAF8] text-[#1B2A4A] hover:bg-[#F4F3EF] dark:bg-[#262626] dark:text-[#C9A96E]'
              }`}
            >
              {isListening ? (
                <MicOff className="h-4 w-4 animate-pulse" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {isListening && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-2 rounded-[8px] border border-[rgba(201,169,110,0.45)] bg-[#FAF6ED] px-3.5 py-2 text-xs font-medium text-[#1B2A4A] dark:bg-[#262626] dark:text-[#C9A96E]"
          >
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 animate-ping rounded-full bg-[#8B3A3A]" />
              در حال شنیدن صدا... مثلاً بگویید «ماده ۱۹۰» یا «قانون تجارت»
            </span>
            <button
              type="button"
              onClick={handleToggleVoiceSearch}
              className="font-bold text-[#8B3A3A] hover:underline dark:text-[#D47A7A]"
            >
              توقف
            </button>
          </div>
        )}

        {voiceError && (
          <div
            role="alert"
            className="rounded-[8px] border border-[rgba(139,58,58,0.35)] bg-[#F9F2F2] px-3.5 py-2 text-xs text-[#8B3A3A] dark:bg-[#2B1C1C] dark:text-[#D47A7A]"
          >
            {voiceError}
          </div>
        )}

        <div className="inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-[#eef3fa] p-1 dark:bg-[#1a283f]">
          <button
            type="button"
            onClick={() => setSelectedLaw('all')}
            className={`min-h-[38px] whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedLaw === 'all'
                ? 'bg-white font-semibold text-[#1d5fd6] shadow-xs dark:bg-[#131e30] dark:text-[#6ea2ff]'
                : 'text-[#475b75] hover:text-[#132238] dark:text-[#94a8c4]'
            }`}
          >
            همه قوانین ({toPersianDigits(LAWS_LIBRARY.length)})
          </button>
          {LAW_BOOKS.map((book) => (
            <button
              key={book}
              type="button"
              onClick={() => setSelectedLaw(book)}
              className={`min-h-[38px] whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedLaw === book
                  ? 'bg-white font-semibold text-[#1d5fd6] shadow-xs dark:bg-[#131e30] dark:text-[#6ea2ff]'
                  : 'text-[#475b75] hover:text-[#132238] dark:text-[#94a8c4]'
              }`}
            >
              {book}
            </button>
          ))}
        </div>
      </div>

      {filteredLaws.length === 0 ? (
        <div className="rounded-2xl border border-[#dce5f0] bg-white px-5 py-9 text-center dark:border-[#24344d] dark:bg-[#131e30]">
          <p className="mb-1 font-semibold text-[#132238] dark:text-[#e6eef9]">
            ماده قانونی با این جستجو پیدا نشد
          </p>
          <p className="mb-4 text-sm text-[#475b75] dark:text-[#94a8c4]">
            شماره ماده یا موضوع را تغییر دهید و دوباره بررسی کنید.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedLaw('all');
            }}
            className="min-h-[44px] rounded-xl bg-[#eef3fa] px-4 py-2 text-sm font-semibold text-[#132238] dark:bg-[#1e2d45] dark:text-[#e6eef9]"
          >
            نمایش همه قوانین
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredLaws.map((law, lawIdx) => {
            const st = lawStatuses[law.id];
            const isReviewed = st === 'reviewed';
            const isReview = st === 'review';

            const handleOpenFocus = () => {
              const focusItems = filteredLaws.map((l) => ({
                id: l.id,
                categoryLabel: `${l.lawName} · ${l.articleNumber}`,
                title: l.title,
                mainText: l.simpleText,
                blocks: [
                  {
                    heading: 'مثال کاربردی',
                    body: l.example,
                    tone: 'highlight' as const,
                  },
                ],
              }));
              openFocusReader(focusItems, lawIdx);
            };

            return (
              <article
                key={law.id}
                className={`relative flex flex-col gap-3 rounded-[16px] border-r-[3px] border-r-[#C9A96E] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-none ${
                  isReviewed
                    ? 'bg-[rgba(201,169,110,0.05)]! dark:bg-[rgba(201,169,110,0.08)]!'
                    : 'bg-white dark:bg-[#1E1E1E]'
                }`}
              >
                {isReviewed && (
                  <span
                    title="مرورشده"
                    aria-label="مرورشده"
                    className="absolute top-3.5 left-3.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#C9A96E]/20 text-[#C9A96E]"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                )}
                <div>
                  <div
                    className={`mb-1.5 flex flex-wrap items-center justify-between gap-1.5 text-[13px] text-[#6B6B6B] dark:text-[#A3A3A3] ${
                      isReviewed ? 'pl-7' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <BookOpen className="h-4 w-4 text-[#1B2A4A] dark:text-[#C9A96E]" />
                      <span className="font-semibold text-[#1B2A4A] dark:text-[#C9A96E]">
                        {law.lawName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="legal-badge-num text-[11px]">
                        {law.articleNumber}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenFocus}
                      title="باز کردن در حالت مطالعه"
                      aria-label={`باز کردن ${law.articleNumber} در حالت مطالعه`}
                      className="flex min-h-[28px] items-center gap-1 rounded-lg border border-[#dce5f0] bg-[#f5f8fc] px-2 text-[11px] font-semibold text-[#475b75] hover:border-[#1d5fd6] hover:text-[#1d5fd6] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#b6c5dc] dark:hover:border-[#6ea2ff] dark:hover:text-[#6ea2ff]"
                    >
                      <Maximize2 className="h-3 w-3" />
                      <span>حالت مطالعه</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenFocus}
                    className="text-right text-lg font-semibold text-[#1B2A4A] hover:text-[#2A3F6A] dark:text-[#E0E0E0] dark:hover:text-[#C9A96E]"
                  >
                    {law.title}
                  </button>
                </div>

                <p className="text-sm leading-7 text-[#132238] dark:text-[#d5e0f0]">
                  {law.simpleText}
                </p>

                <div className="rounded-xl bg-[#eef3fa] px-3.5 py-2.5 text-xs leading-6 text-[#475b75] dark:bg-[#1a283f] dark:text-[#b6c5dc]">
                  <span className="ml-1 font-semibold text-[#132238] dark:text-[#e6eef9]">
                    مثال کاربردی:
                  </span>
                  {law.example}
                </div>

                {law.relatedTermIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-[#6c7f99] dark:text-[#94a8c4]">اصطلاحات مرتبط:</span>
                    {law.relatedTermIds.map((tid) => {
                      const label = termMap[tid];
                      if (!label) return null;
                      return (
                        <button
                          key={tid}
                          type="button"
                          onClick={() => onJumpToTerm(tid)}
                          className="font-semibold text-[#1d5fd6] underline-offset-4 hover:underline dark:text-[#6ea2ff]"
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleLawStatus(law.id, 'reviewed')}
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      isReviewed
                        ? 'border-[#b3e4cf] bg-[#eaf8f2] text-[#0d7a4f] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]'
                        : 'border-[#dce5f0] bg-white text-[#475b75] hover:bg-[#eef3fa] dark:border-[#2c3f5e] dark:bg-[#131e30] dark:text-[#cbd5e1]'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                    <span>مرور کردم</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleLawStatus(law.id, 'review')}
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
    </section>
  );
}
