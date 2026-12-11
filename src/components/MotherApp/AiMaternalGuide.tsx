import React, { useState, useRef, useEffect } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { API_BASE_URL } from '../../services/api';
import {
  Sparkles,
  Send,
  ShieldAlert,
  Bot,
  User,
  HelpCircle,
  Copy,
  Check,
  MessageSquare,
  AlertTriangle,
  Loader2,
  Info
} from 'lucide-react';

interface AiMaternalGuideProps {
  onNavigateTab: (tab: string) => void;
  onOpenEmergency: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  urgency?: 'routine' | 'urgent';
  sources?: Array<{
    source: string;
    pageNumber: number | null;
    kind: 'page' | 'slide' | 'website';
    url?: string | null;
  }>;
  timestamp: string;
}

export const AiMaternalGuide: React.FC<AiMaternalGuideProps> = ({ onNavigateTab, onOpenEmergency }) => {
  const {
    mother,
    currentUser,
    nurse,
    symptoms,
    medications,
    markTaskComplete,
    sendMessage: sendNurseMessage,
    recordAiAudit,
  } = useMaternalCare();

  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [chatError, setChatError] = useState<string>('');
  const chatStorageKey = `mama_ai_chat:${currentUser.id}`;
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem(`mama_ai_chat:${currentUser.id}`);
    return saved ? JSON.parse(saved) : [];
  });
  const chatOwner = useRef(chatStorageKey);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatOwner.current !== chatStorageKey) {
      chatOwner.current = chatStorageKey;
      const saved = localStorage.getItem(chatStorageKey);
      setMessages(saved ? JSON.parse(saved) : []);
      return;
    }
    localStorage.setItem(chatStorageKey, JSON.stringify(messages));
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatStorageKey]);

  const quickPrompts = [
    `Is lower pelvic heaviness normal at Week ${mother.gestationWeek}?`,
    'How can I boost my iron levels without severe nausea or constipation?',
    'What are the distinct differences between Braxton-Hicks and true labor?',
    'What questions should I ask Nurse Grace at my next ANC visit?'
  ];

  const handleSend = async (messageText?: string) => {
    const query = messageText || input.trim();
    if (!query || loading) return;

    setInput('');
    setChatError('');
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    markTaskComplete('ask_ai');

    try {
      const res = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          context: {
            gestationWeek: mother.gestationWeek,
            dueDate: mother.dueDate,
            trimester: mother.gestationWeek <= 13 ? 1 : mother.gestationWeek <= 27 ? 2 : 3,
            recentSymptoms: symptoms.map(s => s.symptomName),
            medicalConditions: mother.medicalConditions,
            currentMedications: medications.map(m => m.name),
          },
          history: messages.slice(-12).map(m => ({
            role: m.role,
            text: m.text
          }))
        })
      });

      if (!res.ok) {
        const errorBody = await res.json().catch(() => null);
        const detail = errorBody && typeof errorBody.detail === 'string'
          ? errorBody.detail
          : `The AI service returned status ${res.status}.`;
        throw new Error(detail);
      }

      const data = await res.json();
      const modelMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'model',
        text: data.reply || 'I am here to support you. Please check with your nurse.',
        urgency: data.urgency || 'routine',
        sources: Array.isArray(data.sources) ? data.sources : [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, modelMsg]);
      try {
        await recordAiAudit({
          gestationWeek: mother.gestationWeek,
          prompt: query,
          aiResponseSummary: modelMsg.text.slice(0, 2000),
          nonDiagnosticScore: 100,
          redFlagDetected: modelMsg.urgency === 'urgent',
        });
      } catch (error) {
        console.error('AI response audit failed:', error);
      }
    } catch (err) {
      console.error('AI chat failed:', err);
      setInput(query);
      setChatError(
        err instanceof Error
          ? err.message
          : 'Unable to get a response from the AI service. Please try again or contact your nurse.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForwardToNurse = (text: string) => {
    sendNurseMessage(`From MAMA+ AI Guide query: "${text.slice(0, 180)}..."`);
    onNavigateTab('nurse_chat');
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-ink-900 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-ink-900">
                  MAMA+ AI Maternal Guide
                </h1>
                <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full">
                  Evidence-Based Companion
                </span>
              </div>
              <p className="text-xs text-ink-500">
                Personalized for Week {mother.gestationWeek} • Grounded in WHO & FIGO guidelines
              </p>
            </div>
          </div>

          <div className="text-right hidden sm:block">
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Assigned: Nurse Grace Mwangi, RN
            </span>
          </div>
        </div>
      </div>

      {/* Strict Clinical Non-Diagnostic Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Clinical Safety Charter:</strong> MAMA+ AI generates evidence-based health information and wellness suggestions. It does <strong>not</strong> diagnose, predict complications with certainty, or replace medical judgement. In an emergency, tap SOS or visit a healthcare center immediately.
        </p>
      </div>

      {/* Chat Thread Container */}
      <div className="bg-white rounded-2xl border border-ink-200 shadow-sm flex flex-col h-[520px]">
        {/* Messages Scroll Area */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {messages.length === 0 && (
            <p className="mx-auto max-w-md rounded-lg bg-ink-50 p-4 text-center text-xs text-ink-500">
              Ask about your care or share what is on your mind. I am here to help and chat.
            </p>
          )}
          {messages.map((m) => {
            const isUser = m.role === 'user';
            const isUrgent = m.urgency === 'urgent';

            return (
              <div
                key={m.id}
                className={`flex gap-3 max-w-[88%] sm:max-w-[78%] ${
                  isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isUser
                      ? 'bg-ink-900 text-white'
                      : isUrgent
                      ? 'bg-brand-600 text-white'
                      : 'bg-ink-100 text-ink-700'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Body */}
                <div className="space-y-1">
                  <div
                    className={`rounded-xl p-4 text-xs sm:text-sm leading-relaxed shadow-sm ${
                      isUser
                        ? 'bg-ink-900 text-white rounded-tr-none'
                        : isUrgent
                        ? 'bg-brand-50 text-brand-900 border border-brand-300 rounded-tl-none'
                        : 'bg-ink-50 text-ink-800 border border-ink-200/80 rounded-tl-none'
                    }`}
                  >
                    {/* Urgent Alert Banner inside Model message if red flag */}
                    {isUrgent && (
                      <div className="mb-2 p-2 bg-brand-100 text-brand-900 rounded-lg font-bold flex items-center gap-1.5 text-xs">
                        <AlertTriangle className="w-4 h-4 text-brand-600 shrink-0" />
                        <span>Danger Sign Protocol Triggered — Seek Immediate Care</span>
                      </div>
                    )}

                    <div className="whitespace-pre-wrap">{m.text}</div>
                  </div>

                  {!isUser && Boolean(m.sources?.length) && (
                    <div className="px-1 text-[11px] text-ink-500">
                      <span className="font-semibold">Sources: </span>
                      {m.sources?.map((source, index) => (
                        <span key={`${source.source}-${source.pageNumber}-${index}`}>
                          {index > 0 ? ', ' : ''}
                          {source.kind === 'website' && source.url ? (
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noreferrer"
                              className="underline hover:text-ink-700"
                            >
                              {source.source}
                            </a>
                          ) : source.kind === 'website' ? (
                            source.source
                          ) : (
                            `${source.source} (${source.kind} ${source.pageNumber})`
                          )}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Actions under Model Message */}
                  {!isUser && (
                    <div className="flex items-center gap-3 px-1 text-[11px] text-ink-400">
                      <span>{m.timestamp}</span>
                      <button
                        onClick={() => handleCopy(m.id, m.text)}
                        className="hover:text-ink-700 flex items-center gap-1"
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleForwardToNurse(m.text)}
                        className="hover:text-emerald-700 text-ink-500 font-medium flex items-center gap-1"
                      >
                        <MessageSquare className="w-3 h-3 text-emerald-600" />
                        <span>Forward to Nurse Grace</span>
                      </button>
                    </div>
                  )}

                  {isUser && (
                    <div className="text-right text-[11px] text-ink-400 pr-1">
                      {m.timestamp}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 mr-auto max-w-[78%]">
              <div className="w-8 h-8 rounded-lg bg-ink-100 text-ink-700 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-ink-50 rounded-xl rounded-tl-none p-4 text-xs text-ink-500 flex items-center gap-2 border border-ink-200">
                <Loader2 className="w-4 h-4 animate-spin text-ink-500" />
                <span>Consulting evidence-based maternal guidelines...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick Prompts Suggestions */}
        <div className="px-4 py-2 border-t border-ink-100 bg-ink-50 flex gap-2 overflow-x-auto scrollbar-none">
          {quickPrompts.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-ink-50 text-ink-700 hover:text-ink-900 text-xs font-medium border border-ink-200 hover:border-ink-300 whitespace-nowrap shadow-sm transition-all shrink-0"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-ink-100 bg-white rounded-b-2xl">
          {chatError && (
            <p role="alert" className="mb-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-800">
              {chatError}
            </p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask anything about your pregnancy, nutrition, or comfort..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-xs sm:text-sm text-ink-800 bg-ink-50 focus:bg-white"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-3 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white rounded-lg shadow-sm transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
