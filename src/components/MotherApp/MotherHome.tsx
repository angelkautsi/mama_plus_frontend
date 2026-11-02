import React from 'react';
import { useMaternalCare } from '../../context/MaternalCareContext';
import {
  Calendar,
  Pill,
  Droplets,
  Heart,
  Activity,
  MessageSquare,
  Sparkles,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Baby,
  Footprints,
  Apple
} from 'lucide-react';

interface MotherHomeProps {
  onNavigateTab: (tab: string) => void;
  onOpenEmergency: () => void;
}

export const MotherHome: React.FC<MotherHomeProps> = ({ onNavigateTab, onOpenEmergency }) => {
  const {
    mother,
    nurse,
    symptoms,
    appointments,
    medications,
    waterGlasses,
    incrementWater,
    emergencyAlertActive
  } = useMaternalCare();

  const nextApt = appointments.find(a => a.status === 'upcoming');
  const recentSevereSymptom = symptoms.find(s => s.severity === 'severe' || s.aiAssessment?.riskCategory === 'urgent_consult');
  const totalMedsToday = medications.reduce((acc, m) => acc + m.takenToday.length, 0);
  const takenMedsToday = medications.reduce((acc, m) => acc + m.takenToday.filter(Boolean).length, 0);

  // Fruit/veggie size comparison based on week
  const getFetalSize = (week: number) => {
    if (week <= 8) return { fruit: 'Raspberry', length: '1.6 cm', weight: '1 g', highlight: 'Heart is beating regularly' };
    if (week <= 12) return { fruit: 'Lime', length: '5.4 cm', weight: '14 g', highlight: 'Reflexes and tiny fingernails forming' };
    if (week <= 16) return { fruit: 'Avocado', length: '11.6 cm', weight: '100 g', highlight: 'Baby can make facial expressions' };
    if (week <= 20) return { fruit: 'Banana', length: '25.6 cm', weight: '300 g', highlight: 'Hearing your voice and gentle sounds' };
    if (week <= 24) return { fruit: 'Corn Cob', length: '30 cm', weight: '600 g', highlight: 'Developing sleep-wake cycles' };
    if (week <= 28) return { fruit: 'Acorn Squash', length: '37.6 cm', weight: '1,000 g', highlight: 'Eyes can blink and open' };
    if (week <= 32) return { fruit: 'Pineapple', length: '42.4 cm', weight: '1,700 g', highlight: 'Practicing breathing movements' };
    if (week <= 36) return { fruit: 'Honeydew Melon', length: '47.4 cm', weight: '2,600 g', highlight: 'Rapid brain growth and fat storage' };
    return { fruit: 'Watermelon', length: '51.2 cm', weight: '3,400 g', highlight: 'Full term, ready to meet you mama!' };
  };

  const fetal = getFetalSize(mother.gestationWeek);
  const progressPercent = Math.min(100, Math.round((mother.gestationWeek / 40) * 100));

  return (
    <div className="space-y-6 pb-12">
      {/* Emergency Active Warning Banner */}
      {emergencyAlertActive && (
        <div className="bg-brand-50 border border-brand-200 border-l-4 border-l-brand-500 rounded-xl p-4 flex items-start justify-between gap-3 text-brand-900 animate-pulse">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-brand-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-sm sm:text-base">Maternal Emergency SOS Active</h3>
              <p className="text-xs sm:text-sm text-brand-800 mt-0.5">
                St. Jude Maternity triage and Nurse Grace have been alerted with your profile and location.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenEmergency}
            className="px-3 py-1.5 bg-brand-700 text-white rounded-lg text-xs font-bold hover:bg-brand-800 shadow-sm shrink-0"
          >
            View Triage
          </button>
        </div>
      )}

      {/* Red Flag Symptom Notice if recently logged */}
      {!emergencyAlertActive && recentSevereSymptom && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-xs font-bold text-amber-800">
                Logged Red Flag Symptom: {recentSevereSymptom.symptomName}
              </p>
              <p className="text-[11px] text-amber-700">
                {recentSevereSymptom.reviewedByNurse
                  ? `Nurse Grace reviewed: "${recentSevereSymptom.nurseReviewNote}"`
                  : 'Pending clinical triage review by Nurse Grace. Tap to chat.'}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('nurse_chat')}
            className="text-xs font-semibold text-amber-800 underline shrink-0"
          >
            Check status
          </button>
        </div>
      )}

      {/* Hero Card: Week & Baby Size */}
      <div className="relative overflow-hidden rounded-2xl bg-white border border-ink-200 p-6 shadow-sm">
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-ink-900 text-white border border-ink-900">
              <Baby className="w-3.5 h-3.5" />
              Week {mother.gestationWeek} • Trimester 2
            </span>
            <span className="text-xs text-ink-500 font-medium">
              Due {new Date(mother.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-900">
                Baby is the size of an {fetal.fruit}
              </h1>
              <p className="text-sm text-ink-600 mt-1 max-w-md">
                {fetal.highlight}. Approx {fetal.length} and {fetal.weight}.
              </p>
            </div>

            <div className="bg-ink-900 rounded-xl p-3 shrink-0 min-w-[130px]">
              <div className="flex justify-between text-xs text-ink-100 font-semibold mb-1 tabular-nums">
                <span>Journey</span>
                <span>{progressPercent}%</span>
              </div>
              <div className="w-full bg-ink-700 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-white h-full rounded-full transition-all duration-700"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-[11px] text-center text-ink-300 mt-1.5 font-medium">
                14 weeks to delivery
              </p>
            </div>
          </div>

          {/* Quick tracker shortcut button */}
          <div className="mt-5 pt-4 border-t border-ink-200 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-ink-500">
              Mother: <strong className="text-ink-900">{mother.name}</strong> • Blood: {mother.bloodType}
            </span>
            <button
              onClick={() => onNavigateTab('tracker')}
              className="inline-flex items-center gap-1 text-xs font-bold bg-ink-900 text-white hover:bg-ink-800 px-3 py-1.5 rounded-lg transition-colors"
            >
              <span>Development & Kick Counter</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Action Matrix */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <h2 className="text-sm font-bold text-ink-900 uppercase tracking-wider">
            Daily Maternal Care Toolkit
          </h2>
          <span className="text-xs text-ink-500 font-medium">Continuous Support</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {/* 1. Log Symptom */}
          <button
            onClick={() => onNavigateTab('symptoms')}
            className="group p-4 bg-white hover:bg-ink-50 rounded-xl border border-ink-200 hover:border-ink-300 shadow-sm text-left transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-brand-100 text-brand-600 flex items-center justify-center mb-2.5">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-ink-900 text-sm">Log Symptoms</h3>
            <p className="text-[11px] text-ink-500 mt-0.5">
              Structured triage & safe relief
            </p>
          </button>

          {/* 2. Ask MAMA+ AI */}
          <button
            onClick={() => onNavigateTab('ai_guide')}
            className="group p-4 bg-white hover:bg-ink-50 rounded-xl border border-ink-200 hover:border-ink-300 shadow-sm text-left transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-ink-100 text-ink-600 flex items-center justify-center mb-2.5">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-ink-900 text-sm">MAMA+ AI Guide</h3>
            <p className="text-[11px] text-ink-500 mt-0.5">
              Evidence-based reassurance
            </p>
          </button>

          {/* 3. Baby Kick Counter */}
          <button
            onClick={() => onNavigateTab('tracker')}
            className="group p-4 bg-white hover:bg-ink-50 rounded-xl border border-ink-200 hover:border-ink-300 shadow-sm text-left transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-ink-100 text-ink-600 flex items-center justify-center mb-2.5">
              <Footprints className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-ink-900 text-sm">Kick Counter</h3>
            <p className="text-[11px] text-ink-500 mt-0.5">
              Standard 10-kick session timer
            </p>
          </button>

          {/* 4. Appointments / ANC */}
          <button
            onClick={() => onNavigateTab('appointments')}
            className="group p-4 bg-white hover:bg-ink-50 rounded-xl border border-ink-200 hover:border-ink-300 shadow-sm text-left transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-ink-100 text-ink-600 flex items-center justify-center mb-2.5">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-ink-900 text-sm">ANC Clinic</h3>
              <span className="text-[10px] bg-ink-100 text-ink-600 font-bold px-1.5 py-0.5 rounded-md">
                WHO 8
              </span>
            </div>
            <p className="text-[11px] text-ink-500 mt-0.5">
              Screenings & schedule
            </p>
          </button>

          {/* 5. Medication Reminders */}
          <button
            onClick={() => onNavigateTab('medications')}
            className="group p-4 bg-white hover:bg-ink-50 rounded-xl border border-ink-200 hover:border-ink-300 shadow-sm text-left transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-ink-100 text-ink-600 flex items-center justify-center mb-2.5">
              <Pill className="w-5 h-5" />
            </div>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-ink-900 text-sm">Meds & Iron</h3>
              <span className="text-[10px] text-ink-500 font-bold tabular-nums">
                {takenMedsToday}/{totalMedsToday}
              </span>
            </div>
            <p className="text-[11px] text-ink-500 mt-0.5">
              Prenatal vitamins & streak
            </p>
          </button>

          {/* 6. Nutrition & Hydration */}
          <button
            onClick={() => onNavigateTab('nutrition')}
            className="group p-4 bg-white hover:bg-ink-50 rounded-xl border border-ink-200 hover:border-ink-300 shadow-sm text-left transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-ink-100 text-ink-600 flex items-center justify-center mb-2.5">
              <Apple className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-ink-900 text-sm">Nutrition Guide</h3>
            <p className="text-[11px] text-ink-500 mt-0.5">
              Trimester meals & safety
            </p>
          </button>
        </div>
      </div>

      {/* Two Column Section: Nurse Connection Card & Hydration Tracker */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Assigned Nurse Card */}
        <div className="bg-white rounded-2xl border border-ink-200 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                Direct Care Nurse
              </span>
              <span className="text-[11px] bg-ink-100 text-ink-600 px-2 py-0.5 rounded-full font-medium">
                {nurse.dutyHours}
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <img
                src={nurse.avatar}
                alt={nurse.name}
                className="w-13 h-13 rounded-xl object-cover border-2 border-ink-200 shadow-sm"
              />
              <div>
                <h4 className="font-bold text-ink-900 text-base">{nurse.name}</h4>
                <p className="text-xs text-ink-600 font-medium">{nurse.title}</p>
                <p className="text-[11px] text-ink-400">{nurse.facility}</p>
              </div>
            </div>

            <div className="mt-3.5 bg-ink-50 rounded-lg p-2.5 border border-ink-100 text-xs text-ink-600 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-ink-500 shrink-0" />
              <span>Continuous follow-up between your monthly clinic appointments.</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-ink-100 flex items-center justify-between">
            <span className="text-xs text-ink-500">Median response: 3.4 mins</span>
            <button
              onClick={() => onNavigateTab('nurse_chat')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-ink-900 hover:bg-ink-800 text-white text-xs font-semibold transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Open Nurse Chat</span>
            </button>
          </div>
        </div>

        {/* Daily Hydration Quick Tracker */}
        <div className="bg-white rounded-2xl border border-ink-200 p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-ink-900 uppercase tracking-wider flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-ink-500" />
                Amniotic Fluid Hydration
              </span>
              <span className="text-xs font-bold text-ink-600 bg-ink-100 px-2 py-0.5 rounded-full tabular-nums">
                {waterGlasses} of 10 Glasses ({(waterGlasses * 250) / 1000}L)
              </span>
            </div>

            <p className="text-xs text-ink-600 mb-3">
              Adequate hydration supports amniotic fluid renewal, reduces maternal urinary infections, and eases constipation.
            </p>

            {/* Visual Glass Counter */}
            <div className="grid grid-cols-5 gap-2 py-1">
              {Array.from({ length: 10 }).map((_, idx) => (
                <div
                  key={idx}
                  onClick={() => idx < waterGlasses ? {} : incrementWater()}
                  className={`h-11 rounded-lg flex items-center justify-center cursor-pointer transition-all ${
                    idx < waterGlasses
                      ? 'bg-ink-700 text-white'
                      : 'bg-ink-50 text-ink-300 border border-dashed border-ink-200 hover:border-ink-400'
                  }`}
                >
                  <Droplets className="w-4 h-4" />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-ink-100 flex items-center justify-between">
            <span className="text-xs text-ink-500">Tap glass to log +250ml</span>
            <button
              onClick={incrementWater}
              className="inline-flex items-center gap-1 text-xs font-bold text-ink-700 hover:text-ink-800 bg-white border border-ink-200 hover:bg-ink-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <span>+ Log 1 Glass</span>
            </button>
          </div>
        </div>
      </div>

      {/* Next Upcoming Appointment Highlight */}
      {nextApt && (
        <div className="bg-white rounded-2xl border border-ink-200 p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-ink-900 text-white flex items-center justify-center shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-600 bg-ink-100 px-2 py-0.5 rounded-md">
                  Upcoming Clinic Visit
                </span>
                <span className="text-xs text-ink-500">
                  {new Date(nextApt.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at {nextApt.time}
                </span>
              </div>
              <h4 className="font-bold text-ink-900 text-sm sm:text-base mt-1">
                {nextApt.title}
              </h4>
              <p className="text-xs text-ink-600 mt-0.5">
                {nextApt.facility} • {nextApt.providerName}
              </p>
              {nextApt.notes && (
                <p className="text-[11px] text-ink-700 bg-ink-50 rounded-lg p-1.5 mt-2 border border-ink-200/70">
                  <strong>Preparation:</strong> {nextApt.notes}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('appointments')}
            className="shrink-0 px-4 py-2 bg-ink-900 hover:bg-ink-800 text-white rounded-lg text-xs font-semibold transition-colors"
          >
            Manage Schedule
          </button>
        </div>
      )}

      {/* Future Continuum: 9-Month Postpartum Care Plan Roadmap */}
      <div className="bg-white rounded-2xl border border-ink-200 p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-ink-900 text-white flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-ink-900 text-sm sm:text-base">
                  MAMA+ 9-Month Postpartum Care Commitment
                </h4>
                <span className="text-[10px] font-bold bg-ink-100 text-ink-600 px-2 py-0.5 rounded-full">
                  Beyond Delivery
                </span>
              </div>
              <p className="text-xs text-ink-600 mt-1">
                Care does not stop at birth. MAMA+ provides maternal postpartum recovery tracking, screening for postpartum depression, infant vaccination schedules, and lactation guidance for the first 9 months.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('library')}
            className="text-xs font-bold text-brand-600 hover:text-brand-800 underline shrink-0 mt-1"
          >
            Read Roadmap
          </button>
        </div>
      </div>
    </div>
  );
};
