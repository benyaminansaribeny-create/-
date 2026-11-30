import { ChangeEvent, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  FileText,
  FileUp,
  Layers,
  ListChecks,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { useFocusMode } from '../context/FocusModeContext';
import { toPersianDigits } from '../utils/persian';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface GeneratedQuestionItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceName: string;
}

export interface GeneratedFlashcardItem {
  id: string;
  front: string;
  back: string;
  example: string;
  sourceName: string;
}

interface GeneratedBundle {
  fileName: string;
  questions: GeneratedQuestionItem[];
  flashcards: GeneratedFlashcardItem[];
  summary: string;
}

interface NotesUploadSectionProps {
  savedQuestionsCount: number;
  savedFlashcardsCount: number;
  onSaveToApp: (payload: {
    questions: GeneratedQuestionItem[];
    flashcards: GeneratedFlashcardItem[];
  }) => void;
  onGoToQuiz: () => void;
  onGoToFlashcards: () => void;
}

type ResultTab = 'questions' | 'flashcards' | 'summary';

const LAST_BUNDLE_KEY = 'hamrah_last_note_bundle_v1';

async function extractTextFromFileInBrowser(file: File): Promise<string> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.txt') || file.type === 'text/plain') {
    return await file.text();
  }

  if (
    lower.endsWith('.docx') ||
    file.type ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const arrayBuffer = await file.arrayBuffer();
    const res = await mammoth.extractRawText({ arrayBuffer });
    return res.value || '';
  }

  if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdf = await loadingTask.promise;
    const pages: string[] = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const textContent = await page.getTextContent();
      const pageStr = textContent.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ');
      pages.push(pageStr);
    }
    return pages.join('\n');
  }

  throw new Error('UNSUPPORTED_FORMAT');
}

