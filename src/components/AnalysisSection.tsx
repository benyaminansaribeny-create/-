import { useMemo, useState } from 'react';
import { Check, ChevronLeft, Scale, X } from 'lucide-react';
import {
  LEGAL_SCENARIOS,
  SCENARIO_CATEGORIES,
  ScenarioCategory,
} from '../data/scenariosData';
import { LEGAL_TERMS } from '../data/termsData';
import { MistakeEntry } from '../types/studyProgress';
import { toPersianDigits } from '../utils/persian';

interface AnalysisSectionProps {
  onJumpToTerm: (termId: string) => void;
  onRecordMistake?: (
    payload: Omit<MistakeEntry, 'wrongCount' | 'recordedAt'>
  ) => void;
}

export default function AnalysisSection({
  onJumpToTerm,
  onRecordMistake,
}: AnalysisSectionProps) {
  const [catFilter, setCatFilter] = useState<'all' | ScenarioCategory>('all');
  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [correctIds, setCorrectIds] = useState<Record<string, boolean>>({});

  const termMap = useMemo(() => {
    const map: Record<string, string> = {};
    LEGAL_TERMS.forEach((t) => {
      map[t.id] = t.term;
    });
    return map;
  }, []);

  const visibleScenarios = useMemo(() => {
    if (catFilter === 'all') return LEGAL_SCENARIOS;
    return LEGAL_SCENARIOS.filter((s) => s.category === catFilter);
  }, [catFilter]);

  const safeIndex = Math.min(index, Math.max(0, visibleScenarios.length - 1));
  const scenario = visibleScenarios[safeIndex];
  const answered = selectedIdx !== null;
  const chosenOption = answered ? scenario.options[selectedIdx] : null;

  const handleSelectOption = (optIdx: number) => {
    if (answered) return;
    setSelectedIdx(optIdx);
    const picked = scenario.options[optIdx];
    if (picked.isCorrect) {
      setCorrectIds((prev) => ({ ...prev, [scenario.id]: true }));
    } else if (onRecordMistake) {
      const correctOpt = scenario.options.find((o) => o.isCorrect);
      onRecordMistake({
        id: `analysis:${scenario.id}`,
        origin: 'تحلیل حقوقی',
        sourceRef: `${scenario.category} · ${scenario.articleRef}`,
        question: `${scenario.scenario} — ${scenario.question}`,
        chosenAnswer: picked.label,
        correctAnswer: correctOpt ? correctOpt.label : '',
        ruleExplanation: scenario.summaryRule,
      });
    }
  };

  const handleNext = () => {
    setIndex((safeIndex + 1) % visibleScenarios.length);
    setSelectedIdx(null);
  };

  return (
    <section aria-labelledby="heading-analysis">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 id="heading-analysis" className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]">
          تمرین تحلیل حقوقی
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(Object.keys(correctIds).length)} از{' '}
          {toPersianDigits(LEGAL_SCENARIOS.length)} سناریو حل‌شده
        </span>
      </div>

      {/* دسته‌بندی ۴گانه سناریوها */}
      <div className="mb-3 inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-[#eef3fa] p-1 dark:bg-[#1a283f]">
        <button
          type="button"
          onClick={() => {
            setCatFilter('all');
            setIndex(0);
            setSelectedIdx(null);
          }}
          className={`min-h-[38px] whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium ${
            catFilter === 'all'
              ? 'bg-white font-semibold text-[#1d5fd6] shadow-xs dark:bg-[#131e30] dark:text-[#6ea2ff]'
              : 'text-[#475b75] dark:text-[#94a8c4]'
          }`}
        >
          همه ({toPersianDigits(LEGAL_SCENARIOS.length)})
        </button>
        {SCENARIO_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCatFilter(cat);
              setIndex(0);
              setSelectedIdx(null);
            }}
            className={`min-h-[38px] whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium ${
              catFilter === cat
                ? 'bg-white font-semibold text-[#1d5fd6] shadow-xs dark:bg-[#131e30] dark:text-[#6ea2ff]'
                : 'text-[#475b75] dark:text-[#94a8c4]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* نوار انتخاب سریع پرونده */}
      <div className="mb-4 flex items-center gap-1.5 overflow-x-auto pb-1">
        {visibleScenarios.map((sc, i) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => {
              setIndex(i);
              setSelectedIdx(null);
            }}
            className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors ${
              i === safeIndex
                ? 'border-[#bdd2fc] bg-[#eaf1ff] font-semibold text-[#1d5fd6] dark:border-[#345995] dark:bg-[#1a2e4f] dark:text-[#6ea2ff]'
                : correctIds[sc.id]
                ? 'border-[#b3e4cf] bg-[#eaf8f2] text-[#0d7a4f] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]'
                : 'border-[#dce5f0] bg-white text-[#475b75] dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#b6c5dc]'
            }`}
          >
            سناریو {toPersianDigits(i + 1)}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
        <div className="mb-2 flex flex-wrap items-center gap-1.5 text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          <Scale className="h-3.5 w-3.5 text-[#1d5fd6] dark:text-[#6ea2ff]" />
          <span>{scenario.category}</span>
          <span aria-hidden="true">·</span>
          <span>{scenario.title}</span>
        </div>

        <div className="mb-4 rounded-xl bg-[#eef3fa] p-4 text-sm leading-7 text-[#132238] dark:bg-[#1a283f] dark:text-[#e6eef9]">
          {scenario.scenario}
        </div>

        <h2 className="mb-3 text-base font-bold text-[#132238] dark:text-[#e6eef9]">
          {scenario.question}
        </h2>

        <div className="flex flex-col gap-2.5">
          {scenario.options.map((opt, idx) => {
            let classes =
              'border-[#dce5f0] bg-white text-[#132238] hover:bg-[#eef3fa] dark:border-[#2c3f5e] dark:bg-[#131e30] dark:text-[#e6eef9] dark:hover:bg-[#1a283f]';
            if (answered) {
              if (opt.isCorrect) {
                classes =
                  'border-[#b3e4cf] bg-[#eaf8f2] font-semibold text-[#0d7a4f] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]';
              } else if (idx === selectedIdx) {
                classes =
                  'border-[#f3c1c1] bg-[#fdf0f0] text-[#bf2d2d] dark:border-[#6e2a2a] dark:bg-[#381616] dark:text-[#f87171]';
              } else {
                classes =
                  'border-[#dce5f0] bg-[#f5f8fc] text-[#6c7f99] dark:border-[#24344d] dark:bg-[#0f1928] dark:text-[#7a90ad]';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => handleSelectOption(idx)}
                className={`flex min-h-[50px] w-full items-start justify-between gap-2 rounded-xl border px-4 py-3 text-right text-sm leading-6 transition-colors ${classes}`}
              >
                <span>
                  {toPersianDigits(idx + 1)}. {opt.label}
                </span>
                {answered && opt.isCorrect && (
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0d7a4f] dark:text-[#4ade80]" />
                )}
                {answered && !opt.isCorrect && idx === selectedIdx && (
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-[#bf2d2d] dark:text-[#f87171]" />
                )}
              </button>
            );
          })}
        </div>

        {answered && chosenOption && (
          <div className="mt-5 rounded-xl bg-[#eef3fa] p-4 dark:bg-[#1a283f]">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span
                className={`text-sm font-bold ${
                  chosenOption.isCorrect
                    ? 'text-[#0d7a4f] dark:text-[#4ade80]'
                    : 'text-[#bf2d2d] dark:text-[#f87171]'
                }`}
              >
                {chosenOption.isCorrect
                  ? 'تحلیل شما درست بود'
                  : 'گزینه انتخابی نادرست است؛ توضیح صحیح را بخوانید'}
              </span>
              <span className="text-xs font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
                مستند قانونی: {scenario.articleRef}
              </span>
            </div>

            <p className="mb-3 text-sm leading-7 text-[#132238] dark:text-[#e6eef9]">
              {scenario.summaryRule}
            </p>

            {scenario.relatedTermIds.length > 0 && (
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[#6c7f99] dark:text-[#94a8c4]">اصطلاحات مرتبط:</span>
                {scenario.relatedTermIds.map((tid) => {
                  const label = termMap[tid];
                  return label ? (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => onJumpToTerm(tid)}
                      className="font-semibold text-[#1d5fd6] hover:underline dark:text-[#6ea2ff]"
                    >
                      {label}
                    </button>
                  ) : null;
                })}
              </div>
            )}

            <div className="space-y-2 border-t border-[#dce5f0] pt-3 dark:border-[#2c3f5e]">
              <div className="text-xs font-bold text-[#475b75] dark:text-[#cbd5e1]">
                چرا هر گزینه درست یا غلط است:
              </div>
              {scenario.options.map((opt, i) => (
                <div
                  key={i}
                  className={`rounded-lg px-3 py-2 text-xs leading-6 ${
                    opt.isCorrect
                      ? 'bg-[#eaf8f2] text-[#0d7a4f] dark:bg-[#103626] dark:text-[#4ade80]'
                      : 'bg-white text-[#475b75] dark:bg-[#131e30] dark:text-[#b6c5dc]'
                  }`}
                >
                  <span className="font-semibold">
                    گزینه {toPersianDigits(i + 1)}:
                  </span>{' '}
                  {opt.reason}
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1d5fd6] px-5 py-2 text-sm font-semibold text-white hover:bg-[#174eb4]"
              >
                <span>سناریوی بعدی</span>
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
