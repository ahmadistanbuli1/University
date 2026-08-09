import { Loader2, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFaqChatMutation } from '../../api/hooks.js';
import { cn } from '../../lib/cn.js';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
};

const SUGGESTED_KEYS = [
  'faqQLogin',
  'faqQAppeals',
  'faqQTranscripts',
  'faqQTuition',
  'faqQLibrary',
  'faqQPassword',
  'faqQStudyPlan',
] as const;

export function FaqChatWidget() {
  const { t, i18n } = useTranslation('nav');
  const chat = useFaqChatMutation();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const language = i18n.language.startsWith('en') ? 'en' : 'ar';

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, chat.isPending]);

  const sendQuestion = (question: string) => {
    const trimmed = question.trim();
    if (trimmed.length < 3 || chat.isPending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    chat.mutate(
      { question: trimmed, language },
      {
        onSuccess: (data) => {
          setMessages((prev) => [
            ...prev,
            { id: `a-${Date.now()}`, role: 'assistant', text: data.answer },
          ]);
        },
        onError: () => {
          setMessages((prev) => [
            ...prev,
            { id: `e-${Date.now()}`, role: 'assistant', text: t('ai.faqChatFailed') },
          ]);
        },
      }
    );
  };

  return (
    <div className="pointer-events-none fixed bottom-4 z-[60] end-4 flex flex-col items-end gap-3 sm:bottom-6 sm:end-6">
      {open ? (
        <div
          className={cn(
            'pointer-events-auto flex w-[min(100vw-2rem,22rem)] flex-col overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-2xl shadow-brand/15',
            'dark:border-white/10 dark:bg-zinc-900'
          )}
          role="dialog"
          aria-label={t('ai.faqChatTitle')}
        >
          <header className="flex items-center justify-between gap-2 border-b border-zinc-200/80 bg-gradient-to-r from-brand to-brand-light px-4 py-3 text-white dark:border-white/10">
            <div className="flex min-w-0 items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/20">
                <Sparkles className="size-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="m-0 truncate text-sm font-bold">{t('ai.faqChatTitle')}</p>
                <p className="m-0 truncate text-xs text-white/80">{t('ai.faqChatSubtitle')}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-8 shrink-0 place-items-center rounded-full bg-white/15 transition hover:bg-white/25"
              aria-label={t('ai.faqChatClose')}
            >
              <X className="size-4" aria-hidden />
            </button>
          </header>

          <div ref={scrollRef} className="flex max-h-72 min-h-48 flex-col gap-3 overflow-y-auto px-3 py-4">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <p className="m-0 text-center text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {t('ai.faqChatWelcome')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_KEYS.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => sendQuestion(t(`ai.${key}`))}
                      disabled={chat.isPending}
                      className="rounded-full border border-brand/20 bg-brand/5 px-3 py-1.5 text-start text-xs font-semibold text-brand-dark transition hover:bg-brand/10 disabled:opacity-50 dark:border-brand-light/25 dark:bg-brand/10 dark:text-brand-light"
                    >
                      {t(`ai.${key}`)}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    'max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-relaxed',
                    msg.role === 'user'
                      ? 'ms-auto bg-brand text-white'
                      : 'me-auto border border-zinc-200/80 bg-zinc-50 text-zinc-800 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-100'
                  )}
                >
                  {msg.text}
                </div>
              ))
            )}
            {chat.isPending ? (
              <div className="me-auto inline-flex items-center gap-2 rounded-2xl border border-zinc-200/80 bg-zinc-50 px-3 py-2 text-xs text-zinc-500 dark:border-white/10 dark:bg-zinc-800">
                <Loader2 className="size-3.5 animate-spin" aria-hidden />
                {t('ai.faqChatThinking')}
              </div>
            ) : null}
          </div>

          <form
            className="flex items-end gap-2 border-t border-zinc-200/80 p-3 dark:border-white/10"
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={2}
              placeholder={t('ai.faqChatPlaceholder')}
              className="min-h-[2.5rem] flex-1 resize-none rounded-xl border border-zinc-200/80 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100"
              aria-label={t('ai.faqChatPlaceholder')}
            />
            <button
              type="submit"
              disabled={input.trim().length < 3 || chat.isPending}
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-white transition hover:bg-brand-dark disabled:opacity-50"
              aria-label={t('ai.faqChatSend')}
            >
              <Send className="size-4" aria-hidden />
            </button>
          </form>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'pointer-events-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand to-brand-light px-4 py-3 text-sm font-bold text-white shadow-lg shadow-brand/25 transition hover:scale-[1.02] hover:shadow-xl',
          open && 'ring-2 ring-brand/30 ring-offset-2 dark:ring-offset-zinc-950'
        )}
        aria-expanded={open}
        aria-label={open ? t('ai.faqChatClose') : t('ai.faqChatOpen')}
      >
        {open ? <X className="size-5" aria-hidden /> : <MessageCircle className="size-5" aria-hidden />}
        <span className="hidden sm:inline">{t('ai.faqChatOpen')}</span>
      </button>
    </div>
  );
}
