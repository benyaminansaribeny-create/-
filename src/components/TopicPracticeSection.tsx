import { useMemo, useState } from 'react';
import { BarChart3, BookmarkPlus, Check, RotateCcw, Target } from 'lucide-react';
import {
  PRACTICE_TOPICS,
  PracticeTopicId,
  TOPIC_QUESTIONS,
  TopicQuestion,
} from '../data/topicPracticeData';
import { WeakPointItem } from '../types/studyProgress';
import { shuffleArray, toPersianDigits } from '../utils/persian';
import LegalConfetti from './LegalConfetti';

export interface TopicConceptAggregate {
  correct: number;
  total: number;
}

interface TopicPracticeSectionProps {
  weakPoints: WeakPointItem[];
  conceptStats: Record<string, TopicConceptAggregate>;
  onRecordTopicResults: (
    results: Array<{ concept: string; isCorrect: boolean }>
  ) => void;
  onAddWeakPoint: (item: WeakPointItem) => void;
}

export default function TopicPracticeSection({
  weakPoints,
  conceptStats,
  onRecordTopicResults,
  onAddWeakPoint,
}: TopicPracticeSectionProps) {
  const [selectedTopic, setSelectedTopic] = useState<PracticeTopicId>('madani');
  const [questions, setQuestions] = useState<TopicQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const [celebrationKey, setCelebrationKey] = useState(0);

  const weakIds = useMemo(
    () => new Set(weakPoints.map((w) => w.id)),
    [weakPoints]
  );

  const activeTopicInfo = useMemo(
    () => PRACTICE_TOPICS.find((t) => t.id === selectedTopic) ?? PRACTICE_TOPICS[0],
    [selectedTopic]
  );

  const startTopicQuiz = (topicId: PracticeTopicId) => {
    const pool = TOPIC_QUESTIONS.filter((q) => q.topic === topicId);
    const picked = shuffleArray(pool).slice(0, 5);
    setSelectedTopic(topicId);
    setQuestions(picked);
    setAnswers({});
    setCurrentIdx(0);
    setFinished(false);
  };

  const handleFinish = () => {
    if (!questions) return;
    setFinished(true);
    const results = questions.map((q, idx) => ({
      concept: q.concept,
      isCorrect: answers[idx] === q.correctIndex,
    }));
    if (results.length > 0 && results.every((r) => r.isCorrect)) {
      setCelebrationKey((k) => k + 1);
    }
    onRecordTopicResults(results);
  };

  const cumulativeConceptEntries = useMemo(
    () =>
      Object.entries(conceptStats).map(([concept, stat]) => ({
        concept,
        correct: stat.correct,
        total: stat.total,
        percent: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
      })),
    [conceptStats]
  );

  return (
    <section aria-labelledby="heading-topic-practice" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1
          id="heading-topic-practice"
          className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
        >
          تحلیل آزمون و تمرین موضوعی
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          ۵ سوال موضوعی · تحلیل نموداری مفاهیم
        </span>
      </div>

      {/* صفحه انتخاب موضوع */}
      {!questions && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
              <Target className="h-4 w-4 text-[#1d5fd6] dark:text-[#6ea2ff]" />
              <span>موضوع آزمون ۵ سوالی را انتخاب کنید:</span>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {PRACTICE_TOPICS.map((t) => {
                const active = t.id === selectedTopic;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTopic(t.id)}
                    className={`rounded-xl border p-3.5 text-right transition-colors ${
                      active
                        ? 'border-[#1d5fd6] bg-[#eaf1ff] text-[#1d5fd6] dark:border-[#6ea2ff] dark:bg-[#1b3258] dark:text-[#e6eef9]'
                        : 'border-[#dce5f0] bg-[#f5f8fc] text-[#132238] hover:border-[#bdd2fc] dark:border-[#24344d] dark:bg-[#1a283f] dark:text-[#e6eef9]'
                    }`}
                  >
                    <div className="text-sm font-bold">{t.title}</div>
                    <div className="mt-0.5 text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                      {t.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => startTopicQuiz(selectedTopic)}
              className="min-h-[46px] rounded-xl bg-[#1d5fd6] px-6 text-sm font-semibold text-white hover:bg-[#174eb4]"
            >
              شروع تمرین ۵ سوالی ({activeTopicInfo.title})
            </button>
          </div>

          {cumulativeConceptEntries.length > 0 && (
            <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
                <BarChart3 className="h-4 w-4 text-[#1d5fd6] dark:text-[#6ea2ff]" />
                <span>نرخ تسلط کلی شما در مفاهیم دانش</span>
              </div>
              <div className="space-y-2.5">
                {cumulativeConceptEntries.map((row) => (
                  <div key={row.concept} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#132238] dark:text-[#e6eef9]">
                        {row.concept}
                      </span>
                      <span className="tabular-nums font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                        {toPersianDigits(row.percent)}٪ ({toPersianDigits(row.correct)} از{' '}
                        {toPersianDigits(row.total)})
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#eef3fa] dark:bg-[#1e2d45]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.max(4, row.percent)}%`,
                          backgroundColor:
                            row.percent >= 70
                              ? '#1B2A4A'
                              : row.percent >= 40
                              ? '#C9A96E'
                              : '#8B3A3A',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* حین پاسخگویی به ۵ سوال */}
      {questions && !finished && (
        <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
          <div className="mb-3 flex items-center justify-between text-xs text-[#6c7f99] dark:text-[#94a8c4]">
            <span>
              {activeTopicInfo.title} · مفهوم: {questions[currentIdx].concept}
            </span>
            <span className="tabular-nums font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
              سوال {toPersianDigits(currentIdx + 1)} از {toPersianDigits(questions.length)}
            </span>
          </div>

          <h2 className="mb-4 text-base font-bold leading-7 text-[#132238] dark:text-[#e6eef9]">
            {questions[currentIdx].question}
          </h2>

          <div className="flex flex-col gap-2.5">
            {questions[currentIdx].options.map((opt, idx) => {
              const selected = answers[currentIdx] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [currentIdx]: idx }))
                  }
                  className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-right text-sm leading-6 transition-colors ${
                    selected
                      ? 'border-[#1d5fd6] bg-[#eaf1ff] font-semibold text-[#1d5fd6] dark:border-[#6ea2ff] dark:bg-[#1a2e4f] dark:text-[#6ea2ff]'
                      : 'border-[#dce5f0] bg-[#f5f8fc] text-[#132238] hover:border-[#bdd2fc] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#e6eef9]'
                  }`}
                >
                  {toPersianDigits(idx + 1)}. {opt}
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((c) => Math.max(0, c - 1))}
                className="min-h-[42px] rounded-xl border border-[#dce5f0] px-4 text-xs font-semibold text-[#475b75] disabled:opacity-40 dark:border-[#2c3f5e] dark:text-[#cbd5e1]"
              >
                قبلی
              </button>
              <button
                type="button"
                disabled={currentIdx === questions.length - 1}
                onClick={() =>
                  setCurrentIdx((c) => Math.min(questions.length - 1, c + 1))
                }
                className="min-h-[42px] rounded-xl bg-[#eef3fa] px-4 text-xs font-semibold text-[#132238] disabled:opacity-40 dark:bg-[#1a283f] dark:text-[#e6eef9]"
              >
                بعدی
              </button>
            </div>

            <button
              type="button"
              onClick={handleFinish}
              className="min-h-[42px] rounded-xl bg-[#1d5fd6] px-5 text-xs font-semibold text-white hover:bg-[#174eb4]"
            >
              پایان و تحلیل امتحان
            </button>
          </div>
        </div>
      )}

      {/* کارنامه + نمودار میله‌ای مفاهیم دانش + افزودن به لیست ضعف */}
      {questions && finished && (() => {
        const conceptBreakdown: Record<string, { correct: number; total: number }> = {};
        let totalCorrect = 0;
        const wrongItems: Array<{ q: TopicQuestion; chosenIdx?: number }> = [];

        questions.forEach((q, idx) => {
          const isCorrect = answers[idx] === q.correctIndex;
          if (isCorrect) totalCorrect++;
          else wrongItems.push({ q, chosenIdx: answers[idx] });

          if (!conceptBreakdown[q.concept]) {
            conceptBreakdown[q.concept] = { correct: 0, total: 0 };
          }
          conceptBreakdown[q.concept].total += 1;
          if (isCorrect) conceptBreakdown[q.concept].correct += 1;
        });

        const totalPct = Math.round((totalCorrect / questions.length) * 100);
        const conceptRows = Object.entries(conceptBreakdown).map(([concept, st]) => ({
          concept,
          correct: st.correct,
          total: st.total,
          percent: Math.round((st.correct / st.total) * 100),
        }));

        return (
          <div className="space-y-4">
            <LegalConfetti triggerKey={celebrationKey} />
            <div className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
              {totalPct === 100 && (
                <div className="mb-3 rounded-[10px] border border-[rgba(201,169,110,0.45)] bg-[rgba(201,169,110,0.09)] px-3.5 py-2 text-center text-xs font-semibold text-[#1B2A4A] dark:text-[#C9A96E]">
                  امتیاز کامل (۱۰۰٪) — تسلط کامل شما در تمام سوالات این تمرین ثبت شد.
                </div>
              )}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#132238] dark:text-[#e6eef9]">
                    تحلیل عملکرد ({activeTopicInfo.title})
                  </h2>
                  <p className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                    پاسخ صحیح: {toPersianDigits(totalCorrect)} از {toPersianDigits(questions.length)} ({toPersianDigits(totalPct)}٪)
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => startTopicQuiz(selectedTopic)}
                    className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1d5fd6] px-4 text-xs font-semibold text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>تمرین مجدد</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuestions(null)}
                    className="min-h-[40px] rounded-xl bg-[#eef3fa] px-4 text-xs font-semibold text-[#132238] dark:bg-[#1a283f] dark:text-[#e6eef9]"
                  >
                    تغییر موضوع
                  </button>
                </div>
              </div>

              {/* نمودار میله‌ای ساده نرخ صحیح هر مفهوم دانش */}
              <div className="rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-4 dark:border-[#24344d] dark:bg-[#1a283f]">
                <div className="mb-3 flex items-center gap-1.5 text-xs font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                  <BarChart3 className="h-4 w-4" />
                  <span>نمودار نرخ پاسخ صحیح به تفکیک هر مفهوم دانش:</span>
                </div>

                <div className="space-y-3">
                  {conceptRows.map((row) => (
                    <div key={row.concept}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#132238] dark:text-[#e6eef9]">
                          {row.concept}
                        </span>
                        <span className="tabular-nums font-bold text-[#132238] dark:text-[#e6eef9]">
                          {toPersianDigits(row.percent)}٪ ({toPersianDigits(row.correct)}/{toPersianDigits(row.total)})
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-[#dce5f0] dark:bg-[#24344d]">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.max(6, row.percent)}%`,
                            backgroundColor:
                              row.percent === 100
                                ? '#1B2A4A'
                                : row.percent > 0
                                ? '#C9A96E'
                                : '#8B3A3A',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {wrongItems.length > 0 && (
              <div className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
                <h3 className="mb-3 text-base font-bold text-[#132238] dark:text-[#e6eef9]">
                  سوالات نیازمند تقویت ({toPersianDigits(wrongItems.length)} مورد)
                </h3>
                <div className="space-y-3">
                  {wrongItems.map(({ q, chosenIdx }) => {
                    const weakId = `weak:${q.id}`;
                    const alreadyAdded = weakIds.has(weakId);

                    return (
                      <article
                        key={q.id}
                        className="rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-4 dark:border-[#24344d] dark:bg-[#1a283f]"
                      >
                        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
                            مفهوم: {q.concept}
                          </span>
                          <button
                            type="button"
                            disabled={alreadyAdded}
                            onClick={() =>
                              onAddWeakPoint({
                                id: weakId,
                                topic: activeTopicInfo.title,
                                concept: q.concept,
                                question: q.question,
                                correctAnswer: q.options[q.correctIndex],
                                explanation: q.explanation,
                                addedAt: new Date().toLocaleDateString('fa-IR'),
                              })
                            }
                            className={`flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
                              alreadyAdded
                                ? 'border border-[#b3e4cf] bg-[#eaf8f2] text-[#0d7a4f] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]'
                                : 'bg-[#1d5fd6] text-white hover:bg-[#174eb4]'
                            }`}
                          >
                            {alreadyAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>در لیست ضعف ثبت شد</span>
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="h-3.5 w-3.5" />
                                <span>افزودن به لیست ضعف</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="mb-2 text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
                          {q.question}
                        </div>
                        <div className="mb-1 text-xs text-[#bf2d2d] dark:text-[#f87171]">
                          پاسخ شما: {chosenIdx !== undefined ? q.options[chosenIdx] : 'بی‌پاسخ'}
                        </div>
                        <div className="mb-1.5 text-xs font-semibold text-[#0d7a4f] dark:text-[#4ade80]">
                          پاسخ صحیح: {q.options[q.correctIndex]}
                        </div>
                        <p className="text-xs leading-6 text-[#475b75] dark:text-[#b6c5dc]">
                          {q.explanation}
                        </p>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })()}
    </section>
  );
}
