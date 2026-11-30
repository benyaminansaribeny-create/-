const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function normalizeDigitsToAscii(text: string): string {
  return String(text || '')
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export function normalizePersian(text: string): string {
  return normalizeDigitsToAscii(text)
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u064B-\u065F]/g, '')
    .toLowerCase()
    .trim();
}

const PERSIAN_NUM_WORDS: Record<string, number> = {
  صفر: 0,
  یک: 1,
  اول: 1,
  دو: 2,
  دوم: 2,
  سه: 3,
  سوم: 3,
  چهار: 4,
  چهارم: 4,
  پنج: 5,
  پنجم: 5,
  شش: 6,
  ششم: 6,
  هفت: 7,
  هفتم: 7,
  هشت: 8,
  هشتم: 8,
  نه: 9,
  نهم: 9,
  ده: 10,
  دهم: 10,
  یازده: 11,
  دوازده: 12,
  سیزده: 13,
  چهارده: 14,
  پانزده: 15,
  شانزده: 16,
  هفده: 17,
  هجده: 18,
  نوزده: 19,
  بیست: 20,
  سی: 30,
  چهل: 40,
  پنجاه: 50,
  شصت: 60,
  هفتاد: 70,
  هشتاد: 80,
  نود: 90,
  صد: 100,
  یکصد: 100,
  دویست: 200,
  سیصد: 300,
  چهارصد: 400,
  پانصد: 500,
  ششصد: 600,
  هفتصد: 700,
  هشتصد: 800,
  نهصد: 900,
  هزار: 1000,
};

/**
 * تبدیل عبارات عددی گفتاری فارسی در جستجوی صوتی به عدد (مثلاً «ماده صد و نود» -> «ماده ۱۹۰»)
 */
export function normalizeSpokenLawQuery(rawTranscript: string): string {
  const cleaned = normalizePersian(rawTranscript).replace(/[،.؟!]/g, ' ');
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  const out: string[] = [];

  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];
    if (token in PERSIAN_NUM_WORDS) {
      let total = 0;
      let hasNumber = false;
      while (i < tokens.length) {
        const cur = tokens[i];
        if (cur === 'و' && i + 1 < tokens.length && tokens[i + 1] in PERSIAN_NUM_WORDS) {
          i += 1;
          continue;
        }
        if (cur in PERSIAN_NUM_WORDS) {
          const val = PERSIAN_NUM_WORDS[cur];
          if (val === 1000) {
            total = (total === 0 ? 1 : total) * 1000;
          } else {
            total += val;
          }
          hasNumber = true;
          i += 1;
        } else {
          break;
        }
      }
      if (hasNumber) {
        out.push(toPersianDigits(total));
        continue;
      }
    }
    out.push(token);
    i += 1;
  }

  return toPersianDigits(out.join(' '));
}

export function shuffleArray<T>(list: readonly T[]): T[] {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  const paddedMins = String(mins).padStart(2, '0');
  const paddedSecs = String(secs).padStart(2, '0');
  return toPersianDigits(`${paddedMins}:${paddedSecs}`);
}