export default function NotesUploadSection({
  savedQuestionsCount,
  savedFlashcardsCount,
  onSaveToApp,
  onGoToQuiz,
  onGoToFlashcards,
}: NotesUploadSectionProps) {
  const { openSingleFocusItem } = useFocusMode();
  const [selectedFileName, setSelectedFileName] = useState('');
  const [extractedText, setExtractedText] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>('questions');
  const [savedConfirmed, setSavedConfirmed] = useState(false);

  const [bundle, setBundle] = useState<GeneratedBundle | null>(() => {
    try {
      const raw = localStorage.getItem(LAST_BUNDLE_KEY);
      return raw ? (JSON.parse(raw) as GeneratedBundle) : null;
    } catch {
      return null;
    }
  });

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setSavedConfirmed(false);
    setSelectedFileName(file.name);
    setExtractedText('');
    setExtracting(true);

    try {
      const text = (await extractTextFromFileInBrowser(file))
        .replace(/\s+/g, ' ')
        .trim();

      if (text.length < 40) {
        setErrorMsg(
          'فایل قابل خواندن نیست یا متن کافی ندارد. اگر PDF شما اسکن‌شده (تصویری) است، لطفاً فایل PDF متنی، Word (.docx) یا متن ساده (.txt) انتخاب کنید.'
        );
        setSelectedFileName('');
        return;
      }

      setExtractedText(text);
    } catch {
      setErrorMsg(
        'فایل قابل خواندن نیست. لطفاً فایل PDF، Word (.docx) یا متن ساده (.txt) معتبر انتخاب کنید.'
      );
      setSelectedFileName('');
    } finally {
      setExtracting(false);
    }
  };

  const handleGenerate = async () => {
    if (!extractedText || generating) return;
    setErrorMsg(null);
    setSavedConfirmed(false);
    setGenerating(true);

    try {
      const response = await fetch('/api/generate-study-material', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: selectedFileName,
          text: extractedText,
        }),
      });

      const data = (await response.json()) as {
        questions?: Array<{
          question: string;
          options: string[];
          correctIndex: number;
          explanation: string;
        }>;
        flashcards?: Array<{
          front: string;
          back: string;
          example: string;
        }>;
        summary?: string;
        error?: string;
      };

      if (!response.ok || !data.questions || !data.flashcards || !data.summary) {
        setErrorMsg(
          data.error || 'خطا در تولید محتوای آموزشی. لطفاً دوباره تلاش کنید.'
        );
        return;
      }

      const stamp = Date.now();
      const nextBundle: GeneratedBundle = {
        fileName: selectedFileName || 'جزوه من',
        questions: data.questions.map((q, idx) => ({
          id: `note_q_${stamp}_${idx}`,
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
          sourceName: selectedFileName || 'جزوه من',
        })),
        flashcards: data.flashcards.map((f, idx) => ({
          id: `note_fc_${stamp}_${idx}`,
          front: f.front,
          back: f.back,
          example: f.example,
          sourceName: selectedFileName || 'جزوه من',
        })),
        summary: data.summary,
      };

      setBundle(nextBundle);
      setActiveTab('questions');
      try {
        localStorage.setItem(LAST_BUNDLE_KEY, JSON.stringify(nextBundle));
      } catch {
        /* ignore quota limits */
      }
    } catch {
      setErrorMsg(
        'خطا در ارتباط با سرور برای تولید محتوا. لطفاً اتصال اینترنت را بررسی کنید.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveBundle = () => {
    if (!bundle || savedConfirmed) return;
    onSaveToApp({
      questions: bundle.questions,
      flashcards: bundle.flashcards,
    });
    setSavedConfirmed(true);
  };

  return (
    <section aria-labelledby="heading-upload" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1
          id="heading-upload"
          className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
        >
          آپلود جزوه و تولید محتوای هوشمند
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          ذخیره‌شده: {toPersianDigits(savedQuestionsCount)} سوال ·{' '}
          {toPersianDigits(savedFlashcardsCount)} فلش‌کارت
        </span>
      </div>

      {/* کادر انتخاب فایل */}
      <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
        <p className="mb-3 text-xs leading-6 text-[#475b75] dark:text-[#b6c5dc]">
          فایل جزوه خود را انتخاب کنید؛ متن فایل کاملاً در مرورگر شما استخراج می‌شود (هیچ فایلی به سرور فرستاده نمی‌شود) و از آن ۱۰ سوال چهارگزینه‌ای، ۱۰ فلش‌کارت و یک خلاصه ۲۰۰ کلمه‌ای ساخته می‌شود.
        </p>

        <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#bdd2fc] bg-[#f5f8fc] px-4 py-5 text-center transition-colors hover:border-[#1d5fd6] hover:bg-[#eaf1ff]/60 dark:border-[#345995] dark:bg-[#1a283f] dark:hover:border-[#6ea2ff]">
          <FileUp className="h-7 w-7 text-[#1d5fd6] dark:text-[#6ea2ff]" />
          <div className="text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
            {extracting
              ? 'در حال خواندن متن فایل در مرورگر...'
              : selectedFileName
              ? `فایل انتخاب‌شده: ${selectedFileName}`
              : 'برای انتخاب فایل جزوه کلیک کنید'}
          </div>
          <div className="text-xs text-[#6c7f99] dark:text-[#94a8c4]">
            فرمت‌های پشتیبانی‌شده: PDF متنی، Word (.docx) یا متن ساده (.txt)
          </div>
          <input
            type="file"
            accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            onChange={(e) => void handleFileChange(e)}
            className="sr-only"
          />
        </label>

        {extractedText && (
          <div className="mt-3 rounded-xl bg-[#eaf8f2] px-3.5 py-2.5 text-xs text-[#0d7a4f] dark:bg-[#103626] dark:text-[#4ade80]">
            متن جزوه با موفقیت خوانده شد ({toPersianDigits(extractedText.length)} کاراکتر). اکنون دکمه «تولید محتوا» را بزنید.
          </div>
        )}

        {errorMsg && (
          <div className="mt-3 rounded-xl border border-[#f3c1c1] bg-[#fdf0f0] px-3.5 py-2.5 text-xs leading-6 text-[#bf2d2d] dark:border-[#6e2727] dark:bg-[#2b1414] dark:text-[#f87171]">
            {errorMsg}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!extractedText || extracting || generating}
            onClick={() => void handleGenerate()}
            className="flex min-h-[46px] items-center gap-2 rounded-xl bg-[#1d5fd6] px-5 text-sm font-semibold text-white hover:bg-[#174eb4] disabled:opacity-45"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {generating ? 'در حال تولید سوالات، فلش‌کارت و خلاصه...' : 'تولید محتوا'}
            </span>
          </button>
        </div>
      </div>

      {/* نتایج تولیدشده در سه تب */}
      {bundle && (
        <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#132238] dark:text-[#e6eef9]">
                محتوای تولیدشده از: {bundle.fileName}
              </h2>
              <p className="text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                می‌توانید این سوالات و فلش‌کارت‌ها را مستقیماً در بخش آزمون و فلش‌کارت اپ ذخیره کنید.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSaveBundle}
              disabled={savedConfirmed}
              className={`flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-colors ${
                savedConfirmed
                  ? 'border border-[#b3e4cf] bg-[#eaf8f2] text-[#0d7a4f] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]'
                  : 'bg-[#0d7a4f] text-white hover:bg-[#0a633f]'
              }`}
            >
              {savedConfirmed ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>در آزمون و فلش‌کارت ذخیره شد</span>
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4" />
                  <span>ذخیره در اپ</span>
                </>
              )}
            </button>
          </div>

          {savedConfirmed && (
            <div className="mb-4 flex flex-wrap gap-2 rounded-xl bg-[#f5f8fc] p-3 text-xs dark:bg-[#1a283f]">
              <button
                type="button"
                onClick={onGoToQuiz}
                className="min-h-[36px] rounded-lg bg-[#eaf1ff] px-3 font-semibold text-[#1d5fd6] dark:bg-[#1b3258] dark:text-[#6ea2ff]"
              >
                شرکت در آزمون جزوه
              </button>
              <button
                type="button"
                onClick={onGoToFlashcards}
                className="min-h-[36px] rounded-lg bg-[#eaf1ff] px-3 font-semibold text-[#1d5fd6] dark:bg-[#1b3258] dark:text-[#6ea2ff]"
              >
                مرور در فلش‌کارت‌ها
              </button>
            </div>
          )}

          {/* ۳ تب جداگانه */}
          <div className="mb-4 inline-flex max-w-full flex-wrap gap-1 rounded-xl bg-[#eef3fa] p-1 dark:bg-[#1a283f]">
            {(
              [
                {
                  id: 'questions',
                  label: `سوالات (${toPersianDigits(bundle.questions.length)})`,
                  icon: ListChecks,
                },
                {
                  id: 'flashcards',
                  label: `فلش‌کارت‌ها (${toPersianDigits(bundle.flashcards.length)})`,
                  icon: Layers,
                },
                {
                  id: 'summary',
                  label: 'خلاصه جزوه',
                  icon: FileText,
                },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-white font-semibold text-[#1d5fd6] shadow-xs dark:bg-[#131e30] dark:text-[#6ea2ff]'
                      : 'text-[#475b75] hover:text-[#132238] dark:text-[#94a8c4]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'questions' && (
            <div className="space-y-3">
              {bundle.questions.map((q, idx) => (
                <article
                  key={q.id}
                  className="rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-4 dark:border-[#24344d] dark:bg-[#1a283f]"
                >
                  <div className="mb-2 text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
                    {toPersianDigits(idx + 1)}. {q.question}
                  </div>
                  <div className="mb-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => {
                      const isCorrect = oIdx === q.correctIndex;
                      return (
                        <div
                          key={oIdx}
                          className={`rounded-lg border px-3 py-2 text-xs ${
                            isCorrect
                              ? 'border-[#b3e4cf] bg-[#eaf8f2] font-semibold text-[#0d7a4f] dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#4ade80]'
                              : 'border-[#dce5f0] bg-white text-[#475b75] dark:border-[#2c3f5e] dark:bg-[#131e30] dark:text-[#b6c5dc]'
                          }`}
                        >
                          {toPersianDigits(oIdx + 1)}) {opt}
                        </div>
                      );
                    })}
                  </div>
                  {q.explanation && (
                    <p className="text-xs leading-6 text-[#475b75] dark:text-[#cbd5e1]">
                      <span className="font-semibold text-[#132238] dark:text-[#e6eef9]">
                        توضیح:
                      </span>{' '}
                      {q.explanation}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}

          {activeTab === 'flashcards' && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {bundle.flashcards.map((fc, idx) => (
                <article
                  key={fc.id}
                  className="rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-4 dark:border-[#24344d] dark:bg-[#1a283f]"
                >
                  <div className="mb-1 text-[11px] font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
                    فلش‌کارت {toPersianDigits(idx + 1)}
                  </div>
                  <h3 className="mb-1.5 text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
                    {fc.front}
                  </h3>
                  <p className="mb-2 text-xs leading-6 text-[#475b75] dark:text-[#cbd5e1]">
                    {fc.back}
                  </p>
                  {fc.example && (
                    <div className="rounded-lg bg-white px-3 py-2 text-xs text-[#475b75] dark:bg-[#131e30] dark:text-[#94a8c4]">
                      <span className="font-semibold text-[#132238] dark:text-[#e6eef9]">
                        مثال:
                      </span>{' '}
                      {fc.example}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {activeTab === 'summary' && (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    openSingleFocusItem({
                      id: `summary-${bundle.fileName}`,
                      categoryLabel: 'خلاصه هوشمند جزوه',
                      title: bundle.fileName,
                      mainText: bundle.summary,
                    })
                  }
                  className="flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#dce5f0] bg-[#f5f8fc] px-3 text-xs font-semibold text-[#475b75] hover:border-[#1d5fd6] hover:text-[#1d5fd6] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#cbd5e1] dark:hover:border-[#6ea2ff] dark:hover:text-[#6ea2ff]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>مطالعه در حالت تمرکز</span>
                </button>
              </div>
              <div className="rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-4 text-sm leading-8 whitespace-pre-wrap text-[#132238] dark:border-[#24344d] dark:bg-[#1a283f] dark:text-[#e6eef9]">
                {bundle.summary}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
