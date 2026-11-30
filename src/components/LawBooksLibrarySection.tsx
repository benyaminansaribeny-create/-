import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Lightbulb,
  Maximize2,
  Search,
  User,
  X,
} from 'lucide-react';
import { useFocusMode } from '../context/FocusModeContext';
import { LAW_BOOKS_LIBRARY } from '../data/lawBooksAndJuristsData';
import { normalizePersian, toPersianDigits } from '../utils/persian';

interface LawBooksLibrarySectionProps {
  selectedBookId: string | null;
  onSelectBook: (bookId: string | null) => void;
  onBackToJurists: () => void;
}

export default function LawBooksLibrarySection({
  selectedBookId,
  onSelectBook,
  onBackToJurists,
}: LawBooksLibrarySectionProps) {
  const { openFocusReader } = useFocusMode();
  const [query, setQuery] = useState('');

  const filteredBooks = useMemo(() => {
    const q = normalizePersian(query);
    if (!q) return LAW_BOOKS_LIBRARY;
    return LAW_BOOKS_LIBRARY.filter((b) =>
      normalizePersian(
        `${b.title} ${b.authorName} ${b.category} ${b.summary} ${b.keyTopics.join(' ')}`
      ).includes(q)
    );
  }, [query]);

  const selectedBook = useMemo(
    () => LAW_BOOKS_LIBRARY.find((b) => b.id === selectedBookId) ?? null,
    [selectedBookId]
  );

  // نمای جزئیات کتاب انتخاب‌شده
  if (selectedBook) {
    const currentIdx = LAW_BOOKS_LIBRARY.findIndex(
      (b) => b.id === selectedBook.id
    );

    const handleOpenBookFocus = () => {
      const focusItems = LAW_BOOKS_LIBRARY.map((b) => ({
        id: b.id,
        categoryLabel: `کتابخانه کتاب‌های حقوقی · ${b.category}`,
        subtitle: `${b.authorName} · ${b.volumes}`,
        title: b.title,
        mainText: b.summary,
        blocks: [
          {
            heading: 'سرفصل‌ها و مباحث کلیدی کتاب',
            bullets: b.keyTopics,
            tone: 'normal' as const,
          },
          {
            heading: 'پیشنهاد مطالعه برای دانشجو',
            body: b.studyTip,
            tone: 'highlight' as const,
          },
        ],
      }));
      openFocusReader(focusItems, Math.max(0, currentIdx));
    };

    return (
      <section aria-labelledby="heading-book-detail" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectBook(null)}
              className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#dce5f0] bg-white px-3 text-xs font-semibold text-[#475b75] hover:border-[#1d5fd6] hover:text-[#1d5fd6] dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#cbd5e1]"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>همه کتاب‌ها</span>
            </button>

            <button
              type="button"
              onClick={onBackToJurists}
              className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#dce5f0] bg-white px-3 text-xs font-semibold text-[#475b75] hover:border-[#1d5fd6] hover:text-[#1d5fd6] dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#cbd5e1]"
            >
              <User className="h-3.5 w-3.5" />
              <span>حقوقدانان مشهور</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenBookFocus}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#bdd2fc] bg-[#eaf1ff] px-3 text-xs font-bold text-[#1d5fd6] hover:bg-[#dce8ff] dark:border-[#345995] dark:bg-[#1b3258] dark:text-[#6ea2ff]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>حالت مطالعه</span>
          </button>
        </div>

        <article className="space-y-5 rounded-2xl border border-[#dce5f0] bg-white p-5 shadow-xs sm:p-6 dark:border-[#24344d] dark:bg-[#131e30]">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-[#eaf1ff] px-2.5 py-0.5 font-bold text-[#1d5fd6] dark:bg-[#1b3258] dark:text-[#6ea2ff]">
                {selectedBook.category}
              </span>
              <span className="rounded-md bg-[#eef3fa] px-2.5 py-0.5 font-medium text-[#475b75] dark:bg-[#1a283f] dark:text-[#b6c5dc]">
                {selectedBook.recommendedSemester}
              </span>
              <span className="rounded-md bg-[#eef3fa] px-2.5 py-0.5 font-medium text-[#475b75] dark:bg-[#1a283f] dark:text-[#b6c5dc]">
                {selectedBook.volumes}
              </span>
            </div>

            <h1
              id="heading-book-detail"
              className="text-xl font-bold text-[#132238] sm:text-2xl dark:text-[#e6eef9]"
            >
              {selectedBook.title}
            </h1>

            <p className="mt-1 text-sm font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
              نویسنده: {selectedBook.authorName}
            </p>
          </div>

          <p className="text-sm leading-8 text-[#132238] dark:text-[#d5e0f0]">
            {selectedBook.summary}
          </p>

          <div className="rounded-2xl border border-[#dce5f0] bg-[#f5f8fc] p-4 dark:border-[#24344d] dark:bg-[#1a283f]">
            <h2 className="mb-2.5 flex items-center gap-1.5 text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
              <BookMarked className="h-4 w-4 text-[#1d5fd6] dark:text-[#6ea2ff]" />
              <span>سرفصل‌ها و مباحث کلیدی</span>
            </h2>
            <ul className="list-disc space-y-1.5 pr-5 text-xs leading-6 text-[#475b75] sm:text-sm dark:text-[#cbd5e1]">
              {selectedBook.keyTopics.map((topic, idx) => (
                <li key={idx}>{topic}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#b3e4cf] bg-[#eaf8f2] p-4 text-xs leading-6 text-[#0d7a4f] sm:text-sm dark:border-[#1e6346] dark:bg-[#103626] dark:text-[#86efac]">
            <div className="mb-1 flex items-center gap-1.5 font-bold">
              <Lightbulb className="h-4 w-4" />
              <span>نکته مطالعه برای دانشجو</span>
            </div>
            <p>{selectedBook.studyTip}</p>
          </div>
        </article>
      </section>
    );
  }

  // نمای فهرست کتابخانه کتاب‌های حقوقی
  return (
    <section aria-labelledby="heading-law-books" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1
          id="heading-law-books"
          className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
        >
          کتابخانه کتاب‌های حقوقی
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(filteredBooks.length)} از {toPersianDigits(LAW_BOOKS_LIBRARY.length)} کتاب مرجع
        </span>
      </div>

      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#6c7f99]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جستجوی نام کتاب، نویسنده (مثلاً کاتوزیان یا اردبیلی) یا حوزه درسی..."
          aria-label="جستجو در کتابخانه کتاب‌های حقوقی"
          className="min-h-[46px] w-full rounded-xl border border-[#dce5f0] bg-white pr-10 pl-10 text-sm text-[#132238] placeholder:text-[#6c7f99] focus:border-[#1d5fd6] focus:outline-none dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#e6eef9]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="پاک کردن جستجو"
            className="absolute left-1.5 flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#6c7f99] hover:bg-[#eef3fa] dark:hover:bg-[#1e2d45]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {filteredBooks.length === 0 ? (
        <div className="rounded-2xl border border-[#dce5f0] bg-white p-8 text-center text-sm text-[#6c7f99] dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#94a8c4]">
          کتابی با این عبارت پیدا نشد.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredBooks.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => onSelectBook(book.id)}
              className="group flex flex-col justify-between rounded-2xl border border-[#dce5f0] bg-white p-4.5 text-right shadow-xs transition-all hover:border-[#1d5fd6] hover:shadow-sm dark:border-[#24344d] dark:bg-[#131e30] dark:hover:border-[#6ea2ff]"
            >
              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
                    {book.category}
                  </span>
                  <span className="rounded-md bg-[#f5f8fc] px-2 py-0.5 text-[11px] text-[#6c7f99] dark:bg-[#1a283f] dark:text-[#94a8c4]">
                    {book.volumes}
                  </span>
                </div>

                <h2 className="mb-1 flex items-center gap-1.5 text-base font-bold text-[#132238] group-hover:text-[#1d5fd6] dark:text-[#e6eef9] dark:group-hover:text-[#6ea2ff]">
                  <BookOpen className="h-4 w-4 shrink-0 text-[#1d5fd6] dark:text-[#6ea2ff]" />
                  <span>{book.title}</span>
                </h2>

                <div className="mb-2 text-xs font-semibold text-[#475b75] dark:text-[#94a8c4]">
                  {book.authorName} · {book.recommendedSemester}
                </div>

                <p className="line-clamp-2 text-xs leading-6 text-[#475b75] dark:text-[#cbd5e1]">
                  {book.summary}
                </p>
              </div>

              <div className="mt-3 text-xs font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                مشاهده جزئیات کتاب ←
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
