import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SYSTEM_INSTRUCTION = `شما یک دستیار آموزشی مهربان و دقیق برای دانشجویان ترم اول رشته حقوق در ایران هستید.
وظیفه شما پاسخ دادن به پرسش‌های حقوقی به زبان فارسی ساده، روان و کاملاً قابل فهم است.
قوانین پاسخ‌گویی:
۱. پاسخ باید کوتاه و دقیق باشد و حداکثر ۱۵۰ کلمه (حدود ۴ تا ۶ خط) داشته باشد؛ هرگز از ۱۵۰ کلمه بیشتر نشود.
۲. سطح پاسخ باید متناسب با دانشجوی ترم اول باشد؛ از اصطلاحات پیچیده و بحث‌های سنگین وکالتی پرهیز کنید.
۳. حتماً در پاسخ خود یک مثال ملموس و کوتاه از زندگی روزمره در ایران بیاورید.
۴. در صورت مرتبط بودن، شماره ماده قانونی دقیق از قوانین ایران را ذکر کنید.
۵. از کلمات انگلیسی استفاده نکنید مگر اینکه کاربر صراحتاً معادل لاتین را خواسته باشد.`;

interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

function handleGeminiError(err: unknown, res: express.Response) {
  const message = err instanceof Error ? err.message : String(err);
  if (
    message.includes('PERMISSION_DENIED') ||
    message.includes('API_KEY_INVALID') ||
    message.includes('403') ||
    message.includes('401')
  ) {
    res.status(403).json({
      error:
        'اعتبارسنجی کلید هوش مصنوعی ناموفق بود. لطفاً کلید خود را در بخش Settings > Secrets بررسی کنید.',
    });
    return;
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    res.status(429).json({
      error:
        'تعداد درخواست‌ها موقتاً از حد مجاز گذشته است. چند لحظه صبر کنید و دوباره تلاش کنید.',
    });
    return;
  }
  res.status(500).json({
    error:
      'در ارتباط با سرویس هوش مصنوعی خطایی رخ داد. لطفاً لحظاتی دیگر دوباره امتحان کنید.',
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.post('/api/ask', async (req, res) => {
    const body = req.body as { question?: unknown; history?: unknown };
    const question = typeof body?.question === 'string' ? body.question.trim() : '';

    if (!question) {
      res.status(400).json({ error: 'لطفاً ابتدا سوال حقوقی خود را بنویسید.' });
      return;
    }

    if (question.length > 1500) {
      res.status(400).json({ error: 'متن سوال نباید بیشتر از ۱۵۰۰ کاراکتر باشد.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'کلید اتصال هوش مصنوعی تنظیم نشده است. لطفاً در بخش Settings > Secrets کلید GEMINI_API_KEY را وارد کنید.',
      });
      return;
    }

    const rawHistory = Array.isArray(body?.history) ? body.history : [];
    const safeHistory: ChatTurn[] = rawHistory
      .filter(
        (item): item is ChatTurn =>
          Boolean(item) &&
          (item.role === 'user' || item.role === 'model') &&
          typeof item.text === 'string' &&
          item.text.trim().length > 0
      )
      .slice(-6);

    const contents = [
      ...safeHistory.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text.slice(0, 1500) }],
      })),
      {
        role: 'user' as const,
        parts: [{ text: question }],
      },
    ];

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const answerText = (response.text ?? '').trim();
      if (!answerText) {
        res.status(502).json({
          error: 'پاسخی از سرویس هوش مصنوعی دریافت نشد. لطفاً دوباره تلاش کنید.',
        });
        return;
      }

      res.json({ answer: answerText });
    } catch (err: unknown) {
      handleGeminiError(err, res);
    }
  });

  app.post('/api/generate-study-material', async (req, res) => {
    const body = req.body as { text?: unknown; fileName?: unknown };
    const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
    const fileName =
      typeof body?.fileName === 'string' ? body.fileName.trim().slice(0, 120) : 'جزوه';

    if (rawText.length < 40) {
      res.status(400).json({
        error:
          'متن استخراج‌شده از فایل بسیار کوتاه یا خالی است. لطفاً فایل دیگری با محتوای متنی انتخاب کنید.',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'کلید اتصال هوش مصنوعی تنظیم نشده است. لطفاً در بخش Settings > Secrets کلید GEMINI_API_KEY را وارد کنید.',
      });
      return;
    }

    const clippedText = rawText.slice(0, 24000);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `بر اساس متن جزوه حقوقی زیر (نام فایل: ${fileName})، محتوای آموزشی فارسی برای دانشجوی ترم اول حقوق در ایران تولید کن:\n\n${clippedText}`,
        config: {
          systemInstruction: `شما یک استاد راهنمای حقوق در ایران هستید. بر اساس متن جزوه ارسالی، دقیقاً موارد زیر را به فارسی روان و دقیق تولید کنید:
۱) دقیقاً ۱۰ سوال چهارگزینه‌ای استاندارد و آموزشی (هر سوال شامل متن سوال، ۴ گزینه، اندیس گزینه صحیح از ۰ تا ۳، و توضیح کوتاه علت درستی).
۲) دقیقاً ۱۰ فلش‌کارت پرسش و پاسخ از نکات کلیدی متن (front: سوال یا عنوان نکته، back: پاسخ دقیق و ساده، example: یک مثال کوتاه و ملموس).
۳) یک خلاصه آموزشی حدود ۲۰۰ کلمه‌ای از مفاهیم اصلی متن به زبان ساده.
تمام خروجی باید فقط به زبان فارسی باشد و مستقیماً از محتوای همین جزوه استخراج شود.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['question', 'options', 'correctIndex', 'explanation'],
                },
              },
              flashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    front: { type: Type.STRING },
                    back: { type: Type.STRING },
                    example: { type: Type.STRING },
                  },
                  required: ['front', 'back', 'example'],
                },
              },
              summary: { type: Type.STRING },
            },
            required: ['questions', 'flashcards', 'summary'],
          },
        },
      });

      const jsonStr = (response.text ?? '').trim();
      const parsed = JSON.parse(jsonStr) as {
        questions?: Array<{
          question?: string;
          options?: string[];
          correctIndex?: number;
          explanation?: string;
        }>;
        flashcards?: Array<{
          front?: string;
          back?: string;
          example?: string;
        }>;
        summary?: string;
      };

      const questions = (parsed.questions ?? [])
        .filter(
          (q) =>
            typeof q.question === 'string' &&
            Array.isArray(q.options) &&
            q.options.length >= 2
        )
        .slice(0, 10)
        .map((q) => {
          const opts = (q.options ?? []).slice(0, 4);
          while (opts.length < 4) opts.push('سایر موارد');
          const safeIdx =
            typeof q.correctIndex === 'number' &&
            q.correctIndex >= 0 &&
            q.correctIndex < opts.length
              ? q.correctIndex
              : 0;
          return {
            question: String(q.question).trim(),
            options: opts.map((o) => String(o).trim()),
            correctIndex: safeIdx,
            explanation: String(q.explanation || '').trim(),
          };
        });

      const flashcards = (parsed.flashcards ?? [])
        .filter((f) => typeof f.front === 'string' && typeof f.back === 'string')
        .slice(0, 10)
        .map((f) => ({
          front: String(f.front).trim(),
          back: String(f.back).trim(),
          example: String(f.example || '').trim(),
        }));

      const summary = String(parsed.summary || '').trim();

      if (questions.length === 0 || flashcards.length === 0 || !summary) {
        res.status(502).json({
          error:
            'تولید محتوا کامل انجام نشد. لطفاً با جزوه واضح‌تر دوباره امتحان کنید.',
        });
        return;
      }

      res.json({ questions, flashcards, summary });
    } catch (err: unknown) {
      handleGeminiError(err, res);
    }
  });

  app.post('/api/evaluate-writing', async (req, res) => {
    const body = req.body as {
      scenarioPrompt?: unknown;
      userAnswer?: unknown;
    };
    const scenarioPrompt =
      typeof body?.scenarioPrompt === 'string' ? body.scenarioPrompt.trim() : '';
    const userAnswer =
      typeof body?.userAnswer === 'string' ? body.userAnswer.trim() : '';

    if (!scenarioPrompt || userAnswer.length < 10) {
      res.status(400).json({
        error: 'لطفاً ابتدا پاسخ خود را (حداقل چند کلمه) بنویسید.',
      });
      return;
    }

    if (userAnswer.length > 4000) {
      res.status(400).json({
        error: 'متن پاسخ نباید بیشتر از ۴۰۰۰ کاراکتر باشد.',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'کلید اتصال هوش مصنوعی تنظیم نشده است. لطفاً در بخش Settings > Secrets کلید GEMINI_API_KEY را وارد کنید.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `سناریوی حقوقی:\n${scenarioPrompt}\n\nپاسخ دانشجوی ترم اول حقوق:\n${userAnswer}`,
        config: {
          systemInstruction: `شما استاد تصحیح کارگاه نگارش حقوقی برای دانشجویان ترم اول حقوق در ایران هستید.
پاسخ دانشجو را بر اساس قوانین ایران (قانون مدنی، قانون تجارت، قانون کار، قانون صدور چک و...) به صورت دقیق، محترمانه و آموزشی ارزیابی کنید و خروجی را دقیقاً در ۳ بخش فارسی برگردانید:
- strengths: نقاط قوت پاسخ (مثلاً استفاده درست از اصطلاحات حقوقی، تشخیص درست اصل موضوع یا نتیجه‌گیری منطقی).
- errors: اشکالات اصطلاحی یا قانونی (کدام اصطلاح اشتباه به کار رفته، یا کدام ماده/قاعده مهم قانونی نادیده گرفته شده است).
- suggestion: یک یا دو جمله پیشنهاد مشخص و کاربردی برای بهتر شدن نگارش حقوقی دانشجو.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              strengths: { type: Type.STRING },
              errors: { type: Type.STRING },
              suggestion: { type: Type.STRING },
            },
            required: ['strengths', 'errors', 'suggestion'],
          },
        },
      });

      const jsonStr = (response.text ?? '').trim();
      const parsed = JSON.parse(jsonStr) as {
        strengths?: string;
        errors?: string;
        suggestion?: string;
      };

      const strengths = String(parsed.strengths || '').trim();
      const errors = String(parsed.errors || '').trim();
      const suggestion = String(parsed.suggestion || '').trim();

      if (!strengths || !errors || !suggestion) {
        res.status(502).json({
          error: 'ارزیابی به درستی دریافت نشد. لطفاً دوباره تلاش کنید.',
        });
        return;
      }

      res.json({ strengths, errors, suggestion });
    } catch (err: unknown) {
      handleGeminiError(err, res);
    }
  });

  app.post('/api/diagnose-mistake', async (req, res) => {
    const body = req.body as {
      question?: unknown;
      chosenAnswer?: unknown;
      correctAnswer?: unknown;
      ruleExplanation?: unknown;
      sourceRef?: unknown;
    };

    const question =
      typeof body?.question === 'string' ? body.question.trim() : '';
    const chosenAnswer =
      typeof body?.chosenAnswer === 'string' ? body.chosenAnswer.trim() : '';
    const correctAnswer =
      typeof body?.correctAnswer === 'string' ? body.correctAnswer.trim() : '';
    const ruleExplanation =
      typeof body?.ruleExplanation === 'string'
        ? body.ruleExplanation.trim()
        : '';
    const sourceRef =
      typeof body?.sourceRef === 'string' ? body.sourceRef.trim() : '';

    if (!question || !chosenAnswer || !correctAnswer) {
      res.status(400).json({
        error: 'اطلاعات سوال برای تحلیل علت اشتباه کامل نیست.',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'کلید اتصال هوش مصنوعی تنظیم نشده است. لطفاً در بخش Settings > Secrets کلید GEMINI_API_KEY را وارد کنید.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `منبع: ${sourceRef || 'حقوق پایه'}
سوال: ${question}
پاسخ اشتباه دانشجو: ${chosenAnswer}
پاسخ صحیح: ${correctAnswer}
توضیح قاعده: ${ruleExplanation}`,
        config: {
          systemInstruction: `شما مربی آموزشی دانشجویان ترم اول حقوق در ایران هستید.
با توجه به سوال و گزینه اشتباهی که دانشجو انتخاب کرده، دقیقاً دو مورد را به فارسی روان تولید کنید:
۱) mistakeReason: فقط یک جمله کوتاه و دقیق درباره علت محتمل اشتباه (مثلاً: «مفهوم فضولی را با وکالت اشتباه گرفته‌اید» یا «تفاوت عقد لازم و جایز را در اثر فوت نادیده گرفته‌اید»).
۲) similarQuestion: یک سوال چهارگزینه‌ای تمرینی جدید و مشابه با همان مفهوم حقوقی تا دانشجو دوباره تمرین کند (شامل question، آرایه ۴تایی options، اندیس صحیح correctIndex از ۰ تا ۳، و توضیح کوتاه explanation).`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              mistakeReason: { type: Type.STRING },
              similarQuestion: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'explanation'],
              },
            },
            required: ['mistakeReason', 'similarQuestion'],
          },
        },
      });

      const jsonStr = (response.text ?? '').trim();
      const parsed = JSON.parse(jsonStr) as {
        mistakeReason?: string;
        similarQuestion?: {
          question?: string;
          options?: string[];
          correctIndex?: number;
          explanation?: string;
        };
      };

      const mistakeReason = String(parsed.mistakeReason || '').trim();
      const sq = parsed.similarQuestion;
      const opts = Array.isArray(sq?.options) ? sq.options.slice(0, 4) : [];
      while (opts.length < 4) opts.push('سایر موارد');
      const safeIdx =
        typeof sq?.correctIndex === 'number' &&
        sq.correctIndex >= 0 &&
        sq.correctIndex < opts.length
          ? sq.correctIndex
          : 0;

      if (!mistakeReason || !sq?.question) {
        res.status(502).json({
          error: 'تحلیل علت اشتباه دریافت نشد. لطفاً دوباره تلاش کنید.',
        });
        return;
      }

      res.json({
        mistakeReason,
        similarQuestion: {
          question: String(sq.question).trim(),
          options: opts.map((o) => String(o).trim()),
          correctIndex: safeIdx,
          explanation: String(sq.explanation || '').trim(),
        },
      });
    } catch (err: unknown) {
      handleGeminiError(err, res);
    }
  });

  app.post('/api/evaluate-court', async (req, res) => {
    const body = req.body as {
      scenarioSummary?: unknown;
      relevantLaws?: unknown;
      role?: unknown;
      submissionText?: unknown;
    };

    const scenarioSummary =
      typeof body?.scenarioSummary === 'string' ? body.scenarioSummary.trim() : '';
    const relevantLaws =
      typeof body?.relevantLaws === 'string' ? body.relevantLaws.trim() : '';
    const role = typeof body?.role === 'string' ? body.role.trim() : 'قاضی';
    const submissionText =
      typeof body?.submissionText === 'string' ? body.submissionText.trim() : '';

    if (!scenarioSummary || submissionText.length < 15) {
      res.status(400).json({
        error: 'لطفاً متن رای یا لایحه خود را (حداقل چند کلمه) بنویسید.',
      });
      return;
    }

    if (submissionText.length > 5000) {
      res.status(400).json({
        error: 'متن ارسالی نباید بیشتر از ۵۰۰۰ کاراکتر باشد.',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'کلید اتصال هوش مصنوعی تنظیم نشده است. لطفاً در بخش Settings > Secrets کلید GEMINI_API_KEY را وارد کنید.',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `پرونده دادگاه: ${scenarioSummary}
قوانین مرتبط راهنما: ${relevantLaws}
نقش انتخابی دانشجو: ${role}
متن رای یا لایحه دانشجو:
${submissionText}`,
        config: {
          systemInstruction: `شما قاضی ارشد و استاد کارگاه شبیه‌سازی دادگاه برای دانشجویان ترم اول حقوق در ایران هستید.
متن رای یا لایحه دانشجو را متناسب با نقش انتخابی او («قاضی»، «وکیل خواهان» یا «وکیل خوانده») بر اساس سه معیار ارزیابی و بین ۰ تا ۱۰۰ امتیازدهی کنید:
۱) lawCitationScore (0 تا 100): آیا مواد و قواعد قانونی مرتبط به درستی استناد شده‌اند؟
۲) logicScore (0 تا 100): آیا استدلال منطقی، انسجام و نتیجه‌گیری پرونده کامل است؟
۳) terminologyScore (0 تا 100): آیا اصطلاحات حقوقی استاندارد (خواهان، خوانده، خیار، تسبیب، نفقه، شروع به جرم و...) به درستی به کار رفته‌اند؟
۴) overallScore (0 تا 100): امتیاز کلی متوازن.
و بازخورد دقیق فارسی را در ۳ بخش برگردانید:
- strengths: نقاط قوت متن.
- issues: مشکلات استنادی، منطقی یا اصطلاحی.
- suggestions: پیشنهادات اصلاحی مشخص برای حرفه‌ای‌تر شدن رای یا لایحه.`,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              lawCitationScore: { type: Type.INTEGER },
              logicScore: { type: Type.INTEGER },
              terminologyScore: { type: Type.INTEGER },
              overallScore: { type: Type.INTEGER },
              strengths: { type: Type.STRING },
              issues: { type: Type.STRING },
              suggestions: { type: Type.STRING },
            },
            required: [
              'lawCitationScore',
              'logicScore',
              'terminologyScore',
              'overallScore',
              'strengths',
              'issues',
              'suggestions',
            ],
          },
        },
      });

      const jsonStr = (response.text ?? '').trim();
      const parsed = JSON.parse(jsonStr) as {
        lawCitationScore?: number;
        logicScore?: number;
        terminologyScore?: number;
        overallScore?: number;
        strengths?: string;
        issues?: string;
        suggestions?: string;
      };

      const clamp = (n: unknown) =>
        typeof n === 'number' && !Number.isNaN(n)
          ? Math.max(0, Math.min(100, Math.round(n)))
          : 60;

      const strengths = String(parsed.strengths || '').trim();
      const issues = String(parsed.issues || '').trim();
      const suggestions = String(parsed.suggestions || '').trim();

      if (!strengths || !issues || !suggestions) {
        res.status(502).json({
          error: 'ارزیابی دادگاه به درستی دریافت نشد. لطفاً دوباره تلاش کنید.',
        });
        return;
      }

      res.json({
        lawCitationScore: clamp(parsed.lawCitationScore),
        logicScore: clamp(parsed.logicScore),
        terminologyScore: clamp(parsed.terminologyScore),
        overallScore: clamp(parsed.overallScore),
        strengths,
        issues,
        suggestions,
      });
    } catch (err: unknown) {
      handleGeminiError(err, res);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
