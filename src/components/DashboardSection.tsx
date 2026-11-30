import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  Check,
  Flame,
  Lightbulb,
  Maximize2,
  RefreshCw,
  Scale,
} from 'lucide-react';
import { useFocusMode } from '../context/FocusModeContext';
import { LAWS_LIBRARY, LawArticle } from '../data/lawsData';
import { DAILY_LEGAL_TIPS } from '../data/rulingsAndTemplatesData';
import { LEGAL_TERMS, LegalTerm } from '../data/termsData';
import { DailyChallengeState, WeakPointItem } from '../types/studyProgress';
import { shuffleArray, toPersianDigits } from '../utils/persian';
import { ExamResultRecord } from './QuizSection';
import { TermStatus } from './TermsSection';

export type LawStatus = 'reviewed' | 'review';

interface DashboardSectionProps {
  termStatuses: Record<string, TermStatus>;
  lawStatuses: Record<string, LawStatus>;
  examHistory: ExamResultRecord[];
  weeklyCompletedDays: Record<string, boolean>;
  weakPoints?: WeakPointItem[];
  dailyChallenge?: DailyChallengeState;
  onCompleteDailyStep?: (step: 'term' | 'law') => void;
  onRemoveWeakPoint?: (id: string) => void;
  onMarkTermLearned: (id: string) => void;
  onMarkLawReviewed: (id: string) => void;
  onNavigate: (
    tab:
      | 'terms'
      | 'laws'
      | 'analysis'
      | 'quiz'
      | 'topicPractice'
      | 'flashcards'
      | 'latin'
      | 'notes'
      | 'planner'
      | 'chat'
      | 'rulings'
      | 'templates'
  ) => void;
}

const WEEK_DAYS = [
  { id: 'day-0', label: 'ش' },
  { id: 'day-1', label: 'ی' },
  { id: 'day-2', label: 'د' },
  { id: 'day-3', label: 'س' },
  { id: 'day-4', label: 'چ' },
  { id: 'day-5', label: 'پ' },
  { id: 'day-6', label: 'ج' },
];

