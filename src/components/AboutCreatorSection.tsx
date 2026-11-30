import { FormEvent, useState } from 'react';
import { Check, Mail, Moon, Send, Sun } from 'lucide-react';

export interface CreatorContactInfo {
  email: string;
  telegram: string;
}

interface AboutCreatorSectionProps {
  contactInfo: CreatorContactInfo;
  onSaveContact: (info: CreatorContactInfo) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function AboutCreatorSection({
  contactInfo,
  onSaveContact,
  darkMode,
  onToggleDarkMode,
}: AboutCreatorSectionProps) {
  const [email, setEmail] = useState(contactInfo.email);
  const [telegram, setTelegram] = useState(contactInfo.telegram);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveContact({
      email: email.trim(),
      telegram: telegram.trim(),
    });
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2500);
  };

  return (
    <section aria-labelledby="heading-about" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 id="heading-about">درباره سازنده و تنظیمات</h1>
        <span className="text-xs text-[#6B6B6B] dark:text-[#A3A3A3]">
          معرفی، تنظیمات ظاهر و راه‌های ارتباطی
        </span>
      </div>

      {/* کارت معرفی سازنده + نقل‌قول کاتوزیان */}
      <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:bg-[#1E1E1E]">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#C9A96E] bg-[#1B2A4A] text-2xl font-bold text-[#C9A96E]"
          >
            ب
          </div>

          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#1B2A4A] dark:text-[#F2F2F2]">
              بنیامین انصاری
            </h2>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#6B6B6B] dark:text-[#A3A3A3]">
              <span>رشته: حقوق</span>
              <span aria-hidden="true">·</span>
              <span>ترم: اول</span>
            </div>
          </div>
        </div>

        <p className="mt-4 rounded-[8px] bg-[#F4F3EF] p-4 text-sm leading-8 text-[#2C2C2C] dark:bg-[#262626] dark:text-[#F2F2F2]">
          این اپ را ساختم تا همکلاسی‌هایم راحت‌تر بتوانند مفاهیم پایه حقوق، مواد قانونی پرکاربرد و تحلیل پرونده‌ها را مرور و تمرین کنند.
        </p>

        {/* خط نقل قول از دکتر کاتوزیان با فونت ایتالیک و رنگ طلایی ملایم */}
        <blockquote className="mt-4 border-t border-[rgba(201,169,110,0.3)] pt-4 italic text-sm leading-7 text-[#C9A96E]">
          «حقوق تنها مجموعه قواعد خشک نیست؛ هنری است برای برقراری عدالت و آرامش در جامعه.» — دکتر ناصر کاتوزیان
        </blockquote>
      </div>

      {/* تنظیمات ظاهر (حالت روشن / تاریک) */}
      <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:bg-[#1E1E1E]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#1B2A4A] dark:text-[#F2F2F2]">
              تنظیمات نمایش (حالت تاریک)
            </h2>
            <p className="mt-0.5 text-xs text-[#6B6B6B] dark:text-[#A3A3A3]">
              تغییر تم بین حالت روشن (#FAFAF8) و حالت تاریک (#121212) با حفظ لهجه طلایی
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[#1B2A4A] bg-transparent px-5 py-2.5 text-xs font-bold text-[#1B2A4A] transition-colors hover:bg-[#1B2A4A] hover:text-white dark:border-[#C9A96E] dark:text-[#C9A96E] dark:hover:bg-[#C9A96E] dark:hover:text-[#121212]"
          >
            {darkMode ? (
              <>
                <Sun className="h-4 w-4" />
                <span>تغییر به حالت روشن</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" />
                <span>تغییر به حالت تاریک</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* بخش تماس */}
      <div
        id="creator-contact"
        className="rounded-[12px] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:bg-[#1E1E1E]"
      >
        <h2 className="mb-1 text-base font-bold text-[#1B2A4A] dark:text-[#F2F2F2]">
          تماس با سازنده
        </h2>
        <p className="mb-4 text-xs leading-6 text-[#6B6B6B] dark:text-[#A3A3A3]">
          در صورت تمایل می‌توانید ایمیل یا آیدی تلگرام خود را اینجا ثبت یا ویرایش کنید تا در مرورگر ذخیره شود.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="creator-email"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#2C2C2C] dark:text-[#F2F2F2]"
            >
              <Mail className="h-4 w-4 text-[#1B2A4A] dark:text-[#C9A96E]" />
              <span>ایمیل (اختیاری)</span>
            </label>
            <input
              id="creator-email"
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="min-h-[44px] w-full rounded-[8px] border border-[rgba(201,169,110,0.35)] bg-[#FAFAF8] px-3.5 text-left text-sm text-[#2C2C2C] placeholder:text-[#6B6B6B] focus:border-[#1B2A4A] focus:outline-none dark:bg-[#262626] dark:text-[#F2F2F2]"
            />
          </div>

          <div>
            <label
              htmlFor="creator-telegram"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#2C2C2C] dark:text-[#F2F2F2]"
            >
              <Send className="h-4 w-4 text-[#1B2A4A] dark:text-[#C9A96E]" />
              <span>آیدی تلگرام (اختیاری)</span>
            </label>
            <input
              id="creator-telegram"
              type="text"
              dir="ltr"
              value={telegram}
              onChange={(e) => setTelegram(e.target.value)}
              placeholder="@username"
              className="min-h-[44px] w-full rounded-[8px] border border-[rgba(201,169,110,0.35)] bg-[#FAFAF8] px-3.5 text-left text-sm text-[#2C2C2C] placeholder:text-[#6B6B6B] focus:border-[#1B2A4A] focus:outline-none dark:bg-[#262626] dark:text-[#F2F2F2]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="flex min-h-[44px] items-center gap-1.5 rounded-[8px] bg-[#1B2A4A] px-6 py-3 text-xs font-bold text-white transition-colors hover:bg-[#253963] dark:bg-[#C9A96E] dark:text-[#121212]"
            >
              <Check className="h-4 w-4" />
              <span>ذخیره اطلاعات تماس</span>
            </button>

            {savedFeedback && (
              <span className="text-xs font-semibold text-[#1B2A4A] dark:text-[#C9A96E]">
                ذخیره شد
              </span>
            )}
          </div>
        </form>

        {(contactInfo.email || contactInfo.telegram) && (
          <div className="mt-4 flex flex-wrap gap-3 border-t border-[rgba(201,169,110,0.3)] pt-3 text-xs text-[#6B6B6B] dark:text-[#A3A3A3]">
            {contactInfo.email && (
              <span>
                ایمیل ثبت‌شده:{' '}
                <a
                  href={`mailto:${contactInfo.email}`}
                  dir="ltr"
                  className="font-semibold text-[#1B2A4A] hover:underline dark:text-[#C9A96E]"
                >
                  {contactInfo.email}
                </a>
              </span>
            )}
            {contactInfo.telegram && (
              <span>
                تلگرام:{' '}
                <span dir="ltr" className="font-semibold text-[#1B2A4A] dark:text-[#C9A96E]">
                  {contactInfo.telegram}
                </span>
              </span>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
