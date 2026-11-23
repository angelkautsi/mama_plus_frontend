import React, { useState, useRef, useEffect } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import {
  MessageSquare,
  Send,
  Phone,
  Clock,
  CheckCheck,
  AlertTriangle,
  User,
  ShieldCheck,
  Calendar,
  Sparkles
} from 'lucide-react';

export const NurseCommunicationModule: React.FC = () => {
  const {
    messages,
    roster,
    mother,
    nurse,
    nurseSendPatientMessage,
    selectedPatientId,
    setSelectedPatientId,
    loadNursePatientMessages,
  } = useMaternalCare();

  const [inputText, setInputText] = useState<string>('');
  const [isPriority, setIsPriority] = useState<boolean>(false);
  const [isLoadingThread, setIsLoadingThread] = useState<boolean>(false);
  const [threadError, setThreadError] = useState<string>('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!roster.length) return;
    if (!roster.some(patient => patient.id === selectedPatientId)) {
      setSelectedPatientId(roster[0].id);
      return;
    }

    let isCurrent = true;
    setIsLoadingThread(true);
    setThreadError('');
    loadNursePatientMessages(selectedPatientId)
      .catch(() => {
        if (isCurrent) setThreadError('Unable to load this patient’s conversation. Please try again.');
      })
      .finally(() => {
        if (isCurrent) setIsLoadingThread(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [selectedPatientId, roster]);

  const activePatient = roster.find(p => p.id === selectedPatientId) || roster[0] || mother;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !roster.some(patient => patient.id === selectedPatientId)) return;

    nurseSendPatientMessage(selectedPatientId, inputText.trim(), isPriority);
    setInputText('');
    setIsPriority(false);
  };

  const quickFollowUps = [
    'Please remember to elevate your legs for 20 minutes this afternoon to ease ankle swelling.',
    'Reminder: Fast for 8 hours prior to your fasting glucose screening tomorrow morning.',
    'I noticed your baby kick count was recorded. Great consistency mama, keep tracking daily!',
    'How is your stomach feeling after taking the iron tablets with orange juice?'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-ink-100 text-ink-700">
              <MessageSquare className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-ink-900 font-sans">
              Patient Follow-Up & Two-Way Communication
            </h2>
            <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full border border-ink-200">
              Nurse Module 4
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            Maintain direct continuity of care, send clinical follow-up instructions, and answer maternal questions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-ink-700 bg-ink-50 px-3 py-1.5 rounded-lg border border-ink-200">
            Encrypted Maternal Communication Line
          </span>
        </div>
      </div>

      {/* Main Grid: Patient Selector + Chat Container */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Patient Selection Column */}
        <div className="bg-white rounded-xl border border-ink-200 p-5 shadow-sm space-y-3">
          <h3 className="text-[11px] uppercase tracking-wider font-semibold text-ink-500">
            Assigned Patient Roster
          </h3>

          <div className="space-y-2">
            {roster.map((p) => {
              const isSelected = p.id === selectedPatientId;
              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setSelectedPatientId(p.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer text-xs ${
                    isSelected
                      ? 'bg-ink-50 border-ink-900 ring-1 ring-ink-200'
                      : 'bg-ink-50 border-ink-200 hover:bg-ink-100'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-ink-900">
                    <span>{p.name}</span>
                    <span className="text-[10px] bg-ink-200 px-1.5 py-0.2 rounded-md font-mono tabular-nums">
                      Wk {p.gestationWeek}
                    </span>
                  </div>
                  <p className="text-[11px] text-ink-500 truncate mt-0.5 tabular-nums">{p.phone}</p>
                </button>
              );
            })}
            {roster.length === 0 && (
              <p className="text-xs text-ink-500">No patients are currently assigned to your care.</p>
            )}
          </div>
        </div>

        {/* Chat Thread */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-ink-200 shadow-sm flex flex-col h-[560px]">
          {/* Active Patient Chat Banner */}
          <div className="p-4 border-b border-ink-200 flex items-center justify-between bg-ink-50/50 rounded-t-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-ink-100 text-ink-700 font-bold flex items-center justify-center">
                {activePatient.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-ink-900">{activePatient.name}</h4>
                <p className="text-[11px] text-ink-500">
                  Week {activePatient.gestationWeek} • Blood: {activePatient.bloodType} • Risk: {activePatient.riskStatus.toUpperCase()}
                </p>
              </div>
            </div>

            <a
              href={`tel:${activePatient.phone}`}
              className="px-3 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Patient</span>
            </a>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 p-5 overflow-y-auto space-y-3.5">
            {isLoadingThread && (
              <p className="text-center text-xs text-ink-500">Loading {activePatient.name}’s conversation…</p>
            )}
            {threadError && (
              <p role="alert" className="rounded-lg bg-brand-50 p-3 text-center text-xs text-brand-700">
                {threadError}
              </p>
            )}
            {!isLoadingThread && !threadError && messages.length === 0 && roster.length > 0 && (
              <p className="text-center text-xs text-ink-500">
                No messages in the conversation with {activePatient.name} yet.
              </p>
            )}
            {!isLoadingThread && !threadError && messages.map((msg) => {
              const isNurse = msg.senderRole === 'nurse';
              const isSystem = msg.senderRole === 'system';

              if (isSystem) {
                return (
                  <div key={msg.id} className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 text-center mx-auto max-w-md">
                    <strong>{msg.senderName}:</strong> {msg.content}
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[80%] ${
                    isNurse ? 'ml-auto items-end' : 'mr-auto items-start'
                  }`}
                >
                  <span className="text-[10px] text-ink-400 font-semibold mb-1 px-1">
                    {msg.senderName}
                  </span>

                  <div
                    className={`p-3.5 rounded-lg text-xs sm:text-sm leading-relaxed ${
                      isNurse
                        ? 'bg-ink-800 text-white rounded-tr-none'
                        : 'bg-ink-100 text-ink-800 rounded-tl-none'
                    }`}
                  >
                    {msg.isUrgent && (
                      <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-brand-600 text-white mb-1">
                        Urgent
                      </span>
                    )}
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px] text-ink-400 mt-1 px-1">
                    <span className="tabular-nums">{msg.timestamp}</span>
                    {isNurse && <CheckCheck className="w-3.5 h-3.5 text-ink-400" />}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Follow-up Chips */}
          <div className="p-2.5 bg-ink-50 border-t border-ink-200 flex gap-2 overflow-x-auto scrollbar-none">
            {quickFollowUps.map((tip, idx) => (
              <button
                key={idx}
                onClick={() => setInputText(tip)}
                className="px-3 py-1 bg-white hover:bg-ink-50 text-ink-700 hover:text-ink-900 rounded-lg text-xs border border-ink-200 whitespace-nowrap shadow-none transition-colors shrink-0"
              >
                + {tip.slice(0, 38)}...
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSend} className="p-3 border-t border-ink-200 flex items-center gap-2 bg-white rounded-b-xl">
            <input
              type="text"
              placeholder={`Send clinical advice or follow-up note to ${activePatient.name}...`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-ink-300 text-sm text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white rounded-lg font-semibold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
