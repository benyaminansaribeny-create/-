import { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  History,
  Lightbulb,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { WRITING_SCENARIOS } from '../data/writingScenariosData';
import { toPersianDigits } from '../utils/persian';

export interface WritingEvaluation {
  strengths: string;
  errors: string;
  suggestion: string;
}

export interface WritingHistoryEntry {
  id: string;
  scenarioId: string;
  scenarioTopic: string;
  scenarioPrompt: string;
  userAnswer: string;
  evaluation: WritingEvaluation;
  dateLabel: string;
}

interface WritingWorkshopSectionProps {
  history: WritingHistoryEntry[];
  onSaveEntry: (entry: WritingHistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export default function WritingWorkshopSection({
  history,
  onSaveEntry,
  onDeleteEntry,
}: WritingWorkshopSectionProps) {
  const [scenarioIdx, setScenarioIdx] = useState<number>(() =>
    Math.floor(Math.random() * WRITING_SCENARIOS.length)
  );
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentEval, setCurrentEval] = useState<WritingEvaluation | null>(null);

  const scenario = WRITING_SCENARIOS[scenarioIdx % WRITING_SCENARIOS.length];
  const wordCount = useMemo(() => countWords(answer), [answer]);

  const handleNextScenario = () => {
    let next = Math.floor(Math.random() * WRITING_SCENARIOS.length);
    if (WRITING_SCENARIOS.length > 1 && next === scenarioIdx) {
      next = (scenarioIdx + 1) % WRITING_SCENARIOS.length;
    }
    setScenarioIdx(next);
    setAnswer('');
    setShowHint(false);
    setCurrentEval(null);
    setErrorMsg(null);
  };

  const handleEvaluate = async (e: FormEvent) => {
    e.preventDefault();
    if (loading || wordCount < 3) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/evaluate-writing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioPrompt: scenario.prompt,
          userAnswer: answer.trim(),
        }),
      });

      const data = (await response.json()) as {
        strengths?: string;
        errors?: string;
        suggestion?: string;
        error?: string;
      };

      if (!response.ok || !data.strengths || !data.errors || !data.suggestion) {
        setErrorMsg(
          data.error || 'ارزیابی دریافت نشد. لطفاً دوباره تلاش کنید.'
        );
        return;
      }

      const evalObj: WritingEvaluation = {
        strengths: data.strengths,
        errors: data.errors,
        suggestion: data.suggestion,
      };
      setCurrentEval(evalObj);

      onSaveEntry({
        id: `wh_${Date.now()}`,
        scenarioId: scenario.id,
        scenarioTopic: scenario.topic,
        scenarioPrompt: scenario.prompt,
        userAnswer: answer.trim(),
        evaluation: evalObj,
        dateLabel: new Date().toLocaleDateString('fa-IR'),
      });
    } catch {
      setErrorMsg(
        'خطا در برقراری ارتباط با سرور. لطفاً اتصال اینترنت خود را بررسی کنید.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-labelledby="heading-writing" className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1
          id="heading-writing"
          className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
        >
          کارگاه نگارش حقوقی
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(WRITING_SCENARIOS.length)} سناریوی تمرینی · ارزیابی هوشمند
        </span>
      </div>

      {/* باکس سناریو و پاسخ کاربر */}
      <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
            موضوع: {scenario.topic}
          </span>
          <button
            type="button"
            onClick={handleNextScenario}
            className="flex min-h-[36px] items-center gap-1 rounded-lg border border-[#dce5f0] bg-[#f5f8fc] px-3 text-xs font-semibold text-[#475b75] hover:border-[#bdd2fc] hover:text-[#132238] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#cbd5e1]"
          >
            <span>سناریوی بعدی</span>
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </div>

        <h2 className="mb-3 rounded-xl bg-[#f5f8fc] p-4 text-sm font-bold leading-7 text-[#132238] sm:text-base dark:bg-[#1a283f] dark:text-[#e6eef9]">
          {scenario.prompt}
        </h2>

        <div className="mb-3">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="text-xs font-semibold text-[#1d5fd6] hover:underline dark:text-[#6ea2ff]"
          >
            {showHint ? 'پنهان کردن راهنما' : 'نمایش راهنمای نگارش'}
          </button>
          {showHint && (
            <p className="mt-1.5 rounded-xl bg-[#eaf1ff]/70 px-3.5 py-2 text-xs leading-6 text-[#1d5fd6] dark:bg-[#1b3258] dark:text-[#9ec0ff]">
              {scenario.hint}
            </p>
          )}
        </div>

        <form onSubmit={(e) => void handleEvaluate(e)} className="space-y-3">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs text-[#6c7f99] dark:text-[#94a8c4]">
              <label htmlFor="writing-answer-box" className="font-semibold">
                پاسخ و استدلال حقوقی شما:
              </label>
              <span className="tabular-nums">
                شمارنده کلمات: {toPersianDigits(wordCount)} کلمه
              </span>
            </div>
            <textarea
              id="writing-answer-box"
              rows={6}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="استدلال حقوقی خود را با اشاره به اصطلاحات دقیق و قوانین مرتبط بنویسید..."
              className="w-full rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-3.5 text-sm leading-7 text-[#132238] placeholder:text-[#6c7f99] focus:border-[#1d5fd6] focus:outline-none dark:border-[#24344d] dark:bg-[#1a283f] dark:text-[#e6eef9] dark:placeholder:text-[#94a8c4]"
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-[#f3c1c1] bg-[#fdf0f0] px-3.5 py-2.5 text-xs text-[#bf2d2d] dark:border-[#6e2727] dark:bg-[#2b1414] dark:text-[#f87171]">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="submit"
              disabled={loading || wordCount < 3}
              className="flex min-h-[46px] items-center gap-2 rounded-xl bg-[#1d5fd6] px-5 text-sm font-semibold text-white hover:bg-[#174eb4] disabled:opacity-45"
            >
              <Send className="h-4 w-4" />
              <span>
                {loading ? 'در حال ارزیابی پاسخ شما...' : 'ارسال برای ارزیابی'}
              </span>
            </button>
            <span className="text-[11px] text-[#6c7f99] dark:text-[#94a8c4]">
              حداقل ۳ کلمه بنویسید تا دکمه فعال شود.
            </span>
          </div>
        </form>
      </div>

      {/* نتیجه ارزیابی ۳ بخشی */}
      {currentEval && (
        <div className="space-y-3 rounded-2xl border border-[#bdd2fc] bg-white p-4 shadow-xs sm:p-5 dark:border-[#345995] dark:bg-[#131e30]">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
            <Sparkles className="h-4 w-4" />
            <span>نتیجه ارزیابی پاسخ شما</span>
          </div>

          <div className="rounded-xl border border-[#b3e4cf] bg-[#eaf8f2] p-3.5 dark:border-[#1e6346] dark:bg-[#103626]">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#0d7a4f] dark:text-[#4ade80]">
              <CheckCircle2 className="h-4 w-4" />
              <span>۱) نقاط قوت</span>
            </div>
            <p className="text-xs leading-6 text-[#132238] sm:text-sm sm:leading-7 dark:text-[#e6eef9]">
              {currentEval.strengths}
            </p>
          </div>

          <div className="rounded-xl border border-[#f5d5a7] bg-[#fff9ef] p-3.5 dark:border-[#5e4724] dark:bg-[#2a2011]">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#9a5b0c] dark:text-[#fbbf24]">
              <AlertTriangle className="h-4 w-4" />
              <span>۲) اشکالات اصطلاحی یا قانونی</span>
            </div>
            <p className="text-xs leading-6 text-[#132238] sm:text-sm sm:leading-7 dark:text-[#e6eef9]">
              {currentEval.errors}
            </p>
          </div>

          <div className="rounded-xl border border-[#bdd2fc] bg-[#eaf1ff] p-3.5 dark:border-[#345995] dark:bg-[#1a2e4f]">
            <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
              <Lightbulb className="h-4 w-4" />
              <span>۳) پیشنهاد برای بهبود</span>
            </div>
            <p className="text-xs leading-6 text-[#132238] sm:text-sm sm:leading-7 dark:text-[#e6eef9]">
              {currentEval.suggestion}
            </p>
          </div>
        </div>
      )}

      {/* تاریخچه پاسخ‌های من */}
      <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
            <History className="h-4 w-4 text-[#1d5fd6] dark:text-[#6ea2ff]" />
            <span>تاریخچه پاسخ‌های من ({toPersianDigits(history.length)})</span>
          </div>
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-[#6c7f99] dark:text-[#94a8c4]">
            هنوز پاسخی برای ارزیابی ارسال نکرده‌اید. پس از ارسال اولین پاسخ، تحلیل کامل آن اینجا ذخیره می‌شود.
          </p>
        ) : (
          <div className="space-y-3">
            {history.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-3.5 dark:border-[#24344d] dark:bg-[#1a283f]"
              >
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                  <span className="font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
                    {item.scenarioTopic} · {item.dateLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(item.id)}
                    aria-label="حذف از تاریخچه"
                    className="flex min-h-[32px] items-center gap-1 rounded-lg px-2 text-[#bf2d2d] hover:bg-[#fdf0f0] dark:text-[#f87171] dark:hover:bg-[#2b1414]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>حذف</span>
                  </button>
                </div>

                <div className="mb-2 text-xs font-bold text-[#132238] dark:text-[#e6eef9]">
                  {item.scenarioPrompt}
                </div>

                <div className="mb-2.5 rounded-lg bg-white p-2.5 text-xs leading-6 text-[#475b75] dark:bg-[#131e30] dark:text-[#cbd5e1]">
                  <span className="font-semibold text-[#132238] dark:text-[#e6eef9]">
                    پاسخ شما:
                  </span>{' '}
                  {item.userAnswer}
                </div>

                <div className="space-y-1.5 text-xs leading-6 text-[#475b75] dark:text-[#b6c5dc]">
                  <div>
                    <span className="font-bold text-[#0d7a4f] dark:text-[#4ade80]">
                      نقاط قوت:
                    </span>{' '}
                    {item.evaluation.strengths}
                  </div>
                  <div>
                    <span className="font-bold text-[#9a5b0c] dark:text-[#fbbf24]">
                      اشکالات:
                    </span>{' '}
                    {item.evaluation.errors}
                  </div>
                  <div>
                    <span className="font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                      پیشنهاد:
                    </span>{' '}
                    {item.evaluation.suggestion}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
