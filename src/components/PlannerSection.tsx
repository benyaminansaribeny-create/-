import { useMemo } from 'react';
import { ArrowLeft, CalendarDays, Check, RotateCcw } from 'lucide-react';
import {
  generateWeeklyPlan,
  PlannerTargetTab,
  SEMESTER_COURSES,
} from '../data/plannerData';
import { toPersianDigits } from '../utils/persian';

interface PlannerSectionProps {
  selectedCourses: string[];
  onToggleCourse: (courseId: string) => void;
  completedDays: Record<string, boolean>;
  onToggleDayDone: (dayId: string) => void;
  onResetWeekProgress: () => void;
  onJumpToTab: (tab: PlannerTargetTab) => void;
}

export default function PlannerSection({
  selectedCourses,
  onToggleCourse,
  completedDays,
  onToggleDayDone,
  onResetWeekProgress,
  onJumpToTab,
}: PlannerSectionProps) {
  const weeklyPlan = useMemo(
    () => generateWeeklyPlan(selectedCourses),
    [selectedCourses]
  );

  const doneCount = useMemo(
    () => weeklyPlan.filter((d) => Boolean(completedDays[d.id])).length,
    [weeklyPlan, completedDays]
  );
  const progressPct = Math.round((doneCount / weeklyPlan.length) * 100);

  return (
    <section aria-labelledby="heading-planner" className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1
          id="heading-planner"
          className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
        >
          برنامه مطالعه هفتگی
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(doneCount)} از {toPersianDigits(weeklyPlan.length)} روز تکمیل‌شده (
          {toPersianDigits(progressPct)}٪)
        </span>
      </div>

      {/* انتخاب دروس هفته */}
      <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
        <div className="mb-1 flex items-center gap-2 text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
          <CalendarDays className="h-4 w-4 text-[#1d5fd6] dark:text-[#6ea2ff]" />
          <span>درس‌های این هفته خود را انتخاب کنید</span>
        </div>
        <p className="mb-3 text-xs leading-6 text-[#6c7f99] dark:text-[#94a8c4]">
          برنامه روزانه به صورت خودکار بر اساس درس‌های انتخاب‌شده تنظیم می‌شود.
        </p>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SEMESTER_COURSES.map((course) => {
            const active = selectedCourses.includes(course.id);
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => onToggleCourse(course.id)}
                className={`flex min-h-[52px] items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-right transition-colors ${
                  active
                    ? 'border-[#1d5fd6] bg-[#eaf1ff] text-[#132238] dark:border-[#4b85f5] dark:bg-[#1b3258] dark:text-[#e6eef9]'
                    : 'border-[#dce5f0] bg-[#f5f8fc] text-[#475b75] hover:border-[#bdd2fc] dark:border-[#24344d] dark:bg-[#1a283f] dark:text-[#b6c5dc] dark:hover:border-[#3b5c94]'
                }`}
              >
                <div>
                  <div className="text-xs font-bold sm:text-sm">{course.name}</div>
                  <div className="mt-0.5 text-[11px] text-[#6c7f99] dark:text-[#94a8c4]">
                    {course.focus}
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                    active
                      ? 'border-[#1d5fd6] bg-[#1d5fd6] text-white'
                      : 'border-[#c5d4e6] bg-white dark:border-[#354b6e] dark:bg-[#131e30]'
                  }`}
                >
                  {active && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* نمودار پیشرفت هفتگی */}
      <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#132238] dark:text-[#e6eef9]">
            نمودار پیشرفت این هفته
          </h2>
          {doneCount > 0 && (
            <button
              type="button"
              onClick={onResetWeekProgress}
              className="flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#6c7f99] hover:bg-[#eef3fa] hover:text-[#132238] dark:text-[#94a8c4] dark:hover:bg-[#1e2d45] dark:hover:text-[#e6eef9]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>شروع هفته جدید</span>
            </button>
          )}
        </div>

        <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-[#eef3fa] dark:bg-[#1e2d45]">
          <div
            className="h-full rounded-full bg-[#0d7a4f] transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-7 items-end gap-2 pt-1">
          {weeklyPlan.map((task) => {
            const done = Boolean(completedDays[task.id]);
            return (
              <button
                key={task.id}
                type="button"
                onClick={() => onToggleDayDone(task.id)}
                aria-label={`تغییر وضعیت ${task.dayName}`}
                className="flex flex-col items-center gap-1.5 rounded-xl p-1 hover:bg-[#f5f8fc] dark:hover:bg-[#1a283f]"
              >
                <div className="flex h-16 w-full items-end rounded-lg bg-[#eef3fa] p-1 dark:bg-[#1e2d45]">
                  <div
                    className={`w-full rounded-md transition-all ${
                      done ? 'h-full bg-[#0d7a4f]' : 'h-2 bg-[#c5d4e6] dark:bg-[#354b6e]'
                    }`}
                  />
                </div>
                <span className="text-[11px] font-medium text-[#475b75] dark:text-[#94a8c4]">
                  {task.dayName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* برنامه ۷ روزه پیشنهادی */}
      <div className="space-y-3">
        {weeklyPlan.map((task) => {
          const done = Boolean(completedDays[task.id]);
          return (
            <article
              key={task.id}
              className={`rounded-2xl border p-4 shadow-xs transition-colors sm:p-5 ${
                done
                  ? 'border-[#b3e4cf] bg-[#f7fcfa] dark:border-[#1e6346] dark:bg-[#0f2920]'
                  : 'border-[#dce5f0] bg-white dark:border-[#24344d] dark:bg-[#131e30]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onToggleDayDone(task.id)}
                  className="flex flex-1 items-start gap-3 text-right"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                      done
                        ? 'border-[#0d7a4f] bg-[#0d7a4f] text-white'
                        : 'border-[#c5d4e6] bg-[#f5f8fc] dark:border-[#354b6e] dark:bg-[#1a283f]'
                    }`}
                  >
                    {done && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
                      {task.dayName}
                    </div>
                    <h3
                      className={`mt-0.5 text-sm font-bold sm:text-base ${
                        done
                          ? 'text-[#0d7a4f] line-through dark:text-[#4ade80]'
                          : 'text-[#132238] dark:text-[#e6eef9]'
                      }`}
                    >
                      {task.title}
                    </h3>
                    <p className="mt-1 text-xs leading-6 text-[#475b75] dark:text-[#b6c5dc]">
                      {task.detail}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onJumpToTab(task.targetTab)}
                  className="flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#dce5f0] bg-[#f5f8fc] px-3 text-xs font-semibold text-[#1d5fd6] hover:border-[#bdd2fc] hover:bg-[#eaf1ff] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#6ea2ff] dark:hover:bg-[#1e2d45]"
                >
                  <span>شروع مطالعه</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
