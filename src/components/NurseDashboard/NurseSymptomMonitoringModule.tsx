import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { SymptomLog } from '../../types';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  FileCheck,
  Footprints,
  Heart,
  Send,
  User
} from 'lucide-react';

interface NurseSymptomMonitoringModuleProps {
  onOpenChat: (patientId: string) => void;
}

export const NurseSymptomMonitoringModule: React.FC<NurseSymptomMonitoringModuleProps> = ({ onOpenChat }) => {
  const {
    symptoms,
    kickSessions,
    mother,
    nurseReviewSymptom,
    nurse
  } = useMaternalCare();

  const [activeTab, setActiveTab] = useState<'symptoms' | 'kicks'>('symptoms');
  const [selectedSymptomId, setSelectedSymptomId] = useState<string | null>(null);
  const [nurseInstructionNote, setNurseInstructionNote] = useState<string>('');

  const pendingSymptoms = symptoms.filter(s => !s.reviewedByNurse);
  const reviewedSymptoms = symptoms.filter(s => s.reviewedByNurse);

  const handleEndorse = (symptomId: string) => {
    const note = nurseInstructionNote.trim() || 'Reviewed and clinically endorsed by Nurse Grace. Continue left-lateral rest and hydration.';
    nurseReviewSymptom(symptomId, note);
    setSelectedSymptomId(null);
    setNurseInstructionNote('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-ink-100 text-ink-700">
              <Activity className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-ink-900 font-sans">
              Symptom & Health Log Clinical Monitoring
            </h2>
            <span className="text-[11px] font-bold bg-ink-100 text-ink-700 px-2 py-0.5 rounded-full border border-ink-200">
              Nurse Module 3
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            Review patient-submitted symptom logs, vital indicators, and fetal kick count sessions
          </p>
        </div>

        <div className="flex items-center gap-2 bg-ink-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('symptoms')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'symptoms' ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-600'
            }`}
          >
            Symptom Logs ({symptoms.length})
          </button>
          <button
            onClick={() => setActiveTab('kicks')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'kicks' ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-600'
            }`}
          >
            Fetal Kicks ({kickSessions.length})
          </button>
        </div>
      </div>

      {/* Symptoms Tab */}
      {activeTab === 'symptoms' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {symptoms.map((sym) => {
              const isPending = !sym.reviewedByNurse;
              const isSevere = sym.severity === 'severe';

              return (
                <div
                  key={sym.id}
                  className={`bg-white rounded-xl border p-5 shadow-sm space-y-3 transition-all ${
                    isSevere && isPending
                      ? 'border-brand-500 ring-1 ring-brand-100'
                      : isPending
                      ? 'border-brand-300'
                      : 'border-ink-200'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-ink-200/70 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold shrink-0 ${
                        isSevere ? 'bg-brand-100 text-brand-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        <Activity className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-base text-ink-900">{sym.symptomName}</h3>
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                            isSevere
                              ? 'bg-brand-50 text-brand-700 border border-brand-200'
                              : sym.severity === 'moderate'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}>
                            {sym.severity}
                          </span>
                        </div>
                        <p className="text-[11px] text-ink-500">
                          Patient: <strong>{mother.name}</strong> • Week {sym.gestationWeek} • Logged at {sym.timestamp}
                        </p>
                      </div>
                    </div>

                    <div>
                      {sym.reviewedByNurse ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Reviewed by Nurse Grace</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>Awaiting Nurse Clinical Action</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Notes & AI evaluation */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-ink-50 rounded-lg border border-ink-100">
                      <span className="text-[10px] uppercase tracking-wider font-semibold text-ink-500 block mb-0.5">Mother's Note</span>
                      <p className="text-ink-700 italic">"{sym.notes || 'No additional note provided'}"</p>
                    </div>

                    {sym.aiAssessment && (
                      <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-700 block mb-0.5 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-600" />
                          AI Clinical Triage Summary
                        </span>
                        <p className="text-amber-900">{sym.aiAssessment.explanation}</p>
                      </div>
                    )}
                  </div>

                  {/* Nurse Review Drawer or Result */}
                  {sym.reviewedByNurse ? (
                    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
                      <FileCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Nurse Clinical Endorsement ({sym.reviewedAt}):</strong>
                        <p className="mt-0.5 text-emerald-800">{sym.nurseReviewNote}</p>
                      </div>
                    </div>
                  ) : selectedSymptomId === sym.id ? (
                    <div className="p-3.5 bg-ink-50 rounded-lg border border-ink-200 space-y-2 text-xs">
                      <label className="block font-semibold text-ink-800">
                        Write Clinical Instructions for {mother.name}:
                      </label>
                      <textarea
                        rows={2}
                        value={nurseInstructionNote}
                        onChange={(e) => setNurseInstructionNote(e.target.value)}
                        placeholder="e.g. Elevate feet on 2 pillows for 30 mins. Re-check blood pressure at dispensary if swelling ascends to knees."
                        className="w-full px-3 py-2 rounded-lg border border-ink-300 text-sm text-ink-800 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setSelectedSymptomId(null)}
                          className="px-3 py-1.5 bg-white border border-ink-200 text-ink-700 hover:bg-ink-50 rounded-lg font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleEndorse(sym.id)}
                          className="px-4 py-1.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Endorse Guidance & Notify Mother</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-2 flex justify-between items-center text-xs">
                      <button
                        onClick={() => onOpenChat(mother.id)}
                        className="text-ink-500 hover:text-brand-700 font-semibold"
                      >
                        Open Message Thread
                      </button>
                      <button
                        onClick={() => setSelectedSymptomId(sym.id)}
                        className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-semibold cursor-pointer flex items-center gap-1.5"
                      >
                        <FileCheck className="w-4 h-4" />
                        <span>Add Nurse Endorsement</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Fetal Kicks Tab */}
      {activeTab === 'kicks' && (
        <div className="bg-white rounded-xl border border-ink-200 p-6 shadow-sm space-y-4">
          <div className="border-b border-ink-200/70 pb-3">
            <h3 className="font-extrabold text-base text-ink-900 flex items-center gap-2">
              <Footprints className="w-5 h-5 text-ink-500" />
              <span>Fetal Movement Count Sessions (Count-to-10 Protocol)</span>
            </h3>
            <p className="text-xs text-ink-500">
              Monitors uteroplacental perfusion. Normal threshold: 10 movements within 2 hours.
            </p>
          </div>

          <div className="space-y-2.5">
            {kickSessions.map((session) => (
              <div key={session.id} className="p-4 rounded-lg bg-ink-50 border border-ink-200 text-xs flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white border border-ink-200 text-ink-900 flex items-center justify-center font-bold tabular-nums">
                    {session.kickCount}
                  </div>
                  <div>
                    <strong className="text-ink-900 text-sm block">
                      {session.kickCount} Kicks recorded in {session.durationMinutes} minutes
                    </strong>
                    <span className="text-[11px] text-ink-500">{session.notes || 'Normal kick session'}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-bold text-ink-800 tabular-nums">{session.date}</span>
                  <span className="text-ink-400 block text-[11px] tabular-nums">{session.startTime}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
