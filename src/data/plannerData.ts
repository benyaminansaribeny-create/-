export interface CourseOption {
  id: string;
  name: string;
  focus: string;
}

export type PlannerTargetTab =
  | 'terms'
  | 'laws'
  | 'analysis'
  | 'quiz'
  | 'flashcards'
  | 'latin'
  | 'rulings';

export interface StudyTask {
  id: string;
  dayName: string;
  title: string;
  detail: string;
  targetTab: PlannerTargetTab;
}

export const SEMESTER_COURSES: CourseOption[] = [
  { id: 'madani1', name: 'حقوق مدنی ۱ (اشخاص و محجورین)', focus: 'اهلیت، بلوغ، رشد، حجر و قیمومت' },
  { id: 'moghaddameh', name: 'مقدمه علم حقوق', focus: 'کلیات حقوق، منابع، حق عینی و دینی' },
  { id: 'madani3', name: 'قواعد عمومی قراردادها (مدنی ۳)', focus: 'عقد، ایقاع، ماده ۱۹۰، فضولی و خیارات' },
  { id: 'jaza1', name: 'حقوق جزای عمومی ۱', focus: 'عناصر جرم، شروع، معاونت، دفاع مشروع' },
  { id: 'tejarat1', name: 'حقوق تجارت ۱ (کلیات و تاجر)', focus: 'تاجر، معاملات تجاری، اسناد و ورشکستگی' },
  { id: 'dadresi1', name: 'مبانی آیین دادرسی مدنی', focus: 'دادخواست، صلاحیت، تجدیدنظر و ادله اثبات' },
  { id: 'khanevadeh', name: 'حقوق خانواده', focus: 'قانون حمایت خانواده، مهریه و حضانت' },
];

const DAY_NAMES = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];

export function generateWeeklyPlan(selectedCourseIds: string[]): StudyTask[] {
  const active = SEMESTER_COURSES.filter((c) => selectedCourseIds.includes(c.id));
  const fallbackA = SEMESTER_COURSES[0];
  const fallbackB = SEMESTER_COURSES[1];
  const courses = active.length > 0 ? active : [fallbackA, fallbackB];

  const pick = (i: number) => courses[i % courses.length];

  return [
    {
      id: 'day-0',
      dayName: DAY_NAMES[0],
      title: `۵ اصطلاح + ۳ ماده قانونی + ۱ سناریو (${pick(0).name})`,
      detail: 'مرور اصطلاحات جدید و نشانه‌گذاری واژه‌های دشوار.',
      targetTab: 'terms',
    },
    {
      id: 'day-1',
      dayName: DAY_NAMES[1],
      title: `۳ ماده قانونی کلیدی + ۱۰ فلش‌کارت (${pick(1).name})`,
      detail: 'خواندن متن ساده مواد و تطبیق آن‌ها با مثال‌های واقعی.',
      targetTab: 'laws',
    },
    {
      id: 'day-2',
      dayName: DAY_NAMES[2],
      title: `۵ اصطلاح + ۳ ماده قانونی + ۱ سناریو (${pick(2).name})`,
      detail: 'تحلیل یک پرونده کاربردی و بررسی علت نادرستی سایر گزینه‌ها.',
      targetTab: 'analysis',
    },
    {
      id: 'day-3',
      dayName: DAY_NAMES[3],
      title: `۱۵ فلش‌کارت هوشمند + ۵ واژه لاتین (${pick(3).name})`,
      detail: 'تمرین با تکرار هوشمند برای تثبیت کارت‌های سخت‌تر.',
      targetTab: 'flashcards',
    },
    {
      id: 'day-4',
      dayName: DAY_NAMES[4],
      title: '۱ آزمون شبیه‌ساز ۱۰ سوالی (تایمر ۲ دقیقه‌ای)',
      detail: 'سنجش سرعت پاسخ‌گویی و بررسی کارنامه سوالات اشتباه.',
      targetTab: 'quiz',
    },
    {
      id: 'day-5',
      dayName: DAY_NAMES[5],
      title: `۲ رای وحدت رویه + ۵ اصطلاح لاتین (${pick(4).name})`,
      detail: 'آشنایی با کاربرد عملی قوانین در رویه دیوان عالی کشور.',
      targetTab: 'rulings',
    },
    {
      id: 'day-6',
      dayName: DAY_NAMES[6],
      title: 'مرور سبک پایان هفته (مرور امروز در داشبورد)',
      detail: 'مرور ۵ اصطلاح و ۳ ماده نیازمند مرور برای جمع‌بندی هفته.',
      targetTab: 'terms',
    },
  ];
}
