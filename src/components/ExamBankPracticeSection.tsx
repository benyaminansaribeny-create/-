import { ExternalLink, FileCheck2, Search } from 'lucide-react';
import { toPersianDigits } from '../utils/persian';

interface ExamPracticeCourse {
  id: string;
  courseName: string;
  description: string;
  sourceLabel: string;
  url: string;
}

const EXAM_PRACTICE_COURSES: ExamPracticeCourse[] = [
  {
    id: 'ep-koliat',
    courseName: 'کلیات حقوق',
    description: 'شامل ۲۱ دوره سوالات امتحانی پایان‌ترم، برخی با پاسخنامه.',
    sourceLabel: 'بانک سوالات پیام نور',
    url: 'https://www.pnueb.com/courses/sq/276/4548/',
  },
  {
    id: 'ep-asasi1',
    courseName: 'حقوق اساسی ۱',
    description:
      'مجموعه نمونه سوالات امتحانی پایان‌ترم درس حقوق اساسی ۱، مناسب برای مرور و آشنایی با سبک سوالات.',
    sourceLabel: 'بانک سوالات پیام نور',
    url: 'https://www.pnueb.com/sq/3255/',
  },
  {
    id: 'ep-madani1',
    courseName: 'حقوق مدنی ۱',
    description:
      'مجموعه نمونه سوالات امتحانی پایان‌ترم درس حقوق مدنی ۱ (اشخاص و محجورین)، مناسب برای آمادگی امتحان.',
    sourceLabel: 'بانک سوالات پیام نور',
    url: 'https://www.pnueb.com/sq/3450/',
  },
  {
    id: 'ep-tejarat1',
    courseName: 'حقوق تجارت ۱',
    description:
      'جستجوی نمونه سوالات امتحانی درس حقوق تجارت ۱ (کلیات و اعمال تجاری)، مناسب برای تمرین پایان‌ترم.',
    sourceLabel: 'بانک سوالات پیام نور',
    url: 'https://www.pnueb.com/?s=%D8%AD%D9%82%D9%88%D9%82+%D8%AA%D8%AC%D8%A7%D8%B1%D8%AA',
  },
];

export default function ExamBankPracticeSection() {
  return (
    <section aria-labelledby="heading-exam-practice" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1
            id="heading-exam-practice"
            className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
          >
            تمرین آزمون
          </h1>
          <p className="mt-0.5 text-xs text-[#6c7f99] dark:text-[#94a8c4]">
            {toPersianDigits(EXAM_PRACTICE_COURSES.length)} درس قابل تمرین از بانک سوالات پیام نور
          </p>
        </div>

        <a
          href="https://soalatpnu.ir/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#1d5fd6] px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#174eb4]"
        >
          <Search className="h-4 w-4" />
          <span>سوالات بیشتری می‌خواهم</span>
          <ExternalLink className="h-3.5 w-3.5 opacity-85" />
        </a>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {EXAM_PRACTICE_COURSES.map((course) => (
          <a
            key={course.id}
            href={course.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between gap-3 rounded-2xl border border-[#dce5f0] bg-white p-4.5 text-right shadow-xs transition-all hover:border-[#1d5fd6] hover:shadow-sm sm:p-5 dark:border-[#24344d] dark:bg-[#131e30] dark:hover:border-[#6ea2ff]"
          >
            <div>
              <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#eaf1ff] px-2.5 py-0.5 font-bold text-[#1d5fd6] dark:bg-[#1b3258] dark:text-[#6ea2ff]">
                  <FileCheck2 className="h-3.5 w-3.5" />
                  <span>{course.sourceLabel}</span>
                </span>

                <span className="flex items-center gap-1 text-[11px] font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
                  <span>مشاهده سوالات</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </span>
              </div>

              <h2 className="mb-1.5 text-base font-bold text-[#132238] group-hover:text-[#1d5fd6] sm:text-lg dark:text-[#e6eef9] dark:group-hover:text-[#6ea2ff]">
                {course.courseName}
              </h2>

              <p className="text-xs leading-6 text-[#475b75] sm:text-sm dark:text-[#cbd5e1]">
                {course.description}
              </p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
