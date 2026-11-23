import React, { useState, useRef, useEffect } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import {
  MessageSquare,
  Send,
  Mic,
  AlertTriangle,
  Phone,
  Video,
  Clock,
  CheckCheck,
  ShieldCheck,
  Sparkles,
  Paperclip,
  Play,
  Volume2
} from 'lucide-react';

interface NurseChatProps {
  onOpenEmergency: () => void;
}

export const NurseChat: React.FC<NurseChatProps> = ({ onOpenEmergency }) => {
  const {
    mother,
    nurse,
    messages,
    sendMessage
  } = useMaternalCare();

  const [inputText, setInputText] = useState<string>('');
  const [isUrgent, setIsUrgent] = useState<boolean>(false);
  const [isRecordingAudio, setIsRecordingAudio] = useState<boolean>(false);
  const [audioSeconds, setAudioSeconds] = useState<number>(0);
  const [showCallModal, setShowCallModal] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Voice note timer
  useEffect(() => {
    let interval: any = null;
    if (isRecordingAudio) {
      interval = setInterval(() => {
        setAudioSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRecordingAudio]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    sendMessage(inputText.trim(), isUrgent, false);
    setInputText('');
    setIsUrgent(false);
  };

  const handleSendAudioNote = () => {
    setIsRecordingAudio(false);
    sendMessage(`🎤 Voice Note (${audioSeconds}s): Discussing symptoms and antenatal questions with Nurse Grace.`, isUrgent, true);
    setAudioSeconds(0);
    setIsUrgent(false);
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Nurse Header Profile Card */}
      <div className="bg-white rounded-2xl border border-ink-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <img
              src={nurse.avatar || undefined}
              alt={nurse.name}
              className="w-13 h-13 rounded-xl object-cover border-2 border-ink-200 shadow-sm"
            />
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-base text-ink-900">{nurse.name}</h2>
              <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                Active Midwife
              </span>
            </div>
            <p className="text-xs text-ink-600 font-medium">{nurse.title}</p>
            <p className="text-[11px] text-ink-400">
              {nurse.facility} • {nurse.dutyHours}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCallModal(true)}
            className="px-3.5 py-2 rounded-lg bg-white border border-ink-200 hover:bg-ink-50 text-ink-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Tele-Consult</span>
          </button>

          <button
            onClick={onOpenEmergency}
            className="px-3.5 py-2 rounded-lg bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Emergency Triage</span>
          </button>
        </div>
      </div>

      {/* Continuity Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-900 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>
            Closing the loop: All your symptoms, kick logs, and medications are continuously reviewed by Nurse Grace.
          </span>
        </span>
        <span className="text-[11px] font-bold text-emerald-800 shrink-0 hidden sm:inline">
          Avg reply: 3.4 mins
        </span>
      </div>

      {/* Message Chat Container */}
      <div className="bg-white rounded-2xl border border-ink-200 shadow-sm flex flex-col h-[520px]">
        {/* Messages List */}
        <div className="flex-1 p-5 overflow-y-auto space-y-3.5">
          {messages.map((msg) => {
            const isMe = msg.senderRole === 'mother';
            const isSystem = msg.senderRole === 'system';

            if (isSystem) {
              return (
                <div key={msg.id} className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 text-center mx-auto max-w-lg space-y-1">
                  <div className="font-bold flex items-center justify-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>{msg.senderName}</span>
                  </div>
                  <p className="leading-relaxed">{msg.content}</p>
                  <span className="text-[10px] text-amber-600 block">{msg.timestamp}</span>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${
                  isMe ? 'ml-auto items-end' : 'mr-auto items-start'
                }`}
              >
                <span className="text-[10px] text-ink-400 font-semibold mb-1 px-1">
                  {msg.senderName}
                </span>

                <div
                  className={`p-4 rounded-xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                    isMe
                      ? msg.isUrgent
                        ? 'bg-brand-700 text-white rounded-tr-none'
                        : 'bg-ink-900 text-white rounded-tr-none'
                      : msg.isUrgent
                      ? 'bg-brand-50 text-brand-900 border border-brand-300 rounded-tl-none'
                      : 'bg-ink-50 text-ink-800 border border-ink-200 rounded-tl-none'
                  }`}
                >
                  {msg.isUrgent && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-white/20 text-white mb-1.5">
                      <AlertTriangle className="w-3 h-3" />
                      Priority Triage Note
                    </span>
                  )}

                  {msg.isAudio ? (
                    <div className="flex items-center gap-3 py-1">
                      <button className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                        <Play className="w-4 h-4 text-white ml-0.5" />
                      </button>
                      <div>
                        <p className="font-bold text-xs">{msg.content}</p>
                        <span className="text-[10px] opacity-80">{msg.audioDuration || '0:24'} Voice Note</span>
                      </div>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-[10px] text-ink-400 mt-1 px-1">
                  <span>{msg.timestamp}</span>
                  {isMe && <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
              </div>
            );
          })}

          <div ref={messagesEndRef} />
        </div>

        {/* Audio Recording Bar if active */}
        {isRecordingAudio && (
          <div className="p-3 bg-amber-50 border-t border-amber-200 flex items-center justify-between text-xs text-amber-800">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="tabular-nums">Recording Voice Note: <strong>{audioSeconds}s</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setIsRecordingAudio(false);
                  setAudioSeconds(0);
                }}
                className="px-3 py-1 bg-ink-100 text-ink-700 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSendAudioNote}
                className="px-3.5 py-1 bg-amber-500 text-white rounded-lg font-semibold"
              >
                Send Voice Note
              </button>
            </div>
          </div>
        )}

        {/* Input Bar */}
        <div className="p-3 border-t border-ink-100 bg-white rounded-b-2xl">
          {/* Urgent Toggle */}
          <div className="flex items-center justify-between mb-2 px-1">
            <button
              type="button"
              onClick={() => setIsUrgent(!isUrgent)}
              className={`text-xs font-bold flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
                isUrgent
                  ? 'bg-brand-700 text-white shadow-sm'
                  : 'text-ink-500 hover:text-ink-800 bg-ink-50'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{isUrgent ? 'Priority Triage Flag ON' : 'Mark as Urgent Issue'}</span>
            </button>

            <span className="text-[11px] text-ink-400">
              Encrypted Maternal Care Channel
            </span>
          </div>

          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              placeholder={isUrgent ? 'Type urgent message for Nurse Grace...' : 'Message Nurse Grace (e.g. question about blood test or kicks)...'}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className={`flex-1 px-3 py-2 rounded-lg border text-xs sm:text-sm text-ink-800 outline-none ${
                isUrgent
                  ? 'border-brand-400 bg-brand-50/30 focus:border-brand-500 focus:ring-2 focus:ring-brand-100'
                  : 'bg-white border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100'
              }`}
            />

            {/* Audio Record Button */}
            <button
              type="button"
              onClick={() => setIsRecordingAudio(!isRecordingAudio)}
              title="Record Voice Note"
              className="p-3 bg-ink-100 hover:bg-ink-200 text-ink-700 rounded-lg transition-all"
            >
              <Mic className="w-4 h-4 text-ink-500" />
            </button>

            <button
              type="submit"
              disabled={!inputText.trim()}
              className={`p-3 text-white rounded-lg shadow-sm transition-all ${
                isUrgent
                  ? 'bg-brand-700 hover:bg-brand-800'
                  : 'bg-ink-900 hover:bg-ink-800 disabled:opacity-50'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Tele-Consultation Call Request Modal */}
      {showCallModal && (
        <div className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-lg border border-ink-200 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
              <Phone className="w-7 h-7" />
            </div>

            <div>
              <h3 className="font-bold text-lg text-ink-900">
                Direct Tele-Care Connection
              </h3>
              <p className="text-xs text-ink-500 mt-1">
                Nurse Grace Mwangi, RN is on duty at St. Jude Maternal Health Wing.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-ink-50 border border-ink-200 text-xs text-ink-700">
              <p>Direct Triage Line: <strong>{nurse.phone}</strong></p>
              <p className="text-[11px] text-ink-500 mt-0.5">Average tele-connection: under 2 minutes</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowCallModal(false)}
                className="flex-1 py-2.5 bg-ink-100 hover:bg-ink-200 text-ink-700 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <a
                href={`tel:${nurse.phone}`}
                onClick={() => setShowCallModal(false)}
                className="flex-1 py-2.5 bg-brand-700 hover:bg-brand-800 text-white rounded-lg text-xs font-semibold shadow-sm flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Now</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
