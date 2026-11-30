import { useEffect, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { LAWS_LIBRARY } from '../data/lawsData';
import { LEGAL_TERMS } from '../data/termsData';
import { shuffleArray, toPersianDigits } from '../utils/persian';
import { GeneratedFlashcardItem } from './NotesUploadSection';
import { TermStatus } from './TermsSection';

type DeckSource = 'terms' | 'laws' | 'review' | 'mixed' | 'custom';

interface FlashcardItem {
  id: string;
  kindLabel: string;
  frontTitle: string;
  frontMeta: string;
  backDefinition: string;
  backExample: string;
}

interface FlashcardsSectionProps {
  termStatuses: Record<string, TermStatus>;
  srWeights: Record<string, number>; // >0 یعنی کارت سخت‌تر بوده و بیشتر تکرار می‌شود
  customFlashcards?: GeneratedFlashcardItem[];
  onUpdateSrWeight: (cardId: string, known: boolean) => void;
  onGoToTerms: () => void;
}

function buildCards(
  source: DeckSource,
  termStatuses: Record<string, TermStatus>,
  customFlashcards: GeneratedFlashcardItem[]
): FlashcardItem[] {
  const termCards: FlashcardItem[] = LEGAL_TERMS.map((t) => ({
    id: `t_${t.id}`,
    kindLabel: 'اصطلاح حقوقی',
    frontTitle: t.term,
    frontMeta: t.category,
    backDefinition: t.definition,
    backExample: t.examples[0] || '',
  }));

  const lawCards: FlashcardItem[] = LAWS_LIBRARY.map((l) => ({
    id: `l_${l.id}`,
    kindLabel: l.lawName,
    frontTitle: `${l.articleNumber} ${l.lawName}`,
    frontMeta: l.title,
    backDefinition: l.simpleText,
    backExample: l.example,
  }));

  const noteCards: FlashcardItem[] = customFlashcards.map((fc) => ({
    id: `n_${fc.id}`,
    kindLabel: 'جزوه من',
    frontTitle: fc.front,
    frontMeta: fc.sourceName,
    backDefinition: fc.back,
    backExample: fc.example,
  }));

  if (source === 'custom') return noteCards;
  if (source === 'review') {
    return LEGAL_TERMS.filter((t) => termStatuses[t.id] === 'review').map((t) => ({
      id: `t_${t.id}`,
      kindLabel: 'نیاز به مرور',
      frontTitle: t.term,
      frontMeta: t.category,
      backDefinition: t.definition,
      backExample: t.examples[0] || '',
    }));
  }
  if (source === 'laws') return lawCards;
  if (source === 'mixed') return [...noteCards, ...termCards, ...lawCards];
  return termCards;
}

export default function FlashcardsSection({
  termStatuses,
  srWeights,
  customFlashcards = [],
  onUpdateSrWeight,
  onGoToTerms,
}: FlashcardsSectionProps) {
  const [source, setSource] = useState<DeckSource>('terms');
  const [queue, setQueue] = useState<FlashcardItem[]>([]);
  const [totalInitial, setTotalInitial] = useState(0);
  const [knownCount, setKnownCount] = useState(0);
  const [repeatedMap, setRepeatedMap] = useState<Record<string, number>>({});
  const [flipped, setFlipped] = useState(false);

  const initDeck = (targetSource: DeckSource) => {
    const raw = buildCards(targetSource, termStatuses, customFlashcards);
    // تکرار هوشمند (Spaced Repetition): کارت‌های با وزن سختی بالاتر در اولویت و با تکرار بیشتر
    const weighted: FlashcardItem[] = [];
    const shuffled = shuffleArray(raw).slice(0, 25);
    shuffled.forEach((card) => {
      weighted.push(card);
      const w = srWeights[card.id] || 0;
      if (w >= 2) {
        weighted.push(card); // کارت سخت دوباره در صف قرار می‌گیرد
      }
    });
    const finalDeck = weighted.sort((a, b) => (srWeights[b.id] || 0) - (srWeights[a.id] || 0));

    setQueue(finalDeck);
    setTotalInitial(finalDeck.length);
    setKnownCount(0);
    setRepeatedMap({});
    setFlipped(false);
  };

  useEffect(() => {
    initDeck('terms');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSourceChange = (next: DeckSource) => {
    setSource(next);
    initDeck(next);
  };

  const handleKnow = () => {
    if (queue.length === 0) return;
    const card = queue[0];
    onUpdateSrWeight(card.id, true);
    setQueue((prev) => prev.slice(1));
    setKnownCount((c) => c + 1);
    setFlipped(false);
  };

  const handleDontKnow = () => {
    if (queue.length === 0) return;
    const card = queue[0];
    onUpdateSrWeight(card.id, false);
    setRepeatedMap((prev) => ({ ...prev, [card.id]: (prev[card.id] || 0) + 1 }));
    setQueue((prev) => {
      const rest = prev.slice(1);
      const insertAt = Math.min(rest.length, 2);
      return [...rest.slice(0, insertAt), card, ...rest.slice(insertAt)];
    });
    setFlipped(false);
  };

  const pct = totalInitial > 0 ? Math.min(100, Math.round((knownCount / totalInitial) * 100)) : 0;
  const current = queue[0];

  return (
    <section aria-labelledby="heading-flashcards">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 id="heading-flashcards" className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]">
          فلش‌کارت هوشمند
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {totalInitial > 0
            ? `${toPersianDigits(knownCount)} از ${toPersianDigits(totalInitial)} کارت مرورشد`
            : 'بدون کارت'}
        </span>
      </div>

      <div className="mb-4 inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-[#eef3fa] p-1 dark:bg-[#1a283f]">
        {(
          [
            ['terms', 'اصطلاحات'],
            ['laws', 'مواد قانونی'],
            ['mixed', 'ترکیبی'],
            ['review', 'نیازمند مرور'],
            ...(customFlashcards.length > 0
              ? ([['custom', `جزوه‌های من (${toPersianDigits(customFlashcards.length)})`]] as const)
              : []),
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => handleSourceChange(key)}
            className={`min-h-[38px] whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              source === key
                ? 'bg-white font-semibold text-[#1d5fd6] shadow-xs dark:bg-[#131e30] dark:text-[#6ea2ff]'
                : 'text-[#475b75] hover:text-[#132238] dark:text-[#94a8c4]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {totalInitial === 0 && (
        <div className="rounded-2xl border border-[#dce5f0] bg-white px-5 py-9 text-center dark:border-[#24344d] dark:bg-[#131e30]">
          <p className="mb-1 font-semibold text-[#132238] dark:text-[#e6eef9]">
            کارتی برای مرور یافت نشد
          </p>
          <p className="mb-4 text-sm text-[#475b75] dark:text-[#94a8c4]">
            هنوز اصطلاحی را با «نیاز به مرور» علامت نزده‌اید؛ می‌توانید از بخش اصطلاحات نشانه‌گذاری کنید.
          </p>
          <button
            type="button"
            onClick={onGoToTerms}
            className="min-h-[44px] rounded-xl bg-[#1d5fd6] px-5 text-sm font-semibold text-white"
          >
            رفتن به اصطلاحات
          </button>
        </div>
      )}

      {totalInitial > 0 && queue.length === 0 && (
        <div className="rounded-2xl border border-[#dce5f0] bg-white px-5 py-9 text-center shadow-xs dark:border-[#24344d] dark:bg-[#131e30]">
          <h2 className="mb-2 text-lg font-bold text-[#132238] dark:text-[#e6eef9]">
            مرور این بسته کامل شد
          </h2>
          <p className="mb-5 text-sm text-[#475b75] dark:text-[#94a8c4]">
            همه کارت‌ها با الگوریتم تکرار هوشمند تمرین شدند و کارت‌های دشوار برای جلسات بعدی در اولویت ماندند.
          </p>
          <button
            type="button"
            onClick={() => initDeck(source)}
            className="min-h-[44px] rounded-xl bg-[#1d5fd6] px-6 text-sm font-semibold text-white"
          >
            دور جدید فلش‌کارت
          </button>
        </div>
      )}

      {current && (
        <div>
          <div className="mb-4 flex flex-col gap-2">
            <div className="flex justify-between tabular-nums text-xs text-[#475b75] dark:text-[#94a8c4]">
              <span>پیشرفت: {toPersianDigits(pct)}٪</span>
              <span>باقی‌مانده: {toPersianDigits(queue.length)} کارت</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#eef3fa] dark:bg-[#1e2d45]">
              <div
                className="legal-progress-fill h-full rounded-full bg-[#1B2A4A] dark:bg-[#C9A96E]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="flashcard-stage my-4">
            <div
              role="button"
              tabIndex={0}
              aria-label="برگرداندن فلش‌کارت"
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className={`flashcard-inner min-h-[280px] w-full cursor-pointer ${
                flipped ? 'is-flipped' : ''
              }`}
            >
              <div className="flashcard-face flex flex-col justify-between gap-4 rounded-[20px] border border-[rgba(201,169,110,0.35)] border-r-[3px] border-r-[#C9A96E] bg-white p-6 shadow-[0_10px_28px_rgba(27,42,74,0.10)] dark:bg-[#1E1E1E] dark:shadow-none">
                <div className="flex items-center gap-2 text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                  <span>{current.kindLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{current.frontMeta}</span>
                  {(repeatedMap[current.id] || (srWeights[current.id] || 0) > 0) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#a86400] dark:text-[#fbbf24]">
                        تکرار هوشمند
                      </span>
                    </>
                  )}
                </div>
                <div className="py-4 text-center">
                  <div className="mb-2 text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                    توضیح یا مفاد زیر چیست؟
                  </div>
                  <h2 className="text-2xl font-bold text-[#132238] dark:text-[#e6eef9]">
                    {current.frontTitle}
                  </h2>
                </div>
                <div className="text-center text-xs font-medium text-[#1d5fd6] dark:text-[#6ea2ff]">
                  برای دیدن پاسخ روی کارت بزنید
                </div>
              </div>

              <div className="flashcard-face flashcard-back flex flex-col justify-between gap-4 rounded-[20px] border border-[rgba(201,169,110,0.35)] border-r-[3px] border-r-[#C9A96E] bg-[#FAF9F6] p-6 shadow-[0_10px_28px_rgba(27,42,74,0.10)] dark:bg-[#222222] dark:shadow-none">
                <div className="flex items-center gap-2 text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                  <span className="font-semibold text-[#132238] dark:text-[#e6eef9]">
                    {current.frontTitle}
                  </span>
                </div>
                <div>
                  <p className="mb-3 text-sm leading-7 text-[#132238] dark:text-[#e6eef9]">
                    {current.backDefinition}
                  </p>
                  <div className="rounded-xl bg-[#eef3fa] px-3.5 py-2.5 text-xs leading-6 text-[#475b75] dark:bg-[#1e2d45] dark:text-[#b6c5dc]">
                    <span className="ml-1 font-semibold text-[#132238] dark:text-[#e6eef9]">
                      مثال:
                    </span>
                    {current.backExample}
                  </div>
                </div>
                <div className="text-center text-xs font-medium text-[#1d5fd6] dark:text-[#6ea2ff]">
                  برای برگشت روی کارت بزنید
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleKnow}
              className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-[#0d7a4f] px-4 text-sm font-semibold text-white hover:bg-[#0a633f]"
            >
              <Check className="h-4 w-4" />
              <span>می‌دانم</span>
            </button>
            <button
              type="button"
              onClick={handleDontKnow}
              className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-[#f7d9a4] bg-[#fef6e7] px-4 text-sm font-semibold text-[#a86400] hover:bg-[#fdecc8] dark:border-[#6e4c17] dark:bg-[#33240d] dark:text-[#fbbf24]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>نمی‌دانم (تکرار شود)</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
