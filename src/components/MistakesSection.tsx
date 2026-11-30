import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookX,
  Check,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import { MistakeEntry, SimilarPracticeQuestion } from '../types/studyProgress';
import { toPersianDigits } from '../utils/persian';

interface MistakesSectionProps {
  mistakes: MistakeEntry[];
  onUpdateMistakeAnalysis: (
    id: string,
    payload: {
      mistakeReason: string;
      similarQuestion: SimilarPracticeQuestion;
    }
  ) => void;
  onMasterMistake: (id: string) => void;
  onGoToQuiz: () => void;
}

type OriginFilter = 'all' | 'آزمونک' | 'تحلیل حقوقی';

export default function MistakesSection({
  mistakes,
  onUpdateMistakeAnalysis,
  onMasterMistake,
  onGoToQuiz,
}: MistakesSectionProps) {
  const [originFilter, setOriginFilter] = useState<OriginFilter>('all');
  const [loadingIds, setLoadingIds] = useState<Record<string, boolean>>({});
  const [errorIds, setErrorIds] = useState<Record<string, string>>({});
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, number>>({});
  const inFlightRef = useRef<Set<string>>(new Set());

  const analyzeMistake = async (item: MistakeEntry) => {
    if (inFlightRef.current.has(item.id)) return;
    inFlightRef.current.add(item.id);
    setLoadingIds((prev) => ({ ...prev, [item.id]: true }));
    setErrorIds((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });

    try {
      const response = await fetch('/api/diagnose-mistake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: item.question,
          chosenAnswer: item.chosenAnswer,
          correctAnswer: item.correctAnswer,
          ruleExplanation: item.ruleExplanation,
          sourceRef: item.sourceRef,
        }),
      });

      const data = (await response.json()) as {
        mistakeReason?: string;
        similarQuestion?: SimilarPracticeQuestion;
        error?: string;
      };

      if (!response.ok || !data.mistakeReason || !data.similarQuestion) {
        setErrorIds((prev) => ({
          ...prev,
          [item.id]:
            data.error || 'خطا در تحلیل علت اشتباه. لطفاً دوباره تلاش کنید.',
        }));
        return;
      }

      onUpdateMistakeAnalysis(item.id, {
        mistakeReason: data.mistakeReason,
        similarQuestion: data.similarQuestion,
      });
    } catch {
      setErrorIds((prev) => ({
        ...prev,
        [item.id]: 'خطا در برقراری ارتباط با سرور برای تحلیل اشتباه.',
      }));
    } finally {
      inFlightRef.current.delete(item.id);
      setLoadingIds((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    }
  };

  // تولید خودکار علت اشتباه و سوال تمرینی مشابه برای موارد تحلیل‌نشده (یکی‌یکی با نظم)
  useEffect(() => {
    const nextPending = mistakes.find(
      (m) =>
        (!m.mistakeReason || !m.similarQuestion) &&
        !inFlightRef.current.has(m.id) &&
        !errorIds[m.id]
    );
    if (!nextPending) return;
    void analyzeMistake(nextPending);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mistakes, errorIds]);

  const visibleMistakes = useMemo(() => {
    if (originFilter === 'all') return mistakes;
    return mistakes.filter((m) => m.origin === originFilter);
  }, [mistakes, originFilter]);

  const quizCount = mistakes.filter((m) => m.origin === 'آزمونک').length;
  const analysisCount = mistakes.filter((m) => m.origin === 'تحلیل حقوقی').length;

  return (
    <section aria-labelledby="heading-mistakes" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1
          id="heading-mistakes"
          className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
        >
          دفتر اشتباهات
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(mistakes.length)} مورد نیازمند تمرین
        </span>
      </div>

      <p className="text-xs leading-6 text-[#475b75] dark:text-[#b6c5dc]">
        تمام پاسخ‌های اشتباه شما در آزمونک و تمرین تحلیل حقوقی به صورت خودکار اینجا ثبت می‌شوند، علت اشتباه بررسی می‌شود و یک سوال مشابه برای رفع اشکال در اختیارتان قرار می‌گیرد.
      </p>

      {mistakes.length > 0 && (
        <div className="inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-[#eef3fa] p-1 dark:bg-[#1a283f]">
          {(
            [
              ['all', `همه (${toPersianDigits(mistakes.length)})`],
              ['آزمونک', `آزمونک (${toPersianDigits(quizCount)})`],
              ['تحلیل حقوقی', `تحلیل حقوقی (${toPersianDigits(analysisCount)})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setOriginFilter(key)}
              className={`min-h-[38px] whitespace-nowrap rounded-lg px-3 text-xs font-medium transition-colors ${
                originFilter === key
                  ? 'bg-white font-semibold text-[#1d5fd6] shadow-xs dark:bg-[#131e30] dark:text-[#6ea2ff]'
                  : 'text-[#475b75] hover:text-[#132238] dark:text-[#94a8c4]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {mistakes.length === 0 ? (
        <div className="rounded-2xl border border-[#dce5f0] bg-white p-8 text-center shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
          <div className="mb-2 flex justify-center text-[#0d7a4f] dark:text-[#4ade80]">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 className="mb-1 text-base font-bold text-[#132238] dark:text-[#e6eef9]">
            دفتر اشتباهات شما خالی است
          </h2>
          <p className="mb-4 text-xs leading-6 text-[#475b75] dark:text-[#94a8c4]">
            هر سوالی را در آزمونک یا تحلیل حقوقی اشتباه پاسخ دهید به صورت خودکار اینجا ثبت می‌شود تا علتش را یاد بگیرید.
          </p>
          <button
            type="button"
            onClick={onGoToQuiz}
            className="min-h-[44px] rounded-xl bg-[#1d5fd6] px-5 text-xs font-semibold text-white hover:bg-[#174eb4]"
          >
            رفتن به آزمونک
          </button>
        </div>
      ) : visibleMistakes.length === 0 ? (
        <div className="rounded-2xl border border-[#dce5f0] bg-white p-6 text-center text-xs text-[#6c7f99] dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#94a8c4]">
          موردی در این بخش ثبت نشده است.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleMistakes.map((item) => {
            const isLoading = Boolean(loadingIds[item.id]);
            const errMsg = errorIds[item.id];
            const chosenPracticeIdx = practiceAnswers[item.id];
            const practiceAnswered = chosenPracticeIdx !== undefined;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                    <BookX className="h-3.5 w-3.5 text-[#bf2d2d] dark:text-[#f87171]" />
                    <span className="font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
                      {item.origin}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.sourceRef}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {toPersianDigits(item.wrongCount)} بار اشتباه · {item.recordedAt}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onMasterMistake(item.id)}
                    className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#b3e4cf] bg-[#eaf8f2] px-3 text-xs font-semibold text-[#0d7a4f] hover:bg-[#d7f1e6] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>تسلط یافتم</span>
                  </button>
                </div>

                <h2 className="mb-3 text-sm font-bold leading-7 text-[#132238] sm:text-base dark:text-[#e6eef9]">
                  {item.question}
                </h2>

                <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#f3c1c1] bg-[#fdf0f0] px-3 py-2 text-xs leading-6 text-[#bf2d2d] dark:border-[#6e2727] dark:bg-[#2b1414] dark:text-[#f87171]">
                    <span className="font-bold">پاسخ اشتباه شما:</span>{' '}
                    {item.chosenAnswer}
                  </div>
                  <div className="rounded-xl border border-[#b3e4cf] bg-[#eaf8f2] px-3 py-2 text-xs leading-6 text-[#0d7a4f] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]">
                    <span className="font-bold">پاسخ صحیح:</span>{' '}
                    {item.correctAnswer}
                  </div>
                </div>

                {/* علت اشتباه تولیدشده توسط هوش مصنوعی */}
                <div className="mb-3 rounded-xl border border-[#bdd2fc] bg-[#eaf1ff]/75 p-3.5 dark:border-[#345995] dark:bg-[#1a2e4f]">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>علت اشتباه:</span>
                    </div>
                    {errMsg && (
                      <button
                        type="button"
                        onClick={() => void analyzeMistake(item)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-[#1d5fd6] hover:underline dark:text-[#6ea2ff]"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>تلاش مجدد</span>
                      </button>
                    )}
                  </div>

                  {item.mistakeReason ? (
                    <p className="text-xs leading-6 text-[#132238] sm:text-sm dark:text-[#e6eef9]">
                      {item.mistakeReason}
                    </p>
                  ) : isLoading ? (
                    <p className="text-xs text-[#475b75] dark:text-[#b6c5dc]">
                      در حال تحلیل علت اشتباه و ساخت سوال تمرینی مشابه...
                    </p>
                  ) : errMsg ? (
                    <p className="text-xs text-[#bf2d2d] dark:text-[#f87171]">
                      {errMsg}
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void analyzeMistake(item)}
                      className="text-xs font-semibold text-[#1d5fd6] hover:underline dark:text-[#6ea2ff]"
                    >
                      دریافت علت اشتباه و سوال مشابه
                    </button>
                  )}
                </div>

                {/* ۱ سوال تمرینی مشابه */}
                {item.similarQuestion && (
                  <div className="rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-3.5 dark:border-[#24344d] dark:bg-[#1a283f]">
                    <div className="mb-1.5 text-xs font-bold text-[#132238] dark:text-[#e6eef9]">
                      سوال تمرینی مشابه:
                    </div>
                    <p className="mb-2.5 text-xs font-semibold leading-6 text-[#132238] sm:text-sm dark:text-[#e6eef9]">
                      {item.similarQuestion.question}
                    </p>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {item.similarQuestion.options.map((opt, optIdx) => {
                        const isCorrect =
                          optIdx === item.similarQuestion!.correctIndex;
                        const isChosen = chosenPracticeIdx === optIdx;
                        let optClass =
                          'border-[#dce5f0] bg-white text-[#132238] hover:border-[#bdd2fc] dark:border-[#2c3f5e] dark:bg-[#131e30] dark:text-[#e6eef9]';
                        if (practiceAnswered) {
                          if (isCorrect) {
                            optClass =
                              'border-[#b3e4cf] bg-[#eaf8f2] font-semibold text-[#0d7a4f] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]';
                          } else if (isChosen) {
                            optClass =
                              'border-[#f3c1c1] bg-[#fdf0f0] text-[#bf2d2d] dark:border-[#6e2727] dark:bg-[#2b1414] dark:text-[#f87171]';
                          } else {
                            optClass =
                              'border-[#dce5f0] bg-white/60 text-[#6c7f99] dark:border-[#24344d] dark:bg-[#131e30]/60 dark:text-[#7a90ad]';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={practiceAnswered}
                            onClick={() =>
                              setPracticeAnswers((prev) => ({
                                ...prev,
                                [item.id]: optIdx,
                              }))
                            }
                            className={`flex min-h-[42px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-right text-xs leading-5 transition-colors ${optClass}`}
                          >
                            <span>
                              {toPersianDigits(optIdx + 1)}. {opt}
                            </span>
                            {practiceAnswered && isCorrect && (
                              <Check className="h-3.5 w-3.5 shrink-0" />
                            )}
                            {practiceAnswered && !isCorrect && isChosen && (
                              <X className="h-3.5 w-3.5 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {practiceAnswered && item.similarQuestion.explanation && (
                      <p className="mt-2.5 text-xs leading-6 text-[#475b75] dark:text-[#cbd5e1]">
                        <span className="font-bold text-[#132238] dark:text-[#e6eef9]">
                          توضیح:
                        </span>{' '}
                        {item.similarQuestion.explanation}
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
