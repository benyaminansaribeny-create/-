import { FormEvent, useState } from 'react';
import { Send, Trash2 } from 'lucide-react';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const CHAT_STORAGE_KEY = 'hoghoogh_ai_chat_v1';

const STARTER_QUESTIONS = [
  'فرق عقد و ایقاع چیست؟',
  'چهار شرط ماده ۱۹۰ قانون مدنی را ساده توضیح بده',
  'تفاوت ضمان مدنی و ضمانت بانکی چیست؟',
  'معامله فضولی باطل است یا غیرنافذ؟',
];

export default function AiChatSection() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem(CHAT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const persistMessages = (next: ChatMessage[]) => {
    setMessages(next);
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(next.slice(-20)));
    } catch {
      /* ignore quota errors */
    }
  };

  const sendQuestion = async (rawText: string) => {
    const question = rawText.trim();
    if (!question || loading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: question,
    };

    const nextMessages = [...messages, userMsg];
    persistMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await response.json()) as { answer?: string; error?: string };
      if (!response.ok || !data.answer) {
        setErrorMsg(
          data.error || 'پاسخی دریافت نشد. لطفاً دوباره تلاش کنید.'
        );
        return;
      }

      const botMsg: ChatMessage = {
        id: `m_${Date.now()}`,
        role: 'model',
        text: data.answer,
      };
      persistMessages([...nextMessages, botMsg]);
    } catch {
      setErrorMsg('خطا در برقراری ارتباط با سرور. لطفاً اتصال اینترنت خود را بررسی کنید.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  return (
    <section aria-labelledby="heading-chat">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 id="heading-chat" className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]">
          پرسش و پاسخ سریع حقوقی
        </h1>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              persistMessages([]);
              setErrorMsg(null);
            }}
            className="flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#6c7f99] hover:bg-[#eef3fa] hover:text-[#132238] dark:text-[#94a8c4] dark:hover:bg-[#1e2d45] dark:hover:text-[#e6eef9]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>گفتگوی جدید</span>
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-[#dce5f0] bg-white p-4 shadow-xs sm:p-5 dark:border-[#24344d] dark:bg-[#131e30]">
        {messages.length === 0 ? (
          <div className="py-4">
            <h2 className="mb-1 text-base font-bold text-[#132238] dark:text-[#e6eef9]">
              سوال حقوقی خود را به زبان ساده بپرسید
            </h2>
            <p className="mb-4 text-sm leading-7 text-[#475b75] dark:text-[#cbd5e1]">
              پاسخ‌ها متناسب با سطح دانشجوی ترم اول، کوتاه (حداکثر ۱۵۰ کلمه)، دقیق و همراه با مثال روزمره آماده می‌شوند.
            </p>
            <div className="mb-2 text-xs font-semibold text-[#6c7f99] dark:text-[#94a8c4]">
              نمونه سوال‌های پیشنهادی:
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {STARTER_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendQuestion(q)}
                  className="min-h-[44px] rounded-xl border border-[#dce5f0] bg-[#f5f8fc] px-3.5 py-2 text-right text-xs font-medium text-[#132238] hover:border-[#bdd2fc] hover:bg-[#eaf1ff] dark:border-[#24344d] dark:bg-[#1a283f] dark:text-[#e6eef9] dark:hover:border-[#3b5c94] dark:hover:bg-[#1e2d45]"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mb-4 flex max-h-[55vh] flex-col gap-3 overflow-y-auto pl-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-7 whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'self-start bg-[#1d5fd6] text-white'
                    : 'self-end border border-[#dce5f0] bg-[#f5f8fc] text-[#132238] dark:border-[#24344d] dark:bg-[#1a283f] dark:text-[#e6eef9]'
                }`}
              >
                {msg.text}
              </div>
            ))}
            {loading && (
              <div className="self-end rounded-2xl border border-[#dce5f0] bg-[#f5f8fc] px-4 py-3 text-xs text-[#6c7f99] dark:border-[#24344d] dark:bg-[#1a283f] dark:text-[#94a8c4]">
                در حال نوشتن پاسخ ساده و دقیق...
              </div>
            )}
          </div>
        )}

        {errorMsg && (
          <div className="mb-3 rounded-xl border border-[#f3c1c1] bg-[#fdf0f0] px-3.5 py-2.5 text-xs text-[#bf2d2d] dark:border-[#6e2727] dark:bg-[#2b1414] dark:text-[#f87171]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-2 flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="سوال خود را بنویسید (مثلاً: فرق اقاله و فسخ چیست؟)..."
            aria-label="متن سوال حقوقی"
            className="min-h-[46px] flex-1 rounded-xl border border-[#dce5f0] bg-[#f5f8fc] px-3.5 text-sm text-[#132238] placeholder:text-[#6c7f99] focus:border-[#1d5fd6] focus:outline-none dark:border-[#24344d] dark:bg-[#1a283f] dark:text-[#e6eef9] dark:placeholder:text-[#94a8c4]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="ارسال سوال"
            className="flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl bg-[#1d5fd6] px-4 text-sm font-semibold text-white hover:bg-[#174eb4] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
}