export default function DashboardSection({
  termStatuses,
  lawStatuses,
  examHistory,
  weeklyCompletedDays,
  weakPoints = [],
  dailyChallenge,
  onCompleteDailyStep,
  onRemoveWeakPoint,
  onMarkTermLearned,
  onMarkLawReviewed,
  onNavigate,
}: DashboardSectionProps) {
  const { openFocusReader } = useFocusMode();
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  const [tipIndex, setTipIndex] = useState(dayOfYear % DAILY_LEGAL_TIPS.length);
  const [refreshSeed, setRefreshSeed] = useState(0);

  const termsLearnedCount = useMemo(
    () => LEGAL_TERMS.filter((t) => termStatuses[t.id] === 'learned').length,
    [termStatuses]
  );
  const lawsReviewedCount = useMemo(
    () => LAWS_LIBRARY.filter((l) => lawStatuses[l.id] === 'reviewed').length,
    [lawStatuses]
  );

  const termsPct = Math.round((termsLearnedCount / LEGAL_TERMS.length) * 100);
  const lawsPct = Math.round((lawsReviewedCount / LAWS_LIBRARY.length) * 100);

  const avgExamScore = useMemo(() => {
    if (examHistory.length === 0) return 0;
    const sum = examHistory.reduce((acc, item) => acc + item.percent, 0);
    return Math.round(sum / examHistory.length);
  }, [examHistory]);

  // مرور امروز: ۵ اصطلاح + ۳ ماده نیازمند مرور (با جایگزین تصادفی در صورت خالی بودن)
  const todayReview = useMemo(() => {
    void refreshSeed;
    const reviewTerms = LEGAL_TERMS.filter((t) => termStatuses[t.id] === 'review');
    const reviewLaws = LAWS_LIBRARY.filter((l) => lawStatuses[l.id] === 'review');

    const pickedTerms: LegalTerm[] =
      reviewTerms.length > 0
        ? shuffleArray(reviewTerms).slice(0, 5)
        : shuffleArray(LEGAL_TERMS).slice(0, 5);

    const pickedLaws: LawArticle[] =
      reviewLaws.length > 0
        ? shuffleArray(reviewLaws).slice(0, 3)
        : shuffleArray(LAWS_LIBRARY).slice(0, 3);

    return {
      terms: pickedTerms,
      laws: pickedLaws,
      hasMarkedTerms: reviewTerms.length > 0,
      hasMarkedLaws: reviewLaws.length > 0,
    };
  }, [termStatuses, lawStatuses, refreshSeed]);

  const weeklyDoneCount = WEEK_DAYS.filter((d) => weeklyCompletedDays[d.id]).length;

  const dailyTerm = useMemo(
    () =>
      dailyChallenge
        ? LEGAL_TERMS.find((t) => t.id === dailyChallenge.todayTermId) ?? LEGAL_TERMS[0]
        : null,
    [dailyChallenge]
  );

  const dailyLaw = useMemo(
    () =>
      dailyChallenge
        ? LAWS_LIBRARY.find((l) => l.id === dailyChallenge.todayLawId) ?? LAWS_LIBRARY[0]
        : null,
    [dailyChallenge]
  );

  const dailyStepsDoneCount = dailyChallenge
    ? (dailyChallenge.todayTermDone ? 1 : 0) + (dailyChallenge.todayLawDone ? 1 : 0)
    : 0;
  const dailyCompleted = Boolean(
    dailyChallenge?.todayTermDone && dailyChallenge?.todayLawDone
  );

  return (
    <section aria-labelledby="heading-dashboard" className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 id="heading-dashboard" className="text-2xl font-bold text-[#1B2A4A] dark:text-[#E0E0E0]">
          داشبورد مطالعه حقوق
        </h1>
        <span className="text-[13px] text-[#6B6B6B] dark:text-[#A3A3A3]">
          دانشگاه شخصی دانشجوی ترم اول حقوق
        </span>
      </div>

      {/* پیشرفت کلی مطالعه */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('terms')}
          className="legal-card-hover flex flex-col justify-between rounded-[16px] border border-[rgba(201,169,110,0.28)] border-r-[3px] border-r-[#C9A96E] bg-white p-5 text-right shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all hover:bg-[#FCFBF9] dark:bg-[#1E1E1E] dark:shadow-none"
        >
          <div className="mb-2 flex items-center justify-between text-[13px] text-[#6B6B6B] dark:text-[#A3A3A3]">
            <span>اصطلاحات یادگرفته‌شده</span>
            <span className="tabular-nums font-bold text-[#1B2A4A] dark:text-[#C9A96E]">
              {toPersianDigits(termsPct)}٪
            </span>
          </div>
          <div className="mb-2.5 tabular-nums text-lg font-bold text-[#1B2A4A] dark:text-[#E0E0E0]">
            {toPersianDigits(termsLearnedCount)} از {toPersianDigits(LEGAL_TERMS.length)}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4] dark:bg-[#2A2A2A]">
            <div
              className="legal-progress-fill h-full rounded-full bg-[#1B2A4A] dark:bg-[#C9A96E]"
              style={{ width: `${termsPct}%` }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('laws')}
          className="legal-card-hover flex flex-col justify-between rounded-[16px] border border-[rgba(201,169,110,0.28)] border-r-[3px] border-r-[#C9A96E] bg-white p-5 text-right shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all hover:bg-[#FCFBF9] dark:bg-[#1E1E1E] dark:shadow-none"
        >
          <div className="mb-2 flex items-center justify-between text-[13px] text-[#6B6B6B] dark:text-[#A3A3A3]">
            <span>مواد قانونی مرورشده</span>
            <span className="tabular-nums font-bold text-[#1B2A4A] dark:text-[#C9A96E]">
              {toPersianDigits(lawsPct)}٪
            </span>
          </div>
          <div className="mb-2.5 tabular-nums text-lg font-bold text-[#1B2A4A] dark:text-[#E0E0E0]">
            {toPersianDigits(lawsReviewedCount)} از {toPersianDigits(LAWS_LIBRARY.length)}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4] dark:bg-[#2A2A2A]">
            <div
              className="legal-progress-fill h-full rounded-full bg-[#C9A96E]"
              style={{ width: `${lawsPct}%` }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('quiz')}
          className="legal-card-hover flex flex-col justify-between rounded-[16px] border border-[rgba(201,169,110,0.28)] border-r-[3px] border-r-[#C9A96E] bg-white p-5 text-right shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all hover:bg-[#FCFBF9] dark:bg-[#1E1E1E] dark:shadow-none"
        >
          <div className="mb-2 flex items-center justify-between text-[13px] text-[#6B6B6B] dark:text-[#A3A3A3]">
            <span>آزمون‌های انجام‌شده</span>
            <span className="tabular-nums font-bold text-[#1B2A4A] dark:text-[#C9A96E]">
              میانگین {toPersianDigits(avgExamScore)}٪
            </span>
          </div>
          <div className="mb-2.5 tabular-nums text-lg font-bold text-[#1B2A4A] dark:text-[#E0E0E0]">
            {toPersianDigits(examHistory.length)} آزمون
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4] dark:bg-[#2A2A2A]">
            <div
              className="legal-progress-fill h-full rounded-full bg-[#1B2A4A] dark:bg-[#C9A96E]"
              style={{ width: `${avgExamScore}%` }}
            />
          </div>
        </button>
      </div>

      {/* چالش روزانه: یک اصطلاح جدید + یک ماده کوتاه + امتیاز تداوم مطالعه */}
      {dailyChallenge && dailyTerm && dailyLaw && (
        <div
          aria-labelledby="heading-daily-challenge"
          className={`rounded-[16px] border border-[rgba(201,169,110,0.35)] border-r-[3px] border-r-[#C9A96E] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-colors dark:shadow-none ${
            dailyCompleted
              ? 'bg-[rgba(201,169,110,0.06)] dark:bg-[#1F1D18]'
              : 'bg-white dark:bg-[#1E1E1E]'
          }`}
        >
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 shrink-0 text-[#C9A96E]" />
                <h2
                  id="heading-daily-challenge"
                  className="text-lg font-semibold text-[#1B2A4A] dark:text-[#E0E0E0]"
                >
                  چالش روزانه
                </h2>
              </div>
              <p className="mt-0.5 text-[13px] text-[#6B6B6B] dark:text-[#A3A3A3]">
                هر روز یک اصطلاح حقوقی جدید و یک ماده قانونی کوتاه برای تداوم مطالعه
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[13px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B2A4A] dark:text-[#C9A96E]">
                <Flame className="h-4 w-4 text-[#C9A96E]" />
                <span className="tabular-nums">
                  {toPersianDigits(dailyChallenge.streakCount)} روز تداوم
                </span>
              </span>
              <span aria-hidden="true" className="text-[#C9A96E]/60">
                ·
              </span>
              <span className="legal-badge-num text-xs">
                امتیاز تداوم: {toPersianDigits(dailyChallenge.totalPoints)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {/* اصطلاح جدید امروز */}
            <div
              className={`flex flex-col justify-between gap-3 rounded-[12px] border p-4 transition-colors ${
                dailyChallenge.todayTermDone
                  ? 'border-[rgba(201,169,110,0.45)] bg-[rgba(201,169,110,0.07)] dark:bg-[#26221A]'
                  : 'border-[rgba(201,169,110,0.22)] bg-[#FAFAF8] dark:border-[rgba(201,169,110,0.2)] dark:bg-[#252525]'
              }`}
            >
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-[#6B6B6B] dark:text-[#A3A3A3]">
                  <span>اصطلاح روز · {dailyTerm.category}</span>
                  <span dir="ltr" className="font-mono text-[11px] text-[#1B2A4A] dark:text-[#C9A96E]">
                    {dailyTerm.latin}
                  </span>
                </div>
                <div className="text-base font-semibold text-[#1B2A4A] dark:text-[#E0E0E0]">
                  {dailyTerm.term}
                </div>
                <p className="mt-1 text-[13px] leading-7 text-[#2C2C2C] dark:text-[#CFCFCF]">
                  {dailyTerm.definition}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    openFocusReader(
                      [
                        {
                          id: dailyTerm.id,
                          categoryLabel: dailyTerm.article
                            ? `چالش روزانه · ${dailyTerm.category} · ${dailyTerm.article}`
                            : `چالش روزانه · ${dailyTerm.category}`,
                          subtitle: dailyTerm.latin,
                          title: dailyTerm.term,
                          mainText: dailyTerm.definition,
                          blocks:
                            dailyTerm.examples.length > 0
                              ? [
                                  {
                                    heading: 'مثال‌های کاربردی',
                                    bullets: dailyTerm.examples,
                                    tone: 'highlight',
                                  },
                                ]
                              : undefined,
                        },
                      ],
                      0
                    )
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[8px] border border-[rgba(201,169,110,0.35)] px-2.5 text-xs font-medium text-[#6B6B6B] hover:text-[#1B2A4A] dark:text-[#A3A3A3] dark:hover:text-[#C9A96E]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>حالت مطالعه</span>
                </button>

                <button
                  type="button"
                  disabled={dailyChallenge.todayTermDone}
                  onClick={() => onCompleteDailyStep?.('term')}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] px-3.5 text-xs font-semibold transition-colors ${
                    dailyChallenge.todayTermDone
                      ? 'border border-[rgba(201,169,110,0.45)] bg-white/80 text-[#7D5E2A] dark:bg-[#1E1E1E] dark:text-[#C9A96E]'
                      : 'bg-[#1B2A4A] text-white hover:bg-[#2A3F6A] dark:bg-[#C9A96E] dark:text-[#121212]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>
                    {dailyChallenge.todayTermDone ? 'اصطلاح مرور شد' : 'مرور و ثبت اصطلاح'}
                  </span>
                </button>
              </div>
            </div>

            {/* ماده قانونی کوتاه امروز */}
            <div
              className={`flex flex-col justify-between gap-3 rounded-[12px] border p-4 transition-colors ${
                dailyChallenge.todayLawDone
                  ? 'border-[rgba(201,169,110,0.45)] bg-[rgba(201,169,110,0.07)] dark:bg-[#26221A]'
                  : 'border-[rgba(201,169,110,0.22)] bg-[#FAFAF8] dark:border-[rgba(201,169,110,0.2)] dark:bg-[#252525]'
              }`}
            >
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-[#6B6B6B] dark:text-[#A3A3A3]">
                  <span>ماده کوتاه روز · {dailyLaw.lawName}</span>
                  <span className="legal-badge-num text-[11px]">
                    {dailyLaw.articleNumber}
                  </span>
                </div>
                <div className="text-base font-semibold text-[#1B2A4A] dark:text-[#E0E0E0]">
                  {dailyLaw.title}
                </div>
                <p className="mt-1 text-[13px] leading-7 text-[#2C2C2C] dark:text-[#CFCFCF]">
                  {dailyLaw.simpleText}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    openFocusReader(
                      [
                        {
                          id: dailyLaw.id,
                          categoryLabel: `چالش روزانه · ${dailyLaw.lawName} · ${dailyLaw.articleNumber}`,
                          title: dailyLaw.title,
                          mainText: dailyLaw.simpleText,
                          blocks: [
                            {
                              heading: 'مثال کاربردی',
                              body: dailyLaw.example,
                              tone: 'highlight',
                            },
                          ],
                        },
                      ],
                      0
                    )
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-[8px] border border-[rgba(201,169,110,0.35)] px-2.5 text-xs font-medium text-[#6B6B6B] hover:text-[#1B2A4A] dark:text-[#A3A3A3] dark:hover:text-[#C9A96E]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>حالت مطالعه</span>
                </button>

                <button
                  type="button"
                  disabled={dailyChallenge.todayLawDone}
                  onClick={() => onCompleteDailyStep?.('law')}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] px-3.5 text-xs font-semibold transition-colors ${
                    dailyChallenge.todayLawDone
                      ? 'border border-[rgba(201,169,110,0.45)] bg-white/80 text-[#7D5E2A] dark:bg-[#1E1E1E] dark:text-[#C9A96E]'
                      : 'bg-[#1B2A4A] text-white hover:bg-[#2A3F6A] dark:bg-[#C9A96E] dark:text-[#121212]'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>
                    {dailyChallenge.todayLawDone ? 'ماده مرور شد' : 'مرور و ثبت ماده'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span
                className={
                  dailyCompleted
                    ? 'font-semibold text-[#1B2A4A] dark:text-[#C9A96E]'
                    : 'text-[#6B6B6B] dark:text-[#A3A3A3]'
                }
              >
                {dailyCompleted
                  ? 'چالش امروز تکمیل شد؛ ۱۰ امتیاز «تداوم مطالعه» به حساب شما افزوده گردید.'
                  : 'با مرور هر دو مورد بالا، امتیاز «تداوم مطالعه» امروز (+۱۰ امتیاز) ثبت می‌شود.'}
              </span>
              <span className="tabular-nums font-bold text-[#1B2A4A] dark:text-[#C9A96E]">
                {toPersianDigits(dailyStepsDoneCount)} از ۲ مورد
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4] dark:bg-[#2A2A2A]">
              <div
                className="legal-progress-fill h-full rounded-full bg-[#C9A96E]"
                style={{ width: `${(dailyStepsDoneCount / 2) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* نکته حقوقی روز (سرمه‌ای آرام با متن سفید) + نمودار پیشرفت هفتگی */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-[16px] border border-[rgba(201,169,110,0.35)] border-r-[3px] border-r-[#C9A96E] bg-[#1B2A4A] p-5 text-white shadow-[0_4px_16px_rgba(27,42,74,0.14)] dark:bg-[#0D1B2A] dark:shadow-none">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[#C9A96E]">
                <Lightbulb className="h-4 w-4 text-[#C9A96E]" />
                <span>نکته حقوقی روز</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setTipIndex((i) => (i + 1) % DAILY_LEGAL_TIPS.length)
                }
                className="min-h-[34px] rounded-[8px] border border-[#C9A96E]/35 px-2.5 text-xs font-medium text-[#C9A96E] transition-colors hover:bg-white/10"
              >
                نکته بعدی
              </button>
            </div>
            <p className="text-[15px] leading-[1.9] text-white/95">
              {DAILY_LEGAL_TIPS[tipIndex]}
            </p>
          </div>
        </div>

        <div className="rounded-[16px] border border-[rgba(201,169,110,0.28)] border-r-[3px] border-r-[#C9A96E] bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:bg-[#1E1E1E] dark:shadow-none">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#1B2A4A] dark:text-[#E0E0E0]">
              پیشرفت برنامه هفتگی
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="tabular-nums text-xs font-bold text-[#1B2A4A] hover:underline dark:text-[#C9A96E]"
            >
              مدیریت برنامه ({toPersianDigits(weeklyDoneCount)}/۷ روز)
            </button>
          </div>
          <div className="grid grid-cols-7 items-end gap-2 pt-2">
            {WEEK_DAYS.map((day) => {
              const done = Boolean(weeklyCompletedDays[day.id]);
              return (
                <div key={day.id} className="flex flex-col items-center gap-1.5">
                  <div className="flex h-20 w-full items-end rounded-[8px] bg-[#F4F3EF] p-1 dark:bg-[#262626]">
                    <div
                      className={`w-full rounded-[6px] transition-all ${
                        done ? 'h-full bg-[#1B2A4A] dark:bg-[#C9A96E]' : 'h-2 bg-[#D8D3C8] dark:bg-[#3A3A3A]'
                      }`}
                    />
                  </div>
                  <span className="text-xs font-medium text-[#6B6B6B] dark:text-[#A3A3A3]">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* مرور امروز: ۵ اصطلاح + ۳ ماده قانونی */}
      <div className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#132238] dark:text-[#e6eef9]">
              مرور امروز (۵ اصطلاح + ۳ ماده قانونی)
            </h2>
            <p className="text-xs text-[#6c7f99] dark:text-[#94a8c4]">
              {todayReview.hasMarkedTerms || todayReview.hasMarkedLaws
                ? 'بر اساس مواردی که «نیاز به مرور دارم» علامت زده‌اید (و تکمیل خودکار در صورت نیاز)'
                : 'پیشنهاد تصادفی امروز برای گرم نگه داشتن ذهن (می‌توانید موارد دشوار را علامت بزنید)'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRefreshSeed((s) => s + 1)}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#dce5f0] px-3 text-xs font-semibold text-[#475b75] hover:bg-[#eef3fa] dark:border-[#2c3f5e] dark:text-[#cbd5e1] dark:hover:bg-[#1e2d45]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>چینش تازه</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>۵ اصطلاح منتخب امروز</span>
            </div>
            <div className="space-y-2.5">
              {todayReview.terms.map((t) => {
                const isLearned = termStatuses[t.id] === 'learned';
                return (
                  <div
                    key={t.id}
                    className="flex items-start justify-between gap-3 rounded-xl bg-[#f5f8fc] p-3 dark:bg-[#1a283f]"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
                        {t.term}
                      </div>
                      <p className="mt-0.5 text-xs leading-6 text-[#475b75] dark:text-[#b6c5dc]">
                        {t.definition}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onMarkTermLearned(t.id)}
                      aria-label={`یاد گرفتم: ${t.term}`}
                      className={`flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold ${
                        isLearned
                          ? 'border-[#b3e4cf] bg-[#eaf8f2] text-[#0d7a4f] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]'
                          : 'border-[#dce5f0] bg-white text-[#475b75] hover:bg-[#eef3fa] dark:border-[#2c3f5e] dark:bg-[#131e30] dark:text-[#cbd5e1]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{isLearned ? 'ثبت شد' : 'یاد گرفتم'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#0d7a4f] dark:text-[#4ade80]">
              <Scale className="h-3.5 w-3.5" />
              <span>۳ ماده قانونی منتخب امروز</span>
            </div>
            <div className="space-y-2.5">
              {todayReview.laws.map((law) => {
                const isDone = lawStatuses[law.id] === 'reviewed';
                return (
                  <div
                    key={law.id}
                    className="flex items-start justify-between gap-3 rounded-xl bg-[#f5f8fc] p-3 dark:bg-[#1a283f]"
                  >
                    <div>
                      <div className="text-xs text-[#6B6B6B] dark:text-[#A3A3A3]">
                        {law.lawName} ·{' '}
                        <span className="legal-badge-num text-[11px]">
                          {law.articleNumber}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
                        {law.title}
                      </div>
                      <p className="mt-0.5 text-xs leading-6 text-[#475b75] dark:text-[#b6c5dc]">
                        {law.simpleText}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onMarkLawReviewed(law.id)}
                      aria-label={`مرور کردم: ${law.title}`}
                      className={`flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold ${
                        isDone
                          ? 'border-[#b3e4cf] bg-[#eaf8f2] text-[#0d7a4f] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]'
                          : 'border-[#dce5f0] bg-white text-[#475b75] hover:bg-[#eef3fa] dark:border-[#2c3f5e] dark:bg-[#131e30] dark:text-[#cbd5e1]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{isDone ? 'مرور شد' : 'مرور کردم'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* لیست ضعف (نیاز به مرور امروز از تحلیل امتحان) */}
      {weakPoints.length > 0 && (
        <div className="rounded-2xl border border-[#f5d5a7] bg-white p-5 shadow-xs dark:border-[#5e4724] dark:bg-[#131e30]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#9a5b0c] dark:text-[#fbbf24]">
              <AlertCircle className="h-4 w-4" />
              <span>
                نیاز به مرور امروز — لیست ضعف ({toPersianDigits(weakPoints.length)} مورد)
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('topicPractice')}
              className="text-xs font-semibold text-[#1d5fd6] hover:underline dark:text-[#6ea2ff]"
            >
              تمرین موضوعی مجدد
            </button>
          </div>

          <div className="space-y-2.5">
            {weakPoints.map((wp) => (
              <div
                key={wp.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl bg-[#fff9ef] p-3.5 dark:bg-[#241b0e]"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-[#9a5b0c] dark:text-[#fbbf24]">
                    {wp.topic} · مفهوم: {wp.concept}
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
                    {wp.question}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[#0d7a4f] dark:text-[#4ade80]">
                    پاسخ صحیح: {wp.correctAnswer}
                  </div>
                  <p className="mt-0.5 text-xs leading-6 text-[#475b75] dark:text-[#cbd5e1]">
                    {wp.explanation}
                  </p>
                </div>

                {onRemoveWeakPoint && (
                  <button
                    type="button"
                    onClick={() => onRemoveWeakPoint(wp.id)}
                    className="flex min-h-[38px] shrink-0 items-center gap-1 rounded-lg border border-[#b3e4cf] bg-[#eaf8f2] px-3 text-xs font-semibold text-[#0d7a4f] hover:bg-[#d8f3e7] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>مرور کردم</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="pt-1 text-center text-xs text-[#6c7f99] dark:text-[#94a8c4]">
        این اپ توسط بنیامین انصاری ساخته شده است.
      </p>
    </section>
  );
}
