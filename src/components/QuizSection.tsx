import { useEffect, useMemo, useState } from 'react';
import { BookX, Clock, Layers, RotateCcw, Trophy } from 'lucide-react';
import { LAWS_LIBRARY } from '../data/lawsData';
import {
  BAR_EXAM_QUESTIONS,
  BarExamQuestion,
  ExamLevel,
  LEGAL_SCENARIOS,
} from '../data/scenariosData';
import { LEGAL_TERMS } from '../data/termsData';
import {
  LEITNER_INTERVAL_DAYS,
  LeitnerLevel,
  LeitnerQuestionRecord,
} from '../types/studyProgress';
import { formatTimer, shuffleArray, toPersianDigits } from '../utils/persian';
import LegalConfetti from './LegalConfetti';
import { GeneratedQuestionItem } from './NotesUploadSection';

export interface ExamResultRecord {
  id: string;
  level: ExamLevel;
  dateLabel: string;
  score: number;
  total: number;
  percent: number;
  elapsedSeconds: number;
}

interface QuizSectionProps {
  examHistory: ExamResultRecord[];
  customQuestions?: GeneratedQuestionItem[];
  leitnerMap: Record<string, LeitnerQuestionRecord>;
  mistakesCount: number;
  onRecordExam: (record: ExamResultRecord) => void;
  onRecordQuizAttempt: (
    results: Array<{
      question: BarExamQuestion;
      chosenIndex: number | undefined;
      isCorrect: boolean;
    }>
  ) => void;
  onGoToMistakes: () => void;
}

const EXAM_DURATION = 120; // ۲ دقیقه

const LEVEL_LABELS: Record<ExamLevel, string> = {
  easy: 'آسان (ترم ۱)',
  medium: 'متوسط (ترم ۲-۳)',
  hard: 'سخت (آمادگی آزمون)',
};

function generateExamQuestions(
  level: ExamLevel,
  customQuestions: GeneratedQuestionItem[] = [],
  notesOnly = false
): BarExamQuestion[] {
  const customMapped: BarExamQuestion[] = customQuestions.map((cq) => ({
    id: cq.id,
    level,
    source: `جزوه: ${cq.sourceName}`,
    question: cq.question,
    options: cq.options,
    correctIndex: cq.correctIndex,
    explanation: cq.explanation,
  }));

  if (notesOnly && customMapped.length > 0) {
    return shuffleArray(customMapped).slice(0, 10);
  }

  const curated = BAR_EXAM_QUESTIONS.filter((q) => q.level === level);

  // سوالات تولیدی از اصطلاحات با شناسه پایدار برای الگوریتم لایتنر
  const termPool = shuffleArray(LEGAL_TERMS).slice(0, 4).map((t) => {
    const distractors = shuffleArray(
      LEGAL_TERMS.filter((o) => o.id !== t.id)
    ).slice(0, 3);
    const choices = shuffleArray([t, ...distractors]);
    return {
      id: `gen-t-${t.id}`,
      level,
      source: t.article || t.category,
      question:
        level === 'easy'
          ? `کدام اصطلاح حقوقی با تعریف «${t.definition}» مطابقت دارد؟`
          : `کدام گزینه تعریف دقیق «${t.term}» است؟`,
      options: choices.map((c) => (level === 'easy' ? c.term : c.definition)),
      correctIndex: choices.findIndex((c) => c.id === t.id),
      explanation: `${t.term} (${t.article || t.category}): ${t.definition}`,
    };
  });

  // سوالات تولیدی از قوانین
  const lawPool = shuffleArray(LAWS_LIBRARY).slice(0, 3).map((l) => {
    const distractors = shuffleArray(
      LAWS_LIBRARY.filter((o) => o.id !== l.id)
    ).slice(0, 3);
    const choices = shuffleArray([l, ...distractors]);
    return {
      id: `gen-l-${l.id}`,
      level,
      source: `${l.lawName} · ${l.articleNumber}`,
      question: `مفاد «${l.title}» در کدام ماده و قانون آمده است؟`,
      options: choices.map((c) => `${c.articleNumber} ${c.lawName}`),
      correctIndex: choices.findIndex((c) => c.id === l.id),
      explanation: `${l.articleNumber} ${l.lawName}: ${l.simpleText}`,
    };
  });

  // سوالات تولیدی از سناریوها
  const scPool = shuffleArray(LEGAL_SCENARIOS).slice(0, 2).map((s) => {
    const correctIdx = s.options.findIndex((o) => o.isCorrect);
    return {
      id: `gen-s-${s.id}`,
      level,
      source: s.articleRef,
      question: `${s.scenario} — ${s.question}`,
      options: s.options.map((o) => o.label),
      correctIndex: correctIdx,
      explanation: `${s.summaryRule} (${s.articleRef})`,
    };
  });

  const noteSlice = shuffleArray(customMapped).slice(0, 2);
  const combined = shuffleArray([
    ...noteSlice,
    ...curated,
    ...termPool,
    ...lawPool,
    ...scPool,
  ]);
  return combined.slice(0, 10);
}

