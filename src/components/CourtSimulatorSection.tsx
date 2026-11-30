import { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Gavel,
  History,
  Lightbulb,
  Send,
  Trash2,
} from 'lucide-react';
import { COURT_ROLES, COURT_SCENARIOS } from '../data/courtScenariosData';
import {
  CourtEvaluationResult,
  CourtHistoryEntry,
  CourtRole,
} from '../types/studyProgress';
import { toPersianDigits } from '../utils/persian';

interface CourtSimulatorSectionProps {
  history: CourtHistoryEntry[];
  onSaveEntry: (entry: CourtHistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
}

function countWords(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

export default function CourtSimulatorSection({
  history,
  onSaveEntry,
  onDeleteEntry,
}: CourtSimulatorSectionProps) {
  const [scenarioId, setScenarioId] = useState(COURT_SCENARIOS[0].id);
  const [role, setRole] = useState<CourtRole | null>(null);
  const [submissionText, setSubmissionText] = useState('');
  const [showLawHint, setShowLawHint] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<CourtEvaluationResult | null>(null);

  const scenario = useMemo(
    () => COURT_SCENARIOS.find((s) => s.id === scenarioId) ?? COURT_SCENARIOS[0],
    [scenarioId]
  );

  const wordCount = useMemo(() => countWords(submissionText), [submissionText]);

  const handleSelectScenario = (id: string) => {
    setScenarioId(id);
    setRole(null);
    setSubmissionText('');
    setShowLawHint(false);
    setResult(null);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!role || loading || wordCount < 4) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/evaluate-court', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioSummary: `${scenario.title} — ${scenario.summary}`,
          relevantLaws: scenario.relevantLaws,
          role,
          submissionText: submissionText.trim(),
        }),
      });

      const data = (await response.json()) as Partial<CourtEvaluationResult> & {
        error?: string;
      };

      if (
        !response.ok ||
        typeof data.overallScore !== 'number' ||
        !data.strengths ||
        !data.issues ||
        !data.suggestions
      ) {
        setErrorMsg(
          data.error || 'خطا در ارزیابی دادگاه. لطفاً دوباره تلاش کنید.'
        );
        return;
      }

      const evalResult: CourtEvaluationResult = {
        lawCitationScore: data.lawCitationScore ?? data.overallScore,
        logicScore: data.logicScore ?? data.overallScore,
        terminologyScore: data.terminologyScore ?? data.overallScore,
        overallScore: data.overallScore,
        strengths: data.strengths,
        issues: data.issues,
        suggestions: data.suggestions,
      };

      setResult(evalResult);
      onSaveEntry({
        id: `court_${Date.now()}`,
        scenarioId: scenario.id,
        scenarioTitle: scenario.title,
        domain: scenario.domain,
        role,
        submissionText: submissionText.trim(),
        evaluation: evalResult,
        dateLabel: new Date().toLocaleDateString('fa-IR'),
      });
    } catch {
      setErrorMsg(
        'خطا در ارتباط با سرور برای ارزیابی. لطفاً اتصال اینترنت خود را بررسی کنید.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-labelledby="heading-court" className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1
          id="heading-court"
          className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
        >
          شبیه‌سازی دادگاه
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(COURT_SCENARIOS.length)} پرونده واقعی · ۳ نقش قضایی
        </span>
      </div>

      {/* انتخاب پرونده از ۵ سناریو */}
      <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
        <div className="mb-2 text-xs font-bold text-[#6c7f99] dark:text-[#94a8c4]">
          ۱) موضوع پرونده را انتخاب کنید:
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          {COURT_SCENARIOS.map((sc) => {
            const active = sc.id === scenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectScenario(sc.id)}
                className={`min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#1d5fd6] bg-[#1d5fd6] text-white'
                    : 'border-[#dce5f0] bg-[#f5f8fc] text-[#475b75] hover:border-[#bdd2fc] dark:border-[#24344d] dark:bg-[#1a283f] dark:text-[#cbd5e1]'
                }`}
              >
                {sc.domain}
              </button>
            );
          })}
        </div>

        <div className="mb-3 flex items-center gap-2 text-base font-bold text-[#132238] dark:text-[#e6eef9]">
          <Gavel className="h-4 w-4 text-[#1d5fd6] dark:text-[#6ea2ff]" />
          <h2>{scenario.title}</h2>
        </div>

        <p className="mb-3 rounded-xl bg-[#f5f8fc] p-3.5 text-sm leading-7 text-[#132238] dark:bg-[#1a283f] dark:text-[#e6eef9]">
          {scenario.summary}
        </p>

        <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-[#dce5f0] bg-[#fcfdff] px-3 py-2 text-xs leading-6 text-[#475b75] dark:border-[#24344d] dark:bg-[#162236] dark:text-[#cbd5e1]">
            {scenario.claimantSide}
          </div>
          <div className="rounded-xl border border-[#dce5f0] bg-[#fcfdff] px-3 py-2 text-xs leading-6 text-[#475b75] dark:border-[#24344d] dark:bg-[#162236] dark:text-[#cbd5e1]">
            {scenario.defendantSide}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowLawHint((h) => !h)}
          className="text-xs font-semibold text-[#1d5fd6] hover:underline dark:text-[#6ea2ff]"
        >
          {showLawHint ? 'پنهان کردن مواد قانونی راهنما' : 'نمایش مواد قانونی راهنما'}
        </button>
        {showLawHint && (
          <div className="mt-2 rounded-xl bg-[#eaf1ff] px-3.5 py-2 text-xs text-[#1d5fd6] dark:bg-[#1b3258] dark:text-[#9ec0ff]">
            مواد مرتبط: {scenario.relevantLaws}
          </div>
        )}
      </div>

      {/* انتخاب نقش */}
      <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
        <div className="mb-3 text-xs font-bold text-[#6c7f99] dark:text-[#94a8c4]">
          ۲) نقش خود را در جلسه دادگاه انتخاب کنید:
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {COURT_ROLES.map((r) => {
            const active = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRole(r.id);
                  setResult(null);
                  setErrorMsg(null);
                }}
                className={`rounded-xl border p-3.5 text-right transition-colors ${
                  active
                    ? 'border-[#1d5fd6] bg-[#eaf1ff] text-[#1d5fd6] dark:border-[#6ea2ff] dark:bg-[#1b3258] dark:text-[#e6eef9]'
                    : 'border-[#dce5f0] bg-[#f5f8fc] text-[#132238] hover:border-[#bdd2fc] dark:border-[#24344d] dark:bg-[#1a283f] dark:text-[#e6eef9]'
                }`}
              >
                <div className="text-sm font-bold">{r.id}</div>
                <div className="mt-0.5 text-[11px] text-[#6c7f99] dark:text-[#94a8c4]">
                  {r.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* ورود به نقش و نوشتن نظر یا حکم */}
        {role && (
          <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-3 border-t border-[#dce5f0] pt-4 dark:border-[#24344d]">
            <div className="rounded-xl bg-[#eaf1ff]/70 px-3.5 py-2.5 text-xs leading-6 text-[#132238] dark:bg-[#1a2e4f] dark:text-[#e6eef9]">
              <span className="font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                ماموریت شما در نقش {role}:
              </span>{' '}
              {scenario.rolePrompts[role]}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                <label htmlFor="court-submission" className="font-semibold">
                  {role === 'قاضی' ? 'متن رای یا نظر قضایی شما:' : `متن لایحه شما (${role}):`}
                </label>
                <span className="tabular-nums">
                  {toPersianDigits(wordCount)} کلمه
                </span>
              </div>
              <textarea
                id="court-submission"
                rows={6}
                value={submissionText}
                onChange={(e) => setSubmissionText(e.target.value)}
                placeholder={
                  role === 'قاضی'
                    ? 'با استناد به مواد قانونی و ادله پرونده، رای خود را بنویسید...'
                    : 'لایحه دفاعی خود را با استناد به مواد قانونی و اصطلاحات دقیق حقوقی بنویسید...'
                }
                className="w-full rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-3.5 text-sm leading-7 text-[#132238] placeholder:text-[#6c7f99] focus:border-[#1d5fd6] focus:outline-none dark:border-[#24344d] dark:bg-[#1a283f] dark:text-[#e6eef9] dark:placeholder:text-[#94a8c4]"
              />
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-[#f3c1c1] bg-[#fdf0f0] px-3.5 py-2.5 text-xs text-[#bf2d2d] dark:border-[#6e2727] dark:bg-[#2b1414] dark:text-[#f87171]">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || wordCount < 4}
              className="flex min-h-[46px] items-center gap-2 rounded-xl bg-[#1d5fd6] px-5 text-sm font-semibold text-white hover:bg-[#174eb4] disabled:opacity-45"
            >
              <Send className="h-4 w-4" />
              <span>
                {loading
                  ? 'در حال بررسی و امتیازدهی رای شما...'
                  : 'ارسال برای امتیازدهی'}
              </span>
            </button>
          </form>
        )}
      </div>

      {/* نتیجه امتیازدهی و بازخورد ۳ بخشی */}
      {result && (
        <div className="space-y-4 rounded-2xl border border-[#bdd2fc] bg-white p-4 shadow-xs sm:p-5 dark:border-[#345995] dark:bg-[#131e30]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-base font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
              <Award className="h-5 w-5" />
              <span>کارنامه ارزیابی جلسه دادگاه</span>
            </div>
            <span className="tabular-nums text-lg font-bold text-[#0d7a4f] dark:text-[#4ade80]">
              امتیاز کل: {toPersianDigits(result.overallScore)} از ۱۰۰
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {[
              { label: 'استناد صحیح به قوانین', val: result.lawCitationScore },
              { label: 'کامل بودن منطق استدلال', val: result.logicScore },
              { label: 'اصطلاحات استاندارد حقوقی', val: result.terminologyScore },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-3 dark:border-[#24344d] dark:bg-[#1a283f]"
              >
                <div className="mb-1 flex items-center justify-between text-xs text-[#475b75] dark:text-[#cbd5e1]">
                  <span>{m.label}</span>
                  <span className="tabular-nums font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                    {toPersianDigits(m.val)}٪
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#dce5f0] dark:bg-[#24344d]">
                  <div
                    className="h-full rounded-full bg-[#1d5fd6]"
                    style={{ width: `${m.val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            <div className="rounded-xl border border-[#b3e4cf] bg-[#eaf8f2] p-3.5 dark:border-[#1e6346] dark:bg-[#103626]">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#0d7a4f] dark:text-[#4ade80]">
                <CheckCircle2 className="h-4 w-4" />
                <span>نقاط قوت</span>
              </div>
              <p className="text-xs leading-6 text-[#132238] sm:text-sm dark:text-[#e6eef9]">
                {result.strengths}
              </p>
            </div>

            <div className="rounded-xl border border-[#f5d5a7] bg-[#fff9ef] p-3.5 dark:border-[#5e4724] dark:bg-[#2a2011]">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#9a5b0c] dark:text-[#fbbf24]">
                <AlertTriangle className="h-4 w-4" />
                <span>مشکلات</span>
              </div>
              <p className="text-xs leading-6 text-[#132238] sm:text-sm dark:text-[#e6eef9]">
                {result.issues}
              </p>
            </div>

            <div className="rounded-xl border border-[#bdd2fc] bg-[#eaf1ff] p-3.5 dark:border-[#345995] dark:bg-[#1a2e4f]">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                <Lightbulb className="h-4 w-4" />
                <span>پیشنهادات اصلاحی</span>
              </div>
              <p className="text-xs leading-6 text-[#132238] sm:text-sm dark:text-[#e6eef9]">
                {result.suggestions}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* تاریخچه جلسات شبیه‌سازی دادگاه */}
      {history.length > 0 && (
        <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
            <History className="h-4 w-4 text-[#1d5fd6] dark:text-[#6ea2ff]" />
            <span>تاریخچه آرا و لوایح من ({toPersianDigits(history.length)})</span>
          </div>

          <div className="space-y-3">
            {history.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-3.5 dark:border-[#24344d] dark:bg-[#1a283f]"
              >
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
                    {item.domain} · نقش {item.role} · امتیاز {toPersianDigits(item.evaluation.overallScore)}/۱۰۰ · {item.dateLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(item.id)}
                    aria-label="حذف سابقه دادگاه"
                    className="flex min-h-[30px] items-center gap-1 bg-transparent px-2 text-[#8B3A3A] hover:underline dark:text-[#D47A7A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>حذف</span>
                  </button>
                </div>
                <div className="mb-1.5 text-xs font-bold text-[#132238] dark:text-[#e6eef9]">
                  {item.scenarioTitle}
                </div>
                <p className="mb-2 rounded-lg bg-white p-2.5 text-xs leading-6 text-[#475b75] dark:bg-[#131e30] dark:text-[#cbd5e1]">
                  {item.submissionText}
                </p>
                <div className="space-y-1 text-xs leading-6 text-[#475b75] dark:text-[#b6c5dc]">
                  <div>
                    <span className="font-bold text-[#0d7a4f] dark:text-[#4ade80]">نقاط قوت:</span>{' '}
                    {item.evaluation.strengths}
                  </div>
                  <div>
                    <span className="font-bold text-[#9a5b0c] dark:text-[#fbbf24]">مشکلات:</span>{' '}
                    {item.evaluation.issues}
                  </div>
                  <div>
                    <span className="font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">پیشنهادات:</span>{' '}
                    {item.evaluation.suggestions}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
