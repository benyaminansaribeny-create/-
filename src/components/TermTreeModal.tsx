import { useEffect } from 'react';
import { GitBranch, X } from 'lucide-react';
import { CATEGORY_TREES } from '../data/termTreesData';
import { TermCategory } from '../data/termsData';
import { toPersianDigits } from '../utils/persian';

interface TermTreeModalProps {
  category: TermCategory | null;
  onClose: () => void;
  onSelectTermName: (termName: string) => void;
}

export default function TermTreeModal({
  category,
  onClose,
  onSelectTermName,
}: TermTreeModalProps) {
  useEffect(() => {
    if (!category) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [category, onClose]);

  if (!category) return null;
  const tree = CATEGORY_TREES[category];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tree-modal-title"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#0b1320]/50 backdrop-blur-xs"
      />

      <div className="relative z-10 flex max-h-[88vh] w-full max-w-[920px] flex-col overflow-hidden rounded-3xl border border-[#dce5f0] bg-white shadow-xl dark:border-[#24344d] dark:bg-[#131e30]">
        {/* سرصفحه مودال با دکمه بستن */}
        <div className="flex items-center justify-between gap-3 border-b border-[#dce5f0] px-4 py-3.5 sm:px-6 dark:border-[#24344d]">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#eaf1ff] text-[#1d5fd6] dark:bg-[#1b3258] dark:text-[#6ea2ff]">
              <GitBranch className="h-4 w-4" />
            </span>
            <div>
              <h2
                id="tree-modal-title"
                className="text-sm font-bold text-[#132238] sm:text-base dark:text-[#e6eef9]"
              >
                نمودار درختی: {tree.category}
              </h2>
              <p className="text-[11px] text-[#6c7f99] dark:text-[#94a8c4]">
                برای مشاهده تعریف هر اصطلاح، روی برگ آن کلیک کنید
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[38px] items-center gap-1 rounded-xl border border-[#dce5f0] bg-[#f5f8fc] px-3 text-xs font-semibold text-[#475b75] hover:bg-[#eef3fa] hover:text-[#132238] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#cbd5e1]"
          >
            <X className="h-4 w-4" />
            <span>بستن</span>
          </button>
        </div>

        {/* بدنه نمودار درختی با اسکرول افقی در موبایل */}
        <div className="overflow-auto p-4 sm:p-6">
          <div className="min-w-[640px]">
            {/* ریشه درخت */}
            <div className="flex flex-col items-center">
              <div className="rounded-2xl border-2 border-[#1d5fd6] bg-[#1d5fd6] px-6 py-3 text-center text-white shadow-xs">
                <div className="text-base font-bold">{tree.category}</div>
                <div className="mt-0.5 text-[11px] text-[#dce8ff]">
                  {tree.rootSubtitle}
                </div>
              </div>

              {/* خط عمودی از ریشه */}
              <div
                aria-hidden="true"
                className="h-6 w-[2px] bg-[#9cb9ef] dark:bg-[#3b5c94]"
              />
            </div>

            {/* ردیف زیرشاخه‌ها */}
            <div className="relative grid grid-cols-3 gap-4">
              {/* خط افقی اتصال زیرشاخه‌ها */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-[16.66%] left-[16.66%] h-[2px] bg-[#9cb9ef] dark:bg-[#3b5c94]"
              />

              {tree.branches.map((branch) => (
                <div key={branch.id} className="flex flex-col items-center">
                  {/* پایه عمودی هر زیرشاخه */}
                  <div
                    aria-hidden="true"
                    className="h-5 w-[2px] bg-[#9cb9ef] dark:bg-[#3b5c94]"
                  />

                  {/* جعبه زیرشاخه */}
                  <div className="w-full rounded-2xl border border-[#bdd2fc] bg-[#eaf1ff] px-3.5 py-2.5 text-center dark:border-[#345995] dark:bg-[#1a2e4f]">
                    <div className="text-sm font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                      {branch.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#475b75] dark:text-[#b6c5dc]">
                      {branch.subtitle}
                    </div>
                  </div>

                  {/* پایه عمودی به برگ‌ها */}
                  <div
                    aria-hidden="true"
                    className="h-4 w-[2px] bg-[#c5d4e6] dark:bg-[#2c3f5e]"
                  />

                  {/* برگ‌های زیرشاخه */}
                  <div className="relative w-full space-y-2 border-r-2 border-[#c5d4e6] pr-3 dark:border-[#2c3f5e]">
                    {branch.leaves.map((leaf, idx) => (
                      <div key={leaf} className="relative flex items-center">
                        <span
                          aria-hidden="true"
                          className="absolute -right-[14px] h-[2px] w-3 bg-[#c5d4e6] dark:bg-[#2c3f5e]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onSelectTermName(leaf);
                            onClose();
                          }}
                          className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl border border-[#dce5f0] bg-[#f5f8fc] px-3 py-1.5 text-right text-xs font-semibold text-[#132238] transition-colors hover:border-[#1d5fd6] hover:bg-white hover:text-[#1d5fd6] dark:border-[#24344d] dark:bg-[#1a283f] dark:text-[#e6eef9] dark:hover:border-[#6ea2ff] dark:hover:text-[#6ea2ff]"
                        >
                          <span>{leaf}</span>
                          <span className="tabular-nums text-[10px] font-normal text-[#6c7f99] dark:text-[#94a8c4]">
                            {toPersianDigits(idx + 1)}
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