export default function QuizSection({
  examHistory,
  customQuestions = [],
  leitnerMap,
  mistakesCount,
  onRecordExam,
  onRecordQuizAttempt,
  onGoToMistakes,
}: QuizSectionProps) {
  const [level, setLevel] = useState<ExamLevel>('easy');
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [questions, setQuestions] = useState<BarExamQuestion[] | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION);
  const [finished, setFinished] = useState(false);
  const [celebrationKey, setCelebrationKey] = useState(0);

  const dueLeitnerRecords = useMemo(() => {
    const now = Date.now();
    return Object.values(leitnerMap)
      .filter((r) => r.nextReviewAt <= now)
      .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
  }, [leitnerMap]);

  const leitnerBoxCounts = useMemo(() => {
    const counts: Record<LeitnerLevel, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    Object.values(leitnerMap).forEach((r) => {
      counts[r.level] = (counts[r.level] || 0) + 1;
    });
    return counts;
  }, [leitnerMap]);

  const totalLeitnerCount = Object.keys(leitnerMap).length;

  const finalizeExam = (
    qList: BarExamQuestion[],
    ansMap: Record<number, number>,
    remSeconds: number,
    reviewSession: boolean
  ) => {
    setFinished(true);
    let score = 0;
    const attemptResults: Array<{
      question: BarExamQuestion;
      chosenIndex: number | undefined;
      isCorrect: boolean;
    }> = [];

    qList.forEach((q, i) => {
      const chosen = ansMap[i];
      const isCorrect = chosen === q.correctIndex;
      if (isCorrect) score++;
      attemptResults.push({
        question: q,
        chosenIndex: chosen,
        isCorrect,
      });
    });

    onRecordQuizAttempt(attemptResults);

    if (qList.length > 0 && score === qList.length) {
      setCelebrationKey((k) => k + 1);
    }

    if (!reviewSession) {
      const percent = Math.round((score / qList.length) * 100);
      onRecordExam({
        id: `exam_${Date.now()}`,
        level,
        dateLabel: new Date().toLocaleDateString('fa-IR'),
        score,
        total: qList.length,
        percent,
        elapsedSeconds: EXAM_DURATION - remSeconds,
      });
    }
  };

  useEffect(() => {
    if (!questions || finished || isReviewMode) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [questions, finished, isReviewMode]);

  useEffect(() => {
    if (questions && !finished && !isReviewMode && secondsLeft === 0) {
      finalizeExam(questions, answers, 0, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, questions, finished, isReviewMode]);

  const startExam = (chosenLevel: ExamLevel, notesOnly = false) => {
    setIsReviewMode(false);
    setLevel(chosenLevel);
    setQuestions(generateExamQuestions(chosenLevel, customQuestions, notesOnly));
    setAnswers({});
    setCurrentIdx(0);
    setSecondsLeft(EXAM_DURATION);
    setFinished(false);
  };

  const startLeitnerReview = () => {
    if (dueLeitnerRecords.length === 0) return;
    const mapped: BarExamQuestion[] = dueLeitnerRecords.slice(0, 15).map((r) => ({
      id: r.questionId,
      level: 'easy',
      source: `${r.source} · جعبه ${toPersianDigits(r.level)}`,
      question: r.question,
      options: r.options,
      correctIndex: r.correctIndex,
      explanation: r.explanation,
    }));
    setIsReviewMode(true);
    setQuestions(mapped);
    setAnswers({});
    setCurrentIdx(0);
    setSecondsLeft(EXAM_DURATION);
    setFinished(false);
  };

  return (
    <section aria-labelledby="heading-quiz">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1
          id="heading-quiz"
          className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
        >
          آزمون شبیه‌ساز (وکالت و قضاوت)
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          تکرار فاصله‌دار لایتنر · تایمر ۲ دقیقه‌ای
        </span>
      </div>

      {!questions && (
        <div className="space-y-4">
          {/* کارت مرور امروز (سیستم تکرار فاصله‌دار لایتنر) */}
          <div className="rounded-2xl border border-[#bdd2fc] bg-white p-5 shadow-xs dark:border-[#345995] dark:bg-[#131e30]">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-base font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                <Layers className="h-4 w-4" />
                <span>مرور امروز (الگوریتم لایتنر)</span>
              </div>
              <span className="tabular-nums text-xs font-semibold text-[#475b75] dark:text-[#cbd5e1]">
                {toPersianDigits(dueLeitnerRecords.length)} سوال آماده مرور
              </span>
            </div>

            <p className="mb-3 text-xs leading-6 text-[#475b75] dark:text-[#b6c5dc]">
              با پاسخ صحیح، سطح سوال بالاتر می‌رود (۱ روز ← ۳ روز ← ۷ روز ← ۱۴ روز ← ۳۰ روز) و با پاسخ اشتباه به سطح ۱ برمی‌گردد تا فردا دوباره مرور شود.
            </p>

            {/* نمایش ۵ جعبه لایتنر */}
            <div className="mb-4 grid grid-cols-5 gap-1.5 sm:gap-2">
              {([1, 2, 3, 4, 5] as LeitnerLevel[]).map((lv) => (
                <div
                  key={lv}
                  className="rounded-xl border border-[#dce5f0] bg-[#f5f8fc] px-2 py-2 text-center dark:border-[#24344d] dark:bg-[#1a283f]"
                >
                  <div className="text-[11px] font-bold text-[#132238] dark:text-[#e6eef9]">
                    سطح {toPersianDigits(lv)}
                  </div>
                  <div className="text-[10px] text-[#6c7f99] dark:text-[#94a8c4]">
                    {toPersianDigits(LEITNER_INTERVAL_DAYS[lv])} روزه
                  </div>
                  <div className="mt-1 tabular-nums text-xs font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                    {toPersianDigits(leitnerBoxCounts[lv])}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={dueLeitnerRecords.length === 0}
                onClick={startLeitnerReview}
                className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0d7a4f] px-5 text-sm font-semibold text-white hover:bg-[#0a633f] disabled:opacity-45"
              >
                <RotateCcw className="h-4 w-4" />
                <span>
                  {dueLeitnerRecords.length > 0
                    ? `مرور امروز (${toPersianDigits(dueLeitnerRecords.length)} سوال)`
                    : totalLeitnerCount > 0
                    ? 'مرور امروز تکمیل است'
                    : 'مرور امروز (ابتدا یک آزمون بدهید)'}
                </span>
              </button>

              {mistakesCount > 0 && (
                <button
                  type="button"
                  onClick={onGoToMistakes}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#f3c1c1] bg-[#fdf0f0] px-4 text-xs font-semibold text-[#bf2d2d] hover:bg-[#fbe3e3] dark:border-[#6e2727] dark:bg-[#2b1414] dark:text-[#f87171]"
                >
                  <BookX className="h-4 w-4" />
                  <span>دفتر اشتباهات ({toPersianDigits(mistakesCount)})</span>
                </button>
              )}
            </div>
          </div>

          {/* شروع آزمون جدید */}
          <div className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
            <h2 className="mb-2 text-base font-bold text-[#132238] dark:text-[#e6eef9]">
              انتخاب سطح آزمون ۱۰ سوالی
            </h2>
            <p className="mb-4 text-sm leading-7 text-[#475b75] dark:text-[#b6c5dc]">
              سوالات این آزمون ترکیبی از اصطلاحات پایه، مواد قوانین و سناریوهای تحلیلی هستند و برای هر آزمون ۲ دقیقه زمان دارید.
            </p>

            <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(['easy', 'medium', 'hard'] as ExamLevel[]).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevel(lv)}
                  className={`min-h-[48px] rounded-xl border px-3 text-sm font-semibold transition-colors ${
                    level === lv
                      ? 'border-[#1d5fd6] bg-[#eaf1ff] text-[#1d5fd6] dark:border-[#6ea2ff] dark:bg-[#1a2e4f] dark:text-[#6ea2ff]'
                      : 'border-[#dce5f0] bg-[#f5f8fc] text-[#475b75] hover:bg-[#eef3fa] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#cbd5e1]'
                  }`}
                >
                  {LEVEL_LABELS[lv]}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => startExam(level)}
                className="min-h-[48px] rounded-xl bg-[#1d5fd6] px-6 text-sm font-semibold text-white hover:bg-[#174eb4]"
              >
                شروع آزمون {LEVEL_LABELS[level]}
              </button>

              {customQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => startExam(level, true)}
                  className="min-h-[48px] rounded-xl border border-[#b3e4cf] bg-[#eaf8f2] px-5 text-sm font-semibold text-[#0d7a4f] hover:bg-[#d8f3e7] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]"
                >
                  آزمون از جزوه‌های ذخیره‌شده ({toPersianDigits(customQuestions.length)} سوال)
                </button>
              )}
            </div>
          </div>

          {examHistory.length > 0 && (
            <div className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
              <h3 className="mb-3 text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
                نمودار و تاریخچه آزمون‌های اخیر
              </h3>

              <div className="mb-4 flex h-28 items-end gap-2 rounded-xl bg-[#f5f8fc] p-3 dark:bg-[#1a283f]">
                {examHistory
                  .slice(0, 8)
                  .reverse()
                  .map((rec) => (
                    <div
                      key={rec.id}
                      className="flex flex-1 flex-col items-center justify-end gap-1"
                    >
                      <span className="tabular-nums text-[10px] font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                        {toPersianDigits(rec.percent)}٪
                      </span>
                      <div className="flex h-16 w-full max-w-[32px] items-end rounded-md bg-[#dce5f0] p-0.5 dark:bg-[#24344d]">
                        <div
                          className="w-full rounded-sm bg-[#1d5fd6]"
                          style={{ height: `${Math.max(8, rec.percent)}%` }}
                        />
                      </div>
                    </div>
                  ))}
              </div>

              <div className="space-y-2">
                {examHistory.slice(0, 6).map((rec) => (
                  <div
                    key={rec.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f5f8fc] px-3.5 py-2.5 text-xs dark:bg-[#1a283f]"
                  >
                    <span className="text-[#475b75] dark:text-[#b6c5dc]">
                      {LEVEL_LABELS[rec.level]} · {rec.dateLabel}
                    </span>
                    <span className="tabular-nums font-bold text-[#132238] dark:text-[#e6eef9]">
                      {toPersianDigits(rec.score)} از {toPersianDigits(rec.total)} ({toPersianDigits(rec.percent)}٪)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {questions && !finished && (
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#dce5f0] bg-white px-4 py-3 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
            <div className="tabular-nums text-xs font-semibold text-[#475b75] dark:text-[#b6c5dc]">
              {isReviewMode ? 'مرور امروز (لایتنر)' : LEVEL_LABELS[level]} · سوال{' '}
              {toPersianDigits(currentIdx + 1)} از {toPersianDigits(questions.length)}
            </div>
            {!isReviewMode ? (
              <div
                dir="ltr"
                className={`flex items-center gap-2 rounded-[8px] border px-3 py-1 font-mono tabular-nums text-sm font-bold tracking-wider ${
                  secondsLeft <= 25
                    ? 'border-[rgba(139,58,58,0.45)] bg-[#F9F2F2] text-[#8B3A3A] dark:bg-[#2B1C1C] dark:text-[#D47A7A]'
                    : 'border-[rgba(201,169,110,0.45)] bg-[#FAF6ED] text-[#C9A96E] dark:bg-[#262118] dark:text-[#C9A96E]'
                }`}
              >
                <Clock className="h-4 w-4 shrink-0" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>
            ) : (
              <span className="text-xs font-semibold text-[#0d7a4f] dark:text-[#4ade80]">
                مرور بدون محدودیت زمان
              </span>
            )}
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {questions.map((_, i) => {
              const answered = answers[i] !== undefined;
              const active = i === currentIdx;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentIdx(i)}
                  className={`min-h-[38px] min-w-[38px] tabular-nums rounded-lg border text-xs font-semibold ${
                    active
                      ? 'border-[#1d5fd6] bg-[#1d5fd6] text-white'
                      : answered
                      ? 'border-[#bdd2fc] bg-[#eaf1ff] text-[#1d5fd6] dark:border-[#345995] dark:bg-[#1a2e4f] dark:text-[#6ea2ff]'
                      : 'border-[#dce5f0] bg-white text-[#475b75] dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#b6c5dc]'
                  }`}
                >
                  {toPersianDigits(i + 1)}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
            <div className="mb-2 text-xs text-[#6c7f99] dark:text-[#94a8c4]">
              منبع: {questions[currentIdx].source}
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
                    className={`min-h-[50px] w-full rounded-xl border px-4 py-3 text-right text-sm leading-6 transition-colors ${
                      selected
                        ? 'border-[#1d5fd6] bg-[#eaf1ff] font-semibold text-[#1d5fd6] dark:border-[#6ea2ff] dark:bg-[#1a2e4f] dark:text-[#6ea2ff]'
                        : 'border-[#dce5f0] bg-white text-[#132238] hover:bg-[#eef3fa] dark:border-[#2c3f5e] dark:bg-[#131e30] dark:text-[#e6eef9] dark:hover:bg-[#1a283f]'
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
                  className="min-h-[44px] rounded-xl border border-[#dce5f0] px-4 text-xs font-semibold text-[#475b75] disabled:opacity-40 dark:border-[#2c3f5e] dark:text-[#cbd5e1]"
                >
                  سوال قبلی
                </button>
                <button
                  type="button"
                  disabled={currentIdx === questions.length - 1}
                  onClick={() =>
                    setCurrentIdx((c) => Math.min(questions.length - 1, c + 1))
                  }
                  className="min-h-[44px] rounded-xl bg-[#eef3fa] px-4 text-xs font-semibold text-[#132238] disabled:opacity-40 dark:bg-[#1a283f] dark:text-[#e6eef9]"
                >
                  سوال بعدی
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  finalizeExam(questions, answers, secondsLeft, isReviewMode)
                }
                className="min-h-[44px] rounded-xl bg-[#1d5fd6] px-5 text-xs font-semibold text-white hover:bg-[#174eb4]"
              >
                پایان و ثبت نتیجه لایتنر
              </button>
            </div>
          </div>
        </div>
      )}

      {questions && finished && (() => {
        let correctCount = 0;
        const wrongList: { index: number; q: BarExamQuestion; chosen?: number }[] =
          [];
        questions.forEach((q, idx) => {
          if (answers[idx] === q.correctIndex) correctCount++;
          else wrongList.push({ index: idx, q, chosen: answers[idx] });
        });
        const percent = Math.round((correctCount / questions.length) * 100);
        const wrongCount = questions.length - correctCount;

        return (
          <div className="space-y-4">
            <LegalConfetti triggerKey={celebrationKey} />
            <div className="rounded-2xl border border-[#dce5f0] bg-white p-6 text-center shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
              <div className="mb-2 flex justify-center text-[#C9A96E]">
                <Trophy className="h-8 w-8" />
              </div>
              <div className="text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                {isReviewMode
                  ? 'نتیجه مرور امروز (لایتنر)'
                  : `کارنامه نهایی · ${LEVEL_LABELS[level]}`}
              </div>
              <div className="my-2 tabular-nums text-3xl font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                {toPersianDigits(percent)}٪
              </div>
              {percent === 100 && (
                <div className="mx-auto mb-2.5 max-w-sm rounded-[10px] border border-[rgba(201,169,110,0.45)] bg-[rgba(201,169,110,0.09)] px-3 py-1.5 text-xs font-semibold text-[#1B2A4A] dark:text-[#C9A96E]">
                  درخشش کامل — به تمام سوالات این آزمون پاسخ صحیح دادید.
                </div>
              )}
              <p className="mb-2 tabular-nums text-sm font-semibold text-[#132238] dark:text-[#e6eef9]">
                درست: {toPersianDigits(correctCount)} · غلط/بی‌پاسخ:{' '}
                {toPersianDigits(wrongCount)}
                {!isReviewMode && ` · زمان: ${formatTimer(EXAM_DURATION - secondsLeft)}`}
              </p>
              <p className="mb-4 text-xs text-[#0d7a4f] dark:text-[#4ade80]">
                سطح تکرار فاصله‌دار همه سوالات به‌روز شد و پاسخ‌های اشتباه در دفتر اشتباهات ثبت شدند.
              </p>

              <div className="mx-auto mb-5 h-2.5 max-w-md overflow-hidden rounded-full bg-[#eef3fa] dark:bg-[#1e2d45]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${percent}%`,
                    backgroundColor: percent >= 60 ? '#0d7a4f' : '#1d5fd6',
                  }}
                />
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {!isReviewMode && (
                  <button
                    type="button"
                    onClick={() => startExam(level)}
                    className="min-h-[44px] rounded-xl bg-[#1d5fd6] px-5 text-sm font-semibold text-white"
                  >
                    آزمون جدید در همین سطح
                  </button>
                )}
                {wrongList.some((w) => w.chosen !== undefined) && (
                  <button
                    type="button"
                    onClick={onGoToMistakes}
                    className="min-h-[44px] rounded-xl border border-[#f3c1c1] bg-[#fdf0f0] px-5 text-sm font-semibold text-[#bf2d2d] dark:border-[#6e2727] dark:bg-[#2b1414] dark:text-[#f87171]"
                  >
                    مشاهده در دفتر اشتباهات
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setQuestions(null)}
                  className="min-h-[44px] rounded-xl bg-[#eef3fa] px-5 text-sm font-semibold text-[#132238] dark:bg-[#1a283f] dark:text-[#e6eef9]"
                >
                  بازگشت به صفحه آزمون
                </button>
              </div>
            </div>

            {wrongList.length > 0 && (
              <div className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
                <h3 className="mb-3 text-base font-bold text-[#132238] dark:text-[#e6eef9]">
                  سوالات اشتباه یا بی‌پاسخ ({toPersianDigits(wrongList.length)} مورد)
                </h3>
                <div className="space-y-3">
                  {wrongList.map(({ index, q, chosen }) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-4 dark:border-[#2c3f5e] dark:bg-[#1a283f]"
                    >
                      <div className="mb-1 text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                        سوال {toPersianDigits(index + 1)} · {q.source}
                      </div>
                      <div className="mb-2 text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
                        {q.question}
                      </div>
                      <div className="mb-1 text-xs text-[#bf2d2d] dark:text-[#f87171]">
                        پاسخ شما: {chosen !== undefined ? q.options[chosen] : 'بی‌پاسخ'}
                      </div>
                      <div className="mb-2 text-xs font-semibold text-[#0d7a4f] dark:text-[#4ade80]">
                        پاسخ صحیح: {q.options[q.correctIndex]}
                      </div>
                      <p className="text-xs leading-6 text-[#475b75] dark:text-[#b6c5dc]">
                        {q.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })()}
    </section>
  );
}
