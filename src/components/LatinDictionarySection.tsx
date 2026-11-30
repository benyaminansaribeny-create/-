import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { LATIN_TERMS } from '../data/latinData';
import { normalizePersian, toPersianDigits } from '../utils/persian';

export default function LatinDictionarySection() {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = normalizePersian(query);
    if (!q) return LATIN_TERMS;
    return LATIN_TERMS.filter((item) =>
      normalizePersian(
        `${item.persian} ${item.latin} ${item.definition} ${item.example}`
      ).includes(q)
    );
  }, [query]);

  return (
    <section aria-labelledby="heading-latin">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 id="heading-latin" className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]">
          واژه‌نامه لاتین حقوقی
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(filtered.length)} از {toPersianDigits(LATIN_TERMS.length)} اصطلاح
        </span>
      </div>

      <div className="relative mb-4 flex items-center">
        <Search className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#6c7f99]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جستجوی معادل فارسی یا عبارت لاتین (مثلاً Contractus)..."
          aria-label="جستجو در واژه‌نامه لاتین"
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

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#dce5f0] bg-white px-5 py-9 text-center dark:border-[#24344d] dark:bg-[#131e30]">
          <p className="text-sm text-[#475b75] dark:text-[#94a8c4]">
            اصطلاحی با این عبارت پیدا نشد.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-2.5 rounded-2xl border border-[#dce5f0] bg-white p-4.5 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-bold text-[#132238] dark:text-[#e6eef9]">
                  {item.persian}
                </h2>
                <span
                  dir="ltr"
                  className="font-mono text-sm font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]"
                >
                  {item.latin}
                </span>
              </div>
              <p className="text-sm leading-7 text-[#475b75] dark:text-[#d5e0f0]">
                {item.definition}
              </p>
              <div className="mt-auto rounded-xl bg-[#eef3fa] px-3.5 py-2.5 text-xs leading-6 text-[#475b75] dark:bg-[#1a283f] dark:text-[#b6c5dc]">
                <span className="ml-1 font-semibold text-[#132238] dark:text-[#e6eef9]">
                  مثال:
                </span>
                {item.example}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
