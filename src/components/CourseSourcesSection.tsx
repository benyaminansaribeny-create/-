import { AlertTriangle, BookOpen, Compass, User } from 'lucide-react';
import { toPersianDigits } from '../utils/persian';

interface CourseSourceItem {
  id: string;
  title: string;
  author: string;
  courseName: string;
  guide: string;
  channelName: string;
}

const COURSE_SOURCES: CourseSourceItem[] = [
  {
    id: 'src-moghaddameh',
    title: 'مقدمه علم حقوق',
    author: 'ناصر کاتوزیان',
    courseName: 'مقدمه علم حقوق',
    channelName: 'کتابخانه و دانشجویار پیام نور',
    guide:
      'در ایتا کانال «کتابخانه و دانشجویار پیام نور» را جستجو کنید تا PDF و جزوه را دریافت کنید.',
  },
  {
    id: 'src-madani1',
    title: 'حقوق مدنی ۱ (اشخاص و محجورین)',
    author: 'سید حسین صفایی / سید مرتضی قاسم‌زاده',
    courseName: 'حقوق مدنی ۱',
    channelName: 'کتابخانه و دانشجویار پیام نور',
    guide:
      'در ایتا کانال «کتابخانه و دانشجویار پیام نور» را جستجو کنید تا PDF و جزوه را دریافت کنید.',
  },
  {
    id: 'src-asasi1',
    title: 'حقوق اساسی ۱',
    author: 'حسن خسروی',
    courseName: 'حقوق اساسی ۱',
    channelName: 'کتابخانه و دانشجویار پیام نور',
    guide:
      'در ایتا کانال «کتابخانه و دانشجویار پیام نور» را جستجو کنید تا PDF و جزوه را دریافت کنید.',
  },
  {
    id: 'src-tejarat1',
    title: 'حقوق تجارت ۱',
    author: 'ربیعا اسکینی',
    courseName: 'حقوق تجارت ۱',
    channelName: 'lawbank',
    guide: 'در ایتا کانال «lawbank» را جستجو کنید.',
  },
];

export default function CourseSourcesSection() {
  return (
    <section aria-labelledby="heading-course-sources" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1
          id="heading-course-sources"
          className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]"
        >
          کتابخانه منابع درسی
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(COURSE_SOURCES.length)} کتاب درسی اصلی سال اول
        </span>
      </div>

      {/* یادآوری بالای صفحه */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-2xl border border-[#f2d6a2] bg-[#fffaf0] p-3.5 text-xs leading-6 text-[#7c4a03] dark:border-[#5c4218] dark:bg-[#241b0c] dark:text-[#fcd38d]"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#d97706] dark:text-[#fbbf24]" />
        <p>
          فایل‌های بالا در کانال‌های شخص ثالث ایتا هستند، سایت فقط راهنمای جستجو ارائه می‌دهد و فایل‌ها را میزبانی نمی‌کند.
        </p>
      </div>

      {/* کارت‌های کتاب‌های درسی */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {COURSE_SOURCES.map((item, idx) => (
          <article
            key={item.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-[#dce5f0] bg-white p-4.5 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]"
          >
            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#eaf1ff] px-2.5 py-0.5 font-bold text-[#1d5fd6] dark:bg-[#1b3258] dark:text-[#6ea2ff]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>درس: {item.courseName}</span>
                </span>
                <span className="tabular-nums text-[11px] font-medium text-[#6c7f99] dark:text-[#94a8c4]">
                  منبع {toPersianDigits(idx + 1)}
                </span>
              </div>

              <h2 className="mb-1.5 text-base font-bold text-[#132238] sm:text-lg dark:text-[#e6eef9]">
                {item.title}
              </h2>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#475b75] dark:text-[#b6c5dc]">
                <User className="h-3.5 w-3.5 shrink-0 text-[#6c7f99]" />
                <span>نویسنده: {item.author}</span>
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-[#c7d6ea] bg-[#f5f8fc] p-3 text-xs leading-6 text-[#132238] dark:border-[#334b6e] dark:bg-[#1a283f] dark:text-[#dbe6f5]">
              <div className="mb-1 flex items-center gap-1.5 font-bold text-[#1d5fd6] dark:text-[#6ea2ff]">
                <Compass className="h-3.5 w-3.5" />
                <span>راهنمای دریافت (کانال ایتا: {item.channelName})</span>
              </div>
              <p>{item.guide}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
