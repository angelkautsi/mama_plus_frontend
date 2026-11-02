import React, { useState } from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import { SymptomLog, RiskLevel } from '../../types';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  Send,
  HelpCircle,
  ShieldAlert,
  ChevronDown,
  MessageSquare,
  FileText,
  Loader2
} from 'lucide-react';

interface SymptomLoggerProps {
  onOpenEmergency: () => void;
  onNavigateTab: (tab: string) => void;
}

export const SymptomLogger: React.FC<SymptomLoggerProps> = ({ onOpenEmergency, onNavigateTab }) => {
  const {
    mother,
    symptoms,
    addSymptom,
    nurse
  } = useMaternalCare();

  const [selectedPreset, setSelectedPreset] = useState<string>('');
  const [customSymptom, setCustomSymptom] = useState<string>('');
  const [severity, setSeverity] = useState<'mild' | 'moderate' | 'severe'>('mild');
  const [category, setCategory] = useState<SymptomLog['category']>('pain');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [justLogged, setJustLogged] = useState<SymptomLog | null>(null);

  const presetSymptoms = [
    { name: 'Lower Pelvic Pressure / Cramps', cat: 'pain' as const, danger: false },
    { name: 'Severe Headache / Flashing Lights', cat: 'neurological' as const, danger: true },
    { name: 'Ankle / Foot Swelling (Edema)', cat: 'systemic' as const, danger: false },
    { name: 'Vaginal Bleeding or Spotting', cat: 'bleeding' as const, danger: true },
    { name: 'Reduced Baby Movement', cat: 'fetal' as const, danger: true },
    { name: 'Continuous Fluid Leaking (Water Breaking)', cat: 'bleeding' as const, danger: true },
    { name: 'Severe Nausea & Inability to Keep Fluids', cat: 'digestive' as const, danger: false },
    { name: 'High Fever & Shivering (>38°C)', cat: 'systemic' as const, danger: true },
    { name: 'Heartburn & Acid Reflux', cat: 'digestive' as const, danger: false },
    { name: 'Shortness of Breath at Rest', cat: 'respiratory' as const, danger: true }
  ];

  const handlePresetSelect = (preset: typeof presetSymptoms[0]) => {
    setSelectedPreset(preset.name);
    setCategory(preset.cat);
    if (preset.danger) {
      setSeverity('severe');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = customSymptom.trim() || selectedPreset;
    if (!finalName) return;

    setIsSubmitting(true);
    try {
      const logged = await addSymptom({
        symptomName: finalName,
        category,
        severity,
        notes,
        gestationWeek: mother.gestationWeek,
      });
      setJustLogged(logged);
      setSelectedPreset('');
      setCustomSymptom('');
      setNotes('');
      setSeverity('mild');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-ink-900">
              Symptom Logging & Triage
            </h1>
            <p className="text-xs text-ink-500">
              Track bodily changes, receive safe non-diagnostic guidance, and alert your nurse team automatically.
            </p>
          </div>
        </div>
      </div>

      {/* Triage Protocol Notice Banner */}
      <div className="bg-brand-50 border border-brand-200 rounded-xl p-4 text-xs text-brand-900 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">
            WHO Danger Sign Protection Protocol:
          </p>
          <p className="text-brand-800">
            Logging severe signs (such as heavy bleeding, vision blackouts, sudden facial swelling, or fluid leaking) will immediately flag your chart on <strong>Nurse Grace's remote triage queue</strong> and recommend emergency contact.
          </p>
        </div>
      </div>

      {/* Just Logged Immediate Assessment Modal / Callout */}
      {justLogged && (
        <div className="bg-white border border-emerald-200 rounded-2xl p-6 shadow-sm space-y-4 animate-in fade-in">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-bold text-base text-ink-900">
                  Symptom Logged & Assessed
                </h3>
                <p className="text-xs text-ink-500">
                  {justLogged.symptomName} (Week {justLogged.gestationWeek})
                </p>
              </div>
            </div>

            <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
              justLogged.aiAssessment?.riskCategory === 'urgent_consult' || justLogged.aiAssessment?.riskCategory === 'emergency'
                ? 'bg-brand-100 text-brand-800 animate-pulse'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            }`}>
              {justLogged.aiAssessment?.riskCategory?.replace('_', ' ') || 'Routine'}
            </span>
          </div>

          {justLogged.aiAssessment && (
            <div className="space-y-3 pt-2 text-xs text-ink-700">
              <div className="bg-ink-50 rounded-lg p-4 border border-ink-200/70">
                <p className="font-semibold text-ink-900 mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-ink-400" />
                  Evidence-Based Assessment (Non-Diagnostic)
                </p>
                <p className="leading-relaxed text-ink-600">
                  {justLogged.aiAssessment.explanation}
                </p>
              </div>

              {/* Safe Relief Tips */}
              <div>
                <h4 className="font-bold text-ink-900 uppercase tracking-wider text-[11px] mb-1.5">
                  Safe Pregnancy Relief Steps
                </h4>
                <div className="space-y-1.5">
                  {justLogged.aiAssessment.safeReliefTips.map((tip, idx) => (
                    <div key={idx} className="flex items-start gap-2 p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-ink-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* When to contact clinic */}
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                <strong className="font-bold block mb-0.5">When to Alert Clinic:</strong>
                <span>{justLogged.aiAssessment.whenToContactClinic}</span>
              </div>

              {/* Suggested Questions for Nurse */}
              <div>
                <h4 className="font-bold text-ink-900 uppercase tracking-wider text-[11px] mb-1.5">
                  Suggested Questions for Nurse Grace
                </h4>
                <ul className="list-disc pl-5 space-y-1 text-ink-600">
                  {justLogged.aiAssessment.suggestedNurseQuestions.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-ink-100 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-ink-500">
              Logged to your remote chart • Nurse Grace will review during duty rounds
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigateTab('nurse_chat')}
                className="px-3.5 py-1.5 bg-ink-900 hover:bg-ink-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Chat with Nurse Grace</span>
              </button>
              <button
                onClick={() => setJustLogged(null)}
                className="px-3 py-1.5 bg-ink-100 hover:bg-ink-200 text-ink-700 rounded-lg text-xs font-semibold"
              >
                Close Summary
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Logging Form & Presets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Form Column */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-ink-200 p-6 shadow-sm">
          <h2 className="text-base font-bold text-ink-900 mb-4 flex items-center gap-2">
            <span>Log a New Sensation or Discomfort</span>
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Quick Presets Picker */}
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 uppercase tracking-wider mb-2">
                Common Pregnancy Sensations (Tap to Select)
              </label>
              <div className="flex flex-wrap gap-2">
                {presetSymptoms.map((preset) => {
                  const isSelected = selectedPreset === preset.name;
                  return (
                    <button
                      type="button"
                      key={preset.name}
                      onClick={() => handlePresetSelect(preset)}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-ink-900 text-white shadow-sm'
                          : preset.danger
                          ? 'bg-brand-50 text-brand-700 border border-brand-200 hover:bg-brand-100'
                          : 'bg-ink-50 text-ink-700 border border-ink-200 hover:bg-ink-100'
                      }`}
                    >
                      {preset.danger && <AlertTriangle className="w-3.5 h-3.5 text-brand-600" />}
                      <span>{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom symptom name or selected */}
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 uppercase tracking-wider mb-1.5">
                Or Type Specific Symptom Name
              </label>
              <input
                type="text"
                placeholder="e.g. sharp groin twitch when rolling over in bed"
                value={customSymptom}
                onChange={(e) => {
                  setCustomSymptom(e.target.value);
                  if (selectedPreset) setSelectedPreset('');
                }}
                className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-xs sm:text-sm text-ink-800"
              />
            </div>

            {/* Severity Level */}
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 uppercase tracking-wider mb-2">
                Severity Level
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setSeverity('mild')}
                  className={`p-3 rounded-lg border text-center transition-all ${
                    severity === 'mild'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-200 font-bold'
                      : 'border-ink-200 text-ink-600 hover:bg-ink-50 font-medium'
                  }`}
                >
                  <span className="block text-xs font-bold">Mild</span>
                  <span className="text-[10px] text-ink-500">Noticeable but manageable</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSeverity('moderate')}
                  className={`p-3 rounded-lg border text-center transition-all ${
                    severity === 'moderate'
                      ? 'bg-amber-50 border-amber-500 text-amber-900 ring-2 ring-amber-200 font-bold'
                      : 'border-ink-200 text-ink-600 hover:bg-ink-50 font-medium'
                  }`}
                >
                  <span className="block text-xs font-bold">Moderate</span>
                  <span className="text-[10px] text-ink-500">Disrupts sleep or tasks</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSeverity('severe')}
                  className={`p-3 rounded-lg border text-center transition-all ${
                    severity === 'severe'
                      ? 'bg-brand-50 border-brand-500 text-brand-900 ring-2 ring-brand-200 font-bold'
                      : 'border-ink-200 text-ink-600 hover:bg-ink-50 font-medium'
                  }`}
                >
                  <span className="block text-xs font-bold text-brand-700 flex items-center justify-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Severe / Red Flag
                  </span>
                  <span className="text-[10px] text-ink-500">Intense, unyielding pain</span>
                </button>
              </div>
            </div>

            {/* Notes & Description */}
            <div>
              <label className="block text-[11px] font-semibold text-ink-500 uppercase tracking-wider mb-1.5">
                Notes & Context (How does it feel? What time did it start?)
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Started after 2 hours of walking. Felt slightly better after lying down on my left side."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white border border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-xs sm:text-sm text-ink-800"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex items-center justify-between gap-3">
              <span className="text-[11px] text-ink-500">
                Gestation: Week {mother.gestationWeek} • Auto-synced to Nurse
              </span>

              <button
                type="submit"
                disabled={isSubmitting || (!selectedPreset && !customSymptom.trim())}
                className="px-6 py-3 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm flex items-center gap-2 transition-all cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing with Clinical AI...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Log Symptom & Get Guidance</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* History Column */}
        <div className="bg-white rounded-2xl border border-ink-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-ink-900 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-ink-400" />
                Previous Symptom Logs ({symptoms.length})
              </h3>
            </div>

            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {symptoms.map((log) => (
                <div
                  key={log.id}
                  className={`p-3.5 rounded-lg border text-xs transition-all ${
                    log.severity === 'severe'
                      ? 'bg-brand-50 border-brand-200'
                      : 'bg-ink-50 border-ink-200/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-ink-900">{log.symptomName}</span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold capitalize ${
                      log.severity === 'severe'
                        ? 'bg-brand-100 text-brand-800'
                        : log.severity === 'moderate'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {log.severity}
                    </span>
                  </div>

                  <p className="text-[11px] text-ink-500 mt-0.5">
                    {log.timestamp} • Wk {log.gestationWeek}
                  </p>

                  {log.notes && (
                    <p className="text-ink-600 mt-1 italic">
                      "{log.notes}"
                    </p>
                  )}

                  {/* Nurse Review Badge */}
                  <div className="mt-2.5 pt-2 border-t border-ink-200/60">
                    {log.reviewedByNurse ? (
                      <div className="bg-emerald-50 rounded-lg p-2 text-[11px] text-emerald-900 border border-emerald-200">
                        <span className="font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Nurse Grace Reviewed ({log.reviewedAt}):
                        </span>
                        <p className="mt-0.5 text-emerald-800">{log.nurseReviewNote}</p>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-[11px] text-amber-700 bg-amber-50 px-2 py-1 rounded-md">
                        <span>Awaiting nurse review</span>
                        <span className="text-[10px] font-semibold">In Triage Queue</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
