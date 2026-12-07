import { useState, useRef, useEffect, FormEvent } from 'react';
import {
  ArrowUpRight,
  Info,
  Send,
  Trash2,
} from 'lucide-react';
import { ChatMessage, NavSection } from '../types/campus';

interface AssistantViewProps {
  messages: ChatMessage[];
  onSendMessage: (query: string) => void;
  onClearChat: () => void;
  onNavigate: (section: NavSection) => void;
}

const STARTER_TOPICS = [
  {
    title: 'Academic Schedule & Deadlines',
    prompt: 'Show my class timetable for today',
  },
  {
    title: 'Finals Library Timings',
    prompt: 'What are the library hours during finals?',
  },
  {
    title: 'Upcoming Campus Events',
    prompt: 'Recommend upcoming campus events',
  },
  {
    title: 'Wi-Fi & IT Troubleshooting',
    prompt: 'How do I fix campus Wi-Fi?',
  },
  {
    title: 'Scholarship & Tuition Info',
    prompt: 'How do I renew my scholarship?',
  },
  {
    title: 'Track My Support Tickets',
    prompt: 'Check my support ticket status',
  },
];

export function AssistantView({
  messages,
  onSendMessage,
  onClearChat,
  onNavigate,
}: AssistantViewProps) {
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      setInputError('Enter a campus question or pick a quick topic.');
      return;
    }
    setInputError('');
    onSendMessage(trimmed);
    setInput('');
  };

  const handlePromptClick = (prompt: string) => {
    setInputError('');
    onSendMessage(prompt);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            AI Campus Assistant
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Instant answers to common campus questions, academic resource recommendations, and live workspace lookups.
          </p>
        </div>

        <button
          type="button"
          onClick={onClearChat}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Clear Conversation
        </button>
      </div>

      {/* Clear Mode Transparency Banner */}
      <section
        aria-label="Assistant mode disclosure"
        className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-3.5 text-xs text-slate-700"
      >
        <Info className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-0.5">
          <div className="font-semibold text-slate-900">
            Demo Knowledge Base Mode · No External AI API Key Required
          </div>
          <p className="text-slate-600 leading-relaxed">
            Responses below are generated deterministically from the built-in Campus FAQ Knowledge Base and your live local workspace data (timetable, events, deadlines, and helpdesk tickets). In a production college deployment, this interface connects to an institutional LLM backend.
          </p>
        </div>
      </section>

      {/* Main Split: Chat + Quick Topic Reference */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {/* Chat Workspace */}
        <section className="xl:col-span-8 flex flex-col rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="text-sm font-semibold text-slate-900">
              Campus Help &amp; Guidance Chat
            </div>
            <span className="text-xs text-slate-500">
              Mode: Demo FAQ Knowledge Base
            </span>
          </div>

          {/* Messages Container */}
          <div
            ref={scrollContainerRef}
            aria-live="polite"
            className="flex-1 min-h-[380px] max-h-[520px] overflow-y-auto p-5 space-y-5 bg-slate-50/40"
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                    <span className="font-medium text-slate-600">
                      {isUser ? 'You' : 'CampusConnect Assistant'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{msg.timestamp}</span>
                    {!isUser && msg.modeTag && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-blue-700 font-medium">{msg.modeTag}</span>
                      </>
                    )}
                  </div>

                  <div
                    className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-blue-700 text-white'
                        : 'border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    {msg.text}

                    {!isUser && msg.sourceLabel && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100 text-xs text-slate-500">
                        Source: {msg.sourceLabel}
                      </div>
                    )}

                    {!isUser && msg.actions && msg.actions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {msg.actions.map((act) => (
                          <button
                            key={act.label}
                            type="button"
                            onClick={() => onNavigate(act.section)}
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors whitespace-nowrap"
                          >
                            {act.label}
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {!isUser && msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 max-w-[90%]">
                      {msg.suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => handlePromptClick(suggestion)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 hover:border-blue-300 hover:text-blue-700 transition-colors text-left"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="border-t border-slate-200 bg-white p-4"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="assistant-input" className="sr-only">
                Ask a campus question
              </label>
              <input
                id="assistant-input"
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (inputError) setInputError('');
                }}
                placeholder="Ask about library hours, exam rules, Wi-Fi, events, or tickets..."
                className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message to AI Campus Assistant"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                Send
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {inputError && <p className="mt-1.5 text-xs text-rose-700">{inputError}</p>}
          </form>
        </section>

        {/* Quick Campus FAQ Prompts Sidebar */}
        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Suggested Campus Queries
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Click any topic to test the predefined FAQ knowledge base and live campus lookups.
            </p>
          </div>

          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {STARTER_TOPICS.map((topic) => (
              <button
                key={topic.title}
                type="button"
                onClick={() => handlePromptClick(topic.prompt)}
                className="flex w-full items-center justify-between gap-2 py-3 text-left group"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 group-hover:text-blue-700 transition-colors">
                    {topic.title}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    &ldquo;{topic.prompt}&rdquo;
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 text-slate-400 group-hover:text-blue-700 shrink-0 transition-colors"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
