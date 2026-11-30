export type MyResourceTabId = 'videos' | 'exams' | 'notes' | 'podcasts';

export type ResourceSourceType = 'آپارات' | 'YouTube' | 'سایت' | 'ایتا';

export interface MyResourceItem {
  id: string;
  tab: MyResourceTabId;
  categoryLabel: string;
  title: string;
  sourceBadge: ResourceSourceType;
  sourceDetail?: string;
  description: string;
  url?: string;
  isGuide?: boolean;
}

export interface MyResourceTabDef {
  id: MyResourceTabId;
  label: string;
  categoryLabel: string;
}

export const MY_RESOURCE_TABS: MyResourceTabDef[] = [
  { id: 'videos', label: 'دوره‌های ویدیویی', categoryLabel: 'دوره‌های ویدیویی' },
  { id: 'exams', label: 'سوالات امتحانی', categoryLabel: 'سوالات امتحانی' },
  { id: 'notes', label: 'جزوات و خلاصه‌ها', categoryLabel: 'جزوات و خلاصه‌ها' },
  { id: 'podcasts', label: 'پادکست‌ها', categoryLabel: 'پادکست‌ها' },
];

export const MY_RESOURCES_LIST: MyResourceItem[] = [
  // تب ۱: دوره‌های ویدیویی
  {
    id: 'vid-ghafouri-jaza',
    tab: 'videos',
    categoryLabel: 'دوره‌های ویدیویی',
    title: 'دوره کامل حقوق جزا (استاد احمد غفوری)',
    sourceBadge: 'آپارات',
    description:
      'پوشش حقوق جزای عمومی ۱-۳ و حقوق جزای اختصاصی ۱-۴، تدریس ماده به ماده طبق قانون مجازات اسلامی، رایگان و کامل.',
    url: 'https://www.aparat.com/jazaghafoori/playlists',
  },
  {
    id: 'vid-madani1',
    tab: 'videos',
    categoryLabel: 'دوره‌های ویدیویی',
    title: 'آموزش حقوق مدنی ۱ (آپارات)',
    sourceBadge: 'آپارات',
    description:
      'شامل مباحث شخص و شخصیت، حقوق مربوط به شخصیت و غیره، مناسب برای مرور درس حقوق مدنی ۱.',
    url: 'https://www.aparat.com/v/l38Ow',
  },
  {
    id: 'vid-asadi-adm',
    tab: 'videos',
    categoryLabel: 'دوره‌های ویدیویی',
    title: 'آیین دادرسی مدنی (دکتر بهنام اسدی)',
    sourceBadge: 'آپارات',
    description:
      'تدریس ماده به ماده قانون آیین دادرسی مدنی، مناسب برای آشنایی با رویه دادرسی.',
    url: 'https://www.aparat.com/v/ObM3U?playlist=160445',
  },
  {
    id: 'vid-katouzian-intro',
    tab: 'videos',
    categoryLabel: 'دوره‌های ویدیویی',
    title: 'مقدمه علم حقوق (YouTube، بر اساس کتاب کاتوزیان)',
    sourceBadge: 'YouTube',
    description:
      'تدریس بر اساس کتاب دکتر کاتوزیان، مناسب برای یادگیری سیستماتیک مقدمه علم حقوق.',
    url: 'https://m.youtube.com/watch?v=cZHH4KCbH08',
  },
  {
    id: 'vid-diverse-aparat',
    tab: 'videos',
    categoryLabel: 'دوره‌های ویدیویی',
    title: 'نمونه تدریس‌های متنوع (آپارات)',
    sourceBadge: 'آپارات',
    description:
      'شامل نمونه تدریس‌های حقوق مدنی، حقوق اساسی، حقوق تجارت و غیره، برای آشنایی با سبک‌های تدریس مختلف.',
    url: 'https://www.aparat.com/playlist/26037677/',
  },

  // تب ۲: سوالات امتحانی
  {
    id: 'exam-pnueb-koliat',
    tab: 'exams',
    categoryLabel: 'سوالات امتحانی',
    title: 'نمونه سوالات امتحانی کلیات حقوق (پیام نور)',
    sourceBadge: 'سایت',
    description:
      'شامل ۲۱ دوره سوالات امتحانی (از ۱۳۸۷ تا ۱۴۰۲)، برخی با پاسخ، مناسب برای تمرین امتحانی.',
    url: 'https://www.pnueb.com/courses/sq/276/4548/',
  },
  {
    id: 'exam-dadestan-1405',
    tab: 'exams',
    categoryLabel: 'سوالات امتحانی',
    title: 'کارگاه تحلیل سوالات آزمون وکالت ۱۴۰۵ (داداِستان)',
    sourceBadge: 'سایت',
    description:
      'تحلیل اساتید از سوالات حقوق مدنی، تجارت، جزا و اساسی، مناسب برای آشنایی با سبک سوالات آزمون.',
    url: 'https://dadestan.ir/content/633/',
  },
  {
    id: 'exam-eitaa-guide',
    tab: 'exams',
    categoryLabel: 'سوالات امتحانی',
    title: 'راهنمای دریافت منابع در ایتا',
    sourceBadge: 'ایتا',
    description:
      'در ایتا کانال «کتابخانه و دانشجویار پیام نور» را جستجو کنید، جزوه مقدمه علم حقوق، کتاب اصلی و نمونه سوالات هایلایت شده را می‌توانید دریافت کنید.',
    isGuide: true,
  },

  // تب ۳: جزوات و خلاصه‌ها
  {
    id: 'note-katouzian-intro',
    tab: 'notes',
    categoryLabel: 'جزوات و خلاصه‌ها',
    title: 'جزوه مقدمه علم حقوق (بر اساس کاتوزیان)',
    sourceBadge: 'ایتا',
    sourceDetail: 'کانال ایتا «کتابخانه و دانشجویار پیام نور»',
    description:
      'جزوه خلاصه و هایلایت شده بر اساس کتاب دکتر کاتوزیان، مناسب برای مرور سریع.',
  },
  {
    id: 'note-madani1-ashkhas',
    tab: 'notes',
    categoryLabel: 'جزوات و خلاصه‌ها',
    title: 'خلاصه حقوق مدنی ۱ (اشخاص و محجورین)',
    sourceBadge: 'ایتا',
    sourceDetail: 'کانال ایتا «کتابخانه و دانشجویار پیام نور»',
    description:
      'خلاصه نکات کلیدی درس حقوق مدنی ۱، مناسب برای مرور قبل از امتحان.',
  },
  {
    id: 'note-eitaa-guide',
    tab: 'notes',
    categoryLabel: 'جزوات و خلاصه‌ها',
    title: 'راهنمای دریافت جزوات',
    sourceBadge: 'ایتا',
    description:
      'برای دریافت جزوات بیشتر، در ایتا کانال‌های «کتابخانه و دانشجویار پیام نور» و «کتابخانه مجازی دانشگاه» را جستجو کنید.',
    isGuide: true,
  },

  // تب ۴: پادکست‌ها
  {
    id: 'pod-dadseda-sbu',
    tab: 'podcasts',
    categoryLabel: 'پادکست‌ها',
    title: 'پادکست دادصدا (دانشگاه شهید بهشتی)',
    sourceBadge: 'سایت',
    description:
      'تولید شده توسط انجمن علمی دانشکده حقوق، شامل تجربه آمادگی برای آزمون کارشناسی ارشد، تحصیل در خارج، تحلیل پرونده‌ها، مناسب برای گسترش چشم‌انداز.',
    url: 'https://sbulawssa.com/dadseda/',
  },
  {
    id: 'pod-osool-motahari',
    tab: 'podcasts',
    categoryLabel: 'پادکست‌ها',
    title: 'پادکست اصول فقه (دانشگاه شهید مطهری)',
    sourceBadge: 'آپارات',
    description:
      '«شروع تفکر حقوقی»، مناسب برای آشنایی با تفکر اصول فقه در اوقات فراغت.',
    url: 'https://www.aparat.com/v/ybc5xev',
  },
];
